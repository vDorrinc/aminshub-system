// Google Maps 99 phones (Simon Weckert, Berlin 2020): low-poly city block, man + red handcart, cars, traffic-layer strips, 2D pins/labels. Pure function of t. 1 unit = 1 m, ground y=0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, ss, eo, back, mulberry, hash } from '/core/lib.js';
const QS=new URLSearchParams(location.search),QC=QS.get('cam'),CLEAN=QS.has('clean');
const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const T=await (await fetch('timing.json')).json(); window.DUR=T.dur;
const L=T.lines, S=i=>L[i-1].s;
const nf=s=>s.normalize('NFC').replace(/[।?!,]/g,'');
const at=(i,q,n=0)=>{q=nf(q);const w=L[i-1].w;let m=w.filter(a=>nf(a[0])===q);if(!m[n])m=w.filter(a=>nf(a[0]).startsWith(q));if(!m[n])throw new Error(`word ${q} missing in line ${i}`);return m[n][1];};
await document.fonts.load('700 60px Ador','গুগল ম্যাপ');
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;document.body.appendChild(R.domElement);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.appendChild(cv);const g=cv.getContext('2d');
const scene=new THREE.Scene();
{const c=document.createElement('canvas');c.width=4;c.height=512;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#5aa9e6');q.addColorStop(.6,'#cfe6f5');q.addColorStop(1,'#f3efe6');x.fillStyle=q;x.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;}
scene.fog=new THREE.Fog(0xdfe9ef,380,900);
const cam=new THREE.PerspectiveCamera(35,W/H,.05,3000);
scene.add(new THREE.HemisphereLight(0xffffff,0xa99f90,1.8));
const sun=new THREE.DirectionalLight(0xfff2dc,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,flatShading:true,...o});
const mesh=(G,m,p,sh=true)=>{const o=new THREE.Mesh(G,m);o.castShadow=o.receiveShadow=sh;p&&p.add(o);return o;};
const rnd=mulberry(11);

// ---------- city layout
const XS=[-200,-82,40,160],ZS=[-150,-68,0,70,150],XE=[-300,...XS,260],ZE=[-260,...ZS,250];
const RW=z=>z===0?12:10;   // E-W road widths (main street z=0 is wider); N-S roads are 10
{const base=mesh(new THREE.PlaneGeometry(1400,1400).rotateX(-Math.PI/2),M(0xd8d2c6,{roughness:1}),scene);base.position.y=-.02;base.castShadow=false;}
const road=M(0x4b5059,{roughness:.95}),walk=M(0xc4bfb5,{roughness:1}),dashM=new THREE.MeshBasicMaterial({color:0xf2f2f2});
{const rg=[],wg=[],dg=[];
 for(const z of ZS){const w=RW(z);rg.push(new THREE.BoxGeometry(560,.04,w).translate(-20,0,z));for(const s of [-1,1])wg.push(new THREE.BoxGeometry(560,.18,2.6).translate(-20,.07,z+s*(w/2+1.3)));for(let x=-300;x<260;x+=9)dg.push(new THREE.BoxGeometry(3,.05,.18).translate(x,.03,z));}
 for(const x of XS){rg.push(new THREE.BoxGeometry(10,.045,510).translate(x,.002,-5));for(const s of [-1,1])wg.push(new THREE.BoxGeometry(2.6,.19,510).translate(x+s*6.3,.071,-5));for(let z=-260;z<250;z+=9)dg.push(new THREE.BoxGeometry(.18,.05,3).translate(x,.032,z));}
 const r=mesh(mergeGeometries(rg),road,scene);r.castShadow=false;const w2=mesh(mergeGeometries(wg),walk,scene);w2.castShadow=false;mesh(mergeGeometries(dg),dashM,scene,false);}
// facade texture: 1 tile = 4 m wide x 3.5 m tall, one window
const fac=(()=>{const c=document.createElement('canvas');c.width=128;c.height=112;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,112);x.fillStyle='#3b4a5a';x.fillRect(34,26,60,58);x.fillStyle='#6f8aa3';x.fillRect(38,30,24,50);x.fillStyle='#e9e4da';x.fillRect(30,84,68,7);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;})();
function bld(w,h,d,x,z){const G=new THREE.BoxGeometry(w,h,d);const uv=G.attributes.uv;const dims=[[d,h],[d,h],[0,0],[0,0],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k,[a,b]=dims[f];if(!a){uv.setXY(i,.05,.05);continue;}uv.setXY(i,uv.getX(i)*a/4,uv.getY(i)*b/3.5);}return G.translate(x,h/2,z);}
const PAL=[0xf1e3c6,0xe8c9a8,0xd99a7a,0xcfd6db,0xf4efe4,0xb9c7b0];const BG=PAL.map(()=>[]),roofs=[];
const office={x0:-2,x1:20,z0:-24,z1:-8};
for(let i=0;i<XE.length-1;i++)for(let j=0;j<ZE.length-1;j++){
 let x0=XE[i]+(i?6.3+1.3:0),x1=XE[i+1]-(i<XE.length-2?6.3+1.3:0),z0=ZE[j]+(j?RW(ZE[j])/2+2.6:0),z1=ZE[j+1]-(j<ZE.length-2?RW(ZE[j+1])/2+2.6:0);
 if(x0<=-82&&x1>=40&&z0>=0&&z1<=70)continue;   // park block (south of the walked street)
 if(XE[i]===-82&&ZE[j]===0)continue;
 const dep=11,edge=(ax,az,bx,bz,ox,oz)=>{const len=Math.hypot(bx-ax,bz-az);let s=0;while(s<len-4){const w=Math.min(10+rnd()*7,len-s),h=12+rnd()*13,cx=ax+(bx-ax)*(s+w/2)/len+ox*dep/2,cz=az+(bz-az)*(s+w/2)/len+oz*dep/2;
  if(!(cx>office.x0-6&&cx<office.x1+6&&cz>office.z0-4&&cz<office.z1+4)){const horiz=az===bz;BG[(rnd()*PAL.length)|0].push(horiz?bld(w-.3,h,dep,cx,cz):bld(dep,h,w-.3,cx,cz));roofs.push(new THREE.BoxGeometry(horiz?w-.1:dep+.2,.5,horiz?dep+.2:w-.1).translate(cx,h+.25,cz));}s+=w;}};
 edge(x0,z1,x1,z1,0,-1);edge(x0,z0,x1,z0,0,1);edge(x0,z0+dep,x0,z1-dep,1,0);edge(x1,z0+dep,x1,z1-dep,-1,0);}
