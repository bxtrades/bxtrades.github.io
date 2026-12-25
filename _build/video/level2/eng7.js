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

const I=(p,l=0)=>D.base[p]+l,a=(p,l=0)=>C[I(p,l)].s,b=(p,l)=>C[l==null?(p+1<D.base.length?D.base[p+1]:C.length)-1:I(p,l)].e,at=(p,l,f)=>mix(a(p,l),b(p,l),f);
const NP=D.base.length;
const show=(p0,p1,f,o={})=>A(vis(a(p0)-(o.in||.15),(p1>=NP?1e9:a(p1)-.4)),f);
const H=(t,x,y,z,s0,e0,o={})=>{if(T<s0-.05||T>e0+.3)return;A(1-q(e0-.05,.3),()=>ser(t,x,y,z,s0,o))};
const yv=(y,h,lo,hi)=>v=>y+h-(v-lo)/(hi-lo)*h;
function ch(cs,o){const n=cs.length,sw=o.w/n,Y=yv(o.y,o.h,o.lo,o.hi),X=i=>o.x+sw*(i+.5),pg=o.pg==null?n:o.pg*n;
 if(o.grid!==0)for(let i=0;i<=4;i++){g.fillStyle='rgba(60,45,20,.07)';g.fillRect(o.x-20,o.y+i*o.h/4,o.w+40,2)}
 let tip=null;cs.forEach((c,i)=>{const k=cl(pg-i);if(k<=0)return;const m=ex(k),v=[c[0],mix(c[0],c[1],m),mix(c[0],c[2],m),mix(c[0],c[3],m)];tip=[X(i),Y(v[3])];g.save();g.globalAlpha*=o.dim?o.dim(i):1;body(X(i),v[0],v[1],v[2],v[3],sw*.66,Y,{flat:1,min:5,r:Math.min(8,sw*.16),ww:Math.max(4,sw*.1)});g.restore()});return{X,Y,sw,tip}}
