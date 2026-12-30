"""Export V3 maps, global budgets and regional diagnostics from unrounded fields."""
from v3 import *
from zones import packed
import json,sqlite3,shapely as sh
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
cache,src=map(Path,sys.argv[1:3])
work=cache/'v3'
with tf.TiffFile(D/'east-v2'/'atmos-01.tif') as tf0:
    tags=tf0.pages[0].tags
    geo=[(k,tags[k].dtype,tags[k].count,tags[k].value,False) for k in (33550,33922,34735,34736,34737)]
def raster(name,a,descr):
    tf.imwrite(out/(name+'.tif'),a,extratags=geo,metadata=None,description=descr,compression='deflate',compressionargs={'level':4},photometric='minisblack',planarconfig='separate')
base=np.load(cache/'static.npz')
land=base['land'];elev=base['elev'];sea=base['sea']
water=np.load(cache/'water.npy',mmap_mode='r')
reg=dict(np.load(cache/'regions.npz'));reg.update(dict(np.load(cache/'study/masks.npz')))
cover=tf.imread(D/'magic/cover.tif').astype(float)/100
reg.update(dict(zip(['Plate','Surmarsh','Great Glacier','High Ice','Calim','Anauroch','Evermeet','Moonshae Isles','Worm','Cormyr','Storm Horn Mountains'],cover)))
for k,a in dict(np.load(cache/'study/magic_masks.npz')).items():
    reg[k]=np.zeros_like(land);reg[k][101:241,304:444]=a
reg['Low']=reg['Plate']*np.clip((1900-elev)/700,0,1)*(1-reg['Thaymount'])
reg['Dry']=reg['Plate']-reg['Low']
reg['Matched E']=reg['Evermeet']*(elev<200)*(YY>=38)*(YY<42)
reg['Matched M']=reg['Moonshae Isles']*(elev<200)*(YY>=38)*(YY<42)
reg['East E']=reg['Evermeet']*(XX>-101.2)*(elev<200)
reg['North']=reg['Storm Horn Mountains']*(YY>=38)
reg['Plain']=np.maximum(0,reg['Cormyr']-reg['Storm Horn Mountains'])
reg['Inner']=sea
reg['Toril']=land
reg['North Anauroch']=reg['Anauroch']*(YY>44)
reg['Rashemen South']=reg['Rashemen']*(YY<42.5)
reg['Rashemen North']=reg['Rashemen']*(YY>=42.5)
reg['Thesk outside']=reg['Thesk']*(1-reg['Plate'])
db=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
towns='Waterdeep Daggerford Arabel Suzail Wheloon Tyraturos Pyarados Eltabbar Telflamm Immilmar Uthmere Kront Tammar Goldenfields Neverwinter Leuthilspar Evereska Silverymoon'.split()
points={}
for en,b in db.execute("select name_en,geog from [core.points_v] where layer_id like 'srf_%' and name_en in "+str(tuple(towns))):
    point=sh.from_wkb(b[8+[0,32,48,48,64][(b[3]>>1)&7]:]).centroid
    lon,lat=point.x,point.y
    points[en]=[lon,lat]
    reg[en]=np.zeros_like(land);reg[en][int((90-lat)/step),int((lon+180)/step)]=1
db.close()
assert set(points)==set(towns)
ru=dict(zip(towns,'Глубоководье Даггерфорд Арабель Сюзейл Уэлун Тиратурос Пиарадос Элтаббар Телфламм Иммилмар Утмер Кронт Таммар Золотые_Поля Невервинтер Лейтилспар Эвереска Сильверимун'.split()))
ru.update(dict(zip('Toril|Faerûn|Evermeet|Moonshae Isles|Matched E|Matched M|East E|Great Glacier|High Ice|Worm|Great Dale|Rawlinswood|Forest of Lethyr|Rashemen|Rashemen North|Rashemen South|Thesk|Thesk outside|Thay|Plate|Low|Dry|Thaymount|Surmarsh|Aglarond|Impiltur|Chondath|Chondalwood|The Shaar|Eastern Shaar|Sembia|Dalelands|Cormanthor|Cormyr|Plain|North|Storm Horn Mountains|Anauroch|North Anauroch|Inner|Kara-Tur|Zakhara|Maztica|Osse|Katashaka|Chult|Damara|Icewind Dale|Calim'.split('|'),
'Торил|Фаэрун|Эвермит|Муншае|Эвермит · низменности|Муншае · низменности|Восток Эвермита|Великий Ледник|Высокий Лёд|Ледник Белого Червя|Великая Долина|Ролинс|Летир|Рашемен|Север Рашемена|Юг Рашемена|Теск|Теск вне плато|Тэй|Плато · маска V2|Плато · управление V3|Плато · остаток|Тэймаунт|Сурмарш|Агларонд|Импилтур|Чондат|Чондальский лес|Шаар|Восточный Шаар|Сембия|Земли Долин|Кормантор|Кормир|Кормир вне хребта|Север Грозовых Рогов|Грозовые Рога|Анаурох|Север Анауроха|Море Упавших Звёзд|Кара-Тур|Захара|Мазтика|Оссе|Каташака|Чульт|Дамара|Долина Ледяного Ветра|Пустыня Калим'.split('|'),strict=True)))
weights={}
for k in ru:
    w=(area*reg[k]).ravel()
    idx=w.nonzero()[0];assert len(idx),k
    weights[k]=idx,w[idx]/w.sum(),w.sum()
    if k not in points:
        points[k]=[round(float((reg[k]*area*u).sum()/w.sum()),3) for u in [XX,YY]]
