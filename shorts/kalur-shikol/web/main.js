import { OL, clamp, lerp, ease, seg, es, mix2, P, circ, limb, drawPerson, CAST } from './rig.js';

const W = 1080, H = 1920, N = 1976;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d');
const FONT = 'Kalpurush, "Nirmala UI", Vrinda, sans-serif';

const SP = [[0, 108], [130, 176], [200, 253], [282, 380], [392, 436], [449, 493], [502, 543], [553, 581], [588, 606], [618, 647], [657, 730], [744, 775], [788, 809], [821, 903], [923, 1013], [1028, 1076], [1086, 1136], [1148, 1171], [1183, 1213], [1227, 1308], [1319, 1379], [1390, 1434], [1444, 1475], [1485, 1532], [1543, 1631], [1643, 1695], [1705, 1733], [1742, 1773], [1784, 1967]];
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const talkIn = (f, a, b) => f >= a && f <= b ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) : 0;
const blink = (f, s) => { const k = (f + s * 37) % (88 + s * 7); return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const pop = (f, a, d = 8) => { const k = seg(f, a, a + d); return k <= 0 ? 0 : k + Math.sin(k * Math.PI) * 0.3; };

function L(cam, par, fn) { g.save(); g.translate(540, 960); g.scale(cam.z, cam.z); g.translate(-540 - cam.x * par, -960 - cam.y * par); fn(); g.restore(); }
function txt(s, x, y, size, col, align = 'center', weight = 'bold', font = FONT) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function grad(x0, y0, x1, y1, cols) { const gr = g.createLinearGradient(x0, y0, x1, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5, st = OL) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw, st); }
function blurOf(fn) { g.save(); g.filter = 'blur(9px) brightness(1.03)'; fn(); g.restore(); g.filter = 'none'; }
function sparkle(x, y, r, a = 1) { if (r <= 0) return; g.globalAlpha = a; P(g, `M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z`, '#ffe9a8', 3); g.globalAlpha = 1; }

