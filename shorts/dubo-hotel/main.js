// Undersea hotel room: bottle -> ballast -> piles -> pressure -> arch -> barge -> stairs -> zinc -> tsunami. Pure function of t. 1 unit = 1 m, sea level y=0, cut face z=1.5.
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

// ---------- timing marks
const a1s=S(1)+5.0,a1r=at(1,'ছেড়ে')+.55,a1u=at(1,'সেটাও'),aEnd=T.dur-1.25;
const a2m=at(2,'মালদ্বীপের'),a2t=at(2,'তবু'),a2p=at(2,'পেটে'),a3t=at(3,'তাই'),a3k=at(3,'কংক্রিট');
const a4p=at(4,'পাঁচ'),a4b=at(4,'প্রতি'),a4h=at(4,'হাতি'),a4x=at(4,'টিকবে'),a5b=at(5,'তাও'),a5c=at(5,'চাপ');
const a6n=at(6,'বানাবেনই'),a6s=at(6,'পুরোটা'),a7w=at(7,'পানির'),a7t=at(7,'তাই'),a7g=at(7,'বন্ধ'),a7c=at(7,'ওই');
const a8t=at(8,'তাই'),a8d=at(8,'দস্তা',1),a9i=at(9,'ইথা'),a9t=at(9,'দুই'),a9u=at(9,'পানি',1),a9s=at(9,'থামল');
const a10m=at(10,'পরে'),a10b=at(10,'শুয়ে'),a10p=at(10,'চালুর');

// ---------- sea: cut block of water, front face at z=ZC
const ZC=1.5,sea=grp(),NX=120,NZ=50;let SL=0,FY=-7.4,CHOP=1;
let HUMP=0,HZ=-90;const wav=(x,z,t)=>SL+HUMP*Math.exp(-(((z-HZ)/8)**2))+CHOP*(.13*Math.sin(x*.55+t*1.5)+.09*Math.sin(z*.6+t*1.9+x*.25)+.05*Math.sin(x*1.7-t*2.3));
const surfG=new THREE.PlaneGeometry(140,130,NX,NZ).rotateX(-Math.PI/2).translate(0,0,ZC-65);
const surf=mesh(surfG,new THREE.MeshStandardMaterial({color:0x2fb4cf,roughness:.25,metalness:.1,transparent:true,opacity:.8,side:THREE.DoubleSide,flatShading:true,emissive:0x1c86a6,emissiveIntensity:.55}),sea,false);
const far=mesh(new THREE.PlaneGeometry(6000,3000).rotateX(-Math.PI/2).translate(0,0,-1500-120),new THREE.MeshBasicMaterial({color:0x37a9c8}),sea,false);
const faceG=new THREE.PlaneGeometry(140,1,NX,1).translate(0,0,ZC);
const face=mesh(faceG,new THREE.MeshBasicMaterial({color:0x1398bd,transparent:true,opacity:.29,depthWrite:false}),sea,false);face.renderOrder=20;
const lineG=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array((NX+1)*6),3));
{const id=[];for(let i=0;i<NX;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);lineG.setIndex(id);}
const foamL=mesh(lineG,new THREE.MeshBasicMaterial({color:0xf2fdff,side:THREE.DoubleSide}),sea,false);foamL.frustumCulled=false;foamL.renderOrder=21;
const crG=lineG.clone(),crest=mesh(crG,new THREE.MeshBasicMaterial({color:0xf2fdff,side:THREE.DoubleSide}),sea,false);crest.frustumCulled=false;
const deep=mesh(new THREE.PlaneGeometry(500,60).translate(0,-30,-62),new THREE.MeshBasicMaterial({map:tex(4,512,x=>{const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#5fd0e2');q.addColorStop(.12,'#2ba6c8');q.addColorStop(.4,'#0d6791');x.fillStyle=q;x.fillRect(0,0,4,512);})}),sea,false);
const bed=grp();sea.add(bed);
const sandT=soilTex('#e9d3a0','#d8bb7f');sandT.repeat.set(12,6);
{const G=new THREE.PlaneGeometry(200,66,90,40).rotateX(-Math.PI/2).translate(0,0,ZC-33),p=G.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z<ZC-1)p.setY(i,.16*Math.sin(p.getX(i)*.8+z*.5)+.12*Math.sin(z*1.3));}G.computeVertexNormals();mesh(G,new THREE.MeshStandardMaterial({map:sandT,roughness:1}),bed).castShadow=false;}
{const st=soilTex('#dcbf85','#8d6539');st.repeat.set(10,1);const o=mesh(new THREE.PlaneGeometry(200,20).translate(0,-10,ZC),new THREE.MeshStandardMaterial({map:st,roughness:1}),bed);o.castShadow=false;}
{const cs=[0xff7a5c,0xffb23e,0xd95f9c,0x8c6fd6,0x59b86b],bk=cs.map(()=>[]);const rk=[];
 for(let i=0;i<70;i++){const x=(rnd()-.5)*46,z=ZC-1.2-rnd()*26;if(x>-14&&x<4&&z>-12.5)continue;const c=(rnd()*5)|0,s=.5+rnd()*.8;if(rnd()<.35)rk.push(new THREE.IcosahedronGeometry(s*.8,0).translate(x,.1,z));else if(rnd()<.5)for(let k=0;k<6;k++){const a=k/6*6.28;bk[c].push(new THREE.CylinderGeometry(.05*s,.12*s,1.3*s,5).toNonIndexed().rotateX(.5).rotateY(a).translate(x+Math.sin(a)*.35*s,.6*s,z+Math.cos(a)*.35*s));}else bk[c].push(new THREE.IcosahedronGeometry(s*.6,1).scale(1,.7,1).translate(x,.3,z));}
 bk.forEach((b,i)=>b.length&&mesh(mergeGeometries(b.map(g=>g.index?g.toNonIndexed():g)),M(cs[i]),bed));mesh(mergeGeometries(rk),M(0x8d8f8a),bed);}
// fish, bubbles
const NF=70,fishG=(()=>{const a=new THREE.SphereGeometry(1,10,8).scale(.5,.28,.13).toNonIndexed(),b=new THREE.ConeGeometry(.24,.36,4).rotateZ(-Math.PI/2).scale(1,1,.25).translate(-.58,0,0).toNonIndexed();return mergeGeometries([a,b]);})();
const fish=inst(fishG,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}),NF,sea);{const c=new THREE.Color();for(let i=0;i<NF;i++)fish.setColorAt(i,c.set([0xffc21f,0xff7b3a,0x4fd0ff,0xf5f7fa,0xffe27a][i%5]));}
const NB=90,bub=inst(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xe8fbff,transparent:true,opacity:.75}),NB,sea);bub.castShadow=false;
function shark(p){const G=new THREE.Group(),m=M(0x6f8596,{flatShading:false}),w=M(0xe7edf0,{flatShading:false});
 mesh(new THREE.LatheGeometry([[0,-1.75],[.1,-1.6],[.3,-.9],[.42,0],[.38,.7],[.22,1.35],[0,1.7]].map(a=>new THREE.Vector2(...a)),20).rotateX(Math.PI/2),m,G);
 mesh(new THREE.SphereGeometry(1,16,10).scale(.33,.25,1.25),w,G).position.set(0,-.17,.15);
 const fin=(l,h,x,y,z,rz,sx=1)=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(-l*.9,h);s.lineTo(-l*.75,0);s.closePath();const o=mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}).rotateY(-Math.PI/2),m,G);o.position.set(x,y,z);o.rotation.z=rz;return o;};
 fin(1,.62,0,.36,.45,0);fin(1,.95,.3,-.1,.6,-1.9);fin(1,.95,-.3,-.1,.6,1.9);
 G.tl=new THREE.Group();G.tl.position.z=-1.6;G.add(G.tl);const s=new THREE.Shape();s.moveTo(.1,0);s.lineTo(-.55,.75);s.lineTo(-.3,0);s.lineTo(-.45,-.5);s.closePath();mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}).rotateY(-Math.PI/2),m,G.tl);
 for(const x of [-.2,.2])mesh(new THREE.SphereGeometry(.045,8,6),M(0x10161c),G).position.set(x*1.15,.05,1.2);
 p.add(G);return G;}
const shk=shark(sea),shk2=shark(sea);

