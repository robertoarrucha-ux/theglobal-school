"""Escribe los videos de Drive de cada curso en el frontmatter de su pagina.

Fuente: migration/drive_videos.json (generado por extract_drive_videos.py).
Solo toca las paginas marcadas isCourse. Idempotente: si la pagina ya tiene un
campo videos, lo sustituye en vez de duplicarlo.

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

changed = 0
for p in pages:
    if not p['isCourse'] or not p['contentFile']:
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

    videos = [{'driveId': v['driveId'], 'label': v['label']} for v in p['videos']]
    line = 'videos: ' + json.dumps(videos, ensure_ascii=False)
    lines = [l for l in front.split('\n') if not l.startswith('videos:')]
    new = '---\n' + '\n'.join(lines + [line]) + rest

    if new != text:
        changed += 1
        print(f"  {len(videos)} videos  {p['contentFile']}")
        if WRITE:
            path.write_text(new, encoding='utf-8')

print(f"\n{changed} pagina(s) {'actualizadas' if WRITE else 'a actualizar (dry-run)'}.")
if not WRITE and changed:
    print('Aplicar con --write.')
