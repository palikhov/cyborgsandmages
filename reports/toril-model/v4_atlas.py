"""Package hydrological diagnostics into the standalone local map."""
from hydro_network import *
import base64,zlib
out=D/'v4'
wd=Path(sys.argv[1])/'h3'
get=lambda n:rows('v4/'+n)
def pack(a):return base64.b64encode(zlib.compress(a.tobytes(),6)).decode()
def make():
    mask=tf.imread(out/'nodes.tif')[1::2,1::2]
    water=np.load(wd.parent/'water.npy',mmap_mode='r')[1::2,1::2]
    nodes=pack((mask+2048*(water>0).astype('u2')).astype('<u2'))
    dat=dict(nodes=nodes,down={},places=[],rivers=[],m={},l={},fields={},daily={},sea=[])
    data=get('graph')
    for row in data:dat['down'][int(row['node'])]=int(row['next_node'])
    g=get('gauges')
    key={(t['id'],int(t['part'])):int(t['node']) for t in g}
    seen=set()
    for a in g:
        k=int(a['node'])
        if k in seen:continue
        v=next((t for t in g if int(t['node'])==k and t['ru']),a)
        title=v['ru'] or v['en'] or 'Река'
        dat['places'].append([k,title+' · '+v['id']+'.'+v['part'],float(v['lon']),float(v['lat']),float(v['area_km2']),v['en']])
        seen.add(k)
    for i,j,line in json.loads((wd/'lines.json').read_text()):
        if (str(i),j) not in key:continue
        x,y=zip(*line)
        dat['rivers'].append([key[str(i),j],[min(x),max(x),min(y),max(y)],line])
    info={int(a['id']):a for a in rows('watersheds')}
    for t in data:
        i=int(t['node'])
        if i>=256:continue
        a=info[i]
        r,c=np.where(water==i)
        if len(r):
            idx=len(r)//2;lon=float(c[idx]*.072-179.946);lat=float(89.946-r[idx]*.072)
        else:lon=lat=0
        dat['places'].append([i,a['ru']+' · '+str(i),lon,lat,float(t['upstream_km2']),a['en'],float(t['surface_km2'])])
    for row in get('monthly'):
        k=row['version']+'-'+row['node']
        dat['m'].setdefault(k,[]).append([round(float(row[v]),4) for v in ['mean_m3s','peak_m3s','melt_km3','SWE_end_km3','riverIn_km3','generated_km3']])
    for row in get('lakes'):
        dat['l'].setdefault(row['version']+'-'+row['node'],[]).append([round(float(row[v]),5) for v in ['P_km3','E_km3','release_km3','dV_km3','raw_cumulative_m','relative_m']])
    for row in get('hydrographs'):
        dat['daily'].setdefault(row['version']+'-'+row['node'],[]).append(round(float(row['Q_m3s']),2))
    dat['ledger']={}
    for row in get('terminal'):
        k=row['stage']+'-'+row['node']
        dat['ledger'].setdefault(k,{})[row['month']]=[round(float(row[f]),5) for f in ('rivers','springs','P','E','underdark','dV')]
    for s,name in [(s,n) for s in 'ABC' for n in ('P','origin')]+[('B','delta'),('B','exchange')]:
        z=tf.imread(out/f'{s}-{name}.tif')
        offset=32000 if name in ('delta','exchange') else 0
        a=np.rint(z*2)+offset
        assert a.min()>=0 and a.max()<65536
        dat['fields'][s+name]=pack(a.astype('<u2'))
    for s in 'ABC':
        for name in ['swe','melt','runoff']:
            a=tf.imread(out/f'{s}-{name}.tif')
            dat['fields'][s+name]=pack(np.rint(np.maximum(0,a)*10).astype('<u2'))
            assert a.max()<6553
    (wd.parent/'v4/data.json').write_text(json.dumps(dat,ensure_ascii=False,separators=(',',':')),encoding='utf8')
if '--html' not in sys.argv:make()
page=(D/'v4.in.html').read_text(encoding='utf-8-sig')
(out/'index.html').write_text(page.replace('__DATA__',(wd.parent/'v4/data.json').read_text(encoding='utf-8').replace('</','<\\/')),encoding='utf8')
