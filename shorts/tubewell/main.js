// Tube-well: cutaway ground section + hand pump + drilling + village aerial + 2D labels. Pure function of t. 1 unit = 1 m, ground at y=0, cut face z=0.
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
await document.fonts.load('700 60px Ador','টিউবওয়েল');
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;document.body.appendChild(R.domElement);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.appendChild(cv);const g=cv.getContext('2d');
const scene=new THREE.Scene();
{const c=document.createElement('canvas');c.width=4;c.height=512;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#4fb4ea');q.addColorStop(.6,'#bfe7f8');q.addColorStop(1,'#eef8f0');x.fillStyle=q;x.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;}
const cam=new THREE.PerspectiveCamera(35,W/H,.05,4000);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9a184,1.9));
const sun=new THREE.DirectionalLight(0xfff0d8,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,flatShading:true,...o});
const mesh=(G,m,p,sh=true)=>{const o=new THREE.Mesh(G,m);o.castShadow=o.receiveShadow=sh;p&&p.add(o);return o;};
const rnd=mulberry(7);

// ---------- ground block (front face = cut section)
const LAY=[[0,'#7a5232'],[-2,'#a5805b'],[-20,'#e8cf8e'],[-42,'#7f6c60'],[-60,'#dcc792']];
const SAND1=[-42,-20],CLAY2=[-60,-42],SAND2=[-95,-60];
{const c=document.createElement('canvas');c.width=1600;c.height=1900;const x=c.getContext('2d'),py=v=>-v*20;
 LAY.forEach(([a,col],i)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,1900);for(let X=0;X<=1600;X+=16)x.lineTo(X,i===0?0:py(a)+Math.sin(X*.013+i)*8+Math.sin(X*.041)*4);x.lineTo(1600,1900);x.fill();});
 for(let i=0;i<14000;i++){const X=rnd()*1600,Y=rnd()*1900,v=-Y/20,sand=(v<-20&&v>-42)||v<-60;x.fillStyle=sand?(rnd()<.5?'rgba(120,90,40,.25)':'rgba(255,250,225,.4)'):(rnd()<.5?'rgba(50,30,10,.16)':'rgba(255,240,200,.12)');const r=sand?1.5+rnd()*2:1+rnd()*3;x.fillRect(X,Y,r,r);}
 for(let i=0;i<900;i++){const X=rnd()*1600,Y=rnd()*1900,v=-Y/20;if((v<-20&&v>-42)||v<-60){x.fillStyle='rgba(70,170,230,.35)';x.beginPath();x.arc(X,Y,2+rnd()*2.5,0,7);x.fill();}}
 for(let i=0;i<60;i++){const Y=py(-3-rnd()*16);x.strokeStyle='rgba(80,55,30,.25)';x.lineWidth=2;x.beginPath();x.moveTo(rnd()*1600,Y);x.lineTo(rnd()*1600,Y+rnd()*6);x.stroke();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const side=M(0x8a6440,{roughness:1}),top=M(0x79b84f,{roughness:1});
 const b=mesh(new THREE.BoxGeometry(80,95,30),[side,side,top,side,new THREE.MeshStandardMaterial({map:t,roughness:1}),side],scene);b.position.set(0,-47.5,-15);b.castShadow=false;}
// grass + village behind
{const gr=mesh(new THREE.PlaneGeometry(900,700).rotateX(-Math.PI/2),M(0x79b84f,{roughness:1}),scene);gr.position.set(0,-.01,-380);gr.castShadow=false;
 const huts=[];[[-14,-12],[13,-16],[-26,-30],[24,-34],[2,-42],[-40,-55],[44,-60]].forEach(([x,z],i)=>{const G=new THREE.Group();mesh(new THREE.BoxGeometry(5,2.8,4),M([0xe9d6ae,0xd8c7a2,0xf0e2c0][i%3]),G).position.y=1.4;const r=mesh(new THREE.ConeGeometry(4.4,2.6,4),M([0xb5633f,0x8a6a3e,0x5f8f9e][i%3]),G);r.position.y=4.1;r.rotation.y=Math.PI/4;mesh(new THREE.BoxGeometry(1.1,1.8,.1),M(0x5a3a22),G).position.set(0,.9,2.01);G.position.set(x,0,z);G.rotation.y=hash(i)*.6-.3;scene.add(G);});
 const tr=[];for(let i=0;i<90;i++){const x=(rnd()-.5)*200,z=-8-rnd()*160;if(Math.abs(x)<6&&z>-20)continue;const h=6+rnd()*6;tr.push(new THREE.CylinderGeometry(.18,.25,h*.6,5).translate(x,h*.3,z));}
 mesh(mergeGeometries(tr),M(0x7a5a3a),scene);
 const cr=[];for(let i=0;i<90;i++){const x=(rnd()-.5)*200,z=-8-rnd()*160;if(Math.abs(x)<6&&z>-20)continue;cr.push(new THREE.IcosahedronGeometry(1.8+rnd()*1.6,0).translate(x,5+rnd()*3,z));}
 mesh(mergeGeometries(cr),M(0x3f8a3a),scene);
 const pond=mesh(new THREE.CircleGeometry(12,40).rotateX(-Math.PI/2),M(0x3aa4d4,{roughness:.3}),scene,false);pond.position.set(30,.03,-22);}

