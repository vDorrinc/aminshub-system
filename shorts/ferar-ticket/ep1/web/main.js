// Ferar Ticket — Episode 1 "কাছের মানুষ". 1920x1080, 30 fps, frame-based and deterministic.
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
  c.fillStyle = '#ffe6b0'; c.font = `bold 32px ${FONT}`; c.fillText('ফেরার টিকিট  •  পর্ব ১', 201, 60);
  for (const ch of CHIPS) { if (ch.k <= 0) continue; c.save(); c.translate(ch.x, ch.y); c.scale(ch.k, ch.k); c.font = `bold 46px ${FONT}`; const w = c.measureText(ch.text).width + 70; c.fillStyle = ch.col; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.roundRect(-w / 2, -38, w, 76, 38); c.fill(); c.stroke(); c.fillStyle = '#fff6e6'; c.fillText(ch.text, 0, 3); c.restore(); }
  if (BIG && BIG.k > 0) { c.save(); c.globalAlpha = BIG.out; c.translate(960, BIG.y); c.scale(BIG.k, BIG.k); c.font = `bold ${BIG.size}px ${FONT}`; const w = c.measureText(BIG.text).width + 90; c.fillStyle = '#fffaf0'; c.strokeStyle = '#3a2c26'; c.lineWidth = 6; c.beginPath(); c.roundRect(-w / 2, -BIG.size * 0.72, w, BIG.size * 1.44, 28); c.fill(); c.stroke(); c.fillStyle = BIG.col; c.fillText(BIG.text, 0, 6); c.restore(); }
  c.restore();
}

