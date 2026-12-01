# Cassiopea · sito

Sala per feste, incontri e laboratori nel centro di Ossona (MI).
Brief completo e fonte di verità: [`docs/BRIEF.md`](docs/BRIEF.md). Regole di lavoro: [`CLAUDE.md`](CLAUDE.md).

Stack: Astro, Tailwind CSS 4, TypeScript strict; GSAP e Lenis per le animazioni (dalla fase 4). Deploy su Vercel.

## Avvio

Serve Node.js 22.23.4 o successivo.

```bash
npm install
npm run dev      # http://localhost:4321  (componenti: /prova/)
npm run build    # controllo dei tipi + sito statico in dist/
```

## Dove si cambiano i dati

Solo in `src/content/`:

- `settings.json`: nome, indirizzo, numero WhatsApp (solo cifre, con prefisso, senza +), social, capienza, dominio
- `prezzi.json`: fasce, orari e prezzi. Finché i prezzi sono `null` il sito mostra "Prezzi su richiesta"
- `occasioni/*.md`: una scheda per occasione (testi, foto, messaggio WhatsApp)
- `faq.json`, `regole.json`

I valori ancora da compilare sono tra `[parentesi quadre]` e nella pagina compaiono evidenziati.

## Logo

Il logo è SVG inline in `src/components/brand/Logo.astro` (versioni `full`, `compact`, `symbol`; tono `color` o `negative`).
I tracciati arrivano dal logo ufficiale `docs/logo/cassiopea-ufficiale.pdf` (Illustrator):
`tools/genera-logo.mjs` li divide in lettere e parti della tartaruga e scrive `src/components/brand/logo-data.ts`.

```bash
node tools/genera-logo.mjs
```

## Struttura

```
src/
  components/brand/   Logo, Star, ConstellationLine, Dome
  components/ui/      Button, Chip, Card, Accordion, Icon (+ icons.ts)
  content/            dati e testi del locale
  lib/                site.ts (dati validati), whatsapp.ts, content.ts, motion.ts
  layouts/Base.astro
  pages/              index (provvisoria), prova, favicon.svg
  styles/global.css   token di palette, font, scala, movimento
```

Crediti delle foto: [`CREDITS.md`](CREDITS.md).
