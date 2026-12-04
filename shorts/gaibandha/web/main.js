import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 2185;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0,32],[51,99],[111,155],[172,207],[219,277],[298,327],[338,437],[453,529],[548,590],[599,662],[680,710],[722,767],[783,841],[871,893],[905,932],[953,979],[993,1057],[1074,1105],[1115,1196],[1204,1224],[1246,1286],[1294,1345],[1363,1406],[1417,1482],[1499,1547],[1556,1627],[1645,1692],[1700,1749],[1770,1782],[1796,1870],[1883,1915],[1923,1971],[1996,2059],[2073,2091],[2106,2172]];
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f, a, d = 8) => { const k = seg(f, a, a + d); return k <= 0 ? 0 : k + Math.sin(k * Math.PI) * 0.3; };

function L(cam, par, fn) { g.save(); g.translate(540, 960); g.scale(cam.z, cam.z); g.translate(-540 - cam.x * par, -960 - cam.y * par); fn(); g.restore(); }
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = FONT) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5, st = OL) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw, st); }
function rbox(x, y, w, h, r, fill, lw = 5, st = OL) { P(g, `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`, fill, lw, st); }
function blurOf(fn) { g.save(); g.filter = 'blur(9px) brightness(1.03)'; fn(); g.restore(); g.filter = 'none'; }
function sparkle(x, y, r, a = 1) { if (r <= 0) return; g.globalAlpha = a; P(g, `M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z`, '#ffe9a8', 3); g.globalAlpha = 1; }
function insertBG(c1, c2) { const gr = g.createRadialGradient(540, 900, 100, 540, 900, 1100); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H + 400); }

// ---------- overlays (drawn on the final canvas, not shifted) ----------
let BIG = null, CHIP = null;
function big(f, a, text, col = '#c0392b', size = 92, dur = 9999) { if (f >= a && f < a + dur) BIG = { k: pop(f, a, 8), text, col, size, out: f > a + dur - 6 ? (a + dur - f) / 6 : 1 }; }
function chip(f, a, text) { if (f >= a) CHIP = { k: pop(f, a, 8), text }; }
function drawOverlays(c) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#2f5a43'; c.strokeStyle = '#1f3a2c'; c.lineWidth = 5; c.beginPath(); c.roundRect(170, 56, 740, 150, 22); c.fill(); c.stroke();
  c.strokeStyle = '#e6c86a'; c.lineWidth = 3; c.beginPath(); c.roundRect(184, 70, 712, 122, 16); c.stroke();
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('৬৪ জেলার নামের রহস্য', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('পর্ব ১ • গাইবান্ধা', 540, 172);
  if (CHIP && CHIP.k > 0) { c.save(); c.translate(540, 262); c.scale(CHIP.k, CHIP.k); c.font = `bold 40px ${FONT}`; const w = c.measureText(CHIP.text).width + 60; c.fillStyle = '#a3352c'; c.strokeStyle = '#5a1f18'; c.lineWidth = 4; c.beginPath(); c.roundRect(-w / 2, -32, w, 64, 32); c.fill(); c.stroke(); c.fillStyle = '#fff6e6'; c.fillText(CHIP.text, 0, 2); c.restore(); }
  if (BIG && BIG.k > 0) { c.save(); c.globalAlpha = BIG.out; c.translate(540, 420); c.scale(BIG.k, BIG.k); c.font = `800 ${BIG.size}px "Baloo Da 2", ${FONT}`; const w = c.measureText(BIG.text).width + 80; c.fillStyle = '#fffaf0'; c.strokeStyle = '#3a2c26'; c.lineWidth = 6; c.beginPath(); c.roundRect(-w / 2, -BIG.size * 0.75, w, BIG.size * 1.5, 26); c.fill(); c.stroke(); c.fillStyle = BIG.col; c.fillText(BIG.text, 0, 6); c.restore(); }
  c.restore();
}

