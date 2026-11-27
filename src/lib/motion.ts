/**
 * Sistema di movimento del sito (docs/BRIEF.md, sezione 9).
 * Ogni animazione passa da qui: token, GSAP, pausa fuori schermo, riduzione del movimento.
 * Gli stessi valori sono anche variabili CSS in src/styles/global.css (--dur-*, --ease-*).
 */
import { gsap } from "gsap";

export { gsap };

export const duration = { fast: 0.3, base: 0.6, slow: 1, slowest: 1.2 } as const;
export const ease = {
  out: "power3.out",
  inOut: "power2.inOut",
  /** respiri, oscillazioni e cicli continui: morbido in entrambe le direzioni, mai rimbalzi */
  soft: "sine.inOut",
} as const;
export const stagger = { text: 0.08, cards: 0.12 } as const;
export const distance = { desktop: 24, mobile: 16 } as const;

/** Media query per chi accetta il movimento (il contrario di "riduci movimento") */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** true se l'utente ha chiesto di ridurre il movimento */
export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Pausable = { pause(): unknown; resume(): unknown };

/**
 * Fa girare le animazioni solo quando `el` è a schermo e la scheda è visibile.
 * Restituisce la funzione che smette di osservare.
 */
export function playWhenVisible(el: Element, animations: Pausable[]): () => void {
  let inView = false;
  const update = () => {
    const run = inView && document.visibilityState === "visible";
    animations.forEach((a) => (run ? a.resume() : a.pause()));
  };
  const io = new IntersectionObserver(([entry]) => {
    inView = Boolean(entry?.isIntersecting);
    update();
  });
  io.observe(el);
  document.addEventListener("visibilitychange", update);
  update();
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", update);
  };
}

/** Fluttuazione verticale lenta: da -range a +range px, un ciclo completo in `cycle` secondi */
export function float(el: Element, { range = 6, cycle = 6, delay = 0 } = {}): gsap.core.Tween {
  gsap.set(el, { y: -range });
  return gsap.to(el, { y: range, duration: cycle / 2, ease: ease.inOut, yoyo: true, repeat: -1, delay });
}

/**
 * Velocità di scroll in px al secondo (sempre positiva), smussata.
 * Chiama `onSpeed` a ogni frame mentre si scorre e con 0 quando lo scroll si ferma.
 * Se un giorno si aggiunge Lenis, qui basta leggere lenis.velocity.
 */
export function watchScrollSpeed(onSpeed: (pxPerSecond: number) => void): () => void {
  let lastY = window.scrollY;
  let lastT = performance.now();
  let speed = 0;
  let frame = 0;
  let idle = 0;
  const tick = () => {
    frame = 0;
    const now = performance.now();
    const dt = Math.max(1, now - lastT);
    const raw = (Math.abs(window.scrollY - lastY) / dt) * 1000;
    speed = speed * 0.6 + raw * 0.4; // smussatura: niente scatti per un singolo evento
    lastY = window.scrollY;
    lastT = now;
    onSpeed(speed);
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(tick);
    clearTimeout(idle);
    idle = window.setTimeout(() => {
      speed = 0;
      lastT = performance.now();
      lastY = window.scrollY;
      onSpeed(0);
    }, 140);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
    clearTimeout(idle);
  };
}

/* ------------------------------------------------------------------
   PRESET (docs/BRIEF.md, sezione 9): attributi data-* sull'HTML
   Lo stato nascosto di partenza lo dà la classe js-motion su <html> (impostata nel <head>,
   vedi Base.astro e global.css): senza JavaScript tutto resta visibile.
   ------------------------------------------------------------------ */
const REVEAL_START = "top 85%";
const MOTION_DESKTOP = `${MOTION_OK} and (min-width: 1024px)`;
const REDUCED = "(prefers-reduced-motion: reduce)";
const TWINKLE = { min: 0.4, cycle: [4, 6] as const };

let started = false;

/** Avvia una sola volta Lenis e tutti i preset della pagina */
export async function initMotion(): Promise<void> {
  if (started) return;
  started = true;
  // segnale per il controllo di sicurezza nel <head>: il modulo è arrivato
  document.documentElement.dataset.motion = "";
  const { ScrollTrigger } = await import("gsap/ScrollTrigger");
  gsap.registerPlugin(ScrollTrigger);

  initLenis(ScrollTrigger);
  initAnchors();
  initAccordions();
  initReveal(ScrollTrigger);
  initMask();
  initDraw();
  initParallax();
  initTwinkle();
  initCount();
  revealOnFocus();
  scheduleRefresh(ScrollTrigger);
  await initSplit();
  document.documentElement.dataset.motionReady = "";
}

/* Gli elementi in attesa di entrare sono solo trasparenti (non visibility: hidden), quindi restano
   raggiungibili da tastiera e lettori di schermo. Se il focus arriva lì prima dello scroll,
   compaiono subito, senza aspettare l'animazione. */
