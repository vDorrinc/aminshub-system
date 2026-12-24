// "চাকরি vs ব্যবসা" — one man, two lives. Top = job, bottom = business. window.draw(t) paints one frame.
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
// ------------------------------------------------ TOP: the job
function top_(t){c.save();c.beginPath();c.rect(0,0,W,912);c.clip();
 const night=t<7?0:t<14?R(t,8.6,1.6):R(t,15,1.2)*.75+.25*(1-R(t,14,.6)); const dull=t<14?R(t,7,3)*.5:.5+R(t,14,2)*.5;
 c.fillStyle=col(col2('#a9bccb','#8b98a6',dull),'#4b5666',night*.62);c.fillRect(0,0,W,912);
 c.fillStyle=col(col2('#7d6a5c','#6c6059',dull),'#3a3536',night*.5);c.fillRect(0,752,W,170);ln([[0,752],[W,752]],INK,6);
 // window
 rr(92,280,250,236,8,col('#a8dcf5','#17203f',night));if(night>.4){c.globalAlpha=night;el(280,336,24,24,'#f6edc6',null);el(270,330,20,20,col('#a8dcf5','#17203f',night),null);[[130,330],[170,300],[215,360]].forEach(p=>el(...p,3,3,'#fff',null));c.globalAlpha=1}else el(280,345,26,26,'#ffd860',null);
 for(const[x,h]of[[96,70],[150,110],[214,82],[268,128]]){c.fillStyle=col('#7f93a6','#0f1630',night);c.fillRect(x,513-h,46,h);if(night>.4){c.fillStyle='#ffd860';for(let j=0;j<3;j++)c.fillRect(x+10,524-h+j*24,9,10)}}
 rr(92,280,250,236,8,null);ln([[217,280],[217,516]]);ln([[92,398],[342,398]]);
 // clock: spins faster every year
 el(880,322,64,64,'#fff');const a=t*(t<7?1.6:4.2);for(let i=0;i<12;i++){const b=i*Math.PI/6;ln([[880+Math.sin(b)*50,322-Math.cos(b)*50],[880+Math.sin(b)*56,322-Math.cos(b)*56]],INK,4)}
 ln([[880,322],[880+Math.sin(a)*42,322-Math.cos(a)*42]],INK,6);ln([[880,322],[880+Math.sin(a/12)*28,322-Math.cos(a/12)*28]],INK,8);
 if(t>14.6){c.globalAlpha=R(t,14.6,1);for(let i=0;i<5;i++){const b=Math.PI/2*i/4;ln([[1080,190],[1080-110*Math.cos(b),190+110*Math.sin(b)]],'#e8e8e8',2)}for(const r of[40,72,102]){c.beginPath();c.arc(1080,190,r,Math.PI/2,Math.PI);c.strokeStyle='#e8e8e8';c.lineWidth=2;c.stroke()}c.globalAlpha=1}
 // worker (behind desk)
 const wake=R(t,20.6,.6),old=R(t,14,.8),slam1=.5,slam2=7.9,slam3=14.7;const jolt=[slam1,slam2,slam3].reduce((s,q)=>s+(t>q&&t<q+.35?Math.sin((t-q)*36)*(1-(t-q)/.35)*12:0),0);
 let mood=t<.5?'flat':t<3.3?'sad':t<5.6?'happy':t<7.8?'flat':'tired';if(wake>.5)mood=t<22.2?'happy':'joy';
 const ty=Math.sin(t*22)*7,typing=t<20.4&&!(t>3.3&&t<5.2)&&!(t>10&&t<12.4);
 let L=[-60,-128+(typing?ty:0)],Rr=[18,-128-(typing?ty:0)];
 if(t>3.3&&t<5.2)Rr=[78,-190-Math.sin((t-3.3)*1.65)*30];if(t>10&&t<12.4){Rr=[62,-206]}
 if(t>21.6)Rr=[74+Math.sin(t*9)*10,-134+Math.cos(t*13)*5];
 person(470,872+jolt*.5,1.18,{shirt:'#4f7fb5',tie:'#b23a32',hair:col('#3a2a1f','#a9a39b',old*.9),mood,legs:false,droop:(R(t,8,2)*10+old*12)*(1-wake),lean:t>20.2&&t<21?8:0,lookx:t>10&&t<12.4?1:wake?(t<21.4?.2:1):-.4,looky:t>20.2&&t<21.3?1.4:mood==='tired'?.7:.1,L,R:Rr,sweat:t>8&&t<10},t);
 // desk + monitor + files
 rr(170,722,760,36,8,'#b07a48');rr(206,758,40,130,0,'#96633a');rr(854,758,40,130,0,'#96633a');
 at(300,722+jolt*.3,1,()=>{rr(-14,-34,28,36,0,'#5b6470');rr(-92,-156,184,126,10,'#39424d');rr(-78,-143,156,100,4,wake>.5?'#39424d':col('#bfe6f7','#e8f6ff',night));if(wake<.5)for(let i=0;i<4;i++)ln([[-62,-122+i*20],[-62+70+((i*37+Math.floor(t*6)*13)%50),-122+i*20]],'#6b8ba0',5)});
 const nf=(t>slam1?3:0)+(t>slam2?4:0)+(t>slam3?5:0);at(790,722,1,()=>files(nf,Math.sin(t*3)*(nf>8?2.2:.8)+jolt*.3));
 // boss
 const boss=(a,b)=>1-out((t-a)/.45)+out((t-b)/.6);let bx=null,bm='angry',bR=[-96,-250];
 for(const[q,e,m]of[[slam1,2.3,'angry'],[slam2,9.7,'angry'],[slam3,16.6,'angry']])if(t>q-.5&&t<e+.6)bx=mix(960,1240,t<q?1-out((t-q+.5)/.5):out((t-e)/.6));
 if(t>3&&t<5.6){bx=mix(950,1240,t<3.4?1-out((t-3)/.4):out((t-4.9)/.6));bm='happy';bR=[-100,-190]}
 if(t<.55)bx=960;
 if(bx!=null){const q=[slam1,slam2,slam3].find(q=>t>q-.51&&t<q+.2);if(q!=null){const k=cl((t-q+.35)/.35);bR=[-88,mix(-290,-190,k*k)];const n=q===slam1?3:q===slam2?4:5,base=q===slam1?0:q===slam2?3:7;if(t<q)at(mix(bx-90,790,k),mix(430,722-base*21,k*k),1,()=>files(n,0))}
  person(bx,880,1.2,{shirt:'#5a4a63',tie:GOLD,hair:'#4a4038',mood:bm,belly:26,stache:true,flip:false,lookx:-1,L:bR,R:[60,-140]},t);if(t>3.3&&t<4.1)at(bx-120,652,1,()=>cash(2))}
 if(t>4.05&&t<21.6)at(655,716,pop(t,4.05,.3)*(1-R(t,21.3,.25)),()=>cash(2));                    // the same small salary stays for years
 if(bx!=null&&bm==='angry'&&t>[slam1,slam2,slam3].filter(q=>q<t).pop()+.25){const b=[slam1,slam2,slam3].filter(q=>q<t).pop();const e={[slam1]:2.3,[slam2]:9.7,[slam3]:16.6}[b];bubble({[slam1]:'আজকেই চাই!',[slam2]:'আরও কাজ!',[slam3]:'ছুটি? না!'}[b],770,448,pop(t,b+.25,.3)*(1-R(t,e-.15,.2)),44,60)}
 // child calls
 if(t>10&&t<12.5){at(560,600,1,()=>rr(-15,-30,32,58,7,'#222'));bubble('বাবা, কখন আসবে?',735,470,pop(t,10.25,.35)*(1-R(t,12.2,.25)),46,-60)}
 // the idea: a little cart on paper
 if(t>21)at(470,400-Math.sin(t*4)*5,pop(t,21,.4),()=>{c.save();c.globalAlpha=.35;el(0,0,74,74,'#ffe27a',null);c.restore();el(0,-6,36,38,'#ffe27a');rr(-16,28,32,22,5,'#cfcfcf')});
 if(t>21.7)at(612,690,pop(t,21.7,.35),()=>{rr(-70,-62,140,96,4,'#fffdf4');const p=cl((t-22)/1.2);c.save();c.beginPath();c.rect(-70,-70,140*p,120);c.clip();ln([[-42,-8],[38,-8],[30,12],[-34,12],[-42,-8]],'#b23a32',5);ln([[-46,-40],[42,-40]],'#b23a32',5);ln([[-36,-40],[-36,-8]],'#b23a32',4);ln([[32,-40],[32,-8]],'#b23a32',4);el(-18,20,9,9,null,'#b23a32',4);el(16,20,9,9,null,'#b23a32',4);c.restore()});
 c.restore()}