// ---------- water level line + zones on the cut face
const zone=(y0,y1,col)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(80,y1-y0),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false}));o.position.set(0,(y0+y1)/2,.03);scene.add(o);return o;};
const zAs=zone(SAND1[0],SAND1[1],0xff3b2f),zSafe=zone(SAND2[0],SAND2[1],0x37d67a),zSand=zone(SAND1[0],SAND1[1],0x49c8ff);
const wlv=mesh(new THREE.BoxGeometry(80,.18,.1),new THREE.MeshBasicMaterial({color:0x1f8fe0}),scene,false);

// ---------- pipes
const PR=.14,steel=M(0x8b98a3,{metalness:.3,roughness:.45,flatShading:false});
function pipeG(){const G=new THREE.Group();G.body=mesh(new THREE.CylinderGeometry(PR,PR,1,16),steel,G);
 const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');x.fillStyle='#9aa7b2';x.fillRect(0,0,64,256);x.fillStyle='#2b3640';for(let i=0;i<16;i++)x.fillRect(0,8+i*16,64,6);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
 G.strM=new THREE.MeshStandardMaterial({map:tx,roughness:.5,emissive:0x000000});G.str=mesh(new THREE.CylinderGeometry(PR*1.08,PR*1.08,4,16),G.strM,G);
 G.wat=mesh(new THREE.CylinderGeometry(PR*.8,PR*.8,1,12),new THREE.MeshBasicMaterial({color:0x3fb4f0}),G,false);G.wat.position.z=PR*.35;
 G.set=(top,bot,wt)=>{const h=Math.max(.01,top-bot);G.body.scale.y=h;G.body.position.y=(top+bot)/2;G.str.position.y=bot+2;G.str.visible=h>4.2;const w=clamp(wt,bot,top);G.wat.visible=w>bot+.05;G.wat.scale.y=Math.max(.01,w-bot);G.wat.position.y=(w+bot)/2;};
 scene.add(G);return G;}
const P1=pipeG(),P2=pipeG();P2.position.x=2.0;

// ---------- hand pump (No.6 style)
function pumpG(col){const G=new THREE.Group(),m=M(col,{flatShading:false,roughness:.5,transparent:true});G.m=m;
 G.plat=mesh(new THREE.CylinderGeometry(1.05,1.15,.3,24),M(0xcfcac0),G);G.plat.position.y=.15;
 mesh(new THREE.CylinderGeometry(.24,.24,.06,16),m,G).position.y=.33;
 G.bodyM=mesh(new THREE.CylinderGeometry(.16,.16,.75,20,1,true),m,G);G.bodyM.position.y=.72;
 mesh(new THREE.CylinderGeometry(.2,.2,.08,16),m,G).position.y=1.12;
 const sp=mesh(new THREE.CylinderGeometry(.045,.045,.42,10),m,G);sp.rotation.z=-Math.PI/2.4;sp.position.set(.32,.92,0);
 G.tipM=M(col,{flatShading:false,roughness:.5});G.tip=mesh(new THREE.CylinderGeometry(.06,.05,.14,10),G.tipM,G);G.tip.position.set(.52,.84,0);
 G.hd=new THREE.Group();G.hd.position.set(0,1.22,0);G.add(G.hd);mesh(new THREE.BoxGeometry(1.45,.07,.07),m,G.hd).position.x=-.6;mesh(new THREE.SphereGeometry(.07,10,8),M(0x222222),G.hd).position.x=-1.32;
 mesh(new THREE.BoxGeometry(.06,.24,.06),m,G).position.set(0,1.18,.0);
 // internals
 G.pis=mesh(new THREE.CylinderGeometry(.145,.145,.05,16),M(0x555b63,{flatShading:false}),G,false);
 G.rod=mesh(new THREE.CylinderGeometry(.015,.015,1,6),M(0x777777),G,false);
 G.col=mesh(new THREE.CylinderGeometry(.14,.14,1,16),new THREE.MeshBasicMaterial({color:0x3fb4f0,transparent:true,opacity:.85}),G,false);
 G.valve=mesh(new THREE.CylinderGeometry(.14,.14,.025,16),M(0xe23b2e),G,false);G.valve.position.y=.38;
 G.inner=[G.pis,G.rod,G.col,G.valve];
 G.stream=mesh(new THREE.CylinderGeometry(.035,.05,1,10),new THREE.MeshBasicMaterial({color:0x5cc6f4,transparent:true,opacity:.9}),G,false);
 G.bucket=mesh(new THREE.CylinderGeometry(.2,.16,.3,18,1,true),M(0xe8402f,{side:THREE.DoubleSide,flatShading:false}),G);G.bucket.position.set(.55,.45,0);
 scene.add(G);return G;}
