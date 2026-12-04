import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 1857;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

// sentence ranges in frames (silencedetect, see work/PLAN.md)
const SP = [[0, 37], [52, 115], [129, 174], [187, 242], [254, 362], [381, 417], [427, 482], [493, 544], [553, 612], [622, 652], [663, 694], [704, 733], [742, 774], [784, 835], [848, 880], [889, 1002], [1012, 1085], [1094, 1170], [1184, 1229], [1236, 1400], [1407, 1467], [1476, 1554], [1561, 1622], [1629, 1711], [1723, 1775], [1783, 1847]];
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const talkIn = (f, a, b) => f >= a && f <= b ? talk(f) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f, a, d = 8) => { const k = seg(f, a, a + d); return k <= 0 ? 0 : k + Math.sin(k * Math.PI) * 0.3; };
const BN = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

function L(cam, par, fn) { g.save(); g.translate(540, 960); g.scale(cam.z, cam.z); g.translate(-540 - cam.x * par, -960 - cam.y * par); fn(); g.restore(); }
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = FONT) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5, st = OL) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw, st); }
function sparkle(x, y, r, a = 1) { if (r <= 0) return; g.globalAlpha = a; P(g, `M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z`, '#ffe9a8', 3); g.globalAlpha = 1; }
function insertBG(c1, c2) { const gr = g.createRadialGradient(540, 900, 100, 540, 900, 1100); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function bubble(x, y, s, text, a = 1, crack = 0) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.font = `bold 46px ${FONT}`; const w = g.measureText(text).width + 70;
  P(g, `M${-w / 2},-50 L${w / 2},-50 L${w / 2},40 L30,40 L0,80 L-20,40 L${-w / 2},40 Z`, '#f6efd8', 5);
  txt(text, 0, -4, 46, '#5a4a3c');
  if (crack > 0) P(g, `M${-w * 0.3},-50 L${-w * 0.1},-10 L${-w * 0.2},10 L0,40 M${w * 0.2},-50 L${w * 0.1},-5 L${w * 0.25},40`, null, 4 * crack);
  g.restore();
}
function tube(x, y, s, label, opt = {}) {
  g.save(); g.translate(x, y); g.rotate(opt.rot || 0); g.scale(s, s);
  P(g, 'M-60,-260 L60,-260 L66,-240 L-66,-240 Z', '#d6cdb8', 4);
  P(g, 'M-70,-240 L70,-240 L84,200 C84,226 -84,226 -84,200 Z', '#f8f2e6', 5);
  P(g, 'M-74,-120 L74,-120 L78,-60 L-78,-60 Z', '#e6a0a8', 3);
  box(-40, 200, 80, 60, '#e6a0a8', 5);
  if (label) {
    g.save(); if (opt.erase) { g.beginPath(); g.rect(-90 + 180 * opt.erase, -60, 200, 200); g.clip(); }
    const k = opt.k ?? 1; g.translate(0, 40); g.scale(k, k); txt(label, 0, 0, 56, opt.col || '#c0392b'); g.restore();
  }
  txt('ক্রিম', 0, 140, 30, '#8a7a6a');
  g.restore();
}
function tvBezel(f) {
  g.save(); g.fillStyle = '#3a2c22'; g.beginPath(); g.rect(0, 0, W, H); g.roundRect(70, 250, 940, 1300, 60); g.fill('evenodd'); g.restore();
  P(g, 'M130,250 L950,250 Q1010,250 1010,310 L1010,1490 Q1010,1550 950,1550 L130,1550 Q70,1550 70,1490 L70,310 Q70,250 130,250 Z', null, 10);
  box(30, 40, 1020, 1840, null, 8); box(80, 1620, 920, 200, '#4a3a2e', 5);
  for (let i = 0; i < 3; i++) { circ(g, 760 + i * 90, 1720, 30, '#8a7a6a', 5); P(g, `M${760 + i * 90},1700 L${760 + i * 90},1720`, null, 5); }
  for (let i = 0; i < 9; i++) P(g, `M140,${1680 + i * 12} L560,${1680 + i * 12}`, null, 4, '#2a201a');
  g.globalAlpha = 0.12; for (let y = 254 + (f % 4); y < 1550; y += 8) { g.fillStyle = '#000'; g.fillRect(70, y, 940, 3); } g.globalAlpha = 1;
  const gl = g.createRadialGradient(540, 900, 300, 540, 900, 760); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gl; g.fillRect(70, 250, 940, 1300);
}

