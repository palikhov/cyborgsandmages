"""Fixed-boundary sensitivity, then fully global calculations."""
from v5_air import *
import v4_screen as sc
def test(m,amp,f):
    d=inputs[m]
    c,F,q=[d[k].copy() for k in ('co','F','q')]
    base=F[:,:,2].copy()
    e=(amp-1)*F[:,:,1]
    F[:,:,1]*=amp
    F[:,:,[0,2,3]]+=(e+f*d['delta'])[:,:,None]
    assert F.min()>=-1.e-7
    args=[c,F+d['rhs'],q,d['cap'],d['loss'],d['pet']]
    n=v.lib.solve(*q.shape[:2],*(ct.c_void_p(t.ctypes.data) for t in args));assert n>0
    p=(c[:,:,5]*q[:,:,0]+.68*np.maximum(0,q[:,:,0]-d['cap']))*days[m]
    ret=np.minimum(p*(1-d['loss']),days[m]*d['pet'])/np.maximum(.01,L[box])
    evaporation=base*days[m]/np.maximum(.01,1-L[box])/(1-.4*DP[box])
    exposure=evaporation*(sc.waterarea-.4*deep*A+(amp-1)*S*A)
    bal=((p-ret)*sc.land+p*sc.waterarea-exposure).sum()*1.e-6
    return np.r_[bal,(p*sc.wts).sum((1,2)),(F[:,:,1]*A).sum()*days[m]*1e-6]
def screen():
    global inputs
    inputs=[dict(np.load(cache/f'reg{m}.npz')) for m in range(12)]
    rows=[]
    for amp,f in [(1,0),(1,.15),(1,.3),(1,.45),(.85,.15),(.85,.30),(.70,.15),(.70,.3),(.55,.15),(.55,.3),(.75,0),(.6,0)]:
        a=sum(batch(lambda m:test(m,amp,f),range(12),4))
        rows.append([amp,f,*a]);print(amp,f,np.round(a[:9],1),int(a[-1]),flush=True)
        save('screen','sea_factor upper_fraction surplus '+' '.join(k.replace(' ','_') for k in sc.reg)+' seaE',rows)
if __name__=='__main__':screen()
