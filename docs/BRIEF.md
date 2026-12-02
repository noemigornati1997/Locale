# Spazio Cassiopea — Brief sito per Claude Code

Nov 23, 2026 · @Noemi

## 1. Obiettivo e contesto

Rifare da zero il sito di Spazio Cassiopea con il nuovo brand, uno stile moderno e un sistema di animazioni curato. L'obiettivo commerciale resta uno solo: far arrivare richieste di disponibilità su WhatsApp. La bozza attuale è su [locale-gold.vercel.app](https://locale-gold.vercel.app/).

**Il locale.** Sala da affittare a ore nel centro di Ossona (MI), per 25-30 persone. Il cibo lo portano gli ospiti, non si cucina: ci sono fornetto per scaldare, frigorifero, angolo bimbi e bagno interno. Non c'è la TV e non ci sarà: il sito non la cita e non la fa intuire in nessun modo (testi, illustrazioni, disposizioni della sala). Le pulizie finali sono comprese. Le fasce sono mattina, pomeriggio, sera o tutta la giornata.

**A chi parla.** Il pubblico principale sono genitori 28-45 anni della zona che organizzano compleanni dei figli. Seguono gruppi di amici (serate), allenatori e rappresentanti di classe (cene di classe e di squadra). Un pubblico secondario, nei giorni feriali, sono professionisti che cercano uno spazio per corsi e riunioni.

**Cosa tenere della bozza.** Restano i testi (chiari e caldi, vanno solo accorciati), la struttura per occasioni, il form che compone il messaggio WhatsApp, la mappa caricata solo al clic e il bottone WhatsApp fisso.

**Cosa cambia.** Cambiano tutto lo stile grafico, le icone (via le emoji), il ritmo della pagina e il movimento. Si aggiungono prezzi indicativi, un calcolatore del costo a testa e la storia del nome.

**Il principio guida.** Il marchio nasce dalla tartaruga di Momo, che non ha fretta. Il sito deve essere vivo e animato, ma con movimenti lenti, morbidi e intenzionali: mai frenetico, mai rimbalzante. Ogni animazione deve sembrare il tempo che rallenta, non uno spettacolo.

## 2. Identità di marca

Il logo è la scritta CASSIOPEA in Fraunces maiuscolo (peso 560, dimensione ottica 144, SOFT 0, WONK 0) con sotto "INCONTRI, FESTE E LABORATORI" in Jost 500 maiuscolo. La "O" è una tartaruga vista dall'alto: il guscio è l'anello della lettera; testa ovale in alto, quattro zampe ovali ruotate di ±38° (le anteriori più grandi), coda a triangolo in basso, separate dal guscio da una sottile fessura. Tutto a forme piene, senza stelle né occhi, nel colore `--night`.

**Logo.** Logo ufficiale in `docs/logo/cassiopea-ufficiale.pdf`; `tools/genera-logo.mjs` ne estrae i tracciati in `src/components/brand/logo-data.ts` (nessun font caricato) e `Logo.astro` lo disegna come SVG inline animabile per parti (`spazio`, `wordmark`, `shell`, `head`, `leg-fl`…`leg-br`, `tail`). La testa della tartaruga è anche la "O" di SPAZIO. Tre versioni: completo (header desktop e footer), solo CASSIOPEA, solo simbolo (header mobile e favicon), ciascuna anche in negativo per il footer scuro.

### Palette (token CSS)

| Token | Hex | Uso |
| --- | --- | --- |
| `--ivory` | #F5EFE3 | Sfondo principale |
| `--ivory-soft` | #FBF8F2 | Card, superfici rialzate |
| `--line` | #DDD3C2 | Bordi e divisori |
| `--night` | #4D5C45 | Il verde del logo: titoli, testo forte, sezioni scure |
| `--night-deep` | #2F3A2B | Footer, sezione "notte" |
| `--sage` | #6F8467 | Elementi grafici, illustrazioni |
| `--sage-ink` | #56694F | Testo piccolo salvia (contrasto AA su avorio) |
| `--sage-light` | #C8D5BE | Dettagli e occhielli su fondo scuro (AA sul verde) |
| `--gold` | #C9A14A | Stelle, accenti, sottolineature (mai testo piccolo su avorio) |
| `--gold-soft` | #E8D7A8 | Glow, sfondi evidenziati |
| `--text` | #2B3327 | Testo corrente |

Nota (24/11/2026): la palette è passata dal blu al verde del logo. Dove il brief dice "blu notte" si intende ora `--night`, cioè il verde.

Regole: avorio come base, verde come colore forte, oro solo come accento (stelle, linee, un dettaglio per sezione). Niente gradienti arcobaleno né colori saturi. Le sezioni scure (blu notte) sono il "cielo" e si alternano con quelle chiare.

### Tipografia

Aggiornata il 25/11/2026: la tipografia segue lo stile del logo. Esistono solo tre token, definiti in `src/styles/global.css` (`@theme`), con le classi Tailwind `font-label`, `font-display`, `font-body`. Nessun `font-family` scritto nei componenti.

| Token | Font | Uso |
| --- | --- | --- |
| `--font-label` | Fraunces, come la scritta del logo (peso 560, SOFT 0, WONK 0), maiuscolo, spaziatura 0.16em | Occhielli, etichette, voci di menu, numeri dei passi, piccoli titoli. Mai per paragrafi. Classi `eyebrow` (salvia) e `label-caps` (colore libero). |
| `--font-display` | Fraunces classico (SOFT 0, WONK 0, peso 460, dimensione ottica automatica): lo stesso font del logo. Scelto il 25/11/2026 al posto di Cormorant Garamond | Titoli e grandi frasi editoriali. Corsivo sobrio (SOFT 0, WONK 0) per al massimo 1-3 parole per titolo. |
| `--font-body` | Jost, peso 400 e 500 | Testo, bottoni, form, interfaccia. |

