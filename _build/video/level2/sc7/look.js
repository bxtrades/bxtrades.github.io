const UP=cand([[0,100],[.12,107],[.2,104],[.36,114],[.44,110],[.6,122],[.68,117.5],[.84,129],[.9,125],[1,131]],34,7,.9);
const BG=cand([[0,100],[.1,109],[.16,105],[.3,120],[.37,115],[.52,132],[.58,126],[.72,146],[.80,134],[.88,150],[1,164]],70,21,1.3);
function scenes(){
// 0 cockpit
show(0,1,()=>{const k0=a(0,1)-.1;card(260,110,1400,760,a(0)-.1,(w,h)=>{ch(UP,{x:330,y:190,w:740,h:400,lo:97,hi:134,pg:p(a(0)+.2,2.2)});
 for(let i=0;i<46;i++){const t=k0+i*.055,k=p(t,.5);if(k<=0)continue;const side=i%4,j=(i>>2);let x,y;if(side==0){x=80+(j%2)*110;y=80+Math.floor(j/2)*112}else if(side==1){x=w-190+(j%2)*110;y=80+Math.floor(j/2)*112}else if(side==2){x=330+j*68;y=90}else{x=330+j*68;y=h-85}
  A(k,()=>{const c=['#c9a21a','#2c9763','#cf4a3a','#4a83b0','#8a6fb0'][i%5],bl=.55+.45*Math.sin(T*6+i*2);g.translate(x,y);g.scale(k,k);if(i%3==0){g.strokeStyle='rgba(60,45,20,.35)';g.lineWidth=6;g.beginPath();g.arc(0,0,28,0,7);g.stroke();seg(0,0,20*Math.cos(T*2+i),20*Math.sin(T*2+i),c,6)}else if(i%3==1){box(-27,-19,54,38,12,c);g.globalAlpha*=bl;box(-18,-10,36,20,7,'rgba(255,255,255,.55)')}else tx((R(i)*900+100).toFixed(1),0,0,28,{c:MUT})})}});
 A(p(k0+.6),()=>face('bull',300,800,112,3,{tilt:.05*Math.sin(T*5)}));bubWait(0)});
function bubWait(){bub('Umm...',470,640,at(0,1,.55),{d:-1})}
// 1 three things
show(1,2,()=>{ser('Just three things',960,250,130,a(1)+.05);[['1','The price',GR],['2','The time','#3f7fb0'],['3','Now','#b98f12']].forEach(([n,t,c],i)=>card(330+i*430,420,400,330,at(1,0,.45)+i*.18,(w,h)=>{g.fillStyle=c;g.beginPath();g.arc(w/2,115,62,0,7);g.fill();tx(n,w/2,115,72,{f:'Ser',c:'#fff'});tx(t,w/2,250,62,{f:'Ser'})}))});
// 2-4 one chart
show(2,5,()=>{const gp=p(a(2)-.1,2.4),x=430,y=170,w=900,h=560,o=ch(UP,{x,y,w,h,lo:97,hi:134,pg:gp});
 const kp=q(a(2)+.5,.8),kt=q(a(3)+.5,.9),kn=q(a(4)+.5,.7),fp=T<a(3)-.2?1:.35,ft=T<a(4)-.2?1:.35;
 A(kp*fp,()=>{arrow(x-45,y+h,x-45,y-20,kp,GR,13);[100,110,120,130].forEach((v,i)=>up(String(v),x-85,o.Y(v),50,a(2)+.7+i*.15,{al:'right',c:MUT}))});
 if(T<a(3)-.1&&T>a(2,1)-.2){const u=.5+.5*Math.sin((T-a(2,1))*2.2-1.5),v=mix(101,130,u);dash(x-45,o.Y(v),x+w,o.Y(v),'#c9a21a',5);A(1,()=>{g.save();pill(String(Math.round(v)),x+w+90,o.Y(v),a(2,1)-.2,'#b98f12',{z:52});g.restore()})}
 A(kt*ft,()=>{arrow(x-20,y+h+50,x+w+20,y+h+50,kt,'#3f7fb0',13);['9:00','10:00','11:00','12:00'].forEach((t,i)=>up(t,x+90+i*240,y+h+110,46,a(3)+.7+i*.15,{c:MUT}))});
 if(T>a(3,1)-.2&&T<a(4)-.1){const u=cl((T-a(3,1)+.1)/(b(3)-a(3,1)+.4)),i=Math.min(33,Math.floor(u*33));A(p(a(3,1)-.2),()=>face('bull',o.X(i),o.Y(UP[i][2])+90+hop(1.6),58,2))}
 if(kn>0){const nx0=x+w+12;dash(nx0,y-40,nx0,y+h+20,'#b98f12',6);pill('Now',nx0,y-75,a(4)+.5,'#b98f12',{z:50});A(q(a(4,1)-.1,.6)*(1-q(a(4,2)-.2,.3)),()=>{box(nx0+22,y,400,h,30,'rgba(60,45,20,.07)');tx('?',nx0+222,y+h/2,260,{f:'Ser',c:'rgba(60,45,20,.28)'})})}
 if(T>a(4,2)-.25){face('bear',1610,650,115,Math.sin(T*9)>0?0:2,{tilt:.05*Math.sin(T*9)});bub('Trust me bro!',1580,440,a(4,2)-.1,{z:54,d:.2});strike(1580,440,330,at(4,2,.75))}
 H('Price goes up the side',880,75,80,a(2)+.2,a(3)-.4,{c:GR});H('Time goes left to right',880,75,80,a(3)+.2,a(4)-.4,{c:'#3f7fb0'})});
// 5 door
show(5,6,()=>{const n=7,one=T<at(5,1,.45);g.save();g.shadowColor='rgba(60,45,20,.25)';g.shadowBlur=60;g.shadowOffsetY=20;box(300,90,560,790,14,'#d9b98a');g.restore();g.strokeStyle='rgba(90,60,20,.25)';g.lineWidth=6;g.strokeRect(350,140,460,300);g.strokeRect(350,490,460,340);g.fillStyle='#b98f12';g.beginPath();g.arc(815,470,20,0,7);g.fill();
 const Hs=[800,730,672,590,540,430,330];Hs.forEach((yy,i)=>{const t=i==3?a(5)+.5:at(5,1,.45)+(i>3?i-1:i)*.16;if(T<t)return;seg(400,yy,600,yy,INK,7,q(t,.4));A(p(t+.1),()=>tx('Age '+(i+4),640,yy,40,{al:'left'}))});
 A(p(a(5)+.2),()=>face('bull',1010,740+hop(1,8),95,one?0:2));
 H('One mark: no idea',1370,330,84,a(5,1),at(5,1,.42),{c:MUT});H('All of them: a story',1370,250,84,at(5,1,.5),1e9);
 const P=Hs.map((yy,i)=>[1160+i*75,mix(620,380,(800-yy)/470)]);const tt=zig(P,q(at(5,1,.6),1.3),GR,11);if(T>at(5,1,.6))P.forEach((z,i)=>dot(z[0],z[1],at(5,1,.6)+i*.17,GR))});
// 6-8 is it crashing, zoom out
show(6,9,()=>{const z=io((T-a(7,0)-(b(7,0)-a(7,0))*.45)/1.7),n=BG.length,sel=[51,56],vw=mix(7,n,z),c0=mix(50.4,0,z),lo=mix(132,96,z),hi=mix(147.5,168,z),x=mix(130,170,z),w=mix(760,1580,z),y=190,h=600,sw=w/vw,Y=yv(y,h,lo,hi);
 g.save();g.beginPath();g.rect(x-40,60,w+80,860);g.clip();BG.forEach((c,i)=>{const X=x+(i-c0+.5)*sw;if(X<x-sw||X>x+w+sw)return;A(p(a(6)-.1+Math.max(0,(i-50))*.1,.5),()=>body(X,c[0],c[1],c[2],c[3],sw*.66,Y,{flat:1,min:4,r:Math.min(12,sw*.16),ww:Math.max(3,sw*.1)}))});g.restore();
 const X=i=>x+(i-c0+.5)*sw;
 if(z>.02)A(z,()=>{g.strokeStyle='#c9a21a';g.lineWidth=7;g.beginPath();g.roundRect(X(50)-10,Y(149),X(57)-X(50)+20,Y(131)-Y(149),18);g.stroke()});
 A(1-q(a(7)+.6,.4),()=>quiz(6,'Is it crashing?',[['Yes',RE,(x,y,w)=>face('bear',x,y,78,w>.3?2:0)],['No',GR,(x,y,w)=>face('bull',x,y,78,w>.3?2:0)]],1));
 if(T>a(7,1)-.2){A(p(a(7,1)),()=>tx('That scary drop',X(53)-40,Y(149)-45,48,{c:'#8a6c0c'}));const st=q(at(7,1,.55),1.4);const pp=[[0,100],[10,100],[10,110],[24,110],[24,122],[38,122],[38,136],[54,136],[54,150],[69,150]].map(([i,v])=>[X(i),Y(v)+125]);const t=zig(pp,st,GR,9);if(st>0)face('bull',t[0]-10,t[1]-62+hop(2,10),48,2)}
 H('One tiny dip',560,130,100,a(7,1),a(8)-.3);H('Zoom out first',560,130,120,a(8),1e9,{c:GR})});
bottom(9,[['Price','up the side'],['Time','along the bottom'],['Now','on the right']],D.next,[a(9)+.1,at(9,0,.36),at(9,0,.7)])}
