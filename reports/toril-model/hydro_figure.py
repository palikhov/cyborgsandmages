"""Data figure for the Inner Sea and the two Cormyr streams."""
from pathlib import Path
import sys,csv
from PIL import Image,ImageDraw,ImageFont
import numpy as np
d=Path(__file__).resolve().parent/'hydro-v3'
def read(n):
    with (d/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
sea=[r for r in read('sea') if r['version']=='B']
flow=read('monthly')
out=Image.new('RGB',(1560,1080),'#f7f5ee')
dr=ImageDraw.Draw(out)
black='#152f42';teal='#00786e';orange='#bb552d';blue='#447d98';muted='#4f6874'
def text(x,y,t,size=22,b=False,col=black,a='la'):
    dr.text((x,y),str(t),fill=col,font=ImageFont.truetype(sys.argv[1+int(b)],size),anchor=a)
text(56,30,'ТОРИЛ     /     ГИДРОЛОГИЯ V3                                            1372 ЛД',21,True,teal)
text(54,72,'Сколько воды получает Внутреннее море?',50,True)
text(56,150,'Обычный год B    •    объёмы в км³    •    без неизвестного обмена с Подземьем',25,False,muted)
for j,(k,c,v) in enumerate([('riverIn',teal,'Речной приток'),('seaP',blue,'Осадки на море'),('seaE',orange,'Испарение'),('residual',black,'Остаток за год')]):
    x=62+370*j
    text(x,211,v,23,True,c)
    text(x,244,('{:,.1f}'.format(float(sea[-1][k]))).replace(',',' ').replace('.',',').replace('-','−'),46,True,c)
for v in [0,60,120,180,240]:
    y=610-v*1.1
    dr.line((110,y,1512,y),fill='#cbd6d4',width=2);text(90,y,v,18,False,muted,'rm')
for j,r in enumerate(sea[:-1]):
    x=170+116*j
    q=float(r['riverIn']);p=float(r['seaP']);e=float(r['seaE'])
    dr.rectangle((x-39,610-1.1*q,x-1,610),fill=teal)
    dr.rectangle((x-39,610-1.1*(p+q),x-1,610-1.1*q),fill=blue)
    dr.rectangle((x+7,610-1.1*e,x+38,610),fill=orange)
    text(x,638,'Хам Алт Чес Тар Мир Кит Фле Эле Элт Мар Укт Най'.split()[j],19,False,muted,'mm')
text(56,695,'Старуотер',31,True);text(800,695,'Вивернфлоу',31,True)
text(1504,703,'Средний расход, м³/с',20,False,muted,'ra')
for num,(left,node) in enumerate([(120,'481'),(865,'484')]):
    for v in (0,500,1000,1500):
        y=952-v*.128
        dr.line((left,y,left+632,y),fill='#cbd6d4',width=2);text(left-13,y,v,17,False,muted,'rm')
    for stage,co in [('B',teal),('C',orange)]:
        q=[float(r['mean_m3s']) for r in flow if r['version']==stage and r['node']==node]
        pts=[(left+57*i,952-t*.128) for i,t in enumerate(q)]
        dr.line(pts,fill=co,width=5)
        for i,(x,y) in enumerate(pts):
            dr.ellipse((x-5,y-5,x+5,y+5),fill=co)
            if stage=='C':text(x,975,i+1,17,False,muted,'mm')
text(56,1010,'B   Обычный год',22,True,teal);text(295,1010,'C   События 1372 ЛД',22,True,orange)
text(1505,1010,'Месяцы Харптоса от Хаммера до Найтала',20,False,muted,'ra')
out.save(d/'balance.png')
out.resize((936,648),Image.Resampling.LANCZOS).save(Path(sys.argv[3])/'hydro-preview.png')
