from v4_screen import *
import v4_screen as sim
def read(name):
    with (out/name).open(encoding='utf-8-sig') as f:return list(csv.reader(f,delimiter=';'))
r=read('air-trials.csv')
sim.inputs=[dict(np.load(work/f'init{m}.npz')) for m in range(12)]
for param in [(1.,0,0,1.),(1.,0,0,.6),(1.,.0524,0,.6),(1.,0,.0909,.6),(1.,.0524,.0909,1.),(1.,.0524,.0909,.75)]:
    val=sum(batch(lambda m:trial(m,param),range(12),3))
    print(param,np.round(val[:11],2),flush=True)
    r.append([*param,*val])
table('trials',' '.join(r[0]),r[1:])
scenarios=[]
base=np.array(r[1],float)[9:]
for i,row in enumerate(r[1:],1):
    z=np.array(row,float)
    loss=(z[9:]/base-1.)
    rms=np.sqrt(np.mean(loss[:6]**2))
    for drain in [0,10,30,60,100,200]:
        scenarios.append([i,*z[:4],drain,z[4]-drain,z[5],100*rms,100*max(abs(loss[:6])),100*np.sqrt(np.mean(loss[6:]**2)),int(z[4]>0 and z[5]>0 and max(abs(loss[:6]))<.1 and abs(z[4]-drain)<10 and drain>0)])
table('joint','id amp west south cold drain balance deepwash rms6_pct max6_pct rms10_pct accepted',scenarios)
