// ---------- Gaibandha scenes ----------
function cow(x, y, s, f, col = '#f6f0e4', patch = '#8a5a3a', flip = false, ph = 0) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  const sw = Math.sin(f * 0.08 + ph);
  for (const [lx, d] of [[-90, 0], [-55, 1], [70, 2], [100, 3]]) P(g, `M${lx},40 L${lx + Math.sin(f * 0.05 + d + ph) * 3},140`, null, 22, OL), P(g, `M${lx},40 L${lx + Math.sin(f * 0.05 + d + ph) * 3},140`, null, 14, col);
  P(g, `M-150,-10 C-140,${-10 + sw * 3} -165,30 -160,60`, null, 6, OL);
  circ(g, 0, 0, 150, col, 6, OL, 75);
  circ(g, -40, -10, 45, patch, 0, OL, 30); circ(g, 60, 20, 35, patch, 0, OL, 22);
  g.save(); g.translate(150, -40); g.rotate(0.15 + sw * 0.05);
  P(g, 'M-20,-50 L-40,-85 M20,-50 L40,-85', null, 9, '#e8dcc0'); circ(g, 0, 0, 55, col, 6, OL, 45); circ(g, 30, 25, 26, '#e8b0a0', 4, OL, 18); circ(g, -12, -10, 7, OL, 0); circ(g, 22, -12, 7, OL, 0);
  P(g, 'M-50,-25 L-80,-40 L-55,-5 Z', col, 5); g.restore();
  g.restore();
}
function post(x, y, h = 160) { box(x - 10, y - h, 20, h, '#7a5236', 5); }
function rope(x1, y1, x2, y2) { P(g, `M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 30} ${x2},${y2}`, null, 5, '#c9a04a'); }
function sign(x, y, s, text, k = 1) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s * k, s * k); box(-8, 0, 16, 260, '#8a8a90', 4); rbox(-230, -110, 460, 130, 16, '#1f7a4a', 6); rbox(-216, -96, 432, 102, 10, null, 3, '#fffaf0'); txt(text, 0, -44, 64, '#fffaf0'); g.restore(); }
function fieldBG(f, eve = 0) {
  g.fillStyle = grad(0, 0, 0, 1300, eve ? ['#f6b48a', '#fbdcc0', '#fff2e2'] : ['#a8d4ee', '#e8f4f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 5; i++) { P(g, `M${-100 + i * 280},1150 L${-100 + i * 280},${900 - rnd(i) * 60}`, null, 18, '#7a5236'); circ(g, -100 + i * 280, 860 - rnd(i) * 60, 100, '#7fb060', 4); }
  g.fillStyle = '#a8d48a'; g.fillRect(-300, 1150, 1700, 1000); P(g, 'M-300,1150 L1400,1150', null, 6);
  P(g, 'M380,2000 L480,1150 L600,1150 L700,2000 Z', '#d8c49a', 0);
}
function river(y, f, col = '#8fc4d8') { water(y, f, col); }
function office(x, y, s, label, k = 1, tilt = 0, sink = 0) {
  if (k <= 0) return; g.save(); g.translate(x, y + sink); g.rotate(tilt); g.scale(s, s * k);
  box(-260, -360, 520, 360, '#f0d8b0', 6); P(g, 'M-290,-360 L0,-470 L290,-360 Z', '#b0503a', 6);
  for (let i = 0; i < 4; i++) box(-210 + i * 120, -300, 60, 300, '#fffaf0', 4);
  box(-60, -130, 120, 130, '#7a5236', 4); rbox(-220, -420, 440, 70, 12, '#2f5a43', 4); txt(label, 0, -384, 38, '#fbf3dc');
  g.restore();
}
function hostBG(f) { fieldBG(f); }

function shHook(f, a) {
  fieldBG(f);
  sign(700, 820, 1.1, 'গাইবান্ধা', pop(f, 2, 10));
  const ck = es(f, 105, 125);
  if (ck > 0) { post(260, 1420); cow(lerp(-200, 420, ck), 1360, 0.9, f); rope(260, 1290, lerp(-200, 420, ck) + 150 * 0.9, 1360 - 40 * 0.9); }
  drawPerson(g, HOST, { x: 880, y: 2050, s: 1.0, handL: [-230, 200], face: { ex: f > 110 ? 'happy' : 'surprised', talk: talk(f), look: [-6, -4], blink: blink(f, 9) } });
  if (f < 105) big(f, 50, 'গাইবান্ধা নাম কেন?', '#2f5a43', 88); else big(f, 112, 'গাই + বাঁধা? 🐄', '#a3352c', 96);
}
function shAmused(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => 'happy' }); chip(f, 175, 'প্রচলিত গল্প'); big(f, 220, 'গল্পটাও তাই বলে!', '#2f5a43', 88); }
function shLegend(f, a) {
  insertBG('#f4e8d0', '#c8a880'); box(70, 470, 940, 1140, '#7a3a2e', 8); box(100, 500, 880, 1080, '#f8eed8', 4);
  g.save(); g.beginPath(); g.rect(100, 500, 880, 1080); g.clip();
  g.fillStyle = grad(0, 500, 0, 1100, ['#f6dcae', '#fbeccc']); g.fillRect(100, 500, 880, 1080);
  if (f < 453) { box(560, 800, 300, 440, '#c9a04a', 6); P(g, 'M540,800 L710,700 L880,800 Z', '#b0503a', 6); drawPerson(g, CAST.raja, { x: 400, y: 1560, s: 0.95, face: { ex: 'happy', talk: 0, blink: blink(f, 4) } }); }
  else { g.fillStyle = '#b8d890'; g.fillRect(100, 1000, 880, 600); const n = Math.min(14, Math.floor((f - 453) / 4) + 1); for (let i = 0; i < n; i++) cow(170 + (i % 5) * 170, 1080 + Math.floor(i / 5) * 160, 0.45 - Math.floor(i / 5) * 0.04, f, ['#f6f0e4', '#c8955a', '#e8dcc0'][i % 3], '#6a4a2e', i % 2 === 0, i); }
  g.restore();
  chip(f, 298, 'জনশ্রুতি • মহাভারত'); if (f < 453) big(f, 340, 'বিরাট রাজার রাজ্য', '#a3352c', 88); else big(f, 458, '৬০,০০০ গরু! 🐄', '#a3352c', 100);
}
function shRiverNight(f, a) {
  g.fillStyle = grad(0, 0, 0, 1100, ['#2a3458', '#4a5478']); g.fillRect(-300, -300, 1700, 1500); circ(g, 820, 420, 60, '#fff2b0', 0);
  river(1000, f, '#3a5a7a'); g.fillStyle = '#5a6a4a'; g.fillRect(-300, 1250, 1700, 900); P(g, 'M-300,1250 C200,1220 700,1280 1400,1240', null, 6);
  for (let i = 0; i < 4; i++) { const px = 140 + i * 260; post(px, 1330); cow(px + 90, 1380, 0.55, f, ['#e8e0d0', '#c8955a'][i % 2], '#6a4a2e', false, i); rope(px, 1200, px + 90 + 80, 1360); }
  for (let i = 0; i < 2; i++) { const dx = 1050 - es(f, 560, 640) * 80 + i * 80; g.globalAlpha = 0.85; P(g, `M${dx},900 C${dx - 40},900 ${dx - 50},1000 ${dx - 40},1100 L${dx + 40},1100 C${dx + 50},1000 ${dx + 40},900 ${dx},900 Z`, '#151a2a', 0); circ(g, dx, 870, 34, '#151a2a', 0); g.globalAlpha = 1; }
  circ(g, 160, 1180, 16, '#ffd27a', 4); g.globalAlpha = 0.35; circ(g, 160, 1180, 70, '#ffd27a', 0); g.globalAlpha = 1;
  big(f, 552, 'ডাকাতের ভয়ে গরু বাঁধা!', '#a3352c', 80);
}
function shWord(f, a) {
  insertBG('#fff2d8', '#f0c890');
  [[680, 'গাই', '= গরু 🐄', 800], [722, 'বান্ধা', '= বাঁধা 🪢', 1040]].forEach(([t, w, m, y]) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(540, y); g.scale(k, k); rbox(-380, -90, 760, 180, 30, '#fffaf0', 6); txt(w, -150, 0, 96, '#a3352c'); txt(m, 150, 0, 70, OL); g.restore(); });
  if (f >= 871) { const k = pop(f, 871, 10); g.save(); g.translate(540, 1300); g.scale(k, k); rbox(-360, -100, 720, 200, 30, '#1f7a4a', 6); txt('গাইবান্ধা!', 0, 4, 110, '#fffaf0'); g.restore(); for (let i = 0; i < 8; i++) sparkle(180 + i * 100, 1180 + (i % 2) * 260, 22 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); }
  big(f, 785, 'এভাবেই নাকি নাম…', '#2f5a43', 84);
}
function shTwist(f, a) { hostShot(f, a, hostBG, { close: true, ex: () => 'surprised', push: [905, 980] }); big(f, 955, 'আসল চমক! ⚡', '#c0392b', 104); }
function shNoProof(f, a) {
  insertBG('#f4e8d0', '#c8a880');
  if (f < 1074) { g.globalAlpha = 0.6; box(150, 560, 780, 900, '#f8eed8', 6); g.globalAlpha = 1; cow(540, 1100, 0.9, f);
    const k = pop(f, 1000, 6); if (k > 0) { g.save(); g.translate(540, 900); g.rotate(-0.14); g.scale(k, k); rbox(-330, -80, 660, 160, 22, 'rgba(255,250,240,.94)', 12, '#c0392b'); txt('প্রমাণ নেই', 0, 6, 100, '#c0392b'); g.restore(); } chip(f, 993, 'এটা জনশ্রুতি'); }
  else { box(170, 560, 740, 940, '#fbf3dc', 5); for (let i = 0; i < 12; i++) P(g, `M230,${660 + i * 60} L${850 - (i % 3) * 60},${660 + i * 60}`, null, 3, 'rgba(60,40,30,.35)'); circ(g, 780, 1380, 60, null, 6, '#a3352c'); txt('সিল', 780, 1380, 36, '#a3352c'); big(f, 1076, 'কাগজে-কলমে…', '#2f5a43', 88); }
}
function shBhabani(f, a) {
  parchment(); riverLine([[120, 400], [300, 800], [380, 1200], [560, 1600]], 60);
  [[1198, 'ভবানীগঞ্জ', 560, 980, '#a3352c'], [1160, 'গাইবান্ধা', 800, 760, '#2f5a43']].forEach(([t, s, x, y, c], i) => { const k = pop(f, t, 8); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); circ(g, 0, 0, 16, c, 4); txt(s, 0, 56, i ? 40 : 52, c); g.restore(); });
  chip(f, 1115, 'নকশা • পুরোনো সদর'); if (f >= 1202) big(f, 1203, 'ভবানীগঞ্জ!', '#a3352c', 110); else big(f, 1120, 'অন্য নামে…', '#2f5a43', 88);
}
function shErosion(f, a) {
  g.fillStyle = grad(0, 0, 0, 1100, ['#a8d4ee', '#e8f4f6']); g.fillRect(-300, -300, 1700, 1500);
  const er = es(f, 1365, 1480), sinkK = es(f, 1417, 1490);
  g.fillStyle = '#a8d48a'; g.fillRect(-300, 1150, 1700, 1000);
  office(560 + 0, 1150, 0.9, 'ভবানীগঞ্জ মহকুমা', es(f, 1294, 1330), sinkK * 0.25, sinkK * 300);
  g.save(); g.globalAlpha = 1; g.fillStyle = '#7fb8d0'; g.beginPath(); g.moveTo(-300, 1150); for (let x = -300; x <= 1400; x += 40) g.lineTo(x, 1150 + Math.max(0, (1 - x / (300 + er * 1100)) * (300 + er * 700)) * 0 + 0); g.restore();
  water(lerp(1500, 1180, er), f, '#7fb8d0');
  for (let i = 0; i < 5; i++) { const t = ((f * 0.03 + i / 5) % 1); if (er > 0.1) box(500 + i * 60, 1150 + t * 200, 40, 24, '#a8865a', 3); }
  chip(f, 1294, 'মহকুমা তৈরি'); if (f < 1363) big(f, 1248, '১৮৫৮', '#a3352c', 120); else if (f < 1417) big(f, 1365, 'নদীভাঙন! 🌊', '#a3352c', 100); else big(f, 1419, 'ভবানীগঞ্জ তলিয়ে গেল', '#5a4a3a', 80);
}
function shMove(f, a) {
  fieldBG(f);
  if (f < 1645) { water(1180, f); boat(lerp(-100, 600, es(f, 1560, 1640)), 1260, 0.9, f, 3); rbox(lerp(-200, 500, es(f, 1560, 1640)), 1050, 200, 60, 10, '#2f5a43', 4); big(f, 1501, '১৮৭৫', '#a3352c', 120); chip(f, 1556, 'সদর সরিয়ে আনা হলো'); }
  else { office(540, 1250, 0.85, 'গাইবান্ধা', 1);
    const fade = es(f, 1650, 1690); g.globalAlpha = 1 - fade; sign(300, 720, 0.8, 'ভবানীগঞ্জ', 1); g.globalAlpha = 1; if (fade > 0.5) sign(780, 720, 0.8, 'গাইবান্ধা', pop(f, 1700, 8));
    if (f < 1700) big(f, 1648, 'ভবানীগঞ্জ হারিয়ে গেল…', '#5a4a3a', 78); else big(f, 1702, 'টিকে থাকে গাইবান্ধা!', '#2f5a43', 84); }
}
function shMoral(f, a) {
  g.save(); g.beginPath(); g.rect(-200, -200, 740, 2400); g.clip(); g.fillStyle = grad(0, 0, 0, 1100, ['#a8d4ee', '#e8f4f6']); g.fillRect(-300, -300, 1700, 1500); water(1000, f, '#7fb8d0'); g.globalAlpha = 0.5; office(270, 1500, 0.55, 'ভবানীগঞ্জ', 1, 0.3, 0); g.globalAlpha = 1; water(1250, f, 'rgba(127,184,208,.85)'); g.restore();
  g.save(); g.beginPath(); g.rect(540, -200, 740, 2400); g.clip(); fieldBG(f); sign(800, 700, 0.7, 'গাইবান্ধা', 1); post(700, 1360); cow(880, 1320, 0.6, f); g.restore();
  P(g, 'M540,-200 L540,2200', null, 8, '#fffaf0');
  chip(f, 1770, 'অর্থাৎ'); if (f < 1923) big(f, 1798, 'নদী গিলল একটা শহর', '#5a4a3a', 80); else big(f, 1925, 'গল্প বাঁচাল একটা নাম!', '#2f5a43', 80);
}
function shCTA(f, a) {
  fieldBG(f, 1);
  L({ x: 0, y: -150, z: 1 }, 1, () => { drawPerson(g, CAST.friend1, { x: 260, y: 2000, s: 1.0, face: { ex: 'happy', look: [6, -4], blink: blink(f, 2) } }); drawPerson(g, HOST, { x: 800, y: 2000, s: 1.0, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), look: [-4, -4], blink: blink(f, 9) } }); });
  const names = ['ময়মনসিংহ', 'সাতক্ষীরা', 'যশোর', 'বগুড়া', 'চট্টগ্রাম'];
  names.forEach((n, i) => { const k = pop(f, 2000 + i * 10, 8); if (k <= 0) return; g.save(); g.translate(200 + (i % 3) * 340, 700 + Math.floor(i / 3) * 140); g.scale(k, k); rbox(-150, -45, 300, 90, 22, '#fffaf0', 4); txt(n + ' ?', 0, 4, 40, '#a3352c'); g.restore(); });
  chip(f, 1996, 'পরের পর্বে তোমার জেলা?'); big(f, 2075, '💬 কমেন্টে লিখো', '#2f5a43', 84);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); cow(540, 900, 1.2, 0); }

const SHOTS = [
  { a: 0, fn: shHook, tone: 'day', shift: 0 }, { a: 172, fn: shAmused, tone: 'day', shift: 0 }, { a: 298, fn: shLegend, tone: 'past', shift: 0 }, { a: 548, fn: shRiverNight, tone: 'colony', shift: 0 },
  { a: 680, fn: shWord, tone: 'warm', shift: 0 }, { a: 905, fn: shTwist, tone: 'day', shift: 0 }, { a: 993, fn: shNoProof, tone: 'past', shift: 0 }, { a: 1115, fn: shBhabani, tone: 'past', shift: 0 },
  { a: 1246, fn: shErosion, tone: 'day', shift: 0 }, { a: 1499, fn: shMove, tone: 'day', shift: 0 }, { a: 1770, fn: shMoral, tone: 'warm', shift: 0 }, { a: 1996, fn: shCTA, tone: 'dawn', shift: 0 },
];
