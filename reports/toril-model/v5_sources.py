"""Trace returns to the real catchment for ocean source sectors, with a step-size test."""
from v5_global import *
import v4_screen as sc
def trace(m):
    uv=np.load(cache/f'path{m}.npz')['uv']
    z,old=initial(m)
    rows=[]
    def hook(j,c,F,cap,loss,pet):
        for name,bounds in [('W',(-104,-77,28,50)),('SW',(-87,-67,13,28))]:
            for step in [3,1]:
                dep,_,log=fly(m,F[:,:,2],uv,step,bounds)
                weight=days[m]*1e-6*fraction
                total=log[0][1]*weight
                catch=(sub(dep)*(sc.land+sc.waterarea)).sum()*weight
                surface=(dep*Ar*v.sea).sum()*weight
                assert abs((dep*Ar).sum()*weight-total)<1.e-5
                rows.append([m+1,name,step,total,catch,surface,100*catch/total])
        raise Done()
    try:v.solve(m,z,old,v.parB,sea_amp=1.,water_factor=1-.4*DP,coupling=hook)
    except Done:pass
    return rows
if __name__=='__main__':
    totals=sum(batch(trace,range(12),2),[])
    save('origin','month sector step_hours lifted_km3 basin_return_km3 sea_return_km3 basin_pct',totals)
    for name in ['W','SW']:
        for step in [1,3]:
            for season in [range(1,13),[6,7,8]]:
                a=np.sum([r[3:6] for r in totals if r[0] in season and r[1]==name and r[2]==step],0)
                print(name,step,season,a,100*a[1]/a[0])
