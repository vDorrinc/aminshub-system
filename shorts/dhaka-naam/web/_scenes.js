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
  if (k > 0) { g.save(); g.translate(330, 640); g.scale(k, k); for (const [cx, cy, r] of [[-60, 330, 18], [-30, 280, 26]]) circ(g, cx, cy, r, '#fff', 5); P(g, 'M-260,0 C-300,-140 -120,-240 0,-210 C120,-260 300,-150 270,-10 C320,90 210,200 70,180 C-30,230 -200,210 -230,120 C-310,100 -310,20 -260,0 Z', '#ffffff', 6);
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
    [[260, 1.0, 0], [800, 0.8, 1]].forEach(([x, s, i]) => { const hit = Math.max(0, Math.sin(f * 0.5 + i)); drawPerson(g, CAST.dhaki, { x, y: 1900 - i * 120, s, bob: -hit * 6, handR: [150, 360 - hit * 80], handL: [-150, 360 - (1 - hit) * 80], face: { ex: 'happy', blink: blink(f, 4 + i) } }); dhakDrum(x + 20 * s, 1900 - i * 120 - 740 * s + 520 * s, 0.75 * s, f, hit); });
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
