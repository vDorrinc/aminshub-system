// Cozy 2D ASMR — "বৃষ্টির সন্ধ্যা" (rainy evening). 1080x1920, 30 fps, frame-based and deterministic.
// No text, no voice: picture only. Natural SFX are laid in build.py on the same timeline.
import { OL, clamp, lerp, ease, seg, es, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 486;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
let NF = 0;

const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const walk = (sp = 0.32) => { const w = NF * sp; return { liftL: Math.max(0, Math.sin(w)) * 22, liftR: Math.max(0, -Math.sin(w)) * 22, bob: -Math.abs(Math.cos(w)) * 5, sway: Math.sin(w) * 6 }; };
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw); }
function rbox(x, y, w, h, r, fill, lw = 5) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw * 0.72; g.strokeStyle = OL; g.stroke(); } }
function glow(x, y, r, col, a) { if (a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
function veil(col, a) { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = col; g.fillRect(-300, -300, W + 600, H + 600); g.globalAlpha = 1; }

// ---------- cast ----------
CAST.nani = { skin: '#c08c62', skinsh: '#a4744e', hair: 'bun', hairCol: '#e4e0d8', faceW: 0.92, nose: 'small', brow: 6, top: 'saree', topCol: '#f7f1e4', blouse: '#5aa07a', sleeve: 'short', sleeveCol: '#5aa07a', bottom: 'saree', pants: '#f7f1e4', border: '#3f9a62', noDot: true };
function nani(x, y, s, o = {}) {
  drawPerson(g, CAST.nani, Object.assign({ x, y, s }, o, { face: Object.assign({ ex: 'calm', blink: blink(NF, 5), talk: 0 }, o.face || {}) }));
}
// world point -> person-local hand target (no lean)
const loc = (x, y, s, wx, wy) => [(wx - x) / s, (wy - (y - 740 * s)) / s];

// ---------- weather ----------
function rain(n, len, sp, alpha, lw, seed = 0, wind = 0.16) {
  g.save(); g.strokeStyle = `rgba(226,236,248,${alpha})`; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = rnd(i + seed) * (W + 400) - 150, span = H + len + 200;
    const y = ((rnd(i * 3 + seed + 1) * span) + NF * sp * (0.8 + rnd(i + seed + 9) * 0.4)) % span - len - 100;
    const x = x0 - y * wind; g.moveTo(x, y); g.lineTo(x - len * wind, y + len);
  }
  g.stroke(); g.restore();
}
function ripples(n, x0, x1, y0, y1, seed = 0, a = 0.6, r = 34) {
  g.save(); g.lineWidth = 2.6;
  for (let i = 0; i < n; i++) {
    const ph = NF + rnd(i + seed) * 26, c = Math.floor(ph / 26), t = (ph % 26) / 26;
    const x = x0 + rnd(i * 7 + c * 13 + seed) * (x1 - x0), y = y0 + rnd(i * 5 + c * 11 + seed + 3) * (y1 - y0);
    g.strokeStyle = `rgba(232,242,252,${(1 - t) * a})`; g.beginPath(); g.ellipse(x, y, 5 + t * r, (5 + t * r) * 0.32, 0, 0, 7); g.stroke();
  }
  g.restore();
}
function clouds(y0, cols, drift = 0.5) {
  for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 8; i++) {
    const x = ((i * 190 + NF * drift * (layer + 1) + rnd(i + layer * 20) * 120) % (W + 500)) - 250, y = y0 + layer * 130 + rnd(i + 4 + layer * 9) * 90;
    g.fillStyle = cols[layer];
    for (const [cx, cy, r] of [[-110, 30, 80], [-30, -20, 110], [80, 0, 95], [160, 40, 70], [20, 50, 90]]) { g.beginPath(); g.arc(x + cx, y + cy, r, 0, 7); g.fill(); }
  }
}