- Le impostazioni di peso, assi e spaziatura sono variabili in `:root` (`--label-*`, `--display-*`): si cambiano lì, non nei componenti.
- **Scala:** fluida con `clamp()`. H1 da 44px (mobile) a 96px (desktop); H2 da 32px a 60px; testo 17-19px, interlinea 1.6; etichette 13px.
- Font self-hosted (pacchetti `@fontsource-variable`), solo caratteri latini (unicode-range), `font-display: swap`, preload del solo font dei titoli.
- L'immagine di condivisione (`/og-image.jpg`, 1200x630) è generata in build da `src/pages/og-image.jpg.ts` con il logo in tracciati e una foto. I colori per i file che non leggono il CSS (favicon, immagine di condivisione) stanno in `src/components/brand/brand-colors.ts`, copia dei token.

### Tono di voce

Diretto, caldo, al "voi", frasi brevi. Si parla di tempo insieme, non di "location" o "eventi". Mantenere i testi della bozza come base, togliendo le ripetizioni (vedi sezione 6).

### Elementi grafici ricorrenti

- **Stelle a quattro punte** (la stessa forma del logo), usate come segnaposto, puntini di elenco e piccoli decori.
- **Linea di costellazione:** linea sottile oro che collega punti, usata come divisore tra sezioni e come filo conduttore dello scroll.
- **Cupola:** l'arco del guscio come forma di maschera per foto e card (angoli superiori molto arrotondati, base dritta).
- **Icone:** set a linea su misura, tratto 1.5px, angoli arrotondati, nello stile del logo. Niente emoji in tutto il sito.

## 3. Stack tecnico e struttura

Si resta su Astro e Vercel, come la bozza attuale. Il sito è quasi tutto statico: Astro lo serve veloce e carica JavaScript solo dove serve (calcolatore, form, animazioni).

| Livello | Scelta | Note |
| --- | --- | --- |
| Framework | Astro (ultima versione stabile) | Pagine statiche, componenti `.astro`, "isole" solo per le parti interattive |
| Stile | Tailwind CSS (ultima versione stabile) | Token di palette e font definiti nel tema; niente CSS sparso |
| Animazioni | GSAP + ScrollTrigger + SplitText | GSAP oggi è gratuito con tutti i plugin; gestisce scroll, testo e SVG |
| Scroll morbido | Lenis | Integrato con ScrollTrigger; disattivato con "riduci movimento" |
| Interattività | Preact o JS vanilla nelle isole Astro | Calcolatore, form WhatsApp, calendario |
| Contenuti | Content collections di Astro (file Markdown/JSON) | Occasioni, FAQ, prezzi, regole modificabili senza toccare il codice |
| Immagini | `astro:assets` | AVIF/WebP, dimensioni responsive, lazy load |
| Hosting | Vercel | Deploy da GitHub, preview per ogni modifica |

### Struttura cartelle

```
src/
  components/
    brand/        Logo.astro, Star.astro, ConstellationLine.astro, Dome.astro
    layout/       Header.astro, Footer.astro, StickyWhatsApp.astro
    sections/     Hero, Occasioni, Storia, Spazio, ComeFunziona, Prezzi, PercheQui, Domande, Contatti
    islands/      Calcolatore, FormWhatsApp, Disponibilita, Galleria
    ui/           Button, Chip, Card, Accordion, Icon
  content/
    occasioni/    un file per occasione (titolo, testo, foto, punti, messaggio WhatsApp)
    faq.json
    regole.json
    prezzi.json
    settings.json nome, indirizzo, numero WhatsApp, social, orari
  lib/
    motion.ts     setup GSAP, Lenis, preset di animazione, gestione reduced-motion
    whatsapp.ts   costruzione dei link wa.me
    tracking.ts   eventi di conversione
  pages/
    index.astro
    corsi-e-riunioni.astro
    privacy.astro
  styles/
    global.css    variabili, font, base
```

### Regole per lo sviluppo

- Tutti i dati del locale (nome, numero WhatsApp, indirizzo, prezzi, social) vivono solo in `settings.json` e `prezzi.json`. Nessun numero o indirizzo scritto a mano nei componenti.
- Ogni animazione passa da `lib/motion.ts`: niente animazioni scritte a caso nei singoli componenti.
- Le pagine devono funzionare complete anche senza JavaScript. Le animazioni sono un miglioramento, non un requisito per leggere i contenuti.
- TypeScript in modalità strict.

## 4. Direzione visiva e principi di animazione

Lo stile si riassume in "editoriale caldo": tanto spazio vuoto, titoli serif grandi, foto con forme morbide e un racconto che scorre come una serata, dal pomeriggio alla notte. Riferimento di qualità: i siti di hotel boutique e i brand di design di oggi, non le sale feste o le ludoteche.

### Direzione visiva

- **Dal giorno alla notte.** La pagina parte chiara (avorio) e si scurisce lentamente verso il basso, fino al blu notte della sezione contatti e del footer, dove compare la costellazione completa. È il filo narrativo visivo di tutto il sito.
- **Griglia ampia.** Contenitore massimo 1280px, margini generosi (24px mobile, 64-96px desktop), spazio verticale tra sezioni di 120-160px su desktop.
- **Foto con forme.** Foto in maschere a cupola (arco in alto, base dritta) o con angoli molto arrotondati (24-32px). Mai foto quadrate a tutta larghezza con bordi netti.
- **Composizioni asimmetriche.** Testo e immagini sfalsati, foto che si sovrappongono leggermente, piccole stelle oro come punti di ancoraggio.
- **Texture leggera.** Una grana di carta molto sottile (rumore SVG al 3-4% di opacità) sullo sfondo avorio, per togliere l'effetto "digitale piatto".
- **Bottoni.** Forma a pillola, blu notte pieno con testo avorio (primario) o contorno sottile (secondario). Al passaggio del mouse una piccola stella oro scorre accanto alla freccia.

### I cinque principi del movimento

1. **Lento ma reattivo.** Durate tra 0.6s e 1.2s per le entrate, 0.25-0.4s per gli stati (hover, clic). Nessun elemento deve far aspettare l'utente per leggere.
2. **Una sola curva di easing di base.** `power3.out` per le entrate, `power2.inOut` per i movimenti legati allo scroll. Mai `bounce`, `elastic` o rimbalzi.
3. **Coreografia, non caos.** In ogni sezione entra prima il titolo, poi il testo, poi le immagini, con ritardi a cascata di 0.08-0.12s. Massimo un "momento wow" per sezione.
4. **Il movimento racconta.** Le stelle si accendono, la linea della costellazione si disegna, la tartaruga avanza. Ogni animazione ha un significato legato al brand, nessuna è decorativa fine a sé stessa.
5. **Rispetto per chi non vuole movimento.** Con `prefers-reduced-motion` attivo, tutte le animazioni diventano semplici dissolvenze brevi o spariscono, e lo scroll morbido si spegne.

