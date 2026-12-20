// Padma Setu foundations: 3D section (sec) + whole bridge (br) + 2D labels. Pure function of t. 1 unit = 1 m, bed at y=0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, ss, eo, ei, back, mulberry, hash } from '/core/lib.js';
const QC=new URLSearchParams(location.search).get('cam');
const CLEAN=new URLSearchParams(location.search).has('clean');
const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const T=await (await fetch('timing.json')).json(); window.DUR=T.dur;
const L=T.lines, S=i=>L[i-1].s;
// start time of the n-th word in line i equal to q (or, failing that, starting with q)
const nf=s=>s.normalize('NFC').replace(/[।?!,]/g,'');
const at=(i,q,n=0)=>{q=nf(q);const w=L[i-1].w;let m=w.filter(a=>nf(a[0])===q);if(!m[n])m=w.filter(a=>nf(a[0]).startsWith(q));if(!m[n])throw new Error(`word ${q} missing in line ${i}`);return m[n][1];};
await document.fonts.load('700 60px Ador','পদ্মা');
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;document.body.appendChild(R.domElement);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.appendChild(cv);const g=cv.getContext('2d');
const scene=new THREE.Scene();
{const c=document.createElement('canvas');c.width=4;c.height=512;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#4fb4ea');q.addColorStop(.6,'#bfe7f8');q.addColorStop(1,'#e8f6f6');x.fillStyle=q;x.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;}
const cam=new THREE.PerspectiveCamera(35,W/H,1,6000);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9a184,1.9));
const sun=new THREE.DirectionalLight(0xfff0d8,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.5;scene.add(sun,sun.target);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,flatShading:true,...o});
const mesh=(G,m,p,sh=true)=>{const o=new THREE.Mesh(G,m);o.castShadow=o.receiveShadow=sh;p&&p.add(o);return o;};
const sec=new THREE.Group(),br=new THREE.Group();scene.add(sec,br);
const rnd=mulberry(11);

// ---------- soil section
const CLAY=[-97,-80];
function soilTex(){const c=document.createElement('canvas');c.width=2048;c.height=1640;const x=c.getContext('2d'),sy=v=>-v/200*1640;
 for(const [a,col] of [[0,'#e3c078'],[-20,'#d3a65e'],[-46,'#bd8749'],[-80,'#9c6a3c']]){x.fillStyle=col;x.beginPath();x.moveTo(0,1640);for(let i=0;i<=2048;i+=16)x.lineTo(i,a===0?0:sy(a)+Math.sin(i*.011+a)*7+Math.sin(i*.031)*4);x.lineTo(2048,1640);x.fill();}
 for(let i=0;i<9000;i++){x.fillStyle=rnd()<.5?'rgba(60,35,10,.13)':'rgba(255,240,200,.14)';const r=1+rnd()*3;x.fillRect(rnd()*2048,rnd()*1640,r,r);}
 for(let i=0;i<420;i++){const r=4+rnd()*10,X=rnd()*2048,Y=20+rnd()*1600;x.fillStyle=['#8b6b4a','#c9b08a','#77604a','#dcc8a2'][rnd()*4|0];x.beginPath();x.ellipse(X,Y,r,r*.7,rnd()*3,0,7);x.fill();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1/250,1/200);t.offset.set(.5,1);return t;}
const soil=mesh(new THREE.BufferGeometry(),[new THREE.MeshStandardMaterial({map:soilTex(),roughness:1}),M(0xe6c987,{roughness:1})],sec);soil.castShadow=false;soil.frustumCulled=false;
let soilKey='';
const dipf=(x,d)=>-d*Math.exp(-(x/13)*(x/13));
function setSoil(d,z){const k=d.toFixed(2)+z;if(k===soilKey)return;soilKey=k;const s=new THREE.Shape();s.moveTo(-125,-200);s.lineTo(-125,0);for(let x=-124;x<=124;x+=1.5)s.lineTo(x,dipf(x,d)+Math.sin(x*.5)*.18);s.lineTo(125,0);s.lineTo(125,-200);soil.geometry.dispose();soil.geometry=new THREE.ExtrudeGeometry(s,{depth:90,bevelEnabled:false});soil.position.z=z-90;}
const zone=(y0,y1,col)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(250,y1-y0),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false}));o.position.y=(y0+y1)/2;sec.add(o);return o;};
const zRed=zone(-62,0,0xff3b2f),zGreen=zone(-135,-62,0x37d67a);
const clay=new THREE.Mesh(new THREE.PlaneGeometry(250,17,100,1),new THREE.MeshBasicMaterial({color:0x55525f,transparent:true,opacity:0,depthWrite:false}));{const p=clay.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)+Math.sin(x*.09)*1.6+Math.sin(x*.23)*.7);}}clay.position.y=(CLAY[0]+CLAY[1])/2;sec.add(clay);

