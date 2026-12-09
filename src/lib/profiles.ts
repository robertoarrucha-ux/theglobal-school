// Parser de los posts con diseno "perfiles" (frontmatter `layout: "perfiles"`),
// que ProfilesLayout pinta como indice de caras + una tarjeta por persona.
// Formato del cuerpo:
//
//   Introduccion en markdown libre, hasta el primer "## ".
//
//   ## Nombre completo (Nombre corto)       <- el corto, opcional, va al indice
//   ![Nombre](/media/foto.webp)
//   > Frase con la que se describe.
//   - Cargo: Directora de ...               <- subtitulo bajo el nombre
//   - País: México                          <- el resto de "- Etiqueta: valor"
//   - Programa: Generación 2017 de ...         va a la ficha, en ese orden
//   1. Primer consejo                       <- consejos numerados
//   2. Segundo consejo
//   Un parrafo suelto                       <- si respondio con texto y no con consejos
//   Conecta: [Facebook](url) [LinkedIn](url)
//
// Los valores y consejos aceptan markdown en linea (enlaces, negritas).
// Lo que no encaja en un campo queda como parrafo (`story`): nada se pierde.

export interface Profile {
  id: string; // ancla: el nombre sin acentos, en minusculas y con guiones
  name: string;
  short: string;
  img?: string;
  alt?: string;
  quote?: string;
  role?: string; // markdown en linea
  meta: { label: string; value: string }[]; // value en markdown en linea
  tips: string[]; // markdown en linea
  story: string[]; // parrafos, markdown en linea
  links: { label: string; href: string }[];
}

export interface ProfilesParse {
  intro: string;
  profiles: Profile[];
}

const H2 = /^##\s+(.+?)\s*$/;
const SHORT = /^(.+?)\s*\(([^()]+)\)$/;
const IMG = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/;
const QUOTE = /^>\s?(.*)$/;
const META = /^-\s+([^:]{2,40}):\s+(.+)$/;
const ROLE = /^cargo$/i;
const TIP = /^\d+\.\s+(.+)$/;
const LINKS = /^Conecta:\s*(.+)$/i;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function parseProfiles(body: string): ProfilesParse {
  const intro: string[] = [];
  const profiles: Profile[] = [];
  let p: Profile | null = null;
  let para: string[] = [];
  const flush = () => {
    if (p && para.length) p.story.push(para.join(' '));
    para = [];
  };

  for (const raw of (body || '').split('\n')) {
    const line = raw.trim();
    const h = line.match(H2);
    if (h) {
      flush();
      const s = h[1].match(SHORT);
      const name = s ? s[1] : h[1];
      p = { id: slugify(name), name, short: s ? s[2] : name, meta: [], tips: [], story: [], links: [] };
      profiles.push(p);
      continue;
    }
    if (!p) {
      intro.push(raw);
      continue;
    }
    if (!line) {
      flush();
      continue;
    }
    let m: RegExpMatchArray | null;
    if (!p.img && (m = line.match(IMG))) {
      flush();
      p.alt = m[1];
      p.img = m[2];
    } else if ((m = line.match(QUOTE))) {
      flush();
      p.quote = [p.quote, m[1]].filter(Boolean).join(' ');
    } else if ((m = line.match(META))) {
      flush();
      const label = m[1].trim();
      if (ROLE.test(label)) p.role = m[2].trim();
      else p.meta.push({ label, value: m[2].trim() });
    } else if ((m = line.match(TIP))) {
      flush();
      p.tips.push(m[1].trim());
    } else if ((m = line.match(LINKS))) {
      flush();
      for (const l of m[1].matchAll(LINK)) p.links.push({ label: l[1], href: l[2] });
    } else {
      para.push(line);
    }
  }
  flush();
  return { intro: intro.join('\n').trim(), profiles };
}
