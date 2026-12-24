// "প্রবাসের টাকা: সব পাঠানো vs একটু জমানো" — one man abroad, two lives. Top = sends everything, bottom = saves a little. window.draw(t) paints one frame.
const W=1080,H=1920,T_END=25; const cv=document.getElementById('c'),c=cv.getContext('2d');
const INK='#23201d',GREEN='#072016',GOLD='#E7C037',SKIN='#ffe9cf';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,sm=x=>{x=cl(x);return x*x*(3-2*x)};
const R=(t,a,d)=>sm((t-a)/d), back=x=>{x=cl(x)-1;return 1+2.4*x*x*x+1.4*x*x}, pop=(t,a,d=.4)=>t<a?0:back((t-a)/d);
const out=x=>1-Math.pow(1-cl(x),3);
const hex=(h)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), col=(a,b,k)=>{a=hex(a);b=hex(b);return `rgb(${a.map((v,i)=>Math.round(mix(v,b[i],k)))})`};
function rr(x,y,w,h,r,f,s=INK,lw=6){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function el(x,y,a,b,f,s=INK,lw=6){c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),0,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function ln(p,s=INK,lw=6){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=s;c.lineWidth=lw;c.stroke()}
function poly(p,f,s=INK,lw=6){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}}
function tx(s,x,y,z,f='#fff',st=null,lw=12,al='center'){c.font=`700 ${z}px Ador`;c.textAlign=al;c.textBaseline='middle';if(st){c.strokeStyle=st;c.lineWidth=lw;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function at(x,y,k,f,rot=0){if(k<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()}
// two-bone limb
function limb(x0,y0,x1,y1,l,bend,lw=13,s=INK){let d=Math.hypot(x1-x0,y1-y0)||1,m=Math.min(d,2*l-1);x1=x0+(x1-x0)*m/d;y1=y0+(y1-y0)*m/d;const h=Math.sqrt(l*l-m*m/4)*bend,mx=(x0+x1)/2-(y1-y0)/m*h,my=(y0+y1)/2+(x1-x0)/m*h;
 c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx+(mx-(x0+x1)/2)*.5,my+(my-(y0+y1)/2)*.5,x1,y1);c.strokeStyle=s;c.lineWidth=lw;c.stroke();return[x1,y1]}
/* person: feet at 0,0. o: shirt, tie, apron, hair, mood, lookx, looky, L,R hand targets, walk phase, legs, belly, kid */
function person(x,y,s,o,t){c.save();c.translate(x,y);c.scale(s*(o.flip?-1:1),s);const w=o.walk,bob=w!=null?Math.abs(Math.sin(w))*-7:Math.sin(t*2.6+x)*2.5;
 if(o.legs!==false){const a=w!=null?Math.sin(w)*42:16,b=w!=null?-a:-16;for(const[d,f]of[[a,1],[b,-1]]){const lift=w!=null?Math.max(0,Math.cos(w)*f)*-18:0;const e=limb(f*13,-112+bob,d+f*6,-8+lift,58,-.6);el(e[0]+9,e[1]+3,20,10,INK,null)}}
 c.translate(0,bob);const B=o.belly||0;
 c.beginPath();c.moveTo(-34,-238);c.quadraticCurveTo(-44-B,-160,-38-B*.7,-104);c.lineTo(38+B*.7,-104);c.quadraticCurveTo(44+B,-160,34,-238);c.closePath();c.fillStyle=o.shirt;c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke();
 if(o.tie)poly([[-8,-236],[8,-236],[13,-170],[0,-152],[-13,-170]],o.tie,INK,4);
 if(o.apron){rr(-28,-196,56,88,10,o.apron,INK,5);ln([[-24,-196],[-20,-236]],INK,5);ln([[24,-196],[20,-236]],INK,5)}
 const hx=o.lean||0,hy=-300+(o.droop||0);const mood=o.mood||'happy';
 el(hx,hy,64,62,SKIN);
 // hair: same quiff in both lives so it reads as one man
 if(o.hair!=='none'){c.beginPath();c.moveTo(hx-63,hy-10);c.quadraticCurveTo(hx-66,hy-74,hx-8,hy-72);c.quadraticCurveTo(hx+18,hy-104,hx+44,hy-80);c.quadraticCurveTo(hx+30,hy-74,hx+38,hy-62);c.quadraticCurveTo(hx+66,hy-46,hx+63,hy-12);c.quadraticCurveTo(hx+20,hy-46,hx-22,hy-38);c.quadraticCurveTo(hx-50,hy-36,hx-63,hy-10);c.fillStyle=o.hair||'#3a2a1f';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke()}
 if(o.long){c.beginPath();c.moveTo(hx-60,hy-20);c.quadraticCurveTo(hx-86,hy+40,hx-60,hy+66);c.lineTo(hx-46,hy+30);c.closePath();c.fillStyle=o.hair;c.fill();c.stroke();c.beginPath();c.moveTo(hx+60,hy-20);c.quadraticCurveTo(hx+86,hy+40,hx+60,hy+66);c.lineTo(hx+46,hy+30);c.closePath();c.fill();c.stroke()}
 const lx=(o.lookx||0)*8,ly=(o.looky||0)*7,bl=(t*1+x*.013)%3.1<.11,tired=mood==='tired';
 for(const f of[-1,1]){const ex=hx+f*22+lx,ey=hy+4+ly;
  if(mood==='joy'){c.beginPath();c.arc(ex,ey+4,10,Math.PI*1.05,Math.PI*1.95);c.lineWidth=6;c.strokeStyle=INK;c.stroke()}
  else if(bl)ln([[ex-8,ey],[ex+8,ey]],INK,5);
  else{el(ex,ey,7,tired?6:10,INK,null);if(tired){ln([[ex-12,ey-7],[ex+12,ey-7]],INK,5);c.beginPath();c.arc(ex,ey+10,11,.3,2.8);c.lineWidth=3;c.strokeStyle='#a5836a';c.stroke()}}
  const by=ey-24,sl=mood==='angry'?f*-9:(mood==='sad'||tired)?f*8:0;ln([[ex-12,by+(f<0?sl:-sl)*-.5+(mood==='angry'?0:0)-(f*sl*.0)],[ex+12,by+(f<0?-sl:sl)*-.5]],INK,5)}
 const mx=hx+lx*.8,my=hy+30+ly*.5;c.lineWidth=6;c.strokeStyle=INK;c.beginPath();
 if(mood==='happy')c.arc(mx,my-8,17,.35,2.8);else if(mood==='joy'){c.moveTo(mx-20,my-6);c.quadraticCurveTo(mx,my+30,mx+20,my-6);c.closePath();c.fillStyle='#a8322c';c.fill()}
 else if(mood==='angry'){c.ellipse(mx,my+2,14,6+5*Math.abs(Math.sin(t*16)),0,0,7);c.fillStyle='#a8322c';c.fill()}
 else if(mood==='flat'){c.moveTo(mx-13,my+2);c.lineTo(mx+13,my+2)}else c.arc(mx,my+17,15,Math.PI*1.18,Math.PI*1.82);c.stroke();
 if(o.stache){c.beginPath();c.moveTo(mx,my-12);c.quadraticCurveTo(mx-26,my-14,mx-32,my+2);c.quadraticCurveTo(mx,my-4,mx+32,my+2);c.quadraticCurveTo(mx+26,my-14,mx,my-12);c.fillStyle='#3a2a1f';c.fill()}
 if(o.sweat){const k=(t*1.3)%1;el(hx+70,hy-20+k*46,7*(1-k*.5),11*(1-k*.5),'#7fd0f5',INK,3)}
 if(o.behind)o.behind();
 for(const[f,h]of[[-1,o.L||[-52,-118]],[1,o.R||[52,-118]]]){const e=limb(f*33,-222,h[0],h[1],62,f*(o.bend||-.75)*-1);el(e[0],e[1],11,11,SKIN,INK,5);}
 c.restore()}
function note(k=1){rr(-34,-19,68,38,5,'#74b36b',INK,4);el(0,0,11,11,'#dff0d2',INK,3);tx('৳',0,1,20,INK)}
function cash(n){for(let i=0;i<n;i++){rr(-44,-13-i*13,88,22,4,i%2?'#69a860':'#7dbd73',INK,4);rr(-8,-13-i*13,16,22,0,'#f3e3b0',INK,3)}}
function coin(r=18){el(0,0,r,r,GOLD,INK,4);tx('৳',0,2,r*1.15,INK)}
function files(n,wob){for(let i=0;i<n;i++){const d=Math.sin(i*2.3)*9+wob*i*.35;rr(-62+d,-22-i*21,124,20,4,['#f4efe2','#e9b44c','#f4efe2','#c7d4df'][i%4],INK,4);if(i%4!==1)ln([[-48+d,-12-i*21],[20+d,-12-i*21]],'#9aa',3)}}
function bubble(s,x,y,k,z=38,tailx=-40){at(x,y,k,()=>{c.font=`700 ${z}px Ador`;const w=c.measureText(s).width+56;c.beginPath();c.moveTo(tailx-14,30);c.lineTo(tailx-34,74);c.lineTo(tailx+22,34);c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke();rr(-w/2,-42,w,80,26,'#fff');poly([[tailx-10,28],[tailx-22,50],[tailx+16,28]],'#fff',null);tx(s,0,0,z,INK)})}
function tree(x,y,s){at(x,y,s,()=>{rr(-10,-70,20,72,4,'#8b5a35');el(-26,-92,38,34,'#5f9e4f');el(28,-96,38,36,'#5f9e4f');el(0,-124,44,40,'#6fb05c');el(0,-96,40,28,'#6fb05c',null)})}
function fruit(x,y,n,seed){for(let i=0;i<n;i++)el(x+i*27,y-(i%2)*4,15,15,['#e2574c','#f2a93b','#8cc152','#f2a93b'][(i+seed)%4],INK,4)}
function awn(x,y,w,n){for(let i=0;i<n;i++){const a=w/n;c.beginPath();c.moveTo(x+i*a,y);c.lineTo(x+(i+1)*a,y);c.lineTo(x+(i+1)*a,y+42);c.arc(x+(i+.5)*a,y+42,a/2,0,Math.PI);c.closePath();c.fillStyle=i%2?'#fff6df':'#1f7a4d';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke()}}
function shop(t){rr(-250,-440,500,440,8,'#f3d9a4');for(const x of[-196,-40]){rr(x,-410,110,74,6,'#a8dcf5')}rr(116,-410,90,74,6,'#a8dcf5');rr(-226,-226,250,112,4,'#8a5c38');fruit(-200,-134,8,1);fruit(-200,-176,8,3);rr(-240,-116,276,116,8,'#c98f55');fruit(-214,-124,9,2);rr(96,-216,112,216,6,'#7a4a2b');el(188,-104,6,6,GOLD);awn(-272,-292,544,9);rr(-214,-540,428,88,12,GREEN);tx('আমার দোকান',0,-494,56,GOLD)}
const col2=(a,b,k)=>'#'+[0,1,2].map(i=>Math.round(mix(hex(a)[i],hex(b)[i],cl(k))).toString(16).padStart(2,'0')).join('');
// ------------------------------------------------ shared props
const PAY=[.35,2.6,5.0,7.6,9.2,10.8,12.4];             // paydays while he lives abroad (year 1 and 5)
const PAY_TOP=[...PAY,14.8,16.3];                      // top keeps sending everything in year 10
function room(t,bright,night,fy){                      // rented room abroad: wall, floor, window with a foreign skyline
 c.fillStyle=col(col2('#bdb8ad','#f0dfbd',bright),'#38364a',night*.6);c.fillRect(0,0,W,920);
 c.fillStyle=col(col2('#857a70','#c0915f',bright),'#3a3536',night*.5);c.fillRect(0,fy,W,920-fy);ln([[0,fy],[W,fy]],INK,6);
 const sky=col(col2('#b3c0c8','#8fd3f5',bright),'#17203f',night);rr(70,250,240,230,8,sky);
 c.save();c.beginPath();c.rect(70,250,240,230);c.clip();
 if(night>.4){c.globalAlpha=night;el(258,298,20,20,'#f6edc6',null);el(250,292,17,17,sky,null);c.globalAlpha=1}else el(258,302,24,24,col2('#e6d9a6','#ffd860',bright),null);
 for(const[x,h,w]of[[78,150,40],[124,205,34],[164,118,44],[214,182,30],[250,140,44]]){c.fillStyle=col(col2('#8795a3','#6f8fb0',bright),'#0f1630',night);c.fillRect(x,480-h,w,h);c.fillStyle=night>.4?'#ffd860':'#c9d6df';for(let j=0;j<Math.floor(h/32);j++)c.fillRect(x+9,492-h+j*30,8,9)}
 c.restore();rr(70,250,240,230,8,null);ln([[190,250],[190,480]]);ln([[70,365],[310,365]]);
 rr(54,480,272,16,4,'#e9e2d4');}
function phone(){rr(-17,-30,34,60,7,'#2b2f36',INK,4);rr(-12,-24,24,44,3,'#8fd3f5',null)}
function panel(x,y,t,o){                               // video call home: mother and child on the phone screen
 at(x,y,.85,()=>{rr(-150,-200,300,400,34,'#2b2f36',INK,7);
  c.save();c.beginPath();c.roundRect(-132,-176,264,352,18);c.clip();c.fillStyle=o.bg||'#f6e7c8';c.fillRect(-140,-180,280,360);
  c.fillStyle='#e2c79a';c.fillRect(-140,110,280,80);rr(70,-150,46,56,4,'#a8dcf5',INK,4);
  person(-38,250,.78,{shirt:'#c0566e',hair:'#2a211b',long:true,mood:o.m,lookx:.3,legs:false,R:o.mR||[52,-118]},t);
  person(78,236,.5,{shirt:'#f2a93b',hair:'#2a211b',mood:o.k,lookx:-.5,legs:false,R:o.kR||[52,-118]},t);
  if(o.extra)o.extra();
  c.restore();rr(-26,-190,52,8,4,'#555',null)});}
function fly(q,t,x0,y0,x1,y1,d=.85,what=()=>cash(1),h=130){if(t<q||t>q+d)return;const k=(t-q)/d;at(mix(x0,x1,out(k)),mix(y0,y1,k)-Math.sin(k*Math.PI)*h,1-R(t,q+d-.12,.12),what,Math.sin(k*6)*.3)}
function pot(){el(0,-46,48,46,'#c46a3c');rr(-20,-104,40,18,6,'#b35d33',INK,5);ln([[-12,-95],[12,-95]],'#3b1d10',5);c.beginPath();c.arc(-16,-58,18,Math.PI*1.1,Math.PI*1.5);c.strokeStyle='#e9a079';c.lineWidth=6;c.stroke()}
function suitcase(){rr(-26,-146,52,28,10,null,INK,8);rr(-72,-124,144,124,14,'#6b4b3a');ln([[-72,-62],[72,-62]],INK,4);rr(-10,-70,20,16,3,GOLD,INK,3)}
function wallet(){rr(-48,-30,96,62,8,'#5b3a26');rr(-42,-36,84,16,4,'#3d2618',INK,4)}
function moth(t){const f=.35+Math.abs(Math.sin(t*30))*.65;el(-13,0,15,11*f,'#bdb6aa',INK,3);el(13,0,15,11*f,'#bdb6aa',INK,3);el(0,0,5,10,'#6d675f',INK,3)}
function bulb(t){c.save();c.globalAlpha=.35;el(0,0,74,74,'#ffe27a',null);c.restore();el(0,-6,36,38,'#ffe27a');rr(-16,28,32,22,5,'#cfcfcf')}
// ------------------------------------------------ TOP: sends everything home
function top_(t){c.save();c.beginPath();c.rect(0,0,W,912);c.clip();
 const hope=R(t,21,1.2),night=(t<7?0:t<14?R(t,8.2,1.4):mix(1,.55,R(t,14,.8)))*(1-hope*.7),bright=(t<7?.35:.35*(1-R(t,7,3)))+hope*.45;
 room(t,bright,night,752);
 const X=400,Y=872,S=1.15,old=R(t,14,.8),wal=t>17.1&&t<21.2,end=t>21;
 let mood=t<.35?'happy':t<1.9?'joy':t<2.6?'happy':t<4.3?'joy':t<7?'happy':t<9.8?'tired':t<12.4?'sad':t<17.4?'tired':t<21?'sad':t<22.3?'happy':'joy';
 const R0=wal?[56,-150]:end?[82,-150+Math.sin(t*8)*6]:[70,-262],L0=wal?[-74,-196]:[-52,-118];
 person(X,Y,S,{shirt:'#4f7fb5',hair:col('#3a2a1f','#aaa49c',old*.9),mood,droop:(R(t,8,2)*8+old*12)*(1-hope),lookx:wal?-.9:1,looky:wal?.8:mood==='tired'?.6:0,R:R0,L:L0,sweat:t>7.8&&t<9.8},t);
 if(!wal&&!end)at(X+70*S,Y-262*S-16,1,phone);
 for(const q of PAY_TOP){if(t>q-.3&&t<q)at(X+70*S,Y-262*S-70,pop(t,q-.3,.25),()=>cash(1));fly(q,t,X+70*S,Y-262*S-70,830,450)}
 if(t>14.3)at(640,Y,pop(t,14.3,.4),suitcase);
 if(wal){at(X-74*S,Y-196*S,pop(t,17.1,.3),wallet);if(t>17.5){const k=t-17.5;at(X-74*S+Math.sin(k*5)*40+k*30,Y-196*S-40-k*70,cl(k/.2)*(1-R(t,20.4,.4)),()=>moth(t))}}
 // call home
 const callOff=R(t,20.7,.4);
 if(callOff<1)at(0,0,1,()=>{c.globalAlpha=1-callOff;panel(830,430,t,{m:t<2.6?'joy':t<4.4?'joy':t<7?'happy':t<14?'flat':'flat',k:t<7?'joy':t>9.8&&t<12.4?'sad':'flat',bg:col('#f6e7c8','#c9bfae',cl(night)),
   mR:t>3.4&&t<7?[60,-205]:undefined,kR:t>9.8&&t<12.4?[40,-240]:undefined,
   extra:()=>{if(t>3.4&&t<7)at(9,90,pop(t,3.4,.3)*.8,phone);if(t>9.8&&t<12.4)at(98,116,.55,phone)}});c.globalAlpha=1});
 bubble('নতুন ফোন চাই!',560,300,pop(t,1.9,.3)*(1-R(t,4.1,.2)),44,70);
 bubble('আব্বু, কবে আসবে?',540,300,pop(t,9.9,.35)*(1-R(t,12.2,.25)),44,90);
 bubble('কিছুই জমেনি...',600,330,pop(t,17.9,.35)*(1-R(t,20.6,.25)),44,-130);
 // the idea: start a little clay bank of his own
 if(t>21)at(X,Y-262*S-150-Math.sin(t*4)*5,pop(t,21,.4),()=>bulb(t));
 if(t>21.6)at(250,Y,pop(t,21.6,.35),pot);
 fly(22.1,t,X+82*S,Y-150*S,250,Y-100,.55,()=>coin(20),80);
 c.restore()}
// ------------------------------------------------ BOTTOM: saves a little every month
function home(t){const g=c.createLinearGradient(0,0,0,560);g.addColorStop(0,'#7fd0f5');g.addColorStop(1,'#e3f7ff');c.fillStyle=g;c.fillRect(0,0,W,920);
 el(930,190,54,54,'#ffd23f',null);c.globalAlpha=.25;el(930,190,82+Math.sin(t*2)*5,82+Math.sin(t*2)*5,'#ffd23f',null);c.globalAlpha=1;
 for(const[x,y,s]of[[180,170,1],[690,120,.8]])at((x+t*9)%1250-60,y,s,()=>{for(const q of[[-40,8,34,22],[0,-6,44,32],[42,8,34,22]])el(...q,'#fff',null)});
 c.beginPath();c.moveTo(0,520);c.quadraticCurveTo(270,400,560,500);c.quadraticCurveTo(820,420,1080,505);c.lineTo(1080,920);c.lineTo(0,920);c.fillStyle='#8fce7a';c.fill();
 tree(60,560,.9);tree(1010,556,1.0);tree(870,548,.7);
 c.fillStyle='#e3bf85';c.fillRect(0,600,W,320);ln([[0,600],[W,600]],INK,6);
 for(let i=0;i<9;i++)ln([[i*137+30,690+(i*53)%150],[i*137+66,690+(i*53)%150]],'#00000022',5)}
function bot(t){c.save();c.beginPath();c.rect(0,1000,W,920);c.clip();c.translate(0,1000);
 const G=640,X=440,Y=G+12,S=1.08;
 if(t<14){room(t,mix(.45,1,R(t,7,4)),0,600);
  rr(70,470,250,24,6,'#b07a48');rr(92,494,22,106,0,'#96633a');rr(276,494,22,106,0,'#96633a');
  const POTS=[[130,0],[200,8.4],[270,11.6]];for(const[px,a]of POTS)if(t>=a)at(px,470,a?pop(t,a,.4):1,pot);
  const mood=t<2.9?'flat':t<5.2?'sad':t<7?'flat':t<8?'happy':(Math.sin(t*1.7)>0?'joy':'happy');
  person(X,Y,S,{shirt:'#4f7fb5',hair:'#3a2a1f',mood,lookx:1,R:[70,-262],sweat:t<5},t);
  at(X+70*S,Y-262*S-16,1,phone);
  for(const q of PAY){const hx=X+70*S,hy=Y-262*S-70;if(t>q-.3&&t<q)at(hx,hy,pop(t,q-.3,.25),()=>cash(1));fly(q,t,hx,hy,830,380);
   const px=POTS.filter(p=>p[1]<=q+.6).pop()[0];fly(q+.12,t,hx,hy,px,370,.65,()=>coin(20),110)}
  panel(830,380,t,{m:t<2.6?'flat':t<5.3?'sad':t<7?'flat':'happy',k:t<7?'flat':'joy'});
  bubble('এত কম কেন?',560,190,pop(t,2.9,.3)*(1-R(t,5.0,.2)),44,90);
 }else{home(t);
  at(330,G,pop(t,14.05,.5),()=>shop(t));
  const O={shirt:'#1f7a4d',apron:GOLD,hair:'#3a2a1f'};
  if(t<16.2)person(570,G+26,1.08,{...O,mood:'joy',lookx:0,R:[76,-200+Math.sin(t*7)*24],L:t>14.3?[-78,-262+Math.sin(t*9)*10]:[-52,-118]},t);
  else{const k=t-16.2,x=mix(560,650,sm(k/3.4))+Math.sin(cl(k/3.4)*Math.PI)*90,mv=k<3.4,hop=t>19.6?Math.abs(Math.sin(t*6))*-26:0;
   person(x,G+70+hop*.4,1.08,{...O,apron:null,mood:'joy',walk:mv?t*8:null,lookx:.8,R:[72,-128],L:t>19.6?[-74,-290]:[-52,-124]},t);
   person(x+128,G+76+hop,.66,{shirt:'#f26d8d',hair:'#2a211b',long:true,mood:'joy',walk:mv?t*11:null,lookx:-.8,L:[-70,-208],R:[56,-262]},t);
   const bx=x+165+Math.sin(t*2)*8,by=G-250+hop;ln([[x+165,G-100+hop],[bx,by+50]],INK,4);el(bx,by,42,50,'#e2574c');el(bx-13,by-16,8,12,'#ffffffaa',null)}
  for(const q of[14.9,15.7,16.6,17.4])if(t>q&&t<q+.8){const k=(t-q)/.8;c.globalAlpha=1-k*k;at(330+((q*70)%60),G-600-k*110,1.4,()=>coin(20));c.globalAlpha=1}
 }
 c.restore()}
// ------------------------------------------------ labels, year badge, ending
const YEARS=[[0,'১ম বছর'],[7,'৫ম বছর'],[14,'১০ম বছর']];
function draw(t){c.lineJoin=c.lineCap='round';c.clearRect(0,0,W,H);top_(t);bot(t);
 c.fillStyle=GREEN;const e=sm((t-21.4)/.5),y0=mix(906,862,e),h=mix(100,196,e);c.fillRect(0,y0,W,h);c.fillStyle=GOLD;c.fillRect(0,y0,W,7);c.fillRect(0,y0+h-7,W,7);
 if(e<1){const y=YEARS.filter(q=>q[0]<=t).pop(),k=y[0]?cl((t-y[0])/.35):1;c.globalAlpha=1-e;at(540,957,1,()=>{c.scale(1,Math.max(.02,back(k)));tx(y[1],0,3,70,GOLD)});c.globalAlpha=1}
 if(e>0){c.globalAlpha=R(t,21.6,.4);tx('পরিবারের পাশাপাশি',540,922,64,'#fff');c.globalAlpha=R(t,22.2,.4);tx('নিজের জন্যও একটু জমান',540,1002,78,GOLD);c.globalAlpha=1}
 const lab=(s,x,y,f,a)=>at(x,y,t<.01?1:pop(t+.3,a,.35),()=>{c.font='700 70px Ador';const w=c.measureText(s).width+70;rr(-w/2,-52,w,100,22,f,INK,7);tx(s,0,0,70,'#fff')},-.03);
 lab('সব পাঠানো',540,170,'#b23a32',0);if(e<1){c.globalAlpha=1-e;lab('একটু জমানো',820,1082,'#1f7a4d',0);c.globalAlpha=1}
 c.save();c.beginPath();c.arc(112,150,60,0,7);c.clip();c.drawImage(logo,52,90,120,120);c.restore();
}