const WAITING = "[data-reveal]:not([data-reveal='stagger']), [data-reveal='stagger'] > *, [data-mask], [data-split]";
function revealOnFocus() {
  document.addEventListener("focusin", (e) => {
    let el = (e.target as Element | null)?.closest(WAITING);
    while (el) {
      if (Number(getComputedStyle(el).opacity) < 1 || el.matches("[data-mask]")) {
        gsap.killTweensOf(el);
        gsap.set(el, { opacity: 1, clearProps: "transform,transition,clipPath" });
        if (el.matches("[data-split]")) gsap.set(el.querySelectorAll("*"), { clearProps: "transform" });
      }
      el = el.parentElement?.closest(WAITING) ?? null;
    }
  });
}

/** Distanza di salita per le entrate (come --rise in CSS) */
const rise = () => (window.matchMedia("(min-width: 1024px)").matches ? distance.desktop : distance.mobile);

/** Su ogni elemento, una volta, quando entra nello schermo all'85% */
function onEnter(targets: Element[], play: (el: Element) => void) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        play(e.target);
      }),
    { rootMargin: "0px 0px -15% 0px" },
  );
  targets.forEach((t) => io.observe(t));
}

const $$ = <T extends Element = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

/* Scroll morbido: solo desktop con puntatore preciso e senza "riduci movimento" */
let lenisRef: import("lenis").default | null = null;
function initLenis(ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger) {
  const mm = gsap.matchMedia();
  mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
    let tick: ((time: number) => void) | undefined;
    let alive = true;
    void import("lenis").then(({ default: Lenis }) => {
      if (!alive) return;
      const lenis = new Lenis({ duration: duration.slowest });
      lenisRef = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    });
    return () => {
      alive = false;
      if (tick) gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenisRef?.destroy();
      lenisRef = null;
    };
  });
}

/** Scorre con calma fino a `target`, tenendo conto dell'header (scroll-padding-top) */
export function scrollToTarget(target: HTMLElement): void {
  const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || "0");
  if (lenisRef) lenisRef.scrollTo(target, { offset: -offset });
  else target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

/* Link interni (#…): scroll morbido e focus sulla destinazione, per chi usa la tastiera.
   Se un altro script ha già gestito il clic (preventDefault), qui non si fa nulla. */
function initAnchors() {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href^='#']");
    if (!a || a.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    scrollToTarget(target);
    history.pushState(null, "", a.hash);
    if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
}

/* data-reveal: dissolvenza e salita; data-reveal="stagger": i figli a cascata */
function initReveal(ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger) {
  const single = $$("[data-reveal]:not([data-reveal='stagger'])");
  const groups = $$("[data-reveal='stagger']");
  const reduced = window.matchMedia(REDUCED).matches;

  if (reduced) {
    const all = [...single, ...groups.flatMap((g) => [...g.children])];
    onEnter(all, (el) => gsap.to(el, { opacity: 1, duration: duration.fast, ease: ease.inOut }));
    return;
  }

  // Le transizioni CSS (hover delle card) si spengono durante l'entrata, poi tornano.
  // data-reveal-scale su un figlio: entra anche con una piccola scala (0.96 → 1), per l'elemento in evidenza.
  const from = (el: Element) => ({ y: rise(), scale: el.hasAttribute("data-reveal-scale") ? 0.96 : 1, transition: "none" });
  const to = { opacity: 1, y: 0, scale: 1, duration: duration.base, ease: ease.out, overwrite: true, clearProps: "transform,transition" };

  // Più elementi nello stesso momento entrano a cascata (ScrollTrigger.batch)
  single.forEach((el) => gsap.set(el, from(el)));
  ScrollTrigger.batch(single, {
    start: REVEAL_START,
    once: true,
    onEnter: (els) => gsap.to(els, { ...to, stagger: stagger.text }),
  });

  groups.forEach((g) => {
    const kids = [...g.children];
    // card, foto e liste di elementi grandi: 0.12s; righe di testo (data-reveal-stagger="text"): 0.08s
    const gap = g.dataset.revealStagger === "text" ? stagger.text : stagger.cards;
    kids.forEach((el) => gsap.set(el, from(el)));
    ScrollTrigger.create({
      trigger: g,
      start: REVEAL_START,
      once: true,
      onEnter: () => gsap.to(kids, { ...to, stagger: gap }),
    });
  });
}

/* data-mask="dome": la foto si apre dal basso dentro la cupola */
function initMask() {
  const els = $$("[data-mask]");
  if (window.matchMedia(REDUCED).matches) {
    onEnter(els, (el) => gsap.to(el, { opacity: 1, duration: duration.fast, ease: ease.inOut }));
    return;
  }
  gsap.set(els, { opacity: 1, clipPath: "inset(100% 0% 0% 0%)" });
  onEnter(els, (el) => {
    const img = el.querySelector("img");
    gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: duration.slowest, ease: ease.out, clearProps: "clipPath" });
    if (img) gsap.fromTo(img, { scale: 1.08 }, { scale: 1, duration: duration.slowest + 0.4, ease: ease.out, clearProps: "transform" });
  });
}

/* data-draw: i tratti di un SVG si disegnano; su un elemento HTML (filo) si allunga.
   data-draw="end" sul filo: cresce dal lato destro. data-draw="scrub" è gestito dalla sua sezione. */