const pump=pumpG(0x2f7d4f),pump2=pumpG(0x2f7d4f);pump2.position.x=2.0;pump2.bucket.visible=false;
function pumpPose(G,a,inside,water){G.hd.rotation.z=a;const py=.55+(a+.35)*.45;G.pis.position.y=py;G.rod.scale.y=1.12-py;G.rod.position.y=(1.12+py)/2;
 G.inner.forEach(o=>o.visible=inside>0);G.m.opacity=1-.78*inside;G.m.depthWrite=inside<.5;
 const cw=clamp(water,.38,py);G.col.visible=inside>0&&cw>.4;G.col.scale.y=Math.max(.01,cw-.38);G.col.position.y=(cw+.38)/2;
 G.valve.rotation.x=0;}

// ---------- drilling rig
const rig=new THREE.Group();scene.add(rig);
{const bam=M(0xc9a85a);const leg=(x,z)=>{const a=V(x,0,z),b=V(0,6.2,-.3),d=b.clone().sub(a),o=mesh(new THREE.CylinderGeometry(.07,.09,d.length(),6),bam,rig);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());};
 leg(-2.2,.9);leg(2.2,.9);leg(0,-2.4);
 rig.post=mesh(new THREE.CylinderGeometry(.08,.08,2.2,6),bam,rig);rig.post.position.set(-2.6,1.1,.2);
 rig.lev=new THREE.Group();rig.lev.position.set(-2.6,2.2,.2);rig.add(rig.lev);mesh(new THREE.CylinderGeometry(.06,.06,4.4,6),bam,rig.lev).rotation.z=Math.PI/2;rig.lev.children[0].position.x=.6;}
function manG(shirt){const G=new THREE.Group(),s={flatShading:false};mesh(new THREE.CapsuleGeometry(.22,.48,4,10),M(shirt,s),G).position.y=1.05;mesh(new THREE.SphereGeometry(.16,14,10),M(0xb97b50,s),G).position.y=1.56;mesh(new THREE.SphereGeometry(.17,14,8,0,6.3,0,1.4),M(0x1f1f24,s),G).position.y=1.6;for(const x of [-.1,.1])mesh(new THREE.CylinderGeometry(.08,.07,.75,8),M(0x6b5a3e,s),G).position.set(x,.38,0);G.arm=mesh(new THREE.CylinderGeometry(.05,.05,.6,6),M(0xb97b50,s),G);scene.add(G);return G;}
const m1=manG(0xe2452f),m2=manG(0x2f7fe0);
const hand=mesh(new THREE.SphereGeometry(.13,12,10),M(0xb97b50,{flatShading:false}),scene);
const NM=160,mud=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.022,0),M(0x8a6a48),NM);mud.frustumCulled=false;scene.add(mud);const ms=[...Array(NM)].map(()=>[rnd(),rnd(),rnd(),rnd()]);
const mt=new THREE.Matrix4(),qI=new THREE.Quaternion();

// ---------- aerial pumps
const NA=420,ap=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.5,2.6,8),M(0x2f7d4f),NA);ap.frustumCulled=false;ap.castShadow=true;scene.add(ap);
const apos=[...Array(NA)].map(()=>{let x,z;do{x=(rnd()-.5)*420;z=-rnd()*330+20;}while(Math.abs(x)<12&&z>-10);return [x,z,rnd()];}).sort((a,b)=>Math.hypot(a[0],a[1]+40)-Math.hypot(b[0],b[1]+40));

