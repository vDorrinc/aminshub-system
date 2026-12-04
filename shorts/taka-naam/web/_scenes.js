// ---------- Taka scenes ----------
function note(x, y, s, val, word, col = '#8fc49a', rot = 0, ink = '#1f3a2c') {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rbox(-300, -140, 600, 280, 18, col, 6);
  rbox(-280, -120, 560, 240, 12, null, 3, 'rgba(40,60,40,.45)');
  for (let i = 0; i < 5; i++) P(g, `M-260,${-80 + i * 40} q60,-16 120,0 q60,16 120,0`, null, 2, 'rgba(40,60,40,.18)');
  circ(g, 160, 0, 86, 'rgba(255,255,255,.4)', 3, 'rgba(40,60,40,.45)');
  txt(val, -150, -46, 76, ink); txt(word, -150, 56, 60, ink); txt(val, 160, 4, 52, ink);
  g.restore();
}
function coin(x, y, r, spin = 0, glow = 0) {
  g.save(); g.translate(x, y);
  if (glow > 0) { g.globalAlpha = glow * 0.45; circ(g, 0, 0, r * 1.7, '#fff6c8', 0); g.globalAlpha = 1; }
  g.scale(Math.max(0.08, Math.abs(Math.cos(spin))), 1);
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#d6dbe0'); gr.addColorStop(1, '#a0a8b0');
  circ(g, 0, 0, r, gr, 6); circ(g, 0, 0, r * 0.8, null, 3, '#7a828a');
  for (let i = 0; i < 4; i++) P(g, `M${-r * 0.5},${-r * 0.36 + i * r * 0.24} q${r * 0.25},${-r * 0.12} ${r * 0.5},0 q${r * 0.25},${r * 0.12} ${r * 0.5},0`, null, Math.max(2, r * 0.05), '#6a727a');
  for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8; circ(g, Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9, r * 0.03, '#7a828a', 0); }
  g.restore();
}
function southAsia() { parchment(); P(g, 'M260,520 C360,460 600,470 760,520 C860,560 900,640 880,720 C980,760 1000,860 960,940 C900,1040 820,1080 760,1200 C700,1320 640,1460 560,1520 C500,1440 440,1300 380,1200 C300,1080 200,980 180,860 C160,740 180,600 260,520 Z', '#e8d8b0', 5); }
function bdFlag(x, y, s, f) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,0 L0,-620', null, 12, '#6a5a4a'); g.translate(6, -600);
  let d = 'M0,0'; for (let i = 0; i <= 10; i++) d += ` L${i * 40},${Math.sin(f * 0.12 + i * 0.6) * 10 * i / 10}`; for (let i = 10; i >= 0; i--) d += ` L${i * 40},${240 + Math.sin(f * 0.12 + i * 0.6 + 0.4) * 10 * i / 10}`; d += ' Z';
  P(g, d, '#006a4e', 5); circ(g, 180, 120 + Math.sin(f * 0.12 + 2.7) * 4, 80, '#f42a41', 0); g.restore(); }
function bazaarBG(f) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#f6d8a8', '#fbe8c8', '#fff4e0']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 4; i++) { const x = -60 + i * 300; box(x, 820, 260, 560, ['#e8c89a', '#d8b088', '#ecd2a6', '#d8b896'][i], 5); P(g, `M${x - 20},820 L${x + 280},820 L${x + 250},740 L${x + 10},740 Z`, ['#c0503a', '#2f8a5a', '#d8a04a', '#3a6a9a'][i], 5); }
  g.fillStyle = '#d8c49a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  for (let i = 0; i < 6; i++) { box(80 + i * 160, 1300, 120, 80, '#c9a77a', 4); for (let k = 0; k < 4; k++) circ(g, 100 + i * 160 + k * 26, 1296, 14, ['#e04a3a', '#f2b03a', '#6f9a52', '#c86aa0'][(i + k) % 4], 2); }
}

