import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 2159;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0, 39], [55, 92], [105, 130], [146, 233], [247, 254], [271, 314], [330, 367], [379, 425], [437, 505], [516, 536], [544, 570], [583, 606], [615, 648], [659, 787], [796, 821], [828, 855], [866, 948], [957, 1036], [1035, 1076], [1084, 1121], [1132, 1213], [1222, 1275], [1285, 1359], [1371, 1431], [1439, 1524], [1531, 1610], [1631, 1651], [1658, 1717], [1726, 1802], [1812, 1884], [1894, 2016], [2025, 2099], [2107, 2150]];
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const talkIn = (f, a, b) => f >= a && f <= b ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f, a, d = 8) => { const k = seg(f, a, a + d); return k <= 0 ? 0 : k + Math.sin(k * Math.PI) * 0.3; };
const kid = c => Object.assign({}, c, { faceW: 1.25, faceH: 1.25 });
const walk = (f, on, sp = 0.35, amp = 30) => on ? { bob: -Math.abs(Math.cos(f * sp)) * 8, liftL: Math.max(0, Math.sin(f * sp)) * amp, liftR: Math.max(0, -Math.sin(f * sp)) * amp } : {};

function L(cam, par, fn) { g.save(); g.translate(540, 960); g.scale(cam.z, cam.z); g.translate(-540 - cam.x * par, -960 - cam.y * par); fn(); g.restore(); }
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = FONT) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5, st = OL) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw, st); }
function insertBG(c1, c2) { const gr = g.createRadialGradient(540, 900, 100, 540, 900, 1100); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function blurOf(fn) { g.save(); g.filter = 'blur(9px) brightness(1.03)'; fn(); g.restore(); g.filter = 'none'; }
function egg(x, y, s, crack = 0) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, 40, '#f4ead6', 4, OL, 52); if (crack > 0) { P(g, `M-38,-6 L-20,6 L-8,-10 L6,8 L20,-6 L38,4`, null, 4); g.globalAlpha = crack; P(g, 'M-6,8 C-10,30 6,40 0,60 C-6,48 -20,40 -6,8 Z', '#f0b830', 3); g.globalAlpha = 1; } g.restore(); }
function bloodBag(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-60,-90 L60,-90 C70,-90 70,-80 70,-70 L70,80 C70,100 50,110 0,110 C-50,110 -70,100 -70,80 L-70,-70 C-70,-80 -70,-90 -60,-90 Z', '#c0392b', 5); box(-40, -60, 80, 50, '#f6efd8', 3); P(g, 'M0,110 L0,170', null, 6); P(g, 'M0,-90 L0,-130', null, 6); circ(g, 0, -40 + 5, 10, '#c0392b', 0); g.restore(); }
function bus(x, y, s, f, face) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-420,-300 L380,-300 C420,-300 440,-270 440,-230 L440,40 L-440,40 L-440,-280 C-440,-292 -432,-300 -420,-300 Z', '#2f7a5a', 7);
  P(g, 'M-440,-120 L440,-120', null, 16, '#c0392b');
  for (let i = 0; i < 5; i++) box(-400 + i * 160, -270, 130, 120, '#cfe0e8', 5);
  if (face) { g.save(); g.beginPath(); g.rect(-80, -270, 130, 120); g.clip(); drawPerson(g, face, { x: -15, y: 200, s: 0.55, noLegs: true, shadow: false, face: { ex: 'worried', look: [-6, 0], blink: blink(f, 3) } }); g.restore(); box(-80, -270, 130, 120, null, 5); }
  box(330, -270, 90, 250, '#bcd0d8', 5);
  for (const wx of [-280, 260]) { circ(g, wx, 50, 70, '#2a2420', 6); circ(g, wx, 50, 28, '#8a8578', 4); P(g, `M${wx},50 L${wx + Math.cos(f * 0.5) * 26},${50 + Math.sin(f * 0.5) * 26}`, null, 4); }
  g.restore();
}

