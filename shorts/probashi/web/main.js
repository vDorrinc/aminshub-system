import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 2317;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0,99],[114,155],[165,223],[239,297],[308,370],[388,433],[442,465],[474,498],[510,562],[580,598],[615,648],[657,713],[728,799],[812,863],[879,916],[931,980],[989,1058],[1069,1121],[1131,1220],[1230,1298],[1309,1341],[1350,1366],[1374,1410],[1426,1443],[1454,1530],[1539,1653],[1667,1700],[1710,1740],[1755,1814],[1826,1856],[1866,1905],[1927,1963],[1978,2045],[2056,2102],[2126,2174],[2188,2224],[2232,2307]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('প্রবাসীর টাকা', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('রেমিট্যান্স • বাংলাদেশ', 540, 172);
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
// ---------- Probashi scenes ----------
CAST.worker = { skin: '#9c6a46', skinsh: '#835838', hair: 'short', facial: 'moustache', faceW: 0.96, top: 'shirt', topCol: '#e8892a', sleeve: 'long', bottom: 'trousers', pants: '#3a4a6a', shoes: '#2a2420' };
function crescent(x, y, r, col = '#fff2b0') { circ(g, x, y, r, col, 0); circ(g, x + r * 0.42, y - r * 0.2, r * 0.86, g.__bg || '#1f2a4a', 0); }
function phone(x, y, s, fn) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-110, -200, 220, 400, 30, '#2a2a30', 6); g.save(); g.beginPath(); g.rect(-94, -170, 188, 340); g.clip(); g.fillStyle = '#cfe6f4'; g.fillRect(-94, -170, 188, 340); if (fn) fn(); g.restore(); g.restore(); }
function envelope(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rbox(-90, -56, 180, 112, 10, '#fff6e0', 5); P(g, 'M-90,-56 L0,10 L90,-56', null, 4); circ(g, 0, 10, 16, '#c0392b', 3); g.restore(); }
function roomAbroad(f) {
  g.fillStyle = '#2f3a5a'; g.fillRect(-300, -300, 1700, 2600); g.__bg = '#1f2a4a';
  box(560, 520, 380, 460, '#1f2a4a', 8); for (let i = 0; i < 6; i++) box(580 + i * 58, 840 - rnd(i) * 200, 50, 140 + rnd(i) * 200, '#3a4670', 2); for (let i = 0; i < 10; i++) box(590 + rnd(i + 3) * 320, 720 + rnd(i + 5) * 220, 10, 14, '#ffe08a', 0);
  crescent(800, 620, 46); P(g, 'M750,520 L750,980 M560,750 L940,750', null, 6, '#6a5a4a');
  box(80, 1180, 640, 60, '#6a5a4a', 5); box(80, 1240, 640, 200, '#8a7a6a', 5); box(80, 1120, 640, 60, '#c8d0e0', 4);
  g.fillStyle = '#5a4a3a'; g.fillRect(-300, 1440, 1700, 900);
}
function homeYard(f) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#ffd8a8', '#fff0d8', '#fffaf0']); g.fillRect(-300, -300, 1700, 2600);
  box(80, 760, 920, 620, '#e8c89a', 6); P(g, 'M40,780 L540,560 L1040,780 Z', '#b0503a', 6); box(440, 1000, 200, 380, '#7a5236', 5); box(160, 920, 160, 160, '#9fd4ea', 5); box(760, 920, 160, 160, '#9fd4ea', 5);
  for (let i = 0; i < 14; i++) { const x = 60 + i * 70, y = 720 + Math.sin(i * 0.45) * 30; P(g, `M${x},${y} L${x + 30},${y + 50} L${x + 60},${y}`, ['#e04a3a', '#f2b03a', '#3a9a5a', '#3a6a9a'][i % 4], 3); }
  g.fillStyle = '#d8b890'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
}
function panel(x, y, w, h, k, fn, label, bg) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rbox(-w / 2, -h / 2, w, h, 28, bg, 6); g.save(); g.beginPath(); g.rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); g.clip(); fn(); g.restore(); rbox(-w / 2 + 20, h / 2 - 70, w - 40, 56, 20, '#fffaf0', 4); txt(label, 0, h / 2 - 41, 34, '#a3352c'); g.restore(); }
function worldMap(f) {
  g.fillStyle = grad(0, 0, 0, 1900, ['#bfe0f0', '#e8f4f8']); g.fillRect(-300, -300, 1700, 2600);
  for (const d of ['M60,620 C160,540 330,560 380,640 C420,720 330,800 220,800 C120,790 40,720 60,620 Z', 'M420,560 C520,500 700,520 760,600 C800,680 760,760 660,780 C560,800 460,740 420,560 Z', 'M180,900 C280,860 380,900 400,1000 C410,1120 330,1240 260,1260 C200,1200 160,1060 180,900 Z', 'M720,880 C820,850 960,900 980,1000 C990,1100 900,1160 800,1140 C720,1100 700,980 720,880 Z']) P(g, d, '#e8dcb0', 5);
}
function counterText(f, a, b, to) { const k = es(f, a, b); return (to * k).toFixed(1).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]); }
function hostBG(f) { cityBG(f, { x: 0, y: -100, z: 1.4 }); }

