import sys,json,pickle,asyncio,base64,subprocess,os,glob,re,itertools,importlib.util,numpy as np,soundfile as sf,scipy.signal as ss
sys.path.insert(0,'/home/claude/site/repo/_build');import charts as CH
C=json.load(open('/home/claude/site/repo/data/course.json'));ORD=[l['id'] for v in C['levels'] for l in v['lessons']];LES={l['id']:l for v in C['levels'] for l in v['lessons']}
ICO=json.load(open('/root/vid/ic/node_modules/@iconify-json/fluent-emoji-flat/icons.json'))
def allspecs():
    V={}
    for f in sorted(glob.glob('/root/vid/lv/*.py')):
        ns={};exec(open(f).read(),ns);V.update(ns['V'])
    return V
def cap(t):
    t=t.replace('A I?','AI?').replace('M N Q','MNQ').replace('B O S','BOS').replace('GOV UK','GOV.UK').replace('A M D','AMD').replace('S M T','SMT').replace('N Q','NQ')
    if len(t)<=60:return [t]
    W=t.split();n=int(np.ceil(len(t)/56));best=None
    while best is None:
        for cuts in itertools.combinations(range(1,len(W)),n-1):
            L=[' '.join(W[i:j]) for i,j in zip((0,)+cuts,cuts+(len(W),))]
            if max(map(len,L))>62:continue
            c=sum((len(l)-len(t)/n)**2 for l in L)-sum(1500 if l[-1] in '.!?' else 250 if l[-1]==',' else 0 for l in L[:-1])+sum(150 for l in L[:-1] if l.split()[-1].lower() in('a','the','of','to','is','in','and','it','your'))
            if best is None or c<best[0]:best=(c,L)
        n+=1
    return best[1]
def prep(c):
    c=json.loads(json.dumps(c));t=c.get('type','candles')
    if t=='panels':c['panels']=[prep(p) for p in c['panels']];return c
    if t!='candles':return c
    cs=CH.gen_candles(c);n=len(cs);cl=[k[3] if k else None for k in cs];cc=[x for x in cl if x is not None];rf=lambda v:CH.ref(v,cs)
    o=dict(type='candles',cs=[[round(x,4) for x in k] if k else None for k in cs],title=c.get('title'),bands=c.get('bands'),band_top=c.get('band_top'),mark=c.get('mark'),ylim=c.get('ylim'),vlines=c.get('vlines'))
    o['lines']=[dict(l,y=rf(l['y'])) for l in c.get('lines',[])];o['zones']=[dict(z,y1=rf(z['y1']),y2=rf(z['y2'])) for z in c.get('zones',[])]
    o['notes']=[dict(m,py=rf(m.get('y',{'i':m['i'],'at':m.get('at','high')}))) for m in c.get('notes',[])]
    o['path']=[dict(c=p.get('c'),pts=[[q['i'],rf(q.get('y',{'i':q['i'],'at':q.get('at','close')}))] for q in p['pts']]) for p in c.get('path',[])]
    o['tlines']=[]
    for q in c.get('tlines',[]):
        ia,ib=q['a']['i'],q['b']['i'];pa,pb=rf(q['a']),rf(q['b']);e=q.get('ext',ib);o['tlines'].append(dict(ai=ia,bi=ib,ei=e,a=pa,b2=pa+(pb-pa)*(e-ia)/(ib-ia),c=q.get('c'),label=q.get('label')))
    o['ovs']=[]
    for ov in c.get('overlays',[]):
        v=[(CH.sma if ov['type']=='sma' else CH.ema)(cc,ov['len'])] if ov['type'] in('sma','ema') else list(CH.bands(cc,ov.get('len',20),ov.get('k',2))) if ov['type']=='bb' else [CH.vwap(cs,CH.volumes(c,cs),ov.get('start',0))]
        o['ovs'].append(dict(type=ov['type'],c=ov.get('c'),label=ov.get('label'),v=v))
    if c.get('profile'):
        P=c['profile'];rows,poc,va,vb=CH.vol_profile(c,cs);half=(rows[0][1]-rows[0][0])/2
        o['prof']=dict(w=P.get('w',.24),rows=[[x,y,v,'poc' if abs((x+y)/2-poc)<half else 'va' if P.get('va') and va<=(x+y)/2<=vb else ''] for x,y,v in rows])
        for k,(lb,y,cc_) in dict(poc=('POC',poc,'h'),vah=('VAH',vb,'k'),val=('VAL',va,'k')).items():
            if k in P.get('lines',[]):o['lines'].append(dict(label=lb,y=y,c=cc_,**{'from':P.get('lfrom',0)}))
    s=c.get('sub')
    if s:
        S=dict(type=s['type'],notes=s.get('notes'))
        if s['type']=='volume':S['v']=CH.volumes(c,cs)
        if s['type']=='rsi':S['v']=CH.rsi(cc,s.get('len',14))
        if s['type']=='macd':
            a,b,d=s.get('p',[12,26,9]);ef,es=CH.ema(cc,a),CH.ema(cc,b);m=[x-y for x,y in zip(ef,es)];m=[None if i<b-1 else v for i,v in enumerate(m)];sg=CH.ema(m,d);S['m']=m;S['s']=[None if(v is None or i<b+d-2) else v for i,v in enumerate(sg)]
        o['sub']=S
    return {k:v for k,v in o.items() if v not in(None,[])}