// ---------- shots ----------
// S1 airport frame
function shAirport(f, a) {
  airportBG(f);
  const crowd = [['ex1', 160], ['ex2', 330], ['hashem', 1600], ['ex2', 1760], ['ex1', 520], ['ex2', 1430]];
  crowd.forEach(([c, x], i) => { const up = 0.5 + 0.5 * Math.sin(NF * 0.08 + i); who(f, c, x, 800, 0.5, { handR: [150, 120 - up * 60], face: { ex: 'happy', talk: 0 } }); const h = hw(x, 800, 0.5, [150, 120 - up * 60]); for (let k = 0; k < 4; k++) circ(g, h[0] + Math.cos(k * 1.6) * 16, h[1] - 14 + Math.sin(k * 1.6) * 16, 10, ['#e84a6a', '#ffd040', '#ffffff', '#e84a6a'][k], 2); });
  box(-100, 760, 760, 22, '#c8ccd8', 4); box(1260, 760, 800, 22, '#c8ccd8', 4);
  const k = seg(f, a, a + 470), s = lerp(0.55, 1.0, k), y = lerp(790, 1030, k), w = walk(NF, 0.18);
  who(f, 'shawonOld', 960, y, s, Object.assign({ handR: [150, 360], handL: [-150, 420], tilt: 0.05, face: { ex: 'worried', look: [0, 5], lid: 0.4, talk: 0 } }, w));
  const hR = hw(960, y + w.bob * s, s, [150, 360]), hL = hw(960, y, s, [-150, 420]);
  radio(hR[0], hR[1] + 30 * s, 0.42 * s); bag(hL[0], hL[1] + 60 * s, 0.9 * s);
}
function shFaceOld(f, a) {
  blurOf(10, () => airportBG(f));
  const p = es(f, a, a + 260);
  who(f, 'shawonOld', 1060, 2060 - p * 40, 2.3 + p * 0.15, { shadow: false, tilt: -0.04, face: { ex: 'worried', lid: 0.45, look: [-4, 6], talk: 0 } });
}
function shRadioMemory(f, a) {
  radial('#5a3a2a', '#1a1214', 700, 540);
  radio(760, 560, 2.0, { glow: 0.6 + 0.2 * Math.sin(NF * 0.1) });
  const m = es(f, 800, 860) * 0.55; if (m > 0) { g.globalAlpha = m; who(f, 'mitu', 1450, 1500, 1.4, { shadow: false, face: { ex: 'happy', talk: 0, look: [-6, 0] } }); g.globalAlpha = 1; }
  for (let i = 0; i < 18; i++) { const t = (NF * 0.004 + rnd(i)) % 1; g.globalAlpha = 0.5 * Math.sin(t * Math.PI); circ(g, rnd(i + 2) * W, H - t * H, 3 + rnd(i) * 4, '#ffd890', 0); } g.globalAlpha = 1;
}
function shDistance(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#f6c9a0', '#e8d6c8', '#b8c0d8']); g.fillRect(-300, -300, W + 600, H + 600);
  g.fillStyle = '#c8b8a8'; g.fillRect(-300, 760, W + 600, 600);
  const k = es(f, 990, 1050);
  who(f, 'shawon', lerp(860, 420, k), 900, 0.6, { face: { ex: 'worried', talk: 0, look: [6, 0] } });
  who(f, 'mitu', lerp(1060, 1500, k), 900, 0.6, { face: { ex: 'worried', talk: 0, look: [-6, 0] } });
  g.setLineDash([16, 18]); P(g, `M${lerp(920, 480, k)},620 L${lerp(1000, 1440, k)},620`, null, 5, '#8a5a4a'); g.setLineDash([]);
  big(f, a + 6, 'কাছের মানুষ', '#2f6a5a', 100, 1007 - a - 6); big(f, 1007, 'দূরের মানুষ?', '#c0392b', 100);
}
function shTown(f, a) { townBG(f, (f - a) * 0.6); chip(f, 1190, 'নদীর পাড়ের ছোট্ট শহর', 960, 960, '#2f6a5a'); }
function shShop(f, a) {
  shopBG(f);
  const sw = Math.sin(NF * 0.25);
  who(f, 'shawon', 960, 1300, 1.15, { noLegs: true, shadow: false, handL: [-110, 470], handR: [60 + sw * 20, 480], over: 'LR', face: { ex: 'calm', look: [0, 8], talk: 0 } });
  counter(f);
  radio(980, 700, 0.8, { back: true, open: 1 });
  const h = hw(960, 1300, 1.15, [60 + sw * 20, 480]); P(g, `M${h[0]},${h[1]} L${h[0] + 70},${h[1] + 40}`, null, 10); P(g, `M${h[0]},${h[1]} L${h[0] + 70},${h[1] + 40}`, null, 5, '#c9c4b6');
  chip(f, 1551, 'শাওন', 960, 980, '#3f6a9a');
  if (f >= 1675) { const k = pop(f, 1675, 10); g.save(); g.translate(1520, 330); g.scale(k, k); circ(g, 0, 0, 150, '#fff8ec', 5); P(g, 'M-90,110 L-140,190 L-40,130 Z', '#fff8ec', 5); g.save(); g.translate(0, 20); g.scale(0.85, 0.85); drawHead(g, CAST.ma, { ex: 'happy', blink: blink(NF, 4) }); g.restore(); g.restore(); chip(f, 1708, 'মা', 1520, 520, '#7a5a8a'); }
}
function shMagic(f, a) {
  radial('#fff4dc', '#e0c098');
  const lit = es(f, 1862, 1880);
  radio(960, 560, 2.6, { lit: lit > 0.5, dial: NF * 0.004, glow: lit });
  const sw = Math.sin(NF * 0.3) * 18; limb(g, [[1500, 1200], [1260 + sw, 760]], 120, '#a8744e', 6); circ(g, 1250 + sw, 750, 60, '#a8744e', 5); P(g, `M${1240 + sw},740 L${1120 + sw},640`, null, 22); P(g, `M${1240 + sw},740 L${1120 + sw},640`, null, 12, '#c9c4b6');
  limb(g, [[300, 1200], [560, 800]], 120, '#a8744e', 6); circ(g, 570, 790, 60, '#a8744e', 5);
  if (lit > 0) for (let i = 0; i < 6; i++) { const t = ((f - 1862) * 0.012 + i / 6) % 1; g.globalAlpha = Math.sin(t * Math.PI); txt('♪', 760 + Math.sin(t * 8 + i) * 160 + i * 60, 380 - t * 320, 70, '#c0392b', 'center', 'serif'); } g.globalAlpha = 1;
  chip(f, 1761, 'শাওনের হাতে জাদু', 960, 980, '#3f6a9a');
}
function shRedRadio(f, a) {
  shopBG(f, 0.4); counter(f);
  g.globalAlpha = 0.35; P(g, 'M860,0 L1060,0 L1300,760 L620,760 Z', '#fff3c0', 0); g.globalAlpha = 1;
  radio(960, 640, 1.2, {});
  big(f, 2038, 'প্রতি সপ্তাহে নষ্ট!', '#c0392b', 96);
}
// S3
function shMituEnter(f, a) {
  shopBG(f);
  who(f, 'shawon', 1300, 1250, 1.0, { noLegs: true, shadow: false, flip: true, handL: [-110, 470], handR: [110, 470], face: { ex: f > 2140 ? 'surprised' : 'calm', look: [-8, 0], talk: 0 } });
  counter(f);
  const k = es(f, a, a + 70), x = lerp(-150, 640, k), w = k < 1 ? walk(NF, 0.3) : {};
  who(f, 'mitu', x, 1000, 0.95, Object.assign({ handR: [150, 120], face: { ex: 'sly', look: [8, 0] } }, w));
  const h = hw(x, 1000, 0.95, [150, 120]); radio(h[0], h[1] - 40, 0.55);
  chip(f, 2223, 'মিতু', 640, 980, '#c27a1a');
}
function shTwoShot(f, a) {
  shopBG(f);
  who(f, 'shawon', 1380, 1400, 1.3, { noLegs: true, shadow: false, flip: true, handL: [-110, 470], handR: [110, 470], face: { ex: f < 2560 ? 'neutral' : 'sly', look: [-8, 0], lid: f >= 2416 && f < 2470 ? 0.6 : 0 } });
  counter(f);
  who(f, 'mitu', 560, 1450, 1.35, { shadow: false, handR: [170, 330], tilt: Math.sin(NF * 0.05) * 0.03, face: { ex: f > 2560 ? 'sly' : 'happy', look: [8, 0] } });
  const h = hw(560, 1450, 1.35, [170, 330]); radio(h[0] + 30, h[1] - 20, 0.6);
}
function shOpenRadio(f, a) {
  g.fillStyle = '#b8845a'; g.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 14; i++) P(g, `M-300,${i * 90} C600,${i * 90 + 20} 1300,${i * 90 - 20} 2300,${i * 90}`, null, 2, 'rgba(90,60,30,.3)');
  const op = es(f, 2860, 2890), nt = es(f, 2925, 2975);
  radio(960, 600, 2.6, { back: true, open: op, note: nt });
  limb(g, [[1700, 1200], [1320 - op * 60, 700]], 120, '#a8744e', 6); circ(g, 1310 - op * 60, 690, 60, '#a8744e', 5);
  if (op > 0.95 && nt < 0.2) for (let i = 0; i < 3; i++) sparkle(880 + i * 80, 520, 14 * (0.6 + 0.4 * Math.sin(NF * 0.4 + i)));
}
function shNote(f, a) {
  g.fillStyle = '#b8845a'; g.fillRect(-300, -300, W + 600, H + 600);
  const k1 = seg(f, 3014, 3075), k2 = seg(f, 3092, 3140);
  note(960, 540, 1.45, ['আজকে নীল শার্টে', 'তোমাকে ভালো লাগতেছে।'], k1, -0.02);
  if (k2 > 0) { g.save(); g.globalAlpha = k2; txt('— নষ্ট রেডিও', 1250, 740, 56, '#c0392b', 'center', HAND); g.restore(); circ(g, 1450, 740, 18 * k2, '#e84a6a', 0); }
}
function shPocket(f, a) {
  shopBG(f);
  const pk = es(f, 3244, 3277);
  who(f, 'shawon', 1100, 1520, 1.55, { noLegs: true, shadow: false, handR: mix2([150, 300], [40, 230], pk), handL: [-130, 470], face: { ex: f > 3260 ? 'calm' : 'neutral', look: [0, 4], talk: 0 } });
  const h = hw(1100, 1520, 1.55, mix2([150, 300], [40, 230], pk)); if (pk < 0.9) { g.save(); g.translate(h[0], h[1] - 20); g.rotate(-0.2); rbox(-40, -20, 80, 40, 3, '#fbf6e6', 3); g.restore(); }
  const m = es(f, 3315, 3345);
  if (m > 0) { g.save(); g.beginPath(); g.rect(-100, 0, 420, H); g.clip(); box(220, 120, 60, 960, '#8a5a3a', 5); who(f, 'mitu', lerp(-100, 170, m), 1300, 1.25, { shadow: false, flip: true, face: { ex: 'worried', look: [8, 0], talk: 0 } }); g.restore(); }
  big(f, 3395, '?', '#c27a1a', 120, 9999, 200);
}
// S4
function shSeasons(f, a) {
  g.fillStyle = '#f0e2c6'; g.fillRect(-300, -300, W + 600, H + 600);
  const ph = f < 3540 ? 0 : f < 3610 ? 1 : 2;
  g.save(); g.beginPath(); g.rect(560, 160, 800, 560); g.clip();
  g.fillStyle = ['#8aa0b8', '#bfe2f2', '#d8dce0'][ph]; g.fillRect(560, 160, 800, 560);
  if (ph === 0) for (let i = 0; i < 60; i++) { const x = 560 + rnd(i) * 800, y = 160 + ((rnd(i + 3) * 560 + NF * 14) % 560); P(g, `M${x},${y} l-8,26`, null, 3, '#e8f4ff'); }
  if (ph === 1) { box(900, 420, 40, 300, '#6a4a32', 4); circ(g, 920, 380, 190, '#5f9a52', 5); for (let i = 0; i < 9; i++) circ(g, 820 + rnd(i) * 200, 340 + rnd(i + 1) * 120, 18, '#f0c030', 3); }
  if (ph === 2) for (let i = 0; i < 5; i++) { g.globalAlpha = 0.5; cloud(600 + i * 180 + Math.sin(NF * 0.02 + i) * 30, 400 + (i % 2) * 120, 0.8, '#ffffff'); g.globalAlpha = 1; }
  g.restore();
  box(560, 160, 800, 560, null, 12, '#8a5a3a'); P(g, 'M960,160 L960,720 M560,440 L1360,440', null, 8, '#8a5a3a'); box(520, 720, 880, 40, '#9a6a3e', 5);
  radio(760, 650, 0.6);
  const n = Math.round(lerp(1, 52, es(f, 3500, 3600)));
  g.save(); g.translate(1600, 470); rbox(-170, -150, 340, 300, 30, '#fffaf0', 6); txt(BN(n), 0, -10, 150, '#c0392b'); txt('বার নষ্ট', 0, 100, 44, OL); g.restore();
}
function shDrawer(f, a) {
  radial('#f8ecd4', '#d8c0a0');
  box(560, 760, 800, 220, '#8a5a3a', 6); box(600, 700, 720, 80, '#a87a4e', 5); circ(g, 960, 740, 14, '#e6c86a', 4);
  for (let i = 0; i < 26; i++) { const t0 = 3600 + i * 7, t = es(f, t0, t0 + 20); if (t <= 0) continue; const x = lerp(rnd(i) * 1920, 700 + rnd(i + 1) * 520, t), y = lerp(-80, 720 - Math.sin(t * Math.PI) * 200, t); g.save(); g.translate(x, y); g.rotate((1 - t) * 3 * (rnd(i) - 0.5)); rbox(-40, -24, 80, 48, 4, '#fbf6e6', 3); g.restore(); }
  if (f >= 3700 && f < 3790) note(960, 380, 0.9, ['বৃষ্টি নামবে,', 'ছাতা নিয়ে বের হইও।'], seg(f, 3705, 3760), -0.04);
  if (f >= 3795) note(960, 380, 0.9, ['আম্মা খিচুড়ি রান্না করছে,', 'তোমার জন্য এক বাটি রাখছি।'], seg(f, 3800, 3880), 0.03);
  big(f, 3597, 'বাহান্নটা কাগজ', '#c0392b', 90, 3700 - 3597, 120);
}
function shWaitNote(f, a) {
  radial('#6a4a3a', '#1e1618');
  glow(960, 540, 520, '#ffe0a0', 0.6 + 0.15 * Math.sin(NF * 0.08));
  note(960, 540, 1.3, ['আমি অপেক্ষা করবো।'], seg(f, 3970, 4000), 0);
}
function shQuiet(f, a) {
  roomBG(f, 0.8);
  who(f, 'shawon', 900, 2000, 2.1, { shadow: false, handR: [60, 470], face: { ex: 'worried', look: [2, 8], lid: 0.3, talk: 0 } });
}
// S5
function shFatherArrive(f, a) {
  shopBG(f, 0.5); counter(f);
  const k = es(f, 4224, 4300), x = lerp(2100, 1250, k);
  who(f, 'hashem', x, 1060, 1.0, Object.assign({ flip: true, handR: [150, 420], face: { ex: 'serious', look: [-6, 0] } }, k < 1 ? walk(NF, 0.25) : {}));
  const h = hw(x, 1060, 1.0, [150, 420], true); P(g, `M${h[0]},${h[1]} L${h[0] - 10},${h[1] + 280}`, null, 10); P(g, `M${h[0]},${h[1]} C${h[0]},${h[1] - 30} ${h[0] + 30},${h[1] - 30} ${h[0] + 30},${h[1]}`, null, 8);
  chip(f, 4253, 'হাশেম সাহেব, মিতুর বাবা', 1250, 980, '#5a5450');
}
function shFatherTalk(f, a) {
  shopBG(f, 0.6);
  who(f, 'shawon', 1420, 1430, 1.3, { noLegs: true, shadow: false, flip: true, face: { ex: f > 4820 ? 'worried' : 'neutral', look: [-8, 2], talk: 0 } });
  counter(f);
  who(f, 'hashem', 540, 1500, 1.4, { shadow: false, handR: [180 + Math.sin(NF * 0.08) * 20, 300], face: { ex: 'serious', look: [8, 0] } });
  chip(f, 4727, 'ঢাকায় চাকরি করা ছেলে', 960, 980, '#5a5450', 4820 - 4727);
}
function shBedNotes(f, a) {
  roomBG(f);
  for (let i = 0; i < 30; i++) { g.save(); g.translate(300 + rnd(i) * 900, 640 + rnd(i + 5) * 70); g.rotate((rnd(i + 9) - 0.5) * 0.8); rbox(-30, -18, 60, 36, 3, '#fbf6e6', 2.5); g.restore(); }
  who(f, 'shawon', 760, 1060, 0.95, { noLegs: true, shadow: false, handL: [-80, 460], handR: [80, 460], tilt: 0.06, face: { ex: 'worried', look: [0, 8], lid: 0.35, talk: 0 } });
}
function shResolve(f, a) {
  roomBG(f, 1);
  const p = es(f, a, a + 240);
  who(f, 'shawon', 960, 2080 - p * 60, 2.3 + p * 0.2, { shadow: false, face: { ex: f > 5330 ? 'serious' : 'worried', look: [0, 0], talk: 0 } });
  big(f, 5343, 'কিছু একটা হতে হবে', '#2f6a5a', 92);
}
// S6
function shTeaStall(f, a) {
  teaBG(f);
  who(f, 'ex1', 300, 1000, 0.85, { face: { ex: 'neutral', talk: 0, look: [6, 0] } });
  who(f, 'majnu', 1250, 1040, 1.05, { handR: [140, 330], handL: [-150, 420], face: { ex: 'sly', look: [-6, 0], talk: 0 } });
  const wr = hw(1250, 1040, 1.05, [140, 330]); circ(g, wr[0], wr[1] - 18, 14, '#e8b830', 4);
  const ch = (t, s, x, y) => { if (f >= t) chip(f, t, s, x, y, '#4a6a3a'); };
  ch(5642, 'সাদা পাঞ্জাবি', 1650, 520); ch(5685, 'সোনালি ঘড়ি', 1650, 620); ch(5726, 'দুইটা মোবাইল', 1650, 720);
  const p1 = hw(1250, 1040, 1.05, [40, 220]); phone(p1[0], p1[1], 0.35); phone(p1[0] + 34, p1[1] + 6, 0.35, '#2a4a2a');
  chip(f, 5810, 'মজনু ভাই', 1250, 980, '#7a3a2a');
}
function shMajnuTalk(f, a) {
  teaBG(f);
  who(f, 'shawon', 1500, 1420, 1.25, { shadow: false, flip: true, face: { ex: f > 6000 ? 'surprised' : 'neutral', look: [-8, 0], talk: 0 } });
  who(f, 'majnu', 520, 1450, 1.35, { shadow: false, handR: [170, 300], propR: 'glass', propArg: 0.5, handL: [-140 + Math.sin(NF * 0.1) * 30, 260], face: { ex: 'sly', look: [8, 0] } });
  const cards = [[5930, 'মালয়েশিয়া'], [6004, 'মাসে ৪০–৫০ হাজার ৳'], [6132, 'খরচ: ৬ লাখ ৳'], [6257, 'ভিসা? "আমার দায়িত্ব"']];
  cards.forEach(([t, s], i) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(1050, 300 + i * 105); g.scale(k, k); g.font = `bold 50px ${FONT}`; const w = g.measureText(s).width + 70; rbox(-w / 2, -42, w, 84, 20, i === 3 ? '#fff0e0' : '#f4faec', 5, i === 3 ? '#c0392b' : '#4a6a3a'); txt(s, 0, 3, 50, i === 3 ? '#c0392b' : '#2f4a2a'); g.restore(); });
}
function shMoney(f, a) {
  radial('#f4ead8', '#c8b090');
  big(f, 6318, '৬,০০,০০০ ৳', '#c0392b', 170, 9999, 430);
  who(f, 'shawon', 960, 1700, 1.2, { shadow: false, face: { ex: 'worried', look: [0, -6], talk: 0 } });
}
function shMother(f, a) {
  courtyardBG(f);
  who(f, 'ma', 640, 1150, 1.0, { noLegs: true, shadow: false, handR: [150, 400], face: { ex: 'calm', look: [6, 2], talk: 0 } });
  box(800, 800, 340, 200, '#6a4a3a', 5); box(800, 770, 340, 40, '#8a6a4a', 5);
  const d = es(f, 6508, 6530); if (d > 0) { g.save(); g.globalAlpha = d; g.translate(1000, 620); g.rotate(-0.06); rbox(-150, -90, 300, 180, 6, '#efe2c0', 4); txt('দলিল', 0, -40, 50, '#5a3a22'); for (let i = 0; i < 3; i++) P(g, `M-110,${10 + i * 26} L110,${10 + i * 26}`, null, 2, 'rgba(90,60,30,.4)'); circ(g, 90, 60, 18, '#c0392b', 3); g.restore(); }
  const b = pop(f, 6580, 10); if (b > 0) { g.save(); g.translate(1300, 640); g.scale(b, b); bangles(0, 0, 1.6, 0.6 + 0.4 * Math.sin(NF * 0.3)); g.restore(); chip(f, 6590, 'মায়ের বিয়ের চুড়ি', 1300, 830, '#a8742a'); }
}
function shBangles(f, a) {
  courtyardBG(f);
  const give = es(f, 6680, 6730);
  who(f, 'shawon', 1400, 1550, 1.4, { shadow: false, flip: true, handR: mix2([130, 440], [190, 300], give), face: { ex: 'sad' in {} ? 'worried' : 'worried', look: [-8, 2], lid: 0.3, talk: 0 } });
  who(f, 'ma', 600, 1560, 1.45, { shadow: false, handR: mix2([140, 440], [230, 290], give), face: { ex: 'worried', look: [8, 0], lid: 0.2 } });
  const h = hw(600, 1560, 1.45, mix2([140, 440], [230, 290], give)); bangles(h[0] + 30, h[1] - 10, 0.8, 0.5);
  if (f > 6752) { tear(600 - 40, 1560 - 740 * 1.45 + 20, (f - 6752) * 0.03, 1.4); tear(600 + 44, 1560 - 740 * 1.45 + 20, (f - 6770) * 0.03, 1.4); }
}
// S7
function shNightCourt(f, a) {
  courtyardBG(f, 1); bulb(960, 300, f, 1);
  who(f, 'shawon', 1350, 1000, 0.9, { flip: true, face: { ex: 'worried', look: [-8, 0], talk: 0 } });
  const k = es(f, 6960, 7020), x = lerp(-120, 620, k);
  who(f, 'mitu', x, 1000, 0.9, Object.assign({ handR: [160, 300], face: { ex: 'worried', look: [8, 0], talk: 0 } }, k < 1 ? walk(NF, 0.25) : {}));
  const h = hw(x, 1000, 0.9, [160, 300]); radio(h[0], h[1] - 20, 0.5);
}
function shMituGive(f, a) {
  blurOf(8, () => { courtyardBG(f, 1); bulb(960, 300, f); });
  who(f, 'mitu', 820, 2000, 2.0, { shadow: false, handR: [200, 330], face: { ex: 'worried', look: [8, 0], lid: 0.15 } });
  const h = hw(820, 2000, 2.0, [200, 330]); radio(h[0] + 60, h[1] - 10, 1.0);
  if (f > 7300) tear(820 + 70, 2000 - 1480 + 2, (f - 7300) * 0.025, 2);
}
function shShawonPromise(f, a) {
  blurOf(8, () => { courtyardBG(f, 1); bulb(960, 300, f); });
  who(f, 'shawon', 1080, 2000, 2.0, { shadow: false, flip: true, handR: [170, 380], face: { ex: 'serious', look: [-6, 0] } });
  const h = hw(1080, 2000, 2.0, [170, 380], true); radio(h[0] - 40, h[1], 1.0);
  big(f, 7552, 'দুই বছর', '#2f6a5a', 120, 9999, 160);
}
function shPromise(f, a) {
  courtyardBG(f, 1); bulb(960, 300, f);
  const pinky = es(f, 7955, 7985);
  who(f, 'mitu', 700, 1380, 1.25, { shadow: false, handR: mix2([150, 430], [250, 210], pinky), face: { ex: f > 7960 ? 'happy' : 'worried', look: [8, 0] } });
  who(f, 'shawon', 1220, 1380, 1.25, { shadow: false, flip: true, handR: mix2([150, 430], [250, 210], pinky), face: { ex: f > 7960 ? 'calm' : 'neutral', look: [-8, 0] } });
  big(f, 7762, 'প্রতি শুক্রবার, রাত ১০টা', '#2f4a8a', 84, 9999, 150);
}
function shOmen(f, a) {
  const k = es(f, a, a + 270);
  g.save(); g.translate(960, 600); g.scale(1.25 - k * 0.3, 1.25 - k * 0.3); g.translate(-960, -600);
  courtyardBG(f, 1); bulb(960, 300, f, 1 - k * 0.6);
  who(f, 'mitu', 860, 1000, 0.7, { face: { ex: 'worried', look: [8, 0], talk: 0 } });
  who(f, 'shawon', 1060, 1000, 0.7, { flip: true, handR: [130, 380], face: { ex: 'worried', look: [-8, 0], talk: 0 } });
  g.restore();
}
// S8
function shDawn(f, a) {
  courtyardBG(f, 0, 1);
  const bow = es(f, 8312, 8335) * (1 - es(f, 8360, 8380)), go = es(f, 8420, 8520);
  who(f, 'ma', 760, 1000, 0.95, { face: { ex: 'worried', look: [6, 4], talk: 0 } });
  const x = lerp(1020, 2100, go);
  who(f, 'shawon', x, 1000, 0.95, Object.assign({ flip: !(go > 0), lean: -bow * 0.6, handL: bow > 0.2 ? [-120, 600] : [-150, 420], handR: [150, 360], face: { ex: 'worried', look: go > 0 ? [8, 0] : [-6, 4], talk: 0 } }, go > 0 && go < 1 ? walk(NF, 0.28) : {}));
  if (bow < 0.2) { const hR = hw(x, 1000, 0.95, [150, 360], !(go > 0)); radio(hR[0], hR[1] + 30, 0.4); const hL = hw(x, 1000, 0.95, [-150, 420], !(go > 0)); bag(hL[0], hL[1] + 56, 0.85); }
}
function shPlane(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#f6c08a', '#fde8c8', '#f4f6fa']); g.fillRect(-300, -300, W + 600, H + 600); circ(g, 1500, 330, 90, '#fff2c0', 0);
  for (let i = 0; i < 6; i++) cloud(((i * 420 - NF * 1.5) % 2400 + 2400) % 2400 - 200, 760 + (i % 2) * 90, 1.3);
  if (f < 8582) plane(lerp(-300, 1100, seg(f, 8520, 8582)), lerp(700, 460, seg(f, 8520, 8582)), 0.9);
  else {
    const z = es(f, 8582, 8600);
    g.fillStyle = `rgba(230,232,240,${z})`; g.fillRect(-300, -300, W + 600, H + 600);
    g.save(); g.globalAlpha = z; g.beginPath(); g.ellipse(760, 520, 300, 380, 0, 0, 7); g.clip();
    g.fillStyle = grad(0, 140, 0, 900, ['#9fd0f0', '#f8f4ea']); g.fillRect(400, 100, 800, 900);
    for (let i = 0; i < 4; i++) cloud(((i * 300 - NF * 3) % 1200 + 1200) % 1200 + 300, 700 + (i % 2) * 60, 0.8);
    g.restore();
    if (z > 0) { g.globalAlpha = z; circ(g, 760, 520, 300, null, 26, '#c8ccd8', 380); g.globalAlpha = 1; who(f, 'shawon', 1380, 1900, 1.9, { shadow: false, face: { ex: f > 8650 ? 'happy' : 'calm', look: [-10, 2], talk: 0 } }); }
  }
}
function shTurn(f, a) {
  const k = es(f, a, a + 160);
  g.fillStyle = grad(0, 0, 0, H, [k > 0.5 ? '#5a6478' : '#f6c08a', '#8a90a0']); g.fillRect(-300, -300, W + 600, H + 600);
  g.fillStyle = `rgba(40,46,66,${k * 0.6})`; g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 7; i++) cloud(((i * 360 - NF * 1.2) % 2400 + 2400) % 2400 - 200, 300 + (i % 3) * 220, 1.4, k > 0.4 ? '#6a7084' : '#ffffff', 0.9);
  plane(lerp(700, 1500, seg(f, a, a + 200)), lerp(520, 460, seg(f, a, a + 200)), 0.35);
  if (f > 8860 && f < 8866) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-300, -300, W + 600, H + 600); }
  big(f, 8879, 'তেমন করে না।', '#5a4a6a', 100, 9999, 860);
}
function shNext(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#1e2a48', '#2e3a5e']); g.fillRect(-300, -300, W + 600, H + 600);
  txt('পরের পর্বে', 960, 150, 90, '#ffe6b0');
  const p = pop(f, 9006, 10); if (p > 0) { g.save(); g.translate(620, 600); g.scale(p, p); g.rotate(-0.05); rbox(-210, -260, 420, 520, 14, '#2f5a43', 6); txt('পাসপোর্ট', 0, -170, 48, '#e6c86a'); rbox(-150, -90, 300, 260, 6, '#efe2c0', 4); txt('VISA', 0, -40, 50, '#5a3a22', 'center', 'Georgia'); const sp = pop(f, 9084, 6); if (sp > 0) { g.save(); g.translate(20, 70); g.rotate(-0.2); g.scale(sp, sp); rbox(-120, -55, 240, 110, 14, 'rgba(255,250,240,.85)', 8, '#c0392b'); txt('আসল?', 0, 4, 60, '#c0392b'); g.restore(); } g.restore(); }
  const q = pop(f, 9199, 10); if (q > 0) { g.save(); g.translate(1320, 600); g.scale(q, q); phone(0, 0, 2.6, '#18223a'); txt('শুক্রবার', 0, -110, 40, '#fff6e6'); txt('রাত ১০:০০', 0, -50, 52, '#ffe6b0'); circ(g, 0, 60, 46, '#c0392b', 4); P(g, 'M-20,48 L20,48 M-26,64 C-10,40 10,40 26,64', null, 6, '#fff'); txt('মিসড কল নেই', 0, 150, 30, '#c8ccd8'); g.restore(); }
}
function shEnd(f, a) {
  radial('#fff4dc', '#e8c8a0');
  radio(960, 480, 1.5, { glow: 0.5 + 0.2 * Math.sin(NF * 0.08) });
  txt('ফেরার টিকিট', 960, 140, 90, '#c0392b');
  const k = pop(f, 9478, 10); if (k > 0) { g.save(); g.translate(960, 840); g.scale(k, k); rbox(-560, -80, 1120, 160, 40, '#ffffff', 6); txt('আপনার জীবনে কি এমন কেউ আছে?', 30, 4, 56, OL); P(g, 'M-520,-30 L-460,-30 L-460,20 L-490,20 L-505,40 L-505,20 L-520,20 Z', '#5a7aa8', 3); g.restore(); }
}