// ---------- the room (local: belly bottom y=0, floor 1.2, front z=0, back z=-9, shaft z=-10.5)
const acr=(o=.17)=>new THREE.MeshStandardMaterial({color:0xc8f4ff,roughness:.08,metalness:.1,transparent:true,opacity:o,side:THREE.DoubleSide,depthWrite:false});
function bedG(p){const G=new THREE.Group();box(2.3,.35,2.7,M(0x8a5a35),G,0,.2,0);box(2.2,.28,2.6,M(0xffffff),G,0,.5,0);box(2.24,.12,1.6,M(0x2f7fe0),G,0,.64,.5);box(2.4,1.2,.15,M(0x6d4426),G,0,.6,-1.38);for(const x of [-.55,.55])box(.8,.2,.5,M(0xfff3d8),G,x,.72,-.95);p.add(G);return G;}
function tableG(p){const G=new THREE.Group();for(const z of [-1.6,-4.2,-6.8])for(const s of [-1,1]){const x=s*1.45;mesh(new THREE.CylinderGeometry(.55,.55,.06,18),M(0xffffff),G).position.set(x,.8,z);mesh(new THREE.CylinderGeometry(.06,.2,.8,8),M(0x5d4130),G).position.set(x,.4,z);for(const d of [-.8,.8]){box(.45,.1,.45,M(0xd9643f),G,x,.45,z+d);box(.45,.5,.07,M(0xd9643f),G,x,.72,z+d*1.27);}}p.add(G);return G;}
function mkRoom(p,col=0xdfe6ea){const G=new THREE.Group(),st=M(col,{metalness:.15,roughness:.5});p.add(G);
 box(5.3,.14,9,st,G,0,.07,-4.5);for(const x of [-2.58,2.58])box(.14,1.2,9,st,G,x,.6,-4.5);box(5.3,1.2,.14,st,G,0,.6,-8.93);box(5.3,.12,9,M(0xb98352),G,0,1.2,-4.5);
 for(const x of [-2.55,2.55])box(.2,.4,9,st,G,x,1.45,-4.5);
 G.sand=box(4.9,1,8.7,new THREE.MeshStandardMaterial({map:soilTex('#f0d692','#dcb968'),roughness:1}),G,0,.6,-4.45);
 const U=new THREE.Group();U.position.y=1.62;G.add(U);
 G.arch=mesh(new THREE.CylinderGeometry(2.5,2.5,9,44,1,true,-Math.PI/2,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI).translate(0,0,-4.5),acr(),U,false);
 {const p=G.arch.geometry.attributes.position;let y=0;for(let i=0;i<p.count;i++)y+=p.getY(i);if(y<0)G.arch.geometry.rotateZ(Math.PI);}
 G.arch.renderOrder=5;
 for(const z of [0,-2.25,-4.5,-6.75,-9])mesh(new THREE.TorusGeometry(2.5,.085,8,36,Math.PI),st,U).position.z=z;
 const hs=new THREE.Shape();hs.absarc(0,0,2.5,0,Math.PI);G.end=mesh(new THREE.ShapeGeometry(hs,30),acr(.12),U,false);G.end.position.z=.02;G.end.renderOrder=6;
 const bk=mesh(new THREE.ShapeGeometry(hs,30),new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.6}),U);bk.position.z=-8.98;box(1.2,2.0,.1,M(0x33424d),U,0,.65,-8.9);
 G.fur=new THREE.Group();G.fur.position.y=1.26;G.add(G.fur);G.tab=tableG(G.fur);G.bed=bedG(G.fur);G.bed.position.set(0,0,-3);
 const S0=G.shaft=new THREE.Group();S0.position.set(0,0,-10.4);G.add(S0);const SM=acr(.3);SM.color.set(0xdfeef4);
 const sh=mesh(new THREE.CylinderGeometry(1.35,1.35,6.6,32,1,true).translate(0,4.5,0),SM,S0,false);sh.renderOrder=7;mesh(new THREE.CylinderGeometry(1.4,1.4,1.2,32).translate(0,.6,0),st,S0);for(const y of [1.25,3.4,5.6,7.75])mesh(new THREE.TorusGeometry(1.37,.07,8,36).rotateX(Math.PI/2),st,S0).position.y=y;
 mesh(new THREE.CylinderGeometry(.1,.1,6.6,10).translate(0,4.5,0),st,S0);const stp=inst(new THREE.BoxGeometry(1.15,.08,.42).translate(.68,0,0),M(0xf0a23a),32,S0);for(let i=0;i<32;i++){qI.identity();q1.setFromAxisAngle(V(0,1,0),stA(i/31));put(stp,i,0,7.75-i/31*6.4,0,1,1,1,q1);}
 return G;}
function stA(k){return Math.PI/2+k*Math.PI*4.5;}
const RIG=grp(),RM=mkRoom(RIG);
// piles + concrete collars at the four corners
const PX=[[-3.1,-1],[3.1,-1],[-3.1,-8],[3.1,-8]],piles=PX.map(([x,z])=>{const G=new THREE.Group();G.position.set(x,0,z);RIG.add(G);mesh(new THREE.CylinderGeometry(.26,.26,6.4,16).translate(0,-3.2,0),M(0x5d6b76,{metalness:.3,roughness:.4}),G);return G;}),
 cols=PX.map(([x,z])=>{const o=mesh(new THREE.BoxGeometry(1.1,1.05,1.1),M(0xb9b6ad,{roughness:1}),RIG);o.position.set(x*.97,.55,z);return o;});
// pavilion above the shaft (world-ish heights: rig y=-6.2, deck at y=1.6)
const PV=new THREE.Group();RIG.add(PV);PV.position.set(0,7.8,-10.4);{const wd=M(0xa9764a),dk=M(0x7b5230);
 for(const [x,z,w,d] of [[-2.35,0,1.9,6.6],[2.35,0,1.9,6.6],[0,2.35,2.8,1.9],[0,-2.35,2.8,1.9]])box(w,.18,d,wd,PV,x,-.05,z);
 for(const x of [-3,3])for(const z of [-3,3]){mesh(new THREE.CylinderGeometry(.13,.13,3.1,8),dk,PV).position.set(x,1.5,z);mesh(new THREE.CylinderGeometry(.16,.16,10,8),dk,PV).position.set(x,-5,z);}
 mesh(new THREE.ConeGeometry(5.1,2.6,10),M(0xcaa256,{roughness:1}),PV).position.y=4.2;mesh(new THREE.ConeGeometry(5.3,.5,10),M(0xb58c42,{roughness:1}),PV).position.y=3.05;
 box(2,.16,30,wd,PV,0,-.06,-18.2);for(let i=0;i<6;i++)for(const x of [-.8,.8])mesh(new THREE.CylinderGeometry(.12,.12,9,8),dk,PV).position.set(x,-4.5,-6-i*5);
 for(const a of [0,1,2,3,4,5,6]){const t=-Math.PI/2+(a-3)*.75;if(a===3||Math.cos(t+Math.PI)<-.4)continue;mesh(new THREE.CylinderGeometry(.05,.05,1,6),dk,PV).position.set(Math.cos(t+Math.PI)*1.6,.5,Math.sin(t+Math.PI)*1.6);}
 mesh(new THREE.TorusGeometry(1.45,.09,8,36).rotateX(Math.PI/2),M(0xffcf2e),PV).position.y=.06;}
{const d=M(0xe0523c),f=M(0xffffff),D=new THREE.Group();D.position.set(-1.75,.05,0);PV.add(D);for(const z of [-.85,.85])box(.16,2.3,.16,f,D,0,1.15,z);box(.16,.18,1.86,f,D,0,2.35,0);const h=new THREE.Group();h.position.set(0,0,-.78);D.add(h);box(.09,2.15,1.45,d,h,0,1.1,.74);mesh(new THREE.SphereGeometry(.09,10,8),M(0xffe08a),h).position.set(-.1,1.1,1.25);PV.dr=h;}
// wrong door on the end wall + flood water inside
const wd0=new THREE.Group();RM.add(wd0);wd0.position.set(-.7,1.3,.08);box(1.4,2.05,.1,M(0xe0523c),wd0,.7,1.02,0);mesh(new THREE.SphereGeometry(.09,10,8),M(0xffe08a),wd0).position.set(1.2,1,.1);
const flG=[...Array(17)].map((_,i)=>{const h=Math.max(.05,i/16*2.7),s=new THREE.Shape();const y0=Math.min(h,.36);s.moveTo(-2.42,0);s.lineTo(2.42,0);s.lineTo(2.42,y0);if(h>.36){const H=h-.36;for(let k=0;k<=10;k++){const y=H*k/10;s.lineTo(Math.sqrt(Math.max(0,5.85-y*y)),.36+y);}for(let k=10;k>=0;k--){const y=H*k/10;s.lineTo(-Math.sqrt(Math.max(0,5.85-y*y)),.36+y);}}s.lineTo(-2.42,y0);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:8.8,bevelEnabled:false}).translate(0,1.27,-8.9);});
const flood=mesh(flG[0],new THREE.MeshStandardMaterial({color:0x1fa3d4,transparent:true,opacity:.62,roughness:.2,depthWrite:false}),RM,false);flood.renderOrder=4;
const NG=160,grn=inst(new THREE.IcosahedronGeometry(1,0),M(0xe8c56e),NG,RIG),gsh=inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xd9f6ff}),NG,RIG);
const manR=manG(0xe0523c,RIG),manL=manG(0xffb52e,RM);manL.rotation.set(-Math.PI/2,0,0);manL.position.set(-.45,2.06,-2.35);
// crane barge
const BG=grp();{const h=M(0xc94a35),d=M(0x3a4650),y=M(0xffc21f);box(9,1.8,16,h,BG,0,.4,-8);box(8.6,.2,15.6,M(0xd8c9a8),BG,0,1.35,-8);box(3,2.6,3,M(0xf4f4f0),BG,2.4,2.7,-13);box(2.6,1.6,2.6,d,BG,-1,2.2,-8);
 const bm=new THREE.Group();bm.position.set(-1,2.8,-8);BG.add(bm);for(const x of [-.35,.35])for(const z of [-.35,.35])box(.14,18,.14,y,bm,x,9,z);for(let i=0;i<14;i++){box(.8,.1,.1,y,bm,0,.6+i*1.3,.35);box(.1,.1,.8,y,bm,.35,1.2+i*1.3,0);}bm.rotation.x=.72;}
