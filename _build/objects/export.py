import sys,json,base64; sys.path.insert(0,'/tmp/w3')
from stage import *; import beasts
reset(); out={}; blob=b''
N={'body':620,'head':420,'horns':150,'ears':60,'tail':44,'tuft':24,'ring':70,'eyes':70,'nose':28,'snout':60,'mouth':36,'teeth':40}
GRP={'body':'body','head':'head','ears':'head','horns':'head','eyes':'head','nose':'head','ring':'head','snout':'head','mouth':'head','teeth':'head','tail':'tail','tuft':'tail'}
for nm,fn in(('bull',beasts.bull),('bear',beasts.bear)):
    L=[]
    for k,((v,f),m,p) in fn(.026).items():
        o=add(k,v,f,mat(m,'#888888')); facet(o,N.get(k,190 if k[:3]=='leg' else 40)); me=o.data
        P=np.array([x.co[:] for x in me.vertices]); T=np.array([q.vertices[:] for q in me.polygons]); s=3.0/32767
        g=GRP.get(k) or k.split('_')[1]; a=np.round(P/s).astype('<i2').tobytes(); b=T.astype('<u2').tobytes()
        L.append([g,m,[round(float(x),3) for x in p],len(P),len(T)]); blob+=a+b
        if nm=='bull' and k=='body': print(P.min(0),P.max(0))
    out[nm]=L; print(nm,sum(x[4] for x in L))
json.dump({'m':out,'b':base64.b64encode(blob).decode()},open('models.json','w'),separators=(',',':')); print(len(blob))
