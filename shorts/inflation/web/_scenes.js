// ---------- 100 takar man (inflation) scenes ----------
const BN = '০১২৩৪৫৬৭৮৯'; const bn = n => String(n).replace(/\d/g, d => BN[d]);
const NOTE = '#a8c8e8', NINK = '#1f3a5a';
function holdNote(f, who, ex, up, x0, ns = 1, extra) {
  const S = 1.6, y0 = 2100, top = y0 - 740 * S;
  drawPerson(g, who, { x: x0, y: y0, s: S, shadow: false, bob: Math.sin(f * 0.08) * 2, handR: mix2([132, 440], [230, 230], up), face: { ex, talk: who === HOST ? talk(f) : 0, look: [6, -2], blink: blink(f, who === HOST ? 9 : 2) } });
  if (extra) extra();
  if (up > 0) note(lerp(x0 + 132 * S, x0 + 230 * S + 150, up), lerp(top + 470 * S, top + 200 * S, up), lerp(0.25, 0.6, up) * ns, '১০০', 'টাকা', NOTE, -0.08 + Math.sin(f * 0.06) * 0.03, NINK);
}
function item(kind, x, y, s = 1, a = 1) {
  if (s <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  if (kind === 'rice') { P(g, 'M-60,70 C-72,0 -60,-50 -40,-70 L40,-70 C60,-50 72,0 60,70 Z', '#f6efdc', 5); P(g, 'M-44,-70 L44,-70', null, 9, '#8a6a4e'); txt('চাল', 0, 12, 34, OL); }
  else if (kind === 'dal') { rbox(-52, -62, 104, 132, 14, '#f2b03a', 5); txt('ডাল', 0, 6, 32, OL); }
  else if (kind === 'oil') { box(-38, -40, 76, 112, '#f6d860', 5); box(-16, -72, 32, 32, '#e04a3a', 4); txt('তেল', 0, 18, 28, OL); }
  else if (kind === 'egg') { for (const [p, q] of [[-32, 4], [0, -10], [32, 4]]) circ(g, p, q, 24, '#fffaf0', 4, OL, 30); }
  else if (kind === 'veg') { circ(g, -22, 4, 36, '#e04a3a', 4); P(g, 'M-22,-30 L-14,-46', null, 5, '#3a8a3a'); circ(g, 28, 8, 30, '#6f9a52', 4); }
  else if (kind === 'onion') { P(g, 'M0,-56 C44,-22 52,30 0,52 C-52,30 -44,-22 0,-56 Z', '#c86aa0', 4); P(g, 'M0,-56 L0,-74', null, 4, '#6a8a3a'); }
  g.restore(); g.globalAlpha = 1;
}
const KINDS = ['rice', 'dal', 'oil', 'egg', 'veg', 'onion'];
function bag(x, y, s, n, sag = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  P(g, `M-150,-120 L150,-120 L170,${150 - sag * 30} C100,${175 - sag * 40} -100,${175 - sag * 40} -170,${150 - sag * 30} Z`, '#c9a77a', 6);
  for (let i = 0; i < n; i++) item(KINDS[i % 6], -100 + (i % 3) * 100, -140 - Math.floor(i / 3) * 70, 0.9);
  P(g, 'M-150,-60 L150,-60 L165,150 C100,175 -100,175 -165,150 Z', '#d8b88a', 6); P(g, 'M-90,-60 C-90,-200 90,-200 90,-60', null, 10, '#8a6a4e');
  for (let i = 0; i < 4; i++) P(g, `M-140,${-20 + i * 40} L140,${-20 + i * 40}`, null, 2, 'rgba(120,90,60,.35)'); g.restore(); }
function hmeter(x, y, w, k, label) { rbox(x - w / 2, y - 40, w, 80, 40, '#fffaf0', 5); const c = k > 0.6 ? '#4caf50' : k > 0.35 ? '#f2b03a' : '#e04a3a'; if (k > 0.02) rbox(x - w / 2 + 8, y - 32, (w - 16) * k, 64, 32, c, 0); txt(label, x, y + 80, 40, OL); }
function tag(x, y, s, t, col = '#fffaf0') { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-120,-40 L80,-40 L120,0 L80,40 L-120,40 Z', col, 5); circ(g, 92, 0, 8, '#f6efe6', 3); txt(t, -20, 4, 34, '#a3352c'); g.restore(); }
function upArrow(x, y, s, col = '#e04a3a') { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,-70 L50,-10 L20,-10 L20,60 L-20,60 L-20,-10 L-50,-10 Z', col, 5); g.restore(); }
function card(x, y, w, h, k) { if (k <= 0) return false; g.save(); g.translate(x, y); g.scale(k, k); rbox(-w / 2, -h / 2, w, h, 30, '#fffaf0', 6); return true; }
function clock(x, y, r, a) { circ(g, x, y, r, '#fffaf0', 6); for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; P(g, `M${x + Math.cos(t) * r * 0.8},${y + Math.sin(t) * r * 0.8} L${x + Math.cos(t) * r * 0.9},${y + Math.sin(t) * r * 0.9}`, null, 4); } P(g, `M${x},${y} L${x + Math.cos(a) * r * 0.7},${y + Math.sin(a) * r * 0.7}`, null, 8, '#a3352c'); P(g, `M${x},${y} L${x + Math.cos(a / 12) * r * 0.45},${y + Math.sin(a / 12) * r * 0.45}`, null, 10); circ(g, x, y, 10, OL, 0); }
function cross(x, y, r, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); P(g, `M${-r},${-r} L${r},${r} M${r},${-r} L${-r},${r}`, null, 26, '#e04a3a'); g.restore(); }
function tick(x, y, r, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); P(g, `M${-r},0 L${-r * 0.3},${r * 0.7} L${r},${-r * 0.7}`, null, 26, '#3a9a4a'); g.restore(); }
function hostBG(f) { cityBG(f, { x: 0, y: -100, z: 1.4 }); }

