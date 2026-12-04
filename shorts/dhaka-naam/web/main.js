import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 3212;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0, 88], [99, 174], [184, 207], [218, 326], [336, 365], [373, 411], [430, 439], [448, 484], [498, 580], [590, 712], [724, 908], [919, 1002], [1014, 1090], [1106, 1127], [1137, 1166], [1179, 1335], [1345, 1394], [1405, 1452], [1462, 1536], [1548, 1613], [1623, 1826], [1837, 1967], [1980, 2033], [2043, 2130], [2139, 2243], [2257, 2320], [2332, 2415], [2429, 2585], [2595, 2689], [2698, 2792], [2803, 2860], [2871, 2976], [2987, 3008], [3019, 3051], [3060, 3088], [3097, 3123], [3133, 3203]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('ঢাকার নাম কেন ঢাকা?', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('ইতিহাস • জনশ্রুতি', 540, 172);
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
// ---------- Dhaka-name scenes (appended to _head.js to make main.js) ----------
const talkSpk = (f, ranges) => ranges.some(([a, b]) => f >= a && f <= b) ? talk(f) : 0;
const FRIEND_LINES = [[0, 180]];
function cityBG(f, cam, mode = 'day') {
  L(cam, 0.25, () => { g.fillStyle = grad(0, -400, 0, 1300, mode === 'eve' ? ['#f2b48c', '#fbdcc0', '#fff2e2'] : ['#a8d0ec', '#e8f2f6', '#fff8ec']); g.fillRect(-600, -600, 2300, 2400); });
  L(cam, 0.5, () => { for (let i = 0; i < 9; i++) { const x = -500 + i * 250, h = 700 + rnd(i + 3) * 500; box(x, 1350 - h, 220, h + 300, ['#d8d4e0', '#e8d4c8', '#c8d8e0', '#f0e0c8'][i % 4], 4); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) box(x + 24 + c * 66, 1390 - h + r * 90, 40, 52, '#cfe6f4', 2); } });
  L(cam, 1, () => { g.fillStyle = '#c9c4b8'; g.fillRect(-700, 1500, 2500, 900); P(g, 'M-700,1500 L1800,1500', null, 6); g.fillStyle = '#e8dcc4'; g.fillRect(-700, 1500, 2500, 70); });
}
function teaStall(x, y) { box(x, y - 380, 380, 380, '#c98a5a', 5); P(g, `M${x - 30},${y - 380} L${x + 410},${y - 380} L${x + 380},${y - 460} L${x},${y - 460} Z`, '#2f8a5a', 5); box(x + 40, y - 300, 300, 50, '#2f5a43', 4); txt('চা', x + 190, y - 275, 40, '#fff6e6'); for (let i = 0; i < 4; i++) { g.globalAlpha = 0.75; box(x + 50 + i * 75, y - 150, 40, 60, '#f6efd8', 0); g.globalAlpha = 1; box(x + 50 + i * 75, y - 150, 40, 60, null, 3); } }
function riverBG(f, cam) {
  L(cam, 0.2, () => { g.fillStyle = grad(0, -300, 0, 1200, ['#bfe0f0', '#fdf4e2']); g.fillRect(-600, -600, 2300, 2400); circ(g, 820, 400, 80, '#fff6c8', 0); });
  L(cam, 0.6, () => { for (let i = 0; i < 6; i++) circ(g, -100 + i * 260, 1050, 150, '#9cc47a', 0); });
  L(cam, 1, () => { g.fillStyle = '#d8c49a'; g.fillRect(-600, 1080, 2300, 300); for (const [x, s] of [[150, 1], [520, 0.85], [860, 1.1]]) { g.save(); g.translate(x, 1240); g.scale(s, s); box(-130, -170, 260, 170, '#c9a57a', 5); P(g, 'M-170,-160 L0,-300 L170,-160 Z', '#b08a4a', 5); box(-30, -110, 60, 110, '#6a4a32', 4); g.restore(); }
    water(1360, f); boat(300, 1560, 0.8, f, 1); boat(800, 1640, 0.6, f, 0); });
}
function parchment() { g.fillStyle = '#f3e6c8'; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 40; i++) { g.globalAlpha = 0.08; circ(g, rnd(i) * W, rnd(i + 2) * H, 60 + rnd(i + 5) * 120, '#c9a77a', 0); } g.globalAlpha = 1; box(40, 330, 1000, 1320, null, 6, '#8a6a4e'); }
function riverLine(pts, w = 40) { g.lineCap = 'round'; g.strokeStyle = '#6fb0d0'; g.lineWidth = w + 14; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.strokeStyle = '#9fd4ea'; g.lineWidth = w; g.stroke(); }
function gate(x, y, s, label) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-320,0 L-320,-560 L320,-560 L320,0 L160,0 L160,-300 C160,-440 -160,-440 -160,-300 L-160,0 Z', '#f0c8b8', 6); for (const sx of [-1, 1]) { box(sx * 340 - 40, -700, 80, 700, '#e8b8a4', 5); P(g, `M${sx * 340 - 50},-700 C${sx * 340 - 50},-780 ${sx * 340 + 50},-780 ${sx * 340 + 50},-700 Z`, '#f6dcd0', 5); } P(g, 'M-120,-560 C-120,-700 120,-700 120,-560 Z', '#f6dcd0', 5); box(-250, -540, 500, 110, '#2f5a43', 5); txt(label, 0, -485, 64, '#fbf3dc'); g.restore(); }
function temple(x, y, s, label, k = 1) { g.save(); g.translate(x, y); g.scale(s, s * k); box(-220, -260, 440, 260, '#f2d2b0', 5); P(g, 'M-150,-260 C-150,-480 -40,-620 0,-660 C40,-620 150,-480 150,-260 Z', '#e8a878', 5); for (let i = 1; i < 5; i++) P(g, `M${-150 + i * 8},${-260 - i * 70} L${150 - i * 8},${-260 - i * 70}`, null, 3, 'rgba(60,44,38,.35)'); circ(g, 0, -680, 16, '#e0aa3e', 4); P(g, 'M-60,0 L-60,-150 C-60,-200 60,-200 60,-150 L60,0', '#8a5a3a', 5); g.restore(); if (label && k > 0.98) { rbox(x - 190, y + 20, 380, 90, 18, '#2f5a43', 5); txt(label, x, y + 66, 54, '#fbf3dc'); } }
function dhakDrum(x, y, s, f, hit) { g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 5; i++) P(g, `M${-60 + i * 30},-120 C${-70 + i * 30},-190 ${-40 + i * 30},-230 ${-30 + i * 30},-260`, null, 5, '#f8f4ea'); P(g, 'M-110,-120 C-140,-20 -140,80 -110,180 L110,180 C140,80 140,-20 110,-120 Z', '#c0392b', 6); P(g, 'M-110,-120 L110,-120 M-110,180 L110,180', null, 10, '#e0aa3e'); P(g, 'M-120,-40 L120,40 M-120,40 L120,-40', null, 3, 'rgba(255,240,200,.6)'); if (hit) { g.globalAlpha = 0.6; for (let r = 1; r < 4; r++) { g.beginPath(); g.arc(0, 30, 150 + r * 40 + hit * 30, -0.5, 0.5); g.strokeStyle = '#3a2c26'; g.lineWidth = 5; g.stroke(); } g.globalAlpha = 1; } g.restore(); }
function palash(x, y, s, f, i0 = 0) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,0 C-10,-120 10,-220 0,-320 M0,-200 L-90,-300 M0,-240 L80,-340', null, 26); P(g, 'M0,0 C-10,-120 10,-220 0,-320 M0,-200 L-90,-300 M0,-240 L80,-340', null, 16, '#7a5236'); for (let k = 0; k < 16; k++) { const a = rnd(k + i0) * Math.PI * 2, r = 60 + rnd(k + 3 + i0) * 110; g.save(); g.translate(Math.cos(a) * r, -330 + Math.sin(a) * r * 0.6); g.rotate(a); P(g, 'M0,0 C10,-26 30,-30 36,-14 C24,-8 12,-2 0,0 Z', '#f06a2a', 3); g.restore(); } g.restore(); }
function tower(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-90,0 L-60,-420 L60,-420 L90,0 Z', '#c9a57a', 6); box(-100, -480, 200, 60, '#b08a4a', 5); P(g, 'M-110,-480 L0,-560 L110,-480 Z', '#a85a3a', 5); box(-30, -380, 60, 70, '#3a2c26', 4); for (let i = 0; i < 4; i++) box(-96 + i * 50, -500, 24, 22, '#b08a4a', 3); g.restore(); }

function shHook(f, a) {
  cityBG(f, { x: 0, y: -150, z: 1 });
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    teaStall(620, 1500);
    drawPerson(g, CAST.friend1, { x: 260, y: 1930, s: 1.05, bob: Math.sin(f * 0.08) * 2, handR: f > 30 && f < 175 ? [200, 160 + Math.sin(f * 0.3) * 20] : null, tilt: 0.05 * Math.sin(f * 0.05), face: { ex: f > 100 ? 'surprised' : 'neutral', talk: talkSpk(f, FRIEND_LINES), look: [6, -2], blink: blink(f, 2) } });
    drawPerson(g, HOST, { x: 780, y: 1930, s: 1.05, bob: Math.sin(f * 0.07 + 1) * 2, face: { ex: 'calm', look: [-6, 0], blink: blink(f, 9) } });
  });
  const k = pop(f, 105, 10);
  if (k > 0) { g.save(); g.translate(330, 820); g.scale(k, k); for (const [cx, cy, r] of [[-60, 330, 18], [-30, 280, 26]]) circ(g, cx, cy, r, '#fff', 5); P(g, 'M-260,0 C-300,-140 -120,-240 0,-210 C120,-260 300,-150 270,-10 C320,90 210,200 70,180 C-30,230 -200,210 -230,120 C-310,100 -310,20 -260,0 Z', '#ffffff', 6);
    g.save(); g.beginPath(); g.rect(-230, -170, 470, 320); g.clip(); for (let i = 0; i < 6; i++) box(-200 + i * 70, -20 - (i % 3) * 50, 56, 160 + (i % 3) * 50, ['#d8d4e0', '#e8d4c8', '#c8d8e0'][i % 3], 3);
    const dr = es(f, 125, 160); P(g, `M-240,${lerp(-300, -140, dr)} C-120,${lerp(-300, -100, dr)} 120,${lerp(-300, -160, dr)} 250,${lerp(-300, -120, dr)} L250,${lerp(-300, 160, dr)} L-240,${lerp(-300, 160, dr)} Z`, 'rgba(250,246,236,.95)', 4); g.restore(); g.restore(); }
  big(f, 140, 'ঢাকা = ঢেকে রাখা? 🤔', '#2f5a43', 72);
}
function shNo(f, a) {
  cityBG(f, { x: 120, y: -50, z: 1.35 });
  L({ x: 120, y: -50, z: 1.35 }, 1, () => {
    drawPerson(g, CAST.friend1, { x: 220, y: 1930, s: 1.05, face: { ex: 'neutral', look: [6, 0], blink: blink(f, 2) } });
    const laugh = f < 215;
    drawPerson(g, HOST, { x: 720, y: 1930, s: 1.05, bob: laugh ? Math.abs(Math.sin(f * 0.6)) * -6 : Math.sin(f * 0.07) * 2, tilt: laugh ? Math.sin(f * 0.6) * 0.05 : 0, handL: f > 230 ? [-230, 220 + Math.sin(f * 0.25) * 30] : null, face: { ex: laugh ? 'happy' : 'calm', talk: talk(f), look: [-6, 0], blink: blink(f, 9) } });
  });
  big(f, 228, 'একাধিক গল্প', '#2f5a43', 96, 140); big(f, 372, 'নিশ্চিত নয়!', '#c0392b', 96);
}
function shRewind(f, a) {
  riverBG(f, { x: 0, y: 0, z: 1.05 });
  const r = 1 - seg(f, 470, 497); if (r > 0) { for (let i = 0; i < 10; i++) { g.globalAlpha = (0.25 + 0.2 * rnd(f + i)) * r; g.fillStyle = '#fff'; g.fillRect(-100, rnd(f * 1.3 + i) * H, W + 200, 6 + rnd(i + f) * 22); } g.globalAlpha = r * 0.9; P(g, 'M180,620 L120,660 L180,700 Z M240,620 L180,660 L240,700 Z', '#fff6e6', 5); g.globalAlpha = 1; }
}
function shVillage(f, a) { riverBG(f, { x: lerp(-40, 40, seg(f, a, a + 92)), y: 0, z: 1.05 }); chip(f, 500, 'মুঘল আমলের আগে'); }
function shMove(f, a) {
  parchment();
  riverLine([[120, 600], [300, 760], [520, 900], [700, 1100], [820, 1350], [900, 1600]], 46);
  riverLine([[980, 400], [880, 700], [800, 1000], [700, 1100]], 30);
  const R = [260, 640], D = [780, 1280];
  circ(g, R[0], R[1], 18, '#8a6a4e', 4); txt('রাজমহল', R[0], R[1] - 50, 48, OL); circ(g, D[0], D[1], 22, '#c0392b', 5); txt('ঢাকা', D[0] + 90, D[1], 54, OL);
  const k = es(f, 730, 900); g.setLineDash([14, 14]); g.lineWidth = 6; g.strokeStyle = '#8a6a4e'; g.beginPath();
  for (let i = 0; i <= 40 * k; i++) { const u = i / 40, x = lerp(R[0], D[0], u) + Math.sin(u * Math.PI) * -120, y = lerp(R[1], D[1], u); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  const bx = lerp(R[0], D[0], k) + Math.sin(k * Math.PI) * -120, by = lerp(R[1], D[1], k);
  boat(bx, by + 30, 0.42, f, 2); if (f > 724) drawPerson(g, CAST.subahdar, { x: bx + 10, y: by + 10, s: 0.2, noLegs: true, shadow: false, face: { ex: 'calm' } });
  if (k > 0.98) for (let i = 0; i < 5; i++) sparkle(D[0] + Math.cos(i * 1.3) * 80, D[1] + Math.sin(i * 1.3) * 60, 20);
  big(f, 598, '১৬১০', '#c0392b', 120, 120); chip(f, 724, 'সুবাদার ইসলাম খান');
}
function shGate(f, a) {
  L({ x: 0, y: 0, z: 1 + seg(f, a, a + 95) * 0.05 }, 1, () => { g.fillStyle = grad(0, 0, 0, 1300, ['#bfe0f0', '#fdf4e2']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#e8d4b0'; g.fillRect(-300, 1500, 1700, 900); P(g, 'M-300,1500 L1400,1500', null, 6); gate(540, 1500, 1.15, 'জাহাঙ্গীরনগর');
    drawPerson(g, CAST.subahdar, { x: 540, y: 1880, s: 0.9, bob: Math.sin(f * 0.06) * 2, handR: [150, 200], face: { ex: 'happy', blink: blink(f, 3) } }); });
  big(f, 958, 'জাহাঙ্গীরনগর', '#2f5a43', 100);
}
function shWhere(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: () => 'surprised' }); big(f, 1016, '?', '#c0392b', 160); }
function shStory1(f, a) {
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1300, ['#f6d8b4', '#fdf2e0']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#c9a77a'; g.fillRect(-300, 1500, 1700, 900); P(g, 'M-300,1500 L1400,1500', null, 6);
    const tk = es(f, 1345, 1385); if (tk > 0) temple(740, 1500, 0.95, null, tk);
    P(g, 'M380,1500 C420,1440 560,1440 600,1500 Z', '#9a7a5a', 5);
    const gl = es(f, 1240, 1300); if (gl > 0 && tk < 0.5) { g.globalAlpha = gl * (1 - tk * 2); const gr = g.createRadialGradient(490, 1460, 10, 490, 1460, 260); gr.addColorStop(0, 'rgba(255,240,170,.95)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(200, 1150, 600, 500); for (let i = 0; i < 6; i++) P(g, `M490,1460 L${490 + Math.cos(-0.4 - i * 0.45) * 260},${1460 + Math.sin(-0.4 - i * 0.45) * 260}`, null, 6, 'rgba(255,230,140,.8)'); g.globalAlpha = 1; }
    drawPerson(g, CAST.raja, { x: 230, y: 1880, s: 1.0, bob: Math.sin(f * 0.06) * 2, handR: f < 1240 ? [160, 420 + Math.sin(f * 0.4) * 30] : [200, 250], tilt: f < 1240 ? 0.15 : 0, face: { ex: f > 1245 ? 'surprised' : 'neutral', look: [6, 6], blink: blink(f, 3) } });
  });
  chip(f, 1106, 'গল্প ১ • জনশ্রুতি'); big(f, 1137, 'ঢাকেশ্বরী মন্দির', '#a3352c', 92);
}
function shTemple(f, a) {
  L({ x: 0, y: -150, z: 1 + seg(f, a, a + 140) * 0.05 }, 1, () => { g.fillStyle = grad(0, 0, 0, 1300, ['#f6d8b4', '#fdf2e0']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#c9a77a'; g.fillRect(-300, 1500, 1700, 900); P(g, 'M-300,1500 L1400,1500', null, 6); temple(540, 1460, 1.2, 'ঢাকেশ্বরী'); });
  big(f, 1462, 'ঢাকেশ্বরী → ঢাকা', '#a3352c', 92);
}
function shDrum(f, a) {
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1300, ['#bfe0f0', '#fdf4e2']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#d8c49a'; g.fillRect(-300, 1500, 1700, 900); P(g, 'M-300,1500 L1400,1500', null, 6);
    [[260, 1.0, 0], [800, 0.8, 1]].forEach(([x, s, i]) => { const hit = Math.max(0, Math.sin(f * 0.5 + i)); drawPerson(g, CAST.dhaki, { x, y: 1900 - i * 120, s, bob: -hit * 6, handR: [250, 200 - hit * 90], handL: [70, 260 - (1 - hit) * 70], over: 'L', face: { ex: 'happy', blink: blink(f, 4 + i) } }); dhakDrum(x + 150 * s, 1900 - i * 120 - 740 * s + 330 * s, 0.85 * s, f, hit); });
  });
  chip(f, 1548, 'গল্প ২ • কথিত আছে'); big(f, 1550, 'ঢাক 🥁', '#a3352c', 110);
}
function shRings(f, a) {
  parchment();
  riverLine([[100, 1500], [400, 1460], [700, 1520], [1000, 1480]], 50); txt('বুড়িগঙ্গা', 540, 1580, 44, '#2f5a8a');
  const pts = [[300, 800], [700, 760], [820, 1150], [420, 1250], [540, 1000]];
  pts.forEach(([x, y], i) => { circ(g, x, y, 16, '#c0392b', 4); for (let r = 0; r < 3; r++) { const t = ((f * 0.02 + r / 3 + i * 0.1) % 1); g.globalAlpha = 1 - t; circ(g, x, y, 20 + t * 220, null, 4, '#c0392b'); } g.globalAlpha = 1; });
  const k = es(f, 1880, 1960);
  if (k > 0) { g.setLineDash([18, 12]); g.lineWidth = 8; g.strokeStyle = '#2f5a43'; g.beginPath(); const poly = [[150, 640], [900, 560], [1000, 1180], [700, 1420], [220, 1380], [120, 900]]; const n = poly.length, upto = k * n; for (let i = 0; i <= Math.floor(upto); i++) { const p = poly[i % n]; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } const fr = upto - Math.floor(upto); if (fr > 0) { const p0 = poly[Math.floor(upto) % n], p1 = poly[(Math.floor(upto) + 1) % n]; g.lineTo(lerp(p0[0], p1[0], fr), lerp(p0[1], p1[1], fr)); } g.stroke(); g.setLineDash([]); }
  big(f, 1850, 'শব্দ যত দূর, শহর তত দূর', '#2f5a43', 64);
}
function shTrees(f, a) {
  L({ x: lerp(-40, 40, seg(f, a, a + 276)), y: -150, z: 1.02 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1300, ['#bfe0f0', '#fff4e2']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#b8d48a'; g.fillRect(-300, 1450, 1700, 900); P(g, 'M-300,1450 L1400,1450', null, 6);
    [[120, 1500, 0.9], [420, 1430, 0.7], [700, 1520, 1.0], [980, 1440, 0.75], [300, 1650, 1.15], [860, 1700, 1.2]].forEach(([x, y, s], i) => palash(x, y, s, f, i * 7));
    for (let i = 0; i < 16; i++) { const x = (rnd(i) * 1200 + Math.sin(f * 0.03 + i) * 40) % 1100, y = ((rnd(i + 5) * 1400 + f * 3) % 1400) + 400; g.save(); g.translate(x, y); g.rotate(f * 0.05 + i); P(g, 'M0,0 C10,-26 30,-30 36,-14 C24,-8 12,-2 0,0 Z', '#f06a2a', 3); g.restore(); }
  });
  chip(f, 1980, 'গল্প ৩ • ধারণা'); big(f, 1995, 'ঢাক গাছ 🌳', '#a3352c', 110);
}
function shNoProof(f, a) {
  if (f < 2330) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, ex: () => 'serious', lid: 0.25 }); return; }
  insertBG('#f6ecd8', '#d8c0a0');
  ['🛕 মন্দির', '🥁 ঢাকের শব্দ', '🌳 ঢাক গাছ'].forEach((t, i) => { g.save(); g.translate(540, 700 + i * 300); g.rotate((i - 1) * 0.04); rbox(-340, -100, 680, 200, 24, '#fffaf0', 6); txt(t, 0, 4, 66, OL); g.restore(); });
  const k = pop(f, 2350, 6); if (k > 0) { g.save(); g.translate(540, 1000); g.rotate(-0.18); g.scale(k * (1 + Math.max(0, 1 - (f - 2350) / 6) * 0.5), k * (1 + Math.max(0, 1 - (f - 2350) / 6) * 0.5)); rbox(-320, -90, 640, 180, 22, 'rgba(255,250,240,.9)', 12, '#c0392b'); txt('প্রমাণিত নয়', 0, 6, 104, '#c0392b'); g.restore(); }
}
function shScroll(f, a) {
  if (f < 2595) {
    insertBG('#f4e8d0', '#c8a880');
    g.save(); g.translate(540, 1000); P(g, 'M-380,-420 L380,-420 L380,420 L-380,420 Z', '#f6e6c0', 6); circ(g, -380, 0, 30, '#c9a57a', 5, OL, 440); circ(g, 380, 0, 30, '#c9a57a', 5, OL, 440);
    for (let i = 0; i < 10; i++) P(g, `M-320,${-330 + i * 70} L${i % 3 === 2 ? 120 : 320},${-330 + i * 70}`, null, 4, 'rgba(60,40,30,.35)');
    const k = es(f, 2520, 2545); if (k > 0) { g.globalAlpha = k; rbox(-150, -60, 300, 110, 20, '#ffe08a', 0); g.globalAlpha = 1; txt('ঢাক্কা', 0, -4, 80, '#a3352c'); }
    g.restore(); chip(f, 2429, 'রাজতরঙ্গিণী • কলহন');
  } else {
    L({ x: 0, y: -150, z: 1 }, 1, () => { g.fillStyle = grad(0, 0, 0, 1300, ['#bfe0f0', '#fdf4e2']); g.fillRect(-300, -300, 1700, 2600); P(g, 'M-300,1500 C200,1150 800,1150 1400,1500 L1400,2400 L-300,2400 Z', '#b8d48a', 6); tower(540, 1260, 1.2); drawPerson(g, CAST.dhaki, { x: 540, y: 1290 - 520, s: 0.25, noLegs: true, shadow: false, face: { ex: 'neutral' } }); });
    big(f, 2600, 'ঢাক্কা = প্রহরী চৌকি?', '#2f5a43', 76);
  }
}
function shTimeline(f, a) {
  insertBG('#f6ecd8', '#d8c0a0');
  P(g, 'M100,1000 L980,1000', null, 10); [[200, '১০০০'], [620, '১৬১০'], [900, '২০২৬']].forEach(([x, t]) => { P(g, `M${x},970 L${x},1030`, null, 8); txt(t, x, 1090, 50, OL); });
  const mx = lerp(620, 260, es(f, 2720, 2780)); P(g, `M${mx - 30},900 L${mx + 30},900 L${mx},960 Z`, '#c0392b', 5); rbox(mx - 110, 780, 220, 100, 18, '#fffaf0', 5); txt('ঢাকা', mx, 832, 54, '#c0392b');
  big(f, 2740, '১৬১০-এর আগেও?', '#c0392b', 96);
}
function skyline(f) { g.fillStyle = grad(0, 0, 0, 1300, ['#a8d0ec', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600); for (let i = 0; i < 10; i++) { const x = -60 + i * 120, h = 500 + rnd(i + 11) * 600; box(x, 1450 - h, 110, h, ['#d8d4e0', '#e8d4c8', '#c8d8e0', '#f0e0c8'][i % 4], 4); for (let r = 0; r < 10; r++) box(x + 18, 1480 - h + r * 60, 26, 34, '#cfe6f4', 2); for (let r = 0; r < 10; r++) box(x + 64, 1480 - h + r * 60, 26, 34, '#cfe6f4', 2); } g.fillStyle = '#9a9a96'; g.fillRect(-300, 1450, 1700, 900); P(g, 'M-300,1450 L1400,1450', null, 6); for (let i = 0; i < 8; i++) { const x = ((i * 190 + f * (i % 2 ? 6 : -5)) % 1500 + 1500) % 1500 - 200, y = 1520 + (i % 3) * 90; rbox(x, y, i % 3 ? 120 : 220, 60, 14, ['#e04a3a', '#2f8a5a', '#e8c050', '#3f6a8a'][i % 4], 4); } }
function shToday(f, a) { L({ x: 0, y: -150, z: 1 + seg(f, a, a + 67) * 0.04 }, 1, () => skyline(f)); big(f, 2805, 'কোটি মানুষের শহর', '#2f5a43', 88); }
function shCovered(f, a) {
  L({ x: 0, y: -150, z: 1.02 }, 1, () => { skyline(f); const k = es(f, 2900, 2960); const y0 = lerp(-900, 520, k);
    P(g, `M-200,${y0} C200,${y0 - 80} 800,${y0 + 40} 1300,${y0 - 30} L1300,${y0 + 1100} C800,${y0 + 1180} 300,${y0 + 1060} -200,${y0 + 1120} Z`, 'rgba(250,246,236,.93)', 6);
    for (let i = 1; i < 7; i++) P(g, `M${-200 + i * 220},${y0} C${-180 + i * 220},${y0 + 400} ${-230 + i * 220},${y0 + 700} ${-200 + i * 220},${y0 + 1100}`, null, 3, 'rgba(160,140,110,.5)'); });
  big(f, 2950, 'রহস্যে ঢাকা!', '#c0392b', 110);
}
function shPoll(f, a) {
  cityBG(f, { x: 0, y: -150, z: 1 });
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    drawPerson(g, CAST.friend1, { x: 260, y: 2000, s: 1.0, face: { ex: 'happy', look: [6, -4], blink: blink(f, 2) } });
    drawPerson(g, HOST, { x: 800, y: 2000, s: 1.0, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), look: [-4, -4], blink: blink(f, 9) } });
  });
  [[3019, '🛕 ঢাকেশ্বরী মন্দির'], [3060, '🥁 ঢাকের শব্দ'], [3097, '🌳 ঢাক গাছ']].forEach(([t, s], i) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(540, 560 + i * 170); g.scale(k, k); rbox(-330, -66, 660, 132, 24, '#fffaf0', 6); txt(s, 0, 2, 56, OL); g.restore(); } });
  big(f, 3135, '💬 কমেন্টে লিখুন', '#2f5a43', 70);
}
function shCast() {
  g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  ['host', 'friend1', 'subahdar', 'raja', 'dhaki'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); });
}

