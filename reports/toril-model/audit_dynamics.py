"""Global, diagnostic seasonal circulation. No feedback into V4."""
from audit_land import *
from scipy.ndimage import map_coordinates, gaussian_filter
def sm(a,n):return gaussian_filter(a,n,mode=('nearest','wrap'))
co=np.cos(np.deg2rad(Y));f=2*(2*np.pi/86400)*np.sin(np.deg2rad(Y))
dx=7140000*np.deg2rad(.36)
def grad(a):return (np.roll(a,-1,1)-np.roll(a,1,1))/(2*dx*co),-np.gradient(a,axis=0)/dx
def unitwind(px,py):
    d=1/86400
    return -(d*px+f*py)/(d*d+f*f)/1.2,(f*px-d*py)/(d*d+f*f)/1.2
def sample(q,x,y):
    return map_coordinates(q,[(90-y)/.36-.5,((x+180)/.36-.5)%1000],order=1,mode='nearest')
def track(u,w,src,target,steps):
    # Release from every significant donor cell. Carry only weights. No precipitation losses.
    iy,ix=np.where(src>src.max()*.0001)
    a=src[iy,ix];a=a/a.sum()
    lon=x[0,ix].copy();lat=y[iy,0].copy()
    x0=(target*A*x).sum();y0=(target*A*y).sum()
    def distance():
        b=np.sin(np.deg2rad(lat-y0)/2)**2+np.cos(np.deg2rad(lat))*np.cos(np.deg2rad(y0))*np.sin(np.deg2rad(lon-x0)/2)**2
        return 14280*np.arcsin(np.sqrt(np.clip(b,0,1)))
    best=distance()
    sx=np.sum(a*lon);sy=np.sum(a*lat)
    path=[[sx,sy]]
    for i in range(steps):
        dl=10800/7140000*180/np.pi
        def step(xx,yy):return dl*sample(u,xx,yy)/np.maximum(.15,np.cos(np.deg2rad(yy))),dl*sample(w,xx,yy)
        j,k=step(lon,lat)
        jj,kk=step(lon+.5*j,lat+.5*k)
        lon+=jj;lat=np.clip(lat+kk,-85,85);best=np.minimum(best,distance())
        if (i+1)%8==0:path.append([a@lon,a@lat])
        if i==55:week=[100*a@(best<=limit) for limit in [500,1000,1500]]
    return [sx,sy,x0,y0,*week,100*a@(best<=1000),a@best],path
