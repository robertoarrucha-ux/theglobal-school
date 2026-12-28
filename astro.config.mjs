import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeAltFromFile from './src/lib/rehype-alt-from-file.mjs';

// Build por idioma controlado por SITE_LANG (en | es).
// EN -> theglobal.school   ·   ES -> es.theglobal.school (subdominio preservado)
// Cada idioma sale a dist-<lang>/ y se despliega a su target de Firebase Hosting.
const LANG = process.env.SITE_LANG === 'es' ? 'es' : 'en';
const SITE = LANG === 'es' ? 'https://es.theglobal.school' : 'https://theglobal.school';

export default defineConfig({
  site: SITE,
  outDir: `./dist-${LANG}`,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Texto alternativo para las imágenes migradas sin él (accesibilidad y búsqueda de imágenes).
  markdown: { rehypePlugins: [rehypeAltFromFile] },
  // Las fichas imprimibles (/experiencias/<slug>/ficha, /experiences/<slug>/brief)
  // repiten el contenido de la página del viaje: van con noindex y fuera del sitemap
  // para no competir con la página canónica.
  integrations: [sitemap({ filter: (page) => !/\/(ficha|brief)\/$/.test(page) })],
});
