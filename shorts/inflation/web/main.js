import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 3066;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0,137],[149,261],[280,290],[298,326],[343,379],[394,461],[477,620],[631,663],[677,697],[705,763],[773,820],[837,844],[855,876],[892,938],[953,1004],[1021,1116],[1128,1225],[1240,1289],[1303,1400],[1414,1480],[1495,1507],[1521,1581],[1595,1689],[1707,1768],[1781,1824],[1839,1880],[1888,1925],[1936,1981],[1990,2034],[2046,2097],[2113,2181],[2195,2242],[2253,2324],[2338,2358],[2371,2383],[2393,2490],[2502,2579],[2592,2612],[2625,2678],[2687,2717],[2731,2809],[2819,2838],[2851,2862],[2875,2944],[2957,2990],[2999,3057]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('১০০ টাকার আসল মান', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('টাকা • অর্থনীতি', 540, 172);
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
function bazaarBG(f) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#f6d8a8', '#fbe8c8', '#fff4e0']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 4; i++) { const x = -60 + i * 300; box(x, 820, 260, 560, ['#e8c89a', '#d8b088', '#ecd2a6', '#d8b896'][i], 5); P(g, `M${x - 20},820 L${x + 280},820 L${x + 250},740 L${x + 10},740 Z`, ['#c0503a', '#2f8a5a', '#d8a04a', '#3a6a9a'][i], 5); }
  g.fillStyle = '#d8c49a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  for (let i = 0; i < 6; i++) { box(80 + i * 160, 1300, 120, 80, '#c9a77a', 4); for (let k = 0; k < 4; k++) circ(g, 100 + i * 160 + k * 26, 1296, 14, ['#e04a3a', '#f2b03a', '#6f9a52', '#c86aa0'][(i + k) % 4], 2); }
}

