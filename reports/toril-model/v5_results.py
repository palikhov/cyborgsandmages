"""Apply the V4 audit protocol unchanged to V5. Export tables and season fields."""
from v5_global import *
import audit_land as au
from zones import koppen,agri,codes
import sqlite3
from audit_land import avg,mean,slices,flat,mask,read
def fields(tag,select):
    def load(m):
        key='B' if tag=='C' and not v.phase[m] else tag
        return np.load((work if tag=='V4' else cache)/f'{"B" if tag=="V4" else key}{m}.npz')['data'][select]
    return np.stack([load(m) for m in range(12)],axis=1)
def masks():
    db=sqlite3.connect((root.parent/'gis.gpkg').resolve().as_uri()+'?mode=ro',uri=True)
    regions={'Toril':L,**dict(reg),**dict(np.load(root/'study/masks.npz'))}
    for name in ['Galena Mountains','Tethyr Peninsula','Shinkoku','Mintarn','Tethyr','Wa']:
        a,poly=mask(db,name)
        land=flat((a>0)&(water==0))
        if name=='Mintarn':
            x0,y0=poly.centroid.coords[0]
            regions['Mintarn sea']=((Y<y0)&(((X-x0)*np.cos(np.deg2rad(y0)))**2+(Y-y0)**2<(150/124.62)**2))*(1-L)
        if name=='Shinkoku':
            lat0=(poly.bounds[1]+poly.bounds[3])/2
            regions['Shinkoku N']=land*(Y>=lat0);regions['Shinkoku S']=land*(Y<lat0)
        if name=='Tethyr':
            regions['Tethyr E']=land*(X>(poly.bounds[0]+2*poly.bounds[2])/3)
            regions['Tethyr low']=land*(v.elev<500)
        regions[name]=land
    db.close()
    for row in towns:
        if row['en'] in ['Tomrav','Valls','Everlund','Sundabar','Silverymoon','Suzail','Waterdeep','Luskan','Neverwinter','Calimport','Port Nyanzaru']:
            i,j=int(row['i']),int(row['j'])
            block=np.s_[i-1:i+2,j-1:j+2]
            a=np.zeros_like(L);a[block]=L[block];regions[row['en']]=a
    regions.update({'Thay Low':v.plate,'Sea of Fallen Stars':v.sea,'North ridge':v.control[10]*(Y>=38),'Plain':np.maximum(0,v.control[9]-v.control[10])})
    return {k:r for k,r in regions.items() if r.shape==L.shape and r.any()}
towns=read(D/'audit-v4/settlements.csv')
light=np.stack([(24/np.pi*t).mean(axis=1) for t in np.split(au.sset,days.cumsum()[:-1],axis=1)])[:,:,None]
def main(preview):
    regs=masks()
    z0=tf.imread(D/'audit-v4/zones.tif')
    months=[];regions=[];budgets=[];loc={}
    packs={};land={};rains=[];logs=[];traces=[]
    for tag in ['V4','B']+([] if preview else ['A','C']):
        T,U,V,P,Snow,I,E=fields(tag,[0,1,2,3,4,5,7])
        t=T.astype(float);p=P.astype(float)
        K=koppen(t,p)[0];lg=agri(t,p,light)[0]
        if tag=='V4':assert np.array_equal(K[L>0],z0[0,L>0])
        if tag=='B':
            short,long=[agri(t,p,light,x)[0] for x in (40,180)]
            swe=np.load(cache/'B-swe.npy')
            stats=[];swarm=[]
            for m in range(12):
                f=np.load(cache/f'path{m}.npz')
                delta=f['delta']*fraction*days[m]
                swarm.append(f['uv'])
                stats.append(delta)
                for j,fct in enumerate([.62,.38]):
                    n,*values=f['log'][j]
                    logs.append([m+1,[700,500][j],int(n),*np.multiply(values,days[m]*fraction*fct*1e-6)])
                traces.append(f['track'].round(4))
            save('pathways','month level_hPa parcels lifted_km3 land_return_km3 faerun_return_km3 sea_return_km3',logs)
            np.savez_compressed(dest/'tracks.npz',tracks=np.array(traces,dtype='f4'))
            for j,ii in enumerate(slices):
                zm=np.array(swarm)
                layers=[mean(U,ii),mean(V,ii),mean(T,ii),P[ii].sum(0),Snow[ii].sum(0),I[ii].sum(0),np.sum(np.array(stats)[ii],axis=0),
                        *[mean(zm[:,k],ii) for k in range(4)],mean(swe,ii),mean(ju[None,:,:]*np.array([1.02-.1*np.cos(m*np.pi/6) for m in range(12)])[:,None,None],ii),mean(jn[None,:,:]*np.array([1.02-.1*np.cos(m*np.pi/6) for m in range(12)])[:,None,None],ii)]
                raster('season-'+str(j+1),np.array(layers,dtype='f4'))
            raster('air-months',np.vstack([T,P,I,Snow,swe]).astype('f4'))
        if tag!='V4':
            for m in range(12):
                key='B' if tag=='C' and not v.phase[m] else tag
                budgets.append([tag,m+1,*np.load(cache/f'{key}{m}.npz')['budget']])
        for name,r in regs.items():
            a,b,c,u,w,inner,e=[avg(z,r) for z in [T,P,Snow,U,V,I,E]]
            if tag=='B':loc[name]=dict(T=a,P=b,S=c,U=u,V=w)
            for m in range(12):months.append([tag,name,m+1,*np.round([a[m],b[m],c[m],u[m],w[m],inner[m],e[m]],4)])
            annual=b.sum()
            regions.append([tag,name,*np.round([np.average(a,weights=days),annual,b[[5,6,7]].sum(),c.sum(),inner.sum(),inner.sum()/max(annual,.01)*100,avg(lg>=120,r)*100,avg(np.isin(K,[4,5]),r)*100,avg(np.isin(K,[6,7]),r)*100,avg(K!=z0[0],r)*100],3)])
        land[tag]=[K,lg];packs[tag]=p.sum(0);rains.append(I.sum(0))
    au.save=save
    au.checks(loc,regs,land['B'][1],swe)
    save('annual','stage region T P P_JJA snow inner_mm inner_pct days120_pct BW_pct BS_pct change_from_V4_pct',regions)
    save('months','stage region month T P snow east north inner E',months)
    save('budget','stage month steps waterE recycled ice P innerE innerP melt retained err err_inner err_water',budgets)
    if preview:return
    k,g=land['B'];ga=land['A'][1];gc=land['C'][1]
    zones=[k,z0[0],land['A'][0],g,short,long,z0[6],ga,gc,z0[3]]
    raster('zones',np.where(L>0,np.stack(zones),0).astype('u2'))
    raster('rain',np.array([packs['B'],rains[1],packs['V4'],packs['A'],packs['C']],dtype='f4'))
    for row in towns:
        i,j=int(row['i']),int(row['j']);block=np.s_[i-1:i+2,j-1:j+2]
        row.update(code=codes[k[i,j]],rain=int(round(packs['B'][i,j])),days=g[i,j],soil40=short[i,j],soil180=long[i,j],max_near=g[block][L[block]>0].max(),days_C=gc[i,j])
    save('settlements',' '.join(towns[0]),[list(t.values()) for t in towns])
if __name__=='__main__':main('--preview' in sys.argv)
