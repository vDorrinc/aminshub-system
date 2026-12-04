import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 2763;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0,25],[42,187],[202,218],[235,254],[270,410],[430,496],[514,598],[614,737],[753,801],[811,859],[872,935],[950,988],[1003,1090],[1100,1200],[1214,1301],[1315,1326],[1339,1485],[1501,1510],[1519,1573],[1590,1723],[1737,1787],[1801,1887],[1903,1954],[1969,2028],[2039,2178],[2191,2228],[2240,2249],[2264,2281],[2296,2381],[2392,2487],[2502,2594],[2608,2657],[2672,2751]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('টাকার নাম কেন টাকা?', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('শব্দ • ইতিহাস', 540, 172);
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
// ---------- Taka scenes ----------
function note(x, y, s, val, word, col = '#8fc49a', rot = 0, ink = '#1f3a2c') {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rbox(-300, -140, 600, 280, 18, col, 6);
  rbox(-280, -120, 560, 240, 12, null, 3, 'rgba(40,60,40,.45)');
  for (let i = 0; i < 5; i++) P(g, `M-260,${-80 + i * 40} q60,-16 120,0 q60,16 120,0`, null, 2, 'rgba(40,60,40,.18)');
  circ(g, 160, 0, 86, 'rgba(255,255,255,.4)', 3, 'rgba(40,60,40,.45)');
  txt(val, -150, -46, 76, ink); txt(word, -150, 56, 60, ink); txt(val, 160, 4, 52, ink);
  g.restore();
}
function coin(x, y, r, spin = 0, glow = 0) {
  g.save(); g.translate(x, y);
  if (glow > 0) { g.globalAlpha = glow * 0.45; circ(g, 0, 0, r * 1.7, '#fff6c8', 0); g.globalAlpha = 1; }
  g.scale(Math.max(0.08, Math.abs(Math.cos(spin))), 1);
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#d6dbe0'); gr.addColorStop(1, '#a0a8b0');
  circ(g, 0, 0, r, gr, 6); circ(g, 0, 0, r * 0.8, null, 3, '#7a828a');
  for (let i = 0; i < 4; i++) P(g, `M${-r * 0.5},${-r * 0.36 + i * r * 0.24} q${r * 0.25},${-r * 0.12} ${r * 0.5},0 q${r * 0.25},${r * 0.12} ${r * 0.5},0`, null, Math.max(2, r * 0.05), '#6a727a');
  for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8; circ(g, Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9, r * 0.03, '#7a828a', 0); }
  g.restore();
}
function southAsia() { parchment(); P(g, 'M260,520 C360,460 600,470 760,520 C860,560 900,640 880,720 C980,760 1000,860 960,940 C900,1040 820,1080 760,1200 C700,1320 640,1460 560,1520 C500,1440 440,1300 380,1200 C300,1080 200,980 180,860 C160,740 180,600 260,520 Z', '#e8d8b0', 5); }
function bdFlag(x, y, s, f) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,0 L0,-620', null, 12, '#6a5a4a'); g.translate(6, -600);
  let d = 'M0,0'; for (let i = 0; i <= 10; i++) d += ` L${i * 40},${Math.sin(f * 0.12 + i * 0.6) * 10 * i / 10}`; for (let i = 10; i >= 0; i--) d += ` L${i * 40},${240 + Math.sin(f * 0.12 + i * 0.6 + 0.4) * 10 * i / 10}`; d += ' Z';
  P(g, d, '#006a4e', 5); circ(g, 180, 120 + Math.sin(f * 0.12 + 2.7) * 4, 80, '#f42a41', 0); g.restore(); }
function bazaarBG(f) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#f6d8a8', '#fbe8c8', '#fff4e0']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 4; i++) { const x = -60 + i * 300; box(x, 820, 260, 560, ['#e8c89a', '#d8b088', '#ecd2a6', '#d8b896'][i], 5); P(g, `M${x - 20},820 L${x + 280},820 L${x + 250},740 L${x + 10},740 Z`, ['#c0503a', '#2f8a5a', '#d8a04a', '#3a6a9a'][i], 5); }
  g.fillStyle = '#d8c49a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  for (let i = 0; i < 6; i++) { box(80 + i * 160, 1300, 120, 80, '#c9a77a', 4); for (let k = 0; k < 4; k++) circ(g, 100 + i * 160 + k * 26, 1296, 14, ['#e04a3a', '#f2b03a', '#6f9a52', '#c86aa0'][(i + k) % 4], 2); }
}

