// ---------- কোন দেশে রাত হয় না? scenes ----------
function rays(f, cx = 540, cy = 1000, a = 0.16) { for (let i = 0; i < 12; i++) { g.globalAlpha = a; const o = f * 0.006; P(g, `M${cx},${cy} L${cx + Math.cos(i * 0.52 + o) * 1500},${cy + Math.sin(i * 0.52 + o) * 1500} L${cx + Math.cos(i * 0.52 + 0.1 + o) * 1500},${cy + Math.sin(i * 0.52 + 0.1 + o) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1; }
function sun(x, y, r, f) { g.globalAlpha = 0.35; circ(g, x, y, r * 1.6, '#fff2a0', 0); g.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + f * 0.01; P(g, `M${x + Math.cos(a) * r * 1.15},${y + Math.sin(a) * r * 1.15} L${x + Math.cos(a) * r * 1.45},${y + Math.sin(a) * r * 1.45}`, null, 8, '#f2b03a'); } circ(g, x, y, r, '#ffd24a', 6); }
function moon(x, y, r) { circ(g, x, y, r, '#f4f0dc', 5); g.globalAlpha = 0.3; circ(g, x - r * 0.3, y - r * 0.2, r * 0.18, '#c8c0a0', 0); circ(g, x + r * 0.25, y + r * 0.3, r * 0.12, '#c8c0a0', 0); g.globalAlpha = 1; }
function stars(f, n = 30) { for (let i = 0; i < n; i++) { g.globalAlpha = 0.5 + 0.5 * Math.sin(f * 0.1 + i); circ(g, rnd(i) * 1080, 300 + rnd(i + 9) * 700, 3 + rnd(i + 4) * 3, '#fffbe0', 0); } g.globalAlpha = 1; }
function aurora(f) { for (let k = 0; k < 3; k++) { let d = `M-100,${560 + k * 90}`; for (let i = 0; i <= 12; i++) d += ` L${-100 + i * 110},${560 + k * 90 + Math.sin(f * 0.03 + i * 0.7 + k) * 60}`; for (let i = 12; i >= 0; i--) d += ` L${-100 + i * 110},${720 + k * 90 + Math.sin(f * 0.03 + i * 0.7 + k + 0.6) * 60}`; g.globalAlpha = 0.28; P(g, d + ' Z', ['#5affb0', '#4ae0d0', '#a070ff'][k], 0); } g.globalAlpha = 1; }
function hills(y, col, snow = true) { const pk = [[-100, 380], [180, 250], [420, 330], [660, 220], [900, 300], [1180, 260]]; let d = `M-200,${y + 300} L-200,${y}`; pk.forEach(([x, h]) => d += ` L${x},${y - h} L${x + 120},${y - h * 0.6}`); d += ` L1300,${y} L1300,${y + 300} Z`; P(g, d, col, 5); if (snow) pk.forEach(([x, h]) => P(g, `M${x - 50},${y - h + 70} L${x},${y - h} L${x + 50},${y - h + 70} L${x + 20},${y - h + 55} L${x},${y - h + 72} L${x - 20},${y - h + 55} Z`, '#fbfdff', 4)); }
function house(x, y, s, col = '#c0392b', lit = false) { g.save(); g.translate(x, y); g.scale(s, s); box(-90, -120, 180, 120, col, 5); P(g, 'M-110,-115 L0,-200 L110,-115 Z', '#3a3030', 5); P(g, 'M-110,-115 L0,-200 L110,-115', null, 10, '#fbfdff'); box(-60, -90, 44, 44, lit ? '#ffd86a' : '#cfe6f4', 4); box(16, -90, 44, 44, lit ? '#ffd86a' : '#cfe6f4', 4); if (lit) { g.globalAlpha = 0.3; circ(g, 0, -70, 120, '#ffd86a', 0); g.globalAlpha = 1; } g.restore(); }
function clock(x, y, r, f, k = 1) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); circ(g, 0, 0, r, '#fffaf0', 8); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P(g, `M${Math.cos(a) * r * 0.78},${Math.sin(a) * r * 0.78} L${Math.cos(a) * r * 0.9},${Math.sin(a) * r * 0.9}`, null, i % 3 ? 4 : 8); } txt('12', 0, -r * 0.6, r * 0.28, OL); P(g, `M0,0 L0,${-r * 0.55}`, null, 14); P(g, `M0,0 L${Math.sin(f * 0.02) * 4},${-r * 0.75}`, null, 8, '#c0392b'); circ(g, 0, 0, 12, OL, 0); g.restore(); }
function flagNO(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,0 L0,260', null, 8); box(0, 0, 220, 160, '#ba0c2f', 4); box(0, 60, 220, 40, '#ffffff', 0); box(60, 0, 40, 160, '#ffffff', 0); box(0, 68, 220, 24, '#00205b', 0); box(68, 0, 24, 160, '#00205b', 0); box(0, 0, 220, 160, null, 4); g.restore(); }
function cal(x, y, k, top, line, col = '#c0392b') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rbox(-180, -150, 360, 300, 24, '#fffaf0', 6); P(g, 'M-180,-80 L180,-80 L180,-126 Q180,-150 156,-150 L-156,-150 Q-180,-150 -180,-126 Z', col, 6); circ(g, -100, -150, 14, '#5a5a5a', 3); circ(g, 100, -150, 14, '#5a5a5a', 3); txt(top, 0, -112, 40, '#fffaf0'); txt(line, 0, 20, 64, OL); g.restore(); }
function sunLoop(cx, cy, rx, ry, f, k = 1) { g.save(); g.setLineDash([14, 14]); g.lineWidth = 5; g.strokeStyle = 'rgba(242,176,58,.8)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 * k); g.stroke(); g.restore(); const a = f * 0.03; sun(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 56, f); }
function globe(x, y, r, f, tilt = 0, lit = 0) { g.save(); g.translate(x, y); g.rotate(tilt); circ(g, 0, 0, r, '#6fb0d8', 7);
  g.save(); g.beginPath(); g.arc(0, 0, r - 4, 0, 7); g.clip(); const o = (f * 0.8) % 240; for (const [cx, cy, w, h] of [[-120, -60, 140, 90], [80, 20, 120, 150], [-40, 120, 100, 60], [160, -140, 90, 60]]) { P(g, `M${cx - w + o - 120},${cy} C${cx - w + o - 120},${cy - h} ${cx + w + o - 120},${cy - h} ${cx + w + o - 120},${cy} C${cx + w + o - 120},${cy + h * 0.8} ${cx - w + o - 120},${cy + h * 0.8} ${cx - w + o - 120},${cy} Z`, '#8fc46a', 4); }
  P(g, `M${-r},${-r * 0.72} C${-r * 0.4},${-r * 0.82} ${r * 0.4},${-r * 0.82} ${r},${-r * 0.72} L${r},${-r} L${-r},${-r} Z`, '#f4fbff', 4);
  g.save(); g.setLineDash([16, 12]); P(g, `M${-r},${-r * 0.55} C${-r * 0.4},${-r * 0.66} ${r * 0.4},${-r * 0.66} ${r},${-r * 0.55}`, null, 5, '#c0392b'); g.restore();
  if (lit > 0) { g.globalAlpha = lit * 0.45; g.fillStyle = '#1a2040'; g.fillRect(-r, -r * 0.5, r * 2, r * 2); g.globalAlpha = 1; } g.restore();
  P(g, `M0,${-r - 70} L0,${r + 70}`, null, 6, '#5a4a3a'); circ(g, 0, -r - 70, 10, '#5a4a3a', 0); g.restore(); }
function skyDay() { g.fillStyle = grad(0, 0, 0, 1400, ['#7cc0ec', '#cfe8f6', '#fff6e0']); g.fillRect(-300, -300, 1700, 2600); }
function skyNight() { g.fillStyle = grad(0, 0, 0, 1500, ['#0e1430', '#24305a', '#3a4a7a']); g.fillRect(-300, -300, 1700, 2600); }
function snowGround(y, f, night = false) { g.fillStyle = night ? '#c8d0e8' : '#f4f8fc'; g.fillRect(-300, y, 1700, 1000); P(g, `M-300,${y} L1400,${y}`, null, 5); if (night) for (let i = 0; i < 40; i++) { const x = (i * 97 + f * 1.2) % 1100, yy = ((i * 173 + f * 2.5) % 1300) + 300; circ(g, x, yy, 4, '#ffffff', 0); } }

function shHook(f, a) {
  if (f < 249) { skyNight(); stars(f); moon(840, 640, 70); hills(1250, '#3a4a6a'); house(300, 1420, 1.1, '#8a3a3a', true); house(700, 1440, 0.9, '#3a5a8a', true); snowGround(1420, f, true);
    clock(540, 900, 200, f, f < 200 ? pop(f, 30, 10) : 1); if (f < 200) big(f, 4, 'রাত ১২টায় সূর্য?! ☀️', '#a3352c', 88); else big(f, 202, 'ঘড়িতে রাত ১২টা 🕛', '#2f3a6a', 88); }
  else { skyDay(); rays(f, 760, 640, 0.14); sun(760, 640, 90, f); hills(1250, '#8aa8c0'); house(300, 1420, 1.1); house(700, 1440, 0.9, '#3a6a9a'); snowGround(1420, f); clock(260, 820, 120, f, 1); big(f, 251, 'কিন্তু বাইরে দিনের আলো!', '#c0392b', 80); }
}
function shWhich(f, a) { hostShot(f, a, () => { skyDay(); hills(1250, '#8aa8c0'); }, { hand: true, ex: () => 'surprised' }); big(f, 304, 'সেটা কোন দেশ? 🤔', '#2f3a6a', 92); }
function shNorway(f, a) { skyDay(); sun(870, 680, 70, f); hills(1150, '#7a98b4'); g.fillStyle = '#5aa0c8'; g.fillRect(-300, 1150, 1700, 200); for (let i = 0; i < 10; i++) P(g, `M${(i * 140 + f) % 1200 - 60},${1190 + (i % 3) * 40} l60,0`, null, 3, 'rgba(255,255,255,.7)');
  g.fillStyle = '#8cc46a'; g.fillRect(-300, 1340, 1700, 700); house(220, 1450, 0.9); house(460, 1430, 0.8, '#e0aa3e'); house(880, 1460, 0.95, '#c0392b'); flagNO(640, 1180, 0.9 * pop(f, 380, 10));
  if (f < 437) big(f, 379, 'নরওয়ে', '#ba0c2f', 104); else if (f < 517) big(f, 439, 'Land of the Midnight Sun', '#2f3a6a', 64); else big(f, 519, 'মধ্যরাতের সূর্যের দেশ ☀️', '#a3352c', 80); }
function shArctic(f, a) {
  if (f < 746) { insertBG('#eaf4fb', '#a8cce4'); globe(540, 1050, 330, f); const k = pop(f, 640, 10); if (k > 0) { g.save(); g.translate(560, 790); g.scale(k, k); P(g, 'M0,0 C-30,-40 -30,-80 0,-80 C30,-80 30,-40 0,0 Z', '#c0392b', 4); circ(g, 0, -56, 12, '#fffaf0', 0); g.restore(); }
    big(f, 603, 'আর্কটিক সার্কেলের উপরে', '#2f3a6a', 76); chip(f, 612, 'গ্রীষ্মে সূর্য ডোবে না'); }
  else { skyDay(); hills(1300, '#8aa8c0'); snowGround(1300, f); sunLoop(540, 760, 330, 120, f);
    if (f < 848) { cal(300, 1080, pop(f, 750, 8), 'শুরু', '২০ মে'); cal(780, 1080, pop(f, 770, 8), 'শেষ', '২২ জুলাই', '#2f5a43'); big(f, 748, 'ট্রমসো শহর', '#2f3a6a', 92); }
    else { const k = pop(f, 852, 10); if (k > 0) { g.save(); g.translate(540, 1090); g.scale(k, k); rbox(-300, -110, 600, 220, 40, '#fffaf0', 7, '#f2b03a'); txt('৬৪ দিন', 0, 6, 110, '#a3352c'); g.restore(); } big(f, 850, 'টানা দিন, রাত নেই! ☀️', '#a3352c', 80); } }
}
function shSvalbard(f, a) { g.fillStyle = grad(0, 0, 0, 1400, ['#9fd0f0', '#e8f4fb', '#ffffff']); g.fillRect(-300, -300, 1700, 2600); sunLoop(540, 700, 300, 100, f);
  g.fillStyle = '#4a7aa0'; g.fillRect(-300, 1250, 1700, 900); P(g, 'M80,1260 C160,1080 420,1020 560,1060 C720,1000 940,1080 1000,1260 Z', '#f4f8fc', 6); P(g, 'M300,1160 L380,1080 L460,1160 Z', '#dfe8f0', 4);
  g.save(); g.translate(720 + Math.sin(f * 0.02) * 20, 1160); P(g, 'M-90,0 C-90,-70 70,-70 90,-20 L110,-30 C130,-20 120,10 100,10 L80,10 L80,40 L50,40 L50,10 L-40,10 L-40,40 L-70,40 L-70,10 Z', '#fbfbf6', 5); circ(g, 105, -12, 4, OL, 0); g.restore();
  if (f < 997) big(f, 919, 'সোয়ালবার্ড দ্বীপ ❄️', '#2f3a6a', 88);
  else if (f < 1084) { cal(300, 1000, pop(f, 1000, 8), 'শুরু', '২০ এপ্রিল'); cal(780, 1000, pop(f, 1020, 8), 'শেষ', '২২ আগস্ট', '#2f5a43'); big(f, 999, 'আরও লম্বা দিন!', '#a3352c', 88); }
  else { const k = pop(f, 1088, 10); if (k > 0) { g.save(); g.translate(540, 1000); g.scale(k, k); rbox(-320, -110, 640, 220, 40, '#fffaf0', 7, '#f2b03a'); txt('১২৫ দিন', 0, 6, 110, '#a3352c'); g.restore(); } big(f, 1086, 'একটানা দিন! 😲', '#a3352c', 92); }
}
function shTilt(f, a) { g.fillStyle = grad(0, 0, 0, 1900, ['#141a38', '#2a3466']); g.fillRect(-300, -300, 1700, 2600); stars(f, 24); sun(110, 1000, 150, f);
  const tilt = lerp(0, -0.41, es(f, 1195, 1240)); globe(700, 1000, 230, f, tilt, f >= 1431 ? es(f, 1431, 1460) : 0);
  if (f >= 1253 && f < 1431) { g.save(); g.translate(700, 1000); g.setLineDash([10, 10]); P(g, 'M0,-320 L0,320', null, 4, 'rgba(255,255,255,.6)'); g.restore(); g.beginPath(); g.arc(700, 1000, 300, -Math.PI / 2 - 0.41, -Math.PI / 2); g.lineWidth = 6; g.strokeStyle = '#ffd24a'; g.stroke(); txt('২৩.৪°', 640, 650, 56, '#ffd24a'); }
  for (let i = 0; i < 5; i++) { g.globalAlpha = 0.5; P(g, `M260,${880 + i * 60} L440,${880 + i * 60}`, null, 6, '#ffd24a'); } g.globalAlpha = 1;
  if (f < 1253) big(f, 1192, 'পৃথিবী একটু হেলে আছে', '#2f3a6a', 80);
  else if (f < 1328) big(f, 1255, 'প্রায় ২৩.৪ ডিগ্রি', '#a3352c', 92);
  else if (f < 1429) { big(f, 1330, 'উত্তর মেরু → সূর্যের দিকে', '#2f3a6a', 72); chip(f, 1336, 'গ্রীষ্মকালে'); }
  else if (f < 1562) big(f, 1431, '২৪ ঘণ্টাই আলো ☀️', '#a3352c', 88);
  else big(f, 1564, 'সূর্য ডোবার সুযোগই নেই!', '#c0392b', 76);
}
function shCountries(f, a) { insertBG('#eef4fb', '#b8d0e8'); sun(540, 700, 60, f);
  const L2 = [[1641, 'নরওয়ে', '#ba0c2f'], [1668, 'আইসল্যান্ড*', '#2f5a8a'], [1700, 'ফিনল্যান্ড', '#3a6a9a'], [1725, 'সুইডেন', '#2f6a8a'], [1755, 'আলাস্কা', '#5a4a8a'], [1785, 'কানাডা', '#c0392b']];
  L2.forEach(([t, s, c], i) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(i % 2 ? 790 : 290, 900 + Math.floor(i / 2) * 170); g.scale(k, k); rbox(-210, -60, 420, 120, 60, c, 5); txt(s, 0, 4, 52, '#fffaf0'); g.restore(); } });
  big(f, 1643, 'আরও যেখানে এমন হয়', '#2f3a6a', 80); chip(f, 1690, '*আইসল্যান্ডে শুধু উত্তরের গ্রিমসি দ্বীপে'); }
function shTwistLN(f, a) { hostShot(f, a, () => { skyNight(); stars(f); }, { hand: true, ex: () => 'surprised' }); big(f, 1836, 'সবচেয়ে বড় চমক! 😮', '#c0392b', 88); }
function split(f, tl, tr, aL, aR) { g.save(); g.beginPath(); g.rect(-300, -300, 840, 2600); g.clip(); skyDay(); sun(270, 820, 90, f); hills(1250, '#8aa8c0'); snowGround(1250, f); house(270, 1400, 0.9); g.restore();
  g.save(); g.beginPath(); g.rect(540, -300, 900, 2600); g.clip(); skyNight(); stars(f); moon(810, 820, 70); hills(1250, '#3a4a6a'); snowGround(1250, f, true); house(810, 1400, 0.9, '#3a5a8a', true); g.restore(); P(g, 'M540,500 L540,1700', null, 8, '#fffaf0');
  const kL = pop(f, aL, 8), kR = pop(f, aR, 8); if (kL > 0) { g.save(); g.translate(270, 1100); g.scale(kL, kL); label2(tl, '#f2b03a', OL); g.restore(); } if (kR > 0) { g.save(); g.translate(810, 1100); g.scale(kR, kR); label2(tr, '#2f3a6a', '#fffaf0'); g.restore(); } }
function label2(s, col, tc) { g.font = `bold 46px ${FONT}`; const w = g.measureText(s).width + 50; rbox(-w / 2, -40, w, 80, 40, col, 5); txt(s, 0, 3, 46, tc); }
function shSplit(f, a) { split(f, 'গ্রীষ্মে রাত নেই', 'শীতে দিন নেই', 1907, 1961); big(f, 1905, 'উল্টোটাও হয়!', '#c0392b', 92); }
function shPolar(f, a) { skyNight(); stars(f, 40); aurora(f); hills(1250, '#3a4a6a'); snowGround(1300, f, true); house(250, 1440, 1.0, '#8a3a3a', true); house(560, 1420, 0.85, '#3a5a8a', true); house(860, 1450, 1.0, '#5a4a3a', true);
  if (f < 2090) big(f, 2032, 'Polar Night 🌌', '#2f3a6a', 96); else if (f < 2195) { big(f, 2092, 'ট্রমসো: প্রায় ২ মাস', '#2f3a6a', 84); chip(f, 2100, 'সূর্য ওঠেই না · প্রায় ২৭ নভে. – ১৫ জানু.'); } else big(f, 2197, 'টানা অন্ধকার! 🌑', '#2f3a6a', 92); }
function shSummary(f, a) { split(f, 'রাত দেখে না', 'দিন দেখে না', 2268, 2324); if (f < 2322) big(f, 2244, 'গ্রীষ্মে ☀️', '#a3352c', 92); else big(f, 2324, 'শীতে 🌙', '#2f3a6a', 92); }
function shCTA(f, a) { skyDay(); rays(f, 540, 700, 0.1); hills(1350, '#8aa8c0');
  L({ x: 0, y: 0, z: 1 }, 1, () => drawPerson(g, HOST, { x: 540, y: 2000, s: 1.15, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), blink: blink(f, 9) } }));
  if (f < 2512) { clock(540, 860, 130, f, pop(f, 2394, 8)); big(f, 2392, 'পারবেন থাকতে? 🤔', '#2f3a6a', 92); }
  else if (f < 2542) big(f, 2514, '💬 কমেন্টে জানান', '#a3352c', 88);
  else { const k = pop(f, 2546, 8); if (k > 0) { g.save(); g.translate(540, 860); g.scale(k, k); rbox(-330, -80, 660, 160, 40, '#c0392b', 6); txt('Follow @aminshub', 0, 6, 60, '#fffaf0', 'center', 'bold', 'Georgia'); g.restore(); } big(f, 2544, 'অবাক করা তথ্য পেতে', '#2f3a6a', 84); }
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); sun(540, 800, 120, 0); }

const SHOTS = [
  { a: 0, fn: shHook, tone: 'day', shift: 0 }, { a: 295, fn: shWhich, tone: 'warm', shift: 0 }, { a: 370, fn: shNorway, tone: 'day', shift: 0 },
  { a: 594, fn: shArctic, tone: 'day', shift: 0 }, { a: 910, fn: shSvalbard, tone: 'day', shift: 0 }, { a: 1183, fn: shTilt, tone: 'colony', shift: 0 },
  { a: 1634, fn: shCountries, tone: 'day', shift: 0 }, { a: 1827, fn: shTwistLN, tone: 'colony', shift: 0 }, { a: 1898, fn: shSplit, tone: 'day', shift: 0 },
  { a: 2023, fn: shPolar, tone: 'colony', shift: 0 }, { a: 2236, fn: shSummary, tone: 'day', shift: 0 }, { a: 2383, fn: shCTA, tone: 'warm', shift: 0 },
];
