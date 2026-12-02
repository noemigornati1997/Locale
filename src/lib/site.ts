/**
 * Dati del locale (settings.json) e prezzi (prezzi.json), controllati al momento della build:
 * se manca un campo o ha il formato sbagliato, la build si ferma con un errore chiaro.
 */
import { z } from "astro/zod";
import settingsJson from "../content/settings.json";
import prezziJson from "../content/prezzi.json";

const Settings = z.object({
  nome: z.string(),
  payoff: z.string(),
  frase: z.string(),
  indirizzo: z.string(),
  comune: z.string(),
  provincia: z.string(),
  cap: z.string(),
  coordinate: z.object({ lat: z.number(), lng: z.number() }).nullable(),
  mappa: z.string(),
  whatsapp: z.string().regex(/^\d*$/, "solo cifre, con prefisso internazionale e senza +"),
  whatsappVisibile: z.string(),
  instagram: z.string(),
  facebook: z.string(),
  dominio: z.string(),
  capienza: z.object({ min: z.number(), max: z.number() }),
  capienzaCorsi: z.union([z.string(), z.number()]),
  ragioneSociale: z.string(),
  partitaIva: z.string(),
  /** Riga di fiducia dell'hero: voto (es. 4.9) e numero di recensioni Google. null = non si mostra */
  google: z.object({
    voto: z.number().min(1).max(5).nullable(),
    recensioni: z.number().int().positive().nullable(),
    link: z.string(),
  }),
});

const Prezzo = z.number().positive().nullable();
const Prezzi = z.object({
  valuta: z.literal("EUR"),
  /** "da € X" nella riga di fiducia dell'hero. null = non si mostra */
  prezzoDa: Prezzo,
  fasce: z.array(
    z.object({ id: z.string(), nome: z.string(), orario: z.string(), feriale: Prezzo, weekend: Prezzo }),
  ),
  cauzione: Prezzo,
  /** Box "Festa con N invitati" in Perché qui: costo indicativo al ristorante e della sala. Se uno manca il box non si mostra */
  confronto: z.object({ invitati: z.number().int().positive(), ristorante: Prezzo, sala: Prezzo }),
  note: z.string(),
  /** Trafiletto in "Come funziona" al posto della sezione prezzi: il prezzo dipende da giorno e fascia */
  trafiletto: z.object({ titolo: z.string(), testo: z.string(), cta: z.string(), whatsapp: z.string() }),
  corsi: z.object({ oraria: Prezzo, pacchetto: Prezzo, pacchettoDescrizione: z.string() }),
});

export const SETTINGS = Settings.parse(settingsJson);
export const PREZZI = Prezzi.parse(prezziJson);
export type Fascia = (typeof PREZZI.fasce)[number];

/** true se il valore è ancora un segnaposto tra [parentesi quadre] o è vuoto */
export const isPlaceholder = (v: unknown): boolean =>
  v === null || v === undefined || v === "" || (typeof v === "string" && /^\[.*\]$/.test(v.trim()));

/** "25-30" */
export const capienza = `${SETTINGS.capienza.min}-${SETTINGS.capienza.max}`;

/** true quando ogni fascia ha almeno un prezzo: solo allora si mostrano card prezzi e calcolatore */
export const prezziDisponibili = PREZZI.fasce.every((f) => f.feriale !== null || f.weekend !== null);

/** Sostituisce {capienza} e {nome} nei testi dei contenuti */
export const testo = (s: string): string =>
  s.replaceAll("{capienza}", capienza).replaceAll("{nome}", SETTINGS.nome);

/** Prezzo in euro: "120 €", "12,50 €" */
export const euro = (n: number): string =>
  `${n.toLocaleString("it-IT", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

/** Indirizzo su una riga */
export const indirizzoCompleto = `${SETTINGS.indirizzo}, ${SETTINGS.cap} ${SETTINGS.comune} (${SETTINGS.provincia})`;

/** Link a Google Maps (si apre in una nuova scheda; la mappa incorporata si carica solo al clic) */
export const mappaUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SETTINGS.mappa)}`;
