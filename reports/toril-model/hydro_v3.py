"""Hydrology for Toril V3. Usage and conventions in hydro-v3/README.md."""
from hydro_network import *
from scipy.sparse import load_npz
from scipy.signal import lfilter
from zones import days
cache=Path(sys.argv[1]);work=cache/'h3'
net=dict(np.load(work/'graph.npz'));lag=int(net['lag'])
N=len(net['down'])
sel=np.flatnonzero(net['landarea']>0)
land_area=net['landarea'][sel]
matrix=load_npz(work/'input.npz');lakes=load_npz(work/'wet.npz')
active=np.flatnonzero(np.diff(matrix.indptr));matrix=matrix[active][:,sel]
dest=active//lag
sfc=net['lakeArea']
stat=np.load(cache/'static.npz')
land,forest,marsh,sand,ice=[stat[n].ravel() for n in ['land','forest','marsh','sand','ice']]
width=net['length']
seq=net['order'];down=net['down']
weather=rows('watersheds')
names={int(t['id']):t['ru'] for t in weather}
timestep=np.repeat(np.arange(12),days);DAYS=len(timestep)
start=np.r_[0,days.cumsum()[:-1]]
def months(x):return np.add.reduceat(x,start,axis=-1)
def daily(x):return (x/days)[...,timestep]
def sumup(a):
    v=a.copy()
    for j in seq:
        if down[j]>=0:v[down[j]]+=v[j]
    return v
def integrate(mm):
    v=np.zeros((N,12))
    np.add.at(v,dest,matrix@mm.T*1e-6)
    return v
def forcing(label,folder=None,deep_factor=None):
    z=[];prec=[];ev=[];tmp=[];extras=[];check=[]
    share=None
    for m in range(12):
        key='B' if label in ('C','D') and m not in range(3,7) else label
        if label.startswith('LC') and m not in range(3,7):key='L'+label[2:]
        with np.load((folder or (work if key.startswith(('E','L')) else cache/'v3'))/f'{key}{m}.npz') as f:
            data=f['data'];bud=f['budget']
        t,p,s,e,melt,vap=[data[i].ravel().astype(float) for i in [0,3,4,7,11,12]]
        # V3 stores grid-mean evaporation. Separate land recycling and additional ice vapor.
        frac=np.clip(.49+.12*np.tanh((t-8)/14)+.12*forest+.11*marsh-.25*sand-.3*ice,.04,.80)
        ret=np.minimum(p*frac,days[m]*np.minimum(7,.45+4.7*np.exp(.055*(t-26))))
        openE=np.maximum(0,e-land*ret-vap)/np.maximum(.01,1-land)
        prec.append(lakes@p*1e-6)
        if key.startswith('L') or deep_factor is not None:
            alpha=deep_factor if deep_factor is not None else float(key[-2:])/100.
            if share is None:share=(np.load(cache/'water.npy',mmap_mode='r')==151).reshape(500,10,1000,10).mean((1,3)).ravel()/np.maximum(.01,1-land)
            raw=openE/(1-(1-alpha)*share)
            ev.append(lakes@raw*1e-6);ev[-1][151]*=alpha
        else:ev.append(lakes@openE*1e-6)
        tmp.append(lakes@t/np.maximum(sfc,.01))
        # Exact V3 budget for the sea avoids the small area quadrature error at coasts.
        check.append([label,m+1,bud[5],ev[-1][39],ev[-1][39]-bud[5]])
        assert abs(ev[-1][39]-bud[5])<.1
        ev[-1][39]=bud[5]
        extras.append(bud[7:9])
        z.append(np.stack([a[sel] for a in [t,p,s,ret]]))
    return np.stack(z,axis=1),np.stack(prec,1),np.stack(ev,1),np.stack(tmp,1),np.array(extras),check
