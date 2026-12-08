// Ferar Ticket — Episode 3 "ফেরার টিকিট". 1920x1080, 30 fps, frame-based and deterministic.
import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, drawHead, CAST, cup } from './rig.js';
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
const TK = { sohelY: 'sohel', sohelW: 'sohel', ammi: 'ma', ammiSick: 'ma' };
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
  c.globalAlpha = 0.9; c.fillStyle = 'rgba(30,24,22,.55)'; c.beginPath(); c.roundRect(36, 30, 400, 58, 29); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#ffe6b0'; c.font = `bold 32px ${FONT}`; c.fillText("Amin's Hub  •  কার্টুন গল্প", 236, 60);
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


// ================= ৩২ কেজির লাগেজ =================
Object.assign(CAST, {
  mizan:  { skin: '#9c6844', skinsh: '#82553a', hair: 'part', hairCol: '#16110f', facial: 'chin', beardCol: '#2a201a', faceW: 0.94, nose: 'small', top: 'shirt', topCol: '#7a98a8', sleeve: 'long', bottom: 'trousers', pants: '#4a4f5a', shoes: '#2a2220' },
  mizanW: { skin: '#94603e', skinsh: '#7a4e32', hair: 'hat', hairCol: '#f2b632', facial: 'chin', beardCol: '#2a201a', faceW: 0.94, nose: 'small', top: 'shirt', topCol: '#2f5f9a', sleeve: 'long', bottom: 'trousers', pants: '#2a3348', shoes: '#2a2220' },
  mizanY: { skin: '#ad7a52', skinsh: '#916340', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.92, nose: 'small', top: 'shirt', topCol: '#b8584a', sleeve: 'long', bottom: 'trousers', pants: '#3a4a66', shoes: '#2a2220' },
  abba:   { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'bald', hairCol: '#dcd8d0', facial: 'beard', beardCol: '#e6e2da', faceW: 0.98, nose: 'small', top: 'panjabi', topCol: '#f2efe6', sleeve: 'long', bottom: 'lungi', pants: '#5a6a8a' },
  rasel:  { skin: '#b07a52', skinsh: '#946240', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.92, nose: 'small', top: 'shirt', topCol: '#e0a030', sleeve: 'short', bottom: 'trousers', pants: '#34405a', shoes: 'sandal' },
  shila:  { skin: '#b98258', skinsh: '#9c6a46', hair: 'bun', hairCol: '#16110f', facial: 'none', faceW: 0.88, nose: 'small', brow: 6, top: 'saree', topCol: '#c8457a', blouse: '#2f6a5a', sleeve: 'short', sleeveCol: '#2f6a5a', bottom: 'saree', pants: '#c8457a', border: '#f2c230', noDot: true },
  tuhin:  { skin: '#b07a52', skinsh: '#946240', hair: 'short', hairCol: '#16110f', facial: 'none', faceW: 1.25, faceH: 1.25, nose: 'small', top: 'shirt', topCol: '#4aa0d8', sleeve: 'short', bottom: 'trousers', pants: '#e8c050', shoes: 'sandal' },
  rel1:   { skin: '#a06c48', skinsh: '#86583a', hair: 'short', hairCol: '#16110f', facial: 'moustache', beardCol: '#16110f', faceW: 1.02, top: 'panjabi', topCol: '#9ac0a0', sleeve: 'long', bottom: 'trousers', pants: '#e6e0d0', shoes: 'sandal' },
  rel2:   { skin: '#b98258', skinsh: '#9c6a46', hair: 'long', hairCol: '#16110f', facial: 'none', faceW: 0.9, nose: 'small', brow: 6, top: 'kameez', topCol: '#8a6ac8', orna: '#f6d27a', sleeve: 'short', sleeveCol: '#8a6ac8', bottom: 'trousers', pants: '#f6d27a', shoes: 'sandal' },
  bhabi:  { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'bun', hairCol: '#16110f', faceW: 0.96, nose: 'small', brow: 6, top: 'saree', topCol: '#3f8a9a', blouse: '#e8b83a', sleeve: 'short', sleeveCol: '#e8b83a', bottom: 'saree', pants: '#3f8a9a', border: '#e8b83a', noDot: true },
});
TK.mizanW = 'mizan'; TK.mizanY = 'mizan';

// ---------- phone UI (from ep1 of the slot) ----------
const GREEN = '#25a366', DGREEN = '#1d6b4e';
function badge(x, y, r, n, pulse = 0) { const s = 1 + pulse * 0.12 * Math.abs(Math.sin(NF * 0.2)); g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, r, GREEN, 4, '#ffffff'); txt(BN(n), 0, r * 0.08, r * 1.05, '#ffffff'); g.restore(); }
function bigPhone(x, y, s, fn, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(-206, -414, 440, 860, 50); g.fill();
  rbox(-220, -430, 440, 860, 50, '#1d1d22', 6); rbox(-200, -404, 400, 808, 30, '#efe8dc', 0);
  g.save(); g.beginPath(); g.roundRect(-200, -404, 400, 808, 30); g.clip(); if (fn) fn(); g.restore();
  rbox(-50, -420, 100, 12, 6, '#333', 0); g.restore();
}
function inset(x, y, w, h, k, fn, label) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 14, w, h, 30); g.fill();
  rbox(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 36, '#fffaf0', 5);
  g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.clip(); { const us = Math.max(w / 1920, h / 1080); g.scale(us, us); g.translate(-960, -540); } fn(); g.restore();
  if (label) { g.font = `bold 40px ${FONT}`; const lw = g.measureText(label).width + 50; rbox(-lw / 2, -h / 2 - 36, lw, 64, 32, '#c0392b', 4); txt(label, 0, -h / 2 - 3, 40, '#fff'); }
  g.restore();
}
function labelTop(f, a, text, dur = 120, col = '#c0392b') { big(f, a, text, col, 74, dur, 130); }
function teacup(x, y, s, steam = 1) { cup(g, x, y, s); for (let i = 0; i < 3; i++) { const t = (NF * 0.015 + i / 3) % 1; g.globalAlpha = (1 - t) * 0.5 * steam; circ(g, x + Math.sin(t * 6 + i) * 10 * s, y - 50 * s - t * 100 * s, (8 + t * 16) * s, '#ffffff', 0); } g.globalAlpha = 1; }
function bubble(x, y, text, k = 1, w = 0, col = '#3a2c26') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = `bold 46px ${FONT}`; const bw = w || g.measureText(text).width + 70; rbox(-bw / 2, -55, bw, 104, 40, '#fffaf0', 5); P(g, 'M-40,46 L-70,96 L0,46 Z', '#fffaf0', 5); box(-48, 40, 56, 12, '#fffaf0', 0); txt(text, 0, -2, 46, col); g.restore(); }

// group chat
const FAM = [
  ['রাসেল', '#e0a030', ['ভাইয়া, এইবার আইফোন 🙏', 'পনেরো প্রো হইলেই হইবো']],
  ['শিলা', '#c8457a', ['পারফিউম + দুলাভাইয়ের ঘড়ি', 'তুহিনের রিমোটের গাড়ি!']],
  ['চাচাতো ভাই', '#5a8a5a', ['আমার জন্য একটা ঘড়ি ভাই']],
  ['মামাতো বোন', '#8a6ac8', ['চকলেট আর কসমেটিকস']],
  ['পাশের বাড়ির ভাবি', '#3f8a9a', ['একটা কম্বল আইনো']],
  ['ফুপু', '#a85a3a', ['খেজুর আর জায়নামাজ']],
  ['ছোট মামা', '#4a6aa8', ['পাওয়ার ব্যাংক']],
];
function groupHeader() { box(-200, -404, 400, 120, DGREEN, 0); circ(g, -140, -344, 34, '#f4e6c8', 3, '#fff'); txt('❤', -140, -340, 34, '#c0392b'); txt('আমাদের পরিবার', -90, -360, 32, '#fff', 'left'); txt('১১ জন সদস্য', -90, -322, 22, '#cfe8dc', 'left'); }
function famMsg(y, i, k = 1) {
  if (k <= 0) return; const [nm, col, lines] = FAM[i]; const h = 46 + lines.length * 36;
  g.save(); g.globalAlpha = Math.min(1, k); rbox(-186, y, 330, h, 18, '#ffffff', 2, 'rgba(60,50,40,.3)');
  txt(nm, -170, y + 22, 22, col, 'left'); lines.forEach((l, j) => txt(l, -170, y + 58 + j * 36, 26, '#2a2420', 'left'));
  g.restore(); return h;
}
function sentTicket(y) { rbox(-60, y, 246, 70, 18, '#d8f4c0', 2, 'rgba(60,50,40,.3)'); txt('টিকিট কাটলাম ✈', 64, y + 36, 26, '#2a2420'); }
function groupChat(f, shown, scroll = 0) {
  groupHeader();
  g.save(); g.beginPath(); g.rect(-200, -284, 400, 688); g.clip(); g.translate(0, -scroll);
  sentTicket(-260); let y = -170;
  for (let i = 0; i < FAM.length; i++) { const k = seg(f, shown[i] ?? 1e9, (shown[i] ?? 1e9) + 6); if (k > 0) y += famMsg(y, i, k) + 16; }
  g.restore();
}

