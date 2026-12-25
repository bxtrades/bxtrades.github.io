import pickle,sys,os,re,difflib,numpy as np,time,subprocess
sys.argv=['x','bria'];_s=open('rec2.py').read();exec(_s[:_s.index("sr=24000;REF")])
from s8 import S
from num2words import num2words
_n0=norm
def words(t):
    t=re.sub(r'(?<=\d),(?=\d)','',t);t=t.replace('%',' percent');t=re.sub(r'£(\d+)',r'\1 pounds',t);t=re.sub(r'\$(\d+)',r'\1 dollars',t)
    t=re.sub(r'\d+',lambda m:num2words(int(m.group())).replace('-',' ').replace(',',''),t).lower().replace('-',' ')
    t=re.sub(r'\ba (hundred|third)',r'one \1',t).replace('one thousand five hundred','fifteen hundred');return re.sub(r"[^a-z' ]",' ',t)
norm=lambda t:words(t).split()
sr=24000;g=pock('sherpa-onnx-pocket-tts-2026-01-26/test_wavs/bria.wav');R=lambda a,b:difflib.SequenceMatcher(None,norm(a),norm(b)).ratio()
def sil(x):
    f=240;E=np.array([np.sqrt((x[i:i+f]**2).mean()) for i in range(0,len(x)-f,f)]);q=E<.022;r=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]:j+=1
            if i>5 and j<len(q)-5 and j-i>=4:r.append((j-i,(i+j)//2*f))
            i=j
        else:i+=1
    return r
def cut(x,P):
    c=sorted(b for _,b in sorted(sil(x),reverse=True)[:14]);left=0;e=[];lo=1
    for k in range(len(P)-1):
        T=[(R(P[k],asr(x[left:b],sr))+(.02 if b in dict((b2,1) for _,b2 in sorted(sil(x),reverse=True)[:len(P)+2]) else 0),b) for b in c if b>left+6000]
        if not T:return None
        v,b=max(T);lo=min(lo,v);e.append(b);left=b
    lo=min(lo,R(P[-1],asr(x[left:],sr)));return lo,e
def stretch(w):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af','atempo=0.95','-f','f32le','-'],input=w.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).copy()
for les in S:
    if os.path.exists(f'v7/{les}.pkl'):continue
    O=[];T0=time.time()
    for i,P in enumerate(S[les]):
        t=' '.join(P);best=None
        for s in range(4):
            x,_=g(t,8,s*11+5);x=x/np.sqrt((x[np.abs(x)>.01]**2).mean())*.1;z=np.where(np.abs(x)>.012)[0];x=x[max(0,z[0]-480):z[-1]+2400];h=asr(x,sr);sc=R(t,h);rate=len(t.split())/(len(x)/sr);q=sc*3-abs(rate-3.1)*.12+min(f0(x,sr),4)*.04
            if best is None or q>best[0]:best=(q,x,sc,h)
            if sc>.975 and rate<4.3:break
        x=best[1];lo,e=cut(x,P) if len(P)>1 else (1,[]);parts=np.split(x,e);ps=[]
        for k,w in enumerate(parts):
            w=stretch(w);w[:120]*=np.linspace(0,1,120);w[-120:]*=np.linspace(1,0,120)
            if k<len(parts)-1:w=np.concatenate([w,np.zeros(int(.22*sr),np.float32)])
            ps.append(w)
        O.append((np.concatenate(ps),[len(w) for w in ps]));print('>>',les,i,round(best[2],2),round(lo,2),'' if best[2]>.97 else best[3],flush=True)
    pickle.dump(O,open(f'v7/{les}.pkl','wb'));print('>> DONE',les,round(sum(len(a) for a,_ in O)/sr),'s in',round(time.time()-T0),flush=True)
print('>> ALLDONE')
