// ---------- Gold price scenes ----------
function goldBar(x, y, s, glow = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  if (glow > 0) { g.globalAlpha = glow * 0.4; circ(g, 0, -20, 220, '#fff2b0', 0); g.globalAlpha = 1; }
  P(g, 'M-150,40 L150,40 L110,-60 L-110,-60 Z', '#e0aa3e', 6); P(g, 'M-110,-60 L110,-60 L90,-80 L-90,-80 Z', '#f6d26a', 5);
  P(g, 'M-90,20 L90,20 L70,-40 L-70,-40 Z', null, 3, 'rgba(120,80,20,.4)'); txt('GOLD', 0, -8, 34, '#8a5a12', 'center', 'bold', 'Georgia'); g.restore(); }
function barStack(x, y, s, n, f) { for (let i = 0; i < n; i++) goldBar(x + ((i % 3) - 1) * 160 * s + (Math.floor(i / 3) % 2) * 80 * s, y - Math.floor(i / 3) * 70 * s, s); }
function chartUp(x, y, w, h, k, col = '#e0aa3e') { rbox(x, y, w, h, 24, '#fffaf0', 5); P(g, `M${x + 40},${y + h - 40} L${x + 40},${y + 30} M${x + 40},${y + h - 40} L${x + w - 30},${y + h - 40}`, null, 4);
  const pts = [[0, 0.1], [0.2, 0.18], [0.35, 0.3], [0.5, 0.38], [0.65, 0.55], [0.8, 0.72], [1, 0.95]]; g.beginPath(); let last; pts.forEach(([u, v], i) => { if (u > k) return; const px = x + 40 + u * (w - 90), py = y + h - 40 - v * (h - 90); i ? g.lineTo(px, py) : g.moveTo(px, py); last = [px, py]; }); g.lineWidth = 12; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); if (last) circ(g, last[0], last[1], 14, col, 4); }