### Da evitare

Parallax esagerati, testo che vola da lontano, elementi che ruotano, cursori personalizzati invadenti, caricamenti iniziali che bloccano la pagina, autoplay di video con audio, effetti "glitch" o neon, emoji.

## 5. Sitemap e architettura

Il sito ha una homepage lunga a sezioni, una pagina per corsi e riunioni e una pagina privacy. La homepage passa da 11 a 10 blocchi ma diventa più corta, perché le ripetizioni spariscono.

**Pagine**

- `/` Homepage (la pagina che converte)
- `/corsi-e-riunioni/` Pagina per il pubblico feriale e professionale
- `/privacy/` Informativa privacy e cookie

**Ordine delle sezioni in homepage**

1. Hero: "Un posto dove ritrovarsi", con occasione che cambia a rotazione
2. Occasioni: card per compleanno dei bimbi, serata tra amici, cene di classe e squadra, spazio corsi
3. La storia del nome: Cassiopea, la tartaruga che non ha fretta (nuova)
4. Lo spazio: cosa trovate, con galleria
5. Come funziona: cinque passi lungo la costellazione
6. Prezzi e calcolatore a testa (nuova)
7. Perché qui: confronto compatto con ristorante, casa e ludoteca
8. Domande e regole della casa, unite in una sola sezione a fisarmonica
9. Contatti: form WhatsApp, mappa, indirizzo (sezione scura, "la notte")
10. Footer

**Menu.** Le voci restano poche: Occasioni, Lo spazio, Prezzi, Domande, Corsi e riunioni, più il bottone "Chiedi disponibilità" sempre visibile. Su mobile il menu si apre a tutto schermo su fondo blu notte.

## 6. Homepage sezione per sezione

Ogni sezione è descritta con contenuto, layout e animazione. I testi tra virgolette sono una base: si possono rifinire, ma il senso resta.

### 6.0 Ingresso pagina e header

- **Caricamento.** Nessuna schermata di caricamento. Al primo frame la pagina è già leggibile. Entro 1.2s, una sola volta per sessione: le cinque stelle del logo nell'header si accendono una dopo l'altra (scala da 0 a 1 e opacità, 0.08s di distanza tra una e l'altra), poi la linea oro le collega disegnandosi (animazione di `stroke-dashoffset`).
- **Header.** Trasparente sopra l'hero. Dopo 80px di scroll diventa avorio semitrasparente con sfocatura dello sfondo e una linea sottile in basso. Si nasconde scorrendo verso il basso e riappare scorrendo verso l'alto.
- **Logo nell'header.** Versione orizzontale su desktop, solo simbolo su mobile. Al passaggio del mouse la testa della tartaruga avanza di 2px e l'occhio "sbatte" (la curva si appiattisce e torna, 0.3s).

### 6.1 Hero

**Contenuto.** Occhiello "Ossona centro · sala per 25-30 persone", con spazio sufficiente sotto l'header. Titolo fisso: "Uno spazio tutto vostro, / *per tutto il tempo che serve.*" (seconda riga in corsivo Fraunces). Sotto, una riga a rotazione in Jost: "Per " + \[occasione\], con cinque occasioni: il compleanno di Leo, la serata tra amici, la cena di squadra, la festa di fine anno, il corso del martedì. Niente partite (non c'è la TV), niente pranzi cucinati (nel locale non si cucina) e niente ricorrenze di famiglia. Le occasioni, con foto e messaggi, stanno in `src/content/hero.json`. Sottotitolo: "Il salotto grande che a casa non hai. Voi portate il cibo e gli invitati, a pulire pensiamo noi." Due bottoni: "Chiedi disponibilità" (primario, va ai contatti) e "Scopri lo spazio" (secondario).

**Layout.** Desktop: testo a sinistra, a destra una foto grande in maschera a cupola con due foto più piccole sovrapposte e sfalsate e le nuvolette chat sopra la foto. Mobile: testo sopra, foto a cupola sotto a tutta larghezza. Sotto i bottoni una fila di chip delle occasioni (vedi 6.2), che sono anche scorciatoie.

**Animazione (componente `HeroConstellation`).**

- Accanto alla riga a rotazione, una piccola W di cinque stelle (stessa forma del logo), inizialmente spente (opacità 0.25).
- Ogni 3.8s la parola esce verso l'alto e la nuova entra dal basso (0.6s, `power3.out`); si accende la stella successiva (scala da 0.6 a 1, opacità 1, colore oro) e la linea oro si disegna fino a lei (`stroke-dashoffset`). Alla quinta, tutte le stelle pulsano una volta insieme, pausa di 1.2s, poi si spengono dolcemente e il ciclo riparte.
- A ogni cambio occasione la foto nella cupola cambia in dissolvenza incrociata (1.2s) con zoom da 1.06 a 1. Una foto per occasione, definita nel file di contenuto.
- Nuvolette chat sopra la foto: due messaggi per occasione (nel contenuto), che compaiono uno dopo l'altro (salita di 12px e dissolvenza, 0.5s, 0.9s di distanza) e svaniscono prima del cambio. Fondo avorio chiaro, angoli 18px, ombra leggera, Jost 15px, piccola coda come una chat. Niente emoji.
- Un filo oro sottile corre lungo il bordo ad arco della cupola durante ogni occasione, come un timer, e si ridisegna a ogni ciclo.
- Le due foto piccole fluttuano: y ±6px, cicli di 6s e 7.5s, sfasati.
- Tutto si ferma quando l'hero non è visibile o la scheda è nascosta.
- Con `prefers-reduced-motion`: niente rotazione automatica, tutte e cinque le stelle accese, prima occasione fissa; le occasioni restano raggiungibili dai chip sotto. La riga a rotazione ha `aria-live="off"`; i lettori di schermo leggono un testo con tutte le occasioni.
- Tre o quattro piccole stelle oro sparse sullo sfondo "respirano" (opacità da 0.4 a 1, ciclo di 4-6s, ognuna sfasata).
- In basso al centro un piccolo indicatore di scroll: una mini tartaruga a linee che avanza lentamente di qualche pixel e torna, in loop.

