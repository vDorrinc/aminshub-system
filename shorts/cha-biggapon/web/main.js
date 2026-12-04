import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST, glass, cup, kettle, packet } from './rig.js';

const W = 1080, H = 1920, N = 1498;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

// speech segments in frames (from work/phrases.json)
const SP = [[0, 74], [91, 127], [144, 251], [267, 295], [305, 338], [353, 426], [438, 476], [489, 598], [612, 633], [648, 693], [706, 718], [733, 761], [774, 833], [847, 923], [935, 970], [985, 1034], [1046, 1126], [1140, 1207], [1218, 1239], [1251, 1277], [1286, 1317], [1328, 1400], [1412, 1440], [1456, 1491]];
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

function L(cam, par, fn) { g.save(); g.translate(540, 960); g.scale(cam.z, cam.z); g.translate(-540 - cam.x * par, -960 - cam.y * par); fn(); g.restore(); }
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = FONT) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw); }
function steam(x, y, f, n = 4, sz = 1) { for (let i = 0; i < n; i++) { const t = (f * 0.012 + i / n) % 1; g.globalAlpha = (1 - t) * 0.4; circ(g, x + Math.sin(f * 0.05 + i * 2.1) * 16 * sz, y - t * 190 * sz, (14 + t * 30) * sz, '#fff8ea', 0); } g.globalAlpha = 1; }
function crate(x, y, w, h, label = 'TEA') {
  box(x, y, w, h, '#b8935e'); box(x + 10, y + 10, w - 20, h - 20, '#c9a56e', 3);
  P(g, `M${x + 10},${y + h * 0.36} L${x + w - 10},${y + h * 0.36} M${x + 10},${y + h * 0.66} L${x + w - 10},${y + h * 0.66}`, null, 3, 'rgba(36,26,21,.5)');
  txt(label, x + w / 2, y + h / 2 + 2, h * 0.34, '#3a2a1e', 'center', 'bold', '"Courier New", monospace');
}
function hut(x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  box(-170, -210, 340, 210, '#c9a57a'); box(-40, -150, 80, 150, '#4a3628', 4);
  P(g, 'M-230,-200 L0,-400 L230,-200 C120,-170 -120,-170 -230,-200 Z', '#b08a4a');
  P(g, 'M-150,-230 L-60,-340 M-60,-215 L0,-380 M60,-215 L40,-350 M150,-230 L80,-330', null, 3, 'rgba(36,26,21,.5)');
  g.restore();
}
function palm(x, y, s, lean = 0.2) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, `M0,0 C${lean * 60},-200 ${lean * 160},-380 ${lean * 260},-520`, null, 34); P(g, `M0,0 C${lean * 60},-200 ${lean * 160},-380 ${lean * 260},-520`, null, 24, '#8a6a4e');
  const tx = lean * 260, ty = -520;
  for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.45, ex = tx + Math.cos(a) * 240, ey = ty + Math.sin(a) * 150 + 90; P(g, `M${tx},${ty} Q${tx + Math.cos(a) * 150},${ty + Math.sin(a) * 150 - 30} ${ex},${ey}`, null, 22); P(g, `M${tx},${ty} Q${tx + Math.cos(a) * 150},${ty + Math.sin(a) * 150 - 30} ${ex},${ey}`, null, 13, '#6f8a5a'); }
  g.restore();
}

// ============ shared backgrounds ============
function stallBG(f, cam) {
  L(cam, 0.25, () => {
    g.fillStyle = grad(0, -200, 0, 1350, ['#5d5560', '#c98552', '#f0c68a']); g.fillRect(-400, -400, 1900, 2000);
    for (let i = 0; i < 8; i++) { const x = -260 + i * 215, h = 380 + rnd(i) * 300; g.fillStyle = '#7d5d4c'; g.fillRect(x, 1300 - h, 200, h + 500); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (rnd(i * 31 + r * 7 + c) > 0.55) { g.fillStyle = '#f2c56a'; g.fillRect(x + 30 + c * 55, 1340 - h + r * 70, 26, 34); } }
  });
  L(cam, 0.9, () => {
    g.fillStyle = '#5a4536'; g.fillRect(-400, 1480, 1900, 900);
    box(90, 560, 900, 940, '#a57a50'); for (let x = 180; x < 990; x += 90) P(g, `M${x},560 L${x},1200`, null, 3, 'rgba(36,26,21,.35)');
    box(130, 900, 820, 26, '#6e4a2c', 4);
    for (let i = 0; i < 6; i++) { const x = 190 + i * 140; g.globalAlpha = 0.7; box(x - 38, 800, 76, 100, '#efe4c6', 0); g.globalAlpha = 1; for (let k = 0; k < 5; k++) circ(g, x - 20 + (k % 3) * 20, 880 - Math.floor(k / 3) * 26, 12, '#c98a4a', 2); box(x - 38, 800, 76, 100, null, 4); box(x - 42, 784, 84, 18, '#a3352c', 4); }
    P(g, 'M30,560 L1050,560 L1010,420 L70,420 Z', '#8c6c50'); for (let x = 110; x < 1010; x += 60) P(g, `M${x},424 L${x - (540 - x) * 0.04},556`, null, 3, 'rgba(36,26,21,.4)');
    box(90, 560, 30, 940, '#5b3a22'); box(960, 560, 30, 940, '#5b3a22');
    box(300, 590, 480, 130, '#2f5a43', 6); box(312, 602, 456, 106, null, 3, '#f3e3b0'); txt('মামার চা', 540, 660, 84, '#f3e3b0');
    box(60, 1200, 960, 300, '#7a4f2e'); box(40, 1170, 1000, 40, '#93653c');
    kettle(g, 210, 1150, 1.15); steam(300, 1050, f);
    for (let i = 0; i < 4; i++) glass(g, 660 + i * 62, 1164, 0.6, 1.1);
    const sw = Math.sin(f * 0.05) * 16; P(g, `M860,560 L${860 + sw},770`, null, 3);
    const gl = g.createRadialGradient(860 + sw, 800, 10, 860 + sw, 800, 330); gl.addColorStop(0, 'rgba(255,214,130,.55)'); gl.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gl; g.fillRect(400, 400, 900, 800);
    circ(g, 860 + sw, 800, 30, '#ffe9b0', 4);
  });
}
function officeBG(cam) {
  L(cam, 0.9, () => {
    g.fillStyle = '#c9b48a'; g.fillRect(-300, -300, 1700, 2500);
    g.fillStyle = '#8a6a4e'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
    for (let x = -240; x < 1400; x += 160) P(g, `M${x},1380 L${x},2200`, null, 3, 'rgba(36,26,21,.35)');
    P(g, 'M-300,300 L1400,300', null, 8, '#a8906a');
  });
}
function blurStall(f, z) { g.save(); g.filter = 'blur(9px) brightness(0.62)'; stallBG(f, { x: 0, y: -150, z }); g.restore(); g.filter = 'none'; }