// ---------- 100 takar man (inflation) scenes ----------
const BN = '০১২৩৪৫৬৭৮৯'; const bn = n => String(n).replace(/\d/g, d => BN[d]);
const NOTE = '#a8c8e8', NINK = '#1f3a5a';
function holdNote(f, who, ex, up, x0, ns = 1, extra) {
  const S = 1.6, y0 = 2100, top = y0 - 740 * S;
  drawPerson(g, who, { x: x0, y: y0, s: S, shadow: false, bob: Math.sin(f * 0.08) * 2, handR: mix2([132, 440], [230, 230], up), face: { ex, talk: who === HOST ? talk(f) : 0, look: [6, -2], blink: blink(f, who === HOST ? 9 : 2) } });
  if (extra) extra();
  if (up > 0) note(lerp(x0 + 132 * S, x0 + 230 * S + 150, up), lerp(top + 470 * S, top + 200 * S, up), lerp(0.25, 0.6, up) * ns, '১০০', 'টাকা', NOTE, -0.08 + Math.sin(f * 0.06) * 0.03, NINK);
}
function item(kind, x, y, s = 1, a = 1) {
  if (s <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  if (kind === 'rice') { P(g, 'M-60,70 C-72,0 -60,-50 -40,-70 L40,-70 C60,-50 72,0 60,70 Z', '#f6efdc', 5); P(g, 'M-44,-70 L44,-70', null, 9, '#8a6a4e'); txt('চাল', 0, 12, 34, OL); }
  else if (kind === 'dal') { rbox(-52, -62, 104, 132, 14, '#f2b03a', 5); txt('ডাল', 0, 6, 32, OL); }
  else if (kind === 'oil') { box(-38, -40, 76, 112, '#f6d860', 5); box(-16, -72, 32, 32, '#e04a3a', 4); txt('তেল', 0, 18, 28, OL); }
  else if (kind === 'egg') { for (const [p, q] of [[-32, 4], [0, -10], [32, 4]]) circ(g, p, q, 24, '#fffaf0', 4, OL, 30); }
  else if (kind === 'veg') { circ(g, -22, 4, 36, '#e04a3a', 4); P(g, 'M-22,-30 L-14,-46', null, 5, '#3a8a3a'); circ(g, 28, 8, 30, '#6f9a52', 4); }
  else if (kind === 'onion') { P(g, 'M0,-56 C44,-22 52,30 0,52 C-52,30 -44,-22 0,-56 Z', '#c86aa0', 4); P(g, 'M0,-56 L0,-74', null, 4, '#6a8a3a'); }
  g.restore(); g.globalAlpha = 1;
}
const KINDS = ['rice', 'dal', 'oil', 'egg', 'veg', 'onion'];
function bag(x, y, s, n, sag = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  P(g, `M-150,-120 L150,-120 L170,${150 - sag * 30} C100,${175 - sag * 40} -100,${175 - sag * 40} -170,${150 - sag * 30} Z`, '#c9a77a', 6);
  for (let i = 0; i < n; i++) item(KINDS[i % 6], -100 + (i % 3) * 100, -140 - Math.floor(i / 3) * 70, 0.9);
  P(g, 'M-150,-60 L150,-60 L165,150 C100,175 -100,175 -165,150 Z', '#d8b88a', 6); P(g, 'M-90,-60 C-90,-200 90,-200 90,-60', null, 10, '#8a6a4e');
  for (let i = 0; i < 4; i++) P(g, `M-140,${-20 + i * 40} L140,${-20 + i * 40}`, null, 2, 'rgba(120,90,60,.35)'); g.restore(); }
function hmeter(x, y, w, k, label) { rbox(x - w / 2, y - 40, w, 80, 40, '#fffaf0', 5); const c = k > 0.6 ? '#4caf50' : k > 0.35 ? '#f2b03a' : '#e04a3a'; if (k > 0.02) rbox(x - w / 2 + 8, y - 32, (w - 16) * k, 64, 32, c, 0); txt(label, x, y + 80, 40, OL); }
function tag(x, y, s, t, col = '#fffaf0') { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-120,-40 L80,-40 L120,0 L80,40 L-120,40 Z', col, 5); circ(g, 92, 0, 8, '#f6efe6', 3); txt(t, -20, 4, 34, '#a3352c'); g.restore(); }
function upArrow(x, y, s, col = '#e04a3a') { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,-70 L50,-10 L20,-10 L20,60 L-20,60 L-20,-10 L-50,-10 Z', col, 5); g.restore(); }
function card(x, y, w, h, k) { if (k <= 0) return false; g.save(); g.translate(x, y); g.scale(k, k); rbox(-w / 2, -h / 2, w, h, 30, '#fffaf0', 6); return true; }
function clock(x, y, r, a) { circ(g, x, y, r, '#fffaf0', 6); for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; P(g, `M${x + Math.cos(t) * r * 0.8},${y + Math.sin(t) * r * 0.8} L${x + Math.cos(t) * r * 0.9},${y + Math.sin(t) * r * 0.9}`, null, 4); } P(g, `M${x},${y} L${x + Math.cos(a) * r * 0.7},${y + Math.sin(a) * r * 0.7}`, null, 8, '#a3352c'); P(g, `M${x},${y} L${x + Math.cos(a / 12) * r * 0.45},${y + Math.sin(a / 12) * r * 0.45}`, null, 10); circ(g, x, y, 10, OL, 0); }
function cross(x, y, r, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); P(g, `M${-r},${-r} L${r},${r} M${r},${-r} L${-r},${r}`, null, 26, '#e04a3a'); g.restore(); }
function tick(x, y, r, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); P(g, `M${-r},0 L${-r * 0.3},${r * 0.7} L${r},${-r * 0.7}`, null, 26, '#3a9a4a'); g.restore(); }
function hostBG(f) { cityBG(f, { x: 0, y: -100, z: 1.4 }); }