### 6.2 Occasioni

**Contenuto.** Titolo "Uno spazio, *tante occasioni*". Quattro occasioni, ognuna con foto, titolo, frase, tre punti di cosa trovate e un bottone con messaggio WhatsApp precompilato specifico. I testi sono quelli della bozza, ridotti.

**Layout.** Desktop: a sinistra la lista delle quattro occasioni (grandi, in Fraunces), a destra la card dell'occasione attiva con foto a cupola, testo e bottone. Al passaggio del mouse sulla lista l'occasione si attiva, senza bisogno di cliccare. Mobile: carosello orizzontale di card a scorrimento con aggancio (scroll-snap) e indicatore a stelline.

**Animazione.**

- Cambio occasione: la foto esce con una maschera che si chiude dall'alto e la nuova si apre dal basso (`clip-path`, 0.7s); il testo cambia con dissolvenza e salita di 12px.
- Una piccola stella oro scorre lungo la lista e si ferma accanto all'occasione attiva.
- Le chip nell'hero portano qui e attivano l'occasione scelta, con scroll morbido.

### 6.3 La storia del nome (nuova)

**Contenuto.** Sezione breve, emotiva. Occhiello "Perché Cassiopea". Testo base: "In un libro che tanti di noi hanno letto da ragazzi c'è una tartaruga di nome Cassiopea. Non ha mai fretta, eppure arriva sempre al momento giusto. Ci è sembrata la compagna perfetta per un posto dove il tempo si passa insieme, senza correre." Seconda riga: "Cassiopea è anche una costellazione: cinque stelle che, insieme, disegnano una forma che si riconosce da lontano. Come le persone che si ritrovano qui." Il testo cita il romanzo solo a parole; nessuna immagine o illustrazione del libro.

**Layout.** Fondo blu notte a tutta larghezza (primo assaggio di "notte"). Al centro il simbolo grande, sotto il testo in Fraunces chiaro, centrato, larghezza massima 640px.

**Animazione (il "momento wow" del sito).** Sezione fissata in pagina (pin) per circa 1.5 altezze di schermo, guidata dallo scroll:

1. Il cielo è vuoto; compaiono le stelle una alla volta, in ordine, mentre si scorre.
2. La linea oro le collega disegnando la W.
3. Sotto la W si disegna il contorno della cupola del guscio, poi corpo, zampe e testa: la costellazione diventa la tartaruga.
4. Infine compare il testo, frase per frase.

Su mobile la stessa sequenza parte da sola quando la sezione entra nello schermo, senza blocco dello scroll.

### 6.4 Lo spazio

**Contenuto.** Titolo "Semplice, caldo, *pronto per voi*". Sei dotazioni con icona a linea su misura: tavoli e sedie (fino a 25-30 persone), angolo bimbi, pulizie comprese, fornetto per scaldare, frigorifero, bagno interno. Una nota in evidenza: "Il cibo lo portate voi: qui non si cucina, ma c'è tutto per scaldare e tenere al fresco." Poi la galleria.

**Layout.** Le dotazioni in griglia 3x2 (desktop) o 2x3 (mobile) di card avorio chiaro con bordo sottile. Galleria sotto: una fascia orizzontale di foto con forme diverse (cupola, arrotondata, verticale) come carosello a scorrimento con aggancio, su tutti gli schermi. Non deve mai bloccare lo scorrimento verticale della pagina. Clic su una foto: si apre a tutto schermo con frecce e chiusura (lightbox accessibile da tastiera).

**Animazione.**

- Le card entrano a cascata salendo di 24px.
- Le icone si disegnano al primo ingresso (tratto da 0 a 100%, 0.8s).
- Al passaggio del mouse la card si alza di 4px e la stellina nell'angolo si accende.
- Galleria: nessuna sezione fissata né scorrimento legato allo scroll verticale (tolto perché bloccava la pagina).
- Etichetta piccola finché non ci sono le foto vere: "Foto indicative: le immagini del locale arrivano a fine lavori".

### 6.5 Come funziona

**Contenuto.** Titolo "Cinque passi, *zero pensieri*". I passi diventano cinque, uno per stella:

1. Scriveteci su WhatsApp con l'occasione e quanti siete.
2. Scegliete data e fascia: mattina, pomeriggio, sera o tutta la giornata.
3. Confermate con una piccola cauzione.
4. Ritirate le chiavi (la prima volta di persona, poi con la cassetta a codice).
5. Festeggiate: alle pulizie pensiamo noi.

**Layout.** Desktop: i cinque passi disposti come le stelle della W, collegati dalla linea; ogni stella ha numero, titolo e frase. Mobile: lista verticale con una linea oro che scende a lato e una stella per ogni passo.

**Animazione.** Mentre si scorre la linea si disegna da una stella all'altra e ogni passo si accende quando la linea lo raggiunge (scroll scrub). È il gesto della costellazione usato come guida.

### 6.6 Prezzi (sospesa)

Per ora la sezione prezzi non si mostra e la voce "Prezzi" esce dal menu: il prezzo dipende dalla richiesta. Al suo posto, in fondo a "Come funziona", un trafiletto "Quanto costa?": il prezzo dipende dal giorno (in settimana, sabato, domenica o festivo) e dalla fascia, con l'elenco delle quattro fasce e i loro orari e il bottone WhatsApp "Chiedete il prezzo". Testi in `prezzi.json` → `trafiletto`. Card prezzi e calcolatore (sezione 8.1) restano in attesa di decisione.

### 6.7 Perché qui

