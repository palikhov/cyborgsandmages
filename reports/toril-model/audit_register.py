"""Reconcile the V3 register with newly checked author answers. No spatial retuning."""
from audit_land import *
register=read(D/'v3/register.csv')
for a in register:
    if a['id']=='silver':
        a.update(status='Авторский ответ, эпоха применения требует оговорки',
            claim='Городские чары поддерживают тепло, препятствуют обледенению и могут отводить снег. Возможен туман.',
            rule='Показывать отдельным локальным условием внутри городской защиты. Нет даты её настройки для каждой зимы 1372 ЛД.',
            source='Ed Greenwood, Being Snowed In, 9 февраля 2013, So Saith Ed 25',link='https://www.candlekeep.com/library/articles/sse/so_saith_ed.htm')
register.append(dict(zip(register[0],['suzail','Сюзейл · расчистка снега','Без численной поправки','По ситуации','Снег и лёд','Военные волшебники очищают улицы и временно растапливают лёд.','Не распространять эффект на осадки в городе и окрестностях.','Ed Greenwood, Being Snowed In, 9 февраля 2013, So Saith Ed 25','https://www.candlekeep.com/library/articles/sse/so_saith_ed.htm'])))
save('magic',' '.join(register[0]),[list(a.values()) for a in register])
s=read(audit/'settlements.csv')
result=[]
for where in ['Toril','Faerûn']:
    for kind in ['All','City','Town','Village']:
        subset=[r for r in s if (where=='Toril' or int(r['faerun'])) and (kind=='All' or r['kind']==kind)]
        result.append([where,kind,len(subset),*[sum(float(r[k])>=120 for r in subset) for k in ['days','soil40','soil180','max_near','days_C']],sum(int(r['shifted']) for r in subset),sum(r['code'].startswith('BW') for r in subset)])
save('population','scope type places days120 soil40 soil180 nearby120 year1372 shifted BW',result)
rows=[]
for file,key in [('transport','scale'),('monthly-paths','level')]:
    data=read(audit/(file+'.csv'))
    for k in ['1','2']:
        for val in sorted(set(r[key] for r in data)):
            for win in ['year','summer']:
                use=[r for r in data if r[key]==val and r['source']==k and (win=='year' or r.get('season')=='3' or r.get('month') in ['6','7','8'])]
                wt=[float(r['source_km3']) for r in use]
                rows.append([file,k,val,win,sum(wt),*[np.average([float(r[j]) for r in use],weights=wt) for j in ['day7_500','day7_1000','day7_1500','day10_1000']]])
save('arrival','input source scale_or_hPa range volume day7_500 day7_1000 day7_1500 day10_1000',rows)