BG.forEach((a,i)=>a.length&&mesh(mergeGeometries(a),new THREE.MeshStandardMaterial({map:fac,color:PAL[i],roughness:.85}),scene));
mesh(mergeGeometries(roofs),M(0x7d6f66),scene);
// office (glass)
const offM=new THREE.MeshStandardMaterial({color:0x8fc3e6,roughness:.15,metalness:.4,transparent:true,opacity:.92});
const offG=mesh(new THREE.BoxGeometry(22,16,16),offM,scene);offG.position.set(9,8,-16);
{const fr=[];for(let x=-10;x<=10;x+=2.2)fr.push(new THREE.BoxGeometry(.18,16,.2).translate(9+x,8,-7.9));for(let y=0;y<=16;y+=3.2)fr.push(new THREE.BoxGeometry(22,.18,.22).translate(9,y,-7.9));mesh(mergeGeometries(fr),M(0xe9eef2),scene);}
// park + trees
{const pk=mesh(new THREE.PlaneGeometry(108,52).rotateX(-Math.PI/2),M(0x86b85a,{roughness:1}),scene);pk.position.set(-21,.03,36);pk.castShadow=false;
 const tr=[],cr=[];const tree=(x,z,s=1)=>{tr.push(new THREE.CylinderGeometry(.2*s,.28*s,3*s,5).translate(x,1.5*s,z));cr.push(new THREE.IcosahedronGeometry((1.9+rnd()*.9)*s,0).translate(x,(3.6+rnd()*.6)*s,z));};
 for(let i=0;i<60;i++)tree(-72+rnd()*104,14+rnd()*50,.9+rnd()*.4);
 for(let x=-190;x<150;x+=13){if(Math.abs(x-40)<9||Math.abs(x+82)<9||(x>-75&&x<35))continue;tree(x+rnd()*2,8.6,.8);}
 mesh(mergeGeometries(tr),M(0x6e5038),scene);mesh(mergeGeometries(cr),M(0x4c9a46),scene);}

// ---------- traffic strips (map layer)
const COL={g:new THREE.Color(0x2fbf5b),y:new THREE.Color(0xf6b400),r:new THREE.Color(0xe0312b)};
const strips=[];const strip=(ax,az,bx,bz,id)=>{const len=Math.hypot(bx-ax,bz-az),m=new THREE.MeshBasicMaterial({color:0x2fbf5b,transparent:true,opacity:0,depthWrite:false});const o=new THREE.Mesh(new THREE.BoxGeometry(az===bz?len:3.2,.05,az===bz?3.2:len),m);o.position.set((ax+bx)/2,.12,(az+bz)/2);o.renderOrder=2;scene.add(o);o.id2=id;o.h=hash(strips.length*7.3);strips.push(o);return o;};
for(const z of ZS)for(let i=0;i<XE.length-1;i++){const a=XE[i]+(i?6:0),b=XE[i+1]-(i<XE.length-2?6:0);strip(a,z,b,z,z===0&&XE[i]===-82?'main':`z${z}x${XE[i]}`);}
for(const x of XS)for(let j=0;j<ZE.length-1;j++){const a=ZE[j]+(j?6:0),b=ZE[j+1]-(j<ZE.length-2?6:0);strip(x,a,x,b,`x${x}z${ZE[j]}`);}
const mainS=strips.find(s=>s.id2==='main');
// reroute path (blue)
const PATH=[[-230,2.5],[-88,2.5],[-84.5,-1],[-84.5,-62],[-80,-65.5],[90,-65.5]];const PL=[0];for(let i=1;i<PATH.length;i++)PL.push(PL[i-1]+Math.hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]));
const onPath=s=>{s=clamp(s,0,PL[PL.length-1]);let i=1;while(i<PL.length-1&&PL[i]<s)i++;const k=(s-PL[i-1])/(PL[i]-PL[i-1]),[ax,az]=PATH[i-1],[bx,bz]=PATH[i];return [lerp(ax,bx,k),lerp(az,bz,k),Math.atan2(-(bz-az),bx-ax)];};
const routeM=new THREE.MeshBasicMaterial({color:0x2b7cff,transparent:true,opacity:0,depthWrite:false});
{const rg=[];for(let i=1;i<PATH.length;i++){const [ax,az]=PATH[i-1],[bx,bz]=PATH[i],len=Math.hypot(bx-ax,bz-az);const G=new THREE.BoxGeometry(len+1.6,.06,1.6);G.rotateY(Math.atan2(-(bz-az),bx-ax));G.translate((ax+bx)/2,.16,(az+bz)/2);rg.push(G);}const r=new THREE.Mesh(mergeGeometries(rg),routeM);r.renderOrder=3;scene.add(r);}

