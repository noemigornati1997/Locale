import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { ICONS, type IconName } from "./components/ui/icons";

const iconName = z.enum(Object.keys(ICONS) as [IconName, ...IconName[]]);

// Le occasioni: un file Markdown per occasione, unica fonte per pillole dell'hero,
// sezione Occasioni e form contatti. Il testo sotto il frontmatter è la frase della card.
// L'id è il nome del file: diventa l'àncora #occasioni-<id>.
const occasioni = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/occasioni" }),
  schema: ({ image }) =>
    z.object({
      ordine: z.number(),
      nome: z.string(), // uguale ovunque: pillole, lista, card, form
      titolo: z.string(),
      punti: z.array(z.string()).length(3),
      // Foto della sezione Occasioni: la prima è quella che si vede all'inizio (e l'unica su mobile).
      // Con una sola foto, contatore e frecce non compaiono. posizione = object-position, es. "40% 50%"
      foto: z
        .array(z.object({ src: image(), alt: z.string().min(10), posizione: z.string().default("50% 50%") }))
        .min(1),
      // Riga "Fino a 30 persone · da 120 € a festa". da: null = il prezzo non si mostra
      prezzo: z.object({ da: z.number().positive().nullable(), unita: z.string() }),
      // Fumetti chat (domanda del cliente, risposta dello Spazio). Oggi non compaiono nel sito:
      // restano qui pronti se si decide di usarli altrove (es. nell'hero)
      chat: z.object({
        nome: z.string(),
        domanda: z.string(),
        risposta: z.string(),
        posizione: z.enum(["alto", "basso"]),
      }),
      cta: z.string(),
      nelMessaggio: z.string(), // es. "un compleanno dei bimbi", usato nel messaggio del form
      whatsapp: z.string(), // messaggio precompilato del bottone nella card
      link: z.string().optional(),
    }),
});

const faq = defineCollection({
  loader: file("./src/content/faq.json"),
  schema: z.object({ id: z.string(), domanda: z.string(), risposta: z.string() }),
});

const faqCorsi = defineCollection({
  loader: file("./src/content/faq-corsi.json"),
  schema: z.object({ id: z.string(), domanda: z.string(), risposta: z.string() }),
});

const regole = defineCollection({
  loader: file("./src/content/regole.json"),
  schema: z.object({ id: z.string(), icona: iconName, titolo: z.string(), testo: z.string() }),
});

export const collections = { occasioni, faq, faqCorsi, regole };
