// Países que visita cada experiencia, derivados de su lista de ciudades (`cities`).
// El campo `country` de los viajes resume la ruta ("Europa", "Reino Unido y Alemania"),
// y como filtro no sirve: aquí se calcula país por país. Ciudad nueva sin país = aviso
// en el build; agregarla a CITY.
type Country = { es: string; en: string };
const K: Record<string, Country> = {
  at: { es: 'Austria', en: 'Austria' }, be: { es: 'Bélgica', en: 'Belgium' }, cz: { es: 'Chequia', en: 'Czechia' },
  de: { es: 'Alemania', en: 'Germany' }, dk: { es: 'Dinamarca', en: 'Denmark' }, es: { es: 'España', en: 'Spain' },
  fr: { es: 'Francia', en: 'France' }, gr: { es: 'Grecia', en: 'Greece' }, hu: { es: 'Hungría', en: 'Hungary' },
  ie: { es: 'Irlanda', en: 'Ireland' }, it: { es: 'Italia', en: 'Italy' }, pl: { es: 'Polonia', en: 'Poland' },
  se: { es: 'Suecia', en: 'Sweden' }, ch: { es: 'Suiza', en: 'Switzerland' }, uk: { es: 'Reino Unido', en: 'United Kingdom' },
};
// Nombres en español e inglés, sin acentos y en minúsculas.
const CITY: Record<string, keyof typeof K> = {
  viena: 'at', vienna: 'at',
  bruselas: 'be', brussels: 'be', gante: 'be', ghent: 'be', ypres: 'be', ieper: 'be', amberes: 'be', antwerp: 'be', passchendaele: 'be',
  praga: 'cz', prague: 'cz',
  berlin: 'de', munich: 'de', nuremberg: 'de', nurnberg: 'de', 'nuremberg (nurnberg)': 'de', aquisgran: 'de', aachen: 'de', maguncia: 'de', mainz: 'de', frankfurt: 'de',
  copenhague: 'dk', copenhagen: 'dk',
  madrid: 'es', toledo: 'es', yuste: 'es',
  paris: 'fr', versalles: 'fr', versailles: 'fr', fontainebleau: 'fr', lyon: 'fr', alesia: 'fr', normandia: 'fr', normandy: 'fr',
  somme: 'fr', verdun: 'fr', estrasburgo: 'fr', strasbourg: 'fr', beaune: 'fr', jura: 'fr', 'belleau': 'fr',
  atenas: 'gr', athens: 'gr', corinto: 'gr', corinth: 'gr', nemea: 'gr', olimpia: 'gr', olympia: 'gr',
  budapest: 'hu',
  dublin: 'ie',
  roma: 'it', rome: 'it', florencia: 'it', florence: 'it', siena: 'it', venecia: 'it', venice: 'it', bolonia: 'it', bologna: 'it',
  milan: 'it', rubicon: 'it',
  cracovia: 'pl', krakow: 'pl', auschwitz: 'pl',
  estocolmo: 'se', stockholm: 'se',
  ginebra: 'ch', geneva: 'ch', gruyeres: 'ch',
  manchester: 'uk', liverpool: 'uk', ironbridge: 'uk', londres: 'uk', london: 'uk',
};
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const warned = new Set<string>();

// Países en orden de la ruta. Sin destinos conocidos, cae al campo `country`.
export function countriesOf(x: any, lang: 'es' | 'en'): string[] {
  const dests: string[] = Array.isArray(x?.cities) ? x.cities : [];
  const out: string[] = [];
  for (const d of dests) {
    const k = CITY[norm(String(d))];
    if (!k) {
      if (!warned.has(d)) { warned.add(d); console.warn(`[geo] Ciudad sin país en src/lib/geo.ts: "${d}" (${x.slug})`); }
      continue;
    }
    const name = K[k][lang];
    if (!out.includes(name)) out.push(name);
  }
  return out.length ? out : (x?.country ? [x.country] : []);
}

// Texto del lugar para tarjetas: "Viena, Austria" si es un solo país; si no, los países.
export function placeText(x: any, lang: 'es' | 'en'): string {
  const cs = countriesOf(x, lang);
  if (cs.length <= 1) return [x.city, cs[0] || x.country].filter(Boolean).join(', ');
  return cs.join(' · ');
}
