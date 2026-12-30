"""Pre-screen normalized side-branch export, water loss and groundwater scenarios."""
from v4_air import *
from itertools import product
net=dict(np.load(root/'h3/graph.npz'))
mat=load_npz(root/'h3/input.npz')
wet=load_npz(root/'h3/wet.npz')
def weights(i):
    dest=np.arange(len(net['down']))
    for j in net['order'][::-1]:
        if j!=i and net['down'][j]>=0:dest[j]=dest[net['down'][j]]
    inside=dest==i
    def sumgrid(z):return sub(np.asarray(z.sum(axis=0)).reshape(500,1000))
    return sumgrid(mat[np.repeat(inside,int(net['lag']))]),sumgrid(wet[inside[:wet.shape[0]]])
land,waterarea=weights(39);dl,dw=weights(151)
mask=np.load(root/'study/masks.npz')
reg=['Great Dale','Forest of Lethyr','Chondath','Thay','Cormyr','The Shaar','Rashemen','Sword Coast','Chondalwood','Anauroch','Thesk','Aglarond','Sembia','Dalelands','Impiltur','Mulhorand']
wts=np.stack([unit(sub(mask[k]))*A for k in reg])
def trial(m,param):
    d=inputs[m]
    c,F,q=[d[k].copy() for k in ('co','F','q')]
    ocean=apply(m,c,F,param)
    args=[c,F+d['rhs'],q,d['cap'],d['loss'],d['pet']]
    assert all(a.dtype==np.float64 and a.flags.c_contiguous for a in args)
    n=v.lib.solve(*q.shape[:2],*(ct.c_void_p(t.ctypes.data) for t in args));assert n>0
    p=(c[:,:,5]*q[:,:,0]+.68*np.maximum(0,q[:,:,0]-d['cap']))*days[m]
    ret=np.minimum(p*(1-d['loss']),days[m]*d['pet'])/np.maximum(.01,L)
    amp,W,H,cold=param
    evaporation=d['F'][:,:,2]*days[m]/np.maximum(.01,1-L)/(1+.5*S)*(1+(amp-1)*S)
    deepbal=((p-ret)*dl+(p-evaporation)*dw+(1-cold)*evaporation*deep*A).sum()*1.e-6
    bal=((p-ret)*land+(p-evaporation)*waterarea+(1-cold)*evaporation*deep*A).sum()*1.e-6
    return np.r_[bal,deepbal,*ocean,((p-d['base'])*A).sum()*1.e-6,(p*wts).sum((1,2))]
def screen(params):
    global inputs
    inputs=[dict(np.load(work/f'init{m}.npz')) for m in range(12)]
    res=[]
    for param in params:
        a=np.sum(batch(lambda m:trial(m,param),range(12),4),0)
        print(param, np.round(a[:13],1),flush=True)
        res.append([*param,*a])
        np.savetxt(work/'progress.txt',res,fmt='%.5f')
    table('air-trials','amp west south cold sustainable_surplus deepwash_net west_km3 south_km3 delta_P_domain '+' '.join(k.replace(' ','_') for k in reg),res)
if __name__=='__main__':
    pars=[(1.5,0,0,1.),(.85,0,0,.6),(.85,.25,.25,.6),(.85,.5,.5,.6),(.85,.4,.1,.6),(.85,.1,.4,.6)]+[(amp,round((.054+(amp-.85)*.106)*w,4),round((.054+(amp-.85)*.106)*s,4),.6) for amp in [.85,1.,1.15,1.3,1.5] for w,s in [(1,1),(1.25,.7),(.75,1.3)]]
    screen(pars)
