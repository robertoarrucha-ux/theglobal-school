// Texto alternativo para las imágenes del contenido migrado de WordPress que llegaron sin él
// (unas 640 en ES). Lo saca del title de la imagen o del nombre del archivo:
// "CLAUDIA-ACEDO.webp" -> "Claudia Acedo", "adrian3-225x300.webp" -> "Adrian".
// Nombres genéricos (capturas, IMG_1234, hashes) se quedan con alt vacío (decorativa).
const GENERIC = /^(screen[\s-]?shot|captura|img|dsc|pxl|whatsapp[\s-]?image|image|imagen|photo|foto|untitled|sin[\s-]?titulo)\b/i;

export function altFromFile(src) {
  let name = decodeURIComponent(String(src).split('?')[0].split('/').pop() || '');
  name = name.replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/-e\d{10,}/g, '')               // sufijo de edición de WordPress
    .replace(/-\d{2,4}x\d{2,4}$/i, '')        // tamaño 300x200
    .replace(/-(scaled|edited|rotated|copy|min|web|final)$/gi, '')
    .replace(/[-_]+/g, ' ')
    .replace(/(\D)\d{1,2}$/, '$1')             // adrian3 -> adrian
    .replace(/\s+/g, ' ')
    .trim();
  if (!name || GENERIC.test(name) || !/[a-záéíóúñ]{3}/i.test(name) || /^[0-9a-f\s]{8,}$/i.test(name)) return '';
  // Todo en minúsculas, o en mayúsculas con varias palabras (un nombre). Siglas como ONU se quedan.
  if (name === name.toLowerCase() || (name === name.toUpperCase() && name.includes(' '))) {
    name = name.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  }
  return name;
}

export default function rehypeAltFromFile() {
  const walk = (node) => {
    if (node.type === 'element' && node.tagName === 'img') {
      const p = node.properties || (node.properties = {});
      if (!p.alt || !String(p.alt).trim()) {
        const alt = (p.title && String(p.title).trim()) || altFromFile(p.src || '');
        p.alt = alt;
      }
    }
    (node.children || []).forEach(walk);
  };
  return walk;
}
