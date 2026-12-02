# leonardovecchi.it

Sito personale di Leonardo Vecchi: Home, CV e Diario, in italiano e inglese. Costruito con [Astro](https://astro.build) e pubblicato su GitHub Pages.

## Scrivere un post nel Diario

1. Crea un file in `src/content/diario/`, per esempio `2026-12-02-nome-post.md`. Il nome del file diventa l'indirizzo del post.
2. In cima metti l'intestazione:

```markdown
---
title: Titolo del post
date: 2026-12-02
tipo: letture        # letture | pensieri | ascolti | visioni | progetti
lang: it             # it (predefinito) oppure en
opera: Titolo del libro, disco o film   # facoltativo
autore: Nome autore                     # facoltativo
voto: 4                                  # facoltativo, da 1 a 5
link: https://...                        # facoltativo
draft: false                             # true = non pubblicato
---

Testo del post in Markdown.
```

3. Salva e fai commit: dopo circa un minuto il sito si aggiorna da solo.

Da browser: su GitHub apri `src/content/diario/`, premi **Add file → Create new file**, incolla l'intestazione e scrivi.

## Modificare il CV o la presentazione

- Esperienze (CV): `src/data/cv.ts` (versione italiana e inglese).
- Nome, ruolo, email, LinkedIn e presentazione della Home: `src/data/profile.ts`.

## Sviluppo in locale

```bash
npm install
npm run dev      # anteprima su http://localhost:4321
npm run build    # genera il sito in dist/
```