function zig(P,k,c=INK,w=10){let L=[],S=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(d);S+=d}let r=S*cl(k),t=P[0];if(k<=0)return t;g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...P[0]);for(let i=0;i<L.length&&r>0;i++){const f=Math.min(1,r/L[i]);t=[mix(P[i][0],P[i+1][0],f),mix(P[i][1],P[i+1][1],f)];g.lineTo(...t);r-=L[i]}g.stroke();g.restore();return t}
const zAt=(P,j)=>{let S=0,u=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);S+=d;if(i<=j)u+=d}return u/S};
function arrow(x1,y1,x2,y2,k,c=INK,w=12){if(k<=0)return;k=cl(k);const X=mix(x1,x2,k),Y=mix(y1,y2,k),d=Math.atan2(y2-y1,x2-x1),h=w*2.6;g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(X,Y);g.moveTo(X-h*Math.cos(d-.65),Y-h*Math.sin(d-.65));g.lineTo(X,Y);g.lineTo(X-h*Math.cos(d+.65),Y-h*Math.sin(d+.65));g.stroke();g.restore()}
function bub(t,x,y,s0,o={}){const k=p(s0,.6);A(k*1.6,()=>{const z=o.z||50;font({},z);const w=g.measureText(t).width+z*1.5,h=z*2;g.translate(x,y);g.scale(mix(.7,1,k),mix(.7,1,k));g.save();g.shadowColor='rgba(60,45,20,.2)';g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle=o.bg||CARD;const d=o.d||0;g.beginPath();g.moveTo(d*w*.3-26,h/2-4);g.lineTo(d*w*.3+(d*-14),h/2+44);g.lineTo(d*w*.3+26,h/2-4);g.closePath();g.fill();g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.42);g.fill();g.restore();tx(t,0,0,z,{c:o.c||INK})})}
function tick(x,y,z,k,c=GR,w=12){if(k<=0)return;g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-z*.5,y);const u=cl(k*2),v=cl(k*2-1);g.lineTo(x-z*.5+z*.35*u,y+z*.35*u);if(v>0)g.lineTo(x-z*.15+z*.65*v,y+z*.35-z*.8*v);g.stroke();g.restore()}
function crossX(x,y,z,k,c=RE,w=14){if(k<=0)return;g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();const u=cl(k*2),v=cl(k*2-1);g.moveTo(x-z/2,y-z/2);g.lineTo(x-z/2+z*u,y-z/2+z*u);if(v>0){g.moveTo(x+z/2,y-z/2);g.lineTo(x+z/2-z*v,y-z/2+z*v)}g.stroke();g.restore()}
function zone(x,w,y,h,c,k,al=.18){if(k<=0)return;A(1,()=>{g.fillStyle=c;g.globalAlpha*=al;g.beginPath();g.roundRect(x,y-h/2,w*cl(k),h,14);g.fill()})}
const seg=(x1,y1,x2,y2,c,w,k=1)=>{if(k<=0)return;g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(mix(x1,x2,cl(k)),mix(y1,y2,cl(k)));g.stroke();g.restore()};
// three seconds to think, then the right card pops
function quiz(P,title,opts,right,o={}){const cx=o.cx||1420,an=a(P+1),n=opts.length,w=o.w||(n>2?250:320),gp=30,h=o.h||330,y=o.y||300,x0=cx-(n*w+(n-1)*gp)/2;if(title)ser(title,o.tx||cx,o.ty||175,o.tz||84,a(P)+.3);
 opts.forEach(([t,c,f],i)=>{const win=i==right?p(an,.6):0,fd=i!=right?p(an,.5):0;A(1-fd*.7,()=>card(x0+i*(w+gp),y,w,h,b(P)-.35+i*.14,(W,Hh)=>{if(f)f(W/2,Hh*.42,win,W,Hh);if(t)tx(t,W/2,o.lab||Hh*.84,o.z||54,{f:'Ser',c})},{ring:win,z:1+win*.05}))});
 const qd=cl((T-b(P)-.1)/(an-b(P)-.25)),qx=o.qx||cx,qy=o.qy||y+h+115;A(cl((T-b(P))/.2)*(1-p(an-.15,.3)),()=>{g.save();g.lineWidth=14;g.lineCap='round';g.strokeStyle='rgba(60,45,20,.12)';g.beginPath();g.arc(qx,qy,52,0,7);g.stroke();g.strokeStyle='#d9b02a';g.beginPath();g.arc(qx,qy,52,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-qd)+.001);g.stroke();g.restore();tx(String(Math.max(1,Math.ceil(3*(1-qd)))),qx,qy,54)})}
// the bottom line, said out loud, then the logo
function bottom(P,rows,next,ts){const end=b(P)+1.1;A(cl((T-a(P)+.15)/.3)*(1-q(end,.4)),()=>{ser('The bottom line',960,190,120,a(P)-.05);rows.forEach(([x,t],i)=>{const t0=ts&&ts[i]||a(P)+.3+i*.5;card(360,330+i*165,1200,140,t0,(w,h)=>{tick(84,h/2,46,q(t0+.35,.4),GR,11);tx(x,160,h/2,62,{al:'left',f:'Ser'});tx(t,w-60,h/2,52,{al:'right',c:MUT})})})});
 if(T>end+.1){const t=end+.25,k=p(t,1.2);A(k*1.5,()=>{const z=210*mix(.88,1,k);g.beginPath();g.arc(960,360,z*.475,0,7);g.clip();g.drawImage(logo,960-z/2,360-z/2,z,z)});ser('Next: '+next,960,580,92,t+.25);A(p(t+.6),()=>tx('bxtrades.com/learn',960,710,56,{c:MUT}))}}
const hop=(f=1,h=14)=>-Math.abs(Math.sin(T*f*3.2))*h;