// ============ backgrounds ============
function hospBG(cam) {
  L(cam, 0.9, () => {
    g.fillStyle = '#dcefe9'; g.fillRect(-400, -400, 1900, 2800); g.fillStyle = '#bfdcd3'; g.fillRect(-400, 1050, 1900, 450);
    P(g, 'M-400,1050 L1500,1050', null, 5);
    box(560, 380, 380, 680, '#8fbdb2', 7); P(g, 'M750,380 L750,1060', null, 6); box(600, 260, 300, 90, '#2a3a36', 5); txt('অপারেশন থিয়েটার', 750, 305, 40, '#f6efd8');
    circ(g, 750, 210, 28, '#e04a3a', 5); g.globalAlpha = 0.35; circ(g, 750, 210, 70, '#ff7060', 0); g.globalAlpha = 1;
    circ(g, 230, 330, 90, '#f6efd8', 7); P(g, 'M230,330 L230,260 M230,330 L282,300', null, 8); txt('২', 230, 270, 0.1, OL);
    box(-120, -60, 1300, 40, '#e6f0ea', 4);
    g.fillStyle = '#f1ebdc'; g.fillRect(-400, 1500, 1900, 900); for (let x = -380; x < 1500; x += 160) P(g, `M${x},1500 L${x - (540 - x) * 0.4},2300`, null, 3, 'rgba(36,26,21,.3)');
    P(g, 'M-400,1500 L1500,1500', null, 6);
    box(40, 1180, 420, 50, '#7fa6c8', 5); P(g, 'M80,1230 L80,1420 M420,1230 L420,1420', null, 10);
  });
}
function laneBG(f, cam, mode = 'day') {
  const storm = mode === 'storm';
  L(cam, 0.2, () => { g.fillStyle = storm ? grad(0, -300, 0, 1200, ['#3a4252', '#6a7280']) : grad(0, -300, 0, 1100, ['#c4e4f4', '#fdf6e8']); g.fillRect(-500, -500, 2100, 2200); });
  L(cam, 0.5, () => { for (let i = 0; i < 6; i++) circ(g, -100 + i * 260, 950 - (i % 2) * 40, 160, storm ? '#4f6a50' : '#aed492', 0); });
  L(cam, 1, () => {
    for (const [x, col, door] of (storm ? [[-40, '#d9b48a', '#6a4a32'], [600, '#c9c9a8', '#3f5a6a']] : [[-40, '#f8e0c6', '#b07a5e'], [600, '#eaf0d8', '#6f93ab']])) {
      box(x, 640, 520, 880, col); P(g, `M${x - 40},660 L${x + 260},430 L${x + 560},660 Z`, storm ? '#a85a3a' : '#ec8f72', 6);
      box(x + 180, 1080, 160, 440, door, 6); box(x + 50, 820, 110, 120, '#cfe0e8', 5); box(x + 360, 820, 110, 120, '#cfe0e8', 5);
    }
    g.fillStyle = storm ? '#6a6050' : '#f0dcb8'; g.fillRect(-500, 1520, 2100, 900); P(g, 'M-500,1520 L1600,1520', null, 6);
    P(g, 'M540,640 L540,1520', null, 12); P(g, 'M540,640 L540,1520', null, 6, '#7a5a3e');
  });
}
function rain(f, n = 70) { g.strokeStyle = 'rgba(220,230,240,.55)'; g.lineWidth = 3; for (let i = 0; i < n; i++) { const x = (rnd(i) * 1300 + f * 9) % 1300 - 100, y = (rnd(i + 7) * 2100 + f * 48) % 2100 - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 18, y + 60); g.stroke(); } }

