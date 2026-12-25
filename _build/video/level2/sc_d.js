const RAW=REAL,BGC=BIG;
// the made-up five minutes: open 100, high 113, low 95, close 109
const PATH=[[0,100],[.07,102],[.13,101],[.22,107],[.27,105.6],[.36,113],[.42,110],[.47,111],[.58,99],[.63,101],[.7,95],[.77,99.5],[.81,98.4],[.92,107.6],[.96,106.6],[1,109]];
const pv=u=>{u=cl(u);for(let i=0;i<PATH.length-1;i++)if(u<=PATH[i+1][0]){const a=PATH[i],b=PATH[i+1],k=(u-a[0])/(b[0]-a[0]);return mix(a[1],b[1],k*k*(3-2*k))}return 109};
const wob=u=>.32*Math.sin(u*61)+.22*Math.sin(u*137+1);
const PY=v=>770-(v-92)/(24)*600; // price to y on the big stage
// one candle, drawn with soft light so it feels like an object
function body(x,o,h,l,c,w,Y,o2={}){const up=c>=o,k=cl((c-o)/1.2+.5),A1=up?'#2c9763':'#cf4a3a',A2=up?'#1a6a43':'#a23021',t=Y(Math.max(o,c)),b=Y(Math.min(o,c)),H=Math.max(o2.min||10,b-t),ww=o2.ww||Math.max(5,w*.075);
 g.save();g.fillStyle=A2;[[Y(h),(t+b)/2-H/2+1,0],[(t+b)/2+H/2-1,Y(l),1]].forEach(([y1,y2,d])=>{if(y2-y1<=1)return;const rr=Math.min(ww/2,(y2-y1)/2);g.beginPath();g.roundRect(x-ww/2,y1,ww,y2-y1,d?[0,0,rr,rr]:[rr,rr,0,0]);g.fill()});
 if(!o2.flat){g.shadowColor='rgba(60,45,20,.28)';g.shadowBlur=w*.35;g.shadowOffsetY=w*.14}
 const G=g.createLinearGradient(x-w/2,0,x+w/2,0);G.addColorStop(0,A1);G.addColorStop(1,A2);g.fillStyle=G;g.beginPath();g.roundRect(x-w/2,(t+b)/2-H/2,w,H,Math.min(o2.r||18,H/2));g.fill();g.shadowColor='transparent';
 if(H>40&&!o2.flat){g.globalAlpha*=.22;g.fillStyle='#fff';g.beginPath();g.roundRect(x-w/2+w*.09,(t+b)/2-H/2+w*.09,w*.1,H-w*.18,w*.05);g.fill()}g.restore()}
function lead(x1,y,x2,t,a,c,o={}){const k=q(a,.6)*(o.k==null?1:o.k);if(k<=0)return;g.save();g.strokeStyle=c;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x1,y);g.lineTo(mix(x1,x2,k),y);g.stroke();g.restore();A(p(a+.25,.7)*(o.k==null?1:o.k),()=>tx(t,x2+(x2>x1?26:-26),y,o.z||60,{al:x2>x1?'left':'right',c:o.tc||INK,f:o.f}))}
const lerpC=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));

// ---------- two characters: the bulls push up, the bears push down ----------
const INKL='#2a2622';let BLK=0;const nx=i=>Math.max(s(i+1)-.3,e(i)-.02);
function eye(x,y,r,m,lx,ly){g.save();g.strokeStyle=INKL;g.fillStyle=INKL;g.lineWidth=r*.09;g.lineCap=g.lineJoin='round';const w=r*.17,bl=(T*.31+BLK)%1<.035;
 if(m==1){const d=lx;g.beginPath();g.moveTo(x-w*d,y-w*.8);g.lineTo(x+w*.6*d,y);g.lineTo(x-w*d,y+w*.8);g.stroke()}
 else if(m==2){g.beginPath();g.arc(x,y+w*.4,w,Math.PI*1.1,Math.PI*1.9);g.stroke()}
 else if(m==3){g.beginPath();g.moveTo(x-w*.8,y-w*.8);g.lineTo(x+w*.8,y+w*.8);g.moveTo(x+w*.8,y-w*.8);g.lineTo(x-w*.8,y+w*.8);g.stroke()}
 else{g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,w*1.15,bl?w*.12:w*1.3,0,0,7);g.fill();if(!bl){g.fillStyle=INKL;g.beginPath();g.arc(x+w*.25*lx*0+w*.3*(ly?0:1)*0,y+w*.35*(ly||0),w*.68,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+w*.22,y+w*.35*(ly||0)-w*.25,w*.2,0,7);g.fill()}}
 g.restore()}