// ============ shots ============
function shStall1(f) {
  const push = es(f, 86, 128), cam = { x: lerp(0, 120, push), y: lerp(0, -70, push), z: lerp(1, 1.14, push) };
  stallBG(f, cam);
  L(cam, 1, () => {
    const sip = 1 - es(f, 58, 80), gest = es(f, 88, 102);
    drawPerson(g, CAST.cust, { x: 300, y: 1990, s: 1.3, bob: Math.sin(f * 0.08) * 2, handR: mix2([124, 330], [34, 104], sip), propR: 'glass', propArg: lerp(0.3, 0.5, sip), over: 'R', tilt: lerp(0.03, -0.1, sip), face: { ex: f < 70 ? 'neutral' : 'surprised', blink: f < 62 ? 1 : blink(f, 3), look: [lerp(5, 0, sip), 0] } });
    drawPerson(g, CAST.host, { x: 790, y: 1990, s: 1.3, bob: Math.sin(f * 0.07 + 1) * 2, handR: [40, 250], propR: 'glass', handL: mix2([-132, 440], [-215, 230], gest), tilt: lerp(-0.03, 0.03, gest), face: { ex: 'calm', talk: talk(f), blink: blink(f, 11), look: [-5, 0] } });
  });
}

function shGarden(f, a, b) {
  const t = seg(f, a, b), cam = { x: lerp(-50, 70, t), y: 0, z: 1.05 };
  L(cam, 0.1, () => { g.fillStyle = grad(0, 0, 0, 1100, ['#cfd8d0', '#efe6cc']); g.fillRect(-300, -300, 1700, 2500); circ(g, 780, 420, 90, '#fbf3d6', 0); });
  const hill = (par, col, base, amp, ph) => L(cam, par, () => { let d = `M-400,${base}`; for (let x = -400; x <= 1500; x += 50) d += ` L${x},${base - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + ph))}`; d += ' L1500,2300 L-400,2300 Z'; P(g, d, col, 5); });
  hill(0.3, '#a9b79a', 900, 260, 0.5); hill(0.5, '#8ea27c', 1040, 220, 2.4);
  L(cam, 0.5, () => { P(g, 'M170,1010 L190,700', null, 30); P(g, 'M170,1010 L190,700', null, 20, '#6e4a2c'); circ(g, 190, 640, 150, '#6f8a5a'); circ(g, 90, 700, 100, '#6f8a5a'); circ(g, 300, 700, 110, '#6f8a5a'); });
  L(cam, 1, () => {
    g.fillStyle = '#6a8758'; g.fillRect(-400, 1130, 1900, 1200);
    const pk = [{ r: 1, c: Object.assign({}, CAST.woman), x: 300, s: 0.6 }, { r: 3, c: CAST.vill1, x: 720, s: 0.78 }, { r: 0, c: Object.assign({}, CAST.woman, { topCol: '#4f6a7a', pants: '#4f6a7a', blouse: '#7a2f2a', sleeveCol: '#7a2f2a' }), x: 880, s: 0.5 }];
    for (let r = 0; r < 7; r++) {
      const y = 1150 + r * 125;
      for (const p of pk) if (p.r === r) {
        const ph = f * 0.16 + p.x, gy = y + 210 * p.s + 40;
        g.save(); g.translate(p.x, gy - 560 * p.s); g.scale(p.s, p.s); P(g, 'M-90,-40 L90,-40 L70,150 L-70,150 Z', '#b08a4a'); P(g, 'M-84,10 L84,10 M-78,60 L78,60 M-74,110 L74,110', null, 3, 'rgba(36,26,21,.5)'); g.restore();
        drawPerson(g, p.c, { x: p.x, y: gy, s: p.s, shadow: false, bob: Math.sin(ph) * 3, handR: [150 + Math.sin(ph) * 30, 330 + Math.cos(ph) * 50], handL: [-150 + Math.sin(ph + 2) * 30, 330 + Math.cos(ph + 2) * 50], tilt: 0.06 * Math.sin(ph * 0.5), face: { ex: 'neutral', look: [0, 5], blink: blink(f, p.r + 5) } });
      }
      for (let x = -360; x < 1500; x += 86) { const xx = x + (r % 2) * 43; circ(g, xx, y + Math.sin(xx * 0.006 + r) * 14, 58, r % 2 ? '#5d7a4c' : '#567246', 4, OL, 46); P(g, `M${xx - 26},${y - 14} q10,-12 22,-2 M${xx + 6},${y + 4} q10,-12 22,-2`, null, 3, '#86a070'); }
    }
  });
}

