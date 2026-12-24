import sys,types
from voice3 import *
from scripts import X
import pickle,os
W=dict(one='1',two='2',three='3',five='5',six='6',eight='8',ten='10',fifteen='15',twenty='20',thirty='30',fifty='50',seventy='70')
def norm(t):
    t=t.lower().replace('£','').replace('%','').replace('u.s.','us').replace('u.k.','uk').replace("'s",'s').replace('-',' ').replace('six and a half','6.5').replace('cfds','c f ds').replace("cfd's",'c f ds').replace('five hundred','500').replace('two hundred','200').replace('one hundred and six','106').replace('one hundred','100').replace('a hundred','100').replace('ninety eight','98')
    return [W.get(w,w) for w in re.findall(r"[a-z0-9.']*[a-z0-9]",t) if w not in('pounds','pound')]
g=pock('sherpa-onnx-pocket-tts-2026-01-26/test_wavs/bria.wav');sr=24000
for les in X:
    out='l1/'+les+'.pkl'
    if os.path.exists(out):continue
    P=[]
    for i,l in enumerate(X[les]):
        t=l if isinstance(l,str) else l[0];best=None;n=len(t.split())
        for s in range(9):
            x,sr=g(t,10,s*7+3);x=x/np.sqrt((x**2).mean())*.09;w=trim(x,sr);h=asr(w,sr);v=difflib.SequenceMatcher(None,norm(t),norm(h)).ratio();r=len(w)/sr/n
            if r>.62+.5/n or r<.2:v-=.25
            if best is None or v>best[0]:best=(v,w,h)
            if v>.985:break
        P.append(best[1]);
        if best[0]<.985:print(les,i,round(best[0],2),'|',t,'|',best[2],flush=True)
    pickle.dump(P,open(out,'wb'));print('DONE',les,round(sum(map(len,P))/sr,1),flush=True)
