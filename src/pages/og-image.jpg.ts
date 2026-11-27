/**
 * Immagine di condivisione (Open Graph 1200x630), generata in build:
 * pannello avorio con il logo completo a sinistra, foto della tavolata a destra.
 * Il logo è fatto di tracciati (logo-data.ts): non servono font per disegnarlo.
 */
import type { APIRoute } from "astro";
import sharp from "sharp";
import fotoDataUrl from "../assets/foto/hero-tavolata-pizza-01.jpg?inline";
import { LOGO } from "../components/brand/logo-data";
import { BRAND } from "../components/brand/brand-colors";

const W = 1200;
const H = 630;
const PANEL = 560; // larghezza del pannello avorio

export const GET: APIRoute = async () => {
  const originale = new Uint8Array(await (await fetch(fotoDataUrl)).arrayBuffer());
  const foto = await sharp(originale)
    .resize(W - PANEL + 80, H, { fit: "cover", position: "centre" })
    .toBuffer();

  const [vx, vy, vw, vh] = LOGO.viewBox.full;
  const logoW = 440;
  const logoH = (logoW * vh) / vw;
  const g = LOGO.gap;
  const legs = LOGO.legs
    .map((l) => `<ellipse cx="${l.cx}" cy="${l.cy}" rx="${l.rx}" ry="${l.ry}" transform="rotate(${l.rot} ${l.cx} ${l.cy})"/>`)
    .join("");

  // Pannello con base dritta e lato destro ad arco (la cupola del guscio, girata di lato)
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <path d="M0 0H${PANEL - 40}C${PANEL + 40} 0 ${PANEL + 40} ${H} ${PANEL - 40} ${H}H0Z" fill="${BRAND.ivory}"/>
  <svg x="${(PANEL - logoW) / 2 - 10}" y="${(H - logoH) / 2}" width="${logoW}" height="${logoH}" viewBox="${vx} ${vy} ${vw} ${vh}" fill="${BRAND.night}">
    <defs><mask id="m" maskUnits="userSpaceOnUse" x="-50" y="-150" width="800" height="300"><rect x="-50" y="-150" width="800" height="300" fill="#fff"/><ellipse cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="#000"/></mask></defs>
    <path d="${LOGO.left}"/><path d="${LOGO.right}"/>
    <g mask="url(#m)"><path d="${LOGO.tail}"/>${legs}<path d="${LOGO.head}"/></g>
    <path d="${LOGO.shell}" fill-rule="evenodd"/>
    <path d="${LOGO.tagline}"/>
  </svg>
</svg>`;

  const jpg = await sharp({ create: { width: W, height: H, channels: 3, background: BRAND.ivory } })
    .composite([
      { input: foto, left: PANEL - 80, top: 0 },
      { input: new TextEncoder().encode(overlay), left: 0, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg" } });
};
