"""Stress test, branch intensity independent of the fraction of successful trajectories."""
from audit_land import *
import v4_screen as sim
sim.inputs=[dict(np.load(root/f'v4/init{m}.npz')) for m in range(12)]
r=[]
for name in ['full','half_summer','no_summer','no_south','no_west']:
    def task(m):
        w=0 if name=='no_west' else .0524
        ratio={'no_south':0,'half_summer':.5 if m in slices[2] else 1,'no_summer':0 if m in slices[2] else 1}.get(name,1)
        return sim.trial(m,(1.,w,.0909*ratio,.60))
    a=sum(batch(task,range(12)))
    r.append([name,*np.round(a,4)])
    print(name,*np.round(a[:11],2),flush=True)
save('branches','test surplus deep west south delta_P_domain '+' '.join(k.replace(' ','_') for k in sim.reg),r)
