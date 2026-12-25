import sys,json,pickle,asyncio,base64,subprocess,os,glob,re,numpy as np,soundfile as sf,scipy.signal as ss
import s7,s8
from s7 import S as S7
from s8 import S as S8
S={**S7,**S8}
les,mode=sys.argv[1:3];sr=24000;d=f'v7/{les}'
QZ=dict(look=6,moves=6,trends=6,levels=5,frames=5,setup=7,mark=6).get(les,6)
NEXT=dict(look='candlesticks',moves='trends and ranges',trends='support and resistance',levels='timeframes',frames='setting up your charts',setup='marking up a chart',mark='pips, lots and spreads',pips='order types',orders='your practice account',account='the order ticket',ticket='how big to trade',size='your first plan',plan='your first practice trade',first='while your trade is open',open='after your trade',after='your next 20 trades',twenty='risk to reward')[les]
P=S[les]
def cap(t):
    t=t.replace('five minute','5-minute').replace('one minute','1-minute') if les=='frames' else t
    if len(t)<=60:return [t]
    W=t.split();n=int(np.ceil(len(t)/56));best=None
    import itertools
    for cuts in itertools.combinations(range(1,len(W)),n-1):
        L=[' '.join(W[i:j]) for i,j in zip((0,)+cuts,cuts+(len(W),))]
        if max(map(len,L))>62:continue
        c=sum((len(l)-len(t)/n)**2 for l in L)-sum(1500 if l[-1] in '.!?' else 250 if l[-1]==',' else 0 for l in L[:-1])+sum(150 for l in L[:-1] if l.split()[-1].lower() in('a','the','of','to','is','in','and','it','your'))
        if best is None or c<best[0]:best=(c,L)
    return best[1]
f=f'v7/{les}.pkl';A=pickle.load(open(f,'rb')) if os.path.exists(f) else [(np.random.randn(int(sr*sum(len(l.split()) for l in p)/2.8))*.05,[int(sr*len(l.split())/2.8) for l in p]) for p in P]
out=[np.zeros(int(.6*sr))];t=.6;T=[];B=[]
for i,(x,ls) in enumerate(A):
    o=0;B.append(len(T))
    for n,l in zip(ls,P[i]):
        w=x[o:o+n];z=np.where(np.abs(w)>.012)[0];a,b=(z[0],z[-1]) if len(z) else (0,len(w));T.append(dict(s=round(t+(o+a)/sr,3),e=round(t+(o+b)/sr,3),c=cap(l)));o+=n
    gp=3.0 if i==QZ else 5.3 if i==len(A)-1 else .6;out+=[x,np.zeros(int(gp*sr))];t+=len(x)/sr+gp
x=np.concatenate(out).astype(float);dur=len(x)/sr
src=open('make3.py').read();i=src.index('x=ss.sosfilt(ss.butter(2,72');j=src.index("cues=json.dumps(");exec(src[i:j])
x*=min(1,.9/np.abs(x).max())
cues=json.dumps(dict(cues=T,dur=dur,base=B,next=NEXT),ensure_ascii=False);print(les,'dur',round(dur,1),'lines',len(T))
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
h=open('lib.html').read()+open('eng7.js').read()+(open('eng8.js').read() if les in S8 else '')+open(f'sc{8 if les in S8 else 7}/{les}.js').read()+"\nwindow.draw=t=>{T=t;bg();scenes();g.globalAlpha=1;cap()};window.ready=Promise.all([document.fonts.load('700 40px Ser'),document.fonts.load('600 40px San'),logo.decode()]);</script>"
A_,B_=json.load(open('data.js'));h=h.replace('=REAL','='+json.dumps(A_)).replace('=BIG;','='+json.dumps(B_)+';')
h=h.replace('FONTS',ff('Ser','source-serif-4',700)+ff('San','ibm-plex-sans',600)).replace('=CUES','='+cues).replace("'LOGO'","'data:image/png;base64,"+b64('/home/claude/site/repo/images/logo-bx.png')+"'")
from playwright.async_api import async_playwright as PW
async def main():
  async with PW() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await br.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)));await pg.set_content(h)
    if E:print('ERR',E[0])
    await pg.evaluate('ready.then(()=>1)')
    async def fr(t):return base64.b64decode((await pg.evaluate(f"draw({t}),cv.toDataURL('image/jpeg',.92)"))[23:])
    if mode=='still':
      ts=[float(v) for v in sys.argv[3:]] or sorted([c['e']-.08 for c in T]+[c['s']+(c['e']-c['s'])*.5 for c in T if c['e']-c['s']>1.6])+[T[B[QZ+1]-1]['e']+1.3,T[-1]['e']+.8,dur-.7]
      ts.sort()
      for i,t in enumerate(ts):open(f'{d}-{i:02d}.jpg','wb').write(await fr(t))
      subprocess.run(f"montage {d}-??.jpg -tile {3 if len(ts)<10 else 5}x -geometry {640 if len(ts)<10 else 400}x+4+4 {d}-sheet.jpg; rm {d}-??.jpg",shell=True);return
    q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',d+'.tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(int(dur*30)):q.stdin.write(await fr(i/30))
    q.stdin.close();assert q.wait()==0;os.rename(d+'.tmp.mp4',d+'.v.mp4');print('FILMED',les,flush=True)
if mode in('still','film'):asyncio.run(main())
if mode in('film','sound'):
    sound();subprocess.run(['ffmpeg','-y','-loglevel','error','-i',d+'.v.mp4','-i',d+'.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',d+'.mp4'],check=True)