function shDock(f, a, b) {
  const cam = { x: 0, y: 0, z: 1 }, dep = es(f, 300, 346) * 190;
  L(cam, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1000, ['#c9d2cc', '#efe4c8']); g.fillRect(0, 0, W, 1100);
    P(g, 'M0,1000 C200,960 500,990 1080,950 L1080,1060 L0,1060 Z', '#9aa98a', 4);
    g.fillStyle = '#8fa3a0'; g.fillRect(0, 1040, W, 400);
    for (let i = 0; i < 14; i++) { const x = (rnd(i) * 1300 + f * 1.2) % 1300 - 100, y = 1070 + rnd(i + 9) * 200; P(g, `M${x},${y} q20,-10 40,0 q20,10 40,0`, null, 3, '#dfe8e2'); }
    // ship
    g.save(); g.translate(dep, Math.sin(f * 0.06) * 4);
    for (let i = 0; i < 6; i++) { const t = (f * 0.014 + i / 6) % 1; g.globalAlpha = (1 - t) * 0.6; circ(g, 800 - t * 260 - dep * 0.6, 520 - t * 300, 40 + t * 80, '#4a443e', 0); } g.globalAlpha = 1;
    box(760, 560, 100, 220, '#7a2f2a'); box(760, 560, 100, 40, '#2a2420');
    P(g, 'M560,560 L560,900', null, 10); P(g, 'M560,600 L420,820', null, 6);
    box(620, 780, 420, 130, '#efe6d0'); for (let i = 0; i < 5; i++) circ(g, 670 + i * 80, 845, 18, '#5a6a6a', 4);
    P(g, 'M330,900 L1400,900 L1400,1260 L450,1260 Z', '#3a3530'); P(g, 'M345,950 L1400,950', null, 8, '#a3352c');
    g.restore();
    // crane load
    const up = es(f, 262, 300), over = es(f, 300, 330), cx = lerp(430, 640 + dep, over), cy = lerp(1230, 700, up) + over * 110;
    P(g, `M430,1620 L430,480 L${lerp(520, 700, over)},420`, null, 16); P(g, `M${lerp(520, 700, over)},420 L${cx},${cy - 70}`, null, 4);
    crate(cx - 75, cy - 70, 150, 130);
    // wharf
    g.fillStyle = '#8a6a4e'; g.fillRect(0, 1390, W, 600); P(g, 'M0,1390 L1080,1390', null, 7);
    for (let y = 1470; y < 1920; y += 90) P(g, `M0,${y} L1080,${y}`, null, 3, 'rgba(36,26,21,.4)');
    crate(40, 1240, 170, 150); crate(220, 1240, 170, 150); crate(130, 1090, 170, 150); crate(760, 1290, 150, 130); crate(900, 1330, 150, 130);
    const wx = lerp(180, 520, seg(f, a, b)), ph = f * 0.4;
    drawPerson(g, CAST.vill2, { x: wx, y: 1800, s: 0.72, handL: [-90, -150], handR: [90, -150], over: 'LR', liftL: Math.max(0, Math.sin(ph)) * 40, liftR: Math.max(0, -Math.sin(ph)) * 40, bob: -Math.abs(Math.cos(ph)) * 8, face: { ex: 'neutral', look: [5, 0] } });
    crate(wx - 62, 1800 - 740 * 0.72 - 230 - Math.abs(Math.cos(ph)) * 6, 124, 104);
  });
}

function shSlump(f) {
  const push = es(f, 346, 482), cam = { x: 0, y: lerp(0, -60, push), z: lerp(1, 1.09, push) };
  officeBG(cam);
  L(cam, 1, () => {
    box(130, 380, 820, 760, '#efe6d0', 6); box(120, 360, 840, 36, '#6e4a2c'); txt('TEA EXPORTS', 540, 470, 62, '#3a2a1e', 'center', 'bold', '"Courier New", monospace');
    P(g, 'M220,540 L220,1060 L880,1060', null, 6);
    for (let i = 1; i < 5; i++) P(g, `M220,${1060 - i * 104} L880,${1060 - i * 104}`, null, 2, 'rgba(36,26,21,.25)');
    const pts = [[220, 720], [320, 660], [420, 690], [500, 620], [580, 760], [660, 840], [740, 960], [840, 1030]], pr = es(f, 356, 468) * (pts.length - 1);
    let d = `M${pts[0]}`; let tip = pts[0];
    for (let i = 1; i < pts.length; i++) { if (pr >= i) { d += ` L${pts[i]}`; tip = pts[i]; } else if (pr > i - 1) { tip = mix2(pts[i - 1], pts[i], pr - (i - 1)); d += ` L${tip}`; } }
    P(g, d, null, 16); P(g, d, null, 9, '#a3352c'); circ(g, tip[0], tip[1], 16, '#a3352c', 4);
    const w = es(f, 400, 430), hh = es(f, 440, 462);
    drawPerson(g, CAST.owner, { x: 300, y: 2020, s: 1.3, bob: Math.sin(f * 0.07) * 2, handR: mix2([132, 440], [60, -70], hh), over: hh > 0.3 ? 'R' : '', tilt: lerp(0, 0.08, hh), face: { ex: w > 0.5 ? 'worried' : 'neutral', look: [5, -4], blink: blink(f, 5) } });
  });
}