const SHAPES = "path, line, polyline, polygon, circle, ellipse, rect";
function initDraw() {
  const els = $$<HTMLElement | SVGElement>("[data-draw]:not([data-draw='scrub'])");
  if (window.matchMedia(REDUCED).matches) {
    onEnter(els, (el) => gsap.to(el, { opacity: 1, duration: duration.fast, ease: ease.inOut }));
    return;
  }
  els.forEach((el) => {
    gsap.set(el, { opacity: 1 });
    if (el instanceof SVGElement) {
      const shapes = el.matches(SHAPES) ? [el] : [...el.querySelectorAll<SVGGeometryElement>(SHAPES)];
      shapes.forEach((s) => s.setAttribute("pathLength", "1"));
      gsap.set(shapes, { strokeDasharray: 1, strokeDashoffset: 1 });
      // linee lunghe (divisori, costellazioni) più lente delle icone
      const d = el.closest(".icon") ? duration.slow * 0.8 : duration.slowest;
      onEnter([el], () => gsap.to(shapes, { strokeDashoffset: 0, duration: d, ease: ease.inOut, stagger: stagger.text }));
    } else {
      gsap.set(el, { scaleX: 0, transformOrigin: el.dataset.draw === "end" ? "100% 50%" : "0% 50%" });
      onEnter([el], () => gsap.to(el, { scaleX: 1, duration: duration.slowest, ease: ease.inOut }));
    }
  });
}

/* data-parallax="0.1": spostamento proporzionale allo scroll, solo desktop (0.05-0.2) */
function initParallax() {
  const mm = gsap.matchMedia();
  mm.add(MOTION_DESKTOP, () => {
    $$("[data-parallax]").forEach((el) => {
      const k = gsap.utils.clamp(0.05, 0.2, Number(el.dataset.parallax) || 0.1);
      gsap.fromTo(el, { y: () => k * window.innerHeight * 0.5 }, {
        y: () => -k * window.innerHeight * 0.5,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    });
  });
}

/* data-twinkle: la stella "respira", durata e ritardo casuali in un intervallo fisso; ferma fuori schermo */
function initTwinkle() {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const stops = $$("[data-twinkle]").map((el) => {
      const cycle = gsap.utils.random(...TWINKLE.cycle);
      const base = Number(getComputedStyle(el).opacity) || 1;
      const tw = gsap.fromTo(el, { opacity: base * TWINKLE.min }, {
        opacity: base, duration: cycle / 2, ease: ease.soft, yoyo: true, repeat: -1, delay: -gsap.utils.random(0, cycle),
      });
      return playWhenVisible(el, [tw]);
    });
    return () => stops.forEach((s) => s());
  });
}

/* data-count: il numero scorre da 0 al valore scritto nell'HTML (già corretto senza JavaScript) */
function initCount() {
  if (window.matchMedia(REDUCED).matches) return;
  const els = $$("[data-count]");
  els.forEach((el) => {
    const end = parseCount(el.textContent ?? "");
    if (end === null) return;
    el.textContent = formatCount(0, el);
    onEnter([el], () => countTo(el, end));
  });
}