// ---------- water
const WL=12;
const wTop=new THREE.Mesh(new THREE.PlaneGeometry(250,120,90,30).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x4cc0ea,transparent:true,opacity:.62,roughness:.2,flatShading:true,depthWrite:false,side:THREE.DoubleSide}));sec.add(wTop);
const wFront=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0x2aa2d8,transparent:true,opacity:.42,roughness:.25,depthWrite:false,side:THREE.DoubleSide}));wFront.frustumCulled=false;sec.add(wFront);let wKey='';
function setWater(d,z,t){const p=wTop.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),q=p.getZ(i);p.setY(i,Math.sin(x*.16-t*2.6)*.35+Math.sin(q*.3+x*.07-t*1.7)*.28);}p.needsUpdate=true;wTop.geometry.computeVertexNormals();wTop.position.set(0,WL,z+14-60);
 const k=d.toFixed(2);if(k!==wKey){wKey=k;const s=new THREE.Shape();s.moveTo(-125,WL);for(let x=-125;x<=125;x+=2)s.lineTo(x,dipf(x,d));s.lineTo(125,WL);wFront.geometry.dispose();wFront.geometry=new THREE.ShapeGeometry(s);}wFront.position.z=z+14;}
const NF=150,flow=new THREE.InstancedMesh(new THREE.BoxGeometry(3.4,.16,.16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75}),NF);flow.frustumCulled=false;sec.add(flow);
const fs=[...Array(NF)].map(()=>[rnd()*250,rnd(),rnd()*11,.7+rnd()*.7]);
const NG=240,grain=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.42,0),M(0xb98845),NG);grain.frustumCulled=false;sec.add(grain);const gs=[...Array(NG)].map(()=>[rnd(),rnd(),rnd(),rnd()]);
const mt=new THREE.Matrix4(),qI=new THREE.Quaternion(),O1=V(1,1,1);

// ---------- piles
const PL=120,HOLE=14,steel=()=>M(0x5d7385,{metalness:.35,roughness:.45,flatShading:false,side:THREE.DoubleSide});
function pile(r=1.7,m=steel()){const G=new THREE.Group();mesh(new THREE.CylinderGeometry(r,r,PL,28,1,true),m,G).position.y=-PL/2;mesh(new THREE.CylinderGeometry(r*.84,r*.84,PL,28,1,true),M(0x2f3d49,{side:THREE.BackSide}),G,false).position.y=-PL/2;mesh(new THREE.RingGeometry(r*.84,r,28).rotateX(-Math.PI/2),M(0xa9bccb),G,false).position.y=.01;
 for(let k=1;k<6;k++)mesh(new THREE.CylinderGeometry(r*1.02,r*1.02,.35,28,1,true),M(0x46596a),G,false).position.y=-k*20;G.m=m;return G;}
const single=pile();sec.add(single);
const rk=[...Array(6)].map((_,k)=>{const a=Math.PI/6+k*Math.PI/3,p=pile();p.dir=V(Math.cos(a)*.1667,-1,Math.sin(a)*.1).normalize();p.top=V(Math.cos(a)*5.2,HOLE,Math.sin(a)*3.6);p.quaternion.setFromUnitVectors(V(0,-1,0),p.dir);sec.add(p);return p;});
const mid=pile(1.7,M(0xf2b632,{metalness:.2,roughness:.45,flatShading:false,side:THREE.DoubleSide}));sec.add(mid);mid.top=V(0,HOLE,0);mid.dir=V(0,-1,0);
const drive=(p,k,sink=0)=>{p.visible=k>0;p.position.copy(p.top).addScaledVector(p.dir,-(1-k)*105+sink);};
const halo=[...rk,mid].map(p=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(1,1,52,20,1,true),new THREE.MeshStandardMaterial({color:0xf1f1ea,transparent:true,opacity:0,roughness:1,depthWrite:false}));o.position.y=-92;p.add(o);return o;});
const NB=260,blob=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.6,1),M(0xf4f4ee),NB);blob.frustumCulled=false;sec.add(blob);const bs=[...Array(NB)].map(()=>[rnd()*6.283,rnd(),rnd(),rnd()]);
const conc=M(0xd9d6cb),cap=mesh(new THREE.CylinderGeometry(10,10,5,6),conc,sec);
function pierG(p){const G=new THREE.Group();mesh(new THREE.CylinderGeometry(9.4,10,5,6),conc,G).position.y=2.5;mesh(new THREE.BoxGeometry(7,20,11),conc,G).position.y=15;mesh(new THREE.BoxGeometry(10,4,18),conc,G).position.y=26.5;p.add(G);return G;}
const pierS=pierG(sec);
// Warren truss span, 150 m, road on top, rail inside
function spanG(){const G=new THREE.Group(),b=[],bar=(x1,y1,x2,y2,z,w)=>{const l=Math.hypot(x2-x1,y2-y1),q=new THREE.BoxGeometry(l,w,w);q.rotateZ(Math.atan2(y2-y1,x2-x1));q.translate((x1+x2)/2,(y1+y2)/2,z);b.push(q);};
 for(const z of [-6,6]){bar(-74,1,74,1,z,1.7);bar(-74,12,74,12,z,1.7);const n=8,s=148/n;for(let i=0;i<n;i++){bar(-74+i*s,1,-74+(i+.5)*s,12,z,1.1);bar(-74+(i+.5)*s,12,-74+(i+1)*s,1,z,1.1);}}
 mesh(mergeGeometries(b),M(0x8fa3b0,{metalness:.2}),G);mesh(new THREE.BoxGeometry(149.4,1.4,21),M(0xc9c9c4),G).position.y=13.6;mesh(new THREE.BoxGeometry(149.4,.2,18),M(0x4a4f55),G,false).position.y=14.45;mesh(new THREE.BoxGeometry(149.4,.8,10),M(0x7d8890),G).position.y=2;
 for(const z of [-10,10])mesh(new THREE.BoxGeometry(149.4,1.1,.5),M(0xefefe8),G,false).position.set(0,14.9,z);
 const d=[];for(let i=0;i<14;i++)d.push(new THREE.BoxGeometry(5,.1,.35).translate(-70+i*10.6,14.6,0));mesh(mergeGeometries(d),M(0xffffff),G,false);return G;}