// ================= DOG (side view, facing right) =================
const DOGS = {
  kalu: { col: '#3c3638', col2: '#6e6668', ear: '#2a2627' },
  d1: { col: '#c8935a', col2: '#ecd2a8', ear: '#a8743e' },
  d2: { col: '#e8dcc4', col2: '#f8f0e0', ear: '#c8b08a' },
  d3: { col: '#a07850', col2: '#d8b890', ear: '#7a5a38' },
};
function dogPts(p) { const s = p.s || 1, fat = p.fat || 0, by = -150 - fat * 8 + (p.lie ? 70 : 0), hx = 160 + fat * 12, hy = by - 95 + (p.lie ? 30 : 0); const sx = p.flip ? -1 : 1; return { collar: [p.x + sx * s * (hx - 46), p.y + s * (hy + 52)] }; }
function dog(d, p) {
  const s = p.s || 1, fat = p.fat || 0, ph = p.ph || 0, run = p.run || 0, t = p.t || 0, lie = p.lie || 0;
  g.save(); g.translate(p.x, p.y); g.scale(s * (p.flip ? -1 : 1), s);
  g.fillStyle = 'rgba(40,30,25,.18)'; g.beginPath(); g.ellipse(0, 4, 190 + fat * 20, 18, 0, 0, 7); g.fill();
  const amp = lie ? 0 : run >= 2 ? 0.75 : run >= 1 ? 0.42 : 0;
  const bob = lie ? 0 : run ? -Math.abs(Math.sin(ph)) * (run >= 2 ? 16 : 6) : Math.sin(t * 0.1) * 2;
  g.translate(0, bob);
  const br = Math.sin(t * 0.16) * (lie ? 5 : 3), ry = 52 + fat * 40 + br, rx = 150 + fat * 22, by = -150 - fat * 8 + lie * 70;
  const L0 = -by - ry * 0.4 - bob;
  const leg = (x, phs, far) => { g.save(); g.translate(x, by + ry * 0.4); g.rotate(lie ? (x > 0 ? -1.3 : 1.3) : amp * Math.sin(ph + phs)); const Lg = lie ? 90 : L0; limb(g, [[0, 0], [0, Lg]], 26, far ? d.ear : d.col); circ(g, 8, Lg, 20, far ? d.ear : d.col, 5, OL, 13); g.restore(); };
  leg(-95, Math.PI, 1); leg(100, 0, 1);
  const wag = p.sad ? 0.9 + Math.sin(t * 0.2) * 0.08 : -0.9 + Math.sin(t * (p.wag ? 0.9 : 0.3)) * (p.wag ? 0.45 : 0.22);
  g.save(); g.translate(-rx + 14, by - 22); g.rotate(wag); P(g, 'M0,0 C-30,-40 -40,-80 -20,-110', null, 26); P(g, 'M0,0 C-30,-40 -40,-80 -20,-110', null, 16, d.col); g.restore();
  circ(g, 0, by, rx, d.col, 5, OL, ry);
  g.save(); g.beginPath(); g.ellipse(0, by, rx, ry, 0, 0, 7); g.clip(); circ(g, 10, by + ry * 0.75, rx * 0.8, d.col2, 0, OL, ry * 0.55); g.restore();
  if (p.thin) for (let i = 0; i < 3; i++) P(g, `M${-30 + i * 34},${by - ry * 0.5} C${-44 + i * 34},${by} ${-44 + i * 34},${by + 10} ${-34 + i * 34},${by + ry * 0.5}`, null, 3.5, 'rgba(36,26,21,.45)');
  const hx = 160 + fat * 12, hy = by - 95 + lie * 30;
  P(g, `M${rx * 0.45},${by - ry * 0.55} Q${hx - 30},${hy + 40} ${hx - 10},${hy + 20} L${hx + 10},${hy + 50} Q${rx * 0.8},${by} ${rx * 0.75},${by}`, d.col, 5);
  leg(-120, 0, 0); leg(120, Math.PI, 0);
  g.save(); g.translate(hx, hy + Math.sin(t * 0.12) * 3); g.rotate((p.tilt || 0) + Math.sin(t * 0.05) * 0.03);
  g.save(); g.translate(-8, -26); g.rotate(p.sad ? 0.9 : p.alert ? -0.2 : 0.2); P(g, 'M-14,0 L8,-58 L26,4 Z', d.ear, 5); g.restore();
  const bark = p.bark || 0;
  if (bark > 0) { P(g, 'M28,22 L96,24 L90,52 L30,48 Z', '#a8323a', 4); g.save(); g.translate(30, 30); g.rotate(bark * 0.45); P(g, 'M0,-4 L62,0 C70,2 70,16 60,18 L0,16 Z', d.col2, 5); P(g, 'M10,-2 L14,8 L20,-2 M40,0 L44,10 L50,0', '#fff', 2); g.restore(); }
  circ(g, 0, 0, 56, d.col, 5, OL, 46);
  P(g, `M28,-12 L94,-2 C108,2 108,${bark > 0 ? 18 : 26} 96,${bark > 0 ? 22 : 30} L28,32 Z`, d.col2, 5);
  circ(g, 100, 6, 11, '#1a1414', 3);
  if (!bark) P(g, 'M58,30 C70,36 82,34 94,30', null, 3.5);
  const ey = -14, eo = p.blink ? 2 : 10;
  circ(g, 24, ey, 11, '#fbf6ea', 3.5, OL, eo); if (!p.blink) circ(g, 27 + (p.look || 0), ey + 1, 6, '#1a1414', 0);
  if (p.angry) P(g, 'M6,-36 L44,-24', null, 6); else if (p.sad) P(g, 'M8,-26 L40,-36', null, 5);
  g.restore();
  if (p.collar) { g.save(); g.translate(hx - 46, hy + 52); g.rotate(0.55); P(g, 'M-14,-34 L14,-34 L14,34 L-14,34 Z', '#c0392b', 4); g.restore(); circ(g, hx - 34, hy + 72, 10, '#e8c050', 3); }
  g.restore();
}
function chain(x0, y0, x1, y1, sag = 60, t = 0) {
  const n = Math.max(6, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 26));
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag; const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x, y); g.rotate(a + (i % 2 ? Math.PI / 2 : 0)); circ(g, 0, 0, 16, null, 6, '#6a6e74', 9); circ(g, 0, 0, 16, null, 2, '#c8ccd2', 9); g.restore(); }
}