// ---------- shots: [t0,t1,posA,targetA,posB,targetB]
const a1c=at(1,'কিন্তু'),a2m=at(2,'মিস্ত্রিরা'),a2o=at(2,'ওঠানামা'),a2h=at(2,'হাত'),a2k=at(2,'কাদাপানি'),a2p=at(2,'পাইপ',1),a3s=at(3,'স্তরে'),a3e=at(3,'এখানেই'),a4c=at(4,'ছিদ্রওয়ালা'),a5h=at(5,'হাতল'),a5c=at(5,'চাপ'),a5b=at(5,'বাইরের'),a5t=at(5,'ঠেলে'),a5v=at(5,'ভাল্ভ'),a6s=at(6,'সীমা'),a6d=at(6,'শুকনো'),a6j=at(6,'যত'),a7b=at(7,'বসল'),a7k=at(7,'কোটি'),a7p=at(7,'পুকুরের'),a7n=at(7,'নব্বইয়ের'),a7o=at(7,'অগভীর'),a8r=at(8,'রং'),a8l=at(8,'লাল'),a8s=at(8,'সবুজ'),a8g=at(8,'গভীর'),a8n=at(8,'নিরাপদ');
const shots=[
 [0,a1c,[2.6,1.45,3.2],[.1,.75,0],[2.0,1.2,2.6],[.15,.7,0]],
 [a1c,S(2),[3,1,6],[0,0,0],[2,-12,48],[0,-15,0]],
 [S(2),a2m,[2,-10,46],[0,-12,0],[4,3,14],[0,1.5,0]],
 [a2m,a2h,[-7,3.6,13],[-.8,2.2,0],[6,2.8,12],[-.6,2.4,0]],
 [a2h,a2p,[1.3,2.4,2.6],[0,1.9,0],[1.6,2.1,2.2],[0,1.8,0]],
 [a2p,S(3),[3,2,16],[0,-2,0],[3,-6,30],[0,-12,0]],
 [S(3),a3e,[3,-8,30],[0,-14,0],[2,-22,30],[0,-28,0]],
 [a3e,S(4),[2,-26,20],[0,-30,0],[-2,-28,18],[0,-30,0]],
 [S(4),S(5),[-2,-28,14],[0,-30,0],[1.5,-30,7],[0,-30.5,0]],
 [S(5),a5c,[1.2,1.6,3],[0,.8,0],[1.4,1.3,2.6],[0,.8,0]],
 [a5c,a5b,[1.5,1.15,2.9],[0,.78,0],[1.1,1.0,2.6],[0,.75,0]],
 [a5b,a5v,[2.5,0,11],[0,-2.5,0],[1.6,.4,4.5],[0,0,0]],
 [a5v,S(6),[1.0,.75,1.9],[0,.5,0],[.8,.7,1.8],[0,.5,0]],
 [S(6),a6d,[2.5,-2,15],[0,-3.5,0],[2,-3,17],[0,-4,0]],
 [a6d,a6j,[2,-3,17],[0,-4,0],[3,-4,19],[0,-5,0]],
 [a6j,S(7),[2.2,1.4,3.4],[.1,.8,0],[2.0,1.3,3],[.1,.8,0]],
 [S(7),a7n,[0,30,40],[0,0,-30],[30,140,130],[0,0,-100]],
 [a7n,S(8),[3,-12,60],[0,-16,0],[-3,-16,62],[0,-20,0]],
 [S(8),a8g,[1.1,2.4,11.5],[1.1,.7,0],[1.1,2.1,10.5],[1.1,.7,0]],
 [a8g,T.dur+1,[10,-20,66],[1,-30,0],[-8,-54,88],[1,-60,0]]];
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
// magnified circle: grains with water between; mode 'sand' | 'screen'
const GR=[];{const r2=mulberry(3);for(let y=-5;y<=5;y++)for(let x=-6;x<=6;x++)GR.push([x*62+(y%2)*31+(r2()-.5)*16,y*56+(r2()-.5)*14,24+r2()*9,r2()]);}
function inset(cx,cy,r,k,mode,t,wk=1){if(k<=0)return;k=back(k);g.save();g.translate(cx,cy);g.scale(k,k);
 g.fillStyle='rgba(0,20,35,.3)';g.beginPath();g.arc(8,14,r+14,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,r+14,0,7);g.fill();g.beginPath();g.arc(0,0,r,0,7);g.save();g.clip();
 g.fillStyle=`rgba(63,180,240,${.25+.7*wk})`;g.fillRect(-r,-r,2*r,2*r);if(wk<1){g.fillStyle=`rgba(232,207,142,${1-wk})`;g.fillRect(-r,-r,2*r,2*r);}
 const wall=mode==='screen'?-40:-9999;
 if(mode==='screen'){g.fillStyle='#1d6fa8';g.fillRect(-r,-r,r+wall,2*r);g.fillStyle='#8b98a3';g.fillRect(wall-12,-r,24,2*r);g.fillStyle='#1d6fa8';for(let i=-6;i<=6;i++)g.fillRect(wall-14,i*46-6,28,12);}
 for(const [x,y,s,h] of GR){if(x-s<wall+12)continue;g.fillStyle=['#d9b26a','#c89b55','#e8c983','#b98845'][h*4|0];g.beginPath();g.ellipse(x,y,s,s*.82,h*3,0,7);g.fill();g.strokeStyle='rgba(90,60,20,.35)';g.lineWidth=3;g.stroke();}
 g.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<26;i++){const h=hash(i*13),y=-r+((h*2*r+i*37)%(2*r));let x;if(mode==='screen'){x=r-((t*120+h*800)%(2*r));if(Math.abs(x-wall)<14&&Math.abs(((y+6)%46+46)%46-6)>8)continue;}else x=-r+((t*60+h*900)%(2*r));g.beginPath();g.arc(x,y+Math.sin(t*4+i)*5,6,0,7);g.fill();}
 g.restore();g.strokeStyle='#10202c';g.lineWidth=8;g.beginPath();g.arc(0,0,r+14,0,7);g.stroke();g.restore();}

