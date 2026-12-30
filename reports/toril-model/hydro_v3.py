"""Hydrology for Toril V3. Usage and conventions in hydro-v3/README.md."""
from hydro_network import *
from scipy.sparse import load_npz
from scipy.signal import lfilter
from zones import days
cache=Path(sys.argv[1]);work=cache/'h3'
net=dict(np.load(work/'graph.npz'));lag=int(net['lag'])
N=len(net['down'])
sel=np.flatnonzero(net['landarea']>0)
land_area=net['landarea'][sel]
matrix=load_npz(work/'input.npz');lakes=load_npz(work/'wet.npz')
active=np.flatnonzero(np.diff(matrix.indptr));matrix=matrix[active][:,sel]
dest=active//lag
sfc=net['lakeArea']
stat=np.load(cache/'static.npz')
land,forest,marsh,sand,ice=[stat[n].ravel() for n in ['land','forest','marsh','sand','ice']]
width=net['length']
seq=net['order'];down=net['down']
weather=rows('watersheds')
names={int(t['id']):t['ru'] for t in weather}
timestep=np.repeat(np.arange(12),days);DAYS=len(timestep)
start=np.r_[0,days.cumsum()[:-1]]
def months(x):return np.add.reduceat(x,start,axis=-1)
def daily(x):return (x/days)[...,timestep]
def sumup(a):
    v=a.copy()
    for j in seq:
        if down[j]>=0:v[down[j]]+=v[j]
    return v
def integrate(mm):
    v=np.zeros((N,12))
    np.add.at(v,dest,matrix@mm.T*1e-6)
    return v
def forcing(label):
    z=[];prec=[];ev=[];tmp=[];extras=[];check=[]
    for m in range(12):
        key='B' if label=='C' and m not in range(3,7) else label
        with np.load((work if key.startswith('E') else cache/'v3')/f'{key}{m}.npz') as f:
            data=f['data'];bud=f['budget']
        t,p,s,e,melt,vap=[data[i].ravel().astype(float) for i in [0,3,4,7,11,12]]
        # V3 stores grid-mean evaporation. Separate land recycling and additional ice vapor.
        frac=np.clip(.49+.12*np.tanh((t-8)/14)+.12*forest+.11*marsh-.25*sand-.3*ice,.04,.80)
        ret=np.minimum(p*frac,days[m]*np.minimum(7,.45+4.7*np.exp(.055*(t-26))))
        openE=np.maximum(0,e-land*ret-vap)/np.maximum(.01,1-land)
        prec.append(lakes@p*1e-6);ev.append(lakes@openE*1e-6)
        tmp.append(lakes@t/np.maximum(sfc,.01))
        # Exact V3 budget for the sea avoids the small area quadrature error at coasts.
        check.append([label,m+1,bud[5],ev[-1][39],ev[-1][39]-bud[5]])
        assert abs(ev[-1][39]-bud[5])<.1
        ev[-1][39]=bud[5]
        extras.append(bud[7:9])
        z.append(np.stack([a[sel] for a in [t,p,s,ret]]))
    return np.stack(z,axis=1),np.stack(prec,1),np.stack(ev,1),np.stack(tmp,1),np.array(extras),check
def snowpack(forcing,dd,seed=None):
    t,p,s,ret=forcing[0]
    # Remove exactly the V3 recycling demand, split proportionally into liquid and solid.
    acc=s*(1-ret/np.maximum(p,1e-15))
    rain=np.maximum(0,p-ret-acc)
    cap=dd*np.maximum(0,t)*days[:,None]
    if seed is None:
        # One previous year from bare ground sets the seasonal store. Additional firn is tracked separately.
        seed=np.zeros_like(t[0])
        for m in range(12):seed=np.maximum(0,seed+acc[m]-cap[m])
    pack=seed.copy();melt=[];swe=[]
    for m in range(12):
        pack+=acc[m];release=np.minimum(pack,cap[m]);pack-=release
        swe.append(pack.copy());melt.append(release)
    melt=np.stack(melt);swe=np.stack(swe)
    runoff=rain+melt
    assert np.max(np.abs(np.diff(np.vstack([seed,swe]),axis=0)+ret+runoff-p))<1e-5
    return seed,swe,melt,runoff
def shift(a,ref,n):
    # A repeated normal year supplies water already in transit on day 1.
    if n==0:return a
    if n>=DAYS:return np.roll(ref,n)
    return np.concatenate([ref[...,-n:],a[...,:-n]],axis=-1)
def smooth_release(dailyin,tau,initial=None):
    # Continuous linear store at daily resolution; steady cyclic initial conditions for the normal year.
    f=np.exp(-1/tau)
    if initial is None:
        initial=(dailyin@((1-f)*f**np.arange(DAYS,0,-1)))/(1-f**DAYS)
    q,end=lfilter([1-f],[1,-f],dailyin,axis=-1,zi=initial[:,None])
    assert np.max(abs(dailyin.sum(1)-q.sum(1)-(end[:,0]-initial)/(1-f)))<1e-7
    return q,initial