def snowpack(forcing,dd,seed=None):
    t,p,s,ret=forcing[0]
    # Remove exactly the V3 recycling demand, split proportionally into liquid and solid.
    acc=s*(1-ret/np.maximum(p,1e-15))
    rain=np.maximum(0,p-ret-acc)
    cap=dd*np.maximum(0,t)*days[:,None]
    if seed is None:
        # One previous year from bare ground sets the seasonal store. Additional firn is tracked separately.
        seed=np.zeros_like(t[0])
        for m in range(12):seed=np.maximum(0,seed+acc[m]-cap[m])
    pack=seed.copy();melt=[];swe=[]
    for m in range(12):
        pack+=acc[m];release=np.minimum(pack,cap[m]);pack-=release
        swe.append(pack.copy());melt.append(release)
    melt=np.stack(melt);swe=np.stack(swe)
    runoff=rain+melt
    assert np.max(np.abs(np.diff(np.vstack([seed,swe]),axis=0)+ret+runoff-p))<1e-5
    return seed,swe,melt,runoff
def shift(a,ref,n):
    # A repeated normal year supplies water already in transit on day 1.
    if n==0:return a
    if n>=DAYS:return np.roll(ref,n)
    return np.concatenate([ref[...,-n:],a[...,:-n]],axis=-1)
def smooth_release(dailyin,tau,initial=None):
    # Continuous linear store at daily resolution; steady cyclic initial conditions for the normal year.
    f=np.exp(-1/tau)
    if initial is None:
        initial=(dailyin@((1-f)*f**np.arange(DAYS,0,-1)))/(1-f**DAYS)
    q,end=lfilter([1-f],[1,-f],dailyin,axis=-1,zi=initial[:,None])
    assert np.max(abs(dailyin.sum(1)-q.sum(1)-(end[:,0]-initial)/(1-f)))<1e-7
    return q,initial
