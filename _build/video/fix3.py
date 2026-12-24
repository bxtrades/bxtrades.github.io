from voice3 import *
import pickle
P,sr=pickle.load(open('bria.pkl','rb'));g=pock('sherpa-onnx-pocket-tts-2026-01-26/test_wavs/bria.wav')
txt=dict(enumerate(sp));txt[6]="Trader A risked a thousand pounds, to make that five hundred.";txt[7]="Trader B risked just fifty pounds, to make a hundred.";txt[12]="For Trader A, that's five hundred, divided by a thousand.";txt[13]="That's half an R.";txt[14]="For Trader B, it's a hundred, divided by fifty.";txt[15]="That's two R.";txt[25]="And R does the same job for your trades."
bad=0
for i in(0,1,2,6,7,11,12,13,14,15,16,23,24,25):
    best=None
    for s in range(12):
        x,sr=g(txt[i],10,s+20);x=x/np.sqrt((x**2).mean())*.09;w=trim(x,sr);v,h=score(txt[i],w,sr);L=len(w)/sr/len(txt[i].split())
        if L>.75 or L<.2:v-=.3
        if best is None or v>best[0]:best=(v,w,h)
        if v>.985:break
    P[i]=best[1];print(i,round(best[0],2),best[2],round(len(best[1])/sr,2),flush=True)
pickle.dump(P,open('final.pkl','wb'))
cap={6:'Trader A risked £1,000|to make that £500.',7:'Trader B risked just £50|to make £100.',12:"For Trader A, that's £500 ÷ £1,000.",14:"For Trader B, it's £100 ÷ £50.",25:'And R does the same job for your trades.'}
for i,c in cap.items():S[i]=(S[i][0],c)
save(P,sr);j=json.load(open('cues.json'));j['cues'][13]['c']=["That's half an R."];j['cues'][15]['c']=["That's 2R."];json.dump(j,open('cues.json','w'),ensure_ascii=False)
x,sr=sf.read('voice.wav',dtype='float32');print(asr(x[:int(28*sr)],sr));print(asr(x[int(28*sr):int(56*sr)],sr));print(asr(x[int(56*sr):int(84*sr)],sr));print(asr(x[int(80*sr):],sr))
for c in j['cues']:print(c['s'],end=' ')