window.render=t=>{
 const sh=shots.find(s=>inS(t,s[0],s[1]))||shots[shots.length-1],k=ss(seg(t,sh[0],sh[1]));
 const A=V(...sh[2]).lerp(V(...sh[4]),k),B=V(...sh[3]).lerp(V(...sh[5]),k);
 if(QC){const c=QC.split(',').map(Number);A.set(c[0],c[1],c[2]);B.set(c[3],c[4],c[5]);}
 const drill=inS(t,S(2),S(5)),aerial=inS(t,S(7),a7n);
 // drilling oscillation
 const osc=inS(t,a2o,S(4))?.45*Math.sin(t*2*Math.PI/.9):0;
 cam.position.copy(A);cam.lookAt(B);cam.updateMatrixWorld();
 const far=A.length()>60,sc=aerial?260:far?70:12;sun.target.position.copy(B);sun.position.copy(B).add(V(-.6,1.1,.8).multiplyScalar(aerial?300:far?120:20));Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc,near:.1,far:aerial?900:400});sun.shadow.camera.updateProjectionMatrix();
 // water level
 const WLv=inS(t,a6d,S(7))?lerp(-3,-10,ss(seg(t,a6d,a6d+2.2))):-3;wlv.position.set(0,WLv,.06);wlv.visible=!aerial;
 // pipe 1
 let depth=-32,top=.36;
 if(drill){const d1=t<S(3)?lerp(-.3,-18,ss(seg(t,a2o,S(3)))):lerp(-18,-32,ss(seg(t,S(3),a3s)));depth=t<a2o?-.3:d1;top=t<S(4)?1.9+osc:.36;if(t>=S(4))depth=-32;}
 let wt1=WLv;if(t>=a5t&&t<a6d)wt1=lerp(-3,1,ss(seg(t,a5t-.3,at(5,'তোলে')+.3)));else if(t<S(2))wt1=1;else if(t>=a6d&&t<S(7))wt1=t<a6d+.3?1:WLv;else if(t>=S(8))wt1=1;
 P1.set(top,depth,wt1);P1.visible=!aerial;
 const hiS=inS(t,a4c-.2,S(5))?.5+.5*Math.sin(t*9):0;P1.strM.emissive.set(0xffc21a).multiplyScalar(hiS*.6);
 // pump 1
 const pumpOn=!drill&&!aerial,drop=t>=S(5)?1-eo(seg(t,a5h-.4,a5h+.3)):0;pump.visible=pumpOn;pump.position.y=drop*3;
 let ang=-.35,flow=0;
 if(t<S(2)&&t>=at(1,'চাপ')-.2){ang=.35*Math.cos(t*2*Math.PI/1.1);flow=1;}
 else if(inS(t,a5c,S(6))){ang=.35*Math.cos((t-a5c)*2*Math.PI/1.4+Math.PI);flow=t>at(5,'তোলে')?1:0;}
 else if(inS(t,a6j,S(7)))ang=.35*Math.cos(t*2*Math.PI/.55);
 const inside=inS(t,a5c-.3,S(6))?ss(seg(t,a5c-.3,a5c+.3)):0;
 pumpPose(pump,ang,inside,t<a5t?.4:lerp(.4,1.1,ss(seg(t,a5t,at(5,'তোলে')+.3))));
 pump.valve.rotation.x=inside>0?(Math.sin((t-a5c)*2*Math.PI/1.4)>0&&t>a5t?.7:0):0;
 pump.stream.visible=flow>0&&pumpOn;if(pump.stream.visible){const L0=.84-.45;pump.stream.scale.y=L0;pump.stream.position.set(.53,(.84+.45)/2,0);pump.stream.scale.x=pump.stream.scale.z=.8+.3*Math.sin(t*30);}
 pump.bucket.visible=pumpOn&&t<S(8);
 const red=t>=a8l?ss(seg(t,a8l-.1,a8l+.3)):0;pump.tipM.color.set(0x2f7d4f).lerp(new THREE.Color(0xe23b2e),red);
 // pump 2 + deep pipe
 const p2=t>=a8s?back(seg(t,a8s-.1,a8s+.4)):0;pump2.visible=p2>0;pump2.scale.setScalar(Math.max(.01,p2));pumpPose(pump2,-.35,0,0);pump2.tipM.color.set(0x37c46a);pump2.stream.visible=false;
 const dd=t>=a8g?lerp(-1,-78,ss(seg(t,a8g,a8n-.2))):-1;P2.visible=t>=a8g;P2.set(.36,dd,.36);P2.str.position.y=dd+2;
 // rig
 rig.visible=m1.visible=m2.visible=hand.visible=inS(t,a2m-.3,S(4))&&t<S(4);
 if(rig.visible){const up=back(seg(t,a2m-.3,a2m+.4));rig.scale.set(1,up,1);rig.lev.rotation.z=-osc/3.2;
  m1.position.set(-.55,0,.35);m1.rotation.y=Math.PI/2.2;m1.arm.position.set(.3,1.55,0);m1.arm.rotation.z=-.9;hand.position.set(0,top+.08,0);
  m2.position.set(-4.6,0,.3);m2.rotation.y=Math.PI/2;m2.arm.position.set(0,1.4,.25);m2.arm.rotation.x=1.2;
  const mk=t>=a2k;mud.visible=mk;if(mk)for(let i=0;i<NM;i++){const s=ms[i],f=(t/.9+s[0])%1,ph=Math.floor(t/.9+s[0]),a=s[1]*6.28+ph,v=1.6+s[2]*1.6,x=Math.cos(a)*v*.5*f,z=Math.sin(a)*v*.35*f+.2,y=top+.15+v*1.2*f-4.9*f*f*.9;mt.compose(V(x,Math.max(0,y),z),qI,V(1,1,1).multiplyScalar(y>0?1:.6));mud.setMatrixAt(i,mt);}mud.instanceMatrix.needsUpdate=true;}else mud.visible=false;
 // aerial pumps
 ap.visible=aerial;if(aerial){const n=NA*ss(seg(t,a7b-.3,a7k+.3));for(let i=0;i<NA;i++){const [x,z]=apos[i],q=clamp(n-i);mt.compose(V(x,1.3*q,z),qI,V(1,Math.max(.01,q),1));ap.setMatrixAt(i,mt);}ap.instanceMatrix.needsUpdate=true;}
 // zones
 zAs.material.opacity=inS(t,a7o,S(9))?.42*ss(seg(t,a7o,a7o+.8)):0;
 zSafe.material.opacity=t>=a8n?.4*ss(seg(t,a8n-.1,a8n+.5)):0;
 zSand.material.opacity=inS(t,at(3,'বালির')-.1,S(4))?.3*Math.sin(Math.PI*seg(t,at(3,'বালির')-.1,at(3,'এখানেই')+.6)):0;
 R.render(scene,cam);
 if(CLEAN){g.clearRect(0,0,W,H);return;}

 // ---------- 2D layer
 g.clearRect(0,0,W,H);g.save();
 const P=(i,q,n=0,d=.4)=>{const a=at(i,q,n);return seg(t,a,a+d);};
 if(t<S(2)){if(t<a1c){pill('হাতল',230,560,P(1,'হাতল'));}if(t>at(1,'কীভাবে')-.1){const q=back(seg(t,at(1,'কীভাবে')-.1,at(1,'কীভাবে')+.3));g.save();g.translate(W/2,430);g.scale(q,q);txt('?',0,0,360,'#ffd92e',.14);g.restore();}}
 if(inS(t,a2m,a2h))pill('বাঁশের ভারা',W/2,300,P(2,'বাঁশের'),'#ffcf2e');
 if(inS(t,a2h,a2p))pill('হাত দিয়ে চাপা',W/2,330,P(2,'হাত'));
 if(inS(t,a2p,S(4))){const p=proj(V(0,depth,0));pill(`${bn(Math.round(-depth))} মিটার`,p[0]+230,clamp(p[1],300,1290),P(2,'পাইপ',1),'#fff');}
 if(inS(t,S(3),a3e)){pill('কাদামাটি',250,520,P(3,'কাদামাটির'),'#a5805b','#fff');pill('বালির স্তর',W-250,800,P(3,'বালির'),'#e8cf8e');}
 if(inS(t,a3e,S(4))){inset(W/2,640,300,seg(t,a3e,a3e+.4),'sand',t,ss(seg(t,at(3,'জমে')-.3,at(3,'পানি')+.3)));pill('পানি',W/2,1080,P(3,'পানি'),'#49c8ff');}
 if(inS(t,S(4),S(5))){if(t<a4c){const q=seg(t,S(4)+.2,S(4)+.6);inset(W/2,640,300,q,'sand',t,1);pill('বালি ঢুকলে বন্ধ!',W/2,1080,P(4,'বন্ধ'),'#ff5a45','#fff');}else if(t<at(4,'পানি')){pill('ছাঁকনি',W/2,330,P(4,'ছিদ্রওয়ালা'));}else{inset(W/2,660,300,seg(t,at(4,'পানি')-.1,at(4,'পানি')+.3),'screen',t,1);pill('পানি ঢোকে',300,1090,P(4,'ঢোকে'),'#49c8ff');pill('বালি আটকায়',W-290,1090,P(4,'বালি',1),'#e8cf8e');}}
 if(inS(t,a5c,a5b)){pill('পিস্টন',W/2,300,P(5,'পিস্টন'));if(t>at(5,'পাতলা')-.1)pill('বাতাস পাতলা',W/2,1180,P(5,'পাতলা'),'#fff');}
 if(inS(t,a5b,a5v)){const q=P(5,'বাতাস',1);for(const x of [150,330,750,930])arrow(x,420+Math.sin(t*5+x)*10,0,170,q,'#fff',30);pill('বাতাসের চাপ',W/2,330,q,'#fff');if(t>a5t)arrow(W/2+70,1250,0,-380,seg(t,a5t,a5t+.6),'#49c8ff',36);}
 if(t>=a5v&&t<S(6))pill('ভাল্ভ',W/2,330,P(5,'ভাল্ভ'),'#ff5a45','#fff');
 if(inS(t,S(6),S(7))){const q=P(6,'সাত',0,.8);dim(V(-1.6,.8,0),V(-1.6,-7.5,0),eo(q),'#ffd92e');const p=proj(V(-1.6,-3.4,0));pill('৭–৮ মিটার',p[0]-180,p[1],P(6,'সাত'));
  if(t<a6j){const p2=proj(V(3,WLv,0));pill('পানির স্তর',p2[0]+170,clamp(p2[1]+70,300,1300),seg(t,S(6)+.2,S(6)+.6),'#49c8ff');if(t>a6d){g.save();g.translate(880,300);g.rotate(t*.6);g.fillStyle='#ffc21a';for(let i=0;i<10;i++){g.rotate(Math.PI/5);g.fillRect(70,-9,40,18);}g.beginPath();g.arc(0,0,58,0,7);g.fill();g.restore();pill('শুকনো মৌসুম',W/2,450,P(6,'শুকনো'),'#ffcf2e');}}
  else pill('পানি ওঠে না!',W/2,330,P(6,'পানি',1),'#ff5a45','#fff');}
 if(inS(t,S(7),a7n)){const n=Math.round(100*ss(seg(t,a7b-.3,a7k)));pill(n<100?`${bn(n)} লাখ`:'প্রায় ১ কোটি',W/2,330,seg(t,a7b-.2,a7b+.2),'#ffcf2e','#16222c',80);if(t>a7p)pill('পুকুরের পানির রোগ কমল',W/2,520,P(7,'পুকুরের'),'#3ddc84');}
 if(inS(t,a7n,S(8))){pill('১৯৯০-এর দশক',W/2,300,P(7,'নব্বইয়ের'),'#fff');if(t>a7o)pill('আর্সেনিক!',W/2,480,P(7,'আর্সেনিক'),'#ff5a45','#fff',84);}
 if(inS(t,S(8),a8g)){if(t>a8l){const p=proj(V(.55,1.05,0));pill('আর্সেনিক বেশি',p[0]-60,p[1]-260,P(8,'লাল'),'#ff5a45','#fff',54);}if(t>a8s){const p=proj(V(2.55,1.05,0));pill('খাওয়া যায়',p[0]+40,p[1]-130,P(8,'সবুজ'),'#3ddc84','#16222c',54);}}
 if(t>=a8g&&t<S(9)){pill('গভীর নলকূপ',W/2,300,P(8,'গভীর'));if(t>a8n){const p=proj(V(14,-75,0));pill('নিরাপদ স্তর',p[0],clamp(p[1],500,1290),P(8,'নিরাপদ'),'#3ddc84');}if(t>a7o){const p=proj(V(14,-31,0));pill('আর্সেনিক',p[0],clamp(p[1],420,1200),1,'#ff5a45','#fff',50);}}
 if(t>=S(9)){g.fillStyle=`rgba(8,24,36,${.6*seg(t,S(9),S(9)+.4)})`;g.fillRect(0,0,W,H);pill('এরপর কোনটা?',W/2,300,seg(t,S(9)+.1,S(9)+.5),'#ffcf2e','#16222c',84);
  const card=(x,q,n,nm,draw)=>{if(q<=0)return;q=back(q);g.save();g.translate(x,800);g.scale(q,q);g.fillStyle='#fff';g.beginPath();g.roundRect(-225,-330,450,660,44);g.fill();g.fillStyle='#d6f0fb';g.beginPath();g.roundRect(-200,-305,400,430,30);g.fill();draw();g.fillStyle='#e8402f';g.beginPath();g.arc(-150,-255,48,0,7);g.fill();txt(n,-150,-252,62,'#fff',0);txt(nm,0,225,70,'#16222c',0);g.restore();};
  card(285,P(9,'কাপ্তাই'),'১','কাপ্তাই বাঁধ',()=>{g.fillStyle='#3aa4d4';g.fillRect(-200,-150,170,275);g.fillStyle='#bdb7aa';g.beginPath();g.moveTo(-40,-170);g.lineTo(10,-170);g.lineTo(90,125);g.lineTo(-40,125);g.fill();g.fillStyle='#8fd0f0';for(let i=0;i<3;i++){const y=((t*160+i*90)%270)-150;g.fillRect(20+(y+150)*.27,y,22,30);}g.fillStyle='#ffc21a';g.beginPath();g.moveTo(140,-120);g.lineTo(100,-30);g.lineTo(135,-30);g.lineTo(110,50);g.lineTo(175,-50);g.lineTo(140,-50);g.lineTo(165,-120);g.fill();g.fillStyle='#6ab04c';g.fillRect(-200,95,400,30);});
  card(795,P(9,'ষাট'),'২','ষাট গম্বুজ',()=>{g.fillStyle='#b5633f';g.fillRect(-170,-40,340,150);for(let r=0;r<2;r++)for(let i=0;i<5-r;i++){g.beginPath();g.arc(-136+r*34+i*68,-40-r*30,34,Math.PI,0);g.fillStyle=r?'#a45636':'#c57248';g.fill();}g.fillStyle='#5a2c1b';for(let i=0;i<5;i++){g.beginPath();g.arc(-136+i*68,40,20,Math.PI,0);g.rect(-156+i*68,40,40,70);g.fill();}g.fillStyle='#b5633f';for(const x of [-182,182]){g.fillRect(x-18,-90,36,200);g.beginPath();g.arc(x,-90,22,Math.PI,0);g.fill();}});}
 txt('Bangla Orbit',60,120,40,'#fff',.18,'#10202c','left');
 caption(t);g.restore();
};
window.render(0);window.READY=true;
