// Ferar Ticket — Episode 3 "ফেরার টিকিট". 1920x1080, 30 fps, frame-based and deterministic.
import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, drawHead, CAST } from './rig.js';
import { TALK, N, NN, MAP } from './talk.js';
let NF = 0;

const W = 1920, H = 1080;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = '"Ador", Kalpurush, "Nirmala UI", sans-serif', HAND = 'Kalpurush, "Nirmala UI", sans-serif';
const BN = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

const talkOf = (who, f) => (TALK[who] || []).some(([a, b]) => NF >= a && NF <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(NF * 1.05)) * (0.65 + 0.35 * Math.sin(NF * 0.37 + 1)) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f, a, d = 8) => { const k = seg(f, a, a + d); return k <= 0 ? 0 : k + Math.sin(k * Math.PI) * 0.3; };
const walk = (f, sp = 0.3) => { const w = NF * sp; return { liftL: Math.max(0, Math.sin(w)) * 26, liftR: Math.max(0, -Math.sin(w)) * 26, bob: -Math.abs(Math.cos(w)) * 6 }; };

function txt(s, x, y, size, col, align = 'center', font = FONT, weight = 'bold') { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5, st = OL) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw, st); }
function rbox(x, y, w, h, r, fill, lw = 5, st = OL) { P(g, `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`, fill, lw, st); }
function radial(c1, c2, x = 960, y = 540) { const gr = g.createRadialGradient(x, y, 80, x, y, 1200); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(-300, -300, W + 600, H + 600); }
function glow(x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,230,160,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
function blurOf(px, fn) { g.save(); g.filter = `blur(${px}px)`; fn(); g.restore(); g.filter = 'none'; }
function sparkle(x, y, r, a = 1, col = '#ffe9a8') { if (r <= 0) return; g.globalAlpha = a; P(g, `M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z`, col, 3); g.globalAlpha = 1; }
const hw = (x, y, s, h, flip) => [x + s * h[0] * (flip ? -1 : 1), y - 740 * s + s * h[1]];

// ---------- people ----------
const TK = { shawonOld: 'shawon', shawonT: 'shawon', mituS: 'mitu', mituH: 'mitu', maOld: 'ma' };
function who(f, c, x, y, s, o = {}) {
  const face = Object.assign({ talk: talkOf(TK[c] || c, f), blink: blink(NF, c.length * 3 + x % 7) }, o.face || {});
  drawPerson(g, CAST[c], Object.assign({ x, y, s, bob: Math.sin(NF * 0.06 + x) * 2 }, o, { face }));
}
function tear(x, y, k, s = 1) { if (k <= 0) return; const yy = y + (k % 1) * 60 * s; g.globalAlpha = 1 - (k % 1) * 0.6; P(g, `M${x},${yy - 12 * s} C${x + 7 * s},${yy} ${x + 7 * s},${yy + 8 * s} ${x},${yy + 8 * s} C${x - 7 * s},${yy + 8 * s} ${x - 7 * s},${yy} ${x},${yy - 12 * s} Z`, '#9fd4f0', 2.5); g.globalAlpha = 1; }

// ---------- props ----------
function radio(x, y, s = 1, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  if (o.glow) glow(0, 0, 260, '#ffe6a0', o.glow * 0.8);
  P(g, 'M-50,-78 L-40,-150', null, 6); circ(g, -40, -152, 6, '#c9c4b6', 3);
  P(g, 'M-70,-74 C-70,-110 70,-110 70,-74', null, 9); P(g, 'M-70,-74 C-70,-110 70,-110 70,-74', null, 4, '#8a2a22');
  rbox(-120, -76, 240, 150, 26, o.col || '#d8433a', 6);
  rbox(-120, -76, 240, 26, 14, o.col2 || '#b8342c', 0);
  if (o.back) { // back view with battery door
    rbox(-80, -40, 160, 90, 10, o.col2 || '#c23a32', 4);
    const op = o.open || 0;
    if (op > 0) { rbox(-74, -34, 148, 78, 8, '#3a2c26', 0); for (let i = 0; i < 3; i++) rbox(-64 + i * 46, -26, 38, 62, 8, '#c9c4b6', 3); }
    if (o.note > 0) { g.save(); g.translate(0, -10 - o.note * 120); g.rotate(-0.15 * o.note); rbox(-50, -22, 100, 44, 4, '#fbf6e6', 3); P(g, 'M-50,0 L50,0', null, 1.5, 'rgba(60,40,30,.4)'); g.restore(); }
    if (op > 0) { g.save(); g.translate(-80 - op * 30, 5); g.scale(1 - op * 0.75, 1); rbox(0, -45, 160, 90, 10, o.col2 || '#c23a32', 4); g.restore(); }
  } else {
    circ(g, -50, 6, 46, '#3a2c26', 5); for (let i = 0; i < 5; i++) circ(g, -50, 6, 8 + i * 8, null, 2, '#6a5a50');
    rbox(16, -30, 86, 34, 8, o.lit ? '#ffe9a0' : '#f3ead2', 4); P(g, `M${24 + ((o.dial || 0) % 1) * 70},-28 L${24 + ((o.dial || 0) % 1) * 70},2`, null, 3, '#c0392b');
    circ(g, 36, 40, 15, '#e6dcc0', 4); circ(g, 82, 40, 15, '#e6dcc0', 4);
  }
  g.restore();
}
function note(x, y, s, lines, k = 1, rot = 0, col = '#24407a') {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  P(g, 'M-300,-170 L300,-170 L300,170 L-300,170 Z', '#fbf6e6', 5);
  for (let i = 0; i < 6; i++) P(g, `M-270,${-110 + i * 52} L270,${-110 + i * 52}`, null, 2, 'rgba(90,120,170,.25)');
  P(g, 'M-230,-170 L-230,170', null, 2, 'rgba(200,80,80,.35)');
  const all = lines.join(''); let shown = Math.floor(all.length * k), y0 = -(lines.length - 1) * 34;
  for (const ln of lines) { const t = ln.slice(0, Math.max(0, shown)); shown -= ln.length; if (t) { g.fillStyle = col; g.font = `48px ${HAND}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, -205, y0); } y0 += 68; }
  g.restore();
}
function bag(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-30,-60 C-30,-100 30,-100 30,-60', null, 8); rbox(-70, -60, 140, 110, 16, '#5a6a4a', 5); P(g, 'M-70,-20 L70,-20', null, 3); g.restore(); }
function bangles(x, y, s = 1, sh = 0) { g.save(); g.translate(x, y); g.scale(s, s); for (const dx of [-22, 22]) { g.lineWidth = 16; g.strokeStyle = OL; g.beginPath(); g.ellipse(dx, 0, 34, 34, 0, 0, 7); g.stroke(); g.lineWidth = 10; g.strokeStyle = '#e8b830'; g.stroke(); } if (sh > 0) { sparkle(-40, -30, 16 * sh); sparkle(46, -24, 12 * sh); } g.restore(); }
function phone(x, y, s = 1, screen = '#20304a') { g.save(); g.translate(x, y); g.scale(s, s); rbox(-44, -84, 88, 168, 14, '#1f1f24', 5); rbox(-36, -70, 72, 132, 6, screen, 0); g.restore(); }
function plane(x, y, s, flip = 1) {
  g.save(); g.translate(x, y); g.scale(s * flip, s);
  P(g, 'M-260,0 C-200,-40 200,-44 260,-10 C280,0 280,14 250,20 C180,34 -200,34 -250,18 Z', '#f4f6fa', 5);
  P(g, 'M-40,4 L-140,110 L-90,110 L40,10 Z', '#dfe4ec', 4); P(g, 'M-200,-10 L-250,-110 L-210,-110 L-150,-14 Z', '#d8433a', 4);
  for (let i = 0; i < 9; i++) circ(g, -120 + i * 34, -6, 7, '#5a7aa8', 2.5); P(g, 'M230,-14 C244,-12 254,-6 258,2 L232,2 Z', '#3a4a66', 2);
  g.restore();
}
function cloud(x, y, s, col = '#ffffff', a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); for (const [cx, cy, r] of [[-120, 20, 70], [-40, -20, 95], [60, -6, 85], [140, 24, 60], [0, 30, 80]]) circ(g, cx, cy, r, col, 0); g.restore(); }
function bulb(x, y, f, a = 1) { P(g, `M${x},0 L${x},${y - 20}`, null, 3); glow(x, y, 260 + Math.sin(NF * 0.3) * 6, '#ffe6a0', 0.7 * a); circ(g, x, y, 18, '#fff3c0', 3); }

// ---------- backgrounds ----------
function airportBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#243050', '#34446a', '#5a6680']); g.fillRect(-300, -300, W + 600, H + 600);
  box(-100, 150, W + 200, 470, '#1a2342', 0); for (let i = 0; i < 12; i++) P(g, `M${-100 + i * 190},150 L${-100 + i * 190},620`, null, 6, '#46557a');
  plane(1450, 470, 0.6, -1);
  for (let i = 0; i < 8; i++) { rbox(80 + i * 240, 40, 150, 18, 9, '#eaf2ff', 0); g.globalAlpha = 0.08; circ(g, 155 + i * 240, 60, 120, '#eaf2ff', 0); g.globalAlpha = 1; }
  rbox(700, 80, 520, 76, 10, '#f2c230', 5); txt('আগমন  •  ARRIVAL', 960, 120, 44, '#1a1a1a');
  g.fillStyle = grad(0, 620, 0, H, ['#7a8296', '#9aa0b0']); g.fillRect(-300, 620, W + 600, 800);
  for (let i = 0; i < 9; i++) P(g, `M${960 + (i - 4) * 120},620 L${960 + (i - 4) * 520},${H + 40}`, null, 2, 'rgba(255,255,255,.18)');
}
function townBG(f, px = 0) {
  g.fillStyle = grad(0, 0, 0, 640, ['#a8d8f0', '#fdf0d8']); g.fillRect(-300, -300, W + 600, 1000); circ(g, 1500 - px * 0.1, 200, 80, '#fff4c4', 0);
  for (let i = 0; i < 4; i++) cloud(((i * 560 + NF * 0.4 - px * 0.1) % 2400) - 200, 120 + (i % 2) * 70, 0.6, '#ffffff', 0.9);
  g.fillStyle = '#8ab86a'; g.fillRect(-300, 470, W + 600, 120);
  for (let i = 0; i < 16; i++) { const x = i * 140 - px * 0.3 - 100; circ(g, x, 470, 60 + rnd(i) * 30, '#5f9a52', 4); }
  for (let i = 0; i < 10; i++) { const x = i * 220 - px * 0.5 - 60, h = 70 + rnd(i + 3) * 40; box(x, 560 - h, 180, h, ['#e6c8a0', '#d8e0e8', '#f0d8b8'][i % 3], 4); P(g, `M${x - 14},${560 - h} L${x + 90},${520 - h} L${x + 194},${560 - h} Z`, '#8a9aac', 4); }
  g.fillStyle = '#7fbcd8'; g.fillRect(-300, 590, W + 600, 220);
  for (let i = 0; i < 16; i++) { const x = (rnd(i) * 2300 + NF * 1.2) % 2300 - 200, y = 620 + rnd(i + 4) * 170; P(g, `M${x},${y} q30,-10 60,0 q30,10 60,0`, null, 3, '#e8f6fa'); }
  for (const [bx, s] of [[400, 0.8], [1300, 0.6]]) { g.save(); g.translate(bx - px * 0.8 + Math.sin(NF * 0.01) * 30, 690 + Math.sin(NF * 0.07 + bx) * 4); g.scale(s, s); P(g, 'M-170,0 C-120,60 120,60 170,0 Z', '#8a5a3a', 5); P(g, 'M-90,-4 C-60,-60 60,-60 90,-4 Z', '#c9a04a', 4); g.restore(); }
  g.fillStyle = '#c9a87a'; g.fillRect(-300, 800, W + 600, 400); P(g, 'M-300,800 L2300,800', null, 6);
}
function shopBG(f, night = 0) {
  g.fillStyle = '#f0e2c6'; g.fillRect(-300, -300, W + 600, H + 600);
  P(g, 'M-300,40 L2300,40', null, 10, '#9aa4b0'); for (let i = 0; i < 26; i++) P(g, `M${i * 80 - 100},0 L${i * 80 - 100},40`, null, 3, '#7a8490');
  for (const sy of [230, 420]) { box(120, sy, 560, 18, '#9a6a3e', 4); box(1240, sy, 560, 18, '#9a6a3e', 4); }
  const cols = ['#5a7aa8', '#3a8a6a', '#c9a04a', '#8a5a9a', '#4a4a52', '#a85a3a'];
  for (let i = 0; i < 12; i++) { const x = (i < 6 ? 150 : 1270) + (i % 3) * 180, y = (Math.floor(i / 3) % 2 ? 420 : 230); rbox(x, y - 82, 140, 80, 12, cols[i % 6], 4); circ(g, x + 40, y - 42, 22, '#3a2c26', 3); rbox(x + 76, y - 62, 50, 22, 4, '#f3ead2', 3); }
  rbox(820, 150, 140, 180, 6, '#fbf8f0', 4); box(820, 150, 140, 40, '#c0392b', 4); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) box(832 + c * 30, 200 + r * 30, 24, 24, null, 1.5, 'rgba(60,40,30,.4)');
  bulb(1080, 170, f, 1 + night);
  g.fillStyle = '#d8c0a0'; g.fillRect(-300, 640, W + 600, 600);
  if (night) { g.fillStyle = `rgba(20,24,50,${night * 0.35})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
function counter(f, x0 = -100, w = 2200) {
  box(x0, 760, w, 340, '#9a6a3e', 6); box(x0, 740, w, 34, '#b8845a', 5);
  P(g, 'M500,750 C540,700 600,780 650,736 M1300,752 C1340,710 1380,770 1420,734', null, 5, '#3a3a3e');
  phone(380, 712, 0.4); phone(1560, 716, 0.4, '#2a3a2a');
  radio(1700, 690, 0.45, { rot: 0.05 });
}
function roomBG(f, warm = 1) {
  g.fillStyle = grad(0, 0, 0, H, ['#3a4670', '#4a5680']); g.fillRect(-300, -300, W + 600, H + 600);
  box(1300, 160, 320, 340, '#1c2448', 7); P(g, 'M1460,160 L1460,500 M1300,330 L1620,330', null, 6); for (let i = 0; i < 12; i++) circ(g, 1320 + rnd(i) * 280, 180 + rnd(i + 2) * 300, 2 + rnd(i) * 2, '#fff8e0', 0);
  g.fillStyle = '#5a5a7a'; g.fillRect(-300, 700, W + 600, 600);
  rbox(200, 620, 1100, 120, 20, '#d8cfe0', 5); box(220, 740, 1060, 40, '#6a4a3a', 5); rbox(220, 560, 220, 90, 30, '#f4eef8', 4);
  glow(1500, 620, 380, '#ffd890', 0.75 * warm);
  box(1460, 640, 80, 120, '#8a6a4a', 4); P(g, 'M1440,600 L1560,600 L1530,540 L1470,540 Z', '#f6e6b8', 4); circ(g, 1500, 610, 14, '#fff3c0', 0);
}
function courtyardBG(f, night = 0, dawn = 0) {
  const sky = night ? ['#1e2850', '#2e3a66'] : dawn ? ['#f6b88a', '#fde2c0'] : ['#bfe2f2', '#fdf4e2'];
  g.fillStyle = grad(0, 0, 0, 600, sky); g.fillRect(-300, -300, W + 600, 1000);
  if (night) for (let i = 0; i < 40; i++) circ(g, rnd(i) * W, rnd(i + 1) * 380, 1.5 + rnd(i + 2) * 2, '#fff8e0', 0);
  if (dawn) circ(g, 1600, 520, 110, '#fff0c0', 0);
  circ(g, 200, 380, 170, night ? '#2e4a3e' : '#5f9a52', 5); box(186, 380, 30, 330, '#6a4a32', 4);
  box(520, 250, 1200, 470, night ? '#8a7f90' : '#efd8b8', 6); P(g, 'M480,260 L1120,120 L1760,260 Z', night ? '#5a6478' : '#8a9aac', 6);
  rbox(1000, 400, 180, 320, 8, night ? '#4a3a34' : '#8a5a3a', 5); box(640, 380, 220, 160, night ? '#ffd890' : '#cfe6f0', 5); P(g, 'M750,380 L750,540', null, 5);
  P(g, 'M-100,520 L520,470', null, 3); for (let i = 0; i < 3; i++) box(60 + i * 140, 486 - i * 10, 90, 80, ['#c0392b', '#5a7aa8', '#e8b83a'][i], 3);
  g.fillStyle = night ? '#6a6478' : '#e0c49a'; g.fillRect(-300, 720, W + 600, 600); P(g, 'M-300,720 L2300,720', null, 6);
  if (night) { g.fillStyle = 'rgba(15,18,45,.25)'; g.fillRect(-300, -300, W + 600, H + 600); }
}
function teaBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#d8e8d0', '#f2ecd8']); g.fillRect(-300, -300, W + 600, H + 600);
  box(200, 120, 1500, 70, '#5a7a4a', 6); txt('চা স্টল', 960, 156, 44, '#fbf6e0');
  for (const x of [220, 1660]) box(x, 190, 24, 560, '#7a5a3a', 4);
  box(260, 520, 520, 200, '#8a6a4a', 5); circ(g, 420, 500, 46, '#4a4a52', 4);
  for (let i = 0; i < 4; i++) { const t = (NF * 0.015 + i / 4) % 1; g.globalAlpha = (1 - t) * 0.5; circ(g, 420 + Math.sin(t * 6 + i) * 20, 440 - t * 220, 20 + t * 40, '#ffffff', 0); } g.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { rbox(560 + i * 40, 480, 26, 40, 4, 'rgba(255,255,255,.7)', 3); rbox(562 + i * 40, 494, 22, 24, 3, '#b8642a', 0); }
  g.fillStyle = '#c8b090'; g.fillRect(-300, 750, W + 600, 600); box(900, 800, 700, 40, '#8a6a4a', 5); box(940, 840, 24, 120, '#6a4a32', 3); box(1540, 840, 24, 120, '#6a4a32', 3);
}

// ---------- overlays (final canvas, not pushed) ----------
let BIG = null, CHIPS = [];
function big(f, a, text, col = '#c0392b', size = 110, dur = 9999, y = 170) { if (f >= a && f < a + dur) BIG = { k: pop(f, a, 8), text, col, size, y, out: f > a + dur - 6 ? (a + dur - f) / 6 : 1 }; }
function chip(f, a, text, x = 960, y = 980, col = '#a3352c', dur = 9999) { if (f >= a && f < a + dur) CHIPS.push({ k: pop(f, a, 8), text, x, y, col }); }
function drawOverlays(c, f) {
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = 0.9; c.fillStyle = 'rgba(30,24,22,.55)'; c.beginPath(); c.roundRect(36, 30, 330, 58, 29); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#ffe6b0'; c.font = `bold 32px ${FONT}`; c.fillText('ফেরার টিকিট  •  পর্ব ৩', 201, 60);
  for (const ch of CHIPS) { if (ch.k <= 0) continue; c.save(); c.translate(ch.x, ch.y); c.scale(ch.k, ch.k); c.font = `bold 46px ${FONT}`; const w = c.measureText(ch.text).width + 70; c.fillStyle = ch.col; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.roundRect(-w / 2, -38, w, 76, 38); c.fill(); c.stroke(); c.fillStyle = '#fff6e6'; c.fillText(ch.text, 0, 3); c.restore(); }
  if (BIG && BIG.k > 0) { c.save(); c.globalAlpha = BIG.out; c.translate(960, BIG.y); c.scale(BIG.k, BIG.k); c.font = `bold ${BIG.size}px ${FONT}`; const w = c.measureText(BIG.text).width + 90; c.fillStyle = '#fffaf0'; c.strokeStyle = '#3a2c26'; c.lineWidth = 6; c.beginPath(); c.roundRect(-w / 2, -BIG.size * 0.72, w, BIG.size * 1.44, 28); c.fill(); c.stroke(); c.fillStyle = BIG.col; c.fillText(BIG.text, 0, 6); c.restore(); }
  c.restore();
}

// ---------- shots ----------
// extra sets
function cityBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#1a1e3a', '#3a2e5a', '#6a4a6a']); g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 50; i++) circ(g, rnd(i) * W, rnd(i + 1) * 300, 1.5, '#fff8e0', 0);
  const tw = [[300, 380, 120], [520, 520, 90], [760, 300, 110], [1180, 600, 70], [1240, 600, 70], [1500, 420, 130], [1720, 340, 100]];
  tw.forEach(([x, h, w], i) => { box(x - w / 2, 760 - h, w, h, i === 3 || i === 4 ? '#4a5a8a' : '#2e3458', 4); for (let r = 0; r < h / 40 - 1; r++) for (let c = 0; c < w / 30 - 1; c++) if (rnd(i * 97 + r * 13 + c) > 0.45) box(x - w / 2 + 12 + c * 30, 760 - h + 16 + r * 40, 14, 20, '#ffd890', 0); });
  P(g, 'M1210,160 L1180,600 L1240,600 Z M1270,160 L1240,600 L1300,600 Z', '#5a6a9a', 4);
  g.fillStyle = '#2a2a36'; g.fillRect(-300, 760, W + 600, 600); for (let i = 0; i < 12; i++) P(g, `M${i * 200 - 100 - (NF * 6) % 200},900 L${i * 200 - 20 - (NF * 6) % 200},900`, null, 8, '#d8d0a0');
}
function dormBG(f, dark = 0) {
  g.fillStyle = '#6a6458'; g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 9; i++) P(g, `M${i * 260 - 200},0 L${i * 260 - 200},700`, null, 2, 'rgba(40,30,20,.25)');
  box(1500, 140, 200, 160, '#2a3050', 6); P(g, 'M1600,140 L1600,300', null, 5);
  P(g, 'M-100,250 L2000,250', null, 3); for (let i = 0; i < 8; i++) { const x = 100 + i * 220; P(g, `M${x},250 L${x + 20},330 L${x + 110},330 L${x + 130},250`, ['#c0392b', '#5a7aa8', '#e8b83a', '#3f8a5a'][i % 4], 3); }
  g.fillStyle = '#5a5248'; g.fillRect(-300, 700, W + 600, 600);
  for (let i = 0; i < 6; i++) rbox(-60 + i * 340, 860 + (i % 2) * 40, 300, 70, 12, ['#c9c0b0', '#b8b0c8', '#c8b8a0'][i % 3], 4);
  bulb(960, 120, f, 0.8);
  if (dark) { g.fillStyle = `rgba(15,18,40,${dark})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
function siteBG(f) {
  g.fillStyle = grad(0, 0, 0, 700, ['#f6d27a', '#fbe8b8']); g.fillRect(-300, -300, W + 600, 1100);
  glow(1600, 160, 300, '#fff4b0', 0.9); circ(g, 1600, 160, 80, '#fff2a0', 0);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) box(200 + i * 500 + k * 10, 160 + k * 120, 300, 110, null, 6, '#8a7a6a');
  for (let i = 0; i < 3; i++) { box(200 + i * 500, 140, 14, 560, '#8a7a6a', 3); box(486 + i * 500, 140, 14, 560, '#8a7a6a', 3); }
  P(g, 'M1700,60 L1720,700 M1700,60 L2100,60 M1700,60 L1500,60', null, 10, '#e8b830'); P(g, `M${1560 + Math.sin(NF * 0.03) * 20},60 L${1560 + Math.sin(NF * 0.03) * 20},300`, null, 3);
  g.fillStyle = '#c8a878'; g.fillRect(-300, 700, W + 600, 600);
  for (let i = 0; i < 5; i++) rbox(100 + i * 70, 780 - (i % 2) * 40, 80, 50, 10, '#d8d0c0', 4);
  for (let i = 0; i < 6; i++) { const t = (NF * 0.01 + i / 6) % 1; g.globalAlpha = 0.25 * Math.sin(t * Math.PI); P(g, `M${200 + i * 300},${700 - t * 300} q20,-20 0,-40 q-20,-20 0,-40`, null, 4, '#fff'); } g.globalAlpha = 1;
}
function alleyBG(f, flash = 0) {
  g.fillStyle = '#1a1c30'; g.fillRect(-300, -300, W + 600, H + 600);
  P(g, 'M-100,0 L700,200 L700,800 L-100,1100 Z', '#2e3048', 5); P(g, 'M2020,0 L1220,200 L1220,800 L2020,1100 Z', '#2a2c44', 5);
  box(700, 200, 520, 600, '#22243a', 0); for (let i = 0; i < 5; i++) box(120 + i * 110, 300 + i * 30, 60, 90, rnd(i) > 0.5 ? '#ffd890' : '#3a3c58', 3);
  P(g, 'M700,800 L-100,1100 L2020,1100 L1220,800 Z', '#2a2a36', 0);
  for (let i = 0; i < 5; i++) circ(g, 700 + rnd(i) * 520, 900 + rnd(i + 2) * 120, 30 + rnd(i) * 40, 'rgba(120,140,200,.25)', 0, OL, 8);
  if (flash) { const c = Math.floor(NF / 6) % 2 ? 'rgba(220,40,40,' : 'rgba(40,90,240,'; g.fillStyle = c + (0.25 * flash) + ')'; g.fillRect(-300, -300, W + 600, H + 600); }
}
function cellBG(f) {
  g.fillStyle = '#5a6070'; g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 12; i++) for (let k = 0; k < 8; k++) box(i * 170 - 100 + (k % 2) * 85, k * 90, 170, 90, null, 2, 'rgba(30,30,40,.25)');
  box(800, 140, 180, 120, '#c8d0e0', 6); for (let i = 0; i < 4; i++) P(g, `M${820 + i * 45},140 L${820 + i * 45},260`, null, 8, '#3a3a44');
  g.fillStyle = '#4a4e5a'; g.fillRect(-300, 760, W + 600, 600);
}
function bars(a = 1) { g.globalAlpha = a; for (let i = 0; i < 14; i++) { P(g, `M${i * 150 - 40},-100 L${i * 150 - 40},1200`, null, 26, '#2a2c34'); P(g, `M${i * 150 - 46},-100 L${i * 150 - 46},1200`, null, 6, '#6a6e7a'); } P(g, 'M-100,140 L2100,140 M-100,940 L2100,940', null, 26, '#2a2c34'); g.globalAlpha = 1; }
function homeNightBG(f) { roomBG(f, 0.8); }
function wallClock(x, y, r, mins) {
  circ(g, x, y, r, '#fffaf0', 6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P(g, `M${x + Math.sin(a) * r * 0.8},${y - Math.cos(a) * r * 0.8} L${x + Math.sin(a) * r * 0.92},${y - Math.cos(a) * r * 0.92}`, null, 4); }
  const ah = ((mins / 60) % 12) / 12 * Math.PI * 2, am = (mins % 60) / 60 * Math.PI * 2;
  P(g, `M${x},${y} L${x + Math.sin(ah) * r * 0.5},${y - Math.cos(ah) * r * 0.5}`, null, 9); P(g, `M${x},${y} L${x + Math.sin(am) * r * 0.78},${y - Math.cos(am) * r * 0.78}`, null, 6, '#c0392b'); circ(g, x, y, 8, OL, 0);
}
function passport(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rbox(-90, -120, 180, 240, 10, '#2f5a43', 5); circ(g, 0, -10, 40, null, 4, '#e6c86a'); txt('পাসপোর্ট', 0, -80, 30, '#e6c86a'); txt('BANGLADESH', 0, 80, 18, '#e6c86a', 'center', 'Arial'); g.restore(); }
function hand(x, y, s, flip = 1, col = '#9c6a46') { g.save(); g.translate(x, y); g.scale(s * flip, s); limb(g, [[-400, 120], [-60, 10]], 110, col, 6); circ(g, 0, 0, 62, col, 5); g.restore(); }
function cementBag(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rbox(-90, -50, 180, 100, 16, '#d8d0c0', 5); txt('CEMENT', 0, 0, 30, '#8a7a6a', 'center', 'Arial'); g.restore(); }
function split(fnL, fnR, k = 1) {
  g.save(); g.beginPath(); g.rect(-300, -300, 960 + 300, H + 600); g.clip(); g.translate(-480 * k, 0); fnL(); g.restore();
  g.save(); g.beginPath(); g.rect(960, -300, 1300, H + 600); g.clip(); g.translate(480 * k, 0); fnR(); g.restore();
  P(g, 'M960,-100 L960,1200', null, 10, '#fffaf0');
}

// ---------- Ep3 props and sets ----------
const LIME = '#c8f560';
const headAt = (x, y, s) => [x, y - 740 * s];
function specs(x, y, s, fw = 0.96) { const [hx, hy] = headAt(x, y, s); for (const d of [-1, 1]) circ(g, hx + d * 32 * s * fw, hy + 3 * s, 22 * s, 'rgba(220,240,255,.18)', 4 * s); P(g, `M${hx - 10 * s * fw},${hy + 2 * s} L${hx + 10 * s * fw},${hy + 2 * s}`, null, 4 * s); }
function baby(x, y, s = 1, sway = 0) {
  g.save(); g.translate(x, y); g.rotate(sway); g.scale(s, s);
  P(g, 'M-110,10 C-110,-50 90,-60 110,-10 C120,40 60,70 -40,66 C-90,62 -112,44 -110,10 Z', '#f4e6c8', 5);
  P(g, 'M-60,-30 C-20,-10 40,-10 80,-30', null, 3, 'rgba(120,90,60,.4)');
  circ(g, -86, -14, 40, '#c48c62', 5); P(g, 'M-110,-30 C-100,-62 -64,-62 -54,-36', '#2a201a', 3);
  P(g, 'M-98,-12 q6,4 12,0 M-80,-12 q6,4 12,0', null, 3); P(g, 'M-90,6 q6,4 12,0', null, 2.5);
  g.restore();
}
function umbrella(x, y, s = 1, col = '#2f3a5a') {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M0,0 L0,-260', null, 7); P(g, 'M-200,-250 C-180,-370 180,-370 200,-250 C170,-268 140,-268 100,-250 C70,-268 30,-268 0,-250 C-30,-268 -70,-268 -100,-250 C-140,-268 -170,-268 -200,-250 Z', col, 6);
  P(g, 'M0,0 C0,24 -26,24 -26,8', null, 6); g.restore();
}
function candle(x, y, s = 1) {
  glow(x, y - 90 * s, 420 * s, '#ffd27a', 0.7 + 0.05 * Math.sin(NF * 0.5));
  g.save(); g.translate(x, y); g.scale(s, s);
  rbox(-22, -80, 44, 110, 6, '#f6eedc', 4); const fl = Math.sin(NF * 0.7) * 3;
  P(g, `M0,-140 C${14 + fl},-112 12,-92 0,-86 C-12,-92 ${-14 + fl},-112 0,-140 Z`, '#ffcf4a', 3); P(g, 'M0,-86 L0,-80', null, 3);
  g.restore();
}
function screwdriver(x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rbox(-110, -16, 90, 32, 10, '#c0392b', 4); P(g, 'M-20,0 L100,0', null, 9, '#b8bcc4'); P(g, 'M-20,0 L100,0', null, 3, OL); g.restore(); }
function shopFront(f, shut) {
  townBG(f, 0);
  box(380, 160, 1160, 660, '#e6d2b0', 6); box(340, 120, 1240, 60, '#8a9aac', 6);
  rbox(560, 190, 800, 100, 10, '#2f5a43', 5); txt('শাওন রেডিও সার্ভিসিং', 960, 242, 56, '#ffe6b0');
  box(520, 320, 880, 500, '#3a2c26', 5);
  box(560, 360, 800, 460, '#f0e2c6', 0); for (let i = 0; i < 4; i++) rbox(600 + i * 190, 520, 150, 80, 10, ['#5a7aa8', '#3a8a6a', '#c9a04a', '#8a5a9a'][i], 4);
  const h = 460 * (1 - shut); if (h > 2) { box(560, 360, 800, h, '#9a6a4a', 5); for (let i = 0; i < h / 26; i++) P(g, `M560,${360 + i * 26} L1360,${360 + i * 26}`, null, 3, '#6a4a32'); for (let i = 0; i < 14; i++) circ(g, 600 + rnd(i) * 720, 380 + rnd(i + 9) * Math.max(10, h - 40), 10 + rnd(i) * 16, 'rgba(170,80,30,.45)', 0); }
}
function busBG(f) {
  g.fillStyle = '#141a30'; g.fillRect(-300, -300, W + 600, H + 600);
  box(240, 160, 1440, 560, '#0c1024', 10, '#3a4058');
  g.save(); g.beginPath(); g.rect(240, 160, 1440, 560); g.clip();
  for (let i = 0; i < 14; i++) { const x = ((rnd(i) * 3000 - NF * 22) % 3000 + 3000) % 3000 - 500, y = 300 + rnd(i + 4) * 300; g.globalAlpha = 0.6; P(g, `M${x},${y} L${x + 160},${y}`, null, 6, i % 3 ? '#ffd890' : '#ff8a6a'); g.globalAlpha = 1; }
  for (let i = 0; i < 6; i++) { const x = ((i * 520 - NF * 9) % 3000 + 3000) % 3000 - 300; P(g, `M${x},720 L${x + 60},560 L${x + 120},720 Z`, '#1c2440', 0); }
  g.restore();
  g.fillStyle = '#2a2e44'; g.fillRect(-300, 720, W + 600, 600); box(-100, 760, 900, 340, '#4a3a5a', 5);
}
function windowFrame(fn) {
  g.save(); g.beginPath(); g.rect(360, 140, 1200, 720); g.clip(); fn(); g.restore();
  g.fillStyle = '#f0e2c6'; g.fillRect(-300, -300, 660, H + 600); g.fillRect(1560, -300, 700, H + 600); g.fillRect(-300, -300, W + 600, 440); g.fillRect(-300, 860, W + 600, 600);
  box(360, 140, 1200, 720, null, 22, '#7a5a3a'); P(g, 'M960,140 L960,860', null, 14, '#7a5a3a');
  for (let i = 0; i < 5; i++) P(g, `M${430 + i * 260},140 L${430 + i * 260},860`, null, 10, '#4a4a52');
}
function letter(x, y, s, lines, k = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  P(g, 'M-430,-300 L430,-300 L430,300 L-430,300 Z', '#f1e2b0', 5);
  g.globalAlpha = 0.35; for (let i = 0; i < 9; i++) circ(g, -380 + rnd(i) * 760, -260 + rnd(i + 3) * 520, 20 + rnd(i) * 40, '#d8c080', 0); g.globalAlpha = 1;
  P(g, 'M0,-300 L0,300 M-430,0 L430,0', null, 2, 'rgba(120,90,40,.25)');
  const all = lines.join(''); let shown = Math.floor(all.length * k), y0 = -(lines.length - 1) * 40;
  for (const ln of lines) { const t = ln.slice(0, Math.max(0, shown)); shown -= ln.length; if (t) { g.fillStyle = '#24407a'; g.font = `50px ${HAND}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, -380, y0); } y0 += 80; }
  g.restore();
}
function card(x, y, n, title, sub, k, col = LIME) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  rbox(-700, -78, 1400, 156, 30, 'rgba(30,40,40,.92)', 4, col); circ(g, -620, 0, 50, col, 0); txt(n, -620, 4, 60, '#0f1418');
  txt(title, -540, -24, 50, '#ffffff', 'left'); txt(sub, -540, 36, 34, col, 'left'); g.restore();
}
const BLACKR = { col: '#3a3a42', col2: '#2a2a30' };

