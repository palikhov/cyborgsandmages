"""Rebuild the offline atlas. Python 3.11+, pip install numpy Pillow shapely tifffile.
Pass the original Toril GIS 2026-12-18_2 zip as the only argument.
No network access. Does not modify inputs."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from shapely import from_wkb, contains_xy
from shapely.geometry import LineString
import math as m, sys, zipfile, sqlite3, io, csv, json, hashlib, base64,zlib
from tempfile import TemporaryDirectory
here=Path(__file__).resolve().parent
source=Path(sys.argv[1])
assert hashlib.sha256(source.read_bytes()).hexdigest()=='97de96ff014fe37b48206a7835a2d1af10e991442659f73118c69c99a909846d', 'Use pinned Toril GIS 2026-12-18_2'
tmp=TemporaryDirectory()
with zipfile.ZipFile(source) as z:
    def member(end): return z.read(next(n for n in z.namelist() if n.endswith(end)))
    b=dem_source=member('dem_v4.tif')
    assert hashlib.sha256(b).hexdigest()==json.loads(member('dem_v4.manifest.json'))['artifact']['sha256']
    dem=np.asarray(Image.open(io.BytesIO(b)),dtype='<i2')
    assert dem.shape==(5000,10000)
    dbfile=Path(tmp.name)/'map.gpkg'
    dbfile.write_bytes(member('toril_gis_layers.gpkg'))
db=sqlite3.connect(dbfile.as_uri()+'?mode=ro',uri=True)
import atexit
atexit.register(db.close)
def features(tab,cond):
    for name,ru,g,k in db.execute(f'select name_en,name_ru,geog,feature_class from "core.{tab}_v" where '+cond):
        skip=8+[0,32,48,48,64][(g[3]>>1)&7]
        yield name,ru,from_wkb(g[skip:]),k
def table(file,head,rows):
    with (here/file).open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.writer(f,delimiter=';')
        wr.writerow(head.split(';'));wr.writerows(rows)
def packed(a):return base64.b64encode(zlib.compress(a.tobytes(),9)).decode()
def raster(poly,canvas,val):
    draw=ImageDraw.Draw(canvas)
    def pts(r):return [((x+180)/.036,(90-y)/.036) for x,y,*_ in r.coords]
    for part in poly.geoms:
        draw.polygon(pts(part.exterior),fill=val)
        for ring in part.interiors:draw.polygon(pts(ring),fill=0)
def ij(lon,lat):return min(4999,int((90-lat)/.036)),min(9999,int((lon+180)/.036))
def dist(a,b,R=7140):
    x,y=map(m.radians,a);u,v=map(m.radians,b)
    return 2*R*m.asin(min(1,m.sqrt(m.sin((y-v)/2)**2+m.cos(y)*m.cos(v)*m.sin((x-u)/2)**2)))
def length(c):return sum(dist(a,b) for a,b in zip(c,c[1:]))
# Land/water from vector topology, not inferred from DEM NoData.
mask=Image.new('L',(10000,5000))
for layer,value in [('land',1),('lakes',2),('lake_islands',1)]:
    for en,ru,g,k in features('polygons',f"layer_id='srf_nat_{layer}_pg' and feature_class!='Floating Ice'"):
        raster(g,mask,value)
land=np.asarray(mask).copy()
mask=Image.new('L',(10000,5000))
for en,ru,g,k in features('polygons',"""feature_class in ('Glacier','Ice Sheet','Sea ice','Floating Ice') and layer_id like 'srf_%'"""):
    raster(g,mask,1)
ice=np.asarray(mask)
small=land[1::2,1::2]+4*ice[1::2,1::2]
G={'mask':packed(small),'dem':packed(dem[1::2,1::2]),'rivers':[]}
for en,ru,g,k in features('linestrings',"layer_id='srf_nat_rivers_ln' and feature_rank<=3"):
    for l0 in g.geoms:
        l=l0.simplify(.041);G['rivers'].append([[round(x,3),round(y,3)] for x,y,*_ in l.coords])
places="""Bryn Shander|Брин-Шандер
Mirabar|Мирабар
Luskan|Лускан
Silverymoon|Сильверимун
Sundabar|Сундабар
Port Llast|Порт Лласт
Neverwinter|Невервинтер
Waterdeep|Глубоководье
Daggerford|Даггерфорд
Leuthilspar|Лейтилспар
Caer Callidyrr|Каэр Каллидирр
Baldur's Gate|Врата Балдура
Elturel|Эльтурель
Candlekeep|Кэндлкип
Athkatla|Аткатла
Zazesspur|Зазеспур
Calimport|Калимпорт
Port Nyanzaru|Порт Ньянзару
Evereska|Эвереска
Shadowdale|Долина Теней
Myth Drannor|Миф Драннор
Suzail|Сюзейл
Eveningstar|Эвенингстар
Marsember|Марсембер
Selgaunt|Селгаунт
Westgate|Вестгейт
Phlan|Флан
Mulmaster|Мулмастер
Hillsfar|Хиллсфар
Telflamm|Телфламм
Eltabbar|Эльтаббар
Bezantur|Безантур
Skuld|Скулд
Halarahh|Халарах
Nexal|Нексал
Helmsport|Хелмспорт
Huzuz|Хузуз
Shou Yang|Шоу Ян""".splitlines()
pts={en:g.centroid for en,_,g,k in features('points',"layer_id like 'srf_%'")}
cities=G['cities']=[]
for entry in places:
    en,ru=entry.split('|');pt=pts[en]
    cities.append([ru,round(pt.x,5),round(pt.y,5),en])
md=G['md']=round(pts['Myth Drannor'].x,5)
# Days are one-based. The extra day in 1372 follows Midsummer.
months='хаммер алтуриак чес тарсак миртул киторн флеймрул элеасис элейнт марпенот уктар найтал'.split()
feasts={1:['Середина зимы'],4:['Зеленотравье'],7:['Середина лета','Встреча Щитов'],9:['Праздник урожая'],11:['Праздник Луны']}
dates=G['dates']=[]
for i,name in enumerate(months,1):
    dates.extend([str(d)+' '+name for d in range(1,31)]+feasts.get(i,[]))
anchors=G['anchors']=[-10,80,172,265,356,446]
assert len(dates)==366 and [dates[d-1] for d in anchors[1:-1]]==['19 чес','20 киторн','21 элейнт','20 найтал']
def solar(lat,d,tilt=28+53/60):
    i=next(i for i in range(5) if d<=anchors[i+1])
    angle=(i-1+(d-anchors[i])/(anchors[i+1]-anchors[i]))*m.pi/2
    delta=m.asin(m.sin(m.radians(tilt))*m.sin(angle))
    p=m.radians(lat);A=m.sin(p)*m.sin(delta);B=m.cos(p)*m.cos(delta)
    H=m.acos(min(1,max(-1,-A/max(B,1e-14)))) if abs(A)>1e-12 else m.pi/2
    return m.degrees(delta),24*H/m.pi,90-abs(lat-m.degrees(delta)),max(0,(H*A+B*m.sin(H))/m.pi)
def hm(v):return '%02d:%02d'%divmod(round(v*60),60)
table('sun.csv','Место;Название EN;φ;λ FRIA;λ Миф Драннор;День;Дата 1372 ЛД;δ°;Свет ч:мин;Высота в полдень °;Q/S;Свет при ε=20°',(
    [ru,en,y,x,round(x-md,5),i,date,round(s[0],4),hm(s[1]),round(s[2],3),round(s[3],5),hm(solar(y,i,20)[1])]
    for ru,x,y,en in cities for i,date in enumerate(dates,1) for s in [solar(y,i)]))
for j in [80,172,265,356]:
    for l in (0,20,45,76,89):
        a=solar(l,j);b=solar(-l,j)
        assert abs(a[1]+b[1]-24)<1e-7 and 0<=a[3]<=1
assert abs(solar(0,172)[1]-12)<1e-7 and solar(70,172)[1]==24 and solar(70,356)[1]==0

# Line vertices are model waypoints, in degrees FRIA. Each entry carries its own evidence key.
routes=[
("Бесследное Море · внешняя петля","обзор","обзор","K08", "По часовой стрелке. Подтверждён порядок берегов. Ширина петли и соединения условны.",
[[-76,44.8],[-75,42],[-74.5,39],[-75.6,35],[-78,33.8],[-79.7,30],[-80.6,27],[-86,24],[-95,23],[-102,23.5],[-107,26],[-109,31],[-110,36],[-106.8,40],[-106.8,45],[-106,48],[-100,49],[-92,51],[-86,51.6],[-81,51],[-78.5,49],[-76,44.8]]),
("Southern Drift · к югу","нейтр.","книга","F80","Моряки называют так направленную к югу ветвь у Глубоководья. Температура всей ветви не задана.",[[-78,49],[-76.8,47.6],[-75.5,46],[-74.9,45.2],[-74.3,44],[-73.8,42],[-73.6,39.8]]),
("Великое Море → Эвермит → Север","тёплое","книга","F80","Тёплый поток огибает Эвермит с востока и направляется к Ледяному Пику и Долине Ледяного Ветра.",[[-77,7],[-85,14],[-91,23],[-96,31],[-98,38],[-98,42],[-96,46],[-91,48.7],[-84,50.3],[-80.6,51.2],[-79,51.8]]),
("Вдоль Севера к Туэрну","тёплое","книга","N","В версии The North прибрежное течение идёт далее на север и отклоняется на запад. Западный конец линии показывает направление к Туэрну.",[[-74.4,44.7],[-75.7,46.5],[-76.6,48.9],[-77.4,50.7],[-78.5,51.65],[-80.7,51.8],[-83,52.3],[-86.6,52.8]]),
("Муншае → Глубоководье","тёплое","книга","M","Северный перенос между архипелагом и материком. Северо-восточная часть линии иллюстрирует направление рейса из Каэр Каллидирра.",[[-77.6,39.9],[-77.1,41.5],[-76.8,43],[-75.7,44.4],[-74.3,45.05]]),
("Ветер и вода с северо-запада","холодное","автор","G17","Более лёгкий путь из Невервинтера на юг. В 2022 году Гринвуд подтвердил встречу холодной и тёплой воды у города.",[[-77.5,50.4],[-77,49.4],[-76,47.3],[-75.4,46.2],[-74.4,45.18],[-73.8,43.8],[-72.9,40.6],[-71.9,38.1]]),
("The Vrail · западнее Муншае","нейтр.","автор","G18","Гринвуд проводит поток вниз по западной стороне архипелага. Источник 2018 года не задаёт конечный пункт и температуру.",[[-84.9,46],[-85.5,43],[-84,40],[-83.7,37],[-82.4,34]]),
("Прибрежная ветвь из Сияющего моря","тёплое","автор","G18","Тёплая струя у Тетира и далее вдоль берега к Глубоководью. Полезно сравнить с Southern Drift.",[[-69,22.9],[-73.5,23.9],[-73.4,26.6],[-72.55,28.8],[-73.3,29.15],[-74.5,29.8],[-74.4,31.4],[-73.4,32.6],[-72.6,34.6],[-72.9,36.9],[-71.9,39.3],[-72.7,41.7],[-73.3,43.8],[-74.15,45.12]]),
("Разворот у Китовых Костей","тёплое","автор","G18","На северо-запад вокруг Whalebones и к югу между ними и Руатимом, в сторону моря Муншае. Дальнейшее замыкание не задано.",[[-74.15,45.12],[-75.4,45.65],[-77.8,46.3],[-79.25,46.28],[-80.1,45.7],[-80.4,44.75],[-80.6,42.7],[-80.3,41.88]]),
("Анкором · западный ход","нейтр.","архив","K25","Рассказ об островах Анкорома. Поток от Фаэруна идёт на запад, затем на северо-запад. Широта условна.",[[-77,31],[-85,30],[-94,30.2],[-100,31],[-105,33.4],[-108,36.7]]),
("Севернее Эвермита · обратный ход","нейтр.","архив","K25","С запада на восток с изгибом на северо-восток, смягчает погоду северного побережья.",[[-106,45],[-100,45.7],[-94,45.8],[-88,46.1],[-83,47],[-80,48.2],[-78,49.9]])]
def points(c):
    for a,b in zip(c,c[1:]):
        for t in np.linspace(0,1,1+int(m.dist(a,b)/.006),endpoint=False):
            yield (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
    yield c[-1]

links=G['links']={
'K08':['Candlekeep · Gelcur и THO, 9.12.2008','https://www.candlekeep.com/forum/topic.asp?TOPIC_ID=10427&whichpage=80'],
'F80':['FRCS 2001 · The Oceans, с. 80','https://realmshelps.net/faerun/lore/life/land.shtml'],
'N':['The North · The Trackless Sea','https://doczz.net/doc/2673139/the-north--guide-to-the-savage-frontier'],
'M':['FR2 Moonshae · с. 12 и 19','https://www.reddit.com/r/Forgotten_Realms/comments/1ytouft/fear%C3%BBn_currents_by_source/'],
'G17':['Эд Гринвуд · 2017','https://www.sageadvice.eu/is-there-a-sea-current-by-the-sword-coast/'],
'G18':['Эд Гринвуд · 2018','https://www.sageadvice.eu/the-sea-of-swords-and-the-vrail/'],
'K25':['So Saith Ed · часть 25, Anchorome','https://www.candlekeep.com/library/articles/sse/so_saith_ed.htm']}
G['routes']=routes
geoms=[]
for name,kind,group,key,desc,c in routes:
    assert all(land[ij(x,y)]==0 for x,y in points(c)),name
    geoms.append(dict(type='Feature',geometry=dict(type='LineString',coordinates=c),properties=dict(name=name,thermal=kind,source=links[key][0],url=links[key][1],note=desc,geometry_status='hypothesis',km_R7140=round(length(c)))))
assert routes[0][-1][0]==routes[0][-1][-1]
# Inner Sea: five known tunnel directions have no digitized centre lines.
# Wind fetch is a separate surface experiment, never a measured current.
tunnels=G['tunnels']=[
 ['Kamar’s Flow','←','В → З','От Ильдеруса к Призрачным равнинам.'],
 ['The Faernkarar','↓','С → Ю','От входа южнее Пещеры утраченной надежды через плато к Сомуру.'],
 ['Shelassol Tunnel','↑','Ю → С','Ответвляется от Kamar’s Flow севернее Ксиладрена. Выход к северо-востоку от Далнидру.'],
 ['Iratis’s Gauntlet','→','З → В','От участка западнее Эставара к выходу в 50 милях восточнее Минолха, над Эс’ратом.'],
 ['Eadro’s Way','←','В → З','Под лесом Ханалитанар вдоль северного края плато. Лучше других сохранился к эпохе описания.']]
for name,arrow,heading,note in tunnels:
    geoms.append(dict(type='Feature',geometry=None,properties=dict(name=name,basin='Sea of Fallen Stars',layer='Hmur Plateau / Tunnels of Iratis',direction_ru=heading,geometry_status='unlocated',distance_with=1.25,distance_against=.75,source='Steven E. Schend, Sea of Fallen Stars (1999), ch. 8, Tunnels of Iratis',url='https://trow.cc/board/showtopic%3D52290',note=note)))
sea=next(g for en,ru,g,k in features('polygons',"name_en='Sea of Fallen Stars' and layer_id like 'srf_%'"))
stations=G['stations']=[
 ['Драгонмир',-59.2,36.15],['У Сембии',-54,35.5],['Драконий Предел',-50.6,38.6],
 ['Пиратские острова',-49.8,35.55],['У Агларонда',-46.6,36.6],['Южнее Хмура',-47.85,33.3],
 ['Вилхонский залив',-52.7,29.33],['К югу от Агларонда',-42.8,32.3],['Аламберское море',-38,29.45]]
winds=G['winds']=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ']
# Trace a constant-bearing line upwind in 0.5 km steps to first shore.
from shapely.geometry import Point
from shapely.prepared import prep
inside=prep(sea)
def onsea(x,y):
    return land[ij(x,y)]==2 and inside.contains(Point(x,y))
fetch=G['fetch']=[]
fetch_rows=[]
for label,x,y in stations:
    assert onsea(x,y),label
    rays=[]
    for j,w in enumerate(winds):
        angle=j*m.pi/4
        u,v=x,y
        path=[[x,y]]
        for i in range(1,7001):
            lat=v+m.degrees(.5*m.cos(angle)/7140)
            lon=u+m.degrees(.5*m.sin(angle)/(7140*m.cos(m.radians((v+lat)/2))))
            if not onsea(lon,lat): break
            u,v=lon,lat
            if i%40==0:path.append([u,v])
        assert 1<i<7000,(label,w)
        if path[-1]!=[u,v]:path.append([u,v])
        rays.append([(i-1)/2,list(reversed(path))])
        fetch_rows.append([label,x,y,w,j*45,round(u,5),round(v,5),(i-1)/2])
    fetch.append(rays)
table('inner-sea-fetch.csv','Район;λ точки FRIA;φ точки;Ветер откуда;Азимут откуда °;λ у берега;φ у берега;Открытая вода км R7140',fetch_rows)
(here/'currents.geojson').write_text(json.dumps(dict(type='FeatureCollection',name='Toril FRIA angular grid (fictional)',features=geoms),ensure_ascii=False,indent=1),encoding='utf8')
# Statistics at cell centres. Area weights proportional to cos(latitude).
area=G['areas']=[]
for en,ru,g,k in features('polygons',"""layer_id like 'srf_%' and (feature_class in ('Mountains','Plateau','Glacier','Rift','Continent') or name_en in ('High Ice','Anauroch','Icewind Dale','The Shaar','Eastern Shaar','Yehimal Mountains','Great Rift','Cormyr','Evermeet','Moonshae Isles','Western Heartlands','Thay','Cloud Peaks','Sword Mountains'))"""):
    if not en or en=='unnamed':continue
    x,y,u,v=g.bounds
    a,b=ij(x,v);f,h=ij(u,y)
    rr=np.arange(a,f+1);cc=np.arange(b,h+1)
    xx=(cc+.5)*.036-180;yy=90-(rr+.5)*.036
    within=contains_xy(g,xx[None,:],yy[:,None])&(land[a:f+1,b:h+1]==1)
    alt=dem[a:f+1,b:h+1];good=within&(alt!=-32768)
    if not good.any():continue
    weights=np.cos(np.radians(yy))[:,None]
    z=alt[good];w=np.broadcast_to(weights,within.shape)[good]
    o=z.argsort();cumul=w[o].cumsum()
    q=[int(z[o[np.searchsorted(cumul,cumul[-1]*p)]]) for p in (.1,.5,.9,1)]
    bands=[round(100*w[b].sum()/w.sum(),3) for b in (z<2133.6,(z>=2133.6)&(z<=6096),z>6096)]
    area.append([en,ru,k,round(g.centroid.x,4),round(g.centroid.y,4),*q,round(100*w.sum()/(weights*within).sum(),2),len(z),round(y,3),round(v,3),*bands])
area.sort()
table('terrain.csv','EN;Название GIS;Тип;λ центра FRIA;φ центра;P10 м;Медиана м;P90 м;Максимум м;Покрытие %;Ячеек DEM;Южная граница;Северная граница;Ниже 7000 футов %;7000–20000 футов %;Выше 20000 футов %',area)
transects=[
('Хребет Мира · с юга на север',[-75.5,48.4],[-75.5,55.3]),
('Кормир · через Грозовые Рога',[-59.92,36.55],[-60.23,42.4]),
('Тэй · от моря через вулканы',[-37.15,31.6],[-37.54,37.5]),
('Шаар · от берега Дамбрата',[-45.64,6.3],[-45.64,19.6]),
('Амн · через две горные цепи',[-68.46,29.5],[-68.46,36.15]),
('Анаурох · от песков ко льду',[-60,39.75],[-60,53.7]),
('Великий Ледник · меридиан 46° з. д.',[-46,41.2],[-46,55]),
('Юг · Шаар и Великая Расселина',[-52,17.42],[-40,17.42])]
profiles=G['sections']=[]
samples=[];cell_samples=[]
for name,a,b in transects:
    c=np.linspace(a,b,1+round(m.dist(a,b)/.036))
    line=[];km=0
    for i,(x,y) in enumerate(c):
        if i:km+=dist(c[i-1],c[i])
        row=ij(x,y)
        h=int(dem[row]) if land[row]==1 and dem[row]!=-32768 else None
        line.append([round(km,2),h,int(land[row]),int(ice[row])])
        samples.append([name,round(x,5),round(y,5),*line[-1]])
        cell_samples.append((x,y,row))
    profiles.append([name,a,b,line])
table('profiles.csv','Профиль;λ FRIA;φ;км при R7140;м DEM;0 океан 1 суша 2 озеро;Лёд GIS',samples)
# Height constraints are independent annotations. Never replace a grid cell with
# a peak value or assume that an area centroid is an unlocated summit.
src=G['peakSources']={
 'AM':['FR3 Empires of the Sands · Amn, Geography and Climate','https://doczz.net/doc/1555201/complete-forgotten-realms--fr--series'],
 'AL':['Empires of the Shining Sea · Alimir Mountains / Marching Mountains','https://www.scribd.com/document/635871713/Empires-of-the-Shining-Sea-Advanced-Dungeons-Dragons-Forgotten-Realms-BOX-SET-PDFDrive'],
 'HA':['Shining South · Halruaa, The Walls','https://www.realmshelps.net/faerun/halruaa/index.shtml'],
 'DA':['Shining South · Dambrath, The Gnollwatch Mountains','https://www.realmshelps.net/faerun/dambrath/index.shtml'],
 'DU':['Shining South · The Shining Lands, The Dustwall','https://anyflip.com/myubd/bcxx/basic/101-150'],
 'FR16':['FR16 The Shining South · Huorm','https://www.scribd.com/document/500590147/Forgotten-Realms-The-Shining-South'],
 'TY':['Unapproachable East · Thaymount','https://www.realmshelps.net/faerun/thay/index.shtml'],
 'TH':['Unapproachable East · Thesk Mountains','https://www.realmshelps.net/faerun/thesk/index.shtml'],
 'SE':['Sea of Fallen Stars · Pirate Isles','https://www.scribd.com/document/1056695124/Sea-of-the-Fallen-Stars'],
 'CL':['Эд Гринвуд · 27 января 2020','https://www.sageadvice.eu/whats-the-tallest-mountain-in-the-forgotten-realms/amp/'],
 'SS':['Стивен Шенд · Fem liches?, 12 декабря 2004 · ZIP','https://www.candlekeep.com/downloads/S_Schend_%282004-2016%29.zip'],
 'KE':['Р. А. Сальваторе · Sojourn и Passage to Dawn. Сверка с D&D Beyond','https://www.dndbeyond.com/posts/861-encounter-of-the-week-jarlaxles-reversal'],
 'WD':['City of Splendors (2e) и City of Splendors: Waterdeep (3.5e)','https://www.realmshelps.net/faerun/cities/w_castle_ward.shtml'],
 'HH':['Cormyr · High Horn','https://anyflip.com/heuo/egix/basic/51-100'],
 'ST':['Обсуждение карты высот Фаэруна · Reddit','https://www.reddit.com/r/Forgotten_Realms/comments/1qgfqyv/']}
# target, GIS locator, placement, source, reference kind, relation, ft, second ft, caveat
rows=[
 ('Спиртоп','Mount Speartop','point','AM','вершина','=',14500,None,'В Lands of Intrigue дано округление «почти 15 000 футов». Максимум Облачных Вершин в сетке — 1973 м.'),
 ('Кахдас','Mount Kahdas','point','AL','вершина','=',7800,None,'Алимирские горы, над истоками Маридфлоу. Сопоставлять с отдельным пиком.'),
 ('Февос','Mount Phevos','point','AL','вершина','=',8500,None,'Выше соседнего Кахдаса на 700 футов, около 213 м.'),
 ('Курган Кельвина',"Kelvin's Cairn",'point','KE','над тундрой','≈',1000,None,'Два романа и The North дают местный перепад. Вся окрестность 5 × 5 ячеек плоская. Не задаёт высоту над морем.'),
 ('Уэйрок · Wayrock','Wayrock','island','SE','над морем','=',11000,None,'По книге скалы поднимаются прямо из моря. В сетке остров сливается с уровнем акватории.'),
 ('Эртспур · Драконий остров','Earthspur','point','SE','высота горы','=',8000,None,'Гора на юге Драконьего острова служит ориентиром морякам. Не путать с одноимённым материковым хребтом.'),
 ('Гора Глубоководья','Waterdeep','proxy','WD','две редакции','или',700,1500,'2e даёт 700 футов над волнами, 3.5e — около 1500 над морем. Привязка к городу. Обе версии сохранены.'),
 ('Высокий Рог','High Horn','proxy','HH','основание неясно','≈',1000,None,'Точка крепости. В описаниях фигурируют перевал и высота пика. Нулевой уровень не указан.'),
 ('Горы Тэймаунт','Thaymount','area','TY','верх хребта','>',17000,None,'Книга описывает цепь вулканов. Одиночный значок вулкана Thaymount в GIS лежит вне её контура.'),
 ('Тескские горы','Thesk Mountains','area','TH','верх хребта','≈',7000,None,'Восток Фаэруна. Несмотря на умеренную высоту, хребет описан как крутой и труднопроходимый.'),
 ('Халруаа · Западная Стена','Lhairghual - the West Wall','area','HA','несколько пиков','≥',20000,None,'Сведения относятся к нескольким пикам каждой Стены. Высота перевалов неизвестна.'),
 ('Халруаа · Северная Стена','Nathaghal - the North Wall','area','HA','несколько пиков','≥',20000,None,'Для оценки осадков важны также разрывы в хребте и высота перевалов.'),
 ('Халруаа · Восточная Стена','Muaroghal - the East Wall','area','HA','несколько пиков','≥',20000,None,'Наибольшая разница из трёх Стен. Не поднимать всю область до этой отметки.'),
 ('Хазайл · Гнолльвотч','Gnollwatch Mountains','area','DA','верх хребта','=',11512,None,'FR16 даёт 11 500 футов. В Shining South есть дополнительный ориентир — лёгкий снег около пяти месяцев.'),
 ('Гнев Адамы · Пылестенные горы','Dustwall Mountains','area','DU','верх хребта','>',22000,None,'Главный водораздел с Раурином. Многие вершины центрального гребня достигают 15 000 футов.'),
 ('Зуб Адамы · у Хуорма',"Adama's Tooth",'point','FR16','над равниной','=',21000,None,'Отдельная гора. В 4e дан нижний предел 2000 футов над берегом. Нулевой уровень иной. Не смешивать с Гневом Адамы.'),
 ('Гоммат · Марширующие горы','Marching Mountains','area','AL','верх хребта','=',8500,None,'Оголённые склоны выше 7200 футов. Книга даёт местный ориентир для леса.'),
 ('Малые Зубья','Small Teeth','area','AM','средняя в книге','≈',8000,None,'Не определено, какие точки усредняли. Величина больше даже максимума сетки.'),
 ('Тролльи горы','Troll Mountains','area','AM','средняя в книге','≈',11000,None,'Среднюю высоту гор из FR3 нельзя подменять средним по площади полигона.'),
 ('Клаудспайр · Йехимал','Yehimal Mountains','area','CL','оценка автора','–',35000,36000,'Гринвуд указывает район южнее подписи Kun-Yen Shan в атласе Фонстад. Неизвестно, совпадает ли максимум сетки с вершиной.'),
 ('Башня Фхуары · Нетерские горы','Nether Mountains','area','SS','склон','≈',2300,None,'Candlekeep. Черновой персонаж Шенда, западный склон. Не отметка гребня. Точная позиция башни неизвестна.'),
 ('Звёздные горы','Star Mounts','area','ST','реконструкция','',None,None,'Автор любительской карты ориентировался на Нетерские горы. Надёжной числовой отметки из первоисточника не найдено.')]
def elevation_review():
    out=G['peaks']=[]
    names={row[1] for row in rows}
    marks=[]
    catalog={r[0]:r for r in area}
    pts={en:g for en,ru,g,k in features('points',"name_en IS NOT NULL") if en in names}
    polys={en:g for en,ru,g,k in features('polygons',"layer_id like 'srf_%'") if en in names}
    for title,en,role,key,kind,op,ft,second,note in rows:
        isarea=role in ('area','island')
        geom=polys[en] if isarea else pts[en]
        x,y=geom.centroid.coords[0]
        i,j=ij(x,y)
        h=int(dem[i,j]);v=dem[i-2:i+3,j-2:j+3]
        v=v[(land[i-2:i+3,j-2:j+3]==1)&(v!=-32768)]
        assert len(v) and h!=-32768
        scope='5 × 5'
        lo,hi=int(v.min()),int(v.max())
        outlines=[]
        if isarea:
            outlines=[[[round(a,4),round(b,4)] for a,b in part.simplify(.015).exterior.coords] for part in geom.geoms]
            x0,y0,x1,y1=geom.bounds
            ia,ja=ij(x0,y1);ib,jb=ij(x1,y0)
            z=dem[ia:ib+1,ja:jb+1]
            w=contains_xy(geom,(np.arange(ja,jb+1)[None,:]+.5)*.036-180,90-(np.arange(ia,ib+1)[:,None]+.5)*.036)
            v=z[w&(land[ia:ib+1,ja:jb+1]==1)&(z!=-32768)]
            lo,hi=int(v.min()),int(v.max())
            if role=='area':assert hi==catalog[en][8]
            h=None
            scope='контур'
        typ={'point':'место','proxy':'ориентир','area':'район','island':'остров'}[role]
        level='автор' if key in ('CL','SS') else 'романы' if key=='KE' else 'сообщество' if key=='ST' else 'издание'
        metres=lambda n:None if n is None else round(n*.3048,2)
        r=dict(title=title,loc=en,role=typ,lon=round(x,5),lat=round(y,5),source_class=level,measure=kind,op=op,feet=ft,alt_feet=second,metres=metres(ft),alt_metres=metres(second),cell_m=h,scope=scope,min_m=lo,max_m=hi,source=src[key][0],url=src[key][1],note=note)
        marks.append(dict(type='Feature',properties=r,geometry=geom.simplify(.006).__geo_interface__))
        out.append(dict(**r,outline=outlines))
    assert len(out)==len(set(r['title'] for r in out))
    table('height-checks.csv',';'.join(r.keys()),[list(m['properties'].values()) for m in marks])
    (here/'height-checks.geojson').write_text(json.dumps(dict(type='FeatureCollection',name='Elevation references / Toril FRIA',features=marks),ensure_ascii=False),encoding='utf8')
elevation_review()
from calibrate import relief
relief(here,dem_source,dem,land,ice,G,features,table,packed,list(zip(samples,cell_samples)))
db.close();tmp.cleanup()
if (here/'viewer.html.in').exists():
    html=(here/'viewer.html.in').read_text(encoding='utf8')
    assert html.count('__DATA__')==1
    (here/'atlas.html').write_text(html.replace('__DATA__',json.dumps(G,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')
print(len(cities),'sites',len(area),'regions',len(samples),'profile samples',len(routes),'ocean lines',len(tunnels),'tunnels',len(fetch_rows),'wind rays')