// ============ backgrounds ============
function courtBG(f, cam, sun = 1) {
  L(cam, 0.2, () => { g.fillStyle = grad(0, -300, 0, 1100, ['#8fc0dc', '#e9f0e6']); g.fillRect(-500, -500, 2100, 2100); circ(g, 900, 180, 110, '#fff6cc', 0); });
  L(cam, 0.5, () => { for (let i = 0; i < 6; i++) circ(g, -100 + i * 260, 900 - (i % 2) * 40, 170, '#7fa86a', 0); });
  L(cam, 1, () => {
    box(-300, 520, 760, 1000, '#d9c4a2'); box(60, 820, 200, 380, '#7a5a3e'); box(300, 760, 120, 140, '#5a7a8a', 5);
    P(g, 'M-320,560 L520,560 L560,640 L-320,640 Z', '#9aa4a8', 5); for (let x = -300; x < 540; x += 50) P(g, `M${x},562 L${x + 4},638`, null, 2, 'rgba(36,26,21,.35)');
    P(g, 'M500,640 L500,1500', null, 18); P(g, 'M500,640 L500,1500', null, 10, '#7a5a3e');
    g.fillStyle = '#c9a77a'; g.fillRect(-500, 1500, 2100, 900); P(g, 'M-500,1500 L1600,1500', null, 6);
    g.globalAlpha = 0.28; g.fillStyle = '#3a2a1e'; g.beginPath(); g.moveTo(-500, 1500); g.lineTo(560, 1500); g.lineTo(460, 2400); g.lineTo(-500, 2400); g.fill(); g.globalAlpha = 1;
    // banana tree + clothesline
    P(g, 'M900,1500 C890,1200 910,1000 900,860', null, 40); P(g, 'M900,1500 C890,1200 910,1000 900,860', null, 28, '#9a8a5a');
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.55, sw = Math.sin(f * 0.04 + i) * 0.05; P(g, `M900,880 Q${900 + Math.cos(a + sw) * 160},${880 + Math.sin(a + sw) * 160 - 40} ${900 + Math.cos(a + sw) * 300},${880 + Math.sin(a + sw) * 200 + 60}`, null, 30); P(g, `M900,880 Q${900 + Math.cos(a + sw) * 160},${880 + Math.sin(a + sw) * 160 - 40} ${900 + Math.cos(a + sw) * 300},${880 + Math.sin(a + sw) * 200 + 60}`, null, 20, '#6f9a52'); }
    P(g, 'M520,700 L880,760', null, 3);
    [['#c0392b', 560], ['#e6c86a', 660], ['#2f6a5a', 760]].forEach(([c, x], i) => { const sw = Math.sin(f * 0.05 + i) * 8; P(g, `M${x},${706 + (x - 520) * 0.166} L${x + 80},${719 + (x - 520) * 0.166} L${x + 76 + sw},${860} L${x + 4 + sw},${852} Z`, c, 4); });
    if (sun > 0) { g.globalAlpha = 0.22 * sun; for (let i = 0; i < 6; i++) P(g, `M${1000 - i * 40},0 L${1300},0 L${700 + i * 90},1900 L${560 + i * 90},1900 Z`, '#fff1b8', 0); g.globalAlpha = 1; }
  });
}
function roomBG(cam, dark = 0) {
  L(cam, 0.9, () => {
    g.fillStyle = dark ? '#3a2c2a' : '#d7c3a2'; g.fillRect(-400, -400, 1900, 2800);
    box(80, 300, 300, 420, dark ? '#2a2026' : '#9fc0d0', 8); P(g, 'M230,300 L230,720 M80,510 L380,510', null, 8);
    g.fillStyle = dark ? '#2a1f1c' : '#8a6a4e'; g.fillRect(-400, 1420, 1900, 1000); P(g, 'M-400,1420 L1500,1420', null, 6);
    box(640, 380, 260, 200, dark ? '#4a3a32' : '#c9a07a', 6); box(660, 400, 220, 160, dark ? '#5a4a40' : '#e6d6b8', 3);
  });
}
function blurOf(fn) { g.save(); g.filter = 'blur(9px) brightness(0.72)'; fn(); g.restore(); g.filter = 'none'; }

