// Ediciones estacionales de un viaje (Verano / Invierno). Helper compartido por
// las plantillas de detalle, listados y home. Si no hay editions, cae a la fecha simple.
export interface Edition { season: 'summer' | 'winter'; startDate: string; endDate?: string }

const SEASON: Record<string, { es: string; en: string }> = {
  summer: { es: 'Verano', en: 'Summer' },
  winter: { es: 'Invierno', en: 'Winter' },
};

const yearOf = (iso: string) => new Date(iso + 'T00:00:00').getFullYear();

// Fecha del build (el sitio es estático y se reconstruye con cada publicación).
const TODAY = new Date().toISOString().slice(0, 10);

// Ya pasó: sin ediciones futuras y con su fecha (fin, o inicio si no hay fin) antes de hoy.
export function isPast(x: any): boolean {
  const eds: Edition[] = Array.isArray(x?.editions) ? x.editions : [];
  if (eds.length) return eds.every((e) => (e.endDate || e.startDate) < TODAY);
  const last = x?.endDate || x?.startDate;
  return !!last && last < TODAY;
}

export const NEXT_EDITION = { es: 'Próxima edición por anunciar', en: 'Next edition to be announced' };

// Texto compacto para hero/tarjetas: "Verano e Invierno 2027" / "Summer & Winter 2027".
export function seasonsText(x: any, es: boolean): string {
  const eds: Edition[] = Array.isArray(x?.editions) ? x.editions : [];
  if (isPast(x)) return NEXT_EDITION[es ? 'es' : 'en'];
  if (!eds.length) {
    return x?.startDate
      ? new Date(x.startDate + 'T00:00:00').toLocaleDateString(es ? 'es-ES' : 'en-US', { month: 'long', year: 'numeric' })
      : '';
  }
  const lang = es ? 'es' : 'en';
  const parts: string[] = [];
  if (eds.some((e) => e.season === 'summer')) parts.push(SEASON.summer[lang]);
  if (eds.some((e) => e.season === 'winter')) parts.push(SEASON.winter[lang]);
  const year = yearOf(eds[0].startDate);
  const joined = parts.length === 2 ? `${parts[0]} ${es ? 'e' : '&'} ${parts[1]}` : parts.join(', ');
  return `${joined} ${year}`;
}

// Filas por edición para la caja lateral: { season: 'summer', label: "Verano 2027", range: "14 – 23 jul" }.
// `season` lo necesita la lista de espera, que cuenta interesados por salida.
// upcomingOnly: solo salidas que no han terminado (la lista de espera no debe ofrecer fechas pasadas).
export function editionRows(x: any, es: boolean, upcomingOnly = false): { season: 'summer' | 'winter'; label: string; range: string }[] {
  const today = new Date().toISOString().slice(0, 10);
  const eds: Edition[] = (Array.isArray(x?.editions) ? x.editions : [])
    .filter((e: Edition) => !upcomingOnly || (e.endDate || e.startDate) >= today);
  const loc = es ? 'es-ES' : 'en-US';
  const fmtS = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString(loc, { day: 'numeric', month: 'short' });
  // En orden de fecha: la salida más próxima primero.
  return [...eds]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((e) => ({
      season: e.season,
      label: `${SEASON[e.season] ? SEASON[e.season][es ? 'es' : 'en'] : ''} ${yearOf(e.startDate)}`.trim(),
      range: e.endDate ? `${fmtS(e.startDate)} – ${fmtS(e.endDate)}` : fmtS(e.startDate),
    }));
}
