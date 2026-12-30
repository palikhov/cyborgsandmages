"""Toril V3. See v3/README.md. All alternatives restart from the same V2 months."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np, ctypes as ct, csv, sys, time
import tifffile as tf
from scipy.ndimage import gaussian_filter
from zones import days, codes, koppen, agri, csvread
from east_flux import transport,faces
D=Path(__file__).resolve().parent
out=D/'v3'
out.mkdir(exist_ok=True)
R=7140.; step=.36; dy=R*np.deg2rad(step)
XX=-180+(np.arange(1000)[None,:]+.5)*step
YY=90-(np.arange(500)[:,None]+.5)*step
area=2*R*dy*np.sin(np.deg2rad(step/2))*np.cos(np.deg2rad(YY))
# Phase weights are a scenario, constrained by spring events, not exact spell dates.
phase=[0,0,0,.35,1,.72,.20,0,0,0,0,0]
names='Хаммер Алтуриак Чес Тарсак Миртул Киторн Флеймрул Элейсис Элейнт Марпенот Уктар Найтал'.split()
def table(n,head,rows):
    with (out/(n+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        c=csv.writer(f,delimiter=';');c.writerow(head.split());c.writerows(rows)
def init(cache,dll,glob):
    global root,lib,full,sl,sub,x,y,A,land,sea,ice,forest,sand,marsh,elev,terrain,high,plate,rim,mt,control,cur,deltaG
    root=cache;lib=ct.CDLL(str(dll.resolve()));full=glob
    sl=np.s_[:,:] if glob else np.s_[63:209,162:461]
    sub=np.s_[:,:] if glob else np.s_[1:-1,1:-1]
    x=XX[:,sl[1]];y=YY[sl[0]];A=area[sl[0]]
    g=np.load(root/'static.npz')
    land,sea,ice,forest,sand,marsh,elev,cur=[g[k][sl] for k in ['land','sea','ice','forest','sand','marsh','elev','current']]
    terrain=g['terrain'][(slice(None),slice(None))+sl]
    high=np.load(root/'regions.npz')['High Ice'][sl]
    cover=tf.imread(D/'magic/cover.tif').astype(float)/100
    m=np.load(root/'study/magic_masks.npz')
    def take(k):
        b=np.zeros((500,1000));b[101:241,304:444]=m[k];return b[sl]
    mt=take('Thaymount')
    plate=cover[0][sl]*np.clip((1900-elev)/700,0,1)*(1-mt)
    rim=smooth(cover[1][sl],1.05);rim/=rim.max()
    # Test the effect of blocking low-level convergence in mountain cells.
    deltaG=smooth(plate,2.7)
    control=cover
def smooth(a,k):
    return gaussian_filter(a,k,mode=['nearest','wrap' if full else 'nearest'])
def g(a,b,c,d):return np.exp(-((x-a)/c)**2-((y-b)/d)**2)
def inputs(m):
    with np.load(root/'v3'/f'in{m}.npz') as f:
        z={k:f[k][sl].copy() for k in f.files}
    if not full:
        with np.load(root/'v3'/f'in{m}.npz') as f:z['smoothT']=gaussian_filter(f['T'],3,mode=['nearest','wrap'])[sl]
        with np.load(root/'east-v2'/f'm{m}.npz') as f:
            for key,tag in [('u','uw'),('v','vw')]:z['adv'+key]=(f[tag][sl].astype(float)/np.maximum(f['w'][sl],1e-20))
    with np.load(root/'east-v2'/f'm{m}.npz') as f:
        old={k:f[k][sl].astype(float) for k in ('p','temp','w','inner','land')}
    return z,old
def solve(m,z,old,param,sea_amp=1.50,water_factor=1.,coupling=None):
    # offshore warmth, northeastern cooling, eastern mixing, weather control, historical event
    west,chill,mix,magic,event=param[:5]
    win=.5+.5*np.cos(m*np.pi/6)
    T=z['T'].copy();sst=z['seaT'].copy();u=z['u'].copy();v=z['v'].copy()
    k=z['k'].copy()
    warm=g(-99.1,40.1,2.15,5.5)
    sea_add=west*(.7+1.65*win)*warm
    sst+=sea_add
    # Air over Evermeet receives heat from upwind open water. Reduce continental response.
    fetch=smooth(warm*(1-land),4)
    T+=sea_add*(1-land)+west*land*fetch*(11*win-1.8)
    ne=g(-40.4,42.9,6.8,4.8)*(1-.92*g(-41,36.4,6.2,2.9))
    T-=chill*ne*(6.8+1.8*win)*land*(1-ice)
    # Separate the additional High Ice term from the ordinary cover/altitude response.
    if param!=ZERO and not magic:T+=4.8*high*land
    act=magic*plate
    T+=act*(np.maximum(0,12.5-T)*win**.65-.6*np.maximum(T-24,0)*(1-win))
    inland=param[5] if len(param)>5 else 0
    h=phase[m]*min(1,event)
    # Additional melt and its atmospheric share, in mm water/day, in the same cells.
    melt=high*land*np.exp(-((y-48.3)/1.05)**2)*h*7.
    vapor=.12*melt
    if h and inland:
        lake=g(-59.4,46.66,2.9,.76)*(1-high)
        vapor+=lake*(melt*A).sum()*.20/(lake*A).sum()
    if h:
        cold=g(-73.4,45.1,4.9,3.5)
        flow=np.exp(-((y-(45.1+.32*(x+73.6)))/2.45)**2-((x+67)/9.9)**4)
        desert=g(-59.2,45.95,4.4,3.9)
        # South wind through Cormyr and a northward moisture gate to the ridge.
        gate=g(-59.5,37.45,3.15,2.05)
        lee=np.exp(-((x+59.5)/3.6)**4-((y-37.65)/2.22)**4)
        ridge=g(-59.6,38.82,1.75,.49)*np.clip(.35+elev/950,0,1)
        marine=g(-72.86,44.65,2.85,1.94)
        barrier=control[10][sl]*np.clip((y-37.85)/.46,0,1)
        front=min(1,max(0,event-1))
        if front:
            ridge+=front*(np.maximum(ridge,barrier)-ridge)
            lee=lee*(1-.91*front*barrier)
            flow*=1-.53*front*g(-72.2,43.7,3.7,1.45)
        u+=h*(-9.4*flow+2.6*gate);v+=h*(-2.65*flow-4.6*desert+5.45*gate)
        T+=h*(5.4*lee-3.*ridge*front-8.5*cold-3*desert)*land
        # Rain release on the north ridge and coastal front.
        if front:
            k*=np.exp(h*front*(1.18*marine+.52*ridge))
        k*=np.exp(h*(.97*cold+.98*desert-2.55*lee+3.35*ridge))
    bearing=np.mod(np.arctan2(-u,-v)*4/np.pi,8)
    i=bearing.astype('i4')%8;f=bearing-np.floor(bearing)
    rows=np.arange(len(y))[:,None];cols=np.arange(x.size)
    U,B=[(1-f)*terrain[i,j,rows,cols]+f*terrain[(i+1)%8,j,rows,cols] for j in range(2)]
    slow=1-.30*np.tanh((U+B)/2100)*land
    u*=slow;v*=slow
    E=(.68+4.55*np.exp(.043*(sst-26)))*(.81+.057*np.hypot(u,v))*np.clip((sst+3)/6,.08,1)*(1-.92*ice)*(1+(sea_amp-1)*sea)
    E*=water_factor
    innerE=E*sea
    E=E*(1-land)
    rec=np.clip(.49+.12*np.tanh((T-8)/14)+.12*forest+.11*marsh-.25*sand-.3*ice,.04,.80)
    factor=np.exp(.84*np.tanh(U/900)-.68*np.tanh(B/1450))
    blend=.75*g(-66,39,9,8)
    def adv(a):return (.25*smooth(a,3.7)+.12*a)*(1-blend)+blend*.37*smooth(a,18)
    uq,vq,exchange,gain=transport(x,y,m,adv(u),adv(v),z['steppe'],sea)
    if not full:
        # Allow for far-field smoothing of V2 winds outside the screening window.
        if not h:uq,vq=z['advu'].copy(),z['advv'].copy()
        else:
            with np.load(root/'east-v2'/f'm{m}.npz') as prev:
                du=u-prev['u'][sl];dv=v-prev['v'][sl]
            uq=z['advu']+adv(du);vq=z['advv']+adv(dv)
    east=g(-35.3,42.2,4.7,4.65)
    corridor=g(-37.9,38.9,3.75,4.6)
    exchange+=mix*(450*east+203*corridor)
    vq+=mix*.76*corridor
    uq+=mix*.41*g(-40.2,39,3.5,3.5)
    k*=np.exp(mix*(.38*g(-41.5,37.5,2.5,1.85)*(.55+1-win)+.78*east+.28*g(-40,37.5,3.1,2.4)))
    # Bounded convergence toward the low plateau, strongest away from the mountains.
    uq+=magic*4.0*np.gradient(deltaG,axis=1)*(1-mt)
    vq-=magic*4.0*np.gradient(deltaG,axis=0)*(1-mt)
    k*=np.exp((.84+.45*(1-win))*act+.78*magic*rim)
    if h:
        uq+=h*(-1.35*flow+.62*gate)
        vq+=h*(1.45*gate-.54*desert)
        if front:
            uq+=h*front*(1.6*g(-75.4,44.2,1.5,2.6)+.45*gate)
            vq+=h*front*(1.65*g(-72.4,42.65,2.4,1.6))
            exchange+=h*front*250*marine
        if event>=3:
            uq+=h*1.2*g(-74,44,1.9,2.3)
            vq+=h*(1.15*g(-72.4,42.65,2.4,1.6)+.7*gate)
            exchange+=h*380*marine
        if inland:
            source=g(-59.2,46.8,5,3.3)
            exchange+=h*inland*970*source
            vq+=h*inland*.49*source
            k*=np.exp(h*inland*1.68*g(-59.6,46,4.6,2.8))
    k*=gain*(1+land*(factor-1))
    Ts=smooth(T,3) if full else z['smoothT']+smooth(T-z['T'],3)
    cap=np.maximum(1.,16*np.exp(.056*Ts))
    pet=np.minimum(7,.45+4.7*np.exp(.055*(T-26)))*land
    dx=dy*np.cos(np.deg2rad(y+step/2))
    if full:dx[0]=0
    ex=dy*np.minimum(1,np.cos(np.deg2rad(y))/.28)
    de,dn=faces(exchange)
    a=(uq+np.roll(uq,-1,axis=1))*43.2;b=(vq+np.roll(vq,1,axis=0))*43.2
    e=(np.maximum(0,a)+de)*ex;w=(np.maximum(0,-a)+de)*ex
    n=(np.maximum(0,b)+dn)*dx;s=(np.maximum(0,-b)+dn)*dx
    raw=[np.roll(e,1,axis=1),w,s,np.roll(n,-1,axis=0),e+np.roll(w,1,axis=1)+n+np.roll(s,-1,axis=0)]
    loss=1-land*rec
    coef=np.stack([r/A for r in raw]+[k,k,loss],axis=-1)[sub].copy()
    # Columns 1 and 2 tag most recent evaporation from the Inner Sea and all open waters.
    F=np.stack([E+vapor,innerE,E,E+vapor],axis=2)[sub].copy()
    if coupling is not None:
        assert full
        coupling(m,coef,F,cap,loss,pet)
        k=coef[:,:,5]
    r=old['w'];frac=r/np.maximum(old['p'],1e-10)
    q0=np.stack([r,old['inner']*frac,np.maximum(0,old['p']-old['land'])*frac,r],axis=2)
    if not full:
        for j,(dst,edge) in enumerate([(np.s_[:,0],np.s_[1:-1,0]),(np.s_[:,-1],np.s_[1:-1,-1]),(np.s_[0,:],np.s_[0,1:-1]),(np.s_[-1,:],np.s_[-1,1:-1])]):
            F[dst]+=coef[dst][...,j,None]*q0[edge]
            coef[dst][...,j]=0
    q=q0[sub].copy()
    args=[coef,F,q,cap[sub].copy(),loss[sub].copy(),pet[sub].copy()]
    assert all(vv.flags.c_contiguous and vv.dtype==np.float64 for vv in args)
    steps=lib.solve(*q.shape[:2],*(ct.c_void_p(t.ctypes.data) for t in args))
    assert steps>0 and q.min()>=0
    q0[sub]=q
    total,inner,wet,_=q0.transpose(2,0,1)
    p=k*total+.68*np.maximum(total-cap,0)
    rate=p/np.maximum(total,1e-20)
    re=np.minimum(p*(1-loss),pet)
    errors=[]
    for j,sink in enumerate([p-re,inner*rate,wet*rate]):
        V=q[:,:,j]
        lhs=sink[sub]+V*coef[:,:,4]
        rhs=F[:,:,j]+sum(coef[:,:,i]*np.roll(V,shift,axis=ax) for i,(shift,ax) in enumerate([(1,1),(-1,1),(1,0),(-1,0)]))
        weight=A[sub[0]]
        errors.append((np.abs(lhs-rhs)*weight).sum()/(weight*F[:,:,j]).sum())
    assert max(errors)<.0002,errors
    assert (inner<=wet+1e-6).all() and (wet<=total+1e-6).all()
    snow=p/(1+np.exp((T-1.6)/2.3))
    def volume(t):return float((t*A).sum()*days[m]*1e-6)
    budget=[steps,*map(volume,[E,re,vapor,p,innerE,inner*rate,melt,melt-vapor]),*errors]
    arr=np.stack([T,u,v,p*days[m],snow*days[m],inner*rate*days[m],(p-wet*rate)*days[m],(E+re+vapor)*days[m],total,total*uq,total*vq,melt*days[m],vapor*days[m]])
    if param==ZERO:
        err=np.max(abs(arr[3]-old['p'])[sub])
        print('control',m+1,err,steps,flush=True)
    return arr.astype('f4'),budget
ZERO=(0,0,0,0,0)
parA=(1.1,1.,1.45,0,0)
parB=(1.1,1.,1.45,.90,0)
parC=(1.1,1.,1.45,.90,1.4,1.5)
def batch(stage):
    def task(m):
        if stage=='C' and not phase[m]:return
        z,old=inputs(m)
        if stage=='A':
            a,_=solve(m,z,old,ZERO)
            check=[np.abs(a[j]-old[k]).max() for j,k in [(0,'temp'),(3,'p'),(5,'inner')]]
            assert max(check)<.02,check
            np.save(root/'v3'/f'check{m}.npy',check)
        st=time.time();a,b=solve(m,z,old,dict(A=parA,B=parB,C=parC)[stage])
        np.savez(root/'v3'/f'{stage}{m}.npz',data=a,budget=b)
        print(stage,m+1,round(time.time()-st,2),int(b[0]),flush=True)
    with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(task,range(12)))
def trial():
    mk=dict(np.load(root/'study/masks.npz'));reg=dict(np.load(root/'regions.npz'));th=dict(np.load(root/'study/magic_masks.npz'))
    reg.update(mk)
    reg.update(dict(zip(['Plate','Rim','Great Glacier','High Ice','Calim','Desert','Evermeet','Moonshae Isles','Worm','Kingdom','Ridge'],control)))
    for key in ['Thaymount','Eltabbar','Kront','Thesk','Tyraturos']:
        if key not in th:continue
        reg[key]=np.zeros((500,1000));reg[key][101:241,304:444]=th[key]
    reg['Low']=np.zeros((500,1000));reg['Low'][sl]=plate
    reg['North']=reg['Ridge']*(YY>=38)
    reg['Plain']=np.maximum(0,reg['Kingdom']-reg['Ridge'])
    for name,lon,lat in [('Waterdeep',-73.63,45.20),('Daggerford',-72.226,44.077),('Arabel',-58.93,38.214),('Immilmar',-36.908,41.021)]:
        reg[name]=np.zeros((500,1000));reg[name][int((90-lat)/step),int((180+lon)/step)]=1
    reg['NAn']=reg['Desert']*(YY>44)
    keys='NAn|Evermeet|Moonshae Isles|Great Dale|Rawlinswood|Forest of Lethyr|Rashemen|Thesk|Low|Plate|Thaymount|Rim|Eltabbar|Immilmar|Plain|North|Arabel|Waterdeep|Daggerford|Desert|High Ice|Aglarond|Chondath|The Shaar|Great Glacier'.split('|')
    sel=[]
    for key in keys:
        w=(reg[key][sl]*A).ravel()
        j=w.nonzero()[0];sel.append((j,w[j]/w.sum()))
    def one(m):
        z,old=inputs(m)
        result=[]
        for label,param in tests.items():
            if m not in (0,4,6) and label=='V2':continue
            if m!=4 and param[4]:continue
            arr,b=solve(m,z,old,param)
            a=arr.reshape(len(arr),-1)
            for key,(j,w) in zip(keys,sel):
                result.append([label,m+1,key,*np.round(a[:,j]@w,3)])
        print(m+1,'done',flush=True)
        return result
    with ThreadPoolExecutor(max_workers=3) as pool:rows=sum(pool.map(one,months),[])
    table('trials','version month en T u v P snow inner land E w flux_u flux_v melt vapor',rows)
tests={'V2':ZERO,'A1':(.7,.75,.65,0,0),'A':parA,'A3':(1.5,1.25,2.1,0,0),
       'B65':parA[:3]+(.65,0),'B':parB,'B110':parA[:3]+(1.10,0),
       'C1':parB[:4]+(1,),'C14':parC[:5],'C16':parB[:4]+(1.6,),'C18':parB[:4]+(1.8,),'C2':parB[:4]+(2,),'C3':parB[:4]+(3,),
       'I05':parC[:5]+(.5,),'I1':parC[:5]+(1.,),'C':parC,'I2':parC[:5]+(2.,)}
months=[0,4,6]
if __name__=='__main__':
    init(Path(sys.argv[1]),Path(sys.argv[2]),'--global' in sys.argv)
    if full:
        for stage in sys.argv[4]:batch(stage)
    else:trial()

