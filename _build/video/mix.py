import json,numpy as np,soundfile as sf,scipy.signal as ss
x,s0=sf.read('voice.wav');sr=48000;x=ss.resample_poly(x,2,1);n=len(x);r=np.random.default_rng(4)
c=json.load(open('cues.json'))['cues'];s=lambda i:c[i]['s'];e=lambda i:c[i]['e']
hz=lambda m:440*2**((m-69)/12)
def note(f,d,a=.006,k=2.2):
    u=np.arange(int(d*sr))/sr;w=sum(v*np.sin(2*np.pi*f*h*u*(1+.0003*h*h))*np.exp(-u*k*(.6+.5*h)) for h,v in((1,1),(2,.32),(3,.12),(4,.05)));return w*np.minimum(1,u/a)*np.minimum(1,(d-u)/.3)
def pad(f,d):
    u=np.arange(int(d*sr))/sr;w=sum(np.sin(2*np.pi*f*q*u+r.uniform(0,6)) for q in(.997,1,1.003))/3+.18*np.sin(4*np.pi*f*u);return w*np.minimum(1,u/1.6)*np.minimum(1,(d-u)/1.8)
M=np.zeros(n+sr*8);bar=3.2;ch=[(41,[57,60,64,67]),(45,[55,60,64,67]),(36,[55,59,64,67]),(43,[55,59,62,69])]
def put(t,w,v):i=int(t*sr);M[i:i+len(w)]+=w[:max(0,len(M)-i)]*v
for b in range(int(n/sr/bar)+1):
    ro,ns=ch[b%4];t=b*bar
    for m in[ro]+ns:put(t,pad(hz(m),bar+1.8),.05 if m>50 else .085)
    pat=[0,2,1,3] if b%2 else [0,1,2,3]
    if b>0:
        for k,j in enumerate(pat):put(t+k*bar/4+r.uniform(0,.012),note(hz(ns[j]+12),2.8),.075*r.uniform(.8,1))
ir=r.normal(size=int(2.4*sr))*np.exp(-np.arange(int(2.4*sr))/sr*2.6);ir=ss.sosfilt(ss.butter(2,[200,4200],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
M=M+.35*ss.fftconvolve(M,ir)[:len(M)];M=ss.sosfilt(ss.butter(2,5200,'low',fs=sr,output='sos'),M)[:n]
env=np.abs(x);k=int(.35*sr);env=np.convolve(env,np.ones(k)/k,'same');duck=1-.5*np.clip(env/.03,0,1);T=np.arange(n)/sr
M=M/np.sqrt((M**2).mean())*.02*duck*np.clip(T/1.2,0,1)*np.clip((n/sr-T)/2.2,0,1)
F=np.zeros(n)
def tick(t,f=880,v=.012):
    u=np.arange(int(.35*sr))/sr;w=(np.sin(2*np.pi*f*u)+.4*np.sin(2*np.pi*f*1.5*u))*np.exp(-u*16)*np.minimum(1,u*300);i=int(t*sr);w=w[:n-i];F[i:i+len(w)]+=w*v
for t,f in((s(6)+.6,440),(s(7)+.6,440),(s(9)+.3,660),(s(13)+.3,740),(s(15)+.3,988),(e(19)-.6,330),(e(20)-.5,880),(s(21)+2.4,294),(s(24)+.5,740),(s(25)+.6,880),(e(27)+.9,660)):tick(t,f)
y=x+M+F;sf.write('mix.wav',y/np.abs(y).max()*.92,sr)
print('voice/music dB',20*np.log10(np.sqrt((x[x!=0]**2).mean())/np.sqrt((M**2).mean())))
