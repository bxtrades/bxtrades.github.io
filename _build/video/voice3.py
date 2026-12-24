import re,json,difflib,sys
from v2 import *
import sherpa_onnx,scipy.signal as ss
src=open('voice.py').read();S=eval(src[src.index('S=[')+2:src.index('\n]\n')+2])
sp=[a for a,_ in S]
sp[13]="Half an R.";sp[15]="Two R.";sp[21]="But if you see minus two R, something usually went wrong."
GR=[(0,3),(3,6),(6,8),(8,10),(10,12),(12,14),(14,17),(17,19),(19,21),(21,23),(23,26),(26,28)]
G={2:1.0,5:.55,7:.75,9:.6,11:.8,13:.6,15:.55,16:.85,18:.4,19:.8,20:.85,22:.85,24:.45,25:.85}
d='sherpa-onnx-whisper-base.en/base.en-';rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',num_threads=2)
def asr(x,sr):
    s=rec.create_stream();s.accept_waveform(sr,np.concatenate([np.zeros(sr//3,'f'),x,np.zeros(sr//3,'f')]).astype('f'));rec.decode_stream(s);return s.result.text
N={'five hundred':'500','one hundred':'100','a hundred':'100','a thousand':'1000','one thousand':'1000','fifty':'50','one r':'1r','two r':'2r','minus ':'-','plus ':'+'}
def nz(t):
    t=t.lower().replace('£','').replace(',','').replace('-1','minus 1').replace('-2','minus 2').replace('+','plus ')
    for a,b in N.items():
        if a not in('minus ','plus '):t=t.replace(a,b)
    t=re.sub(r'\b(pounds?|ah|so)\b','',t);return re.findall(r"[a-z0-9']+",t)
def score(t,x,sr):
    h=asr(x,sr);return difflib.SequenceMatcher(None,nz(t),nz(h)).ratio(),h
def split(x,sr,n):
    f=sr//100;E=np.array([np.sqrt((x[i:i+f]**2).mean()) for i in range(0,len(x)-f,f)]);q=E<.012*max(1,E.max()/.4)
    r=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]:j+=1
            if i>5 and j<len(q)-5:r.append((j-i,i,j))
            i=j
        else:i+=1
    r=sorted(sorted(r,reverse=True)[:n-1],key=lambda z:z[1]);
    if len(r)<n-1:return None
    b=[0]+[(a+c)//2 for _,a,c in r]+[len(q)];return [x[u*f:v*f] for u,v in zip(b,b[1:])]
def trim(w,sr):
    z=np.where(np.abs(w)>.01)[0];w=w[max(0,z[0]-sr//50):z[-1]+sr//12].copy();k=sr//60;w[-k:]*=np.linspace(1,0,k);w[:k//3]*=np.linspace(0,1,k//3);return w
def run(name,gen,tries):
    P=[];tot=[]
    for a,b in GR:
        t=' '.join(sp[a:b]);best=None
        for s in range(tries):
            x,sr=gen(t,s);x=x/np.sqrt((x**2).mean())*.09;c=split(x,sr,b-a)
            if c is None:continue
            c=[trim(w,sr) for w in c];m=[score(sp[a+i],w,sr) for i,w in enumerate(c)];v=min(z[0] for z in m)*.5+np.mean([z[0] for z in m])*.5
            if best is None or v>best[0]:best=(v,c,[z[1] for z in m])
            if v>.985:break
        P+=best[1] if best else [None]*(b-a);tot.append(best[0] if best else 0);print(name,a,round(tot[-1],2),best and best[2],flush=True)
    print(name,'AVG',np.mean(tot),flush=True);return P,sr
def save(P,sr):
    t=.9;out=[np.zeros(int(t*sr))];T=[]
    for i,w in enumerate(P):
        T.append(dict(s=round(t,3),e=round(t+len(w)/sr,3),c=S[i][1].split('|')));g=G.get(i,.3);out+=[w,np.zeros(int(g*sr))];t+=len(w)/sr+g
    T[13]['c']=['Half an R.'];T[15]['c']=['2R.']
    x=np.concatenate(out+[np.zeros(int(4.2*sr))]);sf.write('voice.wav',np.clip(x,-1,1),sr);json.dump(dict(cues=T,dur=len(x)/sr),open('cues.json','w'),ensure_ascii=False);print('dur',len(x)/sr)
if __name__=='__main__':
    f,_=sup();x,sr=f("When I started trading, nobody explained this part to me properly. So here's the simple version, and why it matters more than the money.",9);sf.write('ref9.wav',x,sr)
    import pickle
    for n,ref in(('male','ref9.wav'),('bria','sherpa-onnx-pocket-tts-2026-01-26/test_wavs/bria.wav')):
        g=pock(ref);r=run(n,lambda t,s:g(t,10,s+1),4);pickle.dump(r,open(n+'.pkl','wb'))
