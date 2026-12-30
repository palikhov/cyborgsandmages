"""River network, slow karst branch and two explicit terminal lake outlets for V4."""
import hydro_v3 as h
from hydro_v3 import np,sys,D,cache,months,days,DAYS,seq,down,sfc
import shutil,csv
out=D/'v4';work=cache/'v4';h.out=out
def put(name,head,body):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';');w.writerow(head.split());w.writerows(body)
for fn in ['nodes.tif','graph.csv','gauges.csv']:shutil.copyfile(D/'hydro-v3'/fn,out/fn)
# A fraction of the local flow is delayed before its first cross-section. No new water.
regions=np.load(cache/'regions.npz')
karst=np.clip(sum(regions[k].ravel()[h.sel] for k in ['Cormyr','Cormanthor','Dalelands'])/np.maximum(.01,h.land[h.sel]),0,1)
w=h.integrate(np.broadcast_to(karst,(12,len(karst))))[:,0]*1.e6
pct=np.clip(w/np.maximum(.001,h.net['direct']),0,1)
def ground(fast=.16,coast=.05,tau=180):
    def transfer(q,base):
        fractions=fast*pct.copy()
        fractions[[39,12]]=coast
        recharge=q*fractions[:,None]
        release,initial=h.smooth_release(recharge,tau,base['groundwater']['init'] if base else None)
        q+=release-recharge
        return dict(recharge=recharge,release=release,init=initial)
    return transfer
def drainage(q,k,years,init=None):
    # Linear reservoir above an unknown sill. Only B is initialized periodically.
    net=q['retain'][k]
    rate=1-np.exp(-1/(DAYS*years))
    leak,start=h.lake(net,np.full(DAYS,rate),init)
    cum=(net-leak).cumsum()
    assert (leak>=0).all()
    return start,leak,cum
def feed(tag):return h.forcing(tag,work,.6)
def simulate(tag,f,base=None,pulse=0,model=None,speed=40,scale=1):
    p=h.snowpack(f,2.6,None if base is None else base['snow'])
    q=h.route(f,p,speed,scale,scale,base,pulse,aquifer=model or ground())
    q['snow']=p[0]
    return p,q
def vector(q,i,field):
    return h.sumup(months(q['groundwater'][field]))[i]
terminal=[];annual=[];tests=[];branches=[];waterpaths=[];sensitivity=[];flow=[];hydro=[]
def append_flow(tag,q):
    for i in (481,484,389,392,425,449,513,475,808,386,687,630):
        a=q['river'][i]*1e9/86400
        window=((h.timestep==3)|(h.timestep==4)) if i in (389,392) else h.timestep==4
        flow.append([tag,i,a.mean(),a.max(),a[h.timestep==4].mean(),a[window].max(),np.flatnonzero(window)[np.argmax(a[window])]+1])
def model(tag,f,p,q,b,states):
    h.screen(tag,f,p,q,b,True)
    append_flow(tag,q)
    for k,years in [(39,4),(12,2)]:
        initial,leak,cum=drainage(q,k,years,states.get(k))
        if tag=='B':states[k]=initial
        inflow=months(q['river'][k])
        springs=months(q['groundwater']['release'][k])
        rivers=inflow-springs
        pres,evap=f[1][k],f[2][k]
        v=months(q['retain'][k]-leak)
        karstin=vector(q,k,'recharge');karstout=vector(q,k,'release')
        assert abs(rivers+springs+pres-evap-months(leak)-v).max()<1.e-7
        level=cum*1000/sfc[k]
        args=np.array([rivers,springs,pres,evap,months(leak),v,karstin,karstout])
        for m,a in enumerate(np.c_[args.sum(1),args].T):
            row=[tag,k,m,*np.round(a,7),level[days[:m].sum()-1 if m else -1]]
            terminal.append(row)
            if not m:annual.append([*row,initial,level.max(),level.min(),np.ptp(np.r_[0,level])])
        # Keep all lake files consistent. release is karst loss at these two terminal nodes.
        for r in h.lake_rows[-152*12:]:
            if r[1]!=k:continue
            j=r[2]-1;lev=level[days[:j+1].sum()-1]
            r[6:10]=[months(leak)[j],v[j],lev,lev]
        for r in h.bounds[-152:]:
            if r[1]!=k:continue
            r[9:]=[leak.sum(),cum[-1],level[-1],np.ptp(np.r_[0,level]),level.max(),level.min(),level.argmax()+1,level.argmin()+1,years*DAYS]
        if k==39:
            for r in h.sea[-13:]:
                j=r[1]-1
                x=args[:,j] if j>=0 else args.sum(1)
                hydro.append([*r[:10],*x[:6],x[6]-x[7]])
    # Explicit upstream budget for all connected lakes including Deepwash
    for k in range(1,153):
        node=k
        while down[node]>=0:node=down[node]
        if node!=39 or k==39:continue
        waterpaths.append([tag,k,h.names[k],q['river'][k].sum(),f[1][k].sum(),f[2][k].sum(),q['out'][k].sum(),q['retain'][k].sum(),int((months(q['out'][k])>1.e-6).sum())])
