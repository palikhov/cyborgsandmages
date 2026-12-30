"""Verify raster metadata, conservative budgets, regional tables and HTML layers offline."""
from pathlib import Path
import base64,csv,json,zlib,xml.etree.ElementTree as ET
import numpy as np
import tifffile as tf
D=Path(__file__).resolve().parent
import sys
if '--east-v2' in sys.argv:D=D/'east-v2'
def rows(key):
    with (D/('climate-'+key+'.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f,delimiter=';'))
def unpack(blob,dt='u1'):
    return np.frombuffer(zlib.decompress(base64.b64decode(blob)),dt)
s=(D/'atmosphere.html').read_text(encoding='utf8')
obj=json.loads(s.split('const raw=',1)[1].split(';\nconst $=',1)[0])
assert len(obj['cities'])==38 and len(obj['spots'])==9
land=unpack(obj['mask']).reshape(500,1000)/100
assert sum(obj['days'])==366 and land.max()<=1
phi=np.deg2rad(np.linspace(90,-90,501))
area=7140**2*np.deg2rad(.36)*(-np.diff(np.sin(phi)))[:,None]
assert abs(area.sum()*1000-4*np.pi*7140**2)<1e-4
fields={k:unpack(v,'<u2' if k in ('p','snow','flat','inner','land','yield_mm') else 'u1').reshape(12,500,1000) for k,v in obj['fields'].items()}
budget=rows('budget')
for m,line in enumerate(budget):
    with tf.TiffFile(D/f'atmos-{m+1:02}.tif') as t:
        bands=t.asarray()
        assert bands.shape==(15,500,1000)
        tag=t.pages[0].tags
        assert np.allclose(tag[33550].value[:2],(.36,.36)) and tag[33922].value[3:5]==(-180,90)
        md=ET.fromstring(tag[42112].value)
        keys=[i.text for i in md if i.get('role')=='description']
        scales=[float(i.text) for i in md if i.get('role')=='scale']
        A=dict(zip(keys,bands*np.array(scales)[:,None,None]))
    for k in ('p','snow','flat','inner','land','yield_mm'):
        assert np.array_equal(bands[keys.index(k)],fields[k][m])
    assert A['p'].min()>=0 and np.all(A['p']+.101>=A['land']+A['inner'])
    assert np.all(A['p']>=A['snow']) and np.all(A['p']>=A['yield_mm'])
    for k in fields:
        if k not in ('p','snow','flat','inner','land','yield_mm'):
            factor,shift={'u':(10,128),'v':(10,128),'uw':(1,128),'vw':(1,128),'temp':(2,150),'w':(1.5,0)}[k]
            assert abs((fields[k][m].astype(float)-shift)/factor-A[k]).max()<=.501/factor+.051,k
    for key in ('error_total','error_inner','error_flat','error_water'):assert abs(float(line[key]))<1e-5
    for k,ref in [('p','P_km3'),('e','E_km3'),('inner','inner_P_km3')]:
        assert abs((A[k]*area).sum()*1e-6-float(line[ref]))<33
    assert abs((A['yield_mm']*land*area).sum()*1e-6-float(line['land_surplus_km3']))<12
    assert abs(float(line['P_km3'])-float(line['E_km3']))<.1
    assert abs(float(line['inner_P_km3'])-float(line['inner_E_km3']))<.01
for name,key in [('regions','en'),('cities','en'),('basins','id')]:
    data=rows(name)
    for i in range(0,len(data),17):
        subset=data[i:i+17]
        assert len({r[key] for r in subset})==1 and subset[-1]['period']=='Год'
        for idx in (slice(0,12),slice(12,16)):
            assert abs(sum(float(r['P_mm']) for r in subset[idx])-float(subset[-1]['P_mm']))<.07
    print(name,len(data)//17)
assert len(rows('checks'))==7 and len(rows('inner-sea'))==108
print('All 12 months, global and tagged budgets, raster metadata, display data and periods OK.')