const TIP=V(-1,2.8+18*Math.cos(.72),-8+18*Math.sin(.72));
const cab=mesh(new THREE.CylinderGeometry(.05,.05,1,6),M(0x20262b),scene);const sl=[0,1,2,3].map(()=>mesh(new THREE.CylinderGeometry(.03,.03,1,6),M(0x20262b),scene));
const seg3=(o,a,b)=>{o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,a.distanceTo(b),1);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());};
const hose=mesh(new THREE.CylinderGeometry(.2,.2,1,12),M(0x2b3238),RIG);

// ---------- W: flat glass roof, elephant, arch
const WR=grp();{const st=M(0xdfe6ea,{roughness:.5});box(5.4,.2,5.2,st,WR,0,-2.9,-2.6);for(const x of [-2.6,2.6])box(.2,2.8,5.2,st,WR,x,-1.5,-2.6);box(5.4,2.8,.15,M(0xc7d2d8),WR,0,-1.5,-5.1);box(5.0,.1,5,M(0xb98352),WR,0,-2.76,-2.6);const b=bedG(WR);b.scale.setScalar(.85);b.position.set(-.7,-2.7,-3.2);}
const manW=manG(0x2f7fe0,WR);manW.position.set(1.4,-2.7,-1.6);
const NS=36,slG=new THREE.BufferGeometry();slG.setAttribute('position',new THREE.BufferAttribute(new Float32Array((NS+1)*12),3));{const id=[],q=(a,b,c,d)=>id.push(a,b,c,b,d,c);for(let i=0;i<NS;i++){const o=i*4;q(o,o+4,o+1,o+5);q(o+2,o+3,o+6,o+7);q(o,o+2,o+4,o+6);q(o+1,o+5,o+3,o+7);}slG.setIndex(id);}
const slM=new THREE.MeshStandardMaterial({color:0xbdf0ff,transparent:true,opacity:.5,roughness:.08,side:THREE.DoubleSide,depthWrite:false}),slab=mesh(slG,slM,WR,false);slab.frustumCulled=false;slab.renderOrder=6;
const arcP=(u,b,o=0)=>{const w=2.7;if(b<.01)return [lerp(-w,w,u),o];const th=b*1.2,R0=w/Math.sin(th),a=lerp(-th,th,u);return [Math.sin(a)*(R0+o),Math.cos(a)*(R0+o)-Math.cos(th)*R0];};
function setSlab(b,th){const p=slG.attributes.position;for(let i=0;i<=NS;i++){const u=i/NS,o=arcP(u,b,th),n=arcP(u,b,0);p.setXYZ(i*4,o[0],o[1],0);p.setXYZ(i*4+1,n[0],n[1],0);p.setXYZ(i*4+2,o[0],o[1],-5.1);p.setXYZ(i*4+3,n[0],n[1],-5.1);}p.needsUpdate=true;slG.computeVertexNormals();}
const sqm=mesh(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffcf2e,transparent:true,opacity:.75,depthWrite:false}),WR,false);sqm.renderOrder=8;
const NSh=60,shd=inst(new THREE.TetrahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xd6f7ff,transparent:true,opacity:.8}),NSh,WR);
const EL=new THREE.Group();WR.add(EL);{const m=M(0x8d97a3,{flatShading:false}),d=M(0x737d89,{flatShading:false});const sp=(r,sx,sy,sz,x,y,z,mm=m)=>{const o=mesh(new THREE.SphereGeometry(r,20,14).scale(sx,sy,sz),mm,EL);o.position.set(x,y,z);return o;};
 sp(1,1,.95,1.3,0,1.75,-.2);sp(.68,1,1.05,.95,0,2.25,1.25);for(const x of [-.55,.55])for(const z of [-1,.6])mesh(new THREE.CylinderGeometry(.28,.31,1.3,14),d,EL).position.set(x,.65,z);
 EL.er=[-1,1].map(s=>{const G=new THREE.Group();G.position.set(s*.55,2.45,1.1);const o=mesh(new THREE.SphereGeometry(.62,16,12).scale(1,1.1,.14),d,G);o.position.x=s*.5;EL.add(G);return G;});
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,2.15,1.8),V(0,1.6,2.15),V(0,.95,2.15),V(0,.6,2.4)]),20,.17,10),m,EL);for(const x of [-.3,.3]){mesh(new THREE.ConeGeometry(.08,.65,10).rotateX(2.0),M(0xfffaf0),EL).position.set(x,1.75,2.0);mesh(new THREE.SphereGeometry(.07,10,8),M(0x11161b),EL).position.set(x*1.35,2.5,1.75);}}

// ---------- T: glass tank and bottle
const TK=grp();{const tb=M(0xb98352);box(9,.3,6,tb,TK,0,-.15,0);box(60,.2,40,M(0x86b65c),TK,0,-4,-8);for(const x of [-4,4])box(.4,4,.4,tb,TK,x,-2,2);}
const tw=mesh(new THREE.BoxGeometry(4,4.2,2.6),new THREE.MeshStandardMaterial({color:0x37b3dc,transparent:true,opacity:.42,roughness:.1,depthWrite:false}),TK,false);tw.position.y=2.15;tw.renderOrder=9;
{const o=mesh(new THREE.BoxGeometry(4.14,5.4,2.74),acr(.13),TK,false);o.position.y=2.72;o.renderOrder=10;const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.14,5.4,2.74)),new THREE.LineBasicMaterial({color:0xffffff}));e.position.y=2.72;TK.add(e);}
const BT=new THREE.Group();TK.add(BT);{mesh(new THREE.LatheGeometry([[0,0],[.5,0],[.52,.1],[.52,1.35],[.42,1.65],[.17,1.95],[.17,2.2]].map(a=>new THREE.Vector2(...a)),26),new THREE.MeshStandardMaterial({color:0xe9fff3,transparent:true,opacity:.72,roughness:.1,side:THREE.DoubleSide}),BT);mesh(new THREE.CylinderGeometry(.21,.21,.24,18),M(0xe0523c),BT).position.y=2.28;mesh(new THREE.CylinderGeometry(.535,.535,.6,26,1,true),M(0x2f9e5b,{side:THREE.DoubleSide}),BT).position.y=.75;}
const HD=new THREE.Group();TK.add(HD);{const s=M(0xb97b50,{flatShading:false});mesh(new THREE.CapsuleGeometry(.36,3.4,6,14),s,HD).position.y=2.7;mesh(new THREE.CapsuleGeometry(.48,1.8,6,14),M(0x2f7fe0,{flatShading:false}),HD).position.y=4.6;mesh(new THREE.SphereGeometry(.55,18,12).scale(1.05,.55,.9),s,HD).position.y=.42;for(let i=0;i<4;i++){const f=mesh(new THREE.CapsuleGeometry(.12,.45,4,8),s,HD);f.position.set(-.39+i*.26,.18,.38);f.rotation.x=.5;}}
const NQ=60,spl=inst(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({color:0xdff7ff}),NQ,scene);