const parseCount = (s: string): number | null => {
  const n = Number(s.replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && /\d/.test(s) ? n : null;
};
const formatCount = (n: number, el: HTMLElement) => {
  const decimals = Number(el.dataset.countDecimals ?? 0);
  return n.toLocaleString("it-IT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

const counting = new WeakMap<HTMLElement, { v: number }>();
/** Fa scorrere il numero di `el` verso `value` (0.5s). Usato anche dal calcolatore. */
export function countTo(el: HTMLElement, value: number): gsap.core.Tween | void {
  if (prefersReducedMotion()) {
    el.textContent = formatCount(value, el);
    return;
  }
  const state = counting.get(el) ?? { v: parseCount(el.textContent ?? "") ?? 0 };
  counting.set(el, state);
  return gsap.to(state, {
    v: value,
    duration: el.dataset.count === "slow" ? duration.slowest : 0.5,
    ease: ease.out,
    overwrite: true,
    onUpdate: () => (el.textContent = formatCount(state.v, el)),
  });
}

/* data-split="words": il titolo entra parola per parola, ogni parola sale dalla sua maschera.
   I lettori di schermo leggono la frase intera (SplitText aria: "auto"). */
async function initSplit() {
  const els = $$("[data-split]");
  if (!els.length) return;
  if (window.matchMedia(REDUCED).matches) {
    onEnter(els, (el) => gsap.to(el, { opacity: 1, duration: duration.fast, ease: ease.inOut }));
    return;
  }
  const { SplitText } = await import("gsap/SplitText");
  gsap.registerPlugin(SplitText);
  await document.fonts.ready;
  els.forEach((el) => {
    let played = false;
    let words: Element[] = [];
    // autoSplit rifà la divisione se cambiano font o larghezza: si anima sempre l'ultima
    SplitText.create(el, {
      type: "words",
      mask: "words",
      aria: "auto",
      autoSplit: true,
      onSplit(self) {
        words = self.words;
        gsap.set(el, { opacity: 1 });
        if (!played) gsap.set(words, { yPercent: 105 });
      },
    });
    onEnter([el], () => {
      played = true;
      gsap.to(words, { yPercent: 0, duration: duration.slow, ease: ease.out, stagger: stagger.text });
    });
  });
}

/* ------------------------------------------------------------------
   HEADER (docs/BRIEF.md, 6.0): "se vai di fretta, si nasconde"
   ------------------------------------------------------------------ */
export const HEADER = {
  /** px di scroll dopo cui l'header diventa avorio semitrasparente con sfocatura */
  scrolled: 80,
  /** sopra questa velocità la tartaruga si nasconde (px/s; configurabile con data-hide-speed) */
  hideSpeed: 1800,
  /** sotto questa velocità torna tranquilla: soglia più bassa per evitare sfarfallii */
  calmSpeed: 900,
  /** per quanto la velocità deve restare bassa prima che sbirci fuori (ms) */
  calmFor: 600,
  /** il fumetto "piano, piano…" la prima volta per sessione (s) */
  bubble: 1.6,
} as const;

/* ------------------------------------------------------------------
   MASCOTTE (src/lib/tortoise.ts)
   Carattere: non ha mai fretta, curiosa, accogliente, un po' timida.
   Movimenti lenti e morbidi; angoli in gradi, distanze in unità del disegno.
   ------------------------------------------------------------------ */
export const TORTOISE = {
  /** ritorno alla posa neutra tra uno stato e l'altro */
  reset: 0.35,
  breath: { scale: 1.015, cycle: 4 },
  sleepBreath: { scale: 1.02, cycle: 6.5 },
  /** ogni tanto la testa si gira piano a destra o a sinistra */
  headTurn: { angle: 14, duration: 1.3, hold: 0.9, every: [3.5, 7] as const },
  blink: { duration: 0.16, every: [3, 6.5] as const },
  walk: {
    cycle: 0.9, // un passo completo: le due coppie di zampe in diagonale
    leg: 12,
    head: 3,
    shell: 1.5,
    speed: 26, // px al secondo, nel contenitore della tartaruga
    turn: 0.8, // secondi per girarsi di 90°
  },
  hide: { duration: 0.25, shell: 0.97, head: { y: 16, scale: 0.55 }, limbs: 0.3 },
  peek: { half: 0.55, pause: 0.4, out: 0.55, limbs: 0.45, stagger: 0.08, head: { y: 8, scale: 0.8 } },
  hop: { duration: 0.35, scale: 1.08, burst: 0.9, distance: 52 },
  look: { max: 25, duration: 0.6 },
  carry: 0.5,
  sleep: { head: { y: 9, scale: 0.82 }, zzz: 3.6, rise: 16, gap: 0.9 },
} as const;

/* ------------------------------------------------------------------
   HERO (docs/BRIEF.md, 6.1)
   Il markup di partenza è già lo stato statico (prima occasione, tutte le stelle accese):
   è quello che vede chi non ha JavaScript o ha chiesto di ridurre il movimento.
   ------------------------------------------------------------------ */
const HERO = {
  step: 3.8, // durata di ogni occasione
  word: duration.base, // 0.6s, uscita verso l'alto ed entrata dal basso
  photo: duration.slowest, // 1.2s di dissolvenza incrociata
  zoom: 1.06,
  bubbleIn: 0.5,
  bubbleGap: 0.9,
  bubbleStart: 0.5, // primo messaggio dopo l'entrata della parola
  bubbleOut: 0.4, // i messaggi svaniscono prima del cambio
  starOff: { opacity: 0.25, scale: 0.6 },
  pulse: 0.8,
  pause: 1.2,
  reset: 0.8,
} as const;

export function initHero(root: HTMLElement): void {
  const all = <T extends Element>(sel: string) => [...root.querySelectorAll<T>(sel)];
  const words = all<HTMLElement>("[data-hero-word]");
  const photos = all<HTMLElement>("[data-hero-photo]");
  const chats = all<HTMLElement>("[data-hero-chat]");
  const stars = all<SVGElement>("[data-hero-star]");
  const segments = all<SVGElement>("[data-hero-segment]");
  const arc = root.querySelector<SVGElement>("[data-hero-arc]");
  const floats = all<HTMLElement>("[data-hero-float]");
  const n = words.length;
  if (n < 2 || photos.length !== n || chats.length !== n || stars.length !== n) return;

  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const css = getComputedStyle(root);
    const gold = css.getPropertyValue("--gold").trim();
    const off = css.getPropertyValue("--night").trim();
    const bubbles = (i: number) => [...chats[i]!.children];

    // Stato di partenza dell'animazione
    gsap.set(stars, { transformOrigin: "50% 50%", fill: off, ...HERO.starOff });
    gsap.set([...segments, arc], { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(words.slice(1), { autoAlpha: 0, yPercent: 100 });
    gsap.set(words[0]!, { autoAlpha: 1, yPercent: 0 });
    gsap.set(photos, { zIndex: 0, autoAlpha: 0 });
    gsap.set(photos[0]!, { zIndex: 1, autoAlpha: 1 });
    gsap.set(chats, { autoAlpha: 0 });
    gsap.set(chats.flatMap((_, i) => bubbles(i)), { autoAlpha: 0, y: 12 });

    const tl = gsap.timeline({ repeat: -1, paused: true });
    const fromTo = (target: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, at: number) =>
      tl.fromTo(target, { ...from }, { ...to, immediateRender: false }, at);

    // Passaggio da un'occasione all'altra: parola e foto
    const change = (from: number, to: number, at: number) => {
      fromTo(words[from]!, { autoAlpha: 1, yPercent: 0 }, { autoAlpha: 0, yPercent: -100, duration: HERO.word, ease: ease.out }, at);
      fromTo(words[to]!, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: HERO.word, ease: ease.out }, at);
      tl.set(photos, { zIndex: 0 }, at).set(photos[from]!, { zIndex: 1 }, at).set(photos[to]!, { zIndex: 2 }, at);
      fromTo(photos[to]!, { autoAlpha: 0, scale: HERO.zoom }, { autoAlpha: 1, scale: 1, duration: HERO.photo, ease: ease.inOut }, at);
      tl.set(photos[from]!, { autoAlpha: 0 }, at + HERO.photo);
    };

    // Vita di un'occasione: stella, filo oro sulla cupola, due messaggi
    const life = (i: number, at: number, length: number) => {
      if (i > 0) fromTo(segments[i - 1]!, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: HERO.word, ease: ease.inOut }, at);
      fromTo(stars[i]!, { fill: off, ...HERO.starOff }, { fill: gold, opacity: 1, scale: 1, duration: HERO.word, ease: ease.out }, at + (i > 0 ? HERO.word * 0.6 : 0));
      if (arc) fromTo(arc, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: length, ease: "none" }, at);
      tl.set(chats[i]!, { autoAlpha: 1 }, at);
      bubbles(i).forEach((b, k) =>
        fromTo(b, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: HERO.bubbleIn, ease: ease.out }, at + HERO.bubbleStart + k * HERO.bubbleGap),
      );
      tl.to(bubbles(i), { autoAlpha: 0, duration: HERO.bubbleOut, ease: ease.inOut }, at + length - HERO.bubbleOut - 0.1);
      tl.set(chats[i]!, { autoAlpha: 0 }, at + length);
    };

    const pulseAt = n * HERO.step;
    const resetAt = pulseAt + HERO.pulse + HERO.pause;
    for (let i = 0; i < n; i++) {
      const at = i * HERO.step;
      if (i > 0) change(i - 1, i, at);
      life(i, at, i === n - 1 ? resetAt - at : HERO.step);
    }
    // Alla quinta stella: pulsano tutte insieme, pausa, poi si spengono e il ciclo riparte
    tl.to(stars, { scale: 1.3, duration: HERO.pulse / 2, ease: ease.inOut, yoyo: true, repeat: 1 }, pulseAt);
    tl.to(stars, { fill: off, ...HERO.starOff, duration: HERO.reset, ease: ease.inOut }, resetAt);
    tl.to(segments, { opacity: 0, duration: HERO.reset, ease: ease.inOut }, resetAt);
    tl.set(segments, { strokeDashoffset: 1, opacity: 1 }, resetAt + HERO.reset);
    change(n - 1, 0, resetAt);
    tl.set({}, {}, resetAt + HERO.reset);

    const floating = floats.map((el, i) => float(el, { cycle: i % 2 ? 7.5 : 6, delay: i * 1.3 }));
    const stop = playWhenVisible(root, [tl, ...floating]);
    return () => stop();
  });
}

