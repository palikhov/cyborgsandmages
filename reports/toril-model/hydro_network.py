"""Precompute local catchments and transit times using the 0.036 degree D8 network."""
from pathlib import Path
import numpy as np,csv,json,sys,sqlite3
import tifffile as tf, shapely as sh
from scipy.sparse import coo_matrix,save_npz
D=Path(__file__).resolve().parent
out=D/'hydro-v3';out.mkdir(exist_ok=True)
def rows(n):
    with (D/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def read(n):return tf.imread(D/(n+'.tif')).ravel()
def write(n,h,r):
    with (out/(n+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';');w.writerow(h.split());w.writerows(r)
def xy(i):return [round((int(i)%10000+.5)*.036-180,4),round(90-(int(i)//10000+.5)*.036,4)]
def build(cache,src):
    wd=cache/'h3';wd.mkdir(exist_ok=True)
    w=np.load(cache/'water.npy',mmap_mode='r').ravel()
    r=rows('rivers');ws=rows('watersheds')
    conn=sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)
    lines=[];town=None
    for i,(name,b) in enumerate(conn.execute("select name_en,geog from [core.linestrings_v] where layer_id='srf_nat_rivers_ln' and feature_class!='Floating Ice'"),1):
        g=sh.from_wkb(b[8+[0,32,48,48,64][(b[3]>>1)&7]:])
        for j,t in enumerate(g.geoms,1):
            s=r[len(lines)]
            assert int(s['id'])==i and int(s['part'])==j and (name or '')==s['en']
            lines.append([i,j,np.round(sh.get_coordinates(sh.simplify(t,.014)),4).tolist()])
            if i==22:
                c=sh.get_coordinates(sh.segmentize(t,.007))
                idx=((90-c[:,1])/.036).astype(int)*10000+((c[:,0]+180)/.036).astype(int)
                idx=np.unique(idx[w[idx]==0])
                q=np.array([xy(k) for k in idx])
                town=int(idx[np.argmin(((q[:,0]+72.226)*.72)**2+(q[:,1]-44.077)**2)])
    conn.close()
    (wd/'lines.json').write_text(json.dumps(lines,separators=(',',':')))
    r.append(dict(id='DF',part='1',en='Delimbiyr at Daggerford',ru='Делимбийр у Даггерфорда',last_land_id=str(town+1)))
    gauges=np.unique([int(t['last_land_id'])-1 for t in r if t['last_land_id']]).astype('i4')
    print(len(gauges),'gauges',xy(town),flush=True)
    d=read('direction')
    land=np.flatnonzero(d).astype('i4')
    assert np.all(w[land]==0)
    y=land//10000
    edge=np.linspace(np.pi/2,-np.pi/2,5001)
    ar=7140**2*np.deg2rad(.036)*-np.diff(np.sin(edge))
    cell=(y//10)*1000+land%10000//10
    off=np.zeros(256,'i4')
    off[[1,2,4,8,16,32,64,128]]=[1,10001,10000,9999,-1,-10001,-10000,-9999]
    step=off[d[land]];parent=land+step
    # Dense indices of the next gauge or first water. Negative means absorbing node.
    ix=np.zeros(len(d),'i4');ix[land]=np.arange(len(land),dtype='i4')
    at=ix[gauges]
    jump=ix[parent]
    m=w[parent]!=0
    jump[m]=-1-w[parent[m]].astype('i4')
    km=7140*np.deg2rad(.036)*np.hypot(np.abs(step)>1,(np.abs(step)!=10000)*np.sin(edge[y]+(-np.deg2rad(.018))))
    km=km.astype('f4')
    # Starting at a gauge itself, stop at the next gauge, never include its own length twice.
    first=jump[at].copy();leg=km[at].copy()
    jump[at]=-257-np.arange(len(at));km[at]=0
    for i in range(25):
        ii=np.flatnonzero(jump>=0)
        if not len(ii):break
        jj=jump[ii]
        km[ii]+=km[jj];jump[ii]=jump[jj]
    assert np.all(jump<0)
    m=first>=0;leg[m]+=km[first[m]];first[m]=jump[first[m]]
    node=-1-jump
    n=256+len(at);down=np.full(n,-1,'i4');length=np.zeros(n)
    down[256:]=-1-first;length[256:]=leg
    for t in ws:
        if t['first_land_id']:
            k=int(t['id']);p=ix[int(t['first_land_id'])-1]
            down[k]=node[p];length[k]=km[p]
    del d,jump,ix,step,first,parent
    # True fractional areas in both grid systems.
    area=ar[y]
    def sparse(yy,xx,v,shape,name):
        a=coo_matrix((v,(yy,xx)),shape=shape).tocsr()
        save_npz(wd/(name+'.npz'),a)
        return a
    unit=500000
    land_area=np.bincount(cell,weights=area,minlength=unit)
    # Transit at 40 km/day. Integer lag for local cells, fractional transfer along gauge links.
    lag=np.rint(km/40).astype('i4')
    zones=1+int(lag.max())
    print('max lag',zones,'nodes',n,flush=True)
    mat=sparse(node* zones+lag,cell,area,(n*zones,unit),'input')
    lakeArea=np.zeros(256)
    ids=[];pixels=[];vals=[]
    for i in range(0,5000,100):
        block=w.reshape(5000,10000)[i:i+100]
        y0,x0=np.nonzero((block>0)&(block<=152))
        ids.append(block[y0,x0]);pixels.append((y0+i)//10*1000+x0//10);vals.append(ar[y0+i])
    wet=sparse(np.concatenate(ids),np.concatenate(pixels),np.concatenate(vals),(256,unit),'wet')
    lakeArea[:]=wet.sum(axis=1).A1
    direct=np.bincount(node,weights=area,minlength=n);cum=direct.copy()
    incoming=np.bincount(down[down>=0],minlength=n);order=list(np.flatnonzero(incoming==0))
    for i in order:
        j=down[i]
        if j<0:continue
        cum[j]+=cum[i];incoming[j]-=1
        if incoming[j]==0:order.append(j)
    assert len(order)==n and abs(cum[39]-5731562.16)<.03
    contrib=read('connected')[gauges]
    assert np.max(np.abs(cum[256:]-contrib))<.5
    for t in ws:
        i=int(t['id']);assert abs(float(t['connected_km2'])-cum[i])<.02
    print('lake areas',[(i,round(lakeArea[i]),round(cum[i])) for i in [12,39,65,99]],'no cells',np.where(lakeArea[1:153]==0)[0]+1,flush=True)
    outrows=[]
    for t in r:
        if not t['last_land_id']:continue
        p=int(t['last_land_id'])-1;k=256+np.searchsorted(gauges,p)
        outrows.append([k,t['id'],t['part'],t['en'],t['ru'],*xy(p),round(cum[k],3),int(down[k]),round(length[k],2)])
    write('gauges','node id part en ru lon lat area_km2 next_node reach_km',outrows)
    # Surface polygons as vector-independent pixel layer for the atlas.
    np.savez(wd/'graph.npz',order=order,down=down,length=length,direct=direct,cum=cum,lakeArea=lakeArea,landarea=land_area,lag=zones)
    # Each pixel assigned to the first station. Export basin masks for picking in the viewer.
    view=np.zeros(len(w),'u2')
    view[land]=node;view[view==0]=w[view==0]
    with tf.TiffFile(D/'direction.tif') as f:
        tags=f.pages[0].tags;geotags=[(j,tags[j].dtype,tags[j].count,tags[j].value,False) for j in (33550,33922,34735,34736,34737)]
    tf.imwrite(out/'nodes.tif',view.reshape(5000,10000),metadata=None,compression='deflate',description='First downstream node. Water uses its own ID. See graph.csv',extratags=geotags)
    write('graph','node next_node length_km local_km2 upstream_km2 surface_km2',[[i,down[i],round(length[i],4),round(direct[i],5),round(cum[i],5),round(lakeArea[i],5) if i<256 else ''] for i in range(1,n) if i>=256 or i<=175 or i==255])
if __name__=='__main__':build(*map(Path,sys.argv[1:3]))