const spS=[spanG(),spanG()];spS.forEach(s=>sec.add(s));
// hammer
const ham=new THREE.Group();{const c=(r,h,y,col)=>{mesh(new THREE.CylinderGeometry(r,r,h,24),M(col,{flatShading:false}),ham).position.y=y;};c(2.7,15,8.5,0x2b2f36);for(const y of [3,8,13])c(2.85,1.1,y,0xffc21a);c(2.2,3,.4,0x8d99a5);mesh(new THREE.CylinderGeometry(.18,.18,160,6),M(0x333333),ham,false).position.y=96;sec.add(ham);}
// worker for scale (1.7 m)
const man=new THREE.Group();{const s={flatShading:false};mesh(new THREE.CapsuleGeometry(.24,.5,4,10),M(0xe2452f,s),man).position.y=1.05;mesh(new THREE.SphereGeometry(.17,14,10),M(0xb97b50,s),man).position.y=1.58;mesh(new THREE.SphereGeometry(.19,14,8,0,6.3,0,1.5),M(0xffd02e,s),man).position.y=1.61;for(const x of [-.11,.11])mesh(new THREE.CylinderGeometry(.09,.08,.75,8),M(0x2d3a55,s),man).position.set(x,.38,0);sec.add(man);}
const plat=mesh(new THREE.BoxGeometry(9,.5,5),M(0xf0a53a),sec);
// 40-storey building
const bl=(()=>{const c=document.createElement('canvas');c.width=256;c.height=1920;const x=c.getContext('2d');x.fillStyle='#f3ead8';x.fillRect(0,0,256,1920);for(let f=0;f<40;f++){x.fillStyle='#c9b79a';x.fillRect(0,f*48,256,5);for(let k=0;k<6;k++){x.fillStyle=hash(f*7+k)<.3?'#ffd873':'#4a86a8';x.fillRect(14+k*40,f*48+14,27,25);}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,roughness:.9});return mesh(new THREE.BoxGeometry(20,120,12),[m,m,M(0xb55b41),M(0xb55b41),m,m],sec);})();
// ordinary short pillar (opening)
const bad=new THREE.Group();mesh(new THREE.CylinderGeometry(2.4,2.4,40,20),M(0xe0dccf,{flatShading:false}),bad).position.y=4;mesh(new THREE.BoxGeometry(16,2.6,10),M(0xc9c4b4),bad).position.y=25;sec.add(bad);

// ---------- whole bridge
const N=11,BX=i=>(i-(N-1)/2)*150;
{const w=mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-Math.PI/2),M(0x2f9ccb,{roughness:.35}),br);w.castShadow=false;
 const a=[];for(let i=0;i<1400;i++)a.push(new THREE.BoxGeometry(6+rnd()*16,.1,.7).translate((rnd()-.5)*2200,.15,(rnd()-.5)*1600));br.streak=mesh(mergeGeometries(a),new THREE.MeshBasicMaterial({color:0x9fdcf2}),br,false);
 for(const z of [-1500,1900])mesh(new THREE.BoxGeometry(6000,14,700),M(0x66ad4c),br,false).position.set(0,0,z);
 const tr=[];for(let i=0;i<160;i++)tr.push(new THREE.ConeGeometry(14+rnd()*10,40+rnd()*26,6).translate((rnd()-.5)*3200,26,-1180-rnd()*200));mesh(mergeGeometries(tr),M(0x3f8a3a),br,false);}
for(let i=0;i<N;i++)pierG(br).position.set(BX(i),-.5,0);
const spB=[...Array(N-1)].map((_,i)=>{const s=spanG();s.position.set((BX(i)+BX(i+1))/2,28,0);br.add(s);return s;});
const cars=[...Array(34)].map((_,i)=>{const G=new THREE.Group(),big=i%4===0,c=[0xe8402f,0xffc42e,0xffffff,0x2f7fe0,0x35b56a][i%5];mesh(new THREE.BoxGeometry(big?12:5.4,big?3.6:1.7,2.7),M(c),G).position.y=big?2.3:1.3;if(!big)mesh(new THREE.BoxGeometry(2.8,1.2,2.4),M(0x2a3340),G).position.y=2.6;br.add(G);G.k=[(i*47)%1500,i%2?1:-1,i%4<2?3:6.7];return G;});
const train=new THREE.Group();for(let i=0;i<7;i++)mesh(new THREE.BoxGeometry(21,4.6,3.6),M(i?0x2c8f52:0xd8382c),train).position.x=-i*22.5;br.add(train);

