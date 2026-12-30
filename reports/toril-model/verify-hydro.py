"""Read exported rasters back. Independent checks of flow balance, grid, picked routes and wind profiles."""
from pathlib import Path
import numpy as np
import csv, json,base64,zlib
import tifffile as tf
D=Path(__file__).resolve().parent
W=10000
def read(s):
    t=tf.TiffFile(D/(s+'.tif'))
    with t:
        assert t.pages[0].tags[33550].value[:2]==(.036,.036)
        return t.asarray()
d=read('direction').ravel()
a=read('contributing').ravel()
c=read('connected').ravel()
m=read('basins').ravel()
r=read('receivers').ravel()
land=np.where(d)[0].astype('i4')
assert len(land)==10767401 and (a[land]>0).all() and (c>=a).all()
offset=np.zeros(256,'i4')
offset[[1,2,4,8,16,32,64,128]]=[1,W+1,W,W-1,-1,-W-1,-W,-W+1]
q=land+offset[d[land]]
inland=d[q]!=0
p=land[inland];down=q[inland];outlets=land[~inland]
assert np.all(m[p]==m[down]) and np.all(r[p]==r[down]) and np.all(m[outlets]==outlets+1)
assert np.all(a[p]<a[down])
edges=np.deg2rad(np.linspace(90,-90,5001))
local=7140**2*np.deg2rad(.036)*(-np.diff(np.sin(edges)))[land//W]
for field in [a,c]:
    residual=np.zeros(d.size,'f8')
    residual[land]=field[land]-local
    np.subtract.at(residual,down,field[p])
    if field is c:
        for row in csv.DictReader((D/'watersheds.csv').open(encoding='utf-8-sig'),delimiter=';'):
            if row['first_land_id']:residual[int(row['first_land_id'])-1]-=float(row['connected_km2'])
    assert np.all(abs(residual[land])<.011+field[land]*2e-7)
assert abs(np.sum(a[outlets],dtype='f8')-local.sum())<3
print('Grid, local continuity, 17 transfers and outlet balance OK',len(outlets))
html=(D/'hydro.html').read_text(encoding='utf8')
payload=json.loads(html.split('const data=',1)[1].split(';\nconst $=',1)[0])
def unpack(k,t):return np.frombuffer(zlib.decompress(base64.b64decode(payload[k])),t)
for key,field in [('d8',d),('mouth',m),('recv',r),('risk',read('flow-sensitivity').ravel())]:
    assert np.array_equal(unpack(key,field.dtype),field)
z=unpack('z','<i2')
dem=read('toril-1372').ravel()
idx=land[dem[land]!=-32768]
assert np.array_equal(z[idx],dem[idx])
assert np.array_equal(r[outlets],unpack('water','u1')[q[~inland]])
for k,direction in enumerate(['N','NE','E','SE','S','SW','W','NW']):
    up,lee=read('wind-'+direction)
    # Independent calculation on the sphere using Cartesian unit vectors.
    v=land[::383]
    phi=np.deg2rad(90-(v//W+.5)*.036)
    bearing=k*np.pi/4
    t=np.arange(1,51)*5/7140
    X=np.outer(np.cos(phi),np.cos(t))-np.outer(np.sin(phi)*np.cos(bearing),np.sin(t))
    Y=np.sin(bearing)*np.sin(t)
    Z=np.outer(np.sin(phi),np.cos(t))+np.outer(np.cos(phi)*np.cos(bearing),np.sin(t))
    i=np.floor((90-np.rad2deg(np.arctan2(Z,np.hypot(X,Y))))/.036).astype(int)
    j=(v[:,None]%W+np.rint(np.rad2deg(np.arctan2(Y,X))/.036).astype(int))%W
    trace=z[i*W+j]
    assert np.array_equal(up.ravel()[v],np.maximum(0,z[v]-np.min(trace[:,:10],axis=1)))
    assert np.array_equal(lee.ravel()[v],np.maximum(0,np.max(trace,axis=1)-z[v]))
    print(direction,len(v),'transects OK')