// ---------- M: map, 1 degree = 10 units
const MP=grp(),mx=lo=>(lo-88)*10,mz=la=>-(la-3)*10;
{const pol=[[[74.8,16],[74.8,14],[76.3,10],[77.5,8.1],[78.2,8.9],[79.9,10.3],[80.3,13.5],[80.4,16]],[[79.8,8],[80.2,9.7],[81.2,8.6],[81.9,7.3],[81.2,6.2],[80.4,6],[79.8,7]],[[95.3,5.6],[97.5,5.2],[98.7,3.7],[100.4,2.3],[103.3,.5],[103.7,-1],[104.8,-2.2],[106,-3.1],[105.8,-5.8],[104.5,-5.8],[102.3,-4],[100.4,-1],[98.7,1.7],[97,3.2]],[[98.6,16],[98.6,10],[98.3,8],[100.3,6.4],[100.6,4],[101.4,2.8],[103.5,1.35],[104.2,1.4],[103.4,4],[102.2,6.2],[100.4,7.4],[99.3,9.3],[99.9,11.5],[99.9,16]]];
 const sea0=mesh(new THREE.PlaneGeometry(1400,1000).rotateX(-Math.PI/2),M(0x2c9fc4,{roughness:.6}),MP);sea0.castShadow=false;
 for(const P of pol){const s=new THREE.Shape();P.forEach(([a,b],i)=>i?s.lineTo(mx(a),-mz(b)):s.moveTo(mx(a),-mz(b)));const G=new THREE.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:false}).rotateX(-Math.PI/2);mesh(G,M(0x7fb45f),MP);const G2=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:2.2,bevelThickness:.2}).rotateX(-Math.PI/2);mesh(G2,M(0x7fd3dd),MP).castShadow=false;}
 for(let i=0;i<26;i++){const la=7-i*.3;mesh(new THREE.CylinderGeometry(1.1,1.5,.9,9),M(i%2?0xf0dca0:0x8fc56b),MP).position.set(mx(73.1+(i%2?.35:-.35)),.4,mz(la));}}
const rt=new THREE.CatmullRomCurve3([[103.8,1.0],[102.6,1.6],[100.6,3.2],[98.2,5.3],[95.0,6.4],[88,5.6],[80.6,4.9],[76,4.2],[73.6,3.7]].map(([a,b])=>V(mx(a),0,mz(b))));
const NR=110,rdt=inst(new THREE.BoxGeometry(1.1,.25,2.2),new THREE.MeshBasicMaterial({color:0xffffff}),NR,MP);
const SB=new THREE.Group();MP.add(SB);box(9,2.2,20,M(0xc94a35),SB,0,.8,0);box(8.6,.3,19.6,M(0xd8c9a8),SB,0,2,0);box(5,4,3,M(0xf4f4f0),SB,0,4,-8);box(5.2,.5,3.2,M(0x2b5878),SB,0,5,-8);
SB.scale.setScalar(.78);const RB=mkRoom(SB);RB.shaft.visible=RB.bed.visible=false;RB.sand.visible=false;RB.scale.setScalar(1.35);