// ============ shots ============
function shCorridor(f, a, b) {
  const push = es(f, 146, 240), cam = { x: lerp(0, -140, push), y: lerp(0, -200, push), z: lerp(1, 1.45, push) };
  hospBG(cam);
  L(cam, 1, () => drawPerson(g, CAST.son1, { x: 330, y: 1900, s: 1.1, bob: Math.sin(f * 0.08) * 2, handR: [70, 260], handL: [-70, 260], over: 'LR', tilt: Math.sin(f * 0.02) * 0.03, face: { ex: 'worried', look: [5, -2 + Math.sin(f * 0.05) * 3], blink: blink(f, 4) } }));
  L(cam, 1, () => { g.save(); g.translate(330, 1900 - 1.1 * 740 + 1.1 * 260); g.rotate(-0.05); box(-100, -80, 200, 150, '#f6efd8', 4); for (let i = 0; i < 4; i++) P(g, `M-80,${-50 + i * 30} L60,${-50 + i * 30}`, null, 3, 'rgba(36,26,21,.4)'); g.restore(); });
}
function shHostWhy(f, a) {
  blurOf(() => hospBG({ x: 0, y: -100, z: 1.4 }));
  L({ x: 0, y: -60, z: 1 }, 1, () => drawPerson(g, CAST.host, { x: 540, y: 2480, s: 2.1, shadow: false, handL: mix2([-150, 460], [-250, 250], es(f, a + 4, a + 14)), face: { ex: 'calm', talk: talk(f), blink: blink(f, 9) } }));
  const r = seg(f, 288, 330);
  if (r > 0) { for (let i = 0; i < 8; i++) { g.globalAlpha = 0.25 + 0.2 * rnd(f + i); g.fillStyle = '#fff'; g.fillRect(0, rnd(f * 1.3 + i) * H, W, 6 + rnd(i + f) * 20); } g.globalAlpha = 1;
    g.save(); g.translate(150, 200); P(g, 'M0,0 L-60,40 L0,80 Z M60,0 L0,40 L60,80 Z', '#f6efd8', 5); g.restore(); g.fillStyle = `rgba(255,240,210,${r * 0.6})`; g.fillRect(0, 0, W, H); }
}
function shTwoMoms(f, a) {
  laneBG(f, { x: 0, y: 0, z: 1 });
  drawPerson(g, CAST.ma1, { x: 180, y: 1820, s: 0.82, handR: [110, 330], face: { ex: 'neutral', blink: blink(f, 2) } });
  drawPerson(g, kid(CAST.son1), { x: 330, y: 1800, s: 0.5, handL: [-130, 300], face: { ex: 'neutral', blink: blink(f, 5) } });
  drawPerson(g, CAST.ma2, { x: 880, y: 1820, s: 0.82, face: { ex: 'happy', blink: blink(f, 7) } });
  drawPerson(g, kid(CAST.son2), { x: 720, y: 1800, s: 0.5, face: { ex: 'happy', blink: blink(f, 3) } });
}
function shMa1(f, a) {
  laneBG(f, { x: 200, y: 200, z: 1.5 });
  const busK = seg(f, 578, 640); if (busK > 0 && busK < 1) L({ x: 200, y: 200, z: 1.5 }, 1, () => bus(lerp(-700, 1900, busK), 1420, 0.55, f));
  L({ x: 0, y: 0, z: 1 }, 1, () => {
    const take = es(f, 544, 556), pull = es(f, 615, 632);
    drawPerson(g, CAST.ma1, { x: 330, y: 2000, s: 1.15, bob: Math.sin(f * 0.07) * 2, handR: mix2(mix2([132, 440], [300, 330], es(f, 540, 550)), [260, 360], pull), tilt: Math.sin(f * 0.5) * 0.04 * (f > 544 && f < 575 || f > 615 && f < 650 ? 1 : 0), face: { ex: f > 540 ? 'worried' : 'neutral', talk: talkIn(f, 544, 570) || talkIn(f, 615, 648), look: [6, 3], blink: blink(f, 2) } });
    const kx = 760 - pull * 160;
    drawPerson(g, kid(CAST.son1), { x: kx, y: 1960, s: 0.68, handR: take < 0.5 ? [150, 300] : [120, 440], handL: mix2([-132, 440], [-200, 200], f > 583 && f < 615 ? es(f, 583, 592) : 0), face: { ex: f > 556 ? 'worried' : 'happy', talk: talkIn(f, 516, 536) || talkIn(f, 583, 606), look: [f > 583 && f < 615 ? 6 : -6, 0], blink: blink(f, 5) } });
    const bagX = take < 0.5 ? kx + 0.68 * 150 : lerp(kx + 0.68 * 150, 330 + 1.15 * 300, take), bagY = 1960 - 0.68 * 740 + 0.68 * 330;
    P(g, `M${bagX - 40},${bagY} L${bagX + 40},${bagY} L${bagX + 34},${bagY + 90} L${bagX - 34},${bagY + 90} Z`, '#d9c79a', 4); P(g, `M${bagX - 20},${bagY} C${bagX - 20},${bagY - 30} ${bagX + 20},${bagY - 30} ${bagX + 20},${bagY}`, null, 4);
  });
}
function shMa2(f, a) {
  laneBG(f, { x: -230, y: 200, z: 1.5 });
  const give = es(f, 690, 704), go = es(f, 760, 795);
  drawPerson(g, CAST.ma2, { x: 700, y: 2000, s: 1.15, bob: Math.sin(f * 0.07) * 2, handL: mix2([-132, 440], [-280, 330], give * (1 - es(f, 740, 752))), face: { ex: 'happy', talk: talkIn(f, 740, 787), look: [-6, 3], blink: blink(f, 2) } });
  const kx = lerp(320, -200, go);
  drawPerson(g, kid(CAST.son2), Object.assign({ x: kx, y: 1960, s: 0.68, flip: go > 0.02, handR: [150, 300], face: { ex: give > 0.5 ? 'happy' : 'neutral', look: [6, 0], blink: blink(f, 5) } }, walk(f, go > 0.02 && go < 0.98)));
  if (give > 0.6 && go < 0.05) { const p = pop(f, 698, 8); g.save(); g.translate(500, 1300); g.rotate(-0.1); g.scale(p, p); box(-120, -55, 240, 110, '#7fb08a', 5); circ(g, -70, 0, 30, null, 3); txt('১০০', 30, 0, 56, OL); g.restore(); }
}
function shEggs(f, a) {
  if (f < 828) {
    g.fillStyle = '#e6d6b0'; g.fillRect(0, 0, W, H); box(-20, 520, 1120, 900, '#b8935e'); P(g, 'M-40,520 L1120,520 L1080,400 L0,400 Z', '#c0392b', 6);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) egg(120 + k * 100 + (r % 2) * 50, 1100 + r * 70, 0.7);
    drawPerson(g, CAST.seller, { x: 700, y: 1500, s: 1.0, noLegs: true, shadow: false, handL: [-150, 260], face: { ex: 'sly', blink: blink(f, 4), look: [-6, 4] } });
    box(-20, 1300, 1120, 700, '#8a6a4e');
    drawPerson(g, kid(CAST.son2), { x: 280, y: 2050, s: 0.8, handR: [180, 240], face: { ex: 'neutral', look: [6, -3], blink: blink(f, 2) } });
  } else {
    insertBG('#efe2c4', '#b8935e');
    P(g, 'M200,700 L880,700 L820,1500 L260,1500 Z', '#d9c79a', 6); P(g, 'M360,700 C360,520 720,520 720,700', null, 10);
    const ck = seg(f, 834, 846);
    [[400, 980, 1], [560, 960, 0], [720, 990, 1], [480, 1140, 0], [660, 1150, 1]].forEach(([x, y, c], i) => egg(x, y, 1.5, c ? ck : 0));
  }
}
function shBus(f, a) {
  if (f < 920) {
    g.fillStyle = grad(0, 0, 0, 1300, ['#a6c6d2', '#efe2c4']); g.fillRect(0, 0, W, H); g.fillStyle = '#7a7a72'; g.fillRect(0, 1300, W, 700);
    for (let i = 0; i < 5; i++) box(((i * 300 - f * 14) % 1500 + 1500) % 1500 - 300, 500, 220, 800, '#c9b8a0', 4);
    bus(540, 1250 + Math.sin(f * 0.8) * 4, 1.25, f, kid(CAST.son2));
  } else {
    laneBG(f, { x: -230, y: 200, z: 1.5 });
    const k = es(f, 920, 950);
    drawPerson(g, CAST.ma2, { x: 760, y: 2000, s: 1.15, handL: mix2([-132, 440], [-260, 220], es(f, 930, 945)), handR: [200, 250], face: { ex: 'worried', look: [-6, 3], blink: blink(f, 2) } });
    drawPerson(g, kid(CAST.son2), Object.assign({ x: lerp(100, 420, k), y: 1960, s: 0.68, handL: [-60, 30], handR: [60, 30], over: 'LR', face: { ex: 'worried', blink: 1 } }, walk(f, k < 0.98)));
    const tx = lerp(100, 420, k); for (let i = 0; i < 2; i++) { const t = ((f * 0.06) + i * 0.5) % 1; g.globalAlpha = 1 - t; circ(g, tx + (i ? 30 : -30), 1960 - 0.68 * 740 + t * 120, 8, '#8ac4e8', 2, OL, 12); } g.globalAlpha = 1;
  }
}
function shGossip(f) {
  laneBG(f, { x: -100, y: 100, z: 1.3 });
  drawPerson(g, CAST.ma2, { x: 820, y: 1520, s: 0.55, face: { ex: 'neutral', blink: blink(f, 6) } });
  const pt = es(f, 995, 1005);
  drawPerson(g, CAST.aunt, { x: 230, y: 2000, s: 1.1, handR: mix2([132, 440], [260, 180], pt), tilt: 0.06, face: { ex: 'sly', talk: talkIn(f, 957, 990), look: [6, 0], blink: blink(f, 3) } });
  drawPerson(g, CAST.vill2, { x: 480, y: 2030, s: 1.05, handL: [-60, 200], tilt: -0.05, face: { ex: 'serious', talk: talkIn(f, 995, 1034), look: [-6, 0], blink: blink(f, 8) } });
}
function shGrow(f) {
  laneBG(f, { x: 0, y: 0, z: 1 });
  const k = es(f, 1058, 1078);
  g.globalAlpha = 1 - k; drawPerson(g, kid(CAST.son1), { x: 330, y: 1840, s: 0.55, face: { ex: 'neutral' } }); drawPerson(g, kid(CAST.son2), { x: 750, y: 1840, s: 0.55, face: { ex: 'happy' } });
  g.globalAlpha = k; drawPerson(g, CAST.son1, { x: 330, y: 1880, s: 1.0, face: { ex: 'neutral', blink: blink(f, 2) } }); drawPerson(g, CAST.son2, { x: 750, y: 1880, s: 1.0, face: { ex: 'happy', blink: blink(f, 5) } }); g.globalAlpha = 1;
  for (let i = 0; i < 4; i++) { const p = seg(f, 1035 + i * 6, 1055 + i * 6); if (p > 0 && p < 1) { g.globalAlpha = 1 - p; box(200 + i * 160, lerp(300, -200, p), 140, 160, '#f6efd8', 4); txt(['১', '২', '৩', '৪'][i], 270 + i * 160, lerp(380, -120, p), 60, OL); g.globalAlpha = 1; } }
}
function shClock(f) {
  insertBG('#eef6f8', '#c4d8e0');
  circ(g, 540, 900, 330, '#f6efd8', 12);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P(g, `M${540 + Math.sin(a) * 280},${900 - Math.cos(a) * 280} L${540 + Math.sin(a) * 310},${900 - Math.cos(a) * 310}`, null, 8); }
  P(g, 'M540,900 L540,690', null, 14); P(g, `M540,900 L${540 + Math.sin(Math.PI / 3) * 170},${900 - Math.cos(Math.PI / 3) * 170}`, null, 18); circ(g, 540, 900, 18, OL, 0);
  const s = (f * 0.2) % (Math.PI * 2); P(g, `M540,900 L${540 + Math.sin(s) * 260},${900 - Math.cos(s) * 260}`, null, 4, '#c0392b');
}
function shDoctor(f, a) {
  hospBG({ x: 0, y: 0, z: 1.1 });
  const give = es(f, 1140, 1156);
  drawPerson(g, CAST.doctor, { x: 760, y: 1960, s: 1.1, handL: mix2([-132, 440], [-240, 300], give * (1 - es(f, 1170, 1180))), face: { ex: 'serious', talk: talkIn(f, 1222, 1275), look: [-6, 0], blink: blink(f, 4) } });
  drawPerson(g, CAST.son1, { x: 280, y: 1960, s: 1.08, handR: mix2([132, 440], [200, 300], give), face: { ex: 'worried', look: [6, 0], blink: blink(f, 2) } });
  const px = lerp(760 - 1.1 * 240, 280 + 1.08 * 200, give), py = 1960 - 1.1 * 740 + 300;
  g.save(); g.translate(px, py); g.rotate(-0.05); box(-90, -70, 180, 130, '#f6efd8', 4); for (let i = 0; i < 4; i++) P(g, `M-70,${-45 + i * 28} L50,${-45 + i * 28}`, null, 3, 'rgba(36,26,21,.4)'); g.restore();
  for (let i = 0; i < 2; i++) { const p = pop(f, 1246 + i * 8, 8); if (p > 0) bloodBag(420 + i * 240, 620, p * 1.4); }
}
function shShake(f) {
  hospBG({ x: -200, y: -300, z: 1.9 });
  const j = Math.sin(f * 2.3) * 4;
  L({ x: j, y: -40, z: 1 }, 1, () => drawPerson(g, CAST.son1, { x: 540, y: 2620, s: 2.4, shadow: false, handR: [100 + j, 300], handL: [-100 - j, 300], over: 'LR', face: { ex: 'worried', look: [Math.sin(f * 0.3) * 6, 2], blink: blink(f, 3), eyeR: 13 } }));
  g.save(); g.translate(540 + j * 2, 1370); g.rotate(Math.sin(f * 1.7) * 0.04); box(-200, -110, 400, 220, '#f6efd8', 5); for (let i = 0; i < 5; i++) P(g, `M-170,${-70 + i * 36} L140,${-70 + i * 36}`, null, 4, 'rgba(36,26,21,.4)'); g.restore();
  const d = (f % 40) / 40; g.globalAlpha = 1 - d; circ(g, 760, 520 + d * 80, 14, '#8ac4e8', 3, OL, 22); g.globalAlpha = 1;
}
function shArrive(f, a) {
  hospBG({ x: 0, y: 0, z: 1 });
  drawPerson(g, CAST.son1, { x: 250, y: 1900, s: 1.05, handR: [70, 260], handL: [-70, 260], over: 'LR', face: { ex: 'worried', look: [6, 0], blink: blink(f, 2) } });
  const k = es(f, a, a + 50);
  drawPerson(g, CAST.son2, Object.assign({ x: lerp(1300, 760, k), y: 1900, s: 1.05, flip: true, handR: [150, 280], face: { ex: 'serious', look: [-6, 0], blink: blink(f, 6) } }, walk(f, k > 0.02 && k < 0.98)));
}
function shCards(f) {
  insertBG('#e6efe8', '#9fb8b0');
  const cards = [[1467, 420], [1488, 900], [1503, 1380]];
  cards.forEach(([t, y], i) => { const p = pop(f, t - 6, 8); if (p <= 0) return; g.save(); g.translate(540, y); g.scale(p, p); box(-380, -190, 760, 380, '#f6efd8', 6);
    if (i === 0) { box(-80, -100, 160, 200, '#e6a0a8', 5); P(g, 'M-80,-30 L80,-30', null, 4); P(g, 'M0,-70 L0,10 M-40,-30 L40,-30', null, 10, '#c0392b'); for (let k = 0; k < 3; k++) circ(g, 180 + k * 50, 60, 22, '#f4f4f0', 4); }
    if (i === 1) { box(-110, -140, 220, 280, '#ffffff', 5); for (let k = 0; k < 5; k++) P(g, `M-80,${-100 + k * 44} L60,${-100 + k * 44}`, null, 4, 'rgba(36,26,21,.4)'); P(g, 'M120,60 L170,110 L260,-20', null, 14, '#2f7a4a'); }
    if (i === 2) bloodBag(0, -20, 1.4);
    g.restore(); });
  const p = pop(f, 1513, 9); if (p > 0) { g.save(); g.translate(860, 1620); g.scale(p, p); circ(g, 0, 0, 110, '#2f7a4a', 6); P(g, 'M-52,0 L-12,42 L58,-44', null, 20, '#f6efd8'); g.restore(); }
}
function shAsk(f, a) {
  hospBG({ x: 0, y: -100, z: 1.25 });
  const sm = f >= 1631;
  drawPerson(g, CAST.son1, { x: 300, y: 2150, s: 1.35, face: { ex: 'surprised', talk: talkIn(f, 1531, 1610), look: [6, 0], blink: blink(f, 2) } });
  drawPerson(g, CAST.son2, { x: 790, y: 2150, s: 1.35, flip: true, handL: sm ? [-60, 300] : [-132, 440], face: { ex: sm ? 'happy' : 'calm', look: [-6, 0], blink: blink(f, 6) } });
}
function shMemo(f) {
  if (f < 1685) { insertBG('#efe2c4', '#a8916c'); [[380, 900, 1], [560, 880, 1], [720, 920, 1], [470, 1080, 1], [650, 1090, 1]].forEach(([x, y]) => egg(x, y, 1.7, 1)); }
  else { g.fillStyle = grad(0, 0, 0, 1300, ['#a6c6d2', '#efe2c4']); g.fillRect(0, 0, W, H); g.fillStyle = '#7a7a72'; g.fillRect(0, 1300, W, 700); bus(lerp(700, 380, seg(f, 1685, 1725)), 1250, 1.25, f, kid(CAST.son2)); }
}
function shBoard(f, a) {
  g.fillStyle = '#d7c3a2'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a6a4e'; g.fillRect(0, 1500, W, 420);
  box(470, 300, 560, 720, '#2f4a42', 10); box(490, 320, 520, 680, null, 3, '#f6efd8');
  const t = pop(f, 1752, 9); if (t > 0) { g.save(); g.translate(750, 470); g.scale(t, t); txt('স্ট্রেস', 0, -40, 84, '#f6efd8'); txt('ইনোকুলেশন', 0, 60, 76, '#f0c040'); g.restore(); }
  const s = pop(f, 1846, 9); if (s > 0) { g.save(); g.translate(750, 800); g.rotate(-0.5); g.scale(s, s); box(-150, -30, 260, 60, '#e6eef6', 5); box(110, -14, 80, 28, '#a8b0b4', 4); P(g, 'M-150,0 L-230,0', null, 6); box(-90, -24, 120, 48, '#8ac4e8', 0); P(g, 'M-40,-30 L-40,-60 M-80,-60 L0,-60', null, 6); g.restore(); }
  drawPerson(g, CAST.host, { x: 260, y: 2380, s: 1.9, shadow: false, handR: mix2([150, 460], [280, 220], es(f, 1760, 1775)), face: { ex: 'calm', talk: talk(f), blink: blink(f, 5), look: [5, -2] } });
}
function shStorm(f) {
  laneBG(f, { x: 0, y: 0, z: 1 }, 'storm');
  const lt = f >= 1958 && f < 1966;
  const lean = Math.sin(f * 0.15) * 0.04;
  drawPerson(g, CAST.son1, { x: 300, y: 1880, s: 1.0, handL: [-40, -60], handR: [40, -60], over: 'LR', tilt: 0.12 + lean, hy: 20, bob: 20, face: { ex: 'worried', blink: 1 } });
  drawPerson(g, CAST.son2, { x: 760, y: 1880, s: 1.0, handR: [60, 200], tilt: lean * 0.3, face: { ex: 'calm', look: [0, -4], blink: blink(f, 4) } });
  g.save(); g.translate(760 + 60, 1880 - 740 + 200); P(g, 'M0,0 L0,-420', null, 8); g.translate(0, -420); g.rotate(-0.1 + lean); P(g, 'M-260,0 C-200,-160 200,-160 260,0 C220,-20 180,-20 130,0 C90,-20 40,-20 0,0 C-40,-20 -90,-20 -130,0 C-180,-20 -220,-20 -260,0 Z', '#c0392b', 6); g.restore();
  rain(f, 90);
  if (lt) { g.fillStyle = `rgba(255,255,255,${0.7 - (f - 1958) * 0.08})`; g.fillRect(0, 0, W, H); P(g, 'M700,0 L640,200 L700,220 L620,460', null, 10, '#fff8c8'); }
}
function shAfter(f, a) {
  laneBG(f, { x: -230, y: 200, z: 1.5 });
  drawPerson(g, CAST.ma2, { x: 680, y: 2000, s: 1.15, handL: mix2([-132, 440], [-230, 200], es(f, a + 20, a + 36)), face: { ex: 'happy', look: [-6, 0], blink: blink(f, 2) } });
  drawPerson(g, CAST.son2, { x: 300, y: 2000, s: 1.2, face: { ex: 'happy', look: [6, 0], blink: blink(f, 5) } });
}
function shFinal(f, a) {
  blurOf(() => laneBG(f, { x: 0, y: -100, z: 1.5 }));
  const push = es(f, a, N), cam = { x: 0, y: -40 - push * 50, z: 1 + push * 0.12 };
  L(cam, 1, () => drawPerson(g, CAST.host, { x: 540, y: 2620, s: 2.5, shadow: false, bob: Math.sin(f * 0.06) * 1.5, face: { ex: f > 2140 ? 'happy' : 'calm', talk: talk(f), blink: blink(f, 11) } }));
}
function shCast() {
  g.fillStyle = '#f1e7d2'; g.fillRect(0, 0, W, H);
  ['host', 'son1', 'son2', 'ma1', 'ma2', 'doctor'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 40, OL, 'center', 'bold', 'Georgia'); });
}

