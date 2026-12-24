import sys,json,pickle,asyncio,base64,subprocess,os,glob,re,numpy as np,soundfile as sf,scipy.signal as ss
from scripts import X
les,mode=sys.argv[1:3];d='l1/'+les
B={"what-is-trading":[3,6,9,12,16],"how-a-trade-makes-money":[4,6,10,12,14],"what-you-can-trade":[7,12,15],"trading-styles":[2,5,9,13,15],"what-to-expect":[3,5,8,13],"what-you-need-to-start":[2,5,9,11,14],"trading-words":[2,5,8,12]}[les]
G={("what-is-trading",8):.7,("what-is-trading",0):.45,("how-a-trade-makes-money",2):.7,("what-you-can-trade",13):.9,("trading-words",8):.6,("trading-words",9):.6}
P=pickle.load(open(d+'.pkl','rb'));sr=24000;t=.9;out=[np.zeros(int(t*sr))];T=[]
for i,w in enumerate(P):
    l=X[les][i];c=(l if isinstance(l,str) else l[1]).split('|')
    if len(c)==1 and len(c[0])>52:
        z=[m.end() for m in re.finditer(r', ',c[0])] or [m.end() for m in re.finditer(' ',c[0])];k=min(z,key=lambda q:abs(q-len(c[0])/2));c=[c[0][:k].strip(),c[0][k:].strip()]
    g=.85 if i+1 in B else G.get((les,i),.34);T.append(dict(s=round(t,3),e=round(t+len(w)/sr,3),c=c));out+=[w,np.zeros(int(g*sr))];t+=len(w)/sr+g
out.append(np.zeros(int(4.2*sr)));x=np.concatenate(out);dur=len(x)/sr;cues=json.dumps(dict(cues=T,dur=dur),ensure_ascii=False)
if mode=='film':
    open('cues.json','w').write(cues)
    src=open('mix.py').read();src=src.replace("sf.read('voice.wav')","(VO,24000)").replace("'mix.wav'","OUT");a=src.index('for t,f in((s(6)');b=src.index('y=x+M+F');src=src[:a]+"for i in BR:tick(s(i)+.3,560)\n"+src[b:]
    exec(src,dict(VO=x,OUT=d+'.wav',BR=B))
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
ff=lambda n,pk,w:"@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(n,w,b64(glob.glob(f'/home/claude/fonts/*{pk}*/package/files/{pk}-latin-{w}-normal.woff2')[0]))
h=open('lib.html').read()+open(f'sc/{les}.js').read()+"\nwindow.draw=t=>{T=t;bg();scenes();g.globalAlpha=1;cap()};window.ready=Promise.all([document.fonts.load('700 40px Ser'),document.fonts.load('600 40px San'),logo.decode()]);</script>"
h=h.replace('FONTS',ff('Ser','source-serif-4',700)+ff('San','ibm-plex-sans',600)).replace('=CUES','='+cues).replace("'LOGO'","'data:image/png;base64,"+b64('/home/claude/bxtrades.github.io/images/logo-bx.png')+"'")
from playwright.async_api import async_playwright as PW
async def main():
  async with PW() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await br.new_page();pg.on('pageerror',lambda e:print('ERR',les,e));await pg.set_content(h);await pg.evaluate('ready.then(()=>1)')
    async def fr(t):return base64.b64decode((await pg.evaluate(f"draw({t}),cv.toDataURL('image/jpeg',.92)"))[23:])
    if mode=='still':
      ts=[c['e']-.05 for c in T];ts=[t for i,t in enumerate(ts) if i+1 in B or i==len(T)-1 or i%2==0]+[dur-1]
      for i,t in enumerate(ts):open(f'{d}-{i:02d}.jpg','wb').write(await fr(t))
      subprocess.run(f"montage {d}-??.jpg -tile 4x -geometry 620x+6+6 {d}-sheet.jpg; rm {d}-??.jpg",shell=True);print(les,round(dur,1),len(ts));return
    q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-i',d+'.wav','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','48000','-c:v','libx264','-crf','18','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','160k','-movflags','+faststart',d+'.tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(int(dur*30)):q.stdin.write(await fr(i/30))
    q.stdin.close();assert q.wait()==0;os.rename(d+'.tmp.mp4',d+'.mp4');print('FILMED',les,round(dur,1),flush=True)
asyncio.run(main())