const col2=(a,b,k)=>'#'+[0,1,2].map(i=>Math.round(mix(hex(a)[i],hex(b)[i],cl(k))).toString(16).padStart(2,'0')).join('');
// ------------------------------------------------ BOTTOM: the business
function fruit(x,y,n,seed){for(let i=0;i<n;i++)el(x+i*27,y-(i%2)*4,15,15,['#e2574c','#f2a93b','#8cc152','#f2a93b'][(i+seed)%4],INK,4)}
function cart(){el(-74,-22,27,27,'#8b5a35');el(74,-22,27,27,'#8b5a35');el(-74,-22,6,6,INK);el(74,-22,6,6,INK);rr(-124,-112,248,70,8,'#c98f55');fruit(-100,-120,8,0);ln([[-112,-112],[-112,-250]],INK,8);ln([[112,-112],[112,-250]],INK,8);awn(-136,-292,272,5)}
function awn(x,y,w,n){for(let i=0;i<n;i++){const a=w/n;c.beginPath();c.moveTo(x+i*a,y);c.lineTo(x+(i+1)*a,y);c.lineTo(x+(i+1)*a,y+42);c.arc(x+(i+.5)*a,y+42,a/2,0,Math.PI);c.closePath();c.fillStyle=i%2?'#fff6df':'#1f7a4d';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke()}}
function stall(){rr(-170,-300,340,300,6,'#e8c48c');rr(-150,-226,300,110,4,'#8a5c38');fruit(-126,-134,10,1);rr(-184,-118,368,118,8,'#c98f55');fruit(-150,-126,12,2);awn(-196,-330,392,7);rr(-120,-392,240,60,10,GREEN);tx('ফলের দোকান',0,-361,34,GOLD)}
function shop(t){rr(-250,-440,500,440,8,'#f3d9a4');for(const x of[-196,-40]){rr(x,-410,110,74,6,'#a8dcf5')}rr(116,-410,90,74,6,'#a8dcf5');rr(-226,-226,250,112,4,'#8a5c38');fruit(-200,-134,8,1);fruit(-200,-176,8,3);rr(-240,-116,276,116,8,'#c98f55');fruit(-214,-124,9,2);rr(96,-216,112,216,6,'#7a4a2b');el(188,-104,6,6,GOLD);awn(-272,-292,544,9);rr(-214,-540,428,88,12,GREEN);tx('আমার দোকান',0,-494,56,GOLD)}
function bot(t){c.save();c.beginPath();c.rect(0,1000,W,920);c.clip();c.translate(0,1000);
 const g=c.createLinearGradient(0,0,0,560);const day=t<7?.35:t<14?.7:1;const D=t<7.5?.35:mix(.35,1,R(t,7,8));g.addColorStop(0,col('#9fb6c4','#7fd0f5',D));g.addColorStop(1,col('#d4dcdc','#e3f7ff',D));c.fillStyle=g;c.fillRect(0,0,W,920);
 el(930,mix(300,180,D),54,54,col('#e9dca8','#ffd23f',D),null);c.globalAlpha=.25;el(930,mix(300,180,D),82+Math.sin(t*2)*5,82+Math.sin(t*2)*5,'#ffd23f',null);c.globalAlpha=1;
 for(const[x,y,s]of[[180,170,1],[690,120,.8]])at((x+t*9)%1250-60,y,s,()=>{for(const q of[[-40,8,34,22],[0,-6,44,32],[42,8,34,22]])el(...q,'#fff',null)});
 c.beginPath();c.moveTo(0,520);c.quadraticCurveTo(270,400,560,500);c.quadraticCurveTo(820,420,1080,505);c.lineTo(1080,920);c.lineTo(0,920);c.fillStyle=col('#93ad86','#8fce7a',D);c.fill();ln([[0,520]],INK);
 tree(60,560,.9);tree(1010,556,1.0);if(t>14)tree(870,548,.7*pop(t,14.3));
 c.fillStyle=col('#b99c74','#e3bf85',D);c.fillRect(0,600,W,320);ln([[0,600],[W,600]],INK,6);
 for(let i=0;i<9;i++)ln([[i*137+30,690+(i*53)%150],[i*137+66,690+(i*53)%150]],'#00000022',5);
 const G=640;
 // stage of the business: cart → stall → shop
 const inx=mix(150,300,sm(t/2.2));
 if(t<7.2)at(inx,G,1.1*(1-R(t,7,.2)),cart);if(t>=7.15&&t<14.2)at(320,G,pop(t,7.15,.45)*1.08*(1-R(t,14,.2)),stall);if(t>=14.15)at(330,G,pop(t,14.15,.5)*1.0,()=>shop(t));
 // helper hired in year 3, runs the shop in year 5
 if(t>10)person(t<14?250:215,G+4-(t>14?10:0),.86*pop(t,10,.4),{shirt:'#d9763f',apron:'#fff6df',hair:'#2a211b',mood:'happy',lookx:.7,legs:false,R:[70,-190+Math.sin(t*6)*18]},t);
 if(t>10&&t<14.2)at(320,G,1.08*(1-R(t,14,.2)),()=>{fruit(-150,-126,12,2);rr(-184,-118,368,118,8,'#c98f55')});if(t>=14.15)at(330,G,pop(t,14.15,.5),()=>{fruit(-214,-124,9,2);rr(-240,-116,276,116,8,'#c98f55')});
 // customers
 const cust=(x0,a,b,o,s=.95)=>{if(t<a||t>b)return;const i=out((t-a)/1.1),e=sm((t-b+.9)/.9);const x=mix(mix(1200,x0,i),1220,e),mv=(t<a+1||t>b-.9);person(x,G+34,s,{...o,lookx:e>0?1:-1,walk:mv?t*13:null,mood:e>0?'joy':'happy',L:e>0?[-40,-130]:[-70,-170]},t);if(e>0)at(x-44*s,G+34-108,1,()=>{rr(-24,-4,48,48,6,'#f0e2c0');fruit(-13,-6,2,1)})};
 cust(800,4.3,6.9,{shirt:'#a66bb0',hair:'#2a211b',long:true});
 cust(735,7.9,10.6,{shirt:'#4aa3a0',hair:'#5a3b26'});cust(880,8.6,12.0,{shirt:'#d85f7a',hair:'#2a211b',long:true});cust(760,11.2,13.9,{shirt:'#7a8fd0',hair:'#2a211b'});cust(900,11.9,13.95,{shirt:'#e0a33a',hair:'#6d4a30'});
 cust(700,14.8,17.4,{shirt:'#a66bb0',hair:'#2a211b',long:true},.85);cust(790,15.4,18.3,{shirt:'#4aa3a0',hair:'#5a3b26'},.85);
 // owner
 const O={shirt:'#1f7a4d',apron:GOLD,hair:'#3a2a1f'};
 if(t<7.3){const mv=t<2.2;let mood=t<2.2?'flat':t<4.6?'sad':t<5.5?'happy':'joy';person(mv?inx+205:505,G+22,1.05,{...O,mood,walk:mv?t*11:null,sweat:t<4.4,lookx:t<4.4?(mv?1:Math.sin(t*2)):1,L:mv?[-66,-150]:[-52,-118],R:t>2.6&&t<3.5?[48,-300+Math.sin(t*14)*8]:t>5.3?[84,-250]:[52,-118]},t)}
 else if(t<16.2)person(mix(570,560,R(t,14,.5)),G+26,1.08,{...O,mood:t<8?'happy':t<14?(Math.sin(t*1.7)>0?'joy':'happy'):'joy',lookx:t<14?.8:0,R:[76,-200+Math.sin(t*7)*24],L:t>14.3?[-78,-262+Math.sin(t*9)*10]:[-52,-118]},t);
 // year 5: free time with his daughter while the shop keeps running
 else {const k=t-16.2,x=mix(560,650,sm(k/3.4))+Math.sin(cl(k/3.4)*Math.PI)*90,mv=k<3.4,hop=t>19.6?Math.abs(Math.sin(t*6))*-26:0;
  person(x,G+70+hop*.4,1.08,{...O,apron:null,mood:'joy',walk:mv?t*8:null,lookx:.8,R:[72,-128],L:t>19.6?[-74,-290]:[-52,-124]},t);
  person(x+128,G+76+hop,.66,{shirt:'#f26d8d',hair:'#2a211b',long:true,mood:'joy',walk:mv?t*11:null,lookx:-.8,L:[-70,-208],R:[56,-262]},t);
  const bx=x+165+Math.sin(t*2)*8,by=G-250+hop;ln([[x+165,G-100+hop],[bx,by+50]],INK,4);el(bx,by,42,50,'#e2574c');el(bx-13,by-16,8,12,'#ffffffaa',null)}
 // money
 const sale=[5.4,8.9,9.5,10.4,11.3,12.2,12.8,13.4,15.6,16.2,16.9,17.5];for(const q of sale)if(t>q&&t<q+.8){const k=(t-q)/.8;c.globalAlpha=1-k*k;at(600+((q*70)%60),G-330-k*120,1.5,()=>coin(20));c.globalAlpha=1}
 const n=t<5.6?0:t<7?1:t<14?1+Math.floor((t-7)/1.5):7+Math.floor(cl(t-14,0,4));if(n&&t<7.1)at(300,G-150,.9,()=>coin(20));if(t>8)at(t<14?455:330,G-(t<14?128:118),.86,()=>cash(Math.min(n,9)));
 c.restore()}
