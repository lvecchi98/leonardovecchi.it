// @ts-nocheck
/* =========================================================================
   Sfondo del sito: porting di "Hyper-Bloom Studio" (generatore di Leonardo, WebGL2).
   Pipeline invariata: mesh gradient (OKLab) → morbidezza → mosso → focus selettivo
   → bloom → correzione colore → aberrazione/vignetta/grana.
   Tolti: interfaccia, livelli/loghi, export. A ogni caricamento: seed e palette casuali.
   ========================================================================= */

const PRESETS = [
  {id:'aurora',    name:'Blu Aurora',        colors:['#0a1f7a','#0057e6','#3d8bff','#a3b4ff','#ff8ad8','#ff4fa3'], base:'#00104a', baseWeight:0.15},
  {id:'verde',     name:'Verde Oro',         colors:['#00200f','#0b4a1e','#5e8a2a','#e8b820','#ffd75a','#d98a00'], base:'#001a0a', baseWeight:0.15},
  {id:'magenta',   name:'Magenta Rosso',     colors:['#2b0016','#8c0050','#e0186c','#ff1f2e','#ff6aa8','#b8002e'], base:'#1a000c', baseWeight:0.15},
  {id:'pesca',     name:'Pesca',             colors:['#8f2852','#f07080','#ffc59a','#ffe9d2','#ff5aa5','#ff5328'], base:'#a03060', baseWeight:0.1},
  {id:'tulipano',  name:'Tulipano pastello', colors:['#ffb27a','#ff7a52','#8fa8f2','#5f95e0','#9cc0c8'],            base:'#fff5e4', baseWeight:1.4},
  {id:'crepuscolo',name:'Crepuscolo',        colors:['#1d3a9e','#4f72d6','#ffc6e2','#ffd9b0','#2a2440'],            base:'#3355bb', baseWeight:0.4},
  {id:'papavero',  name:'Papavero',          colors:['#ff3d14','#ff8a5c','#d9efee','#a9cfd0','#5d7f70'],            base:'#d4ebec', baseWeight:1.2},
  {id:'neon',      name:'Neon notte',        colors:['#05010f','#3a00ff','#00e0ff','#ff00a8','#12002e'],            base:'#05010f', baseWeight:0.3},
];

/* Parametri predefiniti dello Studio */
const state = {
  mesh:{density:2, blobSize:1, power:2.4, warp:0.45, warpScale:1.1, stretch:0.8, angle:25, softness:1.5},
  focus:{mode:'radial', x:50, y:50, radius:20, feather:35, blur:1.5, angle:0, invert:false},
  motion:{amount:0.45, angle:15, length:1.2},
  bloom:{intensity:0.45, threshold:0.6, radius:3},
  grade:{exposure:0, contrast:1.08, saturation:1.35, vibrance:0.25, hue:0, temp:0},
  finish:{grain:0.1, grainSize:0.05, grainColor:false, vignette:0.12, chroma:0.08},
};

/* ---------------- colore: sRGB ⇄ OKLab (Ottosson 2020) ---------------- */
const s2l = c => c<=0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4);
const l2s = c => c<=0.0031308 ? 12.92*c : 1.055*Math.pow(c,1/2.4)-0.055;
function hex2rgb(h){ h=h.replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]; }
function rgb2hex(r){ return '#'+r.map(v=>Math.round(Math.min(1,Math.max(0,v))*255).toString(16).padStart(2,'0')).join(''); }
function lin2lab([r,g,b]){
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b);
  const m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b);
  const s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return [0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s];
}
function lab2lin([L,a,b]){
  const l=(L+0.3963377774*a+0.2158037573*b)**3, m=(L-0.1055613458*a-0.0638541728*b)**3, s=(L-0.0894841775*a-1.2914855480*b)**3;
  return [4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076147010*s];
}
const hex2lab = h => lin2lab(hex2rgb(h).map(s2l));
function oklch2hex(L,C,H){
  for(let c=C;c>=0;c-=0.005){
    const lin=lab2lin([L,c*Math.cos(H*Math.PI/180),c*Math.sin(H*Math.PI/180)]);
    if(lin.every(v=>v>=-1e-4&&v<=1+1e-4)) return rgb2hex(lin.map(v=>l2s(Math.min(1,Math.max(0,v)))));
  }
  return rgb2hex(lab2lin([L,0,0]).map(v=>l2s(Math.min(1,Math.max(0,v)))));
}