// ---------- props ----------
const CASE = '#2f6fb0', CASE2 = '#24578c';
function suitcase(x, y, s, o = {}) { // upright, wheels at y
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  circ(g, -120, 0, 16, '#2a2a30', 4); circ(g, 120, 0, 16, '#2a2a30', 4);
  P(g, 'M-50,-420 L-50,-480 L50,-480 L50,-420', null, 10, '#3a3a44');
  rbox(-170, -420, 340, 410, 34, CASE, 6);
  for (let i = -2; i <= 2; i++) P(g, `M${i * 56},-400 L${i * 56},-30`, null, 5, CASE2);
  rbox(-170, -240, 340, 24, 4, CASE2, 3);
  if (o.tag !== false) { g.save(); g.translate(120, -430); g.rotate(0.25); P(g, 'M0,0 L-10,40', null, 3); rbox(-60, 40, 110, 64, 8, '#f2c230', 4); txt('৩২ কেজি', -5, 72, 24, '#2a2420'); g.restore(); }
  g.restore();
}
function caseOpen(x, y, s, fn, lid = 1) { // top-down open suitcase; fn draws contents in -300..300 x -180..180
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.roundRect(-316, -190 + 18, 640, 390, 40); g.fill();
  if (lid) { rbox(-320, -200 - 400 * lid, 640, 400 * lid, 40, CASE, 6); for (let i = -2; i <= 2; i++) P(g, `M${i * 100},${-190 - 380 * lid} L${i * 100},-210`, null, 5, CASE2); }
  rbox(-320, -200, 640, 400, 40, CASE, 6); rbox(-296, -176, 592, 352, 26, '#1e3456', 0);
  g.save(); g.beginPath(); g.roundRect(-296, -176, 592, 352, 26); g.clip(); if (fn) fn(); g.restore();
  g.restore();
}
function checkShirt(x, y, s, rot = 0, mended = 0) { // folded checked shirt, torn collar
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rbox(-130, -90, 260, 190, 14, '#b8584a', 5);
  g.save(); g.beginPath(); g.roundRect(-130, -90, 260, 190, 14); g.clip();
  for (let i = -4; i <= 4; i++) { P(g, `M${i * 32},-90 L${i * 32},100`, null, 7, 'rgba(250,230,200,.35)'); P(g, `M-130,${i * 32} L130,${i * 32}`, null, 7, 'rgba(80,30,25,.3)'); }
  g.restore(); rbox(-130, -90, 260, 190, 14, null, 5);
  P(g, 'M-70,-90 L0,-40 L70,-90 L48,-110 L0,-70 L-48,-110 Z', '#c86a5a', 5);
  P(g, 'M0,-40 L0,96', null, 3, 'rgba(60,20,15,.5)'); for (let i = 0; i < 4; i++) circ(g, 10, -20 + i * 34, 5, '#f4e6c8', 2);
  if (!mended) P(g, 'M22,-96 l8,10 l-6,6 l10,8 l-6,8 l12,6', null, 4, '#3a1a14');
  else for (let i = 0; i < 5; i++) P(g, `M${18 + i * 7},-98 l6,14`, null, 3, '#f4e6c8');
  g.restore();
}
function item(kind, x, y, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (kind === 'phone') { rbox(-60, -90, 120, 180, 14, '#f4f4f0', 5); rbox(-36, -60, 72, 120, 10, '#2a2a30', 3); txt('১৩', 0, 50, 30, '#c0392b'); }
  else if (kind === 'perfume') { rbox(-40, -40, 80, 100, 14, 'rgba(255,190,220,.9)', 5); box(-16, -70, 32, 30, '#c9a04a', 4); rbox(-22, -86, 44, 20, 6, '#2a2420', 3); }
  else if (kind === 'watch') { box(-20, -80, 40, 160, '#5a3a2a', 4); circ(g, 0, 0, 44, '#d8c070', 5); circ(g, 0, 0, 32, '#fbf8f0', 3); P(g, 'M0,0 L0,-22 M0,0 L16,8', null, 4); }
  else if (kind === 'car') { rbox(-80, -30, 160, 60, 16, '#d8433a', 5); rbox(-40, -60, 80, 36, 10, '#bfe0f0', 4); circ(g, -48, 34, 20, '#2a2a30', 4); circ(g, 48, 34, 20, '#2a2a30', 4); }
  else if (kind === 'saree') { rbox(-90, -50, 180, 100, 8, '#3f8a5a', 5); box(-90, 22, 180, 20, '#f2c230', 3); }
  else if (kind === 'choc') { rbox(-80, -40, 160, 80, 8, '#6a3a24', 5); txt('CHOCO', 0, 2, 26, '#f2c230'); }
  else if (kind === 'blanket') { rbox(-100, -60, 200, 120, 30, '#8a5aa8', 5); P(g, 'M-100,0 L100,0 M-100,-30 L100,-30 M-100,30 L100,30', null, 4, 'rgba(255,255,255,.4)'); }
  else if (kind === 'dates') { rbox(-80, -50, 160, 100, 12, '#c9a04a', 5); for (let i = 0; i < 6; i++) circ(g, -50 + (i % 3) * 50, -14 + Math.floor(i / 3) * 34, 14, '#6a3a24', 2); }
  else if (kind === 'power') { rbox(-50, -80, 100, 160, 16, '#3a3a44', 5); circ(g, 0, -40, 10, '#25a366', 0); }
  else if (kind === 'shoe') { P(g, 'M-90,20 C-90,-30 -40,-40 -10,-40 C20,-10 60,-10 90,0 L90,30 L-90,30 Z', '#8a5a32', 5); P(g, 'M-90,30 L90,30', null, 8, '#2a2420'); }
  g.restore();
}
const ITEMS = ['phone', 'perfume', 'watch', 'car', 'saree', 'choc', 'blanket', 'dates', 'power', 'watch', 'perfume', 'choc', 'saree', 'dates', 'car', 'choc', 'blanket', 'power', 'perfume', 'saree', 'watch', 'dates', 'choc', 'phone', 'blanket'];
function packed(n, f) { for (let i = 0; i < Math.min(n, 25); i++) { const c = i % 5, r = Math.floor(i / 5); item(ITEMS[i], -236 + c * 118 + (r % 2) * 16, -132 + r * 66 - 20, 0.52, (rnd(i) - 0.5) * 0.5); } }
function lantern(x, y, s, a = 1) { g.save(); g.translate(x, y); g.scale(s, s); glow(0, -40, 520, '#ffcf7a', 0.7 * a); P(g, 'M-40,-130 C-40,-170 40,-170 40,-130', null, 6); box(-50, -130, 100, 16, '#5a4a3a', 4); P(g, 'M-38,-114 C-56,-60 -56,0 -38,40 L38,40 C56,0 56,-60 38,-114 Z', 'rgba(255,236,190,.85)', 5); P(g, 'M0,-30 C-10,-50 10,-70 0,-90', null, 0); circ(g, 0, -40, 14, '#fff3c0', 0); box(-56, 40, 112, 30, '#5a4a3a', 4); g.restore(); }
function choki(x, y, s, w = 700) { g.save(); g.translate(x, y); g.scale(s, s); box(-w / 2, -40, w, 40, '#8a5a32', 5); box(-w / 2 + 20, 0, 24, 120, '#6a4428', 4); box(w / 2 - 44, 0, 24, 120, '#6a4428', 4); g.restore(); }
function needle(x0, y0, k) { const nx = x0 + Math.sin(k * 6.28) * 60, ny = y0 - 40 - Math.abs(Math.cos(k * 6.28)) * 80; P(g, `M${x0},${y0} Q${(x0 + nx) / 2},${ny - 40} ${nx},${ny}`, null, 2, '#f4f0e6'); P(g, `M${nx},${ny} l14,-30`, null, 3, '#c9c4b6'); }
function ricePlate(x, y, s, steam = 0) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-140,0 C-140,40 140,40 140,0 Z', '#f4f4f0', 5); g.fillStyle = '#f4f4f0'; g.beginPath(); g.ellipse(0, 0, 140, 34, 0, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 18; i++) circ(g, -70 + rnd(i) * 120, -12 + rnd(i + 5) * 14, 10, '#fbf8ee', 2); circ(g, 70, -4, 24, '#c9a04a', 3); g.restore(); if (steam) teacup; }
function acUnit(x, y, s, fanA = 0) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-150, -110, 300, 220, 12, '#e8e8e4', 5); circ(g, -30, 0, 80, '#8a8a8e', 4); g.save(); g.translate(-30, 0); g.rotate(fanA); for (let i = 0; i < 3; i++) { g.rotate(2.09); P(g, 'M0,0 C20,-10 60,-14 70,0 C60,14 20,10 0,0 Z', '#d0d0d4', 3); } g.restore(); for (let i = 0; i < 6; i++) P(g, `M70,${-80 + i * 30} L130,${-80 + i * 30}`, null, 4, '#a8a8ac'); g.restore(); }
function wrench(x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); box(-8, -10, 16, 110, '#9aa0a8', 4); P(g, 'M-26,-10 L-26,-40 L-10,-50 L-10,-24 L10,-24 L10,-50 L26,-40 L26,-10 Z', '#9aa0a8', 4); g.restore(); }

