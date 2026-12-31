"""V5 water balance, same land storage and outlet rules as V4. No writing into V4."""
from v5_sea import *
if '--pilot' not in sys.argv:cache=root/'v5-final'
import hydro_v3 as h
from hydro_v3 import months,DAYS
regions=np.load(root/'regions.npz')
karst=np.clip(sum(regions[k].ravel()[h.sel] for k in ['Cormyr','Cormanthor','Dalelands'])/np.maximum(.01,h.land[h.sel]),0,1)
weights=h.integrate(np.broadcast_to(karst,(12,len(karst))))[:,0]*1.e6
pct=np.clip(weights/np.maximum(.001,h.net['direct']),0,1)
def ground(q,base):
    fractions=.16*pct.copy();fractions[[39,12]]=.05
    recharge=q*fractions[:,None]
    release,initial=h.smooth_release(recharge,180,base['groundwater']['init'] if base else None)
    q+=release-recharge
    return dict(recharge=recharge,release=release,init=initial)
def run(tags):
    baseline=None;initial=None
    rows=[];snow=[];rivers=[]
    for tag in tags:
        ref=baseline if tag=='C' else None
        f=h.forcing(tag,cache,.6)
        pack=h.snowpack(f,2.6,None if ref is None else ref['snow'])
        q=h.route(f,pack,40,1,1,ref,0,aquifer=ground)
        q['snow']=pack[0]
        if tag=='B':baseline=q
        temp=np.zeros((12,500000),dtype='f4')
        for name,z in [('swe',pack[1]),('runoff',pack[3]),('melt',pack[2])]:
            temp[:,h.sel]=z
            np.save(cache/f'{tag}-{name}.npy',temp.reshape(12,500,1000))
        k=39
        net=q['retain'][k]
        rate=1-np.exp(-1/(DAYS*4))
        leak,start=h.lake(net,np.full(DAYS,rate),initial if tag=='C' else None)
        if tag=='B':initial=start
        cum=(net-leak).cumsum()
        springs=months(q['groundwater']['release'][k])
        rivers_in=months(q['river'][k])-springs
        z=np.array([rivers_in,springs,f[1][k],f[2][k],months(net),months(leak),months(net-leak)])
        assert abs(z[0]+z[1]+z[2]-z[3]-z[4]).max()<1.e-6
        level=cum*1000/h.sfc[k]
        for m,vals in enumerate(np.c_[z.sum(1),z].T):
            rows.append([tag,m,*vals,level[days[:m].sum()-1 if m else -1]])
        for i in [481,484,389,392,425,449,513,475,808,386,687,630]:
            flows=q['river'][i]*1.e9/86400
            rivers.append([tag,i,flows.mean(),flows.max(),*months(flows)/days])
        print(tag,np.round(z.sum(1),3),flush=True)
        save('balance','stage month rivers springs P E available outlet storage level_m',rows)
        save('flows','stage node annual_m3_s peak_m3_s '+' '.join(v.names),rivers)
if __name__=='__main__':run(sys.argv[3])
