const UP=cand([[0,100],[.2,99],[.45,104],[.6,102.6],[1,110]],20,5,.7),DN=cand([[0,110],[.2,111],[.45,106],[.6,107.4],[1,100]],20,9,.7);
const ch=(a,cs,t0,d,f)=>card(140,215,1640,645,a,(w,h)=>{const Y=yf(90,h-180,99,111.5),x=90,W=w-180;candles(cs,x,W,Y,cl((T-t0)/d));f(x,W,Y)});
function scenes(){
sc(.25,s(3)-.25,()=>{ser('What is trading?',960,165,140,s(0)+.1);
 card(260,310,1400,560,s(1)-.35,(w,h)=>{const Y=yf(80,h-190,98,111.5),x=70,W=w-420;candles(UP,x,W,Y,cl((T-s(1)-.3)/2.6));const X1=x+W/40,X2=x+W*39/40;
  dash(X1,Y(100),x+W+50,Y(100),SOFT,3);pill('Buy £100',X1+130,Y(100)+72,s(1)+.7,GR,{z:48});if(T>s(1)+2.6)dash(X2,Y(110),x+W+50,Y(110),SOFT,3);pill('Sell £110',X2-150,Y(110)-20,s(1)+2.6,INK,{z:48});
  const k=p(s(2)+.3);A(k*1.4,()=>{g.fillStyle=GR;g.fillRect(x+W+50,Y(110),8,(Y(100)-Y(110))*k);tx('+£10',x+W+88,Y(105),92,{al:'left',f:'Ser',c:GR})})})});
sc(s(3)-.2,s(6)-.25,()=>{card(140,200,760,600,s(3)-.15,(w,h)=>{tx('Concert ticket',w/2,130,62,{c:MUT});g.fillStyle='#ece5d5';for(const y of[230,430]){for(let i=0;i<19;i++)g.fillRect(50+i*36,y,18,3)}ser('£50',w/2,335,190,s(3)+1);A(p(s(3)+1.2),()=>tx('what you paid',w/2,515,54,{c:MUT}));for(const X of[0,w]){g.beginPath();g.arc(X,330,38,0,7);g.fillStyle='#f3ecdd';g.fill()}});
 const o=(y,a,t,r,c)=>card(980,y,800,285,a,(w,h)=>{tx('You sell it for '+t,60,85,54,{al:'left',c:MUT});ser(r,60,190,130,a+.35,{al:'left',c})});o(200,s(4)-.1,'£70','+£20',GR);o(515,s(5)+.6,'£30','−£20',RE)});
sc(s(6)-.2,s(9)-.25,()=>{ser('Going long',960,120,120,s(8)+.1);A(1-p(s(8)-.35,.4),()=>sub('The price never sits still',960,120,72,s(6)+.3));
 ch(s(6)-.15,UP,s(6)+.4,s(7)+3.4-s(6),(x,W,Y)=>{pill('Buy first',x+190,Y(100)+78,s(7)+1.5,GR,{z:54});pill('Sell later',x+W-330,Y(110)-20,s(7)+2.6,INK,{z:54})})});
sc(s(9)-.2,s(12)-.25,()=>{ser('Going short',960,120,120,s(11)+.1);
 ch(s(9)-.15,DN,s(9)+.4,s(10)+3.6-s(9),(x,W,Y)=>{pill('Sell first',x+660,Y(110)-10,s(10)+1.4,RE,{z:54});pill('Buy back later',x+W-460,Y(100)+40,s(10)+2.5,INK,{z:54})})});
sc(s(12)-.2,s(16)-.25,()=>{const c=(x,a,h1,v1,b1,v2,ring)=>card(x,150,790,700,a,(w,h)=>{ser(h1,60,120,92,a+.2,{al:'left'});hair(60,205,w-120);tx('Hold for',60,280,50,{al:'left',c:MUT});ser(v1,60,370,84,b1,{al:'left'});hair(60,460,w-120);A(p(s(15)-.1),()=>tx('Pace and risk',60,530,50,{al:'left',c:MUT}));ser(v2,60,615,68,s(15)+.15,{al:'left',c:ring?RE:GR})});
 c(140,s(12)+.2,'Investing','Years',s(13)+.7,'Slower, lower risk');c(990,s(12)+.5,'Trading','Minutes to weeks',s(14)+.7,'Faster, higher risk',1)});
sc(s(16)-.2,e(L)+.6,()=>{card(140,90,1640,770,s(16)-.15,(w,h)=>{const Y=yf(80,h-160,96.5,108.5),x=80,W=1130,k=q(s(17),.9);g.fillStyle='rgba(31,122,77,.12)';g.fillRect(x,Y(107),W*k,Y(101)-Y(107));g.fillStyle='rgba(181,57,43,.13)';g.fillRect(x,Y(101),W*k,Y(98)-Y(101));
 candles(cand([[0,106],[.45,100.3],[.7,101.6],[1,101]],14,71,.6),x,W*.62,Y,cl((T-s(16))/1.7));lvl(x,W,Y,101,'Get in',INK,s(17)+.1);lvl(x,W,Y,107,'Out if right',GR,s(17)+1.2);lvl(x,W,Y,98,'Out if wrong',RE,s(17)+1.6)})});
END('Know your exit','before you enter.')}
