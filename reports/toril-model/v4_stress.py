"""Additional sensitivities. Local atmospheric domain and equivalent annual river volumes."""
from v4_screen import *
import v4_screen as sim
sim.inputs=[dict(np.load(work/f'init{m}.npz')) for m in range(12)]
def read(n):
    with (out/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
ref=float(next(r['underdark'] for r in read('year') if r['stage']=='B' and r['node']=='39'))
t=[]
for amp,f in [(1,.8),(1,.9),(1,1),(1,1.1),(1,1.2),(.9,1),(1.1,1)]:
    z=sum(batch(lambda m:trial(m,(amp,.0524*f,.0909*f,.60)),range(12),3))
    t.append([amp,f,z[2]+z[3],z[0],z[0]-ref,z[1],z[5],z[7]])
    print(t[-1],flush=True)
table('stress','amp scale export_km3 surplus fixed_drain_balance deepwash_net Great_Dale Chondath',t)
t=[];lakes=read('levels');flows=read('rivers')
for s in ['B','C']:
    lake=next(r for r in lakes if r['node']=='23' and r['version']==s)
    path=[23]
    while net['down'][path[-1]]!=-1:path.append(int(net['down'][path[-1]]))
    assert path==[23,776,106,822,808,175]
    for i in ['808','475']:
        q=float(next(r['mean_Q'] for r in flows if r['stage']==s and r['node']==i))
        v0=q*86400*366*1.e-9
        src=float(lake['release_km3']) if i=='808' else v0
        for share in [0,.05,.2]:
            t.append([s,i,'Riftlake' if i=='808' else 'whole',src,share,share*src,(v0-share*src)*1.e9/86400/366])
table('south','stage node source routed_km3 fraction unavailable_km3 equivalent_Q',t)