// ---------- man + cart
const skin=0xd6a27a;
function manG(){const G=new THREE.Group(),s={flatShading:false};
 mesh(new THREE.CapsuleGeometry(.23,.5,4,10),M(0x2d3a4a,s),G).position.y=1.12;           // dark jacket
 mesh(new THREE.SphereGeometry(.15,14,10),M(skin,s),G).position.y=1.62;
 mesh(new THREE.CylinderGeometry(.16,.16,.12,14),M(0xc23b2b,s),G).position.y=1.74;        // red beanie
 mesh(new THREE.SphereGeometry(.16,14,8,0,6.3,0,1.3),M(0xc23b2b,s),G).position.y=1.76;
 G.legs=[-.1,.1].map(z=>{const p=new THREE.Group();p.position.set(0,.78,z);G.add(p);mesh(new THREE.CylinderGeometry(.08,.07,.78,8),M(0x3b4250,s),p).position.y=-.39;mesh(new THREE.BoxGeometry(.24,.08,.12),M(0x1e1e22,s),p).position.set(.05,-.76,0);return p;});
 G.arms=[-.27,.27].map(z=>{const p=new THREE.Group();p.position.set(0,1.38,z);G.add(p);mesh(new THREE.CylinderGeometry(.055,.05,.62,8),M(0x2d3a4a,s),p).position.y=-.31;return p;});
 scene.add(G);return G;}
const man=manG();
const cart=new THREE.Group();scene.add(cart);
const cartM=M(0xd8322a,{flatShading:false,roughness:.55});
mesh(new THREE.BoxGeometry(1.25,.08,.78),cartM,cart).position.y=.5;
for(const [w,h,d,x,z] of [[1.25,.3,.05,0,.37],[1.25,.3,.05,0,-.37],[.05,.3,.78,.6,0],[.05,.3,.78,-.6,0]])mesh(new THREE.BoxGeometry(w,h,d),cartM,cart).position.set(x,.67,z);
cart.wh=[];for(const [x,z] of [[.42,.44],[.42,-.44],[-.42,.44],[-.42,-.44]]){const w=mesh(new THREE.CylinderGeometry(.2,.2,.07,16),M(0x222428,{flatShading:false}),cart);w.rotation.x=Math.PI/2;w.position.set(x,.2,z);cart.wh.push(w);mesh(new THREE.CylinderGeometry(.06,.06,.08,8),M(0xbfc4c9),w);}
const handle=mesh(new THREE.CylinderGeometry(.025,.025,1,8),M(0x2a2a2a),scene);
// 99 phones (11 x 9) standing in the bed
const NP=99,phM=new THREE.MeshStandardMaterial({color:0x1b1d22,roughness:.4,emissive:0x000000}),phD=M(0x1b1d22,{flatShading:false,roughness:.4}),phones=new THREE.InstancedMesh(new THREE.BoxGeometry(.075,.014,.15),[phD,phD,phM,phD,phD,phD],NP);phones.castShadow=true;cart.add(phones);
const PPOS=[...Array(NP)].map((_,i)=>{const l=Math.floor(i/33),j=i%33;return [(j%11-5)*.102+(hash(i*7)-.5)*.03+(l%2)*.04,.56+l*.035,(Math.floor(j/11)-1)*.2+(hash(i*11)-.5)*.05,(hash(i*3)-.5)*.7];});
const mt=new THREE.Matrix4(),qq=new THREE.Quaternion(),eul=new THREE.Euler();
function setPhones(n){for(let i=0;i<NP;i++){const [x,y,z,r]=PPOS[i],q=clamp(n-i);eul.set(r*.15,r,r*.1);qq.setFromEuler(eul);mt.compose(V(x,y+.3*(1-back(q))*0,z),qq,V(1,1,1).multiplyScalar(Math.max(.001,back(q))));phones.setMatrixAt(i,mt);}phones.instanceMatrix.needsUpdate=true;}
// ---------- cars
function carG(col,ghost){const G=new THREE.Group(),m=ghost?new THREE.MeshStandardMaterial({color:0xbfe3ff,transparent:true,opacity:.42,depthWrite:false,roughness:.4}):M(col,{flatShading:false,roughness:.45});
 mesh(new THREE.BoxGeometry(4.2,.85,1.85),m,G,!ghost).position.y=.7;const cb=mesh(new THREE.BoxGeometry(2.3,.7,1.65),ghost?m:M(0xdfe8ee,{flatShading:false,roughness:.2,metalness:.2}),G,!ghost);cb.position.set(-.2,1.45,0);
 if(!ghost)mesh(new THREE.BoxGeometry(2.35,.08,1.7),m,G).position.set(-.2,1.82,0);
 for(const [x,z] of [[1.3,.85],[1.3,-.85],[-1.3,.85],[-1.3,-.85]]){const w=mesh(new THREE.CylinderGeometry(.36,.36,.25,12),ghost?m:M(0x1d1d20),G,!ghost);w.rotation.x=Math.PI/2;w.position.set(x,.36,z);}
 scene.add(G);return G;}
