import sys,json,pickle,asyncio,base64,subprocess,os,glob,re,numpy as np,soundfile as sf,scipy.signal as ss
from s2 import P
mode=sys.argv[1];voice=sys.argv[2] if len(sys.argv)>2 else 'bria';sr=24000;d='l1/candles2';tail=9.2
A=pickle.load(open(f'l1/p_{voice}.pkl','rb')) if os.path.exists(f'l1/p_{voice}.pkl') else None
GAP=[.55,.5,.75,.75,.6,.6,.35,.7,3.0,.75,.6,0]
if A is None: # stand-in timing while the voice is still recording
    A=[(np.random.randn(int(sr*sum(len(l[0].split()) for l in p)/2.8))*.05,[int(sr*len(l[0].split())/2.8) for l in p]) for p in P]
out=[np.zeros(int(.7*sr))];t=.7;T=[]
for i,(x,ls) in enumerate(A):
    o=0
    for (n,l) in zip(ls,P[i]):
        w=x[o:o+n] if len(P[i])>1 else x;z=np.where(np.abs(w)>.012)[0];a,b=(z[0],z[-1]) if len(z) else (0,len(w))
        T.append(dict(s=round(t+(o+a)/sr,3),e=round(t+(o+b)/sr,3),c=(l[1] if len(l)>1 else l[0]).split('|')));o+=n
    out+=[x,np.zeros(int(GAP[i]*sr))];t+=len(x)/sr+GAP[i]
x=np.concatenate(out+[np.zeros(int(tail*sr))]).astype(float);dur=len(x)/sr
# make it sound recorded, not generated: cut rumble, warm it, even out the level, and put it in a small room
x=ss.sosfilt(ss.butter(2,72,'high',fs=sr,output='sos'),x);lowb=ss.sosfilt(ss.butter(1,[120,260],'band',fs=sr,output='sos'),x);air=ss.sosfilt(ss.butter(1,[3000,6500],'band',fs=sr,output='sos'),x);x=x+.16*lowb+.10*air
env=np.sqrt(ss.lfilter(*ss.butter(1,9,fs=sr),x**2).clip(1e-9));g=np.minimum(1,(env/.085)**(-.38));g[env<.01]=1;x*=np.convolve(g,np.ones(240)/240,'same')
r=np.random.default_rng(2);n=int(.22*sr);ir=r.normal(size=n)*np.exp(-np.arange(n)/sr*26);ir[:int(.006*sr)]=0;ir=ss.sosfilt(ss.butter(2,[250,5000],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum());x=x+.075*ss.fftconvolve(x,ir)[:len(x)]
x+=ss.sosfilt(ss.butter(1,[150,4000],'band',fs=sr,output='sos'),r.normal(size=len(x)))*.00035
cues=json.dumps(dict(cues=T,dur=dur),ensure_ascii=False);print('dur',round(dur,1),'lines',len(T))
def sound():
    open('cues.json','w').write(cues);src=open('mix.py').read();src=src.replace("sf.read('voice.wav')","(VO,24000)").replace("'mix.wav'","OUT");a=src.index('for t,f in((s(6)');b=src.index('y=x+M+F')
    fx="""for i in (6,7,8,10,11,13,14,17,18,24):tick(s(i)+.5,560,.009)
for k in range(3):tick(e(20)+.15+k*.93,740,.016)
tick(s(21)+.05,784,.02);tick(s(21)+.17,988,.02);tick(s(21)+.29,1175,.02)
for k in range(3):tick(e(28)+1.3+k*.3,660+k*110,.012)
"""
    exec(src[:a]+fx+src[b:],dict(VO=x,OUT=d+'.wav'))
if mode=='sound':sound();sys.exit()
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
ff=lambda n,pk,w:"@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(n,w,b64(glob.glob(f'/root/fonts/*{pk}*/package/files/{pk}-latin-{w}-normal.woff2')[0]))
h=open('lib.html').read()+open('sc_d.js').read()+"\nwindow.draw=t=>{T=t;bg();scenes();g.globalAlpha=1;cap()};window.ready=Promise.all([document.fonts.load('700 40px Ser'),document.fonts.load('600 40px San'),logo.decode()]);</script>"
A_,B_=json.load(open('data.js'));h=h.replace('=REAL','='+json.dumps(A_)).replace('=BIG','='+json.dumps(B_)).replace('=JW','=11')
h=h.replace('FONTS',ff('Ser','source-serif-4',700)+ff('San','ibm-plex-sans',600)).replace('=CUES','='+cues).replace("'LOGO'","'data:image/png;base64,"+b64('/home/claude/site/repo/images/logo-bx.png')+"'")
from playwright.async_api import async_playwright as PW
async def main():
  async with PW() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await br.new_page();pg.on('pageerror',lambda e:print('ERR',e));await pg.set_content(h);await pg.evaluate('ready.then(()=>1)')
    async def fr(t):return base64.b64decode((await pg.evaluate(f"draw({t}),cv.toDataURL('image/jpeg',.92)"))[23:])
    if mode=='still':
      ts=sorted([c['e']-.05 for c in T]+[c['s']+(c['e']-c['s'])*.45 for c in T]+[T[20]['e']+1.2])+[T[-1]['e']+2.6,dur-1]
      for i,t in enumerate(ts):open(f'{d}-{i:02d}.jpg','wb').write(await fr(t))
      subprocess.run(f"montage {d}-??.jpg -tile 8x -geometry 440x+4+4 {d}-sheet.jpg; rm {d}-??.jpg",shell=True);return
    q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',d+'.tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(int(dur*30)):q.stdin.write(await fr(i/30))
    q.stdin.close();assert q.wait()==0;os.rename(d+'.tmp.mp4',d+'.v.mp4');print('FILMED',flush=True)
asyncio.run(main())
if mode=='film':
    sound();subprocess.run(['ffmpeg','-y','-loglevel','error','-i',d+'.v.mp4','-i',d+'.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',d+'.mp4'],check=True)
