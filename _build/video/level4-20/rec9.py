import re
s=open('rec8.py').read().replace('from s8 import S\n','S={}\n')
i=s.index('for les in S:')
s=s[:i]+'''
def cut(x,P):
    L=sorted(sil(x),reverse=True);top={b for _,b in L[:len(P)+2]};c=sorted(b for _,b in L[:14]);left=0;e=[];lo=1;n=len(' '.join(P));acc=0
    for k in range(len(P)-1):
        acc+=len(P[k])+1;ex=len(x)*acc/n;C=sorted((b for b in c if b>left+6000),key=lambda b:abs(b-ex)-(12000 if b in top else 0));T=[]
        if not C:return None
        for j,b in enumerate(C):
            v=R(P[k],asr(x[left:b],sr));T.append((v+(.02 if b in top else 0),b))
            if v>.985 or (j>=3 and max(T)[0]>.93):break
        v,b=max(T);lo=min(lo,v);e.append(b);left=b
    lo=min(lo,R(P[-1],asr(x[left:],sr)));return lo,e
import glob,hashlib
def specs():
    V={}
    for f in sorted(glob.glob('lv/*.py')):
        ns={};exec(open(f).read(),ns);V.update({k:v['p'] for k,v in ns['V'].items()})
    return V
os.makedirs('v9',exist_ok=True)
def rec(les,PS):
    O=[];T0=time.time();old={}
    if os.path.exists(f'v9/{les}.part'):old=pickle.load(open(f'v9/{les}.part','rb'))
    for i,P in enumerate(PS):
        t=' '.join(P)
        if t in old:O.append(old[t]);continue
        best=None
        for s in range(6):
            x,_=g(t,8,s*11+5);x=x/np.sqrt((x[np.abs(x)>.01]**2).mean())*.1;z=np.where(np.abs(x)>.012)[0];x=x[max(0,z[0]-480):z[-1]+2400];h=asr(x,sr);sc=R(t,h);rate=len(t.split())/(len(x)/sr);q=sc*3-abs(rate-3.1)*.12
            if best is None or q>best[0]:best=(q,x,sc,h)
            if sc>.975 and rate<4.3:break
            if s>2 and best[2]>.95:break
        x=best[1];lo,e=(1,[])
        if len(P)>1:
            r=cut(x,P)
            for s in range(4):
                if r is not None and r[0]>.72:break
                x2,_=g(t,8,s*7+101);x2=x2/np.sqrt((x2[np.abs(x2)>.01]**2).mean())*.1;z=np.where(np.abs(x2)>.012)[0];x2=x2[max(0,z[0]-480):z[-1]+2400];h2=asr(x2,sr);sc2=R(t,h2)
                if sc2<min(.95,best[2]) or len(t.split())/(len(x2)/sr)>4.3:continue
                r2=cut(x2,P)
                if r2 is not None and (r is None or r2[0]>r[0]):r=r2;x=x2;best=(0,x2,sc2,h2)
            if r is None:n=len(t);acc=0;e=[]
            else:lo,e=r
            if r is None:
                for l in P[:-1]:acc+=len(l)+1;e.append(int(len(x)*acc/n))
                lo=0
        ps=[];parts=np.split(x,e)
        for k,w in enumerate(parts):
            w=stretch(w);w[:120]*=np.linspace(0,1,120);w[-120:]*=np.linspace(1,0,120)
            if k<len(parts)-1:w=np.concatenate([w,np.zeros(int(.22*sr),np.float32)])
            ps.append(w)
        old[t]=(np.concatenate(ps),[len(w) for w in ps]);O.append(old[t]);pickle.dump(old,open(f'v9/{les}.part','wb'))
        if best[2]<=.97 or lo<.8:print('>>',les,i,round(best[2],2),round(lo,2),best[3],flush=True)
    pickle.dump(O,open(f'v9/{les}.pkl.tmp','wb'));os.rename(f'v9/{les}.pkl.tmp',f'v9/{les}.pkl');print('>> DONE',les,round(sum(len(a) for a,_ in O)/sr),'s in',round(time.time()-T0),flush=True)
while True:
    V=specs();todo=[k for k in V if not os.path.exists(f'v9/{k}.pkl')]
    if not todo:
        if os.path.exists('lv/END'):break
        time.sleep(5);continue
    rec(todo[0],V[todo[0]])
print('>> ALLDONE',flush=True)
'''
exec(s)
