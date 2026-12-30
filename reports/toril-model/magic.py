"""Build the magic register, support masks and viewer after magic_thay.py."""
import json,csv,sqlite3,sys
import shapely as sh
import numpy as np, tifffile as tf
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
from zones import days,csvread,packed
from magic_thay import out,D,table
cache,src=map(__import__('pathlib').Path,sys.argv[1:3])
db=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
with (D/'magic-sources.txt').open(encoding='utf-8-sig') as file:
    rows=list(csv.DictReader(file,delimiter='|'))
def geo(name,pt=False):
    layer='points' if pt else 'polygons'
    found=list(db.execute(f"select geog,feature_class from [core.{layer}_v] where layer_id like 'srf_%' and name_en=?",(name,)))
    found=[g for g,k in found if not (name=='Anauroch' and k=='Mountains')]
    assert len(found)==1,(name,len(found))
    b=found[0]
    g=sh.from_wkb(b[8+[0,32,48,48,64][(b[3]>>1)&7]:])
    return g.centroid if pt else sh.make_valid(g)
def raster(g):
    img=Image.new('L',(10000,5000));dr=ImageDraw.Draw(img)
    def proj(r):return [((x+180)/.036,(90-y)/.036) for x,y in r.coords]
    for q in sh.get_parts(g):
        if q.geom_type!='Polygon':continue
        dr.polygon(proj(q.exterior),fill=1)
        for ring in q.interiors:dr.polygon(proj(ring),fill=0)
    return np.asarray(img)>0
def sub(m):return m.reshape(500,10,1000,10).mean((1,3))
water=np.load(cache/'water.npy',mmap_mode='r')
land=water==0
dry=sub(land)
flags=np.zeros((500,1000),'u2')
masks={}
terms={'plateau':1,'rim':2,'ice':4,'high':8,'calim':16,'anauroch':32,'island':64,'moon':128,'worm':512,'cormyr':1024,'horns':2048}
# The point flag is an index of local observations only, not their area of effect.
point_flags={'evereska','drannor','glaurach','never','silver','wood','ash','west'}
features=[];locations=[]
for row in rows:
    key=row['id'];name=row['feature'];shape=None;pt=name.startswith('@')
    row['mask']=terms.get(key,256 if key in point_flags else 0)
    row['lon']=row['lat']=''
    row['geom']='нет'
    if name!='-':
        g=geo(name.lstrip('@'),pt)
        if key=='plateau':
            g=g.intersection(geo('Thay')).difference(geo('Thaymount').union(geo('Surmarsh')))
        if key=='anauroch':g=g.difference(geo('High Ice'))
        shape=json.loads(sh.to_geojson(g))
        x,y=sh.get_coordinates(g.representative_point())[0]
        row['lon']=round(x,5);row['lat']=round(y,5)
        row['geom']='точка' if pt else 'контур'
        small=json.loads(sh.to_geojson(sh.simplify(g,.028)))
        locations.append([key,small])
        if row['mask']==256:
            flags[int((90-y)/.36),int((x+180)/.36)]|=256
        elif row['mask']:
            m=raster(g)&land
            if key=='plateau':
                m=raster(geo('Thayan Plateau'))&raster(geo('Thay'))&~raster(geo('Thaymount'))&~raster(geo('Surmarsh'))&land
            if key=='anauroch':m=raster(geo('Anauroch'))&~raster(geo('High Ice'))&land
            masks[key]=sub(m)
            flags[masks[key]>0]|=row['mask']
    features.append(dict(type='Feature',properties=row,geometry=shape))
