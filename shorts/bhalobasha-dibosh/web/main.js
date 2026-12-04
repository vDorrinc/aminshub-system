import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST, rose, magazine } from './rig.js';

const W = 1080, H = 1920, N = 1633;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

// speech segments in frames (silencedetect -30 dB / 0.25 s)
const SP = [[0, 78], [95, 195], [211, 350], [364, 467], [481, 540], [553, 645], [660, 710], [723, 780], [793, 836], [849, 883], [897, 924], [937, 983], [994, 1045], [1057, 1098], [1108, 1141], [1150, 1224], [1232, 1285], [1294, 1340], [1352, 1445], [1456, 1507], [1518, 1562], [1574, 1625]];
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f, a, d = 8) => { const k = seg(f, a, a + d); return k <= 0 ? 0 : k + Math.sin(k * Math.PI) * 0.3; };

function L(cam, par, fn) { g.save(); g.translate(540, 960); g.scale(cam.z, cam.z); g.translate(-540 - cam.x * par, -960 - cam.y * par); fn(); g.restore(); }
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = FONT) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5, st = OL) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw, st); }
function heart(x, y, s, col = '#c0392b', lw = 4) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,40 C-70,-10 -50,-70 0,-34 C50,-70 70,-10 0,40 Z', col, lw / s); g.restore(); }
function balloon(x, y, s, f, i, col = '#c0392b') {
  const bx = x + Math.sin(f * 0.04 + i) * 8, by = y + Math.sin(f * 0.05 + i * 2) * 6;
  P(g, `M${bx},${by + 40 * s} C${bx + 14},${by + 120 * s} ${x - 10},${by + 180 * s} ${x},${y + 260 * s}`, null, 2.5);
  heart(bx, by, s * 1.1, col); g.globalAlpha = 0.5; circ(g, bx - 20 * s, by - 18 * s, 8 * s, '#fff', 0); g.globalAlpha = 1;
}
function roseHead(x, y, r) { circ(g, x, y, r, '#c0392b', 3); P(g, `M${x - r * 0.5},${y} C${x - r * 0.2},${y - r * 0.6} ${x + r * 0.5},${y - r * 0.4} ${x + r * 0.3},${y + r * 0.2}`, null, 2.5, '#7e1f17'); }
function bucket(x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; P(g, `M0,0 L${Math.sin(a) * 120},${-130 - Math.cos(a * 2) * 20}`, null, 4, '#4f7a3c'); }
  for (let i = 0; i < 11; i++) roseHead(-90 + (i % 6) * 36 + (i > 5 ? 18 : 0), -150 - (i > 5 ? 34 : 0) + Math.sin(i * 1.7) * 8, 22);
  P(g, 'M-80,-20 L80,-20 L64,110 L-64,110 Z', '#8a9aa8', 5); P(g, 'M-80,-20 L80,-20', null, 6); P(g, 'M-70,30 L70,30', null, 3, 'rgba(36,26,21,.35)');
  g.restore();
}
function calendar(x, y, s, month, day, year, flip = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-180,-230 L180,-230 L180,230 L-180,230 Z', '#f6efd8', 6);
  P(g, 'M-180,-230 L180,-230 L180,-130 L-180,-130 Z', '#a3352c', 5);
  circ(g, -100, -240, 12, '#3a2e27', 4); circ(g, 100, -240, 12, '#3a2e27', 4);
  txt(month, 0, -196, 44, '#f6efd8'); txt(year, 0, -150, 30, '#f6efd8');
  g.save(); g.translate(0, -130); g.scale(1, 1 - flip); txt(day, 0, 150, 220, OL); g.restore();
  P(g, 'M-150,190 L150,190', null, 3, 'rgba(36,26,21,.35)');
  g.restore();
}
function bigHand(x0, y0, x1, y1, col, sleeve) { limb(g, [[x0, y0], [x1, y1]], 120, col, 6); if (sleeve) limb(g, [[x0, y0], mix2([x0, y0], [x1, y1], 0.6)], 136, sleeve, 6); circ(g, x1, y1, 84, col, 6); }
function steam(x, y, f, n = 3, sz = 1) { for (let i = 0; i < n; i++) { const t = (f * 0.012 + i / n) % 1; g.globalAlpha = (1 - t) * 0.4; circ(g, x + Math.sin(f * 0.05 + i * 2.1) * 12 * sz, y - t * 150 * sz, (10 + t * 22) * sz, '#fff8ea', 0); } g.globalAlpha = 1; }
function sparkle(x, y, r, a = 1) { g.globalAlpha = a; P(g, `M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z`, '#ffe9a8', 3); g.globalAlpha = 1; }

