"""Check final data independently from the simulation. Requires NumPy and tifffile."""
from pathlib import Path
import numpy as np, tifffile as tf, csv,base64,json,zlib
from collections import defaultdict
d=Path(__file__).resolve().parent/'hydro-v3'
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
    series=defaultdict(list)
    for row in read('sea'):
        series[row['version']].append(row)
        v=lambda k:float(row[k])
        assert abs(v('generated')+v('upstream_P_minus_E')-v('dUpstreamLakes')-v('dTransit')-v('riverIn'))<4e-6
        assert abs(v('riverIn')+v('seaP')-v('seaE')-v('residual'))<3e-6
    for ver,s in series.items():
        assert len(s)==13
        for k in ('seaE','seaP','riverIn','residual','generated','dTransit'):
            assert abs(float(s[-1][k])-sum(float(r[k]) for r in s[:-1]))<.00001
    for b in read('checks'):
        assert float(b['snow_error_km3'])<1e-6 and float(b['network_error_km3'])<1e-6
    for r in read('high-ice'):
        assert abs(float(r['forced_melt'])-sum(float(r[k]) for k in ['direct_vapor','lake_vapor','regional_storage']))<3e-7
    for r in read('lake-test'):
        assert abs(sum(float(r[k]) for k in ['inflow','P'])-sum(float(r[k]) for k in ['E','release','balance']))<.00004
    deep=read('deepwash')
    assert len(deep)==4*5*13
    for r in deep:
        assert abs(sum(float(r[k]) for k in ['inflow_km3','P_km3'])-sum(float(r[k]) for k in ['E_km3','outflow_km3','dV_km3']))<4e-7
        if r['month']=='0' and r['version'] in ('L60','L75') and r['node'] in ('151','140','39'):
            normal=next(x for x in read('lake-test') if x['node']==r['node'] and x['version']==r['version'])
            assert abs(float(normal['release'])-float(r['outflow_km3']))<1e-5
    print(len(monthly),'monthly series rows,',len(ll),'lake rows,',len(series),'budget variants, atlas and all grids OK')
if __name__=='__main__':test()
