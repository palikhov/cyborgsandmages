"""Generate two calibrated Toril DEMs. Called by build.py with the verified GIS package."""
import io, json, math as m, hashlib, heapq
import numpy as np
from shapely import contains_xy
import tifffile

R=7140
step=.036
km=R*m.radians(step)
nd=-32768
def xy(i,j):
    return ((j+.5)*step-180,90-(i+.5)*step)
def ij(x,y):
    return (int((90-y)/step),int((180+x)/step))
def gap(i,j,a,b):
    return km*np.hypot(i-a,(j-b)*np.cos(np.radians(90-(i+a+1)*step/2)))
def ridge_distance(z,ok,lat,radius):
    """Least-cost distance over connected high ground. No crossing water or deep mountain valleys."""
    c=z.shape[0]//2
    cost=np.full(z.shape,np.inf)
    # A kilometre along a high crest consumes 0.54 km of the kernel support.
    # At a drop of 1/3, it consumes about 1.87. Depressions below 45% stop it.
    rel=z/z[c,c]
    resistance=.54+12*np.maximum(1-rel,0)**2
    land=ok&(rel>=.45)
    cost[c,c]=0
    q=[(0,c,c)]
    adj=[(dy,dx,km*m.hypot(dy,dx*m.cos(m.radians(lat)))) for dy in (-1,0,1) for dx in (-1,0,1) if dx or dy]
    while q:
        d,y,x=heapq.heappop(q)
        if d!=cost[y,x]:continue
        for dy,dx,length in adj:
            a,b=y+dy,x+dx
            if not (0<=a<len(z) and 0<=b<len(z)) or not land[a,b]:continue
            if dx and dy and not (land[y,b] or land[a,x]):continue
            nd=d+length*(resistance[y,x]+resistance[a,b])*.5
            if nd<radius and nd<cost[a,b]:
                cost[a,b]=nd
                heapq.heappush(q,(nd,a,b))
    return cost
def crop(g,land,base):
    w,s,e,n=g.bounds
    i,j=ij(w,n);u,v=ij(e,s)
    sl=np.s_[i:min(5000,u+1),j:min(10000,v+1)]
    sub=base[sl]
    y=90-(np.arange(sub.shape[0])+i+.5)*step
    x=(np.arange(sub.shape[1])+j+.5)*step-180
    ok=contains_xy(g,x[None,:],y[:,None])&(land[sl]==1)&(sub!=nd)
    return sl,ok
def geo(path,data,tags,title):
    tifffile.imwrite(path,data,tile=(256,256),compression='deflate',metadata=None,
        photometric='minisblack',description=title+' | Toril GIS by Geospatial Grimoire | metres | Fan Content',
        extratags=tags)
    with tifffile.TiffFile(path) as f:
        pg=f.pages[0]
        for k,_,_,val,_ in tags:
            assert pg.tags[k].value==val,(path,k)
        assert np.array_equal(pg.asarray(),data)
