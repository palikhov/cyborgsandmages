"""Standalone export checks, Python 3 + numpy and tifffile."""
from pathlib import Path
import numpy as np,tifffile as tf,csv,base64,json,zlib
d=Path(__file__).resolve().parent/'v3'
def read(n):
    with (d/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def raster(n):
    with tf.TiffFile(d/(n+'.tif')) as f:
        tag=f.pages[0].tags
        assert np.allclose(tag[33550].value[:2],(.36,.36)) and np.allclose(tag[33922].value[3:5],[-180,90])
        return f.asarray()
data=json.loads((d/'index.html').read_text(encoding='utf8').split('const db=')[1].split(';\nconst $=')[0])
def unpack(s,dtype='<i2'):return np.frombuffer(zlib.decompress(base64.b64decode(s)),dtype).reshape(-1,500,1000)
def test():
    assert len(read('control'))==12 and max(float(x[k]) for x in read('control') for k in ('max_P','max_T','max_Inner'))<.001
    assert len(read('register'))==32
    sites=read('sites');assert len(sites)==len(data['sites'])==67
    masks=raster('domains');assert masks.shape==(len(sites),500,1000)
    rows={(r['stage'],r['en'],r['period']):r for r in read('regions')}
    assert len(rows)==4*17*len(sites)
    for s,key,zone,periods in data['stats']:
        for line,m in zip(periods,data['months']+['Зима','Весна','Лето','Осень','Год'],strict=True):
            ref=rows[s,key,m]
            assert max(abs(x-float(ref[k])) for k,x in zip(data['fields'],line))<.006
    bud=read('budget');assert len(bud)==36
    for row in bud:
        v=lambda k:float(row[k])
        assert abs(v('P_km3')-v('waterE_km3')-v('recycled_km3')-v('iceEvap_km3'))/v('P_km3')<.00001
        assert abs(v('innerP_km3')-v('innerE_km3'))/v('innerE_km3')<.00001
        assert max(v(k) for k in row if k.startswith('residual'))<.00001
        assert abs(v('melt_km3')-v('iceEvap_km3')-v('meltRemaining_km3'))<.00001
        assert abs(v('iceEvap_km3')-.32*v('melt_km3'))<.00001
    days=[31,30,30,31,30,30,32,30,31,30,31,30]
    q=np.array(data['scales'])[:,None,None]
    sel=data['selection']
    acc=np.zeros((3,13,500,1000))
    for m in range(12):
        a=0
        h=unpack(data['maps'][m][0]).astype('i4')
        for j,s in enumerate('ABC'):
            b=raster(f'{s}-{m+1:02}')
            if j==2 and m not in range(3,7):assert not np.any(b)
            a=a+b.astype('i4')
            h+=unpack(data['maps'][m][j+1])
            assert np.array_equal(a[sel],h)
            assert (a[3]>=a[4]).all() and (a[3]>=a[5]).all() and (a[3]+1>=a[5]+a[6]).all()
            assert a[3:].min(axis=(1,2))[[0,1,2,3,4,5,8,9]].min()>=0
            w=np.ones(13);w[[0,1,2,8,9,10]]=days[m]/366
            acc[j]+=a/q*w[:,None,None]
    area=np.cos(np.deg2rad(90-(np.arange(500)[:,None]+.5)*.36))
    h=unpack(data['years'][0]).astype('i4')
    for j,s in enumerate('ABC'):
        a=raster(s+'-year')
        assert a.shape==(15,500,1000) and np.isfinite(a).all()
        assert np.all(np.abs(a[:13]-acc[j])*q < np.array([.51,.51,.51,6.01,6.01,6.01,6.01,6.01,.51,.51,.51,6.01,6.01])[:,None,None])
        h+=unpack(data['years'][j+1])
        assert np.max(abs(a[sel]*np.array([10,100,100,1,1,1,10,10])[:,None,None]-h))<=.501
        assert np.array_equal(a[14],unpack(data['kg'][j+1][0],'u1')[0])
        assert np.array_equal(a[13],unpack(data['kg'][j+1][1])[0])
        if s=='B':normal=a[14].copy()
        if s=='C':assert np.array_equal(normal,a[14])
        for r,mask in zip(sites,masks):
            w=mask*area
            expected=float(rows[s,r['en'],'Год']['P_mm'])
            assert abs((a[3]*w).sum()/w.sum()-expected)<.15,(s,r['en'])
    print('OK: 36 monthly maps, 3 annual maps, 67 study domains, 4556 table rows and the atlas.')
if __name__=='__main__':test()
