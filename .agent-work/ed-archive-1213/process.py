import json, pathlib as pl, re, hashlib, zipfile,shutil,datetime,unicodedata,html,sys,itertools
import pymupdf as pdf
from xml.etree import ElementTree as ET
root=pl.Path('.agent-work/ed-archive-1213')
raw=json.loads((root/'archive.txt').read_text(encoding='utf8'))
a,c,d=raw['archive'],{int(i):v for i,v in raw['collected'].items()},raw['downloads']
for k,n in [('475','8_thieves.doc'),('478','5_deadliest_daggers.doc'),('483','10_dangerous_beholders_transcript.doc'),('555','volo_spells_cantrips.zip'),('555b','35_volo_spells_cantrips.zip')]:
 assert n in c[int(k.rstrip('b'))]['files']
 d[k]=str(pl.Path(d['5']).parent/n)
exact={0,2,10,12,13,15,17,19,21,22,24,25,28,31,35,36,38,39,40,41,43,45,48,49,51,52,53,55,56,58,59,62,63,66,67,69,72,73,75,76,78,79,81,84,85,87,88,90,91,102,106,108,111,112,114,119,121,122,123,125,126,128,129,131,133,136,137,139,144,147,151,153,155,157,160,161,164,165,168,169,171,173,175,176,177,178,179,180,181,183,184,186,187,189,191,192,194,197,198,201,213,223,225,227,228,229,230,236,237,238,240,241,245,248,251,253,255,259,264,265,267}
other={297,304,308,315,317,319,334,363,444,506}
lost={5:79,7:80,27:71,30:70,33:69,182:19,204:8,205:7,208:6,215:4,218:3,219:2,220:1}
little={i:k+1 for k,i in enumerate(reversed([i for i,v in enumerate(a)if 'little lore' in v['title'].lower()]))}
extended={i for i,v in enumerate(a) if 'extended video' in v['title'].lower()}
keep=set(little)|set(lost)|extended|{int(i)for i in d if i.isdigit()}|{109,170,172,174,231,232,233,234,235,239,314,472,474,477,481,485,490,496,497,501,502,503,504,509,510,512,513,515,518,519,522,525,530,534,537,543,547,553,555}
assert not keep & (exact|other)
def tidy(t):
 t=re.sub(r'[\x00-\x08\x0e-\x1f]','',t.replace('\r','\n').replace('\x0b','\n').replace('\x0c','\n')).strip()
 t=re.sub(r'(?i)(?:\[\[file ends\]\]|\{end\}|\[file ends\])\s*$','',t)
 return re.sub(r'\n{3,}','\n\n',t).strip()
