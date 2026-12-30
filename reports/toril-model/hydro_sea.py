"""Two-way sensitivity: recalculate moisture, including rain, for each multiplier."""
from hydro_network import *
import v3
from concurrent.futures import ThreadPoolExecutor
cache=Path(sys.argv[1]);work=cache/'h3'
v3.init(cache,Path(sys.argv[2]),True)
def trial(m):
    z,old=v3.inputs(m)
    for mode,alpha in [('E100',1.),('E075',.75),('E050',.5),('E040',.4),('E046',.46)]:
        if '--resume' in sys.argv and (work/f'{mode}{m}.npz').is_file():continue
        v,b=v3.solve(m,z,old,v3.parB,sea_amp=alpha)
        np.savez(work/f'{mode}{m}.npz',data=v,budget=b)
        print(mode,m+1,round(b[5],2),flush=True)
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(trial,range(12)))