// ================= backgrounds =================
function laneBG(f, cam, night = 0) {
  L(cam, 0.2, () => { g.fillStyle = night ? grad(0, -300, 0, 1300, ['#7f8fbf', '#c8b8d8', '#f0d0b8']) : grad(0, -300, 0, 1300, ['#a8c0e0', '#f4d8c0', '#fbe8d0']); g.fillRect(-600, -600, 2300, 2400); });
  L(cam, 0.5, () => {
    for (let i = 0; i < 8; i++) { const x = -500 + i * 280, h = 700 + rnd(i) * 400; box(x, 1400 - h, 250, h + 300, ['#e8c8b0', '#d8d0c0', '#f0d8c8', '#c8d0d8'][i % 4], 4);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) box(x + 40 + c * 110, 1450 - h + r * 140, 70, 80, (rnd(i * 9 + r * 3 + c) > 0.5) === !!night ? '#ffe8a8' : '#c8dce8', 3); }
    P(g, 'M-600,620 C0,700 600,640 1700,700', null, 3); P(g, 'M-600,660 C0,760 600,700 1700,760', null, 3);
  });
  L(cam, 1, () => {
    g.fillStyle = '#e0cfb4'; g.fillRect(-700, 1500, 2500, 900); P(g, 'M-700,1500 L1800,1500', null, 6);
    g.fillStyle = '#d0bea0'; g.fillRect(-700, 1600, 2500, 60);
    for (const lx of [-160, 1180]) { P(g, `M${lx},1500 L${lx},700 L${lx + 120},700`, null, 14); P(g, `M${lx},1500 L${lx},700 L${lx + 120},700`, null, 6, '#7a8088'); circ(g, lx + 120, 720, 22, '#fff2b0', 4); g.globalAlpha = 0.18; P(g, `M${lx + 100},730 L${lx - 120},1500 L${lx + 360},1500 L${lx + 140},730 Z`, '#fff2b0', 0); g.globalAlpha = 1; }
    box(880, 1380, 110, 130, '#7aa890', 4);
  });
}
function gateBG(f, cam, night = 1) {
  L(cam, 0.3, () => { g.fillStyle = night ? grad(0, -300, 0, 1300, ['#8a9ac8', '#d8c8e0']) : grad(0, -300, 0, 1300, ['#b8d0ec', '#f8ead8']); g.fillRect(-600, -600, 2300, 2400); circ(g, 860, 260, 70, night ? '#fff8d8' : '#fffbe8', 0); });
  L(cam, 1, () => {
    box(-300, 520, 1700, 1000, '#f2e2c8', 5); for (let y = 600; y < 1500; y += 90) P(g, `M-300,${y} L1400,${y}`, null, 2, 'rgba(60,44,38,.12)');
    box(-300, 480, 1700, 60, '#e0c8a8', 5);
    box(120, 700, 120, 820, '#d8c0a0', 5); box(860, 700, 120, 820, '#d8c0a0', 5); box(100, 640, 160, 70, '#c8a880', 5); box(840, 640, 160, 70, '#c8a880', 5);
    box(240, 760, 620, 760, null, 0); for (let x = 260; x < 860; x += 50) P(g, `M${x},760 L${x},1500`, null, 10, '#3f6a5a'); P(g, 'M240,800 L860,800 M240,1150 L860,1150', null, 12, '#3f6a5a');
    circ(g, 180, 620, 30, '#fff2b0', 4); g.globalAlpha = 0.2; circ(g, 180, 640, 220, '#fff2b0', 0); g.globalAlpha = 1;
    g.fillStyle = '#e6d6bc'; g.fillRect(-700, 1500, 2500, 900); P(g, 'M-700,1500 L1800,1500', null, 6);
  });
}
function officeBG(cam) {
  L(cam, 0.9, () => { g.fillStyle = '#eef2f0'; g.fillRect(-600, -1600, 2300, 4000); for (let x = -500; x < 1700; x += 300) box(x, 260, 220, 380, '#cfe6f4', 6); g.fillStyle = '#d8dcd8'; g.fillRect(-600, 1300, 2300, 1200); P(g, 'M-600,1300 L1700,1300', null, 5); for (let x = -500; x < 1700; x += 120) box(x, -300, 80, 24, '#ffffff', 2); });
}
function plate(x, y, s, full = 1) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, 80, '#e8ecf0', 5, OL, 22); if (full) { P(g, 'M-56,-6 C-40,-50 40,-50 56,-6 Z', '#fbf8ef', 4); for (let i = 0; i < 6; i++) circ(g, -30 + i * 12, -20 - (i % 2) * 8, 3, '#e6dcc4', 0); } g.restore(); }

