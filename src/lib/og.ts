import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Imagen genérica que Yoast ponía por defecto en WordPress a las páginas sin
// imagen social propia (la traen 266 páginas migradas). No es de la página.
const GENERICA = '/media/2024/02/The-New-Global-School.webp';

// Imagen al compartir en redes (og:image):
// 1. la imagen social propia que la página tenía en WordPress (frontmatter `ogImage`);
// 2. si solo tenía la genérica, su portada (`hero`), que es específica de la página;
// 3. si la portada falta o es de otro sitio (enlaces caducados), la genérica.
// Solo cuentan los archivos que existen en public/: algunas rutas de la migración
// quedaron rotas (por ejemplo la antigua /media/.webp).
export function socialImage(d: { ogImage?: string; hero?: string }): string {
  const og = local(d.ogImage);
  if (og && og !== GENERICA) return og;
  return local(d.hero) || og || d.hero || '';
}

function local(ruta?: string): string {
  const r = (ruta || '').trim();
  if (!r.startsWith('/')) return '';
  let p = r.split(/[?#]/)[0];
  try { p = decodeURIComponent(p); } catch { /* ruta con % suelto: se usa tal cual */ }
  return existsSync(join(process.cwd(), 'public', p)) ? r : '';
}
