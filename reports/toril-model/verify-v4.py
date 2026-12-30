"""Check final data independently from the simulation. Requires NumPy and tifffile."""
from pathlib import Path
import numpy as np, tifffile as tf, csv,base64,json,zlib
from collections import defaultdict
d=Path(__file__).resolve().parent/'v4'
def read(n):
    with (d/(n+'.csv')).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f,delimiter=';'))
def decode(a):return np.frombuffer(zlib.decompress(base64.b64decode(a)),'<u2')
def test():
    site=json.loads((d/'index.html').read_text(encoding='utf8').split('const data=')[1].split(';\nconst $=')[0])
    days=np.array([31,30,30,31,30,30,32,30,31,30,31,30])
    graph={int(r['node']):r for r in read('graph')}
    assert len(graph)==1040 and len(set(int(r['node']) for r in read('gauges')))==864
    for n in graph:
        k=n;visited=set()
        while k!=-1:
            assert k not in visited
            visited.add(k);k=int(graph[k]['next_node'])
    assert len([r for i,r in graph.items() if i<=152 and int(r['next_node'])>=0])==17
    assert abs(float(graph[39]['upstream_km2'])-5731562.16)<.01
    nodes=tf.imread(d/'nodes.tif')
    assert np.array_equal(nodes[1::2,1::2].ravel(),decode(site['nodes'])%2048)
    assert set(np.unique(nodes))<=set(graph.keys())
    for stage in 'ABC':
        for var in ['swe','melt','runoff']:
            arr=tf.imread(d/(stage+'-'+var+'.tif'))
            assert arr.shape==(12,500,1000)
            assert np.all((arr>=0)|(arr==-9999))
            assert np.array_equal(np.rint(np.maximum(0,arr)*10).ravel(),decode(site['fields'][stage+var]))
    monthly=read('monthly')
    assert len(monthly)==1040*12*5
    for r in monthly:
        v=lambda k:float(r[k])
        assert abs(v('landP_km3')-v('landET_km3')-v('dSWE_km3')-v('generated_km3'))<3e-6
        i=int(r['month'])-1;k=r['version']+'-'+r['node']
        assert abs(v('mean_m3s')*days[i]*86400/1e9-v('riverIn_km3'))<1e-6
        assert abs(site['m'][k][i][0]-v('mean_m3s'))<.00006
        assert 0<=v('mean_m3s')<=v('peak_m3s')+.000001
    for k,q in site['daily'].items():
        assert len(q)==366
        for m,a in enumerate(np.split(q,days.cumsum()[:-1])):
            mean,peak=site['m'][k][m][:2]
            assert abs(a.mean()-mean)<.006 and abs(a.max()-peak)<.006
    ll=read('lakes');assert len(ll)==5*152*12
    for r in ll:
        v=lambda k:float(r[k])
        assert abs(v('inflow_km3')+v('P_km3')-v('E_km3')-v('release_km3')-v('dV_km3'))<4e-7
        k=r['version']+'-'+r['node']
        assert abs(site['l'][k][int(r['month'])-1][5]-v('relative_m'))<.000006
    for key in 'ABC':
        for what in ['P','origin']+(['E','delta','exchange'] if key=='B' else []):
            img=tf.imread(d/(key+'-'+what+'.tif'))
            assert img.shape==(12,500,1000) and np.isfinite(img).all()
            if what=='E':continue
            offset=32000 if what in ('delta','exchange') else 0
            assert np.array_equal((np.rint(img*2)+offset).ravel(),decode(site['fields'][key+what]))
    assert tf.imread(d/'land.tif').shape==(6,500,1000)
    assert len(read('joint'))==162 and len(read('air'))==36
    for b in read('air'):
        assert abs(float(b['transfer_error']))<1e-6
        assert abs(float(b['global_error']))<.01
        assert abs(float(b['E_inner'])-float(b['P_from_inner']))<.01
    for r in read('sources'):
        for group in ['land','allwaters','sea']:
            z=lambda tag:float(r[group+'_'+tag])
            assert abs(z('P')-z('inner')-z('other_water')-z('land_ice'))<1.e-4
    for r in read('sea'):
        z=lambda a:float(r[a])
        assert abs(z('generated')+z('up_P_E')-z('dLakes')-z('dTransit')-z('rivers')-z('springs'))<4e-6
        assert abs(z('rivers')+z('springs')+z('P')-z('E')-z('underdark')-z('dV'))<1e-6
    for r in read('checks'):
        assert float(r['snow_error_km3'])<1e-6 and float(r['network_error_km3'])<1e-6
    tt=read('terminal')
    assert len(tt)==130
    for s in ['B','C','A','S3','S7']:
        for n in ['39','12']:
            a=[r for r in tt if r['node']==n and r['stage']==s]
            for k in ['rivers','springs','P','E','underdark','dV','recharge','return']:
                assert abs(sum(float(r[k]) for r in a[1:])-float(a[0][k]))<2.e-6
            assert float(a[0]['underdark'])>0
            if s=='B':assert abs(float(a[0]['dV']))<1.e-6
            for r in a:
                row=site['ledger'][s+'-'+n][r['month']]
                assert abs(sum(row[:3])-sum(row[3:]))<4.e-5
                if r['month']!='0':
                    assert abs(site['l'][s+'-'+n][int(r['month'])-1][2]-row[4])<2.e-5
    assert len(read('exchange-tests'))==72 and len(read('land-check'))>100
    print('V4 OK. Air and source tags, surface and underground flows, 62400 monthly records, 9120 lake rows, 162 joint trials, 72 sensitivity cases, all atlas fields.')
if __name__=='__main__':test()