function face(kind,x,y,r,m=0,o={}){BLK=kind=='bull'?0:.37;const bull=kind=='bull',c1=bull?'#37a870':'#dc5a48',c2=bull?'#237a50':'#ad3a2a',lt=bull?'#d6efdf':'#f8d9d1',ly=o.ly||0;
 g.save();g.translate(x,y);g.rotate(o.tilt||0);g.lineJoin=g.lineCap='round';
 g.save();g.shadowColor='rgba(60,45,20,.25)';g.shadowBlur=r*.35;g.shadowOffsetY=r*.12;
 if(bull){g.fillStyle='#f3e6c8';[-1,1].forEach(d=>{g.beginPath();g.moveTo(d*r*.55,-r*.62);g.quadraticCurveTo(d*r*1.28,-r*.72,d*r*1.12,-r*1.38);g.quadraticCurveTo(d*r*.92,-r*1.02,d*r*.3,-r*.86);g.closePath();g.fill()});
  g.fillStyle=c2;[-1,1].forEach(d=>{g.beginPath();g.ellipse(d*r*1.02,-r*.3,r*.3,r*.16,d*.5,0,7);g.fill()})}
 else{[-1,1].forEach(d=>{g.fillStyle=c2;g.beginPath();g.arc(d*r*.7,-r*.72,r*.33,0,7);g.fill();g.fillStyle=lt;g.beginPath();g.arc(d*r*.7,-r*.7,r*.17,0,7);g.fill()})}
 const G=g.createLinearGradient(-r,-r,r,r);G.addColorStop(0,c1);G.addColorStop(1,c2);g.fillStyle=G;g.beginPath();bull?g.roundRect(-r*.86,-r*.9,r*1.72,r*1.85,r*.8):g.arc(0,0,r,0,7);g.fill();g.restore();
 g.fillStyle=lt;g.beginPath();g.ellipse(0,r*(bull?.48:.4),r*(bull?.66:.5),r*(bull?.4:.38),0,0,7);g.fill();
 g.fillStyle=INKL;if(bull)[-1,1].forEach(d=>{g.beginPath();g.ellipse(d*r*.24,r*.4,r*.08,r*.11,0,0,7);g.fill()});else{g.beginPath();g.ellipse(0,r*.24,r*.17,r*.12,0,0,7);g.fill()}
 g.strokeStyle=INKL;g.lineWidth=r*.075;const my=r*(bull?.68:.52);g.beginPath();if(m==1){g.moveTo(-r*.16,my);g.lineTo(-r*.05,my-r*.06);g.lineTo(r*.05,my);g.lineTo(r*.16,my-r*.06)}else if(m==3)g.arc(0,my+r*.12,r*.16,Math.PI*1.15,Math.PI*1.85);else g.arc(0,my-r*.12,r*(m==2?.22:.17),Math.PI*.15,Math.PI*.85);g.stroke();
 eye(-r*.36,-r*.2,r,m,1,ly);eye(r*.36,-r*.2,r,m,-1,ly);
 if(o.sweat)[[.9,-.55,0],[1.12,-.2,.5]].forEach(([a,b,f])=>{const u=(T*1.1+f)%1;A((1-u)*o.sweat,()=>{g.fillStyle='#7db4dc';const X=r*(a+u*.35),Y=r*(b-u*.35);g.beginPath();g.moveTo(X,Y-r*.16);g.quadraticCurveTo(X+r*.12,Y+r*.04,X,Y+r*.08);g.quadraticCurveTo(X-r*.12,Y+r*.04,X,Y-r*.16);g.fill()})});
 g.restore()}
