import asyncio,base64,glob,json,subprocess,sys,os,time
from playwright.async_api import async_playwright as P
F=30;cues=open('cues.json').read();dur=json.loads(cues)['dur']
def b(p):return base64.b64encode(open(p,'rb').read()).decode()
ff=lambda n,pk,w:"@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s)}"%(n,w,b(glob.glob(f'/home/claude/fonts/*{pk}*/package/files/{pk}-latin-{w}-normal.woff2')[0]))
h=open('page.html').read().replace('FONTS',ff('Ser','source-serif-4',700)+ff('San','ibm-plex-sans',600)).replace('=CUES','='+cues).replace('LOGO','data:image/png;base64,'+b('/home/claude/bxtrades.github.io/images/logo-bx.png'))
async def main():
  async with P() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await br.new_page();pg.on('pageerror',lambda e:print('ERR',e));await pg.set_content(h);await pg.evaluate('ready.then(()=>1)')
    async def fr(t,q=.92):return base64.b64decode((await pg.evaluate(f"draw({t}),cv.toDataURL('image/jpeg',{q})"))[23:])
    if sys.argv[1]=='still':
      for t in sys.argv[2:]: open(f'st-{float(t):06.2f}.jpg','wb').write(await fr(t))
      return
    x=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','tmp.mp4'],stdin=subprocess.PIPE)
    t0=time.time()
    for i in range(int(dur*F)): x.stdin.write(await fr(i/F))
    x.stdin.close();assert x.wait()==0;os.rename('tmp.mp4','silent.mp4');print('filmed',time.time()-t0)
asyncio.run(main())
