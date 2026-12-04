// ---------- রসগোল্লা কার? scenes ----------
const BENG = CAST.malik, ODIA = CAST.dhaki;
function rays(f, cx = 540, cy = 1000, a = 0.16) { for (let i = 0; i < 12; i++) { g.globalAlpha = a; const o = f * 0.006; P(g, `M${cx},${cy} L${cx + Math.cos(i * 0.52 + o) * 1500},${cy + Math.sin(i * 0.52 + o) * 1500} L${cx + Math.cos(i * 0.52 + 0.1 + o) * 1500},${cy + Math.sin(i * 0.52 + 0.1 + o) * 1500} Z`, '#fff', 0); } g.globalAlpha = 1; }
function fixCard(f, a, l1, l2, y = 1300) { const k = pop(f, a, 10); if (k <= 0) return; g.save(); g.translate(540, y); g.scale(k, k); rbox(-500, -110, 1000, 220, 26, '#fff4f0', 7, '#c0392b'); rbox(-480, -96, 290, 56, 28, '#c0392b', 0); txt('✔ সংশোধিত তথ্য', -335, -67, 34, '#fffaf0'); txt(l1, 0, 0, 44, '#7a1f16'); txt(l2, 0, 62, 30, '#5a4a3a'); g.restore(); }
function ball(x, y, r, brown = false, wob = 0) { g.save(); g.translate(x, y); g.scale(1 + wob, 1 - wob); circ(g, 0, 0, r, brown ? '#d6a062' : '#fdf6e6', Math.max(3, r * 0.07)); if (!brown) { g.globalAlpha = 0.55; P(g, `M${-r * 0.7},${r * 0.45} C${-r * 0.2},${r * 0.95} ${r * 0.6},${r * 0.8} ${r * 0.85},${r * 0.25} C${r * 0.6},${r * 0.6} ${-r * 0.1},${r * 0.75} ${-r * 0.7},${r * 0.45} Z`, '#e6cf9e', 0); g.globalAlpha = 1; } if (brown) { g.globalAlpha = 0.35; circ(g, r * 0.15, r * 0.2, r * 0.75, '#b9783e', 0); g.globalAlpha = 1; } g.globalAlpha = 0.85; circ(g, -r * 0.35, -r * 0.35, r * 0.22, '#ffffff', 0); g.globalAlpha = 1; g.restore(); }
function bowl(x, y, s, brown, n = 3, f = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-170,-30 C-160,90 160,90 170,-30 Z', '#b5643a', 6); g.globalAlpha = 0.5; P(g, 'M-150,-30 L150,-30 L140,-6 L-140,-6 Z', brown ? '#e8b86a' : '#f6e8b0', 0); g.globalAlpha = 1; P(g, 'M-176,-34 L176,-34', null, 8, '#7a3a22');
  const pos = [[-80, -60], [80, -60], [0, -80], [-40, -110], [40, -110]]; for (let i = 0; i < n; i++) ball(pos[i][0], pos[i][1] + Math.sin(f * 0.1 + i) * 2, 56, brown); g.restore(); }
function label(x, y, s, col, tc = '#fffaf0', size = 44) { g.font = `bold ${size}px ${FONT}`; const w = g.measureText(s).width + 50; rbox(x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.75, col, 5); txt(s, x, y + 2, size, tc); }
function vs(x, y, k) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); circ(g, 0, 0, 70, '#c0392b', 6); txt('VS', 0, 6, 60, '#fffaf0', 'center', 'bold', 'Georgia'); g.restore(); }
function person(c, x, y, s, f, o = {}) { drawPerson(g, c, { x, y, s, flip: o.flip, shadow: true, bob: Math.sin(f * 0.08 + x) * 2, handL: o.handL, handR: o.handR, face: { ex: o.ex || 'happy', talk: o.talk || 0, blink: blink(f, x % 7), look: o.look } }); }
function gavel(x, y, s, f, a) { const t = clamp((f - a) / 10, 0, 1), ang = t < 0.6 ? lerp(-0.9, 0.15, t / 0.6) : lerp(0.15, 0, (t - 0.6) / 0.4); g.save(); g.translate(x, y); g.scale(s, s); box(-150, 60, 300, 50, '#8a5a3a', 5); g.save(); g.translate(120, 40); g.rotate(ang); box(-200, -14, 220, 28, '#9a6a3e', 5); rbox(-260, -50, 90, 100, 16, '#7a4a2e', 5); g.restore(); g.restore(); }
function shop(x, y) { box(x - 360, y - 520, 720, 520, '#e8d2a8', 6); P(g, `M${x - 400},${y - 520} L${x + 400},${y - 520} L${x + 360},${y - 620} L${x - 360},${y - 620} Z`, '#c0392b', 6); for (let i = 0; i < 8; i++) P(g, `M${x - 360 + i * 100},${y - 620} L${x - 400 + i * 100 + 40},${y - 520}`, null, 3, '#f6e6c8');
  box(x - 300, y - 480, 600, 80, '#2f5a43', 5); txt('মিষ্টির দোকান', x, y - 438, 46, '#fbf3dc'); box(x - 380, y - 170, 760, 170, '#9a6a3e', 6); box(x - 340, y - 150, 680, 20, '#7a4a2e', 0); }