// ---------- props ----------
function banana(x, y, s, sway = 0, night = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-26,0 C-30,-200 -20,-400 -10,-520 L14,-520 C22,-400 30,-200 26,0 Z', night ? '#3f4a32' : '#8aa55a', 5);
  const leaf = night ? '#2f4a36' : '#5aa04a';
  for (let k = 0; k < 6; k++) {
    g.save(); g.translate(2, -510); g.rotate(-2.6 + k * 0.62 + Math.sin(NF * 0.09 + k + x) * 0.05 + sway);
    P(g, 'M0,0 C60,-60 200,-70 290,-10 C200,10 70,30 0,0 Z', leaf, 4); P(g, 'M10,-4 C100,-30 200,-30 280,-10', null, 2.5, 'rgba(30,50,25,.5)');
    g.restore();
  }
  g.restore();
}
function house(x, y, s, night = 0, smoke = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  box(-260, -300, 520, 300, night ? '#6e5a54' : '#c99b6a', 5);
  for (let i = 0; i < 9; i++) P(g, `M${-240 + i * 60},-290 L${-236 + i * 60},-8`, null, 2, 'rgba(90,55,30,.22)');
  rbox(50, -215, 110, 215, 6, night ? '#3a2a24' : '#7a4e30', 5);
  box(-175, -205, 110, 90, night ? '#ffcf6a' : '#3d2e24', 5); P(g, 'M-120,-205 L-120,-115 M-175,-160 L-65,-160', null, 4);
  P(g, 'M-330,-270 C-200,-420 -80,-470 0,-480 C80,-470 200,-420 330,-270 C300,-246 -300,-246 -330,-270 Z', night ? '#6a5838' : '#d2a652', 6);
  for (let i = -8; i <= 8; i++) P(g, `M${i * 30},${-470 + Math.abs(i) * 22} L${i * 40},-262`, null, 2.5, night ? 'rgba(30,20,10,.4)' : 'rgba(110,70,20,.45)');
  let z = 'M-330,-270'; for (let i = 0; i < 22; i++) z += ` L${-330 + i * 30 + 15},${-250 + (i % 2) * 14} L${-330 + (i + 1) * 30},-262`; P(g, z, null, 3, night ? 'rgba(30,20,10,.5)' : 'rgba(110,70,20,.6)');
  g.restore();
  if (smoke > 0) for (let i = 0; i < 7; i++) {
    const t = ((NF * 0.7 + i * 19) % 133) / 133;
    g.globalAlpha = (1 - t) * 0.55 * smoke * es(t, 0, 0.1); g.fillStyle = night ? '#9aa0b4' : '#e8e8ec';
    g.beginPath(); g.arc(x + (40 + Math.sin(t * 5 + i) * 26 + t * 90) * s, y - (470 + t * 420) * s, (26 + t * 60) * s, 0, 7); g.fill(); g.globalAlpha = 1;
  }
}
function coop(x, y, s, doorK = 0, night = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  box(-150, -220, 300, 220, night ? '#7a6644' : '#d8b066', 5);
  for (let i = -124; i < 150; i += 26) P(g, `M${i},-216 L${i},-4`, null, 2.5, 'rgba(110,70,30,.5)');
  for (let j = -194; j < 0; j += 28) P(g, `M-146,${j} L146,${j}`, null, 2.5, 'rgba(110,70,30,.4)');
  box(-62, -168, 124, 168, '#2e2018', 4);
  if (doorK > 0.02) { box(-62, -168, 124 * doorK, 168, night ? '#6a5436' : '#c49a52', 4); for (let i = 1; i < 5; i++) P(g, `M${-62 + 124 * doorK * i / 5},-164 L${-62 + 124 * doorK * i / 5},-4`, null, 2, 'rgba(110,70,30,.5)'); }
  P(g, 'M-186,-206 L0,-300 L186,-206 C120,-196 -120,-196 -186,-206 Z', night ? '#6a5838' : '#d2a652', 5);
  for (let i = -5; i <= 5; i++) P(g, `M${i * 14},-292 L${i * 32},-204`, null, 2, 'rgba(110,70,20,.45)');
  g.restore();
}
function duck(x, y, s, ph, flip = false, alpha = 1) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.scale(s * (flip ? -1 : 1), s);
  g.translate(0, -Math.abs(Math.sin(ph)) * 7); g.rotate(Math.sin(ph) * 0.07);
  P(g, `M-10,40 L${-20 + Math.sin(ph) * 6},60 L2,60 Z`, '#f08a24', 3); P(g, `M16,40 L${8 - Math.sin(ph) * 6},60 L30,60 Z`, '#f08a24', 3);
  limb(g, [[34, -10], [48, -56]], 28, '#fbfaf4', 4);
  P(g, 'M-72,-2 C-70,-40 -20,-46 20,-38 C52,-30 66,-6 62,14 C58,40 20,48 -20,46 C-52,44 -80,28 -94,-20 C-84,-10 -78,-6 -72,-2 Z', '#fbfaf4', 4);
  P(g, 'M-44,-4 C-14,-18 18,-8 26,8 C0,18 -26,14 -44,-4 Z', '#e6e1d2', 3);
  circ(g, 50, -62, 27, '#fbfaf4', 4);
  P(g, 'M72,-66 L102,-58 L72,-50 Z', '#f39a2a', 3); circ(g, 58, -68, 4.8, '#222', 0);
  g.restore();
}
function kolshi(x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-120,-40 C-150,60 -110,170 0,180 C110,170 150,60 120,-40 C100,-90 60,-110 50,-130 L-50,-130 C-60,-110 -100,-90 -120,-40 Z', '#c4673c', 5);
  g.globalAlpha = 0.3; P(g, 'M60,-90 C140,0 120,150 20,176 C90,120 110,20 60,-90 Z', '#7a3418', 0); g.globalAlpha = 1;
  P(g, 'M-110,10 C-40,30 40,30 110,10', null, 3, 'rgba(255,230,200,.5)');
  circ(g, 0, -134, 66, '#cf7448', 5, OL, 17); circ(g, 0, -134, 52, '#5f86a0', 0, OL, 12);
  g.restore();
}
function flame(x, y, s, f) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [col, k] of [['#e0482a', 1], ['#f59a2a', 0.72], ['#ffe36a', 0.44]]) {
    for (const dx of [-38, 0, 38]) {
      const h = 160 * k * (0.75 + 0.25 * Math.sin(f * 0.9 + k * 4 + dx)) * (dx ? 0.75 : 1), w = 46 * k, fl = Math.sin(f * 0.7 + k * 3 + dx * 0.1) * 12 * k;
      P(g, `M${dx - w},0 C${dx - w},${-h * 0.5} ${dx - w * 0.2 + fl},${-h * 0.7} ${dx + fl * 0.6},${-h} C${dx + w * 0.3 + fl},${-h * 0.6} ${dx + w},${-h * 0.4} ${dx + w},0 Z`, col, k === 1 ? 4 : 0);
    }
  }
  g.restore();
}
function chula(x, y, s, fire, f, sticks = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-200,0 C-212,-120 -172,-200 -122,-222 L122,-222 C172,-200 212,-120 200,0 Z', '#b8743e', 5);
  g.globalAlpha = 0.25; P(g, 'M110,-210 C170,-180 200,-100 196,0 L130,0 C150,-90 140,-160 110,-210 Z', '#5a2a12', 0); g.globalAlpha = 1;
  circ(g, 0, -222, 132, '#a8683a', 5, OL, 30); circ(g, 0, -222, 98, '#24160f', 0, OL, 20);
  P(g, 'M-86,0 C-86,-96 86,-96 86,0 Z', '#1e1410', 5);
  for (let i = 0; i < sticks; i++) { const a = -0.5 + i * 0.2; P(g, `M${-30 + i * 12},-20 L${-30 + i * 12 - Math.sin(a) * 160},${-20 + Math.cos(a) * 60 + 40}`, null, 9, '#8a6a42'); }
  if (fire > 0) { flame(0, -8, 0.5 * fire, f); flame(0, -224, 0.42 * fire, f + 11); }
  g.restore();
  if (fire > 0) glow(x, y - 60 * s, 520 * s, '#ffb050', 0.55 * fire);
}
function aluPot(x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-150,-10 C-162,-120 -132,-190 -110,-200 L110,-200 C132,-190 162,-120 150,-10 C100,22 -100,22 -150,-10 Z', '#bcc3c9', 5);
  g.globalAlpha = 0.35; P(g, 'M90,-190 C140,-120 146,-60 140,-14 C120,0 100,6 80,8 C96,-60 98,-130 90,-190 Z', '#6a747c', 0); g.globalAlpha = 1;
  P(g, 'M-110,-150 C-120,-100 -116,-60 -100,-30', null, 6, 'rgba(255,255,255,.7)'); P(g, 'M30,-120 q14,10 0,24', null, 3, 'rgba(60,70,80,.5)');
  circ(g, 0, -200, 122, '#d6dbde', 5, OL, 22); circ(g, 0, -200, 100, '#3c2e26', 0, OL, 15);
  g.restore();
}
function steam(x, y, s, k) {
  if (k <= 0) return; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.5 * k})`; g.lineWidth = 16 * s; g.beginPath();
    for (let t = 0; t <= 1; t += 0.05) { const yy = y - t * 330 * s * k, xx = x + (i - 1) * 60 * s + Math.sin(t * 6 + NF * 0.12 + i * 2) * 26 * s; t ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
  }
  g.restore();
}
function arm(sx, sy, hx, hy, w = 74) {          // bare forearm with bangles from off-frame
  limb(g, [[sx, sy], [hx, hy]], w, CAST.nani.skin, 6);
  const a = Math.atan2(hy - sy, hx - sx), bx = hx - Math.cos(a) * 70, by = hy - Math.sin(a) * 70;
  for (const d of [0, 16]) { g.save(); g.translate(bx - Math.cos(a) * d, by - Math.sin(a) * d); g.rotate(a); circ(g, 0, 0, 8, '#e8e8f0', 3, OL, w * 0.56); g.restore(); }
  circ(g, hx, hy, w * 0.62, CAST.nani.skin, 5);
}

// ---------- backgrounds ----------
function exterior(f, night = 0) {
  g.fillStyle = grad(0, 0, 0, 1250, night ? ['#141c36', '#2c3858'] : ['#4f5866', '#a4abb0']); g.fillRect(-300, -300, W + 600, 1600);
  clouds(120, night ? ['#232c48', '#2e3858'] : ['#3c4350', '#5c6370'], 0.6);
  P(g, 'M-300,1250 C-100,1110 100,1150 260,1120 C420,1090 600,1140 780,1100 C930,1070 1100,1120 1380,1110 L1380,1260 L-300,1260 Z', night ? '#1f2e2a' : '#4a6a48', 4);
  g.fillStyle = night ? '#2c3a2e' : '#6f8f50'; g.fillRect(-300, 1250, W + 600, 700); P(g, 'M-300,1250 L1400,1250', null, 5);
  g.fillStyle = night ? '#3a3a36' : '#9a8460'; g.beginPath(); g.ellipse(560, 1300, 520, 70, 0, 0, 7); g.fill();
  banana(110, 1290, 0.95, 0, night); banana(1000, 1300, 0.85, 0.2, night);
  house(540, 1272, 1.05, night, night ? 1 : 0);
  coop(905, 1300, 0.5, 1, night);
  P(g, 'M-120,1420 C200,1370 800,1380 1200,1420 L1200,1800 C800,1760 200,1780 -120,1760 Z', night ? '#1e2c46' : '#6f8ea4', 5);
  if (night) { g.globalAlpha = 0.45; g.fillStyle = '#ffcf6a'; g.fillRect(390, 1450, 60, 150); g.globalAlpha = 1; }
  ripples(16, 0, W, 1440, 1740, 3, night ? 0.4 : 0.65);
  g.fillStyle = night ? '#24301f' : '#5f8a44'; g.fillRect(-300, 1770, W + 600, 300);
  for (let i = 0; i < 26; i++) { const x = i * 46 - 20; P(g, `M${x},1790 L${x + 10},${1730 - rnd(i) * 40} L${x + 22},1790 Z`, night ? '#2e3e26' : '#6fa04c', 3); }
}
function yard(f) {
  g.fillStyle = grad(0, 0, 0, 1080, ['#59626e', '#9aa2a8']); g.fillRect(-300, -300, W + 600, 1400);
  clouds(40, ['#454c58', '#626a76'], 0.4);
  banana(980, 1080, 1.1, 0.1);
  box(-200, 640, 520, 440, '#c99b6a', 6); for (let i = 0; i < 6; i++) P(g, `M${-180 + i * 90},650 L${-176 + i * 90},1070`, null, 2, 'rgba(90,55,30,.22)');
  box(150, 820, 110, 260, '#7a4e30', 5);
  P(g, 'M-260,690 C-120,520 120,470 400,560 L420,700 C200,670 -60,680 -260,690 Z', '#d2a652', 6); for (let i = 0; i < 14; i++) P(g, `M${-220 + i * 44},${640 - i * 6} L${-230 + i * 46},688`, null, 2.5, 'rgba(110,70,20,.45)');
  g.fillStyle = '#8f7a58'; g.fillRect(-300, 1080, W + 600, 900); P(g, 'M-300,1080 L1400,1080', null, 5);
  for (const [px, py, rx] of [[220, 1500, 190], [760, 1700, 230], [560, 1320, 140]]) { g.fillStyle = '#7d8c96'; g.beginPath(); g.ellipse(px, py, rx, rx * 0.22, 0, 0, 7); g.fill(); }
}
function room(warm = 0) {
  g.fillStyle = grad(0, 0, 0, H, ['#3e2c24', '#55402f']); g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 9; i++) P(g, `M${i * 130 - 40},0 L${i * 130 - 30},1340`, null, 3, 'rgba(20,12,8,.25)');
  g.fillStyle = '#5e4330'; g.fillRect(-300, 1340, W + 600, 700); P(g, 'M-300,1340 L1400,1340', null, 5);
  veil('rgba(255,170,80,1)', 0.08 * warm);
}

// ---------- shots ----------
function sh1(f, a) {           // storm rolls in over the house (slow tilt down)
  const k = es(f, a, a + 56); g.save(); g.translate(0, 170 * (1 - k)); exterior(f, 0); g.restore();
  rain(150 * (0.35 + 0.65 * es(f, a, a + 40)), 70, 46, 0.55, 3);
}
function sh2(f, a) {           // nani herds the ducks across the wet yard
  yard(f); ripples(10, 60, 980, 1280, 1760, 7, 0.55);
  const lf = f - a; coop(860, 1500, 0.95, 0);
  for (let i = 0; i < 4; i++) duck(330 + lf * 4.2 + i * 70 - (i % 2) * 30, 1560 + (i % 2) * 50, 0.62, NF * 0.5 + i * 1.7);
  nani(150 + lf * 4.6, 1640, 0.62, Object.assign(walk(), { lean: 0.06, handR: [230, 320], handL: [-120, 430], face: { ex: 'happy', look: [8, 2] } }));
  rain(170, 80, 50, 0.6, 3.2, 11);
}
function sh3(f, a) {           // she guides the ducks into the bamboo coop
  yard(f); ripples(8, 40, 1000, 1300, 1800, 21, 0.5);
  const lf = f - a; coop(800, 1560, 1.45, 0);
  for (let i = 0; i < 3; i++) { const x = 470 + lf * 6.5 + i * 85; duck(x, 1520 + (i % 2) * 30, 0.95, NF * 0.55 + i * 2, false, 1 - es(x, 700, 780)); }
  const [hx, hy] = loc(300, 1880, 1.0, 520, 1380);
  nani(300, 1880, 1.0, { lean: 0.32, handR: [hx + 40, hy + 120], handL: [hx - 30, hy + 170], over: 'LR', face: { ex: 'happy', look: [10, 6], lid: 0.3 } });
  rain(160, 90, 52, 0.55, 3.4, 23);
}
function sh4(f, a) {           // close-up: door shuts, rope gets tied
  yard(f); const lf = f - a, dk = es(f, a, a + 12);
  coop(560, 1720, 3.1, dk);
  P(g, 'M830,1240 L830,1700', null, 14, '#8a6038');
  const tie = es(f, a + 14, a + 38);
  for (let i = 0; i < Math.floor(tie * 4); i++) P(g, `M${360 + 382 * dk - 10},${1320 + i * 22} C${600},${1300 + i * 22} ${760},${1300 + i * 22} 840,${1316 + i * 22}`, null, 8, '#c9a46a');
  arm(1250, 2100, 800 - Math.sin(tie * 9) * 30 + (1 - dk) * 120, 1330 + tie * 40, 96);
  rain(130, 110, 62, 0.5, 4.5, 31);
}
function sh5(f, a) {           // insert: rain drips off the thatch into the clay pot
  g.fillStyle = grad(0, 0, 0, H, ['#7c8890', '#8f9a8a']); g.fillRect(-300, -300, W + 600, H + 600);
  g.fillStyle = '#7d6a50'; g.fillRect(-300, 1500, W + 600, 600); P(g, 'M-300,1500 L1400,1500', null, 5);
  kolshi(540, 1640, 2.1);
  const sy = 1640 - 134 * 2.1;
  for (let d = 0; d < 4; d++) {
    const ph = (f - a + d * 9) % 36, t = ph / 36;
    if (t < 0.55) circ(g, 520 + d * 8, lerp(380, sy, t / 0.55), 11, '#d8ecfa', 3, OL, 16);
    else { const r = (t - 0.55) / 0.45; g.strokeStyle = `rgba(230,244,255,${1 - r})`; g.lineWidth = 4; g.beginPath(); g.ellipse(520 + d * 8, sy, 10 + r * 90, (10 + r * 90) * 0.24, 0, 0, 7); g.stroke(); }
  }
  P(g, 'M-100,0 L1180,0 L1180,300 C1000,340 800,330 540,360 C300,340 120,350 -100,320 Z', '#d2a652', 6);
  for (let i = 0; i < 30; i++) P(g, `M${i * 40 - 60},0 L${i * 40 - 50},${300 + rnd(i) * 50}`, null, 3, 'rgba(110,70,20,.5)');
  rain(60, 90, 40, 0.35, 3, 41);
}
function sh6(f, a) {           // inside: she steps in from the rain and shakes out her sari
  const lf = f - a;
  g.fillStyle = grad(0, 500, 0, 1500, ['#7e8892', '#a4aaa6']); g.fillRect(260, 480, 560, 1040);
  g.fillStyle = '#8f7a58'; g.fillRect(260, 1260, 560, 260);
  g.save(); g.beginPath(); g.rect(290, 500, 500, 1000); g.clip(); rain(90, 70, 46, 0.6, 3, 51); ripples(6, 300, 780, 1300, 1480, 53, 0.5, 26); g.restore();
  P(g, `M-300,-300 L1380,-300 L1380,2220 L-300,2220 Z M290,500 L290,1500 L790,1500 L790,500 Z`, null, 0);
  g.save(); const hole = new Path2D('M-300,-300 L1380,-300 L1380,2220 L-300,2220 Z M290,500 L290,1500 L790,1500 L790,500 Z');
  g.fillStyle = grad(0, 0, 0, H, ['#3e2c24', '#55402f']); g.fill(hole, 'evenodd'); g.restore();
  g.fillStyle = '#5e4330'; g.fillRect(-300, 1500, W + 600, 600); P(g, 'M-300,1500 L290,1500 M790,1500 L1400,1500', null, 5);
  P(g, 'M290,500 L790,500 L790,1500 L290,1500 Z', null, 8, '#2a1a12');
  const dop = es(f, a, a + 10); P(g, `M290,500 L${290 - 200 * dop},${540} L${290 - 200 * dop},${1470} L290,1500 Z`, '#7a5234', 5);
  const k = es(f, a, a + 40), s = lerp(0.72, 1.02, k), y = lerp(1500, 1790, k), sh = es(f, a + 16, a + 22) * (1 - es(f, a + 36, a + 44));
  nani(540, y, s, Object.assign(k < 1 ? walk(0.28) : {}, { handR: [200 + Math.sin(NF * 1.3) * 60 * sh, 330 - 80 * sh], handL: [-140, 430], face: { ex: 'calm', look: [0, 4] } }));
  if (sh > 0) for (let i = 0; i < 6; i++) circ(g, 540 + (200 + 40 * i) * s, y - 740 * s + (260 + rnd(i + NF) * 120) * s, 6, '#d8ecfa', 2);
}
function sh7(f, a) {           // she feeds sticks into the clay stove, strikes a match, fire catches
  const fire = es(f, a + 31, a + 54); room(fire);
  veil('rgba(10,8,24,1)', 0.25 * (1 - fire));
  const sticks = Math.floor(es(f, a + 3, a + 24) * 6);
  chula(650, 1640, 1.45, fire, NF, sticks);
  const x = 250, y = 1990, s = 1.12;
  { const hy = y - 320 * s; g.save(); g.translate(x + 30, hy + 70 * s); P(g, `M${-150 * s},${110 * s} C${-160 * s},${10 * s} ${-80 * s},${-30 * s} 0,${-26 * s} C${90 * s},${-24 * s} ${170 * s},${10 * s} ${175 * s},${110 * s} Z`, '#f7f1e4', 5); P(g, `M${-154 * s},${88 * s} L${174 * s},${88 * s}`, null, 12, '#3f9a62'); g.restore(); }
  const reach = es(f, a, a + 8) * (1 - es(f, a + 26, a + 32) * 0.4);
  const [mx, my] = loc(x, y, s, 650 - 90 * (1 - reach), 1580);
  const match = es(f, a + 24, a + 26) * (1 - es(f, a + 33, a + 38));
  nani(x, y, s, { noLegs: true, shadow: false, lean: 0.18, handR: [mx - 20, my - 10], handL: [mx - 70, my + 40], over: 'LR', face: { ex: 'calm', look: [10, 8], lid: 0.35 } });
  if (sticks < 6 && f < a + 24) for (let i = 0; i < 4; i++) P(g, `M${x + (mx - 140) * s},${y - 740 * s + (my + 50 + i * 6) * s} l${150 + i * 10},${-30 + i * 8}`, null, 9, '#8a6a42');
  if (match > 0) { const px = x + (mx + 20) * s, py = y - 740 * s + (my - 40) * s; glow(px, py, 260, '#ffd070', 0.7 * match); flame(px, py, 0.14 * match, NF); }
  veil('rgba(255,150,60,1)', 0.07 * fire);
}
function sh8(f, a) {           // the tea pot goes on the fire, steam rises
  room(1);
  const lf = f - a, down = es(f, a, a + 7);
  g.save(); g.translate(540, 2240); g.scale(3.3, 3.3);
  P(g, 'M-200,0 C-212,-120 -172,-200 -122,-222 L122,-222 C172,-200 212,-120 200,0 Z', '#b8743e', 5);
  circ(g, 0, -222, 132, '#a8683a', 5, OL, 30); circ(g, 0, -222, 98, '#24160f', 0, OL, 20);
  g.restore();
  const topY = 2240 - 222 * 3.3; glow(540, topY, 700, '#ffb050', 0.6);
  flame(540, topY + 30, 1.45, NF);
  const py = lerp(1180, topY + 20, down); aluPot(540, py, 2.3);
  steam(540, py - 200 * 2.3, 1.6, es(f, a + 12, a + 40));
  const out = es(f, a + 14, a + 26);
  arm(-120, 300 - out * 500, 540 - 290 - out * 40, py - 300 - out * 400, 100); arm(1200, 300 - out * 500, 540 + 290 + out * 40, py - 300 - out * 400, 100);
  veil('rgba(255,150,60,1)', 0.08);
}
function sh9(f, a, b) {        // night: same house, warm window, smoke — the payoff
  const k = es(f, a, b); g.save(); g.translate(540, 1200); g.scale(1 + 0.07 * k, 1 + 0.07 * k); g.translate(-540, -1200);
  exterior(f, 1); g.restore();
  veil('rgba(10,14,40,1)', 0.18);
  glow(420, 1100, 330, '#ffc860', 0.55 + 0.05 * Math.sin(NF * 0.4)); glow(425, 1520, 200, '#ffc860', 0.25);
  rain(110, 70, 44, 0.32, 2.6, 61);
}

const SHOTS = [[0, sh1], [60, sh2], [114, sh3], [162, sh4], [204, sh5], [240, sh6], [285, sh7], [351, sh8], [396, sh9]]
  .map(([a, fn], i, A) => ({ a, fn, b: i + 1 < A.length ? A[i + 1][0] : N }));

window.renderFrame = function (nf) {
  NF = clamp(nf, 0, N - 1); const f = NF;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  g.save(); g.translate(Math.sin(NF * 0.031) * 3, Math.cos(NF * 0.027) * 3); sh.fn(f, sh.a, sh.b); g.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(sc, 0, 0);
  if (f >= 3 && f <= 12) { ctx.globalAlpha = (f <= 5 ? 0.75 : 0.75 * (1 - (f - 5) / 7)); ctx.fillStyle = '#eef4ff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }   // lightning with the thunder
  const vg = ctx.createRadialGradient(540, 960, 700, 540, 960, 1250); vg.addColorStop(0, 'rgba(10,8,12,0)'); vg.addColorStop(1, 'rgba(10,8,12,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (f < 8) { ctx.globalAlpha = 1 - f / 8; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  if (f > N - 20) { ctx.globalAlpha = (f - (N - 20)) / 20; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  ctx.globalAlpha = 1;
};
window.N = N; window.ready = true;
