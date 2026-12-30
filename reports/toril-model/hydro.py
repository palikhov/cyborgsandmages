"""Toril 1372. Rebuild hydrology and orographic diagnostics from the pinned GIS ZIP and calibrated DEMs."""
from pathlib import Path
from collections import defaultdict
from tempfile import TemporaryDirectory
import csv, sys, sqlite3, hashlib, zipfile, ctypes as ct, heapq, json, base64, zlib
import numpy as np
from PIL import Image,ImageDraw
import shapely as sh
import tifffile as tf
D=Path(__file__).resolve().parent
src,library=map(Path,sys.argv[1:3])
lib=ct.CDLL(str(library.resolve()))
tmp=TemporaryDirectory()
if src.suffix=='.zip':
    assert hashlib.sha256(src.read_bytes()).hexdigest()=='97de96ff014fe37b48206a7835a2d1af10e991442659f73118c69c99a909846d'
    with zipfile.ZipFile(src) as arc:
        src=Path(tmp.name)/'gis.gpkg'
        src.write_bytes(arc.read(next(s for s in arc.namelist() if s.endswith('toril_gis_layers.gpkg'))))
db=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
H,W=5000,10000
R=7140
step=np.deg2rad(.036)
lat=np.pi/2-(np.arange(H)+.5)*step
width=np.cos(lat)
diag=np.hypot(1,width)
area=2*R**2*step*np.sin(step/2)*width
def grid(dtype):return np.zeros(H*W,dtype)
def call(func,*args):
    assert all(type(v)==int or v.flags.c_contiguous for v in args)
    return func(*(ct.c_void_p(v.ctypes.data) if type(v)!=int else v for v in args))