def local(pack,speed,scale,base=None,pulse=0):
    fast=np.clip(.54-.23*forest[sel]-.28*marsh[sel]+.11*sand[sel]+.21*ice[sel],.18,.86)
    stores=[];pairs=[];result=np.zeros((N,DAYS))
    for k,(part,tau) in enumerate([(fast,2.5),(1-fast,54.)]):
        rates=matrix@(pack[3]*part).T*1e-6
        x=daily(rates)
        # A separate, local, volume-preserving storm timing experiment.
        if pulse:
            fraction,span,response=pulse
            lon=(sel%1000+.5)*.36-180;lat=90-(sel//1000+.5)*.36
            for m,begin,mask in [
                (4,7,(lon>=-62.8)&(lon<=-56.4)&(lat>=37.5)&(lat<=40.7)),
                (3,16,(lon>=-76)&(lon<=-66)&(lat>=43)&(lat<=49))]:
                rain=pack[3][m]-pack[2][m]
                affected=rain*mask*fraction
                amount=1e-6*(matrix@(affected*part))
                x[:,timestep==m]-=amount[:,None]/days[m]
                eventfast=np.maximum(fast,response)
                amount=1e-6*(matrix@(affected*(eventfast if k==0 else 1-eventfast)))
                x[:,start[m]+begin:start[m]+begin+span]+=amount[:,None]/span
            assert x.min()>-1e-9
        pairs.append(x)
        past=base['pairs'][k] if base else x
        lags=np.rint((active%lag)*40/speed).astype(int)
        d=np.arange(DAYS)[None,:]-lags[:,None]
        idx=np.arange(len(active))[:,None]
        x=np.where(d<0,past[idx,d%DAYS],x[idx,d%DAYS])
        qin=np.zeros_like(result);np.add.at(qin,dest,x)
        q,store=smooth_release(qin,tau*scale,base['stores'][k] if base else None)
        stores.append(store);result+=q
    assert np.max(abs(months(pairs[0]+pairs[1])-matrix@pack[3].T*1e-6))<1e-8
    return result,pairs,stores
def lake(x,rate,initial):
    # Active storage relative to sill. Below it, no outlet discharge.
    def advance(s):
        q=np.zeros(DAYS)
        for i,a in enumerate(x):
            s+=a;q[i]=max(0.,s)*rate[i];s-=q[i]
        return q,s
    if initial is None:
        if x.sum()<=0:initial=-max(0,x.cumsum().max())
        else:
            a,b=-2*np.abs(x).sum(),2*np.abs(x).sum()+max(x)/rate.min()
            for _ in range(48):
                mid=(a+b)*.5
                if advance(mid)[1]>mid:a=mid
                else:b=mid
            initial=.5*(a+b)
    return advance(initial)[0],initial
def route(force,pack,speed=40,scale=1,lscale=1,base=None,pulse=0,skip=(),aquifer=None):
    river,pairs,stores=local(pack,speed,scale,base,pulse)
    groundwater=aquifer(river,base) if aquifer is not None else None
    hold=integrate(pack[3])-months(river)
    inlake=daily(force[1]-force[2])
    lakes0={};retained=np.zeros_like(inlake);outflow=river.copy();tau={}
    for i in seq:
        if i<=152:
            x=river[i]+inlake[i]
            if down[i]>=0 and i not in skip:
                # Effective response time of the mobile part, not total lake residence time.
                tau[i]=float(np.clip(6+.28*np.sqrt(sfc[i]),8,100))*lscale
                factor=.32+.68*np.clip((force[3][i,timestep]+3)/6,0,1)
                rate=1-np.exp(-factor/tau[i])
                outflow[i],lakes0[i]=lake(x,rate,base['lakes0'][i] if base else None)
            else:outflow[i]=0
            retained[i]=x-outflow[i]
        else:outflow[i]=river[i]
        j=down[i]
        if j<0:continue
        past=base['out'][i] if base else outflow[i]
        t=width[i]/speed;n=int(t);f=t-n
        delivered=(1-f)*shift(outflow[i],past,n)+f*shift(outflow[i],past,n+1)
        hold[j]+=months(outflow[i]-delivered)
        river[j]+=delivered
    assert np.all(river>=-1e-8)
    return dict(hold=sumup(hold),river=river,out=outflow,retain=retained,pairs=pairs,stores=stores,lakes0=lakes0,tau=tau,groundwater=groundwater)
gauges=rows('hydro-v3/gauges')
ids={(v['id'],v['part']):int(v['node']) for v in gauges}
mon=[];lake_rows=[];budget=[];sea=[];flood=[];dailyrows=[];bounds=[];experiments=[];tributaries=[];extra=[];node_meta=[]
interest=[ids[(k,'2' if k=='700' else '1')] for k in '3 1067 DF 22 577 473 700 810 460 827 57'.split()]
def totals(v):
    return list(v)+[v.sum()]
def screen(key,f,p,q,b,save=False):
    x,y,melt,runoff=p
    pp=integrate(f[0][1]);et=integrate(f[0][3]);snow=integrate(f[0][2]);m=integrate(melt)
    swe=integrate(y);ds=integrate(np.diff(np.vstack([x,y]),axis=0));run=integrate(runoff)
    pp,et,snow,m,swe,ds,run=[sumup(a) for a in (pp,et,snow,m,swe,ds,run)]
    qin=months(q['river']);qout=months(q['out'])
    dv=months(q['retain'])
    lakebudget=np.zeros((N,12));lakebudget[:153]=f[1][:153]-f[2][:153]-dv[:153]
    error=run+sumup(lakebudget)-q['hold']-qout
    # Terminal oceans are cross sections, not lake stores.
    assert abs(error).max()<1e-6,abs(error).max()
    assert np.max(abs(pp-et-ds-run))<1e-5
    rawq=q['river']*1e9/86400
    k=39
    linked=sumup(np.vstack([f[1][:153]-f[2][:153],np.zeros((N-153,12))]))[k]-f[1][k]+f[2][k]
    holdl=sumup(np.vstack([dv[:153],np.zeros((N-153,12))]))[k]-dv[k]
    assert max(abs(qin[k]-run[k]-linked+holdl+q['hold'][k]))<1e-6
    for j in range(13):
        def val(z):return z[j] if j<12 else z.sum()
        vv=[val(v) for v in (pp[k],et[k],ds[k],m[k],run[k],linked,holdl,q['hold'][k],qin[k],f[1][k],f[2][k],dv[k])]
        deficit=vv[-1]
        sea.append([key,j+1 if j<12 else 0,*np.round(vv,6),round(deficit*1000/sfc[k],6),round(max(0,-deficit),6)])
    for i in interest:
        experiments.append([key,i,round(rawq[i].mean(),2),round(rawq[i].max(),2),int(rawq[i].argmax()+1),round(rawq[i,timestep==4].mean(),2),round(rawq[i,timestep==4].max(),2),round(rawq[i,(timestep>=3)&(timestep<=4)].max(),2)])
    budget.append([key,abs(error).max(),np.max(abs(pp-et-ds-run)),float(q['hold'][39].sum()),float(np.max(abs(q['hold'].sum(1)))),np.max(np.abs(np.array([j[-1] for j in f[-1]])))])
    if not save:return
    # Track lake levels as specific storage changes. No artificial residual added to physical flows.
    for i in range(1,153):
        if sfc[i]<=0:continue
        actual=q['retain'][i];s=actual.cumsum()
        ref=b['retain'][i].sum() if b is not None else s[-1]
        eq=(s-np.arange(1,DAYS+1)*ref/DAYS)*1000/sfc[i]
        for j in range(12):
            last=days[:j+1].sum()-1
            lake_rows.append([key,i,j+1,*np.round([qin[i,j],f[1][i,j],f[2][i,j],qout[i,j],dv[i,j],s[last]*1000/sfc[i],eq[last],f[3][i,j]],7)])
        bounds.append([key,i,names[i],down[i],round(sfc[i],4),round(net['cum'][i],3),*np.round([qin[i].sum(),f[1][i].sum(),f[2][i].sum(),qout[i].sum(),s[-1],s[-1]*1000/sfc[i],np.ptp(np.r_[0,eq]),eq.max(),eq.min()],6),eq.argmax()+1,eq.argmin()+1,round(q['tau'].get(i,0),2)])
    for i in [*range(1,176),255,*range(256,N)]:
        for j in range(12):
            sub=rawq[i,timestep==j]
            mon.append([key,i,j+1,*np.round([pp[i,j],et[i,j],snow[i,j],m[i,j],swe[i,j],ds[i,j],run[i,j],q['hold'][i,j],qin[i,j],sub.mean(),sub.max()],6)])
        if i in interest:
            dailyrows.extend([[key,i,j+1,round(t,3)] for j,t in enumerate(rawq[i])])
    for i in range(1,153):
        n=i
        while down[n]>=0:n=down[n]
        if n==39 and i!=39:
            tributaries.append([key,i,names[i],round(qin[i].sum(),5),round(qout[i].sum(),5),round((qout[i]-qin[i]).sum(),5)])
    if key in ('A','B','C'):
        with tf.TiffFile(D/'east-v2/atmos-01.tif') as t:
            tag=t.pages[0].tags
            geo=[(v,tag[v].dtype,tag[v].count,tag[v].value,False) for v in [33550,33922,34735,34736,34737]]
        for nm,arr in [('swe',y),('melt',melt),('runoff',runoff)]:
            img=np.full((12,500000),-9999,'f4');img[:,sel]=arr
            tf.imwrite(out/f'{key}-{nm}.tif',img.reshape(12,500,1000),metadata=None,extratags=geo+[(42113,'s',0,'-9999',False)],description='Land mm, 12 months, '+nm,compression='deflate',planarconfig='separate',photometric='minisblack')
    if key=='C':
        for j,(gross,stored) in enumerate(f[4]):
            extra.append([j+1,*np.round([gross,gross*.12,gross*.20,stored],7)])
    print(key,'sea',np.round([qin[39].sum(),dv[39].sum()],3),flush=True)
def flowtest(scenario,dd,speed,scale,ls,case,normal,trial):
    for i in interest:
        j=389==i or i==392
        period=((timestep>=3)&(timestep<=4)) if j else timestep==4
        q=trial['river'][i]*1e9/86400;ref=normal['river'][i]*1e9/86400
        peak=q[period].max()
        flood.append([scenario,dd,speed,scale,ls,case,i,int(np.flatnonzero(period)[q[period].argmax()]+1),*np.round([ref.max(),ref[period].max(),peak,peak/max(ref.max(),1e-8),peak/max(ref[period].max(),1e-8)],5)])
def main():
    climate=[]
    F=forcing('B');C=forcing('C')
    for name,dd,vel,scale,ls in [('central',2.6,40,1,1),('fast',2.6,65,.65,.65),('slow',2.6,25,1.6,1.6),('cold',1.5,40,1,1),('warm',4.,40,1,1),('shortLake',2.6,40,1,.5),('longLake',2.6,40,1,2)]:
        s=snowpack(F,dd);c=snowpack(C,dd,s[0])
        b=route(F,s,vel,scale,ls)
        screen('B' if name=='central' else 'B-'+name,F,s,b,None,name=='central')
        for tag,pulse in [('C',0),('S7',(.6,7,.8)),('S3',(.85,3,.90))]:
            q=route(C,c,vel,scale,ls,base=b,pulse=pulse)
            flowtest(name,dd,vel,scale,ls,tag,b,q)
            if tag=='C' or name=='central':
                screen(tag if name=='central' else tag+'-'+name,C,c,q,b,name=='central')
        print(name,flush=True)
    for tag in ['A','E100','E075','E050','E046','E040']:
        f=forcing(tag);s=snowpack(f,2.6);q=route(f,s)
        regions=np.load(cache/'study/masks.npz')
        for k in ['Great Dale','Forest of Lethyr','Cormyr','Thesk','Thay','Rashemen','Chondath','The Shaar','Aglarond']:
            wt=land_area*regions[k].ravel()[sel]/land[sel]
            for stage,forces in ([(tag,f),('B',F),('C',C)] if tag=='A' else [(tag,f)]):
                rain=forces[0][1]
                climate.append([stage,k,*[round(np.average(rain[indices].sum(0),weights=wt),2) for indices in [np.arange(12),[11,0,1],[5,6,7]]]])
        screen(tag,f,s,q,None,tag=='A')
        print(tag,round(q['retain'][39].sum(),2),flush=True)
    # Structural stress tests, even removing some documented outlets.
    s=snowpack(F,2.6)
    for tag,skip in [('B-core',[42,46,116,149,85,92,151,140]),('B-direct',list(range(1,153)))]:
        q=route(F,s,skip=skip)
        screen(tag,F,s,q,None)
    write('climate-test','version en year_mm winter_mm summer_mm',climate)
    write('monthly','version node month landP_km3 landET_km3 snow_km3 melt_km3 SWE_end_km3 dSWE_km3 generated_km3 dTransit_km3 riverIn_km3 mean_m3s peak_m3s',mon)
    write('hydrographs','version node day Q_m3s',dailyrows)
    write('lakes','version node month inflow_km3 P_km3 E_km3 release_km3 dV_km3 raw_cumulative_m relative_m T_C',lake_rows)
    write('levels','version node ru to area_km2 land_km2 inflow_km3 P_km3 E_km3 release_km3 residual_km3 raw_m swing_m max_relative_m min_relative_m high_day low_day tau_days',bounds)
    write('sea','version month landP landET dSWE melt generated upstream_P_minus_E dUpstreamLakes dTransit riverIn seaP seaE residual equivalent_m missing_min_km3',sea)
    write('linked','version node ru inflow release contribution_after_local_P_E_storage',tributaries)
    write('tests','version node mean_Q max_Q day_max mean_Mirtul max_Mirtul max_Tarsakh_Mirtul',experiments)
    write('flood','scenario degree_factor speed_kmd response_scale lake_scale case node peak_day normal_annual_peak normal_window_peak case_window_peak ratio_annual ratio_window',flood)
    write('checks','version network_error_km3 snow_error_km3 sea_dTransit max_annual_dTransit sea_E_area_error_km3',budget)
    write('high-ice','month forced_melt direct_vapor lake_vapor regional_storage',extra)
if __name__=='__main__':main()

