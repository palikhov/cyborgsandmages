"""Sub-grid diagnostics independent of V5 tuning. No feedback into the climate."""
from v5_sea import *
def bays():
    z=np.load(dest/'seros.npz')
    lon,lat,H,A=[z[k] for k in ['lon','lat','H','area']]
    T,U,V,old,eq=z['full'].transpose(1,0,2)
    wind=z['wind'];still=z['still']
    sites=list(csv.reader((D/'inner-sea-fetch.csv').open(encoding='utf-8-sig'),delimiter=';'))
    rows=[]
    for r in sites[1::8]+[['Всё море',0,0]]:
        name,x,y=r[:3];x,y=float(x),float(y)
        rad=np.hypot((lon-x)*np.cos(np.deg2rad(lat)),lat-y)*7140*np.pi/180
        ids=rad<120 if x else H>0
        def avg(t):return np.average(t[ids],weights=A[ids])
        for m in range(12):
            t=T[m]
            cold=ids&(H<13)
            # A short cold pulse without lateral or deep recharge. Time to reach -0.5 deg, no latent heat.
            def freeze(q):
                arr=np.maximum(t[cold]+.5,0)*4.09e6*H[cold]/(86400*q)
                return np.median(arr) if arr.size else ''
            rows.append([name,m+1,ids.sum(),np.min(t[ids]),avg(t),avg(old[m]),avg(t-still[m]),avg(t-wind[m]),avg(np.hypot(U[m],V[m]))*100,freeze(120),freeze(240)])
    save('bays','name month grid_cells min_C SST_C V4_C advection_C thermally_driven_C speed_cm_s days120 days240',rows)
def snow():
    elev=tf.imread(D/'toril-1372.tif')
    a=tf.imread(dest/'air-months.tif')
    rows=[]
    for r in csv.DictReader((D/'audit-v4/settlements.csv').open(encoding='utf-8-sig'),delimiter=';'):
        if r['en'] not in ['Tomrav','Valls']:continue
        i,j=int(r['i']),int(r['j'])
        for rad in (0,1):
            w=np.s_[(i-rad)*10:(i+1+rad)*10,(j-rad)*10:(j+1+rad)*10]
            h=elev[w].astype(float);land=water[w]==0
            def stretch(t):return t[...,i-rad:i+rad+1,j-rad:j+rad+1].repeat(10,-2).repeat(10,-1)
            for lapse in [4.5,5.6,6.5]:
                T=stretch(a[:12])-lapse/1000*(h-stretch(v.elev))
                P=stretch(a[12:24])
                frac=np.clip(.49+.12*np.tanh((T-8)/14)+stretch(.12*v.forest+.11*v.marsh-.25*v.sand-.3*v.ice),.04,.8)
                ret=np.minimum(P*frac,days[:,None,None]*np.minimum(7,.45+4.7*np.exp(.055*(T-26))))
                acc=(P-ret)/(1+np.exp((T-1.6)/2.3))
                temp=np.zeros_like(h);z=np.zeros_like(h)
                for k in range(24):
                    m=k%12
                    temp=np.maximum(0,temp+acc[m]-2.6*np.maximum(0,T[m])*days[m])
                    if k>=12:z+=temp>=10
                rows.append([r['en'],rad,lapse,h[land].max(),z[land].max(),(z[land]>=8).mean()*100,land.sum()])
    save('passes','settlement radius lapse max_elev max_months pct_8months pixels',rows)
if __name__=='__main__':bays();snow()
