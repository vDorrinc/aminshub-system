// ---------- Fuchka & Chotpoti scenes ----------
function puri(x, y, r, cracked = 0) { g.save(); g.translate(x, y); circ(g, 0, 0, r, '#e8b45a', 4); g.globalAlpha = 0.5; circ(g, -r * 0.3, -r * 0.35, r * 0.35, '#fff2c8', 0); g.globalAlpha = 1; P(g, `M${-r * 0.6},${r * 0.3} q${r * 0.3},${r * 0.2} ${r * 0.6},0`, null, 2.5, 'rgba(120,70,30,.5)'); if (cracked) { circ(g, 0, -r * 0.55, r * 0.45 * cracked, '#6a3a1e', 3, OL, r * 0.22 * cracked); } g.restore(); }
function plate(x, y, s, n = 7, f = 0) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, 260, '#dfe6ea', 6, OL, 80); circ(g, 0, -6, 220, '#eef3f6', 3, OL, 62); const pts = [[-130, -30], [-50, -46], [40, -46], [120, -30], [-90, 20], [0, 16], [90, 20]]; pts.slice(0, n).forEach(([px, py], i) => puri(px, py - 40 + Math.sin(f * 0.08 + i) * 2, 52)); g.restore(); }
function bowl(x, y, s, fill = 0, top = 0, f = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-260,-10 C-250,190 250,190 260,-10 Z', '#f2f2ee', 6); P(g, 'M-200,60 C-120,110 120,110 200,60', null, 4, '#c0392b');
  circ(g, 0, -10, 260, '#e8e8e2', 0, OL, 72);
  g.save(); g.beginPath(); g.ellipse(0, -10, 252, 66, 0, 0, 7); g.clip();
  if (fill > 0) { const lvl = lerp(56, -70, fill); g.fillStyle = '#d8a050'; g.fillRect(-260, lvl, 520, 200); for (let i = 0; i < 34 * fill; i++) circ(g, -220 + rnd(i) * 440, lvl + 14 + rnd(i + 3) * 50, 13, ['#f2d080', '#e8c070', '#c86aa0', '#f0f0e8', '#3a8a3a', '#d84a2a'][i % 6], 2); }
  if (top > 0) for (let i = 0; i < 30 * top; i++) { const px = -210 + rnd(i + 50) * 420, py = -60 + rnd(i + 60) * 60; i % 2 ? circ(g, px, py, 9, '#f8f0c8', 2) : circ(g, px, py, 11, '#f6e4a0', 2, OL, 7); }
  g.restore(); circ(g, 0, -10, 260, null, 6, OL, 72); g.restore(); }