/** ScrollTrigger caricato e registrato una volta sola (il modulo è condiviso con initMotion) */
async function loadScrollTrigger() {
  const { ScrollTrigger } = await import("gsap/ScrollTrigger");
  gsap.registerPlugin(ScrollTrigger);  return ScrollTrigger;
}

/**
 * I componenti partono in ordine sparso: dopo ognuno si rimettono in ordine di pagina i trigger
 * e si ricalcolano le posizioni, così chi sta sotto una sezione fissata (pin) tiene conto del suo spazio.
 */
let refreshFrame = 0;
function scheduleRefresh(ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger) {
  cancelAnimationFrame(refreshFrame);
  refreshFrame = requestAnimationFrame(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });
}

/* ------------------------------------------------------------------
   FISARMONICHE (docs/BRIEF.md, 6.8)
   L'apertura è nativa (<details name>, una per gruppo). La risposta entra con dissolvenza e
   piccola discesa: niente altezza animata (si animano solo transform e opacity).
   ------------------------------------------------------------------ */
function initAccordions() {
  document.querySelectorAll<HTMLDetailsElement>(".accordion details").forEach((d) => {
    const body = d.querySelector<HTMLElement>(":scope > :not(summary)");
    if (!body) return;
    d.addEventListener("toggle", () => {
      if (!d.open) return;
      if (prefersReducedMotion()) gsap.fromTo(body, { opacity: 0 }, { opacity: 1, duration: duration.fast, ease: ease.inOut, clearProps: "opacity" });
      else gsap.fromTo(body, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4, ease: ease.out, clearProps: "opacity,transform" });
    });
  });
}

