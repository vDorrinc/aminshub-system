import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 2548;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0, 35], [47, 104], [122, 137], [152, 206], [215, 264], [287, 328], [339, 368], [384, 409], [422, 442], [454, 519], [533, 622], [636, 699], [707, 759], [768, 827], [839, 902], [913, 924], [932, 951], [968, 1056], [1066, 1154], [1163, 1251], [1264, 1306], [1320, 1383], [1393, 1512], [1523, 1607], [1615, 1647], [1660, 1744], [1756, 1800], [1811, 1884], [1895, 1927], [1942, 1990], [2004, 2115], [2128, 2226], [2237, 2321], [2337, 2358], [2370, 2431], [2444, 2535]];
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
  c.fillStyle = '#fbf3dc'; c.font = `bold 70px ${FONT}`; c.fillText('মসলিনের ইতিহাস', 540, 118); c.fillStyle = '#e6c86a'; c.font = `28px ${FONT}`; c.fillText('ঢাকাই মসলিন • হারানো গৌরব', 540, 172);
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

// ---------- backgrounds ----------
function mughalBG(f, cam) {
  L(cam, 0.2, () => { g.fillStyle = grad(0, -300, 0, 1300, ['#f6c9a0', '#fbe6c8', '#fdf3e2']); g.fillRect(-600, -600, 2300, 2400); circ(g, 780, 560, 90, '#fff2c8', 0); });
  L(cam, 0.5, () => {
    for (const [x, s] of [[200, 1], [700, 1.25], [1000, 0.85], [-80, 0.8]]) { g.save(); g.translate(x, 1180); g.scale(s, s); box(-200, -260, 400, 260, '#f2dcc4', 4); P(g, 'M-120,-260 C-120,-400 120,-400 120,-260 Z', '#f6e6d2', 4); circ(g, 0, -410, 10, '#c9a04a', 3); for (const sx of [-170, 170]) { box(sx - 18, -420, 36, 420, '#f2dcc4', 4); P(g, `M${sx - 26},-420 C${sx - 26},-470 ${sx + 26},-470 ${sx + 26},-420 Z`, '#f6e6d2', 4); } for (let i = -1; i <= 1; i++) P(g, `M${i * 100 - 30},0 L${i * 100 - 30},-120 C${i * 100 - 30},-170 ${i * 100 + 30},-170 ${i * 100 + 30},-120 L${i * 100 + 30},0`, '#e0c4a4', 4); g.restore(); }
  });
  L(cam, 1, () => { water(1180, f); boat(260, 1300, 0.9, f, 3); boat(820, 1400, 0.7, f, 2); });
}
function palaceBG(f, cam) {
  L(cam, 0.6, () => { g.fillStyle = '#f6e8d0'; g.fillRect(-500, -500, 2100, 2400); for (let i = 0; i < 5; i++) { const x = -60 + i * 300; box(x, 500, 90, 1000, '#fbf3e4', 4); box(x - 20, 470, 130, 40, '#e6d0a8', 4); } P(g, 'M-500,500 L1600,500', null, 6); for (let i = 0; i < 4; i++) { const x = 90 + i * 300; P(g, `M${x},500 C${x},380 ${x + 210},380 ${x + 210},500`, null, 5, '#c9a04a'); } });
  L(cam, 1, () => { g.fillStyle = '#e8d0b0'; g.fillRect(-500, 1500, 2100, 900); P(g, 'M240,1500 L840,1500 L1000,2100 L80,2100 Z', '#c0394b', 5); P(g, 'M540,300 L540,420', null, 4); for (let i = 0; i < 7; i++) { const a = Math.PI * i / 6; circ(g, 540 + Math.cos(a) * 110, 440 + Math.sin(a) * 40, 12, '#ffe9a8', 3); } P(g, 'M430,440 Q540,520 650,440', null, 5, '#c9a04a'); });
}
function workshopBG(f, cam, dark = 0) {
  L(cam, 0.8, () => { g.fillStyle = '#ecd6b4'; g.fillRect(-500, -500, 2100, 2400); box(120, 420, 260, 300, '#cfe6f0', 7); P(g, 'M250,420 L250,720 M120,570 L380,570', null, 6); g.fillStyle = '#c9a77a'; g.fillRect(-500, 1500, 2100, 900); P(g, 'M-500,1500 L1600,1500', null, 6); });
  if (dark > 0) { g.fillStyle = `rgba(30,22,18,${dark * 0.55})`; g.fillRect(-200, -200, W + 400, H + 400); }
}
function mapBG() { g.fillStyle = '#f3e6c8'; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 40; i++) { g.globalAlpha = 0.08; circ(g, rnd(i) * W, rnd(i + 2) * H, 60 + rnd(i + 5) * 120, '#c9a77a', 0); } g.globalAlpha = 1; box(40, 330, 1000, 1320, null, 6, '#8a6a4e'); }

