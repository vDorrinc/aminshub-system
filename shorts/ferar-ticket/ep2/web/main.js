// Ferar Ticket — Episode 2 "কাছের মানুষ". 1920x1080, 30 fps, frame-based and deterministic.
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
function who(f, c, x, y, s, o = {}) {
  const face = Object.assign({ talk: talkOf(c, f), blink: blink(NF, c.length * 3 + x % 7) }, o.face || {});
  drawPerson(g, CAST[c], Object.assign({ x, y, s, bob: Math.sin(NF * 0.06 + x) * 2 }, o, { face }));
}
function tear(x, y, k, s = 1) { if (k <= 0) return; const yy = y + (k % 1) * 60 * s; g.globalAlpha = 1 - (k % 1) * 0.6; P(g, `M${x},${yy - 12 * s} C${x + 7 * s},${yy} ${x + 7 * s},${yy + 8 * s} ${x},${yy + 8 * s} C${x - 7 * s},${yy + 8 * s} ${x - 7 * s},${yy} ${x},${yy - 12 * s} Z`, '#9fd4f0', 2.5); g.globalAlpha = 1; }

// ---------- props ----------
function radio(x, y, s = 1, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  if (o.glow) glow(0, 0, 260, '#ffe6a0', o.glow * 0.8);
  P(g, 'M-50,-78 L-40,-150', null, 6); circ(g, -40, -152, 6, '#c9c4b6', 3);
  P(g, 'M-70,-74 C-70,-110 70,-110 70,-74', null, 9); P(g, 'M-70,-74 C-70,-110 70,-110 70,-74', null, 4, '#8a2a22');
  rbox(-120, -76, 240, 150, 26, '#d8433a', 6);
  rbox(-120, -76, 240, 26, 14, '#b8342c', 0);
  if (o.back) { // back view with battery door
    rbox(-80, -40, 160, 90, 10, '#c23a32', 4);
    const op = o.open || 0;
    if (op > 0) { rbox(-74, -34, 148, 78, 8, '#3a2c26', 0); for (let i = 0; i < 3; i++) rbox(-64 + i * 46, -26, 38, 62, 8, '#c9c4b6', 3); }
    if (o.note > 0) { g.save(); g.translate(0, -10 - o.note * 120); g.rotate(-0.15 * o.note); rbox(-50, -22, 100, 44, 4, '#fbf6e6', 3); P(g, 'M-50,0 L50,0', null, 1.5, 'rgba(60,40,30,.4)'); g.restore(); }
    if (op > 0) { g.save(); g.translate(-80 - op * 30, 5); g.scale(1 - op * 0.75, 1); rbox(0, -45, 160, 90, 10, '#c23a32', 4); g.restore(); }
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
  c.fillStyle = '#ffe6b0'; c.font = `bold 32px ${FONT}`; c.fillText('ফেরার টিকিট  •  পর্ব ২', 201, 60);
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

// S1 — Friday 10 pm, no call
function shMituWait(f, a) {
  roomBG(f, 1);
  const mins = 600 + Math.round(lerp(0, 5, es(f, 202, 225)) + lerp(0, 5, es(f, 250, 268)) + lerp(0, 50, es(f, 280, 320)));
  wallClock(380, 260, 120, mins);
  who(f, 'mitu', 1000, 1250, 1.25, { noLegs: true, shadow: false, handR: [60, 380], handL: [-60, 380], face: { ex: f > 300 ? 'worried' : 'calm', look: [0, 8], lid: 0.2, talk: 0 } });
  const h = hw(1000, 1250, 1.25, [60, 380]); phone(h[0] - 30, h[1] - 50, 0.55, '#18223a');
  big(f, 33, 'শুক্রবার, রাত ১০টা', '#2f4a8a', 80, 9999, 140);
  if (f > 250) txt(BN(Math.floor(mins / 60)) + ':' + BN(String(mins % 60).padStart(2, '0')), 380, 440, 60, '#ffe6b0');
}
function shPhoneSilent(f, a) {
  const past = f >= 396; radial(past ? '#fff0d0' : '#3a3c58', past ? '#e8c8a0' : '#14141f');
  const ring = past && f > 443 ? Math.sin(NF * 1.6) * 0.06 : 0;
  g.save(); g.translate(960, 560); g.rotate(ring); phone(0, 0, 3.2, past ? '#3f8a5a' : '#10141f');
  if (past) { txt('শাওন', 0, -60, 34, '#fff6e6'); txt('কলিং…', 0, 0, 26, '#e6ffe6'); circ(g, 0, 120, 30, '#2ecc71', 3); } g.restore();
  if (past && f > 443) for (let i = 0; i < 3; i++) { const t = ((NF * 0.03) + i / 3) % 1; g.globalAlpha = 1 - t; circ(g, 960, 560, 300 + t * 200, null, 6, '#3f8a5a'); } g.globalAlpha = 1;
  if (past) chip(f, 400, 'এক বছর আগে', 960, 980, '#c27a1a');
}
function shRewind(f, a) {
  radial('#2e3a5e', '#12141f');
  big(f, 526, 'কী হয়েছিল শাওনের?', '#c0392b', 96, 9999, 420);
  const k = es(f, 577, 619); for (let i = 0; i < 2; i++) P(g, `M${1060 - i * 90 - k * 300},700 L${980 - i * 90 - k * 300},760 L${1060 - i * 90 - k * 300},820 Z`, '#ffe6b0', 4);
}
// S2 — Kuala Lumpur, the room
function shKL(f, a) {
  cityBG(f);
  const k = es(f, a, a + 110), w = walk(NF, 0.28);
  who(f, 'dalalman', lerp(-200, 1100, k), 1000, 0.85, Object.assign({ face: { ex: 'sly', look: [8, 0] } }, k < 1 ? w : {}));
  const xs = lerp(-420, 860, k); who(f, 'shawon', xs, 1000, 0.85, Object.assign({ handR: [150, 360], face: { ex: 'worried', look: [8, -4], talk: 0 } }, k < 1 ? w : {}));
  const hr = hw(xs, 1000, 0.85, [150, 360]); bag(hr[0], hr[1] + 50, 0.8);
  chip(f, 660, 'কুয়ালালামপুর, মালয়েশিয়া', 960, 980, '#4a3a6a');
}
function shRoom(f, a) {
  dormBG(f);
  const ppl = [[150, 'w1', 0.62], [420, 'w2', 0.64], [700, 'ex1', 0.6], [1340, 'w1', 0.63], [1600, 'w2', 0.6], [1820, 'ex1', 0.62]];
  ppl.forEach(([x, c, s], i) => who(f, c, x, 900 + (i % 2) * 40, s, { lean: (i % 2 ? 0.05 : -0.05), face: { ex: 'neutral', lid: 0.5, talk: 0, look: [rnd(i) * 8 - 4, 4] } }));
  who(f, 'shawon', 1040, 1020, 0.82, { handR: [150, 360], face: { ex: 'worried', look: [-6, 0], talk: 0 } });
  const n = Math.round(lerp(1, 14, es(f, 840, 890))); if (f > 830) { g.save(); g.translate(1640, 200); rbox(-150, -80, 300, 160, 24, '#fffaf0', 5); txt(BN(n) + ' জন', 0, 4, 80, '#c0392b'); g.restore(); }
  chip(f, 797, 'মেঝেতে পাতলা তোষক', 700, 640, '#5a5248', 840 - 797);
}
function shAskFactory(f, a) {
  dormBG(f);
  who(f, 'shawon', 640, 1450, 1.35, { shadow: false, handR: [150, 420], face: { ex: f > 1100 ? 'surprised' : 'worried', look: [8, 0] } });
  const laugh = f > 1040 && f < 1110;
  who(f, 'dalalman', 1320, 1450, 1.4, { shadow: false, flip: true, tilt: laugh ? Math.sin(NF * 0.6) * 0.05 : 0, handR: [170, 300], face: { ex: laugh ? 'happy' : 'sly', look: [-8, 0] } });
  chip(f, 1112, 'কন্সট্রাকশনের কাজ', 1320, 980, '#7a3a2a');
}
function shPassport(f, a) {
  g.fillStyle = '#5a5248'; g.fillRect(-300, -300, W + 600, H + 600);
  const k = es(f, 1267, 1310);
  hand(lerp(760, 1060, k), 560, 1.4, 1, '#a8744e');
  hand(lerp(1500, 1220, es(f, 1188, 1230)), 520, 1.4, -1, '#8f5b3a');
  passport(lerp(860, 1140, k), 520, 1.4, lerp(0.1, -0.15, k));
  big(f, 1334, 'জীবনের সবচেয়ে বড় ভুল', '#c0392b', 86, 9999, 900);
}
// S3 — work, salary, fake call
function shSite(f, a) {
  siteBG(f);
  const k = seg(f, a, a + 124), w = walk(NF, 0.2);
  who(f, 'w1', lerp(1500, 600, k) + 500, 1020, 0.8, Object.assign({ flip: true, handR: [60, 40], face: { ex: 'neutral', talk: 0 } }, w));
  const x = lerp(1900, 500, k);
  who(f, 'shawonT', x, 1040, 0.95, Object.assign({ flip: true, lean: 0.08, handR: [80, 40], handL: [-60, 60], tilt: 0.06, face: { ex: 'worried', look: [-6, 4], lid: 0.3, talk: 0 } }, w));
  cementBag(x + 20, 1040 - 740 * 0.95 - 40, 1.1, -0.1);
  chip(f, 1440, 'সকাল ৬টা – রাত ৮টা', 960, 980, '#a8742a');
}
function shSalary(f, a) {
  radial('#f8ecd4', '#d8c0a0');
  g.save(); g.translate(960, 520); g.rotate(-0.03); rbox(-420, -300, 840, 600, 14, '#fffaf0', 6); txt('বেতন', 0, -220, 60, OL);
  txt('৫০,০০০ ৳', 0, -60, 120, '#2f6a5a'); if (f > 1636) { P(g, 'M-270,-60 L270,-60', null, 14, '#c0392b'); } if (f > 1640) { const p = pop(f, 1640, 8); g.save(); g.translate(0, 110); g.scale(p, p); txt('২৫,০০০ ৳', 0, 0, 100, '#c0392b'); g.restore(); }
  if (f > 1688) { const p = pop(f, 1688, 8); g.save(); g.translate(300, 200); g.rotate(-0.2); g.scale(p, p); rbox(-120, -60, 240, 120, 14, 'rgba(255,250,240,.9)', 8, '#c0392b'); txt('বাকি', 0, 4, 60, '#c0392b'); g.restore(); }
  g.restore();
}
function shBlisters(f, a) {
  dormBG(f, 0.35);
  who(f, 'shawonT', 860, 1250, 1.25, { noLegs: true, shadow: false, handL: [-40, 330], handR: [70, 360], over: 'LR', face: { ex: 'worried', look: [10, 4], lid: 0.35, talk: 0 } });
  const hl = hw(860, 1250, 1.25, [-40, 330]); for (let i = 0; i < 3; i++) circ(g, hl[0] - 10 + i * 14, hl[1] + 4, 6, '#e8857a', 2);
  radio(1440, 860, 0.9, { glow: 0.5 + 0.2 * Math.sin(NF * 0.08) });
}
function dormHalf() { dormBG(0, 0.5); }
function shFakeCall(f, a) {
  const k = es(f, a, a + 20);
  split(() => { dormBG(f, 0.5); who(f, 'shawonT', 960, 1900, 1.9, { shadow: false, handR: [140, 160], face: { ex: f > 2169 ? 'worried' : 'happy', look: [6, 0], lid: f > 2169 ? 0.3 : 0 } }); const h = hw(960, 1900, 1.9, [140, 160]); phone(h[0] - 10, h[1] - 40, 0.9); if (f > 2169) tear(960 + 60, 1900 - 1406 + 10, (NF - 2169) * 0.02, 1.9); },
        () => { roomBG(f, 1); who(f, 'mitu', 960, 1900, 1.9, { shadow: false, flip: true, handR: [140, 160], face: { ex: f > 2289 ? 'worried' : 'happy', look: [-6, 0], talk: 0 } }); const h = hw(960, 1900, 1.9, [140, 160], true); phone(h[0] + 10, h[1] - 40, 0.9); }, k);
  chip(f, 2038, 'ফ্যাক্টরিতে এসি আছে!', 480, 980, '#3f6a9a', 2169 - 2038);
  if (f > 2169) chip(f, 2169, 'মিথ্যা', 480, 980, '#c0392b');
}
// S4 — the visa truth
function shBhai(f, a) {
  dormBG(f, 0.2);
  box(500, 760, 920, 40, '#8a6a4a', 5); box(540, 800, 30, 260, '#6a4a32', 3); box(1350, 800, 30, 260, '#6a4a32', 3);
  who(f, 'bhai', 1300, 1320, 1.15, { noLegs: true, shadow: false, flip: true, handR: [150, 330], handL: [-100, 360], face: { ex: f > 2600 ? 'serious' : 'worried', look: [-6, 6] } });
  const h = hw(1300, 1320, 1.15, [150, 330], true); g.save(); g.translate(h[0] - 30, h[1] - 30); g.rotate(0.1); rbox(-70, -90, 140, 180, 6, '#efe2c0', 4); for (let i = 0; i < 4; i++) P(g, `M-50,${-50 + i * 30} L50,${-50 + i * 30}`, null, 2, 'rgba(90,60,30,.4)'); g.restore();
  who(f, 'shawonT', 640, 1360, 1.2, { noLegs: true, shadow: false, face: { ex: 'neutral', look: [8, 0], talk: 0 } });
  chip(f, 2430, 'বাংলাদেশি বড় ভাই', 1300, 980, '#5a7a6a');
}
function shVisa(f, a) {
  radial('#f4ead8', '#b8a890');
  g.save(); g.translate(960, 520); g.rotate(0.02); rbox(-460, -320, 920, 640, 10, '#fbf6e6', 6);
  txt('VISIT PASS', 0, -240, 64, '#2f4a8a', 'center', 'Georgia'); txt('ভ্রমণ ভিসা', 0, -170, 44, '#5a5248');
  for (let i = 0; i < 5; i++) P(g, `M-380,${-90 + i * 50} L${i % 2 ? 160 : 380},${-90 + i * 50}`, null, 3, 'rgba(60,60,80,.3)');
  if (f > 2575) { const p = pop(f, 2575, 6); g.save(); g.translate(-200, 180); g.scale(p, p); P(g, 'M-110,0 L110,0', null, 0); rbox(-160, -46, 320, 92, 10, 'rgba(255,250,240,.9)', 7, '#c0392b'); txt('কাজের ভিসা নয়', 0, 4, 44, '#c0392b'); g.restore(); }
  if (f > 2666) { const p = pop(f, 2666, 6); g.save(); g.translate(220, 170); g.rotate(-0.25); g.scale(p, p); rbox(-170, -60, 340, 120, 12, 'rgba(255,250,240,.85)', 9, '#c0392b'); txt('মেয়াদ শেষ', 0, 4, 60, '#c0392b'); g.restore(); }
  g.restore();
  big(f, 2782, 'অবৈধ', '#c0392b', 130, 9999, 160);
}
function shCollapse(f, a) {
  const k = es(f, a, a + 120); radial(k > 0.5 ? '#3a2e3a' : '#5a4a5a', '#12101a');
  who(f, 'shawonT', 960, 2080, 2.3, { shadow: false, face: { ex: 'worried', look: [0, 6], lid: 0.15, talk: 0 } });
  const items = [[2947, '৬ লাখ ৳'], [3002, 'মায়ের চুড়ি'], [3040, 'বাবার জমি']];
  items.forEach(([t, s], i) => { if (f < t) return; const d = seg(f, t + 40, t + 110); g.save(); g.globalAlpha = 1 - d; g.translate(360 + i * 600, 200 - d * 200); g.scale(pop(f, t, 8), pop(f, t, 8)); rbox(-170, -50, 340, 100, 30, '#fffaf0', 5); txt(s, 0, 4, 50, '#c0392b'); g.restore(); });
  if (f > 3040) bangles(960 - 600 + 300 + 300, 330, 0.7 * (1 - seg(f, 3002 + 40, 3002 + 110)));
  big(f, 3143, 'একটা মিথ্যা কাগজ', '#c0392b', 90, 9999, 170);
}
function shCallMajnu(f, a) {
  radial('#2e3048', '#0e0e18');
  const n = f < 3262 ? 0 : f < 3285 ? 1 : f < 3311 ? 2 : 10, off = f >= 3355;
  g.save(); g.translate(960, 540); g.rotate(Math.sin(NF * 0.4) * 0.01); phone(0, 0, 3.4, off ? '#3a1414' : '#18223a');
  txt('মজনু ভাই', 0, -150, 40, '#fff6e6'); if (n) txt('কল: ' + BN(n), 0, -80, 34, '#ffe6b0');
  if (off) { txt('নাম্বার বন্ধ', 0, 40, 40, '#ff8a7a'); P(g, 'M-50,100 L50,200 M50,100 L-50,200', null, 12, '#ff5a4a'); }
  else { circ(g, 0, 150, 40, '#2ecc71', 3); }
  g.restore();
}
// S5 — hiding
function shHide(f, a) {
  alleyBG(f, es(f, 3501, 3520));
  g.save(); g.beginPath(); g.rect(-300, -300, 1000 + 300, H + 600); g.clip();
  who(f, 'shawonT', 760 - es(f, 3501, 3515) * 70, 1180, 1.05, { shadow: false, handL: [-150, 220], face: { ex: f > 3501 ? 'surprised' : 'worried', look: [10, 0], talk: 0 } }); g.restore();
  P(g, 'M700,200 L700,1100', null, 8);
  if (f > 3501) { const s = 1 + Math.sin(NF * 0.9) * 0.05; g.save(); g.translate(1500, 300); g.scale(s, s); txt('পুলিশ!', 0, 0, 60, '#ffe6b0'); g.restore(); }
}
function shSwap(f, a) {
  radial('#3a3c58', '#14141f');
  const it = [[3593, 'রুম বদল'], [3622, 'কাজ বদল'], [3650, 'সিম বদল']];
  it.forEach(([t, s], i) => { const p = pop(f, t, 8); if (p <= 0) return; g.save(); g.translate(420 + i * 540, 540); g.scale(p, p); g.rotate(Math.sin(NF * 0.2 + i) * 0.05); rbox(-200, -140, 400, 280, 28, '#fffaf0', 6); txt(s, 0, 70, 54, OL);
    if (i === 0) { box(-60, -100, 120, 110, '#8a6a4a', 4); } if (i === 1) cementBag(0, -40, 0.8); if (i === 2) { for (let j = 0; j < 3; j++) { rbox(-90 + j * 60, -100 + j * 10, 70, 90, 8, ['#e8b83a', '#5a7aa8', '#c0392b'][j], 4); } } g.restore(); });
}
function shFridays(f, a) {
  radial('#f4ead8', '#d0c0a8'); txt('শুক্রবারের কল', 960, 150, 70, OL);
  const L = [300, 230, 160, 90, 0, 0]; const shown = f < 3770 ? 4 : f < 3837 ? 5 : 6;
  for (let i = 0; i < 6; i++) { const x = 360 + i * 240; rbox(x - 90, 300, 180, 500, 18, '#fffaf0', 5); txt('শুক্র', x, 350, 36, '#5a5248');
    if (i < shown) { if (L[i] > 0) { const h = L[i] * es(f, a + i * 20, a + i * 20 + 15); box(x - 40, 760 - h, 80, h, '#3f8a5a', 4); } else { P(g, `M${x - 50},540 L${x + 50},660 M${x + 50},540 L${x - 50},660`, null, 14, '#c0392b'); } } }
  chip(f, 3770, 'মিস', 960, 960, '#c0392b');
}
function shShame(f, a) {
  dormBG(f, 0.6);
  who(f, 'shawonT', 900, 2080, 2.2, { shadow: false, handR: [150, 140], face: { ex: 'worried', look: [8, 8], lid: 0.35 } });
  const h = hw(900, 2080, 2.2, [150, 140]); g.save(); g.translate(h[0] + 30, h[1] - 60); phone(0, 0, 1.2, '#18223a'); txt('মিতু', 0, -40, 26, '#fff6e6'); g.restore();
  if (f > 4103) big(f, 4103, 'আমি হেরে গেছি', '#5a4a6a', 80, 9999, 160);
}
// S6 — raid
function shRaid(f, a) {
  dormBG(f, 0.7);
  const bang = [4293, 4310, 4327].some(t => f >= t && f < t + 6);
  g.save(); if (bang) g.translate(Math.sin(NF * 7) * 14, 0);
  box(780, 260, 360, 500, '#6a4a32', 7); circ(g, 1100, 520, 14, '#e6c86a', 4); g.restore();
  if (f > 4343) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.35; const ang = Math.sin(NF * 0.12 + i * 2) * 0.4; g.save(); g.translate(960, -100); g.rotate(ang); P(g, 'M-40,0 L40,0 L260,1300 L-260,1300 Z', '#fff6c8', 0); g.restore(); } g.globalAlpha = 1;
  if (f > 4368) { const s = 1 + Math.sin(NF * 1.3) * 0.06; g.save(); g.translate(1500, 300); g.scale(s, s); txt('চিৎকার!', 0, 0, 70, '#ff8a7a'); g.restore(); }
  if (bang) big(f, 4293, 'ধাম!', '#c0392b', 100, 999, 160);
}
function shRun(f, a) {
  alleyBG(f, 1);
  const caught = f >= 4474, k = seg(f, a, 4470);
  const x = lerp(300, 1300, k);
  if (!caught) { who(f, 'shawonT', x, 1060, 0.95, Object.assign({ lean: 0.2, face: { ex: 'surprised', look: [10, 0], talk: 0 } }, walk(NF, 0.55))); for (let i = 0; i < 2; i++) { g.globalAlpha = 0.4; P(g, `M${-60 + i * 200},400 L${700 + x * 0.3},1000`, '#fff6c8', 0); g.globalAlpha = 1; } }
  else { radial('#2a2c44', '#0e0e18'); const p = es(f, 4474, 4490); hand(820, 600, 1.5, 1, '#9c6a46'); hand(1100, 600, 1.5, -1, '#9c6a46'); g.save(); g.globalAlpha = p; circ(g, 840, 600, 70, null, 18, '#a8b0b8'); circ(g, 1080, 600, 70, null, 18, '#a8b0b8'); P(g, 'M910,600 L1010,600', null, 12, '#a8b0b8'); g.restore(); chip(f, 4476, 'হ্যান্ডকাফ', 960, 960, '#3a3c58'); }
}
function shPhoneRoad(f, a) {
  alleyBG(f, 0.6); g.fillStyle = 'rgba(10,10,20,.4)'; g.fillRect(-300, -300, W + 600, H + 600);
  g.save(); g.translate(960, 820); g.scale(1, 0.55); g.rotate(0.3); phone(0, 0, 2.2, '#20304a'); P(g, 'M-30,-60 L10,-10 L-20,30 L20,70', null, 4, '#c8ccd8'); g.restore();
  for (let i = 0; i < 18; i++) { const x = rnd(i) * W, y = ((rnd(i + 3) * H + NF * 18) % H); P(g, `M${x},${y} l-6,22`, null, 2, 'rgba(200,210,240,.5)'); }
}
function shStore(f, a) {
  g.fillStyle = '#2a2a30'; g.fillRect(-300, -300, W + 600, H + 600); bulb(960, 160, f, 0.6);
  for (const sy of [380, 660]) { box(160, sy, 1600, 24, '#5a4a3a', 4); for (let i = 0; i < 7; i++) rbox(200 + i * 220, sy - 150, 180, 150, 30, ['#4a5a4a', '#5a4a3a', '#3a4a5a'][i % 3], 4); }
  rbox(780, 760, 360, 220, 40, '#5a6a4a', 5); radio(960, 790, 0.7, { glow: 0.3 });
  const d = es(f, 4676, 4780); if (d > 0) { g.fillStyle = '#0a0a10'; g.fillRect(-300, -300, 300 + 1260 * d, H + 600); g.fillRect(1920 - 1260 * d, -300, 1260 * d + 300, H + 600); }
  chip(f, 4620, 'ডিটেনশন ক্যাম্পের স্টোররুম', 960, 960, '#3a3c58', 4676 - 4620);
}
// S7 — home, rumours, the proposal
function shRumor(f, a) {
  teaBG(f);
  who(f, 'ex1', 360, 1000, 0.85, { face: { ex: 'surprised', talk: 0, look: [6, 0] } });
  who(f, 'w2', 620, 1000, 0.82, { face: { ex: 'neutral', talk: 0, look: [6, 0] } });
  who(f, 'majnu', 1250, 1040, 1.05, { handR: [170, 240 + Math.sin(NF * 0.15) * 30], propR: 'glass', face: { ex: 'sly', look: [-6, 0] } });
  if (f > 5091) for (let i = 0; i < 9; i++) { const t0 = 5091 + i * 8, p = pop(f, t0, 8); if (p <= 0) continue; g.save(); g.translate(200 + rnd(i) * 1500, 140 + rnd(i + 5) * 300); g.scale(p * 0.8, p * 0.8); rbox(-110, -40, 220, 80, 30, '#fffaf0', 4); txt('শাওন বিয়ে করছে!', 0, 2, 24, '#7a3a2a'); g.restore(); }
  chip(f, 5055, 'মিথ্যা কথা', 1250, 980, '#c0392b');
}
function shFatherDaughter(f, a) {
  roomBG(f, 0.9);
  who(f, 'hashem', 600, 1450, 1.35, { shadow: false, handR: [170, 320], face: { ex: 'serious', look: [8, 2] } });
  who(f, 'mitu', 1350, 1500, 1.3, { noLegs: true, shadow: false, flip: true, face: { ex: 'worried', look: [-6, 8], lid: 0.3, talk: 0 } });
}
function shProposal(f, a) {
  radial('#f8ecd4', '#d8c0a0');
  const p = pop(f, 5370, 10); g.save(); g.translate(960, 500); g.scale(p, p); g.rotate(-0.03); rbox(-280, -330, 560, 660, 10, '#fffaf0', 6); g.save(); g.beginPath(); g.rect(-240, -290, 480, 480); g.clip(); g.fillStyle = '#cfe6f0'; g.fillRect(-240, -290, 480, 480); who(f, 'rashed', 0, 640, 1.0, { shadow: false, face: { ex: 'calm', talk: 0 } }); g.restore(); txt('রাশেদ', 0, 240, 56, OL); g.restore();
  chip(f, 5441, 'স্কুল মাস্টার • শান্ত, ভদ্র', 960, 980, '#5a7a6a');
}
function shWindow(f, a) {
  roomBG(f, 0.7);
  const n = Math.min(8, Math.floor(seg(f, 5573, 5650) * 8)); g.save(); g.translate(1460, 330); for (let i = 0; i < 3; i++) { rbox(-90 + i * 4, -70 - i * 4, 180, 150, 6, '#fbf8f0', 3); } box(-90, -70, 180, 34, '#c0392b', 3); txt('শুক্র', 0, -53, 24, '#fff'); txt(BN(8 + n * 7 % 30), 0, 20, 70, OL); g.restore();
  who(f, 'mitu', 760, 1500, 1.3, { noLegs: true, shadow: false, tilt: -0.05, face: { ex: f > 5740 ? 'worried' : 'worried', look: f > 5700 ? [-8, 4] : [10, -4], lid: 0.3 } });
  if (f > 5760) tear(760 - 40, 1500 - 962 + 20, (NF - 5760) * 0.025, 1.3);
}
// S8 — the call
function shDetention(f, a) {
  cellBG(f);
  who(f, 'shawonT', 760, 1100, 0.95, { noLegs: true, shadow: false, tilt: 0.05, face: { ex: 'worried', look: [8, 6], lid: 0.4, talk: 0 } });
  const k = es(f, 5920, 5980); who(f, 'guard', lerp(2100, 1300, k), 1060, 1.0, Object.assign({ flip: true, handR: [150, 330], face: { ex: 'neutral', look: [-6, 0], talk: 0 } }, k < 1 ? walk(NF, 0.25) : {}));
  const h = hw(lerp(2100, 1300, k), 1060, 1.0, [150, 330], true); phone(h[0] - 10, h[1] - 30, 0.4);
  bars(0.9);
  if (f > 6002) { g.save(); g.translate(1600, 200); const p = pop(f, 6002, 8); g.scale(p, p); circ(g, 0, 0, 110, '#fffaf0', 6); txt('২:০০', 0, 4, 64, '#c0392b'); g.restore(); }
}
function shDial(f, a) {
  radial('#5a6070', '#20222a');
  const sh = Math.sin(NF * 1.7) * 6; g.save(); g.translate(960 + sh, 560); phone(0, 0, 3.6, '#18223a');
  const digits = '০১৭১১২৩৪৫৬৭'; const n = Math.floor(seg(f, 6040, 6160) * digits.length); txt(digits.slice(0, n), 0, -170, 34, '#fff6e6');
  if (f > 6171) { txt('রিং হচ্ছে…', 0, -100, 30, '#ffe6b0'); for (let i = 0; i < 2; i++) { const t = (NF * 0.03 + i / 2) % 1; g.globalAlpha = 1 - t; circ(g, 0, 60, 60 + t * 120, null, 5, '#2ecc71'); } g.globalAlpha = 1; }
  g.restore(); hand(1300 + sh, 900, 1.3, -1, '#9c6a46');
}
function shCallSplit(f, a) {
  const k = es(f, a, a + 20), fest = es(f, 6578, 6620), haldi = es(f, 6946, 6975);
  split(() => { cellBG(f); who(f, 'shawonT', 960, 1950, 1.95, { shadow: false, handR: [140, 160], face: { ex: 'worried', look: [6, 0], lid: f > 6900 ? 0.45 : 0.1 } }); const h = hw(960, 1950, 1.95, [140, 160]); phone(h[0] - 10, h[1] - 40, 0.9); bars(0.6); if (f > 6950) tear(960 + 62, 1950 - 1443 + 10, (NF - 6950) * 0.02, 1.95); },
        () => { g.fillStyle = grad(0, 0, 0, H, ['#5a3a2a', '#8a5a2a']); g.fillRect(-300, -300, W + 600, H + 600);
          if (fest > 0) { g.globalAlpha = fest; for (let i = 0; i < 40; i++) circ(g, 400 + (i % 10) * 120, 100 + Math.floor(i / 10) * 40 + Math.sin(NF * 0.1 + i) * 4, 9, ['#ffd040', '#ff8a3a', '#fff6c8'][i % 3], 0); for (let i = 0; i < 4; i++) { const t = (NF * 0.012 + i / 4) % 1; txt('♪', 500 + i * 300, 500 - t * 300, 60, '#ffe6b0', 'center', 'serif'); } g.globalAlpha = 1; }
          who(f, haldi > 0.5 ? 'mituH' : 'mitu', 960, 1950, 1.95, { shadow: false, flip: true, handR: [140, 160], face: { ex: 'worried', look: [-6, 0], lid: 0.15 } }); const h = hw(960, 1950, 1.95, [140, 160], true); phone(h[0] + 10, h[1] - 40, 0.9);
          if (f > 6800) tear(960 - 60, 1950 - 1443 + 10, (NF - 6800) * 0.025, 1.95);
          if (haldi > 0) { g.globalAlpha = haldi; for (let i = 0; i < 10; i++) circ(g, 520 + rnd(i) * 900, 980 + rnd(i + 2) * 80, 22, ['#f2c21a', '#ff8a3a'][i % 2], 3); g.globalAlpha = 1; } }, k);
  chip(f, 6578, 'সানাই বাজছে', 1440, 980, '#a8742a', 6781 - 6578);
  big(f, 6946, 'আজকে আমার গায়ে হলুদ', '#d8432a', 84, 9999, 140);
}
function shCallEnd(f, a) {
  cellBG(f); g.fillStyle = 'rgba(10,10,20,.35)'; g.fillRect(-300, -300, W + 600, H + 600);
  who(f, 'shawonT', 960, 1100, 1.0, { noLegs: true, shadow: false, tilt: 0.12, handR: [120, 440], face: { ex: 'worried', look: [0, 10], lid: 0.5, talk: 0 } });
  const h = hw(960, 1100, 1.0, [120, 440]); phone(h[0], h[1], 0.45, '#3a1414');
  bars(0.9);
  g.save(); g.translate(1550, 260); rbox(-200, -70, 400, 140, 24, '#fffaf0', 5); txt('কল শেষ  ০২:০০', 0, 4, 48, '#c0392b'); g.restore();
}
function shNext3(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#1e2a48', '#2e3a5e']); g.fillRect(-300, -300, W + 600, H + 600);
  txt('পরের পর্বে', 960, 150, 90, '#ffe6b0');
  const p = pop(f, 7195, 10); if (p > 0) { g.save(); g.translate(960, 420); g.scale(p, p); rbox(-330, -120, 660, 240, 20, '#3a4668', 6); for (let i = 0; i < 3; i++) rbox(-300 + i * 210, -90, 180, 130, 14, '#8ab0d0', 4); txt('৫ বছর পর, দেশে ফেরা', 0, 90, 40, '#fff6e6'); g.restore(); }
  const q1 = pop(f, 7379, 10), q2 = pop(f, 7423, 10);
  if (q1 > 0) { g.save(); g.translate(600, 800); g.scale(q1, q1); rbox(-260, -70, 520, 140, 30, '#fffaf0', 6); txt('সত্যিটা বলবে?', 0, 4, 56, '#2f6a5a'); g.restore(); }
  if (q2 > 0) { g.save(); g.translate(1320, 800); g.scale(q2, q2); rbox(-280, -70, 560, 140, 30, '#fffaf0', 6); txt('নাকি দূরের মানুষ?', 0, 4, 56, '#c0392b'); g.restore(); }
  if (q2 > 0) radio(960, 800, 0.5, { glow: 0.4 });
}

const SHOTS = [
  [0, shMituWait, 'night'], [360, shPhoneSilent, 'night'], [526, shRewind, 'cold'],
  [643, shKL, 'night'], [762, shRoom, 'eve'], [899, shAskFactory, 'eve'], [1188, shPassport, 'danger'],
  [1432, shSite, 'day'], [1556, shSalary, 'warm'], [1729, shBlisters, 'night'], [1881, shFakeCall, 'warm'],
  [2381, shBhai, 'eve'], [2575, shVisa, 'danger'], [2833, shCollapse, 'cold'], [3214, shCallMajnu, 'cold'],
  [3406, shHide, 'night'], [3593, shSwap, 'cold'], [3678, shFridays, 'warm'], [3885, shShame, 'night'],
  [4221, shRaid, 'danger'], [4391, shRun, 'night'], [4508, shPhoneRoad, 'cold'], [4551, shStore, 'cold'],
  [4798, shRumor, 'danger'], [5193, shFatherDaughter, 'eve'], [5358, shProposal, 'day'], [5512, shWindow, 'eve'],
  [5846, shDetention, 'cold'], [6033, shDial, 'cold'], [6283, shCallSplit, 'warm'], [7008, shCallEnd, 'cold'], [7131, shNext3, 'night'],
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
