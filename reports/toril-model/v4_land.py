"""Hold-out terrain, biome, agriculture and two southern basin diagnostics."""
from v4_air import *
from zones import koppen,codes,agri,csvread
import tifffile as tf
sun=np.deg2rad([float(r[7]) for r in csvread('sun.csv')[:366]])
h=24/np.pi*np.arccos(np.clip(-np.tan(np.deg2rad(v.YY))*np.tan(sun),-1,1))
light=np.stack([x.mean(axis=1) for x in np.split(h,days.cumsum()[:-1],axis=1)])[:,:,None]
reg=dict(np.load(root/'regions.npz'));reg.update(dict(np.load(root/'study/masks.npz')))
reg.update({'Toril':v.land,'Thay Low':v.plate*v.land,'Rashemen South':reg['Rashemen']*(v.YY<42.5),'Cormyr Plain':np.maximum(0,reg['Cormyr']-reg['Storm Horn Mountains'])})
series=[];annual=[];export=[]
for stage in ['V3','B','A','C']:
    folder=root/'v3' if stage=='V3' else work
    values=[]
    for m in range(12):
        k='B' if stage=='V3' or stage=='C' and not v.phase[m] else stage
        values.append(np.load(folder/f'{k}{m}.npz')['data'][[0,3,5,6]].astype(float))
    T,P,I,R=np.stack(values,axis=1)
    if stage!='C':
        kg=koppen(T,P)[0]
        if stage=='V3':old=kg
        if stage=='B':normal=kg
    else:kg=normal
    season=agri(T,P,light)[0]
    for k,f in reg.items():
        if f.shape!=(500,1000) or not f.any():continue
        ix=f>0;wt=(f*v.area)[ix];wt/=wt.sum()
        av=lambda r:(wt*r[ix]).sum()
        dom=codes[np.bincount(kg[ix],weights=wt).argmax()]
        series.append([stage,k,dom,*np.round([av((kg>=4)&(kg<=7))*100,av(kg!=old)*100,av(season),av(season>=120)*100],3)])
        annual.append([stage,k,*np.round([av(a.sum(0)) for a in [P,I,P-I-R,R,P[[11,0,1]],P[[5,6,7]]]],3)])
    if stage!='V3':export.append(np.stack([np.where(v.land>0,kg,0),np.where(v.land>0,season,0)]))
table('land-check','stage area dominant_normal dry_pct changed_vs_V3_pct growing_days area120_pct',series)
table('annual','stage area P inner other_water recycled_ice winter summer',annual)
with tf.TiffFile(out/'B-P.tif') as t:
    tag=t.pages[0].tags
    geo=[(v,tag[v].dtype,tag[v].count,tag[v].value,False) for v in [33550,33922,34735,34736,34737]]
tf.imwrite(out/'land.tif',np.vstack(export).astype('u2'),metadata=None,extratags=geo,compression='deflate',planarconfig='separate',photometric='minisblack')
table('codes','id class',enumerate(codes))
