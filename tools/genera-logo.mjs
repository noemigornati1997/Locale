/**
 * Genera src/components/brand/logo-data.ts dal logo ufficiale (docs/logo/cassiopea-ufficiale.pdf,
 * esportato da Illustrator). Legge i tracciati del PDF e li divide in parti:
 * lettere (CASSI, PEA, SPAZI) e tartaruga (guscio, testa, quattro zampe, coda), così la tartaruga
 * resta animabile. La testa è anche la "O" di SPAZIO.
 *
 * Uso (dalla cartella del progetto):  node tools/genera-logo.mjs
 * Se il PDF cambia, controllate l'elenco PARTI qui sotto (ordine dei tracciati nel PDF).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PDF = `${ROOT}docs/logo/cassiopea-ufficiale.pdf`;
const OUT = `${ROOT}src/components/brand/logo-data.ts`;

/** Scala: con 0.56 la tartaruga ha le stesse misure di prima, quindi le animazioni restano tarate */
const K = 0.56;

/** Ordine dei 20 tracciati nel PDF */
const PARTI = {
  cassi: [0, 1, 2, 3, 4],
  tail: 5,
  legs: { fl: 6, fr: 7, br: 8, bl: 9 },
  shell: 10,
  pea: [11, 12, 13],
  head: 14, // la "O" di SPAZIO
  spazi: [15, 16, 17, 18, 19],
};