function holdNote(f, who, ex, up, x0, word, extra) {
  const S = 1.6, y0 = 2100, top = y0 - 740 * S;
  drawPerson(g, who, { x: x0, y: y0, s: S, shadow: false, bob: Math.sin(f * 0.08) * 2, handR: mix2([132, 440], [230, 230], up), face: { ex, talk: who === HOST ? talk(f) : 0, look: [6, -2], blink: blink(f, who === HOST ? 9 : 2) } });
  if (extra) extra();
  if (up > 0) note(lerp(x0 + 132 * S, x0 + 230 * S + 150, up), lerp(top + 470 * S, top + 200 * S, up), lerp(0.25, 0.6, up), '৫০০', word, '#8fc49a', -0.08 + Math.sin(f * 0.06) * 0.03);
}
function shPocket(f, a) {
  blurOf(() => cityBG(f, { x: 0, y: -100, z: 1.3 }));
  const fl = f > 120 && f < 150 ? (Math.floor(f / 3) % 2) : f >= 150 ? 1 : 0;
  holdNote(f, CAST.friend1, f > 120 ? 'surprised' : 'happy', es(f, 30, 60), 300, fl ? '???' : 'টাকা');
  big(f, 8, 'একবার ভাবো তো!', '#2f5a43', 92, 40); big(f, 150, 'নাম যদি টাকা না হতো?', '#c0392b', 76);
}
function shKnow(f, a) {
  hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: f => f < 270 ? 'sly' : 'happy', push: [270, 410] });
  big(f, 232, 'জানো কি?', '#2f5a43', 110, 50); big(f, 330, 'কয়েকশ বছরের ইতিহাস!', '#c0392b', 80);
}
function shMap(f, a) {
  southAsia();
  const bx = 860, by = 900;
  circ(g, bx, by, 16, '#c0392b', 4); txt('বাংলাদেশ', bx - 10, by + 56, 40, OL);
  if (f >= 466 && f < 515) { const k = pop(f, 466, 6); g.save(); g.translate(bx, by); g.scale(k, k); P(g, 'M-60,-60 L60,60 M60,-60 L-60,60', null, 16, '#c0392b'); g.restore(); chip(f, 440, 'আজকের বাংলাদেশ থেকে নয়'); }
  if (f >= 515) { g.globalAlpha = 0.25 + 0.15 * Math.sin(f * 0.2); P(g, 'M260,520 C360,460 600,470 760,520 C860,560 900,640 880,720 C980,760 1000,860 960,940 C900,1040 820,1080 760,1200 C700,1320 640,1460 560,1520 C500,1440 440,1300 380,1200 C300,1080 200,980 180,860 C160,740 180,600 260,520 Z', '#e0aa3e', 0); g.globalAlpha = 1; chip(f, 515, 'মধ্যযুগের ভারতীয় উপমহাদেশ'); }
  if (f < a + 18) { g.globalAlpha = 1 - (f - a) / 18; for (let i = 0; i < 14; i++) { const y = rnd(i) * H; box(-100, y, W + 200, 6 + rnd(i + 2) * 10, '#fffaf0', 0); } g.globalAlpha = 1; }
}
function shTanka(f, a) {
  bazaarBG(f);
  const k = es(f, 640, 690);
  drawPerson(g, CAST.seller, { x: 780, y: 1990, s: 1.0, flip: true, handR: mix2([132, 440], [200, 330], k), face: { ex: k > 0.9 ? 'happy' : 'calm', look: [-6, 2], blink: blink(f, 3) } });
  drawPerson(g, CAST.vill1, { x: 300, y: 1990, s: 1.0, handR: mix2([132, 440], [220, 320], es(f, 615, 640)), face: { ex: 'happy', look: [6, 2], blink: blink(f, 5) } });
  const cx = lerp(300 + 220, 780 - 200, k), cy = 1990 - 740 + 320 - Math.sin(k * Math.PI) * 120;
  coin(cx, cy, 34, f * 0.3, 0.6);
  big(f, 630, 'টঙ্কা / টঙ্ক', '#2f5a43', 100);
}
function shSilver(f, a) {
  insertBG('#eef2f6', '#b8c4d0');
  if (f < 872) {
    const k = pop(f, 756, 8); if (k > 0) { note(540, 1000 + Math.sin(f * 0.08) * 14, 1.1 * k, '?', 'কাগজ', '#e8dcc0', -0.05, '#6a5a4a'); }
    if (f >= 811) { const c = pop(f, 811, 6); g.save(); g.translate(540, 1000); g.scale(c, c); P(g, 'M-260,-200 L260,200 M260,-200 L-260,200', null, 30, '#c0392b'); g.restore(); big(f, 811, 'কাগজের নোট নয় ❌', '#c0392b', 84); }
    else big(f, 753, 'মজার ব্যাপার!', '#2f5a43', 96);
  } else {
    for (let i = 0; i < 12; i++) { g.globalAlpha = 0.18; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.005) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.005) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.005) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.005) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
    const k = es(f, 872, 900); coin(540, lerp(1700, 1000, k), 230, (1 - k) * 12 + Math.sin(f * 0.05) * 0.4, k);
    for (let i = 0; i < 6; i++) sparkle(300 + i * 95, 760 + (i % 2) * 480, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)) * k);
    big(f, 880, 'রুপার আসল মুদ্রা!', '#5a6a7a', 92);
  }
}
function shTwist(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, ex: () => 'surprised', push: [950, 990] }); big(f, 952, 'আসল চমক! ⚡', '#c0392b', 104); }
function shYears(f, a) {
  parchment();
  const flips = Math.min(6, Math.floor((f - a) / 6));
  for (let i = 0; i < 3; i++) rbox(260 + i * 8, 640 + i * 8, 560, 640, 20, '#fbf3dc', 5);
  rbox(276, 656, 560, 640, 20, '#fffaf0', 5); box(276, 656, 560, 130, '#a3352c', 5);
  txt('সাল', 556, 722, 56, '#fff6e6');
  const yr = f < 1050 ? '১৩৪৬' : '১৩৪৭'; txt(f - a < 36 ? ['১২০০', '১২৫০', '১৩০০', '১৩২০', '১৩৪০', '১৩৪৬'][flips] : yr, 556, 1010, 150, OL);
  if (f - a < 36 && (f - a) % 6 < 3) { g.globalAlpha = 0.5; P(g, 'M276,786 L836,786 L760,1100 L276,1296 Z', '#f0e4c8', 0); g.globalAlpha = 1; }
  big(f, 1040, '১৩৪৬ – ১৩৪৭', '#a3352c', 100);
}
function shMint(f, a) {
  g.fillStyle = grad(0, 0, 0, 1900, ['#5a4232', '#8a6a4e', '#c8a27a']); g.fillRect(-300, -300, 1700, 2600);
  g.globalAlpha = 0.35; circ(g, 540, 1100, 520, '#ffcf7a', 0); g.globalAlpha = 1;
  box(330, 1180, 420, 300, '#5a5650', 6); box(300, 1150, 480, 60, '#7a7670', 6); box(470, 1110, 140, 46, '#9a9690', 5);
  const ph = ((f - a) % 28) / 28, ang = ph < 0.75 ? lerp(-1.1, 0, ease(ph / 0.75) ** 2) : lerp(0, -1.1, (ph - 0.75) / 0.25);
  g.save(); g.translate(880, 820); g.rotate(ang); P(g, 'M0,0 L-300,250', null, 30, '#3a2c26'); P(g, 'M0,0 L-300,250', null, 20, '#9a6a3e'); g.translate(-320, 268); g.rotate(-0.7); box(-90, -50, 180, 100, '#6a6e72', 6); g.restore();
  const hits = Math.floor((f - a) / 28);
  if (ph > 0.74 && ph < 0.86) { for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; P(g, `M${540 + Math.cos(an) * 90},${1110 + Math.sin(an) * 50} L${540 + Math.cos(an) * 160},${1110 + Math.sin(an) * 90}`, null, 6, '#ffe9a0'); } }
  for (let i = 0; i < Math.min(8, hits + 1); i++) { const t = clamp((f - a - i * 28 - 21) / 14, 0, 1); if (t > 0) coin(lerp(540, 220 + (i % 4) * 70, t), lerp(1100, 1420 + Math.floor(i / 4) * 30, t) - Math.sin(t * Math.PI) * 160, 40, t * 6, 0.3); }
  chip(f, 1100, 'সোনারগাঁও, বাংলা'); big(f, 1150, 'রুপার টঙ্কা', '#5a6a7a', 88);
}
function shCapital(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#a8d0ec', '#e8f2f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.fillStyle = '#a8c890'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  const rise = es(f, a, a + 30);
  g.save(); g.translate(0, (1 - rise) * 120);
  box(120, 900, 840, 480, '#f2e2c8', 6); for (let i = 0; i < 6; i++) box(150 + i * 140, 860, 80, 60, '#f2e2c8', 5);
  P(g, 'M380,900 C380,680 700,680 700,900 Z', '#e8d0a8', 6); P(g, 'M540,690 L540,630', null, 8); circ(g, 540, 620, 14, '#e0aa3e', 4);
  P(g, 'M440,1380 L440,1130 C440,1040 640,1040 640,1130 L640,1380 Z', '#8a5a3a', 6);
  rbox(330, 960, 420, 90, 14, '#2f5a43', 5); txt('সোনারগাঁও', 540, 1008, 58, '#fbf3dc');
  for (const x of [170, 910]) { P(g, `M${x},860 L${x},640`, null, 8, '#6a5a4a'); P(g, `M${x + 4},650 L${x + 100 + Math.sin(f * 0.15 + x) * 10},680 L${x + 4},710 Z`, '#c0392b', 4); }
  g.restore();
  drawPerson(g, CAST.subahdar, { x: 540, y: 1960, s: 0.9, face: { ex: 'happy', blink: blink(f, 6) } });
  chip(f, 1214, 'স্বাধীন রাজ্যের রাজধানী'); big(f, 1240, 'রাজধানী 👑', '#a3352c', 96);
}
function shLink(f, a) {
  insertBG('#fff2d8', '#f0c890');
  coin(270, 1000, 130, Math.sin(f * 0.04) * 0.3, 0.5); txt('১৩৪৬', 270, 1190, 52, OL);
  note(780, 1000, 0.6, '৫০০', 'টাকা'); txt('আজ', 780, 1150, 52, OL);
  const k = es(f, 1345, 1400); g.save(); g.setLineDash([24, 18]); g.lineDashOffset = -f * 3; P(g, `M410,1000 L${lerp(410, 590, k)},1000`, null, 10, '#c0392b'); g.restore();
  if (k > 0.9) for (let i = 0; i < 5; i++) sparkle(450 + i * 30, 940 - (i % 2) * 40, 18 * (0.6 + 0.4 * Math.sin(f * 0.4 + i)));
  chip(f, 1315, 'অর্থাৎ'); big(f, 1420, 'আমাদেরই বাংলা!', '#2f5a43', 86);
}
function shHow(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: () => 'worried' }); big(f, 1518, 'টঙ্কা → টাকা?', '#c0392b', 104); }
function shMorph(f, a) {
  bazaarBG(f);
  drawPerson(g, CAST.vill2, { x: 290, y: 1990, s: 1.0, handR: [200, 330 + Math.sin(f * 0.2) * 20], face: { ex: 'happy', talk: talk(f), look: [6, 0], blink: blink(f, 2) } });
  drawPerson(g, CAST.woman, { x: 800, y: 1990, s: 0.95, flip: true, face: { ex: 'happy', look: [-6, 0], blink: blink(f, 7) } });
  rbox(250, 640, 580, 220, 40, '#fffaf0', 6); P(g, 'M380,856 L330,950 L460,856', '#fffaf0', 6); box(384, 850, 72, 12, '#fffaf0', 0);
  const m = es(f, 1660, 1710);
  g.globalAlpha = 1 - m; txt('টঙ্কা', 540, 752, 110, '#5a6a7a'); g.globalAlpha = m; txt('টাকা', 540, 752, 110, '#c0392b'); g.globalAlpha = 1;
  chip(f, 1600, 'মুখের ভাষায় বদল');
}
function shMeaning(f, a) {
  insertBG('#fff2d8', '#f0c890');
  [[1745, 260, 960, 'c'], [1765, 540, 900, 'n'], [1785, 820, 960, 'b']].forEach(([t, x, y, kind]) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(x, y + Math.sin(f * 0.07 + x) * 8); g.scale(k, k);
    if (kind === 'c') coin(0, 0, 100, Math.sin(f * 0.05) * 0.4); else if (kind === 'n') note(0, 0, 0.42, '৫০০', 'টাকা', '#8fc49a', 0.1);
    else { P(g, 'M-90,110 C-130,20 -90,-50 -40,-70 L40,-70 C90,-50 130,20 90,110 Z', '#c9a77a', 5); P(g, 'M-44,-70 L44,-70', null, 10, '#8a6a4e'); txt('৳', 0, 30, 90, '#5a3a22'); }
    g.restore(); });
  ['টাকা-পয়সা', 'টাকা জমানো', 'অনেক টাকা!'].forEach((s, i) => { const k = pop(f, 1810 + i * 14, 8); if (k > 0) { g.save(); g.translate(540, 1200 + i * 0); g.translate((i - 1) * 300, 0); g.scale(k, k); rbox(-140, -40, 280, 80, 20, '#fffaf0', 4); txt(s, 0, 4, 40, '#a3352c'); g.restore(); } });
  big(f, 1740, 'শুধু মুদ্রা নয়', '#2f5a43', 92, 60); big(f, 1840, 'যেকোনো অর্থ = টাকা', '#c0392b', 84);
}
function shNotEnd(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { hand: true, ex: () => 'happy' }); big(f, 1905, 'গল্প এখনো বাকি!', '#c0392b', 96); }
function shSeventyTwo(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#9fd0ea', '#e8f4f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.fillStyle = '#a8d48a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  if (f < 2039) { bdFlag(380, 1380 - es(f, a, a + 50) * 0 , 1.3, f); g.save(); g.translate(0, 0); g.restore(); chip(f, 1972, '১৯৭১ • স্বাধীনতা'); big(f, 1990, 'স্বাধীন বাংলাদেশ', '#006a4e', 90); return; }
  bdFlag(140, 1380, 0.8, f);
  const out = es(f, 2090, 2130), inn = es(f, 2120, 2165);
  if (out < 1) note(lerp(600, 1500, out), 980, 0.75, '১', 'রুপি', '#c8c0d8', lerp(0.05, 0.4, out), '#4a3a5a');
  if (inn > 0) note(lerp(-400, 600, inn), 1000, 0.8, '১', 'টাকা', '#8fc49a', lerp(-0.4, -0.04, inn));
  chip(f, 2060, 'পাকিস্তানি রুপি → নিজস্ব মুদ্রা'); big(f, 2045, '১৯৭২', '#a3352c', 120);
}
function shTakaName(f, a) {
  insertBG('#fff6dc', '#f0c890');
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.2; P(g, `M540,1000 L${540 + Math.cos(i * 0.52 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + f * 0.01) * 1500} L${540 + Math.cos(i * 0.52 + 0.1 + f * 0.01) * 1500},${1000 + Math.sin(i * 0.52 + 0.1 + f * 0.01) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1;
  note(540, 1000, 1.25 + es(f, a, 2262) * 0.15, '১', 'টাকা', '#8fc49a', -0.04);
  if (f >= 2238) { for (let i = 0; i < 10; i++) sparkle(200 + i * 75, 700 + (i % 2) * 600, 28 * (0.6 + 0.4 * Math.sin(f * 0.5 + i))); big(f, 2238, 'টাকা!', '#c0392b', 150); }
  else big(f, 2195, 'নাম রাখা হয়…', '#2f5a43', 88);
  if (f >= 2238 && f < 2244) { g.globalAlpha = 0.5 * (1 - (f - 2238) / 6); g.fillStyle = '#fff'; g.fillRect(-200, -200, W + 400, H + 400); g.globalAlpha = 1; }
}
function shThink(f, a) { hostShot(f, a, () => cityBG(f, { x: 0, y: -100, z: 1.4 }), { close: true, ex: () => 'surprised' }); big(f, 2264, 'ভাবতে পারো? 🤯', '#c0392b', 100); }
function shRoots(f, a) {
  g.fillStyle = grad(0, 0, 0, 1100, ['#bfe0f0', '#f4fae8']); g.fillRect(-300, -300, 1700, 1500);
  g.fillStyle = '#b08a62'; g.fillRect(-300, 1100, 1700, 1300); P(g, 'M-300,1100 L1400,1100', null, 6);
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.25; P(g, `M-300,${1200 + i * 70} L1400,${1200 + i * 70}`, null, 3, '#7a5a3a'); } g.globalAlpha = 1;
  const r = es(f, 2296, 2370);
  [[-1, 300], [-0.4, 420], [0.4, 400], [1, 320]].forEach(([dx, len], i) => { const L2 = len * r; P(g, `M540,1100 C${540 + dx * 60},${1100 + L2 * 0.4} ${540 + dx * L2 * 0.6},${1100 + L2 * 0.6} ${540 + dx * L2 * 0.8},${1100 + L2}`, null, 18 - i % 2 * 4, '#6a4a2e'); });
  coin(540, 1440, 80, Math.sin(f * 0.04) * 0.3, r); if (r > 0.8) { rbox(450, 1540, 180, 70, 16, '#fffaf0', 4); txt('টঙ্কা', 540, 1577, 46, '#5a6a7a'); }
  P(g, 'M480,1100 L500,720 L580,720 L600,1100 Z', '#7a5236', 6); rbox(430, 860, 220, 90, 16, '#fffaf0', 4); txt('টাকা', 540, 906, 56, '#a3352c');
  for (const [x, y, rr] of [[540, 560, 220], [330, 660, 150], [750, 660, 150]]) circ(g, x, y, rr, '#7fb060', 5);
  if (f >= 2392) [[330, 620, 0], [540, 500, 1], [750, 620, 2]].forEach(([x, y, i]) => { const k = pop(f, 2400 + i * 10, 8); if (k > 0) note(x, y, 0.25 * k, '৫০০', 'টাকা', '#8fc49a', (i - 1) * 0.2 + Math.sin(f * 0.08 + i) * 0.05); });
  if (f < 2392) big(f, 2300, 'শিকড় কয়েকশ বছর আগে', '#5a3a22', 74); else big(f, 2400, 'আজও প্রতিদিনের জীবনে', '#2f5a43', 76);
}
function shEnd(f, a) {
  blurOf(() => { cityBG(f, { x: 0, y: -100, z: 1.3 }, 'eve'); L({ x: 0, y: -100, z: 1.3 }, 1, () => teaStall(620, 1520)); });
  const gl = es(f, 2672, 2700);
  if (gl > 0) { g.globalAlpha = gl; coin(800, 900, 150 + gl * 20, Math.sin(f * 0.05) * 0.3, gl); g.globalAlpha = 1; }
  holdNote(f, HOST, 'happy', es(f, 2520, 2550), 300, 'টাকা');
  if (f < 2608) big(f, 2540, 'মনে রেখো…', '#2f5a43', 92); else if (f < 2672) big(f, 2610, 'শুধু কেনাকাটা নয়', '#2f5a43', 88); else big(f, 2675, 'নামেই বাংলার ইতিহাস!', '#c0392b', 80);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); ['host', 'friend1', 'seller', 'vill1', 'vill2', 'woman'].forEach((k, i) => { const x = 180 + (i % 3) * 360, y = 900 + Math.floor(i / 3) * 900; drawPerson(g, CAST[k], { x, y, s: 0.8, face: { ex: 'calm' } }); txt(k, x, y + 50, 38, OL, 'center', 'bold', 'Georgia'); }); }

const SHOTS = [
  { a: 0, fn: shPocket, tone: 'day', shift: 0 }, { a: 197, fn: shKnow, tone: 'day', shift: 0 }, { a: 426, fn: shMap, tone: 'past', shift: 0 }, { a: 609, fn: shTanka, tone: 'past', shift: 0 },
  { a: 747, fn: shSilver, tone: 'warm', shift: 0 }, { a: 945, fn: shTwist, tone: 'day', shift: 0 }, { a: 1001, fn: shYears, tone: 'past', shift: 0 }, { a: 1100, fn: shMint, tone: 'past', shift: 0 },
  { a: 1214, fn: shCapital, tone: 'past', shift: 0 }, { a: 1314, fn: shLink, tone: 'warm', shift: 0 }, { a: 1497, fn: shHow, tone: 'day', shift: 0 }, { a: 1590, fn: shMorph, tone: 'past', shift: 0 },
  { a: 1737, fn: shMeaning, tone: 'warm', shift: 0 }, { a: 1901, fn: shNotEnd, tone: 'day', shift: 0 }, { a: 1969, fn: shSeventyTwo, tone: 'dawn', shift: 0 }, { a: 2190, fn: shTakaName, tone: 'warm', shift: 0 },
  { a: 2263, fn: shThink, tone: 'day', shift: 0 }, { a: 2296, fn: shRoots, tone: 'day', shift: 0 }, { a: 2502, fn: shEnd, tone: 'day', shift: 0 },
];
