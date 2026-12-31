"""V5 mixed-layer experiment. Conservative wet-face flux projection and heat budget."""
from v4_air import *
from scipy import sparse as sp
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import factorized
from scipy.ndimage import gaussian_filter, distance_transform_edt
import tifffile as tf
cache=root/'v5';cache.mkdir(exist_ok=True)
dest=D/'v5';dest.mkdir(exist_ok=True)
def save(name,head,rows):
    with (dest/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as fp:
        w=csv.writer(fp,delimiter=';');w.writerow(head.split());w.writerows(rows)
def sm(q,n):return gaussian_filter(q,n,mode=['nearest','wrap'])
def raster(name,z):
    with tf.TiffFile(D/'v4/B-P.tif') as src:
        t=src.pages[0].tags
        geo=[(k,t[k].dtype,t[k].count,t[k].value,False) for k in [33550,33922,34735,34736,34737]]
    tf.imwrite(dest/(name+'.tif'),np.asarray(z),metadata=None,extratags=geo,compression='deflate',photometric='minisblack',planarconfig='separate')
def solve_sea():
    # aggregate 2 x 2 fine pixels. A shared wet edge is mandatory for exchange.
    sy,sx=np.where(v.sea>0)
    r,c=sy.min()*10-10,sx.min()*10-10
    w=water[r:sy.max()*10+20,c:sx.max()*10+20]==39
    pix=w.reshape(w.shape[0]//2,2,w.shape[1]//2,2)
    frac=pix.mean((1,3))
    i,j=np.where(frac>0);n=i.size
    coarse=(i//5+r//10)*1000+j//5+c//10
    lat=90-(r+2*i+1)*.036
    lon=-180+(c+2*j+1)*.036
    dy=7140000*np.deg2rad(.072);dx=dy*np.cos(np.deg2rad(lat))
    area=dy*dx*frac[i,j]
    idx=np.full(frac.shape,-1);idx[i,j]=np.arange(n)
    ee=(pix[:,:,:,-1]&np.roll(pix[:,:,:,0],-1,axis=2)).mean(1)[i,j]
    ss=(pix[:,1,:,:]&np.roll(pix[:,0,:,:],-1,axis=0)).mean(2)[i,j]
    a=np.r_[np.flatnonzero(ee),np.flatnonzero(ss)]
    b=np.r_[idx[i[ee>0],j[ee>0]+1],idx[i[ss>0]+1,j[ss>0]]]
    assert min(b)>=0
    E=len(a);east=np.arange(E)<sum(ee>0)
    face=np.r_[ee[ee>0]*dy,ss[ss>0]*dx[ss>0]]
    span=np.where(east,dx[a],dy)
    H=6+20*np.tanh(distance_transform_edt(frac>0)[i,j]/6)
    vol=area*H
    cross=face*np.minimum(H[a],H[b])
    K=cross/span
    col=np.arange(E)
    def graph(jj,data):return sp.csr_matrix((data,(jj,col)),(n,E))
    G=graph(a,np.ones(E))-graph(b,np.ones(E))
    J=abs(G);Jt=J.T.tocsr()
    Lap=(G@sp.diags(K)@G.T).tocsc()
    count,comp=connected_components(Lap,directed=False)
    keep=np.ones(n,bool);keep[np.unique(comp,return_index=True)[1]]=False
    solve=factorized(Lap[keep][:,keep].tocsc())
    def project(q):
        h=np.zeros(n);h[keep]=solve((G@q)[keep])
        return q-K*(G.T@h)
    def mean(q):return float(q@area/area.sum())
    def load(q):return q.ravel()[coarse].astype(float)
    def agg(q):
        f=lambda z:np.bincount(coarse,z,minlength=500000)
        return (f(area*q)/np.maximum(1,f(area))).reshape(500,1000)
    raw=[]
    for m in range(12):
        data=np.load(work/f'B{m}.npz')['data']
        air=sm((data[0]+.0056*v.elev)*v.land,2)/np.maximum(.001,sm(v.land,2))
        sst=load(np.load(root/'v3'/f'in{m}.npz')['seaT'])
        # exposed water follows the prescribed seasonal radiative target, shelves also follow land air
        shore=np.exp(-(H-6)/7)
        target=sst+(.2+.48*shore)*(load(air)-sst)-1.4
        raw.append((target,sst,load(data[1]),load(data[2])))
    def vel(q):
        vel=q/cross
        def mix(k):
            return (J@(vel*face*k))/np.maximum(1,J@(face*k))
        return mix(east),-mix(~east)
    def one(t,m,mode):
        target,sst,u,wnd=raw[m]
        start=t.copy()
        # Thermal wind in a vertically sheared layer, evaluated with previous month's SST.
        theta=sm(agg(t)*v.sea,1.1)/np.maximum(1e-9,sm(v.sea,1.1))
        ty,tx=np.gradient(theta)
        f=1.4544e-4*np.sin(np.deg2rad(lat))
        alpha=9.81*.0002*H/(2*f)
        tu=alpha*load(ty)/(dy*5);tv=alpha*load(tx)/(dx*5)
        def flux(x,y):return project(.5*cross*np.where(east,Jt@x,-(Jt@y)))
        wind=flux(.014*(.94*u+.342*wnd),.014*(.94*wnd-.342*u))
        therm=flux(tu,tv)
        q=(wind if mode!='still' else 0*wind)+(therm if mode=='full' else 0)
        err=abs(G@q).max()
        assert err<.001
        # Upwind advection + diffusion + surface relaxation, explicit positivity condition.
        spread=K*38
        op=-G@(graph(a,np.maximum(0,q)+spread)+graph(b,np.minimum(0,q)-spread)).T
        lam=1/(H*1.35*86400)
        duration=days[m]*86400
        steps=int(np.ceil(duration*(-op.diagonal()/vol+lam).max()/.86))
        dt=duration/steps;step=dt/vol
        Q=0.;state=np.zeros(n)
        for k in range(steps):
            external=(target-t)*lam*dt
            Q+=np.sum(external*vol)
            t=t+external+step*(op@t)
            state+=t/steps
        residual=abs(np.sum((t-start)*vol)-Q)/vol.sum()
        assert residual<1e-8 and np.isfinite(t).all()
        uu,vv=vel(q);wu,wv=vel(wind);du,dv=vel(therm)
        speed=np.hypot(uu,vv)
        indicators=[m+1,mode,mean(sst),mean(state),mean(speed)*100,mean(np.hypot(wu,wv))*100,mean(np.hypot(du,dv))*100,
                    mean((state<-.5).astype(float))*100,Q*4.09e6/1e18,err,residual,steps]
        return t,[state,uu,vv,sst,target],indicators
    print('water grid',n,E,count,area.sum()/1e6,flush=True)
    rows=[];maps={}
    for mode in ['still','wind','full']:
        t=raw[-1][0].copy()
        for yr in range(4):
            t0=t.copy();layers=[];diag=[]
            for m in range(12):
                t,lay,res=one(t,m,mode)
                layers.append(lay);diag.append(res)
            diff=abs(t-t0).max()
            print(mode,yr,diff,flush=True)
            if diff<.0002:break
        assert diff<.001
        rows+=diag;maps[mode]=np.array(layers)
    save('thermal','month mode V4_C SST_C speed_cm_s wind_component_cm_s thermal_component_cm_s cold_pct external_EJ max_div_m3_s residual_K steps',rows)
    full=maps['full']
    output=[]
    for m,(tt,uu,vv,old,eq) in enumerate(full):
        output.append([agg(z) for z in [tt,uu,vv,tt-old,tt-maps['still'][m,0],tt-maps['wind'][m,0]]])
    np.save(cache/'sea.npy',np.asarray(output,dtype='f4'))
    np.savez_compressed(dest/'seros.npz',lon=lon,lat=lat,area=area,H=H,coarse=coarse,full=full.astype('f4'),still=maps['still'][:,0].astype('f4'),wind=maps['wind'][:,0].astype('f4'))
if __name__=='__main__':solve_sea()