def main():
    F=feed('B');C=feed('C');states={}
    p,b=simulate('B',F);model('B',F,p,b,None,states)
    for tag,f,pulse in [('C',C,0),('S7',C,(.6,7,.80)),('S3',C,(.85,3,.90)),('A',feed('A'),0)]:
        ref=None if tag=='A' else b
        p,q=simulate(tag,f,ref,pulse);model(tag,f,p,q,ref,states)
        if tag!='A':h.flowtest('central',2.6,40,1,1,tag,b,q)
    old=feed('D')
    _,d=simulate('D',old,b);append_flow('D',d)
    # Localized rain and across-divide projections
    for tag,f in [('B',F),('C',C),('D',old)]:
        for lat in [-90,38]:
            cover=np.broadcast_to((90-(h.sel//1000+.5)*.36)>=lat,(12,len(h.sel)))
            a=h.sumup(h.integrate(cover));rain=h.sumup(h.integrate(f[0][1]*cover))
            for k in (481,484,389):
                branches.append([tag,k,lat,a[k,0]*1.e6,*(rain[k]/a[k])])
    for name,model_,vel,scale in [('V4',ground(),40,1.),('none',ground(0,0),40,1.),('short',ground(.08,.025,90),40,1.),('long',ground(.32,.10,360),40,1.),('fast',ground(),65,.65),('slow',ground(),25,1.6)]:
        _,ref=simulate('B',F,model=model_,speed=vel,scale=scale)
        _,trial=simulate('C',C,ref,model=model_,speed=vel,scale=scale)
        if name!='V4':h.flowtest(name,2.6,vel,scale,scale,'C',ref,trial)
        for k,baseyear in [(39,4),(12,2)]:
            for y in [baseyear*.25,baseyear,baseyear*4]:
                zero=None
                for label,z in [('B',ref),('C',trial)]:
                    start,l,cum=drainage(z,k,y,zero)
                    if label=='B':zero=start
                    sensitivity.append([name,label,k,y,start,l.sum(),cum[-1],np.ptp(np.r_[0,cum])*1000/sfc[k],vector(z,k,'recharge').sum(),vector(z,k,'release').sum(),z['groundwater']['release'][k].sum()])
    for name,header,data in [
      ('terminal','stage node month rivers springs P E underdark dV recharge return end_m',terminal),
      ('year','stage node month rivers springs P E underdark dV recharge return end_m initial_active_km3 high_m low_m swing_m',annual),
      ('sea','stage month landP landET dSWE melt generated up_P_E dLakes dTransit rivers springs P E underdark dV dAquifer',hydro),
      ('rivers','stage node mean_Q peak_Q mean_Mirtul peak_window day_window',flow),
      ('divide','stage node min_lat area_km2 '+' '.join(f'P{i+1}' for i in range(12)),branches),
      ('exchange-tests','scenario stage node years active_km3 underdark dV swing_m recharge return springs',sensitivity),
      ('linked','stage node ru inflow P E release dV months_flow',waterpaths),
      ('flood','scenario degree_factor speed_kmd response_scale lake_scale case node peak_day normal_annual_peak normal_window_peak case_window_peak ratio_annual ratio_window',h.flood),
      ('monthly','version node month landP_km3 landET_km3 snow_km3 melt_km3 SWE_end_km3 dSWE_km3 generated_km3 dTransit_km3 riverIn_km3 mean_m3s peak_m3s',h.mon),
      ('hydrographs','version node day Q_m3s',h.dailyrows),
      ('lakes','version node month inflow_km3 P_km3 E_km3 release_km3 dV_km3 raw_cumulative_m relative_m T_C',h.lake_rows),
      ('levels','version node ru to area_km2 land_km2 inflow_km3 P_km3 E_km3 release_km3 residual_km3 raw_m swing_m max_relative_m min_relative_m high_day low_day tau_days',h.bounds),
      ('checks','version network_error_km3 snow_error_km3 sea_dTransit max_annual_dTransit sea_E_area_error_km3',h.budget),
      ('high-ice','month forced_melt direct_vapor lake_vapor regional_storage',h.extra)]:put(name,header,data)
if __name__=='__main__':main()
