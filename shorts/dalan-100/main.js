// 100-storey tower: brick walls -> steel frame -> piles -> wind -> damper -> lifts -> fire. Pure function of t. 1 unit = 1 m, ground at y=0, cut face z=0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, ss, eo, ei, back, mulberry, hash } from '/core/lib.js';
const QC=new URLSearchParams(location.search).get('cam');
const CLEAN=new URLSearchParams(location.search).has('clean');
const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const T=await (await fetch('timing.json')).json(); window.DUR=T.dur;
const L=T.lines, S=i=>L[i-1].s;
const nf=s=>s.normalize('NFC').replace(/[।?!,]/g,'');
const at=(i,q,n=0)=>{q=nf(q);const w=L[i-1].w;let m=w.filter(a=>nf(a[0])===q);if(!m[n])m=w.filter(a=>nf(a[0]).startsWith(q));if(!m[n])throw new Error(`word ${q} missing in line ${i}`);return m[n][1];};
await document.fonts.load('700 60px Ador','দালান');
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;document.body.appendChild(R.domElement);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.appendChild(cv);const g=cv.getContext('2d');
const scene=new THREE.Scene();
{const c=document.createElement('canvas');c.width=4;c.height=512;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#4fb4ea');q.addColorStop(.6,'#bfe7f8');q.addColorStop(1,'#eef8f0');x.fillStyle=q;x.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;}
const cam=new THREE.PerspectiveCamera(35,W/H,.1,6000);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9a184,1.9));
const sun=new THREE.DirectionalLight(0xfff0d8,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,flatShading:true,...o});
const mesh=(G,m,p,sh=true)=>{const o=new THREE.Mesh(G,m);o.castShadow=o.receiveShadow=sh;p&&p.add(o);return o;};
const rnd=mulberry(7);

// ---------- shared helpers
const mt=new THREE.Matrix4(),qI=new THREE.Quaternion(),q1=new THREE.Quaternion(),eu=new THREE.Euler();
const grp=()=>{const G=new THREE.Group();scene.add(G);return G;};
const box=(w,h,d,m,p,x=0,y=0,z=0,sh=true)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,p,sh);o.position.set(x,y,z);return o;};
const inst=(G,m,n,p)=>{const o=new THREE.InstancedMesh(G,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;p.add(o);return o;};
const put=(o,i,x,y,z,sx=1,sy=1,sz=1,q=qI)=>{mt.compose(V(x,y,z),q,V(Math.max(sx,1e-4),Math.max(sy,1e-4),Math.max(sz,1e-4)));o.setMatrixAt(i,mt);};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
const soilTex=(a,b)=>tex(1024,1024,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);x.fillStyle=q;x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){x.fillStyle=rnd()<.5?'rgba(40,22,8,.16)':'rgba(255,240,205,.13)';const r=1+rnd()*5;x.fillRect(rnd()*w,rnd()*h,r*1.6,r);}});
function manG(shirt,p,hat){const G=new THREE.Group(),s={flatShading:false};mesh(new THREE.CapsuleGeometry(.22,.48,4,10),M(shirt,s),G).position.y=1.05;mesh(new THREE.SphereGeometry(.16,14,10),M(0xb97b50,s),G).position.y=1.56;
 if(hat){mesh(new THREE.CylinderGeometry(.15,.15,.26,14),M(0x1b1b20,s),G).position.y=1.82;mesh(new THREE.CylinderGeometry(.25,.25,.03,16),M(0x1b1b20,s),G).position.y=1.7;}else mesh(new THREE.SphereGeometry(.17,14,8,0,6.3,0,1.4),M(0x1f1f24,s),G).position.y=1.6;
 G.lg=[];for(const x of [-.1,.1]){const l=new THREE.Group();l.position.set(x,.76,0);mesh(new THREE.CylinderGeometry(.08,.07,.75,8),M(0x39404d,s),l).position.y=-.38;G.add(l);G.lg.push(l);}
 G.ar=[];for(const x of [-.27,.27]){const l=new THREE.Group();l.position.set(x,1.35,0);mesh(new THREE.CylinderGeometry(.06,.05,.6,8),M(shirt,s),l).position.y=-.28;G.add(l);G.ar.push(l);}
 G.walk=(t,k=1)=>{G.lg[0].rotation.x=Math.sin(t*9)*.55*k;G.lg[1].rotation.x=-Math.sin(t*9)*.55*k;G.ar[0].rotation.x=-Math.sin(t*9)*.5*k;G.ar[1].rotation.x=Math.sin(t*9)*.5*k;};p.add(G);return G;}

// ---------- world: ground + city
const world=grp();
const gM=M(0x86b65c,{roughness:1});
const lawn=mesh(new THREE.PlaneGeometry(5000,5000).rotateX(-Math.PI/2),gM,world);lawn.castShadow=false;
const NC=260,city=inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.MeshStandardMaterial({map:tex(128,128,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,128,128);x.fillStyle='#8fb0c4';for(let r=0;r<8;r++)for(let c=0;c<6;c++)x.fillRect(6+c*21,6+r*16,12,9);}),roughness:.9}),NC,world);
{const col=new THREE.Color(),cs=[0xe8dccb,0xd9c3a5,0xcfd8dc,0xe6b89c,0xbfd0c8];for(let i=0;i<NC;i++){const a=rnd()*6.283,r=170+rnd()*900,w=22+rnd()*26;if(Math.sin(a)*r*.8-120>-60){put(city,i,0,-50,0,0,0,0);city.setColorAt(i,col.set(cs[0]));continue;}put(city,i,Math.cos(a)*r,0,Math.sin(a)*r*.8-120-(Math.sin(a)>0?-0:0),w,18+rnd()*(r>450?90:45),w);city.setColorAt(i,col.set(cs[i%5]));}}
const near=grp();{const tr=[],cr=[];for(let i=0;i<70;i++){const a=rnd()*6.283,r=34+rnd()*90,x=Math.cos(a)*r,z=Math.sin(a)*r-10;if(z>8&&Math.abs(x)<40)continue;const h=4+rnd()*3;tr.push(new THREE.CylinderGeometry(.25,.35,h,5).translate(x,h/2,z));cr.push(new THREE.IcosahedronGeometry(2.4+rnd()*1.4,0).translate(x,h+1.2,z));}mesh(mergeGeometries(tr),M(0x7a5a3a),near);mesh(mergeGeometries(cr),M(0x4a9440),near);}

// ---------- A: brick building, 20 m wide, 3.5 m floors
const FH=3.5,brickT=tex(1024,256,(x,w,h)=>{x.fillStyle='#b4553a';x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=-1;c<32;c++){x.fillStyle=['#a84b32','#bd5f42','#b1523a','#c46c4d'][(rnd()*4)|0];x.fillRect(c*32+(r%2)*16+1,r*16+1,30,14);}for(let i=0;i<6;i++){const X=40+i*165;x.fillStyle='#ecdcc0';x.fillRect(X-8,60,106,136);x.fillStyle='#31556b';x.fillRect(X,68,90,120);x.fillStyle='#ecdcc0';x.fillRect(X+42,68,6,120);x.fillRect(X,124,90,6);}x.fillStyle='#d9b894';x.fillRect(0,0,w,12);});
const A=grp(),brickM=new THREE.MeshStandardMaterial({map:brickT,roughness:.95}),roofM=M(0xcbb79b);
const flo=[...Array(40)].map((_,i)=>{const o=mesh(new THREE.BoxGeometry(20,FH-.04,20),[brickM,brickM,roofM,roofM,brickM,brickM],A);o.position.set(0,FH*(i+.5),-10);return o;});

// ---------- B: cut section, walls thicken with height
const B=grp(),NB=112,bw=inst(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0xffffff,map:tex(256,128,(x,w,h)=>{x.fillStyle='#d9a58c';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<8;c++){x.fillStyle=['#a84b32','#bd5f42','#b1523a','#c46c4d'][(rnd()*4)|0];x.fillRect(c*32+(r%2)*16+1,r*16+1,30,14);}}),roughness:.95}),NB*2,B),bs=inst(new THREE.BoxGeometry(1,1,1),M(0xe7d6b8),NB,B),bb=inst(new THREE.BoxGeometry(1,1,1),M(0xf0e3c8,{roughness:1}),NB,B);
const bwin=inst(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0x9fd3ea}),NB*3,B);
const manB=manG(0x2f7fe0,B);
const table=new THREE.Group();B.add(table);box(1.7,.1,.9,M(0x7a4e2c),table,0,.85);for(const x of [-.7,.7])box(.1,.85,.7,M(0x7a4e2c),table,x,.42);

