"""Recupera los videos de Google Drive que la migracion perdio.

La conversion de WordPress a Markdown elimino todos los <iframe>, asi que las
paginas de cursos y masterclasses se quedaron sin sus videos. Los enlaces
siguen en el export WXR archivado. Este script los extrae con su orden y la
etiqueta de la pestana Divi en la que vivian ("Modulo 1", "Modulo 2"...), y
comprueba si cada uno sigue siendo publico para un visitante anonimo.

Salida: migration/drive_videos.json, una entrada por pagina.

Uso, desde la raiz del repo:
    python3 migration/extract_drive_videos.py            # extrae y comprueba
    python3 migration/extract_drive_videos.py --offline  # extrae sin comprobar
"""
import html, json, re, sys, urllib.error, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WXR = ROOT.parent / 'theglobal.school.archive' / 'thenewglobalschool.WordPress.2026-07-28.xml'
OUT = ROOT / 'migration' / 'drive_videos.json'
NS = {'content': 'http://purl.org/rss/1.0/modules/content/', 'wp': 'http://wordpress.org/export/1.2/'}

IFRAME = re.compile(r'<iframe[^>]*?drive\.google\.com/file/d/([A-Za-z0-9_-]{10,})', re.I)
TAB = re.compile(r'\[et_pb_tab\s+title="([^"]*)"')
COURSE = re.compile(r'curso|cursos|masterclass|liderazgo-desde-la-cuna', re.I)


def content_file(slug):
    for lang in ('es', 'en'):
        for kind in ('page', 'post', 'project'):
            p = ROOT / 'content' / lang / kind / f'{slug}.md'
            if p.exists():
                return str(p.relative_to(ROOT))
    return None


def extract():
    pages = []
    for item in ET.parse(WXR).getroot().iter('item'):
        body = item.findtext('content:encoded', default='', namespaces=NS) or ''
        if 'drive.google.com' not in body:
            continue
        videos, seen = [], set()
        for m in IFRAME.finditer(body):
            fid = m.group(1)
            if fid in seen:
                continue
            seen.add(fid)
            # La pestana Divi mas cercana antes del iframe da su etiqueta. Si el
            # iframe no esta dentro de pestanas, no hay etiqueta.
            tabs = TAB.findall(body[:m.start()])
            label = html.unescape(tabs[-1]) if tabs else None
            closed = body.rfind('[/et_pb_tabs]', 0, m.start()) > body.rfind('[et_pb_tabs', 0, m.start())
            videos.append({'driveId': fid, 'label': None if closed else label})
        if not videos:
            continue
        slug = item.findtext('wp:post_name', default='', namespaces=NS)
        pages.append({
            'slug': slug,
            'title': html.unescape((item.findtext('title') or '').strip()),
            'isCourse': bool(COURSE.search(slug)),
            'contentFile': content_file(slug),
            'videos': videos,
        })
    return pages


def check(fid):
    req = urllib.request.Request(f'https://drive.google.com/file/d/{fid}/preview',
                                 headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            body = r.read(200000).decode('utf-8', 'ignore')
            if 'accounts.google.com' in r.geturl() or 'You need access' in body:
                return fid, 'privado'
            return fid, 'publico'
    except urllib.error.HTTPError as e:
        return fid, f'HTTP {e.code}'
    except Exception as e:
        return fid, f'error {type(e).__name__}'


if __name__ == '__main__':
    pages = extract()
    if '--offline' not in sys.argv:
        ids = sorted({v['driveId'] for p in pages for v in p['videos']})
        with ThreadPoolExecutor(max_workers=6) as ex:
            status = dict(ex.map(check, ids))
        for p in pages:
            for v in p['videos']:
                v['status'] = status[v['driveId']]
    pages.sort(key=lambda p: (not p['isCourse'], p['slug']))
    OUT.write_text(json.dumps(pages, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    n = sum(len(p['videos']) for p in pages)
    print(f'{len(pages)} paginas, {n} videos -> {OUT.relative_to(ROOT)}')