/* ---------- lettura del PDF: solo tracciati pieni (m l c v y h re f) ---------- */
const buf = readFileSync(PDF);
const s = buf.toString("latin1");
const streamOf = (n) => {
  const i = s.search(new RegExp(`(^|[^0-9])${n} 0 obj`));
  let start = s.indexOf("stream", i) + 6;
  if (s[start] === "\r") start++;
  if (s[start] === "\n") start++;
  return inflateSync(buf.subarray(start, s.indexOf("endstream", start))).toString("latin1");
};
const ids = s.match(/\/Contents\[([^\]]+)\]/)[1].match(/\d+(?= 0 R)/g).map(Number);
const art = s.match(/\/ArtBox\[([^\]]+)\]/)[1].trim().split(/\s+/).map(Number);
const PAGE_H = Number(s.match(/\/MediaBox\[([^\]]+)\]/)[1].trim().split(/\s+/)[3]);
const tokens = ids.map(streamOf).join("\n").match(/\/?[A-Za-z*'"]+|-?\d*\.?\d+(?:e-?\d+)?/g);

// Origine: angolo sinistro del logo e base della scritta CASSIOPEA (y = 0), y verso il basso
const X0 = art[0];
let BASE = 0; // calcolata dopo, dal fondo delle lettere di CASSI
const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
let ctm = [1, 0, 0, 1, 0, 0];
const stack = [];
let cmds = [];
let cur = [0, 0];
const raw = []; // per ogni tracciato: comandi con punti in coordinate pagina (y verso il basso)
const P = (x, y) => [ctm[0] * x + ctm[2] * y + ctm[4], PAGE_H - (ctm[1] * x + ctm[3] * y + ctm[5])];
const nums = [];
for (const t of tokens) {
  if (/^-?\d*\.?\d+/.test(t)) { nums.push(Number(t)); continue; }
  const a = nums.splice(0);
  if (t === "q") stack.push(ctm);
  else if (t === "Q") ctm = stack.pop();
  else if (t === "cm") ctm = mul(a, ctm);
  else if (t === "m") { cmds.push(["M", P(a[0], a[1])]); cur = [a[0], a[1]]; }
  else if (t === "l") { cmds.push(["L", P(a[0], a[1])]); cur = [a[0], a[1]]; }
  else if (t === "c") { cmds.push(["C", P(a[0], a[1]), P(a[2], a[3]), P(a[4], a[5])]); cur = [a[4], a[5]]; }
  else if (t === "v") { cmds.push(["C", P(cur[0], cur[1]), P(a[0], a[1]), P(a[2], a[3])]); cur = [a[2], a[3]]; }
  else if (t === "y") { cmds.push(["C", P(a[0], a[1]), P(a[2], a[3]), P(a[2], a[3])]); cur = [a[2], a[3]]; }
  else if (t === "h") cmds.push(["Z"]);
  else if (t === "re") { const [x, y, w, h] = a; cmds.push(["M", P(x, y)], ["L", P(x + w, y)], ["L", P(x + w, y + h)], ["L", P(x, y + h)], ["Z"]); }
  else if (/^(f|F|f\*|B|b)$/.test(t)) { raw.push(cmds); cmds = []; }
  else if (t === "n") cmds = [];
}
if (raw.length !== 20) throw new Error(`Attesi 20 tracciati nel PDF, trovati ${raw.length}: controllate PARTI`);

/* ---------- geometria ---------- */
const bbox = (list) => {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  const add = ([x, y]) => { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); };
  for (const cmds of list) {
    let p = [0, 0];
    for (const c of cmds) {
      if (c[0] === "M" || c[0] === "L") { add(c[1]); p = c[1]; }
      else if (c[0] === "C") {
        for (let i = 1; i <= 20; i++) { // campionamento della curva: niente punti di controllo nel riquadro
          const t = i / 20, u = 1 - t;
          add([0, 1].map((k) => u * u * u * p[k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t * t * t * c[3][k]));
        }
        p = c[3];
      }
    }
  }
  return { x1, y1, x2, y2, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, w: x2 - x1, h: y2 - y1 };
};
BASE = bbox(PARTI.cassi.map((i) => raw[i])).y2;
const f = (n) => String(Math.round(n * 100) / 100);
const X = (x) => (x - X0) * K;
const Y = (y) => (y - BASE) * K;
const d = (cmds) => cmds.map((c) => c[0] + c.slice(1).map(([x, y]) => `${f(X(x))} ${f(Y(y))}`).join(" ")).join("");
const join = (list) => list.map((i) => d(raw[i])).join("");

const shell = bbox([raw[PARTI.shell]]);
const center = [X(shell.cx), Y(shell.cy)];
const legs = ["fl", "fr", "bl", "br"].map((n) => {
  const b = bbox([raw[PARTI.legs[n]]]);
  return { d: d(raw[PARTI.legs[n]]), cx: f(X(b.cx)), cy: f(Y(b.cy)) };
});
// La fessura sotto il guscio: testa e zampe che rientrano spariscono qui (poco più grande del guscio)
const gap = { cx: f(center[0]), cy: f(center[1]), rx: f((shell.w / 2) * K + 1.5), ry: f((shell.h / 2) * K + 1.5) };

const all = bbox(raw);
const turtle = bbox([PARTI.tail, PARTI.shell, PARTI.head, ...Object.values(PARTI.legs)].map((i) => raw[i]));
const pad = 2;
const full = [X(all.x1) - pad, Y(all.y1) - pad, (all.w) * K + pad * 2, (all.h) * K + pad * 2];
const side = Math.max(turtle.w, turtle.h) * K + pad * 2;
const symbol = [X(turtle.cx) - side / 2, Y(turtle.cy) - side / 2, side, side];

const LOGO = {
  left: join(PARTI.cassi),
  right: join(PARTI.pea),
  spazio: join(PARTI.spazi),
  shell: d(raw[PARTI.shell]),
  head: d(raw[PARTI.head]),
  tail: d(raw[PARTI.tail]),
  legs,
  gap,
  center: center.map((n) => Math.round(n * 100) / 100),
  viewBox: {
    // logo ufficiale completo: SPAZIO sopra, CASSIOPEA sotto
    full: full.map((n) => Math.round(n * 100) / 100),
    // solo CASSIOPEA (la testa della tartaruga resta sopra la "O")
    compact: full.map((n) => Math.round(n * 100) / 100),
    symbol: symbol.map((n) => Math.round(n * 100) / 100),
  },
};

writeFileSync(
  OUT,
  `// File generato da tools/genera-logo.mjs dal logo ufficiale (docs/logo/cassiopea-ufficiale.pdf): non modificarlo a mano.\nexport const LOGO = ${JSON.stringify(LOGO, null, 2)} as const;\n`,
);
console.log("logo-data.ts aggiornato. Centro tartaruga:", LOGO.center, "viewBox:", LOGO.viewBox);
