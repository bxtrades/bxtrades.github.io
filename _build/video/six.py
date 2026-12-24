from voice3 import *
import pickle
P=pickle.load(open('final.pkl','rb'));g=pock('sherpa-onnx-pocket-tts-2026-01-26/test_wavs/bria.wav');sr=24000
src=open('fix3.py').read();exec(src[src.index('cap={'):src.index('save(')])
best=None
for t in("Trader A risked a thousand pounds to make that five hundred.","Trader A risked one thousand pounds, to make that five hundred."):
    for s in range(8):
        x,sr=g(t,10,s+60);x=x/np.sqrt((x**2).mean())*.09;w=trim(x,sr);v,h=score(t.replace('one thousand','a thousand'),w,sr)
        if best is None or v>best[0]:best=(v,w,h)
        if v>.985:break
    if best[0]>.985:break
print(best[0],best[2]);P[6]=best[1];save(P,sr)
j=json.load(open('cues.json'));j['cues'][13]['c']=["That's half an R."];j['cues'][15]['c']=["That's 2R."];json.dump(j,open('cues.json','w'),ensure_ascii=False)