// ============ backgrounds ============
function stallBG(f, cam) {
  L(cam, 0.25, () => {
    g.fillStyle = grad(0, -200, 0, 1400, ['#9fc2cf', '#f3dcb0', '#f6c98e']); g.fillRect(-400, -400, 1900, 2000);
    for (let i = 0; i < 8; i++) { const x = -260 + i * 215, h = 420 + rnd(i) * 300; g.fillStyle = i % 2 ? '#c9a58a' : '#b88f74'; g.fillRect(x, 1300 - h, 200, h + 500); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { g.fillStyle = '#e8d6b8'; g.fillRect(x + 30 + c * 55, 1340 - h + r * 70, 26, 34); } }
  });
  L(cam, 0.9, () => {
    g.fillStyle = '#9a7a62'; g.fillRect(-400, 1480, 1900, 900);
    box(80, 600, 920, 900, '#e9d2b0'); for (let x = 170; x < 1000; x += 90) P(g, `M${x},600 L${x},1200`, null, 3, 'rgba(36,26,21,.25)');
    P(g, 'M20,600 L1060,600 L1020,450 L60,450 Z', '#c0392b'); for (let x = 100; x < 1020; x += 80) P(g, `M${x},454 L${x - (540 - x) * 0.04},596`, null, 10, '#f6efd8');
    box(80, 600, 30, 900, '#7a4f2e'); box(970, 600, 30, 900, '#7a4f2e');
    box(250, 640, 580, 130, '#f6efd8', 6); box(262, 652, 556, 106, null, 3, '#c0392b'); txt('ভালোবাসা দিবস', 540, 708, 76, '#c0392b');
    for (let i = 0; i < 7; i++) balloon(150 + i * 130, 830 + (i % 2) * 40, 0.55, f, i, i % 3 === 1 ? '#e06a8a' : '#c0392b');
    box(60, 1220, 960, 280, '#a8744e'); box(40, 1190, 1000, 40, '#c0915e');
    for (let i = 0; i < 5; i++) bucket(150 + i * 195, 1200, 0.75);
  });
}
function blurStall(f, z) { g.save(); g.filter = 'blur(9px) brightness(0.7)'; stallBG(f, { x: 0, y: -150, z }); g.restore(); g.filter = 'none'; }
function marketBG(f, cam) {
  L(cam, 0.3, () => { g.fillStyle = grad(0, -300, 0, 1300, ['#a6c6d2', '#f4e0bc']); g.fillRect(-900, -900, 2900, 3000);
    for (let i = 0; i < 11; i++) { const x = -700 + i * 230, h = 500 + rnd(i + 3) * 350; g.fillStyle = i % 2 ? '#c9a58a' : '#d6b89a'; g.fillRect(x, 1250 - h, 215, h + 900); } });
  L(cam, 0.7, () => {
    g.fillStyle = '#a58a70'; g.fillRect(-900, 1250, 2900, 1500);
    for (let i = -2; i < 6; i++) {
      const x = -140 + i * 300, y = 760;
      P(g, `M${x - 20},${y} L${x + 290},${y} L${x + 270},${y - 90} L${x},${y - 90} Z`, i % 2 ? '#c0392b' : '#e06a8a', 5);
      box(x, y, 270, 500, '#e9d2b0'); box(x + 10, y + 330, 250, 170, '#a8744e');
      for (let k = 0; k < 3; k++) roseHead(x + 50 + k * 80, y + 320, 26);
      for (let k = 0; k < 3; k++) balloon(x + 50 + k * 85, y + 60 + (k % 2) * 30, 0.42, f, i * 3 + k, k === 1 ? '#e06a8a' : '#c0392b');
    }
  });
  L(cam, 1, () => {
    const crowd = [CAST.youth, CAST.woman, CAST.cust, Object.assign({}, CAST.woman, { topCol: '#c0392b', pants: '#c0392b', blouse: '#3a4a5a', sleeveCol: '#3a4a5a' }), CAST.agent2, Object.assign({}, CAST.youth, { topCol: '#e06a8a', hair: 'short' })];
    crowd.forEach((c, i) => { const ph = f * 0.2 + i * 1.7, x = -280 + i * 330 + Math.sin(f * 0.01 + i) * 30; drawPerson(g, c, { x, y: 1900 + (i % 2) * 60, s: 0.82, flip: i % 2 === 1, bob: Math.sin(ph) * 3, handR: i % 3 === 0 ? [150, 330] : null, propR: i % 3 === 0 ? 'rose' : null, face: { ex: 'happy', blink: blink(f, i + 1) } }); });
  });
}
function sepiaRoom(cam, col = '#c9b48a') {
  L(cam, 0.9, () => { g.fillStyle = col; g.fillRect(-400, -400, 1900, 2800); g.fillStyle = '#8a6a4e'; g.fillRect(-400, 1400, 1900, 1000); P(g, 'M-400,1400 L1500,1400', null, 6); for (let x = -360; x < 1500; x += 160) P(g, `M${x},1400 L${x},2400`, null, 3, 'rgba(36,26,21,.3)'); });
}
function insertBG(c1 = '#efe6cc', c2 = '#b8a47a') { const gr = g.createRadialGradient(540, 900, 100, 540, 900, 1100); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// ============ shots ============
function shStall(f) {
  const push = es(f, 95, 190), cam = { x: lerp(0, 120, push), y: lerp(0, -80, push), z: lerp(1, 1.16, push) };
  stallBG(f, cam);
  L(cam, 1, () => {
    const take = es(f, 20, 44);
    drawPerson(g, CAST.youth, { x: 290, y: 1990, s: 1.28, bob: Math.sin(f * 0.08) * 2, handR: mix2([132, 440], [170, 300], take), propR: take > 0.5 ? 'rose' : null, face: { ex: 'happy', blink: blink(f, 3), look: [6, 0] } });
    drawPerson(g, CAST.host, { x: 790, y: 1990, s: 1.28, bob: Math.sin(f * 0.07 + 1) * 2, handL: mix2([-132, 440], [-215, 240], es(f, 6, 20)), tilt: 0.03, face: { ex: 'calm', talk: talk(f), blink: blink(f, 11), look: [-5, 0] } });
  });
}
function shCal1992(f, a, b) {
  const t = es(f, a + 20, a + 110), cam = { x: lerp(-160, 0, t), y: lerp(-600, 0, t), z: lerp(2.3, 1, t) };
  sepiaRoom(cam, '#d6c7a0');
  L(cam, 1, () => {
    box(-400, 1100, 1900, 300, '#bfae86', 0); P(g, 'M-400,1100 L1500,1100', null, 5);
    calendar(380, 520, 1, 'ফেব্রুয়ারি', '১৪', '১৯৯২');
    box(640, 760, 300, 380, '#8a6a4e', 6); box(660, 780, 260, 340, '#a8916c', 3);
    drawPerson(g, CAST.vill2, { x: 760, y: 1800, s: 0.95, handL: [-60, 270], handR: [60, 270], over: 'LR', face: { ex: 'neutral', look: [0, 5], blink: blink(f, 4) } });
    g.save(); g.translate(760, 1800 - 740 * 0.95 + 270 * 0.95); g.rotate(-0.04); box(-120, -150, 240, 170, '#e6dcc0', 5); for (let i = 0; i < 6; i++) P(g, `M-100,${-120 + i * 24} L${i % 2 ? 40 : 100},${-120 + i * 24}`, null, 3, 'rgba(36,26,21,.4)'); txt('খবর', 0, -132, 30, OL); g.restore();
    box(-120, 1300, 400, 120, '#7a4f2e'); steam(150, 1290, f);
  });
}
function shPress(f, a) {
  const cam = { x: 0, y: 0, z: 1 + seg(f, a, a + 118) * 0.06 };
  sepiaRoom(cam, '#b9a682');
  L(cam, 1, () => {
    box(120, 380, 840, 640, '#5a4a3c', 6); box(150, 410, 780, 580, '#6e5a48', 3);
    const r = f * 0.12;
    for (const [cx, cy, rr] of [[360, 640, 160], [720, 640, 160]]) { circ(g, cx, cy, rr, '#8a8578', 6); circ(g, cx, cy, rr - 30, '#a8a296', 3); for (let k = 0; k < 6; k++) P(g, `M${cx},${cy} L${cx + Math.cos(r + k) * (rr - 30)},${cy + Math.sin(r + k) * (rr - 30)}`, null, 5); circ(g, cx, cy, 24, '#3a2e27', 4); }
    box(200, 1020, 680, 60, '#3a2e27');
    // sheets sliding out and stacking
    const n = Math.floor(clamp((f - a) / 6, 0, 18));
    for (let i = 0; i < n; i++) box(260 + (i % 2) * 6, 1320 - i * 8, 560, 40, '#efe6d0', 3);
    const k = ((f - a) % 6) / 6; box(lerp(260, 260, k), lerp(1080, 1320 - n * 8, k), 560, 40, '#efe6d0', 3);
    magazine(g, 540, 1500, 1.25, -0.05, 'বিশেষ সংখ্যা');
  });
}
function shLetters(f, a) {
  insertBG('#efe6cc', '#a8916c');
  g.fillStyle = '#7a4f2e'; g.fillRect(0, 1150, W, 800); box(0, 1120, 1080, 44, '#93653c');
  P(g, 'M260,600 L820,600 L800,1100 L280,1100 Z', '#f6efd8', 5); for (let i = 0; i < 12; i++) P(g, `M320,${660 + i * 36} C420,${650 + i * 36} 600,${672 + i * 36} ${i % 3 === 2 ? 600 : 760},${660 + i * 36}`, null, 3, 'rgba(36,26,21,.55)');
  heart(720, 1040, 0.5);
  for (let i = 0; i < 16; i++) {
    const t0 = a + i * 3.5, k = seg(f, t0, t0 + 10); if (k <= 0) continue;
    const x = 120 + rnd(i) * 840, y = lerp(-200, 1250 + rnd(i + 5) * 260, k * k), rot = (rnd(i + 9) - 0.5) * 0.8;
    g.save(); g.translate(x, y); g.rotate(rot); box(-110, -70, 220, 140, '#efe6d0', 4); P(g, 'M-110,-70 L0,10 L110,-70', null, 3.5); heart(70, 30, 0.32); g.restore();
  }
}
function shDesk(f) {
  insertBG('#e9dcc0', '#8a6a4e');
  g.fillStyle = '#8a6a4e'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 140) P(g, `M0,${y} L1080,${y + 20}`, null, 3, 'rgba(36,26,21,.3)');
  // calendar page (top) and draft note (bottom)
  g.save(); g.translate(540, 520); g.rotate(-0.04);
  box(-340, -300, 680, 600, '#f6efd8', 6); box(-340, -300, 680, 90, '#a3352c', 5); txt('ফেব্রুয়ারি', 0, -255, 50, '#f6efd8');
  const days = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '১০', '১১', '১২', '১৩', '১৪', '১৫', '১৬', '১৭', '১৮', '১৯', '২০', '২১', '২২', '২৩', '২৪', '২৫', '২৬', '২৭', '২৮'];
  days.forEach((d, i) => txt(d, -270 + (i % 7) * 90, -150 + Math.floor(i / 7) * 110, 40, OL));
  const ck = es(f, 605, 632); if (ck > 0) { g.beginPath(); g.ellipse(270, -40, 56, 46, 0, -1.6, -1.6 + ck * 6.6); g.strokeStyle = '#c0392b'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); }
  g.restore();
  g.save(); g.translate(540, 1300); g.rotate(0.03);
  box(-360, -190, 720, 380, '#f1ead8', 6); txt("VALENTINE'S DAY", 0, -40, 72, '#3a2e27', 'center', 'bold', '"Segoe Print", "Comic Sans MS", cursive');
  const st = es(f, 688, 702); if (st > 0) P(g, `M-300,-40 L${-300 + 600 * st},-48`, null, 12, '#c0392b');
  if (st > 0) P(g, `M-300,-20 L${-300 + 600 * st},-28`, null, 8, '#c0392b');
  g.restore();
  // writing hand
  let hx, hy;
  if (f < 600) { hx = 980; hy = 900 + Math.sin(f * 0.05) * 20; }
  else if (f < 640) { const k = es(f, 600, 632); hx = lerp(980, 810 + Math.cos(-1.6 + k * 6.6) * 56, Math.min(1, k * 3)); hy = lerp(900, 480 + Math.sin(-1.6 + k * 6.6) * 46, Math.min(1, k * 3)); }
  else if (f < 686) { const k = es(f, 640, 684); hx = lerp(810, 250, k); hy = lerp(480, 1260, k); }
  else { const k = es(f, 688, 702); hx = 250 + 600 * k; hy = 1256 - 8 * k; }
  limb(g, [[hx + 420, hy + 720], [hx + 40, hy + 140]], 150, '#3a4a5a', 6);
  P(g, `M${hx},${hy} L${hx + 90},${hy + 90}`, null, 14); P(g, `M${hx},${hy} L${hx + 90},${hy + 90}`, null, 8, '#2f5a43');
  circ(g, hx + 92, hy + 110, 62, '#c48c62', 6);
}
function shCover(f, a) {
  insertBG('#f3e6c6', '#9a8462');
  for (let i = 0; i < 14; i++) { const ang = i / 14 * Math.PI * 2 + f * 0.004; g.globalAlpha = 0.18; P(g, `M540,900 L${540 + Math.cos(ang) * 1400},${900 + Math.sin(ang) * 1400} L${540 + Math.cos(ang + 0.12) * 1400},${900 + Math.sin(ang + 0.12) * 1400} Z`, '#fff6dc', 0); } g.globalAlpha = 1;
  const z = lerp(2.4, 3.1, es(f, a, 787)) + pop(f, 744, 8) * 0.12;
  g.save(); g.translate(540, 920); g.scale(z, z); g.rotate(lerp(-0.08, 0, es(f, a, a + 20)));
  P(g, 'M-90,-125 L90,-125 L90,125 L-90,125 Z', '#f1ead8', 4.5 / z * 2); P(g, 'M-90,-125 L90,-125 L90,-80 L-90,-80 Z', '#b5533c', 4);
  g.fillStyle = '#f6efd8'; g.font = `bold 30px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('সাপ্তাহিক', 0, -102);
  P(g, 'M0,40 C-70,-10 -50,-70 0,-34 C50,-70 70,-10 0,40 Z', '#c0392b', 4);
  const k = pop(f, 744, 8); if (k > 0) { g.save(); g.translate(0, 84); g.scale(k, k); g.fillStyle = OL; g.font = `bold 34px ${FONT}`; g.fillText('ভালোবাসা দিবস', 0, 0); g.restore(); }
  g.restore();
  if (f > 744) for (let i = 0; i < 6; i++) sparkle(540 + Math.cos(i * 1.05) * 330, 1180 + Math.sin(i * 1.05) * 90, 26 * Math.max(0, 1 - (f - 744) / 30), 0.9);
}
function shPass(f, a) {
  sepiaRoom({ x: 0, y: 0, z: 1 }, '#d6c7a0');
  const k = seg(f, a + 4, a + 50), mx = lerp(140, 960, k);
  const ppl = [[CAST.youth, 200], [CAST.woman, 540], [CAST.agent2, 880]];
  ppl.forEach(([c, x], i) => { const near = clamp(1 - Math.abs(mx - x) / 260, 0, 1), side = mx > x ? 1 : -1;
    drawPerson(g, c, { x, y: 1960, s: 1.05, bob: Math.sin(f * 0.1 + i) * 2, handR: mix2([132, 440], [170, 260], near * (side > 0 ? 1 : 0.4)), handL: mix2([-132, 440], [-170, 260], near * (side < 0 ? 1 : 0.4)), face: { ex: near > 0.4 ? 'happy' : 'neutral', look: [clamp((mx - x) / 60, -6, 6), 2], blink: blink(f, i + 3) } }); });
  magazine(g, mx, 1960 - 1.05 * 740 + 230 * 1.05 - Math.sin(k * Math.PI * 3) * 30, 0.8, Math.sin(k * 12) * 0.12);
}
function shYears(f) {
  sepiaRoom({ x: 0, y: 0, z: 1 }, '#cdbd96');
  const yr = f < 851 ? '১৯৯৩' : f < 899 ? '১৯৯৪' : '১৯৯৫';
  const fl = Math.max(f >= 851 && f < 857 ? 1 - Math.abs(f - 854) / 3 : 0, f >= 899 && f < 905 ? 1 - Math.abs(f - 902) / 3 : 0);
  g.save(); g.translate(540, 560); box(-260, -220, 520, 440, '#f6efd8', 6); box(-260, -220, 520, 100, '#a3352c', 5); txt('ফেব্রুয়ারি', 0, -170, 48, '#f6efd8');
  g.scale(1, 1 - fl); txt(yr, 0, 70, 150, OL); g.restore();
  box(-20, 1300, 1120, 700, '#7a4f2e'); box(-20, 1270, 1120, 44, '#93653c');
  const n = 1 + (f >= 875 ? 1 : 0) + (f >= 918 ? 1 : 0);
  for (let i = 0; i < n; i++) { const t0 = i === 1 ? 875 : i === 2 ? 918 : -99, k = i === 0 ? 1 : seg(f, t0 - 8, t0), y = 1180 - i * 34; magazine(g, 540 + (i % 2 ? 14 : -10), lerp(-200, y, k * k), 1.3, Math.PI / 2 * 0 + (i - 1) * 0.04); }
}
function shSeller(f, a) {
  blurStall(f, 1.5);
  const sly = es(f, a + 14, a + 24);
  L({ x: 0, y: -40, z: 1 + seg(f, a, a + 57) * 0.05 }, 1, () => drawPerson(g, CAST.seller, { x: 540, y: 2620, s: 2.4, shadow: false, handL: [-40 - Math.sin(f * 0.5) * 12 * sly, 330], handR: [40 + Math.sin(f * 0.5) * 12 * sly, 330], over: sly > 0.2 ? 'LR' : '', face: { ex: sly > 0.5 ? 'sly' : 'neutral', look: [lerp(-6, 0, sly), 0], blink: sly > 0.5 ? 0 : blink(f, 2) } }));
  if (sly > 0.6) { sparkle(395, 945, 34 * (0.7 + 0.3 * Math.sin(f * 0.6))); sparkle(690, 945, 34 * (0.7 + 0.3 * Math.sin(f * 0.6 + 1))); }
}
function shPrice(f, a) {
  insertBG('#f8e8cc', '#d9a87a');
  bucket(540, 1500, 2.4);
  const sw = Math.sin((f - a) * 0.4) * 0.25 * Math.exp(-(f - a) * 0.04);
  g.save(); g.translate(540, 520); g.rotate(sw); P(g, 'M0,-200 L0,0', null, 4); P(g, 'M-170,0 L170,0 L170,220 L-170,220 Z', '#f6efd8', 6); circ(g, 0, 30, 14, '#fff', 4); txt('গোলাপ', 0, 140, 96, '#c0392b'); g.restore();
  const k = es(f, a + 10, a + 26);
  if (k > 0) { g.save(); g.translate(860, 900); P(g, `M0,0 L0,${-560 * k}`, null, 34); P(g, `M0,0 L0,${-560 * k}`, null, 20, '#c0392b'); P(g, `M-60,${-540 * k} L0,${-640 * k} L60,${-540 * k} Z`, '#c0392b', 6); g.restore(); }
  for (let i = 0; i < 4; i++) { const p = pop(f, a + 18 + i * 6, 8); if (p > 0) { g.save(); g.translate(170 + i * 120, 980 - i * 110); g.scale(p, p); circ(g, 0, 0, 52, '#c9a04a', 5); txt('৳', 0, 4, 64, OL); g.restore(); } }
}
function shMenu(f, a) {
  insertBG('#5a3a36', '#241514');
  g.fillStyle = '#7a2f2a'; g.fillRect(0, 1200, W, 720); box(0, 1170, 1080, 40, '#9a3f36');
  const k = es(f, a + 2, a + 14);
  g.save(); g.translate(lerp(1400, 540, k), 820); g.rotate(lerp(0.3, -0.04, k));
  box(-260, -360, 520, 720, '#f6efd8', 7); box(-236, -336, 472, 672, null, 3, '#c0392b');
  txt('বিশেষ মেনু', 0, -250, 72, '#c0392b'); heart(0, -110, 0.9);
  for (let i = 0; i < 5; i++) { P(g, `M-180,${10 + i * 60} L${60 + (i % 2) * 60},${10 + i * 60}`, null, 5, 'rgba(36,26,21,.45)'); circ(g, 170, 10 + i * 60, 10, '#c0392b', 3); }
  g.restore();
  box(820, 1100, 60, 160, '#f6efd8', 5); const fl = 1 + Math.sin(f * 0.7) * 0.1; P(g, `M850,1100 C${830 - 4 * fl},${1070} ${845},${1030 - 20 * fl} 850,${1010 - 20 * fl} C855,${1030 - 20 * fl} ${870 + 4 * fl},1070 850,1100 Z`, '#ffd46a', 3);
  const gl = g.createRadialGradient(850, 1060, 10, 850, 1060, 340); gl.addColorStop(0, 'rgba(255,200,110,.45)'); gl.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gl; g.fillRect(400, 600, 900, 900);
  heart(200, 1330, 0.7, '#e06a8a'); heart(320, 1400, 0.45, '#e06a8a');
}
function shPhone(f, a) {
  insertBG('#e8dfd0', '#b8a48a');
  const bz = f >= a + 6 && f < a + 20 ? Math.sin(f * 3) * 8 : 0;
  g.save(); g.translate(540 + bz, 960);
  limb(g, [[300, 900], [140, 420]], 180, '#c48c62', 6);
  P(g, 'M-250,-480 C-250,-520 -220,-540 -180,-540 L180,-540 C220,-540 250,-520 250,-480 L250,480 C250,520 220,540 180,540 L-180,540 C-220,540 -250,520 -250,480 Z', '#2a2626', 7);
  box(-220, -480, 440, 940, '#e6eef6', 4); txt('১০:১৪', 0, -380, 84, '#3a4a5a');
  const k = es(f, a + 4, a + 14);
  g.save(); g.translate(0, lerp(-640, -170, k)); box(-200, -90, 400, 190, '#ffffff', 5); heart(-130, -6, 0.6); txt('বিশেষ অফার', 50, -30, 50, '#c0392b'); P(g, 'M-60,40 L170,40', null, 5, 'rgba(36,26,21,.35)'); g.restore();
  circ(g, 250, 120, 90, '#c48c62', 6); circ(g, 230, -40, 50, '#c48c62', 5); circ(g, -250, 60, 56, '#c48c62', 5);
  g.restore();
}
function shRed(f) {
  insertBG('#f3e4cc', '#c9a07a');
  box(60, 260, 960, 1260, '#8a5a3a', 10); box(100, 300, 880, 1180, '#f8efe0', 5);
  g.globalAlpha = 0.35; P(g, 'M140,320 L300,320 L140,700 Z', '#ffffff', 0); g.globalAlpha = 1;
  box(60, 1520, 960, 120, '#7a4f2e'); box(200, 160, 680, 110, '#f6efd8', 5); txt('উপহার', 540, 216, 64, '#c0392b');
  const a1 = pop(f, 1150, 9), a2 = pop(f, 1178, 9), a3 = pop(f, 1203, 9);
  if (a1 > 0) { g.save(); g.translate(310, 820); g.scale(a1, a1); P(g, 'M-150,-200 L-60,-240 C-30,-200 30,-200 60,-240 L150,-200 L210,-60 L140,-30 L120,-110 L120,230 L-120,230 L-120,-110 L-140,-30 L-210,-60 Z', '#c0392b', 6); P(g, 'M-60,-240 C-30,-170 30,-170 60,-240', null, 4); g.restore(); }
  if (a2 > 0) { g.save(); g.translate(740, 880); g.rotate(0.08); g.scale(a2, a2); box(-150, -190, 300, 380, '#c0392b', 6); box(-126, -166, 252, 332, null, 3, '#f6c0b0'); heart(0, -10, 1.1, '#f6efd8'); g.restore(); }
  if (a3 > 0) { const rise = seg(f, 1212, 1226) * 160; g.save(); g.translate(560, 1280 - rise); g.scale(a3, a3); P(g, 'M0,110 C20,220 -20,300 10,400', null, 3); circ(g, 0, 0, 110, '#c0392b', 6, OL, 130); P(g, 'M-12,124 L12,124 L6,108 L-6,108 Z', '#c0392b', 4); g.globalAlpha = 0.5; circ(g, -40, -50, 20, '#fff', 0); g.globalAlpha = 1; g.restore(); }
}
function shMarket(f) {
  const t = es(f, 1288, 1338), cam = { x: 0, y: lerp(380, 0, t), z: lerp(2.6, 1, t) };
  marketBG(f, cam);
  L(cam, 1, () => { box(330, 1420, 420, 60, '#7a4f2e'); limb(g, [[380, 1480], [380, 1700]], 26, '#5b3a22'); limb(g, [[700, 1480], [700, 1700]], 26, '#5b3a22'); magazine(g, 540, 1340, 0.62, -0.06); });
}
function shHost(f, a) {
  blurStall(f, 1.4);
  const gest = es(f, a + 8, a + 22) * (1 - es(f, a + 90, a + 103));
  L({ x: 0, y: -60, z: 1 + seg(f, a, a + 104) * 0.04 }, 1, () => drawPerson(g, CAST.host, { x: 540, y: 2480, s: 2.1, shadow: false, bob: Math.sin(f * 0.06) * 1.5, handL: mix2([-150, 460], [-250, 250], gest), tilt: 0.025 * Math.sin(f * 0.03), face: { ex: 'calm', talk: talk(f), blink: blink(f, 9), look: [0, 0] } }));
}
function shWait(f, a) {
  sepiaRoom({ x: 0, y: 0, z: 1 }, '#e3d2b4');
  const d = f < a + 20 ? '১১' : f < a + 40 ? '১২' : '১৩', fl = [a + 20, a + 40].some(t => f >= t - 2 && f < t + 2) ? 0.7 : 0;
  calendar(760, 560, 1.05, 'ফেব্রুয়ারি', d, '২০২৬', fl);
  drawPerson(g, CAST.youth, { x: 340, y: 2330, s: 1.75, bob: Math.sin(f * 0.05) * 3, handR: [150, 330], propR: 'rose', tilt: -0.06, hy: 4, face: { ex: 'worried', look: [6, -4], blink: blink(f, 6) } });
}
function shFinal(f, a) {
  const push = es(f, 1572, 1626), cam = { x: 0, y: -40 - push * 60, z: 1 + push * 0.2 + (f >= 1622 && f < 1626 ? 0.02 : 0) };
  blurStall(f, 1.5);
  L(cam, 1, () => {
    const up = es(f, a + 4, a + 18), ser = f >= 1570;
    drawPerson(g, CAST.host, { x: 540, y: 2620, s: 2.5, shadow: false, bob: Math.sin(f * 0.06) * 1.5, handR: mix2([90, 470], [105, 380], up), propR: 'rose', propArg: seg(f, 1576, 1610), handL: [-150, 460], tilt: lerp(0, -0.03, push),
      face: ser ? { ex: 'serious', talk: talk(f), lid: 0.3, blink: 0 } : { ex: 'calm', talk: talk(f), blink: blink(f, 11) } });
  });
}
function shCast() {
  g.fillStyle = '#f1e7d2'; g.fillRect(0, 0, W, H);
  const ks = ['host', 'youth', 'seller', 'woman', 'vill2', 'agent2'];
  ks.forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' }, propR: k === 'host' || k === 'youth' ? 'rose' : null, handR: k === 'host' || k === 'youth' ? [150, 330] : null }); txt(k, x, y + 50, 40, OL, 'center', 'bold', 'Georgia'); });
}

const SHOTS = [
  { id: 'stall', a: 0, fn: shStall }, { id: 'cal1992', a: 205, fn: shCal1992, flash: 1 }, { id: 'press', a: 358, fn: shPress, flash: 1 },
  { id: 'letters', a: 476, fn: shLetters, flash: 1 }, { id: 'desk', a: 548, fn: shDesk, flash: 1 }, { id: 'cover', a: 718, fn: shCover, flash: 1 },
  { id: 'pass', a: 788, fn: shPass, flash: 1 }, { id: 'years', a: 844, fn: shYears, flash: 1 }, { id: 'seller', a: 932, fn: shSeller },
  { id: 'price', a: 989, fn: shPrice }, { id: 'menu', a: 1052, fn: shMenu }, { id: 'phone', a: 1103, fn: shPhone }, { id: 'red', a: 1145, fn: shRed },
  { id: 'market', a: 1227, fn: shMarket }, { id: 'host', a: 1346, fn: shHost }, { id: 'wait', a: 1450, fn: shWait }, { id: 'final', a: 1513, fn: shFinal },
];
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);
window.SHOTS = SHOTS.map(s => ({ id: s.id, a: s.a, b: s.b }));

const noise = document.createElement('canvas'); noise.width = 270; noise.height = 480;
{ const n = noise.getContext('2d'), im = n.createImageData(270, 480); for (let i = 0; i < 270 * 480; i++) { const v = Math.floor(rnd(i * 0.731 + 1.3) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } n.putImageData(im, 0, 0); }

window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#1a1410'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (f >= 9000) { shCast(); ctx.drawImage(sc, 0, 0); return; }
  f = clamp(f, 0, N - 1);
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  sh.fn(f, sh.a, sh.b);
  ctx.save(); ctx.filter = sh.flash ? 'grayscale(1) sepia(0.82) contrast(1.08) brightness(1.03)' : 'saturate(0.95)'; ctx.drawImage(sc, 0, 0); ctx.restore();
  if (sh.flash) {
    ctx.globalAlpha = 0.04 + 0.04 * rnd(f * 1.7); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#f6efd8'; ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) if (rnd(f * 3.1 + i) > 0.6) { const x = rnd(f * 0.9 + i * 5) * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 6, H); ctx.stroke(); }
    ctx.globalAlpha = 1;
  } else { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.3; ctx.fillStyle = '#e8a060'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  const end = es(f, 1625, 1632) * 0.25;
  const vg = ctx.createRadialGradient(540, 900, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${(sh.flash ? 0.6 : 0.45) + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(rnd(f) * 200), oy = Math.floor(rnd(f + 0.5) * 300);
  ctx.drawImage(noise, -ox, -oy, W + 400, H + 600); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.45; ctx.fillStyle = sh.flash ? '#fff7e0' : '#1a1410'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

Promise.all([document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
