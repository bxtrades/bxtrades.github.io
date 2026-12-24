import json,numpy as np,soundfile as sf,sys
from kokoro_onnx import Kokoro
S=[ # spoken | caption
("Trader A made five hundred pounds on a trade.","Trader A made £500 on a trade."),
("Trader B made one hundred.","Trader B made £100."),
("So, who traded better?","So, who traded better?"),
("It's tempting to say A.","It's tempting to say A."),
("But there's something you haven't been told yet.","But there's something you haven't been told yet."),
("How much did each of them risk?","How much did each of them risk?"),
("A risked a thousand pounds, to make that five hundred.","A risked £1,000|to make that £500."),
("B risked just fifty pounds, to make a hundred.","B risked just £50|to make £100."),
("Traders have a simple way to compare the two.","Traders have a simple way to compare the two."),
("They call it R.","They call it R."),
("One R is the amount you risk on a trade.","1R is the amount you risk on a trade."),
("To get your result in R, divide what you made, by what you risked.","To get your result in R,|divide what you made by what you risked."),
("For A, that's five hundred, divided by a thousand.","For A, that's £500 ÷ £1,000."),
("That's half an R.","That's half an R."),
("For B, it's a hundred, divided by fifty.","For B, it's £100 ÷ £50."),
("That's two R.","That's 2R."),
("So B got four times more, out of every pound they risked.","So B got four times more|out of every pound they risked."),
("It works for losses too.","It works for losses too."),
("Say you risk fifty pounds.","Say you risk £50."),
("If your stop gets hit, that's minus one R.","If your stop gets hit, that's −1R."),
("Make a hundred, and that's plus two R.","Make £100, and that's +2R."),
("But if you see minus two R, something usually went wrong.","But if you see −2R,|something usually went wrong."),
("Maybe you moved your stop, or traded too big.","Maybe you moved your stop, or traded too big."),
("Think of runners.","Think of runners."),
("They compare minutes per mile, not only how far they ran.","They compare minutes per mile,|not only how far they ran."),
("R does the same job for your trades.","R does the same job for your trades."),
("So after your next practice trade, write down the R, not only the money.","So after your next practice trade,|write down the R, not only the money."),
("Over time, it shows you how well you really trade.","Over time, it shows you how well you really trade."),
]
GAP={2:1.1,5:.55,7:.7,9:.5,11:.7,13:.5,15:.5,16:.75,18:.35,20:.45,22:.75,25:.75}
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin'); V=sys.argv[1]; sr=24000
t=.7; out=[np.zeros(int(.7*sr),np.float32)]; T=[]
for i,(a,c) in enumerate(S):
    w,sr=k.create(a,voice=V,speed=1.08,lang='en-gb')
    nz=np.where(np.abs(w)>.01)[0]; w=w[max(0,nz[0]-600):nz[-1]+1800].astype(np.float32); w[-600:]*=np.linspace(1,0,600)
    d=len(w)/sr; T.append(dict(s=round(t,3),e=round(t+d,3),c=c.split('|'))); g=GAP.get(i,.28)
    out+=[w,np.zeros(int(g*sr),np.float32)]; t+=d+g
out.append(np.zeros(int(1.8*sr),np.float32)); x=np.concatenate(out); x=x/np.abs(x).max()*.85
sf.write('voice.wav',x,sr); json.dump(dict(cues=T,dur=len(x)/sr),open('cues.json','w'),ensure_ascii=False); print(V,len(x)/sr); 