// price over time: [[time,price],...], eased between points
function px(K,t){if(t<=K[0][0])return K[0][1];for(let i=0;i<K.length-1;i++)if(t<K[i+1][0])return mix(K[i][1],K[i+1][1],io((t-K[i][0])/(K[i+1][0]-K[i][0])));return K[K.length-1][1]}
function match(K,X,vis,o={}){const cur=px(K,T);let h=cur,l=cur;for(let t=K[0][0];t<T;t+=.03){const v=px(K,t);h=Math.max(h,v);l=Math.min(l,v)}const op=K[0][1];h=Math.max(h,op);l=Math.min(l,op);
 const v=(px(K,T+.06)-px(K,T-.06))/.12,mv=Math.abs(v)>1.2,up=v>0,y=PY(cur),sh=mv?Math.sin(T*46)*2.2:Math.sin(T*7)*1.2,R1=72;
 A(vis,()=>{body(X,op,h,l,cur,170,PY,{min:9});
  g.save();g.strokeStyle=INK;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(X-345,y);g.lineTo(X-112,y);g.moveTo(X+112,y);g.lineTo(X+345,y);g.stroke();g.restore();
  const bm=o.bull!=null?o.bull:mv?(up?1:3):0,rm=o.bear!=null?o.bear:mv?(up?3:1):0;
  const hand=(x,yy,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,yy,21,0,7);g.fill()};
  const ub=mv&&up?0:12,ur=mv&&!up?0:12;
  hand(X-300+sh,y+20,'#237a50');hand(X-165+sh,y+20,'#237a50');face('bull',X-232+sh,y+128+ub,R1,bm,{ly:-1,tilt:mv?sh*.012:0,sweat:o.sweat});
  hand(X+300-sh,y-20,'#ad3a2a');hand(X+165-sh,y-20,'#ad3a2a');face('bear',X+232-sh,y-112-ur,R1,rm,{ly:1,tilt:mv?-sh*.012:0,sweat:o.sweat})})}