const SHOTS = [
  { a: 0, fn: shCorridor, tone: 'night' }, { a: 247, fn: shHostWhy, tone: 'night' }, { a: 330, fn: shTwoMoms, tone: 'mem' },
  { a: 437, fn: shMa1, tone: 'mem' }, { a: 659, fn: shMa2, tone: 'mem' }, { a: 796, fn: shEggs, tone: 'mem' }, { a: 866, fn: shBus, tone: 'mem' },
  { a: 957, fn: shGossip, tone: 'mem' }, { a: 1035, fn: shGrow, tone: 'mem' }, { a: 1084, fn: shClock, tone: 'night' }, { a: 1132, fn: shDoctor, tone: 'night' },
  { a: 1285, fn: shShake, tone: 'night' }, { a: 1371, fn: shArrive, tone: 'night' }, { a: 1439, fn: shCards, tone: 'night' }, { a: 1531, fn: shAsk, tone: 'night' },
  { a: 1658, fn: shMemo, tone: 'mem' }, { a: 1726, fn: shBoard, tone: 'day' }, { a: 1894, fn: shStorm, tone: 'storm' }, { a: 2025, fn: shAfter, tone: 'day' }, { a: 2107, fn: shFinal, tone: 'day' },
];
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);
const CUTS = new Set([...SHOTS.map(s => s.a), 828, 920, 1685]);
const GRADE = { night: 'brightness(1.06) saturate(1.08)', mem: 'sepia(0.12) brightness(1.08) saturate(1.05)', day: 'brightness(1.06) saturate(1.1)', storm: 'saturate(0.8) brightness(0.9)' };