const SHOTS = [
  [0, shAirport, 'night'], [490, shFaceOld, 'night'], [750, shRadioMemory, 'warm'], [960, shDistance, 'warm'],
  [1065, shTown, 'day'], [1370, shShop, 'day'], [1760, shMagic, 'warm'], [1950, shRedRadio, 'warm'],
  [2124, shMituEnter, 'day'], [2410, shTwoShot, 'day'], [2715, shOpenRadio, 'warm'], [3005, shNote, 'warm'], [3160, shPocket, 'day'],
  [3470, shSeasons, 'day'], [3680, shDrawer, 'warm'], [3900, shWaitNote, 'warm'], [4105, shQuiet, 'night'],
  [4224, shFatherArrive, 'eve'], [4550, shFatherTalk, 'eve'], [5025, shBedNotes, 'night'], [5265, shResolve, 'night'],
  [5515, shTeaStall, 'danger'], [5865, shMajnuTalk, 'danger'], [6310, shMoney, 'warm'], [6440, shMother, 'day'], [6670, shBangles, 'day'],
  [6909, shNightCourt, 'night'], [7160, shMituGive, 'night'], [7470, shShawonPromise, 'night'], [7755, shPromise, 'night'], [8030, shOmen, 'cold'],
  [8308, shDawn, 'dawn'], [8520, shPlane, 'dawn'], [8735, shTurn, 'cold'], [8935, shNext, 'night'], [9330, shEnd, 'warm'],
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