const vis=(a,b)=>cl((T-a)/.3)*(1-cl((T-b)/.25));
function scenes(){
// 1. a wall of real candles, then fly into one of them
const t0=s(2)-.55,zk=io((T-t0)/1.5),N=BGC.length,FX=Math.round(N*.56),lo=Math.min(...BGC.map(c=>c[2])),hi=Math.max(...BGC.map(c=>c[1])),f0=BGC[FX];
const CX=960,W0=210,SQ=io((T-(s(9)+.45))/1.4),d3=s(3)-.2;
if(T<t0+2.2){const sw=46,Z=mix(.9+.02*T/3,7.6,zk*zk),Y=v=>560-(v-f0[3]*.5-f0[0]*.5)/(hi-lo)*900;
 A(1-cl((T-t0-1.5)/.35),()=>{g.save();g.translate(960,470);g.scale(Z,Z);g.translate(-(FX*sw)*mix(.93,1,zk)-(1-zk)*T*14,-mix(600,560,zk));
  BGC.forEach((c,i)=>{if(i==FX&&T>t0+1.48)return;const kk=ex(cl((T-.1-Math.abs(i-FX)*.012)/.7));if(kk<=0)return;g.save();g.globalAlpha*=kk*(i==FX?1:1-zk*.9)*(i==FX?1:.62);body(i*sw,c[0],c[1],c[2],c[3],30,Y,{flat:1,min:3,r:4,ww:3.4});g.restore()});g.restore()});
 A(cl((T-s(0)-.1)/.6)*(1-cl((T-t0)/.4)),()=>{const G=g.createRadialGradient(960,440,60,960,440,760);G.addColorStop(0,'rgba(248,244,235,.97)');G.addColorStop(.55,'rgba(248,244,235,.88)');G.addColorStop(1,'rgba(248,244,235,0)');g.fillStyle=G;g.fillRect(0,0,1920,960)});
 A(1-cl((T-t0)/.4),()=>{ser('Candles',960,390,200,s(0)+.1);up('Easier than they look',960,560,72,s(1)+.9,{c:MUT})})}
// 2. the hero candle and its diary page
const HX=T<d3?CX:mix(CX,560,io((T-d3)/.9)),o4=io((T-(s(4)-.05))/.6);
if(T>t0+1.48&&T<s(4)+.8)A(1-o4,()=>{const m=io((T-t0-1.5)/.7),yb=v=>470+7.6*(-(v-f0[3]*.5-f0[0]*.5)/(hi-lo)*900),big=[f0[0],f0[1],f0[2],f0[3]].map(yb),me=[100,113,95,109].map(PY),z=big.map((v,i)=>mix(v,me[i],m));body(HX,0,1,2,3,mix(228,W0,m),v=>z[v],{ww:mix(26,W0*.075,m)});
  if(T>d3)card(900,170,720,600,d3+.25,(w,h)=>{tx('Dear diary...',60,100,72,{al:'left',f:'Ser'});hair(60,160,w-120);[['Started at','100'],['Got up to','113'],['Fell to','95'],['Finished at','109']].forEach(([a,b],i)=>{const t=d3+.7+i*.42,y=225+i*98;up(a,60,y,52,t,{al:'left',c:MUT});ser(b,w-60,y,64,t+.1,{al:'right'})})})});
if(T>s(4)&&T<s(5)+.4)A(1-q(s(5)-.15,.4),()=>ser('Five minutes of price',960,400,110,s(4)+.35));
// 3. five minutes of price
if(T>s(4)-.05&&T<s(11)+.2){const X0=300,XW=1060;let u=0;const K=[[s(5),0],[s(6)+.05,0.03],[s(6)+1.5,.36],[s(7)+.2,.42],[s(7)+1.75,.70],[s(8)+.1,.76],[e(8)-.75,1]];for(let i=0;i<K.length-1;i++)if(T>=K[i][0]){const k=io((T-K[i][0])/(K[i+1][0]-K[i][0]));u=mix(K[i][1],K[i+1][1],cl(k))}
 const sx=v=>mix(X0+v*XW,CX,SQ),fr=p(s(4)+.1,1)*(1-SQ);
 A(fr,()=>{for(let i=0;i<=5;i++){const x=X0+i*XW/5;dash(x,150,x,800,'rgba(60,45,20,.13)',2,[3,10]);tx(i==0?'0 min':String(i),x,852,40,{c:MUT})}g.fillStyle='rgba(60,45,20,.10)';g.beginPath();g.roundRect(X0,806,XW,8,4);g.fill();g.fillStyle=GO;g.beginPath();g.roundRect(X0,806,Math.max(8,XW*u),8,4);g.fill()});
 const n=260,pts=[];for(let i=0;i<=n*u;i++){const v=i/n;pts.push([sx(v),PY(pv(v)+wob(v)*(v>.01&&v<.99?1:0))])}
 const pop=1+.07*Math.sin(cl((T-s(10)-.1)/.5)*Math.PI);
 if(SQ>.35)A((SQ-.35)/.5,()=>{g.save();g.translate(CX,PY(104));g.scale(pop,pop);g.translate(-CX,-PY(104));body(CX,100,113,95,109,W0*cl((SQ-.35)/.65),PY);g.restore()});
 A(1-cl((SQ-.72)/.25),()=>{if(pts.length>1){g.save();g.lineJoin=g.lineCap='round';A((1-SQ)*.9,()=>{g.beginPath();g.moveTo(pts[0][0],PY(100));pts.forEach(z=>g.lineTo(z[0],z[1]));g.lineTo(pts[pts.length-1][0],PY(100));g.fillStyle='rgba(31,122,77,.07)';g.fill()});g.strokeStyle=INK;g.lineWidth=8;g.beginPath();pts.forEach((z,i)=>i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1]));g.stroke();g.restore()}
  if(T>s(5)-.1&&SQ<.05){const z=[sx(u),PY(pv(u))],pu=(T*1.1)%1;A((1-pu)*.35,()=>{g.beginPath();g.arc(z[0],z[1],16+pu*34,0,7);g.fillStyle=GO;g.fill()});g.beginPath();g.arc(z[0],z[1],15,0,7);g.fillStyle=GO;g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke()}});
 [[0,100,'Open',e(5)-1.1,INK],[.36,113,'High',s(6)+1.4,MUT],[.70,95,'Low',s(7)+1.65,MUT],[1,109,'Close',e(8)-.75,INK]].forEach(([v,pr,t,at,c])=>{if(T<at)return;const k=q(at,.7),y=PY(pr);A(1-SQ,()=>{dash(sx(v),y,mix(sx(v),1500,k),y,'rgba(60,45,20,.35)',3,[4,10]);dot(sx(v),y,at,c)});
  A(p(at+.15),()=>{const x=mix(1530,1250,SQ),w=tx(t,x,y,62,{al:'left',c,f:'Ser'});A(1-io((T-(s(11)-.5))/.5),()=>tx(String(pr),x+190,y,50,{al:'left',c:MUT}))});A(cl((SQ-.8)/.2),()=>{g.strokeStyle='rgba(60,45,20,.35)';g.lineWidth=3;g.beginPath();g.moveTo(CX+(t=='High'||t=='Low'?14:W0/2+12),y);g.lineTo(1226,y);g.stroke()})})}
