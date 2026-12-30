"""Frozen V4-B counterfactuals. The original v4 cache and its constants are read-only."""
from v4_global import *
from zones import csvread
from scipy.ndimage import gaussian_filter
audit=D/'audit-v4';audit.mkdir(exist_ok=True)
tmp=root/'audit-v4';tmp.mkdir(exist_ok=True)
sun=np.deg2rad([float(r[7]) for r in csvread('sun.csv')[:366]])
lat=np.deg2rad(v.YY);sset=np.arccos(np.clip(-np.tan(lat)*np.tan(sun),-1,1))
solar=np.maximum(0,(np.sin(lat)*np.sin(sun)*sset+np.cos(lat)*np.cos(sun)*np.sin(sset))/np.pi)
def solar_month(m):
    ids=np.arange(days[:m].sum(),days[:m+1].sum())
    return np.sin(sun[ids-27]).mean()/np.sin(np.deg2rad(28+53/60)),solar[:,ids-55].mean(axis=1,keepdims=True)-solar.mean(axis=1,keepdims=True)
def uncoupled(m):
    c,q=solar_month(m)
    return np.maximum(-2,np.maximum(-2,28-54*abs(np.sin(lat))**2.95+29*q)-8.5*v.g(-55,38,9,3.3)*((1-c)/2)**2)
def warm(m):return v.parB[0]*(.7+1.65*(.5+.5*np.cos(m*np.pi/6)))*v.g(-99.1,40.1,2.15,5.5)
def run(tag):
    st=np.load(root/'static.npz');reg=np.load(root/'regions.npz')
    grass,marsh,sand=[st[k] for k in ['forest','marsh','sand']]
    def smooth(a,s):return gaussian_filter(a.astype(float),s,mode=['nearest','wrap'])
    if tag=='N':
        green=smooth(reg['Cormanthor'],1.7);rock=smooth(reg['Stonelands+'],1.2)
        wet=np.clip(3*smooth(marsh,1),0,1)
        v.forest=v.sand=v.marsh=np.zeros_like(v.land)
    else:v.forest,v.marsh,v.sand=grass,marsh,sand
    def task(m):
        dest=tmp/f'{tag}{m}.npz'
        if '--resume' in sys.argv and dest.exists():return
        z,old=v.inputs(m);param=v.parB
        if tag=='N':
            c,_=solar_month(m)
            z['T']-=(2+3*(1+c))*sand*v.land
            z['k']/=(np.exp(-1.25*sand-1.8*z['steppe']+2.31*green+1.77*rock)
                      *(1+.15*grass+.4*marsh+.22*v.g(-54,39,4,3))/(1+.22*v.g(-54,39,4,3))*(1+.56*wet))
            z['steppe'].fill(0)
        elif tag=='O':
            bare=uncoupled(m)
            z['T']-=(z['seaT']-bare)*(1-v.land)+smooth(v.cur,4)*v.land
            z['seaT']=bare
            param=(0.,*param[1:])
        else:raise ValueError(tag)
        fac=np.ones_like(v.land);fac[box]-=.4*deep/np.maximum(.01,1-L)
        def hook(j,c,F,*a):
            orig=sub(F).copy()
            orig[:,:,2]*=(1+.5*S)/sub(fac)
            _,dist,_=change(j,orig,*PARAM)
            sub(F)[:,:,[0,2,3]]+=dist[:,:,None]
        field,b=v.solve(m,z,old,param,sea_amp=PARAM[0],water_factor=fac,coupling=hook)
        assert abs(b[1]+b[2]+b[3]-b[4])<.03
        np.savez(dest,values=field[[0,3,5,7]],budget=b)
        print(tag,m+1,flush=True)
    batch(task,range(12),3)
if __name__=='__main__':
    for kind in 'ON':run(kind)