def extract(p):
 b=p.read_bytes()
 if p.suffix=='.docx':
  with zipfile.ZipFile(p) as z:
   assert not z.testzip()
   doc=ET.fromstring(z.read('word/document.xml'))
   paragraphs=[''.join((s.text or '') if s.tag.endswith('}t') else '\n' if s.tag.endswith('}br') else '\t' if s.tag.endswith('}tab') else '' for s in par.iter()) for par in doc.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p')]
   return tidy('\n\n'.join(paragraphs))
 if p.suffix=='.doc':
  assert b.startswith(b'\xd0\xcf')
  w=b[512:];start,end,count=[int.from_bytes(w[k:k+4],'little')for k in (24,28,76)]
  assert end-start==count and not w[start:end].count(0),(p,start,end,count)
  return tidy(w[start:end].decode('cp1252').replace('\r','\n\n'))
 def readpdf(data):
  with pdf.open(stream=data,filetype="pdf") as f:return tidy('\n\n'.join(p.get_text() for p in f))
 if p.suffix=='.pdf':return readpdf(b)
 if p.suffix=='.zip':
  with zipfile.ZipFile(p) as z:
   assert not z.testzip()
   return '\n\n'.join(readpdf(z.read(n))for n in sorted(z.namelist()) if n.endswith('.pdf'))
 raise ValueError(p)
files={i:[pl.Path(d[k])for k in (str(i),str(i)+'b')if k in d]for i in keep}
bodies={i:tidy(c[i]['body']) for i in keep}
docs={i:'\n\n'.join(extract(p) for p in ps)for i,ps in files.items()}
def words(t):return re.findall(r'\w+',t.casefold())
def shingles(t,k=6):
 w=words(t)
 return set(zip(*(w[j:] for j in range(k))))
def compare(ts,limit=0.04):
 sets={i:shingles(t) for i,t in ts.items()}
 for i,j in itertools.combinations(sets,2):
  n=len(sets[i]&sets[j])
  if n>0 and n>min(len(sets[i]),len(sets[j]))*limit: print(i,j,n,round(n/min(len(sets[i]),len(sets[j])),2))
if __name__=='__main__' and '--check' in sys.argv:
 print('Candidates',len(keep),len(little),len(lost),len(extended),len(d))
 for i in sorted(keep):
  if docs[i]:
   x,y=shingles(bodies[i]),shingles(docs[i])
   if i<225 or len(y)<100 or i>=475 or len(x)>700:print(i,len(x),len(y),len(x&y),docs[i][:34],docs[i][-22:])
 compare({i:docs[i]or bodies[i] for i in keep})
 print('Missing articles', [i for i in keep if not (docs[i] or bodies[i])])
 print('Dates',set(x['year'] for x in a),a[500],a[501])

import calendar,urllib.parse
omit={162:204,159:204,154:204}
keep-=set(omit)
supp={152:220}
keep-=set(supp)
ep={i:int(re.search(r'Ep(\d+)',a[i]['title'])[1])for i in extended}
def date(i):
 v=a[i]
 if i<500:
  month,day=v['date'].split()
  return datetime.date(int(v['year'][-4:]),list(calendar.month_abbr).index(month),int(day)).isoformat()
 day,month,year,_=v['date'].split()
 return datetime.date(int(year),{'февр.':2,'мар.':3,'апр.':4,'мая':5}[month],int(day)).isoformat()
def label(i):
 if i in little:return f'Little Lore #{little[i]}'
 if i in lost:return f'Lost Lore of the Realms #{lost[i]}'
 if i==222:return 'Weddings for Couples Devoted to Mystra'
 if i in ep:return f"Realmslore #{ep[i]} — "+a[i]['title'].split(': #Realmslore')[0]
 return a[i]['title'].strip()
def slug(i):
 t=label(i) if i not in ep else 'realmslore-episode-'+str(ep[i])
 t=unicodedata.normalize('NFKD',t).encode('ascii','ignore').decode().lower().replace("'","")
 return 'ed-greenwood-'+re.sub('[^a-z0-9]+','-',t).strip('-')
def full(i):
 s=docs[i] or bodies[i]
 if i in [288,188]:s=bodies[i]
 if i==288:s=s.split('Thank you so much and (if')[0]
 if i in (204,205):s=re.split(r'(?m)^(?:\[\[and as always, the "wouldn|And the "tags that wouldn)',s)[0]
 if i==5:s=bodies[i].split('Floating Above The Trackless Sea')[0].strip()+'\n\n'+s
 if i in (220,451):s+='\n\n'+bodies[i]
 if i==555:s=bodies[i]+'\n\n'+s
 if i in extended and not docs[i]:
  start=re.search(r'(?im)^ful{1,2} transcript',s)
  assert start
  s=s[start.start():]
 return re.sub(r'(?im)^\{file ends\}\s*$', '',s).strip()
out=pl.Path('originals')
index=out/'index.json'
page=out/'index.html'
records=json.loads(index.read_text('utf8'))
oldpage=page.read_text('utf8')
rows=[]
payload={}
when=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')
sha=lambda s:hashlib.sha256(s).hexdigest()
def dump(v):return json.dumps(v,ensure_ascii=False,indent=2)+'\n'
esc=html.escape
def prepare(i):
 title=label(i); url=a[i]['url']; sl=slug(i); text=full(i); folder=out/sl
 assert len(text)>=200 and '\ufffd' not in text and '\x00' not in text,(i,len(text))
 assert folder.exists()
 attachments=[];content={}
 for p in files[i]:
  n=re.sub(r' \(\d+\)(?=\.\w+$)','',p.name)
  assert n in c[i]['files'],(n,c[i]['files'])
  attachments.append(dict(file=n,bytes=p.stat().st_size,sha256=sha(p.read_bytes())))
  content[n]=p
 links=[u for _,u in c[i].get('links',[]) if u.startswith('https://') and not '?' in u and (u in text or i==497)]
 src=dict(sourceUrl=url,canonicalUrl=url,title=title,author='Ed Greenwood',date=date(i),links=links,images=[],verifiedAliases=[],savedAt=when,sha256=sha(text.encode()),text=text,postTitle=a[i]['title'],attachments=attachments)
 if i in extended:src['format']='script' if files[i] else 'transcript'
 ext=''
 if i==220:
  content['little-lore-7.txt']=bodies[152]+'\n'
  src['supplements']=[dict(title=label(152),sourceUrl=a[152]['url'],file='little-lore-7.txt',date=date(152))]
  ext='<aside><h2>Related note</h2><a href="little-lore-7.txt">Little Lore #7</a> · <a href="'+esc(a[152]['url'])+'">Patreon</a></aside>'
 if i==498:ext='<aside><a href="../'+slug(555)+'/index.html">Volo’s spells and cantrips, both editions</a></aside>'
 if i==497:ext='<aside><a href="../'+slug(537)+'/index.html">Playing in Undermountain, part 1</a></aside>'
 anchors=' · '.join('<a href="'+urllib.parse.quote(m['file'])+'">'+esc(m['file'])+'</a>'for m in attachments)
 content['source.json']=dump(src)
 content['images.json']='[]\n'
 content['index.html']='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>'''+esc(title)+''' | Ed Greenwood</title>
<style>body{max-width:44rem;margin:3rem auto;padding:0 1.2rem;font:1.13rem/1.6 Georgia,serif;color:#252525;overflow-wrap:anywhere}h1{font-size:1.7rem;line-height:1.2}header,aside{font:1rem/1.6 system-ui,sans-serif;border-bottom:1px solid #ccc;padding-bottom:1rem}a{color:#175783}article{white-space:pre-wrap;margin:1.6rem 0}</style></head>
<body><header><a href="../index.html">Original articles</a><h1>'''+esc(title)+'</h1>Ed Greenwood · '+date(i)+' · <a href="'+esc(url)+'">Patreon</a><div>'+anchors+'</div></header><main><article>'+esc(text)+'</article>'+ext+'</main></body></html>\n'
 payload[i]=content
 rows.append(dict(slug=sl,title=title,url=url,canonicalUrl=url,html=sl+'/index.html',author='Ed Greenwood',date=date(i),images=[],unavailableImages=[]))
for i in sorted(keep,key=date,reverse=True):prepare(i)
print('READY',len(rows),sum(not files[i] for i in keep),len(d),len(set(x['slug']for x in rows)),len(keep&set(little)),len(keep&set(lost)))


catalog=json.loads(index.read_bytes())
assert catalog[-len(rows):]==rows
hashes=set()
totalfiles=0
for i in keep:
 folder=out/slug(i)
 s=json.loads((folder/'source.json').read_bytes())
 assert s['sha256']==sha(s['text'].encode()) and s['sha256'] not in hashes
 hashes.add(s['sha256'])
 h=(folder/'index.html').read_text('utf8')
 assert html.unescape(h.split('<article>')[1].split('</article>')[0])==s['text']==full(i)
 assert (slug(i)+'/index.html') in oldpage
 assert json.loads((folder/'images.json').read_bytes())==[]
 for href in re.findall(r'href="([^"]+)"',h):
  if not href.startswith('https://'):assert (folder/urllib.parse.unquote(href)).is_file(),href
 for f,p in zip(s['attachments'],files[i],strict=True):
  assert f['sha256']==sha((folder/f['file']).read_bytes())==sha(p.read_bytes())
  totalfiles+=1
assert (out/slug(220)/'little-lore-7.txt').read_text('utf8').strip()==bodies[152]
print('Verified',len(hashes),totalfiles,len(catalog),sum(len(full(i))for i in keep))
print('without',len([i for i in keep if not c[i]['files']]))
report=pl.Path('reports/ed-greenwood-originals-2026-12-13.md')
assert not report.exists()
def ref(i):
 return '['+label(i).replace('|','\\|')+']('+a[i]['url']+')'
lines=['# Эд Гринвуд. Оригиналы с Patreon','', 'Проверка от 13 декабря 2026 года. В [карте сайта](https://www.patreon.com/cw/EdGreenwood/sitemap) было 500 записей. При просмотре [ленты от старых к новым](https://www.patreon.com/cw/EdGreenwood/posts) нашлось ещё 58. В сумме проверено 558 разных идентификаторов.','',
'В [указатель оригиналов](../originals/index.html) добавлено 174 материала. Из них 103 опубликованы без вложений. К 70 материалам приложены 72 авторских файла, включая обе части материала о Лаэраль и две редакции заклинаний Воло. Для Realmslore № 11 сохранён текст, приложения к нему находятся в отдельном сборнике заклинаний Воло.','',
'В каждой папке есть страница для чтения и файл source.json с текстом, датой и адресом источника. Для материалов с приложениями оставлена одна копия каждого содержательно отличного документа. Служебные подписи, рекламные вступления к расшифровкам и списки хештегов могут отсутствовать. При расхождениях с извлечённым текстом приоритет у авторского файла.','',
'## Как отбирались материалы','',
'Сверены адреса и номера постов с реестром переводов и материалами сайта. Для 121 записи найдено совпадение по номеру. Дополнительно проверялись названия и содержание, включая старые переводы. Двойные публикации для разных уровней подписки, аудиоверсии того же текста, объявления, рекламные отрывки и записи встреч без письменного материала в указатель не добавлены. Смысловая проверка основана на сопоставлении тем, фрагментов и заголовков. Частичное пересечение разделов возможно.','',
'- '+', '.join(ref(i) for i in [162,159,154])+' повторяют разделы '+ref(204)+' о храмах Ваэрона, самовольных действиях зентаримцев и угощении для нежити.',
'- '+ref(152)+' сохранена как [дополнение к Lost Lore № 1](../originals/'+slug(220)+'/little-lore-7.txt) об именах чёрных драконов. Отдельной записи в указателе нет.',
'- У Little Lore № 4 общий фрагмент с Lost Lore № 8. Короткая заметка рассматривает и второй вариант происхождения полудракона.',
'- У Lost Lore № 19 и Swindles of Waterdeep совпадает часть рассказа об аферах. У Legendary Characters of the Realms и Realmslore № 14 есть общий фрагмент о бехолдере. В каждой публикации остались самостоятельные разделы.',
'- У постов о лордах Глубоководья различается содержание. Один представляет состав совета на определённую дату, другой рассказывает об истории и работе тайных лордов.',
'- Проверены тексты всех 174 страниц, локальные ссылки в них и контрольные суммы 72 вложений. Ссылки на Patreon могут требовать подписки.','']
for title,group in [('Lost Lore of the Realms',sorted(lost,key=lost.get)),('Little Lore',sorted(keep&set(little),key=little.get)),('Статьи и другие авторские материалы',sorted(keep-set(lost)-set(little)-extended,key=date,reverse=True)),('Realmslore. Сценарии и расшифровки',sorted(extended,key=ep.get))]:
 lines+=['## '+title+' ('+str(len(group))+')','','| Дата | Оригинал | Локальная копия |','|---|---|---|']
 for i in group:
  fmt='Текст' if not files[i] else 'Текст и '+' + '.join(p.suffix[1:].upper() for p in files[i])
  lines+=['| '+date(i)+' | '+ref(i)+' | ['+fmt+'](../originals/'+slug(i)+'/index.html) |']
 lines+=['']
report.write_bytes('\n'.join(lines).encode())
print(report,report.stat().st_size)