**Contenuto.** Titolo "«Dove ci vediamo?» *Qui.*" con a destra "Da Cassiopea la festa costa meno, in tutti i sensi. Ecco su cosa risparmiate." Griglia bento con quattro risparmi: Soldi (verde, con box di confronto prezzi da `prezzi.json` → `confronto`, nascosto finché mancano gli importi, e bottone preventivo), Tempo, Fatica, Pensieri (con la foto dell'angolo bimbi). Testi in `src/content/perche.json`.

**Layout e animazione.** Da 900px: 3 colonne (1.15fr 1fr 1fr) su 2 righe, Soldi alto due righe, Pensieri largo due colonne. Sotto i 900px riquadri impilati. Entrata a cascata; i riquadri crema si alzano di 2px al passaggio del mouse (non con "riduci movimento").

### 6.8 Domande e regole della casa

**Contenuto.** Una sola sezione "Prima che ce lo chiediate", con due gruppi a fisarmonica: "Domande frequenti" (le sei della bozza) e "Le regole della casa" (le sei regole, una riga ciascuna). Eliminare dalle risposte le ripetizioni su cibo e pulizie già spiegate sopra.

**Animazione.** Apertura delle risposte con altezza animata (0.4s) e il segno + che ruota di 45° diventando ×. Aprire una domanda chiude le altre del gruppo.

### 6.9 Contatti (sezione "notte")

**Contenuto.** Titolo "Chiedete una data, *vi rispondiamo su WhatsApp*". A sinistra indirizzo, WhatsApp, Instagram e Facebook e la mappa caricata solo al clic. A destra il form che compone il messaggio (sezione 8).

**Layout.** Fondo blu notte profondo, testo avorio, campi del form su superfici leggermente più chiare. Sullo sfondo un cielo con poche stelle oro molto tenui e, in alto a destra, la costellazione di Cassiopea completa.

**Animazione.** Le stelle dello sfondo hanno un leggerissimo parallax legato al movimento del mouse (massimo 8px, solo desktop). L'anteprima del messaggio si aggiorna mentre si compila, con il testo nuovo che compare in dissolvenza. Al clic su "Apri WhatsApp" la tartaruga del footer "fa un passo" e una stella cadente attraversa il cielo.

### 6.10 Footer

Logo in negativo, frase "Il salotto grande che a casa non hai", link di navigazione, contatti, link privacy, crediti foto. Una tartaruga a linee cammina lentamente da sinistra a destra lungo il bordo superiore del footer, in loop lunghissimo (circa 40s per attraversare), che si ferma quando non è visibile.

### 6.11 Bottone WhatsApp fisso

Pillola in basso a destra (mobile: barra in basso a tutta larghezza con "Chiedi disponibilità"). Compare solo dopo aver superato l'hero e si nasconde quando la sezione contatti è a schermo. Entrata: sale dal basso con dissolvenza, 0.5s.

## 7. Pagina Corsi e riunioni

Stessa identità della homepage, ma con un tono più sobrio e meno animazioni: parla a chi cerca uno spazio di lavoro nei giorni feriali. L'obiettivo è lo stesso, una richiesta su WhatsApp.

**Pubblico.** Insegnanti di yoga, pilates e ginnastica dolce, corsi per genitori e neogenitori, associazioni, piccoli team aziendali, formatori, gruppi di lettura.

**Sezioni**

1. **Hero.** "Uno spazio tranquillo per *imparare e lavorare insieme*". Sottotitolo su orari feriali, centro di Ossona, fino a \[CAPIENZA CORSI\] persone. Bottone "Chiedi disponibilità". Foto della sala allestita in modo neutro.
2. **Per chi è.** Quattro card con icona: corsi e lezioni, riunioni e formazione, associazioni, incontri ricorrenti.
3. **Allestimenti.** Tre configurazioni illustrate con piccoli schemi a linee (vista dall'alto): a platea, a tavolo unico, spazio libero a terra per attività corporee. Al passaggio del mouse lo schema si "riordina" con le sedie che scivolano nella nuova posizione (animazione SVG, 0.8s).
4. **Dotazioni.** Pulizie finali comprese, Wi-Fi \[DA CONFERMARE\], tavoli e sedie, bagno, riscaldamento, centro paese facile da raggiungere.
5. **Formule.** Uso singolo a ore e pacchetti ricorrenti (per esempio un pomeriggio a settimana), con prezzi indicativi da `prezzi.json`.
6. **Domande.** Quattro o cinque domande specifiche (ricorrenza, deposito materiale, fattura, orari).
7. **Contatti.** Stesso form WhatsApp della homepage, con occasione già impostata su "Corsi e riunioni" e un campo in più "Una volta o ricorrente".

**Animazioni.** Solo entrate a cascata e lo schema degli allestimenti. Nessuna sezione fissata in pagina e nessuna sequenza lunga.

## 8. Componenti interattivi

I tre componenti interattivi sono il calcolatore, il form WhatsApp e, in una seconda fase, le disponibilità. Tutti leggono i dati da `prezzi.json` e `settings.json`.

### 8.1 Calcolatore "quanto costa a testa"

**Cosa fa.** L'utente sceglie la fascia e il numero di persone e vede subito il costo indicativo a testa. Trasforma la frase "pochi euro a testa" in un numero concreto.

**Campi**

- Fascia: quattro bottoni a scelta singola (Mattina, Pomeriggio, Sera, Tutta la giornata), con orario sotto.
- Giorno: due bottoni (Feriale, Sabato e domenica), se i prezzi cambiano nel weekend.
- Persone: cursore da 10 a 40, a passi di 1, con il numero grande accanto. Su mobile anche i bottoni − e +.

**Risultato.** Riga grande: "circa **\[X\] € a testa**". Sotto, in piccolo: "\[TOTALE\] € in totale per la fascia · pulizie comprese". Il calcolo è `prezzo fascia ÷ persone`, arrotondato per eccesso a 0,50 €.

**Azione.** Bottone "Chiedi questa data su WhatsApp" che porta al form dei contatti con fascia e persone già compilate.

**Animazione.** Il numero a testa scorre verso il nuovo valore (0.5s). Sopra il cursore, piccole sagome di persone a linee si aggiungono o spariscono con il numero, a gruppi di cinque.

**Formato di `prezzi.json` (esempio con segnaposto)**

```json
{
  "valuta": "EUR",
  "fasce": [
    { "id": "mattina", "nome": "Mattina", "orario": "[ORARIO]", "feriale": null, "weekend": null },
    { "id": "pomeriggio", "nome": "Pomeriggio", "orario": "[ORARIO]", "feriale": null, "weekend": null },
    { "id": "sera", "nome": "Sera", "orario": "[ORARIO]", "feriale": null, "weekend": null },
    { "id": "giornata", "nome": "Tutta la giornata", "orario": "[ORARIO]", "feriale": null, "weekend": null }
  ],
  "cauzione": null,
  "note": "Prezzi indicativi, preventivo esatto su WhatsApp"
}
```

Finché i prezzi sono `null`, il calcolatore e le card prezzo non si mostrano e al loro posto compare "Prezzi su richiesta" con il bottone WhatsApp. Così il sito si può pubblicare anche prima di avere i numeri.

### 8.2 Form "Chiedi disponibilità" su WhatsApp

**Cosa fa.** Come nella bozza: l'utente compila pochi campi e il sito scrive il messaggio WhatsApp al posto suo.

**Campi.** Occasione (chip a scelta singola, con le quattro occasioni più "Altro"), data (calendario), fascia, numero di persone, nome. Tutti obbligatori tranne il nome.

**Anteprima.** Una "nuvoletta" in stile chat mostra il messaggio che si sta componendo, aggiornato a ogni campo. Esempio: "Ciao! Sono Giulia, vorrei organizzare un compleanno dei bimbi sabato 14 marzo, di pomeriggio, per circa 25 persone. È libero? Mi dite il prezzo?"

**Invio.** Il bottone "Apri WhatsApp" apre `https://wa.me/<numero>?text=<messaggio codificato>`. Il numero arriva da `settings.json` in formato internazionale senza + né spazi. Oggi i link della bozza non hanno il numero: va corretto ovunque passando da `lib/whatsapp.ts`.

**Validazione.** Messaggi di errore gentili sotto il campo, mai in finestre a comparsa. Le date passate non si possono scegliere.

**Opzionale, collegamento al CRM.** Al clic su "Apri WhatsApp" il sito può mandare in parallelo gli stessi dati a un webhook n8n, che li porta su Relatia CRM come nuovo contatto. Se si attiva, servono una casella di consenso, l'aggiornamento della privacy e la rimozione della frase "Non salviamo nessun dato". L'invio non deve mai rallentare o bloccare l'apertura di WhatsApp.

### 8.3 Disponibilità (seconda fase)

**Cosa fa.** Mostra quali fasce sono già occupate nelle prossime settimane, prima del contatto.

**Come.** Il gestore segna le prenotazioni su un Google Calendar dedicato. Una funzione serverless su Vercel legge solo le informazioni libero/occupato (nessun dettaglio sulle feste), le tiene in cache per 15 minuti e le passa al sito. Nel calendario del form le fasce occupate appaiono barrate.

**Regola.** La disponibilità è sempre indicativa: il testo dice "Fasce probabilmente libere, ve lo confermiamo su WhatsApp". Se il servizio non risponde, il form funziona normalmente senza disponibilità.

## 9. Sistema di animazioni: specifiche tecniche

Tutte le animazioni nascono da un unico file, `src/lib/motion.ts`, con preset riutilizzabili e attributi `data-` sull'HTML. Chi sviluppa aggiunge `data-reveal` a un elemento, non scrive animazioni nuove ogni volta.

### Token di movimento

| Token | Valore | Uso |
| --- | --- | --- |
| `duration.fast` | 0.3s | Hover, stati, chip |
| `duration.base` | 0.6s | Entrate di testo e card |
| `duration.slow` | 0.9-1.2s | Titoli, foto, maschere |
| `ease.out` | `power3.out` | Entrate |
| `ease.inOut` | `power2.inOut` | Transizioni, scroll scrub |
| `stagger` | 0.08s (testo), 0.12s (card) | Cascate |
| `distance` | 24px (desktop), 16px (mobile) | Salita nelle entrate |

Gli stessi valori vanno anche in CSS come variabili, per le transizioni semplici (hover) che non hanno bisogno di GSAP.

### Preset (attributi HTML)

- `data-reveal` → dissolvenza e salita di `distance`, all'ingresso nello schermo (inizio all'85% dell'altezza).
- `data-reveal="stagger"` sul contenitore → i figli entrano a cascata.
- `data-split="words"` → titolo che entra parola per parola (SplitText, con `aria-label` sul titolo intero per i lettori di schermo).
- `data-mask="dome"` → foto che si apre dal basso dentro la maschera a cupola (`clip-path`).
- `data-draw` su un SVG → i tratti si disegnano (`stroke-dasharray` e `stroke-dashoffset`).
- `data-parallax="0.1"` → spostamento proporzionale allo scroll (valori tra 0.05 e 0.2, solo desktop).
- `data-twinkle` → stella che "respira", con durata e ritardo casuali in un intervallo fisso.
- `data-count` → numero che scorre verso il valore finale.

### Componenti animati dedicati

- `ConstellationIntro` (header, 6.0): sequenza stelle e linea, una volta per sessione (segnata in `sessionStorage`).
- `HeroConstellation` (hero, 6.1): ciclo delle occasioni sincronizzato con stelle, foto, nuvolette e filo sulla cupola; si mette in pausa quando l'hero non è a schermo o la scheda del browser è nascosta.
- `StoryConstellation` (6.3): timeline GSAP con ScrollTrigger in pin e scrub; su mobile e con riduzione movimento diventa una sequenza unica a tempo.
- `StepsConstellation` (6.5): linea disegnata in scrub, con le stelle che si accendono a soglie.
- Galleria (6.4): carosello con scroll-snap nativo, senza pin.
- `WalkingTortoise` (footer): loop SVG con zampe che alternano la posizione e corpo che oscilla di 1px; in pausa fuori schermo.

### Regole di implementazione

- Usare `gsap.matchMedia()` per separare desktop, mobile e `prefers-reduced-motion`. Con riduzione movimento: niente pin, scrub, parallax e loop; solo dissolvenze di 0.3s.
- Animare solo `transform`, `opacity`, `clip-path` e proprietà SVG. Mai `top`, `left`, `width`, `height` o `margin`.
- Stato iniziale degli elementi nascosti impostato da JavaScript (classe `js-motion` su `html`), così senza JavaScript tutto resta visibile.
- Nessun salto di layout: le sezioni fissate in pagina riservano lo spazio, le immagini hanno sempre larghezza e altezza.
- Lenis attivo solo su desktop con puntatore preciso; su dispositivi touch lo scroll resta quello nativo.
- Pulire timeline e ScrollTrigger quando un componente viene smontato o la finestra cambia orientamento.
- Tutti i loop (stelle, tartaruga, parola che ruota) si fermano con `IntersectionObserver` quando non sono visibili.

## 10. Mobile, accessibilità e performance

Si progetta prima per il telefono: la maggior parte delle visite arriverà da Instagram, Facebook e WhatsApp. Le animazioni non devono mai far perdere punti di velocità o accessibilità.

### Mobile

- Punti di rottura: 375px (base), 768px, 1024px, 1280px.
- Bersagli toccabili di almeno 44x44px; il bottone fisso in basso non copre mai il contenuto finale (spazio riservato sotto il footer).
- Rispettare le aree sicure di iPhone (`env(safe-area-inset-*)`) per header e barra in basso.
- Caroselli con scroll-snap nativo e indicatori; nessuno scorrimento orizzontale involontario della pagina.
- Sequenze lunghe e sezioni fissate in pagina solo da 1024px in su.

### Accessibilità (livello WCAG 2.1 AA)

- Contrasto del testo almeno 4.5:1. L'oro non si usa mai per testo piccolo su avorio; il testo piccolo salvia usa `--sage-ink`.
- Struttura corretta dei titoli (un solo H1), link "Vai al contenuto", focus visibile su tutti gli elementi (anello oro su fondo scuro, blu notte su fondo chiaro).
- Tutto usabile da tastiera: menu, fisarmoniche, caroselli, lightbox (con chiusura su Esc e focus che torna al punto di partenza), calcolatore, form.
- I titoli divisi in parole con SplitText restano leggibili come frase intera dai lettori di schermo.
- La parola che ruota nell'hero non deve essere annunciata a ogni cambio (`aria-live` spento); c'è un testo alternativo con tutte le occasioni.
- Testi alternativi descrittivi per tutte le foto; SVG decorativi nascosti ai lettori di schermo.
- Rispetto completo di "riduci movimento" (sezione 9).

### Performance

| Indicatore | Obiettivo su mobile |
| --- | --- |
| Lighthouse Performance | 90 o più |
| Largest Contentful Paint | sotto 2.5s |
| Cumulative Layout Shift | sotto 0.05 |
| Interaction to Next Paint | sotto 200ms |
| JavaScript totale (compresso) | sotto 120 KB |

- Immagini in AVIF/WebP con dimensioni responsive; la foto dell'hero caricata con priorità alta, tutte le altre in lazy load.
- GSAP e i suoi plugin caricati solo dopo il primo disegno della pagina; i plugin pesanti (SplitText, ScrollTrigger) importati solo dove servono.
- Font self-hosted, ridotti ai caratteri latini, con preload solo di Fraunces.
- Mappa Google caricata solo al clic, come oggi.

## 11. SEO, tracciamento e integrazioni

Il sito deve farsi trovare nella zona (Ossona, Magenta, Arluno, Santo Stefano Ticino, Corbetta) e misurare ogni contatto WhatsApp, così le campagne Meta e Google si possono ottimizzare.

### SEO locale

- Title homepage: "Spazio Cassiopea · Sala per feste e compleanni a Ossona (MI)". Meta description dalla bozza, aggiornata con il nome.
- Dati strutturati JSON-LD `LocalBusiness` (meglio `EventVenue`) con nome, indirizzo, coordinate, telefono, orari, link social; `FAQPage` per le domande.
- Immagine di condivisione (Open Graph 1200x630) con logo e foto, generata per ogni pagina.
- `sitemap.xml`, `robots.txt`, URL canonici, `lang="it"`.
- Testi con parole cercate davvero: "sala feste Ossona", "dove festeggiare compleanno bambini", "sala per compleanni vicino Magenta", "affitto sala per feste".
- Profilo Google Business collegato e coerente con nome, indirizzo e telefono del sito.

### Tracciamento

- Banner cookie conforme (consenso prima di caricare Meta Pixel e Google Analytics/Ads).
- Meta Pixel e Google Tag caricati solo dopo il consenso.
- Eventi da registrare in `lib/tracking.ts`:

| Evento | Quando | Nome Meta | Nome Google |
| --- | --- | --- | --- |
| Clic WhatsApp | Qualsiasi link wa.me | `Contact` | `whatsapp_click` |
| Form compilato | Clic su "Apri WhatsApp" nel form | `Lead` | `generate_lead` |
| Uso calcolatore | Prima modifica del calcolatore | `CustomizeProduct` | `calculator_use` |
| Occasione scelta | Cambio occasione | personalizzato | `select_occasion` |
| Clic telefono o mappa | Link indirizzo o telefono | `FindLocation` | `map_click` |

Ogni evento porta con sé l'occasione scelta, così si sa quali feste interessano di più.

- Parametri UTM letti dall'URL e aggiunti in coda al messaggio WhatsApp in modo discreto (per esempio "(da Instagram)"), per capire da dove arriva ogni richiesta anche senza CRM.

### Integrazioni

- **WhatsApp:** link wa.me con numero unico da `settings.json`.
- **Relatia CRM (opzionale):** webhook n8n come descritto in 8.2.
- **Google Calendar (seconda fase):** disponibilità come descritto in 8.3.
- **Instagram:** in una fase successiva, ultimi sei post in una fascia sopra il footer, caricati senza rallentare la pagina (immagini salvate in build, non incorporamento esterno).

## 12. Contenuti e segnaposto da sostituire

Il sito si può sviluppare e pubblicare con i segnaposto, ma questi dati vanno raccolti prima del lancio. Nel codice ogni segnaposto è scritto tra parentesi quadre e vive solo nei file di `src/content/`.

- [ ] Indirizzo completo del locale
- [ ] Numero WhatsApp (formato internazionale)
- [ ] Link Instagram e Facebook
- [ ] Orari delle quattro fasce (mattina, pomeriggio, sera, tutta la giornata)
- [ ] Prezzi indicativi per fascia, feriale e weekend
- [ ] Importo della cauzione
- [ ] Capienza per corsi e riunioni
- [ ] Dotazioni da confermare (Wi-Fi; per ora niente TV)
- [ ] Foto vere del locale a fine lavori: sala vuota, sala allestita per festa, angolo bimbi, dettagli (fornetto, frigo), esterno e ingresso. Formato orizzontale e verticale, luce calda.
- [ ] Un video verticale di 15-20 secondi del locale, per hero mobile e campagne
- [ ] Logo esportato in SVG con le parti nominate (sezione 2)
- [ ] Testo privacy e cookie
- [ ] Ragione sociale e partita IVA per il footer

**Foto nel frattempo.** Si usano foto di archivio con l'etichetta "Foto indicative", come nella bozza, scelte con luce calda e toni coerenti con la palette. Le foto si sostituiscono cambiando solo i file in `src/content/` e `src/assets/`.

## 13. Fasi di lavoro e criteri di accettazione

Il lavoro va diviso in sei fasi, ognuna con una verifica prima di passare alla successiva. Conviene chiedere a Claude Code di fermarsi a fine fase per una revisione.

1. **Fondamenta.** Setup Astro, Tailwind, token di palette e font, struttura cartelle, file di contenuto con segnaposto, `lib/whatsapp.ts`. Componenti base: Button, Chip, Card, Icon, Accordion. Logo SVG con parti nominate.
   - Verifica: pagina di prova con tutti i componenti base e il logo in tre versioni.
2. **Struttura statica.** Tutte le sezioni della homepage e la pagina Corsi e riunioni, complete di contenuti e layout responsive, senza animazioni.
   - Verifica: sito leggibile e completo su 375px, 768px e 1280px; tutti i link WhatsApp con il numero corretto.
3. **Interattività.** Calcolatore, form WhatsApp con anteprima, galleria con lightbox, fisarmoniche, menu mobile.
   - Verifica: tutto utilizzabile con mouse, tocco e solo tastiera.
4. **Animazioni.** `lib/motion.ts`, preset, poi i componenti dedicati nell'ordine: entrate base, hero, header, occasioni, come funziona, storia del nome, galleria, footer.
   - Verifica: ogni animazione rispetta i token; con "riduci movimento" attivo il sito resta completo e statico.
5. **Rifinitura.** SEO, dati strutturati, banner cookie, tracciamento, privacy, immagini di condivisione.
   - Verifica: eventi visibili negli strumenti di test di Meta e Google; Lighthouse mobile 90 o più in tutte le categorie.
6. **Seconda fase (dopo il lancio).** Disponibilità da Google Calendar, collegamento a Relatia, feed Instagram, foto e video veri.

### Criteri di accettazione finali

- [ ] Nessuna emoji nel sito; tutte le icone sono SVG a linea coerenti col logo
- [ ] Nessun dato del locale scritto a mano fuori da `src/content/`
- [ ] Tutti i link WhatsApp aprono la chat giusta con il messaggio giusto, su iPhone e Android
- [ ] Il calcolatore dà risultati corretti e si nasconde se i prezzi non ci sono
- [ ] La sequenza della storia del nome funziona fluida su desktop e diventa automatica su mobile
- [ ] Nessuno scorrimento orizzontale involontario su mobile
- [ ] Obiettivi di performance della sezione 10 rispettati
- [ ] Navigazione completa da tastiera e con lettore di schermo (VoiceOver)
- [ ] Test su Safari iOS, Chrome Android, Chrome, Safari e Firefox desktop

## 14. Prompt iniziale per Claude Code

Esportare questo brief in Markdown, salvarlo nella cartella del progetto come `docs/BRIEF.md` e incollare il prompt qui sotto come primo messaggio. Conviene anche creare un `CLAUDE.md` con le regole fisse (seconda parte).

### Primo messaggio

```markdown
Stai per rifare da zero il sito di Spazio Cassiopea, una sala per feste e ritrovi a Ossona (MI).
Leggi per intero docs/BRIEF.md prima di scrivere codice: è la fonte di verità per brand, contenuti, struttura e animazioni.

Come lavorare:
- Procedi per fasi, nell'ordine della sezione 13 del brief. A fine di ogni fase fermati, riassumi cosa hai fatto e cosa resta, e aspetta il mio ok.
- Prima di iniziare la fase 1, fammi un piano breve: struttura del progetto, dipendenze che installerai (ultime versioni stabili), eventuali dubbi sul brief.
- Il sito attuale è https://locale-gold.vercel.app/ : riusa i testi come base, ma lo stile va rifatto completamente.
- Tutti i dati del locale vanno in src/content/ con segnaposto tra parentesi quadre. Non inventare prezzi, orari, indirizzi o numeri.
- Tutte le animazioni passano da src/lib/motion.ts con i token della sezione 9. Movimento lento e morbido, mai rimbalzi.
- Rispetta prefers-reduced-motion e l'accessibilità della sezione 10 fin dall'inizio, non alla fine.
- Nessuna emoji nel sito.

Inizia con il piano della fase 1.
```

### Contenuto di CLAUDE.md

```markdown
# Spazio Cassiopea — regole del progetto

- Fonte di verità: docs/BRIEF.md. In caso di dubbio, chiedi invece di inventare.
- Stack: Astro, Tailwind, GSAP (ScrollTrigger, SplitText), Lenis, TypeScript strict, deploy su Vercel.
- Palette e font solo dai token (--ivory, --night, --sage, --gold, Fraunces, Jost). Nessun colore scritto a mano.
- Dati del locale solo in src/content/. Link WhatsApp solo tramite src/lib/whatsapp.ts.
- Animazioni solo tramite src/lib/motion.ts e attributi data-reveal, data-split, data-mask, data-draw, data-parallax, data-twinkle, data-count.
- Animare solo transform, opacity, clip-path e proprietà SVG.
- Ogni animazione ha una versione per prefers-reduced-motion.
- Il sito deve essere leggibile per intero senza JavaScript.
- Niente emoji, niente easing bounce o elastic, niente cursori personalizzati.
- Testi in italiano, al "voi", frasi brevi.
- Prima di dichiarare finita una fase: build senza errori, controllo a 375px, 768px e 1280px, controllo da tastiera.
```
