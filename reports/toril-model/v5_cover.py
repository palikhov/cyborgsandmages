"""Recompute exact land-cover overlaps and regional seasonal tests for V5."""
from v5_results import *
def cover():
    db=sqlite3.connect((root.parent/'gis.gpkg').resolve().as_uri()+'?mode=ro',uri=True)
    z=tf.imread(dest/'zones.tif')
    K,kn,lg=z[0],z[1],z[3]
    group=au.group
    pr=tf.imread(dest/'rain.tif')[0]
    mt=np.average(tf.imread(dest/'air-months.tif')[:12],0,weights=days)
    ids=tf.imread(D/'zones-cover.tif')
    objects=read(D/'zones-objects.csv')
    kinds=['Вода','Без разметки','Бореальный лес','Умеренный лес','Тропический лес','Пески','Луга','Болота','Лёд','Рисовые поля','Выжженная земля']
    cover=np.array([0]+[kinds.index(r['cover']) for r in objects],np.uint8)[ids]
    assert np.array_equal(cover>0,water==0)
    fa,_=mask(db,'Faerûn')
    # Tabulate subcell overlaps exactly, aggregate by area instead of counting pixels.
    delta=np.deg2rad(.036);ar=7140**2*delta*-np.diff(np.sin(np.deg2rad(np.linspace(90,-90,5001))))
    def summarize(idx,num):
        sums=np.zeros((num,10))
        for i in range(500):
            ix=idx[i*10:i*10+10].ravel();weight=np.repeat(ar[i*10:i*10+10],10000)
            for j,a in enumerate([np.ones_like(L),group(K)==2,group(K)==3,group(K)==6,group(kn)==2,group(kn)==3,group(kn)==6,lg>=120,pr,mt]):
                sums[:,j]+=np.bincount(ix,weights=weight*np.tile(np.repeat(a[i],10),10),minlength=num)
        return sums
    def row(s):
        return np.round(np.r_[s[0],s[1:]*100/np.maximum(1e-9,s[0])*[1,1,1,1,1,1,1,.01,.01]],4)
    ov=summarize(cover+fa*11,22);obj=summarize(ids,len(objects)+1)
    head=' km2 BW BS polar V4_BW V4_BS V4_polar pct120 P_mm T_C'
    save('cover','scope type'+head,[[name,kinds[i],*row(ov[i+11]+(ov[i] if name=='Toril' else 0))] for name in ['Toril','Faerûn'] for i in range(1,11)])
    save('objects','id en ru type'+head,[[r['id'],r['en'],r['ru'],r['cover'],*row(obj[int(r['id'])])] for r in objects])

    db.close()
    arr=np.stack([tf.imread(dest/f'season-{m}.tif') for m in range(1,5)])
    u,w=arr[[0,2],:2]
    turn=(u*w).sum(0)/np.maximum(.00001,np.hypot(*u)*np.hypot(*w))
    rev=(turn<=-.5)&(np.minimum(np.hypot(*u),np.hypot(*w))>=1)
    ss=fields('B',[3])[0,3:9].sum(0)
    local=np.where(Y>0,ss,pr-ss)
    wet=(local>=.60*pr)&((2*local-pr)>=183)
    regs=masks()
    regs.update({'Southeast Zakhara':L*((X>=-22)&(X<-10)&(Y>=-18)&(Y<-5)),'South Shou Lung':regs['Shou Lung']*(Y<25)})
    save('monsoon','region reversal_pct wet_summer_pct both_pct warm_P cool_P',[[key,avg(rev,r)*100,avg(wet,r)*100,avg(wet&rev,r)*100,avg(local,r),avg(pr-local,r)] for key,r in regs.items()])
if __name__=='__main__':cover()
