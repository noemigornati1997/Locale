# Spazio Cassiopea — regole del progetto

- Fonte di verità: docs/BRIEF.md. In caso di dubbio, chiedi invece di inventare.
- Stack: Astro, Tailwind, GSAP (ScrollTrigger, SplitText), Lenis, TypeScript strict, deploy su Vercel.
- Palette solo dai token (--ivory, --night, --sage, --gold…). Nessun colore scritto a mano (fuori dal CSS: src/components/brand/brand-colors.ts).
- Font solo dai tre token --font-label (font del logo, maiuscolo spaziato: classi eyebrow e label-caps, mai per paragrafi), --font-display (titoli H1-H3, corsivo sobrio per 1-3 parole) e --font-body (Jost). Nessun font-family né peso/asse scritto nei componenti: le impostazioni stanno in :root (--label-*, --display-*).
- Capienza sempre da settings.json (25-30). La TV non esiste: mai citarla né disegnarla.
- Dati del locale solo in src/content/. Link WhatsApp solo tramite src/lib/whatsapp.ts.
- Animazioni solo tramite src/lib/motion.ts e attributi data-reveal, data-split, data-mask, data-draw, data-parallax, data-twinkle, data-count.
- Animare solo transform, opacity, clip-path e proprietà SVG.
- Ogni animazione ha una versione per prefers-reduced-motion.
- Il sito deve essere leggibile per intero senza JavaScript.
- Niente emoji, niente easing bounce o elastic, niente cursori personalizzati.
- Testi in italiano, al "voi", frasi brevi.
- Prima di dichiarare finita una fase: build senza errori, controllo a 375px, 768px e 1280px, controllo da tastiera.
