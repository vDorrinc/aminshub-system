// ---------- Panam Nagar scenes ----------
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const HC = ['#f0d0a8', '#e8c0c8', '#cfe0b8', '#f2dc98', '#c0d8e8', '#e8d0e8'];
function walker(c, x, y, s, f, o = {}) {
  const ph = f * 0.22 + (o.ph || 0), w = o.walk ?? 1;
  drawPerson(g, c, { x, y, s, flip: o.flip, stepX: Math.sin(ph) * 40 * w, liftL: Math.max(0, Math.sin(ph)) * 26 * w, liftR: Math.max(0, -Math.sin(ph)) * 26 * w, bob: -Math.abs(Math.sin(ph)) * 6 * w, sway: Math.sin(ph) * 10 * w,
    handL: o.handL || [-132 + Math.sin(ph) * 30 * w, 440], handR: o.handR || [132 - Math.sin(ph) * 30 * w, 440], face: { ex: o.ex || 'calm', blink: blink(f, o.seed || 3), look: o.look || [4, 0] } });
  if (o.bundle) { const bx = x + (o.flip ? -1 : 1) * 150 * s, by = y - 740 * s + 500 * s; circ(g, bx, by, 70 * s, '#e8d8b8', 4, OL, 56 * s); P(g, `M${bx - 40 * s},${by - 30 * s} L${bx + 40 * s},${by + 30 * s}`, null, 3, '#a08a6a'); }
}
function house(x, base, w, hgt, ci, dec, f, seed = 0, lit = 0) {
  const col = mixHex(HC[ci % HC.length], '#a8a092', dec * 0.65), trim = mixHex('#fffaf0', '#b8b0a2', dec * 0.6), shut = mixHex('#3f8a6a', '#7a8a80', dec * 0.7);
  const top = base - hgt, mid = base - hgt * 0.5;
  box(x, top + 60, w, hgt - 60, col, 5);
  box(x - 10, top + 40, w + 20, 30, trim, 5); box(x - 6, mid - 14, w + 12, 26, trim, 4); box(x - 6, base - 30, w + 12, 30, trim, 4);
  const pw = w / 3;
  for (let i = 0; i < 3; i++) { const cx = x + pw * i + pw / 2, aw = pw * 0.56, ah = hgt * 0.32;
    const dark = dec > 0.5 && rnd(seed + i) > 0.4 ? '#2a2420' : lit > 0 ? mixHex('#5a4632', '#ffd890', lit) : '#5a4632';
    P(g, `M${cx - aw / 2},${base - 30} L${cx - aw / 2},${base - 30 - ah + aw / 2} A${aw / 2},${aw / 2} 0 0 1 ${cx + aw / 2},${base - 30 - ah + aw / 2} L${cx + aw / 2},${base - 30} Z`, dark, 4);
    const ww = pw * 0.44, wh = hgt * 0.26, wy = mid - 30 - wh;
    P(g, `M${cx - ww / 2},${mid - 30} L${cx - ww / 2},${wy + ww / 2} A${ww / 2},${ww / 2} 0 0 1 ${cx + ww / 2},${wy + ww / 2} L${cx + ww / 2},${mid - 30} Z`, trim, 4);
    const broken = dec > 0.4 && rnd(seed * 3 + i) > 0.55;
    box(cx - ww / 2 + 8, wy + ww / 2, ww - 16, mid - 38 - wy - ww / 2, broken ? '#2a2420' : shut, 3);
    if (!broken) for (let k = 0; k < 5; k++) P(g, `M${cx - ww / 2 + 10},${wy + ww / 2 + 10 + k * 14} L${cx + ww / 2 - 10},${wy + ww / 2 + 10 + k * 14}`, null, 2, 'rgba(0,0,0,.25)');
    if (lit > 0 && !broken) { g.globalAlpha = lit * 0.5; circ(g, cx, wy + wh / 2 + 20, ww * 0.5, '#ffe9a0', 0); g.globalAlpha = 1; }
  }
  for (let i = 0; i <= 3; i++) { const px = x + pw * i - 12; box(px, top + 70, 24, hgt - 100, trim, 4); circ(g, px + 12, top + 76, 18, trim, 3); }
  box(x, top, w, 40, trim, 5); for (let i = 0; i < 9; i++) box(x + 12 + i * (w - 24) / 9, top + 6, 10, 30, mixHex(trim, '#c8c0b0', 0.2), 2);
  P(g, `M${x + w / 2 - 90},${top} L${x + w / 2},${top - 70} L${x + w / 2 + 90},${top} Z`, trim, 5); circ(g, x + w / 2, top - 26, 18, mixHex('#c0603a', '#8a7a6a', dec), 3);
  if (dec > 0) {
    g.save(); g.beginPath(); g.rect(x, top, w, hgt); g.clip();
    for (let i = 0; i < 8; i++) { g.globalAlpha = 0.22 * dec; circ(g, x + rnd(seed + i * 7) * w, top + rnd(seed + i * 5) * hgt, 50 + rnd(i + seed) * 70, '#5a5040', 0); }
    g.globalAlpha = 1;
    for (let i = 0; i < Math.floor(6 * dec); i++) { const bx = x + rnd(seed + i * 11) * (w - 90), by = top + 80 + rnd(seed + i * 13) * (hgt - 160); box(bx, by, 80, 46, '#b0604a', 3); P(g, `M${bx},${by + 23} L${bx + 80},${by + 23} M${bx + 40},${by} L${bx + 40},${by + 23} M${bx + 20},${by + 23} L${bx + 20},${by + 46} M${bx + 60},${by + 23} L${bx + 60},${by + 46}`, null, 2, '#7a3a2a'); }
    for (let i = 0; i < 4; i++) { if (rnd(seed + i * 17) > dec) continue; let d = `M${x + rnd(seed + i) * w},${top + 70}`; let cx = x + rnd(seed + i) * w, cy = top + 70; for (let k = 0; k < 6; k++) { cx += (rnd(seed + i * 9 + k) - 0.5) * 60; cy += 40 + rnd(k + i) * 30; d += ` L${cx},${cy}`; } P(g, d, null, 3, '#3a3028'); }
    g.globalAlpha = Math.min(1, dec * 1.3); for (let i = 0; i < 10; i++) circ(g, x + rnd(seed + i * 23) * w, base - 30 - rnd(i * 3 + seed) * 50, 26 + rnd(i) * 20, '#6f8a4a', 0); g.globalAlpha = 1;
    g.restore();
    for (let v = 0; v < 3; v++) { if (rnd(seed + v * 31) > dec) continue; const vx = x + 30 + rnd(seed + v * 29) * (w - 60), len = hgt * 0.6 * dec; P(g, `M${vx},${top + 40} C${vx + 30},${top + 40 + len * 0.3} ${vx - 30},${top + 40 + len * 0.6} ${vx + 10},${top + 40 + len}`, null, 5, '#4a7a3a'); for (let k = 0; k < 8; k++) circ(g, vx + Math.sin(k * 1.7) * 16, top + 50 + k * len / 8, 12, '#5f9a4a', 2, '#3a5a2a', 8); }
  }
}
function street(f, dec, camX = 0, lit = 0, eve = 0) {
  g.fillStyle = grad(0, -200, 0, 1300, eve ? ['#f4b890', '#fbd8c0', '#fff0e0'] : ['#a8d4ee', '#e6f2f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.save(); g.translate(-camX * 0.4, 0); for (let i = 0; i < 6; i++) { P(g, `M${-200 + i * 300},1080 L${-200 + i * 300},${820 - rnd(i) * 80}`, null, 22, '#7a5236'); circ(g, -200 + i * 300, 760 - rnd(i) * 80, 120, mixHex('#7fb060', '#8a9a70', dec * 0.4), 4); } g.restore();
  g.save(); g.translate(-camX, 0);
  for (let i = -1; i < 6; i++) house(i * 400 - 100, 1360, 380, 700 - (i % 2) * 60, i + 3, dec, f, i * 13 + 5, lit);
  g.restore();
  g.fillStyle = mixHex('#d8b890', '#b8a890', dec * 0.6); g.fillRect(-300, 1360, 1700, 900); P(g, 'M-300,1360 L1400,1360', null, 6);
  for (let i = 0; i < 12; i++) P(g, `M${((i * 160 - camX * 1.2) % 1800 + 1800) % 1800 - 300},1440 l90,0`, null, 3, 'rgba(120,90,60,.3)');
  if (dec > 0.3) for (let i = 0; i < 14; i++) { const gx = ((i * 137 - camX) % 1500 + 1500) % 1500 - 200; P(g, `M${gx},1362 l-8,-26 M${gx + 8},1362 l2,-34 M${gx + 16},1362 l10,-24`, null, 4, '#6f8a4a'); }
}
function lane(f, dec, lit = 0, eve = 0) {
  g.fillStyle = grad(0, 0, 0, 1100, eve ? ['#f2a880', '#fbd0b0', '#fff0e0'] : ['#a8d4ee', '#e6f2f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  const S = d => 1 / (1 + 3.4 * d), pt = (side, d, h) => { const s = S(d); return [540 + side * 760 * s, lerp(960 + 820 * s, 960 - 700 * s, h)]; };
  const quad = (side, d0, d1, h0, h1, fill, lw = 3) => { const a = pt(side, d0, h0), b = pt(side, d1, h0), c = pt(side, d1, h1), e = pt(side, d0, h1); P(g, `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${e[0]},${e[1]} Z`, fill, lw); };
  circ(g, 540, 880, 90, mixHex('#7fb060', '#8a9a70', dec * 0.4), 4); P(g, 'M540,960 L540,900', null, 10, '#7a5236');
  const g0 = pt(-1, 0, 0), g1 = pt(-1, 1, 0), g2 = pt(1, 1, 0), g3 = pt(1, 0, 0);
  g.fillStyle = mixHex('#d8b890', '#b8a890', dec * 0.6); g.fillRect(-300, g0[1] - 2, 1700, 900); P(g, `M${g0[0]},${g0[1]} L${g1[0]},${g1[1]} L${g2[0]},${g2[1]} L${g3[0]},${g3[1]} Z`, mixHex('#d8b890', '#b8a890', dec * 0.6), 4);
  for (let k = 1; k < 8; k++) { const d = k / 8, a = pt(-1, d, 0), b = pt(1, d, 0); P(g, `M${a[0]},${a[1]} L${b[0]},${b[1]}`, null, 2, 'rgba(120,90,60,.25)'); }
  for (const side of [-1, 1]) for (let i = 4; i >= 0; i--) {
    const d0 = i * 0.2, d1 = d0 + 0.2, hh = 0.92 + (i % 2) * 0.08, ci = i + (side > 0 ? 2 : 0);
    const col = mixHex(HC[ci % HC.length], '#a8a092', dec * 0.65), trim = mixHex('#fffaf0', '#b8b0a2', dec * 0.6);
    quad(side, d0, d1, 0, hh, col, 4); quad(side, d0, d1, hh - 0.06, hh, trim); quad(side, d0, d1, 0.48, 0.52, trim);
    for (let w = 0; w < 2; w++) { const u0 = d0 + 0.03 + w * 0.09, u1 = u0 + 0.05; const dark = (dec > 0.5 && rnd(i * 7 + w + side) > 0.35); quad(side, u0, u1, 0.06, 0.36, dark ? '#2a2420' : lit ? mixHex('#5a4632', '#ffd890', lit) : '#5a4632'); quad(side, u0, u1, 0.58, 0.82, dark ? '#2a2420' : mixHex('#3f8a6a', '#7a8a80', dec * 0.7)); }
    if (dec > 0.3) { g.globalAlpha = dec * 0.8; quad(side, d0, d1, 0, 0.08, '#6f8a4a', 0); g.globalAlpha = 1; }
  }
}
function stoppedClock(x, y, r) { circ(g, x, y, r, '#f6efe0', 6); circ(g, x, y, r * 0.86, null, 3); P(g, `M${x},${y} L${x},${y - r * 0.6} M${x},${y} L${x + r * 0.4},${y + r * 0.1}`, null, 8); circ(g, x, y, 8, OL, 0); P(g, `M${x - r * 0.3},${y + r * 0.6} L${x + r * 0.2},${y + r * 0.1}`, null, 3, '#3a3028'); }
function hostBG(f) { street(f, 0.7, 0, 0, 1); }

function shPast(f, a) {
  const cx = f * 1.2; street(f, 0, cx, 0.4);
  const ppl = [[CAST.seller, 0], [CAST.woman, 1], [CAST.noble, 2], [CAST.vill1, 3], [CAST.vill2, 4]];
  ppl.forEach(([c, i]) => { const x = ((i * 260 + f * (i % 2 ? 2.2 : -1.8)) % 1500 + 1500) % 1500 - 200; walker(c, x, 1820 + (i % 2) * 60, 0.75, f, { flip: i % 2 === 0, ph: i, seed: i, ex: 'happy', bundle: i === 3 }); });
  for (let i = 0; i < 5; i++) sparkle(150 + i * 200, 700 + (i % 2) * 120, 18 * (0.6 + 0.4 * Math.sin(f * 0.3 + i)));
  chip(f, 2, 'একসময়…');
  if (f < 119) big(f, 46, 'টাকার অভাব ছিল না 💰', '#2f5a43', 80); else if (f < 166) big(f, 119, 'ব্যবসার অভাব ছিল না', '#2f5a43', 80); else big(f, 166, 'মানুষের কোলাহল!', '#a3352c', 92);
}
function shNow(f, a) {
  street(f, 0.85, 200 + (f - a) * 0.5, 0, 1);
  stoppedClock(740, 540, 70);
  walker(HOST, lerp(-100, 380, es(f, a, 379)), 1980, 1.0, f, { walk: f < 379 ? 1 : 0, ex: f > 379 ? 'worried' : 'calm', look: [6, -4], seed: 9 });
  if (f >= 379) { for (let i = 0; i < 6; i++) { g.globalAlpha = 0.85; P(g, `M${200 + i * 140},${900 + (i % 3) * 120} q14,-10 28,0 q-14,10 -28,0`, '#b89a5a', 2); } g.globalAlpha = 1; big(f, 382, 'সময় যেন থেমে গেছে ⏳', '#5a4a3a', 78); }
  else { chip(f, 271, 'আজ'); big(f, 300, 'আজ সেই রাস্তায়…', '#5a4a3a', 84); }
}
function shName(f, a) {
  lane(f, 0.6, 0, 0); const k = pop(f, 496, 8);
  if (k > 0) { g.save(); g.translate(540, 760); g.scale(k, k); rbox(-300, -80, 600, 160, 24, '#2f5a43', 6); rbox(-284, -64, 568, 128, 18, null, 3, '#e6c86a'); txt('পানাম নগর', 0, 6, 92, '#fbf3dc'); g.restore(); }
  chip(f, 457, 'জায়গাটার নাম'); big(f, 500, 'পানাম নগর!', '#a3352c', 110);
}
function shMap(f, a) {
  if (f < 670) {
    parchment(); riverLine([[150, 400], [300, 800], [420, 1100], [480, 1500]], 34); riverLine([[900, 450], [780, 900], [640, 1200], [480, 1500]], 50);
    [[330, 760, 'ঢাকা', 0], [520, 1050, 'নারায়ণগঞ্জ', 1], [700, 1010, 'সোনারগাঁও', 2]].forEach(([x, y, s, i]) => { const k = pop(f, 540 + i * 18, 8); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); circ(g, 0, 0, i === 2 ? 22 : 14, i === 2 ? '#c0392b' : '#3a2c26', 4); txt(s, 0, 54, i === 2 ? 50 : 40, i === 2 ? '#a3352c' : OL); g.restore(); });
    if (f > 600) { g.globalAlpha = 0.3 + 0.2 * Math.sin(f * 0.2); circ(g, 700, 1010, 90, '#e0aa3e', 0); g.globalAlpha = 1; }
    chip(f, 535, 'নকশা • নারায়ণগঞ্জ, সোনারগাঁও'); big(f, 600, 'ঐতিহাসিক নগর', '#a3352c', 92);
  } else {
    g.fillStyle = grad(0, 0, 0, 1000, ['#a8d4ee', '#fff6e8']); g.fillRect(-300, -300, 1700, 1400);
    for (let i = 0; i < 4; i++) house(-60 + i * 300, 1000, 280, 480, i, 0, f, i * 7, 0.3);
    water(1000, f); for (let i = 0; i < 3; i++) boat(((i * 420 + f * 2) % 1500) - 200, 1180 + i * 90, 0.7, f, 3);
    chip(f, 670, 'বাংলার বাণিজ্যকেন্দ্র'); big(f, 680, 'সমৃদ্ধ বাণিজ্যকেন্দ্র', '#2f5a43', 84);
  }
}
function shSettle(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#a8d4ee', '#e6f2f6', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 3; i++) { const k = es(f, 770 + i * 22, 800 + i * 22); if (k <= 0) continue; g.save(); g.beginPath(); g.rect(-100, 1360 - 760 * k, 1300, 900); g.clip(); house(-40 + i * 380, 1360, 360, 680 - (i % 2) * 50, i + 1, 0, f, i * 5, 0.2); g.restore(); }
  g.fillStyle = '#d8b890'; g.fillRect(-300, 1360, 1700, 900); P(g, 'M-300,1360 L1400,1360', null, 6);
  drawPerson(g, CAST.noble, { x: 300, y: 1960, s: 0.95, face: { ex: 'happy', blink: blink(f, 2), look: [6, -2] } });
  drawPerson(g, CAST.seller, { x: 780, y: 1960, s: 0.95, flip: true, face: { ex: 'happy', blink: blink(f, 5), look: [-6, -2] } });
  chip(f, 760, 'উনিশ শতক'); big(f, 820, 'ধনী ব্যবসায়ীদের বসতি', '#2f5a43', 80);
}
function shLane(f, a) { lane(f, 0, 0.3); for (let i = 0; i < 4; i++) sparkle(200 + i * 230, 520 + (i % 2) * 80, 16 * (0.6 + 0.4 * Math.sin(f * 0.3 + i))); big(f, 892, 'রাস্তার দুপাশে বাড়ি', '#2f5a43', 84); chip(f, 900, 'দৃষ্টিনন্দন'); }
function shStyle(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#a8d4ee', '#fff8ec']); g.fillRect(-300, -300, 1700, 2600);
  g.save(); g.translate(540, 1000); const z = 1.55 + es(f, a, a + 130) * 0.1; g.scale(z, z); g.translate(-540, -1000); house(270, 1300, 540, 760, 1, 0, f, 3, 0.2); g.restore();
  [[1010, 280, 760, 'ইউরোপীয় কলাম ও খিলান', 250, 1080], [1050, 800, 640, 'বাংলার নকশা ও খড়খড়ি', 640, 820]].forEach(([t, x, y, s, tx, ty]) => { const k = pop(f, t, 8); if (k <= 0) return; P(g, `M${x},${y + 40} L${tx},${ty}`, null, 5, '#a3352c'); circ(g, tx, ty, 12, '#a3352c', 3); g.save(); g.translate(x, y); g.scale(k, k); g.font = `bold 40px ${FONT}`; const w = g.measureText(s).width + 50; rbox(-w / 2, -36, w, 72, 20, '#fffaf0', 4); txt(s, 0, 4, 40, '#a3352c'); g.restore(); });
  big(f, 990, 'দুই স্থাপত্যের মিশেল', '#2f5a43', 84);
}
function shQ(f, a) { hostShot(f, a, hostBG, { hand: f > 1160, ex: () => 'serious', push: [1231, 1290] }); if (f < 1231) big(f, 1168, 'এত সমৃদ্ধ শহর…', '#2f5a43', 84); else big(f, 1235, 'জনশূন্য কেন?', '#c0392b', 104); }
function shLeave(f, a) {
  street(f, 0.25, 100, 0, 1);
  [[CAST.vill1, 0], [CAST.woman, 1], [CAST.noble, 2]].forEach(([c, i]) => walker(c, lerp(200 - i * 260, 1300 - i * 260, es(f, a, a + 180)), 1960 - i * 20, 0.85, f, { ph: i, seed: i + 2, ex: 'worried', bundle: i !== 2 }));
  chip(f, 1308, 'দেশভাগের পর'); big(f, 1330, 'অনেকে চলে যান', '#5a4a3a', 88);
}
function shFade(f, a) {
  const d = es(f, 1430, 1540); street(f, 0.25 + d * 0.3, 300, 0);
  const n = f < 1499 ? 4 : 1;
  for (let i = 0; i < n; i++) { const x = ((i * 300 + f * (i % 2 ? 1.6 : -1.4)) % 1400 + 1400) % 1400 - 150; walker([CAST.seller, CAST.vill2, CAST.woman, CAST.vill1][i], x, 1880 + (i % 2) * 50, 0.75, f, { flip: i % 2 === 0, ph: i, seed: i }); }
  if (f < 1499) big(f, 1425, 'বদলে যায় ব্যবসা', '#5a4a3a', 88); else big(f, 1502, 'কমে মানুষের আনাগোনা', '#5a4a3a', 80);
}
function shDecay(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#c8d8e0', '#f4ece0']); g.fillRect(-300, -300, 1700, 2600);
  const d = es(f, 1555, 1700);
  g.save(); g.translate(540, 1000); g.scale(1.5, 1.5); g.translate(-540, -1000); house(270, 1300, 540, 760, 4, d, f, 11, 0); g.restore();
  for (let i = 0; i < 6; i++) { const t = ((f * 0.02 + i / 6) % 1); if (d > 0.2) box(300 + i * 90, 600 + t * 800, 18, 12, '#d8c8b0', 2); }
  if (f < 1667) big(f, 1555, 'অবহেলা আর ক্ষয়', '#5a4a3a', 92); else big(f, 1668, 'হারায় পুরোনো জৌলুস', '#5a4a3a', 80);
}
function shMemory(f, a) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#e8c8b0', '#f8ece0']); g.fillRect(-300, -300, 1700, 2600);
  g.save(); g.translate(540, 1000); g.scale(1.4, 1.4); g.translate(-540, -1000);
  house(270, 1300, 540, 760, 4, 0.9, f, 11, 0);
  const gh = f < 1855 ? 0.55 + 0.1 * Math.sin(f * 0.1) : lerp(0.55, 0, es(f, 1855, 1900));
  if (gh > 0) { g.globalAlpha = gh; house(270, 1300, 540, 760, 4, 0, f, 11, 0.8); for (let i = 0; i < 3; i++) circ(g, 270 + 90 + i * 180, 860, 30, '#3a2c26', 0); g.globalAlpha = 1; }
  g.restore();
  if (f < 1855) big(f, 1722, 'স্বপ্ন আর সাফল্যের প্রতীক', '#a3352c', 72); else big(f, 1897, 'নীরব ইতিহাসের সাক্ষী', '#5a4a3a', 80);
}
function shStand(f, a) {
  street(f, 0.9, 500 + (f - a) * 0.6, 0, 1);
  for (let i = 0; i < 5; i++) { const bx = ((i * 200 + f * 3) % 1400) - 200, by = 450 + Math.sin(f * 0.1 + i) * 30 + i * 30, w = Math.sin(f * 0.4 + i) * 12; P(g, `M${bx - 20},${by + w} Q${bx - 10},${by - 6} ${bx},${by} Q${bx + 10},${by - 6} ${bx + 20},${by + w}`, null, 4); }
  chip(f, 1963, 'আজও'); big(f, 1975, 'আজও দাঁড়িয়ে আছে', '#5a4a3a', 88);
}
function shWindows(f, a) {
  g.fillStyle = mixHex(HC[2], '#a8a092', 0.6); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 10; i++) { g.globalAlpha = 0.2; circ(g, rnd(i) * W, rnd(i + 3) * H, 80 + rnd(i) * 80, '#5a5040', 0); } g.globalAlpha = 1;
  P(g, 'M260,1400 L260,820 A280,280 0 0 1 820,820 L820,1400 Z', '#fffaf0', 8); P(g, 'M300,1380 L300,830 A240,240 0 0 1 780,830 L780,1380 Z', '#241e1a', 5);
  box(300, 1120, 480, 18, '#4a3a30', 3); P(g, 'M540,600 L540,1380', null, 8, '#4a3a30');
  for (let i = 0; i < 8; i++) circ(g, 280 + rnd(i) * 520, 1390 - rnd(i + 2) * 40, 20 + rnd(i) * 14, '#6f8a4a', 0);
  [[2063, 'হা হা!', '😊'], [2172, 'টুং টাং', '⚖️'], [2212, 'গল্প…', '🪔']].forEach(([t, s, ic], i) => { if (f < t || f > t + 90) return; const k = (f - t) / 90; g.globalAlpha = Math.sin(k * Math.PI) * 0.75; txt(s, 540 + Math.sin(k * 6 + i) * 60, lerp(1100, 700, k), 64, '#fff6e6'); g.globalAlpha = 1; });
  if (f < 2172) big(f, 2066, 'ভেসে আসে না হাসি', '#5a4a3a', 84); else if (f < 2212) big(f, 2172, 'নেই ব্যবসার শব্দ', '#5a4a3a', 84); else big(f, 2212, 'নেই সংসারের গল্প', '#5a4a3a', 84);
}
function shEnd(f, a) {
  lane(f, 0.85, 0, 1);
  const gl = es(f, 2331, 2380); if (gl > 0) { g.globalAlpha = gl * 0.45; lane(f, 0, 0.9, 1); g.globalAlpha = 1; for (let i = 0; i < 8; i++) sparkle(150 + i * 110, 600 + (i % 3) * 200, 20 * gl * (0.6 + 0.4 * Math.sin(f * 0.3 + i)), gl); }
  if (f < 2331) big(f, 2266, 'ধ্বংস হয় না…', '#5a4a3a', 92); else big(f, 2335, 'স্মৃতি হয়ে বেঁচে থাকে', '#a3352c', 80);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); house(40, 900, 480, 700, 0, 0, 0, 1, 0.3); house(560, 900, 480, 700, 2, 0.9, 0, 7, 0); lane(0, 0.3); }

const SHOTS = [
  { a: 0, fn: shPast, tone: 'past', shift: 0 }, { a: 271, fn: shNow, tone: 'warm', shift: 0 }, { a: 457, fn: shName, tone: 'day', shift: 0 }, { a: 535, fn: shMap, tone: 'past', shift: 0 },
  { a: 760, fn: shSettle, tone: 'past', shift: 0 }, { a: 888, fn: shLane, tone: 'past', shift: 0 }, { a: 984, fn: shStyle, tone: 'day', shift: 0 }, { a: 1124, fn: shQ, tone: 'warm', shift: 0 },
  { a: 1308, fn: shLeave, tone: 'colony', shift: 0 }, { a: 1423, fn: shFade, tone: 'colony', shift: 0 }, { a: 1552, fn: shDecay, tone: 'colony', shift: 0 }, { a: 1720, fn: shMemory, tone: 'warm', shift: 0 },
  { a: 1963, fn: shStand, tone: 'warm', shift: 0 }, { a: 2063, fn: shWindows, tone: 'colony', shift: 0 }, { a: 2263, fn: shEnd, tone: 'dawn', shift: 0 },
];