// ---------- C: steel frame + glass
const C=grp(),NF=34,cg=[-9.5,-3.2,3.2,9.5],stM=M(0xc8452f,{metalness:.25,roughness:.5});
const col=inst(new THREE.BoxGeometry(.7,1,.7),stM,16,C),bmx=inst(new THREE.BoxGeometry(19.6,.45,.4),stM,NF*4,C),bmz=inst(new THREE.BoxGeometry(.4,.45,19.6),stM,NF*4,C),dk=inst(new THREE.BoxGeometry(19,.16,19),M(0xd7dde0),NF,C);
const glM=new THREE.MeshStandardMaterial({color:0x58b7dc,roughness:.12,metalness:.35,transparent:true,opacity:.78}),gl=inst(new THREE.BoxGeometry(6.35,FH-.3,.14),glM,NF*12,C);
const NL=96,load=inst(new THREE.SphereGeometry(.62,10,8),new THREE.MeshBasicMaterial({color:0xffd92e}),NL,C);load.castShadow=false;

// ---------- D: soft soil, sinking brick building
const D=grp();{const sd=M(0x6f4d30,{roughness:1});const b=box(400,60,120,[sd,sd,gM,sd,new THREE.MeshStandardMaterial({map:soilTex('#7b5638','#4f3826'),roughness:1}),sd],D,0,-30,-60);b.castShadow=false;}
const raft=box(23,1.6,.5,M(0xb9bcbe),D,0,-.8,.1);
const DB=new THREE.Group();D.add(DB);for(let i=0;i<16;i++)mesh(new THREE.BoxGeometry(20,FH-.04,20),[brickM,brickM,roofM,roofM,brickM,brickM],DB).position.set(0,FH*(i+.5),-10.2);
const door=box(3,2.9,.3,M(0x4b2d1b),DB,3.5,1.45,-.1);box(3.6,.3,.5,M(0xecdcc0),DB,3.5,3.0,-.05);
const stake=box(.18,3.2,.18,M(0xffffff),D,11.6,1.6,.3);const bubbles=inst(new THREE.IcosahedronGeometry(.28,0),M(0x5d4029),40,D);

// ---------- E: Taipei-like tower (508 m), notched plan, bends with sway
const poly=n=>{const p=[];const a=1,s=n;for(const [cx,cz,o] of [[1,1,0],[-1,1,1],[-1,-1,0],[1,-1,1]]){const c=s>0?[[a,a-2*s],[a-s,a-2*s],[a-s,a-s],[a-2*s,a-s],[a-2*s,a]]:[[a,a]];(o?c.slice().reverse():c).forEach(([x,z])=>p.push([cx*x,cz*z]));}return p;};
function prism(P,w0,w1,h,fl){const v=[],u=[],n=P.length;let U=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(a[0]-b[0],a[1]-b[1])*w0/2,A0=[a[0]*w0/2,0,a[1]*w0/2],B0=[b[0]*w0/2,0,b[1]*w0/2],A1=[a[0]*w1/2,h,a[1]*w1/2],B1=[b[0]*w1/2,h,b[1]*w1/2];v.push(...B0,...A0,...A1,...B0,...A1,...B1);const u0=U/8,u1=(U+l)/8;u.push(u1,0,u0,0,u0,fl,u1,0,u0,fl,u1,fl);U+=l;}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.computeVertexNormals();return G;}
const capG=(P,w)=>{const s=new THREE.Shape(P.map(([x,z])=>new THREE.Vector2(x*w/2,-z*w/2)));return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2);};
const glassT=tex(128,128,(x)=>{x.fillStyle='#3fa79c';x.fillRect(0,0,128,128);x.fillStyle='#2b7f7b';x.fillRect(0,0,128,34);x.fillStyle='#8fdccb';x.fillRect(0,34,128,8);x.fillStyle='rgba(20,70,72,.6)';for(let i=0;i<4;i++)x.fillRect(i*32,0,5,128);});
const twM=()=>new THREE.MeshStandardMaterial({map:glassT,roughness:.35,metalness:.15,side:THREE.DoubleSide,transparent:true});
const PN=poly(.09);
function tower(){const G=new THREE.Group();G.seg=[];const add=(y,h,w0,w1,m,cap=0x2f8f86)=>{const g0=new THREE.Group();mesh(prism(PN,w0,w1,h,h/4.2),m,g0);const cm=M(cap,{transparent:true});const c=mesh(capG(PN,w1),cm,g0);c.position.y=h;const e=mesh(prism(PN,w1+1.6,w1+1.6,1.8,1),M(0xd7e6dc,{side:THREE.DoubleSide,transparent:true}),g0);e.position.y=h-1.8;const e2=mesh(capG(PN,w1+1.6),cm,g0);e2.position.y=h;g0.y=y;g0.mats=[m,cm,e.material];G.add(g0);G.seg.push(g0);return g0;};
 add(0,112,66,50,twM());for(let i=0;i<8;i++)add(112+i*33.6,33.6,43,52,twM());add(380.8,28,32,32,twM());add(408.8,22,24,20,twM());
 const sp=new THREE.Group();mesh(new THREE.CylinderGeometry(.8,4.5,77,10),M(0xc9d3d6,{flatShading:false}),sp).position.y=38;sp.y=430.8;sp.mats=[];G.add(sp);G.seg.push(sp);
 G.sway=a=>G.seg.forEach(s=>{const k=s.y/508;s.position.set(a*k*k,s.y,0);s.rotation.z=-a*2*k/508;});G.sway(0);return G;}
const E=grp(),TW=tower();E.add(TW);
const deck=box(74,5,74,M(0xb9bcbe),E,0,-2.5,0);
const E2=new THREE.Group();E.add(E2);
{const sd=M(0x7a5636,{roughness:1}),st=new THREE.MeshStandardMaterial({map:soilTex('#94683f','#6a4a30'),roughness:1});const a=box(1400,52,600,[sd,sd,gM,sd,st,sd],E2,0,-26.1,-338);a.castShadow=false;for(const s of [-1,1])box(660,52,84,[st,st,gM,sd,st,sd],E2,s*369,-26.1,3.9).castShadow=false;
 const rk=new THREE.MeshStandardMaterial({map:soilTex('#7f8b96','#56616c'),roughness:1});box(1400,80,684,rk,E2,0,-92,-296).castShadow=false;}
const NP=380,pil=inst(new THREE.CylinderGeometry(.85,.85,1,10),M(0xf0ede4,{flatShading:false}),NP,E2);

// ---------- F: plan view of one tower slab, corners notch
const Fg=grp();const slabM=[M(0x3fa79c),M(0x2f8f86)];
const cross=new THREE.Group();Fg.add(cross);box(60,12,40,slabM[0],cross,0,6,0);box(40,12,60,slabM[0],cross,0,6,0);box(50,12,50,slabM[0],cross,0,6,0);
box(46,.6,46,M(0x8fdccb),cross,0,12.2,0);box(20,2,20,M(0xe8f4ee),cross,0,12.8,0);
const chips=[];for(const sx of [-1,1])for(const sz of [-1,1])for(const [x,z] of [[27.5,27.5],[27.5,22.5],[22.5,27.5]]){const o=box(5,12,5,slabM[0],Fg,sx*x,6,sz*z);o.o=[sx*x,sz*z,sx,sz];chips.push(o);}
const sea=mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),M(0x24485e,{roughness:1}),Fg);sea.position.y=-.1;

// ---------- H: damper room (cut)
const Hg=grp(),HR=new THREE.Group();Hg.add(HR);
{const s=M(0x5a6b78),fl=M(0xd3dce0);for(const x of [-15,-9,9,15])for(const z of [-9,9])if(!(Math.abs(x)===9&&z===9))box(.9,24,.9,s,HR,x,12,z);for(let i=0;i<=5;i++){const y=i*4.6;if(i===0||i===5)box(32,.5,20,fl,HR,0,y,0);else{for(const x of [-12.3,12.3])box(7.4,.4,20,fl,HR,x,y,0);box(18,.4,4,fl,HR,0,y,-8);}}
 const gw=new THREE.MeshStandardMaterial({color:0x7cc9dc,transparent:true,opacity:.35,side:THREE.DoubleSide});box(32,23,.2,gw,HR,0,11.5,-10,false);box(.2,23,20,gw,HR,-16,11.5,0,false);box(.2,23,20,gw,HR,16,11.5,0,false);}