/* ---------------- seed riproducibile ---------------- */
function hashStr(str){ let h1=0xdeadbeef^0, h2=0x41c6ce57^0; for(let i=0;i<str.length;i++){const ch=str.charCodeAt(i); h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677);} h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); return (h1>>>0); }
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function randSeedStr(){ const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<6;i++) s+=c[Math.floor(Math.random()*c.length)]; return s; }

function randomPalette(){
  const h0=Math.random()*360, sch=Math.floor(Math.random()*4), n=5+Math.floor(Math.random()*2);
  const offs=[[0,25,50,-25,12,-45],[0,180,20,200,-15,165],[0,120,240,20,140,260],[0,150,210,15,165,195]][sch];
  const colors=[]; for(let i=0;i<n;i++) colors.push(oklch2hex(0.32+Math.random()*0.58, 0.13+Math.random()*0.15, h0+offs[i]));
  const dark=Math.random()<0.65;
  return {colors, base: dark? oklch2hex(0.12+Math.random()*0.1,0.06,h0) : oklch2hex(0.95,0.03,h0+30), baseWeight: dark? 0.15 : 1.2};
}

/* ---------------- WebGL2 ---------------- */
let glc, gl, FMT, P;
const VS_FULL = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv=aPos*0.5+0.5; gl_Position=vec4(aPos,0.0,1.0); }`;
const COMMON = `#version 300 es
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
vec4 cubicW(float v){ vec4 n=vec4(1.0,2.0,3.0,4.0)-v; vec4 s=n*n*n; float x=s.x; float y=s.y-4.0*s.x; float z=s.z-4.0*s.y+6.0*s.x; float w=6.0-x-y-z; return vec4(x,y,z,w)*(1.0/6.0); }
vec4 bicubic(sampler2D t, vec2 uv){
  vec2 ts=vec2(textureSize(t,0)); vec2 inv=1.0/ts; uv=uv*ts-0.5; vec2 f=fract(uv); uv-=f;
  vec4 xc=cubicW(f.x), yc=cubicW(f.y); vec4 c=uv.xxyy+vec2(-0.5,1.5).xyxy;
  vec4 s=vec4(xc.xz+xc.yw, yc.xz+yc.yw); vec4 off=(c+vec4(xc.yw,yc.yw)/s)*inv.xxyy;
  vec4 s0=texture(t,off.xz), s1=texture(t,off.yz), s2=texture(t,off.xw), s3=texture(t,off.yw);
  float sx=s.x/(s.x+s.y), sy=s.z/(s.z+s.w);
  return mix(mix(s3,s2,sx), mix(s1,s0,sx), sy);
}
vec4 samp(sampler2D t, vec2 uv, int bic){ return bic==1 ? bicubic(t,uv) : texture(t,uv); }
uvec3 pcg3d(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 rnd3(uvec3 v){ return vec3(pcg3d(v))*(1.0/4294967295.0); }
`;

const FS = {
mesh: COMMON + `
uniform vec2 uRes; uniform int uN; uniform vec3 uPts[24]; uniform vec3 uLab[24];
uniform vec3 uBaseLab; uniform float uBaseW, uPow, uWarp, uWarpScale, uStretch, uAngle; uniform vec4 uOff1, uOff2;
vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx); vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.0);
  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0); m=m*m; m=m*m;
  vec3 x=2.0*fract(p*C.www)-1.0; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw; return 130.0*dot(m,g);
}
float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*snoise(p); p=p*2.03+vec2(17.1,9.7); a*=0.5; } return s; }
vec3 lab2lin(vec3 c){
  float l=c.x+0.3963377774*c.y+0.2158037573*c.z, m=c.x-0.1055613458*c.y-0.0638541728*c.z, s=c.x-0.0894841775*c.y-1.2914855480*c.z;
  l=l*l*l; m=m*m*m; s=s*s*s;
  return vec3(4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076147010*s);
}
vec3 l2s(vec3 c){ c=clamp(c,0.0,1.0); return mix(12.92*c, 1.055*pow(c,vec3(1.0/2.4))-0.055, step(0.0031308,c)); }
void main(){
  float sh=min(uRes.x,uRes.y); vec2 p=(vUv-0.5)*uRes/sh;
  float ca=cos(uAngle), sa=sin(uAngle); mat2 R=mat2(ca,sa,-sa,ca);
  vec2 q=R*p; q.x/=(1.0+uStretch);
  vec2 w1=vec2(fbm(q*uWarpScale+uOff1.xy), fbm(q*uWarpScale+uOff1.zw));
  vec2 qw=q+uWarp*w1;
  vec2 w2=vec2(fbm(qw*uWarpScale*1.7+uOff2.xy), fbm(qw*uWarpScale*1.7+uOff2.zw));
  qw+=uWarp*0.5*w2;
  vec3 acc=uBaseLab*uBaseW; float ws=uBaseW;
  for(int i=0;i<24;i++){ if(i>=uN) break;
    vec2 pp=R*uPts[i].xy; pp.x/=(1.0+uStretch);
    float d=length(qw-pp)/uPts[i].z; float w=1.0/(pow(d,uPow)+1e-3);
    acc+=uLab[i]*w; ws+=w; }
  o=vec4(l2s(lab2lin(acc/max(ws,1e-5))),1.0);
}`,
copy: COMMON + `uniform sampler2D uTex; uniform int uBic; void main(){ o=samp(uTex,vUv,uBic); }`,
down: COMMON + `uniform sampler2D uTex; void main(){ o=texture(uTex,vUv); }`,
blur: COMMON + `
uniform sampler2D uTex; uniform vec2 uDir; uniform float uSigma;
void main(){ int r=min(int(ceil(uSigma*3.0)),40); vec4 acc=vec4(0.0); float ws=0.0;
  for(int i=-40;i<=40;i++){ if(i<-r||i>r) continue; float x=float(i); float w=exp(-0.5*x*x/(uSigma*uSigma)); acc+=texture(uTex,vUv+uDir*x)*w; ws+=w; }
  o=acc/ws; }`,
motion: COMMON + `
uniform sampler2D uTex; uniform vec2 uRes, uDir; uniform float uAmount; uniform uint uSeed;
void main(){ vec4 base=texture(uTex,vUv); float j=rnd3(uvec3(uvec2(gl_FragCoord.xy),uSeed)).x-0.5; vec4 acc=vec4(0.0);
  for(int i=0;i<64;i++){ float t=(float(i)+0.5+j)/64.0-0.5; acc+=texture(uTex, vUv+t*uDir/uRes); }
  o=mix(base, acc/64.0, uAmount); }`,
focus: COMMON + `
uniform sampler2D uTex, uBlur; uniform vec2 uRes, uC; uniform float uR, uF, uAng; uniform int uMode, uInv;
void main(){ vec2 k=uRes/min(uRes.x,uRes.y); vec2 d=(vUv-uC)*k; float dist;
  if(uMode==1) dist=length(d); else dist=abs(dot(d, vec2(-sin(uAng),cos(uAng))));
  float m=smoothstep(uR, uR+max(uF,1e-4), dist); if(uInv==1) m=1.0-m;
  o=mix(texture(uTex,vUv), bicubic(uBlur,vUv), m); }`,
bright: COMMON + `
uniform sampler2D uTex; uniform float uThr;
void main(){ vec3 c=max(texture(uTex,vUv).rgb,0.0); float v=max(c.r,max(c.g,c.b)); float k=0.2;
  float s=clamp(v-uThr+k,0.0,2.0*k); s=s*s/(4.0*k+1e-4); float w=max(s,v-uThr)/max(v,1e-4); o=vec4(c*w,1.0); }`,
bloom: COMMON + `
uniform sampler2D uTex, uB1, uB2, uB3; uniform float uInt;
void main(){ vec3 c=texture(uTex,vUv).rgb; vec3 b=(bicubic(uB1,vUv).rgb*0.45+bicubic(uB2,vUv).rgb*0.35+bicubic(uB3,vUv).rgb*0.3)*uInt*1.6;
  c=clamp(c,0.0,1.0); o=vec4(1.0-(1.0-c)*(1.0-clamp(b,0.0,1.0)),1.0); }`,
grade: COMMON + `
uniform sampler2D uTex; uniform float uExp, uCon, uSat, uVib, uHue, uTemp;
void main(){ vec3 c=texture(uTex,vUv).rgb*exp2(uExp);
  c+=vec3(uTemp*0.08, uTemp*0.01, -uTemp*0.08);
  c=(c-0.5)*uCon+0.5;
  float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,uSat);
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.0+uVib*(1.0-clamp(sat,0.0,1.0)));
  if(abs(uHue)>1e-4){ mat3 toY=mat3(0.299,0.596,0.211, 0.587,-0.274,-0.523, 0.114,-0.322,0.312); mat3 toR=mat3(1.0,1.0,1.0, 0.956,-0.272,-1.106, 0.621,-0.647,1.703);
    vec3 y=toY*c; float cs=cos(uHue), sn=sin(uHue); y.yz=vec2(cs*y.y-sn*y.z, sn*y.y+cs*y.z); c=toR*y; }
  o=vec4(c,1.0); }`,
final: COMMON + `
uniform sampler2D uTex; uniform vec2 uRes; uniform float uCA, uVig, uGrain, uCell; uniform int uGColor; uniform uint uSeed;
float vnoise(vec2 p, uint ch){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  uvec2 b=uvec2(ivec2(i)+ivec2(65536));
  float a=rnd3(uvec3(b,uSeed+ch)).x, bb=rnd3(uvec3(b+uvec2(1,0),uSeed+ch)).x, c=rnd3(uvec3(b+uvec2(0,1),uSeed+ch)).x, d=rnd3(uvec3(b+uvec2(1,1),uSeed+ch)).x;
  return mix(mix(a,bb,f.x),mix(c,d,f.x),f.y); }
