"""V4 diagnostics. Nonlocal exchange integrates to zero, global P is checked against E."""
from v4_screen import *
import tifffile as tf
def grid(name,img):
    with tf.TiffFile(D/'east-v2/atmos-01.tif') as t:
        tag=t.pages[0].tags
        geo=[(v,tag[v].dtype,tag[v].count,tag[v].value,False) for v in [33550,33922,34735,34736,34737]]
    tf.imwrite(out/(name+'.tif'),np.asarray(img,'f4'),metadata=None,extratags=geo,compression='deflate',planarconfig='separate',photometric='minisblack')
def model():
    stats=[];air=[];supply=[]
    extra=np.load(root/'regions.npz')
    areas={k:f*A0 for A0 in [v.area] for k,f in {**{k:extra[k] for k in extra.files},**{k:mask[k] for k in mask.files}}.items() if f.shape==(500,1000) and f.sum()>0}
    mat=np.stack(list(areas.values()))
    from scipy.sparse import csr_matrix
    M=csr_matrix(mat.reshape(len(areas),-1)/mat.sum((1,2))[:,None])
    del mat
    for key in 'BAC':
        fields={k:[] for k in ['P','delta','origin','exchange','E']}
        for m in range(12):
            tag=('B' if key=='C' and not v.phase[m] else key)+str(m)
            with np.load(work/(tag+'.npz')) as z:
                t,b,w,dist=z['data'],z['budget'],z['air'],z['dist']
            prev=np.load(root/'v3'/(tag+'.npz'))['data']
            p=t[3];delta=p-prev[3];origin=t[5];e=t[7];ex=np.zeros_like(p);ex[box]=dist
            assert abs((dist*A).sum())<1e-4
            air.append([key,m+1,*b,*w,(dist*A).sum()*1.e-6,b[4]-b[1]-b[2]-b[3]])
            result=M@np.stack([p,delta,origin,prev[5],t[4],e]).reshape(6,-1).T
            for name,a in zip(areas,result):stats.append([key,m+1,name,*np.round(a,5)])
            def terms(f):
                return [float((sub(a)*f).sum()*1.e-6) for a in [p,origin,p-origin-t[6],t[6],prev[3],prev[5]]]
            supply.append([key,m+1,*terms(land),*terms(waterarea),*terms(sub(v.sea)*A)])
            for k,img in zip(fields,[p,delta,origin,ex,e]):fields[k].append(img)
        for k,arr in fields.items():
            if key=='B' or k in ('P','origin'):grid(key+'-'+k,arr)
        print(key,flush=True)
    table('regions','stage month area P V4_minus_V3 from_inner v3_from_inner snow E_grid',stats)
    table('air','stage month iterations E_water ET_land ice_vapor P E_inner P_from_inner melt ice_storage err_total err_inner err_water west south transfer_error global_error',air)
    table('sources','stage month '+' '.join(z+'_'+w for z in ['land','allwaters','sea'] for w in ['P','inner','other_water','land_ice','V3_P','V3_inner']),supply)
if __name__=='__main__':model()
