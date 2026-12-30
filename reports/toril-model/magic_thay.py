"""A bounded, water-conserving weather-control experiment. V2 supplies boundary conditions."""
from pathlib import Path
import ctypes as ct,csv,sys,sqlite3
import numpy as np,shapely as sh
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
import tifffile as tf
from east_flux import X,Y,box,cos,area,dy,step,faces,transport
from zones import days,koppen,agri,csvread
from concurrent.futures import ThreadPoolExecutor
D=Path(__file__).resolve().parent
out=D/'magic'
out.mkdir(exist_ok=True)
def table(name,head,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';');w.writerow(head.split());w.writerows(rows)
S=np.s_[1:-1,1:-1]
# Context regions are not spell boundaries.
def masks(src,land):
    db=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
    wanted=['Thayan Plateau','Thaymount','Thay','Thesk','Surmarsh','Priador','Great Dale','Rashemen','Aglarond','Chondath','Impiltur','Unther','Thesk Mountains','Forest of Lethyr']
    result={}
    for en,blob in db.execute("select name_en,geog from [core.polygons_v] where layer_id like 'srf_%' and name_en in "+str(tuple(wanted))):
        g=sh.from_wkb(blob[8+[0,32,48,48,64][(blob[3]>>1)&7]:])
        im=Image.new('L',land.shape[::-1]);dr=ImageDraw.Draw(im)
        def xy(r):return [((x+180)/.036-3040,(90-y)/.036-1010) for x,y in r.coords]
        for part in g.geoms:
            dr.polygon(xy(part.exterior),fill=1)
            for r in part.interiors:dr.polygon(xy(r),fill=0)
        result[en]=np.asarray(im).astype(bool)&land
    db.close()
    result['Test area']=result['Thayan Plateau']&result['Thay']&~(result['Thaymount']|result['Surmarsh'])
    res={k:v.reshape(140,10,140,10).mean((1,3)) for k,v in result.items()}
    for k,x,y in [('Eltabbar',-36.01,35.26),('Tyraturos',-36.9,33.41),('Pyarados',-35.15,33.21),('Tammar',-39.66,38.10)]:
        a=np.zeros_like(res['Thay']);a[int((53.64-y)/.36),int((x+70.56)/.36)]=1
        res[k]=a
    return res
def solve(lib,z,prev,m,level,mask):
    # Reconstruct the V2 operator in the same window as the V2 sensitivity runs.
    u,v,d,gain=transport(X,Y,m,z['u'],z['v'],z['steppe'],z['sea'])
    k=z['k']*gain
    L=mask['Test area']
    rim=gaussian_filter(mask['Surmarsh'],1.35)
    rim=rim/rim.max()
    # Assumed heat and convergence contrast. No new moisture source.
    cold=.5+.5*np.cos(m*np.pi/6)
    active=level*L
    t=z['T']+active*(4*cold-1.5*(1-cold))
    delta=gaussian_filter(L,3.2)
    u=u+level*np.gradient(delta,axis=1)*10
    v=v-level*np.gradient(delta,axis=0)*10
    k=k*np.exp(.75*active+.95*level*rim)
    cap=z['cap']*np.exp(.056*gaussian_filter(t-z['T'],3))
    pet=np.minimum(7,.45+4.7*np.exp(.055*(t-26)))*z['land']
    loss=1-z['land']*z['recycle']
    de,dn=faces(d)
    dx=dy*np.cos(np.deg2rad(Y+step/2))
    a=(u+np.roll(u,-1,axis=1))*43.2
    b=(v+np.roll(v,1,axis=0))*43.2
    e=(np.maximum(0,a)+de)*dy
    w=(np.maximum(0,-a)+de)*dy
    n=(np.maximum(0,b)+dn)*dx
    s=(np.maximum(0,-b)+dn)*dx
    raw=[np.roll(e,1,axis=1),w,s,np.roll(n,-1,axis=0),e+np.roll(w,1,axis=1)+n+np.roll(s,-1,axis=0)]
    f=np.stack([a/area for a in raw]+[k,k,loss],axis=-1)[S].copy()
    F=np.repeat(z['E'][S][:,:,None],4,axis=2)
    F[:,:,1]=(z['E']*z['sea']/np.maximum(1-z['land'],.01))[S]
    r=prev['w'].astype(float)
    q0=np.repeat(r[:,:,None],4,axis=2)
    q0[:,:,1]=prev['inner']*r/np.maximum(prev['p'],1e-9)
    q0[:,:,2]=(prev['p']-prev['land'])*r/np.maximum(prev['p'],1e-9)
    # Add direction-specific inflow from the fixed exterior, remove wraparound.
    for j,(dst,edge) in enumerate([(np.s_[:,0],np.s_[1:-1,0]),(np.s_[:,-1],np.s_[1:-1,-1]),(np.s_[0,:],np.s_[0,1:-1]),(np.s_[-1,:],np.s_[-1,1:-1])]):
        F[dst]+=f[dst][...,j,None]*q0[edge]
        f[dst][...,j]=0
    q=q0[S].copy()
    arrays=[f,F,q,cap[S].copy(),loss[S].copy(),pet[S].copy()]
    assert all(a.flags.c_contiguous and a.dtype==np.float64 for a in arrays)
    steps=lib.solve(*q.shape[:2],*(ct.c_void_p(a.ctypes.data) for a in arrays))
    assert steps>0
    q0[S]=q
    total,inner,wet,_=q0.transpose(2,0,1)
    p=k*total+.68*np.maximum(total-cap,0)
    rate=p/np.maximum(total,1e-20)
    re=np.minimum(p*(1-loss),pet)
    sinks=[p-re,inner*rate,wet*rate]
    assert (inner<=wet+1e-6).all() and (wet<=total+1e-6).all()
    errors=[]
    for j in range(3):
        V=q[:,:,j]
        lhs=sinks[j][S]+V*f[:,:,4]
        rhs=F[:,:,j]+sum(f[:,:,i]*np.roll(V,shift,axis=ax) for i,(shift,ax) in enumerate([(1,1),(-1,1),(1,0),(-1,0)]))
        errors.append((np.abs(lhs-rhs)*area[1:-1]).sum()/(area[1:-1]*F[:,:,j]).sum())
    assert max(errors)<.0003,errors
    if level==0:
        err=max(abs((p*days[m]-prev['p'])[S]).max(),abs((rate*inner*days[m]-prev['inner'])[S]).max())
        assert err<.02,err
    return np.stack([t,p*days[m],inner*rate*days[m],(p-wet*rate)*days[m],re*days[m]]),errors