// ---------- S1 — back at the airport, night bus ----------
function shAirport(f, a) {
  airportBG(f);
  const k = es(f, a, a + 150), w = walk(NF, 0.26), x = lerp(-200, 900, k);
  who(f, 'shawonOld', x, 1040, 0.95, Object.assign({ handR: [150, 380], handL: [-120, 300], face: { ex: 'worried', look: [8, 2], lid: 0.35, talk: 0 } }, k < 1 ? w : {}));
  const hr = hw(x, 1040, 0.95, [150, 380]); bag(hr[0], hr[1] + 50, 0.8);
  const hl = hw(x, 1040, 0.95, [-120, 300]); radio(hl[0], hl[1] - 10, 0.42, { glow: 0.3 });
  big(f, 33, 'রাত ২টা', '#2f4a8a', 80, 9999, 280);
  chip(f, 91, 'দেশে ফেরত পাঠানো হয়েছে', 960, 980, '#3a4668');
}
function shBus(f, a) {
  busBG(f);
  const [hx, hy] = headAt(820, 1420, 1.25);
  who(f, 'shawonOld', 820, 1420, 1.25, { noLegs: true, shadow: false, tilt: -0.16, hx: -30, handR: [80, 380], handL: [-60, 400], over: 'LR', face: { ex: 'worried', look: [-10, 2], lid: f > 290 ? 0.55 : 0.4, talk: 0 } });
  radio(860, 1000, 0.6, { glow: 0.25 });
  g.globalAlpha = 0.12; who(f, 'shawonOld', 470, 1300, 1.0, { noLegs: true, shadow: false, flip: true, tilt: 0.16, face: { ex: 'worried', lid: 0.5, talk: 0 } }); g.globalAlpha = 1;
  if (f > 291) { const p = pop(f, 291, 10); g.save(); g.translate(1340, 300); g.scale(p, p); rbox(-300, -70, 600, 140, 50, 'rgba(255,250,240,.92)', 5); txt('পাঁচ বছর আগের শাওন…', 0, 4, 44, '#3a4668'); g.restore(); circ(g, 1080, 410, 16, 'rgba(255,250,240,.9)', 4); circ(g, 1040, 450, 10, 'rgba(255,250,240,.9)', 4); }
  big(f, 525, 'অন্য একজন মানুষ', '#5a4a6a', 80, 9999, 900);
}
// ---------- S2 — home at dawn, mother ----------
function shHomeDawn(f, a) {
  courtyardBG(f, 0, 1);
  box(1180, 640, 560, 30, '#9a7a5a', 4);
  const look = f > 657;
  who(f, 'maOld', 1440, 980, 0.9, { flip: true, lean: look ? 0 : 0.08, face: { ex: look ? 'surprised' : 'neutral', look: [-8, look ? 0 : 8], lid: 0.3, talk: 0 } });
  const k = es(f, a, a + 140), x = lerp(-200, 640, k);
  who(f, 'shawonOld', x, 1060, 0.95, Object.assign({ handR: [150, 380], handL: [-120, 300], face: { ex: 'worried', look: [8, -2], lid: 0.2, talk: 0 } }, k < 1 ? walk(NF, 0.24) : {}));
  const hr = hw(x, 1060, 0.95, [150, 380]); bag(hr[0], hr[1] + 50, 0.8);
  chip(f, 754, 'চোখে ছানি', 1440, 260, '#7a6a5a');
}
function shMaCry(f, a) {
  courtyardBG(f, 0, 1);
  who(f, 'maOld', 960, 1950, 1.9, { shadow: false, flip: true, handR: [120, 280], handL: [-120, 280], face: { ex: 'worried', look: [-4, 0], lid: 0.2 } });
  const [hx, hy] = headAt(960, 1950, 1.9); tear(hx - 60, hy + 10, (NF - a) * 0.025, 1.9); tear(hx + 62, hy + 10, (NF - a) * 0.025 + 0.5, 1.9);
  big(f, 905, 'আমার শাওন আইছে!', '#c0392b', 84, 9999, 150);
}
function shHug(f, a) {
  courtyardBG(f, 0, 1); g.fillStyle = 'rgba(255,220,180,.12)'; g.fillRect(-300, -300, W + 600, H + 600);
  const bless = f >= 1246, hb = es(f, 1246, 1290);
  who(f, 'shawonOld', 760, 1640, 1.3, { noLegs: true, shadow: false, lean: 0.3, tilt: 0.25, handR: [150, 330], face: { ex: 'worried', look: [8, 8], lid: 0.55 } });
  tear(925, 708, (NF - a) * 0.02, 1.3);
  who(f, 'maOld', 1270, 1560, 1.3, { noLegs: true, shadow: false, flip: true, handR: bless ? [lerp(150, 235, hb), lerp(360, -10 + Math.sin(NF * 0.12) * 8 * hb, hb)] : [150, 360], handL: [-80, 380], face: { ex: bless && f > 1413 ? 'happy' : 'worried', look: [-8, 8], lid: 0.35 } });
  if (f > 1122 && f < 1246) { const d = seg(f, 1160, 1246); g.globalAlpha = 1 - d; bangles(420, 260 - d * 60, 0.9, 1); g.globalAlpha = 1; chip(f, 1122, 'মায়ের চুড়ি', 420, 380, '#a8742a', 1246 - 1122); }
  if (f > 1413) big(f, 1413, 'তুই ফিরছস, এইটাই আমার সোনা', '#a8742a', 66, 9999, 150);
}
// ---------- S3 — the shop again, Mitu across the road ----------
function shShutter(f, a) {
  const k = es(f, a + 20, a + 80);
  shopFront(f, k);
  who(f, 'shawonOld', 960, 1080, 0.95, { handR: [120, -60 + (1 - k) * 360], handL: [-120, -60 + (1 - k) * 360], face: { ex: 'neutral', look: [0, -6], lid: 0.2, talk: 0 } });
}
function shDrawer(f, a) {
  shopBG(f); counter(f);
  const t1 = f >= 1634;
  screwdriver(620, 720, 1.4, -0.2 + (t1 ? Math.sin(NF * 0.05) * 0.03 : 0)); if (t1) chip(f, 1634, 'পুরনো স্ক্রুড্রাইভার', 620, 560, '#5a6a7a', 1685 - 1634);
  const d = es(f, 1685, 1720); g.save(); g.translate(1180, 740 + d * 60); rbox(-260, -80, 520, 160, 10, '#b8845a', 5); circ(g, 0, 40, 14, '#e6c86a', 3);
  if (d > 0) for (let i = 0; i < 10; i++) { g.save(); g.translate(-200 + i * 44, -60 - rnd(i) * 20); g.rotate(rnd(i + 2) * 0.4 - 0.2); rbox(-30, -40, 60, 80, 4, '#fbf6e6', 3); g.restore(); }
  g.restore();
  if (d > 0.5) big(f, 1720, '৫২টা কাগজ — আগের মতোই', '#2f6a5a', 64, 9999, 160);
}
function street(f) { townBG(f, 200); g.fillStyle = '#d8c09a'; g.fillRect(-300, 800, W + 600, 400); P(g, 'M-300,880 L2300,880', null, 3, 'rgba(90,60,40,.3)'); }
function familyAcross(f, x, y, s, o = {}) {
  const sway = Math.sin(NF * 0.07) * 0.04;
  who(f, 'mituS', x, y, s, { handR: [70, 330], handL: [-50, 340], over: 'LR', face: Object.assign({ ex: 'calm', look: [6, 4], lid: 0.2, talk: 0 }, o.mf || {}) });
  const hm = hw(x, y, s, [10, 320]); baby(hm[0] + 30 * s, hm[1] - 10 * s, 0.75 * s, sway);
  if (o.rashed !== false) {
    const rx = x + 300 * s; who(f, 'rashed', rx, y, s, { flip: true, handR: [130, 40], face: { ex: 'calm', look: [-8, 6], talk: 0 } }); specs(rx, y, s);
    const hr = hw(rx, y, s, [130, 40], true); umbrella(hr[0], hr[1], 0.9 * s);
  }
}
function shAcross(f, a) {
  street(f);
  const showM = f >= 1876, showR = f >= 1994;
  if (showM) familyAcross(f, 900, 920, 0.8, { rashed: showR });
  g.fillStyle = '#5a3e2a'; g.fillRect(-300, -300, 520, H + 600); P(g, 'M220,-300 L220,1400', null, 8);
  if (f >= 2124) big(f, 2124, 'মিতু', '#c0392b', 110, 9999, 160);
}
function shHideShop(f, a) {
  shopBG(f, 0.25);
  g.fillStyle = '#5a3e2a'; g.fillRect(1260, -300, 1000, H + 600); P(g, 'M1260,-300 L1260,1400', null, 8);
  const k = es(f, a, a + 30);
  who(f, 'shawonOld', lerp(1180, 1000, k), 1500, 1.3, { noLegs: true, shadow: false, tilt: 0.06, face: { ex: 'worried', look: [12, 0], lid: 0.25, talk: 0 } });
}
// ---------- S4 — Mitu comes with a broken black radio ----------
function shShadow(f, a) {
  shopBG(f); counter(f);
  who(f, 'shawonOld', 760, 1300, 1.0, { noLegs: true, shadow: false, tilt: 0.12, handR: [80, 330], handL: [-60, 340], face: { ex: 'neutral', look: [6, 12], lid: 0.45, talk: 0 } });
  radio(820, 760, 0.6, { rot: -0.05 });
  const k = es(f, 2335, 2370); if (k > 0) { g.globalAlpha = 0.45 * k; P(g, 'M1500,1100 C1520,900 1560,760 1620,700 C1700,680 1720,760 1700,900 L1760,1100 Z', '#1c1410', 0); g.globalAlpha = 1; }
  chip(f, 2278, 'তিনদিন পর', 960, 980, '#5a6a7a', 2335 - 2278);
}
function shMituDoor(f, a) {
  shopBG(f); g.fillStyle = '#f8f0dc'; g.fillRect(1180, 60, 600, 700); box(1180, 60, 600, 700, null, 10, '#7a5a3a');
  const up = f >= 2476;
  who(f, 'shawonOld', 640, 1420, 1.25, { noLegs: true, shadow: false, face: { ex: up ? 'surprised' : 'neutral', look: up ? [10, 0] : [6, 12], lid: up ? 0 : 0.45, talk: 0 } });
  box(-100, 860, 1100, 400, '#9a6a3e', 6); box(-100, 840, 1100, 30, '#b8845a', 5);
  who(f, 'mituS', 1460, 1160, 1.05, { flip: true, handR: [120, 300], face: { ex: 'neutral', look: [-8, 2], lid: 0.25 } });
  const hr = hw(1460, 1160, 1.05, [120, 300], true); radio(hr[0] - 40, hr[1] + 10, 0.6, BLACKR);
  if (f >= 2649) chip(f, 2649, 'এবার সত্যিই নষ্ট', 1460, 980, '#3a3a42');
}
function shMituCU(f, a) {
  shopBG(f, 0.1);
  const cry = f >= 3175;
  who(f, 'mituS', 960, 1950, 1.9, { shadow: false, flip: true, face: { ex: cry ? 'worried' : 'serious', look: [-4, 0], lid: cry ? 0.2 : 0.3 } });
  const [hx, hy] = headAt(960, 1950, 1.9); if (cry) { tear(hx - 60, hy + 10, (NF - 3175) * 0.025, 1.9); tear(hx + 62, hy + 10, (NF - 3175) * 0.025 + 0.4, 1.9); }
  chip(f, 2782, '৫ বছর', 420, 300, '#5a6a7a', 2961 - 2782);
  if (f >= 2961 && f < 3175) { g.save(); g.translate(400, 330); const p = pop(f, 2961, 8); g.scale(p, p); wallClock(0, 0, 110, 600); g.restore(); chip(f, 3073, 'তিন বছর', 400, 520, '#2f4a8a'); }
  if (f >= 3241) big(f, 3241, 'তুমি বাঁইচা আছো?', '#c0392b', 80, 9999, 150);
}
// ---------- S5 — the choice and the lie ----------
function shTwoRoads(f, a) {
  radial('#f4ead8', '#c8b498');
  P(g, 'M860,1200 L900,620 L560,180 L700,160 L960,520 L1220,160 L1360,180 L1020,620 L1060,1200 Z', '#d8c09a', 6);
  txt('সত্যি বলা', 560, 110, 56, '#2f6a5a'); txt('চুপ থাকা', 1360, 110, 56, '#7a3a2a');
  [[3418, 'ভুয়া ভিসা'], [3447, 'পুলিশের রেইড'], [3474, 'ডিটেনশন ক্যাম্প']].forEach(([t, s], i) => { const p = pop(f, t, 8); if (p <= 0) return; g.save(); g.translate(330 + i * 40, 330 + i * 120); g.scale(p, p); rbox(-180, -40, 360, 80, 30, '#fffaf0', 4); txt(s, 0, 3, 38, '#7a3a2a'); g.restore(); });
  if (f >= 3520) { const p = pop(f, 3520, 10); g.save(); g.translate(560, 760); g.scale(p, p); rbox(-260, -60, 520, 120, 30, '#2f6a5a', 4); txt('মিতু বুঝবে: সে ভোলেনি', 0, 3, 38, '#fffaf0'); g.restore(); }
  who(f, 'shawonOld', 960, 1300, 0.62, { face: { ex: 'worried', look: [0, -6], talk: 0 } });
}
function shGuilt(f, a) {
  radial('#5a5a6a', '#20202a');
  big(f, 3609, 'কিন্তু তারপর?', '#5a4a6a', 80, 9999, 150);
  { g.globalAlpha = 0.35 + 0.65 * es(f, a, a + 40); who(f, 'mituS', 760, 1600, 1.4, { noLegs: true, shadow: false, tilt: -0.08, face: { ex: 'worried', look: [8, 8], lid: 0.4, talk: 0 } }); g.globalAlpha = 1; }
  if (f >= 3733) { const p = pop(f, 3733, 10); g.save(); g.translate(1340, 480); g.scale(p, p); rbox(-380, -110, 760, 220, 80, '#fffaf0', 5); txt('আমি কেন আরেকটু', 0, -30, 50, '#5a4a6a'); txt('অপেক্ষা করলাম না?', 0, 40, 50, '#5a4a6a'); g.restore(); circ(g, 1000, 640, 20, '#fffaf0', 4); circ(g, 950, 690, 12, '#fffaf0', 4); }
}
function shWindowRashed(f, a) {
  windowFrame(() => { street(f); glow(1300, 300, 600, '#fff4b0', 0.6);
    const rx = 1000, sway = Math.sin(NF * 0.09) * 0.12; who(f, 'rashed', rx, 960, 0.95, { handR: [60, 300], handL: [-40, 320], over: 'LR', lean: Math.sin(NF * 0.09) * 0.03, face: { ex: 'happy', look: [-6, 10], talk: 0 } }); specs(rx, 960, 0.95);
    const h = hw(rx, 960, 0.95, [10, 300]); baby(h[0] + 20, h[1] - 10, 0.75, sway); });
  chip(f, 3835, 'রোদের মধ্যে, খুব যত্নে', 960, 980, '#a8742a');
}
function shBreath(f, a) {
  shopBG(f, 0.15);
  const br = Math.sin(seg(f, 3938, 3990) * Math.PI) * 0.04;
  g.save(); g.translate(960, 1950); g.scale(1 + br, 1 + br); g.translate(-960, -1950);
  who(f, 'shawonOld', 960, 1950, 1.9, { shadow: false, face: { ex: 'worried', look: [0, 4], lid: f > 3950 && f < 4040 ? 0.9 : 0.35, talk: 0 } }); g.restore();
  big(f, 3990, 'জীবনের সবচেয়ে কঠিন মিথ্যা', '#5a4a6a', 72, 9999, 150);
}
function shLie(f, a) {
  shopBG(f, 0.1); box(-100, 860, 1100, 400, '#9a6a3e', 6);
  who(f, 'shawonOld', 600, 1460, 1.25, { noLegs: true, shadow: false, tilt: -0.05, face: { ex: 'neutral', look: [-10, 2], lid: 0.4 } });
  who(f, 'mituS', 1380, 1520, 1.3, { noLegs: true, shadow: false, flip: true, handR: [120, 330], face: { ex: f > 4249 ? 'worried' : 'serious', look: [-8, 0], lid: 0.2, talk: 0 } });
  const hr = hw(1380, 1520, 1.3, [120, 330], true); radio(hr[0] - 40, hr[1], 0.6, BLACKR);
  chip(f, 4069, 'নতুন জীবন', 600, 980, '#5a5a6a', 4165 - 4069); chip(f, 4165, 'কাজ, নতুন মানুষ', 600, 980, '#5a5a6a', 4249 - 4165); chip(f, 4249, 'মনে পড়ে নাই', 600, 980, '#5a5a6a');
}
function shMituSmile(f, a) {
  shopBG(f, 0.1);
  const smile = f >= 4401;
  who(f, 'mituS', 960, 1950, 1.9, { shadow: false, flip: true, face: { ex: smile ? 'calm' : 'worried', look: [-4, 0], lid: 0.25 } });
  const [hx, hy] = headAt(960, 1950, 1.9); if (f >= 4364) { tear(hx - 60, hy + 10, (NF - 4364) * 0.022, 1.9); tear(hx + 62, hy + 10, (NF - 4364) * 0.022 + 0.6, 1.9); }
  if (f >= 4504) big(f, 4504, 'আর কোনো আফসোস রইলো না', '#5a4a6a', 72, 9999, 150);
}
function shWalkAway(f, a) {
  street(f);
  const k = es(f, a, a + 99), x = lerp(900, 1700, k), s = lerp(1.0, 0.7, k);
  who(f, 'mituS', x, lerp(1080, 940, k), s, Object.assign({ handR: [120, 300] }, walk(NF, 0.2), { face: { ex: 'worried', look: [10, 0], talk: 0 } }));
  g.fillStyle = '#5a3e2a'; g.fillRect(-300, -300, 520, H + 600); P(g, 'M220,-300 L220,1400', null, 8);
  chip(f, 4630, 'পেছন ফিরে তাকায় না', 960, 980, '#5a4a6a');
}
// ---------- S6 — the old note in the red radio ----------
function shCandle(f, a) {
  g.fillStyle = '#1a1410'; g.fillRect(-300, -300, W + 600, H + 600);
  candle(1420, 760, 1.1); box(-100, 780, W + 200, 400, '#4a3426', 6);
  who(f, 'shawonOld', 520, 1500, 1.25, { noLegs: true, shadow: false, tilt: 0.1, handR: [200, 330], handL: [120, 380], face: { ex: 'worried', look: [10, 10], lid: 0.3, talk: 0 } });
  const op = es(f, 4770, 4837), nt = es(f, 4873, 4930);
  radio(1000, 700, 1.0, { back: true, open: op, note: nt, glow: 0.2 });
  chip(f, 4718, 'পাঁচ বছরে প্রথমবার', 960, 980, '#7a5a3a', 4873 - 4718);
  if (f >= 4954) chip(f, 4954, 'হলুদ হয়ে যাওয়া কাগজ', 1000, 300, '#a8742a');
}
const LETTER = ['যদি কোনোদিন ফিরে এসে দেখো', 'আমি অন্য কারো… তাহলে জেনো,', 'আমি তোমাকে ভুলি নাই।', 'শুধু অপেক্ষা করতে করতে, হেরে গেছি।', 'তুমি নিজেকে দোষ দিও না।', '                    ইতি, নষ্ট রেডিও'];
function shLetter(f, a) {
  g.fillStyle = '#2a1e14'; g.fillRect(-300, -300, W + 600, H + 600); glow(960, 540, 900, '#ffd27a', 0.35);
  const k = es(f, 5162, 5690); letter(960, 540, 1.1, LETTER, k, -0.02);
}
function shHoldNote(f, a) {
  g.fillStyle = '#1a1410'; g.fillRect(-300, -300, W + 600, H + 600); candle(1500, 900, 1.1);
  who(f, 'shawonOld', 900, 1900, 1.8, { shadow: false, handR: [40, 250], handL: [-30, 260], over: 'LR', face: { ex: 'worried', look: [0, 8], lid: 0.6, talk: 0 } });
  const h = hw(900, 1900, 1.8, [10, 250]); g.save(); g.translate(h[0], h[1] - 20); g.rotate(-0.2); rbox(-80, -50, 160, 100, 4, '#f1e2b0', 4); g.restore();
  const [hx, hy] = headAt(900, 1900, 1.8); tear(hx - 58, hy + 10, (NF - a) * 0.02, 1.8);
}
function shTwoPeople(f, a) {
  const k = es(f, a, a + 20);
  split(() => { g.fillStyle = '#1a1410'; g.fillRect(-300, -300, W + 600, H + 600); candle(1350, 900, 1.0); who(f, 'shawonOld', 960, 1900, 1.8, { shadow: false, tilt: 0.06, face: { ex: 'worried', look: [6, 8], lid: 0.5, talk: 0 } }); },
        () => { roomBG(f, 0.6); who(f, 'mituS', 960, 1900, 1.8, { shadow: false, flip: true, tilt: -0.06, face: { ex: 'worried', look: [-6, 8], lid: 0.5, talk: 0 } }); }, k);
  chip(f, 5860, 'দুইজনই ভেবেছে, অন্যজনকে বাঁচাচ্ছে', 960, 980, '#5a4a6a', 6017 - 5860);
  if (f >= 6017) big(f, 6017, f >= 6064 ? 'চিরদিনের জন্য দূরের মানুষ' : 'দুইজন কাছের মানুষ', f >= 6064 ? '#5a4a6a' : '#a8742a', 74, 9999, 150);
}
// ---------- S7 — the black radio, truly repaired ----------
function shRepair(f, a) {
  shopBG(f); g.fillStyle = 'rgba(255,240,200,.12)'; g.fillRect(-300, -300, W + 600, H + 600);
  box(-100, 760, W + 200, 400, '#9a6a3e', 6);
  radio(960, 640, 1.6, Object.assign({ lit: f > 6301 }, BLACKR));
  screwdriver(1300 + Math.sin(NF * 0.4) * 20, 560 + Math.cos(NF * 0.4) * 10, 1.5, -0.6); hand(1480 + Math.sin(NF * 0.4) * 20, 520, 1.1, -1, '#93603e');
  if (f > 6301) { sparkle(760, 420, 30 * pop(f, 6301, 10)); sparkle(1160, 400, 24 * pop(f, 6305, 10)); chip(f, 6301, 'এবার সত্যি সত্যি', 960, 980, '#2f6a5a'); }
}
function shKid(f, a) {
  shopBG(f); g.fillStyle = 'rgba(255,240,200,.12)'; g.fillRect(-300, -300, W + 600, H + 600);
  box(-100, 860, 1000, 400, '#9a6a3e', 6);
  who(f, 'shawonOld', 600, 1400, 1.2, { noLegs: true, shadow: false, handR: [230, 300], face: { ex: 'calm', look: [10, 6], lid: 0.3 } });
  const give = es(f, 6400, 6440);
  who(f, 'kid', 1300, 1080, 0.72, { flip: true, handR: [150, 260], face: { ex: 'happy', look: [-8, -6], talk: 0 } });
  const hs = hw(600, 1400, 1.2, [230, 300]), hk = hw(1300, 1080, 0.72, [150, 260], true);
  const rx = lerp(hs[0] + 40, hk[0] - 20, give), ry = lerp(hs[1], hk[1], give); radio(rx, ry, 0.55, BLACKR);
  if (f >= 6436) chip(f, 6436, 'আপাকে দিয়া আসিস', 600, 980, '#7a5a3a');
}
function shNoteIn(f, a) {
  radial('#f4ead8', '#c8b498');
  const nt = 1 - es(f, 6519, 6570); radio(960, 600, 2.0, Object.assign({ back: true, open: 1 - es(f, 6760, 6783), note: nt > 0.02 ? nt : 0 }, BLACKR));
  const L = ['রেডিওটা এবার পুরোপুরি ঠিক হয়ে গেছে।', 'আর কোনোদিন নষ্ট হবে না।', 'ভালো থাকিস।'], all = L.join(''), k = es(f, 6588, 6773); let n = Math.floor(all.length * k), y = 860;
  for (const ln of L) { const t = ln.slice(0, Math.max(0, n)); n -= ln.length; if (t) txt(t, 960, y, 48, '#24407a', 'center', HAND, 'normal'); y += 62; }
  chip(f, 6519, 'শেষবারের মতো', 960, 120, '#5a4a6a', 6588 - 6519);
}
function shRadioPlays(f, a) {
  courtyardBG(f, 0, 0); g.fillStyle = 'rgba(255,240,200,.15)'; g.fillRect(-300, -300, W + 600, H + 600);
  box(560, 560, 340, 30, '#8a5a3a', 4); radio(730, 500, 0.7, Object.assign({ lit: true }, BLACKR));
  for (let i = 0; i < 5; i++) { const t = (NF * 0.012 + i / 5) % 1; g.globalAlpha = Math.sin(t * Math.PI); txt('♪', 760 + Math.sin(t * 6 + i) * 60 + i * 30, 420 - t * 300, 56, '#7a5a3a', 'center', 'serif'); } g.globalAlpha = 1;
  who(f, 'mituS', 1250, 1500, 1.2, { noLegs: true, shadow: false, flip: true, face: { ex: 'calm', look: [-10, 0], lid: 0.45, talk: 0 } });
}
function shTownMorning(f, a) {
  townBG(f, (f - a) * 1.2);
  big(f, 6952, 'আরেকটা সাধারণ সকাল', '#a8742a', 72, 9999, 170);
}
// ---------- S8 — explainer close (Neon-style chips) ----------
function neonBG() { g.fillStyle = '#0f1418'; g.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 26; i++) P(g, `M${i * 80 - 100},-100 L${i * 80 - 100},1200`, null, 1, 'rgba(200,245,96,.05)'); }
function shExplain(f, a) {
  neonBG();
  if (f < 7109) { const p = pop(f, a, 10); g.save(); g.translate(960, 540); g.scale(p, p); rbox(-420, -90, 840, 180, 40, 'rgba(200,245,96,.12)', 4, LIME); txt('শাওনের গল্পটা বানানো', 0, 4, 64, LIME); g.restore(); return; }
  const n = Math.min(9, Math.floor(seg(f, 7109, 7190) * 9) + 1);
  for (let i = 0; i < n; i++) { g.globalAlpha = 0.85; who(f, ['w1', 'w2', 'ex1', 'shawonOld', 'bhai'][i % 5], 200 + i * 190, 900 + (i % 2) * 30, 0.5, { face: { ex: 'neutral', talk: 0 } }); } g.globalAlpha = 1;
  [[7219, 'জমি বেচে', 420], [7240, 'মায়ের গয়না', 960], [7282, 'লাখ লাখ টাকা', 1500]].forEach(([t, s, x]) => { const p = pop(f, t, 8); if (p <= 0) return; g.save(); g.translate(x, 200); g.scale(p, p); rbox(-200, -50, 400, 100, 50, 'rgba(30,40,40,.9)', 4, LIME); txt(s, 0, 4, 44, '#ffffff'); g.restore(); });
  if (f >= 7418) big(f, 7418, 'কাগজটাই মিথ্যা', '#c0392b', 96, 9999, 420);
}
function shChecks(f, a) {
  neonBG();
  const tp = pop(f, a, 10); if (tp > 0) { g.save(); g.translate(960, 130); g.scale(tp, tp); txt('বিদেশে যাওয়ার আগে ৩টা যাচাই', 0, 0, 64, LIME); g.restore(); }
  // placeholder slots so the opening isn't an empty screen; each fills when its card pops
  [[330, '১', 7603], [560, '২', 7888], [790, '৩', 8193]].forEach(([y, n, t], i) => {
    const k = es(f, a + 8 + i * 10, a + 24 + i * 10); if (k <= 0 || f >= t + 4) return;
    g.save(); g.globalAlpha = 0.5 * k; g.translate(960, y + 20 * (1 - k));
    rbox(-700, -78, 1400, 156, 30, 'rgba(30,40,40,.55)', 3, '#3d5a4a'); circ(g, -620, 0, 50, '#3d5a4a', 0); txt(n, -620, 4, 60, '#9fd8a0');
    g.fillStyle = 'rgba(159,216,160,.25)'; g.fillRect(-540, -40, 520, 26); g.fillRect(-540, 24, 760, 18); g.restore();
  });
  card(960, 330, '১', 'এজেন্সির সরকারি লাইসেন্স আছে?', 'মিলিয়ে নিন: প্রবাসী কল্যাণ মন্ত্রণালয় • বিএমইটি ওয়েবসাইট', pop(f, 7603, 10));
  card(960, 560, '২', 'ভিসাটা কোন ধরনের? কাজের, নাকি ঘোরার?', 'চেক করুন: যে দেশে যাচ্ছেন, তার অফিসিয়াল ইমিগ্রেশন সাইট', pop(f, 7888, 10));
  card(960, 790, '৩', 'বিএমইটি ইমিগ্রেশন ক্লিয়ারেন্স + লিখিত চুক্তি', 'পাসপোর্ট কখনো অন্যের কাছে রাখবেন না', pop(f, 8193, 10));
  if (f >= 8357) { const p = pop(f, 8357, 8); g.save(); g.translate(1720, 860); g.scale(p, p); passport(0, 0, 0.6, 0.1); g.restore(); }
}
function shEnd(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#1e2a48', '#3a2e48']); g.fillRect(-300, -300, W + 600, H + 600);
  radio(960, 560, 1.3, { glow: 0.6 + 0.15 * Math.sin(NF * 0.08) });
  if (f >= 8568) { const p = pop(f, 8568, 10); g.save(); g.translate(960, 170); g.scale(p, p); txt('একটা মিথ্যা কাগজের জন্য…', 0, 0, 64, '#ffe6b0'); g.restore(); }
  if (f >= 8652) big(f, 8652, 'আর কোনো শাওন যেন দূরের মানুষ না হয়', '#c0392b', 62, 8759 - 8652 + 6, 860);
  chip(f, 8759, 'যার কাজে লাগবে, তাকে পাঠিয়ে দিন', 960, 860, '#2f6a5a', 8868 - 8759);
  chip(f, 8868, 'কমেন্টে বলুন: শাওন কি ঠিক করেছিল?', 960, 860, '#a3352c');
}