function cart(x, y, s, label, f) { g.save(); g.translate(x, y); g.scale(s, s); box(-300, -320, 600, 300, '#d8a04a', 6); box(-300, -340, 600, 40, '#9a5a2a', 5); P(g, 'M-340,-560 L340,-560 L300,-480 L-300,-480 Z', '#e04a3a', 6); for (let k = -300; k < 300; k += 80) P(g, `M${k},-556 L${k - 6},-484`, null, 14, '#fff6e6'); P(g, 'M-290,-480 L-290,-340 M290,-480 L290,-340', null, 10); rbox(-200, -290, 400, 90, 16, '#2f5a43', 5); txt(label, 0, -245, 60, '#fbf3dc'); circ(g, -220, 20, 60, '#3a3a3a', 6); circ(g, 220, 20, 60, '#3a3a3a', 6); circ(g, -220, 20, 20, '#a8a8a8', 3); circ(g, 220, 20, 20, '#a8a8a8', 3); for (let i = 0; i < 9; i++) puri(-240 + (i % 5) * 60, -380 - Math.floor(i / 5) * 46, 26); g.restore(); }
function potato(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-60,-10 C-70,-50 -10,-60 30,-46 C80,-36 80,20 40,36 C0,50 -60,40 -60,-10 Z', '#c8955a', 4); for (const [a, b] of [[-20, -20], [20, 0], [-30, 16]]) circ(g, a, b, 4, '#8a5a2a', 0); g.restore(); }
function sack(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-80,80 C-100,0 -80,-70 -40,-90 L40,-90 C80,-70 100,0 80,80 Z', '#c9a77a', 5); P(g, 'M-44,-90 L44,-90', null, 8, '#8a6a4e'); g.restore(); }
function pot(x, y, s, col, f) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-160,-120 C-220,0 -180,140 0,150 C180,140 220,0 160,-120 Z', '#c0703a', 6); circ(g, 0, -120, 160, col, 5, OL, 36); for (let i = 0; i < 4; i++) { const t = (f * 0.02 + i / 4) % 1; g.globalAlpha = 0.5 * (1 - t); circ(g, -60 + i * 40, -140 - t * 40, 10, '#fff', 0); } g.globalAlpha = 1; g.restore(); }
function southAsia(hi) { parchment(); P(g, 'M260,520 C360,460 600,470 760,520 C860,560 900,640 880,720 C980,760 1000,860 960,940 C900,1040 820,1080 760,1200 C700,1320 640,1460 560,1520 C500,1440 440,1300 380,1200 C300,1080 200,980 180,860 C160,740 180,600 260,520 Z', '#e8d8b0', 5);
  if (hi === 'magadh') { g.globalAlpha = 0.5; circ(g, 720, 820, 110, '#e0aa3e', 0, OL, 70); g.globalAlpha = 1; circ(g, 720, 820, 110, null, 5, '#c0392b', 70); txt('মগধ', 720, 820, 52, '#a3352c'); }
  circ(g, 860, 880, 14, '#c0392b', 4); txt('বাংলা', 880, 930, 40, OL); }

function shPlate(f, a) { insertBG('#fff2d8', '#f0c890'); for (let i = 0; i < 10; i++) { g.globalAlpha = 0.14; P(g, `M540,1000 L${540 + Math.cos(i * 0.63) * 1500},${1000 + Math.sin(i * 0.63) * 1500} L${540 + Math.cos(i * 0.63 + 0.12) * 1500},${1000 + Math.sin(i * 0.63 + 0.12) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1; plate(540, 1120, 1.5 + seg(f, a, a + 118) * 0.1, 7, f); for (let i = 0; i < 6; i++) sparkle(280 + i * 100, 840 + (i % 2) * 70, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 20, 'শুরু কোথায়?', '#c0392b', 100); }
function shDrool(f, a) {
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { cart(720, 1700, 0.95, 'ফুচকা', f); drawPerson(g, CAST.fuchkawala, { x: 760, y: 1480, s: 0.7, noLegs: true, shadow: false, face: { ex: 'happy', blink: blink(f, 3) } }); cart(720, 1700, 0.95, 'ফুচকা', f);
    drawPerson(g, CAST.friend1, { x: 260, y: 1960, s: 1.1, bob: Math.sin(f * 0.1) * 3, face: { ex: f > 150 ? 'happy' : 'surprised', talk: 0, look: [6, 2], blink: blink(f, 2) } });
    if (f > 160) { const d = ((f - 160) % 40) / 40; circ(g, 290, 1960 - 1.1 * 740 + 85 + d * 60, 8, '#9fd4ea', 3, OL, 12); } });
  big(f, 119, 'ফুচকা!', '#c0392b', 130);
}
function shNames(f, a) {
  southAsia();
  [[360, 'পানিপুরি', 420, 640], [396, 'গোলগাপ্পা', 560, 760], [440, 'পুচকা', 760, 1000], [455, 'ফুচকা', 860, 1180]].forEach(([t, s, x, y]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, y); g.scale(k, k); rbox(-140, -50, 280, 100, 22, '#fffaf0', 5); txt(s, 0, 4, 52, '#a3352c'); g.restore(); } });
  plate(540, 1580, 0.45, 7, f);
}
function shAskQ(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { hand: true, ex: () => 'surprised' }); big(f, 518, 'জন্ম কোথায়?', '#c0392b', 100); }
function shSearch(f, a) {
  if (f < 754) { southAsia(); const k = seg(f, a, 754), x = 300 + Math.sin(k * 6) * 260 + k * 200, y = 700 + k * 600; circ(g, x, y, 110, 'rgba(255,255,255,.25)', 10, '#3a2c26'); P(g, `M${x + 78},${y + 78} L${x + 170},${y + 170}`, null, 26); chip(f, 595, 'দক্ষিণ এশিয়া'); }
  else { insertBG('#f6ecd8', '#d8c0a0'); for (let i = 0; i < 5; i++) { const k = pop(f, 756 + i * 8, 8); if (k > 0) { g.save(); g.translate(260 + (i % 3) * 280, 800 + Math.floor(i / 3) * 360); g.rotate((i - 2) * 0.1); g.scale(k, k); P(g, 'M-110,-140 L110,-140 L110,140 L-110,140 Z', '#f6e6c0', 5); circ(g, -110, 0, 18, '#c9a57a', 4, OL, 150); circ(g, 110, 0, 18, '#c9a57a', 4, OL, 150); for (let j = 0; j < 6; j++) P(g, `M-80,${-100 + j * 40} L80,${-100 + j * 40}`, null, 3, 'rgba(60,40,30,.35)'); g.restore(); } } big(f, 760, 'নানা গল্প', '#2f5a43', 96); }
}
function shMagadh(f, a) { southAsia(f > 862 ? 'magadh' : null); chip(f, 840, 'গল্প ১ • কেউ বলেন'); big(f, 900, 'পূর্বসূরি?', '#a3352c', 96); }
function shStorybook(f, a) {
  insertBG('#f4e8d0', '#c8a880');
  box(90, 480, 900, 1100, '#7a3a2e', 8); box(120, 510, 840, 1040, '#f8eed8', 4);
  g.save(); g.beginPath(); g.rect(120, 510, 840, 1040); g.clip();
  g.fillStyle = '#f2dcb8'; g.fillRect(120, 510, 840, 1040); g.fillStyle = '#c9a57a'; g.fillRect(120, 1250, 840, 300);
  box(560, 1180, 260, 120, '#8a5a3a', 5); for (let i = 0; i < 3; i++) { const t = (f * 0.02 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - t); circ(g, 640 + i * 40, 1160 - t * 140, 18 + t * 20, '#fff', 0); } g.globalAlpha = 1;
  circ(g, 690, 1180, 90, '#3a3a3a', 5, OL, 24);
  drawPerson(g, CAST.cook, { x: 380, y: 1640, s: 0.85, handR: [210, 260 + Math.sin(f * 0.3) * 20], face: { ex: 'happy', look: [6, 4], blink: blink(f, 4) } });
  for (let i = 0; i < 5; i++) puri(620 + (i % 3) * 50, 1150 - Math.floor(i / 3) * 40 - Math.abs(Math.sin(f * 0.2 + i)) * 20, 22);
  g.restore();
  chip(f, 966, 'জনপ্রিয় গল্প • মহাভারত'); big(f, 1040, 'দ্রৌপদীর পানিপুরি?', '#a3352c', 80);
}
function shNoProof(f, a) {
  hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { close: true, ex: () => 'serious', lid: 0.25 });
  const k = pop(f, 1240, 6); if (k > 0) { g.save(); g.translate(540, 520); g.rotate(-0.15); g.scale(k * (1 + Math.max(0, 1 - (f - 1240) / 6) * 0.5), k * (1 + Math.max(0, 1 - (f - 1240) / 6) * 0.5)); rbox(-280, -80, 560, 160, 22, 'rgba(255,250,240,.92)', 12, '#c0392b'); txt('প্রমাণ নেই', 0, 6, 100, '#c0392b'); g.restore(); }
}
function shPotato(f, a) {
  L({ x: 0, y: 0, z: 1 }, 1, () => { g.fillStyle = grad(0, 0, 0, 1100, ['#c8dce8', '#f4ead8']); g.fillRect(-300, -300, 1700, 2600); water(1100, f, '#88b4c8'); ship(lerp(1400, 640, es(f, a, a + 60)), 1180, 0.85, f);
    g.fillStyle = '#d8c49a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
    for (let i = 0; i < 3; i++) sack(160 + i * 170, 1480, 0.9);
    for (let i = 0; i < 7; i++) { const k = pop(f, 1395 + i * 6, 8); if (k > 0) potato(130 + (i % 4) * 120 + Math.floor(i / 4) * 60, 1640 + Math.floor(i / 4) * 80, k); } });
  chip(f, 1350, 'ইউরোপীয় বণিক'); big(f, 1470, 'আলু এল বহু পরে 🥔', '#a3352c', 80);
}
function shUnknown(f, a) { insertBG('#fff2d8', '#f0c890'); puri(540, 1060, 220); txt('?', 540, 1060, 260, '#7a4a1e', 'center', '800', '"Baloo Da 2"'); big(f, 1530, 'জন্মস্থান: অজানা', '#c0392b', 96); }
function shSpread(f, a) {
  southAsia();
  const pts = [[420, 640, '#3aa05a'], [380, 1000, '#e08a3a'], [560, 1300, '#d8b040'], [860, 880, '#a0522d'], [700, 820, '#c04060']];
  pts.forEach(([x, y, c], i) => { const k = es(f, 1630 + i * 20, 1680 + i * 20); P(g, `M640,900 L${lerp(640, x, k)},${lerp(900, y, k)}`, null, 6, '#8a6a4e'); if (k > 0.95) { circ(g, x, y, 34 + Math.sin(f * 0.2 + i) * 3, c, 5); } });
  big(f, 1745, 'অঞ্চল বদলায়, স্বাদ বদলায়', '#2f5a43', 66);
}
function shBangla(f, a) {
  if (f >= 1966) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { hand: true, ex: () => 'happy' }); big(f, 1975, 'বিশেষত্ব কী?', '#2f5a43', 96); return; }
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.fuchkawala, { x: 540, y: 1480, s: 0.8, noLegs: true, shadow: false, handR: [150, 280 + Math.sin(f * 0.3) * 20], face: { ex: 'happy', blink: blink(f, 3) } }); cart(540, 1760, 1.05, 'ফুচকা • পুচকা', f); });
  big(f, 1880, 'ফুচকা / পুচকা', '#a3352c', 100);
}
function shBuild(f, a) {
  insertBG('#fff2d8', '#f0c890');
  const crack = es(f, 2034, 2046); puri(540, 1100, 260, crack);
  const items = [[2085, '#f2d080', 'আলু'], [2105, '#e8c070', 'ছোলা'], [2125, '#c86aa0', 'পেঁয়াজ'], [2145, '#3a9a3a', 'কাঁচামরিচ'], [2170, '#c0582a', 'মসলা']];
  items.forEach(([t, c, s], i) => { const k = seg(f, t, t + 12); if (k > 0) { const y = lerp(300, 950, k * k); for (let j = 0; j < 4; j++) circ(g, 500 + j * 26 - 40 + (i % 2) * 10, Math.min(y + j * 8, 960), 16, c, 3); } const p = pop(f, t, 6); if (p > 0 && f < t + 26) { g.save(); g.translate(260 + (i % 3) * 280, 520 + Math.floor(i / 3) * 110); g.scale(p, p); rbox(-110, -40, 220, 80, 18, '#fffaf0', 4); txt(s, 0, 4, 44, OL); g.restore(); } });
  if (f >= 2190) { const k = es(f, 2190, 2220); P(g, `M760,${640} L${lerp(760, 600, k)},${lerp(640, 960, k)}`, null, 26, '#7a4a1e'); P(g, `M760,640 L${lerp(760, 600, k)},${lerp(640, 960, k)}`, null, 16, '#a86a2a'); pot(820, 560, 0.6, '#8a5a2a', f); }
  big(f, 2193, 'টক তেঁতুলের পানি!', '#7a4a1e', 84);
}
function shMint(f, a) {
  if (f < 2443) { insertBG('#f0f8ec', '#b8d8b0'); pot(540, 1150, 1.4, '#5aaa5a', f); for (let i = 0; i < 6; i++) { g.save(); g.translate(300 + i * 90, 820 + Math.sin(f * 0.05 + i) * 20); g.rotate(i); P(g, 'M0,0 C20,-30 50,-30 60,0 C50,20 20,20 0,0 Z', '#3a9a3a', 3); g.restore(); } chip(f, 2264, 'উত্তর ভারত'); big(f, 2330, 'পুদিনার ঝাল পানি', '#2f7a3a', 84); return; }
  insertBG('#fff6e4', '#e8c8a4'); pot(300, 1150, 0.9, '#8a5a2a', f); pot(780, 1150, 0.9, '#5aaa5a', f); txt('তেঁতুল', 300, 1400, 52, OL); txt('পুদিনা', 780, 1400, 52, OL); P(g, 'M540,820 L540,1450', null, 6, 'rgba(60,44,38,.4)');
  big(f, 2491, 'একই খাবার, স্বাদ আলাদা!', '#a3352c', 70);
}
function shChotCart(f, a) {
  if (f < 2622) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { hand: true, ex: () => 'happy' }); big(f, 2566, 'চটপটি', '#a3352c', 120); return; }
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.fuchkawala, { x: 540, y: 1480, s: 0.8, noLegs: true, shadow: false, handR: [150, 280 + Math.sin(f * 0.3) * 20], face: { ex: 'happy', blink: blink(f, 3) } }); cart(540, 1760, 1.05, 'চটপটি', f); bowl(540, 1330, 0.35, 0.8, 0.6, f); });
  chip(f, 2630, 'উৎপত্তি অজানা'); big(f, 2750, 'শহুরে স্ট্রিট ফুড', '#2f5a43', 86);
}
function shBowl(f, a) {
  insertBG('#fff2d8', '#f0c890');
  const items = [[2880, 'মটর'], [2925, 'আলু'], [2945, 'পেঁয়াজ'], [2965, 'কাঁচামরিচ'], [2995, 'ধনেপাতা'], [3020, 'মসলা'], [3045, 'তেঁতুল']];
  const fill = es(f, 2880, 3070), top = es(f, 3092, 3160);
  bowl(540, 1180, 1.6, fill, top, f);
  items.forEach(([t, s], i) => { const p = pop(f, t, 6); if (p > 0 && f < t + 26) { g.save(); g.translate(260 + (i % 3) * 280, 560 + Math.floor(i / 3) * 110); g.scale(p, p); rbox(-110, -40, 220, 80, 18, '#fffaf0', 4); txt(s, 0, 4, 44, OL); g.restore(); } });
  if (f >= 3131) for (let i = 0; i < 6; i++) { const k = seg(f, 3131 + i * 3, 3145 + i * 3); if (k > 0 && k < 1) puri(380 + i * 60, lerp(500, 1120, k * k), 26, 1); }
  if (f >= 3092 && f < 3131) big(f, 3092, 'ডিম কুচি 🥚', '#a3352c', 84, 39);
  if (f >= 3131 && f < 3173) big(f, 3131, 'ভাঙা ফুচকা!', '#a3352c', 84, 42);
  if (f >= 3173) { for (let i = 0; i < 8; i++) sparkle(240 + i * 85, 900 + (i % 2) * 80, 24 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 3175, 'অসাধারণ স্বাদ ✨', '#a3352c', 92); }
}
function shPals(f, a) {
  if (f < 3457) { insertBG('#fff2d8', '#f0c890'); plate(330, 1150, 0.75, 7, f); bowl(760, 1160, 0.85, 1, 1, f); P(g, `M420,${1350 + Math.sin(f * 0.1) * 6} C500,1440 600,1440 680,1350`, null, 8, '#c0392b'); big(f, 3360, 'সঙ্গী 🤝', '#a3352c', 110); return; }
  const place = f < 3500 ? 0 : f < 3530 ? 1 : 2;
  L({ x: 0, y: -150, z: 1 }, 1, () => {
    if (place === 0) { cityBG(f, { x: 0, y: 0, z: 1 }); box(160, 700, 760, 600, '#f2e2c8', 5); box(260, 640, 560, 90, '#2f5a43', 5); txt('স্কুল', 540, 685, 54, '#fbf3dc'); box(420, 1000, 240, 300, '#8a6a4e', 5); }
    else if (place === 1) { g.fillStyle = grad(0, 0, 0, 1300, ['#bfe0f0', '#f4fae8']); g.fillRect(-300, -300, 1700, 2600); g.fillStyle = '#a8d48a'; g.fillRect(-300, 1350, 1700, 1000); for (let i = 0; i < 4; i++) { P(g, `M${100 + i * 280},1350 L${100 + i * 280},1100`, null, 24, '#7a5236'); circ(g, 100 + i * 280, 1040, 120, '#7fb060', 4); } }
    else cityBG(f, { x: 0, y: 0, z: 1 }, 'eve');
    drawPerson(g, place === 0 ? CAST.student : CAST.friend1, { x: 280, y: 1950, s: 1.0, handR: [120, 300], face: { ex: 'happy', blink: blink(f, 2) } });
    drawPerson(g, CAST.girl2, { x: 800, y: 1950, s: 0.95, handL: [-120, 300], face: { ex: 'happy', blink: blink(f, 5) } });
    plate(400, 1950 - 740 + 300, 0.3, 5, f); bowl(690, 1950 - 740 * 0.95 + 300 * 0.95, 0.25, 1, 1, f);
  });
  chip(f, 3457, ['স্কুল-কলেজের সামনে', 'পার্কে', 'রাস্তার মোড়ে'][place]);
}
function shAdda(f, a) {
  if (f < 3720) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { ex: () => 'happy' }); big(f, 3650, 'শুধু খাবার নয়', '#2f5a43', 96); return; }
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { cart(540, 1600, 0.8, 'ফুচকা', f);
    [[CAST.friend1, 200, 0], [CAST.girl2, 470, 1], [CAST.student, 700, 2], [HOST, 900, 3]].forEach(([c, x, i]) => drawPerson(g, c, { x, y: 1980, s: i === 2 ? 0.75 : 0.9, bob: -Math.abs(Math.sin(f * 0.35 + i)) * 6, tilt: Math.sin(f * 0.3 + i) * 0.04, face: { ex: 'happy', blink: blink(f, i + 2) } })); });
  big(f, 3725, 'আড্ডা • ঘোরাঘুরি • স্মৃতি', '#a3352c', 66);
}
function shCulture(f, a) {
  if (f < 3950) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }, 'eve'), { close: true, ex: () => 'calm' }); return; }
  insertBG('#fff2d8', '#f0c890'); for (let i = 0; i < 12; i++) { g.globalAlpha = 0.16; P(g, `M540,1060 L${540 + Math.cos(i * 0.52 + f * 0.004) * 1500},${1060 + Math.sin(i * 0.52 + f * 0.004) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.004) * 1500},${1060 + Math.sin(i * 0.52 + 0.1 + f * 0.004) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  puri(540, 1060, 140 + es(f, 3950, 4100) * 80); big(f, 3990, 'ছোট্ট পুরি, বড় গল্প', '#a3352c', 88);
}
function shPoll(f, a) {
  cityBG(f, { x: 0, y: -150, z: 1 }, 'eve');
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.friend1, { x: 260, y: 2000, s: 1.0, face: { ex: 'happy', look: [6, -4], blink: blink(f, 2) } }); drawPerson(g, HOST, { x: 800, y: 2000, s: 1.0, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), look: [-4, -4], blink: blink(f, 9) } }); });
  [[4158, 'ফুচকা', 300, 0], [4180, 'চটপটি', 780, 1]].forEach(([t, s, x, i]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, 760); g.scale(k, k); rbox(-200, -170, 400, 340, 30, '#fffaf0', 6); if (i === 0) plate(0, -30, 0.45, 7, f); else bowl(0, -10, 0.5, 1, 1, f); txt(s, 0, 120, 60, '#a3352c'); g.restore(); } });
  if (f >= 4170 && f < 4210) txt('বনাম', 540, 760, 56, OL);
  big(f, 4209, '💬 কমেন্টে জানাও', '#2f5a43', 76);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['host', 'friend1', 'fuchkawala', 'student', 'girl2', 'cook'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shPlate, tone: 'warm', shift: 0 }, { a: 119, fn: shDrool, tone: 'day', shift: 0 }, { a: 226, fn: shNames, tone: 'warm', shift: 0 }, { a: 475, fn: shAskQ, tone: 'day', shift: 0 },
  { a: 589, fn: shSearch, tone: 'warm', shift: 0 }, { a: 840, fn: shMagadh, tone: 'past', shift: 0 }, { a: 966, fn: shStorybook, tone: 'past', shift: 0 }, { a: 1178, fn: shNoProof, tone: 'day', shift: 0 },
  { a: 1329, fn: shPotato, tone: 'past', shift: 0 }, { a: 1502, fn: shUnknown, tone: 'warm', shift: 0 }, { a: 1624, fn: shSpread, tone: 'warm', shift: 0 }, { a: 1852, fn: shBangla, tone: 'day', shift: 0 },
  { a: 2034, fn: shBuild, tone: 'warm', shift: 0 }, { a: 2264, fn: shMint, tone: 'warm', shift: 0 }, { a: 2566, fn: shChotCart, tone: 'day', shift: 0 }, { a: 2880, fn: shBowl, tone: 'warm', shift: 0 },
  { a: 3314, fn: shPals, tone: 'day', shift: 0 }, { a: 3635, fn: shAdda, tone: 'day', shift: 0 }, { a: 3878, fn: shCulture, tone: 'warm', shift: 0 }, { a: 4127, fn: shPoll, tone: 'day', shift: 0 },
];