const CC=[0xe8e8e8,0x2c6fd1,0x222428,0xc0392b,0x9aa3ab,0xf2c14e,0x1f8a5a,0xffffff];
const NC=30,cars=[...Array(NC)].map((_,i)=>carG(CC[i%CC.length]));
const NG=26,ghosts=[...Array(NG)].map(()=>carG(0,true));

// ---------- timeline helpers
const a1f=at(1,'ফাঁকা'),a2s=at(2,'শিল্পী'),a2n=at(2,'নিরানব্বইটা'),a2p=at(2,'প্রতিটায়'),a2c=at(2,'চালু'),a3h=at(3,'হাঁটতে'),a3d=at(3,'ধীরে'),a3p=at(3,'প্রায়'),
 a4j=at(4,'যাদের'),a5l=at(5,'রাস্তাটা'),a6g=at(6,'গুগলের'),a6f=at(6,'ফাঁকা'),a7m=at(7,'ম্যাপ'),a7f=at(7,'ফলে'),a7v=at(7,'ভেকার্ট'),a8a=at(8,'আর'),a8d=at(8,'ঢাকায়');
const manX=t=>t<S(2)?-40+1.3*t:t<a3h?-60:-60+1.3*(t-a3h);
const walking=t=>t<S(2)||t>=a3h;
// shots: [t0,t1,posA,tgtA,posB,tgtB,follow]
const shots=[
 [0,a1f-.3,[.6,3.0,5.4],[-1.3,.6,1],[1.4,2.3,5.6],[-1.0,.7,1],1],
 [a1f-.3,S(2),[0,44,40],[0,0,-1],[0,38,34],[0,0,-1],1],
 [S(2),a2s,[200,250,250],[0,0,-30],[40,95,120],[-50,0,-6]],
 [a2s,a2p,[-56.4,1.7,6.6],[-60.7,.95,1],[-57.4,1.5,5.6],[-60.9,.8,1]],
 [a2p,S(3),[-61.2,2.9,2.6],[-61.55,.55,1],[-61.3,2.6,2.3],[-61.55,.55,1]],
 [S(3),a3d,[1.6,2.0,7.4],[-.8,.9,1],[2.4,2.3,7.9],[-.8,.9,1],1],
 [a3d,a3p,[.4,.7,4.6],[-1.5,.4,1.2],[.8,.65,4.4],[-1.2,.4,1.2],1],
 [a3p,S(4),[-32,22,32],[4,0,-2],[-26,30,42],[4,0,-2],1],
 [S(4),a4j,[-22,12,27],[-20,0,0],[-12,14,29],[-18,0,0]],
 [a4j,S(5),[-10,6.5,15],[-17,1.2,0],[-15,9,19],[-20,1,0]],
 [S(5),a5l,[-22,17,28],[-20,0,0],[-22,28,25],[-20,0,0]],
 [a5l,S(6),[-20,82,30],[-20,0,-1],[-20,74,26],[-20,0,-1]],
 [S(6),a6g,[2.2,3.4,7.2],[-1,.9,1],[3.0,5.4,10],[-1,.9,1],1],
 [a6g,a6f,[4.5,4.6,1.8],[-12,0,1],[6.5,7,2.2],[-18,0,1],1],
 [a6f,S(7),[-22,72,30],[-22,0,-1],[-22,66,26],[-22,0,-1]],
 [S(7),a7f,[-48,62,62],[-92,0,-28],[-44,72,70],[-92,0,-28]],
 [a7f,a7v,[-22,62,44],[-22,0,0],[-26,70,48],[-22,0,0]],
 [a7v,S(8),[13,11,21],[2,1,-3],[11,9.5,19],[2,.8,-3]],
 [S(8),a8d,[3.4,2.4,7],[-1,.9,1],[-3.6,2.4,7],[-1,.9,1],1],
 [a8d,S(9),[110,330,230],[0,0,-40],[70,250,180],[-10,0,-30]],
 [S(9),T.dur+1,[60,240,170],[-10,0,-30],[50,220,160],[-10,0,-30]]];
const inS=(t,a,b)=>t>=a&&t<b;