// 4. body and wicks
if(T>s(11)-.05&&T<s(13)+.5){const gone=io((T-(s(13)-.25))/.6),kb=q(s(11)+.1,.7)*(1-q(s(12)-.1,.5)),kw=q(s(12)+.1,.7);A(1-gone,()=>{
  [['High',113,14,MUT],['Close',109,W0/2+12,INK],['Open',100,W0/2+12,INK],['Low',95,14,MUT]].forEach(([t,pr,dx,c])=>{const on=(t=='High'||t=='Low')?1-kb*.72:1-kw*.72;A(on,()=>{g.strokeStyle='rgba(60,45,20,.35)';g.lineWidth=3;g.beginPath();g.moveTo(CX+dx,PY(pr));g.lineTo(1226,PY(pr));g.stroke();tx(t,1250,PY(pr),62,{al:'left',c,f:'Ser'})})});
  const br=(y1,y2,k,t)=>{if(k<=0)return;const m=(y1+y2)/2,h=(y2-y1)/2*k;g.save();g.strokeStyle='#c9a21a';g.lineWidth=9;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(800,m-h);g.lineTo(770,m-h);g.lineTo(770,m+h);g.lineTo(800,m+h);g.stroke();g.restore();A(k,()=>tx(t,735,m,t=='Wick'?72:96,{al:'right',f:'Ser'}))};
  br(PY(109),PY(100),kb,'Body');br(PY(113)+4,PY(109)-10,kw,'Wick');br(PY(100)+10,PY(95)-4,kw,'Wick')});
 if(T<s(13)-.05){body(CX,100,113,95,109,W0*(1+.05*Math.sin(cl((T-s(11)-.1)/.7)*3.14)),PY);if(kw>0){g.save();g.globalAlpha*=kw;g.fillStyle='#c9a21a';[[113,109],[100,95]].forEach(([a,b])=>{g.beginPath();g.roundRect(CX-11,PY(a),22,PY(b)-PY(a),11);g.fill()});g.restore()}}}
// 5. green and red
const g5=s(13)-.05,o5=io((T-(s(15)-.35))/.6);
if(T>=g5&&T<s(15)+.4)A(1-o5,()=>{const k=io((T-g5)/.9),xg=mix(CX,620,k),k2=p(s(14)-.1,1),xr=mix(1500,1300,k2);body(xg,100,113,95,109,W0,PY);A(k2,()=>body(xr,109,113,95,100,W0,PY));
 const ar=(x,y1,y2,c,a)=>{const k=q(a,.7);if(k<=0)return;const Y=mix(y1,y2,k),d=y2<y1?1:-1;g.save();g.strokeStyle=c;g.lineWidth=10;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x,y1);g.lineTo(x,Y);g.moveTo(x-22,Y+24*d);g.lineTo(x,Y);g.lineTo(x+22,Y+24*d);g.stroke();g.restore()};
 ar(430,PY(100),PY(109),GR,s(13)+.7);ar(1490,PY(109),PY(100),RE,s(14)+.4);ser('Finished higher',620,850,72,s(13)+.8,{c:GR});ser('Finished lower',1300,850,72,s(14)+.4,{c:RE})});
