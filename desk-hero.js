// BXTrades desk hero: three.js monitors with live HTML screens mapped onto them.
// Needs three.js r128 loaded first. Styles in desk-hero.css, markup in index.html (#bx-desk).
{
const stage=document.getElementById('bx-desk'),loading=document.getElementById('bxd-loading');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};

// ---------- tabs ----------
document.querySelectorAll('#bx-desk [role=tablist]').forEach(list=>{
  const tabs=[...list.querySelectorAll('.tab')];
  tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(o=>{o.setAttribute('aria-selected',o===t);const p=document.getElementById(o.dataset.pane);p.classList.toggle('on',o===t);if(p.style.display!==undefined&&p.id!=='bxd-pChart'&&p.id!=='bxd-pTools'&&p.id!=='bxd-pJournal'&&p.id!=='bxd-pToday'&&p.id!=='bxd-pRecap')p.style.display=o===t?(p.id==='bxd-pFeed'?'grid':'block'):'none'});drawChart()}));
});
document.getElementById('bxd-pClash').style.display='none';

// ---------- NY open countdown (14:30 UK weekdays; clock-change weeks can shift it) ----------
const cd=document.getElementById('bxd-cd');
function count(){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',weekday:'short',hour12:false}).formatToParts(new Date());
  const get=t=>parts.find(q=>q.type===t).value,days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let di=days.indexOf(get('weekday')),mins=(+get('hour')%24)*60+(+get('minute')),target=870,add=0;
  if(mins>=target||di>4){add=1;di=(di+1)%7;while(di>4){add++;di=(di+1)%7}}
  const diff=add*1440+target-mins,H=Math.floor(diff/60),m=diff%60;
  cd.textContent=H>=24?Math.floor(H/24)+'d '+(H%24)+'h':H+'h '+String(m).padStart(2,'0')+'m';
}
if(cd){count();setInterval(count,30000);}

// ---------- chart replay (left screen) ----------
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const N=60,bars=[];{let p=21440;for(let i=0;i<N;i++){let d=(rnd()-.5)*9;if(i>24&&i<34)d-=2.2;if(i>=34)d+=3.1;const o=p,c=p+d;bars.push({o,h:Math.max(o,c)+rnd()*4,l:Math.min(o,c)-rnd()*4,c});p=c}}
const E=bars[34].o,S=E-12,TG=E+24;let shown=1;
const cv=document.getElementById('bxd-cv'),g=cv.getContext('2d'),pxEl=document.getElementById('bxd-px');
function drawChart(){
  const W=1280,H=552,ink='#1d1c1a',mu='#8a8375',ru='#ece6da',up='#1f7a4d',dn='#b5392b';
  g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
  const vis=bars.slice(0,shown),last=vis[vis.length-1];
  pxEl.textContent=last.c.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});pxEl.style.color=last.c>=last.o?up:dn;
  const top=30,bot=H-40,R=170,lo=Math.min(...bars.map(b=>b.l),S)-4,hi=Math.max(...bars.map(b=>b.h),TG)+4,y=v=>top+(hi-v)/(hi-lo)*(bot-top),bw=(W-R-20)/N;
  g.font='26px "IBM Plex Mono",monospace';g.textAlign='left';
  for(let i=0;i<5;i++){const v=lo+(hi-lo)*i/4,yy=Math.round(y(v));g.fillStyle=ru;g.fillRect(0,yy,W-R,1.5);g.fillStyle=mu;g.fillText(v.toFixed(2),W-R+16,yy+9)}
  g.fillStyle=mu;g.fillText('NQ · 1m · replay',20,H-12);
  if(shown>34){const x0=10+34*bw;g.globalAlpha=.16;g.fillStyle=up;g.fillRect(x0,y(TG),W-R-x0,y(E)-y(TG));g.fillStyle=dn;g.fillRect(x0,y(E),W-R-x0,y(S)-y(E));g.globalAlpha=1;g.lineWidth=3;
    [[E,ink,'Entry'],[S,dn,'Stop'],[TG,up,'Target']].forEach(([v,c,l])=>{g.strokeStyle=c;g.setLineDash([12,10]);g.beginPath();g.moveTo(x0,y(v));g.lineTo(W-R,y(v));g.stroke();g.setLineDash([]);g.fillStyle=c;g.textAlign='right';g.fillText(l,W-R-12,y(v)-12);g.textAlign='left'})}
  g.lineWidth=3;vis.forEach((b,i)=>{const u=b.c>=b.o,x=10+i*bw+bw/2;g.strokeStyle=g.fillStyle=u?up:dn;g.beginPath();g.moveTo(x,y(b.h));g.lineTo(x,y(b.l));g.stroke();g.fillRect(x-bw*.33,y(Math.max(b.o,b.c)),bw*.66,Math.max(3,Math.abs(y(b.o)-y(b.c))))});
  if(vis.some((b,i)=>i>34&&b.h>=TG)){g.fillStyle='#f6d64a';g.fillRect(W-R-330,24,290,58);g.strokeStyle='#1d1c1a';g.lineWidth=3;g.strokeRect(W-R-330,24,290,58);g.fillStyle='#1d1c1a';g.font='600 28px "IBM Plex Mono",monospace';g.fillText('Target hit +2R',W-R-310,63)}
}

