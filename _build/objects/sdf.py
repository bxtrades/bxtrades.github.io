import numpy as np
from skimage import measure
V=np.array
def ell(c,r,rot=None):
    c,r=V(c,float),V(r,float); R=None if rot is None else rotm(rot)
    def f(P):
        q=P-c
        if R is not None: q=q@R
        k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-9
        return k0*(k0-1)/k1
    f.b=(c-r.max()*1.05,c+r.max()*1.05); return f
def rotm(e):
    a,b,c=np.radians(e); X=V([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); Y=V([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]); Z=V([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]); return Z@Y@X
def cone(a,b,r1,r2):
    a,b=V(a,float),V(b,float); ba=b-a; L=ba@ba
    def f(P):
        t=np.clip(((P-a)@ba)/L,0,1); return np.linalg.norm(P-a-t[...,None]*ba,axis=-1)-(r1+(r2-r1)*t)
    m=max(r1,r2); f.b=(np.minimum(a,b)-m,np.maximum(a,b)+m); return f
def path(pts,rs): return [cone(pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)]
def mirror(fs):
    out=[]
    for f in fs:
        def g(P,f=f): return f(P*V([1,-1,1]))
        lo,hi=f.b; g.b=(V([lo[0],-hi[1],lo[2]]),V([hi[0],-lo[1],hi[2]])); out+=[f,g]
    return out
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def mesh(fs,k=.1,h=.02,cut=()):
    lo=np.min([f.b[0] for f in fs],0)-.08; hi=np.max([f.b[1] for f in fs],0)+.08
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    d=None
    for f in fs: v=f(G); d=v if d is None else smin(d,v,k)
    for c,kk in cut: d=-smin(-d,c(G),kk)
    v,t,_,_=measure.marching_cubes(d,0,spacing=(h,)*3); return v+lo,t[:,::-1]
