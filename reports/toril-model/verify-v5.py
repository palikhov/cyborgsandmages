"""Portable V5 consistency checks. Python with numpy + tifffile. Extra rasters are optional."""
import base64,csv,json,zlib,re
from pathlib import Path
import numpy as np
import tifffile as tf
d=Path(__file__).resolve().parent
a=d/'v5'
def rows(path):
    with (a/(path+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
view=(a/'index.html').read_text(encoding='utf8')
D=json.loads(view.split('const D=',1)[1].split(';\nconst $=',1)[0])
def data(k,t):
    return np.frombuffer(zlib.decompress(base64.b64decode(D[k])),dtype=t)
Z=tf.imread(a/'zones.tif');R=tf.imread(a/'rain.tif')
assert Z.shape==(10,500,1000) and R.shape==(5,500,1000)
np.testing.assert_array_equal(data('zone','<u2'),Z.ravel())
np.testing.assert_array_equal(data('annual','<u2'),np.rint(R).clip(0,65535).ravel())
assert (R[1]<=R[0]+.005).all() and np.isfinite(R).all()
assert (Z[3]>=Z[4]).all() and (Z[5]>=Z[3]).all()
cities=rows('settlements')
assert len(D['cities'])==len(cities)==1436
for town,entry in zip(cities,D['cities']):
    i,j=int(town['i']),int(town['j'])
    assert int(town['days'])==entry[5]==Z[3,i,j] and int(town['days_C'])==Z[8,i,j]
    assert entry[-1]==i*1000+j and entry[8]==round(float(R[0,i,j]))
tests=rows('evidence')
assert len(tests)==12 and [r['id'] for r in tests if not int(r['consistent'])]==['G2','G3']
assert len(rows('origin'))==48 and len(rows('pathways'))==24
assert sum(int(r['parcels']) for r in rows('pathways'))==450240
assert len(rows('budget'))==36
for r in rows('budget'):
    assert abs(float(r['P'])-sum(float(r[k]) for k in ('waterE','recycled','ice')))<.01
    assert abs(float(r['innerE'])-float(r['innerP']))<.01
for tag in 'ABC':
    rs=[r for r in rows('balance') if r['stage']==tag]
    assert len(rs)==13
    for r in rs:
        assert abs(sum(float(r[k]) for k in ('rivers','springs','P'))-sum(float(r[k]) for k in ('E','outlet','storage')))<1.e-5
    for k in ['P','E','rivers','springs','outlet','available','storage']:
        assert abs(float(rs[0][k])-sum(float(r[k]) for r in rs[1:]))<1.e-5
for r in rows('thermal'):
    assert float(r['max_div_m3_s'])<1e-4 and float(r['residual_K'])<1e-8
ser=np.load(a/'seros.npz')
assert ser['full'].shape==(12,5,18388)
assert np.isfinite(ser['full']).all()
grid=data('grid','<i4');assert np.array_equal(np.sort(grid[grid>=0]),np.arange(18388))
periods=[[11,0,1],[2,3,4],[5,6,7],[8,9,10]]
fine=data('fine','<i2').reshape(4,5,-1)
packed=data('data','<i2').reshape(4,14,500,1000)
for j,ii in enumerate(periods):
    tt,u,v=ser['full'][ii,:3].mean(0)
    fine0=np.array([tt,u*100,v*100,tt-ser['still'][ii].mean(0),tt-ser['wind'][ii].mean(0)])
    np.testing.assert_array_equal(fine[j],np.rint(fine0*1000).clip(-32767,32767))
    p=a/f'season-{j+1}.tif'
    if p.exists():
        s=tf.imread(p)
        assert np.isfinite(s).all()
        np.testing.assert_array_equal(packed[j],np.rint(s*np.array(D['scale'])[:,None,None]).clip(-32767,32767))
        assert abs((s[6]*np.cos(np.deg2rad(90-(np.arange(500)[:,None]+.5)*.36))).sum())<.5
if (a/'air-months.tif').exists():
    t=tf.imread(a/'air-months.tif')
    assert t.shape==(60,500,1000)
    np.testing.assert_allclose(t[12:24].sum(0),R[0],rtol=.00001,atol=.01)
    np.testing.assert_allclose(t[24:36].sum(0),R[1],rtol=.00001,atol=.01)
for href in re.findall(r'href="([^"]+)"',view):
    if not href.startswith('https:'):assert (a/href).is_file(),href
print('OK V5. Cities, climate, air, ocean, water, links, raster consistency.')
