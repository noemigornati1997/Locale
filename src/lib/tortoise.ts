/**
 * La mascotte: stati e movimenti della tartaruga del logo (componente Tortoise.astro).
 *
 * Chi usa la tartaruga conosce solo l'interfaccia `Tortoise` qui sotto e `getTortoise(el)`.
 * Oggi gli stati sono animati con GSAP (GsapTortoise); in futuro si potrà scrivere un
 * RiveTortoise che implementa la stessa interfaccia leggendo un file .riv, senza cambiare
 * chi usa il componente: basta scegliere il motore in createTortoise().
 *
 * Ogni istanza è indipendente, si ferma fuori schermo e con la scheda nascosta.
 * Con "riduci movimento": posa ferma, nessuna camminata né rientro, solo dissolvenze brevi.
 */
import { gsap, ease, duration, TORTOISE as T, prefersReducedMotion, playWhenVisible } from "./motion";

export type TortoiseItem = "star" | "envelope" | "phone" | "toy";
export type TortoiseState = "still" | "idle" | "walk" | "hide" | "peek" | "sleep";

export interface MoveOptions {
  /** px al secondo (default: TORTOISE.walk.speed) */
  speed?: number;
  /** stato all'arrivo (default: idle) */
  arrive?: "idle" | "sleep" | "still";
}

/** l'elemento che contiene la tartaruga: un <span>/<button> (mascotte) o un <g> (la "O" del logo) */
export type TortoiseHost = HTMLElement | SVGElement;

export interface PeekOptions {
  /** saluto timido senza nascondersi del tutto: la testa rientra a metà e torna fuori */
  small?: boolean;
}

export interface Tortoise {
  readonly el: TortoiseHost;
  readonly state: TortoiseState;
  readonly item: TortoiseItem | null;
  /** respiro leggero del guscio, ogni tanto gira la testa */
  idle(): Promise<void>;
  /** camminata sul posto (per spostarsi: moveTo) */
  walk(): Promise<void>;
  /** testa e zampe rientrano sotto il guscio */
  hide(): Promise<void>;
  /** dopo hide: prima metà testa, pausa, poi tutto fuori; finisce in idle. Con small: saluto timido */
  peek(options?: PeekOptions): Promise<void>;
  /** testa ritratta a metà, respiro lento, piccole "z" */
  sleep(): Promise<void>;
  /** piccolo saltello con cinque stelline oro (si somma allo stato attuale) */
  hop(): Promise<void>;
  /** un oggetto sul guscio (null per toglierlo); si somma allo stato attuale */
  carry(item: TortoiseItem | null): Promise<void>;
  /** la testa ruota verso un punto dello schermo (coordinate client), max ±25° */
  lookAt(x: number, y: number): void;
  /** la testa torna dritta */
  lookAway(): void;
  /** si gira e cammina con calma fino a (x, y) px, relativi alla sua posizione di partenza */
  moveTo(x: number, y: number, options?: MoveOptions): Promise<void>;
  destroy(): void;
}

const instances = new WeakMap<Element, Tortoise>();

/** Avvia tutte le tartarughe della pagina non ancora avviate */
export function mountTortoises(root: ParentNode = document): void {
  root.querySelectorAll<TortoiseHost>("[data-tortoise]:not([data-tortoise-ready])").forEach((el) => {
    const t = createTortoise(el);
    instances.set(el, t);
    el.dataset.tortoiseReady = "";
    el.dispatchEvent(new CustomEvent("tortoise:ready", { bubbles: true, detail: t }));
  });
}

/** La tartaruga che contiene `el` (o che è `el`) */
export function getTortoise(el: Element | null): Tortoise | undefined {
  const host = el?.closest("[data-tortoise]");
  return host ? instances.get(host) : undefined;
}

/** Scelta del motore: oggi solo GSAP. Un futuro motore Rive implementerà la stessa interfaccia. */
export function createTortoise(el: TortoiseHost): Tortoise {
  return new GsapTortoise(el);
}

/* ------------------------------------------------------------------ */

type Anim = gsap.core.Animation;
const LEG_NAMES = ["leg-fl", "leg-fr", "leg-bl", "leg-br"] as const;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

class GsapTortoise implements Tortoise {
  readonly el: TortoiseHost;
  state: TortoiseState = "still";
  item: TortoiseItem | null = null;