function pot(x, y, s, f, heat = 1) { g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 5; i++) { const fl = 30 + Math.sin(f * 0.5 + i * 2) * 12; P(g, `M${-120 + i * 60},120 Q${-100 + i * 60},${120 - fl * 2 * heat} ${-90 + i * 60},120 Z`, i % 2 ? '#f6a03a' : '#e0502a', 3); }
  P(g, 'M-230,-40 C-230,110 230,110 230,-40 Z', '#7a7a80', 6); P(g, 'M-240,-46 L240,-46', null, 10, '#5a5a60'); g.globalAlpha = 0.9; P(g, 'M-220,-40 L220,-40 L214,-14 L-214,-14 Z', '#f2c860', 0); g.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { const t = ((f * 0.03 + i / 7) % 1); circ(g, -180 + i * 60, -40 - t * 40, 8 * (1 - t) + 2, 'rgba(255,255,255,.7)', 2); } g.restore(); }
function temple(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s);
  P(g, 'M-170,0 C-170,-260 -120,-430 0,-520 C120,-430 170,-260 170,0 Z', '#e6cfa0', 7); for (let i = 1; i < 7; i++) P(g, `M${-170 + i * 3},${-i * 66} C${-120},${-i * 66 - 8} ${120},${-i * 66 - 8} ${170 - i * 3},${-i * 66}`, null, 3, 'rgba(120,80,40,.5)');
  P(g, 'M-40,-520 L40,-520 L30,-560 L-30,-560 Z', '#c9a04a', 5); circ(g, 0, -580, 22, '#c9a04a', 5); P(g, 'M0,-600 L0,-700', null, 6); P(g, 'M0,-700 L70,-680 L0,-660 Z', '#e04a3a', 4);
  box(-260, -150, 520, 150, '#e0c690', 6); P(g, 'M-270,-150 L270,-150 L200,-230 L-200,-230 Z', '#d6b878', 6); P(g, 'M-50,0 L-50,-100 C-50,-130 50,-130 50,-100 L50,0 Z', '#7a4a2e', 5); g.restore(); }
function cert(x, y, s, f, a, head, line, date, stampK) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-300, -380, 600, 760, 20, '#fffaf0', 7); rbox(-270, -350, 540, 700, 12, null, 3, '#c9a04a');
  txt('GI ট্যাগ', 0, -270, 60, '#2f5a43'); txt('ভৌগোলিক নির্দেশক', 0, -200, 30, '#5a4a3a'); ball(0, -60, 70, head.includes('ওড়িশা')); txt(head, 0, 70, 46, OL); txt(line, 0, 130, 30, '#5a4a3a'); txt(date, 0, 220, 40, '#a3352c');
  if (stampK > 0) { g.save(); g.translate(160, 280); g.rotate(-0.3); g.scale(lerp(1.8, 1, Math.min(1, stampK)), lerp(1.8, 1, Math.min(1, stampK))); g.globalAlpha = Math.min(1, stampK); circ(g, 0, 0, 90, null, 8, '#c0392b'); circ(g, 0, 0, 74, null, 3, '#c0392b'); txt('অনুমোদিত', 0, 4, 30, '#c0392b'); g.restore(); g.globalAlpha = 1; }
  g.restore(); }
