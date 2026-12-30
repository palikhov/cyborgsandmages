NaN
# Export rounded raster products. All tables are computed before display rounding.
periods=[([i],months[i]) for i in range(12)]+[([11,0,1],'Зима'),([2,3,4],'Весна'),([5,6,7],'Лето'),([8,9,10],'Осень'),(list(range(12)),'Год')]
monthly=[dict(np.load(cache/f'm{i}.npz')) for i in range(12)]
fields=list(monthly[0])
cube={k:np.stack([a[k] for a in monthly]) for k in fields}
del monthly
keys='temp u v p snow w inner land e yield_mm flat lift barrier uw vw'.split()
assert fields==keys
units=['degC','m/s','m/s','mm','mm','mm','mm','mm','mm','mm','mm','m','m','kg/m/s','kg/m/s']
scales=[.1,.01,.01,.1,.1,.01,.1,.1,.1,.1,.1,1,1,.01,.01]
def pack(a):return base64.b64encode(zlib.compress(a.tobytes(),5)).decode()
payload={'months':months,'days':days.tolist(),'cities':[],'fields':{},'spots':[]}
with tf.TiffFile(D/'toril-1372.tif') as t:
    tags=t.pages[0].tags
    geo=[(k,tags[k].dtype,tags[k].count,tags[k].value,False) for k in (33922,34735,34736,34737)]
def geo_month(m):
    desc='<GDALMetadata>'
    bands=[]
    for i,(k,s,unit) in enumerate(zip(fields,scales,units)):
        for role,value in [('description',k),('unittype',unit),('scale',s)]:
            desc+=f'<Item name="{role.upper()}" sample="{i}" role="{role}">{value}</Item>'
        a=np.rint(cube[k][m]/s)
        assert np.isfinite(a).all() and abs(a).max()<32767,(k,a.min(),a.max())
        bands.append(a.astype('<i2'))
    tf.imwrite(D/f'atmos-{m+1:02}.tif',np.stack(bands),metadata=None,planarconfig='separate',
               photometric='minisblack',tile=(128,128),compression='deflate',compressionargs={'level':6},
               description='Toril 1372; month '+str(m+1)+'; see atmosphere.md for scales',
               extratags=geo+[(33550,'d',3,(step,step,0.),False),(42112,'s',0,desc+'</GDALMetadata>',False)])
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(geo_month,range(12)))
def cell(x,y):return int((90-y)/step),int((x+180)/step)
regions=json.loads((cache/'regions.json').read_text(encoding='utf-8'))
regions.update({'Mistledale':'Туманная Долина','Anauroch':'Анаурох без Высокого Льда','Chult':'Чульт',
                'Marsh of Tun':'Болота Тан','Farsea Marshes':'Болота Дальнего Моря','Vast Swamp':'Великое болото','Halruaa':'Халруаа'})
def avg(series,idx,k):
    v=series[k][idx]
    return v.sum() if k in ['p','snow','inner','land','e','yield_mm','flat'] else np.average(v,weights=days[idx])
def combine(series,idx):
    t,u,v,p,snow,w,inner,re,ev,sur,flat,up,B,fu,fv=[avg(series,idx,k) for k in fields]
    return [round(float(a),3) for a in [t,u,v,np.hypot(u,v),np.rad2deg(np.arctan2(-u,-v))%360,p,p-snow,snow,w,
               inner,100*inner/max(p,.001),re,ev,sur,flat,p-flat,up,B,fu,fv,np.hypot(fu,fv)]]
header='T_C u_east v_north net_ms from_deg P_mm rain_mm snow_we_mm vapor_mm inner_mm inner_pct recycled_mm E_mm surplus_land_mm no_slope_mm slope_delta_mm rise_m barrier_m flux_east flux_north net_flux'
annual={};regional=[]
for en,ru in regions.items():
    m=reg[en]*AREA;sel=m>0;w=m[sel];ar=w.sum()
    series={k:cube[k][:,sel]@w/ar for k in fields}
    for idx,label in periods:
        vals=combine(series,idx)
        regional.append([en,ru,round(ar),label,*vals])
        if label=='Год':annual[en]=vals
table('climate-regions','en ru area_km2 period '+header,regional)
city=[]
for row in places[::366]:
    ru,en=row[:2];x=float(row[3]);y=float(row[2]);i,j=cell(x,y)
    payload['cities'].append([ru,x,y])
    series={k:cube[k][:,i,j] for k in fields}
    for idx,label in periods:city.append([ru,en,x,y,round(land[i,j],3),label,*combine(series,idx)])
