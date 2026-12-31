"""V5. Monthly trajectory exchange and glacial outflow feeding V3's finite volumes."""
from v5_sea import *
from audit_counter import solar_month
from audit_dynamics import grad,unitwind
from scipy.ndimage import map_coordinates
X,Y,L,Ar=v.XX,v.YY,v.land,v.area
sw=np.load(cache/'sea.npy',mmap_mode='r')
oc=(water>=153).reshape(500,10,1000,10).mean((1,3))/np.maximum(.01,1-L)
DP=np.zeros_like(L);DP[box]=deep/np.maximum(.01,1-L[box])
reg=np.load(root/'regions.npz')
ice=v.ice
pilot='--pilot' in sys.argv
if not pilot:
    cache=root/'v5-final';cache.mkdir(exist_ok=True)
# A gravity current follows the gradient of the elevated cold reservoir on two length scales.
def coldwind():
    field=ice*(.6+.4*np.clip(v.elev/2000,0,1))
    u,n=0,0
    for sigma,mult in [(3,10),(12,52)]:
        gy,gx=np.gradient(sm(field,sigma))
        u-=mult*gx/np.maximum(.45,np.cos(np.deg2rad(Y)));n+=mult*gy
    sy,sx=np.gradient(sm(v.elev*L,2))
    # oppose uphill flow, add local drainage down the terrain
    length=np.maximum(.5,np.hypot(u,n))
    adj=np.clip((u*sx-n*sy)/length/550,0,.48)
    u=(u-.24*length*np.tanh(sx/300))*(1-adj)
    n=(n+.24*length*np.tanh(sy/300))*(1-adj)
    mag=np.hypot(u,n);scale=3.6*np.tanh(mag/3.6)/np.maximum(mag,1e-10)
    if not pilot:
        # Upwind non-glaciated ridges intercept shallow cold air. 10 cells (~450 km).
        crest=sm(np.clip(v.elev,0,4500)*(1-ice),.8)
        ridge=np.zeros_like(crest)
        for d in range(1,11):
            jj=np.clip(np.arange(500)[:,None]+d*np.sign(n).astype(int),0,499)
            ii=(np.arange(1000)[None,:]-np.rint(d*u/np.maximum(.7,abs(n))).astype(int))%1000
            ridge=np.maximum(ridge,crest[jj,ii])
        shadow=np.maximum(0,ridge-np.maximum(1450,v.elev+350))
        scale*=1.22*np.exp(-sm(shadow,1.1)/470)
    return u*scale,n*scale
ju,jn=coldwind()
ko=v.g(38.9,33.5,2.9,5.6)
maz=np.clip(sm(reg['Maztica'],3)*1.35,0,1)
plain=np.clip(sm(reg['The Shaar']+reg['Eastern Shaar'],2)*1.4,0,1)
drybelt=sm(v.sand*np.clip(reg['Anauroch']*1.5,0,1),4)
# Test additional free-tropospheric export above dry heated land. Applies to lower-column transport only.
def ventilate(x,y,m,u,n,steppe,sea,original=v.transport):
    a,b,e,k=original(x,y,m,u,n,steppe,sea)
    if pilot:return a,b,e,k
    summer=.5-.5*np.cos(m*np.pi/6)
    dry=drybelt+summer**2*sm(plain,4)
    gy,gx=np.gradient(dry)
    return a-3.4*gx,b+3.4*gy,e+260*dry,k
v.transport=ventilate
def initial(m,ice_scale=1.,sea_mode=True):
    z,old=v.inputs(m)
    winter=.5+.5*np.cos(m*np.pi/6)
    strength=ice_scale*(1.12-.20*winter)
    u,w=ju*strength,jn*strength
    z['u']+=u;z['v']+=w
    z['T']-=(.45+.6*winter)*np.hypot(u,w)*(.24+.76*L)*(1-.55*ice)
    # Warm offshore current sensitivity near Kozakura.
    ocean=1.4*ko*(.5+winter)
    z['seaT']+=ocean
    z['T']+=ocean*(1-L)+.42*sm(ocean*(1-L),3)*L
    if sea_mode:
        delta=sw[m,3].astype(float)
        z['seaT']+=delta*v.sea/np.maximum(.01,1-L)
        z['T']+=delta*v.sea+.68*L*sm(v.sea*delta,2.1)
    # Regional seasonal constraints: suppress summer condensation and favor winter release.
    z['k']*=np.exp(1.22*(2*winter-1)*maz+plain*(.35*winter-1.40*(1-winter)))
    if not pilot:z['k']*=np.exp(.38*(2*winter-1)*maz)
    return z,old
ref=np.zeros_like(L)
for mm in range(12):
    ref+=np.load(work/f'B{mm}.npz')['data'][0]*days[mm]/days.sum()
def upper(m,T):
    axis=solar_month(m)[0]*(5.8+6*sm(L,11))
    zz=abs(Y-axis)
    anom=sm((T-ref)*L,12)
    p=1013-4*np.exp(-(zz/10)**2)+8*np.exp(-((zz-29)/11)**2)-10*np.exp(-((zz-58)/11)**2)+6*np.exp(-((zz-82)/12)**2)-.43*anom
    u,w=unitwind(*grad(p*100))
    tx,ty=grad(sm(T+.0056*L*v.elev,7))
    F=np.sign(Y)*np.maximum(abs(1.454441e-4*np.sin(np.deg2rad(Y))),.0000303)
    def vel(level):
        coef=287*np.log(850/level)*.60/F
        ux,vy=u-coef*ty,w+coef*tx
        fac=np.minimum(1,42/np.maximum(.01,np.hypot(ux,vy)))
        return ux*fac,vy*fac
    return [*vel(700),*vel(500)]
