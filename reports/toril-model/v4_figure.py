"""Static companion to the V4 atlas. Requires Pillow and two font paths."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from functools import lru_cache
import csv,sys
d=Path(__file__).resolve().parent/'v4'
def read(n):
    with (d/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
ink='#152f40';sub='#506976';paper='#faf8f1';gold='#ab631f';blue='#067675';red='#a64433';line='#d6dedc'
im=Image.new('RGB',(2800,1810),paper);draw=ImageDraw.Draw(im)
def num(v,n=1):return f'{v:.{n}f}'.replace('.',',').replace('-','−')
@lru_cache(None)
def font(sz,b):return ImageFont.truetype(sys.argv[b+1],2*sz)
def t(x,y,s,size=20,c=ink,b=0,a='lm'):draw.text((2*x,2*y),s,font=font(size,b),fill=c,anchor=a)
def path(points,color,w=1):draw.line([(round(2*x),round(2*y)) for x,y in points],fill=color,width=2*w,joint='curve')
def rect(x,y,X,Y,c):draw.rectangle((2*x,2*y,2*X,2*Y),fill=c)
rect(0,0,1400,140,ink)
t(52,33,'ТОРИЛ     /     ГИДРОЛОГИЯ  V4                                          ФАЭРУН     •     1372 ЛД',18,'#9cd5cf',1)
t(50,87,'Водный баланс Моря Упавших Звёзд',43,paper,1)
t(50,183,'Изменение уровня относительно начала года, см',24,ink,1)
t(54,229,'B   Обычный год',19,gold,1);t(270,229,'C   Погода 1372 ЛД',19,blue,1)
X=lambda j:92+61*j
Y=lambda n:461-17*n
for y in range(-8,11,2):
    path([(91,Y(y)),(825,Y(y))],sub if y==0 else line)
    t(76,Y(y),num(y,0),16,sub,a='rm')
for j in range(13):t(X(j),633,str(j),16,sub,a='mm')
rows=read('terminal')
for stage,col in [('B',gold),('C',blue)]:
    data=[0]+[float(r['end_m'])*100 for r in rows if r['node']=='39' and r['stage']==stage and int(r['month'])]
    pts=[(X(i),Y(v)) for i,v in enumerate(data)]
    path(pts,col,4)
    for x,y in pts:draw.ellipse((2*x-7,2*y-7,2*x+7,2*y+7),fill=col)
    t(843,Y(data[-1]),num(abs(data[-1]) if stage=='B' else data[-1]),18,col,1)
t(92,670,'0 — начало года. Месяцы 1–12 идут от Хаммера до Найтала.',17,sub)
rect(915,166,1350,696,'#ecf1ec')
t(938,199,'Потоки за год, км³',24,ink,1)
for j,stage in enumerate(['B','C']):t(1210+116*j,251,stage,21,[gold,blue][j],1,'rm')
a=[next(r for r in rows if r['node']=='39' and r['stage']==stage and r['month']=='0') for stage in ['B','C']]
for i,(field,name) in enumerate(zip(['rivers','springs','P','E','underdark','dV'],['Реки','Родники','Осадки','Испарение','В Подземье','Итог'])):
    y=301+54*i
    path([(938,y-27),(1327,y-27)],line)
    t(938,y,name,19,ink,int(i==5))
    for j,r in enumerate(a):
        v=float(r[field])*(-1 if i in [3,4] else 1)
        t(1210+116*j,y,num(0 if abs(v)<.01 else v),20,ink if v>=-.01 else red,int(i==5),'rm')
t(938,631,'Отток B оценён по равновесию моря.',17,sub)
t(938,660,'В C он зависит от запаса воды.',17,sub)
path([(50,724),(1350,724)],line,2)
t(50,765,'Сколько осадков на суше водосбора пришло прямо с моря?',25,ink,1)
for i,(key,name) in enumerate([('land_V3_inner','V3'),('land_inner','V4')]):
    a=[r for r in read('sources') if r['stage']=='B']
    pct=100*sum(float(r[key]) for r in a)/sum(float(r[key.replace('inner','P')]) for r in a)
    y=815+i*40
    t(52,y,name,19,ink,1)
    rect(111,y-9,930,y+9,'#dce5de');rect(111,y-9,111+8.19*pct,y+9,gold if not i else blue)
    t(953,y,num(pct)+' %',21,ink,1)
t(1082,811,'По месту последнего',17,sub);t(1082,842,'испарения воды',17,sub)
im.resize((1400,905),Image.Resampling.LANCZOS).save(d/'balance.png')
