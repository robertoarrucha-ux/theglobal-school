"""Escribe los videos de Drive de cada curso en el frontmatter de su pagina.

Fuente: migration/drive_videos.json (generado por extract_drive_videos.py).
Toca todas las paginas del inventario, menos los videos de la lista EXCLUIR de
abajo. Idempotente: si la pagina ya tiene un campo videos, lo sustituye en vez
de duplicarlo.

El valor se escribe como JSON en una linea, igual que el campo images que ya
usan estas paginas: YAML lo acepta y deja el frontmatter legible.

Uso, desde la raiz del repo:
    python3 migration/set_course_videos.py           # dry-run
    python3 migration/set_course_videos.py --write
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WRITE = '--write' in sys.argv
pages = json.loads((ROOT / 'migration' / 'drive_videos.json').read_text(encoding='utf-8'))

# Videos que estaban publicados en el WordPress original por error y NO se
# restauran. Detectados leyendo el titulo de cada archivo en Drive.
#
# "FRUTO BENDITO 1" es el Modulo 1 de liderazgo-desde-la-cuna-curso (su serie es
# FRUTO BENDITO 1, 2 y 3). Otras 7 paginas se crearon duplicando la suya y nadie
# quito ese primer video: en todas aparece antes del Modulo 1 propio del curso.
FRUTO_BENDITO = '1B6ktmeUcDZl-RRTtx8Agd7lmZqEhsAzA'
FRUTO_BENDITO_ORIGEN = 'liderazgo-desde-la-cuna-curso'
EXCLUIR = set()

# Videos equivocados que se cambian por el correcto en la misma posicion, asi
# conservan su etiqueta de modulo.
#
# En malegarcia, el Modulo 2 era "Eva Robles (2).mp4", de otra instructora. El
# suyo, "MALE GARCIA (2).mp4", no estaba en el export de WordPress; el usuario
# lo paso el 7-dic-2026 y se comprobo que es publico.
SUSTITUIR = {
    ('malegarcia', '120hyvTHsHzlf344L99F2Yow5A7L76QCi'): '1d4QBHE4d_Ry_6Wqw_X9bWLX2aEqL_zNI',
}


def excluido(slug, fid):
    if fid == FRUTO_BENDITO and slug != FRUTO_BENDITO_ORIGEN:
        return True
    return (slug, fid) in EXCLUIR


changed = 0
for p in pages:
    if not p['contentFile']:
        continue
    if any(v.get('status') not in (None, 'publico') for v in p['videos']):
        print(f"  OMITIDA {p['slug']}: hay videos que no son publicos")
        continue

    path = ROOT / p['contentFile']
    text = path.read_text(encoding='utf-8')
    if not text.startswith('---\n'):
        print(f"  OMITIDA {p['slug']}: sin frontmatter"); continue
    # Solo el primer bloque: algunos cuerpos migrados traen mas lineas '---'.
    end = text.index('\n---', 4)
    front, rest = text[4:end], text[end:]

    videos = [{'driveId': SUSTITUIR.get((p['slug'], v['driveId']), v['driveId']), 'label': v['label']}
              for v in p['videos'] if not excluido(p['slug'], v['driveId'])]
    quitados = len(p['videos']) - len(videos)
    line = 'videos: ' + json.dumps(videos, ensure_ascii=False)
    lines = [l for l in front.split('\n') if not l.startswith('videos:')]
    new = '---\n' + '\n'.join(lines + [line]) + rest

    if new != text:
        changed += 1
        nota = f'  ({quitados} excluido(s))' if quitados else ''
        print(f"  {len(videos)} videos  {p['contentFile']}{nota}")
        if WRITE:
            path.write_text(new, encoding='utf-8')

print(f"\n{changed} pagina(s) {'actualizadas' if WRITE else 'a actualizar (dry-run)'}.")
if not WRITE and changed:
    print('Aplicar con --write.')