assert np.allclose(masks['plateau'][101:241,304:444],np.load(cache/'study'/'magic_masks.npz')['Test area'])
(out/'sites.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=features),ensure_ascii=False),encoding='utf8')
table('sites',' '.join(rows[0].keys()),[list(r.values()) for r in rows])
with tf.TiffFile(D/'east-v2'/'atmos-01.tif') as f:
    tg=f.pages[0].tags
    tags=[(i,tg[i].dtype,tg[i].count,tg[i].value,False) for i in [33550,33922,34735,34736,34737]]
tf.imwrite(out/'flags.tif',flags,metadata=None,description='Toril 1372 magic review bits (see README). Zero = unflagged, not evidence of absence.',compression='deflate',extratags=tags)
tf.imwrite(out/'cover.tif',np.rint(100*np.stack([masks[k] for k in terms])).astype('u1'),metadata=None,description='Coverage, percent of grid cell, bits 1 2 4 8 16 32 64 128 512 1024 2048',planarconfig='separate',photometric='minisblack',compression='deflate',extratags=tags)
print('Bands',list(terms),flush=True)
# Area-weighted V2 diagnostics. Disable the explicit temperature terms in isolation, not terrain.
base=np.load(cache/'static.npz')
current=base['current']
Y=90-(np.arange(500)+.5)*.36
lat=np.deg2rad(Y[:,None])
area=(7140**2*np.deg2rad(.36)*-np.diff(np.sin(np.deg2rad(np.linspace(90,-90,501)))))[:,None]
sun=np.deg2rad([float(row[7]) for row in csvread('sun.csv')[:366]])
a=np.sin(lat)*np.sin(sun);b=np.cos(lat)*np.cos(sun)
sunset=np.arccos(np.clip(-a/b,-1,1))
solar=np.maximum(0,(a*sunset+b*np.sin(sunset))/np.pi)
diffwater=gaussian_filter(current.astype(float),4,mode=['nearest','wrap'])*dry
diffice=-6*base['ice']*dry
high=-4.8*np.load(cache/'regions.npz')['High Ice']*dry
tm=[];cur=[];prec=[];snow=[]
for m in range(12):
    with np.load(cache/'east-v2'/f'm{m}.npz') as f:
        tm.append(f['temp']);prec.append(f['p']);snow.append(f['snow'])
    dates=days[:m].sum()+np.arange(days[m])
    sea=28-54*np.abs(np.sin(lat))**2.95+29*(solar[:,dates-55].mean(axis=1,keepdims=True)-solar.mean(axis=1,keepdims=True))
    C=np.sin(sun[dates-27]).mean()/np.sin(np.deg2rad(28+53/60))
    lon=-180+(np.arange(1000)+.5)*.36
    cool=8.5*np.exp(-1*(((lon+55)/9)**2+((Y[:,None]-38)/3.3)**2))*((1-C)/2)**2
    def st(x):return np.maximum(-2,np.maximum(-2,x)-cool)
    cur.append(diffwater+(1-dry)*(st(sea+current)-st(sea)))
tm,cur,prec,snow=map(np.stack,[tm,cur,prec,snow])
# Compare spring V2 with the narrative evidence without substituting an invented rainfall.
event=[]
city=next(s for s in rows if s['id']=='west')
probe=np.zeros_like(dry)
probe[int((90-city['lat'])/.36),int((180+city['lon'])/.36)]=1
plain=sub(raster(geo('Cormyr'))&~raster(geo('Storm Horn Mountains'))&land)
northhorn=sub(raster(geo('Storm Horn Mountains').intersection(sh.box(-180,38,180,90)))&land)
db.close()
for m in range(2,6):
    with np.load(cache/'east-v2'/f'm{m}.npz') as f:
        fields=[f[k] for k in ['temp','u','v','p','inner','yield_mm']]
        for key,part in [('high',masks['high']),('west',probe),('cormyr',plain),('horns',northhorn)]:
            w=area*part
            event.append([key,m+1,*[round(float((v*w).sum()/w.sum()),3) for v in fields]])
table('spring','id month T_C east_ms north_ms P_mm Inner_mm net_mm',event)
diag=[]
for key in masks:
    w=masks[key]*area
    def avg(a):return round(float((w*a).sum()/w.sum()),3)
    for period,ix in [('Зима',[11,0,1]),('Лето',[5,6,7]),('Год',list(range(12)))]:
        vals=[avg(np.average(v[ix],axis=0,weights=days[ix])) for v in [tm,cur]]
        diag.append([key,period,round(w.sum()),*vals,avg(diffice),avg(high),avg(prec[ix].sum(0)),avg(snow[ix].sum(0))])
table('diagnostics','id period km2 T_C current_C ice_C high_C P_mm snow_we_mm',diag)
# The only thermal current diagnostic reported is in the western islands, outside the inland-sea correction.
q=tf.imread(out/'thay.tif').reshape(4,5,138,138)
anomaly=np.rint(q[:,1]-q[0,1]).astype('<i2')
with (out/'thay.csv').open(encoding='utf-8-sig') as f:metrics=[r for r in csv.DictReader(f,delimiter=';') if r['period']=='Год']
ocean=json.loads((D/'currents.geojson').read_text(encoding='utf-8-sig'))['features']
branches=[(v['properties']['thermal'],v['geometry']['coordinates']) for v in ocean if v['geometry'] and v['properties'].get('thermal') in ['тёплое','холодное']]
z=np.stack([dry*100,np.average(tm[[11,0,1]],axis=0,weights=days[[11,0,1]])*10,prec.sum(0),flags])
payload=dict(sites=rows,shapes=locations,diag=diag,metrics=metrics,event=event,currents=branches,grid=packed(np.rint(z).astype('<i2')),delta=packed(anomaly))
template=(D/'magic.in.html').read_text(encoding='utf-8-sig')
(out/'index.html').write_text(template.replace('__DATA__',json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')