def run(cache,dll,src):
    lib=ct.CDLL(str(dll.resolve()))
    land=np.load(cache/'water.npy',mmap_mode='r')[1010:2410,3040:4440]==0
    mask=masks(src,land)
    np.savez_compressed(cache/'study'/'magic_masks.npz',**mask)
    z=[dict(np.load(cache/'study'/f'input{m}.npz')) for m in range(12)]
    prev=[]
    for m in range(12):
        with np.load(cache/'east-v2'/f'm{m}.npz') as old:
            prev.append({k:old[k][box].copy() for k in ['w','p','land','inner']})
    sun=np.deg2rad([float(a[7]) for a in csvread('sun.csv')[:366]])
    h=24/np.pi*np.arccos(np.clip(-np.tan(np.deg2rad(Y))*np.tan(sun),-1,1))
    light=np.stack([v.mean(axis=1) for v in np.split(h,days.cumsum()[:-1],axis=1)])[:,:,None]
    results=[];checks=[];raw=[]
    for amp in [0,.5,1.,1.5]:
        with ThreadPoolExecutor(max_workers=3) as pool:
            runs=list(pool.map(lambda m:solve(lib,z[m],prev[m],m,amp,mask),range(12)))
        t,p,inside,recycle,back=np.stack([v[0] for v in runs],axis=1)
        for m,r in enumerate(runs):checks.append([amp,m+1,*r[1]])
        rounded=[np.rint(a.astype('f4')/.1)/10. for a in (t,p)]
        rounded=[np.round(a.astype(float),1) for a in rounded]
        lg=agri(*rounded,light)[0]
        k=koppen(*rounded)[0]
        mean=np.average(t,axis=0,weights=days);rain=p.sum(0)
        for key,frac in mask.items():
            w=frac*area
            assert w.sum()>0 and np.isclose(w.sum(),w[S].sum())
            def avg(a):return round(float((w*a).sum()/w.sum()),2)
            for idx,period in [(list(range(12)),'Год')]+[([m],str(m+1)) for m in range(12)]:
                row=[amp,key,period,avg(np.average(t[idx],axis=0,weights=days[idx]))]
                for field in [p,inside,recycle,back]:row.append(avg(field[idx].sum(0)))
                row+=([avg(lg),avg(100*(lg>=120)),avg(100*((k>=4)&(k<=7)))] if period=='Год' else ['']*3)
                results.append(row)
                if period=='Год' and key in ('Test area','Surmarsh','Thesk','Eltabbar','Great Dale'):print(*row,flush=True)
        raw.append(np.stack([mean,rain,inside.sum(0),lg,k]))
    table('thay','amplitude en period T_C P_mm Inner_mm land_source_mm local_re_evap_mm growing_days rain120_pct dry_B_pct',results)
    table('thay-checks','amplitude month abs_residual_total abs_residual_inner abs_residual_other_and_inner',checks)
    # Store only the diagnostic domain, not the fixed outer boundary.
    with tf.TiffFile(D/'east-v2'/'atmos-01.tif') as f:
        t=f.pages[0].tags
        tags=[(i,t[i].dtype,t[i].count,t[i].value,False) for i in [33550,34735,34736,34737]]
    r=np.stack(raw).reshape(-1,140,140)[:,1:-1,1:-1].astype('f4')
    tags.append((33922,'d',6,(0.,0.,0.,-70.2,53.28,0.),False))
    tf.imwrite(out/'thay.tif',r,metadata=None,description='A=0,0.5,1,1.5. For each: annual T, P, Inner P, season days, KG code. See README.md',extratags=tags,photometric='minisblack',planarconfig='separate',compression='deflate')
if __name__=='__main__':run(*map(Path,sys.argv[1:4]))