def main():
    T,U,V,P=cube('B',[0,1,2,3]).astype(float)
    oce=flat(water>=153)
    trans=[];traces=[];cells=[];belts=[];sst=[];gyres=[];wind=[];supplies=[]
    for m in range(12):
        dry=v.inputs(m)[0]['seaT'];sst.append(dry+warm(m))
        b=np.load(work/f'B{m}.npz')
        raw=np.load(work/f'init{m}.npz')['F'][:,:,2]/(1+.5*S)
        win=.5+.5*np.cos(m*np.pi/6)
        supplies.append(np.stack([raw*wsrc*(.8+.4*win)*.0524*A,raw*ssrc*(1.2-.4*win)*.0909*A])*1e-6*days[m])
        assert np.allclose(supplies[-1].sum((1,2)),b['air'],rtol=.0001)
    colonies={'Faerûn':(-82,-22,7,60),'Trackless':(-108,-76,8,53),'Inner':(-62,-34,25,41),'Kara-Tur':(-12,43,3,41),'Zakhara':(-38,-10,-23,4),'Maztica':(-130,-107,10,33),'Osse':(77,146,-33,21),'Katashaka':(-130,-91,-46,1)}
    sst=np.stack(sst);sunC=np.array([solar_month(m)[0] for m in range(12)])
    for idx,ii in enumerate(slices,1):
        u,n=mean(U,ii),mean(V,ii);temp=mean(T,ii);season=mean(sunC,ii)
        coast=sm(L,11);axis=season*(5.8+6*coast)
        zz=abs(Y-axis)
        # Analytic, sea-level reference. Continental pressure anomaly relative to annual mean.
        adj=sm(temp+.0056*L*v.elev,7)
        anom=sm((temp-np.average(T,0,weights=days))*L,12)
        pressure=1013-4*np.exp(-(zz/10)**2)+8*np.exp(-((zz-29)/11)**2)-10*np.exp(-((zz-58)/11)**2)+6*np.exp(-((zz-82)/12)**2)-.43*anom
        gx,gy=grad(pressure*100);ru,rv=unitwind(gx,gy)
        tx,ty=grad(adj);fr=1.e6*np.hypot(tx,ty)
        valid=(abs(Y)>=12)&(abs(Y)<=70);F=np.where(abs(Y)>=12,f,np.where(Y>0,1.,-1.)*.0000303)
        def upper(mult):
            c=287*np.log(850/500)*mult/F
            return ru-c*ty,rv+c*tx
        uu,vv=upper(.60)
        a,b=mean(sst,ii),mean(sst,ii)-np.average(np.stack([uncoupled(m) for m in ii]),axis=0,weights=days[ii])
        # Wind stress curl and interior meridional volume transport per metre of basin width.
        speed=np.hypot(u,n);taux,tauy=[sm(1.2*.0013*speed*f0,6) for f0 in [u,n]]
        curl=grad(tauy)[0]-grad(taux*co)[1]/co
        sver=curl/(1025*(4*np.pi/86400)*co/7140000)
        offshore=(sm(oce,7)>.97)&(abs(Y)>=10)&(abs(Y)<60)
        good=(abs(Y)<75)
        layers=[u,n,np.where(good,pressure,-9999),np.where(valid,uu,-9999),np.where(valid,vv,-9999),np.where(good,fr,-9999),
                np.where(L<1,a,-9999),np.where(L<1,b,-9999),np.where(offshore,sver,-9999)]
        tif('season-'+str(idx),np.stack(layers).astype('f4'))
        wind.append([u,n])
        for north in [1,-1]:
            lat=Y[:,0]*north
            def band(lo,hi,field,fn=np.argmax):
                i=np.flatnonzero((lat>=lo)&(lat<hi))
                return Y[i[fn(field.mean(1)[i])],0]
            belts.append([idx,north,axis.mean(),band(15,45,pressure),band(44,73,pressure,np.argmin),
                 band(30,65,fr),band(20,65,uu),band(22,70,u)])
        for region,(l,r,b0,t0) in colonies.items():
            select=((X>=l)&(X<=r)&(Y>=b0)&(Y<=t0))
            mask=select*valid;h=mask&(np.hypot(u,n)>1)&(np.hypot(ru,rv)>1)
            turn=np.rad2deg(np.arccos(np.clip((u*ru+n*rv)/np.maximum(1e-6,np.hypot(u,n)*np.hypot(ru,rv)),-1,1)))
            w=select*(v.sea if region=='Inner' else oce)
            wet=select*offshore
            if w.sum()>0:
                gyres.append([idx,region,avg(a,w),avg(b,w),avg(sver,wet) if wet.any() and region!='Inner' else '',avg(u,w),avg(n,w)])
            cells.append([idx,region,avg(pressure,select),avg(u,select),avg(n,select),avg(uu,mask),avg(vv,mask),avg(turn,h) if h.any() else '',avg(turn>90,h)*100 if h.any() else ''])
        # Keep the two sources in their original V4 proportions.
        for j,dst in enumerate([west,south]):
            src=np.stack(supplies)[ii,j].sum(0)
            for mult in [0,.45,.60,.75]:
                xw,yw=(u,n) if not mult else upper(mult)
                values,path=track(xw,yw,src,dst,80)
                trans.append([idx,j+1,mult,src.sum(),*np.round(values,4)])
                if mult in (0,.60):traces.append([idx,j+1,mult,np.around(path,3).tolist(),values[2:4]])
        print('season',idx,flush=True)
    save('belts','season hemisphere convergence_mean_deg subtropical_high subpolar_low steep_gradient upper_westerly surface_westerly',belts)
    save('transport','season source scale source_km3 x0 y0 tx ty day7_500 day7_1000 day7_1500 day10_1000 mean_closest_km',trans)
    save('dynamics','season sector pressure u v u500 v500 angle reversed_pct',cells)
    save('ocean','season sector SST delta_SST interior_Sv_per_1000km u v',gyres)
    (audit/'paths.json').write_text(json.dumps(traces),encoding='utf8')
    # Monsoon diagnostic, independent wind and precipitation conditions.
    w0,w1=np.asarray(wind)[[0,2]]
    turn=np.rad2deg(np.arccos(np.clip((w0*w1).sum(0)/np.maximum(.001,np.hypot(*w0)*np.hypot(*w1)),-1,1)))
    rev=(turn>=120)&(np.minimum(np.hypot(*w0),np.hypot(*w1))>=1)
    ss=P[3:9].sum(0);local=np.where(Y>0,ss,P.sum(0)-ss);contrast=(local-(P.sum(0)-local))/183
    rain=(local>=.60*P.sum(0))&(contrast>=1.0)
    mon=rev.astype('u1')+2*rain
    tif('monsoon',np.stack([turn,contrast,mon]).astype('f4'))
    results=[]
    reg=dict(np.load(root/'regions.npz'));reg.update(dict(np.load(root/'study/masks.npz')))
    reg.update({'Southeast Zakhara':L*((X>=-22)&(X<-10)&(Y>=-18)&(Y<-5)),'South Shou Lung':reg['Shou Lung']*(Y<25),'Inner Sea':v.sea})
    for k,w in reg.items():
        if w.shape==L.shape and w.any():results.append([k,avg(rev,w)*100,avg(rain,w)*100,avg(mon==3,w)*100,avg(local,w),avg(P.sum(0)-local,w)])
    save('monsoon','region reversal_pct wet_summer_pct both_pct warm_P cool_P',results)
if __name__=='__main__':main()