// ---------- shots: [t0,t1,posA,targetA,posB,targetB]
const t3b=at(3,'একেকটা'),t3a=at(3,'আর'),t3c=at(3,'মানে'),t4b=at(4,'ভার'),t5b=at(5,'আনা'),dh=[0,1,2].map(k=>at(5,'ধাম',k)),t5c=at(5,'একটু'),t6b=at(6,'তাই'),t6c=at(6,'ঠিক'),t7b=at(7,'হঠাৎ'),t7c=at(7,'বাইশটা'),t8b=at(8,'আর'),t9b=at(9,'আর'),t9c=at(9,'একে'),t10b=at(10,'কিন্তু');
const shots=[
 [0,S(2),[34,26,100],[0,3,0],[-20,20,84],[0,0,0]],
 [S(2),S(3),[-760,190,330],[-60,-10,0],[-640,120,230],[0,0,0]],
 [S(3),t3b,[34,40,90],[0,16,0],[12,14,60],[0,0,0]],
 [t3b,t3a,[7,17.5,15],[0,13.6,0],[-4,18,14],[0,13.6,0]],
 [t3a,S(4),[30,-30,262],[4,-46,0],[-26,-40,262],[6,-46,0]],
 [S(4),t4b,[-30,-30,236],[0,-50,0],[10,-30,225],[0,-44,0]],
 [t4b,S(5),[10,-60,190],[0,-72,0],[26,-70,150],[0,-84,0]],
 [S(5),t5b,[-30,-20,250],[0,-30,0],[-20,0,230],[0,-20,0]],
 [t5b,t5c,[30,30,84],[0,28,0],[22,26,62],[0,20,0]],
 [t5c,S(6),[36,-20,250],[0,-40,0],[-20,-30,250],[0,-44,0]],
 [S(6),t6b,[-30,-22,190],[0,-34,0],[10,-22,190],[0,-34,0]],
 [t6b,t6c,[-110,20,215],[0,-40,0],[95,30,220],[0,-44,0]],
 [t6c,S(7),[95,30,220],[0,-44,0],[60,14,235],[0,-44,0]],
 [S(7),t7b,[60,-10,230],[0,-44,0],[30,-40,200],[0,-60,0]],
 [t7b,t7c,[30,-60,150],[0,-80,0],[-26,-70,118],[0,-86,0]],
 [t7c,S(8),[-20,-40,245],[0,-50,0],[10,-40,245],[0,-50,0]],
 [S(8),t8b,[70,40,230],[0,-36,0],[-30,-10,225],[0,-44,0]],
 [t8b,S(9),[-34,-66,100],[0,-86,0],[30,-78,84],[0,-90,0]],
 [S(9),t9b,[70,50,120],[0,14,0],[50,44,125],[0,22,0]],
 [t9b,S(10),[-900,230,330],[-330,-20,0],[-700,210,360],[-100,0,0]],
 [S(10),t10b,[-420,110,170],[-120,24,0],[-250,84,150],[60,26,0]],
 [t10b,S(11),[46,54,170],[0,34,0],[30,-40,262],[0,-40,0]],
 [S(11),T.dur+1,[30,-40,262],[0,-40,0],[-20,-30,300],[0,-40,0]]];
const inS=(t,a,b)=>t>=a&&t<b;

