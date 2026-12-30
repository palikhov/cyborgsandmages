"""Check the offline atlas against the exported layers. Usage: py -B verify-magic.py"""
from pathlib import Path
import base64,csv,json,zlib
import numpy as np,tifffile as tf
D=Path(__file__).resolve().parent
d=D/'magic'
def rows(n):
    with (d/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def tags(n):
    with tf.TiffFile(d/(n+'.tif')) as f:
        return [tuple(f.pages[0].tags[k].value) for k in (33550,33922)]
s=rows('sites')
g=json.loads((d/'sites.geojson').read_text(encoding='utf8'))['features']
assert len(s)==len(set(r['id'] for r in s))==len(g)
for x,y in zip(s,g):
    assert all(str(y['properties'][k])==v for k,v in x.items())
    assert x['link'].startswith('https://') and bool(y['geometry'])==(x['feature']!='-')
f=tf.imread(d/'flags.tif')
c=tf.imread(d/'cover.tif')
assert c.shape==(11,500,1000) and f.shape==(500,1000) and c.max()<=100
for n,bit in enumerate([1,2,4,8,16,32,64,128,512,1024,2048]):
    assert np.array_equal((f&bit)>0,c[n]>0) and c[n].sum()>0
    assert sum(int(x['mask'])==bit for x in s)==1
assert (c[0].astype(int)+c[1]).max()<=100 and (c[3].astype(int)+c[5]).max()<=100
for x in s:
    if int(x['mask'])==256:assert f[int((90-float(x['lat']))/.36),int((180+float(x['lon']))/.36)]&256
assert tags('cover')==tags('flags')
for n,x,y in [('cover',-180,90),('thay',-70.2,53.28)]:
    scale,tie=tags(n)
    assert np.allclose(scale[:2],[.36,.36]) and np.allclose(tie[3:5],[x,y])
a=tf.imread(d/'thay.tif').reshape(4,5,138,138)
assert np.isfinite(a).all() and np.all(a[:,1]>=a[:,2]) and a[:,2].min()>=0
assert a[:,3].min()>=0 and a[:,3].max()<=366 and a[:,4].min()>0 and a[:,4].max()<=30
z=tf.imread(D/'east-v2/zones.tif')[102:240,305:443]
lg=tf.imread(D/'east-v2/zones-indicators.tif')[6,102:240,305:443]
for i,b in [(3,lg),(4,z)]:assert np.array_equal(a[0,i][z>0],b[z>0])
checks=np.loadtxt(d/'thay-checks.csv',skiprows=1,delimiter=';')
assert checks.shape==(48,5) and checks[:,2:].max()<3e-4
metrics=rows('thay')
for r in metrics:
    if r['period']!='Год':continue
    q=[x for x in metrics if x['amplitude']==r['amplitude'] and x['en']==r['en'] and x['period']!='Год']
    assert len(q)==12
    for k in ['P_mm','Inner_mm','land_source_mm','local_re_evap_mm']:
        assert abs(sum(float(x[k]) for x in q)-float(r[k]))<.07
def unpack(x):return np.frombuffer(zlib.decompress(base64.b64decode(x)),'<i2')
site=(d/'index.html').read_text(encoding='utf8')
p=json.loads(site.split('const data=')[1].split(';\nconst $=')[0])
assert len(p['sites'])==len(s) and len(p['event'])==16 and len(p['diag'])==33
assert np.array_equal(unpack(p['grid']).reshape(4,500,1000)[3],f)
assert np.array_equal(unpack(p['delta']).reshape(4,138,138),np.rint(a[:,1]-a[0,1]))
print(len(s),'records,',sum(bool(x['geometry']) for x in g),'located,',len(metrics),'region-month rows')
print('Max relative residual',checks[:,2:].max(),'V2 season & climate matches',int((z>0).sum()),'cells')
