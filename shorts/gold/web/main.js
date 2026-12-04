import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 2567;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0,57],[72,153],[171,226],[234,335],[352,373],[391,399],[408,447],[471,491],[501,517],[535,591],[599,627],[643,682],[697,743],[751,778],[797,907],[928,950],[964,1074],[1088,1198],[1211,1290],[1298,1391],[1406,1438],[1449,1467],[1480,1529],[1551,1569],[1581,1654],[1669,1759],[1769,1844],[1858,1915],[1928,1997],[2011,2059],[2070,2130],[2139,2187],[2212,2294],[2309,2374],[2385,2401],[2411,2449],[2459,2566]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('স্বর্ণের দাম কেন বাড়ে?', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('টাকা ও অর্থনীতি', 540, 172);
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
// ---------- Gold price scenes ----------
function goldBar(x, y, s, glow = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  if (glow > 0) { g.globalAlpha = glow * 0.4; circ(g, 0, -20, 220, '#fff2b0', 0); g.globalAlpha = 1; }
  P(g, 'M-150,40 L150,40 L110,-60 L-110,-60 Z', '#e0aa3e', 6); P(g, 'M-110,-60 L110,-60 L90,-80 L-90,-80 Z', '#f6d26a', 5);
  P(g, 'M-90,20 L90,20 L70,-40 L-70,-40 Z', null, 3, 'rgba(120,80,20,.4)'); txt('GOLD', 0, -8, 34, '#8a5a12', 'center', 'bold', 'Georgia'); g.restore(); }
function barStack(x, y, s, n, f) { for (let i = 0; i < n; i++) goldBar(x + ((i % 3) - 1) * 160 * s + (Math.floor(i / 3) % 2) * 80 * s, y - Math.floor(i / 3) * 70 * s, s); }
function chartUp(x, y, w, h, k, col = '#e0aa3e') { rbox(x, y, w, h, 24, '#fffaf0', 5); P(g, `M${x + 40},${y + h - 40} L${x + 40},${y + 30} M${x + 40},${y + h - 40} L${x + w - 30},${y + h - 40}`, null, 4);
  const pts = [[0, 0.1], [0.2, 0.18], [0.35, 0.3], [0.5, 0.38], [0.65, 0.55], [0.8, 0.72], [1, 0.95]]; g.beginPath(); let last; pts.forEach(([u, v], i) => { if (u > k) return; const px = x + 40 + u * (w - 90), py = y + h - 40 - v * (h - 90); i ? g.lineTo(px, py) : g.moveTo(px, py); last = [px, py]; }); g.lineWidth = 12; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); if (last) circ(g, last[0], last[1], 14, col, 4); }