const ball=new THREE.Group();HR.add(ball);{const go=M(0xf2b632,{metalness:.35,roughness:.35,flatShading:false}),R0=2.75;for(let i=0;i<13;i++){const y=lerp(-R0*.94,R0*.94,i/12),r=Math.sqrt(R0*R0-y*y)+.05;const d=mesh(new THREE.CylinderGeometry(r,r,.40,40),go,ball);d.position.y=y;}for(const x of [-1.7,1.7])for(const z of [-1.7,1.7])for(const dx of [-.15,.15])mesh(new THREE.CylinderGeometry(.06,.06,15.6,6),M(0x2e3942),ball).position.set(x+dx,7.9,z);}
const mH=[manG(0xe2452f,HR),manG(0x2f7fe0,HR)];mH[0].position.set(-11,4.8,6);mH[1].position.set(11.5,4.8,6.5);

// ---------- I1: modern lift shaft
const I1=grp();{const w=M(0x8996a0,{roughness:1});box(9,400,.4,w,I1,0,150,-1.9);for(const s of [-1,1])box(.4,400,4,M(0x74818b,{roughness:1}),I1,s*3.6,150,0);
 for(let i=-10;i<60;i++){box(6.8,.3,.3,M(0xffcf2e),I1,0,i*4,-1.6,false);box(1.9,2.5,.1,M(0xcfd9de),I1,0,i*4+1.45,-1.66,false);}
 for(const s of [-1,1])box(.22,400,.3,M(0xe6ebee,{metalness:.5,roughness:.3}),I1,s*1.75,150,-.2);}
const cab=new THREE.Group();I1.add(cab);{const f=M(0xe04b32),gls=new THREE.MeshStandardMaterial({color:0xbfe9f5,transparent:true,opacity:.28});box(2.7,.2,2.2,f,cab,0,0,0);box(2.7,.25,2.2,f,cab,0,2.7,0);for(const x of [-1.28,1.28])for(const z of [-1,1])box(.14,2.6,.14,f,cab,x,1.35,z);box(2.5,2.5,.05,gls,cab,0,1.35,-1,false);box(1.1,.35,.3,M(0x39434c),cab,0,3,0);}
const cm=manG(0x2f7fe0,cab);cm.position.set(0,.1,0);
const wed=[-1,1].map(s=>{const o=box(.3,.8,.5,M(0xffcf2e),cab,s*1.47,.1,-.2);o.s=s;return o;});
const ropes=[-.24,-.08,.08,.24].map(x=>{const o=mesh(new THREE.CylinderGeometry(.045,.045,1,8),M(0x2b3138,{flatShading:false}),I1);o.x=x;return o;}),tails=[-.24,-.08,.08,.24].map((x,i)=>{const o=mesh(new THREE.CylinderGeometry(.045,.045,1.1,8),M(0x2b3138),cab);o.position.set(x*1.5,3.6,0);o.rotation.z=-x*3;return o;});
const NS=90,spk=inst(new THREE.SphereGeometry(.05,6,5),new THREE.MeshBasicMaterial({color:0xffe27a}),NS,I1);spk.castShadow=false;

// ---------- I2: Otis, 1854
const I2=grp();{const w=M(0x8a5a34),w2=M(0xa9713f);box(60,.4,40,M(0xc9a67a,{roughness:1}),I2,0,-.2,-6).castShadow=false;box(60,30,.4,M(0xe9d9b8,{roughness:1}),I2,0,15,-14).castShadow=false;
 for(let i=-6;i<=6;i++){box(.5,30,.6,M(0x6f8f86),I2,i*4.4,15,-13.5);const a=mesh(new THREE.TorusGeometry(2,.18,8,20,Math.PI),M(0x6f8f86),I2);a.position.set(i*4.4+2.2,11,-13.4);}
 for(const s of [-1,1]){box(.45,11,.45,w,I2,s*2.6,5.5,0);for(let i=0;i<20;i++)box(.22,.2,.3,M(0x4a4f55),I2,s*2.3,.6+i*.5,0);}box(6.4,.5,.7,w,I2,0,11,0);}
const plat=new THREE.Group();I2.add(plat);box(4.2,.3,2.6,M(0xa9713f),plat);for(const s of [-1,1])box(.25,3,.25,M(0xa9713f),plat,s*1.9,1.5,0);box(4.05,.25,.3,M(0xa9713f),plat,0,3,0);
const otis=manG(0x2a2d36,plat,true);otis.position.set(0,.15,.2);const crate=box(.8,.8,.8,M(0xc99a5b),plat,-1.2,.55,-.2);
const oR=mesh(new THREE.CylinderGeometry(.07,.07,1,8),M(0xd9c08a),I2),oT=mesh(new THREE.CylinderGeometry(.07,.07,1.1,8),M(0xd9c08a),plat);oT.position.set(.1,3.6,0);
const axM=manG(0x9c3b2c,I2);axM.position.set(1.5,11.25,0);axM.rotation.y=-Math.PI/2;const axe=new THREE.Group();axM.ar[1].add(axe);axe.position.y=-.55;{const h=box(.06,.06,1,M(0x7a4e2c),axe,0,0,.4);box(.06,.36,.22,M(0xd5dde2),axe,0,-.1,.85);}
const crowd=[...Array(13)].map((_,i)=>{const m=manG([0x5a6e8a,0x7a4a4a,0x4d6b52,0x8a7048][i%4],I2,i%3>0);m.position.set((i-6)*1.35+(hash(i)-.5)*.5,0,5.2+hash(i+9)*2.4);m.rotation.y=Math.PI;return m;});

// ---------- J: rope limit + transfer
const J1=grp();{const f=M(0x4b7c93,{transparent:true,opacity:.5});for(const x of [-34,34])for(const z of [-30])box(3,600,3,f,J1,x,300,z);for(let i=0;i<=30;i++)box(70,1.4,3,f,J1,0,i*20,-30);box(74,16,40,M(0x39434c),J1,0,608,-10);const wh=mesh(new THREE.CylinderGeometry(13,13,6,32).rotateX(Math.PI/2),M(0xffcf2e,{flatShading:false}),J1);wh.position.set(0,612,14);J1.wh=wh;for(let i=0;i<4;i++){const b=box(3,24,7,M(0x39434c),wh);b.rotation.z=i*Math.PI/4;}}
const jr=mesh(new THREE.CylinderGeometry(1,1,1,16),M(0x30383f,{flatShading:false}),J1),jc=box(22,26,18,M(0xe04b32),J1);box(14,16,1,M(0xbfe9f5),jc,0,0,9.2,false);
const J2=grp();const jm=manG(0x2f7fe0,J2);jm.scale.setScalar(2.2);
{const f=M(0xd7dde0),s=M(0x5a6b78);for(let i=0;i<=16;i++)box(30,.5,10,i===8?M(0xffcf2e):f,J2,0,i*5,-3);for(const x of [-15,-1,1,15])box(.6,80,.6,s,J2,x,40,-7.5);for(const [x,y] of [[-9,20],[9,60]])box(6.6,39.4,.4,M(0x7d8a94),J2,x,y,-7.8);box(30,80,.3,M(0xbfe0ea),J2,0,40,-8.2);}
const c1=box(5.2,4.6,4,new THREE.MeshStandardMaterial({color:0xe04b32,transparent:true,opacity:.6}),J2,-9,2.5,1.4),c2=box(5.2,4.6,4,new THREE.MeshStandardMaterial({color:0x37b46a,transparent:true,opacity:.6}),J2,9,42.7,1.4);
const jl=[c1,c2].map((c,i)=>{const o=mesh(new THREE.CylinderGeometry(.16,.16,1,8),M(0x222a30),J2);o.position.set(i?9:-9,0,1.4);return o;});

