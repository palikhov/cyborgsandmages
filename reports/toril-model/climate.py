"""Monthly climatology of Toril. Run with the pinned GIS ZIP (or extracted GPKG),
compiled moisture library and a private working directory as arguments."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import csv,json,base64,zlib,sys,sqlite3,zipfile,ctypes as ct,hashlib,math
import numpy as np
from scipy.ndimage import gaussian_filter
import shapely as sh
from PIL import Image,ImageDraw
import tifffile as tf
D=Path(__file__).resolve().parent
east_v2='--east-v2' in sys.argv
sample='--east-sample' in sys.argv
v3inputs='--v3-inputs' in sys.argv
if v3inputs:
    assert '--reuse' in sys.argv and '--local' not in sys.argv and '--neutral-cover' not in sys.argv and not (sample or east_v2)
OUT=D/'east-v2' if east_v2 else D
if sample or east_v2:
    import east_flux
    assert '--local' not in sys.argv and not (sample and east_v2)
    assert '--reuse' in sys.argv
    OUT.mkdir(exist_ok=True)
src,dll,cache=map(Path,sys.argv[1:4])
cache.mkdir(parents=True,exist_ok=True)
lib=ct.CDLL(str(dll.resolve()))
R=7140.
H,W=500,1000
step=.36
dy=R*np.deg2rad(step)
Y=(90-(np.arange(H)+.5)*step)[:,None]
X=((np.arange(W)+.5)*step-180)[None,:]
cos=np.cos(np.deg2rad(Y))
dx=dy*cos
AREA=2*R*dy*np.sin(np.deg2rad(step/2))*cos
days=np.array([31,30,30,31,30,30,32,30,31,30,31,30])
months='Хаммер Алтуриак Чес Тарсак Миртул Киторн Флеймрул Элеасис Элейнт Марпенот Уктар Найтал'.split()
assert days.sum()==366
dirs='N NE E SE S SW W NW'.split()
def table(name,head,rows):
    with (OUT/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.writer(f,delimiter=';');wr.writerow(head.split());wr.writerows(rows)
def read(path):
    with path.open(encoding='utf-8-sig') as f:return list(csv.reader(f,delimiter=';'))[1:]
def smooth(a,s):return gaussian_filter(a.astype(float),s,mode=['nearest','wrap'])
def sub(a):return a.reshape(H,10,W,10).mean(axis=(1,3))
def gauss(x,y,w,h):
    return np.exp(-((X-x)/w)**2-((Y-y)/h)**2)
def prepare():
    global src
    if src.suffix=='.zip':
        assert hashlib.sha256(src.read_bytes()).hexdigest()=='97de96ff014fe37b48206a7835a2d1af10e991442659f73118c69c99a909846d'
        with zipfile.ZipFile(src) as arc:
            src=cache/'layers.gpkg'
            src.write_bytes(arc.read(next(s for s in arc.namelist() if s.endswith('toril_gis_layers.gpkg'))))
    db=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
    def features(tab):
        for en,ru,blob,kind in db.execute(f"select name_en,name_ru,geog,feature_class from [core.{tab}_v] where layer_id like 'srf_%'"):
            yield en,ru,sh.from_wkb(blob[8+[0,32,48,48,64][(blob[3]>>1)&7]:]),kind
    s=(D/'hydro.html').read_text(encoding='utf8').split('const data=',1)[1].split(';\nconst $=',1)[0]
    water=np.frombuffer(zlib.decompress(base64.b64decode(json.loads(s)['water'])),'u1').reshape(5000,10000)
    del s
    land=sub(water==0);sea=sub(water==39)
    assert np.array_equal(water==0,tf.imread(D/'direction.tif')!=0)
    z=tf.imread(D/'toril-1372.tif')
    z[z==-32768]=1
    z[water>152]=0
    for k in range(1,153):
        m=water==k
        if m.any():z[m]=int(np.median(z[m]))
    elev=sub(z)
    np.save(cache/'water.npy',water)
    controls={};regions={}
    def raster(g,im,value):
        def pts(r):return [((x+180)/.036,(90-y)/.036) for x,y in r.coords]
        dr=ImageDraw.Draw(im)
        for a in g.geoms:
            dr.polygon(pts(a.exterior),fill=value)
            for ring in a.interiors:dr.polygon(pts(ring),fill=0)
    names=set('Faerûn|Kara-Tur|Shou Lung|Zakhara|Osse|Katashaka|Maztica|Lopango|Kozakura|Sword Coast|Western Heartlands|Tethyr|Moonshae Isles|Chult|Dambrath|Luiren|Halruaa|The Shaar|Eastern Shaar|Thar|Thay|Rashemen|Raurin|Calimshan|Aglarond|Turmish|Sembia|Cormyr|Icewind Dale|Great Glacier|Dalelands|Moonsea|The Vast|Great Dale|Amn|Anauroch|High Ice|Vast Swamp|Farsea Marshes|Marsh of Tun|Stonelands|Goblin Marches|Cormanthor|Thunderpeaks|Storm Horn Mountains|Sword Mountains|Gnollwatch Mountains|Toadsquat Mountains|Yehimal Mountains|Evermeet|Unther|Mulhorand|Damara|Vaasa|Impiltur|The Ride|Calim Desert|The Great Rift|Raurin Desert'.split('|'))
    cover=Image.new('L',(10000,5000))
    for en,ru,g,kind in features('polygons'):
        if kind in ['Glacier','Ice Sheet','Sea ice','Floating Ice']:raster(g,cover,1)
        elif kind=='Sand':raster(g,cover,2)
        elif 'Forest' in kind:raster(g,cover,3)
        elif kind in ['Wetland','Marsh','Swamp']:raster(g,cover,4)
        if en in names:
            im=Image.new('L',(10000,5000));raster(g,im,1)
            mask=sub((np.asarray(im)==1)&(water==0))
            if mask.sum()>0:
                controls[en]=mask.astype('f4')
                regions[en]=ru or en
    for en,ru,blob in db.execute("select name_en,name_ru,geog from [core.points_v] where name_en='Ashabenford'"):
        x,y=sh.from_wkb(blob[8+[0,32,48,48,64][(blob[3]>>1)&7]:]).centroid.coords[0]
        controls['Mistledale']=(((X-x)*cos)**2+(Y-y)**2<.55**2)*land
        regions['Mistledale']='Туманная Долина (окрестности Ашабенфорда)'
    db.close()
    controls['Anauroch']=np.maximum(0,controls['Anauroch']-controls['High Ice'])
    controls['Stonelands+']=np.maximum(controls['Stonelands'],controls['Goblin Marches'])
    regions['Stonelands+']='Каменные земли и Гоблинские марки'
    np.savez_compressed(cache/'regions.npz',**controls)
    (cache/'regions.json').write_text(json.dumps(regions,ensure_ascii=False),encoding='utf8')
    ice,sand,forest,marsh=[sub(np.asarray(cover)==k) for k in range(1,5)]
    # Only thermal branches with surface geometry. The sign is documented, amplitude assumed.
    current=np.zeros_like(land)
    for f in json.loads((D/'currents.geojson').read_text(encoding='utf8'))['features']:
        sign={'тёплое':1,'холодное':-1}.get(f['properties'].get('thermal'))
        if not sign or not f['geometry']:continue
        im=Image.new('L',(W,H))
        ImageDraw.Draw(im).line([((x+180)/step,(90-y)/step) for x,y in f['geometry']['coordinates']],fill=1,width=3)
        a=smooth(np.asarray(im),3)
        current+=sign*2.5*a/max(a.max(),1e-8)
    current=np.clip(current,-3,3)*(1-land)
    def wind(d):
        up,lee=tf.imread(D/f'wind-{d}.tif')
        return np.stack([sub(np.maximum(v,0))/np.maximum(land,.05) for v in [up,lee]])
    terrain=np.stack([wind(d) for d in dirs])
    np.savez(cache/'static.npz',land=land,sea=sea,elev=elev,ice=ice,sand=sand,forest=forest,marsh=marsh,current=current,terrain=terrain)
    print('Prepared',len(regions),'regions',flush=True)
if '--reuse' not in sys.argv:prepare()
if v3inputs:(cache/'v3').mkdir(exist_ok=True)
static=dict(np.load(cache/'static.npz'))
land,sea,elev,ice,sand,forest,marsh,current,terrain=static.values()
places=read(D/'sun.csv')
sun=np.deg2rad([float(row[7]) for row in places[:366]])
lat=np.deg2rad(Y)
a=np.sin(lat)*np.sin(sun);b=np.cos(lat)*np.cos(sun)
sunset=np.arccos(np.clip(-a/b,-1,1))
solar=np.maximum(0,(a*sunset+b*np.sin(sunset))/np.pi)
qmean=solar.mean(axis=1,keepdims=True)
continent=smooth(land,11)
regional_mix='--local' not in sys.argv
reg=dict(np.load(cache/'regions.npz'))
dry_steppe=smooth(np.maximum(reg['The Shaar'],.30*reg['Eastern Shaar']),2)
greenbelt=smooth(reg['Cormanthor'],1.7)
rockbelt=smooth(reg['Stonelands+'],1.2)
wetbelt=np.clip(3*smooth(marsh,1),0,1)
# Diagnostic for the vegetation comparison. Keep the same geography, ice and wind
# priors. Do not overwrite the reference atmospheric fields or their cache.
no_cover='--neutral-cover' in sys.argv
if east_v2:
    base_cache=cache
    cache=cache/'east-v2'
    cache.mkdir(exist_ok=True)
    if (base_cache/'regions.json').exists():
        (cache/'regions.json').write_bytes((base_cache/'regions.json').read_bytes())
if sample:
    assert not no_cover
    (cache/'study').mkdir(exist_ok=True)
if no_cover:
    forest=marsh=sand=dry_steppe=greenbelt=rockbelt=wetbelt=np.zeros_like(land)
    cache=cache/'neutral'
    cache.mkdir(exist_ok=True)
def season(m):
    dates=np.arange(days[:m].sum(),days[:m+1].sum())
    C=np.sin(sun[dates-27]).mean()/np.sin(np.deg2rad(28+53/60))
    day=solar[:,dates].mean(axis=1,keepdims=True)
    qs=solar[:,dates-18].mean(axis=1,keepdims=True)
    qo=solar[:,dates-55].mean(axis=1,keepdims=True)
    # Diagnostic temperature in degrees C. Land has a larger seasonal response.
    base=28-54*np.abs(np.sin(lat))**2.95
    seaT=np.maximum(-2,base+29*(qo-qmean)+current)
    T=base+(52+27*continent)*(qs-qmean)+2*sand-6*ice-.0056*elev
    T-=4.8*reg['High Ice']
    T+=3.6*gauss(-56,39,7,4)+3*sand*(1+C)
    # Sheltered shallow water responds more strongly in northern winter.
    if regional_mix:
        seaT=np.maximum(-2,seaT-8.5*gauss(-55,38,9,3.3)*((1-C)/2)**2)
        T-=3.8*gauss(-56,38,8,3.7)*((1-C)/2)**2
    T=T*land+seaT*(1-land)+smooth(current,4)*land
    # Seasonal migration of convergence and subtropical ridges.
    itcz=C*(5.8+6*continent)
    yr=Y-itcz
    t=np.abs(yr)
    front=np.exp(-((t-47)/13)**2)
    trop=np.exp(-(yr/8.5)**2)
    subdry=np.exp(-((t-26)/8.5)**2)
    u=5.9*front-4.1*np.exp(-((t-16)/12)**2)-2.2*np.exp(-((t-74)/12)**2)
    v=-2.0*np.tanh(yr/7)*np.exp(-((t-10)/14)**2)+1.15*np.sign(yr)*front
    # Land-sea thermal contrast. Summer inflow and winter outflow.
    anomaly=smooth(land*48*(qs-qmean),10)
    un=(np.roll(anomaly,-1,axis=1)-np.roll(anomaly,1,axis=1))*4
    vn=-np.gradient(anomaly,axis=0)*8
    u+=np.clip(un,-2.4,2.4)
    v+=np.clip(vn,-2.4,2.4)
    def local(x,y,w,h,uu,vv,strength):
        weight=gauss(x,y,w,h)*strength
        u[:]+=weight*(uu-u);v[:]+=weight*(vv-v)
    north=(1-C)/2
    local(-74,46,9,9,4.7,-2.7*north,.85)
    local(-69,32.7,6,4.5,4.2,.25,.95)
    local(-61.5,33.5,2.5,2,-2,-1.6,.72)
    local(-55,38,10.2,6,-4,1.65,.98)
    local(-59.9,38.4,3.2,2,-3.0,.6,.85)
    local(-51,46,5,7,.7,-3.7,.45+.43*north)
    local(-47,7.7,18,6,-.6,3.9,.92)
    local(-49,13,12,4,0,2.6,.75)
    local(-78,14,5.8,6,1.2,2,.75)
    # East Asian analogue and seasonal inflow onto southeast Zakhara.
    local(16,17,14,12,-1.2,3.5*C,.78)
    local(-15,-11,7,10,-2,-3*C,.66)
    # A fraction of normal flow is blocked, no reversal is imposed.
    bearing=np.mod(np.arctan2(-u,-v)*4/np.pi,8)
    i=bearing.astype('i4')%8;f=bearing-np.floor(bearing)
    rows=np.arange(H)[:,None];cols=np.arange(W)
    U,B=[(1-f)*terrain[i,k,rows,cols]+f*terrain[(i+1)%8,k,rows,cols] for k in range(2)]
    slow=1-.30*np.tanh((U+B)/2100)*land
    u*=slow;v*=slow
    speed=np.hypot(u,v)
    # Open-water evaporation in mm/day. Ice and low temperature limit flux.
    E=(.68+4.55*np.exp(.043*(seaT-26)))*(.81+.057*speed)*np.clip((seaT+3)/6,.08,1)*(1-.92*ice)
    E=np.maximum(0,E)*(1+.50*sea)
    seaE=E*sea
    E=E*(1-land)
    # Re-evaporation fraction, limited by precipitation over land in each month.
    recycle=np.clip(.49+.12*np.tanh((T-8)/14)+.12*forest+.11*marsh-.25*sand-.3*ice,.04,.80)
    # Condensation tendency in inverse days. Book constraints are broad regional priors.
    monsoon=np.clip(.7+1.2*(day-qmean),.45,1.05)
    k=(.097+.104*trop+.058*front+.035*land*monsoon)*np.exp(-.58*subdry-.98*sand)
    k*=1+.15*forest+.4*marsh+.22*gauss(-54,39,4,3)
    k*=np.exp(-1.8*dry_steppe-.27*sand+1.15*greenbelt+1.55*rockbelt)
    k*=1+(.56 if regional_mix else 1.7)*wetbelt
    k*=1+gauss(-48,9,14,4)*(.25+.9*north)
    if not no_cover:
        k*=1-.44*gauss(-28,-8,9,9)
        k*=1+.6*gauss(-77,14,5.8,4.5)
    k*=1-.55*(1-north)*gauss(-67,31.5,7,4)
    if regional_mix:
        k*=np.exp(1.16*greenbelt+.22*rockbelt-.34*gauss(-67,30,5,3)*(1+C))
    factor=np.exp(.84*np.tanh(U/900)-.68*np.tanh(B/1450))
    if v3inputs:
        # V3 recomputes the terrain response, open-water flux and moisture transport.
        np.savez(cache/'v3'/f'in{m}.npz',T=T,seaT=seaT,k=k,u=u/slow,v=v/slow,steppe=dry_steppe)
        return
    k1=k*(1+land*(factor-1))
    return budget(m,T,u,v,E,seaE,k,k1,recycle,U,B)

def budget(m,T,u,v,E,seaE,k,k1,recycle,U,B):
    # Fluxes through interfaces, times 1 day, in km². Reduce zonal transport at the pole.
    Uq=.25*smooth(u,3.7)+.12*u
    Vq=.25*smooth(v,3.7)+.12*v
    if regional_mix:
        # Transport above the boundary layer need not turn as sharply as coastal winds.
        mix=.75*gauss(-66,39,9,8)
        Uq=Uq*(1-mix)+mix*.37*smooth(u,18)
        Vq=Vq*(1-mix)+mix*.37*smooth(v,18)
    exchange=72.
    if sample or east_v2:
        cap=np.maximum(1.,16*np.exp(.056*smooth(T,3)))
        pet=np.minimum(7,.45+4.7*np.exp(.055*(T-26)))*land
        if sample:
            with np.load(cache/f'm{m}.npz') as ref:
                east_flux.snapshot(cache,m,Uq,Vq,k1,recycle,E,cap,pet,land,sea,dry_steppe,T,ref['w'],ref['p'])
            return
        Uq,Vq,exchange,gain=east_flux.transport(X,Y,m,Uq,Vq,dry_steppe,sea)
        k=k*gain
        k1=k1*gain
    east=(Uq+np.roll(Uq,-1,axis=1))*.5*86.4
    north=(Vq+np.roll(Vq,1,axis=0))*.5*86.4
    length=dy*np.cos(np.deg2rad(Y+step/2));length[0]=0
    def west(a):return np.roll(a,1,axis=1)
    def south(a):return np.roll(a,-1,axis=0)
    # Exchange is symmetric. At the latitude seam the same flux is used on both sides.
    ex=dy*np.minimum(1,cos/.28)
    de,dn=east_flux.faces(exchange) if east_v2 else (72.,72.)
    e=(np.maximum(0,east)+de)*ex;w=(np.maximum(0,-east)+de)*ex
    n=(np.maximum(0,north)+dn)*length;s=(np.maximum(0,-north)+dn)*length
    out=(e+west(w)+n+south(s))/AREA
    coeff=[x/AREA for x in (west(e),w,s,south(n))]
    loss=(1-land*recycle)
    f=np.stack(coeff+[out,k1,k,loss],axis=2)
    F=np.stack((E,seaE,E,E),axis=2)
    q=np.zeros_like(F)
    assert all(x.flags.c_contiguous and x.dtype==np.float64 for x in (f,F,q))
    cap=np.maximum(1.,16*np.exp(.056*smooth(T,3)))
    pet=np.minimum(7,.45+4.7*np.exp(.055*(T-26)))*land
    if east_v2:
        # Far from the perturbation, start with the old converged columns.
        prev=base_cache/'neutral' if no_cover else base_cache
        with np.load(prev/f'm{m}.npz') as old:
            q[:,:,0]=old['w']
            inv=q[:,:,0]/np.maximum(old['p'],1e-10)
            q[:,:,1]=old['inner']*inv
            q[:,:,2]=np.maximum(old['p']-old['land'],0)*inv
            q[:,:,3]=old['w']
    steps=lib.solve(H,W,*(ct.c_void_p(x.ctypes.data) for x in (f,F,q,cap,loss,pet)))
    if steps<0:raise RuntimeError('Did not converge '+str(m))
    assert q.min()>=0
    total,inner,wet,flat=q.transpose(2,0,1)
    P=k1*total+.68*np.maximum(total-cap,0)
    P0=k*flat+.68*np.maximum(flat-cap,0)
    k1=P/np.maximum(total,1e-30)
    inner=k1*inner;wet=k1*wet
    recycling=np.minimum(P*land*recycle,pet)
    sinks=[P-recycling,inner,wet,P0-np.minimum(P0*land*recycle,pet)]
    assert (inner<=wet+1e-7).all() and (wet<=P+1e-7).all()
    evap=E+recycling
    def volume(x):return float((x*AREA).sum()*days[m]*1e-6)
    eps=[volume(sinks[j]-F[:,:,j])/volume(F[:,:,j]) for j in range(4)]
    assert max(map(abs,eps))<.0002,eps
    rain=P/(1+np.exp(np.clip((1.6-T)/2.3,-40,40)))
    output=dict(temp=T,u=u,v=v,p=P*days[m],snow=(P-rain)*days[m],w=total,inner=inner*days[m],
                land=(P-wet)*days[m],e=evap*days[m],yield_mm=np.where(land>0,P-np.minimum(P*recycle,pet/np.maximum(land,.01)),0)*days[m],flat=P0*days[m],
                lift=U,barrier=B,uw=total*Uq,vw=total*Vq)
    np.savez(cache/f'm{m}.npz',**{key:a.astype('f4') for key,a in output.items()})
    print(months[m],steps,round(P.max(),2),round(total.max(),2),round(max(map(abs,eps))*1e6,2),flush=True)
    return [m+1,months[m],days[m],steps,*[round(volume(t),4) for t in (evap,P,E,land*P-recycling,seaE,inner)],*eps]
if '--report' not in sys.argv:
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows=list(pool.map(season,range(12)))
    if sample or v3inputs:sys.exit(0)
    table('zones-neutral-budget' if no_cover else 'climate-budget','month name days sweeps E_km3 P_km3 water_E_km3 land_surplus_km3 inner_E_km3 inner_P_km3 error_total error_inner error_water error_flat',rows)

if no_cover:
    sys.exit(0)

if not regional_mix:
    # Archive the alternate scenario for a subsequent run against the same grid.
    (cache/'localbudget.csv').write_bytes((D/'climate-budget.csv').read_bytes())
# Export rounded raster products. All tables are computed before display rounding.
periods=[([i],months[i]) for i in range(12)]+[([11,0,1],'Зима'),([2,3,4],'Весна'),([5,6,7],'Лето'),([8,9,10],'Осень'),(list(range(12)),'Год')]
monthly=[dict(np.load(cache/f'm{i}.npz')) for i in range(12)]
fields=list(monthly[0])
cube={k:np.stack([a[k] for a in monthly]) for k in fields}
del monthly
keys='temp u v p snow w inner land e yield_mm flat lift barrier uw vw'.split()
assert fields==keys
units=['degC','m/s','m/s','mm','mm','mm','mm','mm','mm','mm','mm','m','m','kg/m/s','kg/m/s']
scales=[.1,.01,.01,.1,.1,.01,.1,.1,.1,.1,.1,1,1,.01,.01]
def pack(a):return base64.b64encode(zlib.compress(a.tobytes(),5)).decode()
payload={'months':months,'days':days.tolist(),'cities':[],'fields':{},'spots':[]}
with tf.TiffFile(D/'toril-1372.tif') as t:
    tags=t.pages[0].tags
    geo=[(k,tags[k].dtype,tags[k].count,tags[k].value,False) for k in (33922,34735,34736,34737)]
def geo_month(m):
    desc='<GDALMetadata>'
    bands=[]
    for i,(k,s,unit) in enumerate(zip(fields,scales,units)):
        for role,value in [('description',k),('unittype',unit),('scale',s)]:
            desc+=f'<Item name="{role.upper()}" sample="{i}" role="{role}">{value}</Item>'
        a=np.rint(cube[k][m]/s)
        assert np.isfinite(a).all() and abs(a).max()<32767,(k,a.min(),a.max())
        bands.append(a.astype('<i2'))
    tf.imwrite(OUT/f'atmos-{m+1:02}.tif',np.stack(bands),metadata=None,planarconfig='separate',
               photometric='minisblack',tile=(128,128),compression='deflate',compressionargs={'level':6},
               description='Toril 1372; month '+str(m+1)+'; see atmosphere.md for scales',
               extratags=geo+[(33550,'d',3,(step,step,0.),False),(42112,'s',0,desc+'</GDALMetadata>',False)])
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(geo_month,range(12)))
def cell(x,y):return int((90-y)/step),int((x+180)/step)
regions=json.loads((cache/'regions.json').read_text(encoding='utf-8'))
regions.update({'Mistledale':'Туманная Долина','Anauroch':'Анаурох без Высокого Льда','Chult':'Чульт',
                'Marsh of Tun':'Болота Тан','Farsea Marshes':'Болота Дальнего Моря','Vast Swamp':'Великое болото','Halruaa':'Халруаа'})
def avg(series,idx,k):
    v=series[k][idx]
    return v.sum() if k in ['p','snow','inner','land','e','yield_mm','flat'] else np.average(v,weights=days[idx])
def combine(series,idx):
    t,u,v,p,snow,w,inner,re,ev,sur,flat,up,B,fu,fv=[avg(series,idx,k) for k in fields]
    return [round(float(a),3) for a in [t,u,v,np.hypot(u,v),np.rad2deg(np.arctan2(-u,-v))%360,p,p-snow,snow,w,
               inner,100*inner/max(p,.001),re,ev,sur,flat,p-flat,up,B,fu,fv,np.hypot(fu,fv)]]
header='T_C u_east v_north net_ms from_deg P_mm rain_mm snow_we_mm vapor_mm inner_mm inner_pct recycled_mm E_mm surplus_land_mm no_slope_mm slope_delta_mm rise_m barrier_m flux_east flux_north net_flux'
annual={};regional=[]
for en,ru in regions.items():
    m=reg[en]*AREA;sel=m>0;w=m[sel];ar=w.sum()
    series={k:cube[k][:,sel]@w/ar for k in fields}
    for idx,label in periods:
        vals=combine(series,idx)
        regional.append([en,ru,round(ar),label,*vals])
        if label=='Год':annual[en]=vals
table('climate-regions','en ru area_km2 period '+header,regional)
if not regional_mix:
    (cache/'local.csv').write_bytes((D/'climate-regions.csv').read_bytes())
elif (cache/'local.csv').exists():
    old={(s[0],s[3]):s for s in read(cache/'local.csv')}
    diff=[]
    for line in regional:
        alt=old[(line[0],line[3])]
        res=[*line[:4]]
        for index in (9,14,4):
            res.extend([line[index],alt[index],round(line[index]-float(alt[index]),3)])
        diff.append(res)
    table('climate-sensitivity','en ru area_km2 period P_mm alt_P_mm delta_mm inner_pct alt_inner_pct delta_pp T_C alt_T_C delta_T',diff)
city=[]
for row in places[::366]:
    ru,en=row[:2];x=float(row[3]);y=float(row[2]);i,j=cell(x,y)
    payload['cities'].append([ru,x,y])
    series={k:cube[k][:,i,j] for k in fields}
    for idx,label in periods:city.append([ru,en,x,y,round(land[i,j],3),label,*combine(series,idx)])
table('climate-cities','ru en lon lat land_fraction period '+header,city)
ref=read(D.parent/'toril-faerun-climate.csv')
comp=[]
for line,en,status in zip(ref,['Mistledale','Cormanthor','Stonelands+','Farsea Marshes','Marsh of Tun','Vast Swamp','Thar','Anauroch','High Ice'],
                          ['proxy','forest','regional','marsh','marsh','marsh','no_P','sand','no_P']):
    if not line[7]:continue
    target=int(line[7]);calc=annual[en][5]
    comp.append([en,line[0],target,calc,round(calc-target,2),round(100*(calc/target-1),1),status,line[-1]])
table('climate-checks','en region ref_mm model_mm delta_mm bias_pct constraint url',comp)
fetch=read(D/'inner-sea-fetch.csv')
rays=[]
for ii in range(0,len(fetch),8):
    group=fetch[ii:ii+8];ru,x,y=group[0][:3];i,j=cell(float(x),float(y))
    payload['spots'].append([ru,float(x),float(y)])
    for m,month in enumerate(months):
        u,v=cube['u'][m,i,j],cube['v'][m,i,j]
        a=float(np.rad2deg(np.arctan2(-u,-v))%360)
        ray=group[int(a/45+.5)%8]
        rays.append([ru,x,y,month,round(a,2),ray[3],ray[7],round(cube['inner'][m,i,j],2),round(cube['p'][m,i,j],2)])
table('climate-inner-sea','name lon lat month wind_from_deg nearest fetch_km inner_mm P_mm',rays)
# Aggregate fine land pixels by their immediate receiver and outlet, then apply lake edges.
def drainage():
    rec=tf.imread(D/'receivers.tif').ravel()
    ids=np.flatnonzero(rec).astype('i4')
    row=ids//10000;col=ids%10000
    cell_id=(row//10)*W+col//10
    area=2*R*(dy/10)*np.sin(np.deg2rad(step/20))*np.sin((row+.5)*np.deg2rad(step/10))
    # Collapse repeated (waterbody, climate cell) pairs.
    def weights(code):
        unique,inv=np.unique(code.astype('i8')*(W*H)+cell_id,return_inverse=True)
        weight=np.bincount(inv,weights=area)
        return unique//(W*H),unique%(W*H),weight
    rid,flat,w=weights(rec[ids])
    meta={int(r[0]):r for r in read(D/'watersheds.csv')}
    sequence={}
    for a in meta:
        b=a;sequence[a]=[]
        while meta[b][7]:
            b=int(meta[b][7]);sequence[a].append(b)
    def summed(a):
        raw=np.bincount(rid,weights=w*a.ravel()[flat],minlength=256)
        total=raw.copy()
        for code,seq in sequence.items():
            for b in seq:total[b]+=raw[code]
        return total
    areas=summed(np.ones((H,W)))
    for a,r in meta.items():assert abs(areas[a]-float(r[4]))<.01
    totals={k:np.stack([summed(v) for v in cube[k]]) for k in ['p','snow','yield_mm','inner']}
    rows=[]
    for a in sorted(meta):
        if areas[a]<=0:continue
        for idx,label in periods:
            d=days[idx].sum()
            p,s,b,i=[v[idx,a].sum()/areas[a] for v in totals.values()]
            rows.append([a,meta[a][1],label,round(areas[a]),round(p,2),round(s,2),round(i,2),round(b,2),
                         round(b*areas[a]*1e-6,3),round(b*areas[a]/(86.4*d),2)])
    table('climate-basins','id region period area_km2 P_mm snow_we_mm inner_mm surplus_mm surplus_km3 potential_m3s',rows)
drainage()

def encode(k):
    a=cube[k]
    if k in ('p','snow','flat','inner','land','yield_mm'):return np.clip(np.rint(a/.1),0,65535).astype('<u2')
    if k in ('u','v'):return np.clip(np.rint(a*10)+128,0,255).astype('u1')
    if k in ('uw','vw'):return np.clip(np.rint(a)+128,0,255).astype('u1')
    if k=='temp':return np.clip(np.rint(a*2)+150,0,255).astype('u1')
    if k=='w':return np.clip(np.rint(a*1.5),0,255).astype('u1')
    return np.clip(np.rint(32*np.log1p(a)),0,255).astype('u1')
for k in ['temp','u','v','p','snow','w','inner','land','yield_mm','flat','uw','vw']:
    payload['fields'][k]=pack(encode(k))
payload.update(mask=pack(np.rint(100*land).astype('u1')),height=pack(elev.astype('<i2')),
               marks=pack(np.rint(100*sea).astype('u1')))
def publish():
    s=json.dumps(payload,ensure_ascii=False,separators=(',',':'))
    (cache/'data.json').write_text(s,encoding='utf8')
    template=(D/'atmosphere.in.html').read_text(encoding='utf-8')
    (OUT/'atmosphere.html').write_text(template.replace('__DATA__',s),encoding='utf-8')
    print('Atlas MB',round(len(s)/1e6,2),flush=True)
publish()

