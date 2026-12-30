"""Verify the offline atlas without the GIS or simulation cache. Run with Python 3, numpy, tifffile."""
import base64, csv, json, re, zlib
from pathlib import Path
import numpy as np
import tifffile as tf

base = Path(__file__).resolve().parent
a = base / 'audit-v4'
def rows(name):
    with (a / (name + '.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f, delimiter=';'))

html = (a / 'index.html').read_text(encoding='utf8')
packed = json.loads(html.split('const D=',1)[1].split(';\nconst $=',1)[0])
def check(name, expected, dtype):
    raw = zlib.decompress(base64.b64decode(packed[name]))
    np.testing.assert_array_equal(np.frombuffer(raw,dtype=dtype), expected.astype(dtype).ravel())

zones = tf.imread(a/'zones.tif')
assert zones.shape == (10,500,1000)
check('zone',zones,'<u2')
assert (zones[4] <= zones[3]).all() and (zones[3] <= zones[5]).all()
old = tf.imread(base/'v4/land.tif')
np.testing.assert_array_equal(zones[[0,3,7,8]],old[[0,1,3,5]])
season = np.stack([tf.imread(a/f'season-{i}.tif') for i in range(1,5)])
assert season.shape == (4,9,500,1000) and np.isfinite(season).all()
season[:,2] = np.where(season[:,2]<0,-9999,season[:,2]-1013)
check('data',np.rint(season.clip(-320,320)*100),'<i2')
mon = tf.imread(a/'monsoon.tif')
assert mon.shape == (3,500,1000) and np.isin(mon[2],range(4)).all()
check('mon',mon[2],'u1')
if (base/'v4/B-P.tif').exists():
    annual = np.stack([tf.imread(base/f'v4/{k}.tif').sum(0) for k in ['B-P','B-origin']])
    check('annual',np.minimum(65535,np.rint(annual)),'<u2')
places=rows('settlements')
assert len(packed['cities']) == len(places) == 1436
for r,c in zip(places,packed['cities']):
    i,j = int(r['i']),int(r['j'])
    assert int(r['days']) == c[5] == zones[3,i,j] and c[-1]==1000*i+j and c[7]==r['code']
e=rows('evidence')
assert len(e)==12 and [r['id'] for r in e if not int(r['consistent'])]==['G1','G2','Z1']
assert len(rows('transport'))==32 and len(rows('monthly-paths'))==48
with (base/'v3/register.csv').open(encoding='utf-8-sig') as f:
    rows_from_v3=list(csv.DictReader(f,delimiter=';'))
assert {r['id'] for r in rows('magic')} == {r['id'] for r in rows_from_v3} | {'suzail'}
for tag in 'NO':
    budget=rows('budget-'+tag)
    assert len(budget)==12
    error=max(abs(float(r['P'])-sum(float(r[k]) for k in ('waterE','recycled','ice'))) for r in budget)
    print(tag,'max monthly residual, km3',error)
    assert error < .03
for path in [a/'README.md',a/'protocol.md',a/'index.html']:
    if not path.exists():continue
    content=path.read_text(encoding='utf8')
    links=re.findall(r'href="([^"]+)"' if path.suffix=='.html' else r'\]\(([^)]+)\)',content)
    for link in links:
        if not link.startswith(('https:', 'http:', '#')):
            assert (a/link.split('#')[0]).is_file(), link
print('OK: maps, V4 baseline, settlements, evidence, magic, trajectories, budgets, links')
