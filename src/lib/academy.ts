// La vitrina de las masterclasses (decision de Roberto, 7-dic-2026): en
// theglobal.school solo el Modulo 1 de cada curso se ve gratis; los modulos 2 en
// adelante son parte de Premium de Pro-Latam, que da el acceso completo en la
// Academia de la Red Pro-Latam. Aqui viven el total de masterclasses y el paso
// unico para pedir Premium, para que el curso, el candado y el catalogo digan lo
// mismo.
//
// El paso es un WhatsApp con el mensaje escrito, sin precio, igual que el boton
// "Quiero Premium" de la Red: Pro-Latam no publica el precio en sus paginas y
// todavia no hay liga de pago de Stripe. Cuando exista, se cambia aqui.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCourse } from './courses';

export const CATALOG_SLUG = 'cursos-gratis-de-liderazgo-y-estrategia';
const WA_PHONE = '4367761735010';
export const WA_DISPLAY = '+43 677 61735010';

/** Cuantas masterclasses tiene el catalogo (una tarjeta por curso); 0 si no se pudo leer. */
export const MASTERCLASSES: number = (() => {
  try {
    const md = readFileSync(join(process.cwd(), 'content/es/page', `${CATALOG_SLUG}.md`), 'utf8');
    const body = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
    const c = parseCourse(body);
    return c.kind === 'catalog' ? c.cards.length : 0;
  } catch {
    return 0;
  }
})();

/** Texto del boton: el numero de masterclasses, como lo pidio Roberto. */
export function premiumLabel(lang: string): string {
  const es = lang === 'es';
  if (!MASTERCLASSES) return es ? 'Quiero el acceso completo' : 'Get full access';
  return es
    ? `Quiero acceso completo a las ${MASTERCLASSES} masterclasses`
    : `Get full access to all ${MASTERCLASSES} masterclasses`;
}

/** WhatsApp con el mensaje listo; con el curso de origen, para saber de donde viene. */
export function premiumWhatsApp(lang: string, course?: string): string {
  const es = lang === 'es';
  const n = MASTERCLASSES ? ` ${MASTERCLASSES}` : '';
  const origen = (course || '').replace(/<[^>]+>/g, '').trim();
  const msg = es
    ? `Hola Roberto, quiero Premium de Pro-Latam con el acceso completo a las${n} masterclasses.` +
      (origen ? ` Vengo del curso "${origen}".` : '')
    : `Hi Roberto, I'd like Pro-Latam Premium with full access to the${n} masterclasses.` +
      (origen ? ` I came from the course "${origen}".` : '');
  return `https://api.whatsapp.com/send/?phone=${WA_PHONE}&text=${encodeURIComponent(msg)}`;
}

/** La nota bajo el boton: que se abre WhatsApp y a que numero. */
export function premiumNote(lang: string): string {
  return lang === 'es'
    ? `Se abre WhatsApp con tu mensaje listo, al ${WA_DISPLAY}.`
    : `WhatsApp opens with your message ready, at ${WA_DISPLAY}.`;
}
