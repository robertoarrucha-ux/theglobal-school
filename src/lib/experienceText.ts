// Textos de presentación de una experiencia. Espejo en functions/index.js (refresco en vivo).
//
// En casi todos los viajes el resumen, la descripción y la voz del guía son el mismo texto
// en primera persona ("Yo vi el fuego y el barro..."), así que la portada y las tarjetas lo
// repetían. Si el resumen es la voz del guía, la portada usa el párrafo "Importancia", que
// cuenta el destino en tercera persona, y ese bloque ya no se repite más abajo.
const same = (a?: string, b?: string) => !!a && !!b && a.trim().slice(0, 60) === b.trim().slice(0, 60);

export function importanceInHero(x: any): boolean {
  return !!x?.rationale?.importance && same(x?.summary, x?.leader?.narrative);
}

export function pitchOf(x: any): string {
  return importanceInHero(x) ? x.rationale.importance : (x?.summary || '');
}

// "Pre-work curado: 2 recursos" (generado al importar) dicho para el viajero.
export function highlightText(h: string, es: boolean): string {
  const m = String(h).match(/^(?:Pre-work curado|Curated pre-work):\s*(\d+)/i);
  if (!m) return h;
  return es ? `${m[1]} lecturas y películas para llegar con contexto` : `${m[1]} books and films to arrive with context`;
}