const SHOTS = [
  [0, shAirport, 'cold'], [217, shBus, 'night'],
  [585, shHomeDawn, 'dawn'], [869, shMaCry, 'dawn'], [978, shHug, 'warm'],
  [1515, shShutter, 'day'], [1606, shDrawer, 'warm'], [1799, shAcross, 'day'], [2170, shHideShop, 'eve'],
  [2278, shShadow, 'eve'], [2391, shMituDoor, 'eve'], [2782, shMituCU, 'eve'],
  [3320, shTwoRoads, 'warm'], [3609, shGuilt, 'cold'], [3792, shWindowRashed, 'day'], [3938, shBreath, 'eve'], [4069, shLie, 'cold'], [4302, shMituSmile, 'eve'], [4587, shWalkAway, 'eve'],
  [4686, shCandle, 'night'], [5162, shLetter, 'warm'], [5691, shHoldNote, 'night'], [5809, shTwoPeople, 'night'],
  [6166, shRepair, 'day'], [6353, shKid, 'day'], [6484, shNoteIn, 'warm'], [6783, shRadioPlays, 'dawn'], [6891, shTownMorning, 'dawn'],
  [7042, shExplain, 'night'], [7479, shChecks, 'night'], [8486, shEnd, 'night'],
].map(([a, fn, tone]) => ({ a, fn, tone }));
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);