/** Testo che si aggiorna (anteprima del messaggio): il nuovo compare in dissolvenza */
export function refreshText(el: HTMLElement): void {
  if (prefersReducedMotion()) return;
  gsap.fromTo(el, { opacity: 0.35 }, { opacity: 1, duration: duration.fast, ease: ease.out, overwrite: true });
}

/* ------------------------------------------------------------------
   OCCASIONI (docs/BRIEF.md, 6.2)
   Desktop: la foto esce chiudendosi dall'alto, la nuova si apre dal basso (clip-path);
   il testo esce salendo e il nuovo entra salendo di 12px. Una stella oro scorre lungo la lista.
   Su mobile, con "riduci movimento" o senza JavaScript il cambio è immediato.
   ------------------------------------------------------------------ */
const OCC = { out: 0.35, in: 0.7, rise: 12 } as const;

/** Restituisce show(panel): mostra quel pannello e nasconde gli altri (classe `hidden`) */
export function panelSwitcher(panels: HTMLElement[], hidden = "lg:hidden"): (to: HTMLElement) => void {
  const animated = window.matchMedia(MOTION_DESKTOP);
  let shown = panels.find((p) => !p.classList.contains(hidden)) ?? panels[0]!;
  let target = shown;
  let busy = false;
  let current: gsap.core.Timeline | null = null;
  // Se il focus da tastiera entra in una card, il cambio finisce subito: mai focus su testo trasparente
  let hurry = false;
  panels.forEach((p) =>
    p.addEventListener("focusin", () => {
      if (!busy) return;
      hurry = true;
      current?.progress(1);
    }),
  );
  const step = (build: (tl: gsap.core.Timeline) => void) =>
    new Promise<void>((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve });
      current = tl;
      build(tl);
      if (hurry || tl.duration() === 0) tl.progress(1);
    });
  const swap = (to: HTMLElement) => {
    panels.forEach((p) => p.classList.toggle(hidden, p !== to));
    shown = to;
  };
  const parts = (p: HTMLElement) => ({
    photo: p.querySelector<HTMLElement>("[data-mask]"),
    text: p.querySelector<HTMLElement>("[data-panel-text]"),
  });

  // Se mentre una foto cambia si passa su un'altra occasione, si va diretti all'ultima scelta
  const run = async () => {
    if (busy) return;
    busy = true;
    while (target !== shown) {
      const from = shown;
      const to = target;
      if (!animated.matches) {
        swap(to);
        break;
      }
      const a = parts(from);
      const b = parts(to);
      await step((tl) => {
        if (a.photo) tl.to(a.photo, { clipPath: "inset(100% 0% 0% 0%)", duration: OCC.out, ease: ease.inOut }, 0);
        if (a.text) tl.to(a.text, { opacity: 0, y: -OCC.rise, duration: OCC.out, ease: ease.inOut }, 0);
      });
      swap(to);
      gsap.set([a.photo, a.text].filter(Boolean), { clearProps: "clipPath,opacity,transform" });
      if (b.photo) gsap.killTweensOf(b.photo);
      await step((tl) => {
        if (b.photo)
          tl.fromTo(b.photo, { opacity: 1, clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: OCC.in, ease: ease.out, clearProps: "clipPath" }, 0);
        if (b.text)
          tl.fromTo(b.text, { opacity: 0, y: OCC.rise }, { opacity: 1, y: 0, duration: duration.base, ease: ease.out, clearProps: "opacity,transform" }, 0.1);
      });
    }
    busy = false;
    hurry = false;
    current = null;
  };
  return (to) => {
    target = to;
    void run();
  };
}