// ---------- props ----------
function cloth(x, y, w, h, f, a = 0.6, ph = 0) {
  let d = `M${x},${y}`; for (let i = 0; i <= 10; i++) { const u = i / 10; d += ` L${x + w * u},${y + Math.sin(f * 0.06 + u * 5 + ph) * 18}`; }
  for (let i = 10; i >= 0; i--) { const u = i / 10; d += ` L${x + w * u},${y + h + Math.sin(f * 0.06 + u * 5 + ph + 1.2) * 26}`; } d += ' Z';
  g.save(); g.globalAlpha = a; P(g, d, '#ffffff', 0); g.globalAlpha = 1; P(g, d, null, 3, 'rgba(160,140,110,.6)');
  for (let i = 1; i < 5; i++) { const xx = x + w * i / 5; P(g, `M${xx},${y + 10} C${xx + 14},${y + h * 0.4} ${xx - 14},${y + h * 0.7} ${xx},${y + h - 6}`, null, 2, 'rgba(180,160,130,.45)'); }
  g.restore();
}
function ring(x, y, s, half) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); if (half === 'back') g.ellipse(0, 0, 120, 50, 0, Math.PI, 2 * Math.PI); else if (half === 'front') g.ellipse(0, 0, 120, 50, 0, 0, Math.PI); else g.ellipse(0, 0, 120, 50, 0, 0, 7); g.lineWidth = 30; g.strokeStyle = '#3a2c26'; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#e0aa3e'; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ffe9a0'; g.stroke(); if (half !== 'back') { circ(g, 0, -56, 26, '#d84a6a', 4); } g.restore(); }
function boat(x, y, s, f, bales = 2) { g.save(); g.translate(x, y + Math.sin(f * 0.07 + x) * 4); g.scale(s, s); P(g, 'M-170,0 C-120,60 120,60 170,0 Z', '#8a5a3a', 5); P(g, 'M0,0 L0,-260', null, 8); P(g, 'M6,-250 C90,-200 90,-60 6,-20 Z', '#f2e6cc', 4); for (let i = 0; i < bales; i++) rbox(-130 + i * 70, -50, 60, 46, 10, '#fbf8f0', 4); g.restore(); }
function ship(x, y, s, f) { g.save(); g.translate(x, y + Math.sin(f * 0.06) * 5); g.scale(s, s); P(g, 'M-300,0 L300,0 L250,90 L-250,90 Z', '#6a4a32', 6); P(g, 'M-300,20 L300,20', null, 6, '#c9a04a'); for (const [mx, h] of [[-150, 420], [0, 520], [150, 400]]) { P(g, `M${mx},0 L${mx},${-h}`, null, 10); for (let k = 0; k < 2; k++) P(g, `M${mx - 90},${-h + 40 + k * 170} C${mx - 60},${-h + 100 + k * 170} ${mx + 60},${-h + 100 + k * 170} ${mx + 90},${-h + 40 + k * 170} L${mx + 80},${-h + 170 + k * 170} C${mx + 40},${-h + 200 + k * 170} ${mx - 40},${-h + 200 + k * 170} ${mx - 80},${-h + 170 + k * 170} Z`, '#f6efdc', 4); } g.restore(); }
function water(y, f, col = '#8fc4d8') { g.fillStyle = col; g.fillRect(-300, y, W + 600, 1200); for (let i = 0; i < 18; i++) { const x = (rnd(i) * 1500 + f * 1.5) % 1500 - 200, yy = y + 30 + rnd(i + 4) * 400; P(g, `M${x},${yy} q30,-12 60,0 q30,12 60,0`, null, 3, '#e8f6fa'); } }
function loom(x, y, s, f, k = 0.5, glow = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-260,-420 L-260,120 M260,-420 L260,120', null, 22); P(g, 'M-260,-420 L-260,120 M260,-420 L260,120', null, 12, '#9a6a3e');
  box(-280, -440, 560, 40, '#9a6a3e', 5); box(-280, 60, 560, 40, '#9a6a3e', 5);
  for (let i = 0; i < 26; i++) P(g, `M${-230 + i * 18.4},-400 L${-230 + i * 18.4},60`, null, 1.5, 'rgba(120,100,80,.6)');
  const ch = 40 + k * 300; g.globalAlpha = 0.8; box(-236, 60 - ch, 472, ch, '#fffdf6', 0); g.globalAlpha = 1; box(-236, 60 - ch, 472, ch, null, 2, 'rgba(160,140,110,.7)');
  if (glow > 0) { g.globalAlpha = glow * 0.5; circ(g, 0, 60 - ch / 2, 260, '#fff6c8', 0, OL, ch / 2 + 40); g.globalAlpha = 1; }
  const sx = Math.sin(f * 0.18) * 200; rbox(sx - 50, 50 - ch - 18, 100, 26, 12, '#c9a04a', 4);
  box(-300, -230, 600, 26, '#7a5236', 5);
  g.restore();
}
function charkha(x, y, s, f) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, 170, null, 12, '#7a5236'); circ(g, 0, 0, 170, null, 4); for (let i = 0; i < 8; i++) { const a = f * 0.12 + i * Math.PI / 4; P(g, `M0,0 L${Math.cos(a) * 165},${Math.sin(a) * 165}`, null, 6, '#9a6a3e'); } circ(g, 0, 0, 26, '#c9a04a', 4); box(-30, 160, 60, 80, '#7a5236', 4); box(-260, 230, 520, 30, '#9a6a3e', 4); g.restore(); }
function cottonBush(x, y, s, f, open = 1) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,0 L0,-160 M0,-80 L-60,-130 M0,-110 L60,-160', null, 8, '#5a7a3a'); for (const [cx, cy] of [[-60, -140], [60, -170], [0, -180], [-20, -110], [40, -100]]) { circ(g, cx, cy, 24, '#6f9a52', 3); if (open > 0) circ(g, cx, cy - 6, 22 * open, '#fffdf6', 3); } g.restore(); }
function gear(x, y, r, a, col = '#8a8578') { g.save(); g.translate(x, y); g.rotate(a); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * Math.PI / 5); box(-12, -r - 22, 24, 30, col, 4); g.restore(); } circ(g, 0, 0, r, col, 5); circ(g, 0, 0, r * 0.35, '#5a5650', 4); g.restore(); }
function bookOpen(x, y, s, close = 0) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-300,-200 L0,-180 L300,-200 L300,200 L0,220 L-300,200 Z', '#7a3a2e', 6); P(g, 'M-280,-180 L0,-160 L0,200 L-280,180 Z', '#f8f0dc', 4); g.save(); g.scale(1 - close * 2 > -1 ? 1 - close * 2 : -1, 1); P(g, 'M0,-160 L280,-180 L280,180 L0,200 Z', close > 0.5 ? '#7a3a2e' : '#f8f0dc', 4); g.restore(); for (let i = 0; i < 8; i++) P(g, `M-250,${-130 + i * 40} L-40,${-120 + i * 40}`, null, 3, 'rgba(60,40,30,.35)'); g.restore(); }