def fly(m,F,uv,step=3,bounds=None):
    # Launch parcels at ocean evaporation centroids in 4x4 blocks.
    source=F*oc*np.clip((69-abs(Y))/8,0,1)
    assert np.max(source*v.sea)<1e-12
    def pool(q):return q.reshape(125,4,250,4).sum((1,3)).ravel()
    mass=pool(source*Ar);pick=mass>0
    mass=mass[pick]
    start=[pool(source*Ar*t)[pick]/mass for t in (X,Y)]
    if bounds is not None:
        x1,x2,y1,y2=bounds
        take=(start[0]>=x1)&(start[0]<x2)&(start[1]>=y1)&(start[1]<y2)
        start=[v0[take] for v0 in start]
        mass=mass[take]
        source=0.
    dep=np.zeros_like(L);tracks=[];diagnostic=[]
    # Domain of the track illustration. The numerical experiment uses the entire ocean belt.
    sample=np.where((start[0]<-68)&(start[0]>-105)&(start[1]>15)&(start[1]<53))[0][::10]
    for lev,(U,V) in enumerate([uv[:2],uv[2:]]):
        lon,lat=[z.copy() for z in start]
        remaining=mass.copy()
        path=[];bx,by=lon.copy(),lat.copy()
        def interp(z,x,y):
            return map_coordinates(z,[(90-y)/.36-.5,(x+180)/.36-.5],order=1,mode='grid-wrap',prefilter=False)
        def advance(x,y):
            k=3600*step/7140000*180/np.pi
            return k*interp(U,x,y)/np.cos(np.deg2rad(y)),k*interp(V,x,y)
        part=np.zeros_like(L)
        def deposit(q):
            x=(lon+180)/.36-.5;y=(90-lat)/.36-.5
            i=np.floor(y).astype(int);j=np.floor(x).astype(int)
            for dx in (0,1):
                for dy in (0,1):
                    np.add.at(part,(i+dy,(j+dx)%1000),q*(1-abs(x-j-dx))*(1-abs(y-i-dy)))
        path.append(np.stack([lon[sample],lat[sample],remaining[sample]/mass[sample]],1))
        for it in range(8*24//step):
            dx,dy=advance(lon,lat)
            dx,dy=advance(lon+.5*dx,lat+.5*dy)
            lon=(lon+dx+180)%360-180;lat=np.clip(lat+dy,-79,79)
            ht=interp(v.elev,lon,lat)
            # continuous return rate, accelerated by rising terrain
            rate=1/(3.3 if lev==0 else 4.8)+np.maximum(0,ht-interp(v.elev,bx,by))/1300*24/step*.24
            q=remaining*(-np.expm1(-rate*step/24))
            if it==8*24//step-1:q=remaining.copy()
            deposit(q);remaining-=q
            if (it+1)*step%12==0:path.append(np.stack([lon[sample],lat[sample],remaining[sample]/mass[sample]],1))
            bx,by=lon,lat
        part=sm(part,1.65)
        assert abs(part.sum()/mass.sum()-1)<1e-10
        tracks.append(np.stack(path,axis=1))
        dep+=part*(.62 if lev==0 else .38)
        diagnostic.append([mass.size,mass.sum(),(part*L).sum(),(part*reg['Faerûn']).sum(),(part*v.sea).sum()])
    return dep/Ar-source,np.array(tracks),diagnostic
class Done(Exception):pass
def setup(m):
    z,old=initial(m)
    b=np.load(work/f'B{m}.npz')['data']
    t=z['T']+(b[0]-np.load(root/'v3'/f'in{m}.npz')['T'])
    uv=upper(m,t)
    def hook(j,c,F,cap,loss,pet):
        delta,track,log=fly(m,F[:,:,2],uv)
        assert abs((delta*Ar).sum())<1e-5
        np.savez(cache/f'path{m}.npz',delta=delta,track=track,log=log,uv=np.array(uv,dtype='f4'))
        # Fixed V4 boundary for screening.
        r=b[8].astype(float);p=b[3];frac=r/np.maximum(p,1e-20)
        q=np.stack([r,b[5]*frac,(p-b[6])*frac,r],axis=2)
        co=sub(c).copy();rhs=np.zeros_like(sub(F))
        for k,(i,ax) in enumerate([(1,1),(-1,1),(1,0),(-1,0)]):
            loc=[np.s_[:,0],np.s_[:,-1],np.s_[0,:],np.s_[-1,:]][k]
            rhs[loc]+=co[loc][...,k,None]*sub(np.roll(q,i,axis=ax))[loc]
            co[loc][...,k]=0
        np.savez(cache/f'reg{m}.npz',co=co,F=sub(F),cap=sub(cap),loss=sub(loss),pet=sub(pet),q=sub(q),rhs=rhs,delta=sub(delta),base=sub(p))
        raise Done()
    try:v.solve(m,z,old,v.parB,sea_amp=1.,water_factor=1-.4*DP,coupling=hook)
    except Done:pass
    print('paths',m+1,flush=True)
if __name__=='__main__':batch(setup,range(12),3)
