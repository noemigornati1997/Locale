import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { ICONS, type IconName } from "./components/ui/icons";

const iconName = z.enum(Object.keys(ICONS) as [IconName, ...IconName[]]);

// Le occasioni: un file Markdown per occasione. Il testo sotto il frontmatter è la frase della card.
const occasioni = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/occasioni" }),
  schema: ({ image }) =>
    z.object({
      ordine: z.number(),
      nome: z.string(),
      chip: z.string(),
      titolo: z.string(),
      punti: z.array(z.string()).length(3),
      foto: image(),
      alt: z.string().min(10),
      cta: z.string(),
      nelMessaggio: z.string(), // es. "un compleanno dei bimbi", usato nel messaggio del form
      whatsapp: z.string(),
      link: z.string().optional(),
    }),
});

// Le occasioni a rotazione nell'hero: testo, foto della cupola e due messaggi in chat
const hero = defineCollection({
  loader: file("./src/content/hero.json"),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      testo: z.string(), // segue "Per "
      foto: image(),
      alt: z.string().min(10),
      posizione: z.string().default("50% 50%"),
      messaggi: z.array(z.string()).length(2),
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

export const collections = { occasioni, hero, faq, faqCorsi, regole };