// ---------- 2D helpers
const proj=p=>{const v=p.clone().project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H,v.z];};
const F=sz=>`700 ${sz}px Ador,"Baloo Da 2","Nirmala UI",sans-serif`;
function txt(s,x,y,sz,fill='#fff',sw=.2,stroke='#10202c',al='center'){g.font=F(sz);g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(sw){g.strokeStyle=stroke;g.lineWidth=sz*sw;g.strokeText(s,x,y);}g.fillStyle=fill;g.fillText(s,x,y);}
function pill(s,x,y,k,bg='#ffcf2e',fg='#16222c',sz=62){if(k<=0)return;k=back(k);g.font=F(sz);const w=g.measureText(s).width+sz*1.1,h=sz*1.6;x=clamp(x,w/2+30,W-w/2-30);g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='rgba(0,20,35,.28)';g.beginPath();g.roundRect(-w/2+5,-h/2+9,w,h,h*.3);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.3);g.fill();txt(s,0,sz*.06,sz,fg,0);g.restore();}
function pin(x,y,s,col='#e0312b',k=1){if(k<=0)return;s*=back(k);g.save();g.translate(x,y);g.scale(s/40,s/40);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-8,-14,-26,-30,-26,-50);g.arc(0,-50,26,Math.PI,0);g.bezierCurveTo(26,-30,8,-14,0,0);g.fillStyle=col;g.fill();g.lineWidth=5;g.strokeStyle='#10202c';g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(0,-50,10,0,7);g.fill();g.restore();}
function cloud(x,y,k,lab){if(k<=0)return;k=back(k);g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='rgba(0,20,35,.25)';const b=(dx,dy)=>{g.beginPath();g.arc(-60+dx,6+dy,48,0,7);g.arc(10+dx,-24+dy,62,0,7);g.arc(80+dx,6+dy,46,0,7);g.rect(-60+dx,6+dy,140,48);g.fill();};b(6,10);g.fillStyle='#fff';b(0,0);txt(lab,10,24,44,'#16222c',0);g.restore();}
const CH=[];for(const l of L){let c=[];l.w.forEach((w,i)=>{c.push(w);const len=c.reduce((a,b)=>a+b[0].length,0);if(c.length===3||len>13||/[।?!,]$/.test(w[0])||i===l.w.length-1){CH.push(c);c=[];}});}
function caption(t){const i=CH.findIndex((c,k)=>t>=c[0][1]-.03&&t<(CH[k+1]?CH[k+1][0][1]-.03:T.dur));if(i<0)return;const c=CH[i];if(t>c[c.length-1][2]+.7)return;const sz=88,sp=24;g.font=F(sz);const ws=c.map(w=>g.measureText(w[0]).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(c.length-1),f=Math.min(1,960/tot),k=.9+.1*back(seg(t,c[0][1]-.03,c[0][1]+.12));g.save();g.translate(W/2,1440);g.scale(f*k,f*k);let x=-tot/2;c.forEach((w,j)=>{const on=t>=w[1]-.03&&(j===c.length-1||t<c[j+1][1]-.03);txt(w[0],x+ws[j]/2,0,sz,on?'#ffd92e':'#fff',.24);x+=ws[j]+sp;});g.restore();}
const tcol=v=>v<.5?COL.g.clone().lerp(COL.y,v*2):COL.y.clone().lerp(COL.r,(v-.5)*2);

// car states
const flowX=(i,t)=>{const dir=i%2?-1:1,span=170;let x=-110+i*11.3+dir*12*(t-S(4));x=((x+110)%span+span)%span-110;return x;};
function carPose(i,t){
 if(inS(t,S(4),S(5)))return {x:flowX(i,t),z:i%2?-2.6:2.6,yaw:i%2?Math.PI:0};
 if(inS(t,S(5),S(6))){const k=ss(seg(t,S(5)+.3,at(5,'খুব')+.2)),lane=i%2,n=Math.floor(i/2),dir=lane?-1:1,qx=(lane?-34+n*6.4:-6-n*6.4)+dir*1.1*(t-S(5));return {x:lerp(flowX(i,S(5)+.3),qx,k),z:lane?-2.6:2.6,yaw:lane?Math.PI:0};}
 if(inS(t,S(7),a7v)){const s=i*13+11*(t-S(7))-70;if(s<0||s>PL[PL.length-1])return null;const [x,z,yaw]=onPath(s);return {x,z,yaw};}
 return null;}

window.render=t=>{
 const sh=shots.find(s=>inS(t,s[0],s[1]))||shots[shots.length-1],k=ss(seg(t,sh[0],sh[1]));
 const mx=manX(t),off=V(sh[6]?mx:0,0,0);
 const A=V(...sh[2]).lerp(V(...sh[4]),k).add(off),B=V(...sh[3]).lerp(V(...sh[5]),k).add(off);
 if(QC){const c=QC.split(',').map(Number);A.set(c[0],c[1],c[2]);B.set(c[3],c[4],c[5]);}
 cam.position.copy(A);cam.lookAt(B);cam.updateMatrixWorld();
 const dist=A.distanceTo(B),sc=clamp(dist*.9,10,260);sun.target.position.copy(B);sun.position.copy(B).add(V(-.5,1.1,.7).multiplyScalar(sc*1.6));Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc,near:.1,far:sc*4});sun.shadow.camera.updateProjectionMatrix();
 // man + cart
 const hideMan=inS(t,S(4),S(6));man.visible=cart.visible=handle.visible=!hideMan;
 const wk=walking(t),ph=t*2*Math.PI/.95;
 man.position.set(mx,0,1.0);man.rotation.y=0;
 man.legs[0].rotation.z=wk?.42*Math.sin(ph):0;man.legs[1].rotation.z=wk?-.42*Math.sin(ph):0;man.position.y=wk?.03*Math.abs(Math.sin(ph)):0;
 man.arms[0].rotation.z=wk?.35*Math.sin(ph+Math.PI):0;man.arms[1].rotation.z=-.7;   // right arm (z>0? -> back) pulls the cart
 cart.position.set(mx-1.55,0,1.0);cart.wh.forEach(w=>w.rotation.y=-mx/.2);
 const hp=V(mx-.28,.95,1.27),cp=V(mx-1.55+.62,.6,1.0),hd=hp.clone().sub(cp);handle.position.copy(hp).add(cp).multiplyScalar(.5);handle.scale.y=hd.length();handle.quaternion.setFromUnitVectors(V(0,1,0),hd.normalize());
 const nPh=t<S(2)?NP:t<a2n?0:t<S(3)?NP*eo(seg(t,a2n,at(2,'ফোন')+.3)):NP;setPhones(nPh);
 const lit=t<S(2)?1:t<a2c?0:ss(seg(t,a2c,a2c+.6));phM.emissive.set(0x48c6ff).multiplyScalar(lit*(.75+.25*Math.sin(t*3)));
 // cars
 cars.forEach((c,i)=>{const p=carPose(i,t);c.visible=!!p;if(p){c.position.set(p.x,0,p.z);c.rotation.y=p.yaw;}});
 const ghostOn=inS(t,a6g-.2,S(7));ghosts.forEach((c,j)=>{const q=ghostOn?back(seg(t,at(6,'নিরানব্বইটা',1)-.5+j*.07,at(6,'নিরানব্বইটা',1)-.2+j*.07)):0;c.visible=q>0;c.position.set(mx-6.4-j*6.2,0,1);c.scale.setScalar(Math.max(.01,q));});
 // traffic layer
 const mapOn=sh===shots[1]||sh===shots[11]||sh===shots[14]||sh===shots[15]||sh===shots[16]||t>=a8d;
 const mapK=mapOn?clamp(seg(t,sh[0],sh[0]+.5)):0;
 let mainV=0;if(t<S(2))mainV=1;else if(inS(t,a5l,S(6))){const a=at(5,'সবুজ'),b=at(5,'হলুদ'),c=at(5,'লাল');mainV=t<b?0:t<c?.5*ss(seg(t,b-.1,b+.3)):.5+.5*ss(seg(t,c-.1,c+.3));}else if(t>=a6f)mainV=t<S(7)?ss(seg(t,at(6,'লাল')-.1,at(6,'লাল')+.4)):1;
 strips.forEach(s=>{let v=0;if(t>=a8d)v=clamp(.5+.6*Math.sin(t*1.3+s.h*20)*(s.h>.45?1:.3)+(s.h>.8?.5:0));s.material.color.copy(tcol(v));s.material.opacity=.92*mapK;});
 mainS.material.color.copy(tcol(t>=a8d?1:mainV));
 routeM.opacity=inS(t,a7m-.2,a7v)?.85*ss(seg(t,a7m-.2,a7m+.5)):0;
 R.render(scene,cam);
 if(CLEAN){g.clearRect(0,0,W,H);return;}

 // ---------- 2D layer
 g.clearRect(0,0,W,H);g.save();
 const P=(i,q,n=0,d=.4)=>{const a=at(i,q,n);return seg(t,a,a+d);};
 // L1
 if(t<a1f-.3)pill('৯৯টা ফোন',W/2,330,P(1,'নিরানব্বইটা'));
 if(inS(t,a1f-.3,S(2))){pill('ফাঁকা রাস্তা',W/2,300,P(1,'ফাঁকা'),'#fff');const p=proj(V(mx,1,1));pin(p[0],p[1]-10,46,'#2b7cff',seg(t,a1f-.2,a1f+.2));if(t>at(1,'লাল')-.1)pill('লাল জ্যাম!',W/2,470,P(1,'লাল'),'#e0312b','#fff',72);
  if(t>at(1,'কীভাবে')-.1){const q=back(seg(t,at(1,'কীভাবে')-.1,at(1,'কীভাবে')+.3));g.save();g.translate(W/2,860);g.scale(q,q);txt('?',0,0,320,'#ffd92e',.14);g.restore();}}
 // L2
 if(inS(t,S(2),a2s)){pill('ফেব্রুয়ারি ২০২০',W/2,300,P(2,'দুই'),'#fff');pill('বার্লিন, জার্মানি',W/2,470,P(2,'জার্মানির'),'#ffcf2e');}
 if(inS(t,a2s,a2p)){pill('শিল্পী সাইমন ভেকার্ট',W/2,300,P(2,'শিল্পী'));if(t>a2n-.1)pill(`${bn(Math.round(nPh))}টা পুরনো ফোন`,W/2,1180,P(2,'নিরানব্বইটা'),'#fff');}
 if(inS(t,a2p,S(3))){pill('প্রতিটায় আলাদা সিম',W/2,300,P(2,'আলাদা'),'#fff');if(t>a2c-.1)pill('গুগল ম্যাপ চালু',W/2,1180,P(2,'চালু'),'#48c6ff');}
 // L3
 if(inS(t,S(3),a3d))pill('লাল ঠেলাগাড়ি',W/2,300,P(3,'লাল'),'#d8322a','#fff');
 if(inS(t,a3d,a3p))pill('ধীরে ধীরে',W/2,300,P(3,'ধীরে'));
 if(inS(t,a3p,S(4))){pill('প্রায় ফাঁকা রাস্তা',W/2,300,P(3,'ফাঁকা'),'#fff');const p=proj(V(mx,2,1));pin(p[0],p[1],40,'#2b7cff',1);}
 // L4: phones in cars report position + speed
 if(inS(t,S(4),S(5))){pill('গুগল জ্যাম চেনে কীভাবে?',W/2,300,P(4,'গুগল'));
  if(t>a4j){const q=P(4,'লোকেশন',0,.6);cloud(820,560,P(4,'জানিয়ে'),'গুগল');const vis=cars.map((c,i)=>[c,i]).filter(([c])=>c.visible);let n=0;
   for(const [c,i] of vis){const p=proj(c.position.clone().add(V(0,2.8,0)));if(p[2]>1||p[0]<-40||p[0]>W+40||p[1]<120||p[1]>1350)continue;const pk=seg(t,a4j+.2+n*.05,a4j+.5+n*.05);pin(p[0],p[1],34,'#e0312b',pk*q>0?pk:0);
    if(t>at(4,'জানিয়ে')&&n<8){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.setLineDash([10,12]);g.lineDashOffset=-t*60;g.beginPath();g.moveTo(p[0],p[1]-70);g.quadraticCurveTo((p[0]+820)/2,Math.min(p[1],560)-200,820,600);g.stroke();g.setLineDash([]);}n++;}
   if(t>at(4,'নাম-পরিচয়')-.1&&t<at(4,'কোথায়'))pill('নাম-পরিচয় ছাড়া',W/2,1180,P(4,'নাম-পরিচয়'),'#fff');
   if(t>at(4,'কোথায়')-.1){pill('কোথায় আছে',300,1180,P(4,'কোথায়'),'#ffcf2e');if(t>at(4,'জোরে')-.1)pill('গতি ৪০ কিমি/ঘণ্টা',W-300,1180,P(4,'জোরে'),'#3ddc84');}}}
 // L5
 if(inS(t,S(5),a5l)){if(t>at(5,'অনেকগুলো'))pill('অনেক ফোন',W/2,300,P(5,'অনেকগুলো'),'#fff');if(t>at(5,'ধীরে')-.1)pill('গতি ৫ কিমি/ঘণ্টা',W/2,460,P(5,'ধীরে'),'#e0312b','#fff');if(t>at(5,'লম্বা')-.1)pill('গাড়ির লম্বা লাইন',W/2,1180,P(5,'লম্বা'));}
 if(inS(t,a5l,S(6))){const b=at(5,'হলুদ'),c=at(5,'লাল');const [s,col,fg]=t<b?['সবুজ: রাস্তা ফাঁকা','#2fbf5b','#fff']:t<c?['হলুদ: একটু ধীর','#f6b400','#16222c']:['লাল: জ্যাম!','#e0312b','#fff'];pill(s,W/2,320,seg(t,t<b?at(5,'সবুজ'):t<c?b:c,(t<b?at(5,'সবুজ'):t<c?b:c)+.35),col,fg,70);}
 // L6
 if(inS(t,S(6),a6g)){const p0=proj(V(mx-1.55,.8,1));const n=Math.round(NP*ss(seg(t,at(6,'নিরানব্বইটা')-.2,at(6,'ফোন')+.3)));for(let i=0;i<n;i++){const p=proj(V(mx-1.55+(hash(i)-.5)*1.6,1.2+hash(i*5)*1.8,1+(hash(i*9)-.5)*1.2));pin(p[0],p[1],22,i%9?'#e0312b':'#ff8a3d',1);}
  pill('৯৯টা ফোন',W/2,300,P(6,'নিরানব্বইটা'));if(t>at(6,'হাঁটার')-.1)pill('গতি: হাঁটার মতো',W/2,1180,P(6,'হাঁটার'),'#fff');}
 if(inS(t,a6g,a6f)){pill('গুগলের চোখে:',W/2,300,P(6,'গুগলের'),'#fff');if(t>at(6,'নিরানব্বইটা',1)-.1)pill('৯৯টা আটকে থাকা গাড়ি!',W/2,460,P(6,'নিরানব্বইটা',1),'#e0312b','#fff');}
 if(inS(t,a6f,S(7)))pill('ফাঁকা রাস্তা, তবু লাল',W/2,320,P(6,'লাল'),'#e0312b','#fff');
 // L7
 if(inS(t,S(7),a7f)){if(t<a7m)pill('আসল গাড়িগুলো?',W/2,300,P(7,'আসল'),'#fff');else pill('ম্যাপ দেখাল অন্য রাস্তা',W/2,300,P(7,'অন্য'),'#2b7cff','#fff');}
 if(inS(t,a7f,a7v)){pill('লাল রাস্তা আরও ফাঁকা',W/2,320,P(7,'আরও'),'#e0312b','#fff');const p=proj(V(mx,2,1));pin(p[0],p[1],40,'#2b7cff',1);}
 if(inS(t,a7v,S(8)))pill('বার্লিনে গুগলের অফিস',W/2,300,P(7,'গুগলের'),'#fff');
 // L8
 if(inS(t,S(8),a8d)){g.fillStyle=`rgba(8,24,36,${.5*seg(t,S(8),S(8)+.4)})`;g.fillRect(0,0,W,H);pill('গুগল রাগ করেনি',W/2,300,P(8,'রাগ'),'#3ddc84');
  const card=(x,q,lab,draw)=>{if(q<=0)return;q=back(q);g.save();g.translate(x,760);g.scale(q,q);g.fillStyle='#fff';g.beginPath();g.roundRect(-150,-170,300,340,36);g.fill();g.fillStyle='#e7f4fb';g.beginPath();g.roundRect(-130,-150,260,220,26);g.fill();draw();txt(lab,0,118,54,'#16222c',0);g.restore();};
  card(200,P(8,'গাড়ি'),'গাড়ি',()=>{g.fillStyle='#2c6fd1';g.beginPath();g.roundRect(-100,-50,200,60,14);g.fill();g.beginPath();g.roundRect(-55,-95,110,55,16);g.fill();g.fillStyle='#cfe6f5';g.fillRect(-42,-85,38,36);g.fillRect(6,-85,38,36);g.fillStyle='#1d1d20';for(const x of [-55,55]){g.beginPath();g.arc(x,12,22,0,7);g.fill();}});
  card(540,P(8,'ঠেলাগাড়ি'),'ঠেলাগাড়ি',()=>{g.fillStyle='#d8322a';g.fillRect(-90,-70,150,70);g.strokeStyle='#2a2a2a';g.lineWidth=9;g.beginPath();g.moveTo(60,-35);g.lineTo(110,-95);g.stroke();g.fillStyle='#48c6ff';for(let i=0;i<5;i++)g.fillRect(-80+i*28,-98,18,32);g.fillStyle='#1d1d20';for(const x of [-60,30]){g.beginPath();g.arc(x,14,20,0,7);g.fill();}});
  card(880,P(8,'উট'),'উট',()=>{g.fillStyle='#c89b55';g.beginPath();g.ellipse(-5,-30,70,34,0,0,7);g.fill();g.beginPath();g.arc(-20,-58,30,Math.PI,0);g.fill();g.beginPath();g.arc(25,-55,24,Math.PI,0);g.fill();g.lineWidth=16;g.strokeStyle='#c89b55';g.lineCap='round';g.beginPath();g.moveTo(55,-40);g.lineTo(85,-100);g.stroke();g.beginPath();g.ellipse(98,-104,22,12,.2,0,7);g.fill();g.lineWidth=11;for(const x of [-55,-30,25,48]){g.beginPath();g.moveTo(x,-10);g.lineTo(x+(x%2?3:-3),45);g.stroke();}});
  if(t>at(8,'নতুন')-.1)pill('নতুন ব্যবহার? ভালো লাগে!',W/2,1180,P(8,'নতুন'),'#ffcf2e');}
 if(inS(t,a8d,S(9))){pill('ঢাকাতেও একই নিয়ম',W/2,300,P(8,'ঢাকায়'),'#fff');if(t>at(8,'লাল')-.1)pill('লাল রাস্তা = আমাদের ফোন',W/2,470,P(8,'লাল'),'#e0312b','#fff');
  if(t>at(8,'আসে')-.2){for(let i=0;i<46;i++){const s=strips[(i*7)%strips.length],p=proj(s.position.clone().add(V((hash(i)-.5)*30,1,(hash(i*3)-.5)*30)));if(p[1]<380||p[1]>1350)continue;pin(p[0],p[1],20,'#2b7cff',seg(t,at(8,'আসে')-.2+i*.02,at(8,'আসে')+.1+i*.02));}}}
 // L9 CTA
 if(t>=S(9)){g.fillStyle=`rgba(8,24,36,${.62*seg(t,S(9),S(9)+.4)})`;g.fillRect(0,0,W,H);pill('এরপর কোনটা?',W/2,300,seg(t,S(9)+.1,S(9)+.5),'#ffcf2e','#16222c',84);
  const card=(x,q,n,nm,draw)=>{if(q<=0)return;q=back(q);g.save();g.translate(x,800);g.scale(q,q);g.fillStyle='#fff';g.beginPath();g.roundRect(-225,-330,450,660,44);g.fill();g.fillStyle='#d6f0fb';g.beginPath();g.roundRect(-200,-305,400,430,30);g.fill();g.save();g.beginPath();g.roundRect(-200,-305,400,430,30);g.clip();draw();g.restore();g.fillStyle='#e8402f';g.beginPath();g.arc(-150,-255,48,0,7);g.fill();txt(n,-150,-252,62,'#fff',0);txt(nm,0,225,64,'#16222c',0);g.restore();};
  card(285,P(9,'নদীতে'),'১','নদীতে বিমান',()=>{g.fillStyle='#9fd3ef';g.fillRect(-200,-305,400,250);g.fillStyle='#7c8b96';for(let i=0;i<6;i++)g.fillRect(-190+i*66,-150-hash(i)*90,50,100+hash(i)*90);g.fillStyle='#3aa4d4';g.fillRect(-200,-60,400,190);g.fillStyle='#fff';g.save();g.translate(0,-40+Math.sin(t*2)*4);g.beginPath();g.ellipse(0,0,140,22,0,0,7);g.fill();g.beginPath();g.moveTo(-20,-6);g.lineTo(-70,-70);g.lineTo(-40,-70);g.lineTo(40,-6);g.fill();g.beginPath();g.moveTo(-120,-6);g.lineTo(-140,-50);g.lineTo(-115,-50);g.lineTo(-95,-6);g.fill();g.fillStyle='#2c6fd1';for(let i=0;i<8;i++)g.fillRect(-90+i*24,-8,12,8);g.restore();g.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<5;i++)g.fillRect(-180+i*80+((t*30)%80),20+i*18,40,5);});
  card(795,P(9,'মাটির'),'২','৭০০ মিটার নিচে',()=>{g.fillStyle='#8fd0f0';g.fillRect(-200,-305,400,60);g.fillStyle='#79b84f';g.fillRect(-200,-245,400,18);g.fillStyle='#a5805b';g.fillRect(-200,-227,400,140);g.fillStyle='#7f6c60';g.fillRect(-200,-87,400,220);g.fillStyle='#c9c2b8';g.fillRect(-6,-245,12,250);g.fillStyle='#3b2f28';g.beginPath();g.ellipse(0,40,120,55,0,0,7);g.fill();g.fillStyle='#ffc21a';for(const x of [-60,-20,25,65]){g.beginPath();g.arc(x,40,13,Math.PI,0);g.fill();g.fillStyle='rgba(255,230,120,.25)';g.beginPath();g.moveTo(x,34);g.lineTo(x-30,0);g.lineTo(x+30,0);g.fill();g.fillStyle='#ffc21a';}});}
 txt('Bangla Orbit',60,120,40,'#fff',.18,'#10202c','left');
 caption(t);g.restore();
};
window.render(0);window.READY=true;
