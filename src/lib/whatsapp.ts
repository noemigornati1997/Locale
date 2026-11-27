/**
 * Unico punto del sito che costruisce i link WhatsApp, usato sia dalle pagine sia dal form nel browser.
 * Legge solo settings.json (niente librerie), così resta leggero anche lato browser.
 * Il numero è in formato internazionale, solo cifre, senza +.
 * Finché manca, wa.me apre WhatsApp e fa scegliere il contatto a mano.
 */
import settings from "../content/settings.json";

const segnaposto = (v: string) => !v || /^\[.*\]$/.test(v.trim());

export const numeroWhatsApp: string = settings.whatsapp.replace(/\D/g, "");

/** Saluto in apertura di ogni messaggio */
export const saluto = (): string => (segnaposto(settings.nome) ? "Ciao!" : `Ciao ${settings.nome}!`);

/** Messaggio completo: saluto + testo */
export const messaggio = (testo: string): string => `${saluto()} ${testo}`.trim();

/** Link wa.me con il messaggio già scritto (il saluto si aggiunge da solo) */
export const waUrl = (testo: string, { conSaluto = true }: { conSaluto?: boolean } = {}): string =>
  `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(conSaluto ? messaggio(testo) : testo)}`;