/** La stella oro che scorre lungo la lista fino all'occasione attiva (relativa al contenitore della stella) */
export function slideStar(star: Element, tab: HTMLElement, instant = false): void {
  const box = star.parentElement;
  if (!box) return;
  // offsetTop ignora le trasformazioni: la posizione resta giusta anche mentre la lista sta entrando
  let top = 0;
  for (let el: HTMLElement | null = tab; el && el !== box; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
  const h = star.getBoundingClientRect().height;
  const y = top + tab.offsetHeight / 2 - h / 2;
  gsap.to(star, { y, duration: instant || prefersReducedMotion() ? 0 : duration.base, ease: ease.inOut, overwrite: true });
}

/* ------------------------------------------------------------------
   COME FUNZIONA (docs/BRIEF.md, 6.5): StepsConstellation
   Mentre si scorre la linea oro si disegna da una stella all'altra e ogni passo si accende
   quando la linea lo raggiunge. Desktop: la W; mobile: il filo verticale a lato.
   ------------------------------------------------------------------ */
const STEPS = { off: { opacity: 0.3, scale: 0.6 }, textOff: 0.4, start: "top 70%", end: "bottom 60%" } as const;

export async function initSteps(root: HTMLElement): Promise<void> {
  const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
  const stars = steps.map((s) => s.querySelector<SVGElement>("[data-step-star]")!);
  const texts = steps.map((s) => s.querySelector<HTMLElement>("[data-step-text]")!);
  // La W va sempre verso destra: la linea si "disegna" scoprendola da sinistra (clip-path).
  // Più affidabile di stroke-dashoffset su un SVG deformato (preserveAspectRatio="none").
  const line = root.querySelector<SVGSVGElement>("[data-steps-line]");
  const rail = root.querySelector<HTMLElement>("[data-steps-rail]");
  if (!steps.length || stars.includes(null!) || texts.includes(null!)) return;
  const ScrollTrigger = await loadScrollTrigger();

  const mm = gsap.matchMedia();
  mm.add({ desk: `${MOTION_OK} and (min-width: 1024px)`, mob: `${MOTION_OK} and (max-width: 1023.98px)` }, (ctx) => {
    const desk = Boolean(ctx.conditions?.desk);
    const lit = steps.map(() => false);
    let thresholds: number[] = steps.map((_, i) => i / (steps.length - 1));

    gsap.set(stars, { ...STEPS.off, transformOrigin: "50% 50%" });
    gsap.set(texts, { opacity: STEPS.textOff });
    const lineAt = (p: number) => `inset(-10% ${((1 - p) * 100).toFixed(2)}% -10% 0%)`;
    if (desk && line) gsap.set(line, { clipPath: lineAt(0) });
    if (!desk && rail) gsap.set(rail, { scaleY: 0, transformOrigin: "50% 0%" });

    // Soglie: a che punto della linea si trova ogni stella (misurato sullo schermo)
    const measure = () => {
      const c = stars.map((s) => {
        const r = s.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      if (desk && line) {
        const r = line.getBoundingClientRect();
        thresholds = c.map((p) => (p.x - r.left) / r.width);
      } else if (rail) {
        const r = rail.parentElement!.getBoundingClientRect();
        thresholds = c.map((p) => (p.y - r.top) / r.height);
      }
    };

    const light = (i: number, on: boolean) => {
      gsap.to(stars[i]!, { ...(on ? { opacity: 1, scale: 1 } : STEPS.off), duration: duration.base, ease: ease.out, overwrite: true });
      gsap.to(texts[i]!, { opacity: on ? 1 : STEPS.textOff, duration: duration.base, ease: ease.out, overwrite: true });
    };

    const progress = { p: 0 };
    gsap.to(progress, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: root, start: STEPS.start, end: STEPS.end, scrub: 0.6, onRefresh: measure },
      onUpdate: () => {
        const p = progress.p;
        if (desk && line) gsap.set(line, { clipPath: lineAt(p) });
        if (!desk && rail) gsap.set(rail, { scaleY: p });
        thresholds.forEach((t, i) => {
          const on = p > 0.001 && p >= t - 0.01;
          if (on !== lit[i]) {
            lit[i] = on;
            light(i, on);
          }
        });
      },
    });
    measure();
  });
  scheduleRefresh(ScrollTrigger);
}

/* ------------------------------------------------------------------
   LA STORIA DEL NOME (docs/BRIEF.md, 6.3): StoryConstellation, il "momento wow".
   Desktop alto abbastanza: sezione fissata per 1.5 schermi, guidata dallo scroll.
   Mobile o schermi bassi: la stessa sequenza parte da sola, senza bloccare lo scroll.
   Con "riduci movimento" resta la versione statica completa.
   1. le stelle compaiono una alla volta  2. la linea oro disegna la W
   3. si disegna la tartaruga: guscio, zampe, coda, testa; poi si riempie  4. il testo, frase per frase
   ------------------------------------------------------------------ */
const STORY = { pin: "+=150%", autoplay: 5.5, outlineFade: 0.6 } as const;

export async function initStory(root: HTMLElement): Promise<void> {
  const q = <T extends Element>(sel: string) => [...root.querySelectorAll<T>(sel)];
  const stars = q<SVGElement>("[data-story-star]");
  const line = root.querySelector<SVGGeometryElement>("[data-story-line]");
  const shell = q<SVGGeometryElement>("[data-story-outline='shell']");
  const legs = q<SVGGeometryElement>("[data-story-outline='leg']");
  const tail = q<SVGGeometryElement>("[data-story-outline='tail']");
  const head = q<SVGGeometryElement>("[data-story-outline='head']");
  const outlines = [...shell, ...legs, ...tail, ...head];
  const fill = root.querySelector<HTMLElement>("[data-story-fill]");
  const texts = q<HTMLElement>("[data-story-text]");
  if (!stars.length || !line || !fill || !outlines.length) return;
  const ScrollTrigger = await loadScrollTrigger();

  const build = () => {
    [line, ...outlines].forEach((s) => s.setAttribute("pathLength", "1"));
    gsap.set(stars, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });
    gsap.set([line, ...outlines], { strokeDasharray: 1, strokeDashoffset: 1, opacity: 1 });
    gsap.set(fill, { opacity: 0 });
    gsap.set(texts, { opacity: 0, y: distance.mobile });

    const draw = { strokeDashoffset: 0, ease: ease.inOut };
    return gsap
      .timeline()
      .to(stars, { opacity: 1, scale: 1, duration: 0.45, ease: ease.out, stagger: 0.35 })
      .to(line, { ...draw, duration: 1.2 }, ">-0.1")
      .to(shell, { ...draw, duration: 1 }, ">")
      .to(legs, { ...draw, duration: 0.55, stagger: 0.15 }, ">-0.2")
      .to(tail, { ...draw, duration: 0.4 }, ">-0.2")
      .to(head, { ...draw, duration: 0.6 }, ">-0.1")
      .to(fill, { opacity: 1, duration: 0.8, ease: ease.inOut }, ">")
      .to(outlines, { opacity: 0, duration: STORY.outlineFade, ease: ease.inOut }, "<0.3")
      .to(texts, { opacity: 1, y: 0, duration: 0.6, ease: ease.out, stagger: 0.5 }, ">-0.2")
      .to({}, { duration: 0.4 });
  };

  const mm = gsap.matchMedia();
  // Fissata in pagina: solo da 1024px e con abbastanza altezza per vedere tutta la sezione
  mm.add(`${MOTION_OK} and (min-width: 1024px) and (min-height: 720px)`, () => {
    const tl = build();
    ScrollTrigger.create({ trigger: root, start: "top top", end: STORY.pin, pin: true, scrub: 0.8, animation: tl, anticipatePin: 1 });
  });
  // Altrimenti (schermo stretto o basso) la sequenza parte da sola
  mm.add(`${MOTION_OK} and (max-width: 1023.98px), ${MOTION_OK} and (max-height: 719.98px)`, () => {
    const tl = build().pause();
    tl.timeScale(tl.duration() / STORY.autoplay);
    ScrollTrigger.create({ trigger: root, start: "top 65%", once: true, onEnter: () => void tl.play() });
  });
  scheduleRefresh(ScrollTrigger);
}