const SHOTS = [
  { a: 0, fn: shHook, tone: 'day', shift: 0 }, { a: 184, fn: shNo, tone: 'day', shift: 0 }, { a: 424, fn: shRewind, tone: 'past' }, { a: 498, fn: shVillage, tone: 'past' },
  { a: 590, fn: shMove, tone: 'past', shift: 0 }, { a: 919, fn: shGate, tone: 'past', shift: -150 }, { a: 1014, fn: shWhere, tone: 'day', shift: 0 },
  { a: 1106, fn: shStory1, tone: 'past', shift: 0 }, { a: 1405, fn: shTemple, tone: 'past', shift: 0 }, { a: 1548, fn: shDrum, tone: 'past', shift: 0 }, { a: 1837, fn: shRings, tone: 'past', shift: 0 },
  { a: 1980, fn: shTrees, tone: 'past', shift: 0 }, { a: 2257, fn: shNoProof, tone: 'day', shift: 0 }, { a: 2429, fn: shScroll, tone: 'past', shift: 0 }, { a: 2698, fn: shTimeline, tone: 'warm', shift: 0 },
  { a: 2803, fn: shToday, tone: 'day', shift: 0 }, { a: 2871, fn: shCovered, tone: 'day', shift: 0 }, { a: 2987, fn: shPoll, tone: 'day', shift: 0 },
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
  const end = es(f, 3203, 3211) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