def relief(here,b,base,land,ice,G,features,table,packed,samples):
    with tifffile.TiffFile(io.BytesIO(b)) as t:
        tags=[(k,t.pages[0].tags[k].dtype,t.pages[0].tags[k].count,t.pages[0].tags[k].value,False)
              for k in (33550,33922,34735,34736,34737,42113)]
    refs={q['loc']:{k:v for k,v in q.items() if k!='outline'} for q in G['peaks']}
    regions={(en,round(g.centroid.x,4)):g for en,ru,g,k in features('polygons',"layer_id like 'srf_%'") if en}
    shapes={key[0]:g for key,g in regions.items()}
    keep=(land==1)&(base!=nd)
    # Bounds and area names come from the same GPKG as the unmodified atlas.
    def candidates(name,count,sep):
        sl,ok=crop(shapes[name],land,base)
        yy,xx=np.where(ok)
        yy=yy+sl[0].start;xx=xx+sl[1].start
        v=base[yy,xx].astype(float)
        dist=np.full(len(v),1e6)
        picks=[]
        for n in range(count):
            score=np.where(dist>=sep,v*(1+.23*np.minimum(1,dist/(3*sep))),-np.inf)
            idx=np.argmax(score)
            assert np.isfinite(score[idx]),name
            i,j=int(yy[idx]),int(xx[idx])
            picks.append((i,j))
            dist=np.minimum(dist,gap(i,j,yy,xx))
        return picks
    anchors=[]
    def add(key,pos,goal,r,kind,method,extra=None):
        i,j=map(int,pos);x,y=xy(i,j)
        src=refs[key]
        assert keep[i,j],(key,i,j)
        anchors.append(dict(key=key,title=src['title'],kind=kind,reason=method,
            i=i,j=j,lon=round(x,5),lat=round(y,5),raw=int(base[i,j]),m=int(goal),alt=int(extra if extra is not None else goal),
            radius=r,source=src['source'],url=src['url'],note=src['note'],measure=src['measure'],
            ft=src['feet'],ft2=src['alt_feet'],op=src['op']))
    def point(k):
        q=refs[k]
        return ij(q['lon'],q['lat'])
    def target(k):
        return round(refs[k]['metres'])
    def plain(k):
        i,j=point(k);y,x=np.mgrid[-6:7,-6:7]
        ring=gap(i,j,i+y,j+x)
        return int(np.median(base[i+y,j+x][(ring>=12)&(ring<=24)&keep[i+y,j+x]]))
    for k,r in [('Mount Speartop',29),('Mount Kahdas',19),('Mount Phevos',21)]:
        add(k,point(k),target(k),r,'пик','Цель перенесена на ячейку с меткой горы в GIS.')
    k="Kelvin's Cairn"
    add(k,point(k),plain(k)+target(k),8,'перепад','К медиане суши в кольце 12–24 км добавлено 305 м над тундрой.')
    for k,r in [('Wayrock',14),('Earthspur',18)]:
        add(k,point(k),target(k),r,'остров','Вершина привязана к '+('центру острова.' if k=='Wayrock' else 'знаку горы на Драконьем острове.')+' Окружающая вода сохранена.')
    k='Waterdeep'
    i,j=point(k)
    add(k,(i,j-1),round(refs[k]['alt_metres']),5,'ориентир','Одна ячейка к западу от города. В основной версии принято описание 3.5e, в альтернативной — 2e.',target(k))
    for k,r in [('Thaymount',38),('Gnollwatch Mountains',32),('Thesk Mountains',24),('Marching Mountains',28),
                ('Lhairghual - the West Wall',45),('Nathaghal - the North Wall',45),('Muaroghal - the East Wall',45),
                ('Dustwall Mountains',46)]:
        wall='Wall' in k
        n=3 if wall else 5 if k=='Dustwall Mountains' else 1
        for idx,pos in enumerate(candidates(k,n,92)):
            t=target(k)
            msg='Самая высокая ячейка хребта принята за вершину. Точное положение неизвестно.'
            if refs[k]['op']=='>':t=m.floor(refs[k]['metres'])+1
            if wall:
                msg='На каждой Стене выбраны три разнесённых пика с минимальной высотой из книги.'
            if k=='Dustwall Mountains' and idx:
                t=4572
                msg='Один из четырёх дополнительных пиков центрального гребня в сценарии модели. Принято 15 000 футов.'
            add(k,pos,t,r,'гребень',msg)
    # The mean reported by FR3 is ambiguous. Apply it only as a sensitivity test.
    for k,n in [('Small Teeth',4),('Troll Mountains',5)]:
        peaks=candidates(k,n,54)
        mean=np.mean([base[pos] for pos in peaks])
        for pos in peaks:
            add(k,pos,base[pos],28,'гипотеза','Только в расширенной версии средняя высота группы выбранных пиков приравнена к оценке FR3.',round(target(k)*int(base[pos])/mean))
    k="Adama's Tooth"
    add(k,point(k),base[point(k)],24,'гипотеза','Только в расширенной версии добавлен перепад FR16 над медианой суши на расстоянии 12–24 км.',plain(k)+target(k))
    k='Yehimal Mountains'
    pos=candidates(k,1,60)[0]
    add(k,pos,round((refs[k]['metres']+refs[k]['alt_metres'])/2),0,'диапазон',
        'Вершины выше 10 км понижены. Максимум основной модели взят в середине оценки Гринвуда, расширенной — у верхней границы.',m.floor(refs[k]['alt_metres']))
    # Supplemental checks. These must not turn into invented summit heights.
    extra={
      'Ice Mountains':('Ледяные горы',6096,'Silver Marches · Ice Mountains','Ориентир в 20 000 футов для северных хребтов. Повышена только высшая ячейка с окрестностью.'),
      'Spine of the World':('Хребет Мира',None,'Silver Marches · Ice Mountains','Уже есть пики выше ориентира. В книге нет однозначного верхнего предела.')}
    for k,(title,t,src,note) in extra.items():
        refs[k]=dict(title=title,source=src,url='heights.md',note=note,measure='пики',feet=20000,alt_feet=None,op='≈')
        if t:add(k,candidates(k,1,36)[0],t,22,'гребень',note)
    def island_mask(q):
        k='Dragonisle' if q['key']=='Earthspur' else 'Wayrock'
        sl,ok=crop(shapes[k],land,base)
        # Include coastal cells connected to the island in the original raster mask.
        i,j=q['i'],q['j']
        assert ok[i-sl[0].start,j-sl[1].start]
        seen={(i,j)};todo=[(i,j)]
        while todo:
            u,v=todo.pop()
            for p in [(u+1,v),(u-1,v),(u,v+1),(u,v-1)]:
                if p not in seen and keep[p]:
                    seen.add(p);todo.append(p)
            assert len(seen)<1200,k
        return seen
    def model(wide):
        z=base.copy()
        for q in anchors:
            k=q['key'];i=q['i'];j=q['j']
            t=q['alt' if wide else 'm']
            if t==q['raw']:continue
            if k=='Yehimal Mountains':
                sl,inside=crop(shapes[k],land,base)
                use=inside&(base[sl]>10000)
                z[sl][use]=np.rint(10000+(base[sl][use].astype(float)-10000)*(t-10000)/(q['raw']-10000))
                continue
            radius=q['radius']*(1.4 if wide and q['kind'] in ['гребень','пик','гипотеза'] else 1.)
            along=q['kind'] in ('гребень','гипотеза','пик') and k!="Adama's Tooth"
            box=max(16,int(radius*(1.9 if along else 1)/km/m.cos(m.radians(q['lat']))+3))
            sl=np.s_[i-box:i+box+1,j-box:j+box+1]
            y,x=np.mgrid[-box:box+1,-box:box+1]
            old=base[sl].astype(float)
            d=ridge_distance(old,keep[sl],q['lat'],radius) if along else gap(i,j,i+y,j+x)
            u=np.minimum(d/radius,1)
            w=(1-u)**2*(1+2*u)
            if q['kind']=='остров':
                cells=island_mask(q)
                use=np.zeros_like(w,dtype=bool)
                for a,bj in cells:
                    use[box+a-i,box+bj-j]=True
                new=np.maximum(1,t*w)
            else:
                use=keep[sl]&(d<radius)
                if along:
                    w*=np.clip((old+200)/(q['raw']+200),0,1)**1.35
                new=old+w*(t-old)
            a=z[sl]
            a[use]=np.maximum(a[use],np.rint(new[use]))
        for q in anchors:
            assert z[q['i'],q['j']]==q['alt' if wide else 'm'],q['title']
        assert np.array_equal(z[~keep],base[~keep])
        return z
    main=model(False);alt=model(True)
    assert np.array_equal(main==nd,base==nd) and np.array_equal(alt==nd,base==nd)
    for k in ['High Horn','Nether Mountains','Star Mounts','Spine of the World']:
        if k=='High Horn':
            pos=point(k)
        else:
            pos=candidates(k,1,10)[0]
            sl,ok=crop(shapes[k],land,base)
            assert np.all(base[sl][ok]==main[sl][ok]) and np.all(base[sl][ok]==alt[sl][ok])
        add(k,pos,base[pos],0,'контроль','Без вмешательства. '+refs[k]['note'])
    for number,q in enumerate(anchors):
        q['index']=1+sum(1 for a in anchors[:number] if a['key']==q['key'])
        q['count']=sum(a['key']==q['key'] for a in anchors)
        q['delta']=q['m']-q['raw']
        q['delta_alt']=q['alt']-q['raw']
    assert {q['key'] for q in anchors}==set(refs)
    def save_geo(name,data,desc):
        geo(here/name,data,tags,desc)
    save_geo('toril-1372.tif',main,'Toril 1372 calibrated v1')
    save_geo('toril-1372-extended.tif',alt,'Toril 1372 sensitivity v1')
    difference=main-base
    difference[~keep]=nd
    save_geo('toril-1372-delta.tif',difference,'Toril 1372 calibrated minus source DEM')
    assert np.all((difference[keep].astype(int)+base[keep])==main[keep])
    (here/'calibration.geojson').write_text(json.dumps(dict(type='FeatureCollection',name='Toril GCS FRIA control cells',
        features=[dict(type='Feature',properties=q,geometry=dict(type='Point',coordinates=[q['lon'],q['lat']])) for q in anchors]),ensure_ascii=False,indent=1),encoding='utf8')
    table('calibration.csv',';'.join(anchors[0]),[q.values() for q in anchors])
    # Reuse the old set of 158 outlines; recompute all changed hypsometric statistics.
    stats=[]
    def counts(vals,weights):
        idx=np.argsort(vals)
        cw=np.cumsum(weights[idx])
        med=int(vals[idx[np.searchsorted(cw,.5*cw[-1])]])
        return [med,int(vals.max()),round(100*weights[vals>=2133.6].sum()/cw[-1],4),
                round(100*weights[vals>6096].sum()/cw[-1],4)]
    for row in G['areas']:
        g=regions[(row[0],row[3])]
        sl,ok=crop(g,land,base)
        assert ok.sum()==row[10]
        lat=90-(np.arange(sl[0].start,sl[0].stop)+.5)*step
        weights=np.broadcast_to(np.cos(np.radians(lat))[:,None],ok.shape)[ok]
        old=base[sl][ok]
        first=counts(old,weights)
        assert first[:2]==[row[6],row[8]]
        values=[*row[:2],row[3],*first]
        for variant in main,alt:
            v=variant[sl][ok]
            ch=v!=old
            values.extend([*(counts(v,weights) if ch.any() else first),int(ch.sum()),round((km**2)*weights[ch].sum(),1)])
        stats.append(values)
    table('relief-regions.csv','EN;RU;lon;median_v4;max_v4;pct_ge2134_v4;pct_gt6096_v4;median_main;max_main;pct_ge2134_main;pct_gt6096_main;cells_main;km2_main;median_alt;max_alt;pct_ge2134_alt;pct_gt6096_alt;cells_alt;km2_alt',stats)
    def summary(v):
        y,x=np.where(v!=base)
        assert len(y)>0
        d=v[y,x].astype(int)-base[y,x]
        return dict(changed=len(y),up=int((d>0).sum()),down=int((d<0).sum()),max_gain=int(d.max()),max_loss=int(d.min()),
              km2=round(km**2*np.cos(np.radians(90-(y+.5)*step)).sum()),summit=int(v.max()),
              areas=sum(row[11 if v is main else 17]>0 for row in stats))
    info=dict(main=summary(main),alt=summary(alt),anchors=len(anchors),native_land_cells=int(keep.sum()))
    print(info)
    (here/'calibration.json').write_text(json.dumps(dict(**info,inputs='Toril GIS 2026-12-18_2 DEM v4',sha256={
         f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(here.glob('toril-1372*.tif'))}),indent=2),encoding='utf8')
    records=[]
    for (profile,x,y,along,z,kind,frozen),(_,_,pos) in samples:
        records.append([profile,x,y,along,z,*[int(v[pos]) if z is not None else None for v in (main,alt)]])
    table('relief-profiles.csv','Профиль;λ FRIA;φ;км;v4 м;основная м;расширенная м',records)
    # Source raster and sparse changes. The viewer keeps every GeoTIFF sample, without reprojection.
    if (here/'relief.in.html').is_file():
        y,x=np.where((main!=base)|(alt!=base))
        delta=np.c_[y*10000+x,main[y,x],alt[y,x]].astype('<i4')
        data=dict(raw=packed(base.astype('<i2',copy=False)),mask=packed(land+4*ice),patch=packed(delta),
            sites=anchors,info=info,cities=G['cities'],rivers=G['rivers'])
        html=(here/'relief.in.html').read_text(encoding='utf8')
        assert html.count('__DATA__')==1
        (here/'relief.html').write_text(html.replace('__DATA__',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')
