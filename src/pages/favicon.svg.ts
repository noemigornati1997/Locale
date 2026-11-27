/** Favicon generata dal simbolo del logo: resta sempre allineata a logo-data.ts */
import type { APIRoute } from "astro";
import { LOGO } from "../components/brand/logo-data";
import { BRAND } from "../components/brand/brand-colors";

export const GET: APIRoute = () => {
  const [x, y, w, h] = LOGO.viewBox.symbol;
  const legs = LOGO.legs
    .map((l) => `<ellipse cx="${l.cx}" cy="${l.cy}" rx="${l.rx}" ry="${l.ry}" transform="rotate(${l.rot} ${l.cx} ${l.cy})"/>`)
    .join("");
  // Simbolo avorio su quadrato verde arrotondato (leggibile anche a 16px).
  // Un SVG a sé non legge le variabili CSS: i colori arrivano da brand-colors.ts.
  const pad = 10;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - pad} ${y - pad} ${w + pad * 2} ${h + pad * 2}">
<rect x="${x - pad}" y="${y - pad}" width="${w + pad * 2}" height="${h + pad * 2}" rx="28" fill="${BRAND.night}"/>
<mask id="m" maskUnits="userSpaceOnUse" x="${x - pad}" y="${y - pad}" width="${w + pad * 2}" height="${h + pad * 2}"><rect x="${x - pad}" y="${y - pad}" width="${w + pad * 2}" height="${h + pad * 2}" fill="#fff"/><ellipse cx="${LOGO.gap.cx}" cy="${LOGO.gap.cy}" rx="${LOGO.gap.rx}" ry="${LOGO.gap.ry}"/></mask>
<g fill="${BRAND.ivory}"><g mask="url(#m)"><path d="${LOGO.tail}"/>${legs}<path d="${LOGO.head}"/></g><path d="${LOGO.shell}" fill-rule="evenodd"/></g>
</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};
