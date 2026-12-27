# trims each render to a shared 4:3 frame and saves small transparent webp files
import glob,os,sys
import numpy as np
from PIL import Image
D='images/obj/'; os.makedirs(D,exist_ok=True)
def fade(c,f):  # the shadow dies away before the frame edge, so it never shows a cut line
    A=np.asarray(c).astype('f4').copy(); H,W=A.shape[:2]; e=np.minimum(np.minimum(np.arange(W),W-1-np.arange(W))[None]/(W*f),np.minimum(np.arange(H),H-1-np.arange(H))[:,None]/(H*f)).clip(0,1); e=e*e*(3-2*e); A[...,3]*=np.where(A[...,3]>150,1,e); return Image.fromarray(A.astype('u1'))
N={'propfirms':'prop-firms','propcalculator':'prop-calculator'}
for p in glob.glob('/tmp/w3/out/*.png'):
    k=os.path.basename(p)[:-4]; im=Image.open(p).convert('RGBA'); a=im.getchannel('A').point(lambda v:0 if v<5 else v); im.putalpha(a)
    if k=='hero':
        im=fade(im,.24)
        for w,n in((1300,'hero'),(640,'hero-m')): im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(D+n+'.webp',quality=84,alpha_quality=80,method=6)
        continue
    x0,y0,x1,y1=a.point(lambda v:255 if v>150 else 0).getbbox(); r=4/3 if k not in('duel','stampede') else 1.6
    w=max(x1-x0,(y1-y0)*r)*1.2; h=w/r; cx=(x0+x1)/2; cy=(y0+y1)/2+h*.015
    c=Image.new('RGBA',(round(w),round(h)),(0,0,0,0)); c.alpha_composite(im.crop((max(0,round(cx-w/2)),max(0,round(cy-h/2)),min(im.width,round(cx+w/2)),min(im.height,round(cy+h/2)))),(max(0,-round(cx-w/2)),max(0,-round(cy-h/2))))
    c=fade(c,.14)
    c.resize((640,480) if r<1.5 else (720,450),Image.LANCZOS).save(D+N.get(k,k)+'.webp',quality=82,alpha_quality=80,method=6)
print(len(os.listdir(D)),sum(os.path.getsize(D+f) for f in os.listdir(D))//1024,'KB')