// ------------------------------------------------ labels, year badge, ending
const YEARS=[[0,'১ম বছর'],[7,'৩য় বছর'],[14,'৫ম বছর']];
function draw(t){c.lineJoin=c.lineCap='round';c.clearRect(0,0,W,H);top_(t);bot(t);
 c.fillStyle=GREEN;const e=sm((t-21.4)/.5),y0=mix(906,862,e),h=mix(100,196,e);c.fillRect(0,y0,W,h);c.fillStyle=GOLD;c.fillRect(0,y0,W,7);c.fillRect(0,y0+h-7,W,7);
 if(e<1){const y=YEARS.filter(q=>q[0]<=t).pop(),k=y[0]?cl((t-y[0])/.35):1;c.globalAlpha=1-e;at(540,957,1,()=>{c.scale(1,Math.max(.02,back(k)));tx(y[1],0,3,70,GOLD)});c.globalAlpha=1}
 if(e>0){c.globalAlpha=R(t,21.6,.4);tx('ছোট করে হলেও',540,922,66,'#fff');c.globalAlpha=R(t,22.2,.4);tx('নিজের কিছু শুরু করুন',540,1002,80,GOLD);c.globalAlpha=1}
 const lab=(s,x,y,f,a)=>at(x,y,t<.01?1:pop(t+.3,a,.35),()=>{c.font='700 74px Ador';const w=c.measureText(s).width+70;rr(-w/2,-54,w,104,22,f,INK,7);tx(s,0,0,74,'#fff')},-.03);
 lab('চাকরি',540,170,'#b23a32',0);if(e<1){c.globalAlpha=1-e;lab('ব্যবসা',860,1082,'#1f7a4d',0);c.globalAlpha=1}
 c.save();c.beginPath();c.arc(112,150,60,0,7);c.clip();c.drawImage(logo,52,90,120,120);c.restore();
}
