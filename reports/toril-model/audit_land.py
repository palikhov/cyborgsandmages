"""Frozen climate audit. Run with the same cache and library as audit_counter.py."""
from audit_counter import *
import csv,sqlite3,shapely as sh,tifffile as tf
from PIL import Image,ImageDraw
from zones import codes,koppen,agri
from scipy.spatial import cKDTree
def read(f):
    with f.open(encoding='utf-8-sig') as a:return list(csv.DictReader(a,delimiter=';'))
def save(n,h,r):
    with (audit/(n+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';');w.writerow(h.split());w.writerows(r)
def tif(n,img):
    with tf.TiffFile(out/'B-P.tif') as t:
        tag=t.pages[0].tags
        geo=[(key,tag[key].dtype,tag[key].count,tag[key].value,False) for key in [33550,33922,34735,34736,34737]]
    tf.imwrite(audit/(n+'.tif'),np.asarray(img),metadata=None,extratags=geo,compression='deflate',photometric='minisblack',planarconfig='separate')
def cube(tag,fields):
    if tag in 'ON':return np.stack([np.load(tmp/f'{tag}{m}.npz')['values'][fields] for m in range(12)],axis=1)
    return np.stack([np.load(work/f'{tag}{m}.npz')['data'][fields] for m in range(12)],axis=1)
L=v.land; X=v.XX;Y=v.YY
slices=[[11,0,1],[2,3,4],[5,6,7],[8,9,10]]
def mean(z,ii):return np.average(z[ii],axis=0,weights=days[ii])
def group(a):return np.select([a==0,a<=3,a<=5,a<=7,a<=16,a<=28],[0,1,2,3,4,5],default=6)
def avg(a,t):
    ix=t>0;wt=(v.area*t)[ix]
    return np.sum(a[...,ix]*wt,axis=-1)/wt.sum()
def pts(g):return sh.from_wkb(g[8+[0,32,48,48,64][(g[3]>>1)&7]:])
def mask(db,k):
    a=pts(db.execute("select geog from [core.polygons_v] where name_en=?",(k,)).fetchone()[0])
    im=Image.new('L',(10000,5000));dr=ImageDraw.Draw(im)
    def pointset(l):return [((x+180)/.036,(90-y)/.036) for x,y in l.coords]
    for p in a.geoms:
        dr.polygon(pointset(p.exterior),fill=1)
        for line in p.interiors:dr.polygon(pointset(line),fill=0)
    return np.asarray(im),a
def flat(t):return t.reshape(500,10,1000,10).mean((1,3))
def xyz(a,b):
    l,r=np.deg2rad(a),np.deg2rad(b)
    return np.stack([np.cos(l)*np.cos(r),np.sin(l)*np.cos(r),np.sin(r)],-1)
def main():
    db=sqlite3.connect((root.parent/'gis.gpkg').resolve().as_uri()+'?mode=ro',uri=True)
    light=np.stack([(24/np.pi*t).mean(axis=1) for t in np.split(sset,days.cumsum()[:-1],axis=1)])[:,:,None]
    T,P,S,U,V=cube('B',[0,3,4,1,2]);U=U.astype(float);V=V.astype(float)
    nt,nr=cube('N',[0,1]);ot,op=cube('O',[0,1])
    t,p=T.astype(float),P.astype(float)
    K,mt,pr,_=koppen(t,p)
    kn=koppen(nt.astype(float),nr.astype(float))[0];ko=koppen(ot.astype(float),op.astype(float))[0]
    lg=agri(t,p,light)[0];short=agri(t,p,light,40)[0];long=agri(t,p,light,180)[0]
    old=tf.imread(out/'land.tif')
    dry=L>0
    assert (K[dry]==old[0,dry]).all() and (lg[dry]==old[1,dry]).all()
    assert (short<=lg).all() and (long>=lg).all()
    snow=tf.imread(out/'B-swe.tif')
    reg=dict(np.load(root/'regions.npz'));reg.update(dict(np.load(root/'study/masks.npz')))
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
    head=' km2 BW BS polar N_BW N_BS N_polar pct120 P_mm T_C'
    save('cover','scope type'+head,[[name,kinds[i],*row(ov[i+11]+(ov[i] if name=='Toril' else 0))] for name in ['Toril','Faerûn'] for i in range(1,11)])
    save('objects','id en ru type'+head,[[r['id'],r['en'],r['ru'],r['cover'],*row(obj[int(r['id'])])] for r in objects])
    modal=np.zeros((500,1000),np.uint8);best=np.zeros_like(L)
    for k in range(2,11):
        part=flat(cover==k);use=(part>best)&(part>=.25*L)
        modal[use]=k;best[use]=part[use]
    # Dominant mapped cover is just a visual hint. Tables use full masks.
    modal[(modal==0)&dry]=1
    fields=[K,kn,ko,lg,short,long,modal,old[3],old[5],koppen(t,p,-3)[0]]
    tif('zones',np.where(dry,np.stack(fields),0).astype('u2'))
    towns=[];names={}
    iy,ix=np.where(dry);tree=cKDTree(xyz(X[0,ix],Y[iy,0]))
    for en,ru,kind,g in db.execute("select name_en,name_ru,feature_class,geog from [core.points_v] where layer_id='srf_civ_populated_places_pt'"):
        xx,yy=pts(g).centroid.coords[0];i=int((90-yy)/.36);j=int((180+xx)/.36)
        isfa=int(fa[int((90-yy)/.036),int((180+xx)/.036)])
        moved=not dry[i,j]
        if moved:
            _,idx=tree.query(xyz(xx,yy));i=iy[idx];j=ix[idx]
        block=np.s_[i-1:i+2,j-1:j+2]
        dist=2*7140*np.arcsin(np.linalg.norm(xyz(xx,yy)-xyz(X[0,j],Y[i,0]))/2)
        towns.append([en,ru,kind,round(xx,5),round(yy,5),isfa,i,j,int(moved),round(dist,1),codes[K[i,j]],round(pr[i,j]),lg[i,j],short[i,j],long[i,j],lg[block][dry[block]].max(),old[5,i,j]])
        if en in ['Tomrav','Valls','Everlund','Sundabar','Silverymoon','Suzail','Waterdeep','Luskan','Neverwinter','Calimport','Port Nyanzaru']:
            a=np.zeros_like(L);a[block]=L[block];names[en]=a
    save('settlements','en ru kind lon lat faerun i j shifted km code rain days soil40 soil180 max_near days_C',towns)
    regions={'Toril':L,**reg};loc={}
    for name in ['Galena Mountains','Tethyr Peninsula','Shinkoku','Mintarn','Tethyr','Wa']:
        z,poly=mask(db,name)
        land=flat((z>0)&(water==0))
        if name=='Mintarn':
            x0,y0=poly.centroid.coords[0]
            names['Mintarn sea']=((Y<y0)&(((X-x0)*np.cos(np.deg2rad(y0)))**2+(Y-y0)**2<(150/124.62)**2))*(1-L)
        if name=='Shinkoku':
            lat0=(poly.bounds[1]+poly.bounds[3])/2
            names['Shinkoku N']=land*(Y>=lat0);names['Shinkoku S']=land*(Y<lat0)
        if name=='Tethyr':
            names['Tethyr E']=land*(X>(poly.bounds[0]+2*poly.bounds[2])/3)
            names['Tethyr low']=land*(v.elev<500)
        names[name]=land
    regions.update(names)
    # Keep ocean and land masks separate in the current audit.
    for title,x0,y0,width in [('Evermeet water',-99,40,3),('Moonshae water',-80,40,3),('Sword Coast water',-74,43,4),('Inner water',-48,35,6),('Kozakura water',37,34,6)]:
        regions[title]=(1-L)*(((X-x0)*.8)**2+(Y-y0)**2<=width**2)
    values=[];zone=[];seasons=[];months=[]
    Bg=group(K)
    for n,r in regions.items():
        if r.shape!=L.shape or not r.any():continue
        q=lambda a:avg(a,r)
        if not n.endswith((' water',' sea')):
            zone.append([n,*np.round([np.sum(r*v.area),*[100*q(Bg==b) for b in range(1,7)],100*q(lg>=120),100*q(short>=120),100*q(long>=120),100*q(K!=kn),100*q(K!=ko),100*q(K!=fields[-1])],4)])
        a,b,c,u,w,f,o,np0,nn=[q(z) for z in (t,p,S,U,V,ot,op,nr,nt)]
        for m in range(12):months.append([n,m+1,*np.round([a[m],b[m],c[m],u[m],w[m],a[m]-f[m],b[m]-o[m],b[m]-np0[m]],4)])
        z=dict(T=a,P=b,S=c,U=u,V=w)
        loc[n]=z
        for j,ii in enumerate(slices):
            seasons.append([n,j+1,*np.round([mean(a,ii),b[ii].sum(),c[ii].sum(),mean(u,ii),mean(w,ii),mean(a-f,ii),(b-o)[ii].sum(),(b-np0)[ii].sum()],4)])
    save('zones','area km2 A BW BS C D E pct120 soil40 soil180 N_changed O_changed CDshift',zone)
    for a,z in [('seasons',seasons),('months',months)]:save(a,'region period T P snow east north dT_current dP_current dP_cover',z)
    checks(loc,names,lg,snow)
    for tag in 'ON':
        save('budget-'+tag,'month steps waterE recycled ice P innerE innerP melt retained err err_inner err_water',[[m+1,*np.load(tmp/f'{tag}{m}.npz')['budget']] for m in range(12)])
    print('places',len(towns),'regions',len(zone),flush=True)

def checks(z,names,lg,snow):
    rows=[]
    def test(k,b,where,metric,value):
        rows.append([k,where,metric,value,int(b)])
    def fmt(a):return ' / '.join(f'{v:.2f}' for v in a)
    g=[mean(z['Galena Mountains']['V'],a) for a in slices]
    test('G1',max(g)<0,'Галена','v по сезонам, м/с',fmt(g))
    g=(snow>=10).sum(0)[names['Tomrav']>0]
    test('G2',max(g)>=8,'Томрав','максимум месяцев со снегом',max(g))
    g=lg[names['Valls']>0]
    test('G3',max(g)>=120,'Валлс','максимум дней',max(g))
    a,b=[z[n]['P'].sum() for n in ['Tethyr Peninsula','Tethyr E']]
    test('T1',a>b,'Тетир','полуостров и восток, мм',fmt([a,b]))
    a=z['Tethyr low']['T'].min()
    test('T2',a>0,'Тетир','холоднейший месяц, °C',round(a,2))
    a,b=[z[n]['S'][slices[0]].sum() for n in ['Shinkoku N','Shinkoku S']]
    test('K1',a>b and a>=50,'Синкоку','снег на севере и юге, мм',fmt([a,b]))
    p=z['Shinkoku']['P']
    test('K2',p[slices[1]].sum()>p.sum()/4,'Синкоку','весна и средний сезон, мм',fmt([p[slices[1]].sum(),p.sum()/4]))
    u,w=[np.average(z['Mintarn sea'][f],weights=days) for f in 'UV']
    test('M1',u>0 and w<0,'Южнее Минтарна','восток и север, м/с',fmt([u,w]))
    r=['Everlund','Sundabar','Silverymoon']
    a=[mean(z[k]['V'],slices[2]) for k in r]
    test('S1',sum(i>0 for i in a)>=2,'Серебряные Пределы','летняя v, м/с',fmt(a))
    a=[(z[k]['T']<5).sum() for k in r]
    test('S2',sum(i>=5 for i in a)>=2,'Серебряные Пределы','месяцев ниже +5 °C',fmt(a))
    p=z['Maztica']['P'];a=p[[9,10,11,0,1,2]].sum()
    test('Z1',a>p.sum()/2,'Мацтика','осадки 10–3 и 4–9, мм',fmt([a,p.sum()-a]))
    a=z['Suzail'];t=a['T'][slices[0]];s=a['S'][slices[0]]
    test('C1',np.any((abs(t)<=3)&(s>=5)),'Сюзейл','зимние °C и снег в мм',fmt(t)+' | '+fmt(s))
    save('evidence','id place metric result consistent',rows)
    for a in rows:print(a)
if __name__=='__main__':main()
