"""Local B/C alternatives with coupled open-water forcing. Retain original GIS links."""
from hydro_v3 import *
results=[]
for suffix in ['75','60']:
    F=forcing('L'+suffix);s=snowpack(F,2.6);b=route(F,s)
    C=forcing('LC'+suffix);c=snowpack(C,2.6,s[0]);q=route(C,c,base=b)
    for tag,f,p,j in [('L'+suffix,F,s,b),('LC'+suffix,C,c,q)]:
        screen(tag,f,p,j,None)
        for i in [151,687,140,630,39]:
            rain,evap=(f[1][i],f[2][i]) if i<=152 else np.zeros((2,12))
            stored=months(j['retain'][i]) if i<=152 else np.zeros(12)
            values=np.stack([months(j['river'][i]),rain,evap,months(j['out'][i]),stored])
            assert np.max(abs(np.array([1,1,-1,-1,-1])@values))<1e-6
            for m,v in enumerate(np.c_[values.sum(1),values].T):
                results.append([tag,i,m,*np.round(v,7)])
                if m==0:print(tag,i,np.round(v,3))
write('deepwash','version node month inflow_km3 P_km3 E_km3 outflow_km3 dV_km3',results)