const GRADE = { warm: 'brightness(1.04) saturate(1.05)', day: 'brightness(1.06) saturate(1.08)', eve: 'brightness(1.0) saturate(0.98)', night: 'brightness(1.02) saturate(0.95)', danger: 'brightness(1.0) saturate(0.9) hue-rotate(-8deg)', cold: 'brightness(0.96) saturate(0.7)', dawn: 'brightness(1.06) saturate(1.1)' };
const TINT = { warm: ['#ffe2b8', 0.1], day: ['#ffe8c8', 0.06], eve: ['#ffb880', 0.16], night: ['#6a80c8', 0.14], danger: ['#a8d8a0', 0.14], cold: ['#a8b4d0', 0.2], dawn: ['#ffc890', 0.14] };

window.renderFrame = function (nf) {
  NF = clamp(nf, 0, NN - 1); let f = MAP[NF];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  f = clamp(f, 0, N - 1); BIG = null; CHIPS = [];
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  const dk = (f - sh.a) / Math.max(1, sh.b - sh.a), dz = 1 + 0.035 * dk + 0.003 * Math.sin(NF * 0.07);
  g.save(); g.translate(960, 540); g.scale(dz, dz); g.translate(-960 + Math.sin(NF * 0.031) * 4, -540 + Math.cos(NF * 0.027) * 3); sh.fn(f, sh.a, sh.b); g.restore();
  ctx.save(); ctx.filter = GRADE[sh.tone]; ctx.drawImage(sc, 0, 0); ctx.restore();
  const t = TINT[sh.tone]; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = t[1]; ctx.fillStyle = t[0]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(960, 540, 600, 960, 540, 1200); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.1 + es(f, N - 20, N - 1) * 0.6})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx, f);
  const lf = f - sh.a; if (lf < 5 && f > 3) { ctx.globalAlpha = (1 - lf / 5) * 0.35; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (f < 12) { ctx.globalAlpha = 1 - f / 12; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const ador = new FontFace('Ador', 'url(ador.ttf)', { weight: '700' });
Promise.all([ador.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(e => console.log('font ' + e)).then(() => { window.ready = true; });