// ============ shots ============
function shCourt(f) {
  const cam = { x: 0, y: 0, z: 1 + seg(f, 0, 125) * 0.06 };
  courtBG(f, cam);
  L(cam, 1, () => {
    const pull = es(f, 54, 74), step = es(f, 4, 40) * (1 - pull);
    const gx = lerp(560, 700, step) - pull * 120;
    drawPerson(g, CAST.aunt, { x: 250, y: 1880, s: 1.0, bob: Math.sin(f * 0.07) * 2, handR: mix2([132, 440], [lerp(300, 200, pull), 300], es(f, 46, 56)), face: { ex: f > 50 ? 'worried' : 'neutral', talk: talkIn(f, 52, 115), look: [6, 2], blink: blink(f, 4) } });
    const ph = f * 0.35;
    drawPerson(g, CAST.girl, { x: gx, y: 1800, s: 0.6, bob: step > 0.05 && step < 0.95 ? -Math.abs(Math.cos(ph)) * 8 : 0, liftL: step > 0.05 && step < 0.95 ? Math.max(0, Math.sin(ph)) * 30 : 0, liftR: step > 0.05 && step < 0.95 ? Math.max(0, -Math.sin(ph)) * 30 : 0, handL: mix2([-132, 440], [-230, 280], es(f, 50, 60)), face: { ex: f > 90 ? 'worried' : f > 56 ? 'surprised' : 'happy', look: [f > 56 ? -6 : 6, f < 50 ? -4 : 0], blink: blink(f, 2) } });
  });
}
function shHostAsk(f, a) {
  blurOf(() => courtBG(f, { x: 0, y: -100, z: 1.4 }, 0.6));
  const gest = es(f, a + 6, a + 18) * (1 - es(f, a + 112, a + 126));
  L({ x: 0, y: -60, z: 1 + seg(f, a, a + 127) * 0.04 }, 1, () => drawPerson(g, CAST.host, { x: 540, y: 2480, s: 2.1, shadow: false, bob: Math.sin(f * 0.06) * 1.5, handL: mix2([-150, 460], [-250, 250], gest), tilt: 0.03 * Math.sin(f * 0.03), face: { ex: f > 185 ? 'serious' : 'calm', talk: talk(f), blink: blink(f, 9) } }));
}
function shTV(f, a) {
  const cam = { x: 0, y: -60 * es(f, a, a + 126), z: 1 + es(f, a, a + 126) * 0.25 };
  roomBG(cam, 1);
  L(cam, 1, () => {
    box(220, 1300, 640, 140, '#4a3226'); P(g, 'M260,1440 L260,1700 M820,1440 L820,1700', null, 16);
    box(260, 760, 560, 540, '#5a4232', 8); box(300, 800, 400, 440, '#1e2420', 6);
    const fl = 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
    g.save(); g.beginPath(); g.rect(300, 800, 400, 440); g.clip(); g.fillStyle = `rgba(200,230,240,${0.85 * fl})`; g.fillRect(300, 800, 400, 440);
    tube(500, 1030, 0.75, 'ক্রিম', { col: '#c0392b' }); for (let i = 0; i < 5; i++) sparkle(360 + i * 70, 860 + (i % 2) * 300, 18 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
    g.restore();
    for (let i = 0; i < 3; i++) circ(g, 760, 860 + i * 80, 22, '#8a7a6a', 4);
    P(g, 'M380,760 L300,600 M620,760 L700,600', null, 6);
    g.globalAlpha = 0.18 * fl; const gl = g.createRadialGradient(500, 1020, 50, 500, 1020, 900); gl.addColorStop(0, '#cfe8f0'); gl.addColorStop(1, 'rgba(207,232,240,0)'); g.fillStyle = gl; g.fillRect(-300, 200, 1700, 1800); g.globalAlpha = 1;
  });
}
function sh1975(f, a) {
  const cam = { x: 0, y: 0, z: 1.02 };
  L(cam, 1, () => {
    g.fillStyle = '#c9b48a'; g.fillRect(-100, -100, 1300, 2200);
    for (let r = 0; r < 4; r++) { box(40, 300 + r * 230, 1000, 24, '#7a5a3e'); for (let k = 0; k < 7; k++) { const x = 70 + k * 140; box(x, 300 + r * 230 - 120, 90, 120, ['#b8a47a', '#a8916c', '#c9b48a'][(k + r) % 3], 4); } }
    box(300, 140, 480, 130, '#efe6d0', 6); txt('১৯৭৫', 540, 210, 96, OL);
    drawPerson(g, CAST.seller, { x: 540, y: 1720, s: 0.95, bob: Math.sin(f * 0.07) * 2, handR: mix2([132, 440], [120, 330], es(f, a + 40, a + 60)), handL: mix2([-132, 440], [-120, 330], es(f, a + 40, a + 60)), face: { ex: 'happy', look: [0, 6], blink: blink(f, 3) } });
    box(-40, 1380, 1160, 600, '#7a4f2e'); box(-40, 1350, 1160, 44, '#93653c');
    const d = seg(f, a + 46, a + 60); box(410, lerp(1080, 1170, d * d), 260, 180, '#f8f2e6', 5); P(g, `M410,${lerp(1080, 1170, d * d) + 60} L670,${lerp(1080, 1170, d * d) + 60}`, null, 3, '#e6a0a8');
    const t = pop(f, a + 62, 8); if (t > 0) { g.save(); g.translate(720, 1130); g.rotate(0.2); g.scale(t, t); P(g, 'M-90,-40 L80,-40 L110,0 L80,40 L-90,40 Z', '#c0392b', 5); txt('নতুন', -6, 2, 44, '#f6efd8'); g.restore(); }
  });
}
function shTubeName(f, a) {
  insertBG('#f3e6c6', '#9a8462');
  const z = 1 + seg(f, a, a + 62) * 0.12;
  g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
  tube(540, 1000, 2.2, 'ফেয়ার', { k: pop(f, 512, 8) });
  g.restore();
  if (f > 512) for (let i = 0; i < 6; i++) sparkle(540 + Math.cos(i * 1.05) * 360, 1060 + Math.sin(i * 1.05) * 200, 30 * Math.max(0, 1 - (f - 512) / 26));
}
function shFamily(f, a) {
  const cam = { x: 0, y: 0, z: 1 };
  roomBG(cam);
  L(cam, 1, () => {
    const fl = 0.7 + 0.3 * Math.abs(Math.sin(f * 0.21));
    [[CAST.vill2, 230, 0.95], [CAST.woman, 540, 0.9], [CAST.youth, 850, 0.93]].forEach(([c, x, s], i) => drawPerson(g, c, { x, y: 1700, s, bob: Math.sin(f * 0.05 + i) * 2, face: { ex: 'neutral', look: [(540 - x) / 80, 5], blink: blink(f, i + 2) } }));
    g.globalAlpha = 0.08 * fl; g.fillStyle = '#e8f4ff'; g.fillRect(0, 300, 1080, 1400); g.globalAlpha = 1;
    P(g, 'M180,1560 L900,1560 L960,1900 L120,1900 Z', '#3a2c22', 8); box(260, 1500, 560, 80, '#4a3a2e', 6);
    if ([570, 600, 630].some(t => f >= t && f < t + 3)) { g.globalAlpha = 0.5; g.fillStyle = '#fff'; g.fillRect(0, 300, 1080, 1300); g.globalAlpha = 1; }
  });
}
function adScene(f) {
  g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, W, H);
  if (f < 704) {
    insertBG('#b8c8d0', '#6a7a88'); drawPerson(g, CAST.heroine, { x: 540, y: 2500, s: 2.0, shadow: false, tilt: 0.06, face: { ex: 'worried', look: [-6, 6], blink: blink(f, 5) } });
  } else if (f < 742) {
    insertBG('#e6dcc8', '#a8987e'); box(-20, 1100, 1120, 900, '#7a5a3e');
    g.save(); g.translate(540, 900); g.rotate(-0.04); box(-260, -330, 520, 660, '#f8f2e6', 6); txt('আবেদনপত্র', 0, -250, 52, OL);
    for (let i = 0; i < 6; i++) P(g, `M-200,${-150 + i * 60} L${120 + (i % 2) * 60},${-150 + i * 60}`, null, 5, 'rgba(36,26,21,.4)');
    const k = es(f, 708, 714); if (f >= 714) { g.save(); g.translate(40, 140); g.rotate(-0.25); P(g, 'M-170,-80 L170,-80 L170,80 L-170,80 Z', null, 10, '#c0392b'); txt('বাদ', 0, 4, 110, '#c0392b'); g.restore(); }
    g.restore();
    if (f < 720) { const y = lerp(300, 900, k) - (f >= 714 ? (f - 714) * 30 : 0); box(470, y - 360, 140, 260, '#5a3a2a', 6); box(430, y - 110, 220, 70, '#3a2a22', 6); }
  } else {
    courtBG(f, { x: 0, y: 0, z: 1 }, 0);
    const sh = Math.sin(f * 0.6) * 0.06;
    drawPerson(g, CAST.vill2, { x: 300, y: 1900, s: 1.0, tilt: sh, face: { ex: 'serious', look: [6, 0], blink: blink(f, 2) } });
    drawPerson(g, CAST.aunt, { x: 560, y: 1900, s: 0.98, tilt: -sh, face: { ex: 'serious', look: [6, 0], blink: blink(f, 7) } });
    drawPerson(g, CAST.heroine, { x: 880, y: 1940, s: 0.95, tilt: 0.08, face: { ex: 'worried', look: [-4, 6], blink: blink(f, 4) } });
  }
}
function adScene2(f) {
  if (f < 848) {
    insertBG('#fff3d8', '#e0b878');
    for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2 + f * 0.01; g.globalAlpha = 0.25; P(g, `M540,900 L${540 + Math.cos(ang) * 1400},${900 + Math.sin(ang) * 1400} L${540 + Math.cos(ang + 0.1) * 1400},${900 + Math.sin(ang + 0.1) * 1400} Z`, '#fff', 0); } g.globalAlpha = 1;
    tube(540, 1000, 2.0 * (0.6 + 0.4 * ease(seg(f, 784, 796))), 'ফেয়ার', { rot: Math.sin(f * 0.1) * 0.05 });
    for (let i = 0; i < 8; i++) sparkle(540 + Math.cos(i * 0.8 + f * 0.05) * 380, 960 + Math.sin(i * 0.8 + f * 0.05) * 420, 28);
  } else if (f < 889) {
    insertBG('#efe6d0', '#b8a47a');
    const w = f < 860 ? 1 : f < 872 ? 2 : 3, fl = [860, 872].some(t => f >= t - 2 && f < t + 2) ? 0.7 : 0;
    g.save(); g.translate(540, 900); box(-260, -300, 520, 600, '#f6efd8', 7); box(-260, -300, 520, 120, '#c0392b', 6); txt('সপ্তাহ', 0, -238, 64, '#f6efd8'); g.scale(1, 1 - fl); txt(BN(w), 0, 70, 280, OL); g.restore();
  } else if (f < 951) {
    insertBG('#eef0dc', '#a8b08a');
    g.save(); g.translate(540, 860); g.rotate(0.03); box(-280, -360, 560, 720, '#f8f2e6', 6); txt('নিয়োগপত্র', 0, -270, 64, OL);
    for (let i = 0; i < 6; i++) P(g, `M-210,${-160 + i * 60} L${150 + (i % 2) * 50},${-160 + i * 60}`, null, 5, 'rgba(36,26,21,.4)');
    const k = pop(f, 900, 8); if (k > 0) { g.save(); g.translate(120, 250); g.scale(k, k); circ(g, 0, 0, 90, null, 10, '#2f7a4a'); P(g, 'M-44,0 L-10,36 L50,-36', null, 14, '#2f7a4a'); g.restore(); }
    g.restore();
    drawPerson(g, CAST.heroine, { x: 860, y: 2050, s: 0.9, face: { ex: 'happy', blink: blink(f, 3) } });
  } else {
    insertBG('#fff0d8', '#d8a070');
    drawPerson(g, CAST.heroine, { x: 540, y: 2500, s: 2.0, shadow: false, face: { ex: 'happy', blink: blink(f, 5) } });
    for (let i = 0; i < 13; i++) { const a = Math.PI * (0.15 + i * 0.054); circ(g, 540 + Math.cos(a) * 230, 1600 - 220 + Math.sin(a) * 200 - 120, 26, i % 2 ? '#e8a030' : '#f0c040', 3); }
    for (let i = 0; i < 18; i++) { const x = rnd(i) * 1080, y = (rnd(i + 3) * 1900 + f * 6) % 1900; g.fillStyle = ['#c0392b', '#f0c040', '#e06a8a'][i % 3]; g.fillRect(x, y, 14, 22); }
    for (let i = 0; i < 6; i++) sparkle(200 + i * 140, 420 + (i % 2) * 80, 26 * (0.6 + 0.4 * Math.sin(f * 0.5 + i)));
  }
}
function shAd(f) { adScene(f); tvBezel(f); }
function shAd2(f) { adScene2(f); tvBezel(f); }
function shHostSerious(f, a) {
  blurOf(() => roomBG({ x: 0, y: -80, z: 1.4 }));
  const j = f >= 1094 && f < 1099 ? Math.sin(f * 9) * 8 : 0, push = es(f, 1094, 1170);
  L({ x: j, y: -40 - push * 50, z: 1 + push * 0.14 }, 1, () => drawPerson(g, CAST.host, { x: 540, y: 2620, s: 2.5, shadow: false, bob: Math.sin(f * 0.06) * 1.5, handL: mix2([-150, 460], [-240, 300], es(f, a + 10, a + 24) * (1 - es(f, 1086, 1096))), face: { ex: f >= 1094 ? 'serious' : 'calm', talk: talk(f), blink: f >= 1094 ? 0 : blink(f, 11), lid: f >= 1094 ? 0.3 : undefined } }));
}
function shoppeBG() {
  g.fillStyle = '#eef0ee'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 4; r++) { box(-20, 360 + r * 360, 1120, 26, '#c8ccd0', 4); for (let k = 0; k < 8; k++) { const x = 40 + k * 130; if (r === 2 && k > 2 && k < 6) continue; box(x, 360 + r * 360 - 150, 90, 150, ['#e6a0a8', '#a8c8d8', '#d8d0a0'][(k + r) % 3], 4); } }
}
function sh2020(f, a) {
  if (f < 1236) {
    insertBG('#f3eadb', '#c9b89a');
    const fl = f >= a + 6 && f < a + 12 ? 1 - Math.abs(f - (a + 9)) / 3 : 0, yr = f < a + 9 ? '২০১৯' : '২০২০';
    g.save(); g.translate(540, 900); box(-300, -320, 600, 640, '#f6efd8', 7); box(-300, -320, 600, 130, '#c0392b', 6); txt('সাল', 0, -254, 64, '#f6efd8'); g.scale(1, 1 - fl); txt(yr, 0, 80, 200, OL); g.restore();
    return;
  }
  shoppeBG();
  const er = es(f, 1362, 1398), np = pop(f, 1432, 9);
  tube(540, 1000, 1.9, er < 1 ? 'ফেয়ার' : (np > 0 ? 'গ্লো' : ''), { erase: er < 1 ? er : 0, k: er < 1 ? 1 : np });
  if (er > 0 && er < 1) { const x = 540 - 160 + 320 * er, y = 1076 + Math.sin(f * 1.6) * 14; g.save(); g.translate(x, y); g.rotate(-0.3); box(-60, -36, 120, 72, '#e6a0a8', 5); box(-60, -36, 50, 72, '#5a7a9a', 5); g.restore(); for (let i = 0; i < 4; i++) circ(g, x - 40 - i * 20, y + 40 + (i % 2) * 10, 5, '#d6cdb8', 2); }
  const qs = [[220, 560, 'কেন?'], [860, 520, 'কেন?'], [170, 1300, '?'], [900, 1260, '!'], [540, 400, 'এটা ঠিক না']];
  qs.forEach(([x, y, t], i) => { const k = pop(f, 1240 + i * 12, 8), out = 1 - es(f, 1340, 1356); if (k > 0 && out > 0) bubble(x, y, k * 0.95, t, out); });
}
function shHostYears(f, a) {
  roomBG({ x: 0, y: 0, z: 1 });
  const k = es(f, 1482, 1550), yr = 1975 + Math.floor(45 * k);
  g.save(); g.translate(780, 620); box(-200, -230, 400, 460, '#f6efd8', 7); box(-200, -230, 400, 100, '#c0392b', 6); txt('সাল', 0, -180, 48, '#f6efd8'); txt(BN(yr), 0, 50, 130, OL); g.restore();
  const tap = es(f, 1560, 1572) * (1 - es(f, 1612, 1624));
  drawPerson(g, CAST.host, { x: 370, y: 2420, s: 1.95, shadow: false, bob: Math.sin(f * 0.06) * 1.5, handL: mix2([-150, 460], [-122, -22], tap), propL: tap > 0.6 ? 'point' : null, over: tap > 0.3 ? 'L' : '', tilt: -0.04 * tap, face: { ex: f > 1556 ? 'serious' : 'calm', talk: talk(f), blink: blink(f, 5), look: [f < 1556 ? 5 : 0, f < 1556 ? -3 : 0] } });
}
function mirrorFrame() {
  g.save(); g.fillStyle = '#5a3a26'; g.beginPath(); g.rect(0, 0, W, H); g.ellipse(540, 960, 470, 860, 0, 0, Math.PI * 2); g.fill('evenodd'); g.restore();
  g.beginPath(); g.ellipse(540, 960, 470, 860, 0, 0, Math.PI * 2); g.lineWidth = 26; g.strokeStyle = '#c9a04a'; g.stroke(); g.lineWidth = 6; g.strokeStyle = OL; g.stroke();
  g.beginPath(); g.ellipse(540, 960, 500, 890, 0, 0, Math.PI * 2); g.stroke();
  g.globalAlpha = 0.18; P(g, 'M220,500 L360,360 L420,420 L260,580 Z', '#ffffff', 0); g.globalAlpha = 1;
}
function shMirror(f, a) {
  roomBG({ x: 0, y: -40, z: 1.2 });
  const smile = f >= 1730, k = es(f, 1726, 1742);
  drawPerson(g, CAST.heroine, { x: 540, y: 2440, s: 2.0, shadow: false, bob: Math.sin(f * 0.05) * 2, tilt: smile ? lerp(0.05, -0.04, k) : 0.05, hy: smile ? lerp(6, -6, k) : 6, face: { ex: smile ? (k > 0.5 ? 'happy' : 'neutral') : 'worried', look: [0, smile ? lerp(6, -2, k) : 6], blink: blink(f, 4) } });
  const bs = [[300, 560, 'রোদে যেও না'], [790, 760, 'কালো হয়ে যাবে'], [300, 1040, 'যথেষ্ট না']];
  bs.forEach(([x, y, t], i) => { const inn = es(f, 1634 + i * 14, 1648 + i * 14), crack = seg(f, 1723, 1732), out = 1 - es(f, 1732, 1746); if (inn > 0 && out > 0) bubble(x + Math.sin(f * 0.04 + i) * 14, y + Math.cos(f * 0.05 + i) * 10, 0.95, t, inn * 0.85 * out, crack); });
  mirrorFrame();
}
function shSun(f, a) {
  const cam = { x: 0, y: -20 * seg(f, a, N), z: 1 + seg(f, a, N) * 0.05 };
  courtBG(f, cam, 1.6);
  L(cam, 1, () => {
    const w = es(f, a + 2, a + 34), ph = f * 0.33;
    drawPerson(g, CAST.heroine, { x: lerp(330, 560, w), y: 1890, s: 1.12, bob: w > 0.05 && w < 0.95 ? -Math.abs(Math.cos(ph)) * 8 : 0, liftL: w > 0.05 && w < 0.95 ? Math.max(0, Math.sin(ph)) * 30 : 0, liftR: w > 0.05 && w < 0.95 ? Math.max(0, -Math.sin(ph)) * 30 : 0, handL: mix2([-132, 440], [-230, 220], es(f, a + 36, a + 50)), handR: mix2([132, 440], [230, 220], es(f, a + 36, a + 50)), hy: -6, tilt: -0.04, face: { ex: 'happy', look: [0, -6], blink: blink(f, 3) } });
    const r = es(f, a + 8, a + 40), ph2 = f * 0.5;
    drawPerson(g, CAST.girl, { x: lerp(160, 820, r), y: 1840, s: 0.6, bob: r > 0.02 && r < 0.98 ? -Math.abs(Math.cos(ph2)) * 14 : 0, liftL: r > 0.02 && r < 0.98 ? Math.max(0, Math.sin(ph2)) * 40 : 0, liftR: r > 0.02 && r < 0.98 ? Math.max(0, -Math.sin(ph2)) * 40 : 0, handL: [-200, 220], handR: [200, 220], face: { ex: 'happy', look: [0, -6], blink: blink(f, 6) } });
  });
  g.globalAlpha = 0.25 * es(f, a, a + 30); const gl = g.createRadialGradient(900, 100, 50, 900, 100, 1300); gl.addColorStop(0, '#fff3c0'); gl.addColorStop(1, 'rgba(255,243,192,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
}
function shCast() {
  g.fillStyle = '#f1e7d2'; g.fillRect(0, 0, W, H);
  ['host', 'heroine', 'girl', 'aunt', 'seller', 'vill2'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: k === 'girl' ? 0.55 : 0.8, face: { ex: ['calm', 'happy', 'happy', 'worried', 'happy', 'serious'][i] } }); txt(k, x, y + 50, 40, OL, 'center', 'bold', 'Georgia'); });
}