// ---------- K: fire floor + pressurised stair
const K=grp();{const f=M(0xd7dde0),w=M(0xf0e3c8,{roughness:1});for(let i=0;i<=4;i++)box(11,.35,7,f,K,-3.5,i*4,-1);box(17.4,17,.3,w,K,-.4,8,-4.6);box(.4,16,7,M(0x9aa8b2),K,-9,8,-1);box(.4,16,7,M(0x9aa8b2),K,8.2,8,-1);box(6,17,.32,M(0xbfe3ef),K,5.1,8,-4.5);
 for(let i=0;i<4;i++){box(.4,1.3,7,M(0x9aa8b2),K,2.1,i*4+3.2,-1);for(let j=0;j<8;j++){box(.55,.25,1.7,M(0x5a6b78),K,3+j*.55,i*4+.25+j*.25,.6);box(.55,.25,1.7,M(0x5a6b78),K,6.85-j*.55,i*4+2.25+j*.25,-1.6);}box(1,.25,4,M(0x5a6b78),K,7.5,i*4+2.1,-.5);}}
const kd=box(.18,2.4,2,M(0xe04b32),K,2.1,5.4,.6);
const NFl=44,fla=inst(new THREE.ConeGeometry(.55,1.7,7),new THREE.MeshBasicMaterial({color:0xffffff}),NFl,K);fla.castShadow=false;{const c=new THREE.Color();for(let i=0;i<NFl;i++)fla.setColorAt(i,c.set([0xff5a1f,0xff8a1f,0xffc21a][i%3]));}
const NSm=150,smo=inst(new THREE.IcosahedronGeometry(.62,1),new THREE.MeshStandardMaterial({color:0x4a4a50,transparent:true,opacity:.5,roughness:1}),NSm,K);smo.castShadow=false;
const km=[0x2f7fe0,0x37b46a,0xe2a52f].map(c=>manG(c,K));

// ---------- anchors + shots: [t0,t1,set,posA,targetA,posB,targetB,flag]
const a2p=at(2,'প্রায়'),a2u=at(2,'আরও'),a2n=at(2,'নিচতলায়'),a3s=at(3,'দাঁড়'),a3e=at(3,'এখন'),a3g=at(3,'কাচের'),a4s=at(4,'শিকাগোর'),a4b=at(4,'বসে'),a5n=at(5,'নামুন'),a5t=at(5,'তাইওয়ানের'),a5p=at(5,'তিনশ'),a5r=at(5,'মাটির'),a6g=at(6,'দালানের'),a6t=at(6,'তালে'),a7g=at(7,'ঘূর্ণির'),a8c=at(8,'চূড়ার'),a8d=at(8,'দালান'),a9l=at(9,'লিফটে'),a9r=at(9,'দড়ি'),a9o=at(9,'আঠারোশ'),a9k=at(9,'কাটিয়েছিলেন'),a9m=at(9,'আজও'),a9b=at(9,'ব্রেক'),a10t=at(10,'তাই'),a11l=at(11,'তখন'),a11s=at(11,'তাই'),a12y=at(12,'দুই'),a12a=at(12,'আর'),a12s=at(12,'শক্ত');
const shots=[
 [0,at(1,'এভাবে'),'A',[17,5,30],[0,5,-8],[26,22,42],[0,17,-10]],
 [at(1,'এভাবে'),S(2),'A',[26,22,42],[0,17,-10],[34,70,112],[0,46,-10]],
 [S(2),a2p,'B',[14,26,118],[0,27,0],[6,20,92],[0,22,0]],
 [a2p,a2u,'B',[-3,3.4,27],[-5.4,3,-2],[-4.6,2.8,21],[-6.6,2.4,-2]],
 [a2u,a2n,'B',[4,3.2,28],[0,3,-2],[30,60,400],[0,120,0]],
 [a2n,S(3),'B',[2,2.8,27],[0,2.4,-2],[0,2.4,21],[0,2.2,-2]],
 [S(3),a3e,'C',[30,24,72],[0,26,-10],[46,46,112],[0,50,-10]],
 [a3e,a3g,'C',[24,9,27],[0,7,-8],[17,6,24],[0,7,-8]],
 [a3g,S(4),'C',[-30,40,64],[0,46,-10],[-54,70,142],[0,60,-10]],
 [S(4),a4s,'D',[20,18,88],[0,20,0],[14,6,54],[0,8,0]],
 [a4s,S(5),'D',[13,3.4,24],[7,1.4,0],[14.5,2.6,17],[9.2,1.0,0]],
 [S(5),a5t,'E',[80,60,330],[0,60,0],[30,-30,240],[0,-30,0]],
 [a5t,a5p,'E',[210,70,760],[0,235,0],[120,50,820],[0,225,0]],
 [a5p,a5r,'E',[60,-6,205],[0,-24,0],[40,-22,178],[0,-32,0]],
 [a5r,S(6),'E',[34,-22,110],[0,-36,0],[24,-44,86],[0,-51,8]],
 [S(6),a6g,'E',[-190,90,760],[0,250,0],[-150,120,720],[0,250,0],'storm'],
 [a6g,a6t,'F',[0,330,-40],[0,0,-40],[0,310,-40],[0,0,-40],'top'],
 [a6t,S(7),'E',[60,60,800],[0,250,0],[40,70,770],[0,250,0],'storm'],
 [S(7),a7g,'F',[92,120,130],[0,0,0],[60,150,110],[0,0,-4]],
 [a7g,S(8),'F',[0,310,-40],[0,0,-40],[0,300,-40],[0,0,-40],'top'],
 [S(8),a8c,'E',[-60,180,640],[0,330,0],[-40,240,560],[0,340,0],'storm'],
 [a8c,a8d,'H',[10,16,62],[0,11,0],[4,11,42],[0,9.5,0]],
 [a8d,S(9),'H',[0,11,50],[0,11,0],[0,10.5,46],[0,10.5,0]],
 [S(9),a9l,'E',[70,8,190],[0,110,0],[50,20,250],[0,260,0]],
 [a9l,a9r,'I1',[2.4,2.2,9.5],[0,1.9,0],[1.6,2.6,8.6],[0,2,0],'cab'],
 [a9r,a9o,'I1',[2.6,7,7.5],[0,3.8,0],[1.8,5.6,5],[0,4,0],'cab'],
 [a9o,at(9,'নিজের'),'I2',[9,6,19],[0,5.2,0],[5,6,16],[0,5.6,0]],
 [at(9,'নিজের'),a9k+.12,'I2',[4,12.8,8],[.6,11.6,0],[3,12.4,6.6],[.5,11.4,0]],
 [a9k+.12,a9m,'I2',[3,6.4,12.5],[0,6,0],[2,6,10.5],[0,6,0]],
 [a9m,a9b,'I1',[2.8,5,9.5],[0,2.6,0],[2.2,4,9],[0,2.4,0],'cab'],
 [a9b,S(10),'I1',[4.2,1.2,5.2],[.9,.7,0],[3.4,.9,3.8],[1.2,.4,0],'cab'],
 [S(10),a10t,'J1',[160,380,1130],[0,330,0],[120,340,1080],[0,320,0]],
 [a10t,S(11),'J2',[14,42,152],[0,40,0],[8,44,138],[0,41,0]],
 [S(11),a11l,'K',[-5,6.5,14],[-4.6,5.8,-1],[-4,6.4,12],[-4.4,5.8,-1]],
 [a11l,a11s,'K',[3,9,34],[-.4,7.6,0],[2.4,8.4,31],[-.4,7.4,0]],
 [a11s,S(12),'K',[3.6,6.8,20],[1.4,6,0],[2.6,6.4,17],[1.5,5.8,0]],
 [S(12),a12y,'E',[260,60,820],[0,240,0],[150,120,830],[0,240,0]],
 [a12y,a12a,'E',[50,430,150],[0,384,0],[30,410,120],[0,388,0],'storm'],
 [a12a,a12s,'E',[-150,150,840],[0,240,0],[-90,130,830],[0,240,0]],
 [a12s,T.dur+1,'E',[-90,130,830],[0,240,0],[80,60,790],[0,235,0]]];
const sets={A,B,C,D,E,F:Fg,H:Hg,I1,I2,J1,J2,K};
const inS=(t,a,b)=>t>=a&&t<b;