// ================= shots =================
function pack(f, x0, dir, run, list = ['d1', 'd2', 'd3'], s = 0.62, y = 1720, thin = true) {
  list.forEach((k, i) => dog(DOGS[k], { x: x0 - dir * i * 170, y: y + (i % 2) * 30, s, flip: dir < 0, run, ph: f * (run >= 2 ? 0.55 : 0.32) + i * 1.3, t: f, thin }));
}
function shLane(f) {
  const cam = { x: lerp(-60, 60, seg(f, 0, 200)), y: 0, z: 1.02 };
  laneBG(f, cam);
  L(cam, 1, () => {
    const fast = f >= 160, x = lerp(-300, 900, seg(f, 0, 160)) + (fast ? (f - 160) * 24 : 0);
    pack(f, x, 1, fast ? 2 : 1, ['kalu', 'd1', 'd2', 'd3'], 0.8, 1700, true);
  });
}
function shKalu(f, a) {
  const k = es(f, a, a + 80), cam = { x: 0, y: -80 * k, z: 1 + 0.18 * k };
  laneBG(f, cam);
  L(cam, 1, () => { pack(f, 1000, 1, 0, ['d1', 'd2'], 0.5, 1560, true); dog(DOGS.kalu, { x: lerp(260, 420, es(f, a, a + 30)), y: 1780, s: 1.05, run: f < a + 30 ? 1 : 0, ph: f * 0.32, t: f, alert: true, tilt: -0.08, thin: true }); });
}
function shSneak(f, a) {
  gateBG(f, { x: 0, y: 0, z: 1 });
  L({ x: 0, y: 0, z: 1 }, 1, () => {
    box(640, 1440, 140, 90, '#9a7a5a', 5); P(g, 'M640,1440 C670,1400 750,1400 780,1440', null, 5);
    const k = es(f, a + 4, a + 100);
    dog(DOGS.kalu, { x: lerp(-200, 420, k), y: 1720, s: 0.95, run: k > 0.02 && k < 0.98 ? 1 : 0, ph: f * 0.22, t: f, tilt: 0.12, look: 3, thin: true });
  });
}
function shMalik(f, a) {
  gateBG(f, { x: 0, y: 0, z: 1 });
  const up = es(f, a, a + 10) * (1 - es(f, a + 18, a + 34)), put = es(f, 440, 456);
  L({ x: 0, y: 0, z: 1 }, 1, () => {
    drawPerson(g, CAST.malik, { x: 720, y: 1760, s: 1.0, handR: mix2([132, 440], [150, -40], up), handL: mix2([-132, 440], [-240, 600], put * (1 - es(f, 470, 486))), face: { ex: f > 440 ? 'happy' : 'serious', talk: talkIn(f, 502, 543), look: [-6, 4], blink: blink(f, 3) } });
    const hx = 720 + 150, hy = 1760 - 740 + lerp(440, -40, up);
    if (f < a + 40) { const fl = es(f, a + 34, a + 50); P(g, `M${hx},${hy} L${hx + 20},${hy - 260 + fl * 260}`, null, 14); P(g, `M${hx},${hy} L${hx + 20},${hy - 260 + fl * 260}`, null, 8, '#9a6a3e'); }
    else if (f < 470) { P(g, `M${hx - 20},1740 L${hx + 160},1720`, null, 14); P(g, `M${hx - 20},1740 L${hx + 160},1720`, null, 8, '#9a6a3e'); }
    if (put > 0) plate(lerp(480, 520, put), lerp(1400, 1700, put), 1.0);
    dog(DOGS.kalu, { x: 250, y: 1730, s: 0.95, t: f, look: 4, wag: f > 470, sad: f < 420, alert: f >= 420, thin: true });
  });
}
function shEat(f, a) {
  gateBG(f, { x: 0, y: 0, z: 1.05 }, 0);
  L({ x: 0, y: 0, z: 1.05 }, 1, () => {
    const day = f < 588 ? 1 : f < 618 ? 2 : 3;
    box(380, 560, 320, 140, '#ffffff', 5); txt(`দিন ${['১', '২', '৩০'][day - 1]}`, 540, 630, 70, OL);
    const fat = es(f, 618, 648);
    const eating = f >= 588 && f < 640, chomp = eating ? Math.abs(Math.sin(f * 0.6)) * 0.4 : 0;
    plate(620, 1700, 1.0, 1);
    dog(DOGS.kalu, { x: lerp(-200, 400, es(f, 553, 580)), y: 1730, s: 0.95, run: f < 580 ? 1 : 0, ph: f * 0.32, t: f, fat, tilt: eating ? 0.5 : 0, bark: chomp, wag: true, thin: fat < 0.3 });
    if (f > 640) for (let i = 0; i < 5; i++) sparkle(300 + i * 90, 1360 + (i % 2) * 40, 24 * (0.6 + 0.4 * Math.sin(f * 0.5 + i)));
  });
}
function shCollar(f, a) {
  gateBG(f, { x: 120, y: 260, z: 1.35 }, 0);
  L({ x: 120, y: 260, z: 1.35 }, 1, () => {
    const put = es(f, 662, 690), done = f >= 698;
    drawPerson(g, CAST.malik, { x: 720, y: 1760, s: 1.0, bob: Math.sin(f * 0.07) * 2, handL: mix2([-132, 440], [-250, 520], put * (1 - es(f, 704, 720))), handR: mix2([132, 440], [-200, 540], put * (1 - es(f, 704, 720))), face: { ex: 'sly', look: [-6, 6], blink: blink(f, 3) } });
    dog(DOGS.kalu, { x: 420, y: 1730, s: 0.95, t: f, fat: 1, collar: done, wag: f > 740, look: done ? -2 : 4 });
    if (!done && put > 0.3) { const c = dogPts({ x: 420, y: 1730, s: 0.95, fat: 1 }).collar; g.save(); g.translate(c[0], c[1]); g.rotate(0.55); P(g, 'M-14,-34 L14,-34 L14,34 L-14,34 Z', '#c0392b', 4); g.restore(); }
    if (f >= 788) plate(150, 1700, 1.0, 1);
  });
}
function shChain(f, a) {
  const j = f >= 889 && f < 894 ? Math.sin(f * 9) * 10 : 0;
  gateBG(f, { x: -160 + j, y: 380, z: 2.0 }, 0);
  L({ x: -160 + j, y: 380, z: 2.0 }, 1, () => {
    const d = { x: 420, y: 1730, s: 0.95, fat: 1 }, c = dogPts(d).collar, k = es(f, 860, 889);
    dog(DOGS.kalu, Object.assign({ t: f, collar: true, look: -4, alert: f >= 889, tilt: f >= 889 ? -0.05 : 0 }, d));
    if (k > 0) chain(240, 1180, lerp(240, c[0], k), lerp(1180, c[1], k), 50 * k, f);
    if (f >= 889 && f < 900) { g.globalAlpha = 1 - (f - 889) / 11; for (let i = 0; i < 8; i++) P(g, `M${c[0] + Math.cos(i) * 30},${c[1] + Math.sin(i) * 30} L${c[0] + Math.cos(i) * 70},${c[1] + Math.sin(i) * 70}`, null, 5, '#e8c050'); g.globalAlpha = 1; }
  });
}
function shBark(f, a) {
  gateBG(f, { x: 0, y: 0, z: 1 }, 1);
  L({ x: 0, y: 0, z: 1 }, 1, () => {
    const d = { x: 420, y: 1730, s: 0.95, fat: 1 }, c = dogPts(d).collar;
    chain(240, 1180, c[0], c[1], 40, f);
    const barking = f >= 1086 && f < 1140, bk = barking ? Math.abs(Math.sin(f * 0.5)) : 0;
    dog(DOGS.kalu, Object.assign({ t: f, collar: true, bark: bk, angry: barking, alert: true, look: 4 }, d));
    const flee = es(f, 1095, 1140), px = f < 1095 ? lerp(1500, 1100, seg(f, 923, 1080)) : lerp(1100, 1900, flee);
    pack(f, px, f < 1095 ? -1 : 1, f < 1095 ? 1 : 2, ['d1', 'd2', 'd3'], 0.62, 1760, true);
    if (barking) for (let i = 0; i < 3; i++) { const r = ((f * 4 + i * 30) % 90); g.globalAlpha = 1 - r / 90; P(g, `M${c[0] + 220 + r},${c[1] - 120} q20,40 0,80`, null, 6); g.globalAlpha = 1; }
  });
}
function shAlone(f, a) {
  gateBG(f, { x: 0, y: 0, z: 1 }, 1);
  L({ x: 0, y: 0, z: 1 }, 1, () => {
    const d = { x: 420, y: 1730, s: 0.95, fat: 1 }, c = dogPts(d).collar;
    chain(240, 1180, c[0], c[1], 40, f);
    dog(DOGS.kalu, Object.assign({ t: f, collar: true, sad: true, look: f >= 1183 ? -4 : 4, tilt: f >= 1183 ? 0.2 : 0.05 }, d));
    ['d1', 'd2', 'd3'].forEach((k, i) => dog(DOGS[k], { x: 1240 - i * 90, y: 1560, s: 0.35, flip: true, t: f, sad: true, thin: true }));
  });
}
function shInsert(f, a) {
  const z = 1.8 + seg(f, a, a + 92) * 0.25;
  gateBG(f, { x: -120, y: 420, z }, 1);
  L({ x: -120, y: 420, z }, 1, () => {
    const d = { x: 420, y: 1730, s: 0.95, fat: 1 }, c = dogPts(d).collar;
    chain(240, 1180, c[0], c[1], 40, f); plate(160, 1700, 1.0, 1);
    dog(DOGS.kalu, Object.assign({ t: f, collar: true, look: -4, blink: blink(f, 2) > 0.5 }, d));
  });
}
const HOSTL = Object.assign({}, CAST.host, { lanyard: '#2f5aa8' });
function shHostNeck(f, a) {
  blurOf(() => laneBG(f, { x: 0, y: -100, z: 1.4 }));
  const lift = es(f, a + 20, a + 34);
  L({ x: 0, y: -60, z: 1 }, 1, () => drawPerson(g, HOSTL, { x: 540, y: 2480, s: 2.1, shadow: false, bob: Math.sin(f * 0.07) * 2.5, tilt: Math.sin(f * 0.035) * 0.025, handR: mix2([150, 460], [24, 300], lift), over: lift > 0.3 ? 'R' : '', face: { ex: 'calm', talk: talk(f), blink: blink(f, 9), look: [0, lift * 6] } }));
}
const WORKERS = [CAST.son1, CAST.son2, CAST.ma2, CAST.youth, CAST.agent2, CAST.woman].map((c, i) => Object.assign({}, c, { lanyard: '#2f5aa8' }));
function deskRow(f, y, s, n, chainK = 0) {
  for (let i = 0; i < n; i++) {
    const x = 120 + i * (840 / (n - 1)), c = WORKERS[(i + Math.floor(y)) % WORKERS.length];
    drawPerson(g, c, { x, y, s, noLegs: true, shadow: false, bob: Math.sin(f * 0.09 + i) * 3, handL: [-80, 420 + Math.sin(f * 0.8 + i) * 8], handR: [80, 420 + Math.cos(f * 0.8 + i) * 8], tilt: Math.sin(f * 0.04 + i) * 0.03, face: { ex: 'neutral', look: [0, 6], blink: blink(f, i + 2) } });
    if (chainK > 0) { const nx = x, ny = y - 740 * s + 130 * s; chain(nx, ny, nx + (i - n / 2) * 10, lerp(ny, -400, chainK), 0, f); }
    box(x - 150 * s, y - 740 * s + 400 * s, 300 * s, 30 * s, '#c8b090', 4);
    box(x - 70 * s, y - 740 * s + 260 * s, 140 * s, 140 * s, '#3a4250', 4);
  }
}
function shOffice(f, a) {
  officeBG({ x: 0, y: 0, z: 1 });
  deskRow(f, 1700, 0.62, 4); deskRow(f, 2150, 0.85, 3);
  const p = pop(f, 1440, 10);
  if (p > 0) { g.save(); g.translate(540, 700); g.scale(p * 1.5, p * 1.5); P(g, 'M-200,-120 L200,-120 Q220,-120 220,-100 L220,100 Q220,120 200,120 L-200,120 Q-220,120 -220,100 L-220,-100 Q-220,-120 -200,-120 Z', '#ffffff', 5); txt('বেতন জমা হয়েছে', 0, -30, 46, '#2f7a4a'); txt('৳ ৳ ৳', 0, 50, 54, OL); g.restore(); }
}
function shChains(f, a) {
  const up = es(f, 1550, 1625), cam = { x: 0, y: -up * 500, z: 1 };
  L(cam, 1, () => { officeBG({ x: 0, y: 0, z: 1 }); deskRow(f, 1700, 0.62, 4, up); deskRow(f, 2150, 0.85, 3, up); });
  if (f >= 1580) { g.globalAlpha = es(f, 1580, 1600); box(260, 120, 560, 140, '#fff8e8', 5); txt('১০ বছর', 540, 190, 80, OL); g.globalAlpha = 1; }
}
function mansion(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); box(-220, -160, 440, 240, '#f8ead0', 5); P(g, 'M-250,-160 L0,-300 L250,-160 Z', '#e8876a', 5); for (let i = 0; i < 4; i++) box(-180 + i * 100, -110, 60, 70, '#cfe6f4', 4); box(-40, -20, 80, 100, '#8a6a4e', 4); g.restore(); }
function shDream(f, a) {
  officeBG({ x: 0, y: 0, z: 1.2 });
  const k = pop(f, 1648, 10);
  drawPerson(g, WORKERS[0], { x: 330, y: 2350, s: 1.5, shadow: false, bob: Math.sin(f * 0.08) * 3, tilt: Math.sin(f * 0.05) * 0.03, face: { ex: 'worried', look: [5, -6], blink: blink(f, 2) } });
  if (k > 0) { g.save(); g.translate(680, 640); g.scale(k, k); for (const [cx, cy, r] of [[-300, 380, 26], [-250, 300, 38]]) circ(g, cx, cy, r, '#ffffff', 5);
    P(g, 'M-260,0 C-300,-140 -120,-260 0,-220 C120,-280 300,-160 270,-20 C330,80 220,200 80,180 C-20,240 -200,220 -230,120 C-320,100 -320,20 -260,0 Z', '#ffffff', 6);
    mansion(0, 40, 0.75); drawPerson(g, CAST.malik, { x: 150, y: 130, s: 0.22, face: { ex: 'happy' } }); g.restore(); }
}
function shHostSoft(f, a) {
  blurOf(() => officeBG({ x: 0, y: 0, z: 1.3 }));
  const open = es(f, a + 6, a + 18);
  L({ x: 0, y: -60, z: 1 }, 1, () => drawPerson(g, HOSTL, { x: 540, y: 2480, s: 2.1, shadow: false, bob: Math.sin(f * 0.07) * 2.5, tilt: Math.sin(f * 0.035) * 0.025, handL: mix2([-150, 460], [-250, 280], open), handR: mix2([150, 460], [250, 280], open), face: { ex: 'happy', talk: talk(f), blink: blink(f, 9) } }));
}
function shFinal(f, a) {
  const run = f >= 1925, camX = run ? (f - 1925) * 18 : 0;
  gateBG(f, { x: camX, y: 0, z: 1 }, 0);
  L({ x: camX, y: 0, z: 1 }, 1, () => {
    g.fillStyle = '#e6d6bc'; g.fillRect(1300, 1500, 3000, 900); for (let x = 1400; x < 3200; x += 400) box(x, 900, 300, 600, ['#e8c8b0', '#d8d0c0', '#f0d8c8'][Math.floor(x / 400) % 3], 4);
    const up = es(f, 1888, 1902), pullK = f >= 1902 && f < 1915 ? Math.sin((f - 1902) * 1.2) * 12 : 0;
    const kx = run ? 420 + (f - 1925) * 26 : 420 - pullK * 0.5, d = { x: kx, y: 1730, s: 0.95, fat: lerp(1, 0.6, es(f, 1925, 1960)) };
    const c = dogPts(Object.assign({ lie: up < 0.5 && !run }, d)).collar;
    if (f < 1915) chain(240, 1180, c[0], c[1], lerp(40, 0, es(f, 1902, 1912)), f);
    else { chain(240, 1180, 330, 1420, 30, f); if (f < 1935) { const t = (f - 1915) * 1.0; for (let i = 0; i < 5; i++) circ(g, c[0] - 40 + i * 20 + t * (i - 2) * 3, c[1] + t * (i % 3) * 4, 12, null, 5, '#6a6e74', 7); } }
    if (f >= 1915 && f < 1923) { g.globalAlpha = 1 - (f - 1915) / 8; circ(g, c[0] - 40, c[1], 60, '#fff2b0', 0); g.globalAlpha = 1; }
    if (f >= 1838) { const px = run ? kx + 680 : lerp(-300, 1500, seg(f, 1838, 1925)); pack(f, px, 1, 2, ['d1', 'd2', 'd3'], 0.62, 1790, false); }
    dog(DOGS.kalu, Object.assign({ t: f, collar: true, lie: up < 0.5 && !run, run: run ? 2 : 0, ph: f * 0.55, alert: f >= 1845, wag: run, look: 4, tilt: run ? -0.1 : 0 }, d));
    if (run) for (let i = 0; i < 4; i++) P(g, `M${kx - 260 - i * 40},${1600 + i * 30} L${kx - 380 - i * 40},${1600 + i * 30}`, null, 5, 'rgba(60,44,38,.35)');
  });
}
function shCast() {
  g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  dog(DOGS.kalu, { x: 300, y: 600, s: 0.8, t: 0 }); dog(DOGS.kalu, { x: 760, y: 600, s: 0.8, t: 0, fat: 1, collar: true, bark: 1, angry: true });
  dog(DOGS.d1, { x: 220, y: 1000, s: 0.6, thin: true }); dog(DOGS.d2, { x: 540, y: 1000, s: 0.6, thin: true, sad: true }); dog(DOGS.d3, { x: 860, y: 1000, s: 0.6, run: 2, ph: 1 });
  drawPerson(g, CAST.malik, { x: 300, y: 1850, s: 0.8, face: { ex: 'happy' } }); drawPerson(g, HOSTL, { x: 760, y: 1850, s: 0.8, face: { ex: 'calm' } });
}

