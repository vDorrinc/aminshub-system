import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 4243;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0, 101], [119, 136], [153, 211], [226, 247], [260, 336], [353, 420], [429, 458], [475, 504], [518, 567], [590, 736], [754, 826], [840, 855], [866, 954], [966, 1021], [1031, 1164], [1178, 1216], [1227, 1315], [1329, 1340], [1350, 1458], [1472, 1488], [1502, 1611], [1624, 1731], [1742, 1837], [1852, 1957], [1970, 2019], [2034, 2181], [2193, 2250], [2264, 2430], [2443, 2482], [2491, 2546], [2566, 2612], [2627, 2734], [2745, 2869], [2880, 2909], [2917, 2981], [2990, 3079], [3092, 3123], [3131, 3160], [3173, 3299], [3314, 3348], [3358, 3443], [3457, 3555], [3566, 3620], [3635, 3711], [3723, 3804], [3813, 3864], [3878, 3943], [3954, 4112], [4127, 4146], [4158, 4200], [4209, 4239]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('ফুচকা ও চটপটির গল্প', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('খাবার • ইতিহাস', 540, 172);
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
// ---------- Fuchka & Chotpoti scenes ----------
function puri(x, y, r, cracked = 0) { g.save(); g.translate(x, y); circ(g, 0, 0, r, '#e8b45a', 4); g.globalAlpha = 0.5; circ(g, -r * 0.3, -r * 0.35, r * 0.35, '#fff2c8', 0); g.globalAlpha = 1; P(g, `M${-r * 0.6},${r * 0.3} q${r * 0.3},${r * 0.2} ${r * 0.6},0`, null, 2.5, 'rgba(120,70,30,.5)'); if (cracked) { circ(g, 0, -r * 0.55, r * 0.45 * cracked, '#6a3a1e', 3, OL, r * 0.22 * cracked); } g.restore(); }
function plate(x, y, s, n = 7, f = 0) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, 260, '#dfe6ea', 6, OL, 80); circ(g, 0, -6, 220, '#eef3f6', 3, OL, 62); const pts = [[-130, -30], [-50, -46], [40, -46], [120, -30], [-90, 20], [0, 16], [90, 20]]; pts.slice(0, n).forEach(([px, py], i) => puri(px, py - 40 + Math.sin(f * 0.08 + i) * 2, 52)); g.restore(); }
function bowl(x, y, s, fill = 0, top = 0, f = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-260,-10 C-250,190 250,190 260,-10 Z', '#f2f2ee', 6); P(g, 'M-200,60 C-120,110 120,110 200,60', null, 4, '#c0392b');
  circ(g, 0, -10, 260, '#e8e8e2', 0, OL, 72);
  g.save(); g.beginPath(); g.ellipse(0, -10, 252, 66, 0, 0, 7); g.clip();
  if (fill > 0) { const lvl = lerp(56, -70, fill); g.fillStyle = '#d8a050'; g.fillRect(-260, lvl, 520, 200); for (let i = 0; i < 34 * fill; i++) circ(g, -220 + rnd(i) * 440, lvl + 14 + rnd(i + 3) * 50, 13, ['#f2d080', '#e8c070', '#c86aa0', '#f0f0e8', '#3a8a3a', '#d84a2a'][i % 6], 2); }
  if (top > 0) for (let i = 0; i < 30 * top; i++) { const px = -210 + rnd(i + 50) * 420, py = -60 + rnd(i + 60) * 60; i % 2 ? circ(g, px, py, 9, '#f8f0c8', 2) : circ(g, px, py, 11, '#f6e4a0', 2, OL, 7); }
  g.restore(); circ(g, 0, -10, 260, null, 6, OL, 72); g.restore(); }
