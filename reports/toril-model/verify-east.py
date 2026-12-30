"""Check the East V2 distribution independently of the atmospheric cache."""
from pathlib import Path
import csv,json,zlib,base64,re
import numpy as np,tifffile as tf
e=Path(__file__).resolve().parent/'east-v2'
def rows(s):
    with (e/(s+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def payload(s):
    return zlib.decompress(base64.b64decode(s))
html=(e/'compare.html').read_text(encoding='utf8')
d=json.JSONDecoder().raw_decode(html.split('const src=',1)[1])[0]
a=np.frombuffer(payload(d['fields']),'<i2').reshape(2,32,140,140)
land=np.frombuffer(payload(d['land']),'u1').reshape(140,140)
box=np.s_[101:241,304:444]
assert np.array_equal(tf.imread(e/'zones.tif')[box],a[1,30])
assert np.array_equal(tf.imread(e/'zones-indicators.tif')[6][box],a[1,31])
for n in range(2):
    for j in range(4):assert abs(a[n,j:24:6].sum(0)-a[n,24+j]).max()<=2
assert np.array_equal(land>0,a[1,30]>0)
for m in ['compare.html','zones.html','atmosphere.html']:
    for f in re.findall(r'href="([^"]+)"',(e/m).read_text(encoding='utf8')):
        if not f.startswith(('http','#','\'','+')):assert (e/f).exists(),f
for r in rows('comparison'):
    assert abs(float(r['P_mm'])-sum(float(r[k]) for k in ['inner_mm','recycled_mm','other_water_mm']))<.003
for r in rows('sea-balance'):
    assert abs(float(r['sea_E_km3'])-sum(float(r[k]) for k in ['back_to_sea_km3','to_land_km3','to_other_water_km3']))<.003
for r in rows('sections'):
    assert abs(float(r['net_km3'])-float(r['advection_km3'])-float(r['exchange_km3']))<.002
assert len(rows('trials'))==130
for r in rows('trials'):
    if r['scenario'] in ('final','unchanged'):
        key='V2' if r['scenario']=='final' else 'V1'
        ref=next(x for x in rows('comparison') if x['version']==key and x['en']==r['region'] and x['period']=='Год')
        assert abs(float(ref['P_mm'])-float(r['P_mm']))<1,(key,r['region'])
print('Verified both map datasets, 10 scenarios, fluxes and moisture budgets.')

