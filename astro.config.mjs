import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import settings from "./src/content/settings.json" with { type: "json" };

export default defineConfig({
  // Dominio definitivo da src/content/settings.json (vuoto finché non c'è)
  site: settings.dominio || undefined,
  trailingSlash: "ignore",
  // CSS dentro la pagina: niente file che blocca il caricamento
  build: { inlineStylesheets: "always" },
  vite: { plugins: [tailwindcss()] },
});