// ---------- chat (right screen) ----------
const M=[
 {n:'Bull Run',c:'#e3c23a',a:'BR',bot:1,t:"Today's Daily Charge is live: 7 questions, same for everyone. Beat the bears 🐂"},
 {n:'BX',c:'#4fbf8a',a:'BX',t:"NY open in 10. Watching yesterday's high for a retest."},
 {n:'Welcome',c:'#9db5e0',a:'W',bot:1,t:'A new trader just joined the floor. Say hi 👋'},
 {n:'BX',c:'#4fbf8a',a:'BX',t:'Long the retest, stop under the wick. 2R target.'},
 {n:'BX',c:'#4fbf8a',a:'BX',t:'Target hit. Journaled it, rules kept ✅'}
];
const box=document.getElementById('bxd-msgs');let mi=0;
const esc=s=>s.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const hm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function addMsg(){
  if(mi>=M.length){box.innerHTML='';mi=0}
  const m=M[mi++],el=document.createElement('div');el.className='m';
  el.innerHTML=`<div class="av" style="background:${m.c}">${esc(m.a)}</div><div><div class="who">${esc(m.n)}${m.bot?'<span class="bot">BOT</span>':''}<i>${hm()}</i></div><div class="txt">${esc(m.t)}</div>${m.poll?'<div class="poll"><div class="pr"><span>Up</span><div><i style="background:#1f7a4d"></i></div><span>64%</span></div><div class="pr"><span>Down</span><div><i style="background:#b5392b"></i></div><span>36%</span></div></div>':''}</div>`;
  box.appendChild(el);
  if(m.poll)setTimeout(()=>{const b=el.querySelectorAll('.pr i');b[0].style.width='64%';b[1].style.width='36%'},300);
  while(box.children.length>2)box.firstElementChild.remove();
}