  private part: Record<string, SVGGElement> = {};
  private legs: Record<(typeof LEG_NAMES)[number], SVGGElement>;
  private items = new Map<TortoiseItem, SVGGElement>();
  private burst: SVGPathElement[];
  private zzz: SVGPathElement[];
  private lookParent: SVGGElement;
  private lookTo: (value: number) => void;

  /** animazioni in corso legate allo stato (si fermano fuori schermo) */
  private loops = new Set<Anim>();
  /** gesti che si sommano allo stato (saltello): si fermano fuori schermo ma non al cambio di stato */
  private extras = new Set<Anim>();
  private moving: Anim | null = null;
  private hidden = false;
  private running = true;
  private stopWatching: () => void;
  private token = 0; // cambia a ogni nuovo stato: le promesse vecchie non riavviano nulla

  constructor(el: TortoiseHost) {
    this.el = el;
    const q = (name: string) => el.querySelector<SVGGElement>(`[data-t="${name}"]`)!;
    for (const name of ["heading", "body", "shell", "look", "head", "tail", "eyes", "carry"]) this.part[name] = q(name);
    this.legs = Object.fromEntries(LEG_NAMES.map((n) => [n, q(n)])) as GsapTortoise["legs"];
    el.querySelectorAll<SVGGElement>("[data-item]").forEach((g) => this.items.set(g.dataset.item as TortoiseItem, g));
    this.burst = [...el.querySelectorAll<SVGPathElement>('[data-t="burst"] path')];
    this.zzz = [...el.querySelectorAll<SVGPathElement>("[data-z]")];
    this.lookParent = this.part.look!.parentNode as SVGGElement;

    // Ogni gruppo ruota e scala attorno alla propria origine (0,0): collo, spalle, anche, centro del guscio
    const pivots = [...Object.values(this.part), ...Object.values(this.legs)].filter(Boolean);
    gsap.set(pivots, { svgOrigin: "0 0" });
    if (this.part.eyes) gsap.set(this.part.eyes, { transformOrigin: "50% 50%" });
    gsap.set([...this.items.values(), ...this.burst], { transformOrigin: "50% 50%" });
    this.lookTo = gsap.quickTo(this.part.look!, "rotation", { duration: T.look.duration, ease: ease.out });

    const start = el.dataset.tortoiseCarry as TortoiseItem | undefined;
    if (start && this.items.has(start)) this.item = start;

    // Pausa fuori schermo e con la scheda nascosta
    this.stopWatching = playWhenVisible(el, [{ pause: () => this.setRunning(false), resume: () => this.setRunning(true) }]);

    if (el instanceof HTMLButtonElement) el.addEventListener("click", () => void this.hop());

    const initial = el.dataset.tortoiseState;
    if (initial === "sleep") void this.sleep();
    else if (initial !== "still") void this.idle();
  }

  private get reduced() {
    return prefersReducedMotion();
  }

  /* ---------- gestione delle animazioni ---------- */

  private setRunning(run: boolean) {
    this.running = run;
    for (const a of [...this.loops, ...this.extras]) run ? a.resume() : a.pause();
    if (this.moving) run ? this.moving.resume() : this.moving.pause();
  }

  private keep<A extends Anim>(a: A): A {
    this.loops.add(a);
    if (!this.running) a.pause();
    return a;
  }

  private stopLoops() {
    for (const a of this.loops) a.kill();
    this.loops.clear();
  }

  private enter(state: TortoiseState): number {
    this.stopLoops();
    if (this.state === "sleep" && state !== "sleep") gsap.to(this.zzz, { opacity: 0, duration: duration.fast, overwrite: true });
    this.state = state;
    this.el.dataset.tortoiseState = state;
    return ++this.token;
  }

