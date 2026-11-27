/**
 * Header (docs/BRIEF.md, 6.0): trasparente in cima, avorio con sfocatura dopo HEADER.scrolled px.
 * La tartaruga nella "O" del logo è viva: se scorrete di fretta si nasconde, quando rallentate
 * sbircia fuori. La prima volta per sessione dice "piano, piano…".
 * Con "riduci movimento" la tartaruga resta ferma.
 */
import { gsap, ease, HEADER, watchScrollSpeed, prefersReducedMotion } from "./motion";
import { getTortoise, mountTortoises, type Tortoise } from "./tortoise";

const BUBBLE_KEY = "cassiopea:piano-piano";

export function initHeader(header: HTMLElement): void {
  // Trasparenza sopra l'hero (senza JavaScript l'header resta avorio: sempre leggibile)
  const setTop = () => header.toggleAttribute("data-top", window.scrollY < HEADER.scrolled);
  setTop();
  window.addEventListener("scroll", setTop, { passive: true });

  mountTortoises(header);
  const tortoises = [...header.querySelectorAll("[data-tortoise]")]
    .map((el) => getTortoise(el))
    .filter((t): t is Tortoise => Boolean(t));
  if (!tortoises.length) return;

  // Due soglie (entrata/uscita) per evitare sfarfallii; la prima si può cambiare con data-hide-speed
  const hideAt = Number(header.dataset.hideSpeed) || HEADER.hideSpeed;
  const calmAt = hideAt * (HEADER.calmSpeed / HEADER.hideSpeed);
  let hidden = false;
  let calmTimer = 0;

  watchScrollSpeed((speed) => {
    if (prefersReducedMotion()) return;
    if (!hidden) {
      if (speed > hideAt) {
        hidden = true;
        tortoises.forEach((t) => void t.hide());
        bubbleOnce(header);
      }
      return;
    }
    if (speed < calmAt) {
      calmTimer ||= window.setTimeout(() => {
        hidden = false;
        calmTimer = 0;
        tortoises.forEach((t) => void t.peek());
      }, HEADER.calmFor);
    } else {
      clearTimeout(calmTimer);
      calmTimer = 0;
    }
  });

  // Al passaggio del mouse sul logo: guarda il cursore e saluta, timida
  const link = header.querySelector<HTMLElement>("[data-logo-link]");
  if (!link) return;
  const look = (e: PointerEvent) => !hidden && tortoises.forEach((t) => t.lookAt(e.clientX, e.clientY));
  link.addEventListener("pointerenter", (e) => {
    if (hidden || e.pointerType === "touch") return;
    look(e);
    tortoises.forEach((t) => void t.peek({ small: true }));
  });
  link.addEventListener("pointermove", look);
  link.addEventListener("pointerleave", () => tortoises.forEach((t) => t.lookAway()));
}

/** "piano, piano…" accanto al logo, solo la prima volta per sessione */
function bubbleOnce(header: HTMLElement) {
  const bubble = header.querySelector<HTMLElement>("[data-header-bubble]");
  if (!bubble) return;
  try {
    if (sessionStorage.getItem(BUBBLE_KEY)) return;
    sessionStorage.setItem(BUBBLE_KEY, "1");
  } catch {
    // senza sessionStorage (navigazione privata) il fumetto può ricomparire: va bene così
  }
  gsap
    .timeline()
    .fromTo(bubble, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: ease.out })
    .to(bubble, { autoAlpha: 0, y: -4, duration: 0.4, ease: ease.inOut }, `+=${HEADER.bubble}`);
}
