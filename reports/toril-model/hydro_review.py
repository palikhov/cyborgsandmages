"""Independent basin diagnostics and cold-lake sensitivity."""
from hydro_v3 import *
g=net['order']
sparse=load_npz(work/'input.npz')
r=[]
lat=90-(np.arange(500)[:,None]+.5)*.36
north=tf.imread(D/'magic/cover.tif')[10]>0
for tag in ['B','C']:
    f=forcing(tag)
    for name,mask in [('all',lat>-90),('north',lat>=38),('ridge',(lat>=38)&north)]:
        values=mask+np.zeros((500,1000))
        v=sumup(integrate(np.broadcast_to(values.ravel()[sel],(12,len(sel)))))
        p=sumup(integrate(f[0][1]*values.ravel()[sel]))
        for i in interest:
            if v[i,0]>0:r.append([tag,i,name,round(v[i,0]*1e6,3),*np.round(p[i]/v[i,0],3)])
write('divide','stage node area km2 '+' '.join('P'+str(i+1) for i in range(12)),r)
r=[]
for tag in ['B','E100','E075','E050','E046','E040','L75','L60']:
    f=forcing(tag)
    s=snowpack(f,2.6)
    q=route(f,s)
    for i in [39,151,140,65,99,12,35]:
        r.append([tag,i,*np.round([q['river'][i].sum(),f[1][i].sum(),f[2][i].sum(),q['out'][i].sum(),q['retain'][i].sum()],5)])
        if i in [39,151]:print(r[-1],flush=True)
write('lake-test','version node inflow P E release balance',r)