/* ------------------------------------------------------------------
   GALLERIA (docs/BRIEF.md, 6.4): HorizontalGallery
   Da 1024px la fascia di foto scorre in orizzontale mentre si scorre in verticale (sezione fissata).
   Sotto, e con "riduci movimento", resta il carosello nativo con aggancio.
   ------------------------------------------------------------------ */
export async function initGallery(region: HTMLElement): Promise<void> {
  const track = region.querySelector<HTMLElement>("[data-gallery-track]");
  if (!track) return;
  const ScrollTrigger = await loadScrollTrigger();
  const mm = gsap.matchMedia();
  mm.add(MOTION_DESKTOP, () => {
    gsap.set(track, { overflow: "visible", scrollSnapType: "none" });
    const dist = () => Math.max(0, track.scrollWidth - track.clientWidth);
    if (dist() < 40) return;
    gsap.to(track, {
      x: () => -dist(),
      ease: "none",
      scrollTrigger: { trigger: region, start: "center center", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
  });
  scheduleRefresh(ScrollTrigger);
}

/* ------------------------------------------------------------------
   CONTATTI, la "notte" (docs/BRIEF.md, 6.9)
   Le stelle dello sfondo seguono il mouse di pochissimo (max 8px, solo desktop);
   quando si apre WhatsApp una stella cadente attraversa il cielo.
   ------------------------------------------------------------------ */
const SKY = { max: 8, follow: 1.2, shooting: 1.2 } as const;

export function initSky(root: HTMLElement): void {
  const layers = [...root.querySelectorAll<HTMLElement | SVGElement>("[data-sky-depth]")];
  const mm = gsap.matchMedia();
  mm.add(`${MOTION_OK} and (min-width: 1024px) and (hover: hover) and (pointer: fine)`, () => {
    const movers = layers.map((el) => {
      const k = Number(el.dataset.skyDepth) || 1;
      return {
        k,
        x: gsap.quickTo(el, "x", { duration: SKY.follow, ease: ease.out }),
        y: gsap.quickTo(el, "y", { duration: SKY.follow, ease: ease.out }),
      };
    });
    const move = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      movers.forEach((m) => (m.x(nx * SKY.max * m.k), m.y(ny * SKY.max * m.k)));
    };
    const leave = () => movers.forEach((m) => (m.x(0), m.y(0)));
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  });

  const star = root.querySelector<HTMLElement>("[data-shooting-star]");
  if (!star) return;
  window.addEventListener("cassiopea:whatsapp", () => {
    if (prefersReducedMotion()) return;
    const w = root.clientWidth;
    gsap
      .timeline()
      .set(star, { x: 0, y: 0, opacity: 0 })
      .to(star, { x: w * 0.55, y: w * 0.2, duration: SKY.shooting, ease: "power2.in" })
      .to(star, { opacity: 1, duration: SKY.shooting * 0.25, ease: ease.out }, 0)
      .to(star, { opacity: 0, duration: SKY.shooting * 0.4, ease: ease.inOut }, SKY.shooting * 0.6);
  });
}