// 6. the pushing match
const word=(i,a,b,t2,c)=>{const en=nx(i);if(T<s(i)-.05||T>en+.4)return;A(1-q(en,.35),()=>{ser(a,1120,400,128,s(i)+.05,{al:'left'});up(b,1120,535,66,s(i)+t2,{al:'left',c})})};
const L16=e(16)-s(16),L19=e(19)-s(19);
if(T>s(15)-.1&&T<s(17)+.3){match([[s(15),103],[s(16)+.1,103.4],[s(16)+L16*.42,109],[s(16)+L16*.55,109],[e(16),98]],600,vis(s(15)-.05,nx(16)));A(1-q(nx(16),.3),()=>{ser('A pushing match',1120,300,88,s(15)+.35,{al:'left'});ser('Bulls push up',1120,450,84,s(16)+.2,{al:'left',c:GR});ser('Bears push down',1120,560,84,s(16)+L16*.52,{al:'left',c:RE})})}
if(T>s(17)-.1&&T<s(18)+.3){match([[s(17)-.1,97],[s(17)+1.1,111],[s(17)+1.15,111]],600,vis(s(17)-.05,nx(17)),T>s(17)+1.1?{bull:2,bear:3}:{});word(17,'Big body','One side won',1,GR)}
if(T>s(18)-.1&&T<s(19)+.3){const a=s(18),d=(e(18)-a)/7;match([[a,104],[a+d,108.5],[a+2*d,99.5],[a+3*d,107.5],[a+4*d,100.5],[a+5*d,106.5],[a+6*d,102.5],[a+7*d,104.3]],600,vis(a-.05,nx(18)),{bull:1,bear:1,sweat:cl((T-a-1.2)/.6)});word(18,'Tiny body','Nobody won',1.1,MUT)}
if(T>s(19)-.1&&T<s(20)+.3){const a=s(19);match([[a,103.5],[a+L19*.12,103.5],[a+L19*.46,111.5],[a+L19*.6,111.5],[e(19)-.25,102.4]],600,vis(a-.05,s(20)-.35),T>e(19)-.2?{bull:3,bear:2}:{});word(19,'Long wick','Got pushed back',L19*.62,RE)}
// 7. quiz
if(T>s(20)-.1&&T<s(22)+.3)A(vis(s(20)-.05,s(22)-.4),()=>{const a=s(21),d=e(21)-a,rep=T>a+d*.2,X=600;
 if(!rep)body(X,106,109,94,108,170,PY,{min:9});else match([[a+d*.2,106],[a+d*.62,94],[a+d*.68,94],[a+d*.9,109],[a+d*.97,108]],X,1,T>a+d*.84?{bull:2,bear:3}:{});
 ser('Who won this one?',1420,170,92,s(20)+.5);
 [['bull','Bulls',GR,1230],['bear','Bears',RE,1610]].forEach(([k,t,c,x],i)=>{const win=i==0?p(a,.6):0,fade=i==1?p(a,.5):0;A(1-fade*.7,()=>card(x-165,290,330,370,s(20)+.75+i*.15,(w,h)=>{face(k,w/2,165,82,win>.3?2:0);tx(t,w/2,308,60,{f:'Ser',c})},{ring:win,z:1+win*.05}))});
 const qd=cl((T-e(20)-.1)/(s(21)-e(20)-.15));A(cl((T-e(20))/.2)*(1-p(a-.15,.3)),()=>{g.save();g.lineWidth=14;g.lineCap='round';g.strokeStyle='rgba(60,45,20,.12)';g.beginPath();g.arc(1420,765,52,0,7);g.stroke();g.strokeStyle='#d9b02a';g.beginPath();g.arc(1420,765,52,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-qd)+.001);g.stroke();g.restore();tx(String(Math.max(1,Math.ceil(3*(1-qd)))),1420,765,54)})});
