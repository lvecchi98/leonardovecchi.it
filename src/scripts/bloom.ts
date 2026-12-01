// Generatore di sfondi "hyperbloom": fiori sfocati, colori saturi, grana da pellicola.
// A ogni caricamento sceglie un seme casuale e disegna una composizione nuova.
// Provvisorio: da sostituire con il generatore originale di Leonardo quando disponibile.

type Palette = { bg: [string, string]; blooms: string[]; stems: string[]; leaves: string[] };

const PALETTES: Palette[] = [
  // Corallo + blu su crema
  { bg: ['#fbf1dd', '#ece3f6'], blooms: ['#ff5a1f', '#ff4fb8', '#8c6cff', '#ff3b1f', '#ffb38a'], stems: ['#5b7cff', '#7aa0ff'], leaves: ['#3a7bff', '#2fb0c9'] },
  // Rosa + viola crepuscolo
  { bg: ['#f6e3ee', '#d9d3f5'], blooms: ['#ff6fae', '#c45cff', '#7a5cff', '#ff9ec7'], stems: ['#6a5cff', '#9b7bff'], leaves: ['#5a4bd6', '#b06bff'] },
  // Rosso fuoco su menta
  { bg: ['#e3f5ec', '#f7f2e4'], blooms: ['#ff2a12', '#ff6a3d', '#ffb000', '#ff4f6d'], stems: ['#1fa38a', '#2bb5a0'], leaves: ['#13a37a', '#3cc9a4'] },
  // Giallo + cobalto
  { bg: ['#fdf6dc', '#e1ecfb'], blooms: ['#ffc400', '#ff8a00', '#2f5bff', '#ff5ea8'], stems: ['#2f5bff', '#4f7bff'], leaves: ['#1f8fff', '#36c2b4'] },
  // Pesca + verde acqua
  { bg: ['#fde9df', '#dff4f2'], blooms: ['#ff7a59', '#ff4f8b', '#ffa64d', '#6fd0d3'], stems: ['#2aa6a8', '#3bb8a0'], leaves: ['#1d9aa3', '#5cc8b0'] },
];

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function drawScene(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number) {
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const range = (a: number, b: number) => a + rnd() * (b - a);
  const p = pick(PALETTES);
  const s = Math.min(w, h);
  const canBlur = 'filter' in ctx;
  const blur = (k: number) => { if (canBlur) ctx.filter = `blur(${(s * k).toFixed(1)}px)`; };

  // Fondo: sfumatura tra due toni chiari
  const g = ctx.createLinearGradient(0, 0, w * range(-0.2, 0.2), h);
  g.addColorStop(0, p.bg[0]); g.addColorStop(1, p.bg[1]);
  ctx.filter = 'none'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

  // Foglie in basso
  const nLeaves = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < nLeaves; i++) {
    blur(0.035);
    ctx.save();
    ctx.translate(range(0, w), h * range(0.78, 1.0));
    ctx.rotate(range(-0.9, 0.9));
    ctx.fillStyle = alpha(pick(p.leaves), range(0.7, 0.95));
    ctx.beginPath(); ctx.ellipse(0, 0, s * range(0.12, 0.2), s * range(0.06, 0.1), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Fiori: stelo + corolla (a tulipano o tonda)
  const nFlowers = 2 + Math.floor(rnd() * 3);
  for (let i = 0; i < nFlowers; i++) {
    const x = w * ((i + range(0.2, 0.8)) / nFlowers);
    const y = h * range(0.18, 0.48);
    const r = s * range(0.09, 0.16);
    blur(0.02);
    ctx.strokeStyle = alpha(pick(p.stems), range(0.6, 0.85));
    ctx.lineWidth = s * range(0.018, 0.03);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + r * 0.6);
    ctx.quadraticCurveTo(x + range(-1, 1) * s * 0.05, (y + h) / 2, x + range(-1, 1) * s * 0.06, h * 1.05);
    ctx.stroke();

    blur(0.04);
    const c1 = pick(p.blooms); let c2 = pick(p.blooms); if (c2 === c1) c2 = pick(p.blooms);
    if (rnd() < 0.5) {
      const tg = ctx.createLinearGradient(x, y - r * 1.3, x, y + r);
      tg.addColorStop(0, c1); tg.addColorStop(1, c2);
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r * 1.25, range(-0.15, 0.15), 0, Math.PI * 2); ctx.fill();
    } else {
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r * 1.1);
      rg.addColorStop(0, c1); rg.addColorStop(0.6, alpha(c2, 0.9)); rg.addColorStop(1, alpha(c2, 0));
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, r * 1.1, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Bolle di luce
  const nDots = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < nDots; i++) {
    blur(0.03);
    ctx.fillStyle = alpha(pick(p.blooms), range(0.25, 0.5));
    ctx.beginPath(); ctx.arc(range(0, w), range(0, h * 0.6), s * range(0.03, 0.07), 0, Math.PI * 2); ctx.fill();
  }
  ctx.filter = 'none';
}

function render(canvas: HTMLCanvasElement, seed: number) {
  const W = Math.max(1, Math.round(innerWidth * Math.min(devicePixelRatio || 1, 1.5)));
  const H = Math.max(1, Math.round(innerHeight * Math.min(devicePixelRatio || 1, 1.5)));

  // Disegno a bassa risoluzione e ingrandisco in due passaggi: sfocatura morbida anche dove ctx.filter non esiste
  const small = document.createElement('canvas');
  const k = 160 / Math.max(W, H);
  small.width = Math.max(2, Math.round(W * k)); small.height = Math.max(2, Math.round(H * k));
  drawScene(small.getContext('2d')!, small.width, small.height, mulberry32(seed));

  const mid = document.createElement('canvas');
  mid.width = small.width * 4; mid.height = small.height * 4;
  const mctx = mid.getContext('2d')!;
  mctx.imageSmoothingQuality = 'high';
  mctx.drawImage(small, 0, 0, mid.width, mid.height);

  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(mid, 0, 0, W, H);

  // Grana da pellicola
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data; const rnd = mulberry32(seed ^ 0x9e3779b9);
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 22;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

export function paintBloom(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  const seed = (Math.random() * 2 ** 32) >>> 0;
  render(canvas, seed);
  let t: number | undefined;
  let lastW = innerWidth;
  addEventListener('resize', () => {
    // Sui telefoni la barra dell'indirizzo cambia solo l'altezza: ridisegno solo se cambia la larghezza o di molto l'altezza
    if (innerWidth === lastW && Math.abs(canvas.height - innerHeight * Math.min(devicePixelRatio || 1, 1.5)) < 200) return;
    lastW = innerWidth;
    clearTimeout(t); t = window.setTimeout(() => render(canvas, seed), 200);
  });
}