void main(){ vec2 dir=(vUv-0.5); vec3 c;
  if(uCA>0.0){ vec2 off=dir*uCA; c=vec3(texture(uTex,vUv+off).r, texture(uTex,vUv).g, texture(uTex,vUv-off).b); } else c=texture(uTex,vUv).rgb;
  vec2 k=uRes/max(uRes.x,uRes.y); float vd=length(dir*k)*1.414; c*=1.0-uVig*smoothstep(0.35,1.15,vd);
  if(uGrain>0.0){ float cell=max(uCell,1.0); vec2 gp=gl_FragCoord.xy/cell; float amp=uGrain*min(uCell,1.0)*0.9;
    vec3 n; if(uGColor==1) n=vec3(vnoise(gp,0u)+vnoise(gp*1.7,3u), vnoise(gp,1u)+vnoise(gp*1.7,4u), vnoise(gp,2u)+vnoise(gp*1.7,5u))-1.0;
    else n=vec3(vnoise(gp,0u)+vnoise(gp*1.7,3u)-1.0);
    float l=dot(clamp(c,0.0,1.0),vec3(0.2126,0.7152,0.0722)); c+=n*amp*(1.0-0.6*pow(abs(l*2.0-1.0),2.0)); }
  c+=(rnd3(uvec3(uvec2(gl_FragCoord.xy),uSeed+77u))-0.5)/255.0;
  o=vec4(clamp(c,0.0,1.0),1.0); }`,
};

function sh(type, src){ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function prog(vs, fs){ const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs)); gl.bindAttribLocation(p,0,'aPos'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); p.loc={}; return p; }
let triVAO;
function initGL(canvas){
  glc = canvas;
  gl = glc.getContext('webgl2',{alpha:false, antialias:false, preserveDrawingBuffer:false, premultipliedAlpha:false});
  if(!gl) return false;
  const hasFloat = !!gl.getExtension('EXT_color_buffer_float');
  FMT = hasFloat ? {i:gl.RGBA16F, f:gl.RGBA, t:gl.HALF_FLOAT} : {i:gl.RGBA8, f:gl.RGBA, t:gl.UNSIGNED_BYTE};
  P = {}; for(const k in FS) P[k] = prog(VS_FULL, FS[k]);
  triVAO = gl.createVertexArray(); gl.bindVertexArray(triVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindVertexArray(null);
  return true;
}
const U = (p,n) => (n in p.loc) ? p.loc[n] : (p.loc[n]=gl.getUniformLocation(p,n));

function createTarget(w,h){
  const tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,FMT.i,w,h,0,FMT.f,FMT.t,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const fbo=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!ok){ gl.deleteFramebuffer(fbo); gl.deleteTexture(tex); if(FMT.t!==gl.UNSIGNED_BYTE){ FMT={i:gl.RGBA8,f:gl.RGBA,t:gl.UNSIGNED_BYTE}; return createTarget(w,h);} throw new Error('Framebuffer non disponibile '+w+'×'+h); }
  return {tex,fbo,w,h};
}
const pool = new Map(); let live = 0;
function acquire(w,h){ w=Math.max(1,Math.round(w)); h=Math.max(1,Math.round(h)); const k=w+'x'+h; const a=pool.get(k); if(a&&a.length){ live++; return a.pop(); } live++; return createTarget(w,h); }
function release(t){ if(!t) return; live--; const k=t.w+'x'+t.h; if(!pool.has(k)) pool.set(k,[]); pool.get(k).push(t); }
function purgePool(){ for(const a of pool.values()) for(const t of a){ gl.deleteFramebuffer(t.fbo); gl.deleteTexture(t.tex); } pool.clear(); }

function bindT(p, name, t, unit){ gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D, t.tex||t); gl.uniform1i(U(p,name), unit); }
function run(p, target, setup, vao=triVAO, mode=gl.TRIANGLES, count=3){
  gl.useProgram(p);
  if(target){ gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo); gl.viewport(0,0,target.w,target.h); }
  else { gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,glc.width,glc.height); }
  setup && setup(p);
  gl.bindVertexArray(vao); gl.drawArrays(mode,0,count);
}
// sfocatura gaussiana separabile con piramide di dimezzamenti (qualità costante anche a raggi enormi)
function blur(src, sigma){
  if(sigma < 0.35) return src;
  let cur=src;
  while(sigma*(cur.w/src.w) > 9 && cur.w>12 && cur.h>12){
    const n=acquire(Math.ceil(cur.w/2), Math.ceil(cur.h/2));
    run(P.down, n, p=>bindT(p,'uTex',cur,0));
    if(cur!==src) release(cur); cur=n;
  }
  const s=sigma*(cur.w/src.w), tmp=acquire(cur.w,cur.h);
  run(P.blur, tmp, p=>{ bindT(p,'uTex',cur,0); gl.uniform2f(U(p,'uDir'),1/cur.w,0); gl.uniform1f(U(p,'uSigma'),s); });
  const out = (cur!==src) ? cur : acquire(cur.w,cur.h);
  run(P.blur, out, p=>{ bindT(p,'uTex',tmp,0); gl.uniform2f(U(p,'uDir'),0,1/cur.h); gl.uniform1f(U(p,'uSigma'),s); });
  release(tmp);
  return out;
}

/* ---------------- scena (deterministica dal seed) ---------------- */
function scene(seedStr, pal, w, h){
  const rng=mulberry32(hashStr(String(seedStr)));
  const sh=Math.min(w,h), ax=w/sh, ay=h/sh, m=state.mesh;
  const nC=pal.colors.length, N=Math.min(24, Math.max(nC, Math.round(nC*m.density)));
  const pts=new Float32Array(72), labs=new Float32Array(72);
  const order=[...Array(nC).keys()]; for(let i=nC-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [order[i],order[j]]=[order[j],order[i]]; }
  const raw=[]; for(let i=0;i<24;i++) raw.push([rng(),rng(),rng()]);
  for(let i=0;i<N;i++){
    pts[i*3]=(raw[i][0]-0.5)*(ax+0.35); pts[i*3+1]=(raw[i][1]-0.5)*(ay+0.35); pts[i*3+2]=(0.32+raw[i][2]*0.55)*m.blobSize;
    const lab=hex2lab(pal.colors[order[i%nC]]); labs.set(lab,i*3);
  }
  const off=[]; for(let i=0;i<8;i++) off.push(rng()*200-100);
  return {N,pts,labs,off,grainSeed:hashStr(String(seedStr)+'g')>>>0};
}

function renderScene(W, H, ov={}){
  if(glc.width!==W || glc.height!==H){ glc.width=W; glc.height=H; }
  const pal=ov.palette, seed=ov.seed, short=Math.min(W,H), px=v=>v/100*short;
  const S=scene(seed,pal,W,H), m=state.mesh;
  let A=acquire(W,H);
  run(P.mesh, A, p=>{
    gl.uniform2f(U(p,'uRes'),W,H); gl.uniform1i(U(p,'uN'),S.N); gl.uniform3fv(U(p,'uPts'),S.pts); gl.uniform3fv(U(p,'uLab'),S.labs);
    gl.uniform3fv(U(p,'uBaseLab'),hex2lab(pal.base)); gl.uniform1f(U(p,'uBaseW'),pal.baseWeight); gl.uniform1f(U(p,'uPow'),m.power);
    gl.uniform1f(U(p,'uWarp'),m.warp); gl.uniform1f(U(p,'uWarpScale'),m.warpScale); gl.uniform1f(U(p,'uStretch'),m.stretch); gl.uniform1f(U(p,'uAngle'),m.angle*Math.PI/180);
    gl.uniform4f(U(p,'uOff1'),S.off[0],S.off[1],S.off[2],S.off[3]); gl.uniform4f(U(p,'uOff2'),S.off[4],S.off[5],S.off[6],S.off[7]);
  });
  if(m.softness>0){ const b=blur(A,px(m.softness)); if(b!==A){ const B=acquire(W,H); run(P.copy,B,p=>{bindT(p,'uTex',b,0); gl.uniform1i(U(p,'uBic'),b.w!==W?1:0);}); release(b); release(A); A=B; } }
  const mo=state.motion;
  if(mo.amount>0 && mo.length>0){ const B=acquire(W,H); const len=px(mo.length), a=mo.angle*Math.PI/180;
    run(P.motion,B,p=>{ bindT(p,'uTex',A,0); gl.uniform2f(U(p,'uRes'),W,H); gl.uniform2f(U(p,'uDir'),Math.cos(a)*len,Math.sin(a)*len); gl.uniform1f(U(p,'uAmount'),mo.amount); gl.uniform1ui(U(p,'uSeed'),S.grainSeed); });
    release(A); A=B; }
  const f=state.focus;
  if(f.mode!=='off' && f.blur>0){ const b=blur(A,px(f.blur)); const B=acquire(W,H);
    run(P.focus,B,p=>{ bindT(p,'uTex',A,0); bindT(p,'uBlur',b,1); gl.uniform2f(U(p,'uRes'),W,H); gl.uniform2f(U(p,'uC'),f.x/100,1-f.y/100);
      gl.uniform1f(U(p,'uR'),f.radius/100); gl.uniform1f(U(p,'uF'),f.feather/100); gl.uniform1f(U(p,'uAng'),-f.angle*Math.PI/180);
      gl.uniform1i(U(p,'uMode'),f.mode==='radial'?1:2); gl.uniform1i(U(p,'uInv'),f.invert?1:0); });
    if(b!==A) release(b); release(A); A=B; }
  const bl=state.bloom;
  if(bl.intensity>0){ const hw=Math.ceil(W/2), hh=Math.ceil(H/2); const br=acquire(hw,hh);
    run(P.bright,br,p=>{ bindT(p,'uTex',A,0); gl.uniform1f(U(p,'uThr'),bl.threshold); });
    const r=px(bl.radius)/2; const b1=blur(br,r), b2=blur(br,r*2.5), b3=blur(br,r*6); const B=acquire(W,H);
    run(P.bloom,B,p=>{ bindT(p,'uTex',A,0); bindT(p,'uB1',b1,1); bindT(p,'uB2',b2,2); bindT(p,'uB3',b3,3); gl.uniform1f(U(p,'uInt'),bl.intensity); });
    for(const t of [b1,b2,b3]) if(t!==br) release(t); release(br); release(A); A=B; }
  const g=state.grade; { const B=acquire(W,H);
    run(P.grade,B,p=>{ bindT(p,'uTex',A,0); gl.uniform1f(U(p,'uExp'),g.exposure); gl.uniform1f(U(p,'uCon'),g.contrast); gl.uniform1f(U(p,'uSat'),g.saturation);
      gl.uniform1f(U(p,'uVib'),g.vibrance); gl.uniform1f(U(p,'uHue'),g.hue*Math.PI/180); gl.uniform1f(U(p,'uTemp'),g.temp); });
    release(A); A=B; }
  const fi=state.finish;
  run(P.final,null,p=>{ bindT(p,'uTex',A,0); gl.uniform2f(U(p,'uRes'),W,H); gl.uniform1f(U(p,'uCA'),fi.chroma/100*2); gl.uniform1f(U(p,'uVig'),fi.vignette);
    gl.uniform1f(U(p,'uGrain'),fi.grain); gl.uniform1f(U(p,'uCell'),fi.grainSize/100*short); gl.uniform1i(U(p,'uGColor'),fi.grainColor?1:0); gl.uniform1ui(U(p,'uSeed'),S.grainSeed); });
  release(A);
}

/* ---------------- uso nel sito ---------------- */
function pickPalette(){
  // 60% una delle palette predefinite dello Studio, 40% una palette casuale generata come nello Studio
  if(Math.random() < 0.6){ const pr = PRESETS[Math.floor(Math.random()*PRESETS.length)]; return {colors:[...pr.colors], base:pr.base, baseWeight:pr.baseWeight}; }
  return randomPalette();
}
function size(){
  const dpr = Math.min(window.devicePixelRatio||1, 1.5);
  let W = Math.round(innerWidth*dpr), H = Math.round(innerHeight*dpr);
  const k = Math.min(1, 2560/Math.max(W,H)); return [Math.max(1,Math.round(W*k)), Math.max(1,Math.round(H*k))];
}
function fallback(canvas, pal){
  // Senza WebGL2: semplice sfumatura con i colori della stessa palette
  canvas.style.display='none';
  const c = pal.colors;
  document.body.style.background = `radial-gradient(at 20% 25%, ${c[0]}, transparent 60%), radial-gradient(at 80% 30%, ${c[1]}, transparent 55%), radial-gradient(at 50% 85%, ${c[2]}, transparent 60%), ${pal.base}`;
}
export function paintBloom(canvas){
  if(!canvas) return;
  const pal = pickPalette(), seed = randSeedStr();
  let ok = false;
  try{ ok = initGL(canvas); if(ok){ const [W,H]=size(); renderScene(W,H,{palette:pal, seed}); } }
  catch(e){ ok = false; console.warn('Hyper-bloom: WebGL non disponibile', e); }
  if(!ok){ fallback(canvas, pal); return; }
  canvas.dataset.seed = seed;
  let t, lastW = innerWidth;
  addEventListener('resize', () => {
    const [W,H] = size();
    if(innerWidth===lastW && Math.abs(H-glc.height) < 200) return; // barra degli indirizzi su mobile
    lastW = innerWidth; clearTimeout(t);
    t = setTimeout(() => { purgePool(); renderScene(W,H,{palette:pal, seed}); }, 200);
  });
}
