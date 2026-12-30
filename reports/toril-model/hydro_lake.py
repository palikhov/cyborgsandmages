"""Test the effective cold-lake evaporation parameter on Deepwash, without altering V3."""
from hydro_network import *
import v3
from concurrent.futures import ThreadPoolExecutor
cache=Path(sys.argv[1]);work=cache/'h3'
v3.init(cache,Path(sys.argv[2]),True)
water=np.load(cache/'water.npy',mmap_mode='r')
share=(water==151).reshape(500,10,1000,10).mean((1,3))/np.maximum(.01,1-v3.land)
assert not (share*v3.sea).any()
def trial(m):
    z,old=v3.inputs(m)
    for mode,alpha in [('L75',.75),('L60',.60),('LC75',.75),('LC60',.60)]:
        if mode.startswith('LC') and m not in range(3,7):continue
        if '--resume' in sys.argv and (work/f'{mode}{m}.npz').exists():continue
        v,b=v3.solve(m,z,old,v3.parC if mode.startswith('LC') else v3.parB,water_factor=1-(1-alpha)*share)
        np.savez(work/f'{mode}{m}.npz',data=v,budget=b)
        print(mode,m+1,flush=True)
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(trial,range(12)))

