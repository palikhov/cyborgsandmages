"""V4 uses V3 finite volumes. Screen in a subdomain with fixed V3 boundary, then solve globally."""
import v3 as v
from v3 import np,sys,Path,ct,days,D,ThreadPoolExecutor
from scipy.sparse import load_npz
import csv,json
root=Path(sys.argv[1]);work=root/'v4';work.mkdir(exist_ok=True)
out=D/'v4';out.mkdir(exist_ok=True)
v.init(root,Path(sys.argv[2]),True)
def table(name,fields,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';');w.writerow(fields.split());w.writerows(rows)
# All couplings vanish outside this domain. Fluxes elsewhere are still free in final runs.
box=np.s_[75:223,193:457]
A=v.area[box[0]]
def sub(t):return t[box]
x=v.XX[:,box[1]];y=v.YY[box[0]]
L=sub(v.land);S=sub(v.sea)
water=np.load(root/'water.npy',mmap_mode='r')
def fraction(mask):return mask.reshape(500,10,1000,10).mean((1,3))[box]
ocean=fraction(water>=153)
deep=fraction(water==151)
assert (deep*S).max()==0
def g(a,b,c,d):return np.exp(-((x-a)/c)**2-((y-b)/d)**2)
edge=np.minimum(np.clip((y-11)/4,0,1)*np.clip((60-y)/4,0,1),np.clip((x+108)/5,0,1)*np.clip((-17-x)/5,0,1))
def unit(f):return f/(A*f).sum()
west=unit(edge*(g(-48.5,35,9.7,4.1)+.60*g(-40.5,37,5,4.3)))
south=unit(edge*(g(-50,30.6,6,4.5)+.34*g(-41,32,6,5)))
wsrc=edge*g(-87,37,12,11)*ocean/np.maximum(.01,1-L)
ssrc=edge*g(-73,22,12,8)*ocean/np.maximum(.01,1-L)
# Western segment of the Storm Horns, only in the spring anomaly.
crest=g(-60.4,38.57,1.05,.48)*np.clip(.35+sub(v.elev)/950,0,1)
def change(m,F,amp,W,H,cold):
    raw=F[:,:,2]/(1+.5*S)
    new=raw*(1+(amp-1)*S)-raw*(1-cold)*deep/np.maximum(.01,1-L)
    winter=.5+.5*np.cos(m*np.pi/6)
    a=raw*wsrc*W*(.8+.4*winter)
    b=raw*ssrc*H*(1.2-.4*winter)
    assert ((a+b)<=new+1.e-8).all()
    w=(a*A).sum();s=(b*A).sum()
    redistribution=w*west+s*south-a-b
    assert abs((redistribution*A).sum())<1.e-6
    return new-F[:,:,2],redistribution,np.array([w,s])*days[m]*1e-6
def apply(m,coef,F,params,front=0):
    amp,W,H,cold=params
    de,red,q=change(m,F,amp,W,H,cold)
    F[:,:,[0,2,3]]+=(de+red)[:,:,None]
    F[:,:,1]*=(1+(amp-1)*S)/(1+.5*S)
    coef[:,:,5:7]*=np.exp(front*v.phase[m]*crest)[:,:,None]
    return q
class Ready(Exception):pass
def prepare(m):
    if (work/f'init{m}.npz').exists():return
    data=np.load(root/'v3'/f'B{m}.npz')['data'].astype(float)
    def cache(j,co,F,cap,loss,pet):
        r=data[8];p=data[3];frac=r/np.maximum(p,1.e-20)
        q=np.stack([r,data[5]*frac,(p-data[6])*frac,r],axis=2)
        c=sub(co).copy();rhs=np.zeros_like(sub(F))
        for k,(i,ax) in enumerate([(1,1),(-1,1),(1,0),(-1,0)]):
            loc=[np.s_[:,0],np.s_[:,-1],np.s_[0,:],np.s_[-1,:]][k]
            rhs[loc]+=c[loc][...,k,None]*sub(np.roll(q,i,axis=ax))[loc]
            c[loc][...,k]=0
        np.savez(work/f'init{m}.npz',co=c,F=sub(F),cap=sub(cap),loss=sub(loss),pet=sub(pet),
            q=sub(q),rhs=rhs,base=sub(p),T=sub(data[0]))
        raise Ready()
    try:v.solve(m,*v.inputs(m),v.parB,coupling=cache)
    except Ready:pass
    print('prepared',m,flush=True)
def batch(fn,jobs,count=3):
    with ThreadPoolExecutor(max_workers=count) as pool:return list(pool.map(fn,jobs))
if __name__=='__main__' and 'prepare' in sys.argv:batch(prepare,range(12))