# Diagnostic domains for independent checks of annual indicators.
raster('domains',np.rint(np.stack([reg[k] for k in ru])*10000).astype('u2'),'Fraction x10000; one band per sites.csv row')
table('sites','band en ru x y kind area_km2',[[i,k,ru[k].replace('_',' '),*points[k],'cell' if k in towns else 'area',round(weights[k][2],2)] for i,k in enumerate(ru,1)])
sun=np.deg2rad([float(r[7]) for r in csvread('sun.csv')[:366]])
h=24/np.pi*np.arccos(np.clip(-np.tan(np.deg2rad(YY))*np.tan(sun),-1,1))
light=np.stack([x.mean(axis=1) for x in np.split(h,days.cumsum()[:-1],axis=1)])[:,:,None]
fields='T_C u_ms v_ms P_mm snow_mm Inner_mm nonwater_mm E_mm vapor_mm fluxE fluxN melt_mm iceEvap_mm'.split()
scales=np.array([10,100,100,10,10,10,10,10,100,10,10,10,100])[:,None,None]
desc=' '.join(f'{name}x{int(s)}' for name,s in zip(fields,scales.ravel()))
stages=['V2','A','B','C']
select=[0,1,2,3,4,5,9,10]
data=dict(months=names,stages=stages,sites=[[k,v.replace('_',' '),*points[k]] for k,v in ru.items()],land=packed(np.rint(100*land).astype('u1')),fields=fields,scales=scales.ravel().tolist(),selection=select,years=[],kg=[],maps=[],stats=[],legend=[r[1:4] for r in csvread('east-v2/zones-legend.csv')])
years={};budgets=[];zones=[];checks=[];site={};balance=[]
codesland=np.where(land>0,1,0)
def encode(a):
    v=np.rint(a*scales)
    assert v.min()>=-32768 and v.max()<=32767 and np.isfinite(v).all(),(v.min(),v.max())
    return v.astype('<i2')
def rain(m,stage):
    if stage=='V2':
        with np.load(cache/'east-v2'/f'm{m}.npz') as f:
            return np.stack([f[k] for k in 'temp u v p snow inner land e w uw vw'.split()]+[np.zeros_like(land,dtype='f4')]*2)
    use='B' if stage=='C' and not phase[m] else stage
    with np.load(work/f'{use}{m}.npz') as f:
        budgets.append([stage,m+1,days[m],*f['budget'].tolist()])
        return f['data']
for label in stages:
    years[label]=np.zeros((len(fields),500,1000))
    site[label]={k:[] for k in ru}
profile={k:[[],[]] for k in stages}
daily=np.array([1,1,1,0,0,0,0,0,1,1,1,0,0],dtype=bool)
for m in range(12):
    maps=[]
    for label in stages:
        a=rain(m,label)
        years[label]+=a*np.where(daily,days[m]/366,1)[:,None,None]
        # Match the 0.1 precision of V2 zone classification.
        for target,i in zip(profile[label],[0,3]):target.append(np.rint(a[i]/.1).astype('i2'))
        if label=='C' and not phase[m]:assert np.array_equal(a,prev)
        pix=encode(a)
        delta=pix.astype('i4')-pixold if label!='V2' else pix
        assert delta.min()>=-32768 and delta.max()<32768
        maps.append(packed(delta[select].astype('<i2')))
        if label!='V2':
            r=pix if label=='A' else delta.astype('<i2')
            raster(f'{label}-{m+1:02}',r,('Absolute ' if label=='A' else ('B-A ' if label=='B' else 'C-B '))+desc)
        pixold=pix;prev=a
        v=a.reshape(len(fields),-1)
        for k,(idx,w,_) in weights.items():
            site[label][k].append((v[:,idx]*w).sum(axis=1))
        def vol(field):return round(float((field*area).sum()*1e-6),5)
        balance.append([label,m+1,vol(a[3]*sea),vol(a[7]*sea),vol(a[5]),vol(a[5]*land),vol(a[3]*land)])
    data['maps'].append(maps)
    checks.append([m+1,*np.load(work/f'check{m}.npy').tolist()])
    print('month',m+1,flush=True)
