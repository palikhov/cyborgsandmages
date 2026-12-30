"""Static data illustration of the Mirtul event. Supply regular and bold TrueType fonts."""
from pathlib import Path
import sys,csv
from PIL import Image,ImageDraw,ImageFont
import numpy as np,tifffile as tf
d=Path(__file__).resolve().parent/'v3'
def read(name):
    with (d/(name+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
r=read('regions')
sites={a['en']:a for a in read('sites')}
def p(k,s):
    return float(next(a['P_mm'] for a in r if a['en']==k and a['stage']==s and a['period']=='Миртул'))
def text(x,y,s,size=22,bold=False,ink='#153345',anchor='la'):
    dr.text((x,y),s,fill=ink,font=ImageFont.truetype(sys.argv[1+int(bold)],size),anchor=anchor)
out=Image.new('RGB',(1600,1000),'#f6f4ed')
dr=ImageDraw.Draw(out)
text(50,29,'ТОРИЛ    /    АТЛАС КЛИМАТА    /    V3                                  МИРТУЛ    •    1372 ЛД',20,True,'#116861')
text(46,66,'Засуха в Кормире и ливни в горах',50,True)
text(50,143,'Изменение осадков относительно обычного Миртула с устойчивыми магическими воздействиями (C − B)',24)
left,top,w,h=50,210,973,648
crop=np.s_[103:157,278:386]
v=tf.imread(d/'C-05.tif')[3][crop]/10.
soil=tf.imread(d/'domains.tif')[int(sites['Toril']['band'])-1][crop]/10000
colors=np.array([[148,59,41],[215,125,70],[243,193,127],[228,224,208],[140,210,207],[70,158,180],[47,85,147]])
bins=[-160,-80,-25,0,25,80,160]
im=np.stack([np.interp(v,bins,c) for c in colors.T],2)
im=im*soil[:,:,None]+np.array([21,51,72])*(1-soil[:,:,None])
out.paste(Image.fromarray(im.astype('uint8')).resize((w,h),Image.Resampling.NEAREST),(left,top))
def xy(lon,lat):return left+w*((lon+180)/.36-278)/108,top+h*((90-lat)/.36-103)/54
for label,lon,lat in [('ВЫСОКИЙ ЛЁД',-60,51.75),('АНАУРОХ',-59,43.7),('КОРМИР',-64.6,35.9)]:
    X,Y=xy(lon,lat);text(X,Y,label,17,True,'#254553','mm')
text(1065,213,'Осадки за месяц, мм',29,True)
text(1066,266,'Район',20,False,'#4c656a')
for x,label in [(1428,'Фон B'),(1548,'1372 ЛД')]:text(x,266,label,20,False,'#4c656a','ra')
pts=[('Waterdeep','Глубоководье'),('Daggerford','Даггерфорд'),('North Anauroch','Север Анауроха'),('North','Север хребта'),('Plain','Вне хребта¹'),('Arabel','Арабель'),('Suzail','Сюзейл')]
for j,(k,label) in enumerate(pts):
    a=sites[k];X,Y=xy(float(a['x']),float(a['y']))
    ink='#10626e' if p(k,'C')>p(k,'B') else '#a4402b'
    y=329+j*60
    dx,dy={3:(-35,-52),4:(-77,0),5:(55,2),6:(-40,10)}.get(j,(0,0))
    if dx:
        dr.line((X,Y,X+dx,Y+dy),fill='#fffdf8',width=5)
        dr.line((X,Y,X+dx,Y+dy),fill=ink,width=2)
        dr.ellipse((X-5,Y-5,X+5,Y+5),fill=ink,outline='#fffdf8',width=2)
    for x,b in [(X+dx,Y+dy),(1083,y)]:
        dr.ellipse((x-17,b-17,x+17,b+17),fill=ink,outline='#ffffff',width=2)
        text(x,b-1,str(j+1),18,True,'#ffffff','mm')
    text(1111,y,label,22,False,anchor='lm')
    for s,x in [('B',1428),('C',1548)]:
        text(x,y,('%.1f'%p(k,s)).replace('.',','),23,True,ink if s=='C' else '#193645','rm')
    dr.line((1066,y+30,1548,y+30),fill='#ced6cd')
text(1065,760,'¹ Кормир без Грозовых Рогов.',20)
text(1065,797,'Числа — оценки сценария. Городам',20)
text(1065,824,'соответствуют ячейки сетки 0,36°.',20)
for i,(value,color) in enumerate(zip(bins,colors)):
    x=50+i*117;dr.rectangle((x,889,x+113,908),fill=tuple(color));text(x+55,926,('+' if value>0 else '')+str(value),18,True,anchor='mm')
text(887,882,'Δ мм',21,True)
dr.rectangle((887,918,912,935),fill='#153348');text(923,913,'Вода',19)
text(50,959,'This map was created using Toril GIS by Geospatial Grimoire. Unofficial Fan Content. Not approved/endorsed by Wizards. © Wizards of the Coast LLC.',16,False,'#51636a')
out.save(d/'mirtul.png')
out.resize((960,600),Image.Resampling.LANCZOS).save(Path(sys.argv[3])/'preview-v3.png')
