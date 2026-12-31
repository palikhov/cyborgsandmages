"""Build the self-contained V5 atlas from release rasters and trajectory samples."""
from pathlib import Path
import base64,csv,json,numpy as np,tifffile as tf,zlib
d=Path(__file__).resolve().parent
a=d/'v5'
def rows(n):
    with (a/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def pack(x):return base64.b64encode(zlib.compress(np.ascontiguousarray(x).tobytes(),6)).decode()
def cities():
    return [[r['ru'] or r['en'] or 'Поселение',r['en'] or '',float(r['lon']),float(r['lat']),r['kind'],int(r['days']),int(r['max_near']),r['code'],int(r['rain']),int(r['shifted']),1000*int(r['i'])+int(r['j'])] for r in rows('settlements')]
Z=tf.imread(a/'zones.tif')
s=np.stack([tf.imread(a/f'season-{i}.tif') for i in range(1,5)])
scales=np.array([10,10,10,1,1,1,1,10,10,10,10,1,100,100])
sea=tf.imread(d/'direction.tif')[1::2,1::2]==0
ser=np.load(a/'seros.npz')
tracks=np.load(a/'tracks.npz')['tracks']
paths=[];coast=[]
J=np.rint((ser['lon']+180)/.072-.5).astype(int);I=np.rint((90-ser['lat'])/.072-.5).astype(int)
assert np.unique(I*5000+J).size==len(J)
grid=np.full((I.max()-I.min()+1,J.max()-J.min()+1),-1,dtype='<i4')
grid[I-I.min(),J-J.min()]=np.arange(len(J))
for m,ii in zip([0,3,6,9],[[11,0,1],[2,3,4],[5,6,7],[8,9,10]]):
    paths.append([np.round(t[::2].astype(float),3).tolist() for t in tracks[m]])
    tt,u,v=ser['full'][ii,:3].mean(0)
    coast.append([tt,u*100,v*100,tt-ser['still'][ii].mean(0),tt-ser['wind'][ii].mean(0)])
R=tf.imread(a/'rain.tif')
params=dict(zone=pack(Z.astype('<u2')),mask=pack(np.packbits(sea)),data=pack(np.rint(s*scales[None,:,None,None]).clip(-32767,32767).astype('<i2')),
  traces=paths,scale=scales.tolist(),cities=cities(),annual=pack(np.minimum(65535,np.rint(R)).astype('<u2')),
  grid=pack(grid),geom=[int(I.min()),int(J.min()),*grid.shape,len(J)],fine=pack(np.rint(np.asarray(coast)*1000).clip(-32767,32767).astype('<i2')))
(a/'index.html').write_text((d/'v5.in.html').read_text(encoding='utf-8').replace('__DATA__',json.dumps(params,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')