  /** una timeline gestita (pausa fuori schermo) che si risolve alla fine */
  private play(build: (tl: gsap.core.Timeline) => void): Promise<void> {
    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: () => (this.loops.delete(tl), resolve()) });
      build(tl);
      if (tl.duration() === 0) {
        tl.progress(1);
        resolve();
        return;
      }
      this.keep(tl);
    });
  }

  private get limbs() {
    return [...Object.values(this.legs), this.part.tail!];
  }

  /** posa neutra: tutto fuori, dritto, a grandezza normale */
  private neutral(tl: gsap.core.Timeline, d: number = T.reset, at = 0) {
    tl.to(this.part.head!, { x: 0, y: 0, scale: 1, rotation: 0, duration: d, ease: ease.inOut }, at)
      .to(this.limbs, { scale: 1, rotation: 0, duration: d, ease: ease.inOut }, at)
      .to([this.part.shell!, this.part.body!], { scale: 1, rotation: 0, duration: d, ease: ease.inOut }, at);
    this.hidden = false;
  }

  /* ---------- stati ---------- */

  async idle() {
    const token = this.enter("idle");
    if (this.reduced) return this.play((tl) => this.neutral(tl, duration.fast));
    await this.play((tl) => this.neutral(tl, this.hidden ? T.peek.out : T.reset));
    if (token !== this.token) return;

    this.keep(gsap.to(this.part.shell!, { scale: T.breath.scale, duration: T.breath.cycle / 2, ease: ease.soft, yoyo: true, repeat: -1 }));

    // Ogni tanto la testa si gira piano, poi torna dritta
    const turn = () => {
      if (token !== this.token) return;
      const side = Math.random() < 0.5 ? -1 : 1;
      this.keep(gsap.to(this.part.head!, {
        rotation: side * T.headTurn.angle * rand(0.6, 1),
        duration: T.headTurn.duration,
        ease: ease.soft,
        yoyo: true,
        repeat: 1,
        repeatDelay: T.headTurn.hold,
      }));
      this.keep(gsap.delayedCall(rand(...T.headTurn.every), turn));
    };
    this.keep(gsap.delayedCall(rand(1.5, 3), turn));
    this.blinkLoop(token);
  }

  private blinkLoop(token: number) {
    const eyes = this.part.eyes;
    if (!eyes) return;
    const blink = () => {
      if (token !== this.token) return;
      this.keep(gsap.to(eyes, { scaleY: 0.1, duration: T.blink.duration / 2, ease: ease.inOut, yoyo: true, repeat: 1 }));
      this.keep(gsap.delayedCall(rand(...T.blink.every), blink));
    };
    this.keep(gsap.delayedCall(rand(...T.blink.every), blink));
  }

  async walk() {
    const token = this.enter("walk");
    if (this.reduced) return this.play((tl) => this.neutral(tl, duration.fast));
    await this.play((tl) => this.neutral(tl, this.hidden ? T.peek.out : T.reset * 0.6));
    if (token !== this.token) return;

    // Zampe opposte in diagonale insieme: anteriore sx + posteriore dx, poi anteriore dx + posteriore sx.
    // "In avanti" è una rotazione oraria per le zampe di sinistra e antioraria per quelle di destra.
    const { leg, head, shell, cycle } = T.walk;
    const set = (el: Element) => gsap.quickSetter(el, "rotation", "deg") as (v: number) => void;
    const fl = set(this.legs["leg-fl"]), fr = set(this.legs["leg-fr"]);
    const bl = set(this.legs["leg-bl"]), br = set(this.legs["leg-br"]);
    const hd = set(this.part.head!), body = set(this.part.body!), tail = set(this.part.tail!);
    const step = { t: -1 };
    const apply = () => {
      const t = step.t;
      fl(leg * t);
      br(-leg * t);
      fr(leg * t);
      bl(-leg * t);
      hd(head * t);
      body(-shell * t);
      tail(-4 * t);
    };
    // entrata morbida nel primo passo
    this.keep(gsap.fromTo(step, { t: 0 }, { t: -1, duration: cycle / 4, ease: ease.soft, onUpdate: apply }));
    this.keep(gsap.to(step, { t: 1, duration: cycle / 2, ease: ease.soft, yoyo: true, repeat: -1, delay: cycle / 4, onUpdate: apply }));
  }

  async hide() {
    this.enter("hide");
    if (this.reduced) return; // con riduci movimento non si nasconde
    this.hidden = true; // subito: anche se l'animazione è in pausa (fuori schermo), lo stato è "nascosta"
    const h = T.hide;
    await this.play((tl) => {
      tl.to(this.part.head!, { y: h.head.y, scale: h.head.scale, rotation: 0, duration: h.duration, ease: ease.inOut }, 0)
        .to(this.limbs, { scale: h.limbs, rotation: 0, duration: h.duration, ease: ease.inOut }, 0)
        .to(this.part.shell!, { scale: h.shell, duration: h.duration, ease: ease.inOut }, 0)
        .to(this.part.body!, { rotation: 0, duration: h.duration, ease: ease.inOut }, 0);
    });
  }

  async peek(options: PeekOptions = {}) {
    if (this.reduced) return this.state === "idle" ? undefined : this.idle();
    if (options.small && !this.hidden) return this.shyPeek();
    if (!this.hidden || this.state !== "hide") await this.hide();
    const token = this.enter("peek");
    const p = T.peek;
    await this.play((tl) => {
      tl.to(this.part.head!, { y: p.head.y, scale: p.head.scale, duration: p.half, ease: ease.out })
        .to(this.part.head!, { y: 0, scale: 1, duration: p.out, ease: ease.inOut }, `+=${p.pause}`)
        .to(this.part.shell!, { scale: 1, duration: p.out, ease: ease.inOut }, "<")
        .to(this.limbs, { scale: 1, duration: p.limbs, ease: ease.out, stagger: p.stagger }, ">-0.15");
    });
    this.hidden = false;
    if (token === this.token) await this.idle();
  }

  /** saluto timido: si somma allo stato, la testa rientra a metà e torna fuori */
  private shyPeek(): Promise<void> {
    const p = T.peek;
    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: () => (this.extras.delete(tl), resolve()) });
      tl.to(this.part.head!, { y: p.head.y, scale: p.head.scale, duration: T.hide.duration, ease: ease.inOut })
        .to(this.part.head!, { y: 0, scale: 1, duration: p.out, ease: ease.out }, `+=${p.pause}`);
      this.extras.add(tl);
      if (!this.running) tl.pause();
    });
  }

  async sleep() {
    const token = this.enter("sleep");
    const s = T.sleep;
    if (this.reduced) {
      // posa ferma con le "z" visibili
      gsap.set(this.part.head!, { y: s.head.y, scale: s.head.scale, rotation: 0 });
      gsap.set(this.zzz, { opacity: 0.8, y: 0 });
      return;
    }
    await this.play((tl) => {
      this.neutral(tl);
      tl.to(this.part.head!, { y: s.head.y, scale: s.head.scale, duration: T.reset * 2, ease: ease.inOut }, 0);
    });
    if (token !== this.token) return;
    this.keep(gsap.to(this.part.shell!, { scale: T.sleepBreath.scale, duration: T.sleepBreath.cycle / 2, ease: ease.soft, yoyo: true, repeat: -1 }));
    const tl = gsap.timeline({ repeat: -1 });
    this.zzz.forEach((z, i) => {
      tl.fromTo(z, { opacity: 0, y: 0 }, { opacity: 0.9, y: -s.rise / 2, duration: s.zzz / 3, ease: ease.out }, i * s.gap)
        .to(z, { opacity: 0, y: -s.rise, duration: s.zzz / 3, ease: ease.inOut }, i * s.gap + s.zzz / 3);
    });
    tl.set({}, {}, s.zzz + s.gap);
    this.keep(tl);
  }

  hop(): Promise<void> {
    const h = T.hop;
    if (this.reduced) {
      return new Promise((resolve) => {
        gsap.fromTo(this.burst, { opacity: 0, x: (i: number) => this.dx(i) * 0.7, y: (i: number) => this.dy(i) * 0.7, scale: 0.8 },
          { opacity: 1, duration: duration.fast, yoyo: true, repeat: 1, repeatDelay: 0.3, ease: ease.inOut, onComplete: resolve });
      });
    }
    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: () => (this.extras.delete(tl), resolve()) });
      tl.to(this.part.body!, { scale: h.scale, duration: h.duration * 0.45, ease: "power2.out" })
        .to(this.part.body!, { scale: 1, duration: h.duration * 0.55, ease: ease.inOut })
        .fromTo(this.burst, { opacity: 0, x: 0, y: -6, scale: 0.2 },
          { opacity: 1, x: (i: number) => this.dx(i), y: (i: number) => this.dy(i), scale: 1, duration: h.burst * 0.55, ease: ease.out, stagger: 0.03 }, 0.05)
        .to(this.burst, { opacity: 0, scale: 0.6, duration: h.burst * 0.45, ease: ease.inOut }, `>-0.05`);
      this.extras.add(tl);
      if (!this.running) tl.pause();
    });
  }

  private dx(i: number) {
    return Number(this.burst[i]?.dataset.dx ?? 0);
  }
  private dy(i: number) {
    return Number(this.burst[i]?.dataset.dy ?? 0);
  }

  carry(item: TortoiseItem | null): Promise<void> {
    const d = this.reduced ? duration.fast : T.carry;
    const prev = this.item ? this.items.get(this.item) : undefined;
    const next = item ? this.items.get(item) : undefined;
    this.item = item;
    if (item) this.el.dataset.tortoiseCarry = item;
    else delete this.el.dataset.tortoiseCarry;
    return new Promise((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve });
      if (prev && prev !== next) tl.to(prev, { opacity: 0, scale: this.reduced ? 1 : 0.6, duration: d * 0.6, ease: ease.inOut });
      if (next && next !== prev)
        tl.fromTo(next, { opacity: 0, scale: this.reduced ? 1 : 0.6, y: this.reduced ? 0 : -10 }, { opacity: 1, scale: 1, y: 0, duration: d, ease: ease.out });
      if (tl.duration() === 0) resolve();
    });
  }

  lookAt(x: number, y: number) {
    if (this.reduced || this.hidden) return;
    const m = this.lookParent.getScreenCTM();
    if (!m) return;
    // direzione "avanti" della testa sullo schermo (tiene conto di rotazioni e spostamenti)
    const nx = m.e, ny = m.f;
    const ax = m.a * 0 + m.c * -10 + m.e, ay = m.b * 0 + m.d * -10 + m.f;
    const base = Math.atan2(ay - ny, ax - nx);
    const target = Math.atan2(y - ny, x - nx);
    let diff = ((target - base) * 180) / Math.PI;
    diff = ((diff + 540) % 360) - 180;
    this.lookTo(gsap.utils.clamp(-T.look.max, T.look.max, diff));
  }

  lookAway() {
    this.lookTo(0);
  }

  async moveTo(x: number, y: number, options: MoveOptions = {}) {
    const { speed = T.walk.speed, arrive = "idle" } = options;
    this.moving?.kill();
    const x0 = Number(gsap.getProperty(this.el, "x"));
    const y0 = Number(gsap.getProperty(this.el, "y"));
    const dx = x - x0, dy = y - y0;
    const dist = Math.hypot(dx, dy);
    const heading = this.part.heading!;
    const from = Number(gsap.getProperty(heading, "rotation"));
    // la testa guarda in su (-y): angolo verso la meta, per la via più corta
    let to = dist > 0.5 ? (Math.atan2(dx, -dy) * 180) / Math.PI : from;
    to = from + ((((to - from) % 360) + 540) % 360) - 180;

    const arrived = () => (arrive === "sleep" ? this.sleep() : arrive === "idle" ? this.idle() : (this.enter("still"), Promise.resolve()));

    if (this.reduced) {
      // nessuna camminata: dissolvenza, salto alla meta, dissolvenza
      await new Promise<void>((resolve) => {
        gsap.timeline({ onComplete: resolve })
          .to(this.el, { opacity: 0, duration: duration.fast / 2 })
          .set(this.el, { x, y })
          .set(heading, { rotation: to })
          .to(this.el, { opacity: 1, duration: duration.fast / 2 });
      });
      return arrived();
    }

    void this.walk();
    const token = this.token;
    const turnTime = Math.max(0.3, (T.walk.turn * Math.abs(to - from)) / 90);
    await new Promise<void>((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve, onInterrupt: resolve });
      tl.to(heading, { rotation: to, duration: turnTime, ease: ease.inOut });
      if (dist > 0.5) tl.to(this.el, { x, y, duration: dist / speed, ease: "power1.inOut" }, turnTime * 0.6);
      this.moving = tl;
      if (!this.running) tl.pause();
    });
    this.moving = null;
    if (token === this.token) await arrived();
  }

  destroy() {
    this.token++;
    this.stopLoops();
    for (const a of this.extras) a.kill();
    this.extras.clear();
    this.moving?.kill();
    this.stopWatching();
    instances.delete(this.el);
  }
}
