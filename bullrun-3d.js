/* Bull Run 3D. Includes three.js, Copyright 2010-2025 three.js authors, MIT licence: https://github.com/mrdoob/three.js/blob/master/LICENSE */
(()=>{var LA=0,va=1,NA=2;var Bs=1,OA=2,ln=3,xn=0,ve=1,Ye=2,Mn=0,Zn=1,wa=2,Ma=3,Ea=4,QA=5,Un=100,kA=101,zA=102,GA=103,HA=104,VA=200,WA=201,YA=202,XA=203,hr=204,ur=205,JA=206,qA=207,KA=208,ZA=209,jA=210,$A=211,tc=212,ec=213,nc=214,Nr=0,Or=1,Qr=2,jn=3,kr=4,zr=5,Gr=6,Hr=7,Vr=0,ic=1,sc=2,En=0,rc=1,oc=2,ac=3,Wr=4,Ac=5,cc=6,lc=7;var Sa=300,ri=301,oi=302,Yr=303,Xr=304,bs=306,dr=1e3,Fn=1001,fr=1002,Le=1003,hc=1004;var Ts=1005;var je=1006,Jr=1007;var Qn=1008;var en=1009,Ca=1010,Ba=1011,Qi=1012,qr=1013,kn=1014,nn=1015,ki=1016,Kr=1017,Zr=1018,zi=1020,ba=35902,Ta=35899,Da=1021,Ia=1022,Xe=1023,Ii=1026,Gi=1027,jr=1028,$r=1029,Ra=1030,to=1031;var eo=1033,Ds=33776,Is=33777,Rs=33778,Fs=33779,no=35840,io=35841,so=35842,ro=35843,oo=36196,ao=37492,Ao=37496,co=37808,lo=37809,ho=37810,uo=37811,fo=37812,po=37813,mo=37814,go=37815,_o=37816,xo=37817,yo=37818,vo=37819,wo=37820,Mo=37821,Eo=36492,So=36494,Co=36495,Bo=36283,bo=36284,To=36285,Do=36286;var rs=2300,pr=2301,lr=2302,da=2400,fa=2401,pa=2402;var uc=3200,dc=3201;var Io=0,fc=1,Sn="",Ee="srgb",$n="srgb-linear",os="linear",Jt="srgb";var Kn=7680;var ma=519,pc=512,mc=513,gc=514,Fa=515,_c=516,xc=517,yc=518,vc=519,ga=35044;var Ua="300 es",Ze=2e3,as=2001;var yn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},we=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ho=Math.PI/180,mr=180/Math.PI;function Us(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(we[i&255]+we[i>>8&255]+we[i>>16&255]+we[i>>24&255]+"-"+we[t&255]+we[t>>8&255]+"-"+we[t>>16&15|64]+we[t>>24&255]+"-"+we[e&63|128]+we[e>>8&255]+"-"+we[e>>16&255]+we[e>>24&255]+we[n&255]+we[n>>8&255]+we[n>>16&255]+we[n>>24&255]).toLowerCase()}function Vt(i,t,e){return Math.max(t,Math.min(e,i))}function wl(i,t){return(i%t+t)%t}function Vo(i,t,e){return(1-e)*i+e*t}function ji(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ue(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var zt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],A=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],p=r[o+1],m=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=A,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=p,t[e+2]=m,t[e+3]=_;return}if(u!==_||c!==d||A!==p||h!==m){let f=1-a,l=c*d+A*p+h*m+u*_,E=l>=0?1:-1,M=1-l*l;if(M>Number.EPSILON){let b=Math.sqrt(M),C=Math.atan2(b,l*E);f=Math.sin(f*C)/b,a=Math.sin(a*C)/b}let v=a*E;if(c=c*f+d*v,A=A*f+p*v,h=h*f+m*v,u=u*f+_*v,f===1-a){let b=1/Math.sqrt(c*c+A*A+h*h+u*u);c*=b,A*=b,h*=b,u*=b}}t[e]=c,t[e+1]=A,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],A=n[s+2],h=n[s+3],u=r[o],d=r[o+1],p=r[o+2],m=r[o+3];return t[e]=a*m+h*u+c*p-A*d,t[e+1]=c*m+h*d+A*u-a*p,t[e+2]=A*m+h*p+a*d-c*u,t[e+3]=h*m-a*u-c*d-A*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,A=a(n/2),h=a(s/2),u=a(r/2),d=c(n/2),p=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=d*h*u+A*p*m,this._y=A*p*u-d*h*m,this._z=A*h*m+d*p*u,this._w=A*h*u-d*p*m;break;case"YXZ":this._x=d*h*u+A*p*m,this._y=A*p*u-d*h*m,this._z=A*h*m-d*p*u,this._w=A*h*u+d*p*m;break;case"ZXY":this._x=d*h*u-A*p*m,this._y=A*p*u+d*h*m,this._z=A*h*m+d*p*u,this._w=A*h*u-d*p*m;break;case"ZYX":this._x=d*h*u-A*p*m,this._y=A*p*u+d*h*m,this._z=A*h*m-d*p*u,this._w=A*h*u+d*p*m;break;case"YZX":this._x=d*h*u+A*p*m,this._y=A*p*u+d*h*m,this._z=A*h*m-d*p*u,this._w=A*h*u-d*p*m;break;case"XZY":this._x=d*h*u-A*p*m,this._y=A*p*u-d*h*m,this._z=A*h*m+d*p*u,this._w=A*h*u+d*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],A=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-A)*p,this._z=(o-s)*p}else if(n>a&&n>u){let p=2*Math.sqrt(1+n-a-u);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+A)/p}else if(a>u){let p=2*Math.sqrt(1+a-n-u);this._w=(r-A)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+u-n-a);this._w=(o-s)/p,this._x=(r+A)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Vt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,A=e._z,h=e._w;return this._x=n*h+o*a+s*A-r*c,this._y=s*h+o*c+r*a-n*A,this._z=r*h+o*A+n*c-s*a,this._w=o*h-n*a-s*c-r*A,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let A=Math.sqrt(c),h=Math.atan2(A,a),u=Math.sin((1-e)*h)/A,d=Math.sin(e*h)/A;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(pA.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(pA.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,A=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*A+o*u-a*h,this.y=n+c*h+a*A-r*u,this.z=s+c*u+r*h-o*A,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Wo.copy(this).projectOnVector(t),this.sub(Wo)}reflect(t){return this.sub(Wo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Vt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Wo=new L,pA=new vn,Pt=class i{constructor(t,e,n,s,r,o,a,c,A){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,A)}set(t,e,n,s,r,o,a,c,A){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=A,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],A=n[1],h=n[4],u=n[7],d=n[2],p=n[5],m=n[8],_=s[0],f=s[3],l=s[6],E=s[1],M=s[4],v=s[7],b=s[2],C=s[5],T=s[8];return r[0]=o*_+a*E+c*b,r[3]=o*f+a*M+c*C,r[6]=o*l+a*v+c*T,r[1]=A*_+h*E+u*b,r[4]=A*f+h*M+u*C,r[7]=A*l+h*v+u*T,r[2]=d*_+p*E+m*b,r[5]=d*f+p*M+m*C,r[8]=d*l+p*v+m*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],A=t[7],h=t[8];return e*o*h-e*a*A-n*r*h+n*a*c+s*r*A-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],A=t[7],h=t[8],u=h*o-a*A,d=a*c-h*r,p=A*r-o*c,m=e*u+n*d+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=u*_,t[1]=(s*A-h*n)*_,t[2]=(a*n-s*o)*_,t[3]=d*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=p*_,t[7]=(n*c-A*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),A=Math.sin(r);return this.set(n*c,n*A,-n*(c*o+A*a)+o+t,-s*A,s*c,-s*(-A*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Yo.makeScale(t,e)),this}rotate(t){return this.premultiply(Yo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Yo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Yo=new Pt;function Pa(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function As(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function wc(){let i=As("canvas");return i.style.display="block",i}var mA={};function Ri(i){i in mA||(mA[i]=!0,console.warn(i))}function Mc(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var gA=new Pt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_A=new Pt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ml(){let i={enabled:!0,workingColorSpace:$n,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Jt&&(s.r=_n(s.r),s.g=_n(s.g),s.b=_n(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Jt&&(s.r=Di(s.r),s.g=Di(s.g),s.b=Di(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Sn?os:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ri("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ri("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[$n]:{primaries:t,whitePoint:n,transfer:os,toXYZ:gA,fromXYZ:_A,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ee},outputColorSpaceConfig:{drawingBufferColorSpace:Ee}},[Ee]:{primaries:t,whitePoint:n,transfer:Jt,toXYZ:gA,fromXYZ:_A,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ee}}}),i}var Wt=Ml();function _n(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Di(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var gi,gr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{gi===void 0&&(gi=As("canvas")),gi.width=t.width,gi.height=t.height;let s=gi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=gi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=As("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=_n(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(_n(e[n]/255)*255):e[n]=_n(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},El=0,Fi=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:El++}),this.uuid=Us(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Xo(s[o].image)):r.push(Xo(s[o]))}else r=Xo(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Xo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?gr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Sl=0,Jo=new L,Te=class i extends yn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Fn,s=Fn,r=je,o=Qn,a=Xe,c=en,A=i.DEFAULT_ANISOTROPY,h=Sn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Sl++}),this.uuid=Us(),this.name="",this.source=new Fi(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=A,this.format=a,this.internalFormat=null,this.type=c,this.offset=new zt(0,0),this.repeat=new zt(1,1),this.center=new zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Pt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Jo).x}get height(){return this.source.getSize(Jo).y}get depth(){return this.source.getSize(Jo).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Sa)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case dr:t.x=t.x-Math.floor(t.x);break;case Fn:t.x=t.x<0?0:1;break;case fr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case dr:t.y=t.y-Math.floor(t.y);break;case Fn:t.y=t.y<0?0:1;break;case fr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Te.DEFAULT_IMAGE=null;Te.DEFAULT_MAPPING=Sa;Te.DEFAULT_ANISOTROPY=1;var ae=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,A=c[0],h=c[4],u=c[8],d=c[1],p=c[5],m=c[9],_=c[2],f=c[6],l=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+f)<.1&&Math.abs(A+p+l-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(A+1)/2,v=(p+1)/2,b=(l+1)/2,C=(h+d)/4,T=(u+_)/4,I=(m+f)/4;return M>v&&M>b?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=C/n,r=T/n):v>b?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=C/s,r=I/s):b<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),n=T/r,s=I/r),this.set(n,s,r,e),this}let E=Math.sqrt((f-m)*(f-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(E)<.001&&(E=1),this.x=(f-m)/E,this.y=(u-_)/E,this.z=(d-h)/E,this.w=Math.acos((A+p+l-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Vt(this.x,t.x,e.x),this.y=Vt(this.y,t.y,e.y),this.z=Vt(this.z,t.z,e.z),this.w=Vt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Vt(this.x,t,e),this.y=Vt(this.y,t,e),this.z=Vt(this.z,t,e),this.w=Vt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},_r=class extends yn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:je,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new Te(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:je,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Fi(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},an=class extends _r{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},cs=class extends Te{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var xr=class extends Te{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var An=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Je.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Je.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Je.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Je):Je.fromBufferAttribute(r,o),Je.applyMatrix4(t.matrixWorld),this.expandByPoint(Je);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ws.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ws.copy(n.boundingBox)),Ws.applyMatrix4(t.matrixWorld),this.union(Ws)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Je),Je.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter($i),Ys.subVectors(this.max,$i),_i.subVectors(t.a,$i),xi.subVectors(t.b,$i),yi.subVectors(t.c,$i),Cn.subVectors(xi,_i),Bn.subVectors(yi,xi),Yn.subVectors(_i,yi);let e=[0,-Cn.z,Cn.y,0,-Bn.z,Bn.y,0,-Yn.z,Yn.y,Cn.z,0,-Cn.x,Bn.z,0,-Bn.x,Yn.z,0,-Yn.x,-Cn.y,Cn.x,0,-Bn.y,Bn.x,0,-Yn.y,Yn.x,0];return!qo(e,_i,xi,yi,Ys)||(e=[1,0,0,0,1,0,0,0,1],!qo(e,_i,xi,yi,Ys))?!1:(Xs.crossVectors(Cn,Bn),e=[Xs.x,Xs.y,Xs.z],qo(e,_i,xi,yi,Ys))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Je).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Je).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},dn=[new L,new L,new L,new L,new L,new L,new L,new L],Je=new L,Ws=new An,_i=new L,xi=new L,yi=new L,Cn=new L,Bn=new L,Yn=new L,$i=new L,Ys=new L,Xs=new L,Xn=new L;function qo(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Xn.fromArray(i,r);let a=s.x*Math.abs(Xn.x)+s.y*Math.abs(Xn.y)+s.z*Math.abs(Xn.z),c=t.dot(Xn),A=e.dot(Xn),h=n.dot(Xn);if(Math.max(-Math.max(c,A,h),Math.min(c,A,h))>a)return!1}return!0}var Cl=new An,ts=new L,Ko=new L,Pn=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Cl.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ts.subVectors(t,this.center);let e=ts.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ts,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ko.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ts.copy(t.center).add(Ko)),this.expandByPoint(ts.copy(t.center).sub(Ko))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},fn=new L,Zo=new L,Js=new L,bn=new L,jo=new L,qs=new L,$o=new L,yr=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,fn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=fn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(fn.copy(this.origin).addScaledVector(this.direction,e),fn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Zo.copy(t).add(e).multiplyScalar(.5),Js.copy(e).sub(t).normalize(),bn.copy(this.origin).sub(Zo);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Js),a=bn.dot(this.direction),c=-bn.dot(Js),A=bn.lengthSq(),h=Math.abs(1-o*o),u,d,p,m;if(h>0)if(u=o*c-a,d=o*a-c,m=r*h,u>=0)if(d>=-m)if(d<=m){let _=1/h;u*=_,d*=_,p=u*(u+o*d+2*a)+d*(o*u+d+2*c)+A}else d=r,u=Math.max(0,-(o*d+a)),p=-u*u+d*(d+2*c)+A;else d=-r,u=Math.max(0,-(o*d+a)),p=-u*u+d*(d+2*c)+A;else d<=-m?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-c),r),p=-u*u+d*(d+2*c)+A):d<=m?(u=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+A):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-c),r),p=-u*u+d*(d+2*c)+A);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),p=-u*u+d*(d+2*c)+A;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Zo).addScaledVector(Js,d),p}intersectSphere(t,e){fn.subVectors(t.center,this.origin);let n=fn.dot(this.direction),s=fn.dot(fn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,A=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return A>=0?(n=(t.min.x-d.x)*A,s=(t.max.x-d.x)*A):(n=(t.max.x-d.x)*A,s=(t.min.x-d.x)*A),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,fn)!==null}intersectTriangle(t,e,n,s,r){jo.subVectors(e,t),qs.subVectors(n,t),$o.crossVectors(jo,qs);let o=this.direction.dot($o),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;bn.subVectors(this.origin,t);let c=a*this.direction.dot(qs.crossVectors(bn,qs));if(c<0)return null;let A=a*this.direction.dot(jo.cross(bn));if(A<0||c+A>o)return null;let h=-a*bn.dot($o);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},se=class i{constructor(t,e,n,s,r,o,a,c,A,h,u,d,p,m,_,f){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,A,h,u,d,p,m,_,f)}set(t,e,n,s,r,o,a,c,A,h,u,d,p,m,_,f){let l=this.elements;return l[0]=t,l[4]=e,l[8]=n,l[12]=s,l[1]=r,l[5]=o,l[9]=a,l[13]=c,l[2]=A,l[6]=h,l[10]=u,l[14]=d,l[3]=p,l[7]=m,l[11]=_,l[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/vi.setFromMatrixColumn(t,0).length(),r=1/vi.setFromMatrixColumn(t,1).length(),o=1/vi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),A=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=o*h,p=o*u,m=a*h,_=a*u;e[0]=c*h,e[4]=-c*u,e[8]=A,e[1]=p+m*A,e[5]=d-_*A,e[9]=-a*c,e[2]=_-d*A,e[6]=m+p*A,e[10]=o*c}else if(t.order==="YXZ"){let d=c*h,p=c*u,m=A*h,_=A*u;e[0]=d+_*a,e[4]=m*a-p,e[8]=o*A,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=p*a-m,e[6]=_+d*a,e[10]=o*c}else if(t.order==="ZXY"){let d=c*h,p=c*u,m=A*h,_=A*u;e[0]=d-_*a,e[4]=-o*u,e[8]=m+p*a,e[1]=p+m*a,e[5]=o*h,e[9]=_-d*a,e[2]=-o*A,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let d=o*h,p=o*u,m=a*h,_=a*u;e[0]=c*h,e[4]=m*A-p,e[8]=d*A+_,e[1]=c*u,e[5]=_*A+d,e[9]=p*A-m,e[2]=-A,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let d=o*c,p=o*A,m=a*c,_=a*A;e[0]=c*h,e[4]=_-d*u,e[8]=m*u+p,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-A*h,e[6]=p*u+m,e[10]=d-_*u}else if(t.order==="XZY"){let d=o*c,p=o*A,m=a*c,_=a*A;e[0]=c*h,e[4]=-u,e[8]=A*h,e[1]=d*u+_,e[5]=o*h,e[9]=p*u-m,e[2]=m*u-p,e[6]=a*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Bl,t,bl)}lookAt(t,e,n){let s=this.elements;return Qe.subVectors(t,e),Qe.lengthSq()===0&&(Qe.z=1),Qe.normalize(),Tn.crossVectors(n,Qe),Tn.lengthSq()===0&&(Math.abs(n.z)===1?Qe.x+=1e-4:Qe.z+=1e-4,Qe.normalize(),Tn.crossVectors(n,Qe)),Tn.normalize(),Ks.crossVectors(Qe,Tn),s[0]=Tn.x,s[4]=Ks.x,s[8]=Qe.x,s[1]=Tn.y,s[5]=Ks.y,s[9]=Qe.y,s[2]=Tn.z,s[6]=Ks.z,s[10]=Qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],A=n[12],h=n[1],u=n[5],d=n[9],p=n[13],m=n[2],_=n[6],f=n[10],l=n[14],E=n[3],M=n[7],v=n[11],b=n[15],C=s[0],T=s[4],I=s[8],w=s[12],y=s[1],D=s[5],P=s[9],O=s[13],G=s[2],Y=s[6],H=s[10],j=s[14],Q=s[3],it=s[7],ot=s[11],yt=s[15];return r[0]=o*C+a*y+c*G+A*Q,r[4]=o*T+a*D+c*Y+A*it,r[8]=o*I+a*P+c*H+A*ot,r[12]=o*w+a*O+c*j+A*yt,r[1]=h*C+u*y+d*G+p*Q,r[5]=h*T+u*D+d*Y+p*it,r[9]=h*I+u*P+d*H+p*ot,r[13]=h*w+u*O+d*j+p*yt,r[2]=m*C+_*y+f*G+l*Q,r[6]=m*T+_*D+f*Y+l*it,r[10]=m*I+_*P+f*H+l*ot,r[14]=m*w+_*O+f*j+l*yt,r[3]=E*C+M*y+v*G+b*Q,r[7]=E*T+M*D+v*Y+b*it,r[11]=E*I+M*P+v*H+b*ot,r[15]=E*w+M*O+v*j+b*yt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],A=t[13],h=t[2],u=t[6],d=t[10],p=t[14],m=t[3],_=t[7],f=t[11],l=t[15];return m*(+r*c*u-s*A*u-r*a*d+n*A*d+s*a*p-n*c*p)+_*(+e*c*p-e*A*d+r*o*d-s*o*p+s*A*h-r*c*h)+f*(+e*A*u-e*a*p-r*o*u+n*o*p+r*a*h-n*A*h)+l*(-s*a*h-e*c*u+e*a*d+s*o*u-n*o*d+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],A=t[7],h=t[8],u=t[9],d=t[10],p=t[11],m=t[12],_=t[13],f=t[14],l=t[15],E=u*f*A-_*d*A+_*c*p-a*f*p-u*c*l+a*d*l,M=m*d*A-h*f*A-m*c*p+o*f*p+h*c*l-o*d*l,v=h*_*A-m*u*A+m*a*p-o*_*p-h*a*l+o*u*l,b=m*u*c-h*_*c-m*a*d+o*_*d+h*a*f-o*u*f,C=e*E+n*M+s*v+r*b;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/C;return t[0]=E*T,t[1]=(_*d*r-u*f*r-_*s*p+n*f*p+u*s*l-n*d*l)*T,t[2]=(a*f*r-_*c*r+_*s*A-n*f*A-a*s*l+n*c*l)*T,t[3]=(u*c*r-a*d*r-u*s*A+n*d*A+a*s*p-n*c*p)*T,t[4]=M*T,t[5]=(h*f*r-m*d*r+m*s*p-e*f*p-h*s*l+e*d*l)*T,t[6]=(m*c*r-o*f*r-m*s*A+e*f*A+o*s*l-e*c*l)*T,t[7]=(o*d*r-h*c*r+h*s*A-e*d*A-o*s*p+e*c*p)*T,t[8]=v*T,t[9]=(m*u*r-h*_*r-m*n*p+e*_*p+h*n*l-e*u*l)*T,t[10]=(o*_*r-m*a*r+m*n*A-e*_*A-o*n*l+e*a*l)*T,t[11]=(h*a*r-o*u*r-h*n*A+e*u*A+o*n*p-e*a*p)*T,t[12]=b*T,t[13]=(h*_*s-m*u*s+m*n*d-e*_*d-h*n*f+e*u*f)*T,t[14]=(m*a*s-o*_*s-m*n*c+e*_*c+o*n*f-e*a*f)*T,t[15]=(o*u*s-h*a*s+h*n*c-e*u*c-o*n*d+e*a*d)*T,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,A=r*o,h=r*a;return this.set(A*o+n,A*a-s*c,A*c+s*a,0,A*a+s*c,h*a+n,h*c-s*o,0,A*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,A=r+r,h=o+o,u=a+a,d=r*A,p=r*h,m=r*u,_=o*h,f=o*u,l=a*u,E=c*A,M=c*h,v=c*u,b=n.x,C=n.y,T=n.z;return s[0]=(1-(_+l))*b,s[1]=(p+v)*b,s[2]=(m-M)*b,s[3]=0,s[4]=(p-v)*C,s[5]=(1-(d+l))*C,s[6]=(f+E)*C,s[7]=0,s[8]=(m+M)*T,s[9]=(f-E)*T,s[10]=(1-(d+_))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=vi.set(s[0],s[1],s[2]).length(),o=vi.set(s[4],s[5],s[6]).length(),a=vi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],qe.copy(this);let A=1/r,h=1/o,u=1/a;return qe.elements[0]*=A,qe.elements[1]*=A,qe.elements[2]*=A,qe.elements[4]*=h,qe.elements[5]*=h,qe.elements[6]*=h,qe.elements[8]*=u,qe.elements[9]*=u,qe.elements[10]*=u,e.setFromRotationMatrix(qe),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Ze,c=!1){let A=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),p=(n+s)/(n-s),m,_;if(c)m=r/(o-r),_=o*r/(o-r);else if(a===Ze)m=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===as)m=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return A[0]=h,A[4]=0,A[8]=d,A[12]=0,A[1]=0,A[5]=u,A[9]=p,A[13]=0,A[2]=0,A[6]=0,A[10]=m,A[14]=_,A[3]=0,A[7]=0,A[11]=-1,A[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Ze,c=!1){let A=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),p=-(n+s)/(n-s),m,_;if(c)m=1/(o-r),_=o/(o-r);else if(a===Ze)m=-2/(o-r),_=-(o+r)/(o-r);else if(a===as)m=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return A[0]=h,A[4]=0,A[8]=0,A[12]=d,A[1]=0,A[5]=u,A[9]=0,A[13]=p,A[2]=0,A[6]=0,A[10]=m,A[14]=_,A[3]=0,A[7]=0,A[11]=0,A[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},vi=new L,qe=new se,Bl=new L(0,0,0),bl=new L(1,1,1),Tn=new L,Ks=new L,Qe=new L,xA=new se,yA=new vn,We=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],A=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,A),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,A)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-o,A)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Vt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,A));break;case"YZX":this._z=Math.asin(Vt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,A),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,A),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return xA.makeRotationFromQuaternion(t),this.setFromRotationMatrix(xA,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return yA.setFromEuler(this),this.setFromQuaternion(yA,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};We.DEFAULT_ORDER="XYZ";var ls=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Tl=0,vA=new L,wi=new vn,pn=new se,Zs=new L,es=new L,Dl=new L,Il=new vn,wA=new L(1,0,0),MA=new L(0,1,0),EA=new L(0,0,1),SA={type:"added"},Rl={type:"removed"},Mi={type:"childadded",child:null},ta={type:"childremoved",child:null},fe=class i extends yn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Tl++}),this.uuid=Us(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new L,e=new We,n=new vn,s=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new se},normalMatrix:{value:new Pt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ls,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return wi.setFromAxisAngle(t,e),this.quaternion.multiply(wi),this}rotateOnWorldAxis(t,e){return wi.setFromAxisAngle(t,e),this.quaternion.premultiply(wi),this}rotateX(t){return this.rotateOnAxis(wA,t)}rotateY(t){return this.rotateOnAxis(MA,t)}rotateZ(t){return this.rotateOnAxis(EA,t)}translateOnAxis(t,e){return vA.copy(t).applyQuaternion(this.quaternion),this.position.add(vA.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(wA,t)}translateY(t){return this.translateOnAxis(MA,t)}translateZ(t){return this.translateOnAxis(EA,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(pn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Zs.copy(t):Zs.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),es.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?pn.lookAt(es,Zs,this.up):pn.lookAt(Zs,es,this.up),this.quaternion.setFromRotationMatrix(pn),s&&(pn.extractRotation(s.matrixWorld),wi.setFromRotationMatrix(pn),this.quaternion.premultiply(wi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(SA),Mi.child=t,this.dispatchEvent(Mi),Mi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Rl),ta.child=t,this.dispatchEvent(ta),ta.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),pn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),pn.multiply(t.parent.matrixWorld)),t.applyMatrix4(pn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(SA),Mi.child=t,this.dispatchEvent(Mi),Mi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(es,t,Dl),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(es,Il,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let A=0,h=c.length;A<h;A++){let u=c[A];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,A=this.material.length;c<A;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),A=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),p=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),A.length>0&&(n.textures=A),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let c=[];for(let A in a){let h=a[A];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};fe.DEFAULT_UP=new L(0,1,0);fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ke=new L,mn=new L,ea=new L,gn=new L,Ei=new L,Si=new L,CA=new L,na=new L,ia=new L,sa=new L,ra=new ae,oa=new ae,aa=new ae,Rn=class i{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ke.subVectors(t,e),s.cross(Ke);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ke.subVectors(s,e),mn.subVectors(n,e),ea.subVectors(t,e);let o=Ke.dot(Ke),a=Ke.dot(mn),c=Ke.dot(ea),A=mn.dot(mn),h=mn.dot(ea),u=o*A-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(A*c-a*h)*d,m=(o*h-a*c)*d;return r.set(1-p-m,m,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,gn)===null?!1:gn.x>=0&&gn.y>=0&&gn.x+gn.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,gn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,gn.x),c.addScaledVector(o,gn.y),c.addScaledVector(a,gn.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return ra.setScalar(0),oa.setScalar(0),aa.setScalar(0),ra.fromBufferAttribute(t,e),oa.fromBufferAttribute(t,n),aa.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(ra,r.x),o.addScaledVector(oa,r.y),o.addScaledVector(aa,r.z),o}static isFrontFacing(t,e,n,s){return Ke.subVectors(n,e),mn.subVectors(t,e),Ke.cross(mn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ke.subVectors(this.c,this.b),mn.subVectors(this.a,this.b),Ke.cross(mn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Ei.subVectors(s,n),Si.subVectors(r,n),na.subVectors(t,n);let c=Ei.dot(na),A=Si.dot(na);if(c<=0&&A<=0)return e.copy(n);ia.subVectors(t,s);let h=Ei.dot(ia),u=Si.dot(ia);if(h>=0&&u<=h)return e.copy(s);let d=c*u-h*A;if(d<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(Ei,o);sa.subVectors(t,r);let p=Ei.dot(sa),m=Si.dot(sa);if(m>=0&&p<=m)return e.copy(r);let _=p*A-c*m;if(_<=0&&A>=0&&m<=0)return a=A/(A-m),e.copy(n).addScaledVector(Si,a);let f=h*m-p*u;if(f<=0&&u-h>=0&&p-m>=0)return CA.subVectors(r,s),a=(u-h)/(u-h+(p-m)),e.copy(s).addScaledVector(CA,a);let l=1/(f+_+d);return o=_*l,a=d*l,e.copy(n).addScaledVector(Ei,o).addScaledVector(Si,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ec={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Dn={h:0,s:0,l:0},js={h:0,s:0,l:0};function Aa(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Lt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ee){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Wt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Wt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Wt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Wt.workingColorSpace){if(t=wl(t,1),e=Vt(e,0,1),n=Vt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Aa(o,r,t+1/3),this.g=Aa(o,r,t),this.b=Aa(o,r,t-1/3)}return Wt.colorSpaceToWorking(this,s),this}setStyle(t,e=Ee){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ee){let n=Ec[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=_n(t.r),this.g=_n(t.g),this.b=_n(t.b),this}copyLinearToSRGB(t){return this.r=Di(t.r),this.g=Di(t.g),this.b=Di(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ee){return Wt.workingToColorSpace(Me.copy(this),t),Math.round(Vt(Me.r*255,0,255))*65536+Math.round(Vt(Me.g*255,0,255))*256+Math.round(Vt(Me.b*255,0,255))}getHexString(t=Ee){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Wt.workingColorSpace){Wt.workingToColorSpace(Me.copy(this),e);let n=Me.r,s=Me.g,r=Me.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,A,h=(a+o)/2;if(a===o)c=0,A=0;else{let u=o-a;switch(A=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=A,t.l=h,t}getRGB(t,e=Wt.workingColorSpace){return Wt.workingToColorSpace(Me.copy(this),e),t.r=Me.r,t.g=Me.g,t.b=Me.b,t}getStyle(t=Ee){Wt.workingToColorSpace(Me.copy(this),t);let e=Me.r,n=Me.g,s=Me.b;return t!==Ee?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Dn),this.setHSL(Dn.h+t,Dn.s+e,Dn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Dn),t.getHSL(js);let n=Vo(Dn.h,js.h,e),s=Vo(Dn.s,js.s,e),r=Vo(Dn.l,js.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Me=new Lt;Lt.NAMES=Ec;var Fl=0,wn=class extends yn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Fl++}),this.uuid=Us(),this.name="",this.type="Material",this.blending=Zn,this.side=xn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=hr,this.blendDst=ur,this.blendEquation=Un,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Lt(0,0,0),this.blendAlpha=0,this.depthFunc=jn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ma,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Kn,this.stencilZFail=Kn,this.stencilZPass=Kn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Zn&&(n.blending=this.blending),this.side!==xn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==hr&&(n.blendSrc=this.blendSrc),this.blendDst!==ur&&(n.blendDst=this.blendDst),this.blendEquation!==Un&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==jn&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ma&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Kn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Kn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Kn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},$e=class extends wn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new We,this.combine=Vr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var de=new L,$s=new zt,Ul=0,pe=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ul++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ga,this.updateRanges=[],this.gpuType=nn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$s.fromBufferAttribute(this,e),$s.applyMatrix3(t),this.setXY(e,$s.x,$s.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)de.fromBufferAttribute(this,e),de.applyMatrix3(t),this.setXYZ(e,de.x,de.y,de.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)de.fromBufferAttribute(this,e),de.applyMatrix4(t),this.setXYZ(e,de.x,de.y,de.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)de.fromBufferAttribute(this,e),de.applyNormalMatrix(t),this.setXYZ(e,de.x,de.y,de.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)de.fromBufferAttribute(this,e),de.transformDirection(t),this.setXYZ(e,de.x,de.y,de.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ji(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ue(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ji(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ji(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ji(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ji(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ue(e,this.array),n=Ue(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ue(e,this.array),n=Ue(n,this.array),s=Ue(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ue(e,this.array),n=Ue(n,this.array),s=Ue(s,this.array),r=Ue(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ga&&(t.usage=this.usage),t}};var hs=class extends pe{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var us=class extends pe{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ce=class extends pe{constructor(t,e,n){super(new Float32Array(t),e,n)}},Pl=0,Ve=new se,ca=new fe,Ci=new L,ke=new An,ns=new An,xe=new L,De=class i extends yn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pl++}),this.uuid=Us(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Pa(t)?us:hs)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Pt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ve.makeRotationFromQuaternion(t),this.applyMatrix4(Ve),this}rotateX(t){return Ve.makeRotationX(t),this.applyMatrix4(Ve),this}rotateY(t){return Ve.makeRotationY(t),this.applyMatrix4(Ve),this}rotateZ(t){return Ve.makeRotationZ(t),this.applyMatrix4(Ve),this}translate(t,e,n){return Ve.makeTranslation(t,e,n),this.applyMatrix4(Ve),this}scale(t,e,n){return Ve.makeScale(t,e,n),this.applyMatrix4(Ve),this}lookAt(t){return ca.lookAt(t),ca.updateMatrix(),this.applyMatrix4(ca.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ci).negate(),this.translate(Ci.x,Ci.y,Ci.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ce(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new An);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];ke.setFromBufferAttribute(r),this.morphTargetsRelative?(xe.addVectors(this.boundingBox.min,ke.min),this.boundingBox.expandByPoint(xe),xe.addVectors(this.boundingBox.max,ke.max),this.boundingBox.expandByPoint(xe)):(this.boundingBox.expandByPoint(ke.min),this.boundingBox.expandByPoint(ke.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(ke.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];ns.setFromBufferAttribute(a),this.morphTargetsRelative?(xe.addVectors(ke.min,ns.min),ke.expandByPoint(xe),xe.addVectors(ke.max,ns.max),ke.expandByPoint(xe)):(ke.expandByPoint(ns.min),ke.expandByPoint(ns.max))}ke.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)xe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(xe));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let A=0,h=a.count;A<h;A++)xe.fromBufferAttribute(a,A),c&&(Ci.fromBufferAttribute(t,A),xe.add(Ci)),s=Math.max(s,n.distanceToSquared(xe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new pe(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let I=0;I<n.count;I++)a[I]=new L,c[I]=new L;let A=new L,h=new L,u=new L,d=new zt,p=new zt,m=new zt,_=new L,f=new L;function l(I,w,y){A.fromBufferAttribute(n,I),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,y),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,w),m.fromBufferAttribute(r,y),h.sub(A),u.sub(A),p.sub(d),m.sub(d);let D=1/(p.x*m.y-m.x*p.y);isFinite(D)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(D),f.copy(u).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(D),a[I].add(_),a[w].add(_),a[y].add(_),c[I].add(f),c[w].add(f),c[y].add(f))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let I=0,w=E.length;I<w;++I){let y=E[I],D=y.start,P=y.count;for(let O=D,G=D+P;O<G;O+=3)l(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let M=new L,v=new L,b=new L,C=new L;function T(I){b.fromBufferAttribute(s,I),C.copy(b);let w=a[I];M.copy(w),M.sub(b.multiplyScalar(b.dot(w))).normalize(),v.crossVectors(C,w);let D=v.dot(c[I])<0?-1:1;o.setXYZW(I,M.x,M.y,M.z,D)}for(let I=0,w=E.length;I<w;++I){let y=E[I],D=y.start,P=y.count;for(let O=D,G=D+P;O<G;O+=3)T(t.getX(O+0)),T(t.getX(O+1)),T(t.getX(O+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new pe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new L,r=new L,o=new L,a=new L,c=new L,A=new L,h=new L,u=new L;if(t)for(let d=0,p=t.count;d<p;d+=3){let m=t.getX(d+0),_=t.getX(d+1),f=t.getX(d+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,f),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,_),A.fromBufferAttribute(n,f),a.add(h),c.add(h),A.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(f,A.x,A.y,A.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)xe.fromBufferAttribute(t,e),xe.normalize(),t.setXYZ(e,xe.x,xe.y,xe.z)}toNonIndexed(){function t(a,c){let A=a.array,h=a.itemSize,u=a.normalized,d=new A.constructor(c.length*h),p=0,m=0;for(let _=0,f=c.length;_<f;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*h;for(let l=0;l<h;l++)d[m++]=A[p++]}return new pe(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],A=t(c,n);e.setAttribute(a,A)}let r=this.morphAttributes;for(let a in r){let c=[],A=r[a];for(let h=0,u=A.length;h<u;h++){let d=A[h],p=t(d,n);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let A=o[a];e.addGroup(A.start,A.count,A.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let A in c)c[A]!==void 0&&(t[A]=c[A]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let A=n[c];t.data.attributes[c]=A.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let A=this.morphAttributes[c],h=[];for(let u=0,d=A.length;u<d;u++){let p=A[u];h.push(p.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let A in s){let h=s[A];this.setAttribute(A,h.clone(e))}let r=t.morphAttributes;for(let A in r){let h=[],u=r[A];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[A]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let A=0,h=o.length;A<h;A++){let u=o[A];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},BA=new se,Jn=new yr,tr=new Pn,bA=new L,er=new L,nr=new L,ir=new L,la=new L,sr=new L,TA=new L,rr=new L,ee=class extends fe{constructor(t=new De,e=new $e){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){sr.set(0,0,0);for(let c=0,A=r.length;c<A;c++){let h=a[c],u=r[c];h!==0&&(la.fromBufferAttribute(u,t),o?sr.addScaledVector(la,h):sr.addScaledVector(la.sub(e),h))}e.add(sr)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),tr.copy(n.boundingSphere),tr.applyMatrix4(r),Jn.copy(t.ray).recast(t.near),!(tr.containsPoint(Jn.origin)===!1&&(Jn.intersectSphere(tr,bA)===null||Jn.origin.distanceToSquared(bA)>(t.far-t.near)**2))&&(BA.copy(r).invert(),Jn.copy(t.ray).applyMatrix4(BA),!(n.boundingBox!==null&&Jn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Jn)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,A=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,_=d.length;m<_;m++){let f=d[m],l=o[f.materialIndex],E=Math.max(f.start,p.start),M=Math.min(a.count,Math.min(f.start+f.count,p.start+p.count));for(let v=E,b=M;v<b;v+=3){let C=a.getX(v),T=a.getX(v+1),I=a.getX(v+2);s=or(this,l,t,n,A,h,u,C,T,I),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let m=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let f=m,l=_;f<l;f+=3){let E=a.getX(f),M=a.getX(f+1),v=a.getX(f+2);s=or(this,o,t,n,A,h,u,E,M,v),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,_=d.length;m<_;m++){let f=d[m],l=o[f.materialIndex],E=Math.max(f.start,p.start),M=Math.min(c.count,Math.min(f.start+f.count,p.start+p.count));for(let v=E,b=M;v<b;v+=3){let C=v,T=v+1,I=v+2;s=or(this,l,t,n,A,h,u,C,T,I),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let m=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let f=m,l=_;f<l;f+=3){let E=f,M=f+1,v=f+2;s=or(this,o,t,n,A,h,u,E,M,v),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}}};function Ll(i,t,e,n,s,r,o,a){let c;if(t.side===ve?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===xn,a),c===null)return null;rr.copy(a),rr.applyMatrix4(i.matrixWorld);let A=e.ray.origin.distanceTo(rr);return A<e.near||A>e.far?null:{distance:A,point:rr.clone(),object:i}}function or(i,t,e,n,s,r,o,a,c,A){i.getVertexPosition(a,er),i.getVertexPosition(c,nr),i.getVertexPosition(A,ir);let h=Ll(i,t,e,n,er,nr,ir,TA);if(h){let u=new L;Rn.getBarycoord(TA,er,nr,ir,u),s&&(h.uv=Rn.getInterpolatedAttribute(s,a,c,A,u,new zt)),r&&(h.uv1=Rn.getInterpolatedAttribute(r,a,c,A,u,new zt)),o&&(h.normal=Rn.getInterpolatedAttribute(o,a,c,A,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:c,c:A,normal:new L,materialIndex:0};Rn.getNormal(er,nr,ir,d.normal),h.face=d,h.barycoord=u}return h}var cn=class i extends De{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],A=[],h=[],u=[],d=0,p=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ce(A,3)),this.setAttribute("normal",new ce(h,3)),this.setAttribute("uv",new ce(u,2));function m(_,f,l,E,M,v,b,C,T,I,w){let y=v/T,D=b/I,P=v/2,O=b/2,G=C/2,Y=T+1,H=I+1,j=0,Q=0,it=new L;for(let ot=0;ot<H;ot++){let yt=ot*D-O;for(let Qt=0;Qt<Y;Qt++){let qt=Qt*y-P;it[_]=qt*E,it[f]=yt*M,it[l]=G,A.push(it.x,it.y,it.z),it[_]=0,it[f]=0,it[l]=C>0?1:-1,h.push(it.x,it.y,it.z),u.push(Qt/T),u.push(1-ot/I),j+=1}}for(let ot=0;ot<I;ot++)for(let yt=0;yt<T;yt++){let Qt=d+yt+Y*ot,qt=d+yt+Y*(ot+1),jt=d+(yt+1)+Y*(ot+1),kt=d+(yt+1)+Y*ot;c.push(Qt,qt,kt),c.push(qt,jt,kt),Q+=6}a.addGroup(p,Q,w),p+=Q,d+=j}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ai(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ce(i){let t={};for(let e=0;e<i.length;e++){let n=ai(i[e]);for(let s in n)t[s]=n[s]}return t}function Nl(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function La(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Wt.workingColorSpace}var Sc={clone:ai,merge:Ce},Ol=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ql=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,tn=class extends wn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ol,this.fragmentShader=Ql,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ai(t.uniforms),this.uniformsGroups=Nl(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},ds=class extends fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=Ze,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},In=new L,DA=new zt,IA=new zt,Se=class extends ds{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=mr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ho*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return mr*2*Math.atan(Math.tan(Ho*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){In.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(In.x,In.y).multiplyScalar(-t/In.z),In.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(In.x,In.y).multiplyScalar(-t/In.z)}getViewSize(t,e){return this.getViewBounds(t,DA,IA),e.subVectors(IA,DA)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ho*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,A=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/A,s*=o.width/c,n*=o.height/A}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Bi=-90,bi=1,vr=class extends fe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Se(Bi,bi,t,e);s.layers=this.layers,this.add(s);let r=new Se(Bi,bi,t,e);r.layers=this.layers,this.add(r);let o=new Se(Bi,bi,t,e);o.layers=this.layers,this.add(o);let a=new Se(Bi,bi,t,e);a.layers=this.layers,this.add(a);let c=new Se(Bi,bi,t,e);c.layers=this.layers,this.add(c);let A=new Se(Bi,bi,t,e);A.layers=this.layers,this.add(A)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let A of e)this.remove(A);if(t===Ze)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===as)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let A of e)this.add(A),A.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,A,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,A),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},fs=class extends Te{constructor(t=[],e=ri,n,s,r,o,a,c,A,h){super(t,e,n,s,r,o,a,c,A,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},wr=class extends an{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new fs(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new cn(5,5,5),r=new tn({name:"CubemapFromEquirect",uniforms:ai(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ve,blending:Mn});r.uniforms.tEquirect.value=e;let o=new ee(s,r),a=e.minFilter;return e.minFilter===Qn&&(e.minFilter=je),new vr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Pe=class extends fe{constructor(){super(),this.isGroup=!0,this.type="Group"}},kl={type:"move"},Ui=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,A=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(A&&t.hand){o=!0;for(let _ of t.hand.values()){let f=e.getJointPose(_,n),l=this._getHandJoint(A,_);f!==null&&(l.matrix.fromArray(f.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,l.jointRadius=f.radius),l.visible=f!==null}let h=A.joints["index-finger-tip"],u=A.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,m=.005;A.inputState.pinching&&d>p+m?(A.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!A.inputState.pinching&&d<=p-m&&(A.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(kl)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),A!==null&&(A.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Pe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}};var ps=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Lt(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Pi=class extends fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new We,this.environmentIntensity=1,this.environmentRotation=new We,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Mr=class extends Te{constructor(t=null,e=1,n=1,s,r,o,a,c,A=Le,h=Le,u,d){super(null,o,a,c,A,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ms=class extends pe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ti=new se,RA=new se,ar=[],FA=new An,zl=new se,is=new ee,ss=new Pn,ti=class extends ee{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ms(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,zl)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new An),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ti),FA.copy(t.boundingBox).applyMatrix4(Ti),this.boundingBox.union(FA)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ti),ss.copy(t.boundingSphere).applyMatrix4(Ti),this.boundingSphere.union(ss)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(is.geometry=this.geometry,is.material=this.material,is.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ss.copy(this.boundingSphere),ss.applyMatrix4(n),t.ray.intersectsSphere(ss)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ti),RA.multiplyMatrices(n,Ti),is.matrixWorld=RA,is.raycast(t,ar);for(let o=0,a=ar.length;o<a;o++){let c=ar[o];c.instanceId=r,c.object=this,e.push(c)}ar.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ms(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Mr(new Float32Array(s*this.count),s,this.count,jr,nn));let r=this.morphTexture.source.data.data,o=0;for(let A=0;A<n.length;A++)o+=n[A];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ha=new L,Gl=new L,Hl=new Pt,on=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=ha.subVectors(n,e).cross(Gl.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(ha),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Hl.getNormalMatrix(t),s=this.coplanarPoint(ha).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},qn=new Pn,Vl=new zt(.5,.5),Ar=new L,Li=class{constructor(t=new on,e=new on,n=new on,s=new on,r=new on,o=new on){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ze,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],A=r[3],h=r[4],u=r[5],d=r[6],p=r[7],m=r[8],_=r[9],f=r[10],l=r[11],E=r[12],M=r[13],v=r[14],b=r[15];if(s[0].setComponents(A-o,p-h,l-m,b-E).normalize(),s[1].setComponents(A+o,p+h,l+m,b+E).normalize(),s[2].setComponents(A+a,p+u,l+_,b+M).normalize(),s[3].setComponents(A-a,p-u,l-_,b-M).normalize(),n)s[4].setComponents(c,d,f,v).normalize(),s[5].setComponents(A-c,p-d,l-f,b-v).normalize();else if(s[4].setComponents(A-c,p-d,l-f,b-v).normalize(),e===Ze)s[5].setComponents(A+c,p+d,l+f,b+v).normalize();else if(e===as)s[5].setComponents(c,d,f,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),qn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),qn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(qn)}intersectsSprite(t){qn.center.set(0,0,0);let e=Vl.distanceTo(t.center);return qn.radius=.7071067811865476+e,qn.applyMatrix4(t.matrixWorld),this.intersectsSphere(qn)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Ar.x=s.normal.x>0?t.max.x:t.min.x,Ar.y=s.normal.y>0?t.max.y:t.min.y,Ar.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ar)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ni=class extends Te{constructor(t,e,n,s,r,o,a,c,A){super(t,e,n,s,r,o,a,c,A),this.isCanvasTexture=!0,this.needsUpdate=!0}},gs=class extends Te{constructor(t,e,n=kn,s,r,o,a=Le,c=Le,A,h=Ii,u=1){if(h!==Ii&&h!==Gi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,o,a,c,h,n,A),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Fi(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},_s=class extends Te{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var ei=class i extends De{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],A=new L,h=new zt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let p=n+u/e*s;A.x=t*Math.cos(p),A.y=t*Math.sin(p),o.push(A.x,A.y,A.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ce(o,3)),this.setAttribute("normal",new ce(a,3)),this.setAttribute("uv",new ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ni=class i extends De{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let A=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],p=[],m=0,_=[],f=n/2,l=0;E(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ce(u,3)),this.setAttribute("normal",new ce(d,3)),this.setAttribute("uv",new ce(p,2));function E(){let v=new L,b=new L,C=0,T=(e-t)/n;for(let I=0;I<=r;I++){let w=[],y=I/r,D=y*(e-t)+t;for(let P=0;P<=s;P++){let O=P/s,G=O*c+a,Y=Math.sin(G),H=Math.cos(G);b.x=D*Y,b.y=-y*n+f,b.z=D*H,u.push(b.x,b.y,b.z),v.set(Y,T,H).normalize(),d.push(v.x,v.y,v.z),p.push(O,1-y),w.push(m++)}_.push(w)}for(let I=0;I<s;I++)for(let w=0;w<r;w++){let y=_[w][I],D=_[w+1][I],P=_[w+1][I+1],O=_[w][I+1];(t>0||w!==0)&&(h.push(y,D,O),C+=3),(e>0||w!==r-1)&&(h.push(D,P,O),C+=3)}A.addGroup(l,C,0),l+=C}function M(v){let b=m,C=new zt,T=new L,I=0,w=v===!0?t:e,y=v===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,f*y,0),d.push(0,y,0),p.push(.5,.5),m++;let D=m;for(let P=0;P<=s;P++){let G=P/s*c+a,Y=Math.cos(G),H=Math.sin(G);T.x=w*H,T.y=f*y,T.z=w*Y,u.push(T.x,T.y,T.z),d.push(0,y,0),C.x=Y*.5+.5,C.y=H*.5*y+.5,p.push(C.x,C.y),m++}for(let P=0;P<s;P++){let O=b+P,G=D+P;v===!0?h.push(G,G+1,O):h.push(G+1,G,O),I+=3}A.addGroup(l,I,v===!0?1:2),l+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},xs=class i extends ni{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Er=class i extends De{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),A(n),h(),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(r.slice(),3)),this.setAttribute("uv",new ce(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(E){let M=new L,v=new L,b=new L;for(let C=0;C<e.length;C+=3)p(e[C+0],M),p(e[C+1],v),p(e[C+2],b),c(M,v,b,E)}function c(E,M,v,b){let C=b+1,T=[];for(let I=0;I<=C;I++){T[I]=[];let w=E.clone().lerp(v,I/C),y=M.clone().lerp(v,I/C),D=C-I;for(let P=0;P<=D;P++)P===0&&I===C?T[I][P]=w:T[I][P]=w.clone().lerp(y,P/D)}for(let I=0;I<C;I++)for(let w=0;w<2*(C-I)-1;w++){let y=Math.floor(w/2);w%2===0?(d(T[I][y+1]),d(T[I+1][y]),d(T[I][y])):(d(T[I][y+1]),d(T[I+1][y+1]),d(T[I+1][y]))}}function A(E){let M=new L;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(E),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){let E=new L;for(let M=0;M<r.length;M+=3){E.x=r[M+0],E.y=r[M+1],E.z=r[M+2];let v=f(E)/2/Math.PI+.5,b=l(E)/Math.PI+.5;o.push(v,1-b)}m(),u()}function u(){for(let E=0;E<o.length;E+=6){let M=o[E+0],v=o[E+2],b=o[E+4],C=Math.max(M,v,b),T=Math.min(M,v,b);C>.9&&T<.1&&(M<.2&&(o[E+0]+=1),v<.2&&(o[E+2]+=1),b<.2&&(o[E+4]+=1))}}function d(E){r.push(E.x,E.y,E.z)}function p(E,M){let v=E*3;M.x=t[v+0],M.y=t[v+1],M.z=t[v+2]}function m(){let E=new L,M=new L,v=new L,b=new L,C=new zt,T=new zt,I=new zt;for(let w=0,y=0;w<r.length;w+=9,y+=6){E.set(r[w+0],r[w+1],r[w+2]),M.set(r[w+3],r[w+4],r[w+5]),v.set(r[w+6],r[w+7],r[w+8]),C.set(o[y+0],o[y+1]),T.set(o[y+2],o[y+3]),I.set(o[y+4],o[y+5]),b.copy(E).add(M).add(v).divideScalar(3);let D=f(b);_(C,y+0,E,D),_(T,y+2,M,D),_(I,y+4,v,D)}}function _(E,M,v,b){b<0&&E.x===1&&(o[M]=E.x-1),v.x===0&&v.z===0&&(o[M]=b/2/Math.PI+.5)}function f(E){return Math.atan2(E.z,-E.x)}function l(E){return Math.atan2(-E.y,Math.sqrt(E.x*E.x+E.z*E.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.details)}};var ys=class i extends Er{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Ln=class i extends De{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),A=a+1,h=c+1,u=t/a,d=e/c,p=[],m=[],_=[],f=[];for(let l=0;l<h;l++){let E=l*d-o;for(let M=0;M<A;M++){let v=M*u-r;m.push(v,-E,0),_.push(0,0,1),f.push(M/a),f.push(1-l/c)}}for(let l=0;l<c;l++)for(let E=0;E<a;E++){let M=E+A*l,v=E+A*(l+1),b=E+1+A*(l+1),C=E+1+A*l;p.push(M,v,C),p.push(v,b,C)}this.setIndex(p),this.setAttribute("position",new ce(m,3)),this.setAttribute("normal",new ce(_,3)),this.setAttribute("uv",new ce(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var vs=class i extends De{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),A=0,h=[],u=new L,d=new L,p=[],m=[],_=[],f=[];for(let l=0;l<=n;l++){let E=[],M=l/n,v=0;l===0&&o===0?v=.5/e:l===n&&c===Math.PI&&(v=-.5/e);for(let b=0;b<=e;b++){let C=b/e;u.x=-t*Math.cos(s+C*r)*Math.sin(o+M*a),u.y=t*Math.cos(o+M*a),u.z=t*Math.sin(s+C*r)*Math.sin(o+M*a),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),f.push(C+v,1-M),E.push(A++)}h.push(E)}for(let l=0;l<n;l++)for(let E=0;E<e;E++){let M=h[l][E+1],v=h[l][E],b=h[l+1][E],C=h[l+1][E+1];(l!==0||o>0)&&p.push(M,v,C),(l!==n-1||c<Math.PI)&&p.push(v,b,C)}this.setIndex(p),this.setAttribute("position",new ce(m,3)),this.setAttribute("normal",new ce(_,3)),this.setAttribute("uv",new ce(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ii=class extends wn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Io,this.normalScale=new zt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new We,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Oi=class extends wn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Io,this.normalScale=new zt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new We,this.combine=Vr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Sr=class extends wn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=uc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Cr=class extends wn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function cr(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Wl(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var si=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Br=class extends si{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:da,endingEnd:da}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case fa:r=t,a=2*e-n;break;case pa:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case fa:o=t,c=2*n-e;break;case pa:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let A=(n-e)*.5,h=this.valueSize;this._weightPrev=A/(e-a),this._weightNext=A/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,A=c-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,m=(n-e)/(s-e),_=m*m,f=_*m,l=-d*f+2*d*_-d*m,E=(1+d)*f+(-1.5-2*d)*_+(-.5+d)*m+1,M=(-1-p)*f+(1.5+p)*_+.5*m,v=p*f-p*_;for(let b=0;b!==a;++b)r[b]=l*o[h+b]+E*o[A+b]+M*o[c+b]+v*o[u+b];return r}},br=class extends si{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,A=c-a,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==a;++d)r[d]=o[A+d]*u+o[c+d]*h;return r}},Tr=class extends si{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ze=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=cr(e,this.TimeBufferType),this.values=cr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:cr(t.times,Array),values:cr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Tr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new br(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Br(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case rs:e=this.InterpolantFactoryMethodDiscrete;break;case pr:e=this.InterpolantFactoryMethodLinear;break;case lr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return rs;case this.InterpolantFactoryMethodLinear:return pr;case this.InterpolantFactoryMethodSmooth:return lr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&Wl(s))for(let a=0,c=s.length;a!==c;++a){let A=s[a];if(isNaN(A)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,A),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===lr,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,A=t[a],h=t[a+1];if(A!==h&&(a!==1||A!==t[0]))if(s)c=!0;else{let u=a*n,d=u-n,p=u+n;for(let m=0;m!==n;++m){let _=e[u+m];if(_!==e[d+m]||_!==e[p+m]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,d=o*n;for(let p=0;p!==n;++p)e[d+p]=e[u+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,A=0;A!==n;++A)e[c+A]=e[a+A];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ze.prototype.ValueTypeName="";ze.prototype.TimeBufferType=Float32Array;ze.prototype.ValueBufferType=Float32Array;ze.prototype.DefaultInterpolation=pr;var Nn=class extends ze{constructor(t,e,n){super(t,e,n)}};Nn.prototype.ValueTypeName="bool";Nn.prototype.ValueBufferType=Array;Nn.prototype.DefaultInterpolation=rs;Nn.prototype.InterpolantFactoryMethodLinear=void 0;Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var Dr=class extends ze{constructor(t,e,n,s){super(t,e,n,s)}};Dr.prototype.ValueTypeName="color";var Ir=class extends ze{constructor(t,e,n,s){super(t,e,n,s)}};Ir.prototype.ValueTypeName="number";var Rr=class extends si{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),A=t*a;for(let h=A+a;A!==h;A+=4)vn.slerpFlat(r,0,o,A-a,o,A,c);return r}},ws=class extends ze{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Rr(this.times,this.values,this.getValueSize(),t)}};ws.prototype.ValueTypeName="quaternion";ws.prototype.InterpolantFactoryMethodSmooth=void 0;var On=class extends ze{constructor(t,e,n){super(t,e,n)}};On.prototype.ValueTypeName="string";On.prototype.ValueBufferType=Array;On.prototype.DefaultInterpolation=rs;On.prototype.InterpolantFactoryMethodLinear=void 0;On.prototype.InterpolantFactoryMethodSmooth=void 0;var Fr=class extends ze{constructor(t,e,n,s){super(t,e,n,s)}};Fr.prototype.ValueTypeName="vector";var Ur=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,A=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return A.push(h,u),this},this.removeHandler=function(h){let u=A.indexOf(h);return u!==-1&&A.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=A.length;u<d;u+=2){let p=A[u],m=A[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Cc=new Ur,Pr=class{constructor(t){this.manager=t!==void 0?t:Cc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Pr.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ms=class extends fe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Lt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Es=class extends Ms{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Lt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},ua=new se,UA=new L,PA=new L,_a=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new zt(512,512),this.mapType=en,this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Li,this._frameExtents=new zt(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;UA.setFromMatrixPosition(t.matrixWorld),e.position.copy(UA),PA.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(PA),e.updateMatrixWorld(),ua.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ua,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ua)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Ss=class extends ds{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let A=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=A*this.view.offsetX,o=r+A*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},xa=class extends _a{constructor(){super(new Ss(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Cs=class extends Ms{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.target=new fe,this.shadow=new xa}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Lr=class extends Se{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Na="\\[\\]\\.:\\/",Yl=new RegExp("["+Na+"]","g"),Oa="[^"+Na+"]",Xl="[^"+Na.replace("\\.","")+"]",Jl=/((?:WC+[\/:])*)/.source.replace("WC",Oa),ql=/(WCOD+)?/.source.replace("WCOD",Xl),Kl=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Oa),Zl=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Oa),jl=new RegExp("^"+Jl+ql+Kl+Zl+"$"),$l=["material","materials","bones","map"],ya=class{constructor(t,e,n){let s=n||ie.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ie=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Yl,"")}static parseTrackName(t){let e=jl.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);$l.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let A=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===A){A=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(A!==void 0){if(t[A]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[A]}}let o=t[s];if(o===void 0){let A=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+A+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ie.Composite=ya;ie.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ie.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ie.prototype.GetterByBindingType=[ie.prototype._getValue_direct,ie.prototype._getValue_array,ie.prototype._getValue_arrayElement,ie.prototype._getValue_toArray];ie.prototype.SetterByBindingTypeAndVersioning=[[ie.prototype._setValue_direct,ie.prototype._setValue_direct_setNeedsUpdate,ie.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ie.prototype._setValue_array,ie.prototype._setValue_array_setNeedsUpdate,ie.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ie.prototype._setValue_arrayElement,ie.prototype._setValue_arrayElement_setNeedsUpdate,ie.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ie.prototype._setValue_fromArray,ie.prototype._setValue_fromArray_setNeedsUpdate,ie.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Zp=new Float32Array(1);function Qa(i,t,e,n){let s=th(n);switch(e){case Da:return i*t;case jr:return i*t/s.components*s.byteLength;case $r:return i*t/s.components*s.byteLength;case Ra:return i*t*2/s.components*s.byteLength;case to:return i*t*2/s.components*s.byteLength;case Ia:return i*t*3/s.components*s.byteLength;case Xe:return i*t*4/s.components*s.byteLength;case eo:return i*t*4/s.components*s.byteLength;case Ds:case Is:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Rs:case Fs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case io:case ro:return Math.max(i,16)*Math.max(t,8)/4;case no:case so:return Math.max(i,8)*Math.max(t,8)/2;case oo:case ao:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ao:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case co:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case lo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ho:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case uo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case fo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case po:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case mo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case go:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case _o:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case xo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case yo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case vo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case wo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Mo:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Eo:case So:case Co:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Bo:case bo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case To:case Do:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function th(i){switch(i){case en:case Ca:return{byteLength:1,components:1};case Qi:case Ba:case ki:return{byteLength:2,components:1};case Kr:case Zr:return{byteLength:2,components:4};case kn:case qr:case nn:return{byteLength:4,components:1};case ba:case Ta:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Kc(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function nh(i){let t=new WeakMap;function e(a,c){let A=a.array,h=a.usage,u=A.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,A,h),a.onUploadCallback();let p;if(A instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&A instanceof Float16Array)p=i.HALF_FLOAT;else if(A instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(A instanceof Int16Array)p=i.SHORT;else if(A instanceof Uint32Array)p=i.UNSIGNED_INT;else if(A instanceof Int32Array)p=i.INT;else if(A instanceof Int8Array)p=i.BYTE;else if(A instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(A instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+A);return{buffer:d,type:p,bytesPerElement:A.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,A){let h=c.array,u=c.updateRanges;if(i.bindBuffer(A,a),u.length===0)i.bufferSubData(A,0,h);else{u.sort((p,m)=>p.start-m.start);let d=0;for(let p=1;p<u.length;p++){let m=u[d],_=u[p];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let p=0,m=u.length;p<m;p++){let _=u[p];i.bufferSubData(A,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let A=t.get(a);if(A===void 0)t.set(a,e(a,c));else if(A.version<a.version){if(A.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(A.buffer,a,c),A.version=a.version}}return{get:s,remove:r,update:o}}var ih=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,rh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,oh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ah=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ah=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ch=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,lh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,uh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,dh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,fh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ph=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,mh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,gh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,_h=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,xh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,yh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,wh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Mh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Eh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Sh=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ch=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Bh=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,bh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Th=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Dh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ih=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Rh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Fh="gl_FragColor = linearToOutputTexel( gl_FragColor );",Uh=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ph=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Lh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Nh=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Oh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,kh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,zh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vh=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Wh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yh=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Xh=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Jh=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,qh=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Kh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zh=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,jh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,$h=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,tu=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,eu=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,nu=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,iu=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,su=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ru=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ou=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,au=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Au=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,cu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,lu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,hu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,uu=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,du=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,fu=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,pu=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,mu=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,gu=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,_u=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,xu=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yu=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,vu=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,wu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Eu=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Su=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Cu=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Bu=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,bu=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tu=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Du=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Iu=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Ru=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Fu=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Uu=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Pu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Lu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Nu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ou=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Qu=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ku=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,zu=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Gu=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Hu=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Vu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Wu=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Yu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Xu=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ju=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qu=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ku=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Zu=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ju=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,$u=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,td=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ed=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,nd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,id=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,od=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ad=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ad=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,cd=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ld=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,hd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,ud=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,dd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pd=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,md=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,gd=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_d=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,vd=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Md=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ed=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sd=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cd=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Bd=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bd=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Td=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dd=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Id=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Rd=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fd=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ud=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Pd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ot={alphahash_fragment:ih,alphahash_pars_fragment:sh,alphamap_fragment:rh,alphamap_pars_fragment:oh,alphatest_fragment:ah,alphatest_pars_fragment:Ah,aomap_fragment:ch,aomap_pars_fragment:lh,batching_pars_vertex:hh,batching_vertex:uh,begin_vertex:dh,beginnormal_vertex:fh,bsdfs:ph,iridescence_fragment:mh,bumpmap_pars_fragment:gh,clipping_planes_fragment:_h,clipping_planes_pars_fragment:xh,clipping_planes_pars_vertex:yh,clipping_planes_vertex:vh,color_fragment:wh,color_pars_fragment:Mh,color_pars_vertex:Eh,color_vertex:Sh,common:Ch,cube_uv_reflection_fragment:Bh,defaultnormal_vertex:bh,displacementmap_pars_vertex:Th,displacementmap_vertex:Dh,emissivemap_fragment:Ih,emissivemap_pars_fragment:Rh,colorspace_fragment:Fh,colorspace_pars_fragment:Uh,envmap_fragment:Ph,envmap_common_pars_fragment:Lh,envmap_pars_fragment:Nh,envmap_pars_vertex:Oh,envmap_physical_pars_fragment:qh,envmap_vertex:Qh,fog_vertex:kh,fog_pars_vertex:zh,fog_fragment:Gh,fog_pars_fragment:Hh,gradientmap_pars_fragment:Vh,lightmap_pars_fragment:Wh,lights_lambert_fragment:Yh,lights_lambert_pars_fragment:Xh,lights_pars_begin:Jh,lights_toon_fragment:Kh,lights_toon_pars_fragment:Zh,lights_phong_fragment:jh,lights_phong_pars_fragment:$h,lights_physical_fragment:tu,lights_physical_pars_fragment:eu,lights_fragment_begin:nu,lights_fragment_maps:iu,lights_fragment_end:su,logdepthbuf_fragment:ru,logdepthbuf_pars_fragment:ou,logdepthbuf_pars_vertex:au,logdepthbuf_vertex:Au,map_fragment:cu,map_pars_fragment:lu,map_particle_fragment:hu,map_particle_pars_fragment:uu,metalnessmap_fragment:du,metalnessmap_pars_fragment:fu,morphinstance_vertex:pu,morphcolor_vertex:mu,morphnormal_vertex:gu,morphtarget_pars_vertex:_u,morphtarget_vertex:xu,normal_fragment_begin:yu,normal_fragment_maps:vu,normal_pars_fragment:wu,normal_pars_vertex:Mu,normal_vertex:Eu,normalmap_pars_fragment:Su,clearcoat_normal_fragment_begin:Cu,clearcoat_normal_fragment_maps:Bu,clearcoat_pars_fragment:bu,iridescence_pars_fragment:Tu,opaque_fragment:Du,packing:Iu,premultiplied_alpha_fragment:Ru,project_vertex:Fu,dithering_fragment:Uu,dithering_pars_fragment:Pu,roughnessmap_fragment:Lu,roughnessmap_pars_fragment:Nu,shadowmap_pars_fragment:Ou,shadowmap_pars_vertex:Qu,shadowmap_vertex:ku,shadowmask_pars_fragment:zu,skinbase_vertex:Gu,skinning_pars_vertex:Hu,skinning_vertex:Vu,skinnormal_vertex:Wu,specularmap_fragment:Yu,specularmap_pars_fragment:Xu,tonemapping_fragment:Ju,tonemapping_pars_fragment:qu,transmission_fragment:Ku,transmission_pars_fragment:Zu,uv_pars_fragment:ju,uv_pars_vertex:$u,uv_vertex:td,worldpos_vertex:ed,background_vert:nd,background_frag:id,backgroundCube_vert:sd,backgroundCube_frag:rd,cube_vert:od,cube_frag:ad,depth_vert:Ad,depth_frag:cd,distanceRGBA_vert:ld,distanceRGBA_frag:hd,equirect_vert:ud,equirect_frag:dd,linedashed_vert:fd,linedashed_frag:pd,meshbasic_vert:md,meshbasic_frag:gd,meshlambert_vert:_d,meshlambert_frag:xd,meshmatcap_vert:yd,meshmatcap_frag:vd,meshnormal_vert:wd,meshnormal_frag:Md,meshphong_vert:Ed,meshphong_frag:Sd,meshphysical_vert:Cd,meshphysical_frag:Bd,meshtoon_vert:bd,meshtoon_frag:Td,points_vert:Dd,points_frag:Id,shadow_vert:Rd,shadow_frag:Fd,sprite_vert:Ud,sprite_frag:Pd},At={common:{diffuse:{value:new Lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Pt},alphaMap:{value:null},alphaMapTransform:{value:new Pt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Pt}},envmap:{envMap:{value:null},envMapRotation:{value:new Pt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Pt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Pt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Pt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Pt},normalScale:{value:new zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Pt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Pt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Pt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Pt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Lt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Pt},alphaTest:{value:0},uvTransform:{value:new Pt}},sprite:{diffuse:{value:new Lt(16777215)},opacity:{value:1},center:{value:new zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Pt},alphaMap:{value:null},alphaMapTransform:{value:new Pt},alphaTest:{value:0}}},hn={basic:{uniforms:Ce([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:Ot.meshbasic_vert,fragmentShader:Ot.meshbasic_frag},lambert:{uniforms:Ce([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Lt(0)}}]),vertexShader:Ot.meshlambert_vert,fragmentShader:Ot.meshlambert_frag},phong:{uniforms:Ce([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Lt(0)},specular:{value:new Lt(1118481)},shininess:{value:30}}]),vertexShader:Ot.meshphong_vert,fragmentShader:Ot.meshphong_frag},standard:{uniforms:Ce([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new Lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ot.meshphysical_vert,fragmentShader:Ot.meshphysical_frag},toon:{uniforms:Ce([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new Lt(0)}}]),vertexShader:Ot.meshtoon_vert,fragmentShader:Ot.meshtoon_frag},matcap:{uniforms:Ce([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:Ot.meshmatcap_vert,fragmentShader:Ot.meshmatcap_frag},points:{uniforms:Ce([At.points,At.fog]),vertexShader:Ot.points_vert,fragmentShader:Ot.points_frag},dashed:{uniforms:Ce([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ot.linedashed_vert,fragmentShader:Ot.linedashed_frag},depth:{uniforms:Ce([At.common,At.displacementmap]),vertexShader:Ot.depth_vert,fragmentShader:Ot.depth_frag},normal:{uniforms:Ce([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:Ot.meshnormal_vert,fragmentShader:Ot.meshnormal_frag},sprite:{uniforms:Ce([At.sprite,At.fog]),vertexShader:Ot.sprite_vert,fragmentShader:Ot.sprite_frag},background:{uniforms:{uvTransform:{value:new Pt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ot.background_vert,fragmentShader:Ot.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Pt}},vertexShader:Ot.backgroundCube_vert,fragmentShader:Ot.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ot.cube_vert,fragmentShader:Ot.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ot.equirect_vert,fragmentShader:Ot.equirect_frag},distanceRGBA:{uniforms:Ce([At.common,At.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ot.distanceRGBA_vert,fragmentShader:Ot.distanceRGBA_frag},shadow:{uniforms:Ce([At.lights,At.fog,{color:{value:new Lt(0)},opacity:{value:1}}]),vertexShader:Ot.shadow_vert,fragmentShader:Ot.shadow_frag}};hn.physical={uniforms:Ce([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Pt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Pt},clearcoatNormalScale:{value:new zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Pt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Pt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Pt},sheen:{value:0},sheenColor:{value:new Lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Pt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Pt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Pt},transmissionSamplerSize:{value:new zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Pt},attenuationDistance:{value:0},attenuationColor:{value:new Lt(0)},specularColor:{value:new Lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Pt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Pt},anisotropyVector:{value:new zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Pt}}]),vertexShader:Ot.meshphysical_vert,fragmentShader:Ot.meshphysical_frag};var Ro={r:0,b:0,g:0},Ai=new We,Ld=new se;function Nd(i,t,e,n,s,r,o){let a=new Lt(0),c=r===!0?0:1,A,h,u=null,d=0,p=null;function m(M){let v=M.isScene===!0?M.background:null;return v&&v.isTexture&&(v=(M.backgroundBlurriness>0?e:t).get(v)),v}function _(M){let v=!1,b=m(M);b===null?l(a,c):b&&b.isColor&&(l(b,1),v=!0);let C=i.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,o):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function f(M,v){let b=m(v);b&&(b.isCubeTexture||b.mapping===bs)?(h===void 0&&(h=new ee(new cn(1,1,1),new tn({name:"BackgroundCubeMaterial",uniforms:ai(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:ve,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,T,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ai.copy(v.backgroundRotation),Ai.x*=-1,Ai.y*=-1,Ai.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Ai.y*=-1,Ai.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ld.makeRotationFromEuler(Ai)),h.material.toneMapped=Wt.getTransfer(b.colorSpace)!==Jt,(u!==b||d!==b.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=b,d=b.version,p=i.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(A===void 0&&(A=new ee(new Ln(2,2),new tn({name:"BackgroundMaterial",uniforms:ai(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),A.geometry.deleteAttribute("normal"),Object.defineProperty(A.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(A)),A.material.uniforms.t2D.value=b,A.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,A.material.toneMapped=Wt.getTransfer(b.colorSpace)!==Jt,b.matrixAutoUpdate===!0&&b.updateMatrix(),A.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||d!==b.version||p!==i.toneMapping)&&(A.material.needsUpdate=!0,u=b,d=b.version,p=i.toneMapping),A.layers.enableAll(),M.unshift(A,A.geometry,A.material,0,0,null))}function l(M,v){M.getRGB(Ro,La(i)),n.buffers.color.setClear(Ro.r,Ro.g,Ro.b,v,o)}function E(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),A!==void 0&&(A.geometry.dispose(),A.material.dispose(),A=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,v=1){a.set(M),c=v,l(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,l(a,c)},render:_,addToRenderList:f,dispose:E}}function Od(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(y,D,P,O,G){let Y=!1,H=u(O,P,D);r!==H&&(r=H,A(r.object)),Y=p(y,O,P,G),Y&&m(y,O,P,G),G!==null&&t.update(G,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,v(y,D,P,O),G!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function c(){return i.createVertexArray()}function A(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function u(y,D,P){let O=P.wireframe===!0,G=n[y.id];G===void 0&&(G={},n[y.id]=G);let Y=G[D.id];Y===void 0&&(Y={},G[D.id]=Y);let H=Y[O];return H===void 0&&(H=d(c()),Y[O]=H),H}function d(y){let D=[],P=[],O=[];for(let G=0;G<e;G++)D[G]=0,P[G]=0,O[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:P,attributeDivisors:O,object:y,attributes:{},index:null}}function p(y,D,P,O){let G=r.attributes,Y=D.attributes,H=0,j=P.getAttributes();for(let Q in j)if(j[Q].location>=0){let ot=G[Q],yt=Y[Q];if(yt===void 0&&(Q==="instanceMatrix"&&y.instanceMatrix&&(yt=y.instanceMatrix),Q==="instanceColor"&&y.instanceColor&&(yt=y.instanceColor)),ot===void 0||ot.attribute!==yt||yt&&ot.data!==yt.data)return!0;H++}return r.attributesNum!==H||r.index!==O}function m(y,D,P,O){let G={},Y=D.attributes,H=0,j=P.getAttributes();for(let Q in j)if(j[Q].location>=0){let ot=Y[Q];ot===void 0&&(Q==="instanceMatrix"&&y.instanceMatrix&&(ot=y.instanceMatrix),Q==="instanceColor"&&y.instanceColor&&(ot=y.instanceColor));let yt={};yt.attribute=ot,ot&&ot.data&&(yt.data=ot.data),G[Q]=yt,H++}r.attributes=G,r.attributesNum=H,r.index=O}function _(){let y=r.newAttributes;for(let D=0,P=y.length;D<P;D++)y[D]=0}function f(y){l(y,0)}function l(y,D){let P=r.newAttributes,O=r.enabledAttributes,G=r.attributeDivisors;P[y]=1,O[y]===0&&(i.enableVertexAttribArray(y),O[y]=1),G[y]!==D&&(i.vertexAttribDivisor(y,D),G[y]=D)}function E(){let y=r.newAttributes,D=r.enabledAttributes;for(let P=0,O=D.length;P<O;P++)D[P]!==y[P]&&(i.disableVertexAttribArray(P),D[P]=0)}function M(y,D,P,O,G,Y,H){H===!0?i.vertexAttribIPointer(y,D,P,G,Y):i.vertexAttribPointer(y,D,P,O,G,Y)}function v(y,D,P,O){_();let G=O.attributes,Y=P.getAttributes(),H=D.defaultAttributeValues;for(let j in Y){let Q=Y[j];if(Q.location>=0){let it=G[j];if(it===void 0&&(j==="instanceMatrix"&&y.instanceMatrix&&(it=y.instanceMatrix),j==="instanceColor"&&y.instanceColor&&(it=y.instanceColor)),it!==void 0){let ot=it.normalized,yt=it.itemSize,Qt=t.get(it);if(Qt===void 0)continue;let qt=Qt.buffer,jt=Qt.type,kt=Qt.bytesPerElement,X=jt===i.INT||jt===i.UNSIGNED_INT||it.gpuType===qr;if(it.isInterleavedBufferAttribute){let K=it.data,q=K.stride,ct=it.offset;if(K.isInstancedInterleavedBuffer){for(let rt=0;rt<Q.locationSize;rt++)l(Q.location+rt,K.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let rt=0;rt<Q.locationSize;rt++)f(Q.location+rt);i.bindBuffer(i.ARRAY_BUFFER,qt);for(let rt=0;rt<Q.locationSize;rt++)M(Q.location+rt,yt/Q.locationSize,jt,ot,q*kt,(ct+yt/Q.locationSize*rt)*kt,X)}else{if(it.isInstancedBufferAttribute){for(let K=0;K<Q.locationSize;K++)l(Q.location+K,it.meshPerAttribute);y.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let K=0;K<Q.locationSize;K++)f(Q.location+K);i.bindBuffer(i.ARRAY_BUFFER,qt);for(let K=0;K<Q.locationSize;K++)M(Q.location+K,yt/Q.locationSize,jt,ot,yt*kt,yt/Q.locationSize*K*kt,X)}}else if(H!==void 0){let ot=H[j];if(ot!==void 0)switch(ot.length){case 2:i.vertexAttrib2fv(Q.location,ot);break;case 3:i.vertexAttrib3fv(Q.location,ot);break;case 4:i.vertexAttrib4fv(Q.location,ot);break;default:i.vertexAttrib1fv(Q.location,ot)}}}}E()}function b(){I();for(let y in n){let D=n[y];for(let P in D){let O=D[P];for(let G in O)h(O[G].object),delete O[G];delete D[P]}delete n[y]}}function C(y){if(n[y.id]===void 0)return;let D=n[y.id];for(let P in D){let O=D[P];for(let G in O)h(O[G].object),delete O[G];delete D[P]}delete n[y.id]}function T(y){for(let D in n){let P=n[D];if(P[y.id]===void 0)continue;let O=P[y.id];for(let G in O)h(O[G].object),delete O[G];delete P[y.id]}}function I(){w(),o=!0,r!==s&&(r=s,A(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:w,dispose:b,releaseStatesOfGeometry:C,releaseStatesOfProgram:T,initAttributes:_,enableAttribute:f,disableUnusedAttributes:E}}function Qd(i,t,e){let n;function s(A){n=A}function r(A,h){i.drawArrays(n,A,h),e.update(h,n,1)}function o(A,h,u){u!==0&&(i.drawArraysInstanced(n,A,h,u),e.update(h,n,u))}function a(A,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,A,0,h,0,u);let p=0;for(let m=0;m<u;m++)p+=h[m];e.update(p,n,1)}function c(A,h,u,d){if(u===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<A.length;m++)o(A[m],h[m],d[m]);else{p.multiDrawArraysInstancedWEBGL(n,A,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function kd(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==Xe&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let I=T===ki&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==en&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==nn&&!I)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let A=e.precision!==void 0?e.precision:"highp",h=c(A);h!==A&&(console.warn("THREE.WebGLRenderer:",A,"not supported, using",h,"instead."),A=h);let u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),f=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),l=i.getParameter(i.MAX_VERTEX_ATTRIBS),E=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=m>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:A,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:f,maxAttributes:l,maxVertexUniforms:E,maxVaryings:M,maxFragmentUniforms:v,vertexTextures:b,maxSamples:C}}function zd(i){let t=this,e=null,n=0,s=!1,r=!1,o=new on,a=new Pt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||n!==0||s;return s=d,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){let m=u.clippingPlanes,_=u.clipIntersection,f=u.clipShadows,l=i.get(u);if(!s||m===null||m.length===0||r&&!f)r?h(null):A();else{let E=r?0:n,M=E*4,v=l.clippingState||null;c.value=v,v=h(m,d,M,p);for(let b=0;b!==M;++b)v[b]=e[b];l.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=E}};function A(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,p,m){let _=u!==null?u.length:0,f=null;if(_!==0){if(f=c.value,m!==!0||f===null){let l=p+_*4,E=d.matrixWorldInverse;a.getNormalMatrix(E),(f===null||f.length<l)&&(f=new Float32Array(l));for(let M=0,v=p;M!==_;++M,v+=4)o.copy(u[M]).applyMatrix4(E,a),o.normal.toArray(f,v),f[v+3]=o.constant}c.value=f,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,f}}function Gd(i){let t=new WeakMap;function e(o,a){return a===Yr?o.mapping=ri:a===Xr&&(o.mapping=oi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Yr||a===Xr)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let A=new wr(c.height);return A.fromEquirectangularTexture(i,o),t.set(o,A),o.addEventListener("dispose",s),e(A.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Vi=4,Bc=[.125,.215,.35,.446,.526,.582],hi=20,ka=new Ss,bc=new Lt,za=null,Ga=0,Ha=0,Va=!1,li=(1+Math.sqrt(5))/2,Hi=1/li,Tc=[new L(-li,Hi,0),new L(li,Hi,0),new L(-Hi,0,li),new L(Hi,0,li),new L(0,li,-Hi),new L(0,li,Hi),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Hd=new L,Yi=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=Hd}=r;za=this._renderer.getRenderTarget(),Ga=this._renderer.getActiveCubeFace(),Ha=this._renderer.getActiveMipmapLevel(),Va=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Rc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ic(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(za,Ga,Ha),this._renderer.xr.enabled=Va,t.scissorTest=!1,Fo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ri||t.mapping===oi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),za=this._renderer.getRenderTarget(),Ga=this._renderer.getActiveCubeFace(),Ha=this._renderer.getActiveMipmapLevel(),Va=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:je,minFilter:je,generateMipmaps:!1,type:ki,format:Xe,colorSpace:$n,depthBuffer:!1},s=Dc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Dc(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Vd(r)),this._blurMaterial=Wd(r,t,e)}return s}_compileMaterial(t){let e=new ee(this._lodPlanes[0],t);this._renderer.compile(e,ka)}_sceneToCubeUV(t,e,n,s,r){let c=new Se(90,1,e,n),A=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,p=u.toneMapping;u.getClearColor(bc),u.toneMapping=En,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let _=new $e({name:"PMREM.Background",side:ve,depthWrite:!1,depthTest:!1}),f=new ee(new cn,_),l=!1,E=t.background;E?E.isColor&&(_.color.copy(E),t.background=null,l=!0):(_.color.copy(bc),l=!0);for(let M=0;M<6;M++){let v=M%3;v===0?(c.up.set(0,A[M],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[M],r.y,r.z)):v===1?(c.up.set(0,0,A[M]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[M],r.z)):(c.up.set(0,A[M],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[M]));let b=this._cubeSize;Fo(s,v*b,M>2?b:0,b,b),u.setRenderTarget(s),l&&u.render(f,c),u.render(t,c)}f.geometry.dispose(),f.material.dispose(),u.toneMapping=p,u.autoClear=d,t.background=E}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===ri||t.mapping===oi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Rc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ic());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ee(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;Fo(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,ka)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Tc[(s-r-1)%Tc.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,A=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new ee(this._lodPlanes[s],A),d=A.uniforms,p=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*hi-1),_=r/m,f=isFinite(r)?1+Math.floor(h*_):hi;f>hi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${hi}`);let l=[],E=0;for(let T=0;T<hi;++T){let I=T/_,w=Math.exp(-I*I/2);l.push(w),T===0?E+=w:T<f&&(E+=2*w)}for(let T=0;T<l.length;T++)l[T]=l[T]/E;d.envMap.value=t.texture,d.samples.value=f,d.weights.value=l,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:M}=this;d.dTheta.value=m,d.mipInt.value=M-n;let v=this._sizeLods[s],b=3*v*(s>M-Vi?s-M+Vi:0),C=4*(this._cubeSize-v);Fo(e,b,C,3*v,2*v),c.setRenderTarget(e),c.render(u,ka)}};function Vd(i){let t=[],e=[],n=[],s=i,r=i-Vi+1+Bc.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Vi?c=Bc[o-i+Vi-1]:o===0&&(c=0),n.push(c);let A=1/(a-2),h=-A,u=1+A,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,m=6,_=3,f=2,l=1,E=new Float32Array(_*m*p),M=new Float32Array(f*m*p),v=new Float32Array(l*m*p);for(let C=0;C<p;C++){let T=C%3*2/3-1,I=C>2?0:-1,w=[T,I,0,T+2/3,I,0,T+2/3,I+1,0,T,I,0,T+2/3,I+1,0,T,I+1,0];E.set(w,_*m*C),M.set(d,f*m*C);let y=[C,C,C,C,C,C];v.set(y,l*m*C)}let b=new De;b.setAttribute("position",new pe(E,_)),b.setAttribute("uv",new pe(M,f)),b.setAttribute("faceIndex",new pe(v,l)),t.push(b),s>Vi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Dc(i,t,e){let n=new an(i,t,e);return n.texture.mapping=bs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Fo(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Wd(i,t,e){let n=new Float32Array(hi),s=new L(0,1,0);return new tn({name:"SphericalGaussianBlur",defines:{n:hi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:tA(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function Ic(){return new tn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:tA(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function Rc(){return new tn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:tA(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Mn,depthTest:!1,depthWrite:!1})}function tA(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Yd(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,A=c===Yr||c===Xr,h=c===ri||c===oi;if(A||h){let u=t.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new Yi(i)),u=A?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let p=a.image;return A&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new Yi(i)),u=A?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0,A=6;for(let h=0;h<A;h++)a[h]!==void 0&&c++;return c===A}function r(a){let c=a.target;c.removeEventListener("dispose",r);let A=t.get(c);A!==void 0&&(t.delete(c),A.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Xd(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Ri("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Jd(i,t,e,n){let s={},r=new WeakMap;function o(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let m in d.attributes)t.remove(d.attributes[m]);d.removeEventListener("dispose",o),delete s[d.id];let p=r.get(d);p&&(t.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function c(u){let d=u.attributes;for(let p in d)t.update(d[p],i.ARRAY_BUFFER)}function A(u){let d=[],p=u.index,m=u.attributes.position,_=0;if(p!==null){let E=p.array;_=p.version;for(let M=0,v=E.length;M<v;M+=3){let b=E[M+0],C=E[M+1],T=E[M+2];d.push(b,C,C,T,T,b)}}else if(m!==void 0){let E=m.array;_=m.version;for(let M=0,v=E.length/3-1;M<v;M+=3){let b=M+0,C=M+1,T=M+2;d.push(b,C,C,T,T,b)}}else return;let f=new(Pa(d)?us:hs)(d,1);f.version=_;let l=r.get(u);l&&t.remove(l),r.set(u,f)}function h(u){let d=r.get(u);if(d){let p=u.index;p!==null&&d.version<p.version&&A(u)}else A(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function qd(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,p){i.drawElements(n,p,r,d*o),e.update(p,n,1)}function A(d,p,m){m!==0&&(i.drawElementsInstanced(n,p,r,d*o,m),e.update(p,n,m))}function h(d,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,m);let f=0;for(let l=0;l<m;l++)f+=p[l];e.update(f,n,1)}function u(d,p,m,_){if(m===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let l=0;l<d.length;l++)A(d[l]/o,p[l],_[l]);else{f.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,_,0,m);let l=0;for(let E=0;E<m;E++)l+=p[E]*_[E];e.update(l,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=A,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Kd(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Zd(i,t,e){let n=new WeakMap,s=new ae;function r(o,a,c){let A=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let w=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",w)};d!==void 0&&d.texture.dispose();let p=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,f=a.morphAttributes.position||[],l=a.morphAttributes.normal||[],E=a.morphAttributes.color||[],M=0;p===!0&&(M=1),m===!0&&(M=2),_===!0&&(M=3);let v=a.attributes.position.count*M,b=1;v>t.maxTextureSize&&(b=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let C=new Float32Array(v*b*4*u),T=new cs(C,v,b,u);T.type=nn,T.needsUpdate=!0;let I=M*4;for(let y=0;y<u;y++){let D=f[y],P=l[y],O=E[y],G=v*b*4*y;for(let Y=0;Y<D.count;Y++){let H=Y*I;p===!0&&(s.fromBufferAttribute(D,Y),C[G+H+0]=s.x,C[G+H+1]=s.y,C[G+H+2]=s.z,C[G+H+3]=0),m===!0&&(s.fromBufferAttribute(P,Y),C[G+H+4]=s.x,C[G+H+5]=s.y,C[G+H+6]=s.z,C[G+H+7]=0),_===!0&&(s.fromBufferAttribute(O,Y),C[G+H+8]=s.x,C[G+H+9]=s.y,C[G+H+10]=s.z,C[G+H+11]=O.itemSize===4?s.w:1)}}d={count:u,texture:T,size:new zt(v,b)},n.set(a,d),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let p=0;for(let _=0;_<A.length;_++)p+=A[_];let m=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",A)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function jd(i,t,e,n){let s=new WeakMap;function r(c){let A=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==A&&(t.update(u),s.set(u,A)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==A&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,A))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==A&&(d.update(),s.set(d,A))}return u}function o(){s=new WeakMap}function a(c){let A=c.target;A.removeEventListener("dispose",a),e.remove(A.instanceMatrix),A.instanceColor!==null&&e.remove(A.instanceColor)}return{update:r,dispose:o}}var Zc=new Te,Fc=new gs(1,1),jc=new cs,$c=new xr,tl=new fs,Uc=[],Pc=[],Lc=new Float32Array(16),Nc=new Float32Array(9),Oc=new Float32Array(4);function Xi(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Uc[s];if(r===void 0&&(r=new Float32Array(s),Uc[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function me(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ge(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Lo(i,t){let e=Pc[t];e===void 0&&(e=new Int32Array(t),Pc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function $d(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function tf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(me(e,t))return;i.uniform2fv(this.addr,t),ge(e,t)}}function ef(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(me(e,t))return;i.uniform3fv(this.addr,t),ge(e,t)}}function nf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(me(e,t))return;i.uniform4fv(this.addr,t),ge(e,t)}}function sf(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(me(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ge(e,t)}else{if(me(e,n))return;Oc.set(n),i.uniformMatrix2fv(this.addr,!1,Oc),ge(e,n)}}function rf(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(me(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ge(e,t)}else{if(me(e,n))return;Nc.set(n),i.uniformMatrix3fv(this.addr,!1,Nc),ge(e,n)}}function of(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(me(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ge(e,t)}else{if(me(e,n))return;Lc.set(n),i.uniformMatrix4fv(this.addr,!1,Lc),ge(e,n)}}function af(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Af(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(me(e,t))return;i.uniform2iv(this.addr,t),ge(e,t)}}function cf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(me(e,t))return;i.uniform3iv(this.addr,t),ge(e,t)}}function lf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(me(e,t))return;i.uniform4iv(this.addr,t),ge(e,t)}}function hf(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function uf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(me(e,t))return;i.uniform2uiv(this.addr,t),ge(e,t)}}function df(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(me(e,t))return;i.uniform3uiv(this.addr,t),ge(e,t)}}function ff(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(me(e,t))return;i.uniform4uiv(this.addr,t),ge(e,t)}}function pf(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Fc.compareFunction=Fa,r=Fc):r=Zc,e.setTexture2D(t||r,s)}function mf(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||$c,s)}function gf(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||tl,s)}function _f(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||jc,s)}function xf(i){switch(i){case 5126:return $d;case 35664:return tf;case 35665:return ef;case 35666:return nf;case 35674:return sf;case 35675:return rf;case 35676:return of;case 5124:case 35670:return af;case 35667:case 35671:return Af;case 35668:case 35672:return cf;case 35669:case 35673:return lf;case 5125:return hf;case 36294:return uf;case 36295:return df;case 36296:return ff;case 35678:case 36198:case 36298:case 36306:case 35682:return pf;case 35679:case 36299:case 36307:return mf;case 35680:case 36300:case 36308:case 36293:return gf;case 36289:case 36303:case 36311:case 36292:return _f}}function yf(i,t){i.uniform1fv(this.addr,t)}function vf(i,t){let e=Xi(t,this.size,2);i.uniform2fv(this.addr,e)}function wf(i,t){let e=Xi(t,this.size,3);i.uniform3fv(this.addr,e)}function Mf(i,t){let e=Xi(t,this.size,4);i.uniform4fv(this.addr,e)}function Ef(i,t){let e=Xi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Sf(i,t){let e=Xi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Cf(i,t){let e=Xi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Bf(i,t){i.uniform1iv(this.addr,t)}function bf(i,t){i.uniform2iv(this.addr,t)}function Tf(i,t){i.uniform3iv(this.addr,t)}function Df(i,t){i.uniform4iv(this.addr,t)}function If(i,t){i.uniform1uiv(this.addr,t)}function Rf(i,t){i.uniform2uiv(this.addr,t)}function Ff(i,t){i.uniform3uiv(this.addr,t)}function Uf(i,t){i.uniform4uiv(this.addr,t)}function Pf(i,t,e){let n=this.cache,s=t.length,r=Lo(e,s);me(n,r)||(i.uniform1iv(this.addr,r),ge(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Zc,r[o])}function Lf(i,t,e){let n=this.cache,s=t.length,r=Lo(e,s);me(n,r)||(i.uniform1iv(this.addr,r),ge(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||$c,r[o])}function Nf(i,t,e){let n=this.cache,s=t.length,r=Lo(e,s);me(n,r)||(i.uniform1iv(this.addr,r),ge(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||tl,r[o])}function Of(i,t,e){let n=this.cache,s=t.length,r=Lo(e,s);me(n,r)||(i.uniform1iv(this.addr,r),ge(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||jc,r[o])}function Qf(i){switch(i){case 5126:return yf;case 35664:return vf;case 35665:return wf;case 35666:return Mf;case 35674:return Ef;case 35675:return Sf;case 35676:return Cf;case 5124:case 35670:return Bf;case 35667:case 35671:return bf;case 35668:case 35672:return Tf;case 35669:case 35673:return Df;case 5125:return If;case 36294:return Rf;case 36295:return Ff;case 36296:return Uf;case 35678:case 36198:case 36298:case 36306:case 35682:return Pf;case 35679:case 36299:case 36307:return Lf;case 35680:case 36300:case 36308:case 36293:return Nf;case 36289:case 36303:case 36311:case 36292:return Of}}var Ya=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=xf(e.type)}},Xa=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Qf(e.type)}},Ja=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Wa=/(\w+)(\])?(\[|\.)?/g;function Qc(i,t){i.seq.push(t),i.map[t.id]=t}function kf(i,t,e){let n=i.name,s=n.length;for(Wa.lastIndex=0;;){let r=Wa.exec(n),o=Wa.lastIndex,a=r[1],c=r[2]==="]",A=r[3];if(c&&(a=a|0),A===void 0||A==="["&&o+2===s){Qc(e,A===void 0?new Ya(a,i,t):new Xa(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Ja(a),Qc(e,u)),e=u}}}var Wi=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);kf(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function kc(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var zf=37297,Gf=0;function Hf(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var zc=new Pt;function Vf(i){Wt._getMatrix(zc,Wt.workingColorSpace,i);let t=`mat3( ${zc.elements.map(e=>e.toFixed(4))} )`;switch(Wt.getTransfer(i)){case os:return[t,"LinearTransferOETF"];case Jt:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Gc(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Hf(i.getShaderSource(t),a)}else return r}function Wf(i,t){let e=Vf(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Yf(i,t){let e;switch(t){case rc:e="Linear";break;case oc:e="Reinhard";break;case ac:e="Cineon";break;case Wr:e="ACESFilmic";break;case cc:e="AgX";break;case lc:e="Neutral";break;case Ac:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Uo=new L;function Xf(){Wt.getLuminanceCoefficients(Uo);let i=Uo.x.toFixed(4),t=Uo.y.toFixed(4),e=Uo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Jf(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ps).join(`
`)}function qf(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Kf(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Ps(i){return i!==""}function Hc(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Vc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Zf=/^[ \t]*#include +<([\w\d./]+)>/gm;function qa(i){return i.replace(Zf,$f)}var jf=new Map;function $f(i,t){let e=Ot[t];if(e===void 0){let n=jf.get(t);if(n!==void 0)e=Ot[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return qa(e)}var tp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wc(i){return i.replace(tp,ep)}function ep(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Yc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function np(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Bs?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===OA?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ln&&(t="SHADOWMAP_TYPE_VSM"),t}function ip(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ri:case oi:t="ENVMAP_TYPE_CUBE";break;case bs:t="ENVMAP_TYPE_CUBE_UV";break}return t}function sp(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===oi&&(t="ENVMAP_MODE_REFRACTION"),t}function rp(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Vr:t="ENVMAP_BLENDING_MULTIPLY";break;case ic:t="ENVMAP_BLENDING_MIX";break;case sc:t="ENVMAP_BLENDING_ADD";break}return t}function op(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function ap(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=np(e),A=ip(e),h=sp(e),u=rp(e),d=op(e),p=Jf(e),m=qf(r),_=s.createProgram(),f,l,E=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ps).join(`
`),f.length>0&&(f+=`
`),l=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ps).join(`
`),l.length>0&&(l+=`
`)):(f=[Yc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ps).join(`
`),l=[Yc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+A:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==En?"#define TONE_MAPPING":"",e.toneMapping!==En?Ot.tonemapping_pars_fragment:"",e.toneMapping!==En?Yf("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ot.colorspace_pars_fragment,Wf("linearToOutputTexel",e.outputColorSpace),Xf(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ps).join(`
`)),o=qa(o),o=Hc(o,e),o=Vc(o,e),a=qa(a),a=Hc(a,e),a=Vc(a,e),o=Wc(o),a=Wc(a),e.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,f=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,l=["#define varying in",e.glslVersion===Ua?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ua?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+l);let M=E+f+o,v=E+l+a,b=kc(s,s.VERTEX_SHADER,M),C=kc(s,s.FRAGMENT_SHADER,v);s.attachShader(_,b),s.attachShader(_,C),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function T(D){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(_)||"",O=s.getShaderInfoLog(b)||"",G=s.getShaderInfoLog(C)||"",Y=P.trim(),H=O.trim(),j=G.trim(),Q=!0,it=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(Q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,b,C);else{let ot=Gc(s,b,"vertex"),yt=Gc(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+Y+`
`+ot+`
`+yt)}else Y!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Y):(H===""||j==="")&&(it=!1);it&&(D.diagnostics={runnable:Q,programLog:Y,vertexShader:{log:H,prefix:f},fragmentShader:{log:j,prefix:l}})}s.deleteShader(b),s.deleteShader(C),I=new Wi(s,_),w=Kf(s,_)}let I;this.getUniforms=function(){return I===void 0&&T(this),I};let w;this.getAttributes=function(){return w===void 0&&T(this),w};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(_,zf)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Gf++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=C,this}var Ap=0,Ka=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Za(t),e.set(t,n)),n}},Za=class{constructor(t){this.id=Ap++,this.code=t,this.usedTimes=0}};function cp(i,t,e,n,s,r,o){let a=new ls,c=new Ka,A=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(w){return A.add(w),w===0?"uv":`uv${w}`}function f(w,y,D,P,O){let G=P.fog,Y=O.geometry,H=w.isMeshStandardMaterial?P.environment:null,j=(w.isMeshStandardMaterial?e:t).get(w.envMap||H),Q=j&&j.mapping===bs?j.image.height:null,it=m[w.type];w.precision!==null&&(p=s.getMaxPrecision(w.precision),p!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",p,"instead."));let ot=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,yt=ot!==void 0?ot.length:0,Qt=0;Y.morphAttributes.position!==void 0&&(Qt=1),Y.morphAttributes.normal!==void 0&&(Qt=2),Y.morphAttributes.color!==void 0&&(Qt=3);let qt,jt,kt,X;if(it){let Xt=hn[it];qt=Xt.vertexShader,jt=Xt.fragmentShader}else qt=w.vertexShader,jt=w.fragmentShader,c.update(w),kt=c.getVertexShaderID(w),X=c.getFragmentShaderID(w);let K=i.getRenderTarget(),q=i.state.buffers.depth.getReversed(),ct=O.isInstancedMesh===!0,rt=O.isBatchedMesh===!0,_t=!!w.map,Gt=!!w.matcap,B=!!j,It=!!w.aoMap,wt=!!w.lightMap,pt=!!w.bumpMap,dt=!!w.normalMap,$t=!!w.displacementMap,mt=!!w.emissiveMap,Ut=!!w.metalnessMap,ue=!!w.roughnessMap,le=w.anisotropy>0,S=w.clearcoat>0,g=w.dispersion>0,N=w.iridescence>0,W=w.sheen>0,Z=w.transmission>0,V=le&&!!w.anisotropyMap,Ct=S&&!!w.clearcoatMap,st=S&&!!w.clearcoatNormalMap,Mt=S&&!!w.clearcoatRoughnessMap,Et=N&&!!w.iridescenceMap,et=N&&!!w.iridescenceThicknessMap,ut=W&&!!w.sheenColorMap,Dt=W&&!!w.sheenRoughnessMap,St=!!w.specularMap,lt=!!w.specularColorMap,Nt=!!w.specularIntensityMap,R=Z&&!!w.transmissionMap,nt=Z&&!!w.thicknessMap,at=!!w.gradientMap,gt=!!w.alphaMap,$=w.alphaTest>0,J=!!w.alphaHash,vt=!!w.extensions,Ft=En;w.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ft=i.toneMapping);let te={shaderID:it,shaderType:w.type,shaderName:w.name,vertexShader:qt,fragmentShader:jt,defines:w.defines,customVertexShaderID:kt,customFragmentShaderID:X,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:p,batching:rt,batchingColor:rt&&O._colorsTexture!==null,instancing:ct,instancingColor:ct&&O.instanceColor!==null,instancingMorph:ct&&O.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:$n,alphaToCoverage:!!w.alphaToCoverage,map:_t,matcap:Gt,envMap:B,envMapMode:B&&j.mapping,envMapCubeUVHeight:Q,aoMap:It,lightMap:wt,bumpMap:pt,normalMap:dt,displacementMap:d&&$t,emissiveMap:mt,normalMapObjectSpace:dt&&w.normalMapType===fc,normalMapTangentSpace:dt&&w.normalMapType===Io,metalnessMap:Ut,roughnessMap:ue,anisotropy:le,anisotropyMap:V,clearcoat:S,clearcoatMap:Ct,clearcoatNormalMap:st,clearcoatRoughnessMap:Mt,dispersion:g,iridescence:N,iridescenceMap:Et,iridescenceThicknessMap:et,sheen:W,sheenColorMap:ut,sheenRoughnessMap:Dt,specularMap:St,specularColorMap:lt,specularIntensityMap:Nt,transmission:Z,transmissionMap:R,thicknessMap:nt,gradientMap:at,opaque:w.transparent===!1&&w.blending===Zn&&w.alphaToCoverage===!1,alphaMap:gt,alphaTest:$,alphaHash:J,combine:w.combine,mapUv:_t&&_(w.map.channel),aoMapUv:It&&_(w.aoMap.channel),lightMapUv:wt&&_(w.lightMap.channel),bumpMapUv:pt&&_(w.bumpMap.channel),normalMapUv:dt&&_(w.normalMap.channel),displacementMapUv:$t&&_(w.displacementMap.channel),emissiveMapUv:mt&&_(w.emissiveMap.channel),metalnessMapUv:Ut&&_(w.metalnessMap.channel),roughnessMapUv:ue&&_(w.roughnessMap.channel),anisotropyMapUv:V&&_(w.anisotropyMap.channel),clearcoatMapUv:Ct&&_(w.clearcoatMap.channel),clearcoatNormalMapUv:st&&_(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Mt&&_(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Et&&_(w.iridescenceMap.channel),iridescenceThicknessMapUv:et&&_(w.iridescenceThicknessMap.channel),sheenColorMapUv:ut&&_(w.sheenColorMap.channel),sheenRoughnessMapUv:Dt&&_(w.sheenRoughnessMap.channel),specularMapUv:St&&_(w.specularMap.channel),specularColorMapUv:lt&&_(w.specularColorMap.channel),specularIntensityMapUv:Nt&&_(w.specularIntensityMap.channel),transmissionMapUv:R&&_(w.transmissionMap.channel),thicknessMapUv:nt&&_(w.thicknessMap.channel),alphaMapUv:gt&&_(w.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(dt||le),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!Y.attributes.uv&&(_t||gt),fog:!!G,useFog:w.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:q,skinning:O.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:yt,morphTextureStride:Qt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ft,decodeVideoTexture:_t&&w.map.isVideoTexture===!0&&Wt.getTransfer(w.map.colorSpace)===Jt,decodeVideoTextureEmissive:mt&&w.emissiveMap.isVideoTexture===!0&&Wt.getTransfer(w.emissiveMap.colorSpace)===Jt,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===Ye,flipSided:w.side===ve,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:vt&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(vt&&w.extensions.multiDraw===!0||rt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return te.vertexUv1s=A.has(1),te.vertexUv2s=A.has(2),te.vertexUv3s=A.has(3),A.clear(),te}function l(w){let y=[];if(w.shaderID?y.push(w.shaderID):(y.push(w.customVertexShaderID),y.push(w.customFragmentShaderID)),w.defines!==void 0)for(let D in w.defines)y.push(D),y.push(w.defines[D]);return w.isRawShaderMaterial===!1&&(E(y,w),M(y,w),y.push(i.outputColorSpace)),y.push(w.customProgramCacheKey),y.join()}function E(w,y){w.push(y.precision),w.push(y.outputColorSpace),w.push(y.envMapMode),w.push(y.envMapCubeUVHeight),w.push(y.mapUv),w.push(y.alphaMapUv),w.push(y.lightMapUv),w.push(y.aoMapUv),w.push(y.bumpMapUv),w.push(y.normalMapUv),w.push(y.displacementMapUv),w.push(y.emissiveMapUv),w.push(y.metalnessMapUv),w.push(y.roughnessMapUv),w.push(y.anisotropyMapUv),w.push(y.clearcoatMapUv),w.push(y.clearcoatNormalMapUv),w.push(y.clearcoatRoughnessMapUv),w.push(y.iridescenceMapUv),w.push(y.iridescenceThicknessMapUv),w.push(y.sheenColorMapUv),w.push(y.sheenRoughnessMapUv),w.push(y.specularMapUv),w.push(y.specularColorMapUv),w.push(y.specularIntensityMapUv),w.push(y.transmissionMapUv),w.push(y.thicknessMapUv),w.push(y.combine),w.push(y.fogExp2),w.push(y.sizeAttenuation),w.push(y.morphTargetsCount),w.push(y.morphAttributeCount),w.push(y.numDirLights),w.push(y.numPointLights),w.push(y.numSpotLights),w.push(y.numSpotLightMaps),w.push(y.numHemiLights),w.push(y.numRectAreaLights),w.push(y.numDirLightShadows),w.push(y.numPointLightShadows),w.push(y.numSpotLightShadows),w.push(y.numSpotLightShadowsWithMaps),w.push(y.numLightProbes),w.push(y.shadowMapType),w.push(y.toneMapping),w.push(y.numClippingPlanes),w.push(y.numClipIntersection),w.push(y.depthPacking)}function M(w,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),y.gradientMap&&a.enable(22),w.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),w.push(a.mask)}function v(w){let y=m[w.type],D;if(y){let P=hn[y];D=Sc.clone(P.uniforms)}else D=w.uniforms;return D}function b(w,y){let D;for(let P=0,O=h.length;P<O;P++){let G=h[P];if(G.cacheKey===y){D=G,++D.usedTimes;break}}return D===void 0&&(D=new ap(i,y,w,r),h.push(D)),D}function C(w){if(--w.usedTimes===0){let y=h.indexOf(w);h[y]=h[h.length-1],h.pop(),w.destroy()}}function T(w){c.remove(w)}function I(){c.dispose()}return{getParameters:f,getProgramCacheKey:l,getUniforms:v,acquireProgram:b,releaseProgram:C,releaseShaderCache:T,programs:h,dispose:I}}function lp(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function hp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Xc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Jc(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,d,p,m,_,f){let l=i[t];return l===void 0?(l={id:u.id,object:u,geometry:d,material:p,groupOrder:m,renderOrder:u.renderOrder,z:_,group:f},i[t]=l):(l.id=u.id,l.object=u,l.geometry=d,l.material=p,l.groupOrder=m,l.renderOrder=u.renderOrder,l.z=_,l.group=f),t++,l}function a(u,d,p,m,_,f){let l=o(u,d,p,m,_,f);p.transmission>0?n.push(l):p.transparent===!0?s.push(l):e.push(l)}function c(u,d,p,m,_,f){let l=o(u,d,p,m,_,f);p.transmission>0?n.unshift(l):p.transparent===!0?s.unshift(l):e.unshift(l)}function A(u,d){e.length>1&&e.sort(u||hp),n.length>1&&n.sort(d||Xc),s.length>1&&s.sort(d||Xc)}function h(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:A}}function up(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Jc,i.set(n,[o])):s>=r.length?(o=new Jc,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function dp(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Lt};break;case"SpotLight":e={position:new L,direction:new L,color:new Lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Lt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Lt,groundColor:new Lt};break;case"RectAreaLight":e={color:new Lt,position:new L,halfWidth:new L,halfHeight:new L};break}return i[t.id]=e,e}}}function fp(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var pp=0;function mp(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function gp(i){let t=new dp,e=fp(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let A=0;A<9;A++)n.probe.push(new L);let s=new L,r=new se,o=new se;function a(A){let h=0,u=0,d=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let p=0,m=0,_=0,f=0,l=0,E=0,M=0,v=0,b=0,C=0,T=0;A.sort(mp);for(let w=0,y=A.length;w<y;w++){let D=A[w],P=D.color,O=D.intensity,G=D.distance,Y=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)h+=P.r*O,u+=P.g*O,d+=P.b*O;else if(D.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(D.sh.coefficients[H],O);T++}else if(D.isDirectionalLight){let H=t.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let j=D.shadow,Q=e.get(D);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,n.directionalShadow[p]=Q,n.directionalShadowMap[p]=Y,n.directionalShadowMatrix[p]=D.shadow.matrix,E++}n.directional[p]=H,p++}else if(D.isSpotLight){let H=t.get(D);H.position.setFromMatrixPosition(D.matrixWorld),H.color.copy(P).multiplyScalar(O),H.distance=G,H.coneCos=Math.cos(D.angle),H.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),H.decay=D.decay,n.spot[_]=H;let j=D.shadow;if(D.map&&(n.spotLightMap[b]=D.map,b++,j.updateMatrices(D),D.castShadow&&C++),n.spotLightMatrix[_]=j.matrix,D.castShadow){let Q=e.get(D);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,n.spotShadow[_]=Q,n.spotShadowMap[_]=Y,v++}_++}else if(D.isRectAreaLight){let H=t.get(D);H.color.copy(P).multiplyScalar(O),H.halfWidth.set(D.width*.5,0,0),H.halfHeight.set(0,D.height*.5,0),n.rectArea[f]=H,f++}else if(D.isPointLight){let H=t.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),H.distance=D.distance,H.decay=D.decay,D.castShadow){let j=D.shadow,Q=e.get(D);Q.shadowIntensity=j.intensity,Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,Q.shadowCameraNear=j.camera.near,Q.shadowCameraFar=j.camera.far,n.pointShadow[m]=Q,n.pointShadowMap[m]=Y,n.pointShadowMatrix[m]=D.shadow.matrix,M++}n.point[m]=H,m++}else if(D.isHemisphereLight){let H=t.get(D);H.skyColor.copy(D.color).multiplyScalar(O),H.groundColor.copy(D.groundColor).multiplyScalar(O),n.hemi[l]=H,l++}}f>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let I=n.hash;(I.directionalLength!==p||I.pointLength!==m||I.spotLength!==_||I.rectAreaLength!==f||I.hemiLength!==l||I.numDirectionalShadows!==E||I.numPointShadows!==M||I.numSpotShadows!==v||I.numSpotMaps!==b||I.numLightProbes!==T)&&(n.directional.length=p,n.spot.length=_,n.rectArea.length=f,n.point.length=m,n.hemi.length=l,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=E,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=v+b-C,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=T,I.directionalLength=p,I.pointLength=m,I.spotLength=_,I.rectAreaLength=f,I.hemiLength=l,I.numDirectionalShadows=E,I.numPointShadows=M,I.numSpotShadows=v,I.numSpotMaps=b,I.numLightProbes=T,n.version=pp++)}function c(A,h){let u=0,d=0,p=0,m=0,_=0,f=h.matrixWorldInverse;for(let l=0,E=A.length;l<E;l++){let M=A[l];if(M.isDirectionalLight){let v=n.directional[u];v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(f),u++}else if(M.isSpotLight){let v=n.spot[p];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(f),v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(f),p++}else if(M.isRectAreaLight){let v=n.rectArea[m];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(f),o.identity(),r.copy(M.matrixWorld),r.premultiply(f),o.extractRotation(r),v.halfWidth.set(M.width*.5,0,0),v.halfHeight.set(0,M.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),m++}else if(M.isPointLight){let v=n.point[d];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(f),d++}else if(M.isHemisphereLight){let v=n.hemi[_];v.direction.setFromMatrixPosition(M.matrixWorld),v.direction.transformDirection(f),_++}}}return{setup:a,setupView:c,state:n}}function qc(i){let t=new gp(i),e=[],n=[];function s(h){A.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}let A={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:A,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function _p(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new qc(i),t.set(s,[a])):r>=o.length?(a=new qc(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var xp=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yp=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function vp(i,t,e){let n=new Li,s=new zt,r=new zt,o=new ae,a=new Sr({depthPacking:dc}),c=new Cr,A={},h=e.maxTextureSize,u={[xn]:ve,[ve]:xn,[Ye]:Ye},d=new tn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new zt},radius:{value:4}},vertexShader:xp,fragmentShader:yp}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let m=new De;m.setAttribute("position",new pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new ee(m,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Bs;let l=this.type;this.render=function(C,T,I){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||C.length===0)return;let w=i.getRenderTarget(),y=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),P=i.state;P.setBlending(Mn),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let O=l!==ln&&this.type===ln,G=l===ln&&this.type!==ln;for(let Y=0,H=C.length;Y<H;Y++){let j=C[Y],Q=j.shadow;if(Q===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(Q.autoUpdate===!1&&Q.needsUpdate===!1)continue;s.copy(Q.mapSize);let it=Q.getFrameExtents();if(s.multiply(it),r.copy(Q.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/it.x),s.x=r.x*it.x,Q.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/it.y),s.y=r.y*it.y,Q.mapSize.y=r.y)),Q.map===null||O===!0||G===!0){let yt=this.type!==ln?{minFilter:Le,magFilter:Le}:{};Q.map!==null&&Q.map.dispose(),Q.map=new an(s.x,s.y,yt),Q.map.texture.name=j.name+".shadowMap",Q.camera.updateProjectionMatrix()}i.setRenderTarget(Q.map),i.clear();let ot=Q.getViewportCount();for(let yt=0;yt<ot;yt++){let Qt=Q.getViewport(yt);o.set(r.x*Qt.x,r.y*Qt.y,r.x*Qt.z,r.y*Qt.w),P.viewport(o),Q.updateMatrices(j,yt),n=Q.getFrustum(),v(T,I,Q.camera,j,this.type)}Q.isPointLightShadow!==!0&&this.type===ln&&E(Q,I),Q.needsUpdate=!1}l=this.type,f.needsUpdate=!1,i.setRenderTarget(w,y,D)};function E(C,T){let I=t.update(_);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,p.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new an(s.x,s.y)),d.uniforms.shadow_pass.value=C.map.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(T,null,I,d,_,null),p.uniforms.shadow_pass.value=C.mapPass.texture,p.uniforms.resolution.value=C.mapSize,p.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(T,null,I,p,_,null)}function M(C,T,I,w){let y=null,D=I.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(D!==void 0)y=D;else if(y=I.isPointLight===!0?c:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let P=y.uuid,O=T.uuid,G=A[P];G===void 0&&(G={},A[P]=G);let Y=G[O];Y===void 0&&(Y=y.clone(),G[O]=Y,T.addEventListener("dispose",b)),y=Y}if(y.visible=T.visible,y.wireframe=T.wireframe,w===ln?y.side=T.shadowSide!==null?T.shadowSide:T.side:y.side=T.shadowSide!==null?T.shadowSide:u[T.side],y.alphaMap=T.alphaMap,y.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,y.map=T.map,y.clipShadows=T.clipShadows,y.clippingPlanes=T.clippingPlanes,y.clipIntersection=T.clipIntersection,y.displacementMap=T.displacementMap,y.displacementScale=T.displacementScale,y.displacementBias=T.displacementBias,y.wireframeLinewidth=T.wireframeLinewidth,y.linewidth=T.linewidth,I.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let P=i.properties.get(y);P.light=I}return y}function v(C,T,I,w,y){if(C.visible===!1)return;if(C.layers.test(T.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&y===ln)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,C.matrixWorld);let O=t.update(C),G=C.material;if(Array.isArray(G)){let Y=O.groups;for(let H=0,j=Y.length;H<j;H++){let Q=Y[H],it=G[Q.materialIndex];if(it&&it.visible){let ot=M(C,it,w,y);C.onBeforeShadow(i,C,T,I,O,ot,Q),i.renderBufferDirect(I,null,O,ot,C,Q),C.onAfterShadow(i,C,T,I,O,ot,Q)}}}else if(G.visible){let Y=M(C,G,w,y);C.onBeforeShadow(i,C,T,I,O,Y,null),i.renderBufferDirect(I,null,O,Y,C,null),C.onAfterShadow(i,C,T,I,O,Y,null)}}let P=C.children;for(let O=0,G=P.length;O<G;O++)v(P[O],T,I,w,y)}function b(C){C.target.removeEventListener("dispose",b);for(let I in A){let w=A[I],y=C.target.uuid;y in w&&(w[y].dispose(),delete w[y])}}}var wp={[Nr]:Or,[Qr]:Gr,[kr]:Hr,[jn]:zr,[Or]:Nr,[Gr]:Qr,[Hr]:kr,[zr]:jn};function Mp(i,t){function e(){let R=!1,nt=new ae,at=null,gt=new ae(0,0,0,0);return{setMask:function($){at!==$&&!R&&(i.colorMask($,$,$,$),at=$)},setLocked:function($){R=$},setClear:function($,J,vt,Ft,te){te===!0&&($*=Ft,J*=Ft,vt*=Ft),nt.set($,J,vt,Ft),gt.equals(nt)===!1&&(i.clearColor($,J,vt,Ft),gt.copy(nt))},reset:function(){R=!1,at=null,gt.set(-1,0,0,0)}}}function n(){let R=!1,nt=!1,at=null,gt=null,$=null;return{setReversed:function(J){if(nt!==J){let vt=t.get("EXT_clip_control");J?vt.clipControlEXT(vt.LOWER_LEFT_EXT,vt.ZERO_TO_ONE_EXT):vt.clipControlEXT(vt.LOWER_LEFT_EXT,vt.NEGATIVE_ONE_TO_ONE_EXT),nt=J;let Ft=$;$=null,this.setClear(Ft)}},getReversed:function(){return nt},setTest:function(J){J?K(i.DEPTH_TEST):q(i.DEPTH_TEST)},setMask:function(J){at!==J&&!R&&(i.depthMask(J),at=J)},setFunc:function(J){if(nt&&(J=wp[J]),gt!==J){switch(J){case Nr:i.depthFunc(i.NEVER);break;case Or:i.depthFunc(i.ALWAYS);break;case Qr:i.depthFunc(i.LESS);break;case jn:i.depthFunc(i.LEQUAL);break;case kr:i.depthFunc(i.EQUAL);break;case zr:i.depthFunc(i.GEQUAL);break;case Gr:i.depthFunc(i.GREATER);break;case Hr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}gt=J}},setLocked:function(J){R=J},setClear:function(J){$!==J&&(nt&&(J=1-J),i.clearDepth(J),$=J)},reset:function(){R=!1,at=null,gt=null,$=null,nt=!1}}}function s(){let R=!1,nt=null,at=null,gt=null,$=null,J=null,vt=null,Ft=null,te=null;return{setTest:function(Xt){R||(Xt?K(i.STENCIL_TEST):q(i.STENCIL_TEST))},setMask:function(Xt){nt!==Xt&&!R&&(i.stencilMask(Xt),nt=Xt)},setFunc:function(Xt,un,rn){(at!==Xt||gt!==un||$!==rn)&&(i.stencilFunc(Xt,un,rn),at=Xt,gt=un,$=rn)},setOp:function(Xt,un,rn){(J!==Xt||vt!==un||Ft!==rn)&&(i.stencilOp(Xt,un,rn),J=Xt,vt=un,Ft=rn)},setLocked:function(Xt){R=Xt},setClear:function(Xt){te!==Xt&&(i.clearStencil(Xt),te=Xt)},reset:function(){R=!1,nt=null,at=null,gt=null,$=null,J=null,vt=null,Ft=null,te=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,A=new WeakMap,h={},u={},d=new WeakMap,p=[],m=null,_=!1,f=null,l=null,E=null,M=null,v=null,b=null,C=null,T=new Lt(0,0,0),I=0,w=!1,y=null,D=null,P=null,O=null,G=null,Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,j=0,Q=i.getParameter(i.VERSION);Q.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(Q)[1]),H=j>=1):Q.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),H=j>=2);let it=null,ot={},yt=i.getParameter(i.SCISSOR_BOX),Qt=i.getParameter(i.VIEWPORT),qt=new ae().fromArray(yt),jt=new ae().fromArray(Qt);function kt(R,nt,at,gt){let $=new Uint8Array(4),J=i.createTexture();i.bindTexture(R,J),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let vt=0;vt<at;vt++)R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY?i.texImage3D(nt,0,i.RGBA,1,1,gt,0,i.RGBA,i.UNSIGNED_BYTE,$):i.texImage2D(nt+vt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,$);return J}let X={};X[i.TEXTURE_2D]=kt(i.TEXTURE_2D,i.TEXTURE_2D,1),X[i.TEXTURE_CUBE_MAP]=kt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[i.TEXTURE_2D_ARRAY]=kt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),X[i.TEXTURE_3D]=kt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),K(i.DEPTH_TEST),o.setFunc(jn),pt(!1),dt(va),K(i.CULL_FACE),It(Mn);function K(R){h[R]!==!0&&(i.enable(R),h[R]=!0)}function q(R){h[R]!==!1&&(i.disable(R),h[R]=!1)}function ct(R,nt){return u[R]!==nt?(i.bindFramebuffer(R,nt),u[R]=nt,R===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=nt),R===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=nt),!0):!1}function rt(R,nt){let at=p,gt=!1;if(R){at=d.get(nt),at===void 0&&(at=[],d.set(nt,at));let $=R.textures;if(at.length!==$.length||at[0]!==i.COLOR_ATTACHMENT0){for(let J=0,vt=$.length;J<vt;J++)at[J]=i.COLOR_ATTACHMENT0+J;at.length=$.length,gt=!0}}else at[0]!==i.BACK&&(at[0]=i.BACK,gt=!0);gt&&i.drawBuffers(at)}function _t(R){return m!==R?(i.useProgram(R),m=R,!0):!1}let Gt={[Un]:i.FUNC_ADD,[kA]:i.FUNC_SUBTRACT,[zA]:i.FUNC_REVERSE_SUBTRACT};Gt[GA]=i.MIN,Gt[HA]=i.MAX;let B={[VA]:i.ZERO,[WA]:i.ONE,[YA]:i.SRC_COLOR,[hr]:i.SRC_ALPHA,[jA]:i.SRC_ALPHA_SATURATE,[KA]:i.DST_COLOR,[JA]:i.DST_ALPHA,[XA]:i.ONE_MINUS_SRC_COLOR,[ur]:i.ONE_MINUS_SRC_ALPHA,[ZA]:i.ONE_MINUS_DST_COLOR,[qA]:i.ONE_MINUS_DST_ALPHA,[$A]:i.CONSTANT_COLOR,[tc]:i.ONE_MINUS_CONSTANT_COLOR,[ec]:i.CONSTANT_ALPHA,[nc]:i.ONE_MINUS_CONSTANT_ALPHA};function It(R,nt,at,gt,$,J,vt,Ft,te,Xt){if(R===Mn){_===!0&&(q(i.BLEND),_=!1);return}if(_===!1&&(K(i.BLEND),_=!0),R!==QA){if(R!==f||Xt!==w){if((l!==Un||v!==Un)&&(i.blendEquation(i.FUNC_ADD),l=Un,v=Un),Xt)switch(R){case Zn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case wa:i.blendFunc(i.ONE,i.ONE);break;case Ma:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ea:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}else switch(R){case Zn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case wa:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Ma:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ea:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}E=null,M=null,b=null,C=null,T.set(0,0,0),I=0,f=R,w=Xt}return}$=$||nt,J=J||at,vt=vt||gt,(nt!==l||$!==v)&&(i.blendEquationSeparate(Gt[nt],Gt[$]),l=nt,v=$),(at!==E||gt!==M||J!==b||vt!==C)&&(i.blendFuncSeparate(B[at],B[gt],B[J],B[vt]),E=at,M=gt,b=J,C=vt),(Ft.equals(T)===!1||te!==I)&&(i.blendColor(Ft.r,Ft.g,Ft.b,te),T.copy(Ft),I=te),f=R,w=!1}function wt(R,nt){R.side===Ye?q(i.CULL_FACE):K(i.CULL_FACE);let at=R.side===ve;nt&&(at=!at),pt(at),R.blending===Zn&&R.transparent===!1?It(Mn):It(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),o.setFunc(R.depthFunc),o.setTest(R.depthTest),o.setMask(R.depthWrite),r.setMask(R.colorWrite);let gt=R.stencilWrite;a.setTest(gt),gt&&(a.setMask(R.stencilWriteMask),a.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),a.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),mt(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):q(i.SAMPLE_ALPHA_TO_COVERAGE)}function pt(R){y!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),y=R)}function dt(R){R!==LA?(K(i.CULL_FACE),R!==D&&(R===va?i.cullFace(i.BACK):R===NA?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):q(i.CULL_FACE),D=R}function $t(R){R!==P&&(H&&i.lineWidth(R),P=R)}function mt(R,nt,at){R?(K(i.POLYGON_OFFSET_FILL),(O!==nt||G!==at)&&(i.polygonOffset(nt,at),O=nt,G=at)):q(i.POLYGON_OFFSET_FILL)}function Ut(R){R?K(i.SCISSOR_TEST):q(i.SCISSOR_TEST)}function ue(R){R===void 0&&(R=i.TEXTURE0+Y-1),it!==R&&(i.activeTexture(R),it=R)}function le(R,nt,at){at===void 0&&(it===null?at=i.TEXTURE0+Y-1:at=it);let gt=ot[at];gt===void 0&&(gt={type:void 0,texture:void 0},ot[at]=gt),(gt.type!==R||gt.texture!==nt)&&(it!==at&&(i.activeTexture(at),it=at),i.bindTexture(R,nt||X[R]),gt.type=R,gt.texture=nt)}function S(){let R=ot[it];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function g(){try{i.compressedTexImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function N(){try{i.compressedTexImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function W(){try{i.texSubImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Z(){try{i.texSubImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function V(){try{i.compressedTexSubImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Ct(){try{i.compressedTexSubImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function st(){try{i.texStorage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Mt(){try{i.texStorage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Et(){try{i.texImage2D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function et(){try{i.texImage3D(...arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function ut(R){qt.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),qt.copy(R))}function Dt(R){jt.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),jt.copy(R))}function St(R,nt){let at=A.get(nt);at===void 0&&(at=new WeakMap,A.set(nt,at));let gt=at.get(R);gt===void 0&&(gt=i.getUniformBlockIndex(nt,R.name),at.set(R,gt))}function lt(R,nt){let gt=A.get(nt).get(R);c.get(nt)!==gt&&(i.uniformBlockBinding(nt,gt,R.__bindingPointIndex),c.set(nt,gt))}function Nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},it=null,ot={},u={},d=new WeakMap,p=[],m=null,_=!1,f=null,l=null,E=null,M=null,v=null,b=null,C=null,T=new Lt(0,0,0),I=0,w=!1,y=null,D=null,P=null,O=null,G=null,qt.set(0,0,i.canvas.width,i.canvas.height),jt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:K,disable:q,bindFramebuffer:ct,drawBuffers:rt,useProgram:_t,setBlending:It,setMaterial:wt,setFlipSided:pt,setCullFace:dt,setLineWidth:$t,setPolygonOffset:mt,setScissorTest:Ut,activeTexture:ue,bindTexture:le,unbindTexture:S,compressedTexImage2D:g,compressedTexImage3D:N,texImage2D:Et,texImage3D:et,updateUBOMapping:St,uniformBlockBinding:lt,texStorage2D:st,texStorage3D:Mt,texSubImage2D:W,texSubImage3D:Z,compressedTexSubImage2D:V,compressedTexSubImage3D:Ct,scissor:ut,viewport:Dt,reset:Nt}}function Ep(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),A=new zt,h=new WeakMap,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(S,g){return p?new OffscreenCanvas(S,g):As("canvas")}function _(S,g,N){let W=1,Z=le(S);if((Z.width>N||Z.height>N)&&(W=N/Math.max(Z.width,Z.height)),W<1)if(typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&S instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&S instanceof ImageBitmap||typeof VideoFrame<"u"&&S instanceof VideoFrame){let V=Math.floor(W*Z.width),Ct=Math.floor(W*Z.height);u===void 0&&(u=m(V,Ct));let st=g?m(V,Ct):u;return st.width=V,st.height=Ct,st.getContext("2d").drawImage(S,0,0,V,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+V+"x"+Ct+")."),st}else return"data"in S&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),S;return S}function f(S){return S.generateMipmaps}function l(S){i.generateMipmap(S)}function E(S){return S.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:S.isWebGL3DRenderTarget?i.TEXTURE_3D:S.isWebGLArrayRenderTarget||S.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(S,g,N,W,Z=!1){if(S!==null){if(i[S]!==void 0)return i[S];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+S+"'")}let V=g;if(g===i.RED&&(N===i.FLOAT&&(V=i.R32F),N===i.HALF_FLOAT&&(V=i.R16F),N===i.UNSIGNED_BYTE&&(V=i.R8)),g===i.RED_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.R8UI),N===i.UNSIGNED_SHORT&&(V=i.R16UI),N===i.UNSIGNED_INT&&(V=i.R32UI),N===i.BYTE&&(V=i.R8I),N===i.SHORT&&(V=i.R16I),N===i.INT&&(V=i.R32I)),g===i.RG&&(N===i.FLOAT&&(V=i.RG32F),N===i.HALF_FLOAT&&(V=i.RG16F),N===i.UNSIGNED_BYTE&&(V=i.RG8)),g===i.RG_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.RG8UI),N===i.UNSIGNED_SHORT&&(V=i.RG16UI),N===i.UNSIGNED_INT&&(V=i.RG32UI),N===i.BYTE&&(V=i.RG8I),N===i.SHORT&&(V=i.RG16I),N===i.INT&&(V=i.RG32I)),g===i.RGB_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.RGB8UI),N===i.UNSIGNED_SHORT&&(V=i.RGB16UI),N===i.UNSIGNED_INT&&(V=i.RGB32UI),N===i.BYTE&&(V=i.RGB8I),N===i.SHORT&&(V=i.RGB16I),N===i.INT&&(V=i.RGB32I)),g===i.RGBA_INTEGER&&(N===i.UNSIGNED_BYTE&&(V=i.RGBA8UI),N===i.UNSIGNED_SHORT&&(V=i.RGBA16UI),N===i.UNSIGNED_INT&&(V=i.RGBA32UI),N===i.BYTE&&(V=i.RGBA8I),N===i.SHORT&&(V=i.RGBA16I),N===i.INT&&(V=i.RGBA32I)),g===i.RGB&&(N===i.UNSIGNED_INT_5_9_9_9_REV&&(V=i.RGB9_E5),N===i.UNSIGNED_INT_10F_11F_11F_REV&&(V=i.R11F_G11F_B10F)),g===i.RGBA){let Ct=Z?os:Wt.getTransfer(W);N===i.FLOAT&&(V=i.RGBA32F),N===i.HALF_FLOAT&&(V=i.RGBA16F),N===i.UNSIGNED_BYTE&&(V=Ct===Jt?i.SRGB8_ALPHA8:i.RGBA8),N===i.UNSIGNED_SHORT_4_4_4_4&&(V=i.RGBA4),N===i.UNSIGNED_SHORT_5_5_5_1&&(V=i.RGB5_A1)}return(V===i.R16F||V===i.R32F||V===i.RG16F||V===i.RG32F||V===i.RGBA16F||V===i.RGBA32F)&&t.get("EXT_color_buffer_float"),V}function v(S,g){let N;return S?g===null||g===kn||g===zi?N=i.DEPTH24_STENCIL8:g===nn?N=i.DEPTH32F_STENCIL8:g===Qi&&(N=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):g===null||g===kn||g===zi?N=i.DEPTH_COMPONENT24:g===nn?N=i.DEPTH_COMPONENT32F:g===Qi&&(N=i.DEPTH_COMPONENT16),N}function b(S,g){return f(S)===!0||S.isFramebufferTexture&&S.minFilter!==Le&&S.minFilter!==je?Math.log2(Math.max(g.width,g.height))+1:S.mipmaps!==void 0&&S.mipmaps.length>0?S.mipmaps.length:S.isCompressedTexture&&Array.isArray(S.image)?g.mipmaps.length:1}function C(S){let g=S.target;g.removeEventListener("dispose",C),I(g),g.isVideoTexture&&h.delete(g)}function T(S){let g=S.target;g.removeEventListener("dispose",T),y(g)}function I(S){let g=n.get(S);if(g.__webglInit===void 0)return;let N=S.source,W=d.get(N);if(W){let Z=W[g.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&w(S),Object.keys(W).length===0&&d.delete(N)}n.remove(S)}function w(S){let g=n.get(S);i.deleteTexture(g.__webglTexture);let N=S.source,W=d.get(N);delete W[g.__cacheKey],o.memory.textures--}function y(S){let g=n.get(S);if(S.depthTexture&&(S.depthTexture.dispose(),n.remove(S.depthTexture)),S.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(g.__webglFramebuffer[W]))for(let Z=0;Z<g.__webglFramebuffer[W].length;Z++)i.deleteFramebuffer(g.__webglFramebuffer[W][Z]);else i.deleteFramebuffer(g.__webglFramebuffer[W]);g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer[W])}else{if(Array.isArray(g.__webglFramebuffer))for(let W=0;W<g.__webglFramebuffer.length;W++)i.deleteFramebuffer(g.__webglFramebuffer[W]);else i.deleteFramebuffer(g.__webglFramebuffer);if(g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer),g.__webglMultisampledFramebuffer&&i.deleteFramebuffer(g.__webglMultisampledFramebuffer),g.__webglColorRenderbuffer)for(let W=0;W<g.__webglColorRenderbuffer.length;W++)g.__webglColorRenderbuffer[W]&&i.deleteRenderbuffer(g.__webglColorRenderbuffer[W]);g.__webglDepthRenderbuffer&&i.deleteRenderbuffer(g.__webglDepthRenderbuffer)}let N=S.textures;for(let W=0,Z=N.length;W<Z;W++){let V=n.get(N[W]);V.__webglTexture&&(i.deleteTexture(V.__webglTexture),o.memory.textures--),n.remove(N[W])}n.remove(S)}let D=0;function P(){D=0}function O(){let S=D;return S>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+S+" texture units while this GPU supports only "+s.maxTextures),D+=1,S}function G(S){let g=[];return g.push(S.wrapS),g.push(S.wrapT),g.push(S.wrapR||0),g.push(S.magFilter),g.push(S.minFilter),g.push(S.anisotropy),g.push(S.internalFormat),g.push(S.format),g.push(S.type),g.push(S.generateMipmaps),g.push(S.premultiplyAlpha),g.push(S.flipY),g.push(S.unpackAlignment),g.push(S.colorSpace),g.join()}function Y(S,g){let N=n.get(S);if(S.isVideoTexture&&Ut(S),S.isRenderTargetTexture===!1&&S.isExternalTexture!==!0&&S.version>0&&N.__version!==S.version){let W=S.image;if(W===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(N,S,g);return}}else S.isExternalTexture&&(N.__webglTexture=S.sourceTexture?S.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,N.__webglTexture,i.TEXTURE0+g)}function H(S,g){let N=n.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&N.__version!==S.version){X(N,S,g);return}e.bindTexture(i.TEXTURE_2D_ARRAY,N.__webglTexture,i.TEXTURE0+g)}function j(S,g){let N=n.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&N.__version!==S.version){X(N,S,g);return}e.bindTexture(i.TEXTURE_3D,N.__webglTexture,i.TEXTURE0+g)}function Q(S,g){let N=n.get(S);if(S.version>0&&N.__version!==S.version){K(N,S,g);return}e.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+g)}let it={[dr]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[fr]:i.MIRRORED_REPEAT},ot={[Le]:i.NEAREST,[hc]:i.NEAREST_MIPMAP_NEAREST,[Ts]:i.NEAREST_MIPMAP_LINEAR,[je]:i.LINEAR,[Jr]:i.LINEAR_MIPMAP_NEAREST,[Qn]:i.LINEAR_MIPMAP_LINEAR},yt={[pc]:i.NEVER,[vc]:i.ALWAYS,[mc]:i.LESS,[Fa]:i.LEQUAL,[gc]:i.EQUAL,[yc]:i.GEQUAL,[_c]:i.GREATER,[xc]:i.NOTEQUAL};function Qt(S,g){if(g.type===nn&&t.has("OES_texture_float_linear")===!1&&(g.magFilter===je||g.magFilter===Jr||g.magFilter===Ts||g.magFilter===Qn||g.minFilter===je||g.minFilter===Jr||g.minFilter===Ts||g.minFilter===Qn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(S,i.TEXTURE_WRAP_S,it[g.wrapS]),i.texParameteri(S,i.TEXTURE_WRAP_T,it[g.wrapT]),(S===i.TEXTURE_3D||S===i.TEXTURE_2D_ARRAY)&&i.texParameteri(S,i.TEXTURE_WRAP_R,it[g.wrapR]),i.texParameteri(S,i.TEXTURE_MAG_FILTER,ot[g.magFilter]),i.texParameteri(S,i.TEXTURE_MIN_FILTER,ot[g.minFilter]),g.compareFunction&&(i.texParameteri(S,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(S,i.TEXTURE_COMPARE_FUNC,yt[g.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(g.magFilter===Le||g.minFilter!==Ts&&g.minFilter!==Qn||g.type===nn&&t.has("OES_texture_float_linear")===!1)return;if(g.anisotropy>1||n.get(g).__currentAnisotropy){let N=t.get("EXT_texture_filter_anisotropic");i.texParameterf(S,N.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(g.anisotropy,s.getMaxAnisotropy())),n.get(g).__currentAnisotropy=g.anisotropy}}}function qt(S,g){let N=!1;S.__webglInit===void 0&&(S.__webglInit=!0,g.addEventListener("dispose",C));let W=g.source,Z=d.get(W);Z===void 0&&(Z={},d.set(W,Z));let V=G(g);if(V!==S.__cacheKey){Z[V]===void 0&&(Z[V]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,N=!0),Z[V].usedTimes++;let Ct=Z[S.__cacheKey];Ct!==void 0&&(Z[S.__cacheKey].usedTimes--,Ct.usedTimes===0&&w(g)),S.__cacheKey=V,S.__webglTexture=Z[V].texture}return N}function jt(S,g,N){return Math.floor(Math.floor(S/N)/g)}function kt(S,g,N,W){let V=S.updateRanges;if(V.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,g.width,g.height,N,W,g.data);else{V.sort((et,ut)=>et.start-ut.start);let Ct=0;for(let et=1;et<V.length;et++){let ut=V[Ct],Dt=V[et],St=ut.start+ut.count,lt=jt(Dt.start,g.width,4),Nt=jt(ut.start,g.width,4);Dt.start<=St+1&&lt===Nt&&jt(Dt.start+Dt.count-1,g.width,4)===lt?ut.count=Math.max(ut.count,Dt.start+Dt.count-ut.start):(++Ct,V[Ct]=Dt)}V.length=Ct+1;let st=i.getParameter(i.UNPACK_ROW_LENGTH),Mt=i.getParameter(i.UNPACK_SKIP_PIXELS),Et=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,g.width);for(let et=0,ut=V.length;et<ut;et++){let Dt=V[et],St=Math.floor(Dt.start/4),lt=Math.ceil(Dt.count/4),Nt=St%g.width,R=Math.floor(St/g.width),nt=lt,at=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Nt),i.pixelStorei(i.UNPACK_SKIP_ROWS,R),e.texSubImage2D(i.TEXTURE_2D,0,Nt,R,nt,at,N,W,g.data)}S.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,st),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Mt),i.pixelStorei(i.UNPACK_SKIP_ROWS,Et)}}function X(S,g,N){let W=i.TEXTURE_2D;(g.isDataArrayTexture||g.isCompressedArrayTexture)&&(W=i.TEXTURE_2D_ARRAY),g.isData3DTexture&&(W=i.TEXTURE_3D);let Z=qt(S,g),V=g.source;e.bindTexture(W,S.__webglTexture,i.TEXTURE0+N);let Ct=n.get(V);if(V.version!==Ct.__version||Z===!0){e.activeTexture(i.TEXTURE0+N);let st=Wt.getPrimaries(Wt.workingColorSpace),Mt=g.colorSpace===Sn?null:Wt.getPrimaries(g.colorSpace),Et=g.colorSpace===Sn||st===Mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Et);let et=_(g.image,!1,s.maxTextureSize);et=ue(g,et);let ut=r.convert(g.format,g.colorSpace),Dt=r.convert(g.type),St=M(g.internalFormat,ut,Dt,g.colorSpace,g.isVideoTexture);Qt(W,g);let lt,Nt=g.mipmaps,R=g.isVideoTexture!==!0,nt=Ct.__version===void 0||Z===!0,at=V.dataReady,gt=b(g,et);if(g.isDepthTexture)St=v(g.format===Gi,g.type),nt&&(R?e.texStorage2D(i.TEXTURE_2D,1,St,et.width,et.height):e.texImage2D(i.TEXTURE_2D,0,St,et.width,et.height,0,ut,Dt,null));else if(g.isDataTexture)if(Nt.length>0){R&&nt&&e.texStorage2D(i.TEXTURE_2D,gt,St,Nt[0].width,Nt[0].height);for(let $=0,J=Nt.length;$<J;$++)lt=Nt[$],R?at&&e.texSubImage2D(i.TEXTURE_2D,$,0,0,lt.width,lt.height,ut,Dt,lt.data):e.texImage2D(i.TEXTURE_2D,$,St,lt.width,lt.height,0,ut,Dt,lt.data);g.generateMipmaps=!1}else R?(nt&&e.texStorage2D(i.TEXTURE_2D,gt,St,et.width,et.height),at&&kt(g,et,ut,Dt)):e.texImage2D(i.TEXTURE_2D,0,St,et.width,et.height,0,ut,Dt,et.data);else if(g.isCompressedTexture)if(g.isCompressedArrayTexture){R&&nt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,gt,St,Nt[0].width,Nt[0].height,et.depth);for(let $=0,J=Nt.length;$<J;$++)if(lt=Nt[$],g.format!==Xe)if(ut!==null)if(R){if(at)if(g.layerUpdates.size>0){let vt=Qa(lt.width,lt.height,g.format,g.type);for(let Ft of g.layerUpdates){let te=lt.data.subarray(Ft*vt/lt.data.BYTES_PER_ELEMENT,(Ft+1)*vt/lt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,Ft,lt.width,lt.height,1,ut,te)}g.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,lt.width,lt.height,et.depth,ut,lt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,$,St,lt.width,lt.height,et.depth,0,lt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else R?at&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,lt.width,lt.height,et.depth,ut,Dt,lt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,$,St,lt.width,lt.height,et.depth,0,ut,Dt,lt.data)}else{R&&nt&&e.texStorage2D(i.TEXTURE_2D,gt,St,Nt[0].width,Nt[0].height);for(let $=0,J=Nt.length;$<J;$++)lt=Nt[$],g.format!==Xe?ut!==null?R?at&&e.compressedTexSubImage2D(i.TEXTURE_2D,$,0,0,lt.width,lt.height,ut,lt.data):e.compressedTexImage2D(i.TEXTURE_2D,$,St,lt.width,lt.height,0,lt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):R?at&&e.texSubImage2D(i.TEXTURE_2D,$,0,0,lt.width,lt.height,ut,Dt,lt.data):e.texImage2D(i.TEXTURE_2D,$,St,lt.width,lt.height,0,ut,Dt,lt.data)}else if(g.isDataArrayTexture)if(R){if(nt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,gt,St,et.width,et.height,et.depth),at)if(g.layerUpdates.size>0){let $=Qa(et.width,et.height,g.format,g.type);for(let J of g.layerUpdates){let vt=et.data.subarray(J*$/et.data.BYTES_PER_ELEMENT,(J+1)*$/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,et.width,et.height,1,ut,Dt,vt)}g.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,ut,Dt,et.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,St,et.width,et.height,et.depth,0,ut,Dt,et.data);else if(g.isData3DTexture)R?(nt&&e.texStorage3D(i.TEXTURE_3D,gt,St,et.width,et.height,et.depth),at&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,ut,Dt,et.data)):e.texImage3D(i.TEXTURE_3D,0,St,et.width,et.height,et.depth,0,ut,Dt,et.data);else if(g.isFramebufferTexture){if(nt)if(R)e.texStorage2D(i.TEXTURE_2D,gt,St,et.width,et.height);else{let $=et.width,J=et.height;for(let vt=0;vt<gt;vt++)e.texImage2D(i.TEXTURE_2D,vt,St,$,J,0,ut,Dt,null),$>>=1,J>>=1}}else if(Nt.length>0){if(R&&nt){let $=le(Nt[0]);e.texStorage2D(i.TEXTURE_2D,gt,St,$.width,$.height)}for(let $=0,J=Nt.length;$<J;$++)lt=Nt[$],R?at&&e.texSubImage2D(i.TEXTURE_2D,$,0,0,ut,Dt,lt):e.texImage2D(i.TEXTURE_2D,$,St,ut,Dt,lt);g.generateMipmaps=!1}else if(R){if(nt){let $=le(et);e.texStorage2D(i.TEXTURE_2D,gt,St,$.width,$.height)}at&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ut,Dt,et)}else e.texImage2D(i.TEXTURE_2D,0,St,ut,Dt,et);f(g)&&l(W),Ct.__version=V.version,g.onUpdate&&g.onUpdate(g)}S.__version=g.version}function K(S,g,N){if(g.image.length!==6)return;let W=qt(S,g),Z=g.source;e.bindTexture(i.TEXTURE_CUBE_MAP,S.__webglTexture,i.TEXTURE0+N);let V=n.get(Z);if(Z.version!==V.__version||W===!0){e.activeTexture(i.TEXTURE0+N);let Ct=Wt.getPrimaries(Wt.workingColorSpace),st=g.colorSpace===Sn?null:Wt.getPrimaries(g.colorSpace),Mt=g.colorSpace===Sn||Ct===st?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);let Et=g.isCompressedTexture||g.image[0].isCompressedTexture,et=g.image[0]&&g.image[0].isDataTexture,ut=[];for(let J=0;J<6;J++)!Et&&!et?ut[J]=_(g.image[J],!0,s.maxCubemapSize):ut[J]=et?g.image[J].image:g.image[J],ut[J]=ue(g,ut[J]);let Dt=ut[0],St=r.convert(g.format,g.colorSpace),lt=r.convert(g.type),Nt=M(g.internalFormat,St,lt,g.colorSpace),R=g.isVideoTexture!==!0,nt=V.__version===void 0||W===!0,at=Z.dataReady,gt=b(g,Dt);Qt(i.TEXTURE_CUBE_MAP,g);let $;if(Et){R&&nt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,gt,Nt,Dt.width,Dt.height);for(let J=0;J<6;J++){$=ut[J].mipmaps;for(let vt=0;vt<$.length;vt++){let Ft=$[vt];g.format!==Xe?St!==null?R?at&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,0,0,Ft.width,Ft.height,St,Ft.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,Nt,Ft.width,Ft.height,0,Ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):R?at&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,0,0,Ft.width,Ft.height,St,lt,Ft.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,Nt,Ft.width,Ft.height,0,St,lt,Ft.data)}}}else{if($=g.mipmaps,R&&nt){$.length>0&&gt++;let J=le(ut[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,gt,Nt,J.width,J.height)}for(let J=0;J<6;J++)if(et){R?at&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,ut[J].width,ut[J].height,St,lt,ut[J].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Nt,ut[J].width,ut[J].height,0,St,lt,ut[J].data);for(let vt=0;vt<$.length;vt++){let te=$[vt].image[J].image;R?at&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,0,0,te.width,te.height,St,lt,te.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,Nt,te.width,te.height,0,St,lt,te.data)}}else{R?at&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,St,lt,ut[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Nt,St,lt,ut[J]);for(let vt=0;vt<$.length;vt++){let Ft=$[vt];R?at&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,0,0,St,lt,Ft.image[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,Nt,St,lt,Ft.image[J])}}}f(g)&&l(i.TEXTURE_CUBE_MAP),V.__version=Z.version,g.onUpdate&&g.onUpdate(g)}S.__version=g.version}function q(S,g,N,W,Z,V){let Ct=r.convert(N.format,N.colorSpace),st=r.convert(N.type),Mt=M(N.internalFormat,Ct,st,N.colorSpace),Et=n.get(g),et=n.get(N);if(et.__renderTarget=g,!Et.__hasExternalTextures){let ut=Math.max(1,g.width>>V),Dt=Math.max(1,g.height>>V);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,V,Mt,ut,Dt,g.depth,0,Ct,st,null):e.texImage2D(Z,V,Mt,ut,Dt,0,Ct,st,null)}e.bindFramebuffer(i.FRAMEBUFFER,S),mt(g)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,W,Z,et.__webglTexture,0,$t(g)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,W,Z,et.__webglTexture,V),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ct(S,g,N){if(i.bindRenderbuffer(i.RENDERBUFFER,S),g.depthBuffer){let W=g.depthTexture,Z=W&&W.isDepthTexture?W.type:null,V=v(g.stencilBuffer,Z),Ct=g.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=$t(g);mt(g)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st,V,g.width,g.height):N?i.renderbufferStorageMultisample(i.RENDERBUFFER,st,V,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,V,g.width,g.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ct,i.RENDERBUFFER,S)}else{let W=g.textures;for(let Z=0;Z<W.length;Z++){let V=W[Z],Ct=r.convert(V.format,V.colorSpace),st=r.convert(V.type),Mt=M(V.internalFormat,Ct,st,V.colorSpace),Et=$t(g);N&&mt(g)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Et,Mt,g.width,g.height):mt(g)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Et,Mt,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,Mt,g.width,g.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function rt(S,g){if(g&&g.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,S),!(g.depthTexture&&g.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let W=n.get(g.depthTexture);W.__renderTarget=g,(!W.__webglTexture||g.depthTexture.image.width!==g.width||g.depthTexture.image.height!==g.height)&&(g.depthTexture.image.width=g.width,g.depthTexture.image.height=g.height,g.depthTexture.needsUpdate=!0),Y(g.depthTexture,0);let Z=W.__webglTexture,V=$t(g);if(g.depthTexture.format===Ii)mt(g)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(g.depthTexture.format===Gi)mt(g)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function _t(S){let g=n.get(S),N=S.isWebGLCubeRenderTarget===!0;if(g.__boundDepthTexture!==S.depthTexture){let W=S.depthTexture;if(g.__depthDisposeCallback&&g.__depthDisposeCallback(),W){let Z=()=>{delete g.__boundDepthTexture,delete g.__depthDisposeCallback,W.removeEventListener("dispose",Z)};W.addEventListener("dispose",Z),g.__depthDisposeCallback=Z}g.__boundDepthTexture=W}if(S.depthTexture&&!g.__autoAllocateDepthBuffer){if(N)throw new Error("target.depthTexture not supported in Cube render targets");let W=S.texture.mipmaps;W&&W.length>0?rt(g.__webglFramebuffer[0],S):rt(g.__webglFramebuffer,S)}else if(N){g.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(e.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[W]),g.__webglDepthbuffer[W]===void 0)g.__webglDepthbuffer[W]=i.createRenderbuffer(),ct(g.__webglDepthbuffer[W],S,!1);else{let Z=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=g.__webglDepthbuffer[W];i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,V)}}else{let W=S.texture.mipmaps;if(W&&W.length>0?e.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer),g.__webglDepthbuffer===void 0)g.__webglDepthbuffer=i.createRenderbuffer(),ct(g.__webglDepthbuffer,S,!1);else{let Z=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=g.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,V)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Gt(S,g,N){let W=n.get(S);g!==void 0&&q(W.__webglFramebuffer,S,S.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),N!==void 0&&_t(S)}function B(S){let g=S.texture,N=n.get(S),W=n.get(g);S.addEventListener("dispose",T);let Z=S.textures,V=S.isWebGLCubeRenderTarget===!0,Ct=Z.length>1;if(Ct||(W.__webglTexture===void 0&&(W.__webglTexture=i.createTexture()),W.__version=g.version,o.memory.textures++),V){N.__webglFramebuffer=[];for(let st=0;st<6;st++)if(g.mipmaps&&g.mipmaps.length>0){N.__webglFramebuffer[st]=[];for(let Mt=0;Mt<g.mipmaps.length;Mt++)N.__webglFramebuffer[st][Mt]=i.createFramebuffer()}else N.__webglFramebuffer[st]=i.createFramebuffer()}else{if(g.mipmaps&&g.mipmaps.length>0){N.__webglFramebuffer=[];for(let st=0;st<g.mipmaps.length;st++)N.__webglFramebuffer[st]=i.createFramebuffer()}else N.__webglFramebuffer=i.createFramebuffer();if(Ct)for(let st=0,Mt=Z.length;st<Mt;st++){let Et=n.get(Z[st]);Et.__webglTexture===void 0&&(Et.__webglTexture=i.createTexture(),o.memory.textures++)}if(S.samples>0&&mt(S)===!1){N.__webglMultisampledFramebuffer=i.createFramebuffer(),N.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,N.__webglMultisampledFramebuffer);for(let st=0;st<Z.length;st++){let Mt=Z[st];N.__webglColorRenderbuffer[st]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,N.__webglColorRenderbuffer[st]);let Et=r.convert(Mt.format,Mt.colorSpace),et=r.convert(Mt.type),ut=M(Mt.internalFormat,Et,et,Mt.colorSpace,S.isXRRenderTarget===!0),Dt=$t(S);i.renderbufferStorageMultisample(i.RENDERBUFFER,Dt,ut,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+st,i.RENDERBUFFER,N.__webglColorRenderbuffer[st])}i.bindRenderbuffer(i.RENDERBUFFER,null),S.depthBuffer&&(N.__webglDepthRenderbuffer=i.createRenderbuffer(),ct(N.__webglDepthRenderbuffer,S,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(V){e.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture),Qt(i.TEXTURE_CUBE_MAP,g);for(let st=0;st<6;st++)if(g.mipmaps&&g.mipmaps.length>0)for(let Mt=0;Mt<g.mipmaps.length;Mt++)q(N.__webglFramebuffer[st][Mt],S,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+st,Mt);else q(N.__webglFramebuffer[st],S,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0);f(g)&&l(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let st=0,Mt=Z.length;st<Mt;st++){let Et=Z[st],et=n.get(Et),ut=i.TEXTURE_2D;(S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(ut=S.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ut,et.__webglTexture),Qt(ut,Et),q(N.__webglFramebuffer,S,Et,i.COLOR_ATTACHMENT0+st,ut,0),f(Et)&&l(ut)}e.unbindTexture()}else{let st=i.TEXTURE_2D;if((S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(st=S.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(st,W.__webglTexture),Qt(st,g),g.mipmaps&&g.mipmaps.length>0)for(let Mt=0;Mt<g.mipmaps.length;Mt++)q(N.__webglFramebuffer[Mt],S,g,i.COLOR_ATTACHMENT0,st,Mt);else q(N.__webglFramebuffer,S,g,i.COLOR_ATTACHMENT0,st,0);f(g)&&l(st),e.unbindTexture()}S.depthBuffer&&_t(S)}function It(S){let g=S.textures;for(let N=0,W=g.length;N<W;N++){let Z=g[N];if(f(Z)){let V=E(S),Ct=n.get(Z).__webglTexture;e.bindTexture(V,Ct),l(V),e.unbindTexture()}}}let wt=[],pt=[];function dt(S){if(S.samples>0){if(mt(S)===!1){let g=S.textures,N=S.width,W=S.height,Z=i.COLOR_BUFFER_BIT,V=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ct=n.get(S),st=g.length>1;if(st)for(let Et=0;Et<g.length;Et++)e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Et,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Et,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer);let Mt=S.texture.mipmaps;Mt&&Mt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let Et=0;Et<g.length;Et++){if(S.resolveDepthBuffer&&(S.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),S.stencilBuffer&&S.resolveStencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),st){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ct.__webglColorRenderbuffer[Et]);let et=n.get(g[Et]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,et,0)}i.blitFramebuffer(0,0,N,W,0,0,N,W,Z,i.NEAREST),c===!0&&(wt.length=0,pt.length=0,wt.push(i.COLOR_ATTACHMENT0+Et),S.depthBuffer&&S.resolveDepthBuffer===!1&&(wt.push(V),pt.push(V),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,pt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,wt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),st)for(let Et=0;Et<g.length;Et++){e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Et,i.RENDERBUFFER,Ct.__webglColorRenderbuffer[Et]);let et=n.get(g[Et]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Et,i.TEXTURE_2D,et,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(S.depthBuffer&&S.resolveDepthBuffer===!1&&c){let g=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[g])}}}function $t(S){return Math.min(s.maxSamples,S.samples)}function mt(S){let g=n.get(S);return S.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&g.__useRenderToTexture!==!1}function Ut(S){let g=o.render.frame;h.get(S)!==g&&(h.set(S,g),S.update())}function ue(S,g){let N=S.colorSpace,W=S.format,Z=S.type;return S.isCompressedTexture===!0||S.isVideoTexture===!0||N!==$n&&N!==Sn&&(Wt.getTransfer(N)===Jt?(W!==Xe||Z!==en)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",N)),g}function le(S){return typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement?(A.width=S.naturalWidth||S.width,A.height=S.naturalHeight||S.height):typeof VideoFrame<"u"&&S instanceof VideoFrame?(A.width=S.displayWidth,A.height=S.displayHeight):(A.width=S.width,A.height=S.height),A}this.allocateTextureUnit=O,this.resetTextureUnits=P,this.setTexture2D=Y,this.setTexture2DArray=H,this.setTexture3D=j,this.setTextureCube=Q,this.rebindTextures=Gt,this.setupRenderTarget=B,this.updateRenderTargetMipmap=It,this.updateMultisampleRenderTarget=dt,this.setupDepthRenderbuffer=_t,this.setupFrameBufferTexture=q,this.useMultisampledRTT=mt}function Sp(i,t){function e(n,s=Sn){let r,o=Wt.getTransfer(s);if(n===en)return i.UNSIGNED_BYTE;if(n===Kr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Zr)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ba)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ta)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ca)return i.BYTE;if(n===Ba)return i.SHORT;if(n===Qi)return i.UNSIGNED_SHORT;if(n===qr)return i.INT;if(n===kn)return i.UNSIGNED_INT;if(n===nn)return i.FLOAT;if(n===ki)return i.HALF_FLOAT;if(n===Da)return i.ALPHA;if(n===Ia)return i.RGB;if(n===Xe)return i.RGBA;if(n===Ii)return i.DEPTH_COMPONENT;if(n===Gi)return i.DEPTH_STENCIL;if(n===jr)return i.RED;if(n===$r)return i.RED_INTEGER;if(n===Ra)return i.RG;if(n===to)return i.RG_INTEGER;if(n===eo)return i.RGBA_INTEGER;if(n===Ds||n===Is||n===Rs||n===Fs)if(o===Jt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ds)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Is)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Rs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Fs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ds)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Is)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Rs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Fs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===no||n===io||n===so||n===ro)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===no)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===io)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===so)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ro)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===oo||n===ao||n===Ao)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===oo||n===ao)return o===Jt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ao)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===co||n===lo||n===ho||n===uo||n===fo||n===po||n===mo||n===go||n===_o||n===xo||n===yo||n===vo||n===wo||n===Mo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===co)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===lo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ho)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===uo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===fo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===po)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===mo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===go)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===_o)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===yo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===vo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===wo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Mo)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Eo||n===So||n===Co)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Eo)return o===Jt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===So)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Co)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Bo||n===bo||n===To||n===Do)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Bo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===bo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===To)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Do)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===zi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Cp=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Bp=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ja=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new _s(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new tn({vertexShader:Cp,fragmentShader:Bp,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ee(new Ln(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$a=class extends yn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,A=null,h=null,u=null,d=null,p=null,m=null,_=typeof XRWebGLBinding<"u",f=new ja,l={},E=e.getContextAttributes(),M=null,v=null,b=[],C=[],T=new zt,I=null,w=new Se;w.viewport=new ae;let y=new Se;y.viewport=new ae;let D=[w,y],P=new Lr,O=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let K=b[X];return K===void 0&&(K=new Ui,b[X]=K),K.getTargetRaySpace()},this.getControllerGrip=function(X){let K=b[X];return K===void 0&&(K=new Ui,b[X]=K),K.getGripSpace()},this.getHand=function(X){let K=b[X];return K===void 0&&(K=new Ui,b[X]=K),K.getHandSpace()};function Y(X){let K=C.indexOf(X.inputSource);if(K===-1)return;let q=b[K];q!==void 0&&(q.update(X.inputSource,X.frame,A||o),q.dispatchEvent({type:X.type,data:X.inputSource}))}function H(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",j);for(let X=0;X<b.length;X++){let K=C[X];K!==null&&(C[X]=null,b[X].disconnect(K))}O=null,G=null,f.reset();for(let X in l)delete l[X];t.setRenderTarget(M),p=null,d=null,u=null,s=null,v=null,kt.stop(),n.isPresenting=!1,t.setPixelRatio(I),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return A||o},this.setReferenceSpace=function(X){A=X},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(M=t.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",H),s.addEventListener("inputsourceschange",j),E.xrCompatible!==!0&&await e.makeXRCompatible(),I=t.getPixelRatio(),t.getSize(T),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let q=null,ct=null,rt=null;E.depth&&(rt=E.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,q=E.stencil?Gi:Ii,ct=E.stencil?zi:kn);let _t={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(_t),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),v=new an(d.textureWidth,d.textureHeight,{format:Xe,type:en,depthTexture:new gs(d.textureWidth,d.textureHeight,ct,void 0,void 0,void 0,void 0,void 0,void 0,q),stencilBuffer:E.stencil,colorSpace:t.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let q={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,q),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new an(p.framebufferWidth,p.framebufferHeight,{format:Xe,type:en,colorSpace:t.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),A=null,o=await s.requestReferenceSpace(a),kt.setContext(s),kt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function j(X){for(let K=0;K<X.removed.length;K++){let q=X.removed[K],ct=C.indexOf(q);ct>=0&&(C[ct]=null,b[ct].disconnect(q))}for(let K=0;K<X.added.length;K++){let q=X.added[K],ct=C.indexOf(q);if(ct===-1){for(let _t=0;_t<b.length;_t++)if(_t>=C.length){C.push(q),ct=_t;break}else if(C[_t]===null){C[_t]=q,ct=_t;break}if(ct===-1)break}let rt=b[ct];rt&&rt.connect(q)}}let Q=new L,it=new L;function ot(X,K,q){Q.setFromMatrixPosition(K.matrixWorld),it.setFromMatrixPosition(q.matrixWorld);let ct=Q.distanceTo(it),rt=K.projectionMatrix.elements,_t=q.projectionMatrix.elements,Gt=rt[14]/(rt[10]-1),B=rt[14]/(rt[10]+1),It=(rt[9]+1)/rt[5],wt=(rt[9]-1)/rt[5],pt=(rt[8]-1)/rt[0],dt=(_t[8]+1)/_t[0],$t=Gt*pt,mt=Gt*dt,Ut=ct/(-pt+dt),ue=Ut*-pt;if(K.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(ue),X.translateZ(Ut),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),rt[10]===-1)X.projectionMatrix.copy(K.projectionMatrix),X.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let le=Gt+Ut,S=B+Ut,g=$t-ue,N=mt+(ct-ue),W=It*B/S*le,Z=wt*B/S*le;X.projectionMatrix.makePerspective(g,N,W,Z,le,S),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function yt(X,K){K===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(K.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let K=X.near,q=X.far;f.texture!==null&&(f.depthNear>0&&(K=f.depthNear),f.depthFar>0&&(q=f.depthFar)),P.near=y.near=w.near=K,P.far=y.far=w.far=q,(O!==P.near||G!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),O=P.near,G=P.far),P.layers.mask=X.layers.mask|6,w.layers.mask=P.layers.mask&3,y.layers.mask=P.layers.mask&5;let ct=X.parent,rt=P.cameras;yt(P,ct);for(let _t=0;_t<rt.length;_t++)yt(rt[_t],ct);rt.length===2?ot(P,w,y):P.projectionMatrix.copy(w.projectionMatrix),Qt(X,P,ct)};function Qt(X,K,q){q===null?X.matrix.copy(K.matrixWorld):(X.matrix.copy(q.matrixWorld),X.matrix.invert(),X.matrix.multiply(K.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(K.projectionMatrix),X.projectionMatrixInverse.copy(K.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=mr*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(X){c=X,d!==null&&(d.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(P)},this.getCameraTexture=function(X){return l[X]};let qt=null;function jt(X,K){if(h=K.getViewerPose(A||o),m=K,h!==null){let q=h.views;p!==null&&(t.setRenderTargetFramebuffer(v,p.framebuffer),t.setRenderTarget(v));let ct=!1;q.length!==P.cameras.length&&(P.cameras.length=0,ct=!0);for(let B=0;B<q.length;B++){let It=q[B],wt=null;if(p!==null)wt=p.getViewport(It);else{let dt=u.getViewSubImage(d,It);wt=dt.viewport,B===0&&(t.setRenderTargetTextures(v,dt.colorTexture,dt.depthStencilTexture),t.setRenderTarget(v))}let pt=D[B];pt===void 0&&(pt=new Se,pt.layers.enable(B),pt.viewport=new ae,D[B]=pt),pt.matrix.fromArray(It.transform.matrix),pt.matrix.decompose(pt.position,pt.quaternion,pt.scale),pt.projectionMatrix.fromArray(It.projectionMatrix),pt.projectionMatrixInverse.copy(pt.projectionMatrix).invert(),pt.viewport.set(wt.x,wt.y,wt.width,wt.height),B===0&&(P.matrix.copy(pt.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),ct===!0&&P.cameras.push(pt)}let rt=s.enabledFeatures;if(rt&&rt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){u=n.getBinding();let B=u.getDepthInformation(q[0]);B&&B.isValid&&B.texture&&f.init(B,s.renderState)}if(rt&&rt.includes("camera-access")&&_){t.state.unbindTexture(),u=n.getBinding();for(let B=0;B<q.length;B++){let It=q[B].camera;if(It){let wt=l[It];wt||(wt=new _s,l[It]=wt);let pt=u.getCameraImage(It);wt.sourceTexture=pt}}}}for(let q=0;q<b.length;q++){let ct=C[q],rt=b[q];ct!==null&&rt!==void 0&&rt.update(ct,K,A||o)}qt&&qt(X,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),m=null}let kt=new Kc;kt.setAnimationLoop(jt),this.setAnimationLoop=function(X){qt=X},this.dispose=function(){}}},ci=new We,bp=new se;function Tp(i,t){function e(f,l){f.matrixAutoUpdate===!0&&f.updateMatrix(),l.value.copy(f.matrix)}function n(f,l){l.color.getRGB(f.fogColor.value,La(i)),l.isFog?(f.fogNear.value=l.near,f.fogFar.value=l.far):l.isFogExp2&&(f.fogDensity.value=l.density)}function s(f,l,E,M,v){l.isMeshBasicMaterial||l.isMeshLambertMaterial?r(f,l):l.isMeshToonMaterial?(r(f,l),u(f,l)):l.isMeshPhongMaterial?(r(f,l),h(f,l)):l.isMeshStandardMaterial?(r(f,l),d(f,l),l.isMeshPhysicalMaterial&&p(f,l,v)):l.isMeshMatcapMaterial?(r(f,l),m(f,l)):l.isMeshDepthMaterial?r(f,l):l.isMeshDistanceMaterial?(r(f,l),_(f,l)):l.isMeshNormalMaterial?r(f,l):l.isLineBasicMaterial?(o(f,l),l.isLineDashedMaterial&&a(f,l)):l.isPointsMaterial?c(f,l,E,M):l.isSpriteMaterial?A(f,l):l.isShadowMaterial?(f.color.value.copy(l.color),f.opacity.value=l.opacity):l.isShaderMaterial&&(l.uniformsNeedUpdate=!1)}function r(f,l){f.opacity.value=l.opacity,l.color&&f.diffuse.value.copy(l.color),l.emissive&&f.emissive.value.copy(l.emissive).multiplyScalar(l.emissiveIntensity),l.map&&(f.map.value=l.map,e(l.map,f.mapTransform)),l.alphaMap&&(f.alphaMap.value=l.alphaMap,e(l.alphaMap,f.alphaMapTransform)),l.bumpMap&&(f.bumpMap.value=l.bumpMap,e(l.bumpMap,f.bumpMapTransform),f.bumpScale.value=l.bumpScale,l.side===ve&&(f.bumpScale.value*=-1)),l.normalMap&&(f.normalMap.value=l.normalMap,e(l.normalMap,f.normalMapTransform),f.normalScale.value.copy(l.normalScale),l.side===ve&&f.normalScale.value.negate()),l.displacementMap&&(f.displacementMap.value=l.displacementMap,e(l.displacementMap,f.displacementMapTransform),f.displacementScale.value=l.displacementScale,f.displacementBias.value=l.displacementBias),l.emissiveMap&&(f.emissiveMap.value=l.emissiveMap,e(l.emissiveMap,f.emissiveMapTransform)),l.specularMap&&(f.specularMap.value=l.specularMap,e(l.specularMap,f.specularMapTransform)),l.alphaTest>0&&(f.alphaTest.value=l.alphaTest);let E=t.get(l),M=E.envMap,v=E.envMapRotation;M&&(f.envMap.value=M,ci.copy(v),ci.x*=-1,ci.y*=-1,ci.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ci.y*=-1,ci.z*=-1),f.envMapRotation.value.setFromMatrix4(bp.makeRotationFromEuler(ci)),f.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,f.reflectivity.value=l.reflectivity,f.ior.value=l.ior,f.refractionRatio.value=l.refractionRatio),l.lightMap&&(f.lightMap.value=l.lightMap,f.lightMapIntensity.value=l.lightMapIntensity,e(l.lightMap,f.lightMapTransform)),l.aoMap&&(f.aoMap.value=l.aoMap,f.aoMapIntensity.value=l.aoMapIntensity,e(l.aoMap,f.aoMapTransform))}function o(f,l){f.diffuse.value.copy(l.color),f.opacity.value=l.opacity,l.map&&(f.map.value=l.map,e(l.map,f.mapTransform))}function a(f,l){f.dashSize.value=l.dashSize,f.totalSize.value=l.dashSize+l.gapSize,f.scale.value=l.scale}function c(f,l,E,M){f.diffuse.value.copy(l.color),f.opacity.value=l.opacity,f.size.value=l.size*E,f.scale.value=M*.5,l.map&&(f.map.value=l.map,e(l.map,f.uvTransform)),l.alphaMap&&(f.alphaMap.value=l.alphaMap,e(l.alphaMap,f.alphaMapTransform)),l.alphaTest>0&&(f.alphaTest.value=l.alphaTest)}function A(f,l){f.diffuse.value.copy(l.color),f.opacity.value=l.opacity,f.rotation.value=l.rotation,l.map&&(f.map.value=l.map,e(l.map,f.mapTransform)),l.alphaMap&&(f.alphaMap.value=l.alphaMap,e(l.alphaMap,f.alphaMapTransform)),l.alphaTest>0&&(f.alphaTest.value=l.alphaTest)}function h(f,l){f.specular.value.copy(l.specular),f.shininess.value=Math.max(l.shininess,1e-4)}function u(f,l){l.gradientMap&&(f.gradientMap.value=l.gradientMap)}function d(f,l){f.metalness.value=l.metalness,l.metalnessMap&&(f.metalnessMap.value=l.metalnessMap,e(l.metalnessMap,f.metalnessMapTransform)),f.roughness.value=l.roughness,l.roughnessMap&&(f.roughnessMap.value=l.roughnessMap,e(l.roughnessMap,f.roughnessMapTransform)),l.envMap&&(f.envMapIntensity.value=l.envMapIntensity)}function p(f,l,E){f.ior.value=l.ior,l.sheen>0&&(f.sheenColor.value.copy(l.sheenColor).multiplyScalar(l.sheen),f.sheenRoughness.value=l.sheenRoughness,l.sheenColorMap&&(f.sheenColorMap.value=l.sheenColorMap,e(l.sheenColorMap,f.sheenColorMapTransform)),l.sheenRoughnessMap&&(f.sheenRoughnessMap.value=l.sheenRoughnessMap,e(l.sheenRoughnessMap,f.sheenRoughnessMapTransform))),l.clearcoat>0&&(f.clearcoat.value=l.clearcoat,f.clearcoatRoughness.value=l.clearcoatRoughness,l.clearcoatMap&&(f.clearcoatMap.value=l.clearcoatMap,e(l.clearcoatMap,f.clearcoatMapTransform)),l.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=l.clearcoatRoughnessMap,e(l.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),l.clearcoatNormalMap&&(f.clearcoatNormalMap.value=l.clearcoatNormalMap,e(l.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(l.clearcoatNormalScale),l.side===ve&&f.clearcoatNormalScale.value.negate())),l.dispersion>0&&(f.dispersion.value=l.dispersion),l.iridescence>0&&(f.iridescence.value=l.iridescence,f.iridescenceIOR.value=l.iridescenceIOR,f.iridescenceThicknessMinimum.value=l.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=l.iridescenceThicknessRange[1],l.iridescenceMap&&(f.iridescenceMap.value=l.iridescenceMap,e(l.iridescenceMap,f.iridescenceMapTransform)),l.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=l.iridescenceThicknessMap,e(l.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),l.transmission>0&&(f.transmission.value=l.transmission,f.transmissionSamplerMap.value=E.texture,f.transmissionSamplerSize.value.set(E.width,E.height),l.transmissionMap&&(f.transmissionMap.value=l.transmissionMap,e(l.transmissionMap,f.transmissionMapTransform)),f.thickness.value=l.thickness,l.thicknessMap&&(f.thicknessMap.value=l.thicknessMap,e(l.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=l.attenuationDistance,f.attenuationColor.value.copy(l.attenuationColor)),l.anisotropy>0&&(f.anisotropyVector.value.set(l.anisotropy*Math.cos(l.anisotropyRotation),l.anisotropy*Math.sin(l.anisotropyRotation)),l.anisotropyMap&&(f.anisotropyMap.value=l.anisotropyMap,e(l.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=l.specularIntensity,f.specularColor.value.copy(l.specularColor),l.specularColorMap&&(f.specularColorMap.value=l.specularColorMap,e(l.specularColorMap,f.specularColorMapTransform)),l.specularIntensityMap&&(f.specularIntensityMap.value=l.specularIntensityMap,e(l.specularIntensityMap,f.specularIntensityMapTransform))}function m(f,l){l.matcap&&(f.matcap.value=l.matcap)}function _(f,l){let E=t.get(l).light;f.referencePosition.value.setFromMatrixPosition(E.matrixWorld),f.nearDistance.value=E.shadow.camera.near,f.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Dp(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(E,M){let v=M.program;n.uniformBlockBinding(E,v)}function A(E,M){let v=s[E.id];v===void 0&&(m(E),v=h(E),s[E.id]=v,E.addEventListener("dispose",f));let b=M.program;n.updateUBOMapping(E,b);let C=t.render.frame;r[E.id]!==C&&(d(E),r[E.id]=C)}function h(E){let M=u();E.__bindingPointIndex=M;let v=i.createBuffer(),b=E.__size,C=E.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,b,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,v),v}function u(){for(let E=0;E<a;E++)if(o.indexOf(E)===-1)return o.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(E){let M=s[E.id],v=E.uniforms,b=E.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let C=0,T=v.length;C<T;C++){let I=Array.isArray(v[C])?v[C]:[v[C]];for(let w=0,y=I.length;w<y;w++){let D=I[w];if(p(D,C,w,b)===!0){let P=D.__offset,O=Array.isArray(D.value)?D.value:[D.value],G=0;for(let Y=0;Y<O.length;Y++){let H=O[Y],j=_(H);typeof H=="number"||typeof H=="boolean"?(D.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,P+G,D.__data)):H.isMatrix3?(D.__data[0]=H.elements[0],D.__data[1]=H.elements[1],D.__data[2]=H.elements[2],D.__data[3]=0,D.__data[4]=H.elements[3],D.__data[5]=H.elements[4],D.__data[6]=H.elements[5],D.__data[7]=0,D.__data[8]=H.elements[6],D.__data[9]=H.elements[7],D.__data[10]=H.elements[8],D.__data[11]=0):(H.toArray(D.__data,G),G+=j.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,P,D.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(E,M,v,b){let C=E.value,T=M+"_"+v;if(b[T]===void 0)return typeof C=="number"||typeof C=="boolean"?b[T]=C:b[T]=C.clone(),!0;{let I=b[T];if(typeof C=="number"||typeof C=="boolean"){if(I!==C)return b[T]=C,!0}else if(I.equals(C)===!1)return I.copy(C),!0}return!1}function m(E){let M=E.uniforms,v=0,b=16;for(let T=0,I=M.length;T<I;T++){let w=Array.isArray(M[T])?M[T]:[M[T]];for(let y=0,D=w.length;y<D;y++){let P=w[y],O=Array.isArray(P.value)?P.value:[P.value];for(let G=0,Y=O.length;G<Y;G++){let H=O[G],j=_(H),Q=v%b,it=Q%j.boundary,ot=Q+it;v+=it,ot!==0&&b-ot<j.storage&&(v+=b-ot),P.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=v,v+=j.storage}}}let C=v%b;return C>0&&(v+=b-C),E.__size=v,E.__cache={},this}function _(E){let M={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(M.boundary=4,M.storage=4):E.isVector2?(M.boundary=8,M.storage=8):E.isVector3||E.isColor?(M.boundary=16,M.storage=12):E.isVector4?(M.boundary=16,M.storage=16):E.isMatrix3?(M.boundary=48,M.storage=48):E.isMatrix4?(M.boundary=64,M.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),M}function f(E){let M=E.target;M.removeEventListener("dispose",f);let v=o.indexOf(M.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function l(){for(let E in s)i.deleteBuffer(s[E]);o=[],s={},r={}}return{bind:c,update:A,dispose:l}}var Po=class{constructor(t={}){let{canvas:e=wc(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:A=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let m=new Uint32Array(4),_=new Int32Array(4),f=null,l=null,E=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=En,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let v=this,b=!1;this._outputColorSpace=Ee;let C=0,T=0,I=null,w=-1,y=null,D=new ae,P=new ae,O=null,G=new Lt(0),Y=0,H=e.width,j=e.height,Q=1,it=null,ot=null,yt=new ae(0,0,H,j),Qt=new ae(0,0,H,j),qt=!1,jt=new Li,kt=!1,X=!1,K=new se,q=new L,ct=new ae,rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},_t=!1;function Gt(){return I===null?Q:1}let B=n;function It(x,F){return e.getContext(x,F)}try{let x={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:A,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",at,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",$,!1),B===null){let F="webgl2";if(B=It(F,x),B===null)throw It(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(x){throw console.error("THREE.WebGLRenderer: "+x.message),x}let wt,pt,dt,$t,mt,Ut,ue,le,S,g,N,W,Z,V,Ct,st,Mt,Et,et,ut,Dt,St,lt,Nt;function R(){wt=new Xd(B),wt.init(),St=new Sp(B,wt),pt=new kd(B,wt,t,St),dt=new Mp(B,wt),pt.reversedDepthBuffer&&d&&dt.buffers.depth.setReversed(!0),$t=new Kd(B),mt=new lp,Ut=new Ep(B,wt,dt,mt,pt,St,$t),ue=new Gd(v),le=new Yd(v),S=new nh(B),lt=new Od(B,S),g=new Jd(B,S,$t,lt),N=new jd(B,g,S,$t),et=new Zd(B,pt,Ut),st=new zd(mt),W=new cp(v,ue,le,wt,pt,lt,st),Z=new Tp(v,mt),V=new up,Ct=new _p(wt),Et=new Nd(v,ue,le,dt,N,p,c),Mt=new vp(v,N,pt),Nt=new Dp(B,$t,pt,dt),ut=new Qd(B,wt,$t),Dt=new qd(B,wt,$t),$t.programs=W.programs,v.capabilities=pt,v.extensions=wt,v.properties=mt,v.renderLists=V,v.shadowMap=Mt,v.state=dt,v.info=$t}R();let nt=new $a(v,B);this.xr=nt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let x=wt.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){let x=wt.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(x){x!==void 0&&(Q=x,this.setSize(H,j,!1))},this.getSize=function(x){return x.set(H,j)},this.setSize=function(x,F,k=!0){if(nt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=x,j=F,e.width=Math.floor(x*Q),e.height=Math.floor(F*Q),k===!0&&(e.style.width=x+"px",e.style.height=F+"px"),this.setViewport(0,0,x,F)},this.getDrawingBufferSize=function(x){return x.set(H*Q,j*Q).floor()},this.setDrawingBufferSize=function(x,F,k){H=x,j=F,Q=k,e.width=Math.floor(x*k),e.height=Math.floor(F*k),this.setViewport(0,0,x,F)},this.getCurrentViewport=function(x){return x.copy(D)},this.getViewport=function(x){return x.copy(yt)},this.setViewport=function(x,F,k,z){x.isVector4?yt.set(x.x,x.y,x.z,x.w):yt.set(x,F,k,z),dt.viewport(D.copy(yt).multiplyScalar(Q).round())},this.getScissor=function(x){return x.copy(Qt)},this.setScissor=function(x,F,k,z){x.isVector4?Qt.set(x.x,x.y,x.z,x.w):Qt.set(x,F,k,z),dt.scissor(P.copy(Qt).multiplyScalar(Q).round())},this.getScissorTest=function(){return qt},this.setScissorTest=function(x){dt.setScissorTest(qt=x)},this.setOpaqueSort=function(x){it=x},this.setTransparentSort=function(x){ot=x},this.getClearColor=function(x){return x.copy(Et.getClearColor())},this.setClearColor=function(){Et.setClearColor(...arguments)},this.getClearAlpha=function(){return Et.getClearAlpha()},this.setClearAlpha=function(){Et.setClearAlpha(...arguments)},this.clear=function(x=!0,F=!0,k=!0){let z=0;if(x){let U=!1;if(I!==null){let tt=I.texture.format;U=tt===eo||tt===to||tt===$r}if(U){let tt=I.texture.type,ht=tt===en||tt===kn||tt===Qi||tt===zi||tt===Kr||tt===Zr,xt=Et.getClearColor(),ft=Et.getClearAlpha(),Tt=xt.r,Rt=xt.g,Bt=xt.b;ht?(m[0]=Tt,m[1]=Rt,m[2]=Bt,m[3]=ft,B.clearBufferuiv(B.COLOR,0,m)):(_[0]=Tt,_[1]=Rt,_[2]=Bt,_[3]=ft,B.clearBufferiv(B.COLOR,0,_))}else z|=B.COLOR_BUFFER_BIT}F&&(z|=B.DEPTH_BUFFER_BIT),k&&(z|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",at,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",$,!1),Et.dispose(),V.dispose(),Ct.dispose(),mt.dispose(),ue.dispose(),le.dispose(),N.dispose(),lt.dispose(),Nt.dispose(),W.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",rn),nt.removeEventListener("sessionend",cA),Vn.stop()};function at(x){x.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function gt(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let x=$t.autoReset,F=Mt.enabled,k=Mt.autoUpdate,z=Mt.needsUpdate,U=Mt.type;R(),$t.autoReset=x,Mt.enabled=F,Mt.autoUpdate=k,Mt.needsUpdate=z,Mt.type=U}function $(x){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function J(x){let F=x.target;F.removeEventListener("dispose",J),vt(F)}function vt(x){Ft(x),mt.remove(x)}function Ft(x){let F=mt.get(x).programs;F!==void 0&&(F.forEach(function(k){W.releaseProgram(k)}),x.isShaderMaterial&&W.releaseShaderCache(x))}this.renderBufferDirect=function(x,F,k,z,U,tt){F===null&&(F=rt);let ht=U.isMesh&&U.matrixWorld.determinant()<0,xt=ml(x,F,k,z,U);dt.setMaterial(z,ht);let ft=k.index,Tt=1;if(z.wireframe===!0){if(ft=g.getWireframeAttribute(k),ft===void 0)return;Tt=2}let Rt=k.drawRange,Bt=k.attributes.position,Ht=Rt.start*Tt,Kt=(Rt.start+Rt.count)*Tt;tt!==null&&(Ht=Math.max(Ht,tt.start*Tt),Kt=Math.min(Kt,(tt.start+tt.count)*Tt)),ft!==null?(Ht=Math.max(Ht,0),Kt=Math.min(Kt,ft.count)):Bt!=null&&(Ht=Math.max(Ht,0),Kt=Math.min(Kt,Bt.count));let Ae=Kt-Ht;if(Ae<0||Ae===1/0)return;lt.setup(U,z,xt,k,ft);let ne,Zt=ut;if(ft!==null&&(ne=S.get(ft),Zt=Dt,Zt.setIndex(ne)),U.isMesh)z.wireframe===!0?(dt.setLineWidth(z.wireframeLinewidth*Gt()),Zt.setMode(B.LINES)):Zt.setMode(B.TRIANGLES);else if(U.isLine){let bt=z.linewidth;bt===void 0&&(bt=1),dt.setLineWidth(bt*Gt()),U.isLineSegments?Zt.setMode(B.LINES):U.isLineLoop?Zt.setMode(B.LINE_LOOP):Zt.setMode(B.LINE_STRIP)}else U.isPoints?Zt.setMode(B.POINTS):U.isSprite&&Zt.setMode(B.TRIANGLES);if(U.isBatchedMesh)if(U._multiDrawInstances!==null)Ri("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Zt.renderMultiDrawInstances(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount,U._multiDrawInstances);else if(wt.get("WEBGL_multi_draw"))Zt.renderMultiDraw(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount);else{let bt=U._multiDrawStarts,re=U._multiDrawCounts,Yt=U._multiDrawCount,Ne=ft?S.get(ft).bytesPerElement:1,mi=mt.get(z).currentProgram.getUniforms();for(let Oe=0;Oe<Yt;Oe++)mi.setValue(B,"_gl_DrawID",Oe),Zt.render(bt[Oe]/Ne,re[Oe])}else if(U.isInstancedMesh)Zt.renderInstances(Ht,Ae,U.count);else if(k.isInstancedBufferGeometry){let bt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,re=Math.min(k.instanceCount,bt);Zt.renderInstances(Ht,Ae,re)}else Zt.render(Ht,Ae)};function te(x,F,k){x.transparent===!0&&x.side===Ye&&x.forceSinglePass===!1?(x.side=ve,x.needsUpdate=!0,Vs(x,F,k),x.side=xn,x.needsUpdate=!0,Vs(x,F,k),x.side=Ye):Vs(x,F,k)}this.compile=function(x,F,k=null){k===null&&(k=x),l=Ct.get(k),l.init(F),M.push(l),k.traverseVisible(function(U){U.isLight&&U.layers.test(F.layers)&&(l.pushLight(U),U.castShadow&&l.pushShadow(U))}),x!==k&&x.traverseVisible(function(U){U.isLight&&U.layers.test(F.layers)&&(l.pushLight(U),U.castShadow&&l.pushShadow(U))}),l.setupLights();let z=new Set;return x.traverse(function(U){if(!(U.isMesh||U.isPoints||U.isLine||U.isSprite))return;let tt=U.material;if(tt)if(Array.isArray(tt))for(let ht=0;ht<tt.length;ht++){let xt=tt[ht];te(xt,k,U),z.add(xt)}else te(tt,k,U),z.add(tt)}),l=M.pop(),z},this.compileAsync=function(x,F,k=null){let z=this.compile(x,F,k);return new Promise(U=>{function tt(){if(z.forEach(function(ht){mt.get(ht).currentProgram.isReady()&&z.delete(ht)}),z.size===0){U(x);return}setTimeout(tt,10)}wt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let Xt=null;function un(x){Xt&&Xt(x)}function rn(){Vn.stop()}function cA(){Vn.start()}let Vn=new Kc;Vn.setAnimationLoop(un),typeof self<"u"&&Vn.setContext(self),this.setAnimationLoop=function(x){Xt=x,nt.setAnimationLoop(x),x===null?Vn.stop():Vn.start()},nt.addEventListener("sessionstart",rn),nt.addEventListener("sessionend",cA),this.render=function(x,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(F),F=nt.getCamera()),x.isScene===!0&&x.onBeforeRender(v,x,F,I),l=Ct.get(x,M.length),l.init(F),M.push(l),K.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),jt.setFromProjectionMatrix(K,Ze,F.reversedDepth),X=this.localClippingEnabled,kt=st.init(this.clippingPlanes,X),f=V.get(x,E.length),f.init(),E.push(f),nt.enabled===!0&&nt.isPresenting===!0){let tt=v.xr.getDepthSensingMesh();tt!==null&&zo(tt,F,-1/0,v.sortObjects)}zo(x,F,0,v.sortObjects),f.finish(),v.sortObjects===!0&&f.sort(it,ot),_t=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,_t&&Et.addToRenderList(f,x),this.info.render.frame++,kt===!0&&st.beginShadows();let k=l.state.shadowsArray;Mt.render(k,x,F),kt===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=f.opaque,U=f.transmissive;if(l.setupLights(),F.isArrayCamera){let tt=F.cameras;if(U.length>0)for(let ht=0,xt=tt.length;ht<xt;ht++){let ft=tt[ht];hA(z,U,x,ft)}_t&&Et.render(x);for(let ht=0,xt=tt.length;ht<xt;ht++){let ft=tt[ht];lA(f,x,ft,ft.viewport)}}else U.length>0&&hA(z,U,x,F),_t&&Et.render(x),lA(f,x,F);I!==null&&T===0&&(Ut.updateMultisampleRenderTarget(I),Ut.updateRenderTargetMipmap(I)),x.isScene===!0&&x.onAfterRender(v,x,F),lt.resetDefaultState(),w=-1,y=null,M.pop(),M.length>0?(l=M[M.length-1],kt===!0&&st.setGlobalState(v.clippingPlanes,l.state.camera)):l=null,E.pop(),E.length>0?f=E[E.length-1]:f=null};function zo(x,F,k,z){if(x.visible===!1)return;if(x.layers.test(F.layers)){if(x.isGroup)k=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(F);else if(x.isLight)l.pushLight(x),x.castShadow&&l.pushShadow(x);else if(x.isSprite){if(!x.frustumCulled||jt.intersectsSprite(x)){z&&ct.setFromMatrixPosition(x.matrixWorld).applyMatrix4(K);let ht=N.update(x),xt=x.material;xt.visible&&f.push(x,ht,xt,k,ct.z,null)}}else if((x.isMesh||x.isLine||x.isPoints)&&(!x.frustumCulled||jt.intersectsObject(x))){let ht=N.update(x),xt=x.material;if(z&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),ct.copy(x.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),ct.copy(ht.boundingSphere.center)),ct.applyMatrix4(x.matrixWorld).applyMatrix4(K)),Array.isArray(xt)){let ft=ht.groups;for(let Tt=0,Rt=ft.length;Tt<Rt;Tt++){let Bt=ft[Tt],Ht=xt[Bt.materialIndex];Ht&&Ht.visible&&f.push(x,ht,Ht,k,ct.z,Bt)}}else xt.visible&&f.push(x,ht,xt,k,ct.z,null)}}let tt=x.children;for(let ht=0,xt=tt.length;ht<xt;ht++)zo(tt[ht],F,k,z)}function lA(x,F,k,z){let U=x.opaque,tt=x.transmissive,ht=x.transparent;l.setupLightsView(k),kt===!0&&st.setGlobalState(v.clippingPlanes,k),z&&dt.viewport(D.copy(z)),U.length>0&&Hs(U,F,k),tt.length>0&&Hs(tt,F,k),ht.length>0&&Hs(ht,F,k),dt.buffers.depth.setTest(!0),dt.buffers.depth.setMask(!0),dt.buffers.color.setMask(!0),dt.setPolygonOffset(!1)}function hA(x,F,k,z){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;l.state.transmissionRenderTarget[z.id]===void 0&&(l.state.transmissionRenderTarget[z.id]=new an(1,1,{generateMipmaps:!0,type:wt.has("EXT_color_buffer_half_float")||wt.has("EXT_color_buffer_float")?ki:en,minFilter:Qn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Wt.workingColorSpace}));let tt=l.state.transmissionRenderTarget[z.id],ht=z.viewport||D;tt.setSize(ht.z*v.transmissionResolutionScale,ht.w*v.transmissionResolutionScale);let xt=v.getRenderTarget(),ft=v.getActiveCubeFace(),Tt=v.getActiveMipmapLevel();v.setRenderTarget(tt),v.getClearColor(G),Y=v.getClearAlpha(),Y<1&&v.setClearColor(16777215,.5),v.clear(),_t&&Et.render(k);let Rt=v.toneMapping;v.toneMapping=En;let Bt=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),l.setupLightsView(z),kt===!0&&st.setGlobalState(v.clippingPlanes,z),Hs(x,k,z),Ut.updateMultisampleRenderTarget(tt),Ut.updateRenderTargetMipmap(tt),wt.has("WEBGL_multisampled_render_to_texture")===!1){let Ht=!1;for(let Kt=0,Ae=F.length;Kt<Ae;Kt++){let ne=F[Kt],Zt=ne.object,bt=ne.geometry,re=ne.material,Yt=ne.group;if(re.side===Ye&&Zt.layers.test(z.layers)){let Ne=re.side;re.side=ve,re.needsUpdate=!0,uA(Zt,k,z,bt,re,Yt),re.side=Ne,re.needsUpdate=!0,Ht=!0}}Ht===!0&&(Ut.updateMultisampleRenderTarget(tt),Ut.updateRenderTargetMipmap(tt))}v.setRenderTarget(xt,ft,Tt),v.setClearColor(G,Y),Bt!==void 0&&(z.viewport=Bt),v.toneMapping=Rt}function Hs(x,F,k){let z=F.isScene===!0?F.overrideMaterial:null;for(let U=0,tt=x.length;U<tt;U++){let ht=x[U],xt=ht.object,ft=ht.geometry,Tt=ht.group,Rt=ht.material;Rt.allowOverride===!0&&z!==null&&(Rt=z),xt.layers.test(k.layers)&&uA(xt,F,k,ft,Rt,Tt)}}function uA(x,F,k,z,U,tt){x.onBeforeRender(v,F,k,z,U,tt),x.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),U.onBeforeRender(v,F,k,z,x,tt),U.transparent===!0&&U.side===Ye&&U.forceSinglePass===!1?(U.side=ve,U.needsUpdate=!0,v.renderBufferDirect(k,F,z,U,x,tt),U.side=xn,U.needsUpdate=!0,v.renderBufferDirect(k,F,z,U,x,tt),U.side=Ye):v.renderBufferDirect(k,F,z,U,x,tt),x.onAfterRender(v,F,k,z,U,tt)}function Vs(x,F,k){F.isScene!==!0&&(F=rt);let z=mt.get(x),U=l.state.lights,tt=l.state.shadowsArray,ht=U.state.version,xt=W.getParameters(x,U.state,tt,F,k),ft=W.getProgramCacheKey(xt),Tt=z.programs;z.environment=x.isMeshStandardMaterial?F.environment:null,z.fog=F.fog,z.envMap=(x.isMeshStandardMaterial?le:ue).get(x.envMap||z.environment),z.envMapRotation=z.environment!==null&&x.envMap===null?F.environmentRotation:x.envMapRotation,Tt===void 0&&(x.addEventListener("dispose",J),Tt=new Map,z.programs=Tt);let Rt=Tt.get(ft);if(Rt!==void 0){if(z.currentProgram===Rt&&z.lightsStateVersion===ht)return fA(x,xt),Rt}else xt.uniforms=W.getUniforms(x),x.onBeforeCompile(xt,v),Rt=W.acquireProgram(xt,ft),Tt.set(ft,Rt),z.uniforms=xt.uniforms;let Bt=z.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(Bt.clippingPlanes=st.uniform),fA(x,xt),z.needsLights=_l(x),z.lightsStateVersion=ht,z.needsLights&&(Bt.ambientLightColor.value=U.state.ambient,Bt.lightProbe.value=U.state.probe,Bt.directionalLights.value=U.state.directional,Bt.directionalLightShadows.value=U.state.directionalShadow,Bt.spotLights.value=U.state.spot,Bt.spotLightShadows.value=U.state.spotShadow,Bt.rectAreaLights.value=U.state.rectArea,Bt.ltc_1.value=U.state.rectAreaLTC1,Bt.ltc_2.value=U.state.rectAreaLTC2,Bt.pointLights.value=U.state.point,Bt.pointLightShadows.value=U.state.pointShadow,Bt.hemisphereLights.value=U.state.hemi,Bt.directionalShadowMap.value=U.state.directionalShadowMap,Bt.directionalShadowMatrix.value=U.state.directionalShadowMatrix,Bt.spotShadowMap.value=U.state.spotShadowMap,Bt.spotLightMatrix.value=U.state.spotLightMatrix,Bt.spotLightMap.value=U.state.spotLightMap,Bt.pointShadowMap.value=U.state.pointShadowMap,Bt.pointShadowMatrix.value=U.state.pointShadowMatrix),z.currentProgram=Rt,z.uniformsList=null,Rt}function dA(x){if(x.uniformsList===null){let F=x.currentProgram.getUniforms();x.uniformsList=Wi.seqWithValue(F.seq,x.uniforms)}return x.uniformsList}function fA(x,F){let k=mt.get(x);k.outputColorSpace=F.outputColorSpace,k.batching=F.batching,k.batchingColor=F.batchingColor,k.instancing=F.instancing,k.instancingColor=F.instancingColor,k.instancingMorph=F.instancingMorph,k.skinning=F.skinning,k.morphTargets=F.morphTargets,k.morphNormals=F.morphNormals,k.morphColors=F.morphColors,k.morphTargetsCount=F.morphTargetsCount,k.numClippingPlanes=F.numClippingPlanes,k.numIntersection=F.numClipIntersection,k.vertexAlphas=F.vertexAlphas,k.vertexTangents=F.vertexTangents,k.toneMapping=F.toneMapping}function ml(x,F,k,z,U){F.isScene!==!0&&(F=rt),Ut.resetTextureUnits();let tt=F.fog,ht=z.isMeshStandardMaterial?F.environment:null,xt=I===null?v.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:$n,ft=(z.isMeshStandardMaterial?le:ue).get(z.envMap||ht),Tt=z.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,Rt=!!k.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Bt=!!k.morphAttributes.position,Ht=!!k.morphAttributes.normal,Kt=!!k.morphAttributes.color,Ae=En;z.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(Ae=v.toneMapping);let ne=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Zt=ne!==void 0?ne.length:0,bt=mt.get(z),re=l.state.lights;if(kt===!0&&(X===!0||x!==y)){let be=x===y&&z.id===w;st.setState(z,x,be)}let Yt=!1;z.version===bt.__version?(bt.needsLights&&bt.lightsStateVersion!==re.state.version||bt.outputColorSpace!==xt||U.isBatchedMesh&&bt.batching===!1||!U.isBatchedMesh&&bt.batching===!0||U.isBatchedMesh&&bt.batchingColor===!0&&U.colorTexture===null||U.isBatchedMesh&&bt.batchingColor===!1&&U.colorTexture!==null||U.isInstancedMesh&&bt.instancing===!1||!U.isInstancedMesh&&bt.instancing===!0||U.isSkinnedMesh&&bt.skinning===!1||!U.isSkinnedMesh&&bt.skinning===!0||U.isInstancedMesh&&bt.instancingColor===!0&&U.instanceColor===null||U.isInstancedMesh&&bt.instancingColor===!1&&U.instanceColor!==null||U.isInstancedMesh&&bt.instancingMorph===!0&&U.morphTexture===null||U.isInstancedMesh&&bt.instancingMorph===!1&&U.morphTexture!==null||bt.envMap!==ft||z.fog===!0&&bt.fog!==tt||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==st.numPlanes||bt.numIntersection!==st.numIntersection)||bt.vertexAlphas!==Tt||bt.vertexTangents!==Rt||bt.morphTargets!==Bt||bt.morphNormals!==Ht||bt.morphColors!==Kt||bt.toneMapping!==Ae||bt.morphTargetsCount!==Zt)&&(Yt=!0):(Yt=!0,bt.__version=z.version);let Ne=bt.currentProgram;Yt===!0&&(Ne=Vs(z,F,U));let mi=!1,Oe=!1,Zi=!1,oe=Ne.getUniforms(),Ge=bt.uniforms;if(dt.useProgram(Ne.program)&&(mi=!0,Oe=!0,Zi=!0),z.id!==w&&(w=z.id,Oe=!0),mi||y!==x){dt.buffers.depth.getReversed()&&x.reversedDepth!==!0&&(x._reversedDepth=!0,x.updateProjectionMatrix()),oe.setValue(B,"projectionMatrix",x.projectionMatrix),oe.setValue(B,"viewMatrix",x.matrixWorldInverse);let Fe=oe.map.cameraPosition;Fe!==void 0&&Fe.setValue(B,q.setFromMatrixPosition(x.matrixWorld)),pt.logarithmicDepthBuffer&&oe.setValue(B,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&oe.setValue(B,"isOrthographic",x.isOrthographicCamera===!0),y!==x&&(y=x,Oe=!0,Zi=!0)}if(U.isSkinnedMesh){oe.setOptional(B,U,"bindMatrix"),oe.setOptional(B,U,"bindMatrixInverse");let be=U.skeleton;be&&(be.boneTexture===null&&be.computeBoneTexture(),oe.setValue(B,"boneTexture",be.boneTexture,Ut))}U.isBatchedMesh&&(oe.setOptional(B,U,"batchingTexture"),oe.setValue(B,"batchingTexture",U._matricesTexture,Ut),oe.setOptional(B,U,"batchingIdTexture"),oe.setValue(B,"batchingIdTexture",U._indirectTexture,Ut),oe.setOptional(B,U,"batchingColorTexture"),U._colorsTexture!==null&&oe.setValue(B,"batchingColorTexture",U._colorsTexture,Ut));let He=k.morphAttributes;if((He.position!==void 0||He.normal!==void 0||He.color!==void 0)&&et.update(U,k,Ne),(Oe||bt.receiveShadow!==U.receiveShadow)&&(bt.receiveShadow=U.receiveShadow,oe.setValue(B,"receiveShadow",U.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Ge.envMap.value=ft,Ge.flipEnvMap.value=ft.isCubeTexture&&ft.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&F.environment!==null&&(Ge.envMapIntensity.value=F.environmentIntensity),Oe&&(oe.setValue(B,"toneMappingExposure",v.toneMappingExposure),bt.needsLights&&gl(Ge,Zi),tt&&z.fog===!0&&Z.refreshFogUniforms(Ge,tt),Z.refreshMaterialUniforms(Ge,z,Q,j,l.state.transmissionRenderTarget[x.id]),Wi.upload(B,dA(bt),Ge,Ut)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Wi.upload(B,dA(bt),Ge,Ut),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&oe.setValue(B,"center",U.center),oe.setValue(B,"modelViewMatrix",U.modelViewMatrix),oe.setValue(B,"normalMatrix",U.normalMatrix),oe.setValue(B,"modelMatrix",U.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let be=z.uniformsGroups;for(let Fe=0,Go=be.length;Fe<Go;Fe++){let Wn=be[Fe];Nt.update(Wn,Ne),Nt.bind(Wn,Ne)}}return Ne}function gl(x,F){x.ambientLightColor.needsUpdate=F,x.lightProbe.needsUpdate=F,x.directionalLights.needsUpdate=F,x.directionalLightShadows.needsUpdate=F,x.pointLights.needsUpdate=F,x.pointLightShadows.needsUpdate=F,x.spotLights.needsUpdate=F,x.spotLightShadows.needsUpdate=F,x.rectAreaLights.needsUpdate=F,x.hemisphereLights.needsUpdate=F}function _l(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(x,F,k){let z=mt.get(x);z.__autoAllocateDepthBuffer=x.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),mt.get(x.texture).__webglTexture=F,mt.get(x.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:k,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(x,F){let k=mt.get(x);k.__webglFramebuffer=F,k.__useDefaultFramebuffer=F===void 0};let xl=B.createFramebuffer();this.setRenderTarget=function(x,F=0,k=0){I=x,C=F,T=k;let z=!0,U=null,tt=!1,ht=!1;if(x){let ft=mt.get(x);if(ft.__useDefaultFramebuffer!==void 0)dt.bindFramebuffer(B.FRAMEBUFFER,null),z=!1;else if(ft.__webglFramebuffer===void 0)Ut.setupRenderTarget(x);else if(ft.__hasExternalTextures)Ut.rebindTextures(x,mt.get(x.texture).__webglTexture,mt.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){let Bt=x.depthTexture;if(ft.__boundDepthTexture!==Bt){if(Bt!==null&&mt.has(Bt)&&(x.width!==Bt.image.width||x.height!==Bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ut.setupDepthRenderbuffer(x)}}let Tt=x.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(ht=!0);let Rt=mt.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Rt[F])?U=Rt[F][k]:U=Rt[F],tt=!0):x.samples>0&&Ut.useMultisampledRTT(x)===!1?U=mt.get(x).__webglMultisampledFramebuffer:Array.isArray(Rt)?U=Rt[k]:U=Rt,D.copy(x.viewport),P.copy(x.scissor),O=x.scissorTest}else D.copy(yt).multiplyScalar(Q).floor(),P.copy(Qt).multiplyScalar(Q).floor(),O=qt;if(k!==0&&(U=xl),dt.bindFramebuffer(B.FRAMEBUFFER,U)&&z&&dt.drawBuffers(x,U),dt.viewport(D),dt.scissor(P),dt.setScissorTest(O),tt){let ft=mt.get(x.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+F,ft.__webglTexture,k)}else if(ht){let ft=F;for(let Tt=0;Tt<x.textures.length;Tt++){let Rt=mt.get(x.textures[Tt]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Tt,Rt.__webglTexture,k,ft)}}else if(x!==null&&k!==0){let ft=mt.get(x.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ft.__webglTexture,k)}w=-1},this.readRenderTargetPixels=function(x,F,k,z,U,tt,ht,xt=0){if(!(x&&x.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ft=mt.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ht!==void 0&&(ft=ft[ht]),ft){dt.bindFramebuffer(B.FRAMEBUFFER,ft);try{let Tt=x.textures[xt],Rt=Tt.format,Bt=Tt.type;if(!pt.textureFormatReadable(Rt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!pt.textureTypeReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=x.width-z&&k>=0&&k<=x.height-U&&(x.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+xt),B.readPixels(F,k,z,U,St.convert(Rt),St.convert(Bt),tt))}finally{let Tt=I!==null?mt.get(I).__webglFramebuffer:null;dt.bindFramebuffer(B.FRAMEBUFFER,Tt)}}},this.readRenderTargetPixelsAsync=async function(x,F,k,z,U,tt,ht,xt=0){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ft=mt.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ht!==void 0&&(ft=ft[ht]),ft)if(F>=0&&F<=x.width-z&&k>=0&&k<=x.height-U){dt.bindFramebuffer(B.FRAMEBUFFER,ft);let Tt=x.textures[xt],Rt=Tt.format,Bt=Tt.type;if(!pt.textureFormatReadable(Rt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!pt.textureTypeReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ht=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Ht),B.bufferData(B.PIXEL_PACK_BUFFER,tt.byteLength,B.STREAM_READ),x.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+xt),B.readPixels(F,k,z,U,St.convert(Rt),St.convert(Bt),0);let Kt=I!==null?mt.get(I).__webglFramebuffer:null;dt.bindFramebuffer(B.FRAMEBUFFER,Kt);let Ae=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Mc(B,Ae,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Ht),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,tt),B.deleteBuffer(Ht),B.deleteSync(Ae),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(x,F=null,k=0){let z=Math.pow(2,-k),U=Math.floor(x.image.width*z),tt=Math.floor(x.image.height*z),ht=F!==null?F.x:0,xt=F!==null?F.y:0;Ut.setTexture2D(x,0),B.copyTexSubImage2D(B.TEXTURE_2D,k,0,0,ht,xt,U,tt),dt.unbindTexture()};let yl=B.createFramebuffer(),vl=B.createFramebuffer();this.copyTextureToTexture=function(x,F,k=null,z=null,U=0,tt=null){tt===null&&(U!==0?(Ri("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),tt=U,U=0):tt=0);let ht,xt,ft,Tt,Rt,Bt,Ht,Kt,Ae,ne=x.isCompressedTexture?x.mipmaps[tt]:x.image;if(k!==null)ht=k.max.x-k.min.x,xt=k.max.y-k.min.y,ft=k.isBox3?k.max.z-k.min.z:1,Tt=k.min.x,Rt=k.min.y,Bt=k.isBox3?k.min.z:0;else{let He=Math.pow(2,-U);ht=Math.floor(ne.width*He),xt=Math.floor(ne.height*He),x.isDataArrayTexture?ft=ne.depth:x.isData3DTexture?ft=Math.floor(ne.depth*He):ft=1,Tt=0,Rt=0,Bt=0}z!==null?(Ht=z.x,Kt=z.y,Ae=z.z):(Ht=0,Kt=0,Ae=0);let Zt=St.convert(F.format),bt=St.convert(F.type),re;F.isData3DTexture?(Ut.setTexture3D(F,0),re=B.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ut.setTexture2DArray(F,0),re=B.TEXTURE_2D_ARRAY):(Ut.setTexture2D(F,0),re=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,F.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,F.unpackAlignment);let Yt=B.getParameter(B.UNPACK_ROW_LENGTH),Ne=B.getParameter(B.UNPACK_IMAGE_HEIGHT),mi=B.getParameter(B.UNPACK_SKIP_PIXELS),Oe=B.getParameter(B.UNPACK_SKIP_ROWS),Zi=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,ne.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ne.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Tt),B.pixelStorei(B.UNPACK_SKIP_ROWS,Rt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Bt);let oe=x.isDataArrayTexture||x.isData3DTexture,Ge=F.isDataArrayTexture||F.isData3DTexture;if(x.isDepthTexture){let He=mt.get(x),be=mt.get(F),Fe=mt.get(He.__renderTarget),Go=mt.get(be.__renderTarget);dt.bindFramebuffer(B.READ_FRAMEBUFFER,Fe.__webglFramebuffer),dt.bindFramebuffer(B.DRAW_FRAMEBUFFER,Go.__webglFramebuffer);for(let Wn=0;Wn<ft;Wn++)oe&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,mt.get(x).__webglTexture,U,Bt+Wn),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,mt.get(F).__webglTexture,tt,Ae+Wn)),B.blitFramebuffer(Tt,Rt,ht,xt,Ht,Kt,ht,xt,B.DEPTH_BUFFER_BIT,B.NEAREST);dt.bindFramebuffer(B.READ_FRAMEBUFFER,null),dt.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(U!==0||x.isRenderTargetTexture||mt.has(x)){let He=mt.get(x),be=mt.get(F);dt.bindFramebuffer(B.READ_FRAMEBUFFER,yl),dt.bindFramebuffer(B.DRAW_FRAMEBUFFER,vl);for(let Fe=0;Fe<ft;Fe++)oe?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,He.__webglTexture,U,Bt+Fe):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,He.__webglTexture,U),Ge?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,be.__webglTexture,tt,Ae+Fe):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,be.__webglTexture,tt),U!==0?B.blitFramebuffer(Tt,Rt,ht,xt,Ht,Kt,ht,xt,B.COLOR_BUFFER_BIT,B.NEAREST):Ge?B.copyTexSubImage3D(re,tt,Ht,Kt,Ae+Fe,Tt,Rt,ht,xt):B.copyTexSubImage2D(re,tt,Ht,Kt,Tt,Rt,ht,xt);dt.bindFramebuffer(B.READ_FRAMEBUFFER,null),dt.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Ge?x.isDataTexture||x.isData3DTexture?B.texSubImage3D(re,tt,Ht,Kt,Ae,ht,xt,ft,Zt,bt,ne.data):F.isCompressedArrayTexture?B.compressedTexSubImage3D(re,tt,Ht,Kt,Ae,ht,xt,ft,Zt,ne.data):B.texSubImage3D(re,tt,Ht,Kt,Ae,ht,xt,ft,Zt,bt,ne):x.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,tt,Ht,Kt,ht,xt,Zt,bt,ne.data):x.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,tt,Ht,Kt,ne.width,ne.height,Zt,ne.data):B.texSubImage2D(B.TEXTURE_2D,tt,Ht,Kt,ht,xt,Zt,bt,ne);B.pixelStorei(B.UNPACK_ROW_LENGTH,Yt),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ne),B.pixelStorei(B.UNPACK_SKIP_PIXELS,mi),B.pixelStorei(B.UNPACK_SKIP_ROWS,Oe),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Zi),tt===0&&F.generateMipmaps&&B.generateMipmap(re),dt.unbindTexture()},this.initRenderTarget=function(x){mt.get(x).__webglFramebuffer===void 0&&Ut.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?Ut.setTextureCube(x,0):x.isData3DTexture?Ut.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?Ut.setTexture2DArray(x,0):Ut.setTexture2D(x,0),dt.unbindTexture()},this.resetState=function(){C=0,T=0,I=null,dt.reset(),lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ze}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Wt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Wt._getUnpackColorSpace()}};var No={m:{bull:[["body","hide",[0,0,0],312,620],["head","hide",[.75,0,1.25],212,420],["head","hide",[.75,0,1.25],34,60],["head","horn",[.75,0,1.25],79,150],["fl","hide",[.44,.27,.92],97,190],["fl","dark",[.44,.27,.92],22,40],["fr","hide",[.44,-.27,.92],97,190],["fr","dark",[.44,-.27,.92],22,40],["bl","hide",[-.74,.24,.92],97,190],["bl","dark",[-.74,.24,.92],22,40],["br","hide",[-.74,-.24,.92],97,190],["br","dark",[-.74,-.24,.92],22,40],["tail","hide",[-1.12,0,1.3],24,44],["tail","dark",[-1.12,0,1.3],14,24],["head","eye",[.75,0,1.25],39,70],["head","dark",[.75,0,1.25],18,28],["head","gold",[.75,0,1.25],37,70]],bear:[["body","fur",[0,0,0],312,620],["head","fur",[.7,0,1.25],211,418],["head","fur",[.7,0,1.25],34,60],["fl","fur",[.38,.29,.88],97,190],["fl","horn",[.38,.29,.88],28,40],["bl","fur",[-.66,.28,.8],97,190],["bl","horn",[-.66,.28,.8],28,40],["br","fur",[-.66,-.28,.8],97,190],["br","horn",[-.66,-.28,.8],28,40],["fr","fur",[.42,-.29,.95],97,190],["fr","horn",[.42,-.29,.95],28,40],["head","tan",[.7,0,1.25],32,60],["head","dark",[.7,0,1.25],16,28],["head","eye",[.7,0,1.25],39,70],["head","red",[.7,0,1.25],20,36],["head","horn",[.7,0,1.25],28,40],["tail","fur",[-1,0,1],24,44]]},b:"uc/KAGI1cc/rAy8xH895/uwu988kA54rlc9T+7EwQdB0/5gpX9PaAB48rtHeBYM3J9KlCgguuNIv9kEoGdO19Hcye9GC+3I4/NKn/AU7ZNQwApojHtRgC1Q1ddOU808soNX289k2ttVa/Kg9FdQHCqUkmdVlBko8VNSaDDIoBdYE8ZksT9Zc9m86YdY4D94t5tcAEEwxldjX7/wxL9eL/NkgftZDCY8gINlX8PYlJNb/8m0kxdUJ9qQhoNntAPkf5dhDA8Q/YNglDRYhAtkODHk6ONkrEMIneNmN95gd/tng+QU/Itu9/aRANtw07zs0ltsv8XM4jNqH81ke+toq9JI7h93uAEdBAdxZB1scL9057vgptdzV+D8c09yJAoweddkICXodaN2mDUgeVd448OghHuD59J09QN5T/Skep98fC4I9Ht1CDRI7qN5XEBIjX9/S7fEsht7t9NMbB+ANCB4b4d+9C/Ybzt39EeUr6dutEKk02uCM8d8ezeEi8jA7leAs+0JAN+Hs/rEeb98sBuY/++AP+FIbbeJiAmseUOGPEMM27OI77+81guNoDkk6GOUB7j0vcuOH9FoczuPyEa0qyuPhEQ4xleQK7+Mlu+S8B0kcRuKtDn8f7eTe9zIcuui8/QNA5+U9CtAco+U4ED8kfeaz8eEg/+YX9Fse6ujz+fs+sOgZA/M/YebbDMoeeegN/IgffekLA0Agv+nFCLs99uv2DFI6TO9FENcwEezH8Z84x+qf9b482u2tDzo1cu2/7ygzRu3g8G8of+xe+AohJuyxBswgu+wFC3ki4+77D78se+5GDsgnj+2t9GkjEeyO/Xsg9vCa72Uvoe+H++EgQfizBj5BOfcoAV9C8vHtBpshIPFiCQ0jjvTtCzk90fJ/8u46//XB9dY+tfN/8Kwq2vGC88klefdI+99BLfMy/4wfwPK7AgQgrPLM7+M1XPMSDDYl9vPvD5A3OvKj+MAhPvX0D9gqn/sR7/M57vjL8z0jdP0OErc2cP7499UdMgB07i4r6f1q8Uk+8/sb/OocR/rlBOhCY/2aA20ctP4sBs8czfulEK46Qfsc/5VE/v+2CzggJP1SDjc+3gB9DoojH/607agzmQAS7gI5ffx++tdDcwCg8ColpvwJBBNF0AAJEcgokAKt844g8f9jEp0yPQQn9OZCXwKB+wxLHACICRND9/6b911DJgF0/zkbjgGCAZ1LmQNFBoNKwQV6CG8dqQY8/VQbgAYy7dYvUggF79gngQap93gdygfM9tRJKAZFDD5DaA1cEAtBAwsnE6o4BwmDAK5PBQcABMAbzQ738WtEnQZK/P5NVwmICQhKRQixECwn2gZpEj4t5wntBJBOtgt9CpwfHg/AEmg8hw337fs9owqf8SsjgQqBDl8jLwyy9EAgAg/V6xcv2Q1e+D8eOg3m+LdN0A3q/lwccQ6Q/N5PNQ5rA7YcDw8xDaVF1Q47FEwwGQ5o7FE4pA/sBvhNKxN1EFoi0w3jEjwq+RByAkFQqw0/C8kfPxW/C+xIUhSc7tkj4xHw9KxJrRDE/FcczhMr7ytB3BOh8l4ehhSvDl4fshTjEP5A7hTKE6o2MBGyA0UchBau9yMchBUv+75OBRUO/+1PAxcsAgkZkBQx7cM7aRX3DNEdCRhs97xLJBhW/csYyhgIBEZOQhiBB3lMRxceExUsbBnuEYs8lBcy7UcqPBmU74oiLRg68mYeNxhLCL4bnRUr7GM03xks889GIBaLETwkphkN7j08dRvgAwkZhhsdEt8zKh2Q71AnCx0x8SNCnBtk93Qctxtx/O0YNB04ATNNUR5DCwhHhBrvDWMfOB38Dd9D8hzVEF0oGh1/7pgx5B1tDski2Rw38/4fsB4+9BtGYiMiACkYfyCXBoVJKh0FCXMd6x4H8gEk3hxg+5ZM0CGE/mVKQiGoCK0g5SKL8TQ4TyGy91MgYiSh+8cdZiP8AxUcOSLRDuoz6SRyDZY5XCPv8V0yjyZo89s5aSNi9Bcq5iBj9nZG0CFC+s1IIyEo/YUZMyNwBVUe5CAECQdHhCKGAoBJ3iOWC+kqOCVW9BAsUSoOAjsczSQMCNslfyQHDSUv8CccC5k7kCer+WQl/SgC/icbcScmAYkZlSdOBj0l9ynxB609iylY9hM83Sqe/htAAysNAPMaRCrm9IsszSlnCyktzSyHC0cy9Cl6+oA/3ixI/MAizy7P9e40Si509h4pRjBL+aA45y0ZCvMpCi2C9AExFy0s/6EdvSpyA7o/oizQA8oioTA6Bqs4qi5lC2ouWC92CeY17zHp9REysC8K/ogiTi8Y9aEsUzX0/1U30jGYA3M5MzAkAW0iPzKYBxwpujH4CZgyvDLk+IY25TIv+zwnTjSOBzI0qTP9CPUtwzKK9mgtUzQQ+b4qsDRh/D43aTQzA8Qnbjae/RMqUDa5+QoxjDWxBWwrRjds/SczNzcqAasrFTj5/+cvTDZmAwQ1HzeEBH4vAgAAAAQAAAACAAEAAgAEAAkACQAFAAIACwAEAAAABQADAAIAAgADAAEAAAABAAcACwAKAAQACwAAAAYABgAAAAcABQASAAMAAQADAAgACAAHAAEADwAJAAQACgAPAAQACQAeAAUABQAeAA0ADAALAAYABQANABIAAwASAAgACAAOAAcACwAQAAoAEQAMAAYABgAHABMAFAAIABIACgAVAA8ADwAdAAkACQAdAB4ACwAWABAACwAMABYAHgAaAA0ADQAbABIAEwAHAA4ACAAUABcAGAAIABcADgAIABgAHQAPABUAFQAKABkAGQAKABAAFgAMABEAEwAgAAYAIQAUABIAFQAcAB0ABgAgABEAGgAfAA0ADQAwABsAEwAOACIAIQASABsAIgAOABgAIwAUACEAFAAjABcAHgAkABoAFgARACUAEQAgACYAHAAVAC0AFQAZAC0AJwAZACgAHQAcACkAGQAQACgAEAAWACgAHQApAB4AKgAoABYAJAAeACkAKgAWACUAEQAmACUADQAfADAAIAATACIAIQAbADAAPQAiABgAGAAXACMAGgAkAC4AJgAgACsAMAAfAC8AHAAyACkAMwAqACUALgA0ABoAHwAaADQALAAwAC8AIgA1ACAANgA1ACIAIQAxADcAIgA9ADYAIQA3ACMAIwA8ABgAGQA4AC0AMgAcAC0AKQA5ACQAOQAuACQAKwAgAEIAIAA1AEIALAA6ADAAOgA7ADAAMAA7ACEAMQAhADsAIwA3ADwAPQAYADwAGQAnADgAKQAyAD4AKQA+ADkAKgA/ACgAMwA/ACoAMwAlAEAAJQAmAEAANABBAB8AHwBBAC8APQBFADYAOQBDAC4AQQBEAC8ALwA6ACwAJwBIADgAJwBGAEgAKABGACcAKAA/AEYALgBDADQAQAAmACsALwBEADoARwA1ADYANwAxAE4ANgBFAEcAPQA8AEsAPQBLAEUATAAyAC0AOQA+AEkAPAA3AEoAPABKAEsAOABMAC0APgAyAEwAOQBJAEMAQQA0AEMAMQA7AE4ASQBPAEMAQwBPAEEAQAArAFAAKwBCAFYATQBRADoAUQA7ADoANwBOAFIASgA3AFIAOABIAEwAPgBMAFMASQA+AFQAVAA+AFMAVgBQACsAWQA6AEQAOgBZAE0AUQBXADsATgA7AFcAQABVADMATwBYAEEAQABQAFUAQQBZAEQAQgBaAFYATgBXAFIATwBJAFQAVQBeADMAWgBCADUAWgA1AFsANQBHAFsASgBcAEsASABGAGAARgBdAGAAXQBGAD8APwBeAF0AXgA/ADMATQBjAFEARwBFAF8AYQBTAEwAVABiAE8ATwBiAFgAWABoAEEAaABZAEEAWQBjAE0AUQBkAFcARwBfAFsASwBcAF8ARQBLAF8ATABIAGEAYgBUAGcAVwBmAFIAUgBmAGUASgBSAGUASgBlAFwAVABTAGcAYgBoAFgAYwBkAFEAVwBkAGYAYABpAEgAZwBTAGEAYgBqAGgAaABjAFkASABpAGEAUABWAGwAbgBjAG0AYwBuAGQAbwBrAFoAcAB3AF0AZwBqAGIAaABtAGMAWgBrAFYAZgBkAG4AcgBhAGkAYAB3AGkAXQB3AGAAcgBzAGEAcwBnAGEAXQBeAHAAZwBzAHoAZwB6AGoAVQBxAF4AagB1AGgAdgBoAHUAdgBtAGgAWgBbAG8AWwBfAHkAcABeAHEAVQBQAHQAUABsAHQAZgBuAHgAbwBbAHkAagB6AHUAZgB4AHsAZQBmAHsAXwBcAHkAcAB8AHcAcQBVAHQAeABuAG0AfQBzAHIAfQB6AHMAbABWAGsAZQB7AFwAcQCBAHAAhgBvAHkAeQBcAH4AdwCLAGkAaQCAAHIAgQB8AHAAegB9AH8AegCCAHUAdQCEAHYAbABrAIMAdgCEAG0AhACFAG0AiAB4AG0AiQBvAIYAdwB8AIsAjgB9AHIAgQBxAHQAegB/AIIAjQB0AIcAdABsAIcAbACDAIcAbQCFAIgAawBvAIkAeACKAHsAXACSAH4AfACMAIsAawCJAIMAXAB7AJIAhgB5AH4AaQCLAIAAcgCAAI4AhwCDAI8AeACIAIoAewCKAJAAkQB9AI4AggCXAHUAdQCXAIQAewCQAJIAdACNAIEAhwCUAI0AjwCDAJUAgwCJAJUAfQCRAH8AfwCXAIIAhwCPAJgAlgCBAI0AhwCYAJQAmgCIAIUAlgCNAJQAmACPAJkAjwCVAJkAgQCtAHwAlgCTAIEAmwCXAH8AlwCFAIQAhgB+AKIAiwCMAJwAnACAAIsAgACdAI4AkQCeAH8AlgCfAJMAlgCUAJ8AfwCeAJsApgCUAJgAoACVAIkAfgCSAKIApgCYAKMAlwCkAIUApACaAIUAiQCGAKEAkgCQAKkAgACcAJ0ApQCtAIEAmwCkAJcAmACZAKoApwCZAJUApwCVAKAAkACoAKkAjgCdAK4AjgCuAJEAgQCTAKUApgCfAJQAowCYAKoAqwCIAJoAqACKAK8AoQCgAIkAkACKAKgAhgCiAKwAfACtAIwArwCIAKsAigCIAK8AkgCpALgAkgC4AKIAsACRAK4AkQCwAJ4ApgCzAJ8ApwCqAJkArAChAIYAjACtALkAkwCfAKUAmwC0AKQAtwCnAKAArwCrAL4AnQCcALEAngCwALIAwQCfALMAmwCeALIAsgC0AJsApgCjALUAtAC2AKQAtgCaAKQAtgCrAJoAoQC3AKAAjAC5AJwAnAC5ALEAswCmALUAqgCnALoAqACvALsAqAC7ALwAvACpAKgAqQC8ALgAtgC+AKsAvwC6AKcAwACdALEAwQClAJ8AtACyAMIAtQCjAL0AowCqAL0AqgC6AL0AogC4AMcApQDDAK0ArgCdAMQAxACwAK4AtgDIAL4AtwC/AKcAxQCvAL4ArwDFALsAvAC7ANsAoQCsAMYAogDHAKwAuQDZALEArQDNALkAxACyALAAxADCALIAtQDKALMAtgC0AMIAxQC+AM4AwADEAJ0AyQDCAMQAygC1AMsAwgDMALYAtQC9AMsAzADIALYAvADbALgAuQDNANkA1QDAALEAwwDNAK0AwwClAMEAzwCzAMoA2AC+AMgA2ADOAL4AxgC/ALcAtwChAMYAzwDBALMA0ADCAMkAvQC6ANIAuADbANMArADHANQAxwC4ANMA1wDEAMAAwgDQAMwA0gDRAL0AyADMANgAxgCsANQA2QDVALEA1QDWAMAAwwDBANoAywC9ANEA0gC6AL8AuwDFANsAzQDDANwA2gDBAM8AxADXAMkAzQDcANkAwADWANcAygDLAPAAzADdANgA5QDFAM4A2wDFAOUAxwDTAN4A1gDVAN8A4ADcAMMAwwDaAOAA1wDhAMkA4QDiAMkAyQDiANAA8ADLAOMAywDRAOMA0gC/AOQA2ADlAM4A5gC/AMYA0wDbAOcA3gDUAMcA6ADVANkA3ADoANkAygDwAM8AvwDmAOQA2wDlAOkA2wDpAOcA5gDGANQA3gDTAOcA1QDoAN8A1gDqANcA1wDqAOEA6wDaAM8A0ADsAMwAzADsAN0A0gDtANEA7gDYAN0A7gDlANgA3wDvANYA7wDqANYA2gDrAOAAzwDwAOsA7QDSAOQA3ADzAOgA8ADjAPEA0QDtAOMA7gDyAOUA8gDpAOUA1AD4AOYA1ADeAPgA3ADgAPoA6gD0AOEA9AD1AOEA4QD+AOIA3QD2AO4A5wD3AN4A+ADeAPcA6AD5AN8A3AD6APMA+wDvAN8A9ADqAO8A8AD9APwA8AD8AOsA8QD9APAA4gD+ANAA/gDsANAA4wDtAAEB7gD2AP8A7QDkAAAB5wDpAAIB8wD5AOgA+QD7AN8A9QD+AOEA8QDjAAEB7gD/APIA6QDyAAIB5ADmAAcB5wACAfcA+wD0AO8A5AAHAQABBwHmAPgA+wD5AAMB6wANAeAA+wD1APQA7AAKAd0A9gDdAAQB/wAFAfIABQECAfIA9wACAQYB4AANAfoACAH7AAMB/AD9AA0B+wAIAfUA/gAJAewA3QAKAQQBAQHtAAwB9gALAf8A/wALAQUB7QAAAQwBAAEHAQwB9wAGARIB6wD8AA0BDgETAf0A/gD1AAkBDgH9APEACQEPAewA7AAPAQoBBQELAQIBAwEQAQgBDgHxAAEBGwEOAQEB9gAcAQsBCwERAQIBBgECAREBAwH5ABABDQH9ABMB9QAIARQB9QAUAQkBCgEPAQQB9gAEARwBGwEBAQwB+AAfAQcBBgERARIB9wASAfgA+QDzABkB+gAVAfMAFQH6AA0BEAEWAQgBDQETARcBGAELARwBCwEYAREBGQEQAfkA8wAVARkBGgEPAQkBHQEbAQwBEQEYAR4BGQEiARABDQEXARUBCAEWARQBFAEaAQkBHwEMAQcB+AASAR8BEAEiARYBBAEPASUBBAElARwBEgERAR4BGQEgASIBFQEgARkBFAEhARoBDwEaASUBJAEbAR0BHQEMAR8BFgEhARQBFwETASMBDgEjARMBJAEjAQ4BGwEkAQ4BHAElASYBGAEcASYBEgEnAR8BEgEeAScBIgEgASwBFQEoASABFwEoARUBFgEpASEBIQElARoBHQEfASoBJwEqAR8BHgEYASsBLQEWASIBLAEtASIBLQEpARYBLgEoARcBLgEXASMBHQEqASQBGAEmASsBHgErAScBKQEwASEBIQEwASUBJQEvASYBIAExASwBKAExASABLgExASgBNgEkASoBJgEyASsBKgEnASsBLQEsATEBMAEpAS0BMAEvASUBIwEkATYBJgEvATIBMQEwAS0BMQEuATMBLgEjATMBLwEwATQBMgEvATQBNwErATIBKgErATcBNQEwATEBMwE1ATEBNQE0ATABMwE2ATUBMwEjATYBNQE3ATQBNQE2ATcBNwEyATQBKgE3ATYB+yQm6tswQSQx654yjyQI7Igv9yT97K4zZSTE7cUw3ySD7oYyIiS8EvcxZSRwE7kvYyQdFUQyXyVQFtwwQydd6eIvqiZY6fIykCYR7EYuLCeZ67s0EydG74Y0TSeE8A0v/yhH9nwwqijD9vMxmiXL/F4vGSVyAJ4tdCUiAMkxMCY6AygyWSZzBB4tDiYYBAIwzSbdDzwvvSSUE6YzSyZ2E500AiZoFF4utyZMFnIzsihB9ewzsSYF+/EsSygB+U4xXybI/GQyEybl/oAqUinY/KM3vyh2/7w35CcTFX4uVSnA6nov3ShS6pEzLCme74ku1Shu7/I0nyhJ+cArlimJ/XomUSjVAZcneSfaA5UpaChkBtcygSieBo8rIClKCKYveSgmCvUwtSkrEyk05CfNFtYwdSm7FeEy4ylu6uExNSoM9Q0vQypY9QQ1vSlv9+4uAyqy+Nk0ASlM+2EoTyp0AKwlCylsAqo37ygICTYzyymzCl4vFirZCcc0Bil1EOQ04yl3Fb4wYyzu810vAi0o8wg0PStT9lUuZiyx92ooZizy/Qk6ISv9AIw5XSqVA2Qm9yz1Bn8mDCuZBE04cCtHCactcyuyCHc1gSveC/IuvSl7Ez8v5i3S8/swfy6q9JIyjSyt9TI1wCyz9ys2Fy0z+q84Ey0xCRApDi0wCicuTS1YDbMwhS6w9cIqky2t9Wsu+yyH+tclii8C/vAihC/vAeciiS2HA/A5+i1gBoU4ci1lCCY2/CzwCs802C0SC5YvFS+O9fMzwy8k9jwnrS/d9+IkxTJpBZQijS/nCVgn3S+uCr8rAi4ADDIzri+i9aMvhzDs+Fw4hDK9+pYiPTG5/GQ68zGxAMk65TD9BMY5ki+PChkynTD19Qk0gjAiCHMkeC/3CU80SzNf9XEpQTMa9nU0YjM7+gM5OTCAAMwhbDNiCewk9jHhB2w3pTOWCuso2DBJCjkwNjMaCjI00jHT9ZMmCDSy9SguHDRx9eIxWDPG99EjXDOn/tsdhTNGAvsdPDQt+ZM3sTN3/PIePTUrA5E52TWoBeQ3sDQ5Ck0ttzOTCh0yuDX19kglfTaj+FcjkjZx+cwhdzY3/bYbLTdj/vk4gjanAREbXjV8BloilDVxB1U1IDa0CWonYjYuCmowkTfp9s4r4jYR9t8vATdY+y8daDbj+sE3bTfX/msaLzdDBHccQDhjB0skOzarCTcyXzaD9kQyezZx9qMnqDg6+oUz6Ti+BTIzmjj1/No2EzixCHsrizjsCFkuTzmr99AuGjlv+IcmTjs++u0pQTrM+XYezz3JAUAXmzh5AkM3WTlnB4YmTDqQBnQp7Dx++YYiRznL/9s2bDoVBsYdnDuH/ecxQD4U/wkXXD7yBK4YWDw4BPYqbTkFCA8vNjysBioh3T01+Xogpz4p+QgbHT1j+wAZ2zsDAecxLDtEAwYykj6dBooa4T6w+FIdtD9K+/AjBUCu/FoX1D1I/50rPT71BeYi5zyA/OIqrD2JAq4qI0BdBOMjYD9zByYdCkFC+lMZ8UFL+csbjkEi+SoebkHf/9sWDEIOAqAjuUHaBIcYZUEQB8IcuUOy+qkewkNd+w0a1UN1/gsY80Gu/ZQjrELl/1sjt0O4Am4Y2EMiBecaUEOBBeoeJ0W4/isgIUTuAsEgfkUl/a0blUX0AD4aeEWiAgweB0bS/+ocAAACAAEAAQACAAQABQABAAQABQADAAEABgAHAAgAGQAGAAgACAAHAAkACgAAAAsAAQALAAAAAgAKAAwAAAAKAAIACwABAA0AAQADAA0AAwAOAA0ADwACAAwAAgAPAAQABAAPABAAEAARAAQABQAEABEAIQASAB4AEgAhABMAFAASABMAIAASABQALAATACEAFgATACwAFwATABYAFAATABcAFwAVABQAMAAYAAcABgAwAAcAGwAHABgABwAbAAkAGQAIABwAGQAcABoAHAAIAAkAHQADAAUAEgAfAB4AIAAfABIAIAAUACIAIwAiABQAIwAUABUAIQArACwAPAAwAAYAGQA8AAYAMgAJACQACQAbACQAHAAJADIACwAmAAoACgAlAAwAJgALAA0AJQAnAAwADAAnAA8AKAANAA4AAwAdAA4AEQAdAAUAKQAeADcANwAeAB8AHgApADkAOQAqACEAHgA5ACEAIQAqACsAIwAVADsALQA7ABUALAAuABYALgAvABYAFgAvABcALQAVAC8ALwAVABcAGQA+ADwAPQAYADAAGQAaAD4AGAA9AEwAGABMABsATAAkABsAPwAaADEAGgAcADEAMQAcADMAHAAyADMANAAlAAoAJgA0AAoAJgANACgADgAdADYANgAoAA4ANQAPACcADwA1ABAANwAQADUAHQARADgAOAA2AB0AEAA3AB8AEQAQAB8AOAARAB8AKQBEADkAHwAgADgAIAAiADgAOgArACoALwA8AC0APAAvADAAPQAwAC8AGgA/AD4AJABNAEAAJABAADIAMgBAADMAJQBBACcANAAmAEIAQgAmACgAQwA3ADUARAApADcAIgAjAEUARQAjAEYAIwA7AEYARwArADoARwAsACsASQBGADsAOwAtAEkALABHAEgALABIAC4ALQBLAEkAUwAvAC4ALQA8AEsASgAvAFMASwA8AD4APQAvAEoASwA+AD8ATQAkAEwAJQBOAEEATgAlADQATgA0AE8ANABCAE8AJwBBADUAKABQAEIAUAAoADYAQQBDADUANgA4AFAAUAA4AFEAOQBEAFgAOAAiAFEAIgBSAFEAKgA5AFgAUgAiAEUALgBIAFMAVAA9AEoAPQBUAEwASwA/AF4AXgA/ADEATQBMAFUAVQBAAE0AVQAzAEAAQQBXAEMAVgBEADcAVwBWADcAQwBXADcAKgBZADoAWQBaADoARwA6AFoASQBbAEYASQBcAFsASQBLAF0ASQBdAFwAXQBLAF4AXwBMAFQATABfAFUAMQBmAF4AZgAzAFUAMQAzAGYATgBXAEEAUABgAEIAYQBEAFYARABiAFgAKgBYAFkARgBbAEUAWgBjAEcASABHAGMAUwBIAGQASgBTAFQAUwBlAFQAZwBXAE4ATwBnAE4AQgBgAE8AVwBnAFYAYgBEAGEAUABRAGAAaABRAFIAUgBFAGoAaQBZAFgAagBFAGsARQBbAGsAXABsAFsASABvAGQAZQBTAGQAcABdAF4AXwBUAHgAbQBwAGYAZgBwAF4AbQBVAF8AZgBVAG0AVgB6AGEAYABnAE8AYABRAG4AaQBYAGIAagBoAFIAWQB0AFoAWwBsAGsAYwBvAEgAXAB2AGwAXABdAHYAdgBdAHAAXwB4AG0AVgBxAHoAVgBnAHEAYABuAGcAegBiAGEAbgBoAHIAUQBoAG4AcwBoAGoAfgB0AFkAdQBkAG8AeAB5AG0AcABtAHkAeQB2AHAAZAB3AGUAZQB4AFQAZwB7AHEAZwBuAHwAYgB6AH0AcwByAGgAfQBpAGIAaQCBAFkAgQB+AFkAfwB0AH4AdAB/AFoAWgB/AGMAZAB1AHcAeACFAHkAeABlAIQAZwB8AHsAbgByAHwAgAByAHMAawBsAIIAbACDAIIAgwBsAHYAYwB1AG8AhABlAHcAeACEAIUAegBxAIYAhgB9AHoAaQCHAIgAhwBpAH0AcwBqAIoAgQCJAH4AawCKAGoAiwB/AH4AYwCMAHUAgwB2AI0AdgB5AI0AdwB1AI4AhACPAIUAmQCGAHEAewCQAHEAcQCQAJkAfACRAHsAfACYAJEAcgCYAHwAfQCGAIcAcgCAAJgAkgBpAIgAkwCAAHMAkgCBAGkAigCTAHMAgQCSAIkAlAB+AIkAiwB+AJQAigBrAIIAfwCLAJUAYwB/AJUAYwCVAIwAlgB1AIwAjQB5AJcAjwCXAIUAhQCXAHkAkQCQAHsAgACaAJgAmgCAAJMAkgCIAKIAmwCDAI0AdQCWAI4AdwCOAJ0AhAB3AJ0AmQCQAKAAmACfAJEAmgCfAJgAmgCTAJwAkwCKAJwAigCCAKQApACCAIMAjACVAKkAlwCuAJsAjQCXAJsAlgClAI4ApQCdAI4AnQCeAIQAjwCuAJcAngCPAIQAkACRAJ8AoACHAIYAmQCgAIYAkAChAKAAiACHAKIAigCoAJwAlACjAIsAqACKAKQApACDAJsAjACpAJYApgCdAKUArgCPAJ4AhwCnAKIAoACnAIcAnwChAJAAmgCqAJ8AmgCcAKoAqgCcAKgApACbALQAlQCsAKkAtACbAK4AnQCuAJ4AnQCmAK4AogCnALAAlACJALIAlACrAKMAqACzAKoAqACkALMApAC0ALMAlQCLAKwAlgCpAK8AlgCvAKUArgCmAK0AoQCnAKAAkgCxALIAsQCSAKIAsgCJAJIAoQCfALsAqgC7AJ8AlACyAKsAuwCqALkArACLAKMAtACuAK0AqQCsALUAqQC+AK8ApQCvALoApQC6AKYAogC2ALEAogCwALYApwChALcAqwCyALgAqgCzALkAswC8ALkAswC0ALwAtACtALwAqQC1AL4AoQC7ALcAvACtAL0AugC9AKYArQCmAL0ArwC+ALoAwQCwAKcAvwCyALEApwC3AMEAsgC/ALgAyQC3ALsAuwC5AMkAvADDALkAsQDAAL8AtgDAALEAtgDBAMAAsADBALYAuADCAKsAqwDCAKMAygC5AMMAwgDEAKMAowDEAKwAvAC9AMMAtQCsAMQAvgC1AMUAtQDEAMUAxQC6AL4AtwDGAMEAyQC5AMoAzQC9ALoAugDFAM0AwADBAMYAwADHAL8AuAC/AMcAuADHAMgAyQDGALcAuADIAMIAyADLAMIAywDEAMIAwwC9AM8AywDMAMQAvQDNAM8AzADFAMQAxQDMAM0AxwDAAMYAxgDJAM4AyQDKAM4AygDDAM8AzgDKAM8AxwDGANAAxwDQAMgA0ADGAM4A0QDIANAAyADRAMsAzgDPANIAzADLANEA0QDSAMwAzQDMANIAzwDNANIA0ADOANMA0wDRANAAzgDSANMA0wDSANEA0iK774gu+SGk8h0vuyEhEVAwvSMyDNot7iMWDLEviyPTDwIu/iPqEvEygyMy8KwxdiXL84AtyiJ87JsxBiYb6dYwHSav6RE0dSVE9GAvIiVEFTEwxyYr59kziybvGDEzLiip7wUuziYIDLEu9Sg8ECQuWykU7XwzrSi8F7o0SilTEiAzrSn/F0kxTSqY6X4whik/Dvwv1CrE7t0xWSugGTs0WCom5joznypM55s0PirL8KYvcSx46lcxOizbFrsxfSy+E7Axiywn6C0zCQAAAAEACQABAAcABAADAAIAAgADAAUAAgAGAAQAAAAIAAEAAAAJAAoAAQAMAAcAAgAFAA0ACQAHAAsAAQAIAAwACgAJAA4ADgAJAAsAAgAPAAYAAgANAA8AEAAAAAoAEAAIAAAABAARAAMAAwASAAUACwAHABMABwAMABMAEQASAAMABgAPABQAFQAEAAYABQAWAA0ACAAdAAwABAAYABEABAAVABgABQASABYAEwAMABkAGAASABEAFQAGABQADQAWAA8AHAALABMACgAXABAAGQAMAB0ADgAbAAoADgALABwAGgAUAA8AGwAXAAoAHQAIABAADwAWABoADgAcABsAFwAeABAAHwAWABIAFAAaABUAHgAdABAAGAAgABIAGAAVACAAGwAhABcAHAAhABsAIQAeABcAEwAhABwAHwASACAAGgAgABUAFgAfABoAGQAhABMAGQAdAB4AHgAhABkAIAAaAB8AHixJ8kg6+isC/BI4dyuDDqs4uSvW8AQ3SS1r8L80ay05/iU3XiycAsI3fCxjBO0yMy2KDBk7pyyTD0w18S2Y/YAzoy71AZszEy6mD1w00Ssn+xU0cC5h7Co9TS9++qgxEy4T/NQ5cy8QFHY+ai1iEl46gTCE8OQzLjD+DCo8ATGp/n00OTFNBdMxKS+NFiU8iC4NA9Y5rDHiDhI0yS8G6eQ6aDEU7Zc23jAL/dQ50jG5A985yy/0Fj46yy5E6tU8MTFVAaI2dDHREpE2ITOf59c/3zI96Sk5DDOkAsY0XzLIEbo+xTRLGF89kjNS+5QznDNVFgg5DDDz7Sc+GTS17m09bzGt86g7/DKZ8KM1dTVkGeBDljIODL86QzVCF8FE5TSO51BEVDSBErc4CDSg8b03QjSYBNw1wze65b5BEDYX6pVEdTOV8785ejOb/BY49DORDFw4MzaOFVlEfDduGghC7zWB6347xjTSEaM8EzhR6ztCLDhd5pVEuDlHF4RBNTlX6ONAIzjBFEhCwTyfFeJJwD4c6B5Iaj1/6lRKOz796llIGj4EFVJIvT0/6H5KSj++FuZHIj/+F/RItj1cF6FK30Gq6plKzUNmE79MS0PgE45L20OY7GVMAAADAAEAAQADAA0AAgAHAAkABgAHAAIADgADAAAAAwAEAA0ADQAFAAEACAAGAAIADgAaAAMACgAFAA0ABgALAAcABwAMAAkACQASAAIAAAABABAAGAAGAAgABAADABoADwANAAQACgANAA8ACAASABEAAgASAAgADAASAAkAHwAaAA4AKQAAABAAEAABAAUAGAAIABQADgAAACkACgAVAAUADAAeABIAEQASABcAFwASAB4ABAATAA8AFgAMAAcAFgAZAAwAGwATAAQAGgAbAAQAKwApABAAKwAQABwABQAcABAAHAAFABUACwAGACAAHQAYABQABgAYACAACAARABQADAAhAB4ADwAVAAoACwAWAAcAGQAhAAwAIwAbABoADgApAB8ACwAgACQAHQAgABgAJQAUABEAGgAfACIADwAnABUACwAkABYAKAAeACEAHgAoACYAHgAmABcAKwAqACkALAAnABMAEwAnAA8ANwArABwAHAAVADcAJQAuABQAFwAtABEAIgAjABoAHQAUAC4AJQARAC8AGwAsABMAKwA2ACoAFQAnADcAJAAgAB0AHwAwACIANgArADcAJAAdADMAJAAzABYAGQAxACEAHwApADAAMgAnACwAFgAzABkAHQAuADMAMQAZADMAMwAuADgALgA8ADgAJQA8AC4AIQAxACgAEQAtAC8ANQAwACkAIwAsABsAKQAqADUANgA3ADIANwAnADIAOAAxADMAJQAvADkAFwAmADoAIgA0ACMAIwA7ACwAKgA2ADIAOAA8ADEAJQA5AEEALQAXADoAOwAyACwAOwAqADIAJQBBADwAIgAwADQANQAqAD0AMAA+ADQAOwAjAEAAKAAxAD8ANABAACMAPQAqADsAPQA7AEAAMQA8AD8APABBAD8AKAA/ACYAMAA1AEcARAA1AD0AJgA/ADoAPgBDADQALwBCADkASgBCAC8ALwAtAEoAOQBGAEEAOQBCAEYAMABHAD4ARwA1AEQAPwBJADoARQA9AEAARAA9AEUALQA6AEkAQwBAADQAPgBHAEMAPwBBAEgAPwBIAEkARgBIAEEASgAtAEkAQwBLAEAASwBFAEAASwBDAEcAQgBMAEYASwBOAEUARgBMAE0ASgBMAEIARgBNAEgASQBIAE0ASQBNAEoARQBOAEQARwBEAE4ARwBOAEsATQBMAEoA0QoxCOslSwoVDfUluApnDegpzwrICXIqlAxNDD0tiAtuEKwmeA3RBVQjew2vBK8mDQ2qBTYqJQzJDQ4idw2XEPErBQyICRIiOg47CO8t0g1DESoj6w3FEo4nChFRA/skgw/zDf0uZxBqAyoplxDzBGYsXRQ3BygdhxG3CHQvQxEZE1MrJBKRDwEvTxAsE3EkahbiBKkfgBRnCr8vjxQ6A1opuBS6BYotGBfuEi4hjBI3FPcnjhlWD7MY/xroEK4ZPxaiD0EuqxXbEskqUhk+CQIYyxjfDNwXkBh+COgszhheC4ctGxvhBlYZPBi/D4ws7RuLBWkdPRpKEuIiBR2tEa4bShc8BfQqAx3zBzMUAByWCnYTWSC8D7IexRvVDeETdh2/EMkUvh7PBcMW6h4XEqoWUB8OEUgdyh5rBnUdWR9xDFwQ1iBrD+UQxyCFCMwevSKFB7YRKiIgEqQZfCGJCm4fGyBsCZ0Q9CHeEWYV3CGDBX4XfCNKB2MbUiFoDYgfSSRZEIgSKSVYB+QYLCWICHoKjCPTDMoJtiU+CJ0TfCOsCicKiiThDpgKrCbYD5ULVCVhEFgX0CXACP0F0yXOCqMbkCRNDAgGjibRCnED1yWeDkoFeSU6D5UaCihPCEUMmyjtDIcCBScEDkwUxShYB9MHaCkwCGEE+SYhDSIYWyiBEOMFNCnQDrgMOCeVCnUUdyp6EHYH3CkJChENiSvzB+cHGiyPCXYEUipvDFgN8Co8D44EDi35DM4Eay1MCooI+CyPDlgIAwAAAAEAAgADAAEACAAAAAMACwABAAAAAgAEAAMAAQALAAkACQAFAAEABQACAAEABgAAAAcABwAAAAgAAAAGAAsAAgAKAAQABQAKAAIAAwAMAAgABAAMAAMABQAJAA0ACgAFAA4ABAAKABAADgAFAA0ABgAHAA8AEAAMAAQACAARAAcACAASABEADAASAAgABgATAAsAFAAMABAADQAJAB4ADgANABcACgAOABUAEQAPAAcAEAAKABYACgAVABYADgAXAB0AFAASAAwAHQAVAA4AEQAaAA8AEgAaABEAGwAaABIAGwASABQAIwAJAAsAFAAQABkAGQAQABYAHQAXABwABgAPABMAIgALABMAIAAWABUAFQAdACEAGwAUABkAGQAWACAADQAfABcAIQAgABUAEwAPABgAIwALACIAHQApACEADwAoABgADwAaACgAGwArABoACQAjAB4ADQAeAB8AJwAgACEAHQAcACkAGwAZACQAJQAkABkAGQAgACUAEwAYACYAJgAiABMAGwAkACsAFwAfABwAJwAlACAALgAnACEANwArACQAKQAuACEAHAAqACkAKAAmABgALwAjAC0AIgAtACMAHAAfACoAGgArACgAKAArADQALAAiACYALAAtACIAIwAvAB4AHgAvADAAJAAlADoAMAAfAB4AJgAoADEALAAmADEAJQAnAD8AMgAfADAAMwAuACkAHwAyACoAKQAqADMAKAA0ADEALwAtADUAJQA/ADoALwA2ADAAKwA3ADQALAA7AC0ANwAkADoALQA7ADUALwA1ADYAJwAuAD8APQAxADQAOAAsADEAOQAqADIAKgA5ADMAOAA7ACwAMAA2ADwAMgAwADwAMQA9ADgANAA+AD0AOQAuADMAMgA8ADkANAA3AD4ANQA7AEUARQBDADUANQBGADYANgBAADwAQgA7ADgANwA6AEoAPwBKADoANQBDAEYAQQA9AD4ANwBKAD4AQgBFADsANgBHAEAATgAuADkAPQBBADgAOABBAEQASQBLAEUAQwBFAEsALgBOAD8ANgBGAEcAQABIADwAPABIADkASABOADkASQBFAEIASgBBAD4ATgBKAD8ASwBNAEMAQwBNAEYATABLAEkATABNAEsAUQBIAEAAOABPAEIATwA4AEQAQQBXAEQAVwBBAEoATQBMAFAAVABKAE4AVABIAFEATgBIAFQARgBNAFUAQgBSAEkAQgBPAFIASQBTAEwASgBUAFcAVABRAFcATQBQAFUAQABHAFYAQABWAFEARwBGAFUASQBSAFMARABXAFkARABZAE8AUwBQAEwAWQBXAFwAVwBRAFwAXABRAFYAWABWAEcAWABHAFUATwBaAFIATwBZAFoAXQBVAFAAXQBYAFUAUgBaAFMAUwBbAFAAYABWAFgAWQBfAFoAXABfAFkAWwBeAFAAUABeAF0AXABWAGAAWwBTAFoAXwBbAFoAYABfAFwAYABYAF0AYABdAF4AXwBeAFsAYABeAF8AuCVyDTcHuiXuCvIFsCdeD58HKSfYCJwH6idaDPIJRSdVDbP/xCdzCcb/WCqiDUz9kClqEH8AZCuvBr4AnivUCOD9EirCCOgIHyoEDwsJKy0OEbsCvyvGCncJ8C0tENX/AC/lB54D1y6FCfD+IiwjDRsJGC+hDG7+EjB3Da4E6DDNC9cBAwABAAAABgAFAAEAAQAFAAAAAgAEAAAABgABAAMAAwAAAAQAAAAFAAgAAgAAAAgAAwAEAAsABwAFAAYAAgAMAAQABQAHAAgAAwAJAAYABwAGAAoACgAGAAkAAwALAAkAAgAIAA0ADgALAAQABAAMAA4ADwAIAAcAAgANAAwADgAMABIACwAQAAkADQAIAA8ACgATAAcAEgAMABQACQARAAoACgARABMAEwAPAAcADAANABQACwAOABAADgASABQAEAARAAkAEAAOABQADwAUAA0AFQARABAAEwARABUAEwAVAA8AFAAPABUAEAAUABUA1f439NwFk/9K8hwJfwAE9cEDiP8d9Y4JVgBr99UHEgH/7+oHSQFw8EYF5AEf8j8DOAFa9/gEuQKI9FkNrgOp9gkNgwMt9JoCEQNo8WoMBgO6+GYH8ANs7xUGkgRI9/kDVwYx8OML9QX68K4EmAf28PwTwAae8qIUygXf9/cFKQYJ+FsLLwjP964TuAYR9QEVCQj78E8KJgei8z8EgweR9ZgFUAc68n8YXAlZ840Jwwfo9bgZqwhE9p8JxAgp+NcYGAp279YSBgrB7twYXQlZ9FUeMAyA+BkShAxQ8D4Rzg0R8mEQ0Qos+AIe8Arf+YMYNgzB7WYXmQql8BwerwqM9SsqVw0B98sQCA16+tIW3Qyd7jMdEwvX8RcqLw6n9DIQXgyq9R8tcwwE+oEpXw0s7hEqig2G8PUsSQ1w+bcryQ5u7q8UFQ6V83UuqQ38+aoc7Q4Z/BQpJhBY7IIprQ/l7SAYfxBE7hUcIhFD9qkvuQ8v+iUcWBGy9jITdxC3+dItWxLZ6w4oahHX7rUtMBKb8c8TLBJW8q4v1RHV8+8S9hBy+TQWGhKg7zcWqxMu8E8bHhIE/GQrgRa77CUmUhNj9pMVURI8+SQb9xRn848vHRXe+sUsChNO/Xkn1xQ57YYrkRXw7wou4BP18kQW6xRe85sahhR19qIaoRdn7YkorRZQ/NomLxj7710saha69t0u8BhU81QtKRmF+Y8q8RrY87Ek7hhN+nklkBrk8HwlIRok9w8raBra8Icp/xrX9kAlLhs59QspAAABAAUAAwABAAAAAwAAAAQABgAHAAAABQAGAAAABwACAAAAAAACAAgACAAEAAAABQABAAwAAQADAAkAAwAEAAoADQAEAAgABwALAAIAAQAJAAwACgAEAA0ABgAFAA4ABgAOAAcACwAPAAIAAwAKAAkADwAIAAIACAAPAA0ADAAQAAUACgANABUABQAQAA4ADgARAAcAEgAMABMAEQALAAcAEwAMAAkADQAPABQAEQAZAAsAGQAPAAsACgAVABYAFwATAAkACQAKABcADQAUABUAEQAOABgAEAAYAA4ADwAZABoAGgAUAA8AFwAKABYADAASACAAEgATABsAGwATABcAGwAXAB0AGgAeABQAHQAXABYAFAAeABUADAAgABAAGQARABwAEQAYABwAGgAZABwAHgAaABwAFgAfAB0AIQAgABIAGwAhABIAGwApACEAIgApABsAIgAbAB0AEAAkABgAIAAkABAAGAAlABwAHQAmACIAJgAdAB8AFgAVACMAHwAWACcAIAAhACgALgApACIALgAiACoAFQAeACsAFgAjACwALAAnABYAJgAfACcAIQApAC0AJAAlABgAMAAuACoAHAAvAB4AKwAeAC8AIgAmACoAMQAqACYAFQArACMAKAA1ACAALgAyACkAMgAuADMAMAAzAC4AMQA0ACoANAAwACoAKAAhAC0ALQApADIAIAA1ACQAMAA2ADMAHAAlAC8ANwAmACcANwA4ACYAJgA4ADEAOQAtADIAJwAsADcAKAA6ADUALQA6ACgALQA7ADoAJAA1ACUAMAA8ADYAMAA0AD8ANwAsAD0ALwA+ACsAPwA8ADAAKwA+ACMAIwBFACwAOAA0ADEAOAA/ADQAOwAtAEAAOQBAAC0AQQA5ADIAMwBBADIAJQA1AEIAQQAzAEMAMwA2AEMAQgBEACUANgA8AEMAJQBEAC8ALwBEAD4AIwA+AEUALABFAD0ANwA9AE4AOAA3AE4AOgBGADUARgBCADUARQBLAD0AOABIAD8AOgBHAEYAOwBHADoAOABOAEgAPgBEAEoASgBFAD4AOwBAAEkAQQBPADkARABCAFEAUQBKAEQASgBTAEUAUwBLAEUASABNAD8APQBLAE4AOQBPAEAASQBHADsAQQBQAE8AQQBDAFAARgBRAEIARwBRAEYARwBSAFEAQwA8AEwAPABNAFcAPwBNADwASABOAE0ATABQAEMAUgBTAFEAUwBKAFEATAA8AFcAQABUAEkATwBUAEAATgBLAFUAVgBPAFAATgBVAE0ATwBWAFQAUgBHAFwAUABMAFgATABXAFgAWgBTAFIATQBZAFcASwBbAFUAVQBZAE0AWABWAFAAUgBcAFoAUwBbAEsASQBcAEcAXgBUAFYAXQBXAFkAWwBTAF8AWQBVAFsASQBUAFwAXABUAF4AXwBTAFoAWABXAF0AVgBYAF4AWwBfAFkAWABgAF4AWABdAGAAXQBfAGAAXQBZAF8AXABfAFoAXgBgAFwAYABfAFwAUPxY8W4E1fvc9UAEtvvK84QA8/yl9pD/jf0P8KUAov4w87f9gQAD9JUJSv6v+GIDMgI+9/gIZAEU8RX+BQEw+TgBlAIp8WoJwv8H9yz+cARq8EQH+wC77gMCNgPn9EoKDgRf9gz/cAT68cL/ZgZM8qYFBAVT9/4HFwbw8n0IuAbK9YUGAAACAAEAAAAEAAIAAQACAAMABQACAAQAAwACAAUAAwAHAAEAAQAGAAAABgABAAgACAABAAcAAAAGAAsAAwAMAAoAAwAKAAcAAAAOAAQADgAAAAsABQAMAAMABQAEAAkABAAOAAkABwAKABMADgALAA0ABQAJAAwACQAQAAwABgAIAA8ACgAMABAACAAHABMACwAGAA8ACQAOABEAEwAKABUACQARABAAFQAKABAAEQAOABIADgANABIAEwAPAAgAFAALAA8ADQALABQAFAAPABMAEgAQABEAFQAQABIAEgANABQAFAATABUAFAAVABIAv8UzCy0GJ8eDB2QH98a0CToKr8YkDU8JQsgZCZMDY8cPDKYDBMi8DnsFIsgXD2sIFMsfDI8N+8khDdMCNsr4BtgEtMuYCCsN3spHBhIIosrgD00GY8sVCrYCjMxoDo4Me81BCLYExdKCCf8W/c0xDC8E8syfDiwFhc4YB4oK+84CD1IKhtC1CTcIxtM0B5IVc9DBDGIIy9IeDdUWj9YCEN4TY9VUBoIUaNmnCP8QiNRkD5sVUNgCD8wRU9cTDy0fNdazCAIf/NX/C1Efe9i/EbEY+dhZBD0YX9duBsYSedbFCSQrOddODh0rdddGBmYeYdhBDEAuiNcSBY8qudg7Bt0trNk1DKEQ9dieEF4eF9rTAT8pGtpRBMgcYtqrCUMw6trEEeYshdyGEVUWd9q3EhQq19vpAYUsqNunBEMWYNzJEQEd+925/6UntdxiDwgw79y+DwcU3d2OFN8oUN7uCpYS+t2OCt0xAt5DBK4bJN5jBskUut3mBcAwTt82D4kVCt+VAssuMuH0FMUnX+LE/+4lV98NEHQwAeB+EGob+9/2E+8rzOBBAHYrf+DjBZcaJeLcBmIxz+AZC0wVBuQ/AIwpoeJYCVIa1uNuDGAxTOSAFC0nHeNqAyQvtuOeEFgvtuTwEjssjOJwDdAaiuXaAEEl6uXDAvQsqugOBPgjsOYsCPMvlue3DyctrecGEhUlVeoWDcEjzeiNA7YoI+nzC4wtFOk6BkkseehUEZIoGupfB30j7eqQB5UoRuo5DmApROu6CjsnAgABAAAAAgAAAAMAAQAEAAAABQAAAAQABQAGAAAABwAAAAYAAwAAAAcAAgADAAgABQAJAAYAAQAKAAQAAQACAAsACgABAAwAAQALAAwACAADAA8ABgAJAA0ADwADAAcADQAHAAYABAAOAAUADgAJAAUAAgAIAAsABAAKAA4ADgAKABAADwAHAA0AEAAKAAwADAALABQACAARAAsADgASAAkAEgATAAkADQAJABMADwANABUAEAASAA4ACAAPABkADAAUABAAEwAVAA0AFwAUAAsAFAAWABAAEwAYABUAEwASABgAEgAQABYAGAASABYADwAVAB0ACAAZABEAHQAVABoAFgAUABwACwARABcAHQAZAA8AGwAkABQAFwAbABQAFAAkABwAKwAYABYAFQAYAB4AIAARACEAIQARABkAHwAhABkAFQAeABoAHwAZAB0AFwARACAAHwAdACIAGwAjACQAIwAbABcAJwAXACAAKQAgACUAJQAgACEAJgAlACEAGAArAB4AJgAhAB8AKQAnACAAKQAlACoAKgAlACgAJQAmACgAHQAaACIAFwAuACMAJwAuABcAFgAcACsAHwAiACwAJwApAC0AIwA0ACQAKgAoAC8AKAAmADAAGgAeADEAGgAxACIALAAyAB8AJgAfADIAMAAmADIALgAnAC0ALQApADMAKQAqADMALAAiADUAJAA0AD0AJAA9ABwAKAAwADcAOAAxAB4ALAA1ADkAMgAsADkALQAzADYALQA2AC4ALwAoADcAHgArADoAOAAeADoAMwAqAD4APgAqAC8APQA6ABwAHAA6ACsANwA7AC8AIgAxADUAIwA8ADQALgA8ACMALwA7AD4AMAAyADkAPAAuADYAPgBAADMAMQA4AD8ANgAzAEYAMwBAAEYANgBCADwANAA8AD0AOAA6AD8AOwA3AEMAMQBEADUAMABDADcAMABFAEMANQBBADkAMAA5AEUAPQA8AEcAQAA+AEgAPQBJADoAPwA6AEkAPwBRADEAUQBEADEAOQBBAEUANgBKAEIARgBKADYARwA8AEIARwBLAD0APgA7AEgASQA9AEsAQwBMADsANQBEAE0AQABOAEYAQABIAE4ASAA7AEwAPwBJAFEATwBDAFAAUABDAEUASwBRAEkAQwBPAEwARABXAE0AQQA1AE0ARQBNAFAARQBBAE0AQgBSAEcARgBOAFMASgBSAEIARgBTAEoASABMAFUAVQBOAEgASwBHAFQAVQBTAE4AVgBMAE8ARABRAFcAVgBPAFAAWQBSAEoAUwBZAEoAUgBUAEcASwBYAFEAVQBMAFoAVgBaAEwAUQBYAFcAXABQAE0AVQBbAFMAVABdAEsAXABWAFAAVwBcAE0AVABSAFkAWwBZAFMAVQBaAFsAWABLAF0AWgBWAF8AVgBcAF8AWQBeAFQAXgBdAFQAWwBeAFkAXgBbAFoAXwBXAFgAXwBcAFcAXgBgAF0AXQBgAFgAWgBgAF4AWgBfAGAAXwBYAGAAlMIiCeYFj8I0DdIF1cGZDOMBkcJFCKYBXcNLCwb/isRzBkUExsTyDykET8ZPCIj+3cTxDiQA5sifCTEK1MYKBq8BLcqzB7sIfcdFDDj+BsjDD94AlcmkB2UASMosDG3/D8pXDh4JHcnDC6AKssxFCNoFrcuYDpsGTc2yCp4IxM1NDMwFAAADAAIAAQAAAAIABAACAAMAAwAAAAUABgACAAgAAgAGAAEABwAEAAMAAgAEAAgACgADAAUABwADAAoACQAAABEAAAABABEAAAALAAUAAAAJAAsAEQABABAACAANAAYABAAMAAgAAQAGABAABQALAAoABwAMAAQACAAMAA0ACgASAA4ACwASAAoADgAHAAoABwAPAAwADQAQAAYADwANAAwADwAHAA4ADQATABAADQAPABUADQAVABMAFAALAAkAEgAPAA4ACQARABQAFQAPABIAEAAUABEAFAASAAsAFAAQABUAEAATABUAFAAVABIA99WE9OIptdZs+T4q2tXW82Ql2Ndi9Z4gSNbG+NYkrtfg9ootQNk98qIut9i0+ckgitgN/S0lDtm8/AorEdhg764kGdjw7qspLtor7t8rY9pn+Y0vfNg58tUgNdwG7PwkotoN7pEiqdo1/f0hi9zT/8Qowdta9OcwVtwY/r4skt2k670pON2T8Cowp+UK8kgYHuV49b0XFuAQ7dYt5N/w9hgy/+dE+2caRd4HANYkNODh6iMo9eb2+QIZHN8T/CMwD+Fj/yAsLeGM8LIwnuJPAA4peOO39bQxweS9+Wcw2+T+7LMgTucW74Ya0ORx8SgwtuW1/YksnuaC77Atjuz7+lMeQ+gb9s8un+U4+EIYveXf/Y8gmuaZ8l0Hc+Y/9lMIhueM8s4EW+ew9VEMZ+c/9hIEgOdd+PwGfuqB7oQdYecX9FATgugS8pQM9uiE+BkTHu4z+XsfPuR47PIqLeuf7k8WJOmP8IMF6Om28LESBuq587sCXulp+EYMFOqW+TcGnOvA8M4LGesq9wsDpuvj+ZUS3e0Y7scZ/ezR+PALourM+3UcJe0x8JUfIO1B8AkSEO2u8KsGje1E83QDNOhx81AuyOw6+UYG3uc8+qAtVu5e+3AWPe/N7iwWle5K8roLYvDl+gwa9e/r8csRi+568mUgqO819CoGlO6U93wFhe84+IgR/+549pwg8vHq76QYJPI+8qEciO+h9YILZPG3+WAWnPCK7yUb+PAn9bgRw/KQ8nMVKfOu9hMW5/M19NMZ8/LY90EbAAACAAQAAQAAAAQACwACAAAAAgADAAQAAAABAAUAAQAEAAgACwAKAAIACgAOAAIAAAAGAAsADgADAAIABgAAAAUABAADAAcABwAIAAQACAAJAAEAAQANAAUADQABAAkACgAQAA4ACwAGAAwACgALAA8AEAAKAA8ABQATAAYADQATAAUAAwAYAAcAEQAIAAcACAASAAkACQAUAA0ADwALABUAFQALAAwADAAGABYABgATABYAFAAJABIAEAAXAA4ADgAYAAMABwAYACwADQAUAB8ACAARABwACAAcABIADAAZABUAFgAZAAwAEwANABoAEQAbABwAFQAdAA8ADQAfABoABwAsABEAFgATABoAEQAeABsAIAAfABQAIAAUABIADwAdACUAIQAZABYAFgAaACEAEgAcACIAFQAZAB0AEQAsAB4AEgAiACAADgAXABgAIwAhABoAHAAtACIAGgAfACQAGQA5AB0AJgAQAA8AJgAXABAAJwAhACMAIwAaACQAKAAfACAADwAlACYAIQAnACkAIQApABkAHwAoACQAHAAbAC0AGQApADkAIgAoACAALQAqACIAHQA0ACUAOQA0AB0AJwAjACsAKgAoACIALgAyAC8ANQAsABgAKwAjACQAJAAoAEwAOQApAEYAJwBKACkAMQA2AC4AFwA1ABgAKwBKACcALgAwADIAMQAuAC8AMgAzAC8ANQA3ACwAJgA8ABcANQA2ADEANQAxADcAMwAxAC8AKwAkAEwANwAeACwATAAoADgAKgA4ACgAJQA0ACYAOgA8ACYALgA7ADAALgA2ADsAFwA8ADUANgA1ADwAPQAwADsAMgAwAD0AMwA+ADEANwAxAD4AMwAyAD8AHgBCABsALQBFACoAMgBBAD8APgAzAD8AHgA3AEIALQAbAEUANgBAADsAPABAADYAPQBBADIAJgBDADoANABDACYAQABIADsAKwBWAEoAPgA/AEQANwA+AEIAPgBEAEIAGwBCAEUAOQBGADQAPAA6AEcAPABHAEAASQA7AEgAPQA7AEkAPQBJAEEAQQBLAD8ARAA/AEsAQgBNAEUANABGAEMAUgBGACkAKQBKAFIASgBWAFIASwBBAFQAVgArAEwAQwBOADoATgBHADoATwBIAEAASQBUAEEATAA4AFYAUAAqAEUARgBbAEMARwBPAEAAUQBPAEcASABTAEkASwBUAEQAVQBCAEQATQBCAFUATQBQAEUARgBSAFsASABPAFMASQBTAFQAWQBEAFQAWQBVAEQAQwBXAE4ATgBRAEcAUgBYAFsATwBZAFMAUQBZAE8AWQBUAFMAVgA4AGAAVQBaAE0AOAAqAFAAQwBbAFcAWQBRAFwAVgBYAFIAXABVAFkAYAA4AFAAUABNAFoAUQBOAF0AVwBdAE4AWABXAFsAUQBdAFwAXgBcAF0AYABYAFYAVQBcAF4AWgBVAF4AYABQAFoAVwBYAF8AWABgAF8AYABaAF4AXQBXAF8AXwBeAF0AYABeAF8AeeUe9+cBpOjM768BpOff8qMH9+Ss8+8Aj+aq90H/4ebJ8Tn/ouil9Z78kehU97EIFOk3+nABmOcD9dcIheoQ8Qf+LOp18VAIiOup9zz91+qU+AkIj+wj9PEJFuzv9ckJRe5x8f8Abe0L8kUH7+wd8579cO3t+MsAGe9d9hEAgO5s9igHAAADAAQAAgADAAkACQADAAAABQADAAEABAADAAYAAgABAAMABgADAAUAAAAHAAkABwAAAAgAAAAEAAgABQAKAAYACgAFAAEAAQACAAsAAgAJAAsADAAEAAYADQAHAAgADAAIAAQACwAJAA4ADgAJAA8ACQAHAA8ACgASAAYABwANAA8ACgABABAACwARAAEAEQAQAAEACwAOABEAEgAMAAYACAATAA0ADAATAAgADwANABUAEwAVAA0AEAASAAoAEgAUAAwADgAPABUAFAATAAwAFQATABQAEAAUABIAEQAVABAAEQAOABUAFQAUABAAN7mz/+dANrsc/ydCAbs6AaRBC76V/gc80L9TAWw4eL9AAU08vsBy/8871b9F/pc4YL7p/xI5GMNv/kE7A8Q1AK85osJ4AbQ76sYa/mw+mcdaAvM8gcYCAcM+lscBARU6xMhY/iI6FMp9/mY8ScoJAgc7J89zADc129Cp/Tc21tDUAX01vtI8/8Q4ANLgASo4AQAAAAIAAgAAAAQAAwAAAAEACAAAAAMABQACAAQAAQACAAUAAAAIAAQAAQAFAAYAAwABAAYAAwAHAAgABwAEAAgACQAHAAMAAwAGAAkABQAEAAsABgAFAAsABAAKAAsACQAKAAcABwAKAAQACQAGAAwADAAGAA4ABgALAA4ADgALAA0ACgAPAAsACwAPAA0AEAAKAAkADwAKABAACQAMABAAEQAQAAwADQAPABIAEQAMAA4ADgANABIADwATABUADwAVABIAEAARABQADwAQABMAEQAOABYAFwAOABIAEwAQABQAFgAUABEAFwAWAA4AFAAVABMAEgAVABcAFAAWABUAFQAWABcA0rXG/oxHVban/+FNYLbUAfdLELmR/SZMtblSA5NGtLggAFBOFbevAVFEdLgo/UBEy7lY/2k/GbrPAWpASruG/aNCOrosAqFKZ7x8ACdAp7zK/zNGAgAAAAYAAQAAAAIAAAABAAMABAACAAYAAAADAAcAAQACAAUAAAAHAAgAAQAFAAMABgAAAAgAAgALAAUAAgAEAAsABgAIAAkABgAJAAQACgAIAAcABwADAAoAAwAFAA0ADAAJAAgABQALAA0ADAAEAAkACgADAA0ADAAIAAoADQAEAAwACwAEAA0ADAAKAA0AZTSh974rMzQC+CsthTTW+G0rWTR/+bcsJDTQB9MrKDRfByst2jTSCLot7zT29nstATXQ+FEuCjUg+iAs9jRlBnMr6TTrBe8sLjUjB2UuHjUzCdkrJzZO9kIsijW897IqrDWr+QMrEzbt+QwuBjaDB24qBDYZCSArKTavCfEsMTaB9kQtMza394sulTamBegraTa7BWYt0jY19xkrSDcV+hssLjeYBg8uxjZtCGIuaTeR9/otbTdJ+AUr0DZi+ewqRzdmBm0rUjeY+bUtfTcLCCUrlTfwCD0sLDjo93YsFDgBBzQs+zcECFAtAQAAAAMAAgADAAAABgAFAAQABwAAAAEAAQAIAAcAAQADAAgAAgAJAAMACwAKAAQABQALAAQABQAMAAsABgAMAAUADQAGAAQAAAAOAA8ABwAOAAAAAAAPAAIADwAQAAIAAgAQAAkAEQAIAAMAEQADAAkABAAKABIABAASABMABAATAA0ADQAUAAYABwAVAA4AFgAVAAcABwAIABYACgALABcACgAXABIACwAMABgAGQAPAA4ADwAfABAACAARABYACQAQABoACQAaABEACwAYABcADAAbABgAGwAMABwADAAGABwAHAAGABQADQATABQAHQAVABYAGQAeAA8ADwAeAB8AEAAfABoAEgAXACAAHQAOABUAFgARAB0AHQARACEAEQAaACEAIgASACAAIgATABIAEwAiACMAEwAjABQAGQAOACQAJAAOAB0AHgAZACQAFwAlACAAGAAlABcAGAAbACUAHAAmABsAIwAmABQAHAAUACYAHgAaAB8AJAAaAB4AHQAhACQAIQAaACQAIAAlACIAGwAmACUAIwAiACUAJgAjACUAzkJ9Ayke50Ni+x8e0EKt/M4dR0Qu/EofcETR/RIfhkMQ/u4d3kPIASUezENrAg8d30ONA1If50MYBC4dlEQm/PMc+kTc/W4dsESMAh8fzkT8AvEcy0SHBIQek0Uz/DYei0WOAiseT0XvA6QdAwABAAIAAwACAAQABAACAAUABgAHAAAAAAAIAAYABwAJAAAACgACAAEAAgAKAAUACgALAAUACAAMAAYABwANAAkAAAAJAA4ACAAAAA4ABQALAAQAAQAPAAoAAQADAA8AEAAHAAYAEAAGAAwAEAANAAcADAAIAA4AEQAJAA0ACQARAA4ACwAKAA8ABAAPAAMACwAPAAQAEQANABAADAAOABAAEAAOABEAHkOh/mIcEEOzAQYc7UPBABIdV0PkAgsbBEQ1/rccAUTl/isbOUQBAqgaR0T4Augb3kMu/L4ah0Ns/a0ah0RFBPAZxETZ/PoWCkXV/DgbPkU6/XQZyUSG/oIbyESkAQ8cZ0U/A2EaOkWoAgwYE0TcA9QYIUWp+1cXT0Wa+0UZoUVZ/QoVB0XfAhQWrUVgBHAYfEWd/iUV6EVs/XYXKkaFAT8UGUbJAJsVYEZuAgEXy0XhAwwWhUZp/DIXfUat/KoVn0Z3/mUUd0Yy/5QVDUcvATcVwEZmA1cWC0fr/eMVCQABAAAABQABAAkAAgAAAAEABQADAAEACAAJAAAAAAAEAAgAAAACAAQABQAGAAMAAwAGABIABwACAAEABwABAAMACwAJAAgACgADABIABwADAAoAEwAIABQACAATAAsADAAUAAgACQALAA0ABQAJAA0ABAAMAAgABQANAA4ADAAPAA4ADAAEAA8ADwAFAA4ABAACAA8ABQAPAAYAEAAGAA8ABwAPAAIAFgASABEABgARABIAEwAVAAsACwAVABgADAAOAA0ABgAQABEADwAHABAAFgAdABIABwAKABAAFwAQAAoAEgAdABcACgASABcADQALABkAGwAaABYAFgARABwAFgAcABsAHQAWABoAHgATABQAHwATAB4AFAAMAB4AHwAVABMADAANAB4ADQAZAB4ACwAhABkAGAAVACAAGAAgACEAIQALABgAIwAcABEAIwARABAAEAAXACMAHQAjABcAHwAeACQAJAAeABkAHwAgABUAGQAhACQAGgAbACIAIwAdABoAHwAkACAAJAAhACAAGwAcACIAHAAaACIAIwAaABwAic8a+RIoXM9a/HEv7c7tAhEuBM+RBKwoWtDv/JchV9HtALA1tM5sAEom0dARB/wiI9HVB74xX9C6CLgnoNGc9Z0v0dGl95ohX9GFA3Af2dM5+nUcAtRn/P84zNRKCl02UdLvDN4pttVjDzQxVNU271spZdX975AuZtVc9Os1L9KH+R413NPq/wIbkNZsAv47U9RdBm44yNR3DpchNdNC8gUmgteE+c87/dUAC60b89Y4EhAscNey7aIjptf4Et8m0Njw7l0zgNYH8uwcrtmv7gccINrkC/wWddrBCqQ7fNmSDYA4iNgkEvsfHNqJ67ssY9xT8aY5pdm6DxcaQ9qKEyowrtwI6kgmwNn49Ys7JdmOAKIWP9tuFWwneN5i6vsfXt0v7TI1VdqC8+0W093U+U8/7tyj/wtA5tsPEjY1tN0R7WYalN029A8UGNyXBnI+yd6wC1ET4Nw3FPsd1d886RQsat4a8MoV3eC3DlYTht/MDtU63t/yEQgXRuCLFrEuyd+P6nAxxOBA9p4+DN+FAhAUW+A9A6NAx+D3FggkdOOg8WQS5eKo9b4RH96V+yoUneLtCsAROOI/Cpg+4ONh6xga/+Pd7dIVUuEXE8k2dOOFFVkcaeU56GAn9ePj69k19eQZ8Ok68eRa+7ESl+ShATATxuV39h8/JOV1/U9BYObOBZNAsuXAEB46A+evFzEo9ubD6N4iuOZQEukVoubEFMk0L+e1FjMgOegH9cURVehfCtQRJ+eKDRwSpujhFjsus+ho69w0H/B5C1E9t+re7KkYqOru8MgTzOxsBoYTpeoYEa4V6ebL6MAty+p96k8e1u70+A0UL/Ce8tY7GPE89kY+zO2TAO0T5fBA+tk/dvBKAa5AuvAwCAU/ifCLD9Q51vOuE30fs/Dd7vk3n+vhDaUTHPNTFaYkrPJ96qksu/Ej7DMztfD3CR8VQvHlEkQ1BPLQFEIwmfI66i4od/NS6w4infMy7aUdLvRW8MsZl/Nk8z4XXPLJD+wYavI7+dkUWPNjCZ0Vg/KuFdgqifWXERsc/v/78Cs81Psu+JBA3fqpBBAUpfp6BsdAZ/Z6DFIXRgOp68cz/Pn59JU+FPpB/eATZPooAdZBd/xbCkU/7gH6EBI6ywJiFXQvkAHH6hQlWvxl7Hsf6PxW7wIbc/3d9I0WX/yeES8c/fs1FNcg0vvX/V9CaPyXFSUmDAPW7Yw4SgFC+tkU0v3aDJ4Xpf6CDWo9ZQOiE8Q1cQKj6scuIv/u8w0/KAS8/oMUcQOmBSQVdwarBkJGwANb/UJGFAZeAYpH9QPdEiUfFgNgFYMmAATX7e0d6AQT8UkanwRWD4ca6gKQ6qIn5QaY9BEYcgau+NlFdwifCpdEyAcDCn8XXAm1825DLAqsBB1IqA136Wkv4wkn+BQXewrQ+a9HMQy+D49AKw+O6SwqzQzy6jsjBgxY7iE+qg4m7hUcAA6YFKQhLw5hFuApVA0q6xg4GQ/D8DoZvBBwAP0XXg2HBVUX/QtmEbEbtwofE/w6gg06FuIylg+h/SBJMBC0CABHRg9z8/4XbA8xDnwYiBDw9GRFqA+v+gQYzRFSDEkYdhBBE887lRFjErcd8RJT6mQzWBKa6/QipRI27zI/OBQWAYFI9xGND9lAKhPoFYQxwhPs7CU7LRMX9McYvBNqE5o6KxXT+lgawhVR+gBHAxTmBMcZIRQVFQsnBBXG6p0phRT27d4eDhVS8QwbNBZt9IRDHRWLD7Ebmhd27Mo16Ra6B8dFfxaKC7QaiRX8DHRCfReLFI0t1RcA8OQeuxga/6gc0BbvEdkg1hlS7hElixhDBekcQhigExM0XRlb7CYt4xcX9P8b8xleDSAfBxovEmQn4x788cA7Khra+YMeCiA79Ng+6x8+98dB8x/Y/55EDR9+8JQ2oBzD8wEj0B+v+p1D/B83BkNDsB/sCgFAQhx9ES0uLx4f898mBB27BuYh5hq1D2MjIiAhDzwzTSBf8YMwNyB889QqNiEaAPAk/SA1BH0l3x9bCQYnQiG6+7QlYh41DrY78CIT+WIoWCCMC8QpiR8kDqAs5B5RD4834SJNCyssGCLoDWIw9SPx9T8r/ycP89U5HyeK9eA+tiZC+xdDUiXN/rsnZSWVAzUonSkfAOVD8CYyCDYrxCdrCPJAYyrb8l03cSimDNE6ISnWDNsydClj9BAwIiso+XUrfyrf9PE9LCrb+WhCQyzOAisqRCkkBEtDwSp5C0gwzityCmY+Ui37/V8q/CzXBGBCqSzsDKk2eS3+87k5ny0D9EIzLS+292su/C3f+TNBuS5c/2pCkS41CNEtATEC9/07LTCfBKUsPzAECgAy2jFH9lM3GzAN/GIsZDERAy1AXTA5CUg8cDDCCjE4KTPc+HMyZDHx+lc/pTE2Ac8sjDMC/Zkv5jK6/vE+vzO5BBAxYTHJBeM+8TPOBg41YzVs/GM1FzW8/Dk6qTXWAOIzojTVAd875zShBGM5AAAEAAYAAQAAAAYAAgABAAYAAgAGAAMABgAHAAMAAQAKAAAAAAALAAQAFQABAAUADAAGAAQAAgAFAAEADAAHAAYABQACAAgAAwAHAAkAAwAJAAIAAgAJABAAEAAIAAIACgAaAAAACgABABUABAAWAAwAGgALAAAADQAEAAsADQAWAAQAFQAFAA4ACAAYAAUADwAYAAgABwAZAAkAEAAJABkACAAQABEACgASABoAEwASAAoAFQAUAAoAIQANAAsABQAXAA4AFgAcAAwADAAcAAcABwAcABkADwAIABEAGgAhAAsACgAUABMAFQAbABQAFQAOABsAFwAFABgAEAAdABEAIQAaAB4AEgAeABoAFgANADEAFwAbAA4AEAAZAB8AEAAfAB0AFAAgABMAMQANACEALQAjABYAFgAjABwAJAAXABgAGAAPACQADwAlACQAHAApABkAEQAlAA8AJgAZACkAJgAfABkAEgAnAB4AEwAnABIAJwATACAAHgAiACEAIAAUACgAKAAUABsAFgAxAC0AKQAcACMAHQAqABEAKwAeACcAMQAhACIAKAAbACwAGwAXADMAFwA3ADMAJAA3ABcANAAlABEALgAfACYALwAeACsAHgAvACIAIAAoADAANgAtADEALAAbADIAGwAzADIANAARACoAHwAuAB0AHQAuACoAJwAgADAANgBHAC0ALQA4ACMAJgApADkALgAmADkAJwA6ACsANQAiAC8AIgA7ADEAOwA2ADEAJQA9ACQAPAAjADgAIwA8ACkAKQA8AD4AKQA+ADkAKgAuAD8AJwBAADoAMABAACcAIgA1ADsAKAAsAEEALAAyAEEARwBCAC0AMwA3AEMAQgA4AC0ANAA9ACUATAA9ADQANAAqAD8ALgA5AEQANgA7AEUARwA2AEYASAA4AEIAJABJADcANQAvAEoANQBKAEsASwA7ADUANwBJAEMAJAA9AEkAOQA+AE0ANAA/AEwARAA5AE0ALgBEAD8AKwBOAC8AOgBOACsAMABPAEAAKABPADAAUABPACgAOwBLAEUAKABBAFAANgBFAEYARwBRAEIAQABmADoAUABBAFMARgBRAEcAQQAyAFQAMgAzAFQAMwBDAFQAQgBSAEgAQwBJAFUAOABIADwAPQBWAEkATABWAD0APwBaAEwAPwBEAFcATgBYAC8AOgBmAE4AWABKAC8AQABPAGYAUQBSAEIAWQA+ADwAPgBZAE0ARABNAFsAQQBUAFMAVABDAFUAWgA/AF8AVwBEAFsAZgBPAGAARgBFAFwAUgBdAEgASABeADwAPABeAFkATABaAFYAPwBXAF8ARgBcAFEASQBhAFUAXQBeAEgASQBWAGEAWABnAEoASwBKAGIAYABPAFAAYwBFAEsAUgBkAF0AWQBeAGUAWwBNAFkASgBnAGIAYgBjAEsARQBjAFwAXABoAFEAUQBoAFIAUABTAGoAUgBrAGQAXQByAF4AcgBlAF4AVwBbAHMAUwBUAGwAbABUAG0AVABVAG0AbwBhAFYAWwBZAHAAWgBfAHgATgBmAHQAcQBgAFAAUABpAHEAUABqAGkAYwBoAFwAUwBsAGoAbgBtAFUAVQBhAG4AbwBWAFoAWQBlAHAAeQBYAE4ATgB0AHkAYABxAHUAaABrAFIAZAB2AF0AdgByAF0AWgB3AG8AWgB4AHcAXwBXAIEAWAB6AGcAWAB5AHoAYAB0AGYAegBiAGcAYAB1AHQAYwBiAHwAfABiAHsAYwB9AGgAWwBwAHMAXwCBAHgAVwBzAIEAegB7AGIAZQByAH4AZQB+AHAAYwB8AH0AfQB/AGgAfwBrAGgAawB2AGQAgAByAHYAgAB+AHIAawCAAHYAfgCCAHAAagBsAIkAfgCAAIcAfgCHAIIAdwCNAG8AdwB4AJsAdQCIAHQAaQBqAIkAiQBsAIQAfwCKAGsAbABtAIQAhABtAIsAawCKAIUAbQCGAIsAawCFAIAAbQBuAIYAhgBuAIwAbgBhAIwAmgCMAGEAmgBhAG8AeACOAJsAeACBAI4AjwB6AHkAfQCSAH8AgACFAIcAlABzAHAAgQBzAJYAgQCWAI4AegCPAHsAewCPAJAAewCQAJEAkQB8AHsAcQBpAIMAfACSAH0AhwCZAJMAggCHAJMAggCTAHAAgwBpAIkAlQCEAIsAbwCNAJoAcwCUAJYAlwCIAHUAdQBxAJcAlwBxAIMAkQCSAHwAfwCSAJgAfwCYAIoAcACTAJQAhACdAIkAigCeAIUAhQCZAIcAgwCJAJ0AjwB5AKgAeQCcAKgAdACcAHkAiACcAHQAigCYAJ4AiwCGAKAAnwCZAIUAhgCMAKAAdwCbAI0AjgCWAKQAkACPAKUAoQCVAKIAlQCLAKIAhQCeAJ8AlACTAKMAlACjAKQAlgCUAKQAkQCQAKUAkQClAKYAkQCmAJIAhACVAKEAogCLAKAApwCTAJkAkwCnAKMAqQCSAKYAqgCEAKEAoACMAKsArACZAJ8AnQCEAKoArACnAJkArQCdAKoAkgCpAJgAogCgAK4AnQC1AIMAmgCrAIwAnACvAKgAlwC5AIgAnQCtALUAmACpALAAoQCxAKoAoQCiALEAsgCaAI0AvgCNAJsAqACvALMAqAC0AI8AtQC5AJcAgwC1AJcApQC2AKYAmACwAJ4AnwC8AKwAsgCrAJoAvgCyAI0ApAC3ALgAqACzALQAiAC5AJwAjwC0AKUApgC6AKkAngC8AJ8AowCnAL0AowC9ALcApACjALcAmwCOAL8ApQC0ALYAugCmALYAsQCtAKoAngCwAMUAuwC8AJ4AwwCnAKwApwDDAL0AmwC/AL4AjgCkAL8AnAC5AK8AsQCiAMAArgCgAMEAoACrAMEApAC4AL8AugDCAKkAqQDCALAAogCuAMAAvADDAKwArQDEALUArQCxAMQAngDFALsAvADGAMMAwQCrALIAsgC+AMcAxwC+AL8AvQDDAMgAyAC3AL0AtACzAMoAuQDJAK8AtADKALYAtQDPALkAtQDEAMsAwgDFALAAxACxAMAAwACuAMwAzACuAMEAzQDBALIAsgDHAM0AvwC4AM4AuQDPAMkAywDPALUAwgDQAMUA0QDHAL8ArwDJALMA1wC2AMoAugDQAMIAxQDQANIA0wDEAMAAuwDFANIAvAC7ANQAxgC8ANQA3gDBAM0A2gDDAMYAyADDANoAtwDIANUAuAC3ANUAuADVAM4AswDJANYAswDWAMoAugC2ANgA2AC2ANcAugDYANAAxADZAMsAxADTANkA0QDNAMcA0QC/AM4AwADMANMAzADBANwA1ADdAMYA1QDIAOIAzgDVAN8A1gDJAOYAyQDPANsA2ADXAOAA5wDSANAA0gDhALsA4QDUALsA3ADBAN4A3QDaAMYAyADaAOIAyQDbAOYAygDjANcAygDWAOMA2ADnANAA1ADhAOQA3QDUAOQA3gDNANEA5QDRAM4A5QDOAN8A1gDmAOMA4wDgANcA4ADnANgA7QDZANMA3QDoANoA1QDiAOkA1QDpAN8A6gDPAMsA5wDrANIA0gDrAOEA/wDeANEA2gDoAOIA6AD3AOIA4ADwAOcA3ADyAMwA9wDpAOIA/wDRAOUA3wDpAPQA2wDvAOYAzwDvANsA8ADgAOMA2QDsAMsA7QDsANkA8QDtANMA8QDTAO4A7gDTAMwA7gDMAPIA5AD2AN0A9gDoAN0A3gDzAPIA8gDcAN4A/wDlAAMB7wD5AOYAzwDqAO8A4wD1APAA6wDnAPAA8wDeAP8A3wD0APgA5QDfAPgA+AADAeUA+QDjAOYA+gD1AOMAywDsAOoA+wDrAPAA6wD7AOEA5AD8APYA6AD2AP0A9wDoAP0A6QD3AAIBAgH0AOkA+gDjAPkA5ADhAPsA5AD7APwA9wD9AAEBAgH3AAEB/gDwAPUA8AD+APsA9gD8AP0A+gAAAfUA/gD1AAABAgEFAfQA9AAFAfgAAQEEAQIBBAEFAQIBBgH6APkA+gAGAQABBwHvAOoACAHsAO0A/gAKAfsA+wAKAfwA7gDyAAwBCwH9APwA/QALAQ0B/QANAQEBDgHyAPMABAEBAQ0BEAHzAP8A7wAPAfkACQHtAPEAAAEKAf4ACQHxAO4ACgELAfwADwESAfkA6gAIAQcB7AAIAeoA7gAMAQkBDAHyAA4BEAEOAfMABAERAQUBAwH4ABEBAwERARAB/wADARABDwHvAAcBEgEGAfkACQEIAe0ADQEYAQQB+AAFAREBFAEIAQkBFQEUAQkBBgETAQABFQEJAQwBGgELAQoBDAEOARcBFgENAQsBBAEYAREBDgEQARkBDwEeARIBBwEUAQ8BCAEUAQcBEwEGARIBEwEaAQABAAEaAQoBGgEWAQsBEAERARwBDgEbARcBDgEZARsBGAENASIBEQEYARwBFwEbAQwBGQEQARwBDwEdAR4BDwEUAR0BHgEfARIBEwESAR8BIAEUARUBFQEMASABIAEMASEBIQEMARsBFgEiAQ0BFAEjAR0BFAEgASMBJAEiARYBGAEiASUBGAElARwBHAEqARkBHQEmAR4BHwEnARMBGgETAScBGgEtARYBKAEhARsBLQEkARYBGQEpATEBMQEbARkBGQEqASkBIwEmAR0BKwEfAR4BIwEgASwBIAEhASwBGgEnAS0BGwExASgBJQEqARwBJgErAR4BLwEsASEBKAEvASEBLgEfASsBHwEuAScBJwEuAS0BJAEwASIBIgEwASUBKgE3ASkBMgEqASUBIwEsATQBNAEsAS8BJAEtATABNgEoATEBMAEyASUBMQEpATcBNwEqATIBJgEzASsBNAEzASYBIwE0ASYBNgE0AS8BNQEtAS4BNQEwAS0BLwEoATYBNgExATcBLgErATMBMwE1AS4BNgE3ATQBNQEyATABNwEyATUBNAE1ATMBNAE3ATUBtiDw/yY5uiEH+yA6jiGC/ac1giGa/dk8iyGWABM1bSFAApA8OyF7A044GyJWBG81oCKrBNg9eiJiBrw6oSOt9wQ5KCR199E7hiI++tY1jSMv+p8+YSQ5/O9AWyPHAJZAfiNUBn00bSRy98U1ISRr/ZUw7iMxAtowjyRIBWBAqyQBCOY9OCWxCcE7aSW89Vk55SV3+NoxzCVD95g+7CZK+PVAaSfe/dpD4yUqAetC7iWKA8MuhyXlBagwhSYPBxhBrSPxB102ACXYCUo4BChi+CIvcCYI++cuDygt+19D1SWl/xYucSe/CSk/jilPDDQzUSl88641qCc+9Oo6Xyi79M0yRikm9R0/7CgS/wks4SjCAj0sFypzABhFaycSBEFDqSh4BvItHSiDCWIw7CcEDIc53SgyDG87vymq81g8qCmL9RAv5CnI9z5C+ShC/Hosoyo8BT9ErirKCCRC+yncC849Kyv+84UvOitR+ZosFiuqBqssZytMCnMtlyl3C2AwgysQC94/5StK88swTCzv9eks2Ct0+7NEgixqDWY6/yt18iQ3AS009aVAwixQ+EtDgzC1/X8p5ixEBiBEjS30CxcuWS0qDS0xCi25DW02Fi5J8ig0eC3A8u07Ki+r+aQrPC8+/5xFPTApAC8pJzBWAp4p2i7wAxtFaC4VBrIrES+JCQosiy2DDNY9Zi9089YuETGr8j0xky8Y9Z4s2S+39vEr7i4p+8BElTDvCJNCJzGNCm0s/jDnCpNAfy/U8qk7cDJ99epAojAs96RCdDF3BH1ETDFlDJwu2DB8Dd4xODF/8t84ZDGmBqsrmTMWC2g/ZTCUDX85azMQ9MYuVjT29AA/tTKM+ewrojIs/F1EkDOCAXREejNuAyIqxDLiCAxClDO/DH04JjTy9WMtUDSm+B1CCDgd/tIpCzWCDDw0DDQq8xUzWzSD83A3cjRj9Ng7zjdqAFYpBTb7BdIsqzRoBwstoTRRCu8tgTQPDD0wQTTBC3k7ZTbz9NAwQDbL9o8/8TW0+NMtkDVg/S9DFjXCAypDjTUzCTFA3Dbe9Owzzjal9S45Djhj9v88Azgg+iQuUzh0+2osazlG/JArQziDAxYrITdFA8tB8jaYB+gugDZkCjAw/jb+CuEyGDchCgQ5Szhv+LwwqDj4+IE+mzdb/thBlTiCBIss1zZaCmU9BTlj+P4y1jj893c2zjmp99Y6uD3JAd0pEDosBgQxfThzBw8xfTmiCP86eTuS+8YuyD0cADQpbjiqB24+JzmJB6EzizsK+mI3LDv2+e064DvP+RwzlD3W/SoqHzkEADxArDuoBFYvcjsQBo036TvM/yc7Vj3cAhcrCDwoBhwzqDriBms7JTxo+h8xXT2r+hI2wzxC/Bk5WzxNA905lzwLBM84Cj11Bf41KT/R/PUsNz6h/Ao4JT4G/wk5XD5VAeM4QD9aA2AtMj6rA8030kA7BQ4wCEK1BQEyU0E8+pAxMEKh+i80eEAe/pgsxEFmBVo0yUCM++EunEAjABEsi0DGAaEstEKu/Jo2ykJT/5c39EKrAjUu+UJYA342a0OE+2swD0OL/M8uA0N8BPsvFUR8+0EyEESM/EU1NETn/0IuBkQzAbc2okS+A/UzTEXd/lA1H0XXAegv0kRpAzwxXEUR/lwwTEUa/Xczm0VNAWY0DkbvADoyAQAMAAIAAQACAAAAAwABAAAAAAACAAQAAwAAAAUAAAAEAAYABgAEAAcABQAAAAYABQAGAAkACAAFAAkACgAMAAEACwAKAAEADQALAAEAAwANAAEADAASAAIAAwAOAA0ADwAOAAMABAACABIAEgATAAQAAwAFAA8ABAATAAcACAAPAAUABwAQACAABwAgAAYAIAAJAAYAEQAMAAoACgALABcAGAAMABEADAAYABIADwAIABQAEwAeAAcABwAeABAACQAVAAgAFQAUAAgAIAAhAAkAIQAWAAkAFgAVAAkAEQAKABcAGQALAA0ADQAaABkAGAAjABIADQAOABoADgAPABsAGwAPABwAEgAlABMAHQATACUAFAAcAA8AHgATAB0AFAAVAB8AHgAgABAAGAARACoAKQAXAAsACwAZACkAIwAYACIAGgAOACQAIwAlABIADgAbACQAHAAUAC8AFAAfAC8AIAAeADEAFgAmABUAHwAVACYAJwAgADEAIAAnACEAIQAyABYAKgARACgAKAARABcAKQAoABcAKwApABkAKwAZABoAGAA1ACIAJQAjADcALAAlADcALQAlACwALgAbABwAJQAtAB0ALwAuABwAMAAdAC0AHQAwAB4AMQAeADAAMQA/ACcAIQAnADIAFgAyADMAJgAWADMANAApACsAGAAqADUANwAjACIANgAaACQALwAfADgAOAAfADkAHwAmADkAJgAzADoAKgAoADsAKgA7ADUANgArABoANwAiADwALgAvADgAPQAwAC0APgAwAD0AMAA+ADEAPgA/ADEAQAAmADoAQAA5ACYAKQBFACgAKQA0AEUAKABBADsAIgA1AEIAQgA8ACIAQwA2ACQAJAAbAEMAQwAbAC4ARAA6ADMAMgAnAEwARAAyAEwAMwAyAEQAKABFAEEANABOAEUAKwBGADQANABGAE4ANQA7AEIANgBGACsANgBHAEYARwA2AEMANwA8AEgAPwA+AEoASwAnAD8AVgBAADoAJwBLAEwAQQBFAE0ARQBOAE0APABPAEgALAA3AEgAQwAuAFAASABRACwALABRAC0AUQBSAC0AUAAuAFMALgA4AFMALQBSAD0AOABJAFMAVQA+AD0ASQA4ADkASwA/AEoARABWADoAVwBBAFgAQQBNAFgAOwBXAFkAVwA7AEEAWQBCADsAWgBCAFkAWgA8AEIAPABaAE8ARwBDAFsAQwBQAFsAVAA9AFIAVQA9AFQAOQBcAEkAVQBdAD4AQABeADkAXgBcADkAPgBdAEoAQABWAF4ATABLAGQATgBlAE0ATgBfAGUARgBgAE4AYQBGAEcARwBbAGEAUwBJAFwASwBKAGMASwBjAGQARABMAGgAaABWAEQATQBlAFgATgBgAF8AYABGAGEAWwBQAGwAUABTAGIAVABSAGYAVABmAFUASgBdAGMAVgBoAGcAZwBeAFYATABkAGgAWQBXAGkAWABpAFcAYABqAF8AWgBrAE8AbABhAFsATwBrAEgAUABiAG0AUgBuAGYAYgBTAG8AbwBTAFwAZgBdAFUAZQB1AFgAXwBqAGUAWQBpAHEAWQBxAFoAWgBxAGsAcgBgAGEAcgBhAGwAawBzAEgAbABQAG0AUQB4AFIAUgB4AG4AXgBnAG8AbwBcAF4AcABnAGgAaABkAHQAaAB0AHAAdQBpAFgAZQB2AHUAZQB3AHYAagB3AGUASAB4AFEAYgCCAG0AbgB5AGYAYgBvAIIAegBmAHkAZgB6AF0AegB7AF0AXQB7AGMAewB8AGMAfQCUAGcAZABjAHwAfAB0AGQAZwBwAH0AdQB+AGkAYAB/AGoAcQCAAGsAcgB/AGAAcgBsAIEASABzAHgAbABtAIEAbwCDAIIAgwBvAGcAdQCEAH4AdgCEAHUAhAB2AHcAaQB+AHEAhQCEAHcAdwCGAIUAdwBqAIYAgACHAGsAiQBrAIgAawCJAHMAbQCSAIEAggCSAG0AigB5AG4AeQCMAHoAgwCLAIIAegCMAHsAlACDAGcAewCNAHwAjQCOAHwAdACPAHAAcACPAH0AfQCPAJQAdAB8AI4AfgCQAHEAfwCGAGoAgABxAJAAfwByAJEAhwCIAGsAkgCRAHIAgQCSAHIAkgCCAIsAigCTAHkAiwCDAJ4AjACNAHsAgwCUAJ4AjwB0AI4AfgCEAJUAhACWAJUAhACFAJYAhgCXAIUAkAB+AJUAkQCGAH8AgACQAIcAbgB4AJgAkwCZAHkAeQCZAIwAmQCaAIwAjACaAI0AjQCaAI4AnwCOAJoAjgCfAI8AlACPAJsAlwCWAIUAlQCHAJAAnACIAIcAcwCJAKMAkQCSAKQAeACdAJgAkgCLAKQAigBuAJgAiwCeAKQAqgCkAJ4AnwCmAI8AngCbAKoAmwCPAKYAmwCeAJQAoACWAJcAlwCGAJEAlwCRAKEAogCHAJUAogCcAIcAkQCkAKEAcwCdAHgApACqAK4AkwClAJkAmgCZAJ8AlgCgAJUAlQCgAKIAoACXAKEAqwCcAKIAiACcAIkApACtAKEApACnAK0AqACKAJgApwCkAK4AkwCKAKgAkwCoAKUAmQClAKkApgCvAKoArgCqAK8AqQCfAJkAqQCmAJ8AmwCmAKoAoACsAKIAoACtAKwAoAChAK0AcwCjAJ0AsACvAKYAqQCwAKYAogC5AKsAnACrALEArQCyAKwAiQCxAKMAnACxAIkAswCyAK0ArQCnALMAswCnALQAtACnAK4AtgC0AK4AtQClAKgArgCvALYAtgCvALAAqQClALgAogC6ALkAogCsALoAsQCrAL0AsQC7AKMAnQCjALsAqACYALUApQC1ALcAqQC4ALwAqQC8ALAAvQCrALkAuwC+AJ0AnQC+AJgAmAC+AL8AmAC/ALUAtgDDALQApQC3ALgArADAALoAwACsALIAsgCzAMAAwACzAMEAvwDCALUAsAC8AMMAwwC2ALAAvQC5AMQAxQC9AMQAvQDFALEAsQDFALsAuwDJAL4AswC0AMEAyQC/AL4AwQC0AMMAxgC1AMIAtwC1AMYAtwDGALgAxAC5AMcAugDHALkAwADIALoAxQDJALsAyQDCAL8AygDBAMMAuADLALwAywDDALwAugDQAMcA0AC6AMgAxQDEAM8AxQDPAMkAzADIAMAAwADBAMwAwQDKAMwAwgDJAM0AywDKAMMAwgDNAMYAxgDNAM4AzgC4AMYAzgDLALgAxADHAM8A0ADPAMcA0ADIAMwAzQDJAM8AygDRAMwA0gDOAM0AzgDSAMsA0QDLANIA0QDKAMsA0ADSAM8AzADSANAA0gDNAM8AzADRANIASCbl9ApENSjK9V9J5ibp+KVFPiYaCJxDOidGDDpHpCgs+j1CZycwB5BB3Ce7Cf5ISSnw8VNI0SicCtY+uCelDR9C+Sej8cFCGCjd9lQ/FirB9z1J0ik/+rNF1SjtBdNGvSkvB/s/+imfD5JFXSpKDlNADyt08N5COyrO89I+dSoFDSZJnCvw9v0/nSvB9BFJXysCB3NGQSzMB3hDTyzUCz1AByxmD9REICxy8V5GDSzP8q1AXy1w8+5E+yvTCvtIWC3mC2VDmCzJ9/hDAgAAAAwABwADAAQABAADAAoAAQAAAAIAAgAMAAUAAwAGAAkACQAKAAMACAALAAAADAAAAAsAAQAIAAAADwADAAcAAQACAA0AAgAFAA4AAwAPAAYAEAAJAAYACwAUAAwADgANAAIABAAKABEADwAQAAYACQASAAoABwAEABUAFQAEABEACwAIABMAFgAFAAwAHwAPAAcAHwAHABUACgASABEACwATABQAFAAWAAwADwAfABgACAABABcAAQANABcAGAAQAA8ACAAcABMAFgAhAAUAIQAOAAUAGQAQABgAEAAaAAkACQAaABIAEQAbABUAEgAbABEAHQAUABMAFwAcAAgAFgAUAB0ADQAOACEAGgAQABkAFQAbAB8AEgAaABsAHAAeABMAHAAXAB4ADQAhABcAGAAfABkAHQATAB4AHgAWAB0AFgAeACEAFwAhAB4AIAAaABkAIAAZAB8AIAAfABsAGwAaACAA+gVzCFUlVAVBDCYlPAf9C9srBwbFD4MkBwdOEZkoeAjbBI4kJgh/Bjkq7QhoEF0shQq3BfQrmAtJFtYm2gjkC70ZEgysDlEvVQiwExIlBgy+E3Qsrw2sAWElEAtHB6AZQg3oCc4vDgojDC0TewoVEOYSNQqVEd8ZVA5IAkQpNgvpCOwS7w0NBeMZJg6wBdstHQzoD3INEw1tFNca/A6OBXgSSQxlC48LygxyD0AEtwx+EzAT3w2bCIQLJQ1TC8MCvQ5yDzsBpg6eEgcMPA+CBxAFUg8ICQ0C1xLgDRowXxFsE/Atdw/FEjsDKxG+FVobXBAdF6gmhRDpBpULlxCxFfwTzA9oFZArvhEvBGEa2REcBYstPBIfBh4EGREZDJn/9RHmExsLAROTFPME8hPZBM0T6hPtCWQvNBRFEQ4AjhRlApwm9xUgBL8pLBSLBmkJJhV+BpwN+xNqFq8nkhUcBZ8aLBR0B2UBQxVrDCT/8hWNERktJxjuE7wCGBXsFKkbYBegB1ssxBY3E+8NVxb3FGwUZxfbBTMFABiMFCgFlhgiBzsUIxf7B68LxxeqDFctSRhKEqAJ6Bj0BTYnaxs2EAUBaBhuEhUcwBfeEzwoyxjrB0YbpRvpB2ACjhjLCPQJUBlmEgwV6hylB2gFUBrKD2Unvxq3CiUnGRuGDM4J0BpeC6YUbhrfDPgbVxmOC+sL1hn6DU4qQhnED4QM1RoMD9cU0hy+EskFjx61Cl8HsBzdCw0Bux4lEPwC5h/rC90DuB5BELwGAgAAAAEABAACAAEABAABAAMABQAAAAYAAQAAAAoABgAAAAIAAQAKAAMABAADAAwABAAHAAIABQAPAAAADwAKAAAAAwAKABMADAAJAAQABgACAAgACgARABIABwALAAIAEwAKABIADAADABMABwAEAA0ABAAJAA0ABQAGAA4AAgAQAAgACgAVABEACwAQAAIACQAMABkAFgAFAA4ADgAGABQAFAAGAAgAFgAPAAUACgAPABUAGwARABUAEQAbABIAEgAbABgABwANAAsAEwASAB0AFwAIABAAFQAeABsAGwAcABgAGQATAB0AGQAMABMAGgAPABYADwAaABUAHgAVABoAGwAfABwAHQASABgACAAXABQAHwAbAB4AIgAfAB4AHwAgABwAIQAYABwAIQAdABgAGQAdACoAIwAfACIAEAALACQAIAAmABwADQAlAAsAIQAcACYACQAZACcADQAJACsAKQAeABoAHgApACIAIAAfAC8ACwAlACQADQArACUAMAAdACEAHQAwACoAGQAqACcACQAnACgAKAArAAkADgAsABYAFgAsABoAIgAuACMALQAXABAAHwAjAC8AIQAmADAAFAA1AA4ALQAUABcAMAAmADEALAAyABoAIgApAC4AIwAuADsAIwA7AC8ALQAQADMAEAAkADMALwA0ACAANAAmACAAKwAoADkAOQAlACsADgA1ACwAFAA2ADUALQA2ABQAGgAyACkAKQAyADgAKQA4ADcAJwA5ACgANQA6ACwALAA6ADIAKQA3AC4ALwA8ADQAJQA9ACQAPgAmADQAPgAxACYAJwAqAEIAOQAnAD8ALQBAADYALgA3AEMAQAAtADMALwA7ADwAQQBCADAAMABCACoAQgA/ACcALgBDADsAMABIAEEAJQBMAD0AMQA+AEQATAAlADkAOgBFADIAMgBFADgAOABGADcAOwBOADwAMwAkAEcAMAAxAEQASQA6ADUAOwBDAE4ARwBAADMAPABKADQAPQBHACQAPwBCAEsAPwBLAEwAOQA/AEwASQA1ADYASQBNADoARQA6AE0ARgBPADcARQBGADgAQQBIAFkARABIADAANwBRAEMANwBPAFEANgBAAEkAWABHAD0APQBMAFgAUABCAEEASwBCAFAAUQBOAEMATwBGAFcAVwBGAEUAPABOAF0AWABAAEcAUABBAFkATABSAFgAPgA0AEoATABLAFIAUwBNAEkARQBVAFcATQBVAEUAVgBVAE0AUwBWAE0ASQBAAFMATwBXAFQAQABYAFMAWQBUAFcAWQBXAFUAXQBKADwAVABZAEgAVgBLAFoASwBQAFoAUgBLAFYAWgBQAFkARAA+AFsASABEAFsATwBcAFEAVgBaAFUAUgBWAFMAWABSAFMAVQBaAFkAWwBgAEgAVABcAE8AXQBeAEoASABgAFQASgBeAD4APgBeAFsAXABUAGAATgBfAF0AXwBeAF0AXwBOAFEAXwBRAFwAXgBgAFsAXABgAF8AYABeAF8AUhxlCF4DLR0fCUkF8hxSCpMDHByUCxIESh15C6cCFx0zDe4DQxy0DQQELR0+DqsCMR3hD8EDBB0MEJEDKh3eEBYFLxzDETsDMx3DCmoDdB2HCw0FqB2lDhAFLh2GEvsDBB9CCAoDoiB7CdsBoSLXC1QBcyIyEV0BYyISCXQBYyFQCYcC5iDqEVUCmiKpDmMB+CCRC8QChCH2EEECsSBqDIQCiCFjDmICAgABAAAAAwAEAAUABgAHAAgACgAJAAsAAwANAAwABAADAAwAAwAFAA0ABgAIAA4ACwAPAAoAAAABABAAAAARAAIADwALABYAAgAVAAEADwAWAAoADQAYAAwAEgAFAAQADgAbAAYACwAJABMAAAAQABQAAAAUABEAAgARABUADAAYAAQAGgAFABIABQAaABgABQAYAA0ABgAbAAcACAAbAA4ACQAKABkAEwAWAAsACgAWABkAAQAVABAABwAXAAgAEwAJABkABwAbABcAEAAVABQACAAXABsABAAYABIAEgAYABoAEQAUABUAGQAWABMA1taGDj0kJtiQCrAoJdjjCfwFQtfoDnwF4dhwDfANJtmoEUMoq9jpEnkkdNeuBuQjXNl+Ck0NF9kIDV8B1dnjEF4O8NkhERYCTdy2Bh4sCdmVCeICGdv8BrsFjtuJB9AMGdrECFAYF9kJDfgY3NmKEJcZwNsDE2cMUd3fAVcoF9ysCuf//dsiD54sjNwWD5r/h9tKE+0ZJNuREzQE0tsWAWoi09tyBoEXct7CBa0Dbt6uFIAEiN/S/9clXd4KBIcYJ+DtEh8Bid4TFXwqjt6FFdESBd1OF1wkwt5OBi8LiuBDBI4T8uHrB9gAxt9kDdgutN45FEALbd56FesZIeGIDi3/k+JBCBAvPOMEE5Mt2eMCF9spquJTGVIkb+Kv/kMhheL6AggYoeP7BeENZORkB/AISOKmEzIKDuI/FpMTyOKcFqYZK+PmATArqebMBroEYOb7/sYkLeVJCAML/ebDDE8vxOVGFVISRuOPFH4EZeenBKcWTOiMEZgCjOiXBRQttefvCYwBPulXEUEtludeFTIZV+lsAgQqQeisB58QPOpiClsG+egzEmcFv+kNGMsiE+c4DGIK9eaSDy0L0Op/FtEmpOhTDkEBf+V8ER0KZ+vCE0Aq3uil/30gJ+p1C6AQT+pmDvYGeOpiD24Rs+iNEicRoe3TAnkga+sNDE4EDuwfAiYmouqsB/EW6+zzCJcrd+wtDHkXqu1GDvYq3uo7EisYj+4iB44oDe92EwkiYvDwB9skNPBSBzYgHPGTDeMgdPA9DnsmAAAHABEAAQAHAAAAEAARAAcAAgANAAMACAACAAMACQADAA0ACAADAAQAAQAAAAUAEQASAAAACwADAAkACgAEAAMABgAAABIABgAFAAAAGgAQAAcAAQAMAAcADQACAA4ADgACAA8ADwACAAgAEAAIAAQAEQAQAAQABQAWAAEAEQAEAAoAEQAKABIACgADABMAGQADAAsAEwADABkAEgAYAAYAFAAaAAcABwAMABQAGwAPABAAEAAPAAgAFQAJAA0ACwAJABcAEgAKABgAIwAGABgABgAjAAUAGgAbABAAHAANAA4AFgAMAAEAFwAJABUAHAAVAA0ACgATABgAGQAdABMAIgAYABMAIQAFACMAGgAUAB4AGgAfABsAIAALABcAIAAZAAsAFgAFACEAEwAoACIAGAApACMAJAAPACUAJQAPABsAHwAlABsAJAAcAA4ADwAkAA4AFQAcACYADAAWACcAEwAdACgAGAAiACkAFQAqABcAGQAgAB0AHwAaAC8ANgAUAAwADAAnACsAFQAmACoAFwAqACAAFgAsACcAFgAhACwAHQA8ACgAKQAiADQALgAhACMAGgAeAC8AMAAfAC8AHwAwACUANgAMACsAKQA0ADUAKQA1AC4AIwApAC4ALgAtACEAJAAyABwAJAAxADIAIgAoADQAKAAzADQAFAA2AB4AJAAlADEAHAAyADcANwAmABwAPAAdACAALAAhAC0AHgA4AC8AHgA2ADgAMQA5ADIAJgBAACoAKwAnADoAJwAsADoAMwA7ADQAKAA8ADMAJQAwAD0AJQA9ADEAIAA+ADwANAA7ADUALwA4AE4ALwBOADAAMABOAD0ANgArAD8AQABLACoAOgAsAEEAIAAqAEsAPgAgAEsARgAzADwAMwBMADsAOwBCADUAQwA4ADYAPQBEADEARAA5ADEAOgA/ACsANQBCAEcALgA1AEcANgA/AEMANwBAACYAMgBFADcASAAyADkASQBSAEwAPAA+AEYATABSADsATQAsAC0ALgBHAEoASgAtAC4ASABFADIAOQBEAEgASQBMAEgATAAzAEYALABNAEEATQAtAEoASABEAE8ATwBRAEgAUQBJAEgAUgBJAFEAOwBSAEIAQgBSAFoAOABDAFUATgBTAD0ARAA9AFYANwBUAEAARQBUADcAQABUAEsAUABFAEgATABQAEgATABGAFAAVQBOADgAPwA6AFcAVgBPAEQASwBUAD4ARgA+AFQAUgBRAFoAUwBWAD0AVgBYAE8AWABRAE8ARQBQAFQAQQBZADoAUABGAFQAQgBaAEcAVQBTAE4AQwA/AFcAVwA6AFkAUQBYAFoAWwBVAEMAWwBDAFcATQBZAEEAXABHAFoAVgBTAF4AWgBYAF8ATQBKAFwARwBcAEoAVQBdAFMAXQBVAFsAWABWAF4AWQBNAGAATQBcAGAAWwBXAGAAVwBZAGAAXABaAF8AXgBTAF0AYABdAFsAXwBYAF4AXwBgAFwAXQBfAF4AXQBgAF8AgOdlCF4DW+gfCUkFIOhSCpMDSueUCxIEeOh5C6cCRegzDe4Dcee0DQQEXOg+DqsCYOjhD8EDMugMEJEDWOjdEBYFXefDETsDYejDCmoDouiHCw0F1uilDhAFXOiGEvsDMupCCAoD0Ot7CdsB0O3XC1QBoe0yEV0Bke0SCXQBkuxQCYcCFOzqEVUCyO2pDmMBJuyRC8QCsuz2EEEC3+tqDIQCtuxjDmICAgABAAAAAwAEAAUABgAHAAgACgAJAAsAAwANAAwABAADAAwAAwAFAA0ABgAIAA4ACwAPAAoAAAABABAAAAARAAIADwALABYAAgAVAAEADwAWAAoADQAYAAwAEgAFAAQADgAbAAYACwAJABMAAAAQABQAAAAUABEAAgARABUADAAYAAQAGgAFABIABQAaABgABQAYAA0ABgAbAAcACAAbAA4ACQAKABkAEwAWAAsACgAWABkAAQAVABAABwAXAAgAEwAJABkABwAbABcAEAAVABQACAAXABsABAAYABIAEgAYABoAEQAUABUAGQAWABMAo9ZG9j8kN9eb9oceytj/8XUph9hk910owtiK+98gF9dh7yEi49iP+NcbHttj/VsmJ9rS6iUiINjw8C0c1NkN7bInv9vH+mgqzNvA/rwi2doq6wQegNtr9L0sCtyl/R0d2N3+6A4nON5M7WIs9uA28qoT496t54wgkeHo/RUra+DMALgk6+Go8B0vOt8e+bAtpuDGADMf5eGi6NIoFuan6uQVr+dw6RwZJuTZ9ykvbuYdANcnwuTO5mYkjOWI62ss+OIM96ISaOOW8ZsPKuTL9eoEW+XQ++8VXucX6QcpfOO37YwTl+XP7bcEF+WF7usLyOMg8agFHeiB9O4upeQm9hULIeYP+vcRH+YxATciz+UI8JAB2OV+9AUBV+cw+HACM+fL+FsLReo++5QrTupH64QEeum+6zsLnej57CoCHepz8gT/iOjF+VEFhutr6qEn4ult7rkshOrV8Y/+besL9x8AJevg+QsLnexw6g8bS+y286ssqezW+eMCOeqQ/DcXO+pu/9Uke+3m6QcTW+757HwBFO2F/NImxO2a+z4aRe687OcJ4O7A8PAoVu/U+nYSY/HV61oV7fPE9tYBA+9c+C4KwPJ47aASUu+z7AUckPC361IEN+8k964oR/Ei9l0LZfCn+AccBfAQ+tYEaPBQ7jYKAfHS75AdCPJA+ecTQfKu8ZgLsPGc9BodM/VP8KUB8/M98AUXGPM99LoJhPRY7W0FYfQU8nkSX/TN9aoU1fQp98AG1vat8Q4D6PaQ8eEGb/ZU9m4EBQAJAAEAAAAFAAEABQAAAAIAAwACAAAAAQAJAAYABAAAAAEACgAIAAUAAgAKAAUABgAEAAEAAwAAAAcAAAAEAAcADQAFAAgACQAFAA0AAwAOAAIAAwAHAAsABwAEAAwACgACABEACwAOAAMADwAEAAYAEAAIAAoADQAlAAkAAgAOABEABgAJABIAIAAGABIADAAEAA8AEwAIABAACAATAA0AEwAaAA0ACgARABAADgALABcADwAGACAADAAPABgAGgAlAA0ACwAHABQAFgARAA4AFwAWAA4AFAAXAAsAFAAHABUAFQAHAAwAFQAMABgADwAjABgAEQAZABAAEgAJACUAFgAXABwAEwAQAB4AEAAZAB4AEwAbABoADwAgACMAEQAfABkAIAASACEAFwAUABwAFAAVAB0AEwAeABsAHwARABYAEgAlACEAGAAsABUAIQAoACAAGQAkAB4AGQAfACQAJwAmACgAJQAnACEAIQAnACgAKAAtAC4AKAAuACIAFgAcACkAIgAqACgAKAAqACAAIAAqACsAIAArACMAFQAsAB0AKAAmAC0ALgAvACIAMAAqACIAJwAlABoANgAiAC8AMAAiADYAMAArACoAMQAcABQAFAAdADEAMgAmADMAMwAnABoAJwAzACYAJgA0AC0AOAAfABYAFgApADgAJAA3AB4ALQA1AC4AGAAjAD8AGAA/ACwAHgA3ADwAGwBBABoAHwA4ACQANAAmADIALQA0ADkALQA5ADUAOgAuADUALgA6AC8AKQAcADEAKwAwADsAHQAsAEAAHgA8ABsAKQA9ADgANgAvAD4AMAA2ADsAIwArAD8APABBABsAGgBBADMAOAA3ACQAPwArADsAPwBEACwARABAACwAQgA0ADIAQgA5ADQAMQA9ACkAPgAvADoANgBRADsAMQAdAEMAQwAdAEAANQA5ADoANgA+AFEAMwBBAEUAMgAzAE0ARgA3ADgAPQBGADgAPQAxAE4APwA7AEcAMwBFAE0ANwBMADwAOwBKAEcAQwBAAEQAPABIAEEATQBCADIAQQBSAEUATAA3AFMARgBTADcARgA9AE4AOQBJADoAOwBRAEoAMQBDAE4ARAA/AEcAPABMAEgAOQBCAFcAOgBJAD4ARABQAEMATgBDAFAARwBUAEQARQBaAE0AUgBBAEsARgBWAFMARgBOAFYAVABQAEQAQQBIAEsATABTAFgAVgBQAFwATgBQAFYAVABKAE8APgBJAFEAUQBdAEoAVABHAEoAWABIAEwAUgBLAFUAOQBXAEkAWQBPAEoAXABQAFQAQgBNAFcAUgBaAEUAWQBSAFUAUwBWAFgAVQBPAFkAVgBcAFgAXABPAFUASgBdAFkAXABUAE8ATQBaAFcASABYAEsAVQBLAFsAXABVAFsASQBgAFEAUgBfAFoAWQBfAFIAWABbAEsAWABcAFsAWQBdAF8AYABdAFEAVwBeAEkAVwBaAF4AXwBeAFoAYABJAF4AXwBdAGAAXwBgAF4AtPPx7V4Dj/Sr7kkFVPTe75MDfvMg8RIErPQF8acCefS/8u4DpfNA8wQEj/TK86sCk/Rt9cEDZvSY9ZEDjPRq9hYFkfNQ9zsDlfRP8GoD1vQT8Q0FCvUx9BAFj/QT+PsDZvbO7QoDBPgI79sBA/pk8VQB1fm+9l0Bxfme7nQBxfjc7ocCSPh291UC/Pk29GMBWvgd8cQC5viD9kECE/j28YQC6vjv82ICAgABAAAAAwAEAAUABgAHAAgACgAJAAsAAwANAAwABAADAAwAAwAFAA0ABgAIAA4ACwAPAAoAAAABABAAAAARAAIADwALABYAAgAVAAEADwAWAAoADQAYAAwAEgAFAAQADgAbAAYACwAJABMAAAAQABQAAAAUABEAAgARABUADAAYAAQAGgAFABIABQAaABgABQAYAA0ABgAbAAcACAAbAA4ACQAKABkAEwAWAAsACgAWABkAAQAVABAABwAXAAgAEwAJABkABwAbABcAEAAVABQACAAXABsABAAYABIAEgAYABoAEQAUABUAGQAWABMAYQfq8s8pLwiY9zknAglE7h4nUgmx8fcidgpV+LIiqgnx91MtKAtz7OsrOwlg8ekt2Qyu678jBw1i7WMvCgyf8dswVQ2q9Asfewz59RwxRA7G6WMnvQ7r+ochqgwl+5MtJQxM/M4nTw1F70ggsRAS+r4wpQ/U/T4oLhEk8GkyhRD09MAyqhCE/EcjNRC06YMryRJn/XksQhwy7yAcVhJU68UuuxxN6kwgbBxw7LEdLBT57dYwgxxF8r8bBRU48lYycBV69ugxSh5p+AQfNBVn+qkvMhPN/RAnSSCh6ownWiH37O0pwh1Z6WMkjyF2+AwnDiI48Scrnx1t9vwcKiFl+SIktiBZ9nMqgCJB61cbkyG876oZhB98+YohISSU6EMfsSWR+KUeYij+98kkFSil6tknPCWr7owqOCb17OgZQiTe9RMp0SSI80wZoSXb8s8qNycn6XIexCWb6DQjcidX9i0pDyhG94sdlynl8JIaXCoe7VMcuilJ9MQbSitM7jAuoipE83AuCC8N9qkkPSy56qwkKC4c7TIiPi256zIscyzg9tsrUTA16yQpTi4A9Ikh4C6e90MprS4J8U8z+S6i9SUyijFy+FExPjBS7KgxYi6t8KUgqDJc+Q4u1TIR76ElHTMX87cl7DKG9C81NzJI6vktizIJ7xA1WjWc64Uy8TXi9/kqvjUx7DUqjTZs8AooaDdy9gY0cjj667sw6Db374g1sTas+L4wKjiE9CoqTDqk78Is6jnV8Ggz/Tn49ZouMzsl8lcxAgADAAAAAAADAAEABgACAAAABgAAAAcABwAAAAUAAQADAAQABQAAAAEACQAGAAcAAgAIAAMACgAJAAcADAAKAAcABAADAAsABQAMAAcAEAABAAQABQABABAACAACAA0AAgAGAA0ACAARAAMAEQALAAMADAAFAA8AEAAPAAUADgAEAAsADwASAAwAEAAEAA4AEAAOABMADQAGABcABgAJABcACQAKABQACgAMABUAEQAIABwAFAAKABUADwAQABMAGAAPABMADAASABUAEgAPABgAEwAOABYACAANABsAFwAJABoAFAAaAAkAEQAZAAsAKQAOAAsAIwATABYADQAXACYADQAmABsAGgAUAB0AGQAeAAsAFAAVAB8AHwAVACAAFQASACAAIQAWAA4AEgAYACIAEwAjABgAGgAkABcAGwAcAAgAHwAdABQAEgAiACAAGgAdACUAGAAjACoAEQAcABkAFgAhAC4AFgAuACMAHwAlAB0AIgArACAAJwAiABgAJwAYACoAGgAlACQAKQAhAA4ALgAqACMAHwAoACUAIgAnACsAFwAkACYACwAeACkAHwAgACgAKQAeADYAGwAmAC8AGQAcACwAHgAZAC0ALAAbAC8ALAAcABsAGQAsAC0ALQA2AB4AIAArACgAJgA5AC8AKQAwACEAKgAxACcAJgAkADkAJQAzACQALAA0AC0AJQAoADMANQArACcAIQAwAC4ALgAwACoAJAAyADkAMwAoADcAKAArADcANQA3ACsAJwAxADUAOAAsAC8AMwAyACQALQA0ADYAKQA2ADAALAA4ADQANwA1ADoAMAA2ADsANQAxADoAMQAqADAAOQA4AC8ANgA0ADwAPAA+ADYAOwA2AD4AOAA9ADQAMgAzAD8ANAA9ADwAMwBAAD8ANwBAADMAOQAyAEIAQAA3ADoAOwBBADAAQQAxADAAOQBCADgAQwA9ADgAMgA/AEQAQAA6AEUAOgAxAEUAQgBDADgARABGADIAPABHAD4AMgBGAEIATQA8AD0ATQBHADwAOwBHAEEAOwA+AEcAMQBIAEUAPwBAAEkAQABKAEkAQABFAEsAMQBBAEgAPwBJAEwAPQBDAE0ASgBAAEsATABEAD8ATABSAEQARQBIAE4ASwBFAE4ARABSAEYARgBDAEIAQwBPAE0ATwBQAE0ATQBQAEcARgBPAEMAUwBJAFEARwBQAEEASQBKAFEAUwBMAEkASABBAFUAVgBGAFIATABUAFIARgBWAE8ASgBLAFEATgBIAFUAUwBUAEwATwBWAFcATwBXAFAAUwBRAFoAUABVAEEASwBYAFEAUgBZAFYAUgBUAFkAWgBUAFMAWwBYAEsASwBOAFsAWgBRAFgAVQBQAFwAVQBbAE4AVwBcAFAAVABaAFkAVgBdAFcAVgBZAF0AXgBZAFoAVwBdAFwAWgBYAF4AVQBcAF8AVQBfAFsAWABbAF8AYABeAFgAYABdAFkAYABZAF4AXABdAF8AWABfAGAAYABfAF0AhDfS6zIx3za+7cwx/jfI7Ocy7zdB7mww5jfS7kExtDfF7/8yaDcg8VUwzTc98sUwjTeo8r4yXTce9FYwyTYe96kxEzg39ewwqTcF9yEw1Dey9cIy9zf/9yIyRziN7j8yCjjk8eox/jdT9MMySTjs9HAxDUAY7AEwlT3M68ww/z297AwxIUDj7wYwUUAH9BMwJT9L8KIwQj/Z968woz+r84sw0T+N9wwwAwABAAAAAQACAAAABQAEAAYABQAGABAACAAHAAkACQARAAgACgALAAwACwAKAA0ADwABAAMAEQAJABIACgAMAA4AAgABAA8ADQAKAA4AAAATAAMAFAAAAAIADQAbAAsAFQAUAAIADwAVAAIABAAWAAYAEAAGABgACAAaAAcABwAXAAkAGgAIABEACQAXABIACwAbAAwADQAOABkADgAMABkADwADABUAEAAYAAUAEQAXABoAAAAUABMAFwARABIADAAbABkADQAZABsABwAaABcABgAWABgAAwATABUABQAWAAQAFgAFABgAFAAVABMApTr7/hgzNTsMASs0cjsnA9UyNDx6/O0zGzwL/bUwzDwe/4w1JzsoALswOT3+Ag8wVzzXA7Mxqj2uAn812z1L/yEvxT0F+zAyjT8K+/UwYT8NBTwxfj47Be4y4D8B/EE130Cf/0Q2LEBAAMou+EB4A68vekHw+xYwhUEnA201r0Cw+kozfkDGBGs0WEN6/Fg0u0Ma/8ovDUISBS8yXUREAsUwjkPq/4A1hkO/+0EyBkSRA24z50QDADA0m0XS/44yAAAEAAYABgACAAAAAQAAAAIAAwAEAAAAAAAFAAMAAQAFAAAACAACAAYACAAGAAcAAgAJAAEAAwALAAQACgAGAAQABQABAAkABgAKAAcADgAJAAIADgACAAgACwAMAAQAAwAFAA8ACAAHAA0ACAANAA4ACwADAA8ACgARAAcADgAWAAkACwAPABUABAAMABMAEwAKAAQABQAJABAAEQASAAcABwASAA0ADwAFABAACwAVAAwACQAWABQAEQAKABMACQAUABAADgAZABYADgANABkAFQAcAAwAFwAVAA8ADQASABkAHAATAAwAEwAYABEAEAAUABsAEQAYABIAEgAaABkAGQAdABYAFwAcABUAFwAPABsAEAAbAA8AGAAaABIAFAAWAB0AFAAdABsAHAAYABMAHQAZABoAFwAbAB4AHgAbAB0AHwAcABcAHAAfABgAHwAXAB4AGgAYAB8AHgAdAB8AHwAdABoAvkE3ALM0vkKgAhQ1tUJn/UI14kL8//8ybEOlAKg23UJGAs0zjEII/s8zoENU/dQ1x0TL/Fk000Qz/gUzQkUsAewykkQ+AzY01EUU/uQ1F0U2AjQ2U0b3AYA0w0YJ/4g0AgAGAAAABgADAAAAAgAAAAQAAAABAAQABQAAAAMABQABAAAABwACAAQACAACAAcABgAIAAkACAAGAAIACQADAAYACgAFAAMABQAKAAsADQAEAAEACwABAAUACwANAAEABwAEAAwACQAKAAMABwAMAAgADAAEAA0ACwAKAA4ACwAOAA0ACAAPAAkADAAPAAgACQAPAAoADgAKAA8ADQAPAAwADwANAA4A1zbP+Ac7BTdT+f059ja6Big7ODdwB6c5PDc4CJs60zcJCOk7Qzcx+O05Tjg293E6lTc9+Og7Gji9+P44fDcu+lM76Dcl+po5dzfXBQI69zecBW478zeXBjA87zeaCOg6lThx+Us8kziZ+jY6Dzi8BhY5VDgSCFQ5yDj59wQ8AzkB+Qk5BTlM+pE7zjilBb450DhvBew6MTnLBxA8KDmdCLI6hjm691g7gzkA+LQ5xTmy+bk5jDlpBuI7gTnOBko5XjnlB305sjkp+dc74Tn1+eg6vjkeBgM6/DkyBvA6KzqB+LU6ETrYB4w6AAAGAAEAAAABAAoAAgAMAAMAAgADAAQABAAFAAIABgAAAAcABwAAAAgAAQAGAAkACgAIAAAACwAKAAEADQAMAAIAAgAOAA0AEgADAAwABQAOAAIABQAEAA8ABgAHAAkACAAKABAACQALAAEAEQAKAAsAEwADABIABAADABMACAAUAAcAFAAIABAACQAVAAsAFgAQAAoACgARABYADAANABcAFwANABgAFwASAAwADgAFABkABAATABoABAAaAA8AGwAHABQACQAHABwAFQAJABwAHQALABUAEQALAB0ADQAeABgAEgAXAB8ADgAeAA0AHgAOABkAEgAfABMAEwAfACAAEwAgABoAGQAFABoAGgAFAA8AGwAcAAcAIQAbABQAFAAQACEAEAAWACEAHQAiABEAFgARACIAGAAkABcAJAAjABcAHgAkABgAFwAjAB8AIAAmABoAHAAbACUAHAAdABUAHQAcACUAIQAlABsAIQAWACIAIAAfACYAJgAeABkAGQAaACYAJQAiAB0AJQAhACIAIwAmAB8AJAAmACMAJAAeACYAWzIuAKIxrDPL/D0wrjFz/1wwvzJ/Al0whjReAfIuIDao/LUwDzkl/24tsjkjAKQwhDYnBFgvwTakA3EwXjZc/Oou8TljAnotyzqcA5cv9Tsn/NotoDmw+zIvvT0T/ZwuZDy0A+gtMj7//QEthj/DATot+D/B/9AtAgAAAAEAAwAAAAIAAgAEAAMAAQAAAAUAAgABAAoACgAGAAIABgAEAAIABAAIAAMAAAADAAkAAwAIAAkABwAFAAAAAAAJAAcABAALAAgACgABAA4AAQAFAA4ABAAGAAsADAAHAAkABgAKAA0ADwAOAAUACAALABAADAAJAAgACgAOAA0ACAAQAAwABQAHAA8AEQAGAA0ADgAPAA0ABgASAAsACwASABAABgARABIADAAQABIADwARAA0ADwAHABMAEgATAAwAEwAHAAwADwATABEAEwASABEAUTvq/JIt8Tq3/bwtvDui/dQshjt8/nctIjvPAY8t/zq+Amwt1juz/T8wDTyMAWwt1TtgAj8waTxsAvcsFDwYA4EtTDwW/ZAtdzwF/pMt3zxy/e0vXj2E/O0v1T17/bsw1T1O/ugvxj2uAQQw1DyLAuIv1j2XAr0w8T2vA/kvVT6L/BIwFj5d/cQsJj6DApwsij5m/Y0tjj6SAqQtyj55AiAwwz6N/RswAgABAAAAAwABAAIACAAEAAUAAQAGAAAABgABAAMABAAIAAcACQAFAAcABQAEAAcABQAJAAoACAAFAAoAAgAAAAsAAAAGAAsAAgAMAAMAAwAMAAYACwAMAAIACwAGAAwABwAIAAkACAAKAAkAFgANAA4ADgANAA8AEAANABYADwANABAAEQASABMAFAASABcAEgAUABMAFgAOABUADgAPABUAFwASABEAFQAYABYAGwAVAA8AEAAWABgAEAAYABsAGwAPABAAFwAaABkAEQAaABcAGgARABMAFwAZABQAFAAaABMAGAAVABsAGgAUABkAScyXAUssxMtl/wYr6MxN/zMuwc1z/Usphc5O/Isso83WAFcoBs1QAhkqG85fAgsuVc6dA08r289e/jUv/M+eA0UtLdBYAVEv5tDv/3snqdCyAoIoX9Bw/FQpptG+A9oqeNLU/OMsj9Lp/CQqr9K4/9wurNOC/ocpWtNOAj8tg9NNATYphdQk/4gss9NbAv8qAgABAAAAAQAGAAAABAADAAEAAgAEAAEAAQADAAUABQAGAAEAAgAAAAcABgAIAAAABwAAAAgABwAIAAoACwAJAAIACwACAAcABAACAAkABQADAAwADQAGAAUACAAGAA0AAwAEAA4AAwAOAAwADQAFAAwABwAKAAsACAANAA8ACAAPAAoAEAAEAAkABAAQAA4AEAARAA4ACQALABIAFAALAAoAEQATAA4ACQASABAADgATAAwADwANABUAFAAKAA8AFAASAAsAFAAPABcAEAASABYAEwAVAAwADAAVAA0ADwAVABcAEAAWABEAFgATABEAEgAUABYAFgAVABMAFgAXABUAFAAXABYA"};var Oo=matchMedia("(prefers-reduced-motion: reduce)").matches,ll=/[?&]3d=1/.test(location.search),hl=30,Rp=Math.tan(hl*Math.PI/360),ye,he,zn,Re,_e=null,di="",Gn=0,sn=0,ko=0,el,Ie,Be,Gs=0,ks=0,Ji=0,Qs=0,nl=0,il=1,Ki=!1,ul=0,rA="",zs=0,oA=0,Fp=[1.5,1.2,1,.8],Up=23e5,fi=new Map,qi=new Map,ui=(i,t)=>(t||document).querySelector(i);function dl(i){return()=>{i=i+1831565813|0;let t=Math.imul(i^i>>>15,1|i);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var fl=[];{let i=dl(77);for(let t=0;t<4096;t++)fl.push(i()*2-1)}function aA(i,t){let e=Math.floor(i),n=Math.floor(t),s=i-e,r=t-n,o=h=>h*h*(3-2*h),a=(h,u)=>fl[(h&63)+(u&63)*64],c=o(s),A=o(r);return(a(e,n)*(1-c)+a(e+1,n)*c)*(1-A)+(a(e,n+1)*(1-c)+a(e+1,n+1)*c)*A}function Ls(i,t,e){let n=0,s=.5;for(let r=0;r<e;r++)n+=s*aA(i,t),i=i*2.03+7.1,t=t*2.03+3.7,s*=.5;return n}function sl(i,t){let e=0,n=.55;for(let s=0;s<4;s++)e+=n*(1-Math.abs(aA(i,t))),i=i*2.1+5.3,t=t*2.1+1.9,n*=.5;return e}var Hn=()=>document.documentElement.dataset.theme==="dark",Pp={day:{fog:"#c9dbe6",sun:"#ffe2b0",sunI:4.6,sky:"#a9cdf2",gnd:"#4d6350",hemi:.72,grass:"#6c9a45",grass2:"#2f6b41",rock:"#86807c",rock2:"#4c5868",far:"#6f93b8",snow:"#ffffff",tree:["#1f5a40","#174a39","#2f6b42"],cloud:"#ffffff",exp:.92},night:{fog:"#33507c",sun:"#bcd0ff",sunI:1.9,sky:"#5f80b8",gnd:"#16253a",hemi:.8,grass:"#2f5a50",grass2:"#1c3d3e",rock:"#5b6880",rock2:"#34435c",far:"#2f4c7c",snow:"#dfe9ff",tree:["#1b3f41","#15343a","#234b47"],cloud:"#6f86b0",exp:1}},Lp=()=>Pp[Hn()?"night":"day"];function Np(){let i=document.createElement("canvas");i.className="bw-3d",i.setAttribute("aria-hidden","true");try{ye=new Po({canvas:i,alpha:!0,antialias:!0,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!ll})}catch{return!1}ye.outputColorSpace=Ee,ye.toneMapping=Wr,ye.shadowMap.enabled=!0,ye.shadowMap.type=Bs,i.addEventListener("webglcontextlost",o=>{o.preventDefault(),pl(!0)}),he=new Pi,zn=new Se(hl,1,10,3e4);try{zs=Math.min(3,parseInt(localStorage.getItem("bxt-3d-level"))||0)}catch{}let t=new Yi(ye),e=new Pi,n=new ee(new vs(10,24,16),new $e({side:ve,vertexColors:!0})),s=n.geometry.attributes.position,r=[];for(let o=0;o<s.count;o++){let a=s.getY(o)/10,c=Math.max(0,Math.min(1,a*.5+.5)),A=.25+c*c*1.15;r.push(A*(1.02-c*.06),A*.98,A*(.86+c*.2))}n.geometry.setAttribute("color",new pe(new Float32Array(r),3)),e.add(n);for(let[o,a,c,A,h,u]of[[-5,6,5,5,3,9],[6,3,4,2,5,4],[0,8,-4,8,2,5]]){let d=new ee(new Ln(A,h),new $e({color:new Lt(u,u*.96,u*.88),side:Ye}));d.position.set(o,a,c),d.lookAt(0,0,0),e.add(d)}return el=t.fromScene(e,.03).texture,he.environment=el,he.environmentIntensity=.62,Ie=new Cs("#fff",3),he.add(Ie,Ie.target),he.userData.hemi=new Es("#fff","#888",1),he.add(he.userData.hemi),addEventListener("pointermove",o=>{o.pointerType==="mouse"&&(ul=o.clientX/innerWidth-.5)},{passive:!0}),addEventListener("themechange",()=>{rA=""}),document.addEventListener("visibilitychange",()=>{document.hidden||AA()}),!0}var Ns=null;function Op(){if(Ns)return Ns;let i=Uint8Array.from(atob(No.b),n=>n.charCodeAt(0)),t=new DataView(i.buffer),e=0;Ns={};for(let n in No.m)Ns[n]=No.m[n].map(([s,r,o,a,c])=>{let A=new Float32Array(c*9),h=[];for(let d=0;d<a;d++,e+=6)h.push([t.getInt16(e,!0)*3/32767,t.getInt16(e+2,!0)*3/32767,t.getInt16(e+4,!0)*3/32767]);for(let d=0;d<c*3;d++,e+=2){let p=h[t.getUint16(e,!0)];A[d*3]=p[0]-o[0],A[d*3+1]=p[2]-o[2],A[d*3+2]=-(p[1]-o[1])}let u=new De;return u.setAttribute("position",new pe(A,3)),u.computeVertexNormals(),{g:s,m:r,piv:[o[0],o[2],-o[1]],geo:u}});return Ns}var Qp={me:["#7d4520",.5,.42],slate:["#5b7797",.5,.38],cream:["#d8bd8a",.35,.42],russet:["#a8482a",.5,.36],moss:["#5f8350",.45,.4],ink:["#3a3c48",.6,.34],sand:["#c08a3e",.6,.34],plum:["#8a4a5c",.5,.38],bear:["#4b4249",.5,.42]},eA={};function kp(i,t){let e=i==="hide"||i==="fur"?t:i;if(eA[e])return eA[e];let[n,s,r]=Qp[e]||{horn:["#ecc873",.85,.24],dark:["#1d1614",.4,.4],eye:["#0a0707",.1,.06],gold:["#ffc53d",1,.18],tan:["#9b8274",.3,.5],red:["#8a2f2a",.1,.5]}[e];return eA[e]=new ii({color:n,metalness:s,roughness:r})}function zp(i,t){let e=new Pe,n={};e.userData={J:n,run:0,t:Math.random()*9,yaw:0};for(let o of Op()[i]){let a=n[o.g];a||(a=n[o.g]=new Pe,a.position.set(...o.piv),e.add(a));let c=new ee(o.geo,kp(o.m,t));(o.piv[0]!==a.position.x||o.piv[1]!==a.position.y||o.piv[2]!==a.position.z)&&c.position.set(o.piv[0]-a.position.x,o.piv[1]-a.position.y,o.piv[2]-a.position.z),a.add(c)}let s=new ee(new ei(1,28),new $e({map:Gp(),transparent:!0,depthWrite:!1,opacity:.5}));s.scale.set(1.75,.3,1),s.position.set(0,0,-.75);let r=new Pe;return r.add(e,s),r.userData={g:e,sh:s,kind:i},r}var nA;function Gp(){if(nA)return nA;let i=document.createElement("canvas");i.width=i.height=128;let t=i.getContext("2d"),e=t.createRadialGradient(64,64,4,64,64,62);return e.addColorStop(0,"rgba(6,16,26,1)"),e.addColorStop(.55,"rgba(6,16,26,.5)"),e.addColorStop(1,"rgba(6,16,26,0)"),t.fillStyle=e,t.fillRect(0,0,128,128),nA=new Ni(i)}function iA(i){let t=new Oi(i);return t.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * `+(Hn()?"vec3(.40,.44,.52)":"vec3(.27,.28,.29)")+";")},t.customProgramCacheKey=()=>"matt"+Hn(),t}function Qo(i){return i.castShadow=i.receiveShadow=!0,i}function Hp(){Re&&(he.remove(Re),Re.traverse(q=>{q.geometry&&q.geometry.dispose(),q.material&&q.material.dispose&&q.material.dispose()})),Re=new Pe,he.add(Re);let i=Lp(),t=sn,e=di==="pen",n=dl(12),s=Gn/sn,r=q=>new Lt(i[q]);he.fog=new ps(i.fog,t*(e?3.4:4.2),t*(e?12:13.5)),Ie.color.set(i.sun),Ie.intensity=i.sunI,he.userData.hemi.color.set(i.sky),he.userData.hemi.groundColor.set(i.gnd),he.userData.hemi.intensity=i.hemi,ye.toneMappingExposure=i.exp;let o=-t*(e?.5:.3),a=t*(s>1?.52*s:.18),c=-t*3.1,A=t*(s>1?1.5:1.25),h=t*(s>1?1.8:1.5),u=(q,ct)=>{let rt=q/t,_t=ct/t,Gt=Math.hypot(q-a,(ct-c)*1.05)/h,B=o+Ls(rt*.9+3,_t*.9,3)*t*.16;e&&(B=o+(_t<0?-_t*t*.185:0)+Ls(rt*2,_t*2,2)*t*.012*Math.min(1,-_t*2));let It=Math.max(0,(-_t-4.6)/3);if(B+=It*t*(.35+sl(rt*.55+9,_t*.55)*1.05)*Math.min(1,It*1.6)*(e?.6:.8),!e&&Gt<1){let wt=Math.pow(1-Gt,1.34),pt=Math.atan2(ct-c,q-a);B=Math.max(B,o+A*wt*(.74+.34*sl(rt*2.1,_t*2.1))+A*.06*Math.sin(pt*5+Gt*7)*wt),Gt<.1&&(B+=A*.1*(1-Gt/.1))}return B},d=innerWidth<900?84:132,p=innerWidth<900?78:104,m=t*(s>1?9.5:6.5),_=t*10.4,f=new Ln(m,_,d,p);f.rotateX(-Math.PI/2);let l=f.attributes.position,E=m/d*.33,M=_/p*.33;for(let q=0;q<l.count;q++){let ct=l.getX(q)+(n()-.5)*2*E,rt=l.getZ(q)-_/2+t*1.35+(n()-.5)*2*M;l.setXYZ(q,ct,u(ct,rt),rt)}let v=f.toNonIndexed();f.dispose(),v.computeVertexNormals();let b=v.attributes.position,C=v.attributes.normal,T=new Float32Array(b.count*3),I=new Lt,w=r("grass"),y=r("grass2"),D=r("rock"),P=r("rock2"),O=r("snow"),G=r("far");for(let q=0;q<b.count;q+=3){let ct=(b.getY(q)+b.getY(q+1)+b.getY(q+2))/3,rt=b.getX(q),_t=b.getZ(q),Gt=C.getY(q),B=(ct-o)/t,It=n();I.copy(w).lerp(y,Math.min(1,Math.max(0,.5+Ls(rt/t*2,_t/t*2,2)*1.6+It*.18)));let wt=Math.max(0,Math.min(1,(B-.17)/.13+(Gt<.72&&B>.1?.5:0)));if(!e||_t<-t*4.6){let pt=Math.max(0,Math.min(1,(-_t/t-4.3)/1.2));I.lerp(D.clone().lerp(P,Math.max(0,Math.min(1,.5+Ls(rt/t*3.2,ct/t*6,2)*1.9+(Gt<.6?.25:0)))),wt),pt&&I.lerp(G,pt*.8);let dt=.66+aA(rt/t*5,_t/t*5)*.13+(Gt<.5?.09:0)+pt*.22;B>dt&&I.copy(O).multiplyScalar(.97+It*.03)}I.offsetHSL(0,0,(It-.5)*.022);for(let pt=0;pt<3;pt++)I.toArray(T,(q+pt)*3)}v.setAttribute("color",new pe(T,3)),Re.add(Qo(new ee(v,iA({vertexColors:!0}))));let Y=[[.3,.5,.33],[.24,.45,.6],[.17,.42,.86]],H=innerWidth<900?230:420,j=new fe,Q=i.tree.map(q=>iA({color:q,flatShading:!0})),it=[];for(let q=0;q<H*6&&it.length<H;q++){let ct=e?-t*(2.55+n()*1.9):-t*(.25+Math.pow(n(),.75)*3.6),rt=(n()-.5)*m*.92;if(!e&&Ls(rt/t*1.3+20,ct/t*1.3,2)<-.07)continue;let _t=u(rt,ct);(_t-o)/t>(e?.9:.25)||!e&&ct>-t*.6&&Math.abs(rt)<Gn*.28||it.push([rt,_t,ct,t*(.1+n()*.1)*(ct>-t*.9?1.25:1),n()*6])}if(Y.forEach(([q,ct,rt])=>{let _t=new xs(q,ct,7);_t.translate(0,rt,0),Q.forEach((Gt,B)=>{let It=it.filter((pt,dt)=>dt%3===B),wt=new ti(_t,Gt,It.length);It.forEach(([pt,dt,$t,mt,Ut],ue)=>{j.position.set(pt,dt-mt*.05,$t),j.scale.set(mt*1.25,mt*1.5,mt*1.25),j.rotation.set(0,Ut,0),j.updateMatrix(),wt.setMatrixAt(ue,j.matrix)}),Re.add(Qo(wt))})}),e){let q=iA({color:Hn()?"#4d3d36":"#b98a5c",flatShading:!0}),ct=-t*2.35,rt=t*.3,_t=Math.ceil(m/rt),Gt=u(0,ct),B=new ti(new cn(t*.032,t*.26,t*.032),q,_t);for(let It=0;It<_t;It++)j.scale.set(1,1,1),j.rotation.set(0,0,(n()-.5)*.04),j.position.set((It-_t/2)*rt,Gt+t*.11,ct),j.updateMatrix(),B.setMatrixAt(It,j.matrix);Re.add(Qo(B));for(let It of[.075,.165]){let wt=Qo(new ee(new cn(m,t*.024,t*.016),q));wt.position.set(0,Gt+t*It,ct+t*.02),Re.add(wt)}}let ot=new Oi({color:i.cloud,flatShading:!0,emissive:i.cloud,emissiveIntensity:Hn()?.12:.4}),yt=new Pe;yt.name="clouds",Re.add(yt);for(let q=0;q<(innerWidth<900?9:14);q++){let ct=t*(.07+n()*.06),rt=[];for(let B=0;B<6;B++){let It=new fe,wt=B/5-.5;It.position.set(wt*3.4*ct,(n()*.3-Math.abs(wt)*.5)*ct,(n()-.5)*ct),It.scale.set(ct*(1-Math.abs(wt)*.75),ct*(.62-Math.abs(wt)*.4),ct*.7),It.rotation.set(n()*3,n()*3,n()*3),It.updateMatrix();let pt=new ys(1,1);pt.applyMatrix4(It.matrix),rt.push(...pt.attributes.position.array),pt.dispose()}let _t=new De;_t.setAttribute("position",new pe(new Float32Array(rt),3)),_t.computeVertexNormals();let Gt=new ee(_t,ot);Gt.position.set((n()-.5)*m*.9,t*(e?.75+n()*.4:.75+q*.24+n()*.2),-t*(q%3?4.4+n()*2:1.8+n())),Gt.userData.v=(.4+n())*t*.006,Gt.userData.w=m*.5,yt.add(Gt)}let Qt=-t*2.6,qt=t*2.3,jt=t*1.1;Ie.position.set(Qt,qt+o,jt-t*2),Ie.target.position.set(0,o,-t*2.4),Ie.castShadow=!0;let kt=Ie.shadow.camera;kt.left=-t*4,kt.right=t*4,kt.top=t*3.4,kt.bottom=-t*3,kt.near=t*.1,kt.far=t*9,kt.updateProjectionMatrix(),Ie.shadow.mapSize.set(innerWidth<900?1024:2048,innerWidth<900?1024:2048),Ie.shadow.map&&(Ie.shadow.map.dispose(),Ie.shadow.map=null),Ie.shadow.bias=-8e-4,Ie.shadow.normalBias=t*.004,ye.shadowMap.autoUpdate=!1,ye.shadowMap.needsUpdate=!0;let X=new ee(new ei(t*.3,48),new $e({color:Hn()?"#eef3ff":"#fff8e0",fog:!1,toneMapped:!1}));X.position.set(-m*.3,t*(s>1?1.35:1.05),-t*9);let K=new ee(new ei(t*1.7,48),new $e({map:Vp(),transparent:!0,depthWrite:!1,fog:!1,toneMapped:!1,opacity:Hn()?.5:.85}));K.position.copy(X.position),K.position.z-=20,Re.add(K,X),X.name="sun",Be||(Be=new ti(new ni(1,1,.22,18).rotateX(Math.PI/2),new ii({color:"#ffca45",metalness:1,roughness:.2}),60),Be.count=0,Be.frustumCulled=!1,Be.userData.L=[],he.add(Be))}var Os;function Vp(){if(Os)return Os;let i=document.createElement("canvas");i.width=i.height=256;let t=i.getContext("2d"),e=t.createRadialGradient(128,128,18,128,128,127);return e.addColorStop(0,"rgba(255,244,205,.95)"),e.addColorStop(.35,"rgba(255,226,160,.32)"),e.addColorStop(1,"rgba(255,226,160,0)"),t.fillStyle=e,t.fillRect(0,0,256,256),Os=new Ni(i),Os.colorSpace=Ee,Os}var rl={};function ol(i,t){let e=i+""+t;return rl[e]||(rl[e]=new ii({color:i?t?"#1b7a51":"#25a06c":t?"#9c2f26":"#d24a3c",metalness:.25,roughness:.22}))}var Wp=new cn(1,1,1,1,1,1);function Yp(i){let t=new Pe,e=new ee(Wp,ol(i,0)),n=new ee(new ni(1,1,1,10),ol(i,1));return t.add(e,n),t.userData={a:e,w:n},t.rotation.y=-.5,t}var al=(i,t)=>[i-Gn/2,sn/2-t];function Xp(i,t,e){let n=Be.userData.L;for(let s=0;s<(e?26:12)&&n.length<60;s++){let r=Math.random()*6.28;n.push({x:i,y:t+30,z:20,vx:Math.cos(r)*(60+Math.random()*190),vy:210+Math.random()*260,vz:Math.sin(r)*150,r:Math.random()*6,w:4+Math.random()*9,t:0,s:5+Math.random()*4})}}function Jp(i,t){let e=_e.getBoundingClientRect(),n=new Set,s=ui(".bw-cam",_e),r=di==="climb"?-(s.getBoundingClientRect().top-e.top):0,o=s.offsetHeight||sn,a=di==="climb"?Math.max(0,o-sn-r):0;zn.position.set(0,a,ko),zn.updateMatrixWorld();let c=(m,_,f,l,E,M,v,b,C)=>{n.add(m);let T=fi.get(m);T||(T=zp(f,l),fi.set(m,T),he.add(T));let I=T.userData,w=I.g,y=M/3.15,[D,P]=al(v,b);T.position.set(D,P+a,0),T.scale.setScalar(y),T.visible=v>-M&&v<Gn+M;let O=w.userData,G=Math.abs(D-(O.px===void 0?D:O.px))/Math.max(i,.001),Y=!!m.closest(".hop"),H=!!m.closest(".hit");O.px=D,Y&&!O.hop&&f==="bull"&&!Oo&&Xp(D,P+a,C),O.hop=Y;let j=Y||G>18?1:di==="pen"?.12:0;O.run+=(j-O.run)*Math.min(1,i*7),O.t+=i*(Oo?0:1.2+O.run*13);let Q=O.J,it=O.run*.75+(Oo?0:.035),ot=O.t;Q.fl&&(Q.fl.rotation.z=Math.sin(ot)*it),Q.fr&&(Q.fr.rotation.z=Math.sin(ot+(f==="bear"?1:2.6))*(f==="bear"?it*.5+.12:it)),Q.bl&&(Q.bl.rotation.z=Math.sin(ot+3.4)*it),Q.br&&(Q.br.rotation.z=Math.sin(ot+.7)*it),Q.head.rotation.z=Math.sin(ot*.5)*.05-O.run*.12,Q.head.rotation.y=Math.sin(ot*.31)*.06,Q.tail.rotation.x=Math.sin(ot*.8)*.3,Q.body&&(Q.body.scale.y=1+Math.sin(ot*.9)*.008),w.position.y=Math.abs(Math.sin(ot))*O.run*.12,w.rotation.z=H?Math.sin(t*40)*.12:-Math.sin(ot)*O.run*.05;let yt=(E<0?Math.PI:0)+(E<0?1:-1)*(C?.52:.46);O.yaw+=(yt-O.yaw)*(O.set?Math.min(1,i*6):1),O.set=1,w.rotation.y=O.yaw};_e.querySelectorAll(".bw-bull").forEach(m=>{let _=ui(".bw-e",m);if(!_||!ui("svg",_))return;let f=_.getBoundingClientRect();if(!_.offsetWidth)return;let l=!!ui(".bear",_);c(_,0,l?"bear":"bull",l?"bear":m.classList.contains("me")||!m.dataset.coat?"me":m.dataset.coat,m.classList.contains("flip")?-1:1,_.offsetWidth*1.3,f.left+f.width/2-e.left,f.bottom-e.top,m.classList.contains("me"))});let A=ui(".bw-bear",_e),h=A&&A.getBoundingClientRect();h&&h.width&&h.left<e.right&&di==="climb"&&c(A,0,"bear","bear",-1,A.offsetWidth*1.15,h.left+h.width/2-e.left,h.bottom-e.top,!0),_e.querySelectorAll(".dl-side").forEach((m,_)=>{let f=ui(".dl-e",m),l=f.getBoundingClientRect();c(f,0,_?"bear":"bull",_?"bear":"me",_?-1:1,f.offsetWidth*1.08,l.left+l.width/2-e.left,l.bottom-e.top,!0)}),fi.forEach((m,_)=>{n.has(_)||(he.remove(m),fi.delete(_))});let u=new Set;_e.querySelectorAll(".bw-c,.dl-c").forEach((m,_)=>{let f=!m.classList.contains("dn"),l=m.classList.contains("dl-c")?"d"+f:_+""+f,E=m.getBoundingClientRect();if(!E.height)return;u.add(l);let M=qi.get(l);M||(M=Yp(f),qi.set(l,M),he.add(M));let[v,b]=al(E.left+E.width/2-e.left,E.top+E.height/2-e.top),C=E.width*.92;M.position.set(v,b+a,-C*1.2),M.userData.a.scale.set(C,E.height,C),M.userData.w.scale.set(C*.075,E.height+C*.9,C*.075)}),qi.forEach((m,_)=>{u.has(_)||(he.remove(m),qi.delete(_))}),Oo||(qp(Re,"clouds").children.forEach(m=>{m.position.x+=m.userData.v*i,m.position.x>m.userData.w&&(m.position.x=-m.userData.w)}),Re.rotation.y+=(ul*.05+Math.sin(t*.12)*.012-Re.rotation.y)*Math.min(1,i*2.5));let d=Be.userData.L,p=new fe;Be.count=0;for(let m=d.length-1;m>=0;m--){let _=d[m];if(_.t+=i,_.t>1.5){d.splice(m,1);continue}_.vy-=760*i,_.x+=_.vx*i,_.y+=_.vy*i,_.z+=_.vz*i,p.position.set(_.x,_.y,_.z),p.rotation.set(_.r+_.t*_.w,_.t*_.w*.7,0),p.scale.setScalar(_.s*Math.min(1,(1.5-_.t)*3)),p.updateMatrix(),Be.setMatrixAt(Be.count++,p.matrix)}Be.instanceMatrix.needsUpdate=!0}var qp=(i,t)=>i.children.find(e=>e.name===t);function Al(){Gn=_e.clientWidth,sn=_e.clientHeight,ko=sn/2/Rp,il=Math.min(devicePixelRatio||1,Fp[zs],Math.sqrt(Up/(Gn*sn))),ye.setPixelRatio(il),ye.setSize(Gn,sn,!1),zn.aspect=Gn/sn,zn.near=ko*.2,zn.far=ko+sn*14,zn.updateProjectionMatrix()}function cl(i){try{localStorage.setItem("bxt-3d-level",i)}catch{}}function Kp(){if(Be&&Be.userData.L.length)return!0;for(let n of fi.values())if(n.userData.g.userData.run>.2)return!0;let i=ui(".bw-cam",_e),t=i?i.getBoundingClientRect().top:0,e=Math.abs(t-pi.y)>.3;return pi.y=t,e&&(pi.m=20),--pi.m>0}pi.y=0;pi.m=0;function pi(i){if(Gs=0,Ki||!_e||!_e.isConnected||document.hidden)return;AA();let t=i-oA;if(oA=i,!ll){if(t>600)Qs=i+300,Ji=0;else if(i>Qs){++Ji===1&&(nl=i);let s=i-nl;if(s>1e3){let r=s/(Ji-1);if(Ji=0,r>23){if(zs<3&&r<70)zs++,Al(),Qs=i+200,cl(zs);else if(r>34)return cl("off"+Date.now()),pl(!0)}}}}if(i-ks<30&&!Kp())return;let e=Math.min(.05,(i-ks)/1e3||.016);ks=i;let n=di+_e.clientWidth+"x"+_e.clientHeight+Hn();n!==rA&&(rA=n,Al(),Hp(),Qs=performance.now()+700,Ji=0),Jp(e,i/1e3),ye.render(he,zn),_e.classList.contains("is3d")||_e.classList.add("is3d")}function AA(){!Gs&&_e&&!Ki&&(Gs=requestAnimationFrame(pi))}function pl(i){Ki=!!i,cancelAnimationFrame(Gs),Gs=0,_e&&_e.classList.remove("is3d"),ye&&ye.domElement.parentNode&&ye.domElement.remove()}window.BR3D={attach(i,t){if(!Ki){if(!ye&&!Np()){Ki=!0;return}fi.forEach(e=>he.remove(e)),fi.clear(),qi.forEach(e=>he.remove(e)),qi.clear(),Be&&(Be.userData.L.length=0),_e=i,di=t,i.insertBefore(ye.domElement,i.querySelector(".bw-cam")),ks=oA=performance.now(),Qs=ks+700,Ji=0,Re&&i.classList.add("is3d"),AA()}},get on(){return!!ye&&!Ki}};var sA=document.querySelector("#brWorld .bw");sA&&window.BR3D.attach(sA,(sA.className.match(/bw-(climb|pen|duel)/)||[])[1]);})();