// ---------- 2D helpers
const proj=p=>{const v=p.clone().project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H];};
const F=sz=>`700 ${sz}px Ador,"Baloo Da 2","Nirmala UI",sans-serif`;
function txt(s,x,y,sz,fill='#fff',sw=.2,stroke='#10202c',al='center'){g.font=F(sz);g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';if(sw){g.strokeStyle=stroke;g.lineWidth=sz*sw;g.strokeText(s,x,y);}g.fillStyle=fill;g.fillText(s,x,y);}
function pill(s,x,y,k,bg='#ffcf2e',fg='#16222c',sz=62){if(k<=0)return;k=back(k);g.font=F(sz);const w=g.measureText(s).width+sz*1.1,h=sz*1.6;x=clamp(x,w/2+30,W-w/2-30);g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='rgba(0,20,35,.28)';g.beginPath();g.roundRect(-w/2+5,-h/2+9,w,h,h*.3);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(-w/2,-h/2,w,h,h*.3);g.fill();txt(s,0,sz*.06,sz,fg,0);g.restore();}
function dim(a,b,k,col='#fff'){if(k<=0)return;const p=proj(a),q0=proj(b),q=[lerp(p[0],q0[0],k),lerp(p[1],q0[1],k)],an=Math.atan2(q0[1]-p[1],q0[0]-p[0]);for(const [c,w] of [['#10202c',16],[col,8]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...p);g.lineTo(...q);for(const e of [p,q]){g.moveTo(e[0]-Math.sin(an)*22,e[1]+Math.cos(an)*22);g.lineTo(e[0]+Math.sin(an)*22,e[1]-Math.cos(an)*22);}g.stroke();}}
function arrow(x,y,dx,dy,k,col,w=26){if(k<=0)return;const n=Math.max(w*1.6,Math.hypot(dx,dy)*eo(k));g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.globalAlpha=clamp(k*2);g.beginPath();g.moveTo(0,-w/2);g.lineTo(n-w,-w/2);g.lineTo(n-w,-w*1.15);g.lineTo(n+w*.6,0);g.lineTo(n-w,w*1.15);g.lineTo(n-w,w/2);g.lineTo(0,w/2);g.closePath();g.lineJoin='round';g.strokeStyle='#10202c';g.lineWidth=12;g.stroke();g.fillStyle=col;g.fill();g.restore();}
// captions: up to 3 words, spoken word yellow
const CH=[];for(const l of L){let c=[];l.w.forEach((w,i)=>{c.push(w);const len=c.reduce((a,b)=>a+b[0].length,0);if(c.length===3||len>13||/[।?!,]$/.test(w[0])||i===l.w.length-1){CH.push(c);c=[];}});}
function caption(t){const i=CH.findIndex((c,k)=>t>=c[0][1]-.03&&t<(CH[k+1]?CH[k+1][0][1]-.03:T.dur));if(i<0)return;const c=CH[i];if(t>c[c.length-1][2]+.7)return;const sz=88,sp=24;g.font=F(sz);const ws=c.map(w=>g.measureText(w[0]).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(c.length-1),f=Math.min(1,960/tot),k=.9+.1*back(seg(t,c[0][1]-.03,c[0][1]+.12));g.save();g.translate(W/2,1440);g.scale(f*k,f*k);let x=-tot/2;c.forEach((w,j)=>{const on=t>=w[1]-.03&&(j===c.length-1||t<c[j+1][1]-.03);txt(w[0],x+ws[j]/2,0,sz,on?'#ffd92e':'#fff',.24);x+=ws[j]+sp;});g.restore();}
function person2D(x,y,s,sp,tilt){g.save();g.translate(x,y);g.rotate(tilt);g.lineCap='round';g.strokeStyle='#2d3a55';g.lineWidth=s*.2;g.beginPath();g.moveTo(0,-s*.95);g.lineTo(-s*sp,0);g.moveTo(0,-s*.95);g.lineTo(s*sp,0);g.stroke();g.strokeStyle='#e2452f';g.lineWidth=s*.42;g.beginPath();g.moveTo(0,-s*1.65);g.lineTo(0,-s*1.05);g.stroke();g.lineWidth=s*.14;g.beginPath();g.moveTo(0,-s*1.7);g.lineTo(-s*.5,-s*1.2);g.moveTo(0,-s*1.7);g.lineTo(s*.5,-s*1.2);g.stroke();g.fillStyle='#b97b50';g.beginPath();g.arc(0,-s*2.15,s*.27,0,7);g.fill();g.fillStyle='#20242c';g.beginPath();g.arc(0,-s*2.2,s*.28,Math.PI,0);g.fill();g.restore();}

window.render=t=>{
 const sh=shots.find(s=>inS(t,s[0],s[1]))||shots[shots.length-1],k=ss(seg(t,sh[0],sh[1]));
 const bm=inS(t,S(2),S(3))||inS(t,t9b,t10b);sec.visible=!bm;br.visible=bm;
 const A=V(...sh[2]).lerp(V(...sh[4]),k),B=V(...sh[3]).lerp(V(...sh[5]),k);
 if(QC){const c=QC.split(',').map(Number);A.set(c[0],c[1],c[2]);B.set(c[3],c[4],c[5]);}
 let shake=0;for(const h of dh)if(t>h)shake+=Math.exp(-(t-h)*9);
 A.y+=Math.sin(t*90)*shake*.5;cam.position.copy(A);cam.lookAt(B);cam.updateMatrixWorld();
 const sc=bm?420:130;sun.target.position.copy(bm?V(B.x,0,0):V(0,-30,0));sun.position.copy(sun.target.position).add(bm?V(-220,420,300):V(-70,140,170));Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc,near:1,far:1400});sun.shadow.camera.updateProjectionMatrix();
 if(!bm){
  const op=t<S(2),z=op?0:-16,ero=ss(seg(t,at(1,'স্রোত'),S(2)-.6)),d=op?ero*15:0;
  setSoil(d,z);setWater(d,z,t);
  zRed.position.z=zGreen.position.z=z+.4;clay.position.z=z+.3;
  for(let i=0;i<NF;i++){const f=fs[i],x=(f[0]+t*34*f[3])%250-125,y=lerp(dipf(x,d)+1,WL-.8,f[1]);mt.compose(V(x,y,z+1+f[2]),qI,O1);flow.setMatrixAt(i,mt);}flow.instanceMatrix.needsUpdate=true;
  bad.visible=op;if(op){const ti=ei(seg(t,at(1,'পিলার',1)-.5,S(2)+.1));bad.position.set(5*ti,-2*ti,1.2);bad.rotation.z=-.5*ti;}
  // scoured grains (opening) / loose top soil (line 4)
  const lo=seg(t,at(4,'বড়'),t4b);grain.visible=(op&&ero>0)||(lo>0&&t<S(5));
  if(grain.visible)for(let i=0;i<NG;i++){const a=gs[i],f=(a[0]+t*.55)%1;let p,s;if(op){const x=(a[1]-.5)*20+f*46;p=V(x,dipf((a[1]-.5)*20,d)+Math.sin(f*3)*7*a[2]+.5,1+a[3]*8);s=(1-f)*1.5*clamp(ero*3);}else{p=V((a[1]-.5)*110+f*26,-60*a[2]+Math.sin(t*5+i)*1.1,z+1.2);s=1.9*Math.sin(f*3.14)*lo;}mt.compose(p,qI,V(s,s,s));grain.setMatrixAt(i,mt);}grain.instanceMatrix.needsUpdate=true;
  // single pile
  let y=HOLE,rz=0;single.visible=!op&&t<t6b;
  if(t<t3b)y=HOLE+lerp(105,0,ss(seg(t,S(3)+.5,t3b)));
  else if(inS(t,S(5),t5b))y=HOLE+60;
  else if(inS(t,t5b,t5c)){y=HOLE+10;dh.forEach(h=>{y-=3.2*eo(seg(t,h,h+.16));});}
  else if(inS(t,t5c,S(6)))y=HOLE+lerp(85,0,seg(t,t5c,S(6)-.5));
  if(inS(t,at(6,'ভূমিকম্প'),t6b))rz=Math.sin(t*15)*.045*ss(seg(t,at(6,'পাশ')-.5,at(6,'পাশ')+.2));
  single.position.set(0,y,0);single.rotation.z=rz;
  man.visible=plat.visible=inS(t,t3b,t3a);plat.position.set(6.6,HOLE-.45,0);man.position.set(3.6,HOLE-.2,.6);
  ham.visible=inS(t,S(5)+.3,S(6));if(ham.visible){let lift=0;if(t<t5b)lift=40;else if(t<t5c){lift=30*(1-eo(seg(t,t5b,t5b+1)));const nx=dh.find(h=>h>t);if(nx){const u=seg(t,nx-.42,nx);if(u>0)lift=Math.max(lift,9*Math.sin(Math.PI*Math.pow(u,.45)));}}else lift=5*Math.sin(Math.PI*((t-t5c)%.42)/.42);ham.position.set(0,y+.6+lift,0);}
  bl.visible=inS(t,t3c-.1,S(4));bl.position.set(22,lerp(-260,HOLE-60,ss(seg(t,t3c-.1,t3c+1.1))),-4);
  // raked piles
  const step=(t6c-t6b-.3)/6.6,t7w=at(7,'পাইল');rk.forEach((p,i)=>{const b=t6b+.1+i*step,q=t<t6b?0:ss(seg(t,b,b+step*1.6));drive(p,q,3.5*ss(seg(t,t7w,t7w+1.6))*(t<S(8)?1:0));const bad7=seg(t,t7w,t7w+.4)*(t<S(8)?1:0);p.m.color.set(0x5d7385).lerp(new THREE.Color(0xe23b2e),bad7*.85);p.m.emissive.set(0xff2a10).multiplyScalar(bad7*.18);});
  drive(mid,t<S(8)?0:ss(seg(t,at(8,'মাঝখানে'),t8b-.35)));
  cap.visible=t>=t6c&&t<S(9);cap.position.y=HOLE+1.5+(inS(t,S(8),t8b)?45*(1-ss(seg(t,t8b-.4,t8b-.05))):50*(1-eo(seg(t,t6c,t6c+.8))));
  // grout
  const gk=seg(t,t8b+.6,S(9)-.3);halo.forEach((h,i)=>{const r=1.75+2.6*ss(gk)+Math.sin(i*2)*.2;h.visible=gk>0;h.scale.set(r,1,r);h.material.opacity=t>=S(9)?.35:.6*ss(gk*1.5);});
  blob.visible=gk>0&&t<S(9);if(blob.visible){sec.updateMatrixWorld(true);for(let i=0;i<NB;i++){const b=bs[i],p=[...rk,mid][i%7],f=(b[1]+t*.5)%1,r=1.6+f*3.6,c=p.localToWorld(V(Math.cos(b[0])*r,-68-b[2]*50,Math.sin(b[0])*r)),s=(.5+b[3])*Math.sin(f*3.14)*clamp(gk*4);mt.compose(c,qI,V(s,s,s));blob.setMatrixAt(i,mt);}blob.instanceMatrix.needsUpdate=true;}
  const pu=t>=S(9)?back(seg(t,S(9)+.1,S(9)+1.3),1.1):0;pierS.visible=pu>0;pierS.scale.y=Math.max(.01,pu);pierS.position.y=HOLE-1;spS.forEach((s,i)=>{s.visible=t>=t10b;s.position.set(i?75:-75,HOLE+27.5,0);});
  zRed.material.opacity=inS(t,S(4),S(5))?.36*ss(seg(t,at(4,'উপরের')-.1,at(4,'উপরের')+.5)):0;zGreen.material.opacity=inS(t,S(4),S(5))?.34*ss(seg(t,t4b-.1,t4b+.4)):0;
  clay.material.opacity=t<t7b?0:.94*ss(seg(t,t7b+.3,t7b+1.1));
 }else{
  br.streak.position.x=(t*14)%60;
  const drop=inS(t,t9b,S(10)),ta=t9b+.35,tb=S(10)-.35;
  spB.forEach((s,i)=>{const b=lerp(ta,tb-.6,i/(N-2)),q=drop?seg(t,b,b+.55):1;s.visible=q>0;s.position.y=28.2+(1-ei(q))*120;});
  cars.forEach(c=>{c.visible=!drop;const [o,dr,zz]=c.k;c.position.set(dr*(((o+t*34)%1500)-750),42.7,dr*zz);});train.visible=!drop;train.position.set((t<S(3)?-160:-120)+(t-(t<S(3)?S(2):S(10)))*42,33.2,0);}
 R.render(scene,cam);
 if(CLEAN){g.clearRect(0,0,W,H);return;}

 // ---------- 2D layer
 g.clearRect(0,0,W,H);g.save();
 const P=(i,q,n=0,d=.4)=>{const a=at(i,q,n);return seg(t,a,a+d);};
 if(t<S(2)){const p=proj(V(0,-11,2)),q=P(1,'স্রোত');arrow(60,800,240,0,q,'#49c8ff',40);pill('স্রোত',180,690,q,'#49c8ff');pill('মাটি নেই!',p[0]+260,Math.min(1290,p[1]+60),P(1,'ধুয়ে'),'#ff5a45','#fff');}
 if(inS(t,S(2),S(3))){const q=back(seg(t,S(2)+.3,S(2)+.7));g.save();g.translate(W/2,480);g.scale(q,q);txt('?',0,0,380,'#ffd92e',.14);g.restore();}
 if(inS(t,at(3,'নাম'),t3b))pill('পাইল',760,620,P(3,'নাম'));
 if(inS(t,t3b,t3a)){const q=seg(t,at(3,'তিন')-.1,at(3,'তিন')+.35),p=proj(V(0,HOLE+.5,0));dim(V(-1.7,HOLE+.6,0),V(1.7,HOLE+.6,0),eo(q),'#ffd92e');pill('৩ মিটার',p[0],p[1]-210,q);}
 if(inS(t,t3a,S(4))){const p=proj(V(-9,-40,0));dim(V(-9,HOLE,0),V(-9,HOLE-PL,0),eo(P(3,'প্রায়',0,.8)),'#ffd92e');pill('১২০ মিটার',p[0]-170,p[1],P(3,'একশ'));if(t>t3c){const p2=proj(V(22,HOLE+6,0));pill('৪০ তলা',p2[0],p2[1]-40,seg(t,t3c+.6,t3c+1));}}
 if(inS(t,S(4),S(5))){if(t<t4b){const q=seg(t,at(4,'বাষট্টি')-.1,at(4,'বাষট্টি')+.4),p=proj(V(16,-31,-10));dim(V(16,0,-10),V(16,-62,-10),eo(q));pill('৬২ মিটার',p[0]+190,p[1],q,'#ff5a45','#fff');}else{for(const sx of [-1,1])for(let i=0;i<3;i++){const p=proj(V(sx*7,-76-i*13,0));arrow(p[0],p[1]+50+Math.sin(t*6)*8,0,-95,seg(t,t4b+.1+i*.12,t4b+.5+i*.12),'#3ddc84',28);}pill('ভার নেয় এখানে',W/2,420,seg(t,t4b+.2,t4b+.6),'#3ddc84');}}
 if(inS(t,t5b,t5c)){if(t<dh[0]-.1)pill('হাইড্রোলিক হাতুড়ি',W/2,230,P(5,'হাইড্রোলিক'));dh.forEach((h,i)=>{const u=t-h;if(u>=0&&u<.55){const p=proj(V(0,24,0)),q=eo(u/.3);g.save();g.globalAlpha=1-seg(u,.3,.55);g.strokeStyle='#fff';g.lineWidth=16*(1-u);for(let k=0;k<12;k++){const a=k*Math.PI/6+.2*i;g.beginPath();g.moveTo(p[0]+Math.cos(a)*(120+120*q),p[1]+Math.sin(a)*(120+120*q));g.lineTo(p[0]+Math.cos(a)*(170+230*q),p[1]+Math.sin(a)*(170+230*q));g.stroke();}g.translate(W/2+[-230,230,0][i],[520,430,360][i]);g.rotate([-.12,.1,0][i]);g.scale(.6+.5*q,.6+.5*q);txt('ধাম!',0,0,190,'#ffd92e',.18,'#c2271a');g.restore();}});}
 if(inS(t,at(6,'ভূমিকম্প'),t6b)){const q=P(6,'পাশ'),s=Math.sin(t*15)*22;arrow(70+s,800,240,0,q,'#ff5a45',44);arrow(1010+s,1060,-240,0,q,'#ff5a45',44);}
 if(inS(t,t6b,t6c)){const n=clamp(Math.floor((t-t6b-.1)/((t6c-t6b-.3)/6.6))+1,1,6);pill(`${bn(n)}টা পাইল`,W/2,330,seg(t,t6b+.1,t6b+.4));}
 if(inS(t,t6c,S(7))){const a=at(6,'পা',1),q=back(seg(t,t6c+.1,t6c+.5)),o=ss(seg(t,a-.2,a+.3));g.save();g.translate(W/2,470);g.scale(q,q);g.fillStyle='#fff';g.strokeStyle='#10202c';g.lineWidth=10;g.beginPath();g.roundRect(-330,-250,660,500,50);g.fill();g.stroke();g.save();g.clip();g.fillStyle='#bfe7f8';g.fillRect(-330,-250,660,400);g.fillStyle='#7cc06a';for(let i=0;i<5;i++){const x=470-((t*420+i*190)%950);g.beginPath();g.arc(x,60,70,Math.PI,0);g.fill();}g.fillRect(-330,60,660,95);g.fillStyle='#e8402f';g.fillRect(-330,150,660,110);g.fillRect(-330,-250,660,60);for(const x of [-200,200])g.fillRect(x-9,-250,18,500);g.restore();person2D(0,150,125,.16+.5*o,Math.sin(t*9)*.22*(1-o));g.restore();}
 if(inS(t,t7b,t7c))pill('কাদামাটির স্তর!',W/2,360,P(7,'কাদামাটির'),'#55525f','#fff',74);
 if(inS(t,t7c,S(8))){g.save();g.globalAlpha=seg(t,t7c,t7c+.3);g.fillStyle='rgba(12,26,38,.86)';g.beginPath();g.roundRect(90,220,900,440,44);g.fill();const n=Math.floor(22*seg(t,t7c+.15,t7c+1.2));for(let i=0;i<40;i++){const x=152+(i%10)*86,y=300+(i/10|0)*72;g.fillStyle=i<n?'#ff5a45':'#8ea3b2';g.fillRect(x-26,y-18,52,11);g.fillRect(x-9,y-8,18,40);}txt(`${bn(n)}টা পিলার`,W/2,600,70,'#ffd92e',0);g.restore();}
 if(inS(t,S(8),t8b))pill('৭ নম্বর পাইল',W/2,330,seg(t,at(8,'মাঝখানে')+.2,at(8,'মাঝখানে')+.6));
 if(inS(t,t8b,S(9)))pill('সিমেন্টের মিশ্রণ',W/2,330,P(8,'সিমেন্টের'),'#f4f4ee');
 if(inS(t,t9b,S(10))){if(t<t9c)pill('১৫০ মিটার',W/2,330,P(9,'দেড়শ'));else{const n=Math.max(1,Math.round(41*seg(t,t9c,at(9,'একচল্লিশটা')+.1))),q=back(seg(t,t9c,t9c+.3));g.save();g.translate(W/2,400);g.scale(q,q);txt(bn(n)+'টা',0,0,200,'#ffd92e',.16);g.restore();}}
 if(inS(t,at(10,'নদীর'),S(11)))for(const x of [130,950])arrow(x,860+Math.sin(t*5)*18,0,230,P(10,'নদীর'),'#ffd92e',40);
 if(t>=S(11)){g.fillStyle=`rgba(8,24,36,${.55*seg(t,S(11),S(11)+.4)})`;g.fillRect(0,0,W,H);pill('এরপর কোনটা?',W/2,300,seg(t,S(11)+.1,S(11)+.5),'#ffcf2e','#16222c',84);
  const card=(x,q,n,nm,draw)=>{if(q<=0)return;q=back(q);g.save();g.translate(x,800);g.scale(q,q);g.fillStyle='#fff';g.beginPath();g.roundRect(-225,-330,450,660,44);g.fill();g.fillStyle='#d6f0fb';g.beginPath();g.roundRect(-200,-305,400,430,30);g.fill();draw();g.fillStyle='#e8402f';g.beginPath();g.arc(-150,-255,48,0,7);g.fill();txt(n,-150,-252,62,'#fff',0);txt(nm,0,225,70,'#16222c',0);g.restore();};
  card(285,P(11,'টিউবওয়েলে'),'১','টিউবওয়েল',()=>{g.fillStyle='#9c6a3c';g.fillRect(-200,30,400,95);g.fillStyle='#2f7d4f';g.fillRect(-28,-120,56,170);g.fillRect(-44,-150,88,40);g.fillRect(20,-95,95,26);g.fillRect(95,-95,24,50);g.save();g.translate(0,-150);g.rotate(-.35+.3*Math.sin(t*5));g.fillRect(-170,-12,190,24);g.restore();g.fillStyle='#34b3ea';g.fillRect(98,-45,18,110);});
  card(795,P(11,'ষাট'),'২','ষাট গম্বুজ',()=>{g.fillStyle='#b5633f';g.fillRect(-170,-40,340,150);for(let r=0;r<2;r++)for(let i=0;i<5-r;i++){g.beginPath();g.arc(-136+r*34+i*68,-40-r*30,34,Math.PI,0);g.fillStyle=r?'#a45636':'#c57248';g.fill();}g.fillStyle='#5a2c1b';for(let i=0;i<5;i++){g.beginPath();g.arc(-136+i*68,40,20,Math.PI,0);g.rect(-156+i*68,40,40,70);g.fill();}g.fillStyle='#b5633f';for(const x of [-182,182]){g.fillRect(x-18,-90,36,200);g.beginPath();g.arc(x,-90,22,Math.PI,0);g.fill();}});}
 txt('Bangla Orbit',60,120,40,'#fff',.18,'#10202c','left');
 caption(t);g.restore();
};
window.render(0);window.READY=true;