const SHOTS = [
  { id: 'court', a: 0, fn: shCourt }, { id: 'hostAsk', a: 126, fn: shHostAsk }, { id: 'tv', a: 254, fn: shTV },
  { id: '1975', a: 381, fn: sh1975, flash: 1 }, { id: 'tubeName', a: 491, fn: shTubeName, flash: 1 }, { id: 'family', a: 553, fn: shFamily, flash: 1 },
  { id: 'ad', a: 661, fn: shAd, flash: 1 }, { id: 'ad2', a: 784, fn: shAd2, flash: 1 }, { id: 'hostSerious', a: 1004, fn: shHostSerious },
  { id: '2020', a: 1184, fn: sh2020 }, { id: 'hostYears', a: 1476, fn: shHostYears }, { id: 'mirror', a: 1629, fn: shMirror }, { id: 'sun', a: 1783, fn: shSun },
];
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);
const CUTS = new Set([...SHOTS.map(s => s.a), 704, 742, 848, 889, 951, 1236]);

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
  } else { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.28; ctx.fillStyle = '#e8a060'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  const end = es(f, 1848, 1856) * 0.22;
  const vg = ctx.createRadialGradient(540, 900, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${(sh.flash ? 0.6 : 0.42) + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(rnd(f) * 200), oy = Math.floor(rnd(f + 0.5) * 300);
  ctx.drawImage(noise, -ox, -oy, W + 400, H + 600); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  let lc = -99; for (const c of CUTS) if (c <= f && c > lc) lc = c;
  const lf = f - lc; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.45; ctx.fillStyle = sh.flash ? '#fff7e0' : '#1a1410'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

Promise.all([document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