function holdNote(f, who, ex, up, x0, word, extra) {
  const S = 1.6, y0 = 2100, top = y0 - 740 * S;
  drawPerson(g, who, { x: x0, y: y0, s: S, shadow: false, bob: Math.sin(f * 0.08) * 2, handR: mix2([132, 440], [230, 230], up), face: { ex, talk: who === HOST ? talk(f) : 0, look: [6, -2], blink: blink(f, who === HOST ? 9 : 2) } });
  if (extra) extra();
  if (up > 0) note(lerp(x0 + 132 * S, x0 + 230 * S + 150, up), lerp(top + 470 * S, top + 200 * S, up), lerp(0.25, 0.6, up), '৫০০', word, '#8fc49a', -0.08 + Math.sin(f * 0.06) * 0.03);
}
function shPocket(f, a) {
  blurOf(() => cityBG(f, { x: 0, y: -100, z: 1.3 }));
  const fl = f > 120 && f < 150 ? (Math.floor(f / 3) % 2) : f >= 150 ? 1 : 0;
  holdNote(f, CAST.friend1, f > 120 ? 'surprised' : 'happy', es(f, 30, 60), 300, fl ? '???' : 'টাকা');
  big(f, 8, 'একবার ভাবো তো!', '#2f5a43', 92, 40); big(f, 150, 'নাম যদি টাকা না হতো?', '#c0392b', 76);
}
function shKnow(f, a) {
  hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: f => f < 270 ? 'sly' : 'happy', push: [270, 410] });
  big(f, 232, 'জানো কি?', '#2f5a43', 110, 50); big(f, 330, 'কয়েকশ বছরের ইতিহাস!', '#c0392b', 80);
}
function shMap(f, a) {
  southAsia();
  const bx = 860, by = 900;
  circ(g, bx, by, 16, '#c0392b', 4); txt('বাংলাদেশ', bx - 10, by + 56, 40, OL);
  if (f >= 466 && f < 515) { const k = pop(f, 466, 6); g.save(); g.translate(bx, by); g.scale(k, k); P(g, 'M-60,-60 L60,60 M60,-60 L-60,60', null, 16, '#c0392b'); g.restore(); chip(f, 440, 'আজকের বাংলাদেশ থেকে নয়'); }
  if (f >= 515) { g.globalAlpha = 0.25 + 0.15 * Math.sin(f * 0.2); P(g, 'M260,520 C360,460 600,470 760,520 C860,560 900,640 880,720 C980,760 1000,860 960,940 C900,1040 820,1080 760,1200 C700,1320 640,1460 560,1520 C500,1440 440,1300 380,1200 C300,1080 200,980 180,860 C160,740 180,600 260,520 Z', '#e0aa3e', 0); g.globalAlpha = 1; chip(f, 515, 'মধ্যযুগের ভারতীয় উপমহাদেশ'); }
  if (f < a + 18) { g.globalAlpha = 1 - (f - a) / 18; for (let i = 0; i < 14; i++) { const y = rnd(i) * H; box(-100, y, W + 200, 6 + rnd(i + 2) * 10, '#fffaf0', 0); } g.globalAlpha = 1; }
}
function shTanka(f, a) {
  bazaarBG(f);
  const k = es(f, 640, 690);
  drawPerson(g, CAST.seller, { x: 780, y: 1990, s: 1.0, flip: true, handR: mix2([132, 440], [200, 330], k), face: { ex: k > 0.9 ? 'happy' : 'calm', look: [-6, 2], blink: blink(f, 3) } });
  drawPerson(g, CAST.vill1, { x: 300, y: 1990, s: 1.0, handR: mix2([132, 440], [220, 320], es(f, 615, 640)), face: { ex: 'happy', look: [6, 2], blink: blink(f, 5) } });
  const cx = lerp(300 + 220, 780 - 200, k), cy = 1990 - 740 + 320 - Math.sin(k * Math.PI) * 120;
  coin(cx, cy, 34, f * 0.3, 0.6);
  big(f, 630, 'টঙ্কা / টঙ্ক', '#2f5a43', 100);
}
function shSilver(f, a) {
  insertBG('#eef2f6', '#b8c4d0');
  if (f < 872) {
    const k = pop(f, 756, 8); if (k > 0) { note(540, 1000 + Math.sin(f * 0.08) * 14, 1.1 * k, '?', 'কাগজ', '#e8dcc0', -0.05, '#6a5a4a'); }
    if (f >= 811) { const c = pop(f, 811, 6); g.save(); g.translate(540, 1000); g.scale(c, c); P(g, 'M-260,-200 L260,200 M260,-200 L-260,200', null, 30, '#c0392b'); g.restore(); big(f, 811, 'কাগজের নোট নয় ❌', '#c0392b', 84); }
    else big(f, 753, 'মজার ব্যাপার!', '#2f5a43', 96);
  } else {
    for (let i = 0; i < 12; i++) { g.globalAlpha = 0.18; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.005) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.005) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.005) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.005) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
    const k = es(f, 872, 900); coin(540, lerp(1700, 1000, k), 230, (1 - k) * 12 + Math.sin(f * 0.05) * 0.4, k);
    for (let i = 0; i < 6; i++) sparkle(300 + i * 95, 760 + (i % 2) * 480, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)) * k);
    big(f, 880, 'রুপার আসল মুদ্রা!', '#5a6a7a', 92);
  }
}
function shTwist(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, ex: () => 'surprised', push: [950, 990] }); big(f, 952, 'আসল চমক! ⚡', '#c0392b', 104); }
function shYears(f, a) {
  parchment();
  const flips = Math.min(6, Math.floor((f - a) / 6));
  for (let i = 0; i < 3; i++) rbox(260 + i * 8, 640 + i * 8, 560, 640, 20, '#fbf3dc', 5);
  rbox(276, 656, 560, 640, 20, '#fffaf0', 5); box(276, 656, 560, 130, '#a3352c', 5);
  txt('সাল', 556, 722, 56, '#fff6e6');
  const yr = f < 1050 ? '১৩৪৬' : '১৩৪৭'; txt(f - a < 36 ? ['১২০০', '১২৫০', '১৩০০', '১৩২০', '১৩৪০', '১৩৪৬'][flips] : yr, 556, 1010, 150, OL);
  if (f - a < 36 && (f - a) % 6 < 3) { g.globalAlpha = 0.5; P(g, 'M276,786 L836,786 L760,1100 L276,1296 Z', '#f0e4c8', 0); g.globalAlpha = 1; }
  big(f, 1040, '১৩৪৬ – ১৩৪৭', '#a3352c', 100);
}
function shMint(f, a) {
  g.fillStyle = grad(0, 0, 0, 1900, ['#5a4232', '#8a6a4e', '#c8a27a']); g.fillRect(-300, -300, 1700, 2600);
  g.globalAlpha = 0.35; circ(g, 540, 1100, 520, '#ffcf7a', 0); g.globalAlpha = 1;
  box(330, 1180, 420, 300, '#5a5650', 6); box(300, 1150, 480, 60, '#7a7670', 6); box(470, 1110, 140, 46, '#9a9690', 5);
  const ph = ((f - a) % 28) / 28, ang = ph < 0.75 ? lerp(-1.1, 0, ease(ph / 0.75) ** 2) : lerp(0, -1.1, (ph - 0.75) / 0.25);
  g.save(); g.translate(880, 820); g.rotate(ang); P(g, 'M0,0 L-300,250', null, 30, '#3a2c26'); P(g, 'M0,0 L-300,250', null, 20, '#9a6a3e'); g.translate(-320, 268); g.rotate(-0.7); box(-90, -50, 180, 100, '#6a6e72', 6); g.restore();
  const hits = Math.floor((f - a) / 28);
  if (ph > 0.74 && ph < 0.86) { for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; P(g, `M${540 + Math.cos(an) * 90},${1110 + Math.sin(an) * 50} L${540 + Math.cos(an) * 160},${1110 + Math.sin(an) * 90}`, null, 6, '#ffe9a0'); } }
  for (let i = 0; i < Math.min(8, hits + 1); i++) { const t = clamp((f - a - i * 28 - 21) / 14, 0, 1); if (t > 0) coin(lerp(540, 220 + (i % 4) * 70, t), lerp(1100, 1420 + Math.floor(i / 4) * 30, t) - Math.sin(t * Math.PI) * 160, 40, t * 6, 0.3); }
  chip(f, 1100, 'সোনারগাঁও, বাংলা'); big(f, 1150, 'রুপার টঙ্কা', '#5a6a7a', 88);
}
function shCapital(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#a8d0ec', '#e8f2f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.fillStyle = '#a8c890'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  const rise = es(f, a, a + 30);
  g.save(); g.translate(0, (1 - rise) * 120);
  box(120, 900, 840, 480, '#f2e2c8', 6); for (let i = 0; i < 6; i++) box(150 + i * 140, 860, 80, 60, '#f2e2c8', 5);
  P(g, 'M380,900 C380,680 700,680 700,900 Z', '#e8d0a8', 6); P(g, 'M540,690 L540,630', null, 8); circ(g, 540, 620, 14, '#e0aa3e', 4);
  P(g, 'M440,1380 L440,1130 C440,1040 640,1040 640,1130 L640,1380 Z', '#8a5a3a', 6);
  rbox(330, 960, 420, 90, 14, '#2f5a43', 5); txt('সোনারগাঁও', 540, 1008, 58, '#fbf3dc');
  for (const x of [170, 910]) { P(g, `M${x},860 L${x},640`, null, 8, '#6a5a4a'); P(g, `M${x + 4},650 L${x + 100 + Math.sin(f * 0.15 + x) * 10},680 L${x + 4},710 Z`, '#c0392b', 4); }
  g.restore();
  drawPerson(g, CAST.subahdar, { x: 540, y: 1960, s: 0.9, face: { ex: 'happy', blink: blink(f, 6) } });
  chip(f, 1214, 'স্বাধীন রাজ্যের রাজধানী'); big(f, 1240, 'রাজধানী 👑', '#a3352c', 96);
}
function shLink(f, a) {
  insertBG('#fff2d8', '#f0c890');
  coin(270, 1000, 130, Math.sin(f * 0.04) * 0.3, 0.5); txt('১৩৪৬', 270, 1190, 52, OL);
  note(780, 1000, 0.6, '৫০০', 'টাকা'); txt('আজ', 780, 1150, 52, OL);
  const k = es(f, 1345, 1400); g.save(); g.setLineDash([24, 18]); g.lineDashOffset = -f * 3; P(g, `M410,1000 L${lerp(410, 590, k)},1000`, null, 10, '#c0392b'); g.restore();
  if (k > 0.9) for (let i = 0; i < 5; i++) sparkle(450 + i * 30, 940 - (i % 2) * 40, 18 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
  chip(f, 1315, 'অর্থাৎ'); big(f, 1420, 'আমাদেরই বাংলা!', '#2f5a43', 86);
}
function shHow(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: () => 'worried' }); big(f, 1518, 'টঙ্কা → টাকা?', '#c0392b', 104); }
function shMorph(f, a) {
  bazaarBG(f);
  drawPerson(g, CAST.vill2, { x: 290, y: 1990, s: 1.0, handR: [200, 330 + Math.sin(f * 0.2) * 20], face: { ex: 'happy', talk: talk(f), look: [6, 0], blink: blink(f, 2) } });
  drawPerson(g, CAST.woman, { x: 800, y: 1990, s: 0.95, flip: true, face: { ex: 'happy', look: [-6, 0], blink: blink(f, 7) } });
  rbox(250, 640, 580, 220, 40, '#fffaf0', 6); P(g, 'M380,856 L330,950 L460,856', '#fffaf0', 6); box(384, 850, 72, 12, '#fffaf0', 0);
  const m = es(f, 1660, 1710);
  g.globalAlpha = 1 - m; txt('টঙ্কা', 540, 752, 110, '#5a6a7a'); g.globalAlpha = m; txt('টাকা', 540, 752, 110, '#c0392b'); g.globalAlpha = 1;
  chip(f, 1600, 'মুখের ভাষায় বদল');
}
function shMeaning(f, a) {
  insertBG('#fff2d8', '#f0c890');
  [[1745, 260, 960, 'c'], [1765, 540, 900, 'n'], [1785, 820, 960, 'b']].forEach(([t, x, y, kind]) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(x, y + Math.sin(f * 0.07 + x) * 8); g.scale(k, k);
    if (kind === 'c') coin(0, 0, 100, Math.sin(f * 0.05) * 0.4); else if (kind === 'n') note(0, 0, 0.42, '৫০০', 'টাকা', '#8fc49a', 0.1);
    else { P(g, 'M-90,110 C-130,20 -90,-50 -40,-70 L40,-70 C90,-50 130,20 90,110 Z', '#c9a77a', 5); P(g, 'M-44,-70 L44,-70', null, 10, '#8a6a4e'); txt('৳', 0, 30, 90, '#5a3a22'); }
    g.restore(); });
  ['টাকা-পয়সা', 'টাকা জমানো', 'অনেক টাকা!'].forEach((s, i) => { const k = pop(f, 1810 + i * 14, 8); if (k > 0) { g.save(); g.translate(540, 1200 + i * 0); g.translate((i - 1) * 300, 0); g.scale(k, k); rbox(-140, -40, 280, 80, 20, '#fffaf0', 4); txt(s, 0, 4, 40, '#a3352c'); g.restore(); } });
  big(f, 1740, 'শুধু মুদ্রা নয়', '#2f5a43', 92, 60); big(f, 1840, 'যেকোনো অর্থ = টাকা', '#c0392b', 84);
}
function shNotEnd(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: () => 'happy' }); big(f, 1905, 'গল্প এখনো বাকি!', '#c0392b', 96); }
function shSeventyTwo(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#9fd0ea', '#e8f4f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.fillStyle = '#a8d48a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  if (f < 2039) { bdFlag(380, 1380 - es(f, a, a + 50) * 0 , 1.3, f); g.save(); g.translate(0, 0); g.restore(); chip(f, 1972, '১৯৭১ • স্বাধীনতা'); big(f, 1990, 'স্বাধীন বাংলাদেশ', '#006a4e', 90); return; }
  bdFlag(140, 1380, 0.8, f);
  const out = es(f, 2090, 2130), inn = es(f, 2120, 2165);
  if (out < 1) note(lerp(600, 1500, out), 980, 0.75, '১', 'রুপি', '#c8c0d8', lerp(0.05, 0.4, out), '#4a3a5a');
  if (inn > 0) note(lerp(-400, 600, inn), 1000, 0.8, '১', 'টাকা', '#8fc49a', lerp(-0.4, -0.04, inn));
  chip(f, 2060, 'পাকিস্তানি রুপি → নিজস্ব মুদ্রা'); big(f, 2045, '১৯৭২', '#a3352c', 120);
}
function shTakaName(f, a) {
  insertBG('#fff6dc', '#f0c890');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.2; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.01) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.01) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  note(540, 1000, 1.25 + es(f, a, 2262) * 0.15, '১', 'টাকা', '#8fc49a', -0.04);
  if (f >= 2238) { for (let i = 0; i < 10; i++) sparkle(200 + i * 75, 700 + (i % 2) * 600, 28 * (0.6 + 0.4 * Math.sin(f * 0.5 + i))); big(f, 2238, 'টাকা!', '#c0392b', 150); }
  else big(f, 2195, 'নাম রাখা হয়…', '#2f5a43', 88);
  if (f >= 2238 && f < 2244) { g.globalAlpha = 0.5 * (1 - (f - 2238) / 6); g.fillStyle = '#fff'; g.fillRect(-200, -200, W + 400, H + 400); g.globalAlpha = 1; }
}
function shThink(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, ex: () => 'surprised' }); big(f, 2264, 'ভাবতে পারো? 🤯', '#c0392b', 100); }
function shRoots(f, a) {
  g.fillStyle = grad(0, 0, 0, 1100, ['#bfe0f0', '#f4fae8']); g.fillRect(-300, -300, 1700, 1500);
  g.fillStyle = '#b08a62'; g.fillRect(-300, 1100, 1700, 1300); P(g, 'M-300,1100 L1400,1100', null, 6);
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.25; P(g, `M-300,${1200 + i * 70} L1400,${1200 + i * 70}`, null, 3, '#7a5a3a'); } g.globalAlpha = 1;
  const r = es(f, 2296, 2370);
  [[-1, 300], [-0.4, 420], [0.4, 400], [1, 320]].forEach(([dx, len], i) => { const L2 = len * r; P(g, `M540,1100 C${540 + dx * 60},${1100 + L2 * 0.4} ${540 + dx * L2 * 0.6},${1100 + L2 * 0.6} ${540 + dx * L2 * 0.8},${1100 + L2}`, null, 18 - i % 2 * 4, '#6a4a2e'); });
  coin(540, 1440, 80, Math.sin(f * 0.04) * 0.3, r); if (r > 0.8) { rbox(450, 1540, 180, 70, 16, '#fffaf0', 4); txt('টঙ্কা', 540, 1577, 46, '#5a6a7a'); }
  P(g, 'M480,1100 L500,720 L580,720 L600,1100 Z', '#7a5236', 6); rbox(430, 860, 220, 90, 16, '#fffaf0', 4); txt('টাকা', 540, 906, 56, '#a3352c');
  for (const [x, y, rr] of [[540, 560, 220], [330, 660, 150], [750, 660, 150]]) circ(g, x, y, rr, '#7fb060', 5);
  if (f >= 2392) [[330, 620, 0], [540, 500, 1], [750, 620, 2]].forEach(([x, y, i]) => { const k = pop(f, 2400 + i * 10, 8); if (k > 0) note(x, y, 0.25 * k, '৫০০', 'টাকা', '#8fc49a', (i - 1) * 0.2 + Math.sin(f * 0.08 + i) * 0.05); });
  if (f < 2392) big(f, 2300, 'শিকড় কয়েকশ বছর আগে', '#5a3a22', 74); else big(f, 2400, 'আজও প্রতিদিনের জীবনে', '#2f5a43', 76);
}
function shEnd(f, a) {
  blurOf(() => { cityBG(f, { x: 0, y: -100, z: 1.3 }, 'eve'); L({ x: 0, y: -100, z: 1.3 }, 1, () => teaStall(620, 1520)); });
  const gl = es(f, 2672, 2700);
  if (gl > 0) { g.globalAlpha = gl; coin(800, 900, 150 + gl * 20, Math.sin(f * 0.05) * 0.3, gl); g.globalAlpha = 1; }
  holdNote(f, HOST, 'happy', es(f, 2520, 2550), 300, 'টাকা');
  if (f < 2608) big(f, 2540, 'মনে রেখো…', '#2f5a43', 92); else if (f < 2672) big(f, 2610, 'শুধু কেনাকাটা নয়', '#2f5a43', 88); else big(f, 2675, 'নামেই বাংলার ইতিহাস!', '#c0392b', 80);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['host', 'friend1', 'seller', 'vill1', 'vill2', 'woman'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shPocket, tone: 'day', shift: 0 }, { a: 197, fn: shKnow, tone: 'day', shift: 0 }, { a: 426, fn: shMap, tone: 'past', shift: 0 }, { a: 609, fn: shTanka, tone: 'past', shift: 0 },
  { a: 747, fn: shSilver, tone: 'warm', shift: 0 }, { a: 945, fn: shTwist, tone: 'day', shift: 0 }, { a: 1001, fn: shYears, tone: 'past', shift: 0 }, { a: 1100, fn: shMint, tone: 'past', shift: 0 },
  { a: 1214, fn: shCapital, tone: 'past', shift: 0 }, { a: 1314, fn: shLink, tone: 'warm', shift: 0 }, { a: 1497, fn: shHow, tone: 'day', shift: 0 }, { a: 1590, fn: shMorph, tone: 'past', shift: 0 },
  { a: 1737, fn: shMeaning, tone: 'warm', shift: 0 }, { a: 1901, fn: shNotEnd, tone: 'day', shift: 0 }, { a: 1969, fn: shSeventyTwo, tone: 'dawn', shift: 0 }, { a: 2190, fn: shTakaName, tone: 'warm', shift: 0 },
  { a: 2263, fn: shThink, tone: 'day', shift: 0 }, { a: 2296, fn: shRoots, tone: 'day', shift: 0 }, { a: 2502, fn: shEnd, tone: 'day', shift: 0 },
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
  const end = es(f, 2754, 2762) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