table('budget','stage month days steps waterE_km3 recycled_km3 iceEvap_km3 P_km3 innerE_km3 innerP_km3 melt_km3 meltRemaining_km3 residual_total residual_inner residual_water',budgets)
table('control','month max_T max_P max_Inner',checks)
table('sea','stage month water_area_P_km3 mixed_cell_E_weighted_km3 Inner_world_km3 Inner_land_km3 P_land_km3',balance)
periods=[([m],names[m]) for m in range(12)]+[([11,0,1],'Зима'),([2,3,4],'Весна'),([5,6,7],'Лето'),([8,9,10],'Осень'),(list(range(12)),'Год')]
rows=[]
for label in stages:
    t,p=[np.array(v,dtype=float)/10 for v in profile.pop(label)]
    kg=koppen(t,p)[0]
    season=agri(t,p,light)[0]
    annual=years.pop(label)
    if label=='V2':
        ref=tf.imread(D/'east-v2/zones.tif')
        assert np.array_equal(kg[ref>0],ref[ref>0])
        refkg=kg.copy()
    if label=='B':normal=kg.copy()
    # Annual diagnostic class is computed only for climate normals.
    if label=='C':kg=normal
    raw=np.vstack([annual,season[None,:,:],kg[None,:,:]]).astype('<f4')
    raw[-2:,land==0]=0
    if label!='V2':raster(label+'-year',raw,'Annual absolute, '+ ' '.join(fields)+' season_days KG_normal')
    data['kg'].append([packed(raw[-1].astype('u1')),packed(raw[-2].astype('<i2'))])
    an=np.rint(annual[select]*np.array([10,100,100,1,1,1,10,10])[:,None,None]).astype('i4')
    diff=an if label=='V2' else an-anold
    assert diff.max()<=32767 and diff.min()>=-32768
    data['years'].append(packed(diff.astype('<i2')))
    anold=an
    for k,(idx,w,_) in weights.items():
        a=np.array(site[label][k])
        available=k!='Inner' and np.any(land.ravel()[idx]>0)
        def avg(x):return round(float((x.ravel()[idx]*w).sum()),3)
        zone=[codes[np.bincount(kg.ravel()[idx],weights=w).argmax()],avg(100*((kg>=4)&(kg<=7))),avg(100*(kg!=refkg)),avg(season),avg(100*(season>=120))] if available else ['']*5
        zones.append([label,k,*zone])
        items=[]
        for ix,period in periods:
            values=np.where(daily,np.average(a[ix],axis=0,weights=days[ix]),a[ix].sum(0))
            rows.append([label,k,period,*np.round(values,3)])
            items.append(np.round(values,2).tolist())
        data['stats'].append([label,k,zone,items])
    print(label,flush=True)
table('regions','stage en period '+' '.join(fields),rows)
table('indicators','stage en dominant_normal dry_B_pct KG_changed_vs_V2_pct season_days season120_pct',zones)
(work/'atlas.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')

# Operational handling of every item of the earlier register.
with (D/'magic/sites.csv').open(encoding='utf-8-sig') as f:registry=list(csv.DictReader(f,delimiter=';'))
scope={'island':'A · обмен теплом','moon':'A · контроль','ice':'A · покров','calim':'A · покров','anauroch':'A · покров и C · дожди','high':'B · гипотеза охлаждения и C · таяние','plateau':'B · нагрев и конденсация','rim':'B · конденсация','cormyr':'C · жара и засуха','west':'C · западный перенос','horns':'C · конденсация','worm':'A · покров','thesk':'B · соседний регион','legend':'A · проверка температуры','auril':'Выключено по дате','elver':'Выключено по дате','stormlight':'Выключено по дате'}
table('register','id title handling status field claim rule source link',[[r['id'],r['title'],scope.get(r['id'],'В реестре без численной поправки'),r['state'],r['field'],r['claim'],r['use'],r['source'],r['link']] for r in registry])