function badge(f, a, n, t) { const k = pop(f, a, 8); if (k <= 0) return; g.save(); g.translate(540, 640); g.scale(k, k); rbox(-330, -60, 660, 120, 60, '#2f5a43', 6); circ(g, -260, 0, 44, '#e0aa3e', 5); txt(n, -260, 4, 56, '#2f2a20'); txt(t, 40, 4, 48, '#fbf3dc'); g.restore(); }
function fixCard(f, a, l1, l2) { const k = pop(f, a, 10); if (k <= 0) return; g.save(); g.translate(540, 1300); g.scale(k, k); rbox(-500, -110, 1000, 220, 26, '#fff4f0', 7, '#c0392b'); rbox(-480, -96, 290, 56, 28, '#c0392b', 0); txt('✔ সংশোধিত তথ্য', -335, -67, 34, '#fffaf0'); txt(l1, 0, 0, 46, '#7a1f16'); txt(l2, 0, 62, 30, '#5a4a3a'); g.restore(); }
function noteBill(x, y, s, rot = 0, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(s, s); rbox(-120, -56, 240, 112, 10, '#8fc49a', 4); circ(g, 50, 0, 30, 'rgba(255,255,255,.4)', 3); txt('৳', -50, 4, 50, '#1f3a2c'); g.restore(); g.globalAlpha = 1; }
function bankBldg(x, y, s, label) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-200,-260 L0,-360 L200,-260 Z', '#e8e4d8', 5); box(-210, -260, 420, 36, '#d8d4c8', 4); for (let i = 0; i < 5; i++) box(-180 + i * 80, -220, 40, 200, '#f4f0e6', 4); box(-230, -20, 460, 30, '#c8c4b8', 4); txt(label, 0, 60, 40, OL); g.restore(); }
function cloud(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); for (const [cx, cy, r] of [[-60, 0, 60], [0, -30, 75], [70, 0, 60], [10, 20, 70]]) circ(g, cx, cy, r, col, 0); g.restore(); }
function hostBG(f) { insertBG('#fff6e0', '#f0d090'); for (let i = 0; i < 6; i++) goldBar(140 + i * 160, 1500 + (i % 2) * 40, 0.5); }
function rays(f, cx = 540, cy = 1000, a = 0.16) { for (let i = 0; i < 12; i++) { g.globalAlpha = a; P(g, `M${cx},${cy} L${cx + Math.cos(i * 0.52 + f * 0.006) * 1500},${cy + Math.sin(i * 0.52 + f * 0.006) * 1500} L${cx + Math.cos(i * 0.52 + 0.1 + f * 0.006) * 1500},${cy + Math.sin(i * 0.52 + 0.1 + f * 0.006) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1; }

function shHook(f, a) {
  insertBG('#fff2d0', '#e8b860'); rays(f);
  if (f < 171) { barStack(540, 1150, 0.9, 6, f); goldBar(540, 820, 1.2, 0.6 + 0.3 * Math.sin(f * 0.15)); if (f < 72) big(f, 4, 'স্বর্ণের দাম কেন বাড়ছে?', '#a3352c', 82); else { big(f, 74, '১ বছরে ৬৪%! 📈', '#a3352c', 100); chip(f, 80, 'হিসাব সময়ভেদে ভিন্ন হতে পারে'); } }
  else { chartUp(130, 700, 820, 540, es(f, 175, 300)); for (let i = 0; i < 5; i++) sparkle(820 + Math.cos(i) * 80, 760 + Math.sin(i * 2) * 60, 20 * (0.6 + 0.4 * Math.sin(f * 0.4 + i))); big(f, 175, 'জানুয়ারি ২০২৬: রেকর্ড', '#a3352c', 88); fixCard(f, 236, 'রেকর্ড: প্রায় $৫,৫৮৯/আউন্স (২৮ জানু.)', '$৫,৪০০ ছিল পূর্বাভাস · সূত্র: CBS News'); }
}
function shWhy(f, a) { hostShot(f, a, hostBG, { hand: true, ex: () => f < 408 ? 'surprised' : 'happy' });
  if (f < 408) big(f, 354, 'কিন্তু কেন? 🤔', '#c0392b', 100); else { big(f, 410, '৩টা আসল কারণ', '#2f5a43', 92); [0, 1, 2].forEach(i => { const k = pop(f, 415 + i * 8, 8); if (k > 0) { g.save(); g.translate(260 + i * 280, 1330); g.scale(k, k); circ(g, 0, 0, 80, '#e0aa3e', 6); txt(['১', '২', '৩'][i], 0, 6, 90, '#2f2a20'); g.restore(); } }); } }
function shInflation(f, a) {
  insertBG('#eef4ea', '#b8d0b0'); badge(f, 471, '১', 'টাকার দাম কমছে');
  if (f < 643) { box(260, 900, 560, 320, '#7a8088', 6); box(300, 860, 480, 50, '#5a6068', 5); circ(g, 380, 1060, 60, '#a8acb2', 5); circ(g, 700, 1060, 60, '#a8acb2', 5); P(g, `M380,1060 L${380 + Math.cos(f * 0.3) * 50},${1060 + Math.sin(f * 0.3) * 50} M700,1060 L${700 + Math.cos(f * 0.3) * 50},${1060 + Math.sin(f * 0.3) * 50}`, null, 6);
    const shrink = f >= 599 ? lerp(1, 0.45, es(f, 600, 640)) : 1; for (let i = 0; i < 6; i++) { const t = ((f * 0.025 + i / 6) % 1); noteBill(820 + t * 240, 1160 - t * 180 + Math.sin(t * 9) * 20, 0.6 * shrink, t * 2, 1 - t * 0.3); }
    if (f >= 599) big(f, 601, 'টাকার দাম কমে যায় ↓', '#c0392b', 84); else if (f >= 535) big(f, 537, 'বেশি বেশি টাকা ছাপানো', '#2f5a43', 80); else big(f, 501, 'ইনফ্লেশন', '#c0392b', 104); }
  else if (f < 797) { goldBar(540, 980, 1.2, 0.5);
    if (f < 697) { const k = pop(f, 650, 6); if (k > 0) { g.save(); g.translate(540, 980); g.scale(k, k); rbox(-300, -70, 600, 140, 22, 'rgba(255,250,240,.94)', 10, '#c0392b'); txt('ছাপানো যায় না ✗', 0, 6, 72, '#c0392b'); g.restore(); } }
    else { const tilt = lerp(0, 0.28, es(f, 700, 760)); g.save(); g.translate(540, 1250); P(g, 'M-60,90 L0,0 L60,90 Z', '#8a5a3a', 5); g.rotate(-tilt); box(-420, -16, 840, 32, '#8a5a3a', 5); g.save(); g.translate(-330, -16); noteBill(0, -60, 0.9); g.restore(); g.save(); g.translate(330, -16); goldBar(0, -50, 0.6); g.restore(); g.restore(); big(f, 700, 'টাকা ↓ · স্বর্ণ ↑', '#a3352c', 92); } }
  else { goldBar(540, 1150, 0.9, 0.6); P(g, 'M540,640 C760,680 780,900 740,1050 C700,1180 600,1260 540,1300 C480,1260 380,1180 340,1050 C300,900 320,680 540,640 Z', 'rgba(255,230,140,.45)', 10, '#c9a04a'); big(f, 800, 'ইনফ্লেশনের বিরুদ্ধে ঢাল 🛡️', '#2f5a43', 74); }
}
function shBanks(f, a) {
  insertBG('#eef0f6', '#b8c0d4'); badge(f, 928, '২', 'সেন্ট্রাল ব্যাংক কিনছে');
  if (f < 1088) { bankBldg(300, 1150, 0.8, 'সেন্ট্রাল ব্যাংক'); bankBldg(780, 1150, 0.8, 'সেন্ট্রাল ব্যাংক'); const n = Math.min(9, Math.floor(Math.max(0, f - 966) / 10)); barStack(540, 1360, 0.55, n, f); big(f, 966, 'বড় দেশগুলো স্বর্ণ কিনছে', '#2f5a43', 80); }
  else if (f < 1211) { const k = es(f, 1095, 1180); g.save(); g.translate(330, 1000); g.scale(lerp(1, 0.55, k), lerp(1, 0.55, k)); circ(g, 0, 0, 150, '#8fc49a', 6); txt('$', 0, 10, 180, '#1f5a2c', 'center', 'bold', 'Georgia'); g.restore(); goldBar(760, 1000, lerp(0.6, 1.1, k), k); big(f, 1090, 'ডলারে ভরসা কমছে', '#a3352c', 84); chip(f, 1090, 'চীন সহ অনেক দেশ'); }
  else { rbox(240, 760, 600, 520, 24, '#fffaf0', 6); box(240, 760, 600, 110, '#a3352c', 6); txt('২০২৬', 540, 815, 52, '#fff6e6'); txt('জানুয়ারি–মার্চ', 540, 960, 56, OL); barStack(540, 1200, 0.45, Math.min(6, Math.floor(Math.max(0, f - 1300) / 8)), f);
    if (f < 1298) big(f, 1213, 'প্রথম ৩ মাসে', '#2f5a43', 92); else { big(f, 1300, 'কত টন কিনেছে?', '#2f5a43', 84); fixCard(f, 1330, 'সংশোধিত হিসাব: প্রায় ৫৭ টন', '২৪৪ টন ছিল প্রাথমিক হিসাব · সূত্র: World Gold Council'); } }
}
function shStorm(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#4a5068', '#8a90a8', '#d8d4c8']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 5; i++) cloud(((i * 260 + f * 0.8) % 1400) - 150, 700 + (i % 2) * 90, 1.0, '#5a6078');
  if (Math.floor(f / 7) % 9 === 0) P(g, 'M620,760 L560,940 L620,940 L540,1120', null, 10, '#fff2a0');
  g.fillStyle = '#c8c0a8'; g.fillRect(-300, 1300, 1700, 900); goldBar(540, 1250, 0.8, 0.4);
  [0, 1, 2].forEach(i => { const k = pop(f, 1480 + i * 8, 8); if (k > 0) { g.save(); g.translate(260 + i * 280, 520 + 300); g.scale(k, k); txt('?', 0, 0, 120, '#fff2b0'); g.restore(); } });
  if (f < 1480) big(f, 1408, 'ওরা কিনছে মানে…', '#2f5a43', 88); else { big(f, 1482, 'সামনে কিছু হতে চলেছে?', '#a3352c', 78); chip(f, 1482, 'বিশ্লেষকদের মত, নিশ্চিত নয়'); }
}
function shUnrest(f, a) {
  if (f < 1769) { g.fillStyle = grad(0, 0, 0, 1900, ['#f0e4d0', '#d8c8b0']); g.fillRect(-300, -300, 1700, 2600); badge(f, 1551, '৩', 'যুদ্ধ আর অনিশ্চয়তা');
    for (const d of ['M120,820 C240,760 400,780 440,860 C470,940 380,1000 260,990 C150,980 90,900 120,820 Z', 'M520,780 C640,740 820,770 880,850 C920,930 840,1010 700,1000 C580,990 500,900 520,780 Z', 'M260,1080 C380,1040 520,1080 540,1160 C550,1240 440,1290 330,1270 C240,1240 220,1140 260,1080 Z']) P(g, d, '#e8dcb0', 5);
    [[280, 900], [700, 880], [400, 1170]].forEach(([x, y], i) => { const on = Math.sin(f * 0.3 + i * 2) > 0; circ(g, x, y, on ? 34 : 22, on ? '#e04a3a' : '#a03a2a', 4); if (on) { g.globalAlpha = 0.3; circ(g, x, y, 70, '#e04a3a', 0); g.globalAlpha = 1; } });
    if (f >= 1669) big(f, 1671, 'যুদ্ধ · সংকট · ভয়', '#c0392b', 92); else big(f, 1583, 'বিশ্ব রাজনীতির অস্থিরতা', '#5a4a3a', 78); }
  else { insertBG('#fff6e0', '#f0d090');
    if (f < 1858) { rbox(100, 760, 420, 420, 24, '#fffaf0', 5); P(g, 'M140,820 L230,880 L320,860 L420,1060 L480,1120', null, 10, '#e04a3a'); txt('শেয়ার বাজার', 310, 1230, 40, OL); goldBar(780, 1000, 0.8, 0.5); for (let i = 0; i < 4; i++) { const t = ((f * 0.02 + i / 4) % 1); noteBill(lerp(480, 720, t), 960 - Math.sin(t * Math.PI) * 120, 0.4, 0, 1 - t * 0.5); } big(f, 1771, 'শেয়ার থেকে স্বর্ণে', '#a3352c', 84); }
    else { goldBar(540, 1200, 1.0, 0.5); P(g, 'M200,950 C260,700 820,700 880,950 Z', '#2f5a43', 6); P(g, 'M540,950 L540,1150', null, 10, '#5a4a3a'); for (let i = 0; i < 14; i++) { const x = (i * 83 + f * 4) % 1100 - 10, y = ((i * 131 + f * 9) % 500) + 500; if (x < 220 || x > 860) P(g, `M${x},${y} l-8,26`, null, 4, '#6a8ab0'); }
      if (f < 1928) big(f, 1860, 'Safe Haven ☂️', '#2f5a43', 96); else big(f, 1930, 'বিপদের সময়ের নিরাপদ আশ্রয়', '#2f5a43', 72); } }
}
function shSupply(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#c8a878', '#8a6a4a']); g.fillRect(-300, -300, 1700, 2600);
  P(g, 'M-100,1300 L200,900 L880,900 L1180,1300 Z', '#5a4232', 6); P(g, 'M300,900 C300,760 780,760 780,900 Z', '#2a1e16', 6);
  const cx = lerp(-200, 420, es(f, 2072, 2125)); box(cx, 1180, 240, 110, '#7a7a80', 5); circ(g, cx + 50, 1300, 26, '#3a3a3a', 4); circ(g, cx + 190, 1300, 26, '#3a3a3a', 4); goldBar(cx + 120, 1170, 0.4);
  if (f >= 2139) { for (let i = 0; i < 7; i++) { const hx = 600 + (i % 4) * 110, hy = 1420 + Math.floor(i / 4) * 90; circ(g, hx, hy - 60, 28, ['#b07a52', '#9c6a46', '#d8a074', '#8f5b3a'][i % 4], 4); P(g, `M${hx - 32},${hy + 10} C${hx - 32},${hy - 40} ${hx + 32},${hy - 40} ${hx + 32},${hy + 10}`, ['#e04a3a', '#3a6a9a', '#6f9a52', '#f2b03a'][i % 4], 4); } P(g, 'M880,1260 L880,1060', null, 14, '#e04a3a'); P(g, 'M840,1100 L880,1050 L920,1100', null, 14, '#e04a3a'); }
  if (f < 2070) big(f, 2013, 'সরবরাহ সীমিত ⛏️', '#a3352c', 92); else if (f < 2139) big(f, 2072, 'খনি থেকে অল্পই ওঠে', '#5a4a3a', 84); else big(f, 2141, 'চাহিদা অনেক বেশি ↑', '#c0392b', 88);
}
function shCTA(f, a) {
  insertBG('#fff6e0', '#f0d090');
  L({ x: 0, y: 0, z: 1 }, 1, () => drawPerson(g, HOST, { x: 540, y: 2000, s: 1.15, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), blink: blink(f, 9) } }));
  if (f >= 2309 && f < 2459) [[2312, 'বাড়বে ↑', 290, '#2f7a3a'], [2320, 'কমবে ↓', 790, '#c0392b']].forEach(([t, s, x, c]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, 860); g.scale(k, k); rbox(-200, -90, 400, 180, 30, '#fffaf0', 6, c); txt(s, 0, 6, 70, c); g.restore(); } });
  if (f < 2309) { goldBar(540, 900, 1.0, 0.5); big(f, 2214, 'তবুও কেনা বন্ধ হয় না', '#2f5a43', 80); }
  else if (f < 2459) big(f, 2386, '💬 কমেন্টে লিখুন', '#2f5a43', 84);
  else { const k = pop(f, 2461, 8); if (k > 0) { g.save(); g.translate(540, 860); g.scale(k, k); rbox(-330, -80, 660, 160, 40, '#c0392b', 6); txt('Follow @aminshub', 0, 6, 60, '#fffaf0', 'center', 'bold', 'Georgia'); g.restore(); } big(f, 2461, 'সহজ ব্যাখ্যা পেতে', '#2f5a43', 84); }
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); goldBar(540, 900, 1.4); }

const SHOTS = [
  { a: 0, fn: shHook, tone: 'warm', shift: 0 }, { a: 352, fn: shWhy, tone: 'warm', shift: 0 }, { a: 471, fn: shInflation, tone: 'day', shift: 0 },
  { a: 928, fn: shBanks, tone: 'day', shift: 0 }, { a: 1406, fn: shStorm, tone: 'colony', shift: 0 }, { a: 1551, fn: shUnrest, tone: 'past', shift: 0 },
  { a: 2011, fn: shSupply, tone: 'warm', shift: 0 }, { a: 2212, fn: shCTA, tone: 'warm', shift: 0 },
];
