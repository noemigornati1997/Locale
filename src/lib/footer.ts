/**
 * Footer (docs/BRIEF.md, 6.10): WalkingTortoise.
 * Una tartaruga cammina piano da sinistra a destra lungo il bordo superiore del footer, in un loop
 * lunghissimo (circa 40s per attraversare). Si ferma quando non è visibile (lo gestisce tortoise.ts).
 * Quando si apre WhatsApp dal form "fa un passo": un saltello con le stelline.
 * Con "riduci movimento" resta ferma all'inizio della fascia.
 */
import { gsap, ease, prefersReducedMotion } from "./motion";
import { getTortoise, mountTortoises } from "./tortoise";

const WALK = {
  /** secondi per attraversare tutta la larghezza */
  cross: 40,
  /** dissolvenza all'ingresso e all'uscita */
  fade: 1.2,
  /** sosta a fine percorso, prima di ripartire da sinistra */
  rest: 2,
} as const;

export function initFooterWalk(lane: HTMLElement): void {
  mountTortoises(lane);
  const t = getTortoise(lane.querySelector("[data-tortoise]"));
  if (!t) return;
  window.addEventListener("cassiopea:whatsapp", () => void t.hop());
  if (prefersReducedMotion()) return;

  const host = t.el as HTMLElement;
  const loop = async () => {
    for (;;) {
      const size = host.offsetWidth;
      const end = Math.max(0, lane.clientWidth - size);
      const speed = end / WALK.cross || 1;
      gsap.set(host, { x: 0, y: 0, opacity: 0 });
      gsap.to(host, { opacity: 1, duration: WALK.fade, ease: ease.inOut });
      // Svanisce negli ultimi passi: legato alla posizione, così resta giusto anche se il loop
      // si mette in pausa quando il footer non è a schermo
      let fading = false;
      const watch = () => {
        if (!fading && Number(gsap.getProperty(host, "x")) >= end - speed * WALK.fade) {
          fading = true;
          gsap.to(host, { opacity: 0, duration: WALK.fade, ease: ease.inOut });
        }
      };
      gsap.ticker.add(watch);
      await t.moveTo(end, 0, { speed, arrive: "still" });
      gsap.ticker.remove(watch);
      gsap.set(host, { opacity: 0 });
      await new Promise((r) => setTimeout(r, WALK.rest * 1000));
    }
  };
  void loop();
}