const HOST = CAST.host;
function hostShot(f, a, bgfn, opts = {}) {
  blurOf(bgfn);
  const push = opts.push ? es(f, opts.push[0], opts.push[1]) : 0;
  L({ x: 0, y: -60 - push * 70, z: 1 + push * 0.16 }, 1, () => drawPerson(g, HOST, { x: 540, y: opts.close ? 2620 : 2480, s: opts.close ? 2.5 : 2.1, shadow: false, bob: Math.sin(f * 0.07) * 2.5, tilt: Math.sin(f * 0.035) * 0.025, handL: opts.hand ? mix2([-150, 460], [-250, 260], es(f, a + 6, a + 18)) : null, face: { ex: opts.ex ? opts.ex(f) : 'calm', talk: talk(f), blink: blink(f, 9), lid: opts.lid } }));
  if (opts.dim) { g.fillStyle = `rgba(30,20,16,${es(f, opts.dim[0], opts.dim[1]) * 0.3})`; g.fillRect(-200, -200, W + 400, H + 400); }
}
function cityBG(f, cam, mode = 'day') {
  L(cam, 0.25, () => { g.fillStyle = grad(0, -400, 0, 1300, mode === 'eve' ? ['#f2b48c', '#fbdcc0', '#fff2e2'] : ['#a8d0ec', '#e8f2f6', '#fff8ec']); g.fillRect(-600, -600, 2300, 2400); });
  L(cam, 0.5, () => { for (let i = 0; i < 9; i++) { const x = -500 + i * 250, h = 700 + rnd(i + 3) * 500; box(x, 1350 - h, 220, h + 300, ['#d8d4e0', '#e8d4c8', '#c8d8e0', '#f0e0c8'][i % 4], 4); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) box(x + 24 + c * 66, 1390 - h + r * 90, 40, 52, '#cfe6f4', 2); } });
  L(cam, 1, () => { g.fillStyle = '#c9c4b8'; g.fillRect(-700, 1500, 2500, 900); P(g, 'M-700,1500 L1800,1500', null, 6); g.fillStyle = '#e8dcc4'; g.fillRect(-700, 1500, 2500, 70); });
}
function teaStall(x, y) { box(x, y - 380, 380, 380, '#c98a5a', 5); P(g, `M${x - 30},${y - 380} L${x + 410},${y - 380} L${x + 380},${y - 460} L${x},${y - 460} Z`, '#2f8a5a', 5); box(x + 40, y - 300, 300, 50, '#2f5a43', 4); txt('চা', x + 190, y - 275, 40, '#fff6e6'); for (let i = 0; i < 4; i++) { g.globalAlpha = 0.75; box(x + 50 + i * 75, y - 150, 40, 60, '#f6efd8', 0); g.globalAlpha = 1; box(x + 50 + i * 75, y - 150, 40, 60, null, 3); } }
function parchment() { g.fillStyle = '#f3e6c8'; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 40; i++) { g.globalAlpha = 0.08; circ(g, rnd(i) * W, rnd(i + 2) * H, 60 + rnd(i + 5) * 120, '#c9a77a', 0); } g.globalAlpha = 1; box(40, 330, 1000, 1320, null, 6, '#8a6a4e'); }
function riverLine(pts, w = 40) { g.lineCap = 'round'; g.strokeStyle = '#6fb0d0'; g.lineWidth = w + 14; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.strokeStyle = '#9fd4ea'; g.lineWidth = w; g.stroke(); }
// ---------- Gaibandha scenes ----------
function cow(x, y, s, f, col = '#f6f0e4', patch = '#8a5a3a', flip = false, ph = 0) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  const sw = Math.sin(f * 0.08 + ph);
  for (const [lx, d] of [[-90, 0], [-55, 1], [70, 2], [100, 3]]) P(g, `M${lx},40 L${lx + Math.sin(f * 0.05 + d + ph) * 3},140`, null, 22, OL), P(g, `M${lx},40 L${lx + Math.sin(f * 0.05 + d + ph) * 3},140`, null, 14, col);
  P(g, `M-150,-10 C-140,${-10 + sw * 3} -165,30 -160,60`, null, 6, OL);
  circ(g, 0, 0, 150, col, 6, OL, 75);
  circ(g, -40, -10, 45, patch, 0, OL, 30); circ(g, 60, 20, 35, patch, 0, OL, 22);
  g.save(); g.translate(150, -40); g.rotate(0.15 + sw * 0.05);
  P(g, 'M-20,-50 L-40,-85 M20,-50 L40,-85', null, 9, '#e8dcc0'); circ(g, 0, 0, 55, col, 6, OL, 45); circ(g, 30, 25, 26, '#e8b0a0', 4, OL, 18); circ(g, -12, -10, 7, OL, 0); circ(g, 22, -12, 7, OL, 0);
  P(g, 'M-50,-25 L-80,-40 L-55,-5 Z', col, 5); g.restore();
  g.restore();
}
function post(x, y, h = 160) { box(x - 10, y - h, 20, h, '#7a5236', 5); }
function rope(x1, y1, x2, y2) { P(g, `M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 30} ${x2},${y2}`, null, 5, '#c9a04a'); }
function sign(x, y, s, text, k = 1) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s * k, s * k); box(-8, 0, 16, 260, '#8a8a90', 4); rbox(-230, -110, 460, 130, 16, '#1f7a4a', 6); rbox(-216, -96, 432, 102, 10, null, 3, '#fffaf0'); txt(text, 0, -44, 64, '#fffaf0'); g.restore(); }
function fieldBG(f, eve = 0) {
  g.fillStyle = grad(0, 0, 0, 1300, eve ? ['#f6b48a', '#fbdcc0', '#fff2e2'] : ['#a8d4ee', '#e8f4f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 5; i++) { P(g, `M${-100 + i * 280},1150 L${-100 + i * 280},${900 - rnd(i) * 60}`, null, 18, '#7a5236'); circ(g, -100 + i * 280, 860 - rnd(i) * 60, 100, '#7fb060', 4); }
  g.fillStyle = '#a8d48a'; g.fillRect(-300, 1150, 1700, 1000); P(g, 'M-300,1150 L1400,1150', null, 6);
  P(g, 'M380,2000 L480,1150 L600,1150 L700,2000 Z', '#d8c49a', 0);
}
function river(y, f, col = '#8fc4d8') { water(y, f, col); }
function office(x, y, s, label, k = 1, tilt = 0, sink = 0) {
  if (k <= 0) return; g.save(); g.translate(x, y + sink); g.rotate(tilt); g.scale(s, s * k);
  box(-260, -360, 520, 360, '#f0d8b0', 6); P(g, 'M-290,-360 L0,-470 L290,-360 Z', '#b0503a', 6);
  for (let i = 0; i < 4; i++) box(-210 + i * 120, -300, 60, 300, '#fffaf0', 4);
  box(-60, -130, 120, 130, '#7a5236', 4); rbox(-220, -420, 440, 70, 12, '#2f5a43', 4); txt(label, 0, -384, 38, '#fbf3dc');
  g.restore();
}
function hostBG(f) { fieldBG(f); }

function shHook(f, a) {
  fieldBG(f);
  sign(700, 820, 1.1, 'গাইবান্ধা', pop(f, 2, 10));
  const ck = es(f, 105, 125);
  if (ck > 0) { post(260, 1420); cow(lerp(-200, 420, ck), 1360, 0.9, f); rope(260, 1290, lerp(-200, 420, ck) + 150 * 0.9, 1360 - 40 * 0.9); }
  drawPerson(g, HOST, { x: 880, y: 2050, s: 1.0, handL: [-230, 200], face: { ex: f > 110 ? 'happy' : 'surprised', talk: talk(f), look: [-6, -4], blink: blink(f, 9) } });
  if (f < 105) big(f, 50, 'গাইবান্ধা নাম কেন?', '#2f5a43', 88); else big(f, 112, 'গাই + বাঁধা? 🐄', '#a3352c', 96);
}
function shAmused(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => 'happy' }); chip(f, 175, 'প্রচলিত গল্প'); big(f, 220, 'গল্পটাও তাই বলে!', '#2f5a43', 88); }
function shLegend(f, a) {
  insertBG('#f4e8d0', '#c8a880'); box(70, 470, 940, 1140, '#7a3a2e', 8); box(100, 500, 880, 1080, '#f8eed8', 4);
  g.save(); g.beginPath(); g.rect(100, 500, 880, 1080); g.clip();
  g.fillStyle = grad(0, 500, 0, 1100, ['#f6dcae', '#fbeccc']); g.fillRect(100, 500, 880, 1080);
  if (f < 453) { box(560, 800, 300, 440, '#c9a04a', 6); P(g, 'M540,800 L710,700 L880,800 Z', '#b0503a', 6); drawPerson(g, CAST.raja, { x: 400, y: 1560, s: 0.95, face: { ex: 'happy', talk: 0, blink: blink(f, 4) } }); }
  else { g.fillStyle = '#b8d890'; g.fillRect(100, 1000, 880, 600); const n = Math.min(14, Math.floor((f - 453) / 4) + 1); for (let i = 0; i < n; i++) cow(170 + (i % 5) * 170, 1080 + Math.floor(i / 5) * 160, 0.45 - Math.floor(i / 5) * 0.04, f, ['#f6f0e4', '#c8955a', '#e8dcc0'][i % 3], '#6a4a2e', i % 2 === 0, i); }
  g.restore();
  chip(f, 298, 'জনশ্রুতি • মহাভারত'); if (f < 453) big(f, 340, 'বিরাট রাজার রাজ্য', '#a3352c', 88); else big(f, 458, '৬০,০০০ গরু! 🐄', '#a3352c', 100);
}
function shRiverNight(f, a) {
  g.fillStyle = grad(0, 0, 0, 1100, ['#2a3458', '#4a5478']); g.fillRect(-300, -300, 1700, 1500); circ(g, 820, 420, 60, '#fff2b0', 0);
  river(1000, f, '#3a5a7a'); g.fillStyle = '#5a6a4a'; g.fillRect(-300, 1250, 1700, 900); P(g, 'M-300,1250 C200,1220 700,1280 1400,1240', null, 6);
  for (let i = 0; i < 4; i++) { const px = 140 + i * 260; post(px, 1330); cow(px + 90, 1380, 0.55, f, ['#e8e0d0', '#c8955a'][i % 2], '#6a4a2e', false, i); rope(px, 1200, px + 90 + 80, 1360); }
  for (let i = 0; i < 2; i++) { const dx = 1050 - es(f, 560, 640) * 80 + i * 80; g.globalAlpha = 0.85; P(g, `M${dx},900 C${dx - 40},900 ${dx - 50},1000 ${dx - 40},1100 L${dx + 40},1100 C${dx + 50},1000 ${dx + 40},900 ${dx},900 Z`, '#151a2a', 0); circ(g, dx, 870, 34, '#151a2a', 0); g.globalAlpha = 1; }
  circ(g, 160, 1180, 16, '#ffd27a', 4); g.globalAlpha = 0.35; circ(g, 160, 1180, 70, '#ffd27a', 0); g.globalAlpha = 1;
  big(f, 552, 'ডাকাতের ভয়ে গরু বাঁধা!', '#a3352c', 80);
}
function shWord(f, a) {
  insertBG('#fff2d8', '#f0c890');
  [[680, 'গাই', '= গরু 🐄', 800], [722, 'বান্ধা', '= বাঁধা 🪢', 1040]].forEach(([t, w, m, y]) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(540, y); g.scale(k, k); rbox(-380, -90, 760, 180, 30, '#fffaf0', 6); txt(w, -150, 0, 96, '#a3352c'); txt(m, 150, 0, 70, OL); g.restore(); });
  if (f >= 871) { const k = pop(f, 871, 10); g.save(); g.translate(540, 1300); g.scale(k, k); rbox(-360, -100, 720, 200, 30, '#1f7a4a', 6); txt('গাইবান্ধা!', 0, 4, 110, '#fffaf0'); g.restore(); for (let i = 0; i < 8; i++) sparkle(180 + i * 100, 1180 + (i % 2) * 260, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); }
  big(f, 785, 'এভাবেই নাকি নাম…', '#2f5a43', 84);
}
function shTwist(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'surprised', push: [905, 980] }); big(f, 955, 'আসল চমক! ⚡', '#c0392b', 104); }
function shNoProof(f, a) {
  insertBG('#f4e8d0', '#c8a880');
  if (f < 1074) { g.globalAlpha = 0.6; box(150, 560, 780, 900, '#f8eed8', 6); g.globalAlpha = 1; cow(540, 1100, 0.9, f);
    const k = pop(f, 1000, 6); if (k > 0) { g.save(); g.translate(540, 900); g.rotate(-0.14); g.scale(k, k); rbox(-330, -80, 660, 160, 22, 'rgba(255,250,240,.94)', 12, '#c0392b'); txt('প্রমাণ নেই', 0, 6, 100, '#c0392b'); g.restore(); } chip(f, 993, 'এটা জনশ্রুতি'); }
  else { box(170, 560, 740, 940, '#fbf3dc', 5); for (let i = 0; i < 12; i++) P(g, `M230,${660 + i * 60} L${850 - (i % 3) * 60},${660 + i * 60}`, null, 3, 'rgba(60,40,30,.35)'); circ(g, 780, 1380, 60, null, 6, '#a3352c'); txt('সিল', 780, 1380, 36, '#a3352c'); big(f, 1076, 'কাগজে-কলমে…', '#2f5a43', 88); }
}
function shBhabani(f, a) {
  parchment(); riverLine([[120, 400], [300, 800], [380, 1200], [560, 1600]], 60);
  [[1198, 'ভবানীগঞ্জ', 560, 980, '#a3352c'], [1160, 'গাইবান্ধা', 800, 760, '#2f5a43']].forEach(([t, s, x, y, c], i) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); circ(g, 0, 0, 16, c, 4); txt(s, 0, 56, i ? 40 : 52, c); g.restore(); });
  chip(f, 1115, 'নকশা • পুরোনো সদর'); if (f >= 1202) big(f, 1203, 'ভবানীগঞ্জ!', '#a3352c', 110); else big(f, 1120, 'অন্য নামে…', '#2f5a43', 88);
}
function shErosion(f, a) {
  g.fillStyle = grad(0, 0, 0, 1100, ['#a8d4ee', '#e8f4f6']); g.fillRect(-300, -300, 1700, 1500);
  const er = es(f, 1365, 1480), sinkK = es(f, 1417, 1490);
  g.fillStyle = '#a8d48a'; g.fillRect(-300, 1150, 1700, 1000);
  office(560 + 0, 1150, 0.9, 'ভবানীগঞ্জ মহকুমা', es(f, 1294, 1330), sinkK * 0.25, sinkK * 300);
  g.save(); g.globalAlpha = 1; g.fillStyle = '#7fb8d0'; g.beginPath(); g.moveTo(-300, 1150); for (let x = -300; x <= 1400; x += 40) g.lineTo(x, 1150 + Math.max(0, (1 - x / (300 + er * 1100)) * (300 + er * 700)) * 0 + 0); g.restore();
  water(lerp(1500, 1180, er), f, '#7fb8d0');
  for (let i = 0; i < 5; i++) { const t = ((f * 0.03 + i / 5) % 1); if (er > 0.1) box(500 + i * 60, 1150 + t * 200, 40, 24, '#a8865a', 3); }
  chip(f, 1294, 'মহকুমা তৈরি'); if (f < 1363) big(f, 1248, '১৮৫৮', '#a3352c', 120); else if (f < 1417) big(f, 1365, 'নদীভাঙন! 🌊', '#a3352c', 100); else big(f, 1419, 'ভবানীগঞ্জ তলিয়ে গেল', '#5a4a3a', 80);
}
function shMove(f, a) {
  fieldBG(f);
  if (f < 1645) { water(1180, f); boat(lerp(-100, 600, es(f, 1560, 1640)), 1260, 0.9, f, 3); rbox(lerp(-200, 500, es(f, 1560, 1640)), 1050, 200, 60, 10, '#2f5a43', 4); big(f, 1501, '১৮৭৫', '#a3352c', 120); chip(f, 1556, 'সদর সরিয়ে আনা হলো'); }
  else { office(540, 1250, 0.85, 'গাইবান্ধা', 1);
    const fade = es(f, 1650, 1690); g.globalAlpha = 1 - fade; sign(300, 720, 0.8, 'ভবানীগঞ্জ', 1); g.globalAlpha = 1; if (fade > 0.5) sign(780, 720, 0.8, 'গাইবান্ধা', pop(f, 1700, 8));
    if (f < 1700) big(f, 1648, 'ভবানীগঞ্জ হারিয়ে গেল…', '#5a4a3a', 78); else big(f, 1702, 'টিকে থাকে গাইবান্ধা!', '#2f5a43', 84); }
}
function shMoral(f, a) {
  g.save(); g.beginPath(); g.rect(-200, -200, 740, 2400); g.clip(); g.fillStyle = grad(0, 0, 0, 1100, ['#a8d4ee', '#e8f4f6']); g.fillRect(-300, -300, 1700, 1500); water(1000, f, '#7fb8d0'); g.globalAlpha = 0.5; office(270, 1500, 0.55, 'ভবানীগঞ্জ', 1, 0.3, 0); g.globalAlpha = 1; water(1250, f, 'rgba(127,184,208,.85)'); g.restore();
  g.save(); g.beginPath(); g.rect(540, -200, 740, 2400); g.clip(); fieldBG(f); sign(800, 700, 0.7, 'গাইবান্ধা', 1); post(700, 1360); cow(880, 1320, 0.6, f); g.restore();
  P(g, 'M540,-200 L540,2200', null, 8, '#fffaf0');
  chip(f, 1770, 'অর্থাৎ'); if (f < 1923) big(f, 1798, 'নদী গিলল একটা শহর', '#5a4a3a', 80); else big(f, 1925, 'গল্প বাঁচাল একটা নাম!', '#2f5a43', 80);
}
function shCTA(f, a) {
  fieldBG(f, 1);
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.friend1, { x: 260, y: 2000, s: 1.0, face: { ex: 'happy', look: [6, -4], blink: blink(f, 2) } }); drawPerson(g, HOST, { x: 800, y: 2000, s: 1.0, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), look: [-4, -4], blink: blink(f, 9) } }); });
  const names = ['ময়মনসিংহ', 'সাতক্ষীরা', 'যশোর', 'বগুড়া', 'চট্টগ্রাম'];
  names.forEach((n, i) => { const k = pop(f, 2000 + i * 10, 8); if (k <= 0) return; g.save(); g.translate(200 + (i % 3) * 340, 700 + Math.floor(i / 3) * 140); g.scale(k, k); rbox(-150, -45, 300, 90, 22, '#fffaf0', 4); txt(n + ' ?', 0, 4, 40, '#a3352c'); g.restore(); });
  chip(f, 1996, 'পরের পর্বে তোমার জেলা?'); big(f, 2075, '💬 কমেন্টে লিখো', '#2f5a43', 84);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); cow(540, 900, 1.2, 0); }