// ---------- sets ----------
function beltBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#243050', '#34446a', '#5a6680']); g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 8; i++) { rbox(80 + i * 240, 40, 150, 18, 9, '#eaf2ff', 0); g.globalAlpha = 0.08; circ(g, 155 + i * 240, 60, 120, '#eaf2ff', 0); g.globalAlpha = 1; }
  rbox(640, 130, 640, 80, 10, '#f2c230', 5); txt('ব্যাগেজ বেল্ট ৪  •  DUBAI', 960, 172, 40, '#1a1a1a');
  box(-100, 260, W + 200, 300, '#1a2342', 0); for (let i = 0; i < 12; i++) P(g, `M${-100 + i * 190},260 L${-100 + i * 190},560`, null, 6, '#46557a');
  g.fillStyle = grad(0, 560, 0, H, ['#7a8296', '#9aa0b0']); g.fillRect(-300, 560, W + 600, 800);
  box(-300, 640, W + 600, 40, '#5a5e6a', 5); box(-300, 680, W + 600, 120, '#2a2c34', 5);
  for (let i = 0; i < 30; i++) { const x = ((i * 110 - NF * 4) % 3300 + 3300) % 3300 - 300; P(g, `M${x},684 L${x - 20},796`, null, 4, '#3e4250'); }
}
function dubaiRoof(f, night = 0) {
  g.fillStyle = grad(0, 0, 0, 700, night ? ['#141c3a', '#2a3060', '#4a3a5a'] : ['#f2c890', '#fbe6b8', '#fdf3dc']); g.fillRect(-300, -300, W + 600, 1100);
  if (!night) { circ(g, 1600, 170, 90, '#fff6d0', 0); glow(1600, 170, 420, '#fff2b0', 0.6); } else for (let i = 0; i < 30; i++) circ(g, rnd(i) * W, rnd(i + 1) * 300, 1.5 + rnd(i + 2) * 2, '#fff8e0', 0);
  const tw = [[60, 300, 150], [260, 420, 130], [440, 260, 170], [700, 520, 120], [900, 340, 150], [1120, 640, 70], [1300, 380, 160], [1520, 300, 140], [1760, 460, 150]];
  tw.forEach(([x, h, w], i) => { const col = night ? '#22284a' : ['#c8b8a8', '#b8c0c8', '#d0c0b0'][i % 3]; if (i === 5) { P(g, `M${x - 40},700 L${x - 20},${700 - h} L${x},${640 - h} L${x + 20},${700 - h} L${x + 40},700 Z`, col, 4); return; } box(x - w / 2, 700 - h, w, h, col, 4); for (let r = 0; r < h / 46 - 1; r++) for (let c = 0; c < w / 34 - 1; c++) if (rnd(i * 77 + r * 13 + c) > (night ? 0.5 : 0.2)) box(x - w / 2 + 12 + c * 34, 700 - h + 18 + r * 46, 16, 22, night ? 'rgba(255,214,140,.9)' : 'rgba(120,160,190,.55)', 0); });
  g.fillStyle = night ? '#4a4a5a' : '#cdbfae'; g.fillRect(-300, 700, W + 600, 600); P(g, 'M-300,700 L2300,700', null, 5);
  if (!night) { g.globalAlpha = 0.12; g.fillStyle = '#ff9a40'; g.fillRect(-300, -300, W + 600, H + 600); g.globalAlpha = 1; }
}
function bunkB(x, y, s, col = '#c9c0b0') { g.save(); g.translate(x, y); g.scale(s, s); for (const yy of [-260, 0]) { box(-180, yy - 40, 360, 40, '#6a6e78', 4); rbox(-170, yy - 70, 340, 34, 10, col, 3); rbox(-160, yy - 92, 90, 30, 12, '#f4eef0', 3); } box(-190, -340, 16, 360, '#5a5e68', 3); box(174, -340, 16, 360, '#5a5e68', 3); g.restore(); }
function room6(f, dark = 0) {
  g.fillStyle = '#8a8270'; g.fillRect(-300, -300, W + 600, H + 600);
  box(1560, 120, 220, 170, dark ? '#1c2448' : '#bfe0f0', 6); P(g, 'M1670,120 L1670,290', null, 5);
  P(g, 'M-100,330 L2100,300', null, 3); for (let i = 0; i < 9; i++) { const x = 60 + i * 200; P(g, `M${x},${328 - i * 3} L${x + 18},${400 - i * 3} L${x + 100},${400 - i * 3} L${x + 118},${326 - i * 3}`, ['#c0392b', '#5a7aa8', '#e8b83a', '#3f8a5a', '#a88a6a'][i % 5], 3); }
  g.fillStyle = '#6a6254'; g.fillRect(-300, 760, W + 600, 600);
  [[300, '#c9c0b0'], [960, '#b8b0c8'], [1620, '#c8b8a0']].forEach(([x, c]) => bunkB(x, 800, 1, c));
  if (dark) { g.fillStyle = `rgba(14,18,40,${dark})`; g.fillRect(-300, -300, W + 600, H + 600); } else bulb(960, 90, f, 0.6);
}
function mallBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#f4f0ea', '#e8e2da']); g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 6; i++) { rbox(60 + i * 320, 40, 200, 14, 7, '#fffbe8', 0); glow(160 + i * 320, 50, 160, '#fff6d0', 0.4); }
  const shops = [[120, 'জুতা', '#3a6a8a'], [700, 'PERFUME', '#8a3a6a'], [1280, 'ELECTRONICS', '#2a2a34']];
  shops.forEach(([x, nm, col]) => { box(x, 150, 520, 70, col, 5); txt(nm, x + 260, 186, 38, '#fff'); box(x, 220, 520, 440, '#dfeef4', 5); P(g, `M${x + 260},220 L${x + 260},660`, null, 4); for (let k = 0; k < 2; k++) box(x + 30, 380 + k * 140, 460, 14, '#b8a890', 3); });
  g.fillStyle = '#d8d0c4'; g.fillRect(-300, 660, W + 600, 600); for (let i = 0; i < 12; i++) P(g, `M${i * 200 - 200},660 L${i * 320 - 900},1200`, null, 2, 'rgba(255,255,255,.4)');
}
function veranda(f, mode = 'day') { // mode: day, night, fog
  const sky = mode === 'night' ? ['#141c3a', '#26305a'] : mode === 'fog' ? ['#dfe4e6', '#f0efe8'] : ['#bfe2f2', '#fdf4e2'];
  g.fillStyle = grad(0, 0, 0, 700, sky); g.fillRect(-300, -300, W + 600, 1100);
  if (mode === 'night') for (let i = 0; i < 40; i++) circ(g, rnd(i) * W, rnd(i + 1) * 300, 1.5 + rnd(i + 2) * 2, '#fff8e0', 0);
  circ(g, 1720, 360, 190, mode === 'night' ? '#22384a' : '#5f9a52', 5); box(1706, 360, 30, 360, '#6a4a32', 4);
  box(-300, 120, 1900, 620, mode === 'night' ? '#6a6070' : '#e8d0ae', 6);
  P(g, 'M-300,130 L1600,130 L1640,60 L-300,60 Z', mode === 'night' ? '#4a4450' : '#9a6a44', 6);
  for (const x of [80, 620, 1160]) box(x, 130, 34, 610, mode === 'night' ? '#5a5060' : '#c8a87a', 4);
  rbox(760, 300, 170, 440, 6, mode === 'night' ? '#3a2e2a' : '#7a5236', 5); box(260, 300, 220, 170, mode === 'night' ? '#2a2440' : '#4a3a2a', 5); P(g, 'M370,300 L370,470', null, 4);
  box(-300, 740, 1940, 60, mode === 'night' ? '#5a5462' : '#d8c4a4', 5);
  g.fillStyle = mode === 'night' ? '#4a4656' : '#e0c49a'; g.fillRect(-300, 800, W + 600, 600);
  if (mode === 'night') { g.fillStyle = 'rgba(12,14,40,.35)'; g.fillRect(-300, -300, W + 600, H + 600); }
  if (mode === 'fog') { for (let i = 0; i < 6; i++) { g.globalAlpha = 0.35; cloud(((i * 420 + NF * 0.6) % 2600) - 300, 700 + (i % 2) * 120, 1.6, '#ffffff'); } g.globalAlpha = 1; }
}
function gateYard(f) { courtyardBG(f, 0, 0); box(-300, 600, 260, 260, '#8a6a4a', 5); }
function darkCard(c1 = '#1e2a48', c2 = '#3a2e48') { g.fillStyle = grad(0, 0, 0, H, [c1, c2]); g.fillRect(-300, -300, W + 600, H + 600); }

