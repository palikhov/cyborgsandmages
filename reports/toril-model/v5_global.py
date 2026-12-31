"""V5 global monthly atmosphere. No V4 destination masks or branch coefficients."""
from v5_air import *
import time
fraction=.24
def solve(item):
    tag,m=item
    fn=cache/f'{tag}{m}.npz'
    if '--resume' in sys.argv and fn.exists():return
    z,old=initial(m)
    delta=np.load(cache/f'path{m}.npz')['delta']*fraction
    def hook(j,c,F,cap,loss,pet):
        F[:,:,[0,2,3]]+=delta[:,:,None]
        assert F.min()>=-1.e-10 and abs((delta*Ar).sum())<1.e-5
        if tag=='C':sub(c)[:,:,5:7]*=np.exp(1.5*v.phase[m]*crest)[:,:,None]
    st=time.time()
    data,b=v.solve(m,z,old,dict(A=v.parA,B=v.parB,C=v.parC)[tag],sea_amp=1.,water_factor=1-.4*DP,coupling=hook)
    np.savez(fn,data=data,budget=b)
    print(tag,m+1,b[0],round(time.time()-st,1),round(b[4],3),flush=True)
if __name__=='__main__':
    batch(solve,[(tag,m) for tag in sys.argv[3] for m in range(12) if tag!='C' or v.phase[m]],4)