const noise = document.createElement('canvas'); noise.width = 270; noise.height = 480;
{ const n = noise.getContext('2d'), im = n.createImageData(270, 480); for (let i = 0; i < 270 * 480; i++) { const v = Math.floor(rnd(i * 0.731 + 1.3) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } n.putImageData(im, 0, 0); }

window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#1a1410'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (f >= 9000) { shCast(); ctx.drawImage(sc, 0, 0); return; }
  f = clamp(f, 0, N - 1);
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  sh.fn(f, sh.a, sh.b);
  ctx.save(); ctx.filter = GRADE[sh.tone]; ctx.drawImage(sc, 0, 0); ctx.restore();
  const tint = { night: ['#cfe8ff', 0.1], mem: ['#ffe2b8', 0.14], day: ['#ffe8c8', 0.08], storm: ['#4a5a7a', 0.35] }[sh.tone];
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = tint[1]; ctx.fillStyle = tint[0]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const end = es(f, 2150, 2158) * 0.22;
  const vg = ctx.createRadialGradient(540, 900, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${(sh.tone === 'storm' ? 0.45 : 0.06) + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = sh.tone === 'storm' ? 0.07 : 0.015; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(rnd(f) * 200), oy = Math.floor(rnd(f + 0.5) * 300);
  ctx.drawImage(noise, -ox, -oy, W + 400, H + 600); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  let lc = -99; for (const c of CUTS) if (c <= f && c > lc) lc = c;
  const lf = f - lc; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

Promise.all([document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