function shTime(f, a) {
  blurOf(() => cityBG(f, { x: 0, y: -100, z: 1.3 }));
  holdNote(f, HOST, 'happy', es(f, 10, 40), 300, 1, () => { const k = pop(f, 50, 8); if (k > 0) { g.save(); g.translate(800, 700); g.scale(k, k); clock(0, 0, 120, -f * 0.35); g.restore(); for (let i = 0; i < 3; i++) { g.globalAlpha = 0.4; P(g, `M${800 + Math.cos(-f * 0.1 + i * 2) * 160},${700 + Math.sin(-f * 0.1 + i * 2) * 160} A160,160 0 0 0 ${800 + Math.cos(-f * 0.1 + i * 2 - 0.9) * 160},${700 + Math.sin(-f * 0.1 + i * 2 - 0.9) * 160}`, null, 8, '#a3352c'); } g.globalAlpha = 1; } });
  chip(f, 60, '⏪ ১০ বছর আগে'); big(f, 4, '১০০ টাকা নিয়ে…', '#2f5a43', 92);
}
function shThen(f, a) {
  insertBG('#fff2d8', '#f0c890');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1050 L${540 + Math.cos(i * 0.52 + f * 0.005) * 1500},${1050 + Math.sin(i * 0.52 + f * 0.005) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.005) * 1500},${1050 + Math.sin(i * 0.52 + 0.1 + f * 0.005) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  const n = Math.min(9, Math.floor(Math.max(0, f - 160) / 8));
  bag(540, 1180, 1.25, n);
  note(540, 650, 0.45, '১০০', 'টাকা', NOTE, -0.05, NINK);
  chip(f, 149, '১০ বছর আগে'); big(f, 215, 'অনেক বেশি জিনিস! 🛍️', '#2f5a43', 84);
}
function shSameNote(f, a) {
  insertBG('#eef4fa', '#c0d4e8');
  note(540, 820 + Math.sin(f * 0.06) * 10, 1.0, '১০০', 'টাকা', NOTE, -0.03, NINK);
  if (f >= 395) hmeter(540, 1250, 720, lerp(1, 0.35, es(f, 400, 455)), 'কেনার ক্ষমতা');
  if (f >= 343 && f < 395) tick(880, 640, 60, pop(f, 345, 6));
  if (f < 343) big(f, 296, 'ভেবে দেখেছ? 🤔', '#2f5a43', 92); else if (f < 395) big(f, 345, 'নোট একই ✓', '#2f5a43', 100); else big(f, 400, 'বদলেছে কেনার ক্ষমতা!', '#c0392b', 80);
}
function shopScene(f, ex, n, sag, dropFrom) {
  bazaarBG(f);
  drawPerson(g, CAST.seller, { x: 880, y: 1990, s: 0.95, flip: true, face: { ex: 'happy', look: [-6, 2], blink: blink(f, 3) } });
  box(380, 1180, 600, 200, '#b07a4a', 6); box(360, 1160, 640, 40, '#8a5a3a', 5);
  bag(620, 1060, 0.75, n, sag);
  if (dropFrom) dropFrom();
  drawPerson(g, CAST.friend1, { x: 250, y: 1990, s: 1.0, handR: [230, 300], face: { ex, look: [6, 0], blink: blink(f, 2) } });
}
function shPast(f, a) {
  const drops = [[577, 'rice'], [595, 'dal'], [611, 'oil'], [631, 'egg'], [643, 'veg'], [655, 'onion']];
  const n = drops.filter(([t]) => f >= t + 10).length;
  shopScene(f, 'happy', n, 0, () => drops.forEach(([t, k]) => { if (f >= t && f < t + 10) item(k, 620, lerp(700, 920, (f - t) / 10), 0.7); }));
  chip(f, 480, 'কয়েক বছর আগে • ১০০ টাকা');
  [[577, 'চাল'], [595, 'ডাল'], [611, 'তেল']].forEach(([t, s], i) => { if (f >= t && f < t + 18) big(f, t, s, '#2f5a43', 100); });
  if (f >= 631) big(f, 631, 'ব্যাগ ভর্তি! 🛍️', '#2f5a43', 92);
}
function shNow(f, a) {
  shopScene(f, f > 770 ? 'worried' : 'calm', f >= 730 ? 1 : 0, es(f, 773, 800), () => { if (f >= 720 && f < 730) item('oil', 620, lerp(700, 920, (f - 720) / 10), 0.7); });
  chip(f, 677, 'আজ • সেই একই ১০০ টাকা');
  if (f >= 773) big(f, 776, 'ব্যাগ প্রায় খালি! 😟', '#c0392b', 84);
}
function shWhy(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => 'worried' }); big(f, 850, 'কেন এমন হয়?', '#c0392b', 100); }
function shWord(f, a) {
  insertBG('#fff2d8', '#f0c890');
  const k = es(f, 892, 1010); P(g, `M160,1400 C400,${1380 - k * 100} 600,${1300 - k * 300} ${lerp(200, 920, k)},${lerp(1390, 700, k)}`, null, 14, '#e04a3a'); upArrow(lerp(200, 920, k), lerp(1390, 700, k) - 40, 0.9);
  if (card(540, 1000, 820, 220, pop(f, 892, 8))) { txt('মুদ্রাস্ফীতি', 0, 6, 110, '#c0392b'); g.restore(); }
  if (card(540, 1290, 600, 150, pop(f, 953, 8))) { txt('Inflation', 0, 4, 80, '#2f5a43', 'center', 'bold', 'Georgia'); g.restore(); }
  chip(f, 892, 'এর নাম');
}
function shPrices(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  if (f < 1128) {
    [['rice', 230, 50, 80], ['oil', 540, 120, 190], ['egg', 850, 30, 50]].forEach(([k, x, p0, p1], i) => { item(k, x, 1120, 2.2); const v = Math.round(lerp(p0, p1, es(f, 1035 + i * 6, 1110))); tag(x - 10, 800, 1.3, bn(v) + ' টাকা'); if (f > 1040) upArrow(x + 130, 700 - Math.abs(Math.sin(f * 0.15 + i)) * 14, 0.55); });
    chip(f, 1021, 'উদাহরণ • দাম বাড়ছে'); big(f, 1030, 'দাম ক্রমাগত বাড়ে ↑', '#c0392b', 84);
  } else {
    note(540, 700, 0.55, '১০০', 'টাকা', NOTE, -0.03, NINK);
    const keep = f < 1160 ? 6 : f < 1190 ? 4 : 2;
    box(140, 1260, 800, 30, '#8a5a3a', 5);
    for (let i = 0; i < 6; i++) item(KINDS[i], 210 + i * 132, 1180, 1.0, i < keep ? 1 : 0.18);
    big(f, 1140, 'একই টাকায় কম জিনিস', '#c0392b', 80);
  }
}
function shTwist(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'surprised', push: [1240, 1280] }); big(f, 1242, 'আসল চমক! ⚡', '#c0392b', 104); }
function shPocket(f, a) {
  insertBG('#eef4fa', '#c0d4e8');
  const sh = f < 1414 ? 1 : lerp(1, 0.55, es(f, 1420, 1475));
  note(540, 960 - (1 - sh) * 60, 0.75 * sh, '১০০', 'টাকা', NOTE, -0.06, NINK);
  rbox(230, 1000, 620, 360, 40, '#8a5a3a', 6); rbox(250, 1020, 580, 120, 30, '#a06a40', 4); circ(g, 540, 1150, 18, '#e0aa3e', 4);
  if (f < 1414) { const hk = es(f, 1320, 1350) - es(f, 1385, 1405); P(g, `M1200,900 L${lerp(1200, 820, hk)},${lerp(900, 930, hk)}`, null, 60, '#b9825a'); circ(g, lerp(1200, 800, hk), lerp(900, 930, hk), 44, '#b9825a', 5); cross(760, 920, 110, pop(f, 1380, 6)); if (f >= 1380) big(f, 1382, 'চুরি হচ্ছে না ❌', '#c0392b', 84); else chip(f, 1303, 'মুদ্রাস্ফীতি'); }
  else { hmeter(540, 1500 - 100, 720, lerp(1, 0.35, es(f, 1420, 1475)), ''); big(f, 1416, 'ক্রয়ক্ষমতা কমছে ↓', '#c0392b', 88); }
}
function shStill(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  note(540, 760, 0.7, '১০০', 'টাকা', NOTE, -0.03, NINK); tick(850, 620, 50, pop(f, 1525, 6));
  if (f >= 1595) { const keep = f < 1630 ? 6 : f < 1660 ? 4 : 2; box(140, 1300, 800, 30, '#8a5a3a', 5); for (let i = 0; i < 6; i++) item(KINDS[i], 210 + i * 132, 1220, 1.0, i < keep ? 1 : 0.18); }
  chip(f, 1495, 'অর্থাৎ'); if (f < 1595) big(f, 1521, '১০০ টাকা ঠিকই আছে ✓', '#2f5a43', 80); else big(f, 1600, 'আগের মতো কেনা যায় না', '#c0392b', 78);
}
function shWhyPrice(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => 'serious' }); big(f, 1708, 'দাম বাড়ে কেন?', '#c0392b', 100); chip(f, 1781, 'অনেক কারণ'); }
function shReasons(f, a) {
  insertBG('#f6f0e6', '#d8c8b0');
  const all = f >= 2046 ? 1 + 0.03 * Math.sin(f * 0.3) : 1;
  [[1839, 290, 820, 'উৎপাদন খরচ ↑', 0], [1888, 790, 820, 'জ্বালানির দাম ↑', 1], [1936, 290, 1250, 'সরবরাহ কমে ↓', 2], [1990, 790, 1250, 'চাহিদা বাড়ে ↑', 3]].forEach(([t, x, y, s, i]) => {
    if (!card(x, y, 440, 390, pop(f, t, 8) * all)) return;
    if (i === 0) { box(-130, -40, 260, 140, '#c8b8a8', 5); P(g, 'M-130,-40 L-130,-110 L-60,-60 L-60,-110 L10,-60 L10,-40', '#c8b8a8', 5); box(60, -150, 40, 110, '#9a8a7a', 5); gear(-40, 40, 34, f * 0.08); }
    else if (i === 1) { rbox(-80, -140, 130, 250, 16, '#e04a3a', 5); box(-55, -110, 80, 60, '#fffaf0', 4); P(g, 'M50,-80 C120,-80 120,40 90,80', null, 10); circ(g, -15, 30, 26, '#f6d860', 4); }
    else if (i === 2) { box(-160, -60, 200, 130, '#3a6a9a', 5); box(40, -20, 110, 90, '#5a8aba', 5); circ(g, -110, 80, 28, '#3a3a3a', 5); circ(g, 100, 80, 28, '#3a3a3a', 5); box(-130, -100, 60, 40, '#d8b88a', 4); }
    else { for (let j = 0; j < 5; j++) { const hx = -140 + j * 70; circ(g, hx, -20 - (j % 2) * 30, 30, ['#b07a52', '#9c6a46', '#d8a074', '#8f5b3a', '#c08a5e'][j], 4); P(g, `M${hx - 34},${80 - (j % 2) * 30} C${hx - 34},${20 - (j % 2) * 30} ${hx + 34},${20 - (j % 2) * 30} ${hx + 34},${80 - (j % 2) * 30}`, ['#e04a3a', '#3a6a9a', '#6f9a52', '#f2b03a', '#c86aa0'][j], 4); } }
    txt(s, 0, 150, 42, '#a3352c'); g.restore();
  });
  if (f >= 2046) big(f, 2048, 'সবই দায়ী হতে পারে', '#c0392b', 84); else chip(f, 1839, 'কারণগুলো');
}
function shBigQ(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'serious', lid: 0.2, push: [2113, 2180] }); big(f, 2120, 'সবচেয়ে গুরুত্বপূর্ণ প্রশ্ন!', '#c0392b', 76); }
function shSaving(f, a) {
  insertBG('#eef4fa', '#c0d4e8');
  const lvl = es(f, 2200, 2320);
  g.save(); g.beginPath(); g.rect(320, 700, 440, 700); g.clip(); for (let i = 0; i < 40 * lvl; i++) circ(g, 360 + (i % 6) * 72, 1360 - Math.floor(i / 6) * 30, 36, '#d6dbe0', 4, OL, 14); g.restore();
  rbox(300, 700, 480, 700, 60, 'rgba(220,240,255,.35)', 7); box(340, 650, 400, 60, '#8a6a4e', 6); txt('জমানো টাকা', 540, 1480, 44, OL);
  for (let i = 0; i < 3; i++) { const t = ((f - 2195 + i * 10) % 30) / 30; if (f < 2300) coin(540, lerp(420, 700, t), 30, f * 0.3); }
  if (f >= 2253) { const k = pop(f, 2256, 8); g.save(); g.translate(880, 800); g.scale(k, k); txt('?', 0, 0, 220, '#c0392b'); g.restore(); big(f, 2256, 'সম্পদ কি বাড়ছে? 🤔', '#2f5a43', 84); } else big(f, 2198, 'টাকা জমিয়ে রাখো…', '#2f5a43', 84);
}
function shNotAlways(f, a) {
  hostShot(f, a, hostBG, { close: true, ex: () => 'serious' });
  const k = pop(f, 2340, 6); if (k > 0) { g.save(); g.translate(540, 520); g.rotate(-0.12); const z = k * (1 + Math.max(0, 1 - (f - 2340) / 6) * 0.5); g.scale(z, z); rbox(-300, -80, 600, 160, 22, 'rgba(255,250,240,.94)', 12, '#c0392b'); txt('সবসময় নয়!', 0, 6, 100, '#c0392b'); g.restore(); }
}
function shRace(f, a) {
  insertBG('#fbf6ec', '#e8d8c0');
  rbox(110, 600, 860, 860, 30, '#fffaf0', 6); P(g, 'M180,660 L180,1380 L920,1380', null, 6);
  const k = es(f, 2400, 2490), xe = lerp(180, 900, k);
  const ys = x => 1340 - (x - 180) / 720 * 220, yp = x => 1340 - ((x - 180) / 720) ** 1.8 * 600;
  if (f >= 2502) { g.globalAlpha = 0.25 * es(f, 2502, 2530); g.beginPath(); g.moveTo(180, 1340); for (let x = 180; x <= 900; x += 20) g.lineTo(x, yp(x)); for (let x = 900; x >= 180; x -= 20) g.lineTo(x, ys(x)); g.fillStyle = '#e04a3a'; g.fill(); g.globalAlpha = 1; }
  for (const [fn, col] of [[ys, '#3a9a4a'], [yp, '#e04a3a']]) { g.beginPath(); g.moveTo(180, 1340); for (let x = 180; x <= xe; x += 10) g.lineTo(x, fn(x)); g.lineWidth = 14; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); }
  if (k > 0.95) { txt('দাম ↑', 820, yp(900) + 10, 46, '#c0392b'); txt('জমানো টাকা', 760, ys(900) + 60, 42, '#2f7a3a'); }
  txt('সময় →', 820, 1420, 36, OL);
  chip(f, 2393, 'জমানো টাকা বনাম দাম'); if (f >= 2502) big(f, 2505, 'প্রকৃত ক্রয়ক্ষমতা ↓', '#c0392b', 84); else big(f, 2440, 'দাম বাড়ে দ্রুত!', '#c0392b', 88);
}
function shRemember(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.01) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.01) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  if (card(540, 820, 800, 360, pop(f, 2625, 8))) { for (let i = 0; i < 5; i++) note(-220 + i * 12, 20 - i * 14, 0.4, '১০০', 'টাকা', NOTE, -0.05, NINK); txt('কত টাকা আছে?', 150, 10, 44, '#5a4a3a'); g.restore(); cross(330, 820, 110, pop(f, 2690, 6)); }
  if (card(540, 1250, 800, 360, pop(f, 2731, 8))) { bag(-220, 60, 0.55, 9); txt('কতটা কিনতে পারছ?', 120, 10, 42, '#2f5a43'); g.restore(); tick(330, 1210, 80, pop(f, 2819, 6)); }
  if (f < 2625) big(f, 2595, 'মনে রেখো…', '#2f5a43', 96); else if (f < 2819) big(f, 2690, 'আসল কথা নয়', '#c0392b', 88, 41); else big(f, 2820, 'সেটাই আসল! ✅', '#2f5a43', 100);
}
function shEnd(f, a) {
  blurOf(() => cityBG(f, { x: 0, y: -100, z: 1.3 }, 'eve'));
  const fade = es(f, 2999, 3050);
  holdNote(f, HOST, f > 2999 ? 'serious' : 'happy', es(f, 2856, 2880), 300, 1 - fade * 0.3, () => { g.save(); g.translate(800, 680); clock(0, 0, 110, f * (f > 2957 ? 0.4 : 0.05)); g.restore(); });
  if (f >= 2999) hmeter(380, 660, 420, lerp(1, 0.4, fade), '');
  if (f < 2957) big(f, 2878, 'সংখ্যা একই: ১০০', '#2f5a43', 88); else if (f < 2999) big(f, 2960, 'কিন্তু সময়ের সঙ্গে…', '#2f5a43', 84); else big(f, 3001, 'কেনার ক্ষমতা বদলায়!', '#c0392b', 84);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['host', 'friend1', 'seller'].forEach((k, i) => { const x = 180 + i * 360, y = 1300; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shTime, tone: 'day', shift: 0 }, { a: 149, fn: shThen, tone: 'past', shift: 0 }, { a: 280, fn: shSameNote, tone: 'day', shift: 0 }, { a: 477, fn: shPast, tone: 'past', shift: 0 },
  { a: 677, fn: shNow, tone: 'day', shift: 0 }, { a: 837, fn: shWhy, tone: 'day', shift: 0 }, { a: 892, fn: shWord, tone: 'warm', shift: 0 }, { a: 1021, fn: shPrices, tone: 'warm', shift: 0 },
  { a: 1240, fn: shTwist, tone: 'day', shift: 0 }, { a: 1303, fn: shPocket, tone: 'day', shift: 0 }, { a: 1495, fn: shStill, tone: 'warm', shift: 0 }, { a: 1706, fn: shWhyPrice, tone: 'day', shift: 0 },
  { a: 1839, fn: shReasons, tone: 'warm', shift: 0 }, { a: 2113, fn: shBigQ, tone: 'day', shift: 0 }, { a: 2195, fn: shSaving, tone: 'day', shift: 0 }, { a: 2338, fn: shNotAlways, tone: 'day', shift: 0 },
  { a: 2393, fn: shRace, tone: 'warm', shift: 0 }, { a: 2592, fn: shRemember, tone: 'warm', shift: 0 }, { a: 2851, fn: shEnd, tone: 'day', shift: 0 },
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
  const end = es(f, 3057, 3065) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