def local(pack,speed,scale,base=None,pulse=0):
    fast=np.clip(.54-.23*forest[sel]-.28*marsh[sel]+.11*sand[sel]+.21*ice[sel],.18,.86)
    stores=[];pairs=[];result=np.zeros((N,DAYS))
    for k,(part,tau) in enumerate([(fast,2.5),(1-fast,54.)]):
        rates=matrix@(pack[3]*part).T*1e-6
        x=daily(rates)
        # A separate, local, volume-preserving storm timing experiment.
        if pulse:
            fraction,span,response=pulse
            lon=(sel%1000+.5)*.36-180;lat=90-(sel//1000+.5)*.36
            for m,begin,mask in [
                (4,7,(lon>=-62.8)&(lon<=-56.4)&(lat>=37.5)&(lat<=40.7)),
                (3,16,(lon>=-76)&(lon<=-66)&(lat>=43)&(lat<=49))]:
                rain=pack[3][m]-pack[2][m]
                affected=rain*mask*fraction
                amount=1e-6*(matrix@(affected*part))
                x[:,timestep==m]-=amount[:,None]/days[m]
                eventfast=np.maximum(fast,response)
                amount=1e-6*(matrix@(affected*(eventfast if k==0 else 1-eventfast)))
                x[:,start[m]+begin:start[m]+begin+span]+=amount[:,None]/span
            assert x.min()>-1e-9
        pairs.append(x)
        past=base['pairs'][k] if base else x
        lags=np.rint((active%lag)*40/speed).astype(int)
        d=np.arange(DAYS)[None,:]-lags[:,None]
        idx=np.arange(len(active))[:,None]
        x=np.where(d<0,past[idx,d%DAYS],x[idx,d%DAYS])
        qin=np.zeros_like(result);np.add.at(qin,dest,x)
        q,store=smooth_release(qin,tau*scale,base['stores'][k] if base else None)
        stores.append(store);result+=q
    assert np.max(abs(months(pairs[0]+pairs[1])-matrix@pack[3].T*1e-6))<1e-8
    return result,pairs,stores
def lake(x,rate,initial):
    # Active storage relative to sill. Below it, no outlet discharge.
    def advance(s):
        q=np.zeros(DAYS)
        for i,a in enumerate(x):
            s+=a;q[i]=max(0.,s)*rate[i];s-=q[i]
        return q,s
    if initial is None:
        if x.sum()<=0:initial=-max(0,x.cumsum().max())
        else:
            a,b=-2*np.abs(x).sum(),2*np.abs(x).sum()+max(x)/rate.min()
            for _ in range(48):
                mid=(a+b)*.5
                if advance(mid)[1]>mid:a=mid
                else:b=mid
            initial=.5*(a+b)
    return advance(initial)[0],initial
def route(force,pack,speed=40,scale=1,lscale=1,base=None,pulse=0,skip=()):
    river,pairs,stores=local(pack,speed,scale,base,pulse)
    inlake=daily(force[1]-force[2])
    lakes0={};retained=np.zeros_like(inlake);outflow=river.copy();tau={}
    for i in seq:
        if i<=152:
            x=river[i]+inlake[i]
            if down[i]>=0 and i not in skip:
                # Effective response time of the mobile part, not total lake residence time.
                tau[i]=float(np.clip(6+.28*np.sqrt(sfc[i]),8,100))*lscale
                factor=.32+.68*np.clip((force[3][i,timestep]+3)/6,0,1)
                rate=1-np.exp(-factor/tau[i])
                outflow[i],lakes0[i]=lake(x,rate,base['lakes0'][i] if base else None)
            else:outflow[i]=0
            retained[i]=x-outflow[i]
        else:outflow[i]=river[i]
        j=down[i]
        if j<0:continue
        past=base['out'][i] if base else outflow[i]
        t=width[i]/speed;n=int(t);f=t-n
        river[j]+=(1-f)*shift(outflow[i],past,n)+f*shift(outflow[i],past,n+1)
    assert np.all(river>=-1e-8)
    return dict(river=river,out=outflow,retain=retained,pairs=pairs,stores=stores,lakes0=lakes0,tau=tau)
if __name__=='__main__':
    F=forcing('B');C=forcing('C')
    s=snowpack(F,2.6);c=snowpack(C,2.6,s[0])
    for speed,scale in [(40,1),(65,.65),(25,1.6)]:
        q0=route(F,s,speed,scale,scale)
        for pulse in [(.6,7,.8),(.8,5,.8),(.85,3,.9)]:
            q=route(C,c,speed,scale,scale,base=q0,pulse=pulse)
            for i in [389,481,484]:
                v=q['river'][i]*1e9/86400;b=q0['river'][i]*1e9/86400
                mask=(timestep>=3)&(timestep<=4) if i==389 else (timestep==4)
                print(speed,pulse,i,round(b.max()),round(b[mask].max()),round(v[mask].max()),round(v[mask].max()/b.max(),2),v[mask].argmax()+1,flush=True)