// ---------- 2D helpers
const proj=p=>{const v=p.clone().project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H];};
const F=sz=>`700 ${sz}px Ador,"Baloo Da 2","Nirmala UI",sans-serif`;
function txt(s,x,y,sz,fill='#fff',sw=.2,stroke='#10202c',al='center'){g.font=F(sz);g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(sw){g.strokeStyle=stroke;g.lineWidth=sz*sw;g.strokeText(s,x,y);}g.fillStyle=fill;g.fillText(s,x,y);}
function pill(s,x,y,k,bg='#ffcf2e',fg='#16222c',sz=62){if(k<=0)return;k=back(k);g.font=F(sz);const w=g.measureText(s).width+sz*1.1,h=sz*1.6;x=clamp(x,w/2+30,W-w/2-30);g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='rgba(0,20,35,.28)';g.beginPath();g.roundRect(-w/2+5,-h/2+9,w,h,h*.3);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.3);g.fill();txt(s,0,sz*.06,sz,fg,0);g.restore();}
function dim(a,b,k,col='#fff'){if(k<=0)return;const p=proj(a),q0=proj(b),q=[lerp(p[0],q0[0],k),lerp(p[1],q0[1],k)],an=Math.atan2(q0[1]-p[1],q0[0]-p[0]);for(const [c,w] of [['#10202c',16],[col,8]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...p);g.lineTo(...q);for(const e of [p,q]){g.moveTo(e[0]-Math.sin(an)*22,e[1]+Math.cos(an)*22);g.lineTo(e[0]+Math.sin(an)*22,e[1]-Math.cos(an)*22);}g.stroke();}}
function arrow(x,y,dx,dy,k,col,w=26){if(k<=0)return;const n=Math.max(w*1.6,Math.hypot(dx,dy)*eo(k));g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.globalAlpha=clamp(k*2);g.beginPath();g.moveTo(0,-w/2);g.lineTo(n-w,-w/2);g.lineTo(n-w,-w*1.15);g.lineTo(n+w*.6,0);g.lineTo(n-w,w*1.15);g.lineTo(n-w,w/2);g.lineTo(0,w/2);g.closePath();g.lineJoin='round';g.strokeStyle='#10202c';g.lineWidth=12;g.stroke();g.fillStyle=col;g.fill();g.restore();}
const CH=[];for(const l of L){let c=[];l.w.forEach((w,i)=>{c.push(w);const len=c.reduce((a,b)=>a+b[0].length,0);if(c.length===3||len>13||/[।?!,]$/.test(w[0])||i===l.w.length-1){CH.push(c);c=[];}});}
function caption(t){const i=CH.findIndex((c,k)=>t>=c[0][1]-.03&&t<(CH[k+1]?CH[k+1][0][1]-.03:T.dur));if(i<0)return;const c=CH[i];if(t>c[c.length-1][2]+.7)return;const sz=88,sp=24;g.font=F(sz);const ws=c.map(w=>g.measureText(w[0]).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(c.length-1),f=Math.min(1,960/tot),k=.9+.1*back(seg(t,c[0][1]-.03,c[0][1]+.12));g.save();g.translate(W/2,1440);g.scale(f*k,f*k);let x=-tot/2;c.forEach((w,j)=>{const on=t>=w[1]-.03&&(j===c.length-1||t<c[j+1][1]-.03);txt(w[0],x+ws[j]/2,0,sz,on?'#ffd92e':'#fff',.24);x+=ws[j]+sp;});g.restore();}
const piv=new THREE.Group();HR.add(piv);piv.position.y=23;piv.add(ball);ball.position.y=-15.6;
const tb=ball.clone();TW.seg[9].add(tb);tb.position.y=9;
const dayBg=scene.background,stBg=tex(4,512,(x)=>{const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#2c4256');q.addColorStop(.6,'#5d7a8c');q.addColorStop(1,'#8fa3a9');x.fillStyle=q;x.fillRect(0,0,4,512);});
const hemi=scene.children.find(o=>o.isHemisphereLight);
const bump=(x,m=1)=>x<0?0:Math.min(1,x/m);
const red=new THREE.Color(0xff3b1f),dkc=new THREE.Color(0x30383f);
function rain(t,k){g.strokeStyle=`rgba(215,235,248,${.42*k})`;g.lineWidth=3;g.beginPath();for(let i=0;i<150;i++){const x=hash(i)*1400-100,y=((hash(i+500)*2100+t*2600*(.8+.4*hash(i+90)))%2100)-90;g.moveTo(x,y);g.lineTo(x-22,y+70);}g.stroke();}
const VT=at(6,'ডানে'),VV=34;
function wind(t,amp){const pr=(x,z)=>proj(V(x,12,z));g.lineCap='round';
 for(let i=0;i<30;i++){const x0=(i-14.5)*5.2,ph=hash(i+3)*260,z1=90-((t*95+ph)%260);g.strokeStyle='rgba(235,248,255,.55)';g.lineWidth=5;g.beginPath();for(let k=0;k<=12;k++){const z=z1+k*2.6,f=Math.exp(-Math.pow((z+8)/42,2)),w=z<-30?Math.sin(z*.09+t*3.1)*9*amp*Math.exp(-Math.pow(x0/40,2)):0,x=x0+Math.sign(x0)*Math.max(0,38-Math.abs(x0)*.45)*f+w;const p=pr(x,z);k?g.lineTo(...p):g.moveTo(...p);}g.stroke();}
 for(let n=-8;n<9;n++){const a=t-(VT+n);if(a<0||a>4.6)continue;const s=n%2?-1:1,z=-36-VV*a,x=s*25,r=(9+7*Math.min(1,a))*amp*back(seg(a,0,.4)),p=pr(x,z),q=pr(x+r,z),R0=Math.abs(q[0]-p[0]);if(R0<3)continue;for(const [c,w] of [['#10303f',17],[s>0?'#ffd92e':'#5ce0ff',9]]){g.strokeStyle=c;g.lineWidth=w*Math.sqrt(amp);g.beginPath();for(let k=0;k<=44;k++){const th=k/44*13+t*6,rr=R0*k/44,X=p[0]+Math.cos(th)*rr*s,Y=p[1]+Math.sin(th)*rr;k?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();}}}
const BALL=+(new URLSearchParams(location.search).get('ball')||1); // cover only: bigger ball
window.render=t=>{
 const sh=shots.find(s=>inS(t,s[0],s[1]))||shots[shots.length-1],k=ss(seg(t,sh[0],sh[1])),SET=sh[2],flag=sh[7];
 const Pa=V(...sh[3]).lerp(V(...sh[5]),k),Pb=V(...sh[4]).lerp(V(...sh[6]),k);
 // lift cab motion
 const sn=at(9,'ছিঁড়লে',1),b0=sn+1.4,b1=at(9,'কামড়ে');let cy=10+(t-a9l)*6;
 if(t>=a9r)cy=10+(a9r-a9l)*6+(t-a9r)*1.2;
 if(t>=a9m){cy=60+Math.min(t,sn)*2.6-a9m*2.6;if(t>sn){const d=Math.min(t,b0)-sn;cy-=4*d*d;if(t>b0){const T1=b1-b0,q=Math.min(t-b0,T1),v=11.2;cy-=v*q-v*q*q/(2*T1);}}}
 if(flag==='cab'){Pa.y+=cy;Pb.y+=cy;const j=t>b0&&t<b1+.3?.05:0;Pa.x+=Math.sin(t*70)*j;Pa.y+=Math.cos(t*83)*j;}
 if(QC){const c=QC.split(',').map(Number);Pa.set(c[0],c[1],c[2]);Pb.set(c[3],c[4],c[5]);}
 cam.up.set(0,flag==='top'?0:1,flag==='top'?-1:0);cam.position.copy(Pa);cam.lookAt(Pb);cam.updateMatrixWorld();
 const storm=flag==='storm'||SET==='H'||SET==='F'&&flag==='top';
 scene.background=storm?stBg:dayBg;hemi.intensity=storm?1.35:1.9;sun.intensity=storm?1.3:2.4;
 const dist=Pa.distanceTo(Pb),sc=clamp(dist*.62,9,420);sun.target.position.copy(Pb);sun.position.copy(Pb).add(V(.65,1.05,.85).normalize().multiplyScalar(sc*3));Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc,near:.1,far:sc*7});sun.shadow.camera.updateProjectionMatrix();
 for(const n in sets)sets[n].visible=n===SET;
 const under=SET==='E'&&(inS(t,S(5),a5t)||inS(t,a5p,S(6)));
 world.visible=['A','B','C','D','E'].includes(SET);lawn.visible=world.visible&&!under&&SET!=='D';city.visible=world.visible&&SET!=='B';near.visible=SET==='A'||SET==='C';

 if(SET==='A'){const n=t<at(1,'তলা')?ss(seg(t,.0,at(1,'তলার')))*5+2:lerp(7,38,Math.pow(seg(t,at(1,'তলার'),S(2)),1.25)+0);flo.forEach((o,i)=>{const q=clamp((n-i)/1.5);o.visible=q>0;o.position.y=FH*(i+.5)+(1-eo(q))*9;o.scale.set(1,1,1);o.rotation.y=0;o.position.x=n>22?Math.sin(t*5)*.0016*i*i*seg(n,22,38):0;});}

 if(SET==='B'){const g0=t<a2u?16*ss(seg(t,S(2)-.6,a2p-.9)):lerp(16,107,ss(seg(t,a2u,at(2,'ঘর')+.2)));const N=g0,hw=10;let wi=0;
  for(let i=0;i<NB;i++){const q=clamp(N-i),y=FH*i,th=Math.min(hw,.46+Math.max(0,N-1-i)*.0893);const h=FH*q;for(const s of [-1,1])put(bw,i*2+(s>0?1:0),s*(hw-th/2),y+h/2,-3,q?th:0,h,6);put(bs,i,0,y+h,-3,q?20.3:0,.28,6.1);put(bb,i,0,y+h/2,-6,q?19.8:0,h,.2);for(const x of [-4.5,0,4.5])put(bwin,wi++,x,y+1.95,-5.85,q>.9&&Math.abs(x)+1<hw-th?1.7:0,1.7,.1);}
  for(const o of [bw,bs,bb,bwin])o.instanceMatrix.needsUpdate=true;
  const th=.46+(N-1)*.0893,free=hw-th;const out=t>a2n?ss(seg(free,2.6,1.2)):0;manB.position.set(-.6+out*.6,0.1,lerp(-1.2,2.2,out));manB.rotation.y=out*0;manB.ar.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(t>a2n?2.3*ss(seg(t,a2n,a2n+.5)):.1);});manB.walk(t,out>0&&out<1?1:0);table.position.set(2.2*clamp((free-1.6)/6),.1,-2.6);table.scale.setScalar(clamp((free-1.2)*2,.001,1));}

 if(SET==='C'){const rise=NF*ss(seg(t,a3s-.5,at(3,'কঙ্কাল')+.7)),Hh=rise*FH;let i=0;for(const x of cg)for(const z of cg)put(col,i++,x,Hh/2,z-10,1,Hh,1);
  for(let f=0;f<NF;f++){const q=clamp((rise-f-.6)*1.5),y=FH*(f+1);cg.forEach((c,j)=>{put(bmx,f*4+j,0,y,c-10,q,q?1:0,1);put(bmz,f*4+j,c,y,-10,1,q?1:0,q);});put(dk,f,0,y+.3,-10,q,q?1:0,q);
   for(let s=0;s<4;s++)for(let j=0;j<3;j++){const id=f*12+s*3+j,a=a3g-.1+f*.045+hash(id)*.35,e=eo(seg(t,a,a+.6)),o=(j-1)*6.45,d=10.05+(1-e)*30;q1.setFromEuler(eu.set(0,s*Math.PI/2,0));const p=V(o,FH*(f+.5)+.2+(1-e)*8,d).applyQuaternion(q1);put(gl,id,p.x,p.y,p.z-10,e>0?e:0,e,1,q1);}}
  for(let n=0;n<NL;n++){const on=inS(t,a3e,a3g+.6),c=n%16,ph=((t*.42+((n/16)|0)/6)%1);put(load,n,cg[c%4],48*(1-ph),cg[(c/4)|0]-10+.6*Math.sign((c/4|0)-1.5),on?1:0,on?1.5:0,on?1:0);}
  for(const o of [col,bmx,bmz,dk,gl,load])o.instanceMatrix.needsUpdate=true;}
 // falling bricks of the old building
 if(SET==='C'){A.visible=t<S(3)+2.3;const n=16;flo.forEach((o,i)=>{const a=S(3)+.25+(n-1-i)*.055,d=Math.max(0,t-a);o.visible=i<n;const s=hash(i)>.5?1:-1;o.position.set(s*d*13,FH*(i+.5)+d*3-14*d*d,-10+(hash(i+5)-.3)*14*d);o.rotation.set(d*hash(i+2)*1.5,0,-s*d*1.3);o.scale.setScalar(1-.75*seg(d,.7,1.5));if(o.position.y<-6)o.visible=false;});}else flo.forEach(o=>{o.rotation.set(0,0,0);o.position.z=-10;});

 const sink=SET==='D'?.51*ss(seg(t,a4b-.1,at(4,'ইঞ্চি')+.1)):0;
 if(SET==='D'){DB.position.y=-sink;raft.position.y=-.8-sink;const dr=inS(t,a4b,S(5));for(let i=0;i<40;i++){const a=((t*1.4+hash(i))%1),x=(hash(i+7)-.5)*27;put(bubbles,i,x+(x>0?1:-1)*a*1.2,.1+a*(1-a)*3.2,.6+a*1.1,dr?1:0,dr?1:0,dr?1:0);}bubbles.instanceMatrix.needsUpdate=true;}

 let sw=0;
 if(SET==='E'){E2.visible=under;deck.visible=under;TW.visible=true;
  const PT=2;if(inS(t,S(6),a6g))sw=6*Math.sin(t*Math.PI*2/PT);else if(inS(t,a6t,S(7)))sw=lerp(10,46,seg(t,a6t,a6t+2.2))*Math.sin((t-a6t)*Math.PI*2/1.5);else if(inS(t,S(8),a8c))sw=20*Math.sin(t*Math.PI*2/PT);else if(inS(t,a12y,a12a))sw=9*Math.sin(t*Math.PI*2/2.4);else if(t>a12s)sw=9*Math.sin((t-a12s)*Math.PI*2/2.2)*seg(t,a12s,a12s+.8);
  TW.sway(sw);
  const cut=inS(t,a12y,a12a)||inS(t,a8c-.6,a8c);for(let i of [9]){TW.seg[i].mats.forEach(m=>{m.opacity=cut?.2:1;m.depthWrite=!cut;});}tb.visible=cut;tb.position.x=cut?-sw*.62:0;tb.scale.setScalar(BALL);if(BALL>1){tb.position.y=13;tb.children[0].material.emissive.set(0xc98a10);tb.children.forEach(o=>{if(o.position.x||o.position.z){o.scale.y=.4;o.position.y=4.2;}});}
  if(under)for(let i=0;i<NP;i++){const r=(i/20)|0,c=i%20,a=t<a5t?0:clamp((t-a5p+.3-(18-r)*.055-hash(i)*.25)/1.6),L0=(52+14*hash(i+31))*ss(a);put(pil,i,(c-9.5)*3.35,-5-L0/2,(r-9)*3.35,a>0?1:0,L0,a>0?1:0);}pil.instanceMatrix.needsUpdate=true;}

 if(SET==='F'){const nt=t<S(7)?0:t<a7g?1:2;chips.forEach((o,i)=>{const [x,z,sx,sz]=o.o,a=nt===0?0:nt===2?9:Math.max(0,t-at(7,'কেটে')-((i/3)|0)*.18-(i%3)*.05);o.visible=a<1.6;o.position.set(x+sx*a*26,6+a*16-26*a*a,z+sz*a*26);o.rotation.set(a*3*sz,0,-a*3*sx);});const s=flag==='top'?Math.sin((t-VT+.0)*Math.PI)*(nt?1.2:5):0;Fg.position.x=0;cross.position.x=s;chips.forEach(o=>{if(nt===0)o.position.x+=s;});sea.visible=true;}

 if(SET==='H'){const w=Math.PI*2/2.7,p=t-at(8,'একদিকে')-.05,a=Math.cos(p*w),gr=ss(seg(t,a8c+.1,at(8,'বল')));HR.position.x=3.4*a;HR.rotation.z=-.035*a;piv.rotation.z=(-.28*a+.035*a)*gr;const dr=eo(seg(t,at(8,'ঝোলালেন')-.3,at(8,'ছয়শ')+.3));piv.position.y=23+(1-dr)*22;mH.forEach((m,i)=>m.ar.forEach((r,j)=>r.rotation.z=(j?1:-1)*(1.0+.5*Math.sin(t*6+i))));}

 if(SET==='I1'){cab.position.y=cy;const top=cy+60,broke=t>sn;ropes.forEach((o,i)=>{const u=broke?Math.min(40,(t-sn)*(t-sn)*40+.5):0,b=(broke?60+(sn-a9m)*2.6+3.4+u:cy+3.1),h=Math.max(.1,top+10-b);const j=inS(t,a9r,a9o)?Math.sin(t*46+i)*.035:0;o.position.set(o.x+j,b+h/2,0);o.scale.y=h;});tails.forEach(o=>o.visible=broke);
  const c=t>=a9m?ss(seg(t,b0-.25,b0+.02)):0;wed.forEach(o=>{o.position.x=o.s*lerp(1.36,1.52,c);o.material.color.set(c>.9&&t<b1+1?0xff7a1f:0xffcf2e);});
  const fr=broke&&t<b0?1:0;cm.ar.forEach((a,i)=>a.rotation.z=(i?1:-1)*(broke?2.6:inS(t,a9r,a9o)?1.2:.12));cm.position.y=.1+(fr?.25*seg(t,sn,sn+.5):t>=b0?.25*(1-seg(t,b0,b0+.2)):0);
  const on=inS(t,b0-.05,b1+.25);spk.visible=on;if(on)for(let i=0;i<NS;i++){const s=i%2?1:-1,a=(t*2.2+hash(i))%1,v=1+hash(i+40)*2.2;put(spk,i,s*1.7+(hash(i+3)-.5)*v*a,cy+.2+a*2.4*hash(i+8)+.3,-.05+a*v*.8,1-a,(1-a)*2.4,1-a);}spk.instanceMatrix.needsUpdate=true;}

 if(SET==='I2'){const c=t-a9k-.05,d=c<0?0:.38*Math.min(1,Math.pow(c/.2,2))+(c>.2?.05*Math.exp(-(c-.2)*7)*Math.cos((c-.2)*34):0),py=5.4-d;plat.position.y=py;const cutY=12.35,b=c<0?py+3:cutY+Math.min(17,c*c*30),h=30-b;oR.position.set(.1,b+h/2,0);oR.scale.y=h;oT.visible=c>0;oT.rotation.z=.5*seg(c,0,.3);oT.scale.y=1;
  const up=-2.5,dn=-.95,sA=at(9,'নিজের');axM.ar[1].rotation.x=t<a9k-.28?lerp(-1.2,up,ss(seg(t,sA,sA+.4))):lerp(up,dn,Math.pow(seg(t,a9k-.22,a9k+.03),2));axM.ar[0].rotation.x=-.8;
  const win=t>at(9,'পড়েনি')-.2;otis.ar.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(win?2.7:.15);});crowd.forEach((m,i)=>{m.ar.forEach((a,j)=>a.rotation.z=(j?1:-1)*(win?2.6+.3*Math.sin(t*12+i):.12));m.position.y=win?Math.abs(Math.sin(t*7+i))*.22:0;});}

 if(SET==='J1'){const dp=500*ss(seg(t,S(10)+.1,at(10,'মিটারের')+.5)),bad=ss(seg(t,at(10,'ওজনেই')-.2,at(10,'কাবু')+.2)),y=600-dp;const jt=bad*Math.sin(t*40)*2.2;jr.scale.set(3.2+dp/500*2+bad*4,y<598?600-y:2,3.2);jr.position.set(jt,(600+y)/2,14);jr.material.color.copy(dkc).lerp(red,bad);jc.position.set(jt,y-13,14);J1.wh.rotation.z=dp*.05;}
 if(SET==='J2'){const m0=a10t+.35,m1=at(10,'নেমে'),m2=at(10,'বদলাতে'),u1=ss(seg(t,m0,m1-.1)),u2=ss(seg(t,m2,S(11)-.15)),y1=lerp(2.75,42.75,u1),y2=lerp(42.75,77,u2);c1.position.y=y1;c2.position.y=y2;const w=ss(seg(t,m1,m2-.05));jm.position.set(lerp(-9,9,w),(t<m1?y1:y2)-2.3,t<m1||t>m2?1.4:3.4);jm.rotation.y=w>0&&w<1?Math.PI/2:0;jm.walk(t*1.3,w>0&&w<1?1:0);[[y1,39.5],[y2,80]].forEach(([y,tp],i)=>{const h=Math.max(.05,tp-y-2.3);jl[i].scale.y=h;jl[i].position.y=y+2.3+h/2;jl[i].visible=h>.1;});}

 if(SET==='K'){const gw=ss(seg(t,S(11)-.4,S(11)+1.2));for(let i=0;i<NFl;i++){const x=-8.2+hash(i)*5.6,z=-3.4+hash(i+20)*3.8,f=.75+.45*Math.sin(t*13+i*2.1)*Math.sin(t*7.3+i),s=gw*(.7+.6*hash(i+60));put(fla,i,x,4.2+.85*f*s,z,s*(1.1-.2*f),f*s*1.25,s);}fla.instanceMatrix.needsUpdate=true;
  const push=ss(seg(t,at(11,'ঠেলে')-.2,at(11,'চাপ')+.7)),xf=lerp(lerp(-5,3.6,ss(seg(t,S(11)+.6,a11s-.2))),.2,push);for(let i=0;i<NSm;i++){const p=(hash(i)+t*.13*(1-.55*push))%1,x=lerp(-6.5,xf,p),y=lerp(6.1,7.35,Math.min(1,p*2.4))-hash(i+9)*(.5+p*.9),s=gw*(.45+.75*Math.sin(Math.PI*clamp(p*.92+.06)));put(smo,i,x+Math.sin(t*2+i)*.12,y,-3.4+hash(i+70)*3.8,s,s*.8,s);}smo.instanceMatrix.needsUpdate=true;
  const op=ss(seg(t,a11l+.6,a11l+1.3));kd.visible=true;kd.position.set(2.1+op*.9,5.4,.6+op*.8);kd.rotation.y=op*1.35;
  km.forEach((m,i)=>{const s=(t-a11l+.8)*.85+i*1.7,hf=7.6-s;m.visible=t>a11l-.1&&hf>-.0&&hf<8;if(!m.visible)return;const n=Math.floor(hf),f=hf-n,upr=n%2===1,x=upr?lerp(7.2,2.9,f):lerp(2.9,7.2,f);m.position.set(x,n*2+f*2+.28,upr?-1.6:.6);m.rotation.y=upr?Math.PI/2:-Math.PI/2;m.walk(t);});}

 R.render(scene,cam);
 if(CLEAN){g.clearRect(0,0,W,H);return;}
 // ---------- 2D layer
 g.clearRect(0,0,W,H);g.save();
 const P=(i,q,n=0,d=.4)=>{const a=at(i,q,n);return seg(t,a,a+d);};
 if(SET==='F'&&flag==='top')wind(t,t<S(7)?1.15:lerp(1.1,.42,ss(seg(t,a7g,a7g+1.3))));
 if(flag==='storm'||SET==='H')rain(t,SET==='H'?.5:1);
 const Y='#ffcf2e',RD='#ff5a45',GN='#3ddc84',BL='#49c8ff',INK='#16222c';
 if(t<S(2)&&t>at(1,'একশ')-.1)pill('১০০ তলা?',W/2,330,P(1,'একশ'),Y,INK,96);
 if(inS(t,S(2),a2p)){pill('শিকাগো',W/2,280,P(2,'শিকাগোতে'),'#fff');pill('১৬ তলা',W/2,430,P(2,'ষোলো'),Y,INK,80);}
 if(inS(t,a2p,a2u)){const q=P(2,'ছয়',0,.5);dim(V(-10,1.2,.1),V(-8.2,1.2,.1),eo(q),'#ffd92e');const p=proj(V(-9.1,3,0));pill('প্রায় ৬ ফুট মোটা',clamp(p[0]+120,300,780),p[1]-170,q,Y,INK,72);}
 if(inS(t,a2u,S(3))){if(t<a2n)pill('আরও উঁচু',W/2,300,P(2,'আরও'),'#fff');else{pill('শুধু দেয়াল!',W/2,330,P(2,'দেয়ালই'),RD,'#fff',84);if(t>at(2,'ঘর'))pill('ঘর কই?',W/2,520,P(2,'ঘর'),'#fff',INK,72);}}
 if(inS(t,S(3),a3e))pill('ইস্পাতের কঙ্কাল',W/2,300,P(3,'ইস্পাতের'),Y,INK,72);
 if(inS(t,a3e,a3g)){pill('ভার নেয় খুঁটি',W/2,300,P(3,'ভার'),Y,INK,72);for(const x of [170,W-170])arrow(x,460,0,360,P(3,'নেয়'),'#ffd92e',34);}
 if(inS(t,a3g,S(4)))pill('দেয়াল শুধু পর্দা',W/2,300,P(3,'কাচের'),BL,INK,72);
 if(inS(t,S(4),a4s)){pill('নরম মাটি',W/2,1620,P(4,'নরম'),'#7b5638','#fff',76);arrow(W/2,330,0,260,P(4,'ভার'),RD,54);}
 if(inS(t,a4s,S(5))){const q=P(4,'বসে',0,.3);if(q>0){const a=V(10.7,0,.4),b=V(10.7,-sink,.4);const p0=proj(a),p1=proj(b);g.setLineDash([22,16]);g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(0,proj(V(-4,0,.4))[1]);g.lineTo(...p0);g.lineTo(W,proj(V(16,0,.4))[1]);g.stroke();g.setLineDash([]);dim(a,b,1,'#ffd92e');pill('প্রায় ২০ ইঞ্চি',W/2,420,P(4,'বিশ'),RD,'#fff',88);}else pill('শিকাগোর সেই দালান',W/2,300,P(4,'শিকাগোর'),'#fff');}
 if(inS(t,S(5),a5t))arrow(W/2,470,0,330,P(5,'নামুন'),Y,60);
 if(inS(t,a5t,a5p)){pill('তাইপে ১০১',W/2,260,P(5,'তাইপে'),Y,INK,88);pill('তাইওয়ান · ১০১ তলা',W/2,410,P(5,'এক'),'#fff',INK,58);}
 if(inS(t,a5p,S(6))){const n=Math.round(380*ss(seg(t,a5p-.2,at(5,'পাইলের')+.3)));if(t<a5r)pill(`${bn(n)}টা পাইল`,W/2,300,P(5,'তিনশ'),Y,INK,88);else{pill('৩৮০টা পাইল',W/2,300,1,Y,INK,72);const p=proj(V(0,-70,46));pill('পাথর',W/2,clamp(p[1],900,1270),P(5,'পাথর'),'#dfe6ea',INK,80);}}
 if(inS(t,S(6),a6g)){pill('শত্রু: বাতাস',W/2,330,P(6,'বাতাস'),RD,'#fff',88);for(let i=0;i<5;i++)arrow(40+((t*300+i*70)%120),640+i*130,170,0,P(6,'শত্রু'),'#fff',26);}
 if(inS(t,a6g,a6t)){pill('ওপর থেকে দেখা',W/2,250,seg(t,a6g,a6g+.3),'#fff',INK,54);const c=proj(V(0,12,0));if(t>VT-.05&&t<VT+.95)arrow(c[0]+130,c[1],190,0,seg(t,VT,VT+.3),'#ffd92e',50);const vb=at(6,'বাঁয়ে');if(t>vb-.05)arrow(c[0]-130,c[1],-190,0,seg(t,vb,vb+.3),'#5ce0ff',50);pill('ঘূর্ণি',W/2,390,P(6,'ঘূর্ণি'),Y,INK,76);}
 if(inS(t,a6t,S(7))){pill('দালান দোলে!',W/2,300,P(6,'দালান'),RD,'#fff',88);if(t>at(6,'দোলনার'))pill('বোঝাতে বাড়িয়ে দেখানো',W/2,1290,P(6,'দোলনার'),'rgba(16,32,44,.75)','#fff',40);}
 if(inS(t,S(7),a7g))pill('সিঁড়ির মতো খাঁজ',W/2,300,P(7,'সিঁড়ির'),Y,INK,76);
 if(inS(t,a7g,S(8)))pill('ঘূর্ণি দুর্বল',W/2,300,P(7,'কমে'),GN,INK,84);
 if(inS(t,a8c,a8d)){pill('৬৬০ টন',W/2,330,P(8,'ছয়শ'),Y,INK,110);}
 if(inS(t,a8d,S(9))){const w=Math.PI*2/2.7,a=Math.cos((t-at(8,'একদিকে')-.05)*w),s=a>0?1:-1,m=Math.abs(a);arrow(W/2-s*110,330,s*300*m+s*40,0,P(8,'দালান'),'#fff',50);txt('দালান',W/2,245,56,'#fff');if(t>at(8,'বল',1)-.05){const p=proj(V(HR.position.x-s*3*m,7.4,3));arrow(W/2+s*110,1240,-s*(300*m+40),0,P(8,'বল',1),'#ffcf2e',50);txt('বল',W/2,1155,56,'#ffd92e');}}
 if(inS(t,S(9),a9l))txt('?',W/2,430,340*back(P(9,'কীভাবে')),'#ffd92e',.14);
 if(inS(t,a9l,a9r))pill('লিফট',W/2,300,P(9,'লিফটে'),Y,INK,88);
 if(inS(t,a9r,a9o))pill('দড়ি ছিঁড়লে?',W/2,330,P(9,'দড়ি'),RD,'#fff',92);
 if(inS(t,a9o,at(9,'নিজের'))){pill('১৮৫৪',W/2,270,P(9,'আঠারোশ'),Y,INK,110);pill('এলিশা ওটিস',W/2,440,P(9,'এলিশা'),'#fff',INK,66);}
 if(inS(t,at(9,'লিফট',1),a9m))pill('পড়েনি!',W/2,300,P(9,'পড়েনি'),GN,INK,110);
 if(inS(t,a9m,a9b)&&t>sn)pill('দড়ি ছিঁড়ল!',W/2,300,seg(t,sn,sn+.3),RD,'#fff',88);
 if(inS(t,a9b,S(10))){pill('ব্রেক',W/2,300,P(9,'ব্রেক'),Y,INK,96);if(t>b1-.05)pill('থামল!',W/2,470,seg(t,b1,b1+.3),GN,INK,84);}
 if(inS(t,S(10),a10t)){const dp=Math.round(50*ss(seg(t,S(10)+.1,at(10,'মিটারের')+.5)))*10;pill(`${bn(dp)} মিটার`,W/2,250,seg(t,S(10)+.1,S(10)+.4),'#fff',INK,84);if(t>at(10,'ওজনেই')-.2)pill('নিজের ওজনেই কাবু!',W/2,1290,P(10,'ওজনেই'),RD,'#fff',70);}
 if(inS(t,a10t,S(11)))pill('মাঝপথে লিফট বদল',W/2,250,P(10,'মাঝপথে'),Y,INK,72);
 if(inS(t,S(11),a11l))pill('আগুন!',W/2,300,P(11,'আগুন'),RD,'#fff',110);
 if(inS(t,a11l,a11s)){const q=P(11,'লিফট');pill('লিফট নয়',W/2-0,270,q,RD,'#fff',80);if(t>at(11,'সিঁড়ি')-.1)pill('সিঁড়ি',W/2,430,P(11,'সিঁড়ি'),GN,INK,88);}
 if(inS(t,a11s,S(12))){pill('বাতাসের চাপ',W/2,300,P(11,'বাতাস'),BL,INK,84);for(let i=0;i<3;i++){const p=proj(V(5.9+.3*Math.sin(t*5+i),4.9+i*.85,1.6)),q=proj(V(2.6,4.9+i*.85,1.6));arrow(p[0],p[1],q[0]-p[0],0,P(11,'বাতাস'),BL,30);}if(t>at(11,'ধোঁয়া'))pill('ধোঁয়া আটকাল',W/2,1290,P(11,'ঢুকতে'),'#fff',INK,66);}
 if(inS(t,S(12),a12y))pill('১০০ তলা!',W/2,260,P(12,'একশ'),Y,INK,110);
 if(inS(t,a12y,a12a)){pill('২০১৫-র ঝড়',W/2,280,P(12,'দুই'),'#fff',INK,76);pill('বল দুলেছিল ১ মিটার',W/2,430,P(12,'দুলেছিল'),Y,INK,70);}
 if(inS(t,a12a,a12s))pill('আজও দাঁড়িয়ে',W/2,260,P(12,'আজও'),GN,INK,92);
 if(t>=a12s&&t>at(12,'দুলতে')-.05)pill('দুলতে জানে',W/2,260,P(12,'দুলতে'),Y,INK,100);
 txt('Bangla Orbit',60,120,40,'#fff',.18,'#10202c','left');
 caption(t);g.restore();
};
window.render(0);window.READY=true;