function shAlone(f, a) {
  roomAbroad(f);
  drawPerson(g, CAST.worker, { x: 380, y: 1780, s: 1.0, handR: [170, 260], face: { ex: 'worried', look: [6, -4], blink: blink(f, 4), lid: 0.2 } });
  phone(560, 1080, 0.55, () => { homeYard(f); g.save(); g.translate(0, -60); drawPerson(g, CAST.kidt, { x: 0, y: 140, s: 0.3, face: { ex: 'happy' } }); g.restore(); });
  chip(f, 4, 'ঈদের দিন • প্রবাসে'); big(f, 40, 'পরিবারের সঙ্গে নেই', '#5a4a3a', 84);
}
function shEid(f, a) {
  homeYard(f);
  drawPerson(g, CAST.ma1, { x: 260, y: 1960, s: 0.95, face: { ex: 'happy', blink: blink(f, 3) } });
  drawPerson(g, CAST.kidt, { x: 560, y: 1980, s: 0.75, bob: -Math.abs(Math.sin(f * 0.3)) * 10, handR: [180, 200 + Math.sin(f * 0.3) * 30], face: { ex: 'happy', blink: blink(f, 6) } });
  drawPerson(g, CAST.girl, { x: 830, y: 1960, s: 0.8, face: { ex: 'happy', blink: blink(f, 8) } });
  const k = es(f, 118, 160); if (k < 1) envelope(lerp(1150, 560, k), lerp(300, 900, k) - Math.sin(k * Math.PI) * 200, 1.1, k * 6);
  if (f >= 165) for (let i = 0; i < 8; i++) sparkle(140 + i * 110, 650 + (i % 2) * 80, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
  chip(f, 114, 'তাঁর পাঠানো টাকায়'); big(f, 168, 'পুরো পরিবারের ঈদের আনন্দ!', '#2f5a43', 72);
}
function shLeave(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#a8d4ee', '#eaf4f8', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.fillStyle = '#b8b8b0'; g.fillRect(-300, 1300, 1700, 900); P(g, 'M-300,1300 L1400,1300', null, 6);
  const pk = es(f, 300, 388); g.save(); g.translate(lerp(700, 1300, pk), lerp(1100, 500, pk)); g.rotate(-0.35 * pk); P(g, 'M-260,0 C-200,-40 200,-40 260,0 C200,40 -200,40 -260,0 Z', '#f4f4f0', 6); P(g, 'M-40,-10 L60,-160 L110,-160 L60,-10 Z', '#d8dce0', 5); P(g, 'M-40,10 L60,140 L110,140 L60,10 Z', '#d8dce0', 5); P(g, 'M-260,0 L-300,-90 L-230,-90 L-200,-20 Z', '#3a6a9a', 5); for (let i = 0; i < 6; i++) circ(g, -120 + i * 50, -6, 10, '#9fd4ea', 3); g.restore();
  for (let i = 0; i < 5; i++) { const x = ((i * 220 + f * 1.6) % 1300) - 200; drawPerson(g, [CAST.worker, CAST.son2, CAST.cust, CAST.youth, CAST.vill1][i], { x, y: 1880 + (i % 2) * 40, s: 0.7, stepX: Math.sin(f * 0.22 + i) * 40, liftL: Math.max(0, Math.sin(f * 0.22 + i)) * 26, liftR: Math.max(0, -Math.sin(f * 0.22 + i)) * 26, face: { ex: 'calm', blink: blink(f, i) } }); rbox(x + 90, 1880 + (i % 2) * 40 - 200, 110, 140, 14, ['#c0392b', '#3a6a9a', '#6f9a52', '#e8892a', '#8a5a3a'][i], 4); }
  chip(f, 239, 'প্রতিদিন'); if (f < 308) big(f, 242, 'হাজার হাজার বাংলাদেশি', '#2f5a43', 80); else big(f, 310, 'পরিবার ছেড়ে বিদেশে ✈️', '#a3352c', 80);
}
function shJobs(f, a) {
  insertBG('#f6f0e6', '#d8c8b0');
  const W2 = 450, H2 = 400;
  panel(290, 820, W2, H2, pop(f, 389, 8), () => { g.fillStyle = '#ffd890'; g.fillRect(-300, -300, 600, 600); circ(g, 140, -120, 50, '#ffb030', 4); for (let i = 0; i < 3; i++) P(g, `M-200,${-120 + i * 90} L60,${-120 + i * 90} M-180,-150 L-180,130 M40,-150 L40,130`, null, 6, '#8a6a4e'); drawPerson(g, CAST.worker, { x: -60, y: 170, s: 0.42, handR: [180, 200 + Math.abs(Math.sin(f * 0.3)) * 40], face: { ex: 'serious', blink: blink(f, 2) } }); }, 'রোদে নির্মাণকাজ', '#fff2d8');
  panel(790, 820, W2, H2, pop(f, 442, 8), () => { g.fillStyle = '#d8dce4'; g.fillRect(-300, -300, 600, 600); gear(110, -60, 50, f * 0.08); gear(170, 30, 34, -f * 0.12); box(-200, 20, 260, 60, '#8a8a90', 4); drawPerson(g, CAST.son2, { x: -80, y: 170, s: 0.42, handR: [160, 330], face: { ex: 'calm', blink: blink(f, 4) } }); }, 'কারখানায়', '#eef2f6');
  panel(290, 1260, W2, H2, pop(f, 474, 8), () => { g.fillStyle = '#f6e0c8'; g.fillRect(-300, -300, 600, 600); box(-220, 30, 440, 40, '#8a5a3a', 4); circ(g, 120, 10, 50, '#3a3a3a', 4, OL, 16); for (let i = 0; i < 3; i++) { const t = (f * 0.03 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - t); circ(g, 100 + i * 20, -20 - t * 80, 12, '#fff', 0); } g.globalAlpha = 1; drawPerson(g, CAST.youth, { x: -90, y: 170, s: 0.42, handR: [200, 300], face: { ex: 'happy', blink: blink(f, 5) } }); }, 'রেস্টুরেন্টে', '#fff2e6');
  panel(790, 1260, W2, H2, pop(f, 510, 8), () => { g.fillStyle = '#2f3a5a'; g.fillRect(-300, -300, 600, 600); g.__bg = '#2f3a5a'; crescent(140, -110, 36); for (let i = 0; i < 6; i++) circ(g, -200 + rnd(i) * 400, -160 + rnd(i + 3) * 80, 3, '#fff6c8', 0); drawPerson(g, CAST.cust, { x: -40, y: 170, s: 0.42, handR: [190, 260], face: { ex: 'calm', blink: blink(f, 7), lid: 0.3 } }); P(g, `M40,20 L220,${-40 + Math.sin(f * 0.05) * 20} L220,${80 + Math.sin(f * 0.05) * 20} Z`, 'rgba(255,240,170,.35)', 0); }, 'রাত জেগে ডিউটি', '#e6eaf4');
  big(f, 392, 'কেউ এখানে, কেউ ওখানে', '#2f5a43', 76);
}
function shEconomy(f, a) {
  if (f < 615) { hostShot(f, a, hostBG, { hand: true, ex: () => 'sly' }); big(f, 582, 'কিন্তু জানো কি?', '#2f5a43', 100); return; }
  worldMap(f);
  const bx = 640, by = 900;
  [[150, 660], [600, 620], [280, 1080], [860, 1000], [960, 600]].forEach(([x, y], i) => { const k = es(f, 620 + i * 6, 680 + i * 6); const t = (f * 0.02 + i * 0.2) % 1; g.save(); g.setLineDash([18, 14]); g.lineDashOffset = -f * 3; P(g, `M${x},${y} Q${(x + bx) / 2},${Math.min(y, by) - 220} ${lerp(x, bx, k)},${lerp(y, by, k)}`, null, 6, '#2f8a5a'); g.restore(); if (k >= 1) { const qx = (x + bx) / 2, qy = Math.min(y, by) - 220, u = t; envelope((1 - u) ** 2 * x + 2 * (1 - u) * u * qx + u * u * bx, (1 - u) ** 2 * y + 2 * (1 - u) * u * qy + u * u * by, 0.35); } });
  const glow = f >= 728 ? es(f, 728, 780) : 0; g.globalAlpha = 0.3 + glow * 0.5; circ(g, bx, by, 60 + glow * 140, '#3a9a5a', 0); g.globalAlpha = 1;
  circ(g, bx, by, 30, '#006a4e', 5); circ(g, bx, by, 13, '#f42a41', 0); txt('বাংলাদেশ', bx, by + 70, 44, OL);
  if (f < 728) { chip(f, 615, 'তাঁদের পাঠানো টাকা'); big(f, 660, 'শুধু একটি পরিবার নয়', '#2f5a43', 80); } else big(f, 730, 'দেশের অর্থনীতির শক্তি!', '#a3352c', 78);
}
function shWord(f, a) {
  insertBG('#fff2d8', '#f0c890');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.01) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.01) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  const k = pop(f, 830, 8); if (k > 0) { g.save(); g.translate(540, 1000); g.scale(k, k); rbox(-420, -120, 840, 240, 30, '#fffaf0', 6); txt('রেমিট্যান্স', 0, -10, 120, '#c0392b'); txt('Remittance', 0, 80, 44, '#2f5a43', 'center', 'bold', 'Georgia'); g.restore(); }
  for (let i = 0; i < 4; i++) envelope(200 + i * 230, 1400 + Math.sin(f * 0.1 + i) * 20, 0.6, Math.sin(f * 0.05 + i) * 0.2);
  chip(f, 812, 'এই টাকাকেই বলা হয়');
}
function shNumber(f, a) {
  if (f < 931) { hostShot(f, a, hostBG, { hand: true, ex: () => 'surprised' }); big(f, 882, 'পরিমাণ কত জানো? 🤔', '#c0392b', 88); return; }
  insertBG('#eef6ee', '#b8d8c0');
  if (f < 1131) { const k = pop(f, 935, 10); g.save(); g.translate(540, 1100); g.scale(k, k); P(g, 'M-360,-260 L0,-420 L360,-260 Z', '#e8e4d8', 6); box(-380, -260, 760, 50, '#d8d4c8', 5); for (let i = 0; i < 6; i++) box(-320 + i * 120, -200, 60, 380, '#f4f0e6', 5); box(-400, 180, 800, 60, '#c8c4b8', 5); rbox(-160, -360, 320, 70, 14, '#2f5a43', 4); txt('ব্যাংক', 0, -324, 44, '#fbf3dc'); g.restore();
    if (f >= 989) { const c = pop(f, 992, 8); g.save(); g.translate(820, 720); g.scale(c, c); rbox(-130, -110, 260, 220, 20, '#fffaf0', 5); box(-130, -110, 260, 60, '#a3352c', 5); txt('অর্থবছর', 0, -78, 32, '#fff6e6'); txt('২০২৫–২৬', 0, 30, 54, OL); g.restore(); } }
  const h = es(f, 1131, 1215);
  for (let i = 0; i < 5; i++) { const n = Math.floor(h * (4 + i % 3 * 2)); for (let j = 0; j < n; j++) rbox(150 + i * 170, 1400 - j * 40, 130, 34, 6, '#8fc49a', 3); }
  if (f >= 1131) { rbox(140, 680, 800, 260, 30, '#fffaf0', 6); txt(counterText(f, 1131, 1190, 35.6), 540, 780, 150, '#2f7a3a'); txt('বিলিয়ন মার্কিন ডলার', 540, 890, 52, OL); }
  if (f < 989) { chip(f, 931, 'বাংলাদেশ ব্যাংকের তথ্য'); big(f, 935, 'বাংলাদেশ ব্যাংক 🏦', '#2f5a43', 84); }
  else if (f < 1131) { chip(f, 989, 'বাংলাদেশ ব্যাংকের তথ্য'); if (f < 1069) big(f, 992, '২০২৫–২৬ অর্থবছর', '#2f5a43', 88); else big(f, 1071, 'প্রবাসী আয়', '#2f5a43', 100); }
  else { chip(f, 1131, '২০২৫–২৬ অর্থবছর • প্রায়'); if (f >= 1195) big(f, 1195, 'রেকর্ড! 🎉', '#c0392b', 100); }
  if (f >= 1195) for (let i = 0; i < 8; i++) sparkle(160 + i * 110, 620 + (i % 2) * 360, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
}
function shUses(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  const cards = [[1232, 290, 820, 'সংসার', 0], [1311, 790, 820, 'পড়াশোনা', 1], [1350, 290, 1250, 'চিকিৎসা', 2], [1376, 790, 1250, 'স্বপ্ন পূরণ', 3]];
  cards.forEach(([t, x, y, s, i]) => panel(x, y, 440, 390, pop(f, t, 8), () => {
    if (i === 0) { P(g, 'M-150,40 L0,-110 L150,40 Z', '#b0503a', 5); box(-120, 40, 240, 120, '#e8c89a', 5); box(-30, 80, 60, 80, '#7a5236', 4); }
    else if (i === 1) { for (let j = 0; j < 3; j++) box(-120 + j * 10, 60 - j * 50, 240, 46, ['#c0392b', '#3a6a9a', '#3a9a5a'][j], 5); P(g, 'M60,-120 L130,-80 L60,-40 L-10,-80 Z', '#2a2420', 4); }
    else if (i === 2) { rbox(-110, -110, 220, 220, 30, '#fffaf0', 5); box(-24, -80, 48, 160, '#e04a3a', 0); box(-80, -24, 160, 48, '#e04a3a', 0); }
    else { P(g, 'M0,-130 L35,-40 L130,-40 L55,15 L85,110 L0,55 L-85,110 L-55,15 L-130,-40 L-35,-40 Z', '#f2c03a', 5); }
  }, s, '#fffaf0'));
  big(f, 1235, 'পরিবারের খরচ', '#2f5a43', 88);
}
function shReserve(f, a) {
  if (f < 1540) {
    g.fillStyle = grad(0, 0, 0, 1000, ['#a8d4ee', '#fff6e8']); g.fillRect(-300, -300, 1700, 1400); water(1100, f);
    const sx = lerp(1300, 540, es(f, 1440, 1500)), sy = 1160 + Math.sin(f * 0.06) * 5;
    P(g, `M${sx - 380},${sy} L${sx + 380},${sy} L${sx + 320},${sy + 110} L${sx - 340},${sy + 110} Z`, '#3a4a6a', 6); P(g, `M${sx - 380},${sy + 24} L${sx + 380},${sy + 24}`, null, 6, '#c0392b');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) box(sx - 330 + c * 90, sy - 60 - r * 56, 86, 54, ['#c0392b', '#3a6a9a', '#e8892a', '#3a9a5a', '#f2c03a'][(r + c * 2) % 5], 4);
    box(sx + 230, sy - 200, 110, 200, '#f4f4f0', 5); for (let i = 0; i < 3; i++) box(sx + 245 + i * 30, sy - 180, 20, 26, '#9fd4ea', 2); box(sx + 270, sy - 260, 30, 60, '#c0392b', 4);
    chip(f, 1426, 'অন্যদিকে'); big(f, 1456, 'আমদানি ব্যয় মেটায় 🚢', '#2f5a43', 78);
  } else {
    insertBG('#eef4fa', '#c0d4e8');
    rbox(240, 640, 600, 760, 40, '#8a8e96', 8); rbox(280, 680, 520, 680, 30, '#5a5e66', 5); circ(g, 540, 1020, 90, '#c8ccd4', 6); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 + f * 0.02; P(g, `M540,1020 L${540 + Math.cos(t) * 80},${1020 + Math.sin(t) * 80}`, null, 6); }
    const lv = es(f, 1545, 1640); for (let i = 0; i < Math.floor(lv * 6); i++) rbox(300 + (i % 3) * 160, 1300 - Math.floor(i / 3) * 60, 140, 50, 8, '#f2c03a', 4);
    upArrow(900, lerp(1300, 800, lv), 0.9, '#3a9a5a');
    chip(f, 1540, 'বৈদেশিক মুদ্রা'); big(f, 1545, 'রিজার্ভে সহায়তা', '#2f5a43', 88);
  }
}
function upArrow(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,-70 L50,-10 L20,-10 L20,60 L-20,60 L-20,-10 L-50,-10 Z', col, 5); g.restore(); }
function shForget(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'calm', lid: 0.25, push: [1667, 1750], dim: [1667, 1720] }); big(f, 1710, 'আমরা প্রায়ই ভুলে যাই', '#5a4a3a', 80); }
function shBehindNote(f, a) {
  g.fillStyle = '#3a3048'; g.fillRect(-300, -300, 1700, 2600);
  const gl = es(f, 1826, 1860); g.globalAlpha = 0.3 + gl * 0.5; circ(g, 540, 1000, 420, '#ffd890', 0); g.globalAlpha = 1;
  g.save(); g.translate(540, 1000); g.rotate(-0.06); g.scale(1.1, 1.1); rbox(-300, -140, 600, 280, 18, '#8fc49a', 6); rbox(-280, -120, 560, 240, 12, null, 3, 'rgba(40,60,40,.45)'); txt('টাকা', -140, 0, 80, '#1f3a2c'); circ(g, 160, 0, 86, 'rgba(255,255,255,.4)', 3); g.restore();
  if (f >= 1826) for (let i = 0; i < 3; i++) { g.globalAlpha = gl * 0.8; circ(g, 340 + i * 200, 1000, 50, '#3a3048', 0); P(g, `M${300 + i * 200},1120 C${300 + i * 200},1040 ${380 + i * 200},1040 ${380 + i * 200},1120 Z`, '#3a3048', 0); g.globalAlpha = 1; }
  big(f, 1756, 'প্রতিটি নোটের পেছনে…', '#5a4a3a', 80);
}
function shFather(f, a) {
  roomAbroad(f);
  drawPerson(g, CAST.worker, { x: 380, y: 1780, s: 1.0, handR: [170, 240], face: { ex: 'worried', look: [6, -4], blink: blink(f, 4), lid: 0.35 } });
  g.save(); g.translate(560, 1050); g.rotate(-0.1); rbox(-90, -70, 180, 140, 8, '#fffaf0', 5); rbox(-76, -56, 152, 112, 4, '#ffd8a8', 0); for (let i = 0; i < 3; i++) circ(g, -40 + i * 40, -10, 16, '#7a5236', 0); g.restore();
  const t = ((f - a) % 50) / 50; g.globalAlpha = 0.5 * (1 - t); circ(g, 470 + t * 60, 960 - t * 60, 20 + t * 30, '#dfe8f4', 0); g.globalAlpha = 1;
  big(f, 1868, 'বাবার দীর্ঘশ্বাস', '#5a4a3a', 92);
}
function shMother(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#f2a880', '#fbd0b0', '#fff0e0']); g.fillRect(-300, -300, 1700, 2600);
  box(120, 640, 840, 760, '#e8c89a', 6); P(g, 'M80,660 L540,460 L1000,660 Z', '#b0503a', 6); box(400, 860, 280, 540, '#5a3a22', 6); box(420, 880, 240, 500, '#3a2818', 0);
  g.fillStyle = '#d8b890'; g.fillRect(-300, 1400, 1700, 900); P(g, 'M-300,1400 L1400,1400', null, 6);
  drawPerson(g, CAST.ma1, { x: 540, y: 1960, s: 1.0, handL: [-180, 200], face: { ex: 'worried', look: [8, -6], blink: blink(f, 3), lid: 0.2 } });
  big(f, 1929, 'মায়ের অপেক্ষা', '#5a4a3a', 92);
}
function shToil(f, a) {
  if (f < 2056) { homeYard(f); drawPerson(g, CAST.kidt, { x: 540, y: 1980, s: 1.0, bob: -Math.abs(Math.sin(f * 0.3)) * 12, handL: [-200, 160 + Math.sin(f * 0.3) * 30], handR: [200, 160 - Math.sin(f * 0.3) * 30], face: { ex: 'happy', blink: blink(f, 6) } }); for (let i = 0; i < 6; i++) sparkle(200 + i * 140, 700 + (i % 2) * 100, 20 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 1980, 'সন্তানের মুখে হাসি 😊', '#2f5a43', 80); return; }
  g.fillStyle = grad(0, 0, 0, 1300, ['#ffd070', '#ffe8b0', '#fff6e0']); g.fillRect(-300, -300, 1700, 2600); circ(g, 860, 500, 90, '#ffb030', 5);
  for (let i = 0; i < 4; i++) P(g, `M100,${700 + i * 160} L980,${700 + i * 160} M200,640 L200,1400 M880,640 L880,1400`, null, 10, '#8a6a4e');
  g.fillStyle = '#c8a878'; g.fillRect(-300, 1400, 1700, 900);
  drawPerson(g, CAST.worker, { x: 480, y: 1980, s: 1.05, handR: [200, 200 + Math.abs(Math.sin(f * 0.25)) * 60], face: { ex: 'serious', blink: blink(f, 2) } });
  for (let i = 0; i < 2; i++) { const t = ((f * 0.03 + i * 0.5) % 1); circ(g, 560 + i * 30, 1080 + t * 60, 9, '#9fd4ea', 3, OL, 13); }
  big(f, 2058, 'নিরলস পরিশ্রম', '#a3352c', 92);
}
function shEnd(f, a) {
  g.save(); g.beginPath(); g.rect(-200, -200, 1480, 1160); g.clip(); g.translate(0, -420); roomAbroad(f); drawPerson(g, CAST.worker, { x: 380, y: 1780, s: 1.0, handR: [170, 260], face: { ex: 'happy', look: [6, -4], blink: blink(f, 4) } }); phone(560, 1080, 0.5, () => { homeYard(f); }); g.restore();
  g.save(); g.beginPath(); g.rect(-200, 960, 1480, 1200); g.clip(); g.translate(0, 80); homeYard(f); drawPerson(g, CAST.ma1, { x: 300, y: 1660, s: 0.7, face: { ex: 'happy', blink: blink(f, 3), look: [0, -6] } }); drawPerson(g, CAST.kidt, { x: 700, y: 1680, s: 0.58, bob: -Math.abs(Math.sin(f * 0.3)) * 8, face: { ex: 'happy', blink: blink(f, 6), look: [0, -6] } }); g.restore();
  P(g, 'M-200,960 L1280,960', null, 8, '#fffaf0');
  for (let i = 0; i < 5; i++) { const t = ((f * 0.012 + i / 5) % 1); g.globalAlpha = Math.sin(t * Math.PI); const hx2 = 540 + Math.sin(t * 6 + i) * 120, hy = lerp(1300, 600, t); P(g, `M${hx2},${hy + 18} C${hx2 - 40},${hy - 10} ${hx2 - 20},${hy - 40} ${hx2},${hy - 18} C${hx2 + 20},${hy - 40} ${hx2 + 40},${hy - 10} ${hx2},${hy + 18} Z`, '#e04a5a', 3); g.globalAlpha = 1; }
  if (f < 2232) big(f, 2128, 'শুধু টাকা পাঠান না…', '#2f5a43', 84); else big(f, 2235, 'স্বপ্ন বাঁচিয়ে রাখেন ❤️', '#a3352c', 80);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['worker', 'ma1', 'kidt'].forEach((k, i) => { const x = 180 + i * 360, y = 1300; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shAlone, tone: 'colony', shift: 0 }, { a: 114, fn: shEid, tone: 'warm', shift: 0 }, { a: 239, fn: shLeave, tone: 'day', shift: 0 }, { a: 389, fn: shJobs, tone: 'warm', shift: 0 },
  { a: 580, fn: shEconomy, tone: 'day', shift: 0 }, { a: 812, fn: shWord, tone: 'warm', shift: 0 }, { a: 879, fn: shNumber, tone: 'day', shift: 0 }, { a: 1230, fn: shUses, tone: 'warm', shift: 0 },
  { a: 1426, fn: shReserve, tone: 'day', shift: 0 }, { a: 1667, fn: shForget, tone: 'warm', shift: 0 }, { a: 1754, fn: shBehindNote, tone: 'warm', shift: 0 }, { a: 1865, fn: shFather, tone: 'colony', shift: 0 },
  { a: 1927, fn: shMother, tone: 'dawn', shift: 0 }, { a: 1978, fn: shToil, tone: 'warm', shift: 0 }, { a: 2126, fn: shEnd, tone: 'warm', shift: 0 },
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
  const end = es(f, 2306, 2316) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
