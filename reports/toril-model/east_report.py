"""Postprocess both full budgets and assemble a portable comparison. Pass the shared atmospheric cache."""
from pathlib import Path
import numpy as np, csv,json,sys
import tifffile as tf
from east_flux import box,faces,transport,FINAL
from zones import codes,days,packed
D=Path(__file__).resolve().parent
out=D/'east-v2'
cache=Path(sys.argv[1])
work=cache/'study'
def read(p):
    with p.open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def table(name,columns,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.writer(f,delimiter=';')
        wr.writerow(columns.split())
        wr.writerows(rows)
def build_maps():
    # Reuse the season viewer, with extra regional presets.
    html=(D/'atmosphere.in.html').read_text(encoding='utf8')
    html=html.replace('Сезонный климат','Перенос влаги · V2').replace('href="atmosphere.md"','href="README.md"')
    html=html.replace('<option>Весь Торил</option>','<option>Весь Торил</option><option>Великая Долина</option><option>Вилон и Чондат</option><option>Оба Шаара</option>')
    html=html.replace("36.88,'Сюзейл']][k]","36.88,'Сюзейл'],[-41,40,14,10,-43.51,39.71,'Утмер'],[-50,29,15,12,-48.46,30.71,'Хлат'],[-46,18,30,17,-51.5,20.48,'Шаармид']][k]")
    html=html.replace('ready=true;preset(0)','ready=true;preset(2)').replace('Метод и источники</a>','Метод и источники</a> <a href="compare.html">V1 / V2</a>')
    assert 'Утмер' in html
    (out/'atmosphere.html').write_text(html.replace('__DATA__',(cache/'east-v2'/'data.json').read_text(encoding='utf8')),encoding='utf8')
build_maps()
reg=dict(np.load(work/'masks.npz'))
static=np.load(cache/'static.npz')
land,sea=static['land'],static['sea']
dy=7140*np.deg2rad(.36)
area=(7140**2*np.deg2rad(.36)*-np.diff(np.sin(np.deg2rad(np.linspace(90,-90,501)))))[:,None]
labels=['Найтал–Алтуриак','Чес–Миртул','Киторн–Элеасис','Элейнт–Уктар','Год']
seasons=[[11,0,1],[2,3,4],[5,6,7],[8,9,10],list(range(12))]
sections=[('Easting to Dale',39.6,-44.28,-38.88,1),('Vilhon to Chondalwood',28.44,-52.56,-44.64,-1),('South to Shaar',15.84,-56.88,-43.2,1)]
def transect(a,m,v2):
    # North face at latitude y. Net conservative flux, including exchange.
    z=np.load(work/f'input{m}.npz')
    from east_flux import X,Y
    _,_,d,_=transport(X,Y,m,z['u'],z['v'],z['steppe'],z['sea'],FINAL if v2 else (0,0,0,0))
    dn=faces(d)[1]
    q=a['w'][box].astype(float)
    v=a['vw'][box]/np.maximum(q,1e-8)
    flux=[]
    for title,y,x1,x2,sign in sections:
        row=round((90-y)/.36)-box[0].start
        lo=round((180+x1)/.36)-box[1].start;hi=round((180+x2)/.36)-box[1].start
        assert abs(y-(90-(row+box[0].start)*.36))<1e-6 and row>0 and 0<lo<hi<140
        f=(v[row]+v[row-1])*43.2
        adv=np.where(f>0,q[row],q[row-1])*f
        diff=dn[row]*(q[row]-q[row-1])
        flux.append([t[lo:hi].sum()*days[m]*dy*np.cos(np.deg2rad(y))*sign*1e-6 for t in [adv,diff]])
    return flux
def season_sum(v,idx):return v[idx].sum(0)
def combine(w,v):return (w*v).sum()/w.sum()
reg['Sea of Fallen Stars']=sea
mass=[];profiles=[];cross=[];blocks=[];checks=[]
for root,dir_,version in [(D,cache,'V1'),(out,cache/'east-v2','V2')]:
    budget=read(root/'climate-budget.csv')
    data={k:[] for k in ('p','inner','land','snow','yield_mm','e','uw','vw','w')}
    gate=[];b=[]
    for m in range(12):
        a=dict(np.load(dir_/f'm{m}.npz'))
        for key in data:data[key].append(a[key])
        gate.append(transect(a,m,version=='V2'))
        tagged=a['inner']*area*1e-6
        evap=float(budget[m]['inner_E_km3'])
        wet=(a['p']*area*sea).sum()*1e-6
        rec=(tagged*sea).sum()
        onland=(tagged*land).sum()
        rest=(tagged*(1-land-sea)).sum()
        assert abs(evap-rec-onland-rest)<.001
        b.append([evap,rec,onland,rest,wet,evap-wet])
    gate=np.array(gate);b=np.array(b)
    for idx,label in zip([[i] for i in range(12)]+seasons,[r['name'] for r in budget]+labels):
        mass.append([version,label,*np.round(b[idx].sum(0),3)])
        for (name,y,x1,x2,sign),(adv,ex) in zip(sections,gate[idx].sum(0)):
            cross.append([version,name,y,x1,x2,sign,label,*np.round([adv,ex,adv+ex],3)])
    data={k:np.stack(v) for k,v in data.items()}
    k=tf.imread(root/'zones.tif');lg=tf.imread(root/'zones-indicators.tif')[6]
    A=data['p'].sum(0)
    for name,mask in reg.items():
        sel=mask>0;weights=(mask*area)[sel]
        assert weights.sum()>0
        ts={key:v[:,sel]@weights/weights.sum() for key,v in data.items()}
        def avg(arr):return np.average(arr[sel],weights=weights)
        pct=lambda a:100*avg(a)
        dry=data['p']<10
        pair=(dry&np.roll(dry,1,axis=0)).any(0)
        for idx,label in zip(seasons,labels):
            p,inner,local,snow,surplus=[ts[key][idx].sum() for key in ['p','inner','land','snow','yield_mm']]
            assert p-inner-local>-.001
            vals=[p,inner,local,p-inner-local,100*inner/p,snow,surplus,np.average(ts['w'][idx],weights=days[idx])]
            yearly=[pct((k==4)|(k==5)),pct((k==6)|(k==7)),pct(lg>=120),pct(pair)] if name!='Sea of Fallen Stars' and label=='Год' else ['']*4
            profiles.append([version,name,label,round(weights.sum()),*np.round(vals,3),*[round(v,2) if v!='' else '' for v in yearly]])
    def crop(v):return v[box]
    layers=[]
    for idx in seasons:
        for key in ['p','inner','land','yield_mm','uw','vw']:
            v=data[key][idx]
            layers.append(crop(np.average(v,weights=days[idx],axis=0)*10 if key in ('uw','vw') else v.sum(0)))
    layers.extend([crop(k),crop(lg)])
    block=np.rint(np.stack(layers))
    assert block.max()<32767 and block.min()>=-32768
    blocks.append(block.astype('<i2'))
    checks.append([version,*[round(float(v),4) for v in (np.mean([abs(float(r['model_mm'])/float(r['ref_mm'])-1) for r in read(root/'climate-checks.csv')])*100, (A*area*land).sum()*1e-6, (data['yield_mm'].sum(0)*area*land).sum()*1e-6)]])
    if version=='V2':
        compare=np.load(work/'final-trial.npy')
        for key in ('Great Dale','The Shaar','Chondath','Chondalwood','Rawlinswood','Forest of Lethyr'):
            w=(area*reg[key])[box]
            err=combine(w,compare.sum(0)-A[box])
            print('Trial vs global',key,round(err,3),flush=True)
            assert abs(err)<1
table('sea-balance','version period sea_E_km3 back_to_sea_km3 to_land_km3 to_other_water_km3 all_sea_P_km3 E_minus_P_km3',mass)
table('sections','version section latitude west east sign_N period advection_km3 exchange_km3 net_km3',cross)
header='version en period area_km2 P_mm inner_mm recycled_mm other_water_mm inner_pct snow_mm surplus_mm vapor_mm BW_pct BS_pct rain120_pct two_dry_pct'
table('comparison',header,profiles)
table('checks','version MAPE7_pct land_P_km3 land_surplus_km3',checks)
print('Budget',mass[16],mass[-1])
raw=dict(fields=packed(np.stack(blocks)),land=packed(np.rint(land[box]*100).astype('u1')),codes=codes)
html=(D/'east-compare.in.html').read_text(encoding='utf-8-sig')
(out/'compare.html').write_text(html.replace('__DATA__',json.dumps(raw,ensure_ascii=False)),encoding='utf8')