function meter(x, y, lab, k, col) { txt(lab, x, y - 60, 36, OL); rbox(x - 160, y - 26, 320, 52, 26, '#fffaf0', 5); if (k > 0) rbox(x - 156, y - 22, 312 * k, 44, 22, col, 0); }
function sweetBG(c1 = '#fff4e0', c2 = '#f0c890') { insertBG(c1, c2); for (let i = 0; i < 10; i++) { g.globalAlpha = 0.18; circ(g, rnd(i) * 1080, 600 + rnd(i + 3) * 1100, 40 + rnd(i + 7) * 40, '#ffffff', 0); } g.globalAlpha = 1; }

function shHook(f, a) { sweetBG(); rays(f, 540, 980);
  const jump = Math.abs(Math.sin(f * 0.12)) * 40; ball(540, 930 - jump, 170, false, Math.max(0, 0.08 - jump / 500)); g.globalAlpha = 0.25; circ(g, 540, 1130, 140, '#3a2c26', 0, OL, 26); g.globalAlpha = 1;
  if (f < 45) big(f, 2, 'রসগোল্লা কার? 🤔', '#a3352c', 96);
  else { big(f, 45, 'বাংলা নাকি ওড়িশা?', '#2f5a43', 88); const k1 = pop(f, 48, 8), k2 = pop(f, 60, 8);
    if (k1 > 0) { g.save(); g.translate(230, 1260); g.scale(k1, k1); bowl(0, 0, 0.8, false, 3, f); label(0, 110, 'বাংলা', '#2f5a43'); g.restore(); }
    if (k2 > 0) { g.save(); g.translate(850, 1260); g.scale(k2, k2); bowl(0, 0, 0.8, true, 3, f); label(0, 110, 'ওড়িশা', '#b5643a'); g.restore(); } }
}
function shFight(f, a) { sweetBG('#fdeee0', '#e8b8a0');
  if (f < 258) { const pull = Math.sin(f * 0.15) * 30; P(g, `M200,1100 L880,1100`, null, 10, '#8a6a4a'); ball(540 + pull, 1040, 110);
    person(BENG, 190 + pull * 0.5, 1460, 0.82, f, { ex: 'serious', handR: [150, 330] }); person(ODIA, 890 + pull * 0.5, 1460, 0.82, f, { flip: true, ex: 'serious', handR: [150, 330] });
    vs(540, 960, pop(f, 116, 8)); big(f, 114, 'দুই রাজ্যের লড়াই!', '#c0392b', 88); fixCard(f, 160, 'বিরোধ শুরু ২০১৫ সালে', 'বাংলার রসগোল্লার ইতিহাস প্রায় ১৫০ বছরের · সূত্র: The Print', 650); }
  else { box(160, 1060, 760, 330, '#8a5a3a', 6); box(130, 1030, 820, 50, '#9a6a3e', 6); gavel(540, 960, 1.2, f, 262); big(f, 260, 'আদালত পর্যন্ত! ⚖️', '#2f5a43', 92); chip(f, 268, '২০১৮: ওড়িশা হাইকোর্টে মামলা'); }
}
function shBangla(f, a) { hostShot(f, a, () => sweetBG(), { hand: true, ex: () => 'happy' }); big(f, 329, 'বাংলা বলে: আমাদের! 🏆', '#2f5a43', 86); }
function shNobin(f, a) { g.fillStyle = grad(0, 0, 0, 1400, ['#f6d8b0', '#fbeedd']); g.fillRect(-300, -300, 1700, 2600); shop(540, 1460);
  person(BENG, 540, 1330, 0.7, f, { ex: f < 506 ? 'calm' : 'happy', handL: f >= 506 ? [-200, 260] : null });
  if (f < 506) { big(f, 414, '১৮৬৮ · কলকাতা', '#a3352c', 92); chip(f, 430, 'নবীনচন্দ্র দাস'); }
  else { const n = Math.min(5, Math.floor((f - 510) / 12) + 1); for (let i = 0; i < n; i++) ball(300 + i * 120, 1270, 50 * pop(f, 510 + i * 12, 8)); big(f, 508, 'সাদা · নরম · স্পঞ্জি', '#2f5a43', 86); }
}
function shMake(f, a) { insertBG('#fff0dc', '#e8c098'); pot(540, 1150, 1.1, f);
  if (f < 658) { for (let i = 0; i < 3; i++) { const k = pop(f, 616 + i * 10, 10); if (k > 0) ball(380 + i * 160, 820, 60 * k); } big(f, 614, 'ছানা + সুজি', '#2f5a43', 96); }
  else if (f < 713) { for (let i = 0; i < 3; i++) { const t = clamp((f - 660 - i * 8) / 30, 0, 1); ball(380 + i * 160, lerp(820, 1080, t), 60); } big(f, 660, 'গরম চিনির সিরায় 🔥', '#c0392b', 86); }
  else { g.fillStyle = 'rgba(255,248,235,.75)'; g.fillRect(-200, 600, 1500, 1000); bowl(540, 1180, 1.4, false, 5, f); rays(f, 540, 1050, 0.1); big(f, 715, 'বিখ্যাত রসগোল্লা ✨', '#a3352c', 92); }
}
function shIdentity(f, a) { sweetBG('#fff6e8', '#f0d0a0'); rays(f, 540, 1000, 0.12); bowl(540, 1180, 1.5, false, 5, f);
  P(g, 'M440,760 L480,690 L540,740 L600,690 L640,760 Z', '#e0aa3e', 6); big(f, 811, 'বাংলার পরিচয় ❤️', '#2f5a43', 96); }
