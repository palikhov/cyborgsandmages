"""Self-contained audit atlas. GIS geometry is pre-sampled, data remain in the sidecar rasters."""
from pathlib import Path
import base64,csv,json,numpy as np,tifffile as tf,zlib
d=Path(__file__).resolve().parent
a=d/'audit-v4'
def rows(n):
    with (a/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def pack(x):return base64.b64encode(zlib.compress(np.ascontiguousarray(x).tobytes(),6)).decode()
def cities():
    return [[r['ru'] or r['en'] or 'Поселение',r['en'] or '',float(r['lon']),float(r['lat']),r['kind'],int(r['days']),int(r['max_near']),r['code'],int(r['rain']),int(r['shifted']),1000*int(r['i'])+int(r['j'])] for r in rows('settlements')]
Z=tf.imread(a/'zones.tif')
s=np.stack([tf.imread(a/f'season-{i}.tif') for i in range(1,5)])
s[:,2]=np.where(s[:,2]<0,-9999,s[:,2]-1013)
cur=json.loads((d/'currents.geojson').read_text(encoding='utf8'))
sea=tf.imread(d/'direction.tif')[1::2,1::2]==0
diff=np.stack([tf.imread(d/f'v4/{k}.tif').sum(0) for k in ['B-P','B-origin']])
params=dict(zone=pack(Z.astype('<u2')),mask=pack(np.packbits(sea)),data=pack(np.rint(s.clip(-320,320)*100).astype('<i2')),mon=pack(tf.imread(a/'monsoon.tif')[2].astype('u1')),cities=cities(),courses=[[g['properties']['thermal'],g['geometry']['coordinates']] for g in cur['features'] if g['geometry']],annual=pack(np.minimum(65535,np.rint(diff)).astype('<u2')))
(a/'index.html').write_text((d/'audit.in.html').read_text(encoding='utf-8').replace('__DATA__',json.dumps(params,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')