def table(name,head,rows):
    with (D/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.writer(f,delimiter=';');wr.writerow(head.split());wr.writerows(rows)
def packed(a):return base64.b64encode(zlib.compress(a.tobytes(),5)).decode()
def xy(p):return [round((p%W+.5)*.036-180,3),round(90-(p//W+.5)*.036,3)]
def feats(layer):
    tab='linestrings' if layer=='rivers_ln' else 'polygons'
    for en,ru,g,k in db.execute(f"select name_en,name_ru,geog,feature_rank from [core.{tab}_v] where layer_id=? and feature_class!='Floating Ice'",('srf_nat_'+layer,)):
        yield en,ru,sh.from_wkb(g[8+[0,32,48,48,64][(g[3]>>1)&7]:]),k
def raster(img,g,n):
    draw=ImageDraw.Draw(img)
    for part in g.geoms:
        for ring,val in [(part.exterior,n)]+[(s,0) for s in part.interiors]:
            draw.polygon([((x+180)/.036,(90-y)/.036) for x,y in ring.coords],fill=val)
def make_water():
    lakes=list(feats('lakes_pg'));sea=list(feats('ocean_pg'))
    assert len(lakes)==152 and lakes[38][0]=='Sea of Fallen Stars' and lakes[98][0]=='Moonsea'
    mask=Image.new('L',(W,H));regions=Image.new('L',(W,H),255)
    meta={255:['Прочий океан','Other ocean']}
    for idx,(en,ru,g,_) in sorted(enumerate(sea,153),key=lambda it:-it[1][2].area):
        raster(regions,g,idx);meta[idx]=[ru or en,en]
    for _,_,g,_ in feats('land_pg'):raster(mask,g,1)
    for idx,(en,ru,g,_) in enumerate(lakes,1):
        raster(mask,g,2);raster(regions,g,idx)
        meta[idx]=[ru or en,en] if en and en!='unnamed' else [f'Водоём № {idx}','unnamed']
    for _,_,g,_ in feats('lake_islands_pg'):raster(mask,g,1)
    w=np.asarray(regions).flatten();m=np.asarray(mask).ravel()
    w[(w==0)|((m==0)&(w<=152))]=255;w[m==1]=0
    assert (m==1).sum()==10767401 and np.all((w[m==2]>0)&(w[m==2]<=152))
    assert w.reshape(H,W)[[0,-1]].all() and w.reshape(H,W)[:,[0,-1]].all()
    return w,meta
water,meta=make_water()
land=np.where(water==0)[0].astype('i4')
mass=area[land//W].sum()
print('Land km2',mass,flush=True)
with tf.TiffFile(D/'toril-1372.tif') as srcfile:
    t=srcfile.pages[0].tags
    tags=[(k,t[k].dtype, t[k].count,t[k].value,False) for k in (33550,33922,34735,34736,34737)]
def save(name,v,desc,nodata=0):
    kw=tags+[(42113,'s',0,str(nodata),False)]
    tf.imwrite(D/(name+'.tif'),v.reshape(H,W),metadata=None,description=desc,extratags=kw,
               tile=(256,256),compression='deflate',compressionargs={'level':5})
def dem(name):
    z=np.asarray(Image.open(D/(name+'.tif')),dtype='i2').flatten()
    z[z==-32768]=1
    return z
z=dem('toril-1372')
def pixels(line):
    v=sh.get_coordinates(sh.segmentize(line,.008))
    c=((v-[-180,90])/[.036,-.036]).astype(int)
    a=(c[:,1]*W+c[:,0]).tolist()
    return [a[0]]+[q for p,q in zip(a,a[1:]) if q!=p]
adj=[1,W+1,W,W-1,-1,-W-1,-W,-W+1]
def guides():
    rev=defaultdict(set);track=set();seeds={};lines=[];hidden=set()
    for idx,(en,ru,g,rank) in enumerate(feats('rivers_ln'),1):
        for part,line in enumerate(g.geoms,1):
            cells=pixels(line)
            if en=='River Shaar':
                # Proxy for the subterranean reach up to the first nonnegative elevation.
                cut=next(i for i,p in enumerate(cells) if z[p]>=0 and not water[p])
                hidden.update(cells[:cut]);cells=cells[cut:]
            dry=[p for p in cells if not water[p]]
            lines.append((idx,part,en,ru,dry,cells))
            track.update(dry)
            for p,q in zip(cells,cells[1:]):
                assert q-p in adj
                if not water[p]:
                    if water[q]:seeds[p]=q
                    else:rev[q].add(p)
            p=cells[-1]
            if not water[p]:
                for j in [1,-1,W,-W,W-1,W+1,-W-1,-W+1]:
                    if water[p+j]:seeds[p]=p+j;break
    # Dijkstra on the river network. Adjacent lines may meet one cell off.
    parent={};pq=[(0,p,int(q)) for p,q in seeds.items()];heapq.heapify(pq)
    while pq:
        cost,p,q=heapq.heappop(pq)
        if p in parent:continue
        parent[p]=q
        for off in adj:
            r=p+off
            if r in track and r not in parent:
                penalty=1 if r in rev[p] else 25 if p in rev[r] else 12
                heapq.heappush(pq,(cost+penalty,r,p))
    guide=grid('u1')
    guide[list(track)]=2;guide[list(hidden)]=3;guide[list(parent)]=1
    print('Guide types',np.bincount(guide),flush=True)
    return guide,lines,parent
guide,lines,fixed=guides()
def run(h,lock=True):
    parent=grid('i4');order=np.zeros(len(land),'i4');n=0
    if lock:
        n=len(fixed);order[:n]=list(fixed);parent[order[:n]]=list(fixed.values())
    mouth=grid('i4');recv=grid('u1');acc=grid('f8');d8=grid('u1');fill=grid('i2')
    assert h.dtype==np.int16 and h.size==H*W and area.dtype==np.float64
    count=call(lib.route,water,h,parent,order,n,width,diag,area,np.empty(len(land)+1,'i4'),
               grid('f8'),mouth,recv,acc,d8,fill)
    assert count==len(land),count
    outlets=land[mouth[land]==land+1]
    assert abs(acc[outlets].sum()-mass)<.001
    print('Outlets',len(outlets),'filled',np.count_nonzero(fill),'max',fill.max(),flush=True)
    return recv,mouth,acc,d8,fill,outlets,parent
recv,mouth,acc,d8,fill,outlets,parent=run(z)

# Alternate routing and response of first-waterbody catchments.
raw,rm=run(z,False)[:2]
alt,am=run(dem('toril-1372-extended'))[:2]
risk=(raw!=recv).astype("u1")+2*(alt!=recv).astype("u1")
risk+=4*(rm!=mouth).astype('u1')+8*(am!=mouth).astype('u1')
del rm,am
risk[water!=0]=255
assert risk.dtype==np.uint8
def groups(labels):
    return np.bincount(labels[land],weights=area[land//W],minlength=256)
def km(mask):return float(area[land[mask[land]]//W].sum())
local=groups(recv);plain=groups(raw);other=groups(alt)
del raw,alt
# Water transfers are explicit. Each entry discharges at the first dry pixel of a line.
# Keys are receiver ids, values are stable indices in the pinned file and destination checks.
links={99:(1069,39),21:(810,39),65:(1067,39),140:(1113,39),151:(653,140),
       49:(778,42),42:(700,39),46:(413,39),116:(652,46),149:(34,39),
       23:(19,106),106:(317,175),35:(601,12),85:(109,39),92:(278,151),
       80:(687,155),94:(513,36)}
starts={}
for a,(i,b) in links.items():
    p=next(dry[0] for idx,part,en,ru,dry,cells in lines if idx==i and dry and recv[dry[0]]==b)
    starts[a]=int(p)
joint=local.copy()
extra=defaultdict(float)
for a in links:
    b=a;seen=set()
    while b in links:
        assert b not in seen
        seen.add(b);p=starts[b];b=links[b][1]
        joint[b]+=local[a]
        while not water[p]:
            extra[int(p)]+=local[a];p=parent[p]
assert abs(sum(joint[i] for i in meta if i not in links)-mass)<.01
def Q(x,mm=300):return round(x*mm*1000/31557600,2)
def total(p):return acc[p]+extra.get(int(p),0.)
table('watersheds','id ru en direct_km2 connected_km2 direct_no_guides_km2 direct_extended_km2 to_id line_id first_land_id Q100_m3s Q300_m3s Q500_m3s',
      ([a,*meta[a],*map(lambda t:round(t[a],2),(local,joint,plain,other)),links.get(a,('',''))[1],links.get(a,('',''))[0],
        starts[a]+1 if a in starts else '',*[Q(joint[a],v) for v in (100,300,500)]] for a in sorted(meta)))
stats={'land_km2':mass,'land_cells':len(land),'outlets':len(outlets),'guide_counts':np.bincount(guide).tolist()[1:],
       'changed_no_rivers_km2':km((risk&1)>0),'changed_extended_km2':km((risk&2)>0),
       'changed_mouth_no_guides_km2':km((risk&4)>0),'changed_mouth_extended_km2':km((risk&8)>0),
       'raised_cells':int(np.count_nonzero(fill)),'raised_max_m':int(fill.max()),'raised_over_100m':int(np.sum(fill>100)),
       'locked_uphill':int(sum(z[q]>z[p] for p,q in fixed.items() if not water[q])),
       'locked_uphill_over_100m':int(sum(z[q]>int(z[p])+100 for p,q in fixed.items() if not water[q]))}
print('Summary',stats,flush=True)
(D/'hydro.json').write_text(json.dumps(stats,indent=2))
riverrows=[];names={};places=[]
for idx,part,en,ru,dry,cells in lines:
    if not dry:
        riverrows.append([idx,part,en,ru,0]);continue
    p=int(dry[-1]);a=int(recv[p]);m=int(mouth[p])-1
    if en and en!='unnamed':
        if m==p or m not in names:names[m]=ru or en
        places.append([ru or en,en,p,idx])
    riverrows.append([idx,part,en,ru,len(dry),int(np.sum(guide[dry]==1)),len(np.unique(mouth[dry])),p+1,*xy(p),a,m+1,
                      round(acc[p],2),round(total(p),2),*[Q(total(p),v) for v in (100,300,500)]])
table('rivers','id part en ru land_px locked_px outlets last_land_id lon lat receiver mouth_id local_km2 connected_km2 Q100_m3s Q300_m3s Q500_m3s',riverrows)
table('mouths','id lon lat receiver local_km2 connected_km2 Q100_m3s Q300_m3s Q500_m3s',
      ([int(p)+1,*xy(int(p)),int(recv[p]),round(acc[p],2),round(total(p),2),*[Q(total(p),v) for v in (100,300,500)]] for p in outlets[np.argsort(-acc[outlets])] if total(p)>=1000))
save('basins',mouth,'Last land pixel id (row * 10000 + col + 1)')
save('receivers',recv,'First waterbody id / watersheds.csv')
save('direction',d8,'D8 powers of two clockwise from east')
save('contributing',acc.astype('f4'),'Local upstream land area in km2, including current cell, stops at first water')
for p,value in extra.items():acc[p]+=value
save('connected',acc.astype('f4'),'Upstream land km2 including selected water transfers')
save('flow-sensitivity',risk,'Receiver change bits 1 = no guides, 2 = extended DEM; 4,8 same for mouth',255)
save('river-guides',guide,'1 fixed, 2 unforced, 3 underground proxy')
fill[water!=0]=-32768
save('fill-depth',fill,'Temporary rise in routing level, metres, excluding guides',-32768)
print('Raster files saved',flush=True)
def reduce2(v):
    return v.reshape(H//2,2,W//2,2).max(axis=(1,3))
# Coarse stream intensity; on-click queries use the full grid.
log=grid('u1')
log[land]=np.clip(np.log10(np.maximum(acc[land].astype('f4'),100)/100)*40,0,255).astype('u1')
# Use full-resolution routing in the viewer. 2x2 visual summaries for wind.
data={'recv':packed(recv),'mouth':packed(mouth),'water':packed(water),'d8':packed(d8),'guide':packed(guide),'risk':packed(risk),
      'river':packed(log),'names':meta,'places':places,'local':local.tolist(),'joint':joint.tolist(),
      'starts':starts,'links':links,'wind':[]}
del log,d8,acc,recv,mouth,parent,fill,risk

# Air arriving from each of eight compass bearings.
def offsets(deg):
    az=np.deg2rad(deg)
    phi=lat[:,None]
    s=np.arange(1,51)[None,:]*5/R
    f=np.arcsin(np.sin(phi)*np.cos(s)+np.cos(phi)*np.sin(s)*np.cos(az))
    dl=np.arctan2(np.sin(az)*np.sin(s)*np.cos(phi),np.cos(s)-np.sin(phi)*np.sin(f))
    return np.rint(dl/step).astype('i4'),np.clip(np.floor((np.pi/2-f)/step),0,H-1).astype('i4')
areas={}
for layer in ['land_regions_pg']:
    for en,ru,g,rank in feats(layer):
        if en in ['Sword Mountains','Toadsquat Mountains','Storm Horn Mountains','Thunderpeaks','Cloud Peaks','Gnollwatch Mountains',
                  'Nathaghal - the North Wall','Lhairghual - the West Wall','Muaroghal - the East Wall','Dustwall Mountains']:
            img=Image.new('L',(W,H));raster(img,g,1)
            ids=np.where(np.asarray(img).ravel())[0]
            areas[en]=ids[water[ids]==0]
db.close()
rows=[]
z[water>152]=0
# Surface of interior water is approximated by its median DEM level.
zz=dem('toril-1372')
for a in range(1,153):
    idx=np.where(water==a)[0]
    if len(idx):z[idx]=int(np.median(zz[idx]))
del zz
data["z"]=packed(z)
for k,wind in enumerate(['N','NE','E','SE','S','SW','W','NW']):
    dx,y=offsets(k*45)
    up=grid('i2');lee=grid('i2')
    lib.wind.restype=None
    assert z.dtype==np.int16 and dx.dtype==y.dtype==np.int32
    call(lib.wind,water,z,dx,y,up,lee)
    test=land[::239];u=test//W
    profile=z[y[u]*W+(test[:,None]%W+dx[u])%W]
    assert np.array_equal(up[test],np.maximum(0,z[test]-profile[:,:10].min(axis=1)))
    assert np.array_equal(lee[test],np.maximum(0,profile.max(axis=1)-z[test]))
    bx,by=offsets((k*45+180)%360)
    for en,ids in areas.items():
        i=ids//W
        down=np.unique(by[i,15]*W+(ids%W+bx[i,15])%W)
        down=down[water[down]==0]
        if not len(down):continue
        frac=lambda a,b:round(100*np.sum(area[a[b]//W])/np.sum(area[a//W]),2)
        rows.append([en,wind,len(ids),int(z[ids].max()),int(np.percentile(up[ids],90)),frac(ids,up[ids]>=500),
                     len(down),int(np.median(lee[down])),frac(down,lee[down]>=500),frac(down,lee[down]>=1500)])
    def bins(v):
        return np.searchsorted([100,250,500,1000,1500,2500,4000],reduce2(v),side='right').astype('u1')
    data['wind'].append(packed(bins(up)+8*bins(lee)))
    up[water!=0]=-32768;lee[water!=0]=-32768
    tf.imwrite(D/f'wind-{wind}.tif',np.stack([up,lee]).reshape(2,H,W),planarconfig='separate',photometric='minisblack',
               metadata=None,description='Wind FROM '+wind+'; 1 rise (50 km); 2 shelter (250 km); both metres',
               tile=(256,256),compression='deflate',compressionargs={'level':4},
               extratags=tags+[(42113,'s',0,'-32768',False)])
    print(wind,flush=True)
table('barriers','region wind_from n height_max_m lift_p90_m area_lift500_pct n_down80 lee80_median_m area_lee500_pct area_lee1500_pct',rows)
def publish(data):
    assert len(data['wind'])==8
    html=(D/'hydro.in.html').read_text(encoding='utf-8')
    (D/'hydro.html').write_text(html.replace('__PAYLOAD__',json.dumps(data,ensure_ascii=False,separators=(',',':'))),encoding='utf-8')
publish(data)