function cart(x, y, s, label, f) { g.save(); g.translate(x, y); g.scale(s, s); box(-300, -320, 600, 300, '#d8a04a', 6); box(-300, -340, 600, 40, '#9a5a2a', 5); P(g, 'M-340,-560 L340,-560 L300,-480 L-300,-480 Z', '#e04a3a', 6); for (let k = -300; k < 300; k += 80) P(g, `M${k},-556 L${k - 6},-484`, null, 14, '#fff6e6'); P(g, 'M-290,-480 L-290,-340 M290,-480 L290,-340', null, 10); rbox(-200, -290, 400, 90, 16, '#2f5a43', 5); txt(label, 0, -245, 60, '#fbf3dc'); circ(g, -220, 20, 60, '#3a3a3a', 6); circ(g, 220, 20, 60, '#3a3a3a', 6); circ(g, -220, 20, 20, '#a8a8a8', 3); circ(g, 220, 20, 20, '#a8a8a8', 3); for (let i = 0; i < 9; i++) puri(-240 + (i % 5) * 60, -380 - Math.floor(i / 5) * 46, 26); g.restore(); }
function potato(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-60,-10 C-70,-50 -10,-60 30,-46 C80,-36 80,20 40,36 C0,50 -60,40 -60,-10 Z', '#c8955a', 4); for (const [a, b] of [[-20, -20], [20, 0], [-30, 16]]) circ(g, a, b, 4, '#8a5a2a', 0); g.restore(); }
function sack(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-80,80 C-100,0 -80,-70 -40,-90 L40,-90 C80,-70 100,0 80,80 Z', '#c9a77a', 5); P(g, 'M-44,-90 L44,-90', null, 8, '#8a6a4e'); g.restore(); }
function pot(x, y, s, col, f) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-160,-120 C-220,0 -180,140 0,150 C180,140 220,0 160,-120 Z', '#c0703a', 6); circ(g, 0, -120, 160, col, 5, OL, 36); for (let i = 0; i < 4; i++) { const t = (f * 0.02 + i / 4) % 1; g.globalAlpha = 0.5 * (1 - t); circ(g, -60 + i * 40, -140 - t * 40, 10, '#fff', 0); } g.globalAlpha = 1; g.restore(); }
function southAsia(hi) { parchment(); P(g, 'M260,520 C360,460 600,470 760,520 C860,560 900,640 880,720 C980,760 1000,860 960,940 C900,1040 820,1080 760,1200 C700,1320 640,1460 560,1520 C500,1440 440,1300 380,1200 C300,1080 200,980 180,860 C160,740 180,600 260,520 Z', '#e8d8b0', 5);
  if (hi === 'magadh') { g.globalAlpha = 0.5; circ(g, 720, 820, 110, '#e0aa3e', 0, OL, 70); g.globalAlpha = 1; circ(g, 720, 820, 110, null, 5, '#c0392b', 70); txt('মগধ', 720, 820, 52, '#a3352c'); }
  circ(g, 860, 880, 14, '#c0392b', 4); txt('বাংলা', 880, 930, 40, OL); }

function shPlate(f, a) { insertBG('#fff2d8', '#f0c890'); for (let i = 0; i < 10; i++) { g.globalAlpha = 0.14; P(g, `M540,1000 L${540 + Math.cos(i * 0.63) * 1500},${1000 + Math.sin(i * 0.63) * 1500} L${540 + Math.cos(i * 0.63 + 0.12) * 1500},${1000 + Math.sin(i * 0.63 + 0.12) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1; plate(540, 1120, 1.5 + seg(f, a, a + 118) * 0.1, 7, f); for (let i = 0; i < 6; i++) sparkle(280 + i * 100, 840 + (i % 2) * 70, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 20, 'শুরু কোথায়?', '#c0392b', 100); }
function shDrool(f, a) {
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { cart(720, 1700, 0.95, 'ফুচকা', f); drawPerson(g, CAST.fuchkawala, { x: 760, y: 1480, s: 0.7, noLegs: true, shadow: false, face: { ex: 'happy', blink: blink(f, 3) } }); cart(720, 1700, 0.95, 'ফুচকা', f);
    drawPerson(g, CAST.friend1, { x: 260, y: 1960, s: 1.1, bob: Math.sin(f * 0.1) * 3, face: { ex: f > 150 ? 'happy' : 'surprised', talk: 0, look: [6, 2], blink: blink(f, 2) } });
    if (f > 160) { const d = ((f - 160) % 40) / 40; circ(g, 290, 1960 - 1.1 * 740 + 85 + d * 60, 8, '#9fd4ea', 3, OL, 12); } });
  big(f, 119, 'ফুচকা!', '#c0392b', 130);
}
function shNames(f, a) {
  southAsia();
  [[360, 'পানিপুরি', 420, 640], [396, 'গোলগাপ্পা', 560, 760], [440, 'পুচকা', 760, 1000], [455, 'ফুচকা', 860, 1180]].forEach(([t, s, x, y]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, y); g.scale(k, k); rbox(-140, -50, 280, 100, 22, '#fffaf0', 5); txt(s, 0, 4, 52, '#a3352c'); g.restore(); } });
  plate(540, 1580, 0.45, 7, f);
}
function shAskQ(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { hand: true, ex: () => 'surprised' }); big(f, 518, 'জন্ম কোথায়?', '#c0392b', 100); }
function shSearch(f, a) {
  if (f < 754) { southAsia(); const k = seg(f, a, 754), x = 300 + Math.sin(k * 6) * 260 + k * 200, y = 700 + k * 600; circ(g, x, y, 110, 'rgba(255,255,255,.25)', 10, '#3a2c26'); P(g, `M${x + 78},${y + 78} L${x + 170},${y + 170}`, null, 26); chip(f, 595, 'দক্ষিণ এশিয়া'); }
  else { insertBG('#f6ecd8', '#d8c0a0'); for (let i = 0; i < 5; i++) { const k = pop(f, 756 + i * 8, 8); if (k > 0) { g.save(); g.translate(260 + (i % 3) * 280, 800 + Math.floor(i / 3) * 360); g.rotate((i - 2) * 0.1); g.scale(k, k); P(g, 'M-110,-140 L110,-140 L110,140 L-110,140 Z', '#f6e6c0', 5); circ(g, -110, 0, 18, '#c9a57a', 4, OL, 150); circ(g, 110, 0, 18, '#c9a57a', 4, OL, 150); for (let j = 0; j < 6; j++) P(g, `M-80,${-100 + j * 40} L80,${-100 + j * 40}`, null, 3, 'rgba(60,40,30,.35)'); g.restore(); } } big(f, 760, 'নানা গল্প', '#2f5a43', 96); }
}
function shMagadh(f, a) { southAsia(f > 862 ? 'magadh' : null); chip(f, 840, 'গল্প ১ • কেউ বলেন'); big(f, 900, 'পূর্বসূরি?', '#a3352c', 96); }
function shStorybook(f, a) {
  insertBG('#f4e8d0', '#c8a880');
  box(90, 480, 900, 1100, '#7a3a2e', 8); box(120, 510, 840, 1040, '#f8eed8', 4);
  g.save(); g.beginPath(); g.rect(120, 510, 840, 1040); g.clip();
  g.fillStyle = '#f2dcb8'; g.fillRect(120, 510, 840, 1040); g.fillStyle = '#c9a57a'; g.fillRect(120, 1250, 840, 300);
  box(560, 1180, 260, 120, '#8a5a3a', 5); for (let i = 0; i < 3; i++) { const t = (f * 0.02 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - t); circ(g, 640 + i * 40, 1160 - t * 140, 18 + t * 20, '#fff', 0); } g.globalAlpha = 1;
  circ(g, 690, 1180, 90, '#3a3a3a', 5, OL, 24);
  drawPerson(g, CAST.cook, { x: 380, y: 1640, s: 0.85, handR: [210, 260 + Math.sin(f * 0.3) * 20], face: { ex: 'happy', look: [6, 4], blink: blink(f, 4) } });
  for (let i = 0; i < 5; i++) puri(620 + (i % 3) * 50, 1150 - Math.floor(i / 3) * 40 - Math.abs(Math.sin(f * 0.2 + i)) * 20, 22);
  g.restore();
  chip(f, 966, 'জনপ্রিয় গল্প • মহাভারত'); big(f, 1040, 'দ্রৌপদীর পানিপুরি?', '#a3352c', 80);
}
function shNoProof(f, a) {
  hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { close: true, ex: () => 'serious', lid: 0.25 });
  const k = pop(f, 1240, 6); if (k > 0) { g.save(); g.translate(540, 520); g.rotate(-0.15); g.scale(k * (1 + Math.max(0, 1 - (f - 1240) / 6) * 0.5), k * (1 + Math.max(0, 1 - (f - 1240) / 6) * 0.5)); rbox(-280, -80, 560, 160, 22, 'rgba(255,250,240,.92)', 12, '#c0392b'); txt('প্রমাণ নেই', 0, 6, 100, '#c0392b'); g.restore(); }
}
function shPotato(f, a) {
  L({ x: 0, y: 0, z: 1 }, 1, () => { g.fillStyle = grad(0, 0, 0, 1100, ['#c8dce8', '#f4ead8']); g.fillRect(-300, -300, 1700, 2600); water(1100, f, '#88b4c8'); ship(lerp(1400, 640, es(f, a, a + 60)), 1180, 0.85, f);
    g.fillStyle = '#d8c49a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
    for (let i = 0; i < 3; i++) sack(160 + i * 170, 1480, 0.9);
    for (let i = 0; i < 7; i++) { const k = pop(f, 1395 + i * 6, 8); if (k > 0) potato(130 + (i % 4) * 120 + Math.floor(i / 4) * 60, 1640 + Math.floor(i / 4) * 80, k); } });
  chip(f, 1350, 'ইউরোপীয় বণিক'); big(f, 1470, 'আলু এল বহু পরে 🥔', '#a3352c', 80);
}
function shUnknown(f, a) { insertBG('#fff2d8', '#f0c890'); puri(540, 1060, 220); txt('?', 540, 1060, 260, '#7a4a1e', 'center', '800', '"Baloo Da 2"'); big(f, 1530, 'জন্মস্থান: অজানা', '#c0392b', 96); }
function shSpread(f, a) {
  southAsia();
  const pts = [[420, 640, '#3aa05a'], [380, 1000, '#e08a3a'], [560, 1300, '#d8b040'], [860, 880, '#a0522d'], [700, 820, '#c04060']];
  pts.forEach(([x, y, c], i) => { const k = es(f, 1630 + i * 20, 1680 + i * 20); P(g, `M640,900 L${lerp(640, x, k)},${lerp(900, y, k)}`, null, 6, '#8a6a4e'); if (k > 0.95) { circ(g, x, y, 34 + Math.sin(f * 0.2 + i) * 3, c, 5); } });
  big(f, 1745, 'অঞ্চল বদলায়, স্বাদ বদলায়', '#2f5a43', 66);
}
function shBangla(f, a) {
  if (f >= 1966) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { hand: true, ex: () => 'happy' }); big(f, 1975, 'বিশেষত্ব কী?', '#2f5a43', 96); return; }
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.fuchkawala, { x: 540, y: 1480, s: 0.8, noLegs: true, shadow: false, handR: [150, 280 + Math.sin(f * 0.3) * 20], face: { ex: 'happy', blink: blink(f, 3) } }); cart(540, 1760, 1.05, 'ফুচকা • পুচকা', f); });
  big(f, 1880, 'ফুচকা / পুচকা', '#a3352c', 100);
}
function shBuild(f, a) {
  insertBG('#fff2d8', '#f0c890');
  const crack = es(f, 2034, 2046); puri(540, 1100, 260, crack);
  const items = [[2085, '#f2d080', 'আলু'], [2105, '#e8c070', 'ছোলা'], [2125, '#c86aa0', 'পেঁয়াজ'], [2145, '#3a9a3a', 'কাঁচামরিচ'], [2170, '#c0582a', 'মসলা']];
  items.forEach(([t, c, s], i) => { const k = seg(f, t, t + 12); if (k > 0) { const y = lerp(300, 950, k * k); for (let j = 0; j < 4; j++) circ(g, 500 + j * 26 - 40 + (i % 2) * 10, Math.min(y + j * 8, 960), 16, c, 3); } const p = pop(f, t, 6); if (p > 0 && f < t + 26) { g.save(); g.translate(260 + (i % 3) * 280, 520 + Math.floor(i / 3) * 110); g.scale(p, p); rbox(-110, -40, 220, 80, 18, '#fffaf0', 4); txt(s, 0, 4, 44, OL); g.restore(); } });
  if (f >= 2190) { const k = es(f, 2190, 2220); P(g, `M760,${640} L${lerp(760, 600, k)},${lerp(640, 960, k)}`, null, 26, '#7a4a1e'); P(g, `M760,640 L${lerp(760, 600, k)},${lerp(640, 960, k)}`, null, 16, '#a86a2a'); pot(820, 560, 0.6, '#8a5a2a', f); }
  big(f, 2193, 'টক তেঁতুলের পানি!', '#7a4a1e', 84);
}
function shMint(f, a) {
  if (f < 2443) { insertBG('#f0f8ec', '#b8d8b0'); pot(540, 1150, 1.4, '#5aaa5a', f); for (let i = 0; i < 6; i++) { g.save(); g.translate(300 + i * 90, 820 + Math.sin(f * 0.05 + i) * 20); g.rotate(i); P(g, 'M0,0 C20,-30 50,-30 60,0 C50,20 20,20 0,0 Z', '#3a9a3a', 3); g.restore(); } chip(f, 2264, 'উত্তর ভারত'); big(f, 2330, 'পুদিনার ঝাল পানি', '#2f7a3a', 84); return; }
  insertBG('#fff6e4', '#e8c8a4'); pot(300, 1150, 0.9, '#8a5a2a', f); pot(780, 1150, 0.9, '#5aaa5a', f); txt('তেঁতুল', 300, 1400, 52, OL); txt('পুদিনা', 780, 1400, 52, OL); P(g, 'M540,820 L540,1450', null, 6, 'rgba(60,44,38,.4)');
  big(f, 2491, 'একই খাবার, স্বাদ আলাদা!', '#a3352c', 70);
}
function shChotCart(f, a) {
  if (f < 2622) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { hand: true, ex: () => 'happy' }); big(f, 2566, 'চটপটি', '#a3352c', 120); return; }
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.fuchkawala, { x: 540, y: 1480, s: 0.8, noLegs: true, shadow: false, handR: [150, 280 + Math.sin(f * 0.3) * 20], face: { ex: 'happy', blink: blink(f, 3) } }); cart(540, 1760, 1.05, 'চটপটি', f); bowl(540, 1330, 0.35, 0.8, 0.6, f); });
  chip(f, 2630, 'উৎপত্তি অজানা'); big(f, 2750, 'শহুরে স্ট্রিট ফুড', '#2f5a43', 86);
}
function shBowl(f, a) {
  insertBG('#fff2d8', '#f0c890');
  const items = [[2880, 'মটর'], [2925, 'আলু'], [2945, 'পেঁয়াজ'], [2965, 'কাঁচামরিচ'], [2995, 'ধনেপাতা'], [3020, 'মসলা'], [3045, 'তেঁতুল']];
  const fill = es(f, 2880, 3070), top = es(f, 3092, 3160);
  bowl(540, 1180, 1.6, fill, top, f);
  items.forEach(([t, s], i) => { const p = pop(f, t, 6); if (p > 0 && f < t + 26) { g.save(); g.translate(260 + (i % 3) * 280, 560 + Math.floor(i / 3) * 110); g.scale(p, p); rbox(-110, -40, 220, 80, 18, '#fffaf0', 4); txt(s, 0, 4, 44, OL); g.restore(); } });
  if (f >= 3131) for (let i = 0; i < 6; i++) { const k = seg(f, 3131 + i * 3, 3145 + i * 3); if (k > 0 && k < 1) puri(380 + i * 60, lerp(500, 1120, k * k), 26, 1); }
  if (f >= 3092 && f < 3131) big(f, 3092, 'ডিম কুচি 🥚', '#a3352c', 84, 39);
  if (f >= 3131 && f < 3173) big(f, 3131, 'ভাঙা ফুচকা!', '#a3352c', 84, 42);
  if (f >= 3173) { for (let i = 0; i < 8; i++) sparkle(240 + i * 85, 900 + (i % 2) * 80, 24 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 3175, 'অসাধারণ স্বাদ ✨', '#a3352c', 92); }
}
function shPals(f, a) {
  if (f < 3457) { insertBG('#fff2d8', '#f0c890'); plate(330, 1150, 0.75, 7, f); bowl(760, 1160, 0.85, 1, 1, f); P(g, `M420,${1350 + Math.sin(f * 0.1) * 6} C500,1440 600,1440 680,1350`, null, 8, '#c0392b'); big(f, 3360, 'সঙ্গী 🤝', '#a3352c', 110); return; }
  const place = f < 3500 ? 0 : f < 3530 ? 1 : 2;
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    if (place === 0) { cityBG(f, { x: 0, y: 0, z: 1 }); box(160, 700, 760, 600, '#f2e2c8', 5); box(260, 640, 560, 90, '#2f5a43', 5); txt('স্কুল', 540, 685, 54, '#fbf3dc'); box(420, 1000, 240, 300, '#8a6a4e', 5); }
    else if (place === 1) { g.fillStyle = grad(0, 0, 0, 1300, ['#bfe0f0', '#f4fae8']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#a8d48a'; g.fillRect(-300, 1350, 1700, 1000); for (let i = 0; i < 4; i++) { P(g, `M${100 + i * 280},1350 L${100 + i * 280},1100`, null, 24, '#7a5236'); circ(g, 100 + i * 280, 1040, 120, '#7fb060', 4); } }
    else cityBG(f, { x: 0, y: 0, z: 1 }, 'eve');
    drawPerson(g, place === 0 ? CAST.student : CAST.friend1, { x: 280, y: 1950, s: 1.0, handR: [120, 300], face: { ex: 'happy', blink: blink(f, 2) } });
    drawPerson(g, CAST.girl2, { x: 800, y: 1950, s: 0.95, handL: [-120, 300], face: { ex: 'happy', blink: blink(f, 5) } });
    plate(400, 1950 - 740 + 300, 0.3, 5, f); bowl(690, 1950 - 740 * 0.95 + 300 * 0.95, 0.25, 1, 1, f);
  });
  chip(f, 3457, ['স্কুল-কলেজের সামনে', 'পার্কে', 'রাস্তার মোড়ে'][place]);
}
function shAdda(f, a) {
  if (f < 3720) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { ex: () => 'happy' }); big(f, 3650, 'শুধু খাবার নয়', '#2f5a43', 96); return; }
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { cart(540, 1600, 0.8, 'ফুচকা', f);
    [[CAST.friend1, 200, 0], [CAST.girl2, 470, 1], [CAST.student, 700, 2], [HOST, 900, 3]].forEach(([c, x, i]) => drawPerson(g, c, { x, y: 1980, s: i === 2 ? 0.75 : 0.9, bob: -Math.abs(Math.sin(f * 0.35 + i)) * 6, tilt: Math.sin(f * 0.3 + i) * 0.04, face: { ex: 'happy', blink: blink(f, i + 2) } })); });
  big(f, 3725, 'আড্ডা • ঘোরাঘুরি • স্মৃতি', '#a3352c', 66);
}
function shCulture(f, a) {
  if (f < 3950) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { close: true, ex: () => 'calm' }); return; }
  insertBG('#fff2d8', '#f0c890'); for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1060 L${540 + Math.cos(i * 0.52 + f * 0.004) * 1500},${1060 + Math.sin(i * 0.52 + f * 0.004) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.004) * 1500},${1060 + Math.sin(i * 0.52 + 0.1 + f * 0.004) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  puri(540, 1060, 140 + es(f, 3950, 4100) * 80); big(f, 3990, 'ছোট্ট পুরি, বড় গল্প', '#a3352c', 88);
}
function shPoll(f, a) {
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.friend1, { x: 260, y: 2000, s: 1.0, face: { ex: 'happy', look: [6, -4], blink: blink(f, 2) } }); drawPerson(g, HOST, { x: 800, y: 2000, s: 1.0, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), look: [-4, -4], blink: blink(f, 9) } }); });
  [[4158, 'ফুচকা', 300, 0], [4180, 'চটপটি', 780, 1]].forEach(([t, s, x, i]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, 760); g.scale(k, k); rbox(-200, -170, 400, 340, 30, '#fffaf0', 6); if (i === 0) plate(0, -30, 0.45, 7, f); else bowl(0, -10, 0.5, 1, 1, f); txt(s, 0, 120, 60, '#a3352c'); g.restore(); } });
  if (f >= 4170 && f < 4210) txt('বনাম', 540, 760, 56, OL);
  big(f, 4209, '💬 কমেন্টে জানাও', '#2f5a43', 76);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['host', 'friend1', 'fuchkawala', 'student', 'girl2', 'cook'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shPlate, tone: 'warm', shift: 0 }, { a: 119, fn: shDrool, tone: 'day', shift: 0 }, { a: 226, fn: shNames, tone: 'warm', shift: 0 }, { a: 475, fn: shAskQ, tone: 'day', shift: 0 },
  { a: 589, fn: shSearch, tone: 'warm', shift: 0 }, { a: 840, fn: shMagadh, tone: 'past', shift: 0 }, { a: 966, fn: shStorybook, tone: 'past', shift: 0 }, { a: 1178, fn: shNoProof, tone: 'day', shift: 0 },
  { a: 1329, fn: shPotato, tone: 'past', shift: 0 }, { a: 1502, fn: shUnknown, tone: 'warm', shift: 0 }, { a: 1624, fn: shSpread, tone: 'warm', shift: 0 }, { a: 1852, fn: shBangla, tone: 'day', shift: 0 },
  { a: 2034, fn: shBuild, tone: 'warm', shift: 0 }, { a: 2264, fn: shMint, tone: 'warm', shift: 0 }, { a: 2566, fn: shChotCart, tone: 'day', shift: 0 }, { a: 2880, fn: shBowl, tone: 'warm', shift: 0 },
  { a: 3314, fn: shPals, tone: 'day', shift: 0 }, { a: 3635, fn: shAdda, tone: 'day', shift: 0 }, { a: 3878, fn: shCulture, tone: 'warm', shift: 0 }, { a: 4127, fn: shPoll, tone: 'day', shift: 0 },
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
  const end = es(f, 4234, 4242) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