function shTime(f, a) {
  blurOf(() => cityBG(f, { x: 0, y: -100, z: 1.3 }));
  holdNote(f, HOST, 'happy', es(f, 10, 40), 300, 1, () => { const k = pop(f, 50, 8); if (k > 0) { g.save(); g.translate(800, 700); g.scale(k, k); clock(0, 0, 120, -f * 0.35); g.restore(); for (let i = 0; i < 3; i++) { g.globalAlpha = 0.4; P(g, `M${800 + Math.cos(-f * 0.1 + i * 2) * 160},${700 + Math.sin(-f * 0.1 + i * 2) * 160} A160,160 0 0 0 ${800 + Math.cos(-f * 0.1 + i * 2 - 0.9) * 160},${700 + Math.sin(-f * 0.1 + i * 2 - 0.9) * 160}`, null, 8, '#a3352c'); } g.globalAlpha = 1; } });
  chip(f, 60, '⏪ ১০ বছর আগে'); big(f, 4, '১০০ টাকা নিয়ে…', '#2f5a43', 92);
}
function shThen(f, a) {
  insertBG('#fff2d8', '#f0c890');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1050 L${540 + Math.cos(i * 0.52 + f * 0.005) * 1500},${1050 + Math.sin(i * 0.52 + f * 0.005) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.005) * 1500},${1050 + Math.sin(i * 0.52 + 0.1 + f * 0.005) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  const n = Math.min(9, Math.floor(Math.max(0, f - 160) / 8));
  bag(540, 1180, 1.25, n);
  note(540, 650, 0.45, '১০০', 'টাকা', NOTE, -0.05, NINK);
  chip(f, 149, '১০ বছর আগে'); big(f, 215, 'অনেক বেশি জিনিস! 🛍️', '#2f5a43', 84);
}
function shSameNote(f, a) {
  insertBG('#eef4fa', '#c0d4e8');
  note(540, 820 + Math.sin(f * 0.06) * 10, 1.0, '১০০', 'টাকা', NOTE, -0.03, NINK);
  if (f >= 395) hmeter(540, 1250, 720, lerp(1, 0.35, es(f, 400, 455)), 'কেনার ক্ষমতা');
  if (f >= 343 && f < 395) tick(880, 640, 60, pop(f, 345, 6));
  if (f < 343) big(f, 296, 'ভেবে দেখেছ? 🤔', '#2f5a43', 92); else if (f < 395) big(f, 345, 'নোট একই ✓', '#2f5a43', 100); else big(f, 400, 'বদলেছে কেনার ক্ষমতা!', '#c0392b', 80);
}
function shopScene(f, ex, n, sag, dropFrom) {
  bazaarBG(f);
  drawPerson(g, CAST.seller, { x: 880, y: 1990, s: 0.95, flip: true, face: { ex: 'happy', look: [-6, 2], blink: blink(f, 3) } });
  box(380, 1180, 600, 200, '#b07a4a', 6); box(360, 1160, 640, 40, '#8a5a3a', 5);
  bag(620, 1060, 0.75, n, sag);
  if (dropFrom) dropFrom();
  drawPerson(g, CAST.friend1, { x: 250, y: 1990, s: 1.0, handR: [230, 300], face: { ex, look: [6, 0], blink: blink(f, 2) } });
}
function shPast(f, a) {
  const drops = [[577, 'rice'], [595, 'dal'], [611, 'oil'], [631, 'egg'], [643, 'veg'], [655, 'onion']];
  const n = drops.filter(([t]) => f >= t + 10).length;
  shopScene(f, 'happy', n, 0, () => drops.forEach(([t, k]) => { if (f >= t && f < t + 10) item(k, 620, lerp(700, 920, (f - t) / 10), 0.7); }));
  chip(f, 480, 'কয়েক বছর আগে • ১০০ টাকা');
  [[577, 'চাল'], [595, 'ডাল'], [611, 'তেল']].forEach(([t, s], i) => { if (f >= t && f < t + 18) big(f, t, s, '#2f5a43', 100); });
  if (f >= 631) big(f, 631, 'ব্যাগ ভর্তি! 🛍️', '#2f5a43', 92);
}
function shNow(f, a) {
  shopScene(f, f > 770 ? 'worried' : 'calm', f >= 730 ? 1 : 0, es(f, 773, 800), () => { if (f >= 720 && f < 730) item('oil', 620, lerp(700, 920, (f - 720) / 10), 0.7); });
  chip(f, 677, 'আজ • সেই একই ১০০ টাকা');
  if (f >= 773) big(f, 776, 'ব্যাগ প্রায় খালি! 😟', '#c0392b', 84);
}
function shWhy(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => 'worried' }); big(f, 850, 'কেন এমন হয়?', '#c0392b', 100); }
function shWord(f, a) {
  insertBG('#fff2d8', '#f0c890');
  const k = es(f, 892, 1010); P(g, `M160,1400 C400,${1380 - k * 100} 600,${1300 - k * 300} ${lerp(200, 920, k)},${lerp(1390, 700, k)}`, null, 14, '#e04a3a'); upArrow(lerp(200, 920, k), lerp(1390, 700, k) - 40, 0.9);
  if (card(540, 1000, 820, 220, pop(f, 892, 8))) { txt('মুদ্রাস্ফীতি', 0, 6, 110, '#c0392b'); g.restore(); }
  if (card(540, 1290, 600, 150, pop(f, 953, 8))) { txt('Inflation', 0, 4, 80, '#2f5a43', 'center', 'bold', 'Georgia'); g.restore(); }
  chip(f, 892, 'এর নাম');
}
function shPrices(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  if (f < 1128) {
    [['rice', 230, 50, 80], ['oil', 540, 120, 190], ['egg', 850, 30, 50]].forEach(([k, x, p0, p1], i) => { item(k, x, 1120, 2.2); const v = Math.round(lerp(p0, p1, es(f, 1035 + i * 6, 1110))); tag(x - 10, 800, 1.3, bn(v) + ' টাকা'); if (f > 1040) upArrow(x + 130, 700 - Math.abs(Math.sin(f * 0.15 + i)) * 14, 0.55); });
    chip(f, 1021, 'উদাহরণ • দাম বাড়ছে'); big(f, 1030, 'দাম ক্রমাগত বাড়ে ↑', '#c0392b', 84);
  } else {
    note(540, 700, 0.55, '১০০', 'টাকা', NOTE, -0.03, NINK);
    const keep = f < 1160 ? 6 : f < 1190 ? 4 : 2;
    box(140, 1260, 800, 30, '#8a5a3a', 5);
    for (let i = 0; i < 6; i++) item(KINDS[i], 210 + i * 132, 1180, 1.0, i < keep ? 1 : 0.18);
    big(f, 1140, 'একই টাকায় কম জিনিস', '#c0392b', 80);
  }
}
function shTwist(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'surprised', push: [1240, 1280] }); big(f, 1242, 'আসল চমক! ⚡', '#c0392b', 104); }
function shPocket(f, a) {
  insertBG('#eef4fa', '#c0d4e8');
  const sh = f < 1414 ? 1 : lerp(1, 0.55, es(f, 1420, 1475));
  note(540, 960 - (1 - sh) * 60, 0.75 * sh, '১০০', 'টাকা', NOTE, -0.06, NINK);
  rbox(230, 1000, 620, 360, 40, '#8a5a3a', 6); rbox(250, 1020, 580, 120, 30, '#a06a40', 4); circ(g, 540, 1150, 18, '#e0aa3e', 4);
  if (f < 1414) { const hk = es(f, 1320, 1350) - es(f, 1385, 1405); P(g, `M1200,900 L${lerp(1200, 820, hk)},${lerp(900, 930, hk)}`, null, 60, '#b9825a'); circ(g, lerp(1200, 800, hk), lerp(900, 930, hk), 44, '#b9825a', 5); cross(760, 920, 110, pop(f, 1380, 6)); if (f >= 1380) big(f, 1382, 'চুরি হচ্ছে না ❌', '#c0392b', 84); else chip(f, 1303, 'মুদ্রাস্ফীতি'); }
  else { hmeter(540, 1500 - 100, 720, lerp(1, 0.35, es(f, 1420, 1475)), ''); big(f, 1416, 'ক্রয়ক্ষমতা কমছে ↓', '#c0392b', 88); }
}
function shStill(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  note(540, 760, 0.7, '১০০', 'টাকা', NOTE, -0.03, NINK); tick(850, 620, 50, pop(f, 1525, 6));
  if (f >= 1595) { const keep = f < 1630 ? 6 : f < 1660 ? 4 : 2; box(140, 1300, 800, 30, '#8a5a3a', 5); for (let i = 0; i < 6; i++) item(KINDS[i], 210 + i * 132, 1220, 1.0, i < keep ? 1 : 0.18); }
  chip(f, 1495, 'অর্থাৎ'); if (f < 1595) big(f, 1521, '১০০ টাকা ঠিকই আছে ✓', '#2f5a43', 80); else big(f, 1600, 'আগের মতো কেনা যায় না', '#c0392b', 78);
}
function shWhyPrice(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => 'serious' }); big(f, 1708, 'দাম বাড়ে কেন?', '#c0392b', 100); chip(f, 1781, 'অনেক কারণ'); }
function shReasons(f, a) {
  insertBG('#f6f0e6', '#d8c8b0');
  const all = f >= 2046 ? 1 + 0.03 * Math.sin(f * 0.3) : 1;
  [[1839, 290, 820, 'উৎপাদন খরচ ↑', 0], [1888, 790, 820, 'জ্বালানির দাম ↑', 1], [1936, 290, 1250, 'সরবরাহ কমে ↓', 2], [1990, 790, 1250, 'চাহিদা বাড়ে ↑', 3]].forEach(([t, x, y, s, i]) => {
    if (!card(x, y, 440, 390, pop(f, t, 8) * all)) return;
    if (i === 0) { box(-130, -40, 260, 140, '#c8b8a8', 5); P(g, 'M-130,-40 L-130,-110 L-60,-60 L-60,-110 L10,-60 L10,-40', '#c8b8a8', 5); box(60, -150, 40, 110, '#9a8a7a', 5); gear(-40, 40, 34, f * 0.08); }
    else if (i === 1) { rbox(-80, -140, 130, 250, 16, '#e04a3a', 5); box(-55, -110, 80, 60, '#fffaf0', 4); P(g, 'M50,-80 C120,-80 120,40 90,80', null, 10); circ(g, -15, 30, 26, '#f6d860', 4); }
    else if (i === 2) { box(-160, -60, 200, 130, '#3a6a9a', 5); box(40, -20, 110, 90, '#5a8aba', 5); circ(g, -110, 80, 28, '#3a3a3a', 5); circ(g, 100, 80, 28, '#3a3a3a', 5); box(-130, -100, 60, 40, '#d8b88a', 4); }
    else { for (let j = 0; j < 5; j++) { const hx = -140 + j * 70; circ(g, hx, -20 - (j % 2) * 30, 30, ['#b07a52', '#9c6a46', '#d8a074', '#8f5b3a', '#c08a5e'][j], 4); P(g, `M${hx - 34},${80 - (j % 2) * 30} C${hx - 34},${20 - (j % 2) * 30} ${hx + 34},${20 - (j % 2) * 30} ${hx + 34},${80 - (j % 2) * 30}`, ['#e04a3a', '#3a6a9a', '#6f9a52', '#f2b03a', '#c86aa0'][j], 4); } }
    txt(s, 0, 150, 42, '#a3352c'); g.restore();
  });
  if (f >= 2046) big(f, 2048, 'সবই দায়ী হতে পারে', '#c0392b', 84); else chip(f, 1839, 'কারণগুলো');
}
function shBigQ(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'serious', lid: 0.2, push: [2113, 2180] }); big(f, 2120, 'সবচেয়ে গুরুত্বপূর্ণ প্রশ্ন!', '#c0392b', 76); }
function shSaving(f, a) {
  insertBG('#eef4fa', '#c0d4e8');
  const lvl = es(f, 2200, 2320);
  g.save(); g.beginPath(); g.rect(320, 700, 440, 700); g.clip(); for (let i = 0; i < 40 * lvl; i++) circ(g, 360 + (i % 6) * 72, 1360 - Math.floor(i / 6) * 30, 36, '#d6dbe0', 4, OL, 14); g.restore();
  rbox(300, 700, 480, 700, 60, 'rgba(220,240,255,.35)', 7); box(340, 650, 400, 60, '#8a6a4e', 6); txt('জমানো টাকা', 540, 1480, 44, OL);
  for (let i = 0; i < 3; i++) { const t = ((f - 2195 + i * 10) % 30) / 30; if (f < 2300) coin(540, lerp(420, 700, t), 30, f * 0.3); }
  if (f >= 2253) { const k = pop(f, 2256, 8); g.save(); g.translate(880, 800); g.scale(k, k); txt('?', 0, 0, 220, '#c0392b'); g.restore(); big(f, 2256, 'সম্পদ কি বাড়ছে? 🤔', '#2f5a43', 84); } else big(f, 2198, 'টাকা জমিয়ে রাখো…', '#2f5a43', 84);
}
function shNotAlways(f, a) {
  hostShot(f, a, hostBG, { close: true, ex: () => 'serious' });
  const k = pop(f, 2340, 6); if (k > 0) { g.save(); g.translate(540, 520); g.rotate(-0.12); const z = k * (1 + Math.max(0, 1 - (f - 2340) / 6) * 0.5); g.scale(z, z); rbox(-300, -80, 600, 160, 22, 'rgba(255,250,240,.94)', 12, '#c0392b'); txt('সবসময় নয়!', 0, 6, 100, '#c0392b'); g.restore(); }
}
function shRace(f, a) {
  insertBG('#fbf6ec', '#e8d8c0');
  rbox(110, 600, 860, 860, 30, '#fffaf0', 6); P(g, 'M180,660 L180,1380 L920,1380', null, 6);
  const k = es(f, 2400, 2490), xe = lerp(180, 900, k);
  const ys = x => 1340 - (x - 180) / 720 * 220, yp = x => 1340 - ((x - 180) / 720) ** 1.8 * 600;
  if (f >= 2502) { g.globalAlpha = 0.25 * es(f, 2502, 2530); g.beginPath(); g.moveTo(180, 1340); for (let x = 180; x <= 900; x += 20) g.lineTo(x, yp(x)); for (let x = 900; x >= 180; x -= 20) g.lineTo(x, ys(x)); g.fillStyle = '#e04a3a'; g.fill(); g.globalAlpha = 1; }
  for (const [fn, col] of [[ys, '#3a9a4a'], [yp, '#e04a3a']]) { g.beginPath(); g.moveTo(180, 1340); for (let x = 180; x <= xe; x += 10) g.lineTo(x, fn(x)); g.lineWidth = 14; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); }
  if (k > 0.95) { txt('দাম ↑', 820, yp(900) + 10, 46, '#c0392b'); txt('জমানো টাকা', 760, ys(900) + 60, 42, '#2f7a3a'); }
  txt('সময় →', 820, 1420, 36, OL);
  chip(f, 2393, 'জমানো টাকা বনাম দাম'); if (f >= 2502) big(f, 2505, 'প্রকৃত ক্রয়ক্ষমতা ↓', '#c0392b', 84); else big(f, 2440, 'দাম বাড়ে দ্রুত!', '#c0392b', 88);
}
function shRemember(f, a) {
  insertBG('#fff6e6', '#f0d0a0');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.01) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.01) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  if (card(540, 820, 800, 360, pop(f, 2625, 8))) { for (let i = 0; i < 5; i++) note(-220 + i * 12, 20 - i * 14, 0.4, '১০০', 'টাকা', NOTE, -0.05, NINK); txt('কত টাকা আছে?', 150, 10, 44, '#5a4a3a'); g.restore(); cross(330, 820, 110, pop(f, 2690, 6)); }
  if (card(540, 1250, 800, 360, pop(f, 2731, 8))) { bag(-220, 60, 0.55, 9); txt('কতটা কিনতে পারছ?', 120, 10, 42, '#2f5a43'); g.restore(); tick(330, 1210, 80, pop(f, 2819, 6)); }
  if (f < 2625) big(f, 2595, 'মনে রেখো…', '#2f5a43', 96); else if (f < 2819) big(f, 2690, 'আসল কথা নয়', '#c0392b', 88, 41); else big(f, 2820, 'সেটাই আসল! ✅', '#2f5a43', 100);
}
function shEnd(f, a) {
  blurOf(() => cityBG(f, { x: 0, y: -100, z: 1.3 }, 'eve'));
  const fade = es(f, 2999, 3050);
  holdNote(f, HOST, f > 2999 ? 'serious' : 'happy', es(f, 2856, 2880), 300, 1 - fade * 0.3, () => { g.save(); g.translate(800, 680); clock(0, 0, 110, f * (f > 2957 ? 0.4 : 0.05)); g.restore(); });
  if (f >= 2999) hmeter(380, 660, 420, lerp(1, 0.4, fade), '');
  if (f < 2957) big(f, 2878, 'সংখ্যা একই: ১০০', '#2f5a43', 88); else if (f < 2999) big(f, 2960, 'কিন্তু সময়ের সঙ্গে…', '#2f5a43', 84); else big(f, 3001, 'কেনার ক্ষমতা বদলায়!', '#c0392b', 84);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['host', 'friend1', 'seller'].forEach((k, i) => { const x = 180 + i * 360, y = 1300; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shTime, tone: 'day', shift: 0 }, { a: 149, fn: shThen, tone: 'past', shift: 0 }, { a: 280, fn: shSameNote, tone: 'day', shift: 0 }, { a: 477, fn: shPast, tone: 'past', shift: 0 },
  { a: 677, fn: shNow, tone: 'day', shift: 0 }, { a: 837, fn: shWhy, tone: 'day', shift: 0 }, { a: 892, fn: shWord, tone: 'warm', shift: 0 }, { a: 1021, fn: shPrices, tone: 'warm', shift: 0 },
  { a: 1240, fn: shTwist, tone: 'day', shift: 0 }, { a: 1303, fn: shPocket, tone: 'day', shift: 0 }, { a: 1495, fn: shStill, tone: 'warm', shift: 0 }, { a: 1706, fn: shWhyPrice, tone: 'day', shift: 0 },
  { a: 1839, fn: shReasons, tone: 'warm', shift: 0 }, { a: 2113, fn: shBigQ, tone: 'day', shift: 0 }, { a: 2195, fn: shSaving, tone: 'day', shift: 0 }, { a: 2338, fn: shNotAlways, tone: 'day', shift: 0 },
  { a: 2393, fn: shRace, tone: 'warm', shift: 0 }, { a: 2592, fn: shRemember, tone: 'warm', shift: 0 }, { a: 2851, fn: shEnd, tone: 'day', shift: 0 },
];