// 8. the real chart
if(T>s(22)-.15&&T<e(L)+.55){const n=RAW.length,J=JW,lo=Math.min(...RAW.map(c=>c[2])),hi=Math.max(...RAW.map(c=>c[1])),x0=150,ww=1620,sw=ww/n,Y=v=>795-(v-lo)/(hi-lo)*600,X=i=>x0+sw*(i+.5),L24=e(24)-s(24);
 const q1=(T-s(23)+.3)/(s(24)-s(23)+.1),q2=(T-s(24)-.05)/(L24*.95),q3=(T-s(25)-.1)/(e(25)-s(25)+.5);let sh=q1<0?mix(0,4,io((T-s(22)-.2)/1.3)):q2<0?mix(4,J,cl(q1)):q3<0?J:mix(J+1,n,cl(q3));
 const foc=io((T-s(24)+.1)/.9)*(1-io((T-s(25)+.05)/.9)),one=io((T-s(26))/.7)*(1-io((T-s(27)+.05)/.8)),z=1+foc*.55+one*.55,out=io((T-e(L)-.05)/.5);
 A(p(s(22)-.1,.8)*(1-out),()=>{const F=cl(foc+one),fx=mix(960,X(J),F),fy=mix(480,Y(RAW[J][1])+90,F);
  g.save();g.translate(960,mix(480,430,F));g.scale(z,z);g.translate(-fx,-fy);
  for(let i=0;i<=4;i++){g.fillStyle='rgba(60,45,20,.07)';g.fillRect(x0-400,195+i*150,ww+800,2)}
  let tip=null;RAW.forEach((c,i)=>{const k=i==J&&q3<0?(q2<0?0:1):cl(sh-i);if(k<=0)return;let v=[c[0],mix(c[0],c[1],k),mix(c[0],c[2],k),mix(c[0],c[3],k)];
   if(i==J&&q3<0){const m=cl(q2),u=io(m/.45),dn=io((m-.55)/.4),cur=m<.5?mix(c[0],c[1],u):mix(c[1],c[3],dn);v=[c[0],Math.max(c[0],mix(c[0],c[1],u)),Math.min(c[0],mix(c[0],c[2],dn)),cur]}
   tip=[X(i),v];g.save();g.globalAlpha*=i==J?1:1-one*.8;body(X(i),v[0],v[1],v[2],v[3],sw*.66,Y,{flat:1,min:4,r:6,ww:Math.max(4,sw*.09)});g.restore()});
  // the bull or the bear rides along at the newest candle
  if(tip&&T>s(23)-.2&&T<s(26)+.2){const dn=T>s(25)-.1||(T>s(24)+L24*.55),bv=p(s(23)-.1,.6)*(1-q(s(24)+L24*.5,.25)),rv=p(s(24)+L24*.52,.35)*(1-q(e(25)+.1,.4)),bx=tip[0]+(q2>=0?sw*1.25:sw*.95),R2=mix(46,36,cl(foc));
   A(bv,()=>face('bull',bx,Y(Math.min(tip[1][0],tip[1][3]))+18,R2,q2>=0?1:2,{ly:-1}));A(rv,()=>face('bear',bx,Y(Math.max(tip[1][0],tip[1][3]))-34,R2,q3>=0?2:1,{ly:1}))}
  g.restore()});
 const H=(t,i,at,c,en)=>A((1-out)*(1-q((en||s(i+1))-.25,.35)),()=>ser(t,960,110,92,at,{c}));
 A((1-out)*p(s(22)+.1)*(1-q(s(23)-.2,.4)),()=>tx('Nasdaq futures, 5-minute candles',960,110,54,{c:MUT}));
 H('Bulls cruising',23,s(23)+.05,GR);H('Shoved all the way back',24,s(24)+L24*.6,INK);H('Bears take over',25,s(25)+.5,RE);H('A clue, not a promise',26,s(26)+.4,INK);H('Read the ones around it',27,s(27)+.3,INK);
 A(1-out,()=>{ser('One candle is a word.',520,110,66,s(28)+.1);ser('The chart is the sentence.',1350,110,66,s(28)+(e(28)-s(28))*.5)})}
// 9. the bottom line, then the logo
const a9=e(L)+.6;
if(T>a9-.1&&T<a9+4)A(1-q(a9+3.4,.4),()=>{ser('The bottom line',960,190,120,a9);[['Body','who won'],['Wicks','who got pushed back'],['One candle','a clue, not a promise']].forEach(([b,t],i)=>card(360,330+i*165,1200,140,a9+.35+i*.3,(w,h)=>{g.save();g.strokeStyle=GR;g.lineWidth=11;g.lineCap=g.lineJoin='round';const k=q(a9+.7+i*.3,.4);g.beginPath();g.moveTo(52,72);if(k>0)g.lineTo(52+22*cl(k*2),72+22*cl(k*2));if(k>.5)g.lineTo(74+42*(k*2-1),94-50*(k*2-1));g.stroke();g.restore();tx(b,160,h/2,62,{al:'left',f:'Ser'});tx(t,w-60,h/2,54,{al:'right',c:MUT})}))});
if(T>a9+3.5){const t=a9+3.6,k=p(t,1.2);A(k*1.5,()=>{const z=210*mix(.88,1,k);g.beginPath();g.arc(960,360,z*.475,0,7);g.clip();g.drawImage(logo,960-z/2,360-z/2,z,z)});ser('Next: how the market moves',960,580,92,t+.25);A(p(t+.6),()=>tx('bxtrades.com/learn',960,710,56,{c:MUT}))}
}