function shWarehouse(f) {
  const t = es(f, 483, 600), cam = { x: 0, y: lerp(120, -90, t), z: lerp(1.14, 1, t) };
  L(cam, 0.9, () => {
    g.fillStyle = '#6e5a44'; g.fillRect(-300, -400, 1700, 2600); for (let x = -260; x < 1400; x += 130) P(g, `M${x},-400 L${x},1700`, null, 3, 'rgba(36,26,21,.35)');
    P(g, 'M-300,360 L540,60 L1400,360', null, 34); P(g, 'M-300,360 L540,60 L1400,360', null, 22, '#4a3a2c'); P(g, 'M540,60 L540,360 M-300,360 L1400,360', null, 14, '#4a3a2c');
    g.fillStyle = '#4f4033'; g.fillRect(-300, 1700, 1700, 700); P(g, 'M-300,1700 L1400,1700', null, 6);
    const gl = g.createRadialGradient(540, 420, 10, 540, 420, 520); gl.addColorStop(0, 'rgba(255,220,150,.35)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(0, 0, 1080, 1100); P(g, 'M540,360 L540,400', null, 4); circ(g, 540, 420, 24, '#ffe9b0', 4);
  });
  L(cam, 1, () => {
    const cols = 6, cw = 176, chh = 150; let i = 0;
    for (let r = 0; r < 7; r++) for (let k = 0; k < cols; k++) {
      const c = (k * 5 + r * 2) % cols, t0 = 489 + i * 2.5; i++;
      if (f < t0) continue;
      const fall = seg(f, t0, t0 + 7), y = 1700 - (r + 1) * chh, yy = lerp(y - 900, y, fall * fall), sq = f - t0 > 7 && f - t0 < 11 ? 1 - (11 - (f - t0)) * 0.03 : 1;
      g.save(); g.translate(12 + c * cw + cw / 2, yy + chh); g.scale(2 - sq, sq); crate(-cw / 2 + 3, -chh, cw - 6, chh - 4); g.restore();
    }
    const hh = es(f, 556, 574), lk = es(f, 495, 530);
    drawPerson(g, CAST.owner, { x: 540, y: 1900, s: 0.95, bob: Math.sin(f * 0.08) * 2, handL: mix2([-132, 440], [-50, -80], hh), handR: mix2([132, 440], [50, -80], hh), over: hh > 0.3 ? 'LR' : '', tilt: 0, hy: lerp(0, -8, lk), face: { ex: hh > 0.2 ? 'worried' : 'surprised', look: [0, -5], blink: blink(f, 2) } });
  });
}

function shIdea(f) {
  const cam = { x: 0, y: -30, z: 1.04 };
  officeBG(cam);
  L(cam, 1, () => {
    box(200, 380, 720, 700, '#efe6d0', 6); box(190, 360, 740, 36, '#6e4a2c');
    P(g, 'M300,520 C380,440 560,460 660,500 C800,520 860,640 820,760 C860,880 760,1000 620,990 C500,1040 380,980 340,880 C260,800 250,620 300,520 Z', '#c3c9a0', 5);
    P(g, 'M520,470 C560,600 480,700 560,820 C600,900 560,960 580,1000 M560,820 C660,800 740,860 820,820', null, 5, '#8fa3a0');
    const dots = [[380, 600], [470, 560], [620, 580], [720, 620], [760, 740], [680, 800], [600, 700], [440, 720], [380, 820], [480, 900], [640, 920], [740, 880], [540, 620], [420, 650]];
    dots.forEach((d, i) => { const k = es(f, 655 + i * 2.6, 661 + i * 2.6); if (k > 0) { const r = 15 * (k + Math.sin(k * Math.PI) * 0.5); circ(g, d[0], d[1], r + 10, null, 3, 'rgba(163,53,44,.6)'); circ(g, d[0], d[1], r, '#a3352c', 3); } });
    const sh = es(f, 607, 618) * (1 - es(f, 638, 650)), pt = es(f, 644, 658);
    drawPerson(g, CAST.owner, { x: 330, y: 2030, s: 1.3, bob: Math.sin(f * 0.08) * 2, handL: mix2([-132, 440], [-230, 290], sh), handR: mix2(mix2([132, 440], [230, 290], sh), [250, -30], pt), over: pt > 0.4 ? 'R' : '', tilt: lerp(0.07 * sh, -0.04, pt), face: { ex: pt > 0.5 ? 'sly' : 'worried', look: [lerp(0, 5, pt), lerp(0, -2, pt)], blink: blink(f, 6) } });
  });
}

function shYou(f) {
  const j = es(f, 703, 709), cam = { x: (f < 708 && f >= 704 ? Math.sin(f * 9) * 10 : 0), y: -40, z: 1 + j * 0.1 + seg(f, 699, 727) * 0.04 };
  blurStall(f, 1.5);
  L(cam, 1, () => drawPerson(g, CAST.host, { x: 540, y: 2620, s: 2.5, shadow: false, handR: mix2([80, 400], [44, 262], es(f, 699, 706)), propR: 'point', handL: [-150, 460], face: { ex: 'serious', talk: talk(f), look: [0, 0], lid: 0.25 } }));
}

function shVillage(f, a, b) {
  const t = seg(f, a, b), cam = { x: 0, y: 0, z: lerp(1, 1.08, t) };
  L(cam, 0.15, () => { g.fillStyle = grad(0, 0, 0, 1100, ['#cfd8d0', '#f1e8cc']); g.fillRect(-300, -300, 1700, 2500); });
  L(cam, 0.4, () => { let d = 'M-300,1010'; for (let x = -300; x <= 1400; x += 60) d += ` L${x},${960 - rnd(x) * 70 - 40 * Math.sin(x * 0.01)}`; P(g, d + ' L1400,1200 L-300,1200 Z', '#9aa98a', 4); });
  L(cam, 0.75, () => { g.fillStyle = '#b9a67a'; g.fillRect(-300, 1060, 1700, 1400); palm(120, 1120, 0.9, 0.25); palm(980, 1100, 1, -0.2); hut(250, 1230, 1); hut(860, 1190, 0.85); });
  L(cam, 1, () => {
    P(g, 'M470,1080 L600,1080 L1010,1960 L80,1960 Z', '#d9c79a', 4);
    drawPerson(g, CAST.vill1, { x: 120, y: 1500, s: 0.62, face: { ex: 'surprised', look: [5, 2], blink: blink(f, 4) }, handR: [80, 200] });
    drawPerson(g, CAST.woman, { x: 975, y: 1440, s: 0.56, face: { ex: 'surprised', look: [-5, 2], blink: blink(f, 8) } });
    const ws = [{ c: CAST.agent2, x: 400, d: 0.0 }, { c: CAST.agent, x: 700, d: 0.12 }, { c: Object.assign({}, CAST.agent, { hair: 'short', facial: 'beard', skin: '#8f5b3a', skinsh: '#774a2e' }), x: 545, d: 0.3 }];
    for (const w of ws) {
      const p = clamp(t * 0.8 + w.d, 0, 1), s = lerp(0.46, 0.86, p), ph = f * 0.36 + w.x;
      drawPerson(g, w.c, { x: lerp(540, w.x, 0.4 + p * 0.6), y: lerp(1290, 1860, p), s, liftL: Math.max(0, Math.sin(ph)) * 34, liftR: Math.max(0, -Math.sin(ph)) * 34, bob: -Math.abs(Math.cos(ph)) * 9, sway: Math.sin(ph) * 10, handR: [150, 400], propR: 'kettle', handL: [-140 + Math.sin(ph) * 40, 420], face: { ex: 'happy', blink: blink(f, w.x % 7) } });
    }
  });
}

function vanSign(y) { box(190, y, 700, 150, '#efe6d0', 6); box(204, y + 14, 672, 122, null, 3, '#a3352c'); txt('বিনামূল্যে চা', 540, y + 80, 104, '#a3352c'); }
function shVan(f) {
  const push = es(f, 928, 968), cam = { x: 0, y: lerp(0, -330, push), z: lerp(1, 1.42, push) };
  L(cam, 0.2, () => { g.fillStyle = grad(0, 0, 0, 1100, ['#cfd8d0', '#f1e8cc']); g.fillRect(-300, -300, 1700, 2500); });
  L(cam, 0.6, () => { g.fillStyle = '#b9a67a'; g.fillRect(-300, 1300, 1700, 1200); palm(80, 1340, 1.1, 0.2); palm(1030, 1330, 1.2, -0.25); });
  L(cam, 1, () => {
    g.fillStyle = '#c9b48a'; g.fillRect(-300, 1500, 1700, 900);
    vanSign(600); P(g, 'M260,750 L260,790 M820,750 L820,790', null, 12);
    box(130, 780, 800, 660, '#7f9484', 6); P(g, 'M930,1040 L1060,1060 L1070,1440 L930,1440 Z', '#6f8474', 6); box(950, 1090, 90, 120, '#cfd8d0', 5);
    box(300, 880, 470, 300, '#3a3530', 6);
    g.save(); g.beginPath(); g.rect(300, 880, 470, 300); g.clip();
    const cyc = (f % 44) / 44, rc = Math.sin(cyc * Math.PI);
    drawPerson(g, CAST.agent2, { x: 520, y: 1740, s: 1, shadow: false, noLegs: true, handR: mix2([70, 250], [200, 280], rc), propR: 'cup', handL: [-90, 280], face: { ex: 'happy', blink: blink(f, 9), look: [0, 4] } });
    g.restore();
    P(g, 'M290,880 L780,880 L820,800 L250,800 Z', '#a3352c', 6);
    box(280, 1170, 510, 30, '#93653c', 5); kettle(g, 350, 1150, 0.7); for (let i = 0; i < 4; i++) cup(g, 520 + i * 62, 1172, 0.9); steam(400, 1090, f, 3, 0.7);
    circ(g, 330, 1450, 96, '#2a2420', 6); circ(g, 330, 1450, 40, '#8a8578', 5); circ(g, 780, 1450, 96, '#2a2420', 6); circ(g, 780, 1450, 40, '#8a8578', 5);
    const q = [{ c: CAST.vill1, x: 250 }, { c: CAST.woman, x: 540 }, { c: CAST.vill2, x: 830 }];
    q.forEach((v, i) => { const sp = 0.5 + 0.5 * Math.sin(f * 0.09 + i * 2.1); drawPerson(g, v.c, { x: v.x, y: 1930, s: 0.8, bob: Math.sin(f * 0.08 + i) * 2, handR: mix2([110, 300], [36, 110], ease(sp)), propR: 'cup', over: 'R', tilt: -0.06 * sp, face: { ex: 'happy', blink: sp > 0.8 ? 1 : blink(f, i + 2) } }); });
  });
}

function shStation(f) {
  const pn = es(f, 1038, 1072), cam = { x: lerp(-190, 285, pn), y: lerp(40, -105, pn), z: lerp(1.12, 1.85, pn) + seg(f, 1072, 1134) * 0.06 };
  L(cam, 1, () => {
    g.fillStyle = '#a8805c'; g.fillRect(-500, -300, 2100, 1900);
    for (let y = 340; y < 1500; y += 60) P(g, `M-500,${y} L1600,${y}`, null, 2, 'rgba(36,26,21,.22)');
    for (let i = -1; i < 4; i++) { const x = 60 + i * 520; P(g, `M${x},1500 L${x},640 C${x},470 ${x + 300},470 ${x + 300},640 L${x + 300},1500 Z`, i === 1 ? '#a8805c' : '#5a4536', 6); }
    box(-500, 180, 2100, 130, '#5b4636', 6); for (let x = -480; x < 1600; x += 70) P(g, `M${x},310 L${x + 35},370 L${x + 70},310 Z`, '#6e5a44', 4);
    g.fillStyle = '#9a8a74'; g.fillRect(-500, 1500, 2100, 800); P(g, 'M-500,1500 L1600,1500', null, 6); for (let x = -480; x < 1600; x += 150) P(g, `M${x},1500 L${x - 40},2200`, null, 3, 'rgba(36,26,21,.3)');
    // tea stall
    box(140, 720, 300, 150, '#2f5a43', 6); txt('চা', 290, 800, 120, '#f3e3b0');
    P(g, 'M20,640 L560,640 L600,720 L-20,720 Z', '#a3352c', 6); for (let x = 60; x < 560; x += 90) P(g, `M${x},642 L${x - 6},718`, null, 10, '#efe6d0');
    drawPerson(g, CAST.agent, { x: 290, y: 1790, s: 1, shadow: false, noLegs: true, handR: [150, 300 + Math.sin(f * 0.15) * 14], propR: 'kettle', handL: [-120, 300], face: { ex: 'happy', blink: blink(f, 4), look: [3, 4] } });
    box(30, 1200, 520, 300, '#7a4f2e'); box(10, 1170, 560, 40, '#93653c'); for (let i = 0; i < 4; i++) cup(g, 90 + i * 66, 1172, 1); steam(440, 1120, f, 3, 0.8);
    drawPerson(g, CAST.vill2, { x: 590, y: 1920, s: 0.92, bob: Math.sin(f * 0.08) * 2, handR: mix2([110, 300], [36, 110], 0.5 + 0.5 * Math.sin(f * 0.1)), propR: 'cup', over: 'R', face: { ex: 'happy', blink: blink(f, 7) } });
    // wall plaque
    box(640, 600, 370, 500, '#243a36', 7); box(656, 616, 338, 468, null, 3, '#efe6d0');
    txt('চা তৈরির নিয়ম', 825, 672, 44, '#f3e3b0'); P(g, 'M690,712 L960,712', null, 3, '#f3e3b0');
    ['১. জল ফুটিয়ে নিন', '২. চা-পাতা দিন', '৩. পাঁচ মিনিট ভিজতে দিন', '৪. দুধ ও চিনি মেশান'].forEach((s, i) => txt(s, 676, 772 + i * 62, 29, '#efe6d0', 'left', 'normal'));
    cup(g, 825, 1066, 1.15);
  });
}

function bigHand(x0, y0, x1, y1, col, sleeve) { limb(g, [[x0, y0], [x1, y1]], 120, col, 6); if (sleeve) limb(g, [[x0, y0], mix2([x0, y0], [x1, y1], 0.55)], 136, sleeve, 6); circ(g, x1, y1, 84, col, 6); }
function insertBG() { const gr = g.createRadialGradient(540, 900, 100, 540, 900, 1100); gr.addColorStop(0, '#efe6cc'); gr.addColorStop(1, '#b8a47a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

function shPacket(f) {
  const cam = { x: 0, y: 0, z: 1 + seg(f, 1134, 1213) * 0.07 };
  insertBG();
  L(cam, 1, () => {
    const sk = '#a9714b';
    limb(g, [[600, 1500], [640, 2100]], 300, sk, 6); limb(g, [[610, 1720], [640, 2100]], 330, '#f1ead8', 6);
    limb(g, [[330, 1230], [180, 1040]], 104, sk, 6);
    [[[400, 1040], [340, 740]], [[500, 1000], [480, 670]], [[600, 1000], [630, 680]], [[690, 1050], [770, 770]]].forEach(p => limb(g, p, 92, sk, 6));
    circ(g, 540, 1240, 290, sk, 6, OL, 270);
    P(g, 'M360,1180 C460,1110 620,1110 730,1190 M380,1300 C480,1250 600,1260 700,1330', null, 4, '#8f5b3a');
    const d = seg(f, 1138, 1152), bn = f > 1152 ? Math.max(0, Math.sin((f - 1152) * 0.6)) * 40 * Math.max(0, 1 - (f - 1152) / 14) : 0;
    if (f >= 1138) packet(g, 500, lerp(200, 1180, d * d) - bn, 3.2);
    const k = es(f, 1178, 1188); if (k > 0) { const r = 78 * (k + Math.sin(k * Math.PI) * 0.3); circ(g, 760, 1330, r, '#b08a4a', 6); circ(g, 760, 1330, r - 12, null, 3); if (k > 0.8) { txt('১', 760, 1316, 76, '#3a2a1e'); txt('পয়সা', 760, 1368, 26, '#3a2a1e'); } }
  });
}
function shFree(f) {
  insertBG(); vanSign(380);
  const k = es(f, 1215, 1231);
  bigHand(-80, 980, lerp(360, 470, k), lerp(1090, 1130, k), '#96623f', '#d9cfb4');
  bigHand(1180, 1760, lerp(840, 720, k), lerp(1420, 1300, k), '#8f5b3a');
  cup(g, lerp(450, 610, k), lerp(1070, 1200, k), 3.4); steam(lerp(450, 610, k), lerp(930, 1060, k), f, 3, 1.2);
}
function shCheap(f) {
  insertBG();
  box(300, 420, 480, 250, '#efe6d0', 6); box(316, 436, 448, 218, null, 3, '#a3352c'); txt('১ পয়সা', 540, 548, 128, '#a3352c'); P(g, 'M540,670 L540,760', null, 14);
  g.fillStyle = '#7a4f2e'; g.fillRect(0, 1180, W, 760); P(g, 'M0,1180 L1080,1180', null, 7); box(0, 1150, 1080, 44, '#93653c');
  for (let i = 0; i < 3; i++) packet(g, 240 + i * 300, 1040, 2.6);
  const k = es(f, 1250, 1262), out = es(f, 1264, 1278);
  bigHand(820, 2100, lerp(700, 640, k) + out * 120, lerp(1700, 1500, k) + out * 260, '#8f5b3a');
  if (k > 0.9) { circ(g, 600, 1400, 62, '#b08a4a', 6, OL, 40); circ(g, 600, 1400, 48, null, 3, OL, 30); }
}
function shHabit(f) {
  const cam = { x: 0, y: 0, z: 1 + seg(f, 1283, 1323) * 0.08 };
  L(cam, 1, () => {
    g.fillStyle = '#d6c7a0'; g.fillRect(-100, -100, 1300, 2200);
    box(120, 260, 380, 460, '#f6efd8', 8); P(g, 'M310,260 L310,720 M120,490 L500,490', null, 8); g.globalAlpha = 0.35; P(g, 'M120,720 L500,720 L900,1300 L260,1300 Z', '#fff5cf', 0); g.globalAlpha = 1;
    g.fillStyle = '#7a4f2e'; g.fillRect(-100, 1240, 1300, 900); box(-100, 1200, 1300, 50, '#93653c');
    P(g, 'M150,1330 L930,1330 L1000,1700 L80,1700 Z', '#b9b4a6', 6);
    for (let i = 0; i < 12; i++) { const k = es(f, 1285 + i * 2.4, 1291 + i * 2.4); if (k > 0) { const r = Math.floor(i / 4), c = i % 4, s = (1.5 + r * 0.25) * (k + Math.sin(k * Math.PI) * 0.35); cup(g, 250 + c * 190 + (r - 1) * (c - 1.5) * 16, 1420 + r * 120, s); } }
    kettle(g, 860, 1230, 1.7); steam(990, 1040, f, 4, 1.2);
  });
}

function shHeadache(f, a, b) {
  const t = seg(f, a, b), cam = { x: 0, y: -80, z: 1.3 + t * 0.05 };
  stallBG(f, cam);
  L(cam, 1, () => {
    drawPerson(g, CAST.cust, { x: 540, y: 2150, s: 1.6, shadow: false, bob: Math.sin(f * 0.1) * 3, handL: [-56, -76], over: 'L', handR: [150, 250], propR: 'glass', propArg: 0, tilt: 0.09 + Math.sin(f * 0.1) * 0.015, face: { ex: 'worried', look: [5, 5], blink: blink(f, 3), lid: 0.2 } });
    const pu = 0.5 + 0.5 * Math.sin(f * 0.5);
    g.globalAlpha = 0.5 + pu * 0.5;
    [[720, 700, -0.5], [790, 800, -0.15], [330, 720, 0.5]].forEach(([x, y, r]) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(1 + pu * 0.2, 1 + pu * 0.2); P(g, 'M0,0 L26,-14 L40,10 L66,-6 L84,18', null, 14); P(g, 'M0,0 L26,-14 L40,10 L66,-6 L84,18', null, 7, '#d24a34'); g.restore(); });
    g.globalAlpha = 1;
  });
}

function shFinal(f) {
  const push = es(f, 1448, 1491), cam = { x: 0, y: -40 - push * 60, z: 1 + push * 0.2 + (f >= 1488 && f < 1492 ? 0.02 : 0) };
  blurStall(f, 1.5);
  L(cam, 1, () => {
    const up = es(f, 1408, 1420) * (1 - es(f, 1444, 1458)), ser = f >= 1452;
    drawPerson(g, CAST.host, { x: 540, y: 2620, s: 2.5, shadow: false, bob: Math.sin(f * 0.06) * 1.5, handR: mix2([60, 330], [170, 210], up), propR: 'glass', handL: [-150, 460], tilt: lerp(0, -0.03, push),
      face: ser ? { ex: 'serious', talk: talk(f), brR: [-34 - es(f, 1466, 1474) * 12, -22, -34 - es(f, 1466, 1474) * 16], lid: 0.3, blink: 0 } : { ex: 'calm', talk: talk(f), blink: blink(f, 11) } });
  });
}

function shCast() {
  g.fillStyle = '#f1e7d2'; g.fillRect(0, 0, W, H);
  const ks = Object.keys(CAST);
  ks.forEach((k, i) => { const x = 150 + (i % 4) * 260, y = 900 + Math.floor(i / 4) * 900; drawPerson(g, CAST[k], { x, y, s: 0.72, face: { ex: ['calm', 'surprised', 'worried', 'neutral', 'happy', 'neutral', 'happy', 'sly'][i] }, propR: i === 0 ? 'glass' : i === 6 ? 'kettle' : null, handR: i === 0 ? [40, 250] : i === 6 ? [150, 400] : null }); txt(k, x, y + 50, 40, OL, 'center', 'bold', 'Georgia'); });
}

const SHOTS = [
  { id: 'stall1', a: 0, fn: shStall1 }, { id: 'garden', a: 136, fn: shGarden, flash: 1 }, { id: 'dock', a: 260, fn: shDock, flash: 1 },
  { id: 'slump', a: 346, fn: shSlump, flash: 1 }, { id: 'warehouse', a: 483, fn: shWarehouse, flash: 1 }, { id: 'idea', a: 605, fn: shIdea, flash: 1 },
  { id: 'you', a: 699, fn: shYou }, { id: 'village', a: 727, fn: shVillage, flash: 1 }, { id: 'van', a: 841, fn: shVan, flash: 1 },
  { id: 'station', a: 979, fn: shStation, flash: 1 }, { id: 'packet', a: 1134, fn: shPacket, flash: 1 }, { id: 'free', a: 1213, fn: shFree, flash: 1 },
  { id: 'cheap', a: 1247, fn: shCheap, flash: 1 }, { id: 'habit', a: 1283, fn: shHabit, flash: 1 }, { id: 'headache', a: 1323, fn: shHeadache }, { id: 'final', a: 1407, fn: shFinal },
];
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);
window.SHOTS = SHOTS.map(s => ({ id: s.id, a: s.a, b: s.b }));

// film grain tile (deterministic)
const noise = document.createElement('canvas'); noise.width = 270; noise.height = 480;
{ const n = noise.getContext('2d'), im = n.createImageData(270, 480); for (let i = 0; i < 270 * 480; i++) { const v = Math.floor(rnd(i * 0.731 + 1.3) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } n.putImageData(im, 0, 0); }

window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#1a1410'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (f >= 9000) { shCast(); ctx.drawImage(sc, 0, 0); return; }
  f = clamp(f, 0, N - 1);
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  sh.fn(f, sh.a, sh.b);
  ctx.save(); ctx.filter = sh.flash ? 'grayscale(1) sepia(0.82) contrast(1.08) brightness(1.03)' : 'saturate(0.92)'; ctx.drawImage(sc, 0, 0); ctx.restore();
  if (sh.flash) {
    ctx.globalAlpha = 0.04 + 0.04 * rnd(f * 1.7); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#f6efd8'; ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) if (rnd(f * 3.1 + i) > 0.6) { const x = rnd(f * 0.9 + i * 5) * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 6, H); ctx.stroke(); }
    ctx.globalAlpha = 1;
  } else {
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.4; ctx.fillStyle = '#e39a45'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  const end = es(f, 1491, 1497) * 0.25;
  const vg = ctx.createRadialGradient(540, 900, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${(sh.flash ? 0.62 : 0.5) + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(rnd(f) * 200), oy = Math.floor(rnd(f + 0.5) * 300);
  ctx.drawImage(noise, -ox, -oy, W + 400, H + 600); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.45; ctx.fillStyle = sh.flash ? '#fff7e0' : '#1a1410'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

Promise.all([document.fonts.load(`bold 40px Kalpurush`, 'চা'), document.fonts.load(`40px "Nirmala UI"`, 'চা')]).catch(() => {}).then(() => { window.fontOK = document.fonts.check('bold 40px Kalpurush', 'চা'); window.ready = true; });