function badge(f, a, n, t) { const k = pop(f, a, 8); if (k <= 0) return; g.save(); g.translate(540, 640); g.scale(k, k); rbox(-330, -60, 660, 120, 60, '#2f5a43', 6); circ(g, -260, 0, 44, '#e0aa3e', 5); txt(n, -260, 4, 56, '#2f2a20'); txt(t, 40, 4, 48, '#fbf3dc'); g.restore(); }
function fixCard(f, a, l1, l2) { const k = pop(f, a, 10); if (k <= 0) return; g.save(); g.translate(540, 1300); g.scale(k, k); rbox(-500, -110, 1000, 220, 26, '#fff4f0', 7, '#c0392b'); rbox(-480, -96, 290, 56, 28, '#c0392b', 0); txt('✔ সংশোধিত তথ্য', -335, -67, 34, '#fffaf0'); txt(l1, 0, 0, 46, '#7a1f16'); txt(l2, 0, 62, 30, '#5a4a3a'); g.restore(); }
function noteBill(x, y, s, rot = 0, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(s, s); rbox(-120, -56, 240, 112, 10, '#8fc49a', 4); circ(g, 50, 0, 30, 'rgba(255,255,255,.4)', 3); txt('৳', -50, 4, 50, '#1f3a2c'); g.restore(); g.globalAlpha = 1; }
function bankBldg(x, y, s, label) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-200,-260 L0,-360 L200,-260 Z', '#e8e4d8', 5); box(-210, -260, 420, 36, '#d8d4c8', 4); for (let i = 0; i < 5; i++) box(-180 + i * 80, -220, 40, 200, '#f4f0e6', 4); box(-230, -20, 460, 30, '#c8c4b8', 4); txt(label, 0, 60, 40, OL); g.restore(); }
function cloud(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); for (const [cx, cy, r] of [[-60, 0, 60], [0, -30, 75], [70, 0, 60], [10, 20, 70]]) circ(g, cx, cy, r, col, 0); g.restore(); }
function hostBG(f) { insertBG('#fff6e0', '#f0d090'); for (let i = 0; i < 6; i++) goldBar(140 + i * 160, 1500 + (i % 2) * 40, 0.5); }
function rays(f, cx = 540, cy = 1000, a = 0.16) { for (let i = 0; i < 12; i++) { g.globalAlpha = a; P(g, `M${cx},${cy} L${cx + Math.cos(i * 0.52 + f * 0.006) * 1500},${cy + Math.sin(i * 0.52 + f * 0.006) * 1500} L${cx + Math.cos(i * 0.52 + 0.1 + f * 0.006) * 1500},${cy + Math.sin(i * 0.52 + 0.1 + f * 0.006) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1; }

function shHook(f, a) {
  insertBG('#fff2d0', '#e8b860'); rays(f);
  if (f < 171) { barStack(540, 1150, 0.9, 6, f); goldBar(540, 820, 1.2, 0.6 + 0.3 * Math.sin(f * 0.15)); if (f < 72) big(f, 4, 'স্বর্ণের দাম কেন বাড়ছে?', '#a3352c', 82); else { big(f, 74, '১ বছরে ৬৪%! 📈', '#a3352c', 100); chip(f, 80, 'হিসাব সময়ভেদে ভিন্ন হতে পারে'); } }
  else { chartUp(130, 700, 820, 540, es(f, 175, 300)); for (let i = 0; i < 5; i++) sparkle(820 + Math.cos(i) * 80, 760 + Math.sin(i * 2) * 60, 20 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 175, 'জানুয়ারি ২০২৬: রেকর্ড', '#a3352c', 88); fixCard(f, 236, 'রেকর্ড: প্রায় $৫,৫৮৯/আউন্স (২৮ জানু.)', '$৫,৪০০ ছিল পূর্বাভাস · সূত্র: CBS News'); }
}
function shWhy(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => f < 408 ? 'surprised' : 'happy' });
  if (f < 408) big(f, 354, 'কিন্তু কেন? 🤔', '#c0392b', 100); else { big(f, 410, '৩টা আসল কারণ', '#2f5a43', 92); [0, 1, 2].forEach(i => { const k = pop(f, 415 + i * 8, 8); if (k > 0) { g.save(); g.translate(260 + i * 280, 1330); g.scale(k, k); circ(g, 0, 0, 80, '#e0aa3e', 6); txt(['১', '২', '৩'][i], 0, 6, 90, '#2f2a20'); g.restore(); } }); } }
function shInflation(f, a) {
  insertBG('#eef4ea', '#b8d0b0'); badge(f, 471, '১', 'টাকার দাম কমছে');
  if (f < 643) { box(260, 900, 560, 320, '#7a8088', 6); box(300, 860, 480, 50, '#5a6068', 5); circ(g, 380, 1060, 60, '#a8acb2', 5); circ(g, 700, 1060, 60, '#a8acb2', 5); P(g, `M380,1060 L${380 + Math.cos(f * 0.3) * 50},${1060 + Math.sin(f * 0.3) * 50} M700,1060 L${700 + Math.cos(f * 0.3) * 50},${1060 + Math.sin(f * 0.3) * 50}`, null, 6);
    const shrink = f >= 599 ? lerp(1, 0.45, es(f, 600, 640)) : 1; for (let i = 0; i < 6; i++) { const t = ((f * 0.025 + i / 6) % 1); noteBill(820 + t * 240, 1160 - t * 180 + Math.sin(t * 9) * 20, 0.6 * shrink, t * 2, 1 - t * 0.3); }
    if (f >= 599) big(f, 601, 'টাকার দাম কমে যায় ↓', '#c0392b', 84); else if (f >= 535) big(f, 537, 'বেশি বেশি টাকা ছাপানো', '#2f5a43', 80); else big(f, 501, 'ইনফ্লেশন', '#c0392b', 104); }
  else if (f < 797) { goldBar(540, 980, 1.2, 0.5);
    if (f < 697) { const k = pop(f, 650, 6); if (k > 0) { g.save(); g.translate(540, 980); g.scale(k, k); rbox(-300, -70, 600, 140, 22, 'rgba(255,250,240,.94)', 10, '#c0392b'); txt('ছাপানো যায় না ✗', 0, 6, 72, '#c0392b'); g.restore(); } }
    else { const tilt = lerp(0, 0.28, es(f, 700, 760)); g.save(); g.translate(540, 1250); P(g, 'M-60,90 L0,0 L60,90 Z', '#8a5a3a', 5); g.rotate(-tilt); box(-420, -16, 840, 32, '#8a5a3a', 5); g.save(); g.translate(-330, -16); noteBill(0, -60, 0.9); g.restore(); g.save(); g.translate(330, -16); goldBar(0, -50, 0.6); g.restore(); g.restore(); big(f, 700, 'টাকা ↓ · স্বর্ণ ↑', '#a3352c', 92); } }
  else { goldBar(540, 1150, 0.9, 0.6); P(g, 'M540,640 C760,680 780,900 740,1050 C700,1180 600,1260 540,1300 C480,1260 380,1180 340,1050 C300,900 320,680 540,640 Z', 'rgba(255,230,140,.45)', 10, '#c9a04a'); big(f, 800, 'ইনফ্লেশনের বিরুদ্ধে ঢাল 🛡️', '#2f5a43', 74); }
}
function shBanks(f, a) {
  insertBG('#eef0f6', '#b8c0d4'); badge(f, 928, '২', 'সেন্ট্রাল ব্যাংক কিনছে');
  if (f < 1088) { bankBldg(300, 1150, 0.8, 'সেন্ট্রাল ব্যাংক'); bankBldg(780, 1150, 0.8, 'সেন্ট্রাল ব্যাংক'); const n = Math.min(9, Math.floor(Math.max(0, f - 966) / 10)); barStack(540, 1360, 0.55, n, f); big(f, 966, 'বড় দেশগুলো স্বর্ণ কিনছে', '#2f5a43', 80); }
  else if (f < 1211) { const k = es(f, 1095, 1180); g.save(); g.translate(330, 1000); g.scale(lerp(1, 0.55, k), lerp(1, 0.55, k)); circ(g, 0, 0, 150, '#8fc49a', 6); txt('$', 0, 10, 180, '#1f5a2c', 'center', 'bold', 'Georgia'); g.restore(); goldBar(760, 1000, lerp(0.6, 1.1, k), k); big(f, 1090, 'ডলারে ভরসা কমছে', '#a3352c', 84); chip(f, 1090, 'চীন সহ অনেক দেশ'); }
  else { rbox(240, 760, 600, 520, 24, '#fffaf0', 6); box(240, 760, 600, 110, '#a3352c', 6); txt('২০২৬', 540, 815, 52, '#fff6e6'); txt('জানুয়ারি–মার্চ', 540, 960, 56, OL); barStack(540, 1200, 0.45, Math.min(6, Math.floor(Math.max(0, f - 1300) / 8)), f);
    if (f < 1298) big(f, 1213, 'প্রথম ৩ মাসে', '#2f5a43', 92); else { big(f, 1300, 'কত টন কিনেছে?', '#2f5a43', 84); fixCard(f, 1330, 'সংশোধিত হিসাব: প্রায় ৫৭ টন', '২৪৪ টন ছিল প্রাথমিক হিসাব · সূত্র: World Gold Council'); } }
}
function shStorm(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#4a5068', '#8a90a8', '#d8d4c8']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 5; i++) cloud(((i * 260 + f * 0.8) % 1400) - 150, 700 + (i % 2) * 90, 1.0, '#5a6078');
  if (Math.floor(f / 7) % 9 === 0) P(g, 'M620,760 L560,940 L620,940 L540,1120', null, 10, '#fff2a0');
  g.fillStyle = '#c8c0a8'; g.fillRect(-300, 1300, 1700, 900); goldBar(540, 1250, 0.8, 0.4);
  [0, 1, 2].forEach(i => { const k = pop(f, 1480 + i * 8, 8); if (k > 0) { g.save(); g.translate(260 + i * 280, 520 + 300); g.scale(k, k); txt('?', 0, 0, 120, '#fff2b0'); g.restore(); } });
  if (f < 1480) big(f, 1408, 'ওরা কিনছে মানে…', '#2f5a43', 88); else { big(f, 1482, 'সামনে কিছু হতে চলেছে?', '#a3352c', 78); chip(f, 1482, 'বিশ্লেষকদের মত, নিশ্চিত নয়'); }
}
function shUnrest(f, a) {
  if (f < 1769) { g.fillStyle = grad(0, 0, 0, 1900, ['#f0e4d0', '#d8c8b0']); g.fillRect(-300, -300, 1700, 2600); badge(f, 1551, '৩', 'যুদ্ধ আর অনিশ্চয়তা');
    for (const d of ['M120,820 C240,760 400,780 440,860 C470,940 380,1000 260,990 C150,980 90,900 120,820 Z', 'M520,780 C640,740 820,770 880,850 C920,930 840,1010 700,1000 C580,990 500,900 520,780 Z', 'M260,1080 C380,1040 520,1080 540,1160 C550,1240 440,1290 330,1270 C240,1240 220,1140 260,1080 Z']) P(g, d, '#e8dcb0', 5);
    [[280, 900], [700, 880], [400, 1170]].forEach(([x, y], i) => { const on = Math.sin(f * 0.3 + i * 2) > 0; circ(g, x, y, on ? 34 : 22, on ? '#e04a3a' : '#a03a2a', 4); if (on) { g.globalAlpha = 0.3; circ(g, x, y, 70, '#e04a3a', 0); g.globalAlpha = 1; } });
    if (f >= 1669) big(f, 1671, 'যুদ্ধ · সংকট · ভয়', '#c0392b', 92); else big(f, 1583, 'বিশ্ব রাজনীতির অস্থিরতা', '#5a4a3a', 78); }
  else { insertBG('#fff6e0', '#f0d090');
    if (f < 1858) { rbox(100, 760, 420, 420, 24, '#fffaf0', 5); P(g, 'M140,820 L230,880 L320,860 L420,1060 L480,1120', null, 10, '#e04a3a'); txt('শেয়ার বাজার', 310, 1230, 40, OL); goldBar(780, 1000, 0.8, 0.5); for (let i = 0; i < 4; i++) { const t = ((f * 0.02 + i / 4) % 1); noteBill(lerp(480, 720, t), 960 - Math.sin(t * Math.PI) * 120, 0.4, 0, 1 - t * 0.5); } big(f, 1771, 'শেয়ার থেকে স্বর্ণে', '#a3352c', 84); }
    else { goldBar(540, 1200, 1.0, 0.5); P(g, 'M200,950 C260,700 820,700 880,950 Z', '#2f5a43', 6); P(g, 'M540,950 L540,1150', null, 10, '#5a4a3a'); for (let i = 0; i < 14; i++) { const x = (i * 83 + f * 4) % 1100 - 10, y = ((i * 131 + f * 9) % 500) + 500; if (x < 220 || x > 860) P(g, `M${x},${y} l-8,26`, null, 4, '#6a8ab0'); }
      if (f < 1928) big(f, 1860, 'Safe Haven ☂️', '#2f5a43', 96); else big(f, 1930, 'বিপদের সময়ের নিরাপদ আশ্রয়', '#2f5a43', 72); } }
}
function shSupply(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#c8a878', '#8a6a4a']); g.fillRect(-300, -300, 1700, 2600);
  P(g, 'M-100,1300 L200,900 L880,900 L1180,1300 Z', '#5a4232', 6); P(g, 'M300,900 C300,760 780,760 780,900 Z', '#2a1e16', 6);
  const cx = lerp(-200, 420, es(f, 2072, 2125)); box(cx, 1180, 240, 110, '#7a7a80', 5); circ(g, cx + 50, 1300, 26, '#3a3a3a', 4); circ(g, cx + 190, 1300, 26, '#3a3a3a', 4); goldBar(cx + 120, 1170, 0.4);
  if (f >= 2139) { for (let i = 0; i < 7; i++) { const hx = 600 + (i % 4) * 110, hy = 1420 + Math.floor(i / 4) * 90; circ(g, hx, hy - 60, 28, ['#b07a52', '#9c6a46', '#d8a074', '#8f5b3a'][i % 4], 4); P(g, `M${hx - 32},${hy + 10} C${hx - 32},${hy - 40} ${hx + 32},${hy - 40} ${hx + 32},${hy + 10}`, ['#e04a3a', '#3a6a9a', '#6f9a52', '#f2b03a'][i % 4], 4); } P(g, 'M880,1260 L880,1060', null, 14, '#e04a3a'); P(g, 'M840,1100 L880,1050 L920,1100', null, 14, '#e04a3a'); }
  if (f < 2070) big(f, 2013, 'সরবরাহ সীমিত ⛏️', '#a3352c', 92); else if (f < 2139) big(f, 2072, 'খনি থেকে অল্পই ওঠে', '#5a4a3a', 84); else big(f, 2141, 'চাহিদা অনেক বেশি ↑', '#c0392b', 88);
}
function shCTA(f, a) {
  insertBG('#fff6e0', '#f0d090');
  L({ x: 0, y: 0, z: 1 }, 1, () => drawPerson(g, HOST, { x: 540, y: 2000, s: 1.15, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), blink: blink(f, 9) } }));
  if (f >= 2309 && f < 2459) [[2312, 'বাড়বে ↑', 290, '#2f7a3a'], [2320, 'কমবে ↓', 790, '#c0392b']].forEach(([t, s, x, c]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, 860); g.scale(k, k); rbox(-200, -90, 400, 180, 30, '#fffaf0', 6, c); txt(s, 0, 6, 70, c); g.restore(); } });
  if (f < 2309) { goldBar(540, 900, 1.0, 0.5); big(f, 2214, 'তবুও কেনা বন্ধ হয় না', '#2f5a43', 80); }
  else if (f < 2459) big(f, 2386, '💬 কমেন্টে লিখুন', '#2f5a43', 84);
  else { const k = pop(f, 2461, 8); if (k > 0) { g.save(); g.translate(540, 860); g.scale(k, k); rbox(-330, -80, 660, 160, 40, '#c0392b', 6); txt('Follow @aminshub', 0, 6, 60, '#fffaf0', 'center', 'bold', 'Georgia'); g.restore(); } big(f, 2461, 'সহজ ব্যাখ্যা পেতে', '#2f5a43', 84); }
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); goldBar(540, 900, 1.4); }

const SHOTS = [
  { a: 0, fn: shHook, tone: 'warm', shift: 0 }, { a: 352, fn: shWhy, tone: 'warm', shift: 0 }, { a: 471, fn: shInflation, tone: 'day', shift: 0 },
  { a: 928, fn: shBanks, tone: 'day', shift: 0 }, { a: 1406, fn: shStorm, tone: 'colony', shift: 0 }, { a: 1551, fn: shUnrest, tone: 'past', shift: 0 },
  { a: 2011, fn: shSupply, tone: 'warm', shift: 0 }, { a: 2212, fn: shCTA, tone: 'warm', shift: 0 },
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
  const end = es(f, 2556, 2566) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