// ---------- Z: steel leg, rust, zinc
const ZN=grp(),zM=new THREE.MeshStandardMaterial({color:0xb9d0de,metalness:.35,roughness:.3});mesh(new THREE.CylinderGeometry(2,2,30,48),zM,ZN);for(const y of [-5.5,5.5])mesh(new THREE.TorusGeometry(2.05,.18,10,48).rotateX(Math.PI/2),zM,ZN).position.y=y;
const NRu=170,ru=inst(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),NRu,ZN);{const c=new THREE.Color();for(let i=0;i<NRu;i++)ru.setColorAt(i,c.set([0xa4491d,0x8a3812,0xc46a2b][i%3]));}
const zb=[-4,-1.2,1.6].map((y,i)=>{const G=new THREE.Group();G.rotation.y=[-.35,.3,-.2][i];G.position.y=y;ZN.add(G);for(const s of [-1,1])box(.18,.16,.7,M(0x55616b),G,s*1.05,0,2.1);box(2.2,.15,.15,M(0x55616b),G,0,0,2.4);G.b=mesh(new THREE.BoxGeometry(1.7,.75,.6,6,3,3),M(0xf2e6b8,{roughness:.8}),G);G.b.position.z=2.42;return G;});
const zbg=tex(4,512,x=>{const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#5fd0e2');q.addColorStop(.5,'#1d8db4');q.addColorStop(1,'#0d5c84');x.fillStyle=q;x.fillRect(0,0,4,512);});
const dayBg=scene.background,hemi=scene.children.find(o=>o.isHemisphereLight),duskBg=tex(4,512,x=>{const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#3d5a72');q.addColorStop(.7,'#8aa5ad');q.addColorStop(1,'#cfd6cd');x.fillStyle=q;x.fillRect(0,0,4,512);});

// ---------- shots [from,to,set,pos,look,pos2,look2,rot]   rot 1 = room side-on (front to the right)
const shots=[
 [0,a1s,'T',[0,5.2,17],[0,2.8,0],[0,5.0,15.5],[0,3.1,0]],
 [a1s,S(2),'S',[9,2.5,33],[0,-2.2,-3],[8,3,32],[0,-.4,-3],0],
 [S(2),a2t,'S',[13,8,40],[0,1.6,-4],[11,6,36],[0,1,-4],0],
 [a2t,S(3),'S',[8,2.4,30],[0,-.6,-3],[7,1,31],[0,-3,-3],0],
 [S(3),a3t,'S',[6,-1,33],[0,-4,-3],[4,-1.5,31],[0,-4.2,-3],0],
 [a3t,S(4),'S',[11,0,33],[0,-5.4,-3.5],[9,-1.5,27],[0,-5.6,-3],0],
 [S(4),a4b,'W',[4,1.2,42],[0,-4.6,-2],[3,.6,38],[0,-4.6,-2]],
 [a4b,a4h-1.7,'W',[3.5,-1.4,18],[0,-5.4,-2],[2.5,-1.2,17],[0,-5.2,-2]],
 [a4h-1.7,S(5),'W',[4,-1.6,24],[0,-4.8,-2],[3,-1.6,22],[0,-4.8,-2]],
 [S(5),a5b,'W',[5,-2.6,13],[1.2,-5.0,-1],[4.6,-2.8,11.5],[1.4,-5.0,-1]],
 [a5b,S(6),'W',[3,-2,24],[0,-4.6,-2],[1.5,-2.2,24],[0,-4.2,-2]],
 [S(6),a6s,'S',[7,4,34],[0,.8,-4],[5,4,32],[0,.8,-4],0],
 [a6s,at(6,'তারপর'),'M',[172,46,82],[156,3,20],[166,38,74],[156,3,20]],
 [at(6,'তারপর'),S(7),'M','barge'],
 [S(7),a7w,'S',[-6,-.5,41],[-6,-3.6,-3],[-6,-1,38],[-6,-3.8,-3],1],
 [a7w,a7t,'S',[4,-1.6,24],[-2.4,-4.2,-3],[3.4,-1.8,22],[-2.6,-4.2,-3],1],
 [a7t,a7g,'S',[-8,3.4,30],[-10.4,1.6,-3],[-8.6,3,27],[-10.4,1.9,-3],1],
 [a7g,a7c,'S',[-7,-.4,40],[-9,-2.4,-3],[-6.6,-1,37],[-8.4,-2.8,-3],1],
 [a7c,S(8),'S',[-6.6,.6,45],[-6.8,-2.2,-3],[-6.6,.2,44],[-6.8,-2.4,-3],1],
 [S(8),a8t,'Z',[3,1.5,24],[0,0,0],[2,.8,20],[0,0,0]],
 [a8t,S(9),'Z',[-3,1.2,23],[0,0,0],[-1.5,.5,18],[0,0,0]],
 [S(9),a9i,'S',[-4,2.5,44],[-7,1,-3],[-4.6,2.7,41],[-7.4,1,-3],1],
 [a9i,a9t,'S',[-6,1,44],[-6.2,-1.6,-3],[-6,1,41],[-6.2,-1.6,-3],1],
 [a9t,a9u,'S',[-2,7,46],[-9,1.5,-6],[-4,5,40],[-9.6,1.5,-4],1],
 [a9u,S(10),'S',[-8,3.4,25],[-10.4,1.4,-3],[-9.3,2.6,16.5],[-10.4,1.5,-3],1],
 [S(10),a10m,'S',[-5,.6,42],[-6.2,-2,-3],[-5.6,.2,40],[-6.2,-2.2,-3],1],
 [a10m,a10b,'S',[13,6,40],[0,1.2,-4],[8,-1,31],[0,-3.4,-3],0],
 [a10b,a10p,'I',[1.25,-2.55,-.45],[-.2,-2.5,-5],[1.0,-2.6,-.7],[-.2,-2.4,-5],0],
 [a10p,S(11),'S',[6,-2.2,25],[0,-3.9,-3],[4,-2.6,22],[0,-3.9,-3],0],
 [S(11),aEnd,'S',[-5,.6,44],[-6.2,-2,-3],[-6,-.6,34],[-6,-3.2,-3],1],
 [aEnd,T.dur+1,'T',[0,5.2,17],[0,3.2,0],[0,5.2,17],[0,2.9,0]],
];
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

const spring=(x,f=2.2,d=2.4)=>1-Math.exp(-d*x)*Math.cos(x*f*Math.PI);
function burst(t0,t,x,y,z,n,sp,sz,o0){for(let i=0;i<n;i++){const a=hash(i+o0)*6.283,u=t-t0-hash(i+7+o0)*.12,v=sp*(.5+.6*hash(i+31+o0));if(u<0||u>1.6){put(spl,i+o0,0,-99,0,0,0,0);continue;}const Y=y+v*u-6.5*u*u,k=Y<y-.3?0:sz*(1-u/1.7);put(spl,i+o0,x+Math.cos(a)*v*.42*u,Y,z+Math.sin(a)*v*.3*u,k,k,k);}}
function roomY(t){ // belly bottom in world y; rest = -6.2
 if(t<S(2)){const q=clamp((t-a1u+.1)/1.15);if(q<1)return lerp(-6.3,1.6,q*q);const u=t-a1u-1.05;return -1.1+2.7*Math.exp(-1.5*u)*Math.cos(u*4.2);}
 if(t<a2t)return -.85+.14*Math.sin(t*1.7)-.25*ss(seg(t,at(2,'ভারী')-.1,at(2,'ভারী')+.5));
 if(t<S(3))return lerp(-1.1+.12*Math.sin(t*1.7)*(1-ss(seg(t,a2p,a2p+1))),-5.4,ei(seg(t,a2p+.7,S(3)-.05)));
 if(t<S(4))return t<a3t?-5.2+.25*Math.sin(t*1.4):lerp(-5.2,-6.2,ss(seg(t,at(3,'খুঁটি')-.3,a3k)));
 if(t<S(7))return -.95+.35*Math.sin(t*2.1);
 if(inS(t,a10m,a10b))return lerp(2.4,-6.2,ss(seg(t,a10m+.4,at(10,'মুরাকা')+.2)));
 if(t>S(11)&&t<aEnd){const q=t-at(11,'ভেসে')+.1;return -6.2+(q>0?.16*Math.abs(Math.sin(q*13))*Math.exp(-q*.8)+.12*ss(seg(q,0,.5)):0);}
 return -6.2;}
window.render=t=>{
 const sh=shots.find(s=>inS(t,s[0],s[1]))||shots[shots.length-1],k=ss(seg(t,sh[0],sh[1])),SET=sh[2],rot=sh[7]||0,isSea='SWI'.includes(SET);
 let Pa,Pb;const bu=ss(seg(t,at(6,'তারপর')+.3,S(7)-.35)),bp=rt.getPointAt(clamp(bu)),bt=rt.getTangentAt(clamp(bu));
 if(sh[3]==='barge'){const h=lerp(58,125,Math.sin(Math.PI*clamp(bu))**.6);Pa=V(bp.x+6,h,bp.z+h*.95);Pb=V(bp.x,3,bp.z);}else{Pa=V(...sh[3]).lerp(V(...sh[5]),k);Pb=V(...sh[4]).lerp(V(...sh[6]),k);}
 if(QC){const c=QC.split(',').map(Number);Pa.set(c[0],c[1],c[2]);Pb.set(c[3],c[4],c[5]);}
 cam.position.copy(Pa);cam.lookAt(Pb);cam.fov=SET==='I'?62:35;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const dusk=inS(t,S(9),a9i)||inS(t,a9t,S(10));
 scene.background=SET==='Z'||SET==='I'?zbg:dusk?duskBg:dayBg;hemi.intensity=dusk?1.6:2.0;sun.intensity=dusk?1.6:2.4;
 const dist=Pa.distanceTo(Pb),sc=clamp(dist*.6,9,200);sun.target.position.copy(Pb);sun.position.copy(Pb).add(V(.55,1.2,.8).normalize().multiplyScalar(sc*3));Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc,near:.1,far:sc*7});sun.shadow.camera.updateProjectionMatrix();
 sea.visible=isSea;RIG.visible=SET==='S'||SET==='I';WR.visible=SET==='W';TK.visible=SET==='T';MP.visible=SET==='M';ZN.visible=SET==='Z';
 for(let i=0;i<NQ;i++)put(spl,i,0,-999,0,0,0,0);
 // sea level
 SL=0;CHOP=1;if(inS(t,S(9),a9i))CHOP=2.2;if(inS(t,a9t,S(10))){SL=t<a9u?.7*ss(seg(t,a9t,a9u)):lerp(.1,1.29,ss(seg(t,a9u,a9s+.35)));CHOP=t<a9u?2:lerp(1.2,.12,ss(seg(t,a9u,a9s+.3)));}if(inS(t,S(6),a6s))CHOP=2.6;
 HUMP=0;if(inS(t,a9t-.01,a9u)){const q=seg(t,a9t,a9u);HZ=lerp(-85,-17,q);HUMP=4.2*ss(clamp(q*3));}
 FY=SET==='W'?-8.05:-7.4;
 if(isSea){bed.position.y=FY;let p=surfG.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,wav(p.getX(i),p.getZ(i),t));p.needsUpdate=true;surfG.computeVertexNormals();
  p=faceG.attributes.position;const f=lineG.attributes.position;for(let i=0;i<=NX;i++){const x=p.getX(i),y=wav(x,ZC,t);p.setY(i,y);p.setY(i+NX+1,FY);f.setXYZ(i*2,x,y+.05,ZC+.02);f.setXYZ(i*2+1,x,y-.07,ZC+.02);}p.needsUpdate=f.needsUpdate=true;
  crest.visible=HUMP>.3;if(crest.visible){const c=crG.attributes.position;for(let i=0;i<=NX;i++){const x=p.getX(i),y=wav(x,HZ,t),w=.55+.35*Math.sin(x*1.9+t*3)+.2*Math.sin(x*4.3-t*2);c.setXYZ(i*2,x,y+.25,HZ+.3);c.setXYZ(i*2+1,x,y-.3-w,HZ+1.6);}c.needsUpdate=true;}deep.position.y=SL-.6;far.position.y=SL-.35;face.visible=foamL.visible=SET!=='I';
  for(let i=0;i<NF;i++){const h=hash(i),fr=i<9,d=i%2?1:-1,sp=.7+h*.9,x=((h*61+d*t*sp+300)%30)-15-(rot?6:0),z=fr?.5+h*.7:-13.5-h*13,y=(SET==='W'?-7.5:-6.4)+hash(i+40)*(fr?1.4:4.6)+.15*Math.sin(t*1.4+i),s=fr?.5:.75+h*.5;const hide=SET==='I'&&fr;q1.setFromEuler(eu.set(0,(d>0?0:Math.PI)+.18*Math.sin(t*9+i),0));put(fish,i,x,y,z,hide?0:s,hide?0:s,hide?0:s,q1);}fish.instanceMatrix.needsUpdate=true;
  for(let i=0;i<NB;i++){const h=hash(i+200),y=FY+((h*9+t*(.7+h))%(SL-FY)),s=.03+.05*hash(i+8);put(bub,i,(hash(i+77)-.5)*24-(rot?6:0)+.1*Math.sin(t*3+i),y,-12.8-hash(i+3)*7,s,s,s);}bub.instanceMatrix.needsUpdate=true;
  const st=t*1.5;shk.visible=SET==='I'||SET==='S'&&(t>S(10)||inS(t,S(7),a7t));shk2.visible=t>a10p&&t<S(11)&&SET==='S';
  if(SET==='I'){const q=(t-at(10,'মাথার')+.75)*1.55;shk.position.set(lerp(-3.4,3.4,q/4.6),-1.0+.1*Math.sin(t*2),-4.6);shk.rotation.set(0,Math.PI/2-.25,-.12);shk.scale.setScalar(1.05);}
  else if(rot){shk.scale.setScalar(1.1);shk.position.set(lerp(3,-20,((t*.09)%1)),-1.35-.0,-9.5);shk.rotation.set(0,-Math.PI/2,0);}
  else{shk.scale.setScalar(1);shk.position.set(lerp(-7,7,((t-a10m)*.16)%1),-1.35,-13.5);shk.rotation.set(0,Math.PI/2,0);}
  shk2.position.set(lerp(6,-5,seg(t,a10p-.4,S(11))),-1.5,-1);shk2.rotation.set(0,-Math.PI/2,0);
  for(const s of [shk,shk2])s.tl.rotation.y=.45*Math.sin(t*6);}
 // room rig
 if(RIG.visible){
  RIG.position.set(0,-6.2,rot?-3:0);RIG.rotation.y=rot?Math.PI/2:0;const ry=roomY(t),fl=t<a2t&&t>S(2)||t<S(2)||inS(t,S(6),a6s);
  const mur=t>a10m&&t<S(11)+99&&!inS(t,S(11),aEnd),fixed=t>=S(7)&&!inS(t,a10m,a10b-0);
  RM.position.set(0,ry+6.2,0);RM.rotation.set(0,0,0);
  if(t<S(2)){RM.rotation.z=.13*Math.sin(t*3.1)*(t>a1u?1:.15);RM.rotation.x=.06*Math.sin(t*2.3);}else if(fl)RM.rotation.z=(inS(t,S(6),a6s)?.11:.035)*Math.sin(t*1.9);
  if(inS(t,S(3),at(3,'খুঁটি'))){const q=1-ss(seg(t,a3t+.4,a3t+1.6));RM.position.x=(1.1*Math.sin((t-S(3))*2.2)+.5*seg(t,at(3,'ঠেলে'),a3t))*q;RM.rotation.z=.07*Math.sin((t-S(3))*2.2+1)*q;}
  const isBed=t<S(2)||mur||t>=S(11);RM.bed.visible=isBed;RM.tab.visible=!isBed;RM.tab.position.y=0;manL.visible=SET==='I'||inS(t,a10p,S(11))||t>=S(11);
  RM.shaft.visible=PV.visible=fixed&&SET!=='I';RM.sand.visible=t>a2p&&!(inS(t,S(6),a6s))||t>S(7);const sf=t<S(3)?ss(seg(t,a2p+.3,at(2,'বালি')+.2)):1;RM.sand.scale.y=Math.max(.01,1.0*sf);RM.sand.position.y=.14+.5*sf;
  piles.forEach((p,i)=>{const a=at(3,'পুঁতলেন')-.2+i*.45,q=seg(t,a,a+.7);p.visible=t>a&&t>=a3t&&!inS(t,S(6),a6s)&&(t<a10m||t>a10m);const kk=t>S(4)?1:(q<1?q+.03*Math.sin(q*30):1);p.position.y=lerp(9,.9,kk);});
  cols.forEach((c,i)=>{const q=t>S(4)?1:back(seg(t,a3k-.1+i*.22,a3k+.35+i*.22));c.visible=q>.02&&t>a3t&&!inS(t,S(6),a6s)&&!(inS(t,a10m,at(10,'মুরাকা')));c.scale.set(1,q,1);});
  // flood through the wrong door
  const w=inS(t,a7w,a7t);wd0.visible=w;const op=ss(seg(t,at(7,'দরজা')-.05,at(7,'দরজা')+.35));wd0.rotation.y=-op*1.9;const fh=w?seg(t,at(7,'দরজা')+.15,a7t-.1):0;flood.visible=w&&fh>0;flood.geometry=flG[Math.min(16,Math.floor(fh*17))];if(w)RM.tab.position.y=Math.max(0,fh*2.5-.9)*.5;
  for(let i=0;i<NG;i++){const h=hash(i+11);
   if(inS(t,a2p-.2,S(3))){const u=(h+t*1.5)%1,on=t>a2p-.15+h*.1&&t<at(2,'বালি')+.25;const s=on?.05+.05*hash(i):0;put(grn,i,1.7+(hash(i+5)-.5)*.3,lerp(ry+6.2+3.3,ry+6.2+.4,u*u),.45+(hash(i+6)-.5)*.25,s,s,s);}else put(grn,i,0,-99,0,0,0,0);
   if(w&&op>.2){const u=(h+t*1.9)%1,s=(.06+.09*hash(i))*(1-u*.4);put(gsh,i,(hash(i+5)-.5)*1.1,1.4+hash(i+6)*1.7*(1-u*u),.9-u*(3.5+3*hash(i+9)),s,s,s);}else put(gsh,i,0,-99,0,0,0,0);}
  grn.instanceMatrix.needsUpdate=gsh.instanceMatrix.needsUpdate=true;
  hose.visible=inS(t,a2t,S(3));if(hose.visible)seg3(hose,V(1.7,ry+6.2+3.4,.45),V(1.7,16,-2));
  PV.dr.rotation.y=-(inS(t,S(7),a7t)?0:ss(seg(t,a7t+.5,a7t+1.2)))*1.75;
  // man: floats in the flood, or walks down the stairs
  manR.visible=w||inS(t,a7t,S(8));manR.rotation.set(0,0,0);if(w){manR.position.set(.4,1.26+Math.max(0,fh*2.7-1.25),-3.2);manR.rotation.set(fh>.5?-.5:0,1.2,.25*Math.sin(t*9)*(fh>0?1:0));manR.ar.forEach((a,i)=>a.rotation.set(0,0,(fh>.05?2.6:0)*(i?1:-1)+.4*Math.sin(t*14+i)));}
  else if(manR.visible){manR.ar.forEach(a=>a.rotation.set(0,0,0));if(t<a7g){const q=ss(seg(t,a7t+.1,a7g-.2));manR.position.set(0,7.85,lerp(-17,-12.1,q));manR.rotation.y=0;manR.walk(t,q<1?1:0);}else{const q=clamp(seg(t,a7g,at(7,'নিচে',1)+.3)),st=Math.min(1,q*1.05);const a=stA(st);if(q<1){manR.position.set(Math.cos(a)*.85,7.8-st*6.4,-10.4-Math.sin(a)*.85);manR.rotation.y=a+Math.PI;manR.walk(t);}else{const r=ss(seg(t,at(7,'নিচে',1)+.3,at(7,'নিচে',1)+2));manR.position.set(0,1.27,lerp(-9.2,-5.5,r));manR.walk(t,r<1?1:0);}}}
  RM.arch.material.opacity=SET==='I'?.07:.17;
 }
 // crane barge
 const cr=(inS(t,S(2),S(3))||inS(t,a10m,a10b)||inS(t,S(6),a6s))&&SET==='S';BG.visible=cr;const hang=inS(t,S(2),S(3))||inS(t,a10m,a10b);cab.visible=hang&&cr;sl.forEach(s=>s.visible=cab.visible);
 if(cr){BG.position.set(1,.12*Math.sin(t*1.5)*CHOP,-11.4);BG.rotation.z=.012*Math.sin(t*1.3)*CHOP;const tp=TIP.clone().add(BG.position),y=roomY(t),hk=V(0,y+6.2,-3.5);if(hang){seg3(cab,V(0,tp.y,tp.z),hk);[[-2.4,-.3],[2.4,-.3],[-2.4,-8.7],[2.4,-8.7]].forEach(([x,z],i)=>seg3(sl[i],hk,V(x,y+1.8,z)));}}
 if(SET==='S'&&t<S(2))burst(a1u+.75,t,0,0,-1,60,8.5,.3,0);
 if(SET==='S'&&inS(t,a10m,a10b))burst(a10m+1.35,t,0,0,-1,50,5,.2,0);
 // W: roof
 if(SET==='W'){WR.position.set(0,-5,0);const arch=t>=S(5),b=arch?ss(seg(t,at(5,'সোজা')-.1,at(5,'বাঁকানো')+.3)):0,brk=!arch&&t>a4x,thk=arch?.34:.07;setSlab(b,thk);slab.visible=!brk;slM.opacity=arch?.55:.4;const ap=arcP(.5,b,thk)[1];
  sqm.visible=inS(t,a4b,a4h-.3);sqm.position.set(0,.09,-1.6);sqm.scale.setScalar(Math.max(.01,back(seg(t,a4b,a4b+.35))));
  const dr=a4h-.12;EL.visible=!arch&&t>a4h-1.1||t>a5c-.1;let ey=ap,sq=1;if(!arch){const u=t-dr;ey=u<0?ap+22*u*u*1.0:ap;if(u>0)sq=1-.22*Math.exp(-6*u)*Math.cos(u*16);if(brk)ey=ap-Math.min(2.75,7*(t-a4x)**2);}else{const u=t-a5c-.25;ey=u<0?ap+22*u*u:ap;if(u>0)sq=1-.18*Math.exp(-6*u)*Math.cos(u*16);}
  EL.position.set(0,ey,-2.3);EL.rotation.y=.55;EL.scale.set(.82*(2-sq),.82*sq,.82*(2-sq));EL.er.forEach((e,i)=>e.rotation.y=(i?1:-1)*(.35+.3*Math.sin(t*5)));
  manW.position.y=-2.7;manW.ar.forEach((a,i)=>a.rotation.z=(!arch&&t>a4h?2.5:.1)*(i?1:-1));manW.visible=!(brk&&t>a4x+.35);
  for(let i=0;i<NSh;i++){if(!brk){put(shd,i,0,-99,0,0,0,0);continue;}const u=t-a4x,x=(hash(i)-.5)*5,z=-hash(i+9)*5,s=.12+.2*hash(i+4);q1.setFromEuler(eu.set(u*5*hash(i+1),u*4,i));put(shd,i,x*(1+u*.3),Math.max(-2.6,.1+u*.8-5*u*u*(.6+hash(i+2))),z,s,s*.3,s,q1);}shd.instanceMatrix.needsUpdate=true;}
 // T: bottle
 if(SET==='T'){const e=t>=aEnd,t0=e?aEnd+.05:a1r+.12,dn=ss(seg(t,.35,1.9)),wl=4.25;let y=lerp(2.75,.3,dn);if(e)y=.3;if(t>t0){const q=clamp((t-t0)/.34),u=t-t0-.34;y=q<1?lerp(.3,4.6,q*q):2.75+Math.exp(-1.7*u)*(1.85*Math.cos(u*5.5)+1.5*Math.sin(u*5.5));}BT.position.y=y;BT.rotation.z=t>t0?.16*Math.sin((t-t0)*6)*Math.exp(-(t-t0)*.6):.0;
  HD.position.set(0,(t<t0-.1&&!e?lerp(2.75,.3,dn):lerp(e?6:.3,7.5,eo(seg(t,t0-.1,t0+.3))))+1.95,0);HD.visible=!e;tw.position.y=2.15;burst(t0+.3,t,0,wl,0,60,6.5,.13,0);}
 spl.instanceMatrix.needsUpdate=true;
 // M: barge
 if(SET==='M'){SB.position.set(bp.x,.35*Math.sin(t*3),bp.z);SB.rotation.set(.02*Math.sin(t*2.5),Math.atan2(bt.x,bt.z),.05*Math.sin(t*2.1));const d=back(seg(t,at(6,'সিঙ্গাপুরে')-.2,at(6,'সিঙ্গাপুরে')+.6));RB.visible=true;RB.position.set(0,2.2+(1-Math.min(1.03,d))*17,6.5);
  for(let i=0;i<NR;i++){const u=i/(NR-1),p=rt.getPointAt(u),n=rt.getTangentAt(u),on=u<bu-.03||hash(i)>2;q1.setFromAxisAngle(V(0,1,0),Math.atan2(n.x,n.z));put(rdt,i,p.x,.2,p.z,on&&i%2?1:0,1,on&&i%2?1:0,q1);}rdt.instanceMatrix.needsUpdate=true;}
 // Z: rust / zinc
 if(SET==='Z'){const r=t<a8t?ss(seg(t,at(8,'পানি')-.4,a8t-.2)):0;zM.color.set(0xb9d0de).lerp(new THREE.Color(0xb0673a),r*.6);for(let i=0;i<NRu;i++){const a=(hash(i)-.5)*3.6,y=(hash(i+50)-.5)*17,s=r*(.2+.5*hash(i+9))*clamp(r*2.2-hash(i+3));q1.setFromAxisAngle(V(0,1,0),a);put(ru,i,Math.sin(a)*1.98,y,Math.cos(a)*1.98,s,s*1.2,s*.22,q1);}ru.instanceMatrix.needsUpdate=true;
  const er=ss(seg(t,a8d+.2,at(8,'ইস্পাত',1)+.3));zb.forEach((G,i)=>{const a=at(8,'লাগালেন')+i*.3,q=eo(seg(t,a-.1,a+.35));G.visible=t>a-.1;G.b.position.z=lerp(7,2.42,q);const s=1-.5*er;G.b.scale.set(1-.45*er,s,s);G.b.position.z-=.2*er*q;});
  ZN.rotation.y=.1*Math.sin(t*.7);}

 R.render(scene,cam);
 if(CLEAN){g.clearRect(0,0,W,H);return;}
 // ---------- 2D layer
 g.clearRect(0,0,W,H);g.save();
 const P=(i,q,n=0,d=.4)=>{const a=at(i,q,n);return seg(t,a,a+d);};
 const Y='#ffcf2e',RD='#ff5a45',GN='#3ddc84',BL='#49c8ff',INK='#16222c',rw=v=>RIG.localToWorld(v);
 if(t<a1s){if(t<a1r)pill('চেপে ধরুন...',W/2,300,seg(t,.05,.35),'#fff',INK,72);else pill('লাফ!',W/2,300,P(1,'লাফিয়ে'),Y,INK,110);const y=proj(BT.position.clone().add(V(0,1,0)));if(inS(t,.4,a1r))arrow(W-190,y[1]-260,0,200,seg(t,.4,.7),RD,44);if(t>a1r+.1)arrow(W-190,1080,0,-300,seg(t,a1r+.1,a1r+.4),GN,50);}
 if(inS(t,a1s,S(2))){if(t<a1u)pill('সমুদ্রের নিচে শোবার ঘর',W/2,300,P(1,'শোবার'),'#fff',INK,66);else pill('ভেসে উঠবে!',W/2,300,P(1,'এভাবে'),RD,'#fff',92);}
 if(inS(t,S(2),a2m))pill('ভীষণ ভারী',W/2,300,P(2,'ভীষণ'),Y,INK,92);
 if(inS(t,a2m,a2t)){pill('ইথা · মালদ্বীপ',W/2,260,P(2,'মালদ্বীপের'),'#fff',INK,66);const n=Math.round(175*ss(seg(t,at(2,'একশ')-.1,at(2,'টন')+.1)));if(t>at(2,'একশ')-.1)pill(`${bn(n)} টন`,W/2,420,P(2,'একশ'),Y,INK,104);}
 if(inS(t,a2t,S(3))){if(t<at(2,'আরও')-.05)pill('তবু ভাসে!',W/2,300,P(2,'তবু'),RD,'#fff',92);else{const n=Math.round(85*ss(seg(t,at(2,'আরও'),at(2,'টন',1)+.2)));pill(`+ ${bn(n)} টন বালি`,W/2,300,P(2,'আরও'),Y,INK,96);}}
 if(inS(t,S(3),a3t)){pill('স্রোত',W/2,300,P(3,'স্রোত'),BL,INK,92);for(let i=0;i<4;i++)arrow(20+((t*320+i*90)%150),620+i*170,190,0,P(3,'স্রোত'),'#eafaff',28);}
 if(inS(t,a3t,a3k-.1))pill('৪টা ইস্পাতের খুঁটি',W/2,300,P(3,'চারটা'),Y,INK,76);
 if(inS(t,a3k-.1,S(4))){pill('কংক্রিট',W/2,280,P(3,'কংক্রিট'),'#dfe0da',INK,80);pill('আটকে গেল',W/2,430,P(3,'আটকে'),GN,INK,80);}
 if(inS(t,S(4),a4b)){if(t<a4p)pill('জানালা',W/2,300,P(4,'জানালা'),'#fff',INK,92);else{dim(V(-3.6,0,1.5),V(-3.6,-5,1.5),eo(P(4,'পাঁচ',0,.6)),'#ffd92e');pill('৫ মিটার নিচে',W/2,260,P(4,'মিটার'),Y,INK,88);}}
 if(inS(t,a4b,a4h-1.7)){pill('১ বর্গমিটারে',W/2,260,P(4,'বর্গমিটারে'),'#fff',INK,72);pill('প্রায় ৫ টন চাপ',W/2,410,P(4,'পাঁচ',1),RD,'#fff',88);for(const dx of [-.5,0,.5]){const p=proj(V(dx*1.1,-4.88,-1.6));arrow(p[0],p[1]-330+30*Math.sin(t*6),0,270,P(4,'চাপ'),RD,34);}}
 if(inS(t,a4h-1.7,S(5))){if(t<at(4,'সাধারণ'))pill('একটা হাতি!',W/2,300,P(4,'হাতি'),Y,INK,96);else pill('কাচ টিকবে না',W/2,300,P(4,'সাধারণ'),RD,'#fff',92);
  if(inS(t,a4h,a4x)){const q=seg(t,a4h+.1,a4x),c=[0,.08,-1.9];g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<13;i++){const a=i/13*6.283+hash(i)*.3;g.beginPath();g.moveTo(...proj(V(c[0],-4.9,c[2])));for(let j=1;j<=5;j++){const r=j/5*2.6*q,b=a+(hash(i*9+j)-.5)*.5;g.lineTo(...proj(V(clamp(c[0]+Math.cos(b)*r,-2.6,2.6),-4.9,clamp(c[2]+Math.sin(b)*r,-5,0))));}g.stroke();}}}
 if(inS(t,S(5),a5b)){pill('অ্যাক্রিলিক',W/2,270,P(5,'অ্যাক্রিলিক'),BL,INK,88);const q=P(5,'চার-পাঁচ');dim(V(2.95,-5,.1),V(2.95,-4.66,.1),eo(q),'#ffd92e');pill('৪–৫ ইঞ্চি পুরু',W/2,430,q,Y,INK,84);}
 if(inS(t,a5b,a5c))pill('খিলানের মতো বাঁকানো',W/2,300,P(5,'খিলানের'),Y,INK,72);
 if(inS(t,a5c,S(6))){pill('চাপ যায় দুই পাশে',W/2,300,P(5,'বাঁক'),GN,INK,80);for(const s of [-1,1]){const pt=u=>{const a=arcP(.5+s*u*.5,1,.62);return proj(V(a[0],-5+a[1],.1));};const q=eo(seg(t,at(5,'বাঁক')-.1,at(5,'দুই')+.2));if(q>0){for(const [c,w] of [['#10202c',30],['#ffd92e',18]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let i=0;i<=24;i++){const p=pt(.14+.8*q*i/24);i?g.lineTo(...p):g.moveTo(...p);}g.stroke();}const p=pt(.14+.8*q),r=pt(.14+.8*q-.04);arrow(p[0],p[1],(p[0]-r[0])*3,(p[1]-r[1])*3,1,'#ffd92e',30);}}}
 if(inS(t,S(6),a6s)){if(t<a6n)pill('ঢেউয়ের মাঝে বানাবেন?',W/2,300,P(6,'মাঝখানে'),'#fff',INK,66);else{pill('বানাবেনই না!',W/2,300,P(6,'বানাবেনই'),RD,'#fff',96);}}
 if(SET==='M'){if(t<at(6,'তারপর'))pill('সিঙ্গাপুরে তৈরি',W/2,300,P(6,'সিঙ্গাপুরে'),Y,INK,84);else{const n=Math.max(1,Math.round(16*bu));pill(`${bn(n)} দিন`,W/2,270,seg(t,at(6,'তারপর'),at(6,'তারপর')+.3),Y,INK,110);const s=proj(V(mx(103.8),3,mz(1.3))),m=proj(V(mx(73.1),3,mz(3.7)));if(bu<.45&&s[0]>0&&s[0]<W)pill('সিঙ্গাপুর',s[0],s[1]+130,1,'#fff',INK,50);if(bu>.6)pill('মালদ্বীপ',m[0],m[1]+150,seg(bu,.6,.7),'#fff',INK,56);if(bu>.35&&bu<.9){const l=proj(V(mx(80.8),3,mz(7.6)));if(l[1]>350)txt('শ্রীলঙ্কা',l[0],l[1],44,'#fff');}}}
 if(inS(t,S(7),a7w)){pill('দরজা কোথায়?',W/2,300,P(7,'ঢুকবেন'),Y,INK,92);}
 if(inS(t,a7w,a7t))pill('সব শেষ!',W/2,300,P(7,'সব'),RD,'#fff',110);
 if(inS(t,a7t,a7g)){pill('দরজা পানির ওপরে',W/2,300,P(7,'রাখলেন'),GN,INK,80);const p=proj(rw(V(0,8.2,-10.4)));if(t>at(7,'ওপরে')-.1)arrow(p[0]+330,p[1]-150,-190,90,P(7,'ওপরে'),Y,40);}
 if(inS(t,a7g,a7c))pill('ঘোরানো সিঁড়ি',W/2,300,P(7,'ঘোরানো'),Y,INK,88);
 if(inS(t,a7c,S(8))){pill('ওপর থেকে বাতাস',W/2,300,P(7,'থেকেই'),BL,INK,80);const pts=[[0,9.4,-10.4],[0,2.5,-10.4],[0,2.5,-1.4]].map(a=>proj(rw(V(...a)))),q=seg(t,at(7,'নলে')-.2,at(7,'বাতাস')+.2);if(q>0){const pa=u=>u<.45?[pts[0][0],lerp(pts[0][1],pts[1][1],u/.45)]:[lerp(pts[1][0],pts[2][0],(u-.45)/.55),pts[1][1]];for(let i=0;i<9;i++){const u=((t*.35+i/9)%1);if(u>q)continue;const a=pa(u),b=pa(Math.min(1,u+.012)),an=Math.atan2(b[1]-a[1],b[0]-a[0]||0);g.save();g.translate(a[0],a[1]);g.rotate(u<.45?Math.PI/2:an);g.fillStyle=BL;g.strokeStyle='#10202c';g.lineWidth=7;g.beginPath();g.moveTo(-26,-22);g.lineTo(24,0);g.lineTo(-26,22);g.closePath();g.stroke();g.fill();g.restore();}}}
 if(inS(t,S(8),a8t)){pill('নোনা পানি',W/2,280,P(8,'নোনা'),BL,INK,88);pill('ইস্পাতে মরিচা',W/2,430,P(8,'খেয়ে'),RD,'#fff',80);}
 if(inS(t,a8t,S(9))){if(t<a8d)pill('দস্তার টুকরো',W/2,300,P(8,'দস্তার'),'#f6e8b0',INK,92);else{pill('দস্তা ক্ষয়ে যায়',W/2,280,P(8,'ক্ষয়ে'),'#f6e8b0',INK,76);pill('ইস্পাত বাঁচে',W/2,430,P(8,'বেঁচে'),GN,INK,88);}}
 if(inS(t,S(9),a9i))pill('সমুদ্র উঠে এলে?',W/2,300,P(9,'যদি'),Y,INK,88);
 if(inS(t,a9i,a9t)){const n=Math.round(37*seg(t,at(9,'মাত্র')-.2,at(9,'দিন')+.1)),q=back(seg(t,a9i,a9i+.4));if(q>0){g.save();g.translate(W/2,400);g.scale(q,q);g.fillStyle='rgba(0,20,35,.3)';g.beginPath();g.roundRect(-205,-185,430,400,34);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(-215,-200,430,400,34);g.fill();g.fillStyle=RD;g.beginPath();g.roundRect(-215,-200,430,110,[34,34,0,0]);g.fill();const d=n<12?`${bn(19+n)} নভেম্বর`:`${bn(n-11)} ডিসেম্বর`;txt(d,0,-140,58,'#fff',0);txt(bn(n),0,10,180,INK,0);txt('দিন পর',0,140,60,INK,0);g.restore();}}
 if(inS(t,a9t,a9u)){pill('২৬ ডিসেম্বর ২০০৪',W/2,270,P(9,'দুই'),'#fff',INK,70);pill('সুনামি',W/2,430,P(9,'সুনামি'),RD,'#fff',110);}
 if(inS(t,a9u,S(10))){pill(t<a9s?'পানি উঠছে...':'থামল!',W/2,300,t<a9s?P(9,'উঠতে'):P(9,'থামল'),t<a9s?RD:GN,t<a9s?'#fff':INK,88);if(t>at(9,'এক')-.1){const x=-10.4+1.3,a=V(x,1.3,.3),b=V(x,1.6,.3);dim(a,b,eo(P(9,'এক')),'#ffd92e');const p=proj(a);pill('১ ফুট',p[0],p[1]+110,P(9,'এক'),Y,INK,72);}}
 if(inS(t,S(10),a10m))pill('ইথা বেঁচে গেল',W/2,300,P(10,'বেঁচে'),GN,INK,88);
 if(inS(t,a10m,a10b)){pill('মুরাকা',W/2,280,P(10,'মুরাকা'),Y,INK,110);if(t<at(10,'মুরাকা'))pill('আস্ত শোবার ঘর',W/2,280,P(10,'আস্ত'),'#fff',INK,80);pill('২০১৮',W/2,440,P(10,'মুরাকা',0,.6),'#fff',INK,64);}
 if(SET==='I'&&t>at(10,'হাঙর')-.1)pill('হাঙর!',W/2,300,P(10,'হাঙর'),Y,INK,100);
 if(inS(t,a10p,S(11))){pill('এক রাত',W/2,270,P(10,'এক'),'#fff',INK,72);pill('$৫০,০০০',W/2,430,P(10,'পঞ্চাশ'),Y,INK,120);}
 if(inS(t,S(11),aEnd)){if(t<at(11,'শুধু'))pill('থাকবেন?',W/2,300,P(11,'থাকবেন'),'#fff',INK,96);else if(t>at(11,'ভেসে')-.1)pill('আজও ভাসতে চায়!',W/2,300,P(11,'ভেসে'),RD,'#fff',84);}
 txt('Bangla Orbit',60,120,40,'#fff',.18,'#10202c','left');
 caption(t);g.restore();
};
window.render(0);window.READY=true;
