"""Monthly check of the 500 hPa trajectory result and sensitivity to a lower transport level."""
from audit_dynamics import *
T=cube('B',[0])[0].astype(float)
annual=np.average(T,0,weights=days)
def release(m):
    raw=np.load(work/f'init{m}.npz')['F'][:,:,2]/(1+.5*S)
    win=.5+.5*np.cos(m*np.pi/6)
    src=np.stack([raw*wsrc*(.8+.4*win)*.0524*A,raw*ssrc*(1.2-.4*win)*.0909*A])*1e-6*days[m]
    axis=solar_month(m)[0]*(5.8+6*sm(L,11))
    zz=abs(Y-axis)
    adj=sm(T[m]+.0056*L*v.elev,7);anom=sm((T[m]-annual)*L,12)
    pressure=1013-4*np.exp(-(zz/10)**2)+8*np.exp(-((zz-29)/11)**2)-10*np.exp(-((zz-58)/11)**2)+6*np.exp(-((zz-82)/12)**2)-.43*anom
    ru,rv=unitwind(*grad(pressure*100))
    tx,ty=grad(adj)
    F=np.where(abs(Y)>=12,f,np.where(Y>0,1.,-1.)*.0000303)
    result=[]
    for level in (700,500):
        c=287*np.log(850/level)*.60/F
        for j,dst in enumerate([west,south]):
            values,path=track(ru-c*ty,rv+c*tx,src[j],dst,80)
            result.append([m+1,j+1,level,src[j].sum(),*np.round(values,4)])
    return result
r=sum(batch(release,range(12),3),[])
save('monthly-paths','month source level source_km3 x0 y0 tx ty day7_500 day7_1000 day7_1500 day10_1000 mean_closest_km',r)
for k in (700,500):
    for j in (1,2):
        for months_ in [range(1,13),[6,7,8]]:
            a=np.array([b for b in r if b[2]==k and b[1]==j and b[0] in months_])
            print(k,j,len(a),np.round(np.average(a[:,8:12],weights=a[:,3],axis=0),2))