table('climate-cities','ru en lon lat land_fraction period '+header,city)
ref=read(D.parent/'toril-faerun-climate.csv')
comp=[]
for line,en,status in zip(ref,['Mistledale','Cormanthor','Stonelands+','Farsea Marshes','Marsh of Tun','Vast Swamp','Thar','Anauroch','High Ice'],
                          ['proxy','forest','regional','marsh','marsh','marsh','no_P','sand','no_P']):
    if not line[7]:continue
    target=int(line[7]);calc=annual[en][5]
    comp.append([en,line[0],target,calc,round(calc-target,2),round(100*(calc/target-1),1),status,line[-1]])
table('climate-checks','en region ref_mm model_mm delta_mm bias_pct constraint url',comp)
fetch=read(D/'inner-sea-fetch.csv')
rays=[]
for ii in range(0,len(fetch),8):
    group=fetch[ii:ii+8];ru,x,y=group[0][:3];i,j=cell(float(x),float(y))
    payload['spots'].append([ru,float(x),float(y)])
    for m,month in enumerate(months):
        u,v=cube['u'][m,i,j],cube['v'][m,i,j]
        a=float(np.rad2deg(np.arctan2(-u,-v))%360)
        ray=group[int(a/45+.5)%8]
        rays.append([ru,x,y,month,round(a,2),ray[3],ray[7],round(cube['inner'][m,i,j],2),round(cube['p'][m,i,j],2)])
table('climate-inner-sea','name lon lat month wind_from_deg nearest fetch_km inner_mm P_mm',rays)
# Aggregate fine land pixels by their immediate receiver and outlet, then apply lake edges.
def drainage():
    rec=tf.imread(D/'receivers.tif').ravel()
    ids=np.flatnonzero(rec).astype('i4')
    row=ids//10000;col=ids%10000
    cell_id=(row//10)*W+col//10
    area=2*R*(dy/10)*np.sin(np.deg2rad(step/20))*np.sin((row+.5)*np.deg2rad(step/10))
    # Collapse repeated (waterbody, climate cell) pairs.
    def weights(code):
        unique,inv=np.unique(code.astype('i8')*(W*H)+cell_id,return_inverse=True)
        weight=np.bincount(inv,weights=area)
        return unique//(W*H),unique%(W*H),weight
    rid,flat,w=weights(rec[ids])
    meta={int(r[0]):r for r in read(D/'watersheds.csv')}
    sequence={}
    for a in meta:
        b=a;sequence[a]=[]
        while meta[b][7]:
            b=int(meta[b][7]);sequence[a].append(b)
    def summed(a):
        raw=np.bincount(rid,weights=w*a.ravel()[flat],minlength=256)
        total=raw.copy()
        for code,seq in sequence.items():
            for b in seq:total[b]+=raw[code]
        return total
    areas=summed(np.ones((H,W)))
    for a,r in meta.items():assert abs(areas[a]-float(r[4]))<.01
    totals={k:np.stack([summed(v) for v in cube[k]]) for k in ['p','snow','yield_mm','inner']}
    rows=[]
    for a in sorted(meta):
        if areas[a]<=0:continue
        for idx,label in periods:
            d=days[idx].sum()
            p,s,b,i=[v[idx,a].sum()/areas[a] for v in totals.values()]
            rows.append([a,meta[a][1],label,round(areas[a]),round(p,2),round(s,2),round(i,2),round(b,2),
                         round(b*areas[a]*1e-6,3),round(b*areas[a]/(86.4*d),2)])
    table('climate-basins','id region period area_km2 P_mm snow_we_mm inner_mm surplus_mm surplus_km3 potential_m3s',rows)
drainage()

def encode(k):
    a=cube[k]
    if k in ('u','v'):return np.clip(np.rint(a*10)+128,0,255).astype('u1')
    if k in ('uw','vw'):return np.clip(np.rint(a)+128,0,255).astype('u1')
    if k=='temp':return np.clip(np.rint(a*2)+150,0,255).astype('u1')
    if k=='w':return np.clip(np.rint(a*1.5),0,255).astype('u1')
    return np.clip(np.rint(32*np.log1p(a)),0,255).astype('u1')
for k in ['temp','u','v','p','snow','w','inner','land','yield_mm','flat','uw','vw']:
    payload['fields'][k]=pack(encode(k))
payload.update(mask=pack(np.rint(100*land).astype('u1')),height=pack(elev.astype('<i2')),
               marks=pack(np.rint(100*sea).astype('u1')))
def publish():
    s=json.dumps(payload,ensure_ascii=False,separators=(',',':'))
    (cache/'data.json').write_text(s,encoding='utf8')
    template=(D/'atmosphere.in.html').read_text(encoding='utf-8')
    (D/'atmosphere.html').write_text(template.replace('__DATA__',s),encoding='utf-8')
    print('Atlas MB',round(len(s)/1e6,2),flush=True)
publish()

