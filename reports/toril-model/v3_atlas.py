from pathlib import Path
import sys
d=Path(__file__).resolve().parent
data=(Path(sys.argv[1])/'v3/atlas.json').read_text(encoding='utf-8')
page=(d/'v3.in.html').read_text(encoding='utf-8-sig').replace('__DATA__',data.replace('</','<\\/'))
(d/'v3/index.html').write_text(page,encoding='utf8')
