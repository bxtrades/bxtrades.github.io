import json,re,html,time,urllib.request,threading,collections
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'BXTrades bxtrades1@gmail.com'};lk=threading.Lock();last=[0]
def get(u):
    for a in range(5):
        with lk:
            w=last[0]+.15-time.time()
            if w>0:time.sleep(w)
            last[0]=time.time()
        try:return urllib.request.urlopen(urllib.request.Request(u,None,UA),timeout=60).read().decode('utf8','replace')
        except Exception:time.sleep(1+a)
F=[c for c in json.load(open('data/market-city/funds.json')) if c.get('u') and c['s']!='_lev' and c['w']!='case'];HF={};NM={}
def fh(c):
    x=get(c['u']);d={}
    for b in x.split('<invstOrSec>')[1:]:
        g=lambda k:(re.search(f'<{k}>(.*?)</{k}>',b) or [0,''])[1]
        if g('assetCat') not in('EC','EP'):continue
        p=float(g('pctVal') or 0);n=html.unescape(g('name'))
        if p<=0 or re.search('vanguard .*fund|money market',n.lower()):continue
        i=(re.search(r'<isin value="(.*?)"',b) or [0,''])[1].upper();cu=g('cusip').upper()
        k=i[2:11] if i[:2] in('US','CA') and len(i)==12 else i if len(i)==12 else cu if len(cu)==9 and cu.strip('0') and cu!='N/A' else n.lower()
        if k in('02079K107','02079K305'):k='GOOG'
        d[k]=d.get(k,0)+p;NM.setdefault(k,n)
    if sum(d.values())>40:HF[c['id']]=d
with ThreadPoolExecutor(6) as ex:list(ex.map(fh,F))
ids=sorted(HF);ix={};names=[];P={};W=collections.defaultdict(dict)
def nid(k):
    if k not in ix:ix[k]=len(names);names.append(NM[k])
    return ix[k]
for a in range(len(ids)):
    for b in range(a+1,len(ids)):
        A,B=HF[ids[a]],HF[ids[b]];s=sorted(((min(A[k],B[k]),k) for k in A.keys()&B.keys()),reverse=True)
        t=s[:6];P[f'{a},{b}']=[round(sum(x[0] for x in s)*10),len(s)]+[nid(k) for _,k in t]
        for _,k in t:W[a][ix[k]]=round(A[k],2);W[b][ix[k]]=round(B[k],2)
json.dump({'f':ids,'c':[len(HF[i]) for i in ids],'n':names,'p':P,'w':W},open('overlap_raw.json','w'),separators=(',',':'));print('done',len(ids),len(names))
