"""Regional experiments for the Sea of Fallen Stars, 1372 DR."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
import sys,ctypes as ct,csv,json
from concurrent.futures import ThreadPoolExecutor
from zones import days,koppen,codes,agri
D=Path(__file__).resolve().parent
R=7140.;step=.36;dy=R*np.deg2rad(step)
box=np.s_[101:241,304:444]
X=((np.arange(1000)+.5)*step-180)[None,box[1]]
Y=(90-(np.arange(500)+.5)*step)[box[0],None]
cos=np.cos(np.deg2rad(Y))
area=2*R*dy*np.sin(np.deg2rad(step/2))*cos
def snapshot(cache,m,*a):
    keys='u v k recycle E cap pet land sea steppe T vapor p'.split()
    np.savez(cache/'study'/f'input{m}.npz',**{k:t[box] for k,t in zip(keys,a,strict=True)})
def faces(d):
    return .5*(d+np.roll(d,-1,axis=1)),.5*(d+np.roll(d,1,axis=0))
# Smooth seasonal proxy, winter=1 in Hammer, 0 in Flamerule. Velocities point downwind.
def transport(x,y,m,u,v,steppe,sea,params=None):
    d,s,h,eddy=params if params is not None else FINAL
    winter=.5+.5*np.cos(m*np.pi/6)
    def g(lon,lat,a,b):return np.exp(-((x-lon)/a)**2-((y-lat)/b)**2)
    dale=g(-42.3,38.25,2.8,2.35)
    reach=g(-49.3,29.7,4.3,3.2)
    plain=g(-50,18,8.1,6)
    east=g(-39,18.1,5.9,4.5)
    exchange=72+eddy*(240*d*g(-41,41,4,3)+255*s*g(-49,28,6,5)+295*h*(plain+1.13*east))
    u=u*(1-.36*d*dale)+d*dale*.46
    v=v+d*dale*(1.45-.35*winter)
    v=v-s*reach*(1.0+1.35*winter)
    u=u*(1-.60*s*reach)-.14*s*reach
    u=u*(1-.56*h*(plain+.18*east))
    v=v*(1-.52*h*(plain+.45*east))
    # Improve condensate retention beyond the coast.
    gain=np.exp(h*steppe*(1.25-1.39*winter)
                +d*(g(-41,41,4.7,2.7)*.97+g(-42.8,34,4.9,2.3)*.55)
                +s*(g(-47.5,26,5.6,4.7)*.76+g(-51.7,31.1,4.8,2.6)*(.79+1.75*winter))
                -sea*(d*g(-43,36,5,4.5)+s*g(-49,32,6,5))*1.38)
    if params is not None and MODE=='transport':gain=np.ones_like(u)
    return u,v,exchange,gain
MODE='joint'
FINAL=(1.2,1.15,1.,.35)

def polygons(src,land):
    import sqlite3,shapely as sh
    from PIL import Image,ImageDraw
    db=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
    wanted={'Great Dale','Impiltur','Rawlinswood','Forest of Lethyr','The Shaar','Eastern Shaar','Chondalwood','Chondath','Turmish','Chessenta','Sespech','Vilhon Reach','Thay','Aglarond','Rashemen','Sembia','Cormyr','Dalelands','The Vast','Unther','Mulhorand','Halruaa','Dambrath','Luiren','The Great Rift','Cormanthor','Anauroch','Raurin','Thesk','Lake of Steam','Chult','Faerûn','Yuir Wood','The Ride','Vast Swamp','Sword Coast'}
    out={}
    for en,ru,blob,kind in db.execute("select name_en,name_ru,geog,feature_class from [core.polygons_v] where layer_id like 'srf_%'"):
        if en not in wanted or kind in ('Gulf','Water/Coastal sea','Lake'):continue
        if en=='Chondalwood' and kind=='Region':continue
        g=sh.from_wkb(blob[8+[0,32,48,48,64][(blob[3]>>1)&7]:])
        img=Image.new('L',(10000,5000))
        def proj(r):return [((x+180)/.036,(90-y)/.036) for x,y in r.coords]
        draw=ImageDraw.Draw(img)
        for p in g.geoms:
            draw.polygon(proj(p.exterior),fill=1)
            for ring in p.interiors:draw.polygon(proj(ring),fill=0)
        mask=(np.asarray(img)>0)&land
        if not mask.any():continue
        out[en]=mask.reshape(500,10,1000,10).mean((1,3)).astype('f4')
    db.close()
    return out

def trial(lib,z,m,params):
    # Solve a regional rectangle with inflows fixed at v1 vapour. The definitive run is global.
    u,v,d,gain=transport(X,Y,m,z['u'],z['v'],z['steppe'],z['sea'],params)
    if MODE=='condensation':u,v,d=z['u'],z['v'],np.full_like(u,72.)
    de,dn=faces(d)
    dx=dy*np.cos(np.deg2rad(Y+step/2))
    a=(u+np.roll(u,-1,axis=1))*43.2
    b=(v+np.roll(v,1,axis=0))*43.2
    e=(np.maximum(0,a)+de)*dy
    w=(np.maximum(0,-a)+de)*dy
    n=(np.maximum(0,b)+dn)*dx
    s=(np.maximum(0,-b)+dn)*dx
    raw=[np.roll(e,1,axis=1),w,s,np.roll(n,-1,axis=0),(e+np.roll(w,1,axis=1)+n+np.roll(s,-1,axis=0))]
    k=z['k']*gain
    loss=1-z['land']*z['recycle']
    sel=np.s_[1:-1,1:-1]
    f=np.stack([v/area for v in raw]+[k,k,loss],axis=-1)[sel].copy()
    src=z['E'][sel].copy()
    r=z['vapor']
    for j,(dst,edge) in enumerate([(np.s_[:,0],np.s_[1:-1,0]),(np.s_[:,-1],np.s_[1:-1,-1]),(np.s_[0,:],np.s_[0,1:-1]),(np.s_[-1,:],np.s_[-1,1:-1])]):
        src[dst]+=f[dst][...,j]*r[edge]
        f[dst][...,j]=0
    F=np.repeat(src[:,:,None],4,axis=2)
    q=np.repeat(r[sel][:,:,None],4,axis=2).astype('f8')
    arrays=[f,F,q,z['cap'][sel].copy(),loss[sel].copy(),z['pet'][sel].copy()]
    assert all(t.flags.c_contiguous and t.dtype==np.float64 for t in arrays)
    steps=lib.solve(*src.shape,*(ct.c_void_p(t.ctypes.data) for t in arrays))
    assert steps>0
    v=r.copy()
    v[sel]=q[:,:,0]
    return (k*v+.68*np.maximum(v-z['cap'],0))*days[m]

def study(cache,dll,params):
    global MODE
    lib=ct.CDLL(str(dll.resolve()))
    region=dict(np.load(cache/'study'/'masks.npz'))
    z=[dict(np.load(cache/'study'/f'input{m}.npz')) for m in range(12)]
    t=np.stack([a['T'] for a in z])
    def evaluate(p):
        k,_,P,_=koppen(t,p)
        result={}
        for en,mask in region.items():
            w=mask[box]*area
            if w.sum()<=0:continue
            w/=w.sum()
            result[en]=[round(float(np.sum(w*v)),1) for v in (P,p[[11,0,1]].sum(0),p[5:8].sum(0),100*((k==4)|(k==5)),100*((k==6)|(k==7)),100*(p.min(0)<10))]
        return result
    out={}
    base=np.stack([a['p'] for a in z])
    out['base']=evaluate(base)
    for name,par in params.items():
        MODE=name
        with ThreadPoolExecutor(max_workers=3) as pool:
            p=np.stack(list(pool.map(lambda m:trial(lib,z[m],m,par),range(12))))
        np.save(cache/'study'/(name+'-trial.npy'),p)
        out[name]=evaluate(p)
        if not any(par):assert np.max(abs(p-base))<.02
        print(name,par,'Dale/Chondath/Shaar',*(out[name][key][0] for key in ('Great Dale','Chondath','The Shaar')),flush=True)
    return out
if __name__=='__main__':
    cache,dll,src=map(Path,sys.argv[1:4])
    work=cache/'study'
    if not (work/'masks.npz').exists():
        np.savez_compressed(work/'masks.npz',**polygons(src,np.load(cache/'water.npy')==0))
    params={'unchanged':[0]*4,'transport':FINAL,'condensation':FINAL,'no_dale':[0,*FINAL[1:]],
            'no_vilhon':[FINAL[0],0,*FINAL[2:]],'no_shaar':[*FINAL[:2],0,FINAL[3]],'no_exchange':[*FINAL[:3],0],
            'lower':[a*.85 for a in FINAL[:3]]+[FINAL[3]],'higher':[a*1.15 for a in FINAL[:3]]+[FINAL[3]],'final':FINAL}
    out=study(cache,dll,params)
    (work/'run.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf-8')
    with (D/'east-v2'/'trials.csv').open('w',encoding='utf-8-sig',newline='') as f:
        wr=csv.writer(f,delimiter=';')
        wr.writerow('scenario region dale vilhon shaar exchange P_mm winter_mm summer_mm BW_pct BS_pct dry_month_pct'.split())
        for name,par in params.items():
            for key in ('Great Dale','Rawlinswood','Forest of Lethyr','Chondath','Chondalwood','Turmish','The Shaar','Eastern Shaar','Thay','Sembia','Aglarond','Impiltur','Cormanthor'):
                wr.writerow([name,key,*par,*out[name][key]])

