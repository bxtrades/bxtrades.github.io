import pickle,sys,os,re,difflib,numpy as np,soundfile as sf
sys.argv2=sys.argv[1:] or ['bria'];sys.argv=['x']
from voice3 import pock,asr,split,trim
from s2 import P
W=dict(five='5',won='one',along='a',three='3',twelve='12',twenty='20',fifty='50',two='2',one='1');NM=[('one hundred and thirteen','113'),('a hundred and thirteen','113'),('one hundred and nine','109'),('a hundred and nine','109'),('ninety five','95'),('ninety-five','95'),('one hundred','100'),('a hundred','100'),("that's",'thats'),("times up",'time is up')]
def norm(t):
    t=t.lower().replace('$','').replace('£','')
    for a,b in NM:t=t.replace(a,b)
    return [W.get(w,w) for w in re.findall(r"[a-z0-9']+",t.replace('-',' '))]
def f0(x,sr):
    import scipy.signal as ss
    x=ss.resample_poly(x,1,2);sr//=2;o=[]
    for i in range(0,len(x)-960,240):
        w=x[i:i+960]*np.hanning(960)
        if np.sqrt((w**2).mean())<.015:continue
        r=np.fft.irfft(np.abs(np.fft.rfft(w,2048))**2)[:480];r/=r[0]+1e-9;a,b=sr//400,sr//90;k=a+r[a:b].argmax()
        if r[k]>.45:o.append(12*np.log2(sr/k/100))
    return np.std(o) if len(o)>20 else 0
sr=24000;REF={'bria':'bria','loona':'loona'}
import time
for v in sys.argv2:
    g=pock(f'sherpa-onnx-pocket-tts-2026-01-26/test_wavs/{REF[v]}.wav');T=[]
    for i,para in enumerate(P):
        t0=time.time()
        if v!='bria' and i>1:break
        t=' '.join(l[0] for l in para);best=None
        for s in range(5):
            x,sr=g(t,12,s*11+5);x=x/np.sqrt((x[np.abs(x)>.01]**2).mean())*.1
            z=np.where(np.abs(x)>.012)[0];x=x[max(0,z[0]-480):z[-1]+2400]
            sc=difflib.SequenceMatcher(None,norm(t),norm(asr(x,sr))).ratio();c=split(x,sr,len(para)) if len(para)>1 else [x]
            m=min(difflib.SequenceMatcher(None,norm(l[0]),norm(asr(w,sr))).ratio() for l,w in zip(para,c)) if c else 0
            pv=f0(x,sr);rate=len(t.split())/(len(x)/sr);q=sc*2+m*2+min(pv,4.5)*.07-abs(rate-2.9)*.15
            if best is None or q>best[0]:best=(q,x,[len(w) for w in c] if c else None,sc,m,pv,rate)
            if s>=2 and best[3]>.99 and best[4]>.99:break
        T.append(best[1:3]);print(v,i,*[round(float(k),2) for k in best[3:]],round(time.time()-t0),flush=True)
    pickle.dump(T,open(f'l1/p_{v}.pkl','wb'))
print('ALLDONE')
