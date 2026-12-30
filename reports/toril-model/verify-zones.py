"""Check the published zone package without GIS, compiler or caches."""
import numpy as np
import json,base64,zlib,csv
from zones import D,tf,days,koppen,codes,longest,agri,csvread
def read(name):
    with (D/('zones-'+name+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def check(temps,rain,key,cut=0):
    x,y=[np.broadcast_to(a,(12,)).reshape(12,1) for a in (temps,rain)]
    assert codes[koppen(x,y,cut)[0][0]]==key,key
check(0,0,'EF')
check(10,0,'ET')
check(18,100,'Af')
check(24,[50]+[160]*11,'Am')
check(24,[10]+[100]*11,'Aw')
check(20,10,'BWh')
check(17,10,'BWk')
check(20,30,'BSh')
check(17,20,'BSk')
check(17,40,'Cfb')
check([0]+[12]*11,100,'Dfb')
check([0]+[12]*11,100,'Cfb',-3)
check([-39]*9+[13]*3,100,'Dfd')
summer=np.arange(12)//3
hot=(summer==1)|(summer==2)
for warm in (hot,~hot):
    temp=np.where(warm,23,7)
    check(temp,np.where(warm,5,150),'Csa')
    check(temp,np.where(warm,150,5),'Cwa')
    check(temp,90,'Cfa')
assert days.sum()==366 and longest(np.ones((12,1),bool))[0]==366
assert longest(np.isin(np.arange(12),[10,11,0,1])[:,None])[0]==122
def grid(s=''):return tf.imread(D/('zones'+s+'.tif'))
K=grid();cover=grid('-cover');v=grid('-indicators');mask=K!=0
assert K.shape==(500,1000) and cover.shape==(5000,10000)
assert np.array_equal(mask,(cover!=0).reshape(500,10,1000,10).any((1,3)))
assert np.array_equal(v[12][mask],(cover!=0).reshape(500,10,1000,10).sum((1,3))[mask])
assert v.shape==(14,500,1000) and np.all(v[:,~mask]==-32768)
assert np.all(v[8,mask]<=v[6,mask]) and np.all(v[6,mask]<=v[7,mask]) and v[7].max()==366
assert (v[6,mask]>=0).all() and np.isin(v[11,mask],[0,1]).all()
f=grid('-farming')
assert np.array_equal(f>=5,(v[6]>=120)) and np.array_equal(f>=3,v[7]>=120)
html=(D/'zones.html').read_text(encoding='utf8')
data=json.JSONDecoder().raw_decode(html.split('const data=',1)[1])[0]
def decode(key,dtype):return np.frombuffer(zlib.decompress(base64.b64decode(data[key])),dtype)
assert np.array_equal(decode('ids','<u2'),cover.ravel())
assert np.array_equal(decode('stats','<i2'),v.ravel())
assert np.array_equal(decode('zones','u1'),np.stack([K,grid('-neutral'),grid('-cd3'),f]).ravel())
assert len(data['codes'])==len(data['labels'])==len(data['palette'])==31
t,p=np.split(decode('monthly','<i2').reshape(24,500,1000)/10,2)
for m in range(12):
    b=tf.imread(D/f'atmos-{m+1:02}.tif')
    assert np.array_equal(b[0][mask]/10,t[m][mask]) and np.array_equal(b[3][mask]/10,p[m][mask])
assert np.array_equal(koppen(t,p)[0][mask],K[mask])
assert np.array_equal(koppen(t,p,-3)[0][mask],grid('-cd3')[mask])
assert np.array_equal(koppen(*np.split(grid('-control-months')/10,2))[0][mask],grid('-neutral')[mask])
for r in read('sites'):
    i,j=int(r['row']),int(r['col'])
    assert r['code']==codes[K[i,j]] and int(r['days'])==v[6,i,j]
assert len(data['marks'])==len(read('sites'))
assert all(abs(sum(float(r[c+'_pct']) for c in codes[1:])-100)<.03 for r in read('objects') if float(r['area_km2']))
for k in ['Toril','Faerûn']:
    area=next(float(r['area_km2']) for r in read('regions') if r['en']==k)
    assert abs(sum(float(r['area_km2']) for r in read('overlap') if r['scope']==k)-area)<1
    assert abs(sum(float(r[('Toril' if k=='Toril' else 'Faerun')+'_km2']) for r in read('legend'))-area)<1
    if k=='Toril':assert abs(sum(float(r['area_km2']) for r in read('objects'))-area)<1
edges=json.loads((D/'zones-limits.geojson').read_text())['features']
for e in edges:
    axis=e['properties']['axis'];gate=e['properties']['gate']
    a={'rain120':v[6]>=120,'heat120':v[7]>=120,'rain120_gdd900':(v[6]>=120)&(v[13]>=900)}[gate]
    between=mask&np.roll(mask,1,axis)&(a!=np.roll(a,1,axis))
    if axis==0:between[0]=False
    assert len(e['geometry']['coordinates'])==between.sum()
    for ((x,y),_) in e['geometry']['coordinates']:
        assert between[round((90-y)/.36),round((x+180)/.36)]
print('OK',mask.sum(),'land cells,',len(np.unique(K))-1,'classes,',len(read('sites')),'sites,',len(edges),'boundary sets')

