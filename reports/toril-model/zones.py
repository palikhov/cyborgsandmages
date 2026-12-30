"""Toril 1372. Usage: python zones.py GIS.zip climate_work_directory.
Requires calibrated atmospheric rasters and neutral run (see zones.md)."""
from pathlib import Path
import base64,zlib,csv,json,sqlite3,sys,hashlib,zipfile
import shapely as sh
import numpy as np
import tifffile as tf
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent
D=ROOT/'east-v2' if '--east-v2' in sys.argv else ROOT
R=7140.; H,W=500,1000
days=np.array([31,30,30,31,30,30,32,30,31,30,31,30])
def csvread(file):
    with (ROOT/file).open(encoding='utf-8-sig') as f:return list(csv.reader(f,delimiter=';'))[1:]
def table(name,header,rows):
    with (D/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.writer(f,delimiter=';');wr.writerow(header.split());wr.writerows(rows)
def packed(a):return base64.b64encode(zlib.compress(np.ascontiguousarray(a).tobytes(),6)).decode()
codes=['—']+'Af Am Aw BWh BWk BSh BSk Csa Csb Csc Cwa Cwb Cwc Cfa Cfb Cfc Dsa Dsb Dsc Dsd Dwa Dwb Dwc Dwd Dfa Dfb Dfc Dfd ET EF'.split()
def koppen(t,p,cut=0):
    """t monthly means C, p monthly totals mm. All axes after time are spatial."""
    assert t.shape==p.shape and len(t)==12 and np.isfinite(t).all() and (p>=0).all()
    a,b=np.arange(3,9),np.array([9,10,11,0,1,2])
    warm=np.average(t[a],axis=0,weights=days[a])>=np.average(t[b],axis=0,weights=days[b])
    ann=np.average(t,axis=0,weights=days).round(9);rain=p.sum(0).round(8)
    hot=t.max(0);cold=t.min(0);g=(t>10).sum(0)
    ps=np.where(warm,p[a].sum(0),p[b].sum(0))
    r=np.maximum(0,20*ann+np.where(np.rint(ps*10)*10>=7*np.rint(rain*10),280,np.where(np.rint(ps*10)*10<=3*np.rint(rain*10),0,140)))
    r=r.round(6)
    q=p*(days.mean()/days).reshape((12,)+(1,)*(p.ndim-1))
    summer=np.where(warm,q[a],q[b]);winter=np.where(warm,q[b],q[a])
    ds=summer.min(0);dw=winter.min(0)
    s=(ds<40)&(3*ds<winter.max(0));w=10*dw<summer.max(0)
    both=s&w
    s=s&(~both|(ps<rain/2));w=w&~s
    idx=np.where(s,0,np.where(w,1,2))
    subtype=np.where(hot>=22,0,np.where(g>=4,1,2))
    temperate=8+3*idx+subtype
    continental=17+4*idx+subtype+((subtype==2)&(cold<=-38))
    tropical=np.where(q.min(0)>=60,1,np.where(q.min(0)>=100-rain/25,2,3))
    dry=np.where(ann>=18,4,5)+2*(rain>=r/2)
    typ=np.where(hot<=10,np.where(hot<=0,30,29),
           np.where(rain<r,dry,np.where(cold>=18,tropical,np.where(cold>cut,temperate,continental))))
    return typ.astype('u1'),ann,rain,r
def longest(cond):
    run=np.zeros(cond.shape[1:],'i2');best=run.copy()
    for n in range(24):
        run=np.where(cond[n%12],run+days[n%12],0)
        best=np.maximum(run,best)
    return np.minimum(best,days.sum()).astype('i2')
def agri(t,p,light,capacity=100):
    # Adapted monthly Thornthwaite with a warm-temperature branch.
    h=np.maximum(t,0)
    I=np.maximum(((h/5)**1.514).sum(0),.01)
    a=.49239+.01792*I-.0000771*I**2+.000000675*I**3
    u=np.minimum(h,37.5)
    pet=np.where(h>=26.5,-415.85+32.24*u-.43*u**2,16*(10*h/I)**a)
    pet=pet*(light/12)*(days[:,None,None]/30)
    rain=p/(1+np.exp((1.6-t)/2.3))
    snow=np.zeros(t.shape[1:]);soil=snow.copy()
    ok=np.zeros(t.shape,bool);thermal=(t>=5)&(t.max(0)>10)
    # Repeat identical years to equilibrate seasonal stores. Snow not released on permanent ice.
    for n in range(4*12):
        m=n%12;snow+=p[m]-rain[m]
        melt=np.minimum(snow,2.5*h[m]*days[m]);snow-=melt
        available=rain[m]+melt+soil
        ok[m]=thermal[m]&(available>=.5*pet[m])
        soil=np.minimum(capacity,np.maximum(0,available-pet[m]))
    return longest(ok),longest(thermal),pet.sum(0),ok
def fields(cache):
    # Use the same 0.1 precision in both scenarios.
    t=[];p=[];ct=[];cp=[]
    from_cache=(cache/'neutral'/'m0.npz').exists()
    for i in range(12):
        m=tf.imread(D/f'atmos-{i+1:02}.tif')
        t.append(m[0]);p.append(m[3])
        if not from_cache:continue
        with np.load(cache/'neutral'/f'm{i}.npz') as f:
            ct.append(np.rint(f['temp']/.1));cp.append(np.rint(f['p']/.1))
    if from_cache:
        write_grid('zones-control-months',np.stack(ct+cp).astype('<i2'),'Control, bands 1-12 T x10, 13-24 P x10, includes ocean')
    else:
        ct,cp=np.split(tf.imread(D/'zones-control-months.tif'),2)
    return [np.asarray(v,dtype=float)/10 for v in (t,p,ct,cp)]
def write_grid(name,v,description):
    with tf.TiffFile(ROOT/'toril-1372.tif') as f:
        t=f.pages[0].tags
        tags=[(i,t[i].dtype,t[i].count,t[i].value,False) for i in [33922,34735,34736,34737]]
    size=360/v.shape[-1]
    opts=dict(planarconfig='separate') if v.ndim==3 else {}
    tf.imwrite(D/(name+'.tif'),v,photometric='minisblack',description=description,metadata=None,
               tile=(128,128),compression='deflate',extratags=tags+[(33550,'d',3,(size,size,0.),False),(42113,'s',0,'0' if v.dtype.kind=='u' else '-32768',False)],**opts)
def run(source,cache):
    cache.mkdir(parents=True,exist_ok=True)
    if source.suffix=='.zip':
        assert hashlib.sha256(source.read_bytes()).hexdigest()=='97de96ff014fe37b48206a7835a2d1af10e991442659f73118c69c99a909846d'
        with zipfile.ZipFile(source) as archive:
            source=cache/'zones.gpkg'
            source.write_bytes(archive.read(next(s for s in archive.namelist() if s.endswith('toril_gis_layers.gpkg'))))
    db=sqlite3.connect(source.resolve().as_uri()+'?mode=ro',uri=True)
    def features(table,query):
        for en,ru,g,kind in db.execute(f"select name_en,name_ru,geog,feature_class from [core.{table}_v] where "+query):
            yield en,ru,sh.from_wkb(g[8+[0,32,48,48,64][(g[3]>>1)&7]:]),kind
    def paint(g,img,val):
        dr=ImageDraw.Draw(img)
        def pts(line):return [((x+180)/.036,(90-y)/.036) for x,y in line.coords]
        for poly in g.geoms:
            dr.polygon(pts(poly.exterior),fill=val)
            for ring in poly.interiors:dr.polygon(pts(ring),fill=0)
    t,p,ct,cp=fields(cache)
    K,T,P,limit=koppen(t,p)
    K0,T0,P0,_=koppen(ct,cp)
    alt=koppen(t,p,-3)[0]
    sun=csvread('sun.csv')
    decl=np.deg2rad([float(r[7]) for r in sun[:366]])
    lat=np.deg2rad(90-(np.arange(H)+.5)*.36)
    hours=24/np.pi*np.arccos(np.clip(-np.tan(lat[:,None])*np.tan(decl),-1,1))
    light=np.stack([v.mean(axis=1) for v in np.split(hours,days.cumsum()[:-1],axis=1)])[:,:,None]
    lg,heat,pet,ok=agri(t,p,light)
    lg40=agri(t,p,light,40)[0]
    lg0=agri(ct,cp,light)[0]
    assert (lg<=heat).all() and (lg40<=lg).all()
    land=tf.imread(ROOT/'direction.tif')!=0
    area=(R**2*np.deg2rad(.036)*-np.diff(np.sin(np.deg2rad(np.linspace(90,-90,5001)))))[:,None]
    def block(a):return a.reshape(H,10,W,10).sum(axis=(1,3))
    def areas(sel):return block(sel*area)
    dry=areas(land)
    assert abs(dry.sum()-170392116.45)<1
    river=block(tf.imread(ROOT/'connected.tif')>=10000)>0
    cell=dry>0
    print('Occupied cells',cell.sum(),flush=True)
    # Detailed mask. Small named polygons and ice take precedence on overlap.
    types=['Вода','Без разметки','Бореальный лес','Умеренный лес','Тропический лес','Пески','Луга','Болота','Лёд','Рисовые поля','Выжженная земля']
    mapper={'Boreal Forest':2,'Temperate Forest':3,'Tropical Forest':4,'Sand':5,'Grassland':6,'Marsh':7,'Swamp':7,'Wetland':7,'Ice Sheet':8,'Glacier':8,'Ricefield':9,'Blackened Earth':10}
    features_land=list(features('polygons',"layer_id='srf_nat_land_cover_pg'"))
    img=Image.new('I',(10000,5000));names=[['','Вода',0],['','Без разметки',1]]
    for en,ru,g,kind in sorted(features_land,key=lambda f:(mapper[f[3]]==8,-f[2].area)):
        paint(g,img,len(names))
        names.append([en or '',ru or en or '',mapper[kind]])
    ids=np.array(img,dtype='u2')
    del img
    ids[~land]=0;ids[land&(ids==0)]=1
    write_grid('zones-cover',ids,'Surface polygon ids, see zones-objects.csv. 1 = unlabeled land')
    cover=np.array([m[2] for m in names],'u1')[ids]
    # Collect exact overlaps with each 0.036-degree dry pixel using compact arrays.
    y,x=np.nonzero(land);ci=(y//10*W+x//10).astype('i4');wt=area[y,0]
    oid=ids[y,x];kind=cover[y,x]
    del y,x
    zones=[K,K0,alt]
    for grid,name,title in zip(zones,['zones','zones-neutral','zones-cd3'],['Koppen-Geiger adapted to Harptos','Without cover feedback','C-D at minus 3 C']):
        write_grid(name,np.where(cell,grid,0).astype('u1'),title+'; see zones-legend.csv')
    gdd=np.floor((np.maximum(t-5,0)*days[:,None,None]).sum(0).round(1))
    farm=np.select([heat<90,heat<120,lg<90,lg<120,lg<150],[1,2,3,4,5],default=6).astype('u1')
    write_grid('zones-farming',np.where(cell,farm,0).astype('u1'),'Thermal and water limits, classes 1-6, see zones.md')
    stats=[T*10,t.min(0)*10,t.max(0)*10,P,limit,pet,lg,heat,lg40,lg0,P0,river,block(land),gdd]
    stack=np.rint(np.stack(stats)).astype('<i2')
    stack[:,~cell]=-32768
    write_grid('zones-indicators',stack,'Tmean10,Tmin10,Tmax10,P,dry_threshold,PET,season,thermal,soil40,neutral,Pneutral,stream,land_pct,GDD5')
    def overlay(mask):return np.broadcast_to(mask,(H,W)).ravel()[ci]
    group=np.array([0]+['ABCDE'.index(c[0])+1 for c in codes[1:]],'u1')
    def metric(a):
        s=a.sum()
        if s==0:return [0,'—']+[0]*19
        counts=np.bincount(K.ravel(),weights=a.ravel(),minlength=31)
        vals=[s,codes[counts.argmax()]]
        for v in [T,P,P0,lg,heat,lg0,100*(lg>=120),100*(heat>=120),100*(lg40>=120),100*(K!=K0),100*(K!=alt),100*((lg>=120)&(gdd>=900)),100*((K==4)|(K==5)),100*(lg0>=120),*[100*(group[K]==j) for j in range(1,6)]]:
            vals.append((v*a).sum()/s)
        return [round(float(v),2) if not isinstance(v,str) else v for v in vals]
    head='area_km2 modal T_C P_mm neutral_mm days thermal neutral_days rain120_pct thermal120_pct soil40_pct changed_pct CD3_changed_pct GDD900rain120_pct BW_pct neutral120_pct A_pct B_pct C_pct D_pct E_pct'
    wanted=set('Faerûn|Kara-Tur|Maztica|Osse|Lopango|Zakhara|Katashaka|Shou Lung|Kozakura|Icewind Dale|Amn|Tethyr|Cormyr|Moonshae Isles|Anauroch|Chult|Rashemen|Thay|Chondalwood|Calimshan|Aglarond|The Shaar|Eastern Shaar|Dalelands|Sembia|Great Dale|High Ice|Sword Coast|Vaasa|Damara|Western Heartlands|Luiren|Mulhorand|Unther|Raurin|Calim Desert|The Ride|Halruaa|Dambrath|Turmish|Moonsea|Thar|Impiltur|Great Glacier|Yehimal Mountains|The Vast|Evermeet|Silver Marches'.split('|'))
    regions=[['Toril','Торил','world',*metric(dry)]]
    slist=list(features('polygons',"layer_id like 'srf_%'"))
    fa=Image.new('L',(10000,5000))
    for en,ru,g,k in slist:
        if en=='Faerûn' and k=='Continent':paint(g,fa,1)
    fa=np.array(fa,bool)&land
    fa_land=areas(fa)
    for en,ru,g,k in slist:
        if D!=ROOT and en in ('Chondath','Rawlinswood','Forest of Lethyr','Chessenta','Sespech','Thesk','Yuir Wood','Vilhon Reach') and k!='Gulf':pass
        elif not en and k=='Continent':en='Unnamed NW';ru='Северо-западный материк без названия'
        elif en not in wanted or k=='Lake':continue
        mask=Image.new('L',(10000,5000));paint(g,mask,1)
        l,u,r,b=mask.getbbox()
        i,j=u//10,l//10
        box=np.s_[10*i:10*((b+9)//10),10*j:10*((r+9)//10)]
        sel=np.array(mask.crop((10*j,10*i,box[1].stop,box[0].stop)),bool)&land[box]
        if en=='Anauroch':sel&=cover[box]!=8
        grid=np.zeros_like(dry)
        grid[i:box[0].stop//10,j:box[1].stop//10]=(sel*area[box[0]]).reshape(sel.shape[0]//10,10,-1,10).sum((1,3))
        regions.append([en,ru,k,*metric(grid)])
    table('zones-regions','en ru class '+head,regions)

    palette='102e41 005e74 008db8 56c1d6 cf4e30 e9885c eca52f edce7e eee449 c2c945 829d3b 70dc93 38ba81 1a886a 9bdf54 52b353 237749 b684c7 9767ac 694e8a 472364 84a6eb 6182d0 3957b0 1b3483 81dcd9 51b4c5 487fad 2f537b bcbcc8 faf7ed'.split()
    labels=['Вода','Постоянно влажный','Муссонный','Сезонно сухой','Жаркая пустыня','Холодная пустыня','Жаркая степь','Холодная степь']
    for prefix in ['Умеренный','Континентальный']:
        for season in ['сухое лето','сухая зима','без сухого сезона']:
            for su in ['жаркое','тёплое','короткое','суровая зима'][:3+(prefix=='Континентальный')]:
                labels.append(prefix+' · '+season+' · '+(su+' лето' if su!='суровая зима' else su))
    labels+=['Тундра','Вечный мороз']
    def dist(a,g):return np.bincount(g.ravel(),weights=a.ravel(),minlength=31)
    table('zones-legend','id code color title Toril_km2 Toril_pct Faerun_km2 Faerun_pct neutral_Toril_pct neutral_Faerun_pct',
          [[i,c,'#'+palette[i],labels[i],*[round(v,4) for v in vals]] for i,(c,vals) in enumerate(zip(codes,zip(dist(dry,K),100*dist(dry,K)/dry.sum(),dist(fa_land,K),100*dist(fa_land,K)/fa_land.sum(),100*dist(dry,K0)/dry.sum(),100*dist(fa_land,K0)/fa_land.sum())))])
    crosshead=' '.join(c+'_pct' for c in codes[1:])
    def cross(a):return list(np.round(100*dist(a,K)[1:]/max(1,a.sum()),3))
    rows=[]
    for key,f in [('Toril',True),('Faerûn',fa[land])]:
        for typ in range(1,len(types)):
            use=(kind==typ)&f
            if not use.any():continue
            a=np.bincount(ci[use],weights=wt[use],minlength=H*W).reshape(H,W)
            rows.append([key,types[typ],*metric(a),round(100*a[(group[K0]==2)|(group[K0]==5)].sum()/a.sum(),2),*cross(a)])
    table('zones-overlap','scope cover '+head+' neutral_BE_pct '+crosshead,rows)
    def byid(v):return np.bincount(oid,weights=wt*overlay(v),minlength=len(names))
    s=byid(1)
    def byidmean(v):return np.round(byid(v)/np.maximum(s,.00001),2)
    kc=np.bincount(oid.astype('i4')*31+overlay(K),weights=wt,minlength=len(names)*31).reshape(-1,31)
    md=kc.argmax(1)
    counts=np.round(100*kc[:,1:]/np.maximum(.00001,s[:,None]),3)
    rows=[]
    for i,vals in enumerate(zip(s.round(3),byidmean(P),byidmean(lg),byidmean(100*(lg>=120)),byidmean(100*(group[K]==2)),byidmean(100*(group[K]==5)),byidmean(100*(K!=K0)),byidmean(100*((group[K0]==2)|(group[K0]==5))))):
        if i==0:continue
        en,ru,ty=names[i]
        rows.append([i,en,ru,types[ty],codes[md[i]],*vals,*counts[i]])
    obj={int(r[0]):[str(r[4]),float(r[5]),float(r[9]),float(r[10]),round(float(r[16])+float(r[17]),1)] for r in rows}
    table('zones-objects','id en ru cover modal area_km2 P_mm days rain120_pct B_pct E_pct changed_pct neutral_BE_pct '+crosshead,rows)
    rh='https://realmshelps.net/faerun/'
    ck='https://www.candlekeep.com/library/articles/sse/so_saith_ed.htm'
    mist='https://www.sageadvice.eu/about-mistledale-the-breadbasket-of-the-dales/'
    gis='https://www.geospatial-grimoire.com/worlds/toril/gis/download/'
    refs={
        'Goldenfields':('Поля у монастыря. Поставки продовольствия на Север.','https://www.sageadvice.eu/any-forgotten-realms-book-with-farming-info-about-the-realms/amp/'),
        'Ashabenford':('Туманная Долина. Пшеница и овёс, вывоз зерна.',rh+'lore/ecologies/settledlands1.shtml'),
        'Highmoon':('Земледелие Долин. Региональный ориентир.',rh+'dales/aboutthedales.shtml'),
        'Shadowdale':('Долины. Поселения и поля среди лесов.',rh+'dales/aboutthedales.shtml'),
        'Thunderstone':('Водоснабжение у Громовых гор зависит от снеготаяния.','https://www.candlekeep.com/library/articles/sse/sse_010203-09.htm'),
        'Arabel':('Кормир как крупный производитель зерна. Ориентир региона.',mist),
        'Uthmere':('Великая Долина. Земледельцы живут в лесах на западе. Ранние заморозки угрожают зерновым.',rh+'greatdale/people.shtml'),
        'Beluir':('Луирен. Благоприятные условия для земледелия до Магической Чумы.',ck),
        'Skuld':('Мулхоранд. Подъём речной воды для орошения.',rh+'oldempires.shtml'),
        'Messemprar':('Унтер. Ориентир земледельческого региона.',rh+'oldempires.shtml'),
        'Eltabbar':('Тэй. Возможная магическая коррекция погоды.',rh+'thay/index.shtml'),
        'Shaarmid':('Шаар. Сухие травы и колючие кустарники.',rh+'shaar/index.shtml'),
        'Calimport':('Побережье Калимшана. Пустыня к северу имеет магическое происхождение.',rh+'landsofintrigue.shtml'),
        'Bryn Shander':('Север. Проверка холодного предела, без привязки к полю.',ck),
        'Ordulin':('Сембия. Импорт зерна в северную часть региона.',mist),
        'Macoley Farm':('Ферма в картографической базе, культура неизвестна.',gis),
        'Athkatla':('Амн. Сезонные дожди, ориентир западного побережья.','https://www.candlekeep.com/forum/topic.asp?TOPIC_ID=20709'),
        'Port Nyanzaru':('Чульт. Северный край тропических джунглей.',rh+'lore/life/land.shtml')}
    places={r[1]:[r[0],float(r[3]),float(r[2])] for r in sun[::366]}
    for en,ru,g,k in features('points',"name_en in "+str(tuple(refs))):
        places.setdefault(en,[ru,*g.centroid.coords[0]])
    marks=[];records=[]
    for en,(ru,x,y) in sorted(places.items(),key=lambda item:item[0] not in refs):
        note,url=refs.get(en,('',''))
        j=int((x+180)/.36);i=int((90-y)/.36)
        z=np.s_[i-1:i+2,j-1:j+2]
        a=dry[z]
        if not cell[i,j]:
            yy,xx=np.nonzero(a)
            k=np.argmin((yy-1)**2+((xx-1)*np.cos(np.deg2rad(y)))**2)
            i+=yy[k]-1;j+=xx[k]-1
        assert cell[i,j]
        records.append([en,ru,round(x,4),round(y,4),i,j,codes[K[i,j]],codes[K0[i,j]],*stack[:11,i,j],stack[13,i,j],round(100*a[lg[z]>=120].sum()/a.sum(),1),note,url])
        marks.append([ru,en,x,y,note,url,int(i*W+j)])
    assert set(refs)<=set(places)
    table('zones-sites','en ru lon lat row col code neutral Tmean10 Tmin10 Tmax10 P_mm threshold_mm PET_mm days thermal soil40 neutral_days neutral_mm GDD5 rain120_near_pct note source',records)
    # Boundaries at native resolution, never across open sea. Separate thermal and moisture gates.
    edges=[]
    for gate,accept in [('rain120',lg>=120),('heat120',heat>=120),('rain120_gdd900',(lg>=120)&(gdd>=900))]:
        for axis in [0,1]:
            sel=(accept!=np.roll(accept,1,axis))&cell&np.roll(cell,1,axis)
            if axis==0:sel[0]=False
            lines=[]
            for i,j in zip(*np.nonzero(sel)):
                x,y=round(j*.36-180,4),round(90-i*.36,4)
                lines.append([[x,y],[round(x+.36*(1-axis),4),round(y-.36*axis,4)]])
            edges.append(dict(type='Feature',properties=dict(gate=gate,axis=axis),geometry=dict(type='MultiLineString',coordinates=lines)))
    (D/'zones-limits.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=edges),separators=(',',':')),encoding='utf8')
    weather=np.rint(np.concatenate([t,p])*10).astype('<i2')
    weather[:,~cell]=0
    payload=dict(obj=obj,codes=codes,labels=labels,palette=palette,names=names,types=types,marks=marks,
        ids=packed(ids.astype('<u2')),zones=packed(np.stack([np.where(cell,g,0).astype('u1') for g in [K,K0,alt,farm]])),
        stats=packed(stack),monthly=packed(weather))
    data=json.dumps(payload,separators=(',',':'),ensure_ascii=False).replace('</','<\\/')
    (cache/'zones-data.json').write_text(data,encoding='utf8')
    render(data)
def render(data):
    html=(ROOT/'zones.in.html').read_text(encoding='utf-8-sig')
    if D!=ROOT:
        html=html.replace('Климаты Торила','Климаты Торила · V2').replace('href="zones.md"','href="README.md"')
    assert html.count('__DATA__')==1
    (D/'zones.html').write_text(html.replace('__DATA__',data),encoding='utf8')
if __name__=='__main__':
    if sys.argv[1]=='--render':render((Path(sys.argv[2])/'zones-data.json').read_text(encoding='utf8'))
    else:run(Path(sys.argv[1]),Path(sys.argv[2]))