// ---------- shots ----------
const HOST = CAST.host;
function hostShot(f, a, bgfn, opts = {}) {
  blurOf(bgfn);
  const push = opts.push ? es(f, opts.push[0], opts.push[1]) : 0;
  L({ x: 0, y: -60 - push * 70, z: 1 + push * 0.16 }, 1, () => drawPerson(g, HOST, { x: 540, y: opts.close ? 2620 : 2480, s: opts.close ? 2.5 : 2.1, shadow: false, bob: Math.sin(f * 0.07) * 2.5, tilt: Math.sin(f * 0.035) * 0.025, handL: opts.hand ? mix2([-150, 460], [-250, 260], es(f, a + 6, a + 18)) : null, face: { ex: opts.ex ? opts.ex(f) : 'calm', talk: talk(f), blink: blink(f, 9), lid: opts.lid } }));
  if (opts.dim) { g.fillStyle = `rgba(30,20,16,${es(f, opts.dim[0], opts.dim[1]) * 0.3})`; g.fillRect(-200, -200, W + 400, H + 400); }
}
function shRing(f) {
  insertBG('#fff6e4', '#f0d2b0');
  for (let i = 0; i < 10; i++) { g.globalAlpha = 0.16; P(g, `M540,500 L${540 + Math.cos(i * 0.63) * 1500},${500 + Math.sin(i * 0.63) * 1500} L${540 + Math.cos(i * 0.63 + 0.12) * 1500},${500 + Math.sin(i * 0.63 + 0.12) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  if (f < 47) { cloth(180, 640 + Math.sin(f * 0.05) * 20, 720, 420, f, 0.62); }
  else {
    const k = es(f, 50, 104), rx = 540, ry = 1040;
    ring(rx, ry, 1.4, 'back');
    const lx = lerp(-200, -900, k); g.save(); g.beginPath(); g.rect(-300, 0, rx + 300, H); g.clip(); cloth(lx + 100, ry - 70, 700, 140, f, 0.65); g.restore();
    const rw = lerp(0, 600, k); if (rw > 5) { g.save(); g.beginPath(); g.rect(rx, 0, rw + 40, H); g.clip(); cloth(rx - 20, ry - 30, 640, 70, f, 0.7, 2); g.restore(); }
    ring(rx, ry, 1.4, 'front');
    chip(f, 60, 'প্রচলিত গল্প');
    for (let i = 0; i < 5; i++) sparkle(rx - 200 + i * 100, ry - 150 + (i % 2) * 300, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
  }
}
function shAsk(f, a) { hostShot(f, a, () => workshopBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: f => f > 214 ? 'worried' : 'calm' }); big(f, 215, '?', '#c0392b', 150); }
function shScary(f, a) { hostShot(f, a, () => workshopBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, push: [a, a + 90], ex: () => 'serious', lid: 0.3, dim: [a, a + 60] }); big(f, 339, 'আরও ভয়ংকর', '#c0392b', 100); }
function shRewind(f, a) {
  mughalBG(f, { x: 0, y: 0, z: 1.02 + seg(f, a, a + 70) * 0.04 });
  if (f < 420) { const r = 1 - seg(f, 395, 420); for (let i = 0; i < 10; i++) { g.globalAlpha = (0.25 + 0.2 * rnd(f + i)) * r; g.fillStyle = '#fff'; g.fillRect(-100, rnd(f * 1.3 + i) * H, W + 200, 6 + rnd(i + f) * 22); } g.globalAlpha = r * 0.9; P(g, 'M180,620 L120,660 L180,700 Z M240,620 L180,660 L240,700 Z', '#fff6e6', 5); g.globalAlpha = 1; }
  chip(f, 422, 'মুঘল আমল');
}
function shPort(f, a) {
  L({ x: 0, y: 0, z: 1 + seg(f, a, a + 80) * 0.04 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1100, ['#f6d6b4', '#fdf0de']); g.fillRect(-300, -300, 1700, 2600);
    water(1050, f);
    for (let i = 0; i < 6; i++) P(g, `M${-60 + i * 200},1240 L${60 + i * 200},1240 L${40 + i * 200},1500 L${-40 + i * 200},1500 Z`, '#d8c0a0', 4);
    g.fillStyle = '#e0c8a6'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
    boat(250, 1150, 0.95, f, 3); boat(800, 1110, 0.8, f, 2);
    for (let i = 0; i < 5; i++) rbox(560 + (i % 3) * 80, 1290 - Math.floor(i / 3) * 50, 70, 50, 12, '#fbf8f0', 4);
    const wk = (f * 0.3) % (Math.PI * 2);
    drawPerson(g, CAST.tanti, { x: 360 + Math.sin(f * 0.02) * 60, y: 1690, s: 0.7, handL: [-60, -140], handR: [60, -140], over: 'LR', bob: -Math.abs(Math.cos(wk)) * 6, liftL: Math.max(0, Math.sin(wk)) * 26, liftR: Math.max(0, -Math.sin(wk)) * 26, face: { ex: 'neutral', blink: blink(f, 3) } });
    rbox(360 + Math.sin(f * 0.02) * 60 - 55, 1690 - 740 * 0.7 - 160 - Math.abs(Math.cos(wk)) * 6, 110, 70, 14, '#fbf8f0', 4);
  });
  big(f, 470, 'শুধু শহর না', '#2f5a43', 90);
}
function shMap(f, a) {
  mapBG();
  P(g, 'M80,1500 C200,1200 160,900 260,700 C360,520 560,560 640,700 C760,880 900,1000 1000,1300 L1000,1640 L80,1640 Z', '#e8d8b0', 4);
  P(g, 'M100,500 C200,380 420,360 520,440 C560,520 420,600 300,620 C200,640 120,600 100,500 Z', '#e8d8b0', 4);
  const D = [820, 1260], E = [300, 480];
  circ(g, D[0], D[1], 18, '#c0392b', 4); txt('ঢাকা', D[0], D[1] + 56, 48, OL); circ(g, E[0], E[1], 18, '#2f5a8a', 4); txt('ইউরোপ', E[0], E[1] - 52, 48, OL);
  const k = es(f, 536, 610); g.setLineDash([14, 16]); g.lineWidth = 6; g.strokeStyle = '#8a6a4e'; g.beginPath();
  for (let i = 0; i <= 40 * k; i++) { const u = i / 40, x = lerp(D[0], E[0], u) + Math.sin(u * Math.PI) * 300, y = lerp(D[1], E[1], u); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  const x = lerp(D[0], E[0], k) + Math.sin(k * Math.PI) * 300, y = lerp(D[1], E[1], k); ship(x, y, 0.16, f);
  if (k > 0.98) for (let i = 0; i < 5; i++) sparkle(E[0] + Math.cos(i * 1.3) * 80, E[1] + Math.sin(i * 1.3) * 60, 20);
}
function shPalace(f, a) {
  palaceBG(f, { x: 0, y: 0, z: 1 });
  drawPerson(g, CAST.lady, { x: 360, y: 1760, s: 1.0, bob: Math.sin(f * 0.06) * 2, handR: [120, 300], face: { ex: 'happy', blink: blink(f, 2), look: [5, 0] } });
  drawPerson(g, CAST.noble, { x: 720, y: 1760, s: 1.02, bob: Math.sin(f * 0.06 + 1) * 2, handL: [-150, 260], face: { ex: 'happy', blink: blink(f, 6), look: [-5, 0] } });
  for (let i = 0; i < 6; i++) sparkle(200 + i * 140, 800 + (i % 2) * 120, 20 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
  big(f, 735, 'বিলাসিতার প্রতীক', '#a3352c', 88);
}
function shWhy(f, a) { insertBG('#fff6e4', '#e8c8a4'); cloth(140, 700, 800, 600, f, 0.66); big(f, 768, 'কেন?', '#c0392b', 150); }
function shCotton(f, a) {
  L({ x: 0, y: 0, z: 1 + seg(f, a, a + 128) * 0.05 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1100, ['#bfe0f0', '#fdf4e2']); g.fillRect(-300, -300, 1700, 2600); water(980, f, '#9fd0e0');
    g.fillStyle = '#b8d48a'; g.fillRect(-300, 1150, 1700, 1200); P(g, 'M-300,1150 C200,1110 700,1180 1400,1130', null, 6);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) cottonBush(80 + i * 190 + (r % 2) * 90, 1330 + r * 140, 0.8 + r * 0.25, f, es(f, 845 + (i + r * 6) * 3, 860 + (i + r * 6) * 3));
  });
  big(f, 928, 'ফুটি কার্পাস', '#2f5a43', 104);
}
function shDhakaMap(f, a) {
  mapBG();
  P(g, 'M80,360 L1000,360 L1000,1640 L80,1640 Z', '#d8e8b8', 0);
  const k = es(f, 970, 1010); g.lineCap = 'round';
  g.strokeStyle = '#6fb0d0'; g.lineWidth = 60; g.beginPath(); g.moveTo(700, 360); g.bezierCurveTo(860, 700, 600, 1000, 760, 1640); g.stroke();
  g.strokeStyle = '#8fd0e8'; g.lineWidth = 34; g.stroke(); txt('মেঘনা', 860, 820, 46, '#2f5a8a');
  g.strokeStyle = '#8fd0e8'; g.lineWidth = 22; g.beginPath(); g.moveTo(160, 520); g.bezierCurveTo(360, 800, 500, 900, 700, 1150); g.stroke();
  circ(g, 470, 900, 22, '#c0392b', 5); txt('ঢাকা', 470, 960, 52, OL);
  for (let i = 0; i < 7; i++) { const p = pop(f, 975 + i * 6, 8); if (p > 0) { const x = [600, 640, 700, 740, 560, 520, 800][i], y = [760, 980, 1180, 1380, 1100, 1300, 640][i]; g.save(); g.translate(x, y); g.scale(p, p); circ(g, 0, 0, 26, '#fffdf6', 4); circ(g, -14, -10, 12, '#fffdf6', 3); circ(g, 14, -10, 12, '#fffdf6', 3); g.restore(); } }
  chip(f, 980, 'মেঘনার তীর');
}
function shSpin(f, a) {
  workshopBG(f, { x: 0, y: -150, z: 1 });
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    drawPerson(g, CAST.spinner, { x: 300, y: 1900, s: 1.05, noLegs: true, shadow: false, bob: Math.sin(f * 0.07) * 2, handR: [230, 260 + Math.sin(f * 0.2) * 20], face: { ex: 'neutral', look: [6, 4], blink: blink(f, 4) } });
    charkha(720, 1300, 1.0, f);
    const hx = 300 + 1.05 * 230, hy = 1900 - 740 * 1.05 + 1.05 * (260 + Math.sin(f * 0.2) * 20);
    g.save(); g.shadowColor = '#fff3b0'; g.shadowBlur = 18; P(g, `M${hx},${hy} L720,1300`, null, 3, '#fffbe8'); g.restore();
    box(-200, 1550, 1500, 60, '#b8935e', 4);
  });
  big(f, 1070, 'সূক্ষ্ম সুতা', '#2f5a43', 96);
}
function shWeave(f, a) {
  workshopBG(f, { x: 0, y: -150, z: 1 });
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    drawPerson(g, CAST.tanti, { x: 540, y: 1760, s: 1.0, noLegs: true, shadow: false, handL: [-200 + Math.sin(f * 0.18) * 80, 380], handR: [200 + Math.sin(f * 0.18) * 80, 380], face: { ex: 'neutral', look: [Math.sin(f * 0.18) * 5, 6], blink: blink(f, 2) } });
    loom(540, 1500, 1.15, f, seg(f, a, a + 100), es(f, 1215, 1240));
  });
  big(f, 1205, 'হাওয়ার মতো পাতলা', '#2f5a43', 84);
}
function shShip(f, a) {
  L({ x: 0, y: 0, z: 1 }, 1, () => { g.fillStyle = grad(0, 0, 0, 1100, ['#c8d4e0', '#f4ead8']); g.fillRect(-300, -300, 1700, 2600); water(1150, f, '#88b4c8'); ship(lerp(1400, 560, es(f, a, a + 50)), 1240, 0.9, f); });
  chip(f, 1264, 'ব্রিটিশ শাসন');
}
function shFactory(f, a) {
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1100, ['#c8ccd4', '#ece6dc']); g.fillRect(-300, -300, 1700, 2600);
    for (const x of [200, 480, 760]) { box(x, 500, 80, 520, '#9a5a44', 5); for (let i = 0; i < 5; i++) { const t = (f * 0.012 + i / 5) % 1; g.globalAlpha = (1 - t) * 0.5; circ(g, x + 40 + t * 120, 480 - t * 300, 40 + t * 60, '#8a8a90', 0); } g.globalAlpha = 1; }
    box(60, 900, 960, 560, '#b8705a', 6); for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) box(110 + c * 185, 960 + r * 180, 120, 120, '#ffe8a8', 4);
    g.fillStyle = '#9a9a9a'; g.fillRect(-300, 1460, 1700, 800); P(g, 'M-300,1460 L1400,1460', null, 6);
    gear(240, 1560, 90, f * 0.08); gear(400, 1600, 60, -f * 0.12, '#a8a296'); gear(820, 1570, 80, f * 0.1);
    for (let i = 0; i < 6; i++) { const x = ((i * 220 + f * 8) % 1400) - 200; rbox(x, 1680, 160, 70, 34, '#d8e0ec', 4); }
  });
  chip(f, 1320, 'ইংল্যান্ড');
}
function shScale(f, a) {
  insertBG('#f6ecd8', '#d8c0a0');
  const tilt = es(f, 1400, 1440) * 0.22;
  g.save(); g.translate(540, 900); P(g, 'M0,0 L0,620', null, 18); P(g, 'M0,0 L0,620', null, 10, '#9a6a3e'); box(-160, 620, 320, 40, '#9a6a3e', 5);
  g.rotate(-tilt); P(g, 'M-380,0 L380,0', null, 16); P(g, 'M-380,0 L380,0', null, 8, '#c9a04a'); circ(g, 0, 0, 20, '#c9a04a', 5);
  for (const sx of [-1, 1]) { g.save(); g.translate(380 * sx, 0); g.rotate(tilt); P(g, 'M-100,280 L0,0 L100,280', null, 4); P(g, 'M-150,280 L150,280 L120,330 L-120,330 Z', '#c9a04a', 5);
    if (sx < 0) { for (let i = 0; i < 9; i++) rbox(-130 + (i % 3) * 88, 200 - Math.floor(i / 3) * 62, 82, 56, 26, '#cdd6e4', 4); txt('মেশিনের কাপড়', 0, 400, 40, OL); }
    else { cloth(-90, 200, 180, 70, f, 0.7); txt('মসলিন', 0, 400, 44, OL); } g.restore(); }
  g.restore();
  big(f, 1440, 'টিকতে পারছিল না', '#c0392b', 86);
}
function shPressure(f, a) {
  workshopBG(f, { x: 0, y: -150, z: 1 });
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    drawPerson(g, CAST.tanti, { x: 760, y: 1760, s: 0.85, noLegs: true, shadow: false, handL: [-160, 380], handR: [160, 380], tilt: 0.08, face: { ex: 'worried', look: [-6, 2], blink: blink(f, 2) } });
    loom(760, 1500, 0.95, f, 0.4);
    const pt = 0.5 + 0.5 * Math.sin(f * 0.15);
    drawPerson(g, CAST.company, { x: 260, y: 1880, s: 1.1, bob: Math.sin(f * 0.06) * 2, handR: mix2([150, 260], [230, 200], pt), handL: [-60, 300], over: 'L', face: { ex: 'serious', talk: 0.3 * Math.abs(Math.sin(f * 0.8)), look: [6, 0], blink: blink(f, 7) } });
    g.save(); g.translate(260 - 1.1 * 60, 1880 - 740 * 1.1 + 1.1 * 300); g.rotate(-0.1); box(-70, -50, 140, 100, '#7a3a2e', 4); box(-60, -40, 120, 80, '#f8f0dc', 3); g.restore();
  });
  const stamps = [[1523, 'শুল্ক'], [1568, 'নিয়ন্ত্রণ'], [1613, 'চাপ']];
  stamps.forEach(([t, s], i) => { const k = pop(f, t, 6); if (k > 0) { g.save(); g.translate(540 + (i - 1) * 300, 760 + (i % 2) * 90); g.rotate(-0.12 + i * 0.1); g.scale(k * (1 + Math.max(0, 1 - (f - t) / 6) * 0.4), k * (1 + Math.max(0, 1 - (f - t) / 6) * 0.4)); rbox(-130, -60, 260, 120, 16, 'rgba(255,250,240,.92)', 8, '#c0392b'); txt(s, 0, 4, 62, '#c0392b'); g.restore(); } });
}
function shDecline(f, a) {
  const k = seg(f, a, a + 90);
  workshopBG(f, { x: 0, y: -150, z: 1 }, k * 0.8);
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    for (let i = 0; i < 3; i++) { loom(220 + i * 320, 1500, 0.55, f, 0.3 + i * 0.1); const lit = k < (i + 1) / 3.4; circ(g, 220 + i * 320, 1560, 16, lit ? '#ffcf60' : '#6a5a4a', 4); if (lit) { g.globalAlpha = 0.3; circ(g, 220 + i * 320, 1560, 90, '#ffe8a0', 0); g.globalAlpha = 1; } }
    drawPerson(g, CAST.tanti, { x: lerp(540, 1300, es(f, a + 30, a + 94)), y: 1880, s: 0.8, flip: true, tilt: 0.1, bob: -Math.abs(Math.cos(f * 0.3)) * 6, liftL: Math.max(0, Math.sin(f * 0.3)) * 26, liftR: Math.max(0, -Math.sin(f * 0.3)) * 26, face: { ex: 'worried', look: [0, 6], blink: blink(f, 2) } });
  });
  big(f, 1665, 'দুর্বল হলো শিল্প', '#5a4a3c', 86);
}
function shThumb(f, a) {
  if (f < 1808) {
    insertBG('#f4e4c8', '#c8a880'); loom(540, 1560, 1.6, f, 0.3);
    for (const sx of [-1, 1]) { limb(g, [[540 + sx * 520, 1900], [540 + sx * 180, 1250]], 130, '#9c6a46', 6); circ(g, 540 + sx * 170, 1230, 80, '#9c6a46', 6); P(g, `M${540 + sx * 130},1180 l${sx * -40},-50`, null, 26); P(g, `M${540 + sx * 130},1180 l${sx * -40},-50`, null, 16, '#9c6a46'); }
    big(f, 1756, '?', '#c0392b', 160);
  } else {
    insertBG('#f4e8d0', '#c8a880'); bookOpen(540, 1060, 1.5);
    const k = pop(f, 1815, 6); if (k > 0) { g.save(); g.translate(560, 1080); g.rotate(-0.18); g.scale(k * (1 + Math.max(0, 1 - (f - 1815) / 6) * 0.5), k * (1 + Math.max(0, 1 - (f - 1815) / 6) * 0.5)); rbox(-260, -80, 520, 160, 20, 'rgba(255,250,240,.9)', 10, '#c0392b'); txt('প্রমাণ নেই', 0, 6, 92, '#c0392b'); g.restore(); }
    chip(f, 1811, 'ইতিহাসবিদ');
  }
}
function shTruth(f, a) { hostShot(f, a, () => workshopBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, ex: () => 'serious', lid: 0.25 }); }
function shDissolve(f, a) {
  insertBG('#fff6e4', '#e0c4a0');
  const k = seg(f, a + 4, a + 58);
  g.globalAlpha = 1 - k; cloth(160, 700, 760, 520, f, 0.66); g.globalAlpha = 1;
  for (let i = 0; i < 70; i++) { const t = clamp(k * 1.5 - rnd(i) * 0.5, 0, 1); if (t <= 0) continue; const x = 160 + rnd(i + 3) * 760 + t * (rnd(i + 9) - 0.3) * 500, y = 700 + rnd(i + 6) * 520 - t * 500; g.globalAlpha = 1 - t; circ(g, x, y, 6 + rnd(i) * 6, '#ffffff', 2, 'rgba(160,140,110,.6)'); } g.globalAlpha = 1;
}
function shSkill(f, a) {
  workshopBG(f, { x: 0, y: -150, z: 1 });
  const fade = es(f, 2070, 2110);
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    loom(540, 1500, 1.0, f, 0.5);
    g.globalAlpha = 1 - fade;
    drawPerson(g, CAST.tanti, { x: 330, y: 1880, s: 1.0, handR: [200, 200], face: { ex: 'happy', look: [6, 2], blink: blink(f, 3) } });
    drawPerson(g, CAST.kidt, { x: 760, y: 1880, s: 0.62, handL: [-160, 200], face: { ex: 'happy', look: [-6, -4], blink: blink(f, 5) } });
    g.globalAlpha = 1;
  });
  big(f, 2040, 'হারাল দক্ষতা', '#c0392b', 96);
}
function shGlobe(f, a) {
  g.fillStyle = '#1f2a44'; g.fillRect(-200, -200, W + 400, H + 400); for (let i = 0; i < 60; i++) circ(g, rnd(i) * W, rnd(i + 1) * H, 2 + rnd(i + 2) * 3, '#fff8e0', 0);
  const R = 360, cx = 540, cy = 1000; circ(g, cx, cy, R, '#6fb0d0', 7);
  g.save(); g.beginPath(); g.arc(cx, cy, R - 4, 0, 7); g.clip(); const off = (f * 0.6) % 900;
  for (let i = 0; i < 6; i++) { const x = cx - 600 + ((i * 260 + off) % 1300), y = cy - 200 + (i % 3) * 160; P(g, `M${x},${y} c80,-60 200,-40 220,30 c20,80 -80,120 -160,100 c-80,-20 -110,-80 -60,-130 Z`, '#a8d08a', 4); }
  g.restore();
  circ(g, cx + 60, cy - 20, 16, '#c0392b', 5); txt('ঢাকা', cx + 60, cy + 30, 46, '#fff6e6');
  for (let i = 0; i < 8; i++) { const ang = i / 8 * Math.PI * 2, k = es(f, 2130 + i * 4, 2150 + i * 4), r1 = 560, r2 = lerp(560, 150, k); P(g, `M${cx + 60 + Math.cos(ang) * r1},${cy - 20 + Math.sin(ang) * r1} L${cx + 60 + Math.cos(ang) * r2},${cy - 20 + Math.sin(ang) * r2}`, null, 8, '#ffd46a'); }
}
function shBook(f, a) {
  insertBG('#f4e8d0', '#c8a880');
  const close = es(f, 2280, 2318);
  bookOpen(540, 1040, 1.5, close);
  if (close < 0.5) { g.globalAlpha = 1 - close * 2; cloth(340, 940, 360, 180, f, 0.66); g.globalAlpha = 1; }
}
function shQuestion(f, a) { hostShot(f, a, () => mughalBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: () => 'calm' }); }
function shToday(f, a) {
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    g.fillStyle = grad(0, 0, 0, 1300, ['#ffd8a8', '#fff0d8', '#fdf8ee']); g.fillRect(-300, -300, 1700, 2600);
    const sun = lerp(1300, 820, es(f, a, a + 70)); circ(g, 820, sun, 120, '#fff2b0', 0);
    g.fillStyle = '#b8d48a'; g.fillRect(-300, 1260, 1700, 1200); P(g, 'M-300,1260 C200,1230 700,1290 1400,1240', null, 6);
    for (let i = 0; i < 5; i++) cottonBush(120 + i * 210, 1420, 0.7 * es(f, a + i * 6, a + 30 + i * 6) + 0.01, f, es(f, a + 30 + i * 6, a + 50 + i * 6));
    drawPerson(g, CAST.weaverNow, { x: 540, y: 1700, s: 1.0, noLegs: true, shadow: false, handL: [-200 + Math.sin(f * 0.18) * 80, 380], handR: [200 + Math.sin(f * 0.18) * 80, 380], face: { ex: 'happy', look: [0, 6], blink: blink(f, 4) } });
    loom(540, 1460, 1.05, f, seg(f, a, N), es(f, a + 30, a + 60));
  });
  big(f, 2468, '২০১৪ থেকে আবার চেষ্টা চলছে', '#2f5a43', 64);
}
function shCast() {
  g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  ['tanti', 'spinner', 'lady', 'noble', 'company', 'weaverNow'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); });
}

const SHOTS = [
  { a: 0, fn: shRing, tone: 'warm', shift: 0 }, { a: 119, fn: shAsk, tone: 'day', shift: 0 }, { a: 284, fn: shScary, tone: 'day', shift: 0 },
  { a: 381, fn: shRewind, tone: 'past' }, { a: 452, fn: shPort, tone: 'past' }, { a: 531, fn: shMap, tone: 'past', shift: 0 }, { a: 633, fn: shPalace, tone: 'past' },
  { a: 766, fn: shWhy, tone: 'warm', shift: 0 }, { a: 837, fn: shCotton, tone: 'past' }, { a: 966, fn: shDhakaMap, tone: 'past', shift: 0 }, { a: 1063, fn: shSpin, tone: 'past', shift: 0 },
  { a: 1161, fn: shWeave, tone: 'past', shift: 0 }, { a: 1261, fn: shShip, tone: 'colony' }, { a: 1319, fn: shFactory, tone: 'colony', shift: 0 }, { a: 1391, fn: shScale, tone: 'colony', shift: 0 },
  { a: 1521, fn: shPressure, tone: 'colony', shift: 0 }, { a: 1658, fn: shDecline, tone: 'colony', shift: 0 }, { a: 1753, fn: shThumb, tone: 'colony', shift: 0 }, { a: 1892, fn: shTruth, tone: 'day', shift: 0 },
  { a: 1939, fn: shDissolve, tone: 'warm', shift: 0 }, { a: 2001, fn: shSkill, tone: 'past', shift: 0 }, { a: 2125, fn: shGlobe, tone: 'day', shift: 0 }, { a: 2235, fn: shBook, tone: 'warm', shift: 0 },
  { a: 2334, fn: shQuestion, tone: 'day', shift: 0 }, { a: 2443, fn: shToday, tone: 'dawn', shift: 0 },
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
  const end = es(f, 2538, 2547) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.08 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const fontFace = new FontFace('Baloo Da 2', 'url(BalooDa2-wght.ttf)', { weight: '400 800' });
Promise.all([fontFace.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