const SHOTS = [
  { a: 0, fn: shHook, tone: 'day', shift: 0 }, { a: 172, fn: shAmused, tone: 'day', shift: 0 }, { a: 298, fn: shLegend, tone: 'past', shift: 0 }, { a: 548, fn: shRiverNight, tone: 'colony', shift: 0 },
  { a: 680, fn: shWord, tone: 'warm', shift: 0 }, { a: 905, fn: shTwist, tone: 'day', shift: 0 }, { a: 993, fn: shNoProof, tone: 'past', shift: 0 }, { a: 1115, fn: shBhabani, tone: 'past', shift: 0 },
  { a: 1246, fn: shErosion, tone: 'day', shift: 0 }, { a: 1499, fn: shMove, tone: 'day', shift: 0 }, { a: 1770, fn: shMoral, tone: 'warm', shift: 0 }, { a: 1996, fn: shCTA, tone: 'dawn', shift: 0 },
];
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);
const GRADE = { warm: 'brightness(1.05) saturate(1.05)', day: 'brightness(1.06) saturate(1.08)', past: 'sepia(0.22) brightness(1.06) saturate(1.02)', colony: 'saturate(0.85) brightness(1.0)', dawn: 'brightness(1.08) saturate(1.1)' };
const TINT = { warm: ['#ffe2b8', 0.1], day: ['#ffe8c8', 0.08], past: ['#ffd8a8', 0.14], colony: ['#c8d0e0', 0.14], dawn: ['#ffd0a0', 0.12] };

window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (f >= 9000) { shCast(); ctx.drawImage(sc, 0, 0); return; }
  f = clamp(f, 0, N - 1); BIG = null; CHIP = null;
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  const dk = (f - sh.a) / Math.max(1, sh.b - sh.a), dz = 1 + 0.03 * dk + 0.004 * Math.sin(f * 0.07);
  g.save(); g.translate(540, 960); g.scale(dz, dz); g.translate(-540 + Math.sin(f * 0.031) * 4, -960 + Math.cos(f * 0.027) * 3); g.translate(0, sh.shift ?? -150); sh.fn(f, sh.a, sh.b); g.restore();
  ctx.save(); ctx.filter = GRADE[sh.tone]; ctx.drawImage(sc, 0, 0); ctx.restore();
  const t = TINT[sh.tone]; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = t[1]; ctx.fillStyle = t[0]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const end = es(f, 2174, 2184) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