function shOdisha(f, a) { g.fillStyle = grad(0, 0, 0, 1400, ['#f8d8a8', '#fff2dc']); g.fillRect(-300, -300, 1700, 2600); temple(760, 1400, 1.0); g.fillStyle = '#e8d4b0'; g.fillRect(-300, 1400, 1700, 900);
  person(ODIA, 290, 1460, 0.78, f, { ex: f < 1048 ? 'serious' : 'calm', handR: f >= 1130 ? [200, 250] : null });
  if (f >= 1130) { g.save(); g.translate(470, 1150); P(g, 'M-90,0 L90,0 L70,24 L-70,24 Z', '#c9a04a', 4); for (let i = 0; i < 3; i++) ball(-50 + i * 50, -24, 26, true); g.restore(); }
  if (f < 1048) big(f, 918, 'ওড়িশা বলে: আরও পুরনো!', '#b5643a', 80);
  else if (f < 1130) { big(f, 1050, 'পুরী · জগন্নাথ মন্দির', '#2f5a43', 84); chip(f, 1058, '১২শ শতাব্দী — ওড়িশার দাবি'); }
  else big(f, 1132, 'খীরমোহন · ভোগ 🙏', '#a3352c', 88);
}
function shCompare(f, a) { insertBG('#fff6ea', '#ecd0a8'); P(g, 'M540,560 L540,1460', null, 5, 'rgba(58,44,38,.4)');
  const kL = pop(f, 1223, 8), kR = pop(f, 1353, 8);
  if (kL > 0) { g.save(); g.translate(290, 930); g.scale(kL, kL); bowl(0, 0, 0.9, true, 3, f); label(0, 130, 'ওড়িশার রসগোলা', '#b5643a', '#fffaf0', 38); g.restore(); meter(290, 1270, 'মিষ্টি', 0.35 * es(f, 1294, 1330), '#d6a062'); txt('হালকা বাদামি · নরম', 290, 1370, 34, '#5a4a3a'); }
  if (kR > 0) { g.save(); g.translate(790, 930); g.scale(kR, kR); bowl(0, 0, 0.9, false, 3, f); label(0, 130, 'বাংলার রসগোল্লা', '#2f5a43', '#fffaf0', 38); g.restore(); meter(790, 1270, 'মিষ্টি', 0.9 * es(f, 1400, 1440), '#e0aa3e'); txt('সাদা · স্পঞ্জি', 790, 1370, 34, '#5a4a3a'); }
  if (f < 1351) big(f, 1223, 'বাদামি · কম মিষ্টি', '#b5643a', 84); else big(f, 1353, 'সাদা · বেশি মিষ্টি', '#2f5a43', 84);
}
function shGI(f, a) { insertBG('#eef4ea', '#b8d0b0'); cert(540, 1060, 1.0, f, a, 'বাংলার রসগোল্লা', 'পশ্চিমবঙ্গ', '১৪ নভেম্বর ২০১৭', es(f, 1512, 1522) * (f >= 1512 ? 1 : 0));
  if (f < 1599) big(f, 1469, '২০১৭: GI ট্যাগ ✅', '#2f5a43', 92); else big(f, 1601, 'আইনত বাংলারই ⚖️', '#2f5a43', 88); }
