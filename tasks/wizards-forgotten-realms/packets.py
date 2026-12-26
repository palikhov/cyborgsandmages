"""Build offline reading copies after running prefetch.mjs. Requires beautifulsoup4."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit, parse_qs
from zipfile import ZipFile
from hashlib import sha256
import json
import re
from bs4 import BeautifulSoup

root = Path('tasks/wizards-forgotten-realms')
cache = Path('.agent-tmp/wizards-fr-job/ahead')
out = cache / 'packets'

def load(path):
    return json.loads(path.read_text('utf-8-sig'))

def put(path, data):
    if not isinstance(data, bytes):
        data = (json.dumps(data, ensure_ascii=False, indent=2) + '\n').encode()
    if not path.exists() or path.read_bytes() != data:
        path.write_bytes(data)
    return sha256(data).hexdigest()

def checked(src):
    data = Path(src['file']).read_bytes()
    if sha256(data).hexdigest() != src['sha256']:
        raise ValueError(src['file'])
    return data

def key(url):
    u = urlsplit(url)
    return parse_qs(u.query).get('x', [u.path])[0].lower()

queue = load(root/'queue.json')['items']
targets = {}
for row in queue:
    targets[key(row['url'].split('/2016/')[-1])] = row['id']
for row in queue[136:]:
    for src in load(cache/(row['id']+'.json'))['sources']:
        if src.get('printId'):
            targets.setdefault(src['printId'].lower(), row['id'])

rows = []
for row in queue[136:]:
    uid = row['id']
    m = load(cache/(uid+'.json'))
    assert m['id'] == uid and m['url'] == row['url'] and len(m['sources']) == 1, uid
    src, = m['sources']
    text = checked(src).decode(src['encoding'])
    folder = out / uid
    folder.mkdir(parents=True, exist_ok=True)
    raw_hash = put(folder/'source.utf8.txt', text.encode())
    if src['type'] == 'html':
        doc = BeautifulSoup(text, 'html.parser')
        links = [(a['href'], ' '.join(a.stripped_strings)) for a in doc.select('a[href]')]
        plain = doc.get_text('\n', strip=True)
    else:
        links = [(u, '') for u in re.findall(r'<((?:/|https?://)[^<>]+)>',text)]
        plain = text
    text_hash = put(folder/'reading.txt', plain.encode())
    base = row['url'].split('/2016/')[-1]
    refs = []
    for href, label in links:
        if href.lower().startswith(('javascript:', 'mailto:', '#')) or not href.strip():
            continue
        url = urljoin(base, href.strip())
        if urlsplit(url).scheme not in ('http','https'):
            continue
        target = targets.get(key(url)) if urlsplit(url).hostname in ('www.wizards.com','archive.wizards.com','wizards.com') else None
        refs.append(dict(href=href, url=url, label=label, target=target))
    link_hash = put(folder/'links.json', refs)
    media = m['images'] + m['linkedImages']
    for item in media:
        if item.get('file'):
            checked(item)
    attachment = None
    if uid == 'ES-067':
        archive = Path('originals/wizards-forgotten-realms/ES/Elminster Speaks Compiled.zip')
        with ZipFile(archive) as z:
            pdf = z.read('ELMINSTER ARCHIVE.pdf')
            assert pdf.startswith(b'%PDF-') and b'%%EOF' in pdf[-1024:]
            attachment = dict(file=archive.as_posix(), sha256=sha256(archive.read_bytes()).hexdigest(),
                              pdfSha256=put(folder/'compilation.pdf',pdf))
    rows.append(dict(id=uid, source=src, decodedSha256=raw_hash, readingSha256=text_hash,
                     linksSha256=link_hash, links=len(refs), words=len(plain.split()),
                     media=media, attachment=attachment, issues=m['issues']))
assert len(rows) == len({r['source']['sha256'] for r in rows}) == 234
put(out/'manifest.json', rows)
print(len(rows), 'sources;', len({a['sha256'] for r in rows for a in r['media'] if a.get('sha256')}), 'unique images')
print('Issues:', [r['id'] for r in rows if r['issues']])

