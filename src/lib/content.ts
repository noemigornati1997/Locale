/**
 * Lettura dei contenuti nell'ordine in cui sono scritti nei file JSON
 * (le collection non garantiscono l'ordine).
 */
import { getCollection } from "astro:content";
import faqJson from "../content/faq.json";
import regoleJson from "../content/regole.json";
import faqCorsiJson from "../content/faq-corsi.json";
import heroJson from "../content/hero.json";
import { testo } from "./site";

const ordineDi = (lista: { id: string }[]) => (id: string) => lista.findIndex((x) => x.id === id);

export async function getOccasioni() {
  return (await getCollection("occasioni")).sort((a, b) => a.data.ordine - b.data.ordine);
}

export async function getHeroOccasioni() {
  const pos = ordineDi(heroJson);
  return (await getCollection("hero")).sort((a, b) => pos(a.id) - pos(b.id)).map((h) => h.data);
}

export async function getFaq() {
  const pos = ordineDi(faqJson);
  return (await getCollection("faq"))
    .sort((a, b) => pos(a.id) - pos(b.id))
    .map((f) => ({ id: f.id, titolo: f.data.domanda, testo: testo(f.data.risposta) }));
}

export async function getRegole() {
  const pos = ordineDi(regoleJson);
  return (await getCollection("regole")).sort((a, b) => pos(a.id) - pos(b.id)).map((r) => r.data);
}

export async function getFaqCorsi() {
  const pos = ordineDi(faqCorsiJson);
  return (await getCollection("faqCorsi"))
    .sort((a, b) => pos(a.id) - pos(b.id))
    .map((f) => ({ id: f.id, titolo: f.data.domanda, testo: testo(f.data.risposta) }));
}