// ---------- 3D desk ----------
if(!window.THREE){}else{
const T=THREE;let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){}
if(renderer){
loading.remove();document.body.classList.add('desk-ok');
renderer.setClearColor(0x000000,0);
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
stage.prepend(renderer.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,0.05,20);

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.userData={c,x,draw};return t}
function redraw(t){const {c,x,draw}=t.userData;draw(x,c.width,c.height);t.needsUpdate=true}
const wood=canvasTex(2048,1024,(x,w,h)=>{const dk=isDark();seed=5;const b=x.createLinearGradient(0,0,w,0);
  if(dk){b.addColorStop(0,'#4b3322');b.addColorStop(.5,'#5c3f29');b.addColorStop(1,'#46301f')}else{b.addColorStop(0,'#a87a4e');b.addColorStop(.5,'#b98d61');b.addColorStop(1,'#a2744a')}
  x.fillStyle=b;x.fillRect(0,0,w,h);
  for(let i=0;i<520;i++){const y=rnd()*h,a=rnd()*.16+.03,amp=rnd()*6,f=rnd()*.01+.002,ph=rnd()*6;x.strokeStyle=rnd()<.5?`rgba(60,35,15,${a})`:`rgba(255,240,215,${a*.7})`;x.lineWidth=rnd()*2.2+.4;x.beginPath();for(let X=0;X<=w;X+=16){const Y=y+Math.sin(X*f+ph)*amp+Math.sin(X*f*3.1)*amp*.3;X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}
  for(let p=1;p<5;p++){x.fillStyle='rgba(40,22,10,.22)';x.fillRect(0,p*h/5-1,w,2)}});
wood.wrapS=wood.wrapT=T.RepeatWrapping;
const mugTex=canvasTex(512,256,(x,W,H)=>{x.fillStyle='#f4efe6';x.fillRect(0,0,W,H);x.fillStyle='#1d1c1a';x.font='600 96px "Source Serif 4",Georgia,serif';x.textAlign='center';x.fillText('BX',W*.75,H*.62)});
const page=canvasTex(1024,720,(x,W,H)=>{const half=W/2;x.fillStyle='#fdfbf5';x.fillRect(0,0,W,H);x.fillStyle='#f6f2e8';x.fillRect(0,0,half,H);x.strokeStyle='#c9d3e0';x.lineWidth=2;for(let y=110;y<H;y+=58){x.beginPath();x.moveTo(30,y);x.lineTo(W-30,y);x.stroke()}
  const gr=x.createLinearGradient(half-30,0,half+30,0);gr.addColorStop(0,'#0000');gr.addColorStop(.5,'#00000026');gr.addColorStop(1,'#0000');x.fillStyle=gr;x.fillRect(half-30,0,60,H);
  x.font='600 44px Caveat,cursive';x.fillStyle='#2b3550';['Wed 3 Dec','NQ long, retest','Stop under wick','Target 2R ✓'].forEach((t,i)=>x.fillText(t,70,100+i*58));
  x.fillStyle='#f6d64acc';x.fillRect(half+40,72,210,26);x.fillStyle='#2b3550';['Rules kept.','No revenge trades','Journal: 1 trade','Tomorrow: CPI'].forEach((t,i)=>x.fillText(t,half+44,100+i*58))});

const mat=o=>new T.MeshStandardMaterial(Object.assign({envMapIntensity:.3},o));
// environment for real reflections: a soft studio room drawn on a canvas
{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
 const gr=x.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#fbf6ec');gr.addColorStop(.45,'#d8d0c2');gr.addColorStop(.55,'#6b5a48');gr.addColorStop(1,'#2a221b');x.fillStyle=gr;x.fillRect(0,0,1024,512);
 x.fillStyle='#ffffff';x.fillRect(120,90,220,150);x.fillRect(640,60,300,40);x.fillStyle='#fff3dd';x.fillRect(420,40,120,30);
 const et=new T.CanvasTexture(c);et.mapping=T.EquirectangularReflectionMapping;et.encoding=T.sRGBEncoding;
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(et).texture;pm.dispose()}
// fine noise used as bump and roughness variation
const noise=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');const d=x.createImageData(512,512);seed=21;for(let i=0;i<d.data.length;i+=4){const v=118+rnd()*20;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,6);return t})();
// soft contact shadows where objects touch the desk
const shTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(.55,'rgba(0,0,0,.25)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
function contact(x,z,w,d,op=1,ry=0){const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shTex,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.rotation.z=ry;m.position.set(x,0.0012,z);m.renderOrder=1;scene.add(m);return m}
function add(geo,m,x,y,z,cast=true,recv=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=recv;scene.add(o);return o}
function rbox(w,h,d,r,s=4){const sh=new T.Shape(),x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);const gg=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:Math.min(.004,d/3),bevelSize:Math.min(.003,r/2),bevelSegments:2,curveSegments:s});gg.translate(0,0,-d/2);return gg}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const r=x.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(.6,'rgba(255,255,255,.08)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)}
const gTex=glowTex(),glows=[];
function glow(color,sx,sy,x,y,z,op){const s=new T.Sprite(new T.SpriteMaterial({map:gTex,color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));s.scale.set(sx,sy,1);s.position.set(x,y,z);s.userData.op=op;scene.add(s);glows.push(s);return s}

// desk (fades into the page through the canvas mask)


// monitors
const mBlack=new T.MeshPhysicalMaterial({color:0xecebe6,roughness:.38,metalness:0,clearcoat:.4,clearcoatRoughness:.35,envMapIntensity:.8}),mAlu=mat({color:0xcfd0cd,roughness:.28,metalness:.85,envMapIntensity:1});
const MW=0.92,MH=0.53,CY=0.4;
function monitor(x,ry,el){
  const grp=new T.Group();grp.position.set(x,0,-0.24);grp.rotation.y=ry;scene.add(grp);
  const body=new T.Mesh(rbox(MW+0.016,MH+0.016,0.022,0.006),mBlack);body.position.set(0,CY,0);body.castShadow=true;grp.add(body);
  const back=new T.Mesh(rbox(MW*.55,MH*.5,0.04,0.03),mat({color:0xe4e2dc,roughness:.45}));back.position.set(0,CY-0.02,-0.03);grp.add(back);
  const inner=new T.Mesh(new T.PlaneGeometry(MW+0.01,MH+0.01),new T.MeshBasicMaterial({color:0x0c0c0d}));inner.position.set(0,CY,0.0162);grp.add(inner);
  const scr=new T.Mesh(new T.PlaneGeometry(MW,MH),new T.MeshBasicMaterial({color:0xffffff}));scr.position.set(0,CY,0.0166);grp.add(scr);
  {const cs=contact(0,-0.04,0.42,0.26,0.75);scene.remove(cs);grp.add(cs)}
  const neck=new T.Mesh(rbox(0.045,0.2,0.018,0.008),mAlu);neck.position.set(0,0.1,-0.05);neck.rotation.x=-0.08;grp.add(neck);
  const base=new T.Mesh(rbox(0.18,0.11,0.01,0.03),mAlu);base.rotation.x=-Math.PI/2;base.position.set(0,0.005,-0.04);base.castShadow=true;base.receiveShadow=true;grp.add(base);
  const bar=new T.Mesh(new T.CylinderGeometry(0.012,0.012,0.56,24),mAlu);bar.rotation.z=Math.PI/2;bar.position.set(0,CY+MH/2+0.032,0.03);grp.add(bar);
  const strip=new T.Mesh(new T.BoxGeometry(0.52,0.003,0.01),new T.MeshBasicMaterial({color:0xfff0d6}));strip.position.set(0,CY+MH/2+0.02,0.04);grp.add(strip);
  const spot=new T.SpotLight(0xffe2b8,1.4,1.8,0.75,0.85,2);spot.position.set(0,CY+MH/2+0.02,0.06);spot.target.position.set(0,0,0.45);grp.add(spot);grp.add(spot.target);
  spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.radius=6;spot.shadow.bias=-0.0005;
  const sg=new T.PointLight(0xf4f1ff,0.5,1.2,2);sg.position.set(0,CY,0.3);grp.add(sg);
  const corners=[[-MW/2,CY+MH/2],[MW/2,CY+MH/2],[MW/2,CY-MH/2],[-MW/2,CY-MH/2]].map(([a,b])=>new T.Vector3(a,b,0.0168));
  return {grp,spot,sg,corners,el};
}
const screens=[document.getElementById('bxd-sL'),document.getElementById('bxd-sR')];
const mons=[monitor(0,-0.16,null)];
window.bxdActive=0;

glow(0x6f7dff,1.8,1.1,0,0.42,-0.6,0.28);

// ambient + daylight key (used in light mode)
const hemi=new T.HemisphereLight(0xfff6e6,0x6b4a2e,0.5);scene.add(hemi);
const key=new T.DirectionalLight(0xfff1dc,0.9);key.position.set(-1.4,2.4,1.8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-1.6,right:1.6,top:1.2,bottom:-1.2,near:.5,far:6});key.shadow.radius=6;key.shadow.bias=-0.0004;scene.add(key);

function applyTheme(){
  const dk=isDark();
  hemi.intensity=dk?0.08:0.3;key.intensity=dk?0.05:0.95;renderer.toneMappingExposure=dk?1.2:0.95;scene.environment&&(mBlack.envMapIntensity=dk?0.25:0.8);
  mons.forEach(m=>{m.spot.intensity=dk?1.5:0.7;m.sg.intensity=dk?0.55:0.25});
  
  glows.forEach(s=>s.material.opacity=dk?s.userData.op:0);
  redraw(wood);
}
applyTheme();
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
document.fonts&&document.fonts.ready.then(()=>{[mugTex,page].forEach(redraw);drawChart()});

// ---------- map the HTML screens onto the monitors ----------
const SW=1280,SH=736; // the screen HTML is 640×368, rendered at 2× for sharp text
function solve(A,b){const n=8;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i]}return x}
function homo(dst){const src=[[0,0],[SW,0],[SW,SH],[0,SH]],A=[],b=[];for(let i=0;i<4;i++){const [x,y]=src[i],[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}const h=solve(A,b);
  return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`}
const v3=new T.Vector3();
function mapScreens(){const w=stage.clientWidth,h=stage.clientHeight,m=mons[0];
  m.grp.updateMatrixWorld();const d=m.corners.map(c=>{v3.copy(c).applyMatrix4(m.grp.matrixWorld).project(cam);return[(v3.x+1)/2*w,(1-v3.y)/2*h]});const tf=homo(d.map(([a,b])=>[Math.round(a*4)/4,Math.round(b*4)/4]));
  screens.forEach((el,i)=>{if(el.dataset.tf!==tf){el.dataset.tf=tf;el.style.transform=tf}el.classList.toggle('on',i===window.bxdActive)})}

// ---------- camera ----------
let tx=0,ty=0,cx=0,cy=0,narrow=false;
const DIST=1.9;
function size(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
  const fv=2*Math.atan(0.36/DIST),fh=2*Math.atan((cam.aspect<1.3?0.45:0.5)/(DIST*cam.aspect));cam.fov=Math.max(fv,fh)*180/Math.PI;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(size);ro.observe(stage);size();
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});
stage.addEventListener('pointerleave',()=>{tx=ty=0});

// ---------- loop ----------
let visible=true,lastBar=0,lastMsg=0;
new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(stage);
if(still){shown=N;M.slice(0,4).forEach(addMsg)}else{addMsg();addMsg();addMsg()}
drawChart();
function frame(t){
  requestAnimationFrame(frame);
  if(!visible)return;
  if(!still){
    if(t-lastBar>260){lastBar=t;shown=shown>=N+8?1:shown+1;drawChart()}
    if(t-lastMsg>2800){lastMsg=t;addMsg()}
    cx+=(tx-cx)*0.05;cy+=(ty-cy)*0.05;if(Math.abs(tx-cx)<2e-4)cx=tx;if(Math.abs(ty-cy)<2e-4)cy=ty;
  }
  cam.position.set(cx*0.1,0.66-cy*0.04,DIST);cam.lookAt(cx*0.03,0.35,-0.1);
  renderer.render(scene,cam);mapScreens();
}
requestAnimationFrame(frame);
}}

// ---------- Today screen: real info, from the same data as /today ----------
{
const el=id=>document.getElementById(id);
if(el('bxd-pToday')){
  const TZ=Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/London';
  const BIG={cpi:'CPI (inflation)',nfp:'Jobs report (NFP)',fomc:'Fed rate decision',presser:'Fed press conference',pce:'PCE inflation',retail:'Retail sales'};
  const MARKET={'2026-12-24':'early','2026-12-25':'Christmas Day','2027-01-01':"New Year's Day",'2027-01-18':'Martin Luther King Jr. Day','2027-02-15':"Presidents' Day",'2027-03-26':'Good Friday','2027-05-31':'Memorial Day','2027-06-18':'Juneteenth','2027-07-05':'Independence Day','2027-09-06':'Labor Day','2027-11-25':'Thanksgiving','2027-11-26':'early','2027-12-24':'Christmas (observed)'};
  const SES=[['Asia','Asia/Tokyo',[9,0],[18,0]],['London','Europe/London',[8,0],[16,30]],['New York','America/New_York',[9,30],[16,0]]];
  const parts=(ms,tz)=>{const o={};new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(ms)).forEach(x=>o[x.type]=x.value);return o};
  const zoned=(y,m,d,h,mi,tz)=>{const want=Date.UTC(y,m-1,d,h,mi);let g=want;for(let i=0;i<3;i++){const q=parts(g,tz);g+=want-Date.UTC(+q.year,+q.month-1,+q.day,+q.hour,+q.minute)}return g};
  const key=(ms,tz)=>{const q=parts(ms,tz||TZ);return q.year+'-'+q.month+'-'+q.day};
  const wd=k=>{const a=k.split('-').map(Number);return new Date(Date.UTC(a[0],a[1]-1,a[2])).getUTCDay()};
  const left=ms=>{const s=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;return d?d+'d '+h+'h':h?h+'h '+String(m).padStart(2,'0')+'m':m+'m '+String(x).padStart(2,'0')+'s'};
  const fT=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),fD=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,weekday:'short',day:'numeric',month:'short'}),fL=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,weekday:'long',day:'numeric',month:'long'});
  function sess(s,now){let best=null;for(let k=-1;k<8;k++){const q=parts(now+k*864e5,s[1]),kk=q.year+'-'+q.month+'-'+q.day;if(wd(kk)%6===0||(s[1]==='America/New_York'&&MARKET[kk]&&MARKET[kk]!=='early'))continue;const o=zoned(+q.year,+q.month,+q.day,s[2][0],s[2][1],s[1]),c=zoned(+q.year,+q.month,+q.day,s[3][0],s[3][1],s[1]);if(now>=o&&now<c)return{open:1,at:c};if(o>now&&(!best||o<best.at))best={open:0,at:o}}return best||{open:0,at:now}}
  let ev=[];
  function paint(){
    const now=Date.now(),today=key(now),us=MARKET[key(now,'America/New_York')],w=wd(today);
    el('bxd-tdate').textContent='Today · '+fL.format(new Date(now));
    const todays=ev.filter(e=>key(e.ms)===today),next=ev.find(e=>e.ms>now-10*60e3);
    let cls='',txt='Normal day: no big US news';
    if(w===0||w===6){cls='closed';txt='Weekend: markets closed, crypto open'}
    else if(us&&us!=='early'){cls='closed';txt='US holiday: '+us+'. Expect a quiet day'}
    else if(todays.length){cls='news';txt='Big news day: '+todays[0].n+' at '+fT.format(new Date(todays[0].ms))}
    const t=el('bxd-ttype');t.className='td-type '+cls;t.querySelector('b').textContent=txt;
    if(next){el('bxd-tname').textContent=next.n;el('bxd-twhen').textContent=fD.format(new Date(next.ms))+', '+fT.format(new Date(next.ms));el('bxd-tcd').textContent=next.ms<=now?'out now':left(next.ms-now)}
    el('bxd-tsess').innerHTML=SES.map(s=>{const r=sess(s,now);return '<span class="'+(r.open?'open':'')+'"><i></i><b>'+s[0]+'</b>'+(r.open?'open':left(r.at-now))+'</span>'}).join('')+'<span class="open"><i></i><b>Crypto</b>24/7</span>';
  }
  fetch('/data/us-calendar.json').then(r=>r.json()).then(j=>{ev=j.events.filter(e=>BIG[e.k]).map(e=>{const a=e.d.split('-').map(Number),b=e.t.split(':').map(Number);return{n:BIG[e.k],ms:zoned(a[0],a[1],a[2],b[0],b[1],'America/New_York')}}).sort((a,b)=>a.ms-b.ms);paint();setInterval(paint,1000)}).catch(()=>{});
  paint();
}
}

// ---------- Recap screen: last night's NQ recap (same data as /today and the Discord recap) ----------
{
const el=id=>document.getElementById(id);
if(el('bxd-pRecap')){
  const n=v=>Number(v).toLocaleString('en-GB');
  fetch('/data/recap.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{
    if(!j||!j.close)return;
    const up=j.chg_pts>=0,s=up?'+':'';
    el('bxd-rday').textContent='Last session · '+j.day;
    el('bxd-rclose').textContent='NQ '+n(j.close);
    const c=el('bxd-rchg');c.textContent=s+j.chg_pct+'%  '+s+n(j.chg_pts)+' pts';c.className=up?'up':'dn';
    el('bxd-rmeta').textContent='Range '+n(j.range)+' pts · Biggest move '+j.move;
    el('bxd-rwhy').innerHTML=(j.why||[]).slice(0,2).map(t=>'<span>'+t.replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))+'</span>').join('')+(j.source?'<small>Source: '+j.source.replace(/[&<>]/g,'')+'</small>':'');
  }).catch(()=>{el('bxd-rmeta').textContent='Open the recap on the Today page.'});
}
}

// ---------- hero tabs under the monitor ----------
{
const bar=document.getElementById('bxd-tabs');
if(bar){
  const MAP={today:[0,'bxd-pToday'],recap:[0,'bxd-pRecap'],chart:[0,'bxd-pChart'],tools:[0,'bxd-pTools'],discord:[1,'bxd-pFeed'],clash:[1,'bxd-pClash']};
  const btns=[...bar.querySelectorAll('[data-go]')];let idx=0,auto=!still,timer=null;
  function go(i,user){
    idx=i;const key=btns[i].dataset.go,[scr,pane]=MAP[key];
    window.bxdActive=scr;
    const inner=document.querySelector('#bx-desk [data-pane="'+pane+'"]');if(inner)inner.click();
    btns.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.classList.remove('run');});
    if(auto&&!user){void btns[i].offsetWidth;btns[i].classList.add('run');}
    if(user){auto=false;clearInterval(timer);bar.classList.add('paused');}
  }
  btns.forEach((b,i)=>b.addEventListener('click',()=>go(i,true)));
  document.getElementById('bx-desk').addEventListener('pointerdown',()=>{if(auto){auto=false;clearInterval(timer);bar.classList.add('paused');btns.forEach(b=>b.classList.remove('run'))}});
  bar.querySelector('.pause')?.addEventListener('click',()=>{auto=!auto;bar.classList.toggle('paused',!auto);clearInterval(timer);btns.forEach(b=>b.classList.remove('run'));if(auto){go(idx);timer=setInterval(()=>go((idx+1)%btns.length),7000)}});
  go(0);if(auto)timer=setInterval(()=>go((idx+1)%btns.length),7000);else bar.classList.add('paused');
}
}
}