const SHOTS = [
  { a: 0, fn: shLane, tone: 'eve' }, { a: 200, fn: shKalu, tone: 'eve' }, { a: 282, fn: shSneak, tone: 'night' }, { a: 392, fn: shMalik, tone: 'night' },
  { a: 553, fn: shEat, tone: 'day' }, { a: 657, fn: shCollar, tone: 'day' }, { a: 821, fn: shChain, tone: 'day' }, { a: 923, fn: shBark, tone: 'night' },
  { a: 1148, fn: shAlone, tone: 'night' }, { a: 1227, fn: shInsert, tone: 'night' }, { a: 1319, fn: shHostNeck, tone: 'day', shift: 0 }, { a: 1390, fn: shOffice, tone: 'day', shift: 0 },
  { a: 1485, fn: shChains, tone: 'day', shift: 0 }, { a: 1643, fn: shDream, tone: 'day', shift: 0 }, { a: 1705, fn: shHostSoft, tone: 'day', shift: 0 }, { a: 1784, fn: shFinal, tone: 'day' },
];
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);
const GRADE = { eve: 'brightness(1.05) saturate(1.08)', night: 'brightness(1.02) saturate(1.05)', day: 'brightness(1.06) saturate(1.1)' };
const TINT = { eve: ['#ffd8b8', 0.12], night: ['#c8d0ff', 0.14], day: ['#ffe8c8', 0.08] };

window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (f >= 9000) { shCast(); ctx.drawImage(sc, 0, 0); return; }
  f = clamp(f, 0, N - 1);
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  const dk = (f - sh.a) / Math.max(1, sh.b - sh.a), dz = 1 + 0.035 * dk + 0.004 * Math.sin(f * 0.07);
  g.save(); g.translate(540, 960); g.scale(dz, dz); g.translate(-540 + Math.sin(f * 0.031) * 4, -960 + Math.cos(f * 0.027) * 3); g.translate(0, sh.shift ?? -200); sh.fn(f, sh.a, sh.b); g.restore();
  ctx.save(); ctx.filter = GRADE[sh.tone]; ctx.drawImage(sc, 0, 0); ctx.restore();
  const t = TINT[sh.tone]; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = t[1]; ctx.fillStyle = t[0]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const end = es(f, 1967, 1975) * 0.2;
  const vg = ctx.createRadialGradient(540, 900, 560, 540, 960, 1250); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.06 + end})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const lf = f - sh.a; if (lf < 4 && f > 3) { ctx.globalAlpha = (1 - lf / 4) * 0.3; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

Promise.all([document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(() => {}).then(() => { window.ready = true; });