IT=('e','l','at')
def build(vid,V):
    P=V['p'];cur=0;out=[];icons=set();NP=len(P)
    def find(w,p0,p1):
        if isinstance(w,(list,tuple)):return list(w)
        occ=0;m=re.match(r'(.*)#(\d)$',w)
        if m:w,occ=m.group(1),int(m.group(2))-1
        for p in range(p0,p1):
            for l,t in enumerate(P[p]):
                k=-1
                for _ in range(occ+1):
                    k=t.lower().find(w.lower(),k+1)
                    if k<0:break
                if k>=0:return [p,l,round(min(.97,k/len(t)),3)]
        raise SystemExit(f'{vid}: "{w}" not in paragraphs {p0}-{p1-1}')
    def ico(n):
        if n and not re.match(r'(bull|bear)\d?$',n):
            if n not in ICO['icons'] and n not in ICO.get('aliases',{}):raise SystemExit(f'{vid}: no icon {n}')
            icons.add(n)
    def items(L,p0,p1,auto=True):
        r=[]
        for i,x in enumerate(L):
            x=dict(x) if isinstance(x,dict) else dict(zip(IT,x))
            if 'at' in x:x['at']=find(x['at'],p0,p1)
            elif auto:
                N=sum(len(P[p]) for p in range(p0,p1));f=(i+.15)/len(L)*N*.9;j=int(f);k=[(p,l) for p in range(p0,p1) for l in range(len(P[p]))][min(j,N-1)];x['at']=[k[0],k[1],round(f-j if j<N else .9,2)]
            for k in('mt','r','x'):
                if k in x:x[k]=find(x[k],p0,p1)
            ico(x.get('e'));r.append(x)
        return r
    def chart(c):
        if isinstance(c,int):c=LES[vid]['sections'][c]['chart']
        return prep(c)
    qi=None
    for s in V['s']:
        s=dict(s);n=s.pop('n9',s.pop('span',1));p0=cur
        if s['k']=='quiz':n=2;qi=p0
        p1=p0+n;cur=p1;s['p']=[p0,p1]
        if 't' in s:
            t=s['t'];t=[t] if isinstance(t,str) else t;s['t']=[[x] if isinstance(x,str) else [x[0],find(x[1],p0,p1) if x[1] else None]+list(x[2:]) for x in t]
        if s['k']=='bottom':
            s['i']=[list(x[:2]) for x in V['b']];s['at']=[find(x[2],p0,p1) if len(x)>2 else [p0,0,.05+.3*i] for i,x in enumerate(V['b'])]
        elif s['k']=='quiz':
            s['o']=[dict(x) if isinstance(x,dict) else dict(zip(('l','e','c'),x)) for x in s['o']];[ico(o.get('e')) for o in s['o']]
            if s.get('v'):
                v=dict(s['v']) if isinstance(s['v'],dict) else dict(i=s['v'])
                if 'c' in v:v['k']='chart';v['c']=chart(v['c'])
                else:v['i']=items(v['i'],p0,p1,False)
                s['v']=v
        else:
            if 'i' in s:s['i']=items(s['i'],p0,p1)
            if 'c' in s:s['c']=chart(s['c']);s['id']=f'c{p0}'
            if 'r' in s:s['r']=[[find(w,p0,p1),f] for w,f in s['r']]
            if 'n' in s:s['n']=items(s['n'],p0,p1)
            if 'k2' in s:s['k2']=[[find(w,p0,p1),v] for w,v in s['k2']]
            ico(s.get('e'))
        out.append(s)
    assert cur==NP,(vid,'scenes cover',cur,'of',NP)
    def svg(n):
        a=ICO.get('aliases',{}).get(n);i=ICO['icons'][a['parent'] if a else n];w=i.get('width',ICO.get('width',32));h=i.get('height',ICO.get('height',32))
        return 'data:image/svg+xml;base64,'+base64.b64encode(f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 {w} {h}">{i["body"]}</svg>'.encode()).decode()
    k=ORD.index(vid);nx=V.get('next') or (LES[ORD[k+1]]['title'] if k+1<len(ORD) else 'start your eval')
    nx=nx if re.match(r'(RSI|MACD|ATR|CPI|AMD|SMT|Fib|Bol|Setup|Bond|P[A-Z])',nx) else nx[0].lower()+nx[1:]
    return out,{n:svg(n) for n in icons},qi,nx
if __name__=='__main__':
    os.chdir('/root/vid');vid,mode=sys.argv[1:3];V=allspecs()[vid];SC,IC,QZ,NEXT=build(vid,V);P=V['p'];sr=24000;d=f'v9/{vid}';os.makedirs('v9',exist_ok=True)
    f=f'v9/{vid}.pkl';A=pickle.load(open(f,'rb')) if os.path.exists(f) else [(np.random.randn(int(sr*sum(len(l.split()) for l in p)/2.8))*.05,[int(sr*len(l.split())/2.8) for l in p]) for p in P]
    out=[np.zeros(int(.6*sr))];t=.6;TT=[];B=[]
    for i,(x,ls) in enumerate(A):
        o=0;B.append(len(TT))
        for n,l in zip(ls,P[i]):
            w=x[o:o+n];z=np.where(np.abs(w)>.012)[0];a,b=(z[0],z[-1]) if len(z) else (0,len(w));TT.append(dict(s=round(t+(o+a)/sr,3),e=round(t+(o+b)/sr,3),c=cap(l)));o+=n
        gp=3.0 if i==QZ else 5.3 if i==len(A)-1 else .6;out+=[x,np.zeros(int(gp*sr))];t+=len(x)/sr+gp
    x=np.concatenate(out).astype(float);dur=len(x)/sr
    src=open('make3.py').read();i=src.index('x=ss.sosfilt(ss.butter(2,72');j=src.index("cues=json.dumps(");exec(src[i:j]);x*=min(1,.9/np.abs(x).max())
    cues=json.dumps(dict(cues=TT,dur=dur,base=B,next=NEXT,sc=SC),ensure_ascii=False).replace('</','<\\/')
    def sound():
        open(d+'.json','w').write(cues);src=open('mix.py').read().replace("sf.read('voice.wav')","(VO,24000)").replace("'mix.wav'","OUT").replace("open('cues.json')",f"open('{d}.json')");a=src.index('for t,f in((s(6)');b=src.index('y=x+M+F')
        fx=f"""B={B}
for k in range(1,len(B)-1):
    if k not in ({QZ},{QZ+1}):tick(s(B[k])-.05,560,.008)
qe=e(B[{QZ}+1]-1);qa=s(B[{QZ}+1])
for k in range(3):tick(qe+.12+k*(qa-qe-.2)/3,740,.016)
for k,f in enumerate((784,988,1175)):tick(qa+.05+k*.12,f,.02)
for k in range(3):tick(s(B[-1])+.4+k*.5,660+k*110,.011)
"""
        exec(src[:a]+fx+src[b:],dict(VO=x,OUT=d+'.wav'))
    b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
    ff=lambda n,pk,w:"@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(n,w,b64(glob.glob(f'/root/fonts/*{pk}*/package/files/{pk}-latin-{w}-normal.woff2')[0]))
    e9=open('eng9.js').read();h=open('lib.html').read()+open('eng7.js').read()+open('eng8.js').read()+"\nconst IC={},ICS="+json.dumps(IC)+";for(const k in ICS){IC[k]=new Image();IC[k].src=ICS[k]}\n"+e9+"\nwindow.draw=t=>{T=t;bg();scenes();g.globalAlpha=1;cap()};window.ready=Promise.all([document.fonts.load('700 40px Ser'),document.fonts.load('600 40px San'),logo.decode(),...Object.values(IC).map(i=>i.decode())]);</script>"
    A_,B_=json.load(open('data.js'));h=h.replace('=REAL','='+json.dumps(A_)).replace('=BIG;','='+json.dumps(B_)+';')
    h=h.replace('FONTS',ff('Ser','source-serif-4',700)+ff('San','ibm-plex-sans',600)).replace('=CUES','='+cues).replace("'LOGO'","'data:image/png;base64,"+b64('/home/claude/site/repo/images/logo-bx.png')+"'")
    from playwright.async_api import async_playwright as PW
    async def main():
      async with PW() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await br.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)));await pg.set_content(h)
        if E:print('ERR',vid,E[0])
        await pg.evaluate('ready.then(()=>1)')
        async def fr(t):return base64.b64decode((await pg.evaluate(f"draw({t}),cv.toDataURL('image/jpeg',.92)"))[23:])
        if mode=='still':
          ts=[float(v) for v in sys.argv[3:]] or [TT[B[k]]['s']+.45*(TT[(B+[len(TT)])[k+1]-1]['e']-TT[B[k]]['s']) for k in range(len(P)-1) if k!=QZ+1]+[TT[(B+[len(TT)])[k+1]-1]['e'] for k in range(len(P))]+[TT[B[QZ+1]-1]['e']+1.2]
          ts.sort()
          for i,t in enumerate(ts):open(f'{d}-{i:02d}.jpg','wb').write(await fr(t))
          subprocess.run(f"montage {d}-??.jpg -tile 6x -geometry 330x+3+3 {d}-sheet.jpg; rm {d}-??.jpg",shell=True);return
        q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','21','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',d+'.tmp.mp4'],stdin=subprocess.PIPE)
        for i in range(int(dur*30)):q.stdin.write(await fr(i/30))
        q.stdin.close();assert q.wait()==0;os.rename(d+'.tmp.mp4',d+'.v.mp4')
    asyncio.run(main())
    if mode=='film':
        sound();subprocess.run(['ffmpeg','-y','-loglevel','error','-i',d+'.v.mp4','-i',d+'.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','112k','-movflags','+faststart',d+'.tmp2.mp4'],check=True);os.rename(d+'.tmp2.mp4',d+'.mp4');os.remove(d+'.v.mp4');os.remove(d+'.wav');print('FILMED',vid,round(dur,1),flush=True)
