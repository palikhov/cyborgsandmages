"""Global A/B/C and the event without extra ridge lift (D)."""
from v4_air import *
PARAM=(1.,.0524,.0909,.60)
def solve(tag):
    k,m=tag
    target=work/f'{k}{m}.npz'
    if '--resume' in sys.argv and target.exists():return
    fac=np.ones_like(v.land);fac[box]-=.4*deep/np.maximum(.01,1-L)
    def hook(j,c,F,*a):
        orig=sub(F).copy()
        orig[:,:,2]*=(1+.5*S)/sub(fac)
        de,dist,moist=change(j,orig,*PARAM)
        assert abs(de+orig[:,:,2]-sub(F)[:,:,2]).max()<1.e-8
        sub(F)[:,:,[0,2,3]]+=dist[:,:,None]
        if k=='C':sub(c)[:,:,5:7]*=np.exp(1.5*v.phase[m]*crest)[:,:,None]
        hook.src=moist
        hook.dist=dist*days[m]
    data,budget=v.solve(m,*v.inputs(m),dict(A=v.parA,B=v.parB,C=v.parC,D=v.parC)[k],
                        sea_amp=PARAM[0],water_factor=fac,coupling=hook)
    np.savez(target,data=data,budget=budget,air=hook.src,dist=hook.dist)
    print(k,m,round(budget[5],2),flush=True)
if __name__=='__main__':
    batch(solve,[(k,m) for k in ['B','C','A','D'] for m in range(12) if k in 'AB' or v.phase[m]],3)