function shTwist(f, a) { hostShot(f, a, () => sweetBG('#fdeee0', '#e8b8a0'), { hand: true, ex: () => 'surprised' }); big(f, 1710, 'কিন্তু গল্প শেষ না! 😮', '#c0392b', 84); }
function shGI2(f, a) { insertBG('#fff2e0', '#e8c8a0');
  if (f < 1929) { cert(540, 1060, 1.0, f, a, 'ওড়িশা রসগোলা', 'ওড়িশা', '২৯ জুলাই ২০১৯', f >= 1842 ? es(f, 1842, 1852) : 0); big(f, 1773, '২০১৯: ওড়িশাও পেল!', '#b5643a', 88); }
  else { cert(290, 1040, 0.62, f, a, 'বাংলার রসগোল্লা', 'পশ্চিমবঙ্গ', '২০১৭', 1); cert(790, 1040, 0.62, f, a, 'ওড়িশা রসগোলা', 'ওড়িশা', '২০১৯', 1); const k = pop(f, 1951, 8); if (k > 0) { g.save(); g.translate(540, 1360); g.scale(k, k); txt('🤝', 0, 0, 120, OL); g.restore(); }
    if (f < 1993) big(f, 1931, 'দুই পক্ষই জিতেছে!', '#2f5a43', 88); else big(f, 1995, 'দুইটাই আলাদা মিষ্টি', '#a3352c', 84); }
}
function shCTA(f, a) { sweetBG();
  L({ x: 0, y: 0, z: 1 }, 1, () => drawPerson(g, HOST, { x: 540, y: 2000, s: 1.15, handL: [-230, 220 + Math.sin(f * 0.25) * 30], face: { ex: 'happy', talk: talk(f), blink: blink(f, 9) } }));
  [[2104, 'বাংলার সাদা', 280, false, '#2f5a43'], [2171, 'ওড়িশার বাদামি', 800, true, '#b5643a']].forEach(([t, s, x, br, c]) => { const k = pop(f, t, 8); if (k > 0) { g.save(); g.translate(x, 850); g.scale(k, k); rbox(-200, -150, 400, 300, 30, '#fffaf0', 6, c); ball(0, -40, 70, br); txt(s, 0, 90, 42, c); g.restore(); } });
  if (f < 2234) big(f, 2051, 'আপনি কোনটা খেয়েছেন?', '#2f5a43', 80); else big(f, 2236, '💬 কমেন্টে জানান', '#a3352c', 88);
}
function shCast() { g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H); person(BENG, 300, 1500, 0.9, 0, {}); person(ODIA, 780, 1500, 0.9, 0, { flip: true }); bowl(540, 700, 1.2, false, 5, 0); }

const SHOTS = [
  { a: 0, fn: shHook, tone: 'warm', shift: 0 }, { a: 105, fn: shFight, tone: 'day', shift: 0 }, { a: 320, fn: shBangla, tone: 'warm', shift: 0 },
  { a: 405, fn: shNobin, tone: 'past', shift: 0 }, { a: 605, fn: shMake, tone: 'warm', shift: 0 }, { a: 802, fn: shIdentity, tone: 'warm', shift: 0 },
  { a: 910, fn: shOdisha, tone: 'past', shift: 0 }, { a: 1214, fn: shCompare, tone: 'day', shift: 0 }, { a: 1460, fn: shGI, tone: 'day', shift: 0 },
  { a: 1701, fn: shTwist, tone: 'warm', shift: 0 }, { a: 1764, fn: shGI2, tone: 'day', shift: 0 }, { a: 2042, fn: shCTA, tone: 'warm', shift: 0 },
];