// ================= shots =================
// 1. hook
function shBelt(f, a) {
  beltBG(f);
  for (let i = 0; i < 4; i++) { const x = ((i * 600 - f * 4) % 2400 + 2400) % 2400 - 300; if (Math.abs(x - 960) > 260) { g.save(); g.translate(x, 720); g.scale(0.5, 0.36); rbox(-170, -200, 340, 220, 30, ['#3a3a44', '#8a3a3a', '#3a6a4a', '#5a4a7a'][i], 6); g.restore(); } }
  const k = es(f, 0, 60), lift = es(f, 64, 96);
  const cx = lerp(1700, 1000, k) - lift * 120, cy = 760 + lift * 200;
  who(f, 'mizan', 560, 1120, 0.95, { handR: [lerp(200, 380, k), lerp(260, 140, k)], handL: [lerp(-60, 280, lift), lerp(380, 160, lift)], lean: 0.08 * lift, face: { ex: 'neutral', look: [8, 6], lid: 0.45, talk: 0 } });
  suitcase(cx, cy, 0.62, { rot: Math.PI / 2 * (1 - lift) });
  big(f, 10, '৩২ কেজি', '#c0392b', 130, 100, 230);
}
function shXray(f, a) {
  darkCard('#16203a', '#24304e');
  caseOpen(960, 560, 1.35, () => { const n = Math.round(lerp(0, 25, seg(f, 118, 156))); packed(n, f); if (f >= 163) { g.globalAlpha = es(f, 163, 190) * 0.6; g.fillStyle = '#0a1020'; g.fillRect(-300, -180, 600, 220); g.globalAlpha = 1; } checkShirt(60, 120, 0.7, 0.06); }, 0);
  if (f >= 118) chip(f, 118, `${BN(Math.round(lerp(0, 25, seg(f, 118, 156))))}টা জিনিস  •  ১১ জন মানুষ`, 960, 100, '#2f5a7a');
  if (f >= 200) { glow(960 + 60 * 1.35, 560 + 120 * 1.35, 220, '#ffd890', 0.5 * es(f, 200, 220)); }
  if (f >= 248) chip(f, 248, 'কারো লিস্টে ছিল না', 960, 980, '#a3352c');
}
// 2. Mizan
function shRoofAC(f, a) {
  dubaiRoof(f); labelTop(f, 380, 'দুবাই  •  ৯ বছর', 150, '#2f5a7a');
  acUnit(1180, 880, 1.2, NF * 0.5); acUnit(1600, 880, 1.0, NF * 0.4);
  who(f, 'mizanW', 820, 1180, 0.95, { handR: [250, 240 + Math.sin(NF * 0.25) * 20], handL: [200, 300], lean: 0.12, face: { ex: 'neutral', look: [10, 8], lid: 0.4, talk: 0 } });
  const [hx, hy] = hw(820, 1180, 0.95, [250, 240 + Math.sin(NF * 0.25) * 20], false); wrench(hx, hy, 0.9, 0.6 + Math.sin(NF * 0.25) * 0.3);
  for (let i = 0; i < 3; i++) { const t = (NF * 0.05 + i / 3) % 1; tear(780 + i * 30, 1180 - 690 * 0.95 + t * 30, t, 0.7); }
  if (f >= 497) chip(f, 497, 'দিনে ছাদের রোদে', 960, 980, '#a3352c');
}
function shRoom6(f, a) {
  room6(f, 0.45); labelTop(f, 572, 'এক রুমে ৬ জন', 70, '#2f5a7a');
  const P6 = [[300, 800 - 330], [300, 800 - 70], [960, 800 - 330], [960, 800 - 70], [1620, 800 - 330], [1620, 800 - 70]];
  P6.forEach(([x, y], i) => { g.save(); g.translate(x - 70, y + 10); g.rotate(-1.45); who(f, ['w1', 'w2', 'ex1', 'mizan', 'w1', 'w2'][i], 0, 300, 0.42, { shadow: false, noLegs: true, face: { ex: 'neutral', lid: i === 3 ? 0.6 : 1, talk: 0 } }); g.restore(); });
}
function shVisits(f, a) {
  darkCard('#f4ead8', '#efe0c4');
  txt('৯ বছরে দেশে যাওয়া', 960, 190, 70, '#3a2c26');
  const x0 = 260, x1 = 1660; P(g, `M${x0},560 L${x1},560`, null, 10, '#8a6a4a');
  for (let i = 0; i <= 9; i++) { const x = lerp(x0, x1, i / 9); circ(g, x, 560, 14, '#fbf6e6', 4); txt(BN(i + 1), x, 630, 34, '#6a5a4a'); }
  const trips = [[2.5, 650], [6, 680], [9, 720]];
  trips.forEach(([yr, t], i) => { if (f < t) return; const p = pop(f, t, 10); g.save(); g.translate(lerp(x0, x1, yr / 9), 470); g.scale(p, p); plane(0, 0, 0.28, 1); g.restore(); if (i === 2) txt('এবার', lerp(x0, x1, 1), 380, 44, '#c0392b'); });
  if (f >= 769) chip(f, 769, 'ছুটি: ২৫ দিন', 960, 860, '#a3352c');
}
// 3. the list
function shTicket(f, a) {
  room6(f, 0.3);
  who(f, 'mizan', 960, 1420, 1.15, { noLegs: true, shadow: false, handR: [90, 30], face: { ex: 'calm', look: [6, 8], lid: 0.3, talk: 0 } });
  const [px, py] = hw(960, 1420, 1.15, [96, 30], false); glow(px, py, 130, '#c8f0ff', 0.5); phone(px, py, 0.4, '#c8f0ff');
  inset(1460, 460, 520, 600, pop(f, 920, 10), () => { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, W, H); g.save(); g.translate(960, 540); g.scale(1.3, 1.3); groupChat(f, []); g.restore(); });
}
function shGroupChat(f, a) {
  darkCard('#1e2440', '#2e3458');
  const sh = [1022, 1210, 1455, 1490, 1520, 1570, 1600];
  const sc = seg(f, 1565, 1650) * 560;
  bigPhone(560, 560, 1.12, () => groupChat(f, sh, sc));
  const n = sh.filter(t => f >= t).length;
  if (n) { g.save(); g.translate(880, 200); badge(0, 0, 54, n + (f >= 1455 ? 4 : 0), 0.4); g.restore(); }
  // who is asking
  if (f < 1200) inset(1380, 560, 760, 700, pop(f, 1020, 10), () => { courtyardBG(NF); who(NF, 'rasel', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [120, 60], face: { ex: 'happy', look: [6, 6], talk: talkOf('rasel') } }); const [px, py] = hw(960, 1500, 1.3, [126, 56], false); phone(px, py, 0.6, '#c8f0ff'); item('phone', 1450, 360, 1.1, 0.2); }, 'রাসেল');
  else if (f < 1450) inset(1380, 560, 760, 700, pop(f, 1204, 10), () => { courtyardBG(NF); who(NF, 'shila', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [120, 60], face: { ex: 'happy', look: [6, 6], talk: talkOf('shila') } }); const [px, py] = hw(960, 1500, 1.3, [126, 56], false); phone(px, py, 0.6, '#c8f0ff'); if (NF >= 1230) item('perfume', 1420, 330, 1.3); if (NF >= 1291) item('watch', 1580, 520, 1.2); if (NF >= 1365) item('car', 1440, 700, 1.3); }, 'শিলা');
  else { const k = pop(f, 1454, 10); ['rel1', 'rel2', 'bhabi'].forEach((c, i) => { const t = [1454, 1490, 1519][i]; if (f >= t) inset(1180 + i * 260, 330 + (i % 2) * 360, 300, 300, pop(f, t, 8), () => { courtyardBG(NF); who(NF, c, 960, 1600, 1.4, { noLegs: true, shadow: false, face: { ex: 'happy', look: [0, 4], talk: 0.3 * Math.abs(Math.sin(NF * 0.9)) } }); }); }); }
}
function shAloneQ(f, a) {
  room6(f, 0.55);
  who(f, 'mizan', 960, 1950, 1.9, { shadow: false, face: { ex: 'worried', look: [0, 10], lid: 0.45, talk: 0 } });
  for (let i = 0; i < 5; i++) { const y = ((NF * 3 + i * 90) % 450); g.globalAlpha = 0.25; box(760, 640 + y * 0.2, 400, 10, '#c8f0ff', 0); } g.globalAlpha = 1;
  if (f >= 1700) bubble(1450, 380, 'ভাই, তুমি কেমন আছো?', pop(f, 1700, 10), 0, '#8a8a8a');
  if (f >= 1745) { g.save(); g.globalAlpha = es(f, 1745, 1760); P(g, 'M1150,330 L1750,430', null, 10, '#c0392b'); g.restore(); }
  if (f >= 1745) chip(f, 1745, 'কেউ জিজ্ঞেস করল না', 960, 980, '#a3352c');
}
// 4. Abba's list
function shCallAbba(f, a) {
  split(() => { room6(f, 0.3); who(f, 'mizan', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [160, 100], face: { ex: f > 2009 ? 'calm' : 'happy', look: [8, 2], lid: 0.2 } }); const [px, py] = hw(960, 1500, 1.3, [170, 90], false); phone(px, py, 0.6, '#c8f0ff'); },
        () => { g.save(); g.translate(960, 540); g.rotate(-0.06); g.translate(-960, -540); veranda(f, 'day'); who(f, 'abba', 960, 2050, 2.1, { shadow: false, face: { ex: f > 2009 ? 'happy' : 'calm', look: [-2, 0], lid: 0.3 } }); specs(960, 2050, 2.1, 0.98); g.restore(); });
  if (f >= 1957 && f < 2009) bubble(480, 260, 'একটা চশমা আনি?', pop(f, 1957, 8));
}
function shListCompare(f, a) {
  darkCard('#f4ead8', '#efe0c4');
  txt('লিস্ট', 960, 120, 70, '#3a2c26');
  const rows = [['রাসেল', 'আইফোন'], ['শিলা', 'পারফিউম, ঘড়ি, গাড়ি'], ['চাচাতো ভাই', 'ঘড়ি'], ['মামাতো বোন', 'চকলেট, কসমেটিকস'], ['পাশের বাড়ির ভাবি', 'কম্বল'], ['ফুপু', 'খেজুর, জায়নামাজ'], ['ছোট মামা', 'পাওয়ার ব্যাংক'], ['আব্বা', 'কিছু না']];
  rows.forEach(([n, t], i) => { const y = 230 + i * 92, k = pop(f, a + i * 6, 8); if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k); const last = i === rows.length - 1; if (last && f >= 2188) { glow(960, y, 520, '#ffe08a', 0.5); } txt(n, 820, y, 46, last ? '#c0392b' : '#3a2c26', 'right'); txt('—', 880, y, 46, '#8a7a6a'); txt(t, 940, y, 46, last ? '#c0392b' : '#3a2c26', 'left'); g.restore(); });
}
// 5. overtime, mall, packing
function shOvertime(f, a) {
  dubaiRoof(f, 1); labelTop(f, 2345, '৩ মাস ওভারটাইম', 140, '#2f5a7a');
  acUnit(1180, 880, 1.2, NF * 0.5); glow(1000, 560, 380, '#fff2c0', 0.5); P(g, 'M1000,700 L1000,560', null, 6); circ(g, 1000, 556, 20, '#fff3c0', 4);
  who(f, 'mizanW', 820, 1180, 0.95, { handR: [250, 240 + Math.sin(NF * 0.25) * 20], handL: [200, 300], lean: 0.12, face: { ex: 'worried', look: [10, 8], lid: 0.55, talk: 0 } });
  const [hx, hy] = hw(820, 1180, 0.95, [250, 240 + Math.sin(NF * 0.25) * 20], false); wrench(hx, hy, 0.9, 0.6 + Math.sin(NF * 0.25) * 0.3);
  if (f >= 2440) chip(f, 2440, 'রাতের শিফট', 560, 980, '#2f5a7a'); if (f >= 2470) chip(f, 2470, 'শুক্রবারেও কাজ', 1360, 980, '#a3352c');
}
function shMall(f, a) {
  mallBG(f);
  item('shoe', 380, 350, 1.3); rbox(300, 420, 160, 60, 10, '#fffaf0', 3); txt('৳ ৪,২০০', 380, 450, 30, '#3a2c26');
  item('perfume', 960, 350, 1.4); rbox(880, 430, 170, 60, 10, '#fffaf0', 3); txt('৳ ৯,৮০০', 965, 460, 30, '#c0392b');
  const mv = es(f, 2592, 2640), lv = es(f, 2656, 2690);
  who(f, 'mizan', lerp(420, 980, mv) + lv * 200, 1120, 0.95, { flip: lv > 0.5, handR: [140, mv > 0.9 ? 300 : 380], face: { ex: lv > 0 ? 'worried' : 'calm', look: [mv > 0.5 ? 6 : -4, -10], lid: 0.3, talk: 0 } });
  if (mv > 0.95) { const [px, py] = hw(lerp(420, 980, mv) + lv * 200, 1120, 0.95, [140, 300], lv > 0.5); rbox(px - 40, py, 80, 90, 8, '#8a3a6a', 4); }
  if (f >= 2520 && f < 2590) bubble(560, 200, 'নিজের জন্য একটা জুতা…', pop(f, 2520, 8));
  if (f >= 2656) { g.save(); g.globalAlpha = es(f, 2656, 2670); P(g, 'M300,300 L470,420 M470,300 L300,420', null, 12, '#c0392b'); g.restore(); chip(f, 2656, 'জুতাটা থাক', 960, 980, '#a3352c'); }
}
function shPacking(f, a) {
  room6(f, 0.35);
  caseOpen(960, 820, 1.05, () => packed(Math.round(lerp(4, 25, seg(f, 2704, 2766))), f), 1);
  const fly = [2710, 2725, 2740, 2755]; fly.forEach((t, i) => { if (f >= t && f < t + 14) { const k = es(f, t, t + 14); item(ITEMS[i * 3], lerp(1500, 900 + i * 40, k), lerp(380, 780, k) - Math.sin(k * Math.PI) * 140, 0.6); } });
  who(f, 'mizan', 1500, 1300, 1.0, { noLegs: true, shadow: false, flip: true, handR: f >= 2860 ? [230, 120] : [150, 360], face: { ex: 'calm', look: [-8, 10], lid: 0.4, talk: 0 } });
  if (f >= 2860) { const [px, py] = hw(1500, 1300, 1.0, [230, 120], true); checkShirt(px - 40, py, 0.7, -0.1); }
}
function shFlash9(f, a) {
  airportBG(f); g.fillStyle = 'rgba(200,150,90,.35)'; g.fillRect(-300, -300, W + 600, H + 600); labelTop(f, 2955, '৯ বছর আগে', 90, '#6a4a2a');
  const k = es(f, 2960, 3040);
  who(f, 'mizanY', lerp(500, 1150, k), 1080, 0.9, Object.assign({ handR: [140, 360], face: { ex: 'happy', look: [10, -4], lid: 0.15, talk: 0 } }, walk(NF, 0.24)));
  bag(lerp(500, 1150, k) + 150, 1050, 0.9);
}
function shCollar(f, a) {
  room6(f, 0.4); g.save(); g.translate(960, 560); g.scale(2.1, 2.1); g.translate(-960, -560);
  const fold = es(f, 3120, 3180);
  checkShirt(960, 560 + fold * 120, 1.1, 0.04);
  g.restore();
  if (f >= 3063) { const p = pop(f, 3063, 8); g.save(); g.translate(1035, 470); g.scale(p, p); circ(g, 0, 0, 100, null, 8, '#c0392b'); g.restore(); }
  if (f >= 3115) chip(f, 3115, 'কিন্তু ফেলতে পারে না', 960, 980, '#2f5a7a');
  if (f >= 3230) { g.fillStyle = `rgba(10,10,20,${es(f, 3230, 3320) * 0.7})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
// 6. home
function shArrive(f, a) {
  courtyardBG(f); const walkK = es(f, 3335, 3420), run = es(f, 3350, 3500), ring = es(f, 3497, 3560);
  const mx = lerp(-150, 520, walkK);
  const cx = mx + 170;
  suitcase(ring > 0 ? lerp(cx, 1000, ring) : cx, 1090, 0.5, {});
  const fam = [['rasel', 1700, 1080], ['shila', 1880, 1100], ['tuhin', 1600, 1120], ['rel1', 2000, 1060], ['rel2', 2150, 1090], ['bhabi', 2300, 1080]];
  fam.forEach(([c, x0, y], i) => { const ang = i / fam.length * Math.PI * 2; const tx = 1000 + Math.cos(ang) * 260, ty = y - 20 + Math.sin(ang) * 30; const x = lerp(x0, lerp(1250 + i * 70, tx, ring), run); who(f, c, x, ring > 0 ? lerp(y, ty, ring) : y, c === 'tuhin' ? 0.55 : 0.82, Object.assign({ flip: x > 1000, handR: [140, 200], face: { ex: 'happy', look: [x > 1000 ? -8 : 8, 6], talk: c === 'shila' ? talkOf('shila') : 0.3 * Math.abs(Math.sin(NF * 0.8 + i)) } }, run < 1 ? walk(NF + i * 5, 0.3) : {})); });
  who(f, 'mizan', mx, 1080, 0.88, Object.assign({ handR: [180, 330], face: { ex: ring > 0.3 ? 'worried' : 'happy', look: [10, 4], lid: 0.2, talk: 0 } }, walkK < 1 ? walk(NF, 0.24) : {}));
  if (f >= 3576 && f < 3720) bubble(1480, 260, 'আগে খোলো, আগে খোলো!', pop(f, 3576, 8));
}
function shCorner(f, a) {
  courtyardBG(f); const open = es(f, 3881, 3990);
  caseOpen(1100, 1000, 0.5, () => packed(25, f), open);
  [['rasel', 900, 1060], ['shila', 1300, 1060], ['tuhin', 1100, 1150], ['rel1', 800, 1000], ['rel2', 1420, 990], ['bhabi', 1000, 980]].forEach(([c, x, y], i) => who(f, c, x, y, c === 'tuhin' ? 0.5 : 0.72, { flip: x > 1100, handR: [160, 260], face: { ex: 'happy', look: [x > 1100 ? -6 : 6, 10], talk: 0.25 * Math.abs(Math.sin(NF * 0.7 + i)) } }));
  who(f, 'mizan', 200, 1100, 0.85, { handR: [130, 400], handL: [-130, 400], face: { ex: 'worried', look: [10, 4], lid: 0.35, talk: 0 } });
  if (f >= 3881) { const p = pop(f, 3960, 8); if (f >= 3960) { g.save(); g.translate(1100, 800); g.scale(p, p); txt('ক্লিক!', 0, 0, 60, '#c0392b'); g.restore(); } }
}
function shAbbaWatch(f, a) {
  if (f < 4085) { courtyardBG(f); g.save(); g.translate(1500, 0); who(f, 'abba', 0, 900, 0.6, { flip: true, handR: [120, 330], face: { ex: 'calm', look: [-8, 2], lid: 0.3, talk: 0 } }); g.restore(); blurOf(3, () => { who(f, 'shila', 600, 1250, 1.0, { face: { ex: 'happy', talk: 0 } }); who(f, 'rasel', 820, 1260, 1.0, { flip: true, face: { ex: 'happy', talk: 0 } }); }); chip(f, 4019, 'শুধু আব্বা দূরে', 1500, 980, '#2f6a5a'); return; }
  veranda(f, 'day'); who(f, 'abba', 960, 2050, 2.1, { shadow: false, flip: true, face: { ex: 'worried', look: [-6, 2], lid: 0.35, talk: 0 } }); specs(960, 2050, 2.1, 0.98);
  if (f >= 4128) chip(f, 4128, 'ছেলের মুখে', 960, 980, '#2f6a5a');
}
// 7. complaints
function shComplain(f, a) {
  courtyardBG(f);
  who(f, 'rasel', 700, 1300, 1.05, { noLegs: true, shadow: false, handR: [150, 160], face: { ex: f >= 4302 && f < 4400 ? 'serious' : 'neutral', look: [6, 0], talk: talkOf('rasel') } });
  const [px, py] = hw(700, 1300, 1.05, [160, 150], false); item('phone', px + 20, py - 20, 0.9, 0.1);
  who(f, 'shila', 1260, 1300, 1.05, { noLegs: true, shadow: false, flip: true, handR: [150, 120], face: { ex: f >= 4397 ? 'serious' : 'happy', look: [-6, 0], talk: talkOf('shila') } });
  const [sx, sy] = hw(1260, 1300, 1.05, [160, 110], true); item('perfume', sx, sy - 20, 0.55);
  if (f >= 4302 && f < 4395) bubble(560, 250, 'এইটা তো ১৩!', pop(f, 4302, 8));
  if (f >= 4397) bubble(1400, 250, 'এত ছোট বোতল?', pop(f, 4397, 8));
}
function shColdRice(f, a) {
  veranda(f, 'day'); choki(760, 860, 1.0, 700);
  ricePlate(700, 800, 1.1); if (f < 4600) for (let i = 0; i < 3; i++) { const t = (NF * 0.015 + i / 3) % 1; g.globalAlpha = (1 - t) * 0.4 * (1 - es(f, 4560, 4600)); circ(g, 700 + Math.sin(t * 6 + i) * 10, 760 - t * 120, 10 + t * 20, '#ffffff', 0); } g.globalAlpha = 1;
  who(f, 'mizan', 1300, 1120, 0.9, { flip: true, handR: [130, 400], handL: [-130, 400], face: { ex: 'worried', look: [-10, 10], lid: 0.45, talk: 0 } });
  blurOf(4, () => { for (let i = 0; i < 3; i++) who(f, ['rasel', 'shila', 'tuhin'][i], 1700 + i * 150, 1000, i === 2 ? 0.35 : 0.5, { flip: true, face: { ex: 'happy', talk: 0 } }); });
  if (f >= 4581) chip(f, 4581, 'ভাতটা ঠান্ডা হয়ে গেল', 700, 980, '#2f5a7a');
}
// 8. the shirt left behind
function shEmptyCase(f, a) {
  courtyardBG(f); g.fillStyle = '#e0c49a'; g.fillRect(-300, -300, W + 600, H + 600);
  const pick = es(f, 4917, 4940), drop = es(f, 4959, 4975);
  caseOpen(960, 600, 1.5, () => { if (pick < 0.5 || drop > 0.6) checkShirt(60, 90, 0.75, 0.06); }, 0);
  if (pick > 0 && drop < 1) { const k = pick * (1 - drop); checkShirt(960 + 90, 735 - k * 330, 1.1, 0.06 - k * 0.3); }
}
function shItemsAway(f, a) {
  courtyardBG(f); const k = es(f, 5017, 5090);
  caseOpen(960, 960, 0.55, () => checkShirt(30, 60, 0.75, 0.06), 1);
  [['rasel', 'phone'], ['shila', 'perfume'], ['tuhin', 'car'], ['rel1', 'watch'], ['rel2', 'choc'], ['bhabi', 'blanket']].forEach(([c, it], i) => { const x0 = 400 + i * 230, dir = i % 2 ? 1 : -1; const x = x0 + dir * k * 1200; who(f, c, x, 1040, c === 'tuhin' ? 0.45 : 0.66, Object.assign({ flip: dir < 0, handR: [160, 220], face: { ex: 'happy', look: [dir * 8, 6], talk: 0 } }, walk(NF + i * 7, 0.3))); const [px, py] = hw(x, 1040, c === 'tuhin' ? 0.45 : 0.66, [170, 210], dir < 0); item(it, px, py, 0.5); });
  if (f >= 5102) { const z = es(f, 5102, 5200); g.fillStyle = `rgba(20,14,10,${z * 0.45})`; g.fillRect(-300, -300, W + 600, H + 600); glow(960, 990, 260, '#ffd890', z * 0.6); }
  if (f >= 5171) chip(f, 5171, 'মিজানের নিজের', 960, 980, '#a3352c');
}
// 9. night, the veranda
function sewAbba(f, x, y, s, o = {}) {
  who(f, 'abba', x, y, s, { noLegs: true, shadow: false, flip: o.flip, handR: [70, 300], handL: [-70, 300], over: 'LR', face: Object.assign({ ex: 'calm', look: [0, 12], lid: 0.45 }, o.face || {}) });
  specs(x, y, s, 0.98);
  const [cx, cy] = hw(x, y, s, [0, 330], false); checkShirt(cx, cy, 0.7 * s / 0.95, 0, o.mended || 0);
  if (!o.mended) needle(cx + 30 * s, cy - 60 * s, (NF % 50) / 50);
}
function shNightVeranda(f, a) {
  veranda(f, 'night'); lantern(560, 760, 1.0);
  choki(960, 880, 1.0, 900); sewAbba(f, 820, 1420, 0.95);
  const k = es(f, 5345, 5420); who(f, 'mizan', lerp(2100, 1450, k), 1080, 0.9, Object.assign({ flip: true, handR: [130, 400], face: { ex: f > 5546 ? 'surprised' : 'calm', look: [-10, 6], lid: 0.2, talk: 0 } }, k < 1 ? walk(NF, 0.24) : {}));
  if (f >= 5546) chip(f, 5546, 'সেই ছেঁড়া শার্ট', 820, 980, '#a3352c');
}
function shMizanAsk(f, a) {
  veranda(f, 'night'); lantern(300, 760, 1.0); choki(760, 880, 1.0, 900);
  sewAbba(f, 660, 1500, 1.15);
  who(f, 'mizan', 1380, 1500, 1.25, { noLegs: true, shadow: false, flip: true, face: { ex: 'surprised', look: [-10, 8], lid: 0.1 } });
}
function shAbbaSpeak(f, a) {
  veranda(f, 'night'); lantern(1600, 760, 1.2);
  const up = es(f, 5895, 5920);
  who(f, 'abba', 900, 2000, 2.0, { shadow: false, handR: [lerp(70, 160, up), lerp(300, 120, up)], handL: [lerp(-70, -160, up), lerp(300, 120, up)], over: 'LR', face: { ex: f > 5895 ? 'calm' : 'worried', look: [up > 0.5 ? 6 : 0, up > 0.5 ? 0 : 12], lid: 0.4 } });
  specs(900, 2000, 2.0, 0.98);
  const [cx, cy] = hw(900, 2000, 2.0, [0, lerp(330, 150, up)], false); checkShirt(cx, cy, 1.2, 0, up > 0.3 ? 1 : 0);
  if (up < 0.3) needle(cx + 60, cy - 120, (NF % 50) / 50);
  if (f >= 5806 && f < 5890) chip(f, 5806, 'তোর লিস্টটা কেউ জিগায় নাই', 960, 980, '#2f5a7a');
  if (f >= 5910) bubble(1450, 300, 'তোর কী লাগবো?', pop(f, 5910, 8));
}
function shMizanBreak(f, a) {
  veranda(f, 'night'); glow(400, 600, 600, '#ffcf7a', 0.4);
  who(f, 'mizan', 960, 1950, 1.9, { shadow: false, face: { ex: 'worried', look: [-4, 6], lid: 0.5 } });
  if (f >= 6030) { tear(900, 640, NF * 0.025, 1.3); tear(1030, 640, NF * 0.025 + 0.4, 1.3); }
  if (f >= 6167) chip(f, 6167, 'খালি জিগাইবো, কেমন আছি', 960, 980, '#2f5a7a');
}
function shShoulders(f, a) {
  veranda(f, 'night'); lantern(400, 760, 1.0); choki(960, 880, 1.0, 900);
  const put = es(f, 6250, 6310);
  who(f, 'mizan', 1080, 1440, 1.0, { noLegs: true, shadow: false, flip: true, face: { ex: 'worried', look: [-6, 10], lid: 0.55, talk: 0 } });
  who(f, 'abba', 760, 1440, 1.0, { noLegs: true, shadow: false, handR: [lerp(100, 300, put), lerp(300, 180, put)], face: { ex: 'calm', look: [8, 4], lid: 0.4, talk: 0 } }); specs(760, 1440, 1.0, 0.98);
  if (put < 1) { const [px, py] = hw(760, 1440, 1.0, [lerp(100, 300, put), lerp(300, 180, put)], false); checkShirt(px, py, 0.6, put * 0.5, 1); }
  else { g.save(); g.translate(1080, 1440 - 740 + 300); P(g, 'M-150,-20 C-80,-60 80,-60 150,-20 L170,80 L-170,80 Z', '#b8584a', 5); for (let i = -3; i <= 3; i++) P(g, `M${i * 40},-40 L${i * 46},80`, null, 6, 'rgba(250,230,200,.3)'); g.restore(); }
}
// 10. morning
function shFog(f, a) {
  veranda(f, 'fog'); choki(960, 880, 1.0, 900);
  g.save(); g.translate(640, 800); g.rotate(-1.5); who(f, 'mizan', 0, 300, 0.5, { shadow: false, noLegs: true, face: { ex: 'neutral', lid: f > 6470 ? 0.4 : 1, talk: 0 } }); g.restore();
  P(g, 'M760,770 C860,740 1100,740 1260,770 L1260,842 L760,842 Z', '#c86a4a', 5);
  const k = es(f, 6560, 6620); who(f, 'rasel', lerp(1900, 1450, k), 1080, 0.88, Object.assign({ flip: true, handR: [120, 300], handL: [-120, 300], face: { ex: 'worried', look: [-10, 8], lid: 0.2, talk: 0 } }, k < 1 ? walk(NF, 0.22) : {}));
  for (const hR of [[120, 300], [-120, 300]]) { const [px, py] = hw(lerp(1900, 1450, k), 1080, 0.88, hR, true); teacup(px, py, 0.6, 1); }
}
function shDoorBack(f, a) {
  homeNightBG(f); g.fillStyle = 'rgba(10,12,30,.35)'; g.fillRect(-300, -300, W + 600, H + 600);
  rbox(700, 200, 300, 700, 6, '#3a2e2a', 6); g.save(); g.beginPath(); g.rect(1000, 200, 200, 700); g.clip(); g.fillStyle = '#ffcf7a'; g.globalAlpha = 0.6; g.fillRect(1000, 200, 200, 700); g.restore(); g.globalAlpha = 1;
  who(f, 'rasel', 860, 1300, 1.0, { noLegs: true, shadow: false, handL: [-60, 160], face: { ex: 'worried', look: [10, 0], lid: 0.3, talk: 0 } });
  labelTop(f, 6660, 'গতরাতে', 70, '#3a3a52');
}
function shRaselAsk(f, a) {
  veranda(f, 'fog'); who(f, 'rasel', 960, 1950, 1.9, { shadow: false, flip: true, face: { ex: 'worried', look: [-4, 4], lid: 0.25 } });
  const [px, py] = hw(960, 1950, 1.9, [120, 300], true); teacup(px, py, 1.0, 1);
}
function shMizanTea(f, a) {
  veranda(f, 'fog');
  who(f, 'mizan', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [40, 250], handL: [-40, 250], over: 'LR', face: { ex: f > 6941 ? 'worried' : 'surprised', look: [0, f > 7002 ? 10 : 2], lid: f > 6941 ? 0.5 : 0.1, talk: 0 } });
  const [px, py] = hw(960, 1500, 1.3, [0, 250], false); teacup(px, py, 1.0, 1);
  if (f >= 6960) { tear(900, 540, NF * 0.02, 1.0); }
  if (f >= 6853) chip(f, 6853, '৯ বছরে প্রথমবার', 960, 980, '#2f6a5a');
}
// 11. lesson + end
function shLesson(f, a) {
  darkCard();
  suitcase(420, 900, 1.1); if (f < 7478) for (let i = 0; i < 6; i++) item(ITEMS[i], 260 + (i % 3) * 160, 300 + Math.floor(i / 3) * 140, 0.6);
  if (f >= 7478) { checkShirt(420, 330, 0.8, 0.06); chip(f, 7478, 'নিজের জন্য: সবচেয়ে কম জায়গা', 420, 980, '#a3352c'); }
  if (f >= 7301 && f < 7570) big(f, 7301, 'লাগেজ ভারী, কারণ অনেকের শখ', '#2f5a7a', 66, 7570 - 7301, 160);
  if (f >= 7576) big(f, 7576, 'পরিবারের জন্য ৩টা কথা', '#c0392b', 74, 8090 - 7576, 160);
  card(1180, 380, '১', '"কী আনবে" না, আগে "কেমন আছো"', 'প্রথম প্রশ্নটা মানুষটার জন্য', pop(f, 7652, 10));
  card(1180, 580, '২', 'লিস্টের আগে দামটা জানুন', 'একটা জিনিস মানে কয়েক দিনের ঘাম', pop(f, 7790, 10));
  card(1180, 780, '৩', 'সবচেয়ে বড় উপহার: সে ফিরে এসেছে', 'লাগেজ না, মানুষটা', pop(f, 7922, 10));
  if (f >= 8096) { g.fillStyle = 'rgba(15,18,40,.93)'; g.fillRect(-300, -300, W + 600, H + 600); const p = pop(f, 8096, 10); g.save(); g.translate(960, 420); g.scale(p, p); txt('শেষ কবে জিজ্ঞেস করেছেন', 0, -70, 70, '#ffe6b0'); txt('"তুমি কেমন আছো?"', 0, 40, 96, '#ffffff'); g.restore(); }
  if (f >= 8241) chip(f, 8241, 'কমেন্টে লিখুন', 960, 860, '#a3352c');
}
function shEnd(f, a) {
  veranda(f, 'fog'); g.fillStyle = 'rgba(20,16,30,.55)'; g.fillRect(-300, -300, W + 600, H + 600);
  const p = pop(f, a, 12); g.save(); g.translate(960, 380); g.scale(p, p); txt('৩২ কেজির লাগেজ', 0, 0, 120, '#ffffff'); g.restore();
  chip(f, a + 20, 'প্রতি শুক্রবার দুপুর ৩টায় নতুন গল্প', 960, 600, '#c0392b');
  chip(f, a + 40, 'সাবস্ক্রাইব করুন  •  Amin\'s Hub', 960, 740, '#2f6a5a');
}

const SHOTS = [
  [0, shBelt, 'night'], [112, shXray, 'night'],
  [374, shRoofAC, 'day'], [566, shRoom6, 'night'], [636, shVisits, 'warm'],
  [900, shTicket, 'night'], [1012, shGroupChat, 'night'], [1660, shAloneQ, 'night'],
  [1880, shCallAbba, 'warm'], [2120, shListCompare, 'warm'],
  [2300, shOvertime, 'night'], [2508, shMall, 'day'], [2698, shPacking, 'night'], [2945, shFlash9, 'dawn'], [3050, shCollar, 'night'],
  [3330, shArrive, 'day'], [3730, shCorner, 'day'], [4010, shAbbaWatch, 'warm'],
  [4268, shComplain, 'day'], [4528, shColdRice, 'eve'],
  [4770, shEmptyCase, 'eve'], [5005, shItemsAway, 'eve'],
  [5330, shNightVeranda, 'night'], [5595, shMizanAsk, 'night'], [5695, shAbbaSpeak, 'night'], [5970, shMizanBreak, 'night'], [6245, shShoulders, 'night'],
  [6440, shFog, 'dawn'], [6650, shDoorBack, 'night'], [6750, shRaselAsk, 'dawn'], [6848, shMizanTea, 'dawn'],
  [7290, shLesson, 'night'], [8290, shEnd, 'dawn'],
].map(([a, fn, tone]) => ({ a, fn, tone }));
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);

const GRADE = { warm: 'brightness(1.04) saturate(1.05)', day: 'brightness(1.06) saturate(1.08)', eve: 'brightness(1.0) saturate(0.98)', night: 'brightness(1.02) saturate(0.95)', cold: 'brightness(0.96) saturate(0.7)', dawn: 'brightness(1.06) saturate(1.1)' };
const TINT = { warm: ['#ffe2b8', 0.1], day: ['#ffe8c8', 0.06], eve: ['#ffb880', 0.16], night: ['#6a80c8', 0.14], cold: ['#a8b4d0', 0.2], dawn: ['#ffc890', 0.14] };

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

// ---------- thumbnail (thumb.html) ----------
window.drawThumb = function () {
  NF = 30; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
  g.save(); g.translate(200, 0); veranda(0, 'night'); g.restore(); lantern(1180, 760, 1.1);
  sewAbba(0, 1640, 1500, 1.15, { flip: true, face: { ex: 'worried', look: [-6, 10], lid: 0.4 } });
  who(0, 'mizan', 1120, 1560, 1.45, { noLegs: true, shadow: false, face: { ex: 'worried', look: [8, 6], lid: 0.35, talk: 0 } });
  tear(1050, 560, 0.55, 1.6); tear(1210, 560, 0.25, 1.6);
  suitcase(1350, 1090, 0.55);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'brightness(1.1) saturate(1.15)'; ctx.drawImage(sc, 0, 0); ctx.filter = 'none';
  const lg = ctx.createLinearGradient(0, 0, 1150, 0); lg.addColorStop(0, 'rgba(20,12,10,.85)'); lg.addColorStop(0.75, 'rgba(20,12,10,.55)'); lg.addColorStop(1, 'rgba(20,12,10,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, 1150, 1080);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const T = (s, x, y, size, fill, lw = 18) => { ctx.font = `bold ${size}px ${FONT}`; if (lw) { ctx.strokeStyle = '#120c0a'; ctx.lineWidth = lw; ctx.strokeText(s, x, y); } ctx.fillStyle = fill; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  T('৩২ কেজির লাগেজে', 70, 220, 132, '#ffffff', 22);
  T('সবার জিনিস…', 70, 400, 150, '#ffe066', 22);
  const L3 = 'নিজের জন্য ছেঁড়া শার্ট'; let s3 = 112; ctx.font = `bold ${s3}px ${FONT}`; while (ctx.measureText(L3).width > 1000 && s3 > 60) { s3 -= 4; ctx.font = `bold ${s3}px ${FONT}`; }
  const w = ctx.measureText(L3).width + 70;
  ctx.fillStyle = '#d62f2a'; ctx.strokeStyle = '#120c0a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(50, 510, w, s3 + 60, 18); ctx.fill(); ctx.stroke();
  T(L3, 85, 510 + (s3 + 60) / 2 + 4, s3, '#ffffff', 0);
  ctx.font = `bold 58px ${FONT}`; const pw = ctx.measureText('প্রবাসীর গল্প').width + 70;
  ctx.fillStyle = '#d62f2a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(60, 860, pw, 100, 50); ctx.fill(); ctx.stroke();
  T('প্রবাসীর গল্প', 95, 912, 58, '#ffffff', 0);
};
