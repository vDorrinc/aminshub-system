
// ================= মায়ের ৩৭টা ভয়েস মেসেজ =================
Object.assign(CAST, {
  sohel:  { skin: '#a87650', skinsh: '#8c5f3e', hair: 'short', hairCol: '#16110f', facial: 'none', faceW: 0.95, nose: 'small', top: 'shirt', topCol: '#8fa8c8', sleeve: 'long', bottom: 'trousers', pants: '#5f6470', shoes: '#2a2220' },
  sohelY: { skin: '#b07c56', skinsh: '#946644', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.93, nose: 'small', top: 'shirt', topCol: '#f0d890', sleeve: 'long', bottom: 'trousers', pants: '#4a5a7a', shoes: '#2a2220' },
  sohelW: { skin: '#a87650', skinsh: '#8c5f3e', hair: 'hat', hairCol: '#f2b632', facial: 'none', faceW: 0.95, nose: 'small', top: 'shirt', topCol: '#e8823a', sleeve: 'long', bottom: 'trousers', pants: '#4a5060', shoes: '#2a2220' },
  ammi:   { skin: '#b58258', skinsh: '#996a46', hair: 'bun', hairCol: '#6a625c', faceW: 0.92, nose: 'small', brow: 6, top: 'saree', topCol: '#f4ecdc', blouse: '#5aa07a', sleeve: 'short', sleeveCol: '#5aa07a', bottom: 'saree', pants: '#f4ecdc', border: '#4a9a6a', noDot: true },
  ammiSick: { skin: '#b08560', skinsh: '#946c4a', hair: 'bun', hairCol: '#9a948c', faceW: 0.9, nose: 'small', brow: 6, top: 'saree', topCol: '#f4f0e8', blouse: '#a8b8c8', sleeve: 'short', sleeveCol: '#a8b8c8', bottom: 'saree', pants: '#f4f0e8', border: '#7a9ab8', noDot: true },
  rumana: { skin: '#b98258', skinsh: '#9c6a46', hair: 'long', hairCol: '#16110f', facial: 'none', faceW: 0.88, nose: 'small', brow: 6, top: 'kameez', topCol: '#e88aa0', orna: '#f6d27a', trim: '#fff3c8', sleeve: 'long', bottom: 'trousers', pants: '#f6d27a', shoes: 'sandal' },
  kamal:  { skin: '#94603e', skinsh: '#7a4e32', hair: 'short', hairCol: '#4a4440', facial: 'beard', beardCol: '#6a645e', faceW: 1.02, top: 'genji', topCol: '#ece6d6', sleeve: 'none', bottom: 'lungi', pants: '#6a8aa0' },
  tania:  { skin: '#b07a52', skinsh: '#946240', hair: 'long', hairCol: '#16110f', facial: 'none', faceW: 1.12, faceH: 1.12, nose: 'small', brow: 6, top: 'kameez', topCol: '#8ac8e8', orna: '#ffffff', sleeve: 'short', sleeveCol: '#8ac8e8', bottom: 'trousers', pants: '#f4f4f4', shoes: 'sandal' },
  boss:   { skin: '#c8926a', skinsh: '#ab7650', hair: 'short', hairCol: '#2a2420', facial: 'beard', beardCol: '#2a2420', faceW: 1.0, top: 'shirt', topCol: '#f4f4f0', sleeve: 'long', bottom: 'trousers', pants: '#8a8478', shoes: '#3a2a1e' },
});

// ---------- phone UI ----------
const GREEN = '#25a366', DGREEN = '#1d6b4e';
function badge(x, y, r, n, pulse = 0) { const s = 1 + pulse * 0.12 * Math.abs(Math.sin(NF * 0.2)); g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, r, GREEN, 4, '#ffffff'); txt(BN(n), 0, r * 0.08, r * 1.05, '#ffffff'); g.restore(); }
function bigPhone(x, y, s, fn, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(-206, -414, 440, 860, 50); g.fill();
  rbox(-220, -430, 440, 860, 50, '#1d1d22', 6); rbox(-200, -404, 400, 808, 30, '#efe8dc', 0);
  g.save(); g.beginPath(); g.roundRect(-200, -404, 400, 808, 30); g.clip(); if (fn) fn(); g.restore();
  rbox(-50, -420, 100, 12, 6, '#333', 0); g.restore();
}
function chatHeader(name = 'আম্মা') { box(-200, -404, 400, 120, DGREEN, 0); circ(g, -130, -340, 36, '#d8c0a0', 3, '#fff'); drawMiniFace(-130, -340, 0.28); txt(name, -20, -340, 40, '#ffffff', 'left'); }
function drawMiniFace(x, y, s) { g.save(); g.translate(x, y + 6 * s / 0.28); g.scale(s, s); drawHead(g, CAST.ammi, { ex: 'happy', talk: 0 }); g.restore(); }
function chatList(n, pulse = 0, hi = 0) {
  box(-200, -404, 400, 120, DGREEN, 0); txt('চ্যাট', -150, -340, 38, '#fff', 'left');
  const rows = [['আম্মা', n, '#d8c0a0'], ['রুমানা', 0, '#e88aa0'], ['কামাল ভাই', 0, '#b8a890'], ['সাইট টিম', 0, '#90a8c0']];
  rows.forEach(([nm, c, col], i) => {
    const y = -220 + i * 150; if (i === 0 && hi) { g.globalAlpha = 0.25 * hi; box(-200, y - 70, 400, 140, '#ffe08a', 0); g.globalAlpha = 1; }
    circ(g, -130, y, 46, col, 3); if (i === 0) drawMiniFace(-130, y, 0.34);
    txt(nm, -64, y - 20, 36, '#2a2420', 'left'); g.fillStyle = 'rgba(60,50,40,.35)'; g.fillRect(-64, y + 18, 150, 12);
    if (c > 0) badge(140, y, 34, c, pulse); P(g, `M-200,${y + 75} L200,${y + 75}`, null, 1.5, 'rgba(60,50,40,.18)');
  });
}
function vbubble(x, y, w, label, prog = 0, mine = false, unheard = true) {
  rbox(x, y, w, 96, 22, mine ? '#d8f4c0' : '#ffffff', 3, 'rgba(60,50,40,.35)');
  circ(g, x + 52, y + 48, 30, unheard ? GREEN : '#8a9a90', 0); P(g, `M${x + 44},${y + 32} L${x + 66},${y + 48} L${x + 44},${y + 64} Z`, '#fff', 0);
  for (let i = 0; i < 18; i++) { const bx = x + 96 + i * ((w - 170) / 18), h = 10 + 40 * Math.abs(Math.sin(i * 1.7 + w)); g.fillStyle = i / 18 < prog ? GREEN : 'rgba(60,70,60,.45)'; g.fillRect(bx, y + 48 - h / 2, 7, h); }
  txt(label, x + w - 40, y + 76, 24, '#6a6a6a');
  if (unheard) circ(g, x + w - 26, y + 26, 9, '#3a8ae8', 0);
}
function sentText(x, y, t) { g.font = `bold 34px ${FONT}`; const w = g.measureText(t).width + 60; rbox(x - w, y, w, 76, 20, '#d8f4c0', 3, 'rgba(60,50,40,.35)'); txt(t, x - w / 2, y + 40, 34, '#2a2420'); P(g, `M${x - 40},${y + 60} l8,8 l16,-18 M${x - 28},${y + 60} l8,8 l16,-18`, null, 3, '#3a8ae8'); }
function phoneAt(x, y, s, flip, h, scale = 0.32, glowA = 0) { const [px, py] = hw(x, y, s, h, flip); g.save(); g.translate(px, py); g.rotate(flip ? 0.25 : -0.25); if (glowA) glow(0, 0, 90 * s, '#c8f0ff', glowA); phone(0, 0, scale * s / 0.95, '#3a6a8a'); g.restore(); }
function micIcon(x, y, s, k = 1) { g.save(); g.translate(x, y); g.scale(s * k, s * k); circ(g, 0, 0, 80, GREEN, 6); rbox(-20, -50, 40, 70, 20, '#fff', 0); P(g, 'M-34,0 C-34,40 34,40 34,0 M0,38 L0,56 M-22,56 L22,56', null, 8, '#fff'); g.restore(); }

function voiceCard(dur, prog, unheard) { g.fillStyle = '#efe8dc'; g.fillRect(-300, -300, W + 600, H + 600); box(-300, 0, W + 600, 300, DGREEN, 0); circ(g, 600, 150, 100, '#d8c0a0', 5, '#fff'); drawMiniFace(600, 150, 0.8); txt('আম্মা', 740, 150, 110, '#ffffff', 'left'); g.save(); g.translate(960, 680); g.scale(3.2, 3.2); vbubble(-150, -48, 300, dur, prog, false, unheard); g.restore(); }
// ---------- insets / labels ----------
function inset(x, y, w, h, k, fn, label) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 14, w, h, 30); g.fill();
  rbox(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 36, '#fffaf0', 5);
  g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.clip(); { const us = Math.max(w / 1920, h / 1080); g.scale(us, us); g.translate(-960, -540); } fn(); g.restore();
  if (label) { g.font = `bold 40px ${FONT}`; const lw = g.measureText(label).width + 50; rbox(-lw / 2, -h / 2 - 36, lw, 64, 32, '#c0392b', 4); txt(label, 0, -h / 2 - 3, 40, '#fff'); }
  g.restore();
}
function thoughtDots(x0, y0, x1, y1, k) { for (let i = 0; i < 3; i++) { const t = (i + 1) / 4; circ(g, lerp(x0, x1, t), lerp(y0, y1, t), (8 + i * 6) * k, '#fffaf0', 4); } }
function labelTop(f, a, text, dur = 120, col = '#c0392b') { big(f, a, text, col, 74, dur, 130); }

// ---------- sets ----------
function corridorBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#4a5058', '#5e646c']); g.fillRect(-300, -300, W + 600, H + 600);
  P(g, 'M-300,0 L620,300 L620,760 L-300,1200 Z', '#555b64', 5); P(g, 'M2220,0 L1300,300 L1300,760 L2220,1200 Z', '#50565f', 5);
  box(620, 300, 680, 460, '#3e444c', 4);
  for (let i = 0; i < 4; i++) { const x = 40 + i * 140, t = i / 4; P(g, `M${x},${160 + t * 120} L${x + 90},${190 + t * 110} L${x + 90},${860 - t * 90} L${x},${900 - t * 100} Z`, '#6a5040', 3); txt(BN(101 + i), x + 45, 230 + t * 120, 26, '#f4e6c8'); }
  for (let i = 0; i < 3; i++) { const y = 60 + i * 90; P(g, `M${700 - i * 140},${y} L${1220 + i * 140},${y}`, null, 16, '#e8f4ff'); glow(960, y, 300, '#e8f4ff', 0.18); }
  P(g, 'M620,760 L-300,1200 L2220,1200 L1300,760 Z', '#7a7a72', 0);
  for (let i = 0; i < 8; i++) P(g, `M${960 + (i - 4) * 85},760 L${960 + (i - 4) * 420},1200`, null, 2, 'rgba(255,255,255,.12)');
}
function bunk(x, y, s, col = '#c9c0b0') { g.save(); g.translate(x, y); g.scale(s, s); for (const yy of [-260, 0]) { box(-180, yy - 40, 360, 40, '#6a6e78', 4); rbox(-170, yy - 70, 340, 34, 10, col, 3); rbox(-160, yy - 92, 90, 30, 12, '#f4eef0', 3); } box(-190, -340, 16, 360, '#5a5e68', 3); box(174, -340, 16, 360, '#5a5e68', 3); g.restore(); }
function dorm8(f, dark = 0) {
  g.fillStyle = '#8a8270'; g.fillRect(-300, -300, W + 600, H + 600);
  box(1560, 120, 220, 170, dark ? '#1c2448' : '#bfe0f0', 6); P(g, 'M1670,120 L1670,290', null, 5);
  P(g, 'M-100,330 L2100,300', null, 3); for (let i = 0; i < 9; i++) { const x = 60 + i * 200; P(g, `M${x},${328 - i * 3} L${x + 18},${400 - i * 3} L${x + 100},${400 - i * 3} L${x + 118},${326 - i * 3}`, ['#c0392b', '#5a7aa8', '#e8b83a', '#3f8a5a', '#a88a6a'][i % 5], 3); }
  g.fillStyle = '#6a6254'; g.fillRect(-300, 760, W + 600, 600);
  [[260, '#c9c0b0'], [720, '#b8b0c8'], [1180, '#c8b8a0'], [1640, '#b8c8b0']].forEach(([x, c]) => bunk(x, 800, 1, c));
  if (!dark) bulb(960, 90, f, 0.6);
  if (dark) { g.fillStyle = `rgba(14,18,40,${dark})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
function rooftopBG(f, dawn = 0) {
  const sky = dawn > 0 ? [grad(0, 0, 0, 700, ['#1e2850', '#2e3a66']), dawn] : null;
  g.fillStyle = grad(0, 0, 0, 760, ['#121a36', '#26305a', '#3a3e66']); g.fillRect(-300, -300, W + 600, 1100);
  if (dawn) { g.globalAlpha = dawn; g.fillStyle = grad(0, 0, 0, 760, ['#4a5a8a', '#e8a07a', '#fcd8a0']); g.fillRect(-300, -300, W + 600, 1100); g.globalAlpha = 1; }
  for (let i = 0; i < 50; i++) { g.globalAlpha = 1 - dawn; circ(g, rnd(i) * W, rnd(i + 1) * 420, 1.5 + rnd(i + 2) * 2, '#fff8e0', 0); } g.globalAlpha = 1;
  if (!dawn) { circ(g, 1620, 180, 54, '#f6f0d8', 0); glow(1620, 180, 200, '#f6f0d8', 0.3); }
  const tw = [[80, 220, 160], [300, 300, 120], [520, 180, 200], [800, 260, 140], [1060, 340, 120], [1300, 200, 180], [1560, 280, 140], [1800, 230, 180]];
  tw.forEach(([x, h, w], i) => { box(x - w / 2, 700 - h, w, h, dawn > 0.5 ? '#5a5a78' : '#20243e', 3); for (let r = 0; r < h / 40 - 1; r++) for (let c = 0; c < w / 32 - 1; c++) if (rnd(i * 91 + r * 17 + c) > 0.55) box(x - w / 2 + 12 + c * 32, 700 - h + 18 + r * 40, 14, 18, `rgba(255,216,140,${0.9 - dawn * 0.6})`, 0); });
  // minaret silhouette, far
  P(g, 'M1176,700 L1176,430 L1168,430 L1188,380 L1208,430 L1200,430 L1200,700 Z', dawn > 0.5 ? '#5a5a78' : '#20243e', 3); circ(g, 1188, 372, 8, dawn > 0.5 ? '#5a5a78' : '#20243e', 3);
  g.fillStyle = '#5a5866'; g.fillRect(-300, 700, W + 600, 600);
  for (const x of [240, 1650]) { box(x - 110, 380, 220, 250, '#8a8a96', 5); P(g, `M${x - 110},380 Q${x},330 ${x + 110},380`, '#9a9aa6', 5); box(x - 40, 630, 16, 80, '#4a4a54', 3); box(x + 24, 630, 16, 80, '#4a4a54', 3); }
}
function parapet(y = 860) { box(-300, y, W + 600, 260, '#7a7884', 6); P(g, `M-300,${y + 26} L2300,${y + 26}`, null, 4, 'rgba(0,0,0,.25)'); for (let i = 0; i < 14; i++) P(g, `M${i * 160 - 60},${y + 30} L${i * 160 - 60},${y + 260}`, null, 2, 'rgba(0,0,0,.15)'); }
function macha(x, y, s, lau = 0, grow = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const px of [-260, 0, 260]) box(px - 10, -330, 20, 330, '#9a7a4a', 4);
  P(g, 'M-290,-330 L290,-330 M-290,-300 L290,-300', null, 10, '#8a6a3a');
  for (let i = 0; i < 14 * grow; i++) { const lx = -270 + i * 42, ly = -330 + Math.sin(i) * 14; circ(g, lx, ly, 34, i % 2 ? '#5f9a52' : '#4f8a46', 3); }
  for (let i = 0; i < 5; i++) circ(g, -230 + i * 110, -300, 9, '#fff8e0', 2);
  if (lau > 0) { g.save(); g.translate(40, -300); g.rotate(Math.sin(NF * 0.03) * 0.04); P(g, 'M0,0 L0,30', null, 5, '#4f7a3a'); g.scale(lau, lau); P(g, 'M-26,30 C-50,60 -60,150 -54,230 C-48,300 48,300 54,230 C60,150 50,60 26,30 Z', '#9ac46a', 5); P(g, 'M-20,70 C-30,140 -30,200 -26,250', null, 4, 'rgba(255,255,255,.4)'); g.restore(); }
  g.restore();
}
function yardBG(f, mode = 'dawn', lau = 0) {
  const sky = mode === 'night' ? ['#1e2850', '#2e3a66'] : mode === 'dawn' ? ['#f6b88a', '#fde2c0'] : ['#a8d8f0', '#fdf4e2'];
  g.fillStyle = grad(0, 0, 0, 640, sky); g.fillRect(-300, -300, W + 600, 1000);
  if (mode === 'dawn') { circ(g, 1720, 420, 90, '#fff0c0', 0); glow(1720, 420, 300, '#fff0c0', 0.5); }
  for (let i = 0; i < 6; i++) { const x = -60 + i * 380; box(x + 140, 300, 20, 330, '#7a5a3a', 3); for (let k = 0; k < 6; k++) { g.save(); g.translate(x + 150, 300); g.rotate(-1.4 + k * 0.55); P(g, 'M0,0 C40,-20 110,-10 150,30 C100,10 40,10 0,0 Z', '#4f8a46', 3); g.restore(); } }
  box(860, 300, 900, 420, mode === 'night' ? '#7a6a62' : '#d8b894', 6); P(g, 'M820,310 L1310,170 L1800,310 Z', mode === 'night' ? '#5a5050' : '#a06a44', 6);
  for (let i = 0; i < 12; i++) P(g, `M${880 + i * 74},300 L${880 + i * 74},720`, null, 2, 'rgba(90,60,40,.3)');
  rbox(1220, 440, 150, 280, 6, '#6a4a32', 5); box(980, 430, 150, 120, mode === 'night' ? '#ffd890' : '#4a3a2a', 5); P(g, 'M1055,430 L1055,550', null, 4);
  g.fillStyle = mode === 'night' ? '#6a6070' : '#e2c89c'; g.fillRect(-300, 720, W + 600, 600); P(g, 'M-300,720 L2300,720', null, 5);
  macha(430, 760, 1.05, lau);
  if (mode === 'night') { g.fillStyle = 'rgba(15,18,45,.3)'; g.fillRect(-300, -300, W + 600, H + 600); }
}
function villageRoom(f, lamp = 1) {
  g.fillStyle = grad(0, 0, 0, H, ['#5a4a46', '#6a5650']); g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 14; i++) P(g, `M${i * 150 - 100},0 L${i * 150 - 100},720`, null, 3, 'rgba(30,20,15,.25)');
  box(1380, 180, 260, 220, '#1c2448', 7); P(g, 'M1510,180 L1510,400', null, 6);
  g.fillStyle = '#7a6250'; g.fillRect(-300, 720, W + 600, 600);
  box(1560, 600, 120, 130, '#8a6a4a', 4); P(g, 'M1590,600 L1650,600 L1640,540 L1600,540 Z', '#f6e6b8', 3); circ(g, 1620, 520, 12, '#fff3c0', 0); glow(1620, 520, 420, '#ffd890', 0.6 * lamp);
}
function hospitalBG(f) {
  g.fillStyle = grad(0, 0, 0, H, ['#cfe2d4', '#e4eee2']); g.fillRect(-300, -300, W + 600, H + 600);
  box(-300, 620, W + 600, 30, '#a8c4b0', 0); box(260, 160, 300, 220, '#bfe0f0', 6); P(g, 'M410,160 L410,380', null, 5);
  P(g, 'M1560,120 L1560,700 M1500,700 L1620,700', null, 7, '#9aa0a8'); rbox(1520, 150, 80, 130, 20, 'rgba(220,240,255,.9)', 4); P(g, 'M1560,280 C1560,400 1460,420 1400,480', null, 3, '#9aa0a8');
  g.fillStyle = '#b8c8bc'; g.fillRect(-300, 720, W + 600, 600);
}
function bedWithAmmi(x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  box(-520, 0, 1040, 60, '#9aa0a8', 5); box(-540, -150, 30, 300, '#9aa0a8', 4); box(510, -110, 30, 260, '#9aa0a8', 4);
  rbox(-500, -60, 1000, 70, 20, '#f4f4f0', 4); rbox(-480, -120, 260, 80, 36, '#ffffff', 4);
  g.save(); g.translate(-340, -110); g.rotate(-1.35); g.scale(0.85, 0.85); drawHead(g, CAST.ammiSick, Object.assign({ ex: 'neutral', lid: 0.5, talk: 0, look: [0, 0] }, o.face || {})); g.restore();
  P(g, 'M-250,-70 C-150,-130 300,-120 480,-70 L480,10 L-250,10 Z', o.blanket || '#8ab0d0', 5);
  g.restore();
}
function siteHot(f) { siteBG(f); g.globalAlpha = 0.12; g.fillStyle = '#ff8a30'; g.fillRect(-300, -300, W + 600, H + 600); g.globalAlpha = 1; }
function rods(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (let i = 0; i < 5; i++) P(g, `M-260,${i * 9 - 18} L260,${i * 9 - 18}`, null, 7, '#6a5a52'); P(g, 'M-200,-30 L-200,30 M180,-30 L180,30', null, 10, '#c0392b'); g.restore(); }
function jar(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-40, -60, 80, 110, 18, 'rgba(200,220,200,.85)', 4); rbox(-30, -20, 60, 62, 10, '#a8862a', 0); box(-44, -76, 88, 22, '#c0392b', 4); g.restore(); }
function gamcha(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-90, -36, 180, 72, 8, '#d8433a', 4); for (let i = 0; i < 6; i++) P(g, `M${-90 + i * 34},-36 L${-90 + i * 34},36`, null, 4, '#f4e6c8'); P(g, 'M-90,-8 L90,-8 M-90,14 L90,14', null, 4, '#3a7ac0'); g.restore(); }
function charger(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-30, -40, 60, 70, 10, '#f4f4f4', 4); P(g, 'M-12,-40 L-12,-64 M12,-40 L12,-64', null, 6); P(g, 'M0,30 C0,80 60,80 80,40', null, 6, '#f4f4f4'); g.restore(); }
function fan(x, y, s, spin = 0) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,-200 L0,-20', null, 8, '#8a8a8a'); g.rotate(spin); for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); P(g, 'M0,0 C40,-14 180,-24 210,0 C180,24 40,14 0,0 Z', '#d8d0c0', 4); } circ(g, 0, 0, 26, '#8a8a8a', 4); g.restore(); }
function plateBhorta(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); circ(g, 0, 0, 130, '#f4f4f0', 5, OL, 46); circ(g, -30, -6, 60, '#f4f4f0', 0, OL, 22); for (let i = 0; i < 7; i++) circ(g, -40 + rnd(i) * 40, -10 + rnd(i + 3) * 12, 18, '#f4f0e6', 2); circ(g, 50, 0, 44, '#c0552a', 3, OL, 18); for (let i = 0; i < 4; i++) circ(g, 40 + rnd(i + 9) * 24, -6 + rnd(i) * 10, 5, '#3a2a1e', 0); g.restore(); }
function teacup(x, y, s, steam = 1) { cup(g, x, y, s); for (let i = 0; i < 3; i++) { const t = (NF * 0.015 + i / 3) % 1; g.globalAlpha = (1 - t) * 0.5 * steam; circ(g, x + Math.sin(t * 6 + i) * 10 * s, y - 50 * s - t * 100 * s, (8 + t * 16) * s, '#ffffff', 0); } g.globalAlpha = 1; }
function grave(f) { g.fillStyle = grad(0, 0, 0, H, ['#c8a07a', '#e8c8a0']); g.fillRect(-300, -300, W + 600, H + 600); g.fillStyle = '#8a9a6a'; g.fillRect(-300, 640, W + 600, 600); circ(g, 1500, 400, 200, '#5f8a52', 5); box(1490, 400, 30, 260, '#6a4a32', 4); P(g, 'M560,760 C640,600 1240,600 1320,760 Z', '#9a7a52', 6); for (let i = 0; i < 9; i++) P(g, `M${520 + i * 110},800 L${520 + i * 110},620`, null, 8, '#b89a6a'); P(g, 'M500,660 L1420,660 M500,740 L1420,740', null, 7, '#b89a6a'); }
function dateTree(x, y, s, birds = 0) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-14,0 C-20,-200 10,-360 0,-460 L20,-460 C30,-360 0,-200 14,0 Z', '#8a6a42', 4); for (let k = 0; k < 8; k++) { g.save(); g.translate(10, -460); g.rotate(-Math.PI + k * 0.45); P(g, 'M0,0 C60,-30 160,-20 220,40 C150,10 60,10 0,0 Z', '#4f8a46', 3); g.restore(); } for (let i = 0; i < birds; i++) { const bx = -120 + i * 70, by = -540 - (i % 2) * 30; P(g, `M${bx - 18},${by} Q${bx - 8},${by - 12} ${bx},${by} Q${bx + 8},${by - 12} ${bx + 18},${by}`, null, 5); } g.restore(); }

// ================= shots =================
const NAME = 'আম্মা';
// 1. hook: split call
function shCallSplit(f, a) {
  split(() => { villageRoom(f, 0.9); who(f, 'rumana', 960, 1500, 1.35, { noLegs: true, shadow: false, flip: true, handR: [80, 10], face: { ex: 'worried', look: [-6, 0], lid: 0.15 } }); phoneAt(960, 1500, 1.35, true, [88, 20], 0.3); tear(890, 560, NF * 0.03); tear(1020, 560, NF * 0.03 + 0.5); },
        () => { corridorBG(f); for (let i = 0; i < 4; i++) who(f, ['w1', 'w2', 'ex1', 'kamal'][i], 1500 + i * 120, 1000 - i * 30, 0.6 - i * 0.05, { face: { ex: 'neutral', talk: 0 } }); who(f, 'sohel', 900, 1520, 1.35, { noLegs: true, shadow: false, handR: [80, 10], face: { ex: f > 99 ? 'surprised' : 'worried', look: [6, 0], lid: f > 99 ? 0 : 0.2, talk: 0 } }); phoneAt(900, 1520, 1.35, false, [88, 20], 0.3); });
  if (f >= 99 && f < 250) big(f, 99, '৩৭টা ভয়েস!', '#c0392b', 120, 150, 900);
}
// 2. queue: lowers phone
function shQueue(f, a) {
  corridorBG(f); const k = es(f, 407, 446);
  for (let i = 0; i < 5; i++) who(f, ['w1', 'ex1', 'w2', 'kamal', 'w1'][i], 1250 + i * 150, 1010 - i * 34, 0.72 - i * 0.06, { flip: true, face: { ex: 'neutral', talk: 0 } });
  who(f, 'sohel', 820, 1060, 0.85, { handR: [lerp(80, 120, k), lerp(10, 300, k)], handL: [-120, 400], face: { ex: 'worried', look: [0, 6 * k], lid: 0.3 + 0.2 * k, talk: 0 } });
  phoneAt(820, 1060, 0.85, false, [lerp(88, 130, k), lerp(20, 300, k)], 0.3, k * 0.6);
  labelTop(f, 313, 'রিয়াদ, সৌদি আরব  •  লেবার ক্যাম্প', 140, '#2f5a7a');
}
function shPhone37(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#1e2440', '#2e3458']); g.fillRect(-300, -300, W + 600, H + 600);
  const n = f < 604 ? 37 : 37; bigPhone(960, 560 + 30 * (1 - es(f, a, a + 14)), 1.1, () => chatList(n, f >= 575 ? 1 : 0.3, es(f, 468, 500)));
  if (f >= 604) { const p = pop(f, 604, 10); g.save(); g.translate(1460, 430); g.scale(p, p); badge(0, 0, 130, 37, 0.5); g.restore(); P(g, 'M1350,460 L1150,500', null, 6, '#ffffff'); }
}
function shQueueStill(f, a) {
  corridorBG(f); const push = es(f, 700, 760);
  for (let i = 0; i < 4; i++) who(f, ['w2', 'ex1', 'kamal', 'w1'][i], 1300 + i * 150, 1000 - i * 34, 0.7 - i * 0.06, { flip: true, face: { ex: 'neutral', talk: 0 } });
  who(f, 'w1', 300, 1080, 0.85, { handR: [200, 200 - 100 * es(f, 680, 700)], face: { ex: 'serious', look: [8, 0], talk: 0 } });
  who(f, 'sohel', 820, 1060, 0.85, { handR: [130, 300], handL: [-120, 400], face: { ex: 'worried', look: [0, 8], lid: 0.55, talk: 0 } });
  phoneAt(820, 1060, 0.85, false, [130, 300], 0.3, 0.5);
  if (f >= 687) { const p = pop(f, 687, 8); g.save(); g.translate(420, 260); g.scale(p, p); rbox(-170, -60, 340, 110, 40, '#fffaf0', 5); P(g, 'M-60,48 L-90,100 L-20,48 Z', '#fffaf0', 5); txt('ভাই, আগান', 0, -4, 50, '#3a2c26'); g.restore(); }
}
// 3. departure
function shDeparturePack(f, a) {
  yardBG(f, 'dawn', 0); labelTop(f, 862, '৪ বছর আগে', 160, '#2f6a5a');
  rbox(1200, 820, 420, 60, 14, '#9a7a4a', 5); bag(1420, 790, 1.6);
  who(f, 'ammi', 1080, 1080, 0.88, { handR: [150, 330], handL: [120, 360], over: 'LR', face: { ex: 'calm', look: [10, 10], lid: 0.3 } });
  const items = [[961, jar, 1300], [1080, gamcha, 1420], [1125, charger, 1540]];
  for (const [t, fn, x] of items) if (f >= t) { const k = es(f, t, t + 16); fn(lerp(1180, x, k), lerp(700, 760, k) - Math.sin(k * Math.PI) * 120, 0.9); }
  who(f, 'sohelY', 560, 1080, 0.92, { flip: false, handR: f >= 1193 ? [160, 120] : [130, 360], face: { ex: f >= 1193 ? 'happy' : 'calm', look: [10, 0], lid: 0.2, talk: 0 } });
  if (f >= 1193) { const [px, py] = hw(560, 1080, 0.92, [170, 110], false); charger(px, py - 20, 0.8 * pop(f, 1193, 8)); }
}
function shTania(f, a) {
  yardBG(f, 'day', 0);
  who(f, 'ammi', 1140, 1080, 0.95, { flip: true, handR: [120, 240], face: { ex: f > 1446 ? 'surprised' : 'calm', look: [-8, 10], lid: 0.2, talk: 0 } });
  who(f, 'tania', 820, 1080, 0.72, { handR: [180, 160], handL: [120, 200], face: { ex: 'happy', look: [8, 4], talk: 0 } });
  const [px, py] = hw(820, 1080, 0.72, [180, 150], false); phone(px, py, 0.5, '#3a6a8a');
  if (f >= 1446) { micIcon(960, 330, 1, pop(f, 1446, 10)); if (f > 1460) for (let i = 0; i < 3; i++) { const t = ((NF * 0.03) + i / 3) % 1; g.globalAlpha = 1 - t; circ(g, 960, 330, 90 + t * 120, null, 5, GREEN); g.globalAlpha = 1; } }
  if (f >= 1519) { const k = es(f, 1519, 1556); g.save(); g.globalAlpha = 1 - k * 0.3; P(g, `M1060,330 C1300,${200 - k * 60} 1600,${180 - k * 40} ${1700 + k * 200},${120 - k * 30}`, null, 6, 'rgba(37,163,102,.8)'); plane(1700 + k * 200, 120 - k * 30, 0.3, 1); g.restore(); }
}
function shPromise(f, a) {
  yardBG(f, 'dawn', 0); const hug = es(f, 1728, 1760);
  who(f, 'ammi', 1140 - hug * 60, 1180, 1.05, { flip: true, handR: [lerp(120, 200, hug), lerp(320, 200, hug)], face: { ex: f > 1692 ? 'happy' : 'calm', look: [-8, 2], lid: 0.25 } });
  who(f, 'sohelY', 760 + hug * 60, 1180, 1.1, { handR: [lerp(130, 220, hug), lerp(360, 200, hug)], face: { ex: 'happy', look: [8, 0], lid: 0.2 } });
  bag(560, 1100, 1.2);
}
function shSohelPromise(f, a) { yardBG(f, 'dawn', 0); who(f, 'sohelY', 960, 1950, 1.9, { shadow: false, face: { ex: 'happy', look: [6, 0], lid: 0.15 } }); }
// 4. camp life
function shEarlyListen(f, a) { dorm8(f, 0.15); who(f, 'sohel', 960, 1380, 1.1, { noLegs: true, shadow: false, handR: [80, 10], face: { ex: 'happy', look: [6, 4], lid: 0.4, talk: 0 } }); phoneAt(960, 1380, 1.1, false, [88, 20], 0.3); vbubBox(1450, 300, 'ভয়েস শোনা হলো', true); }
function vbubBox(x, y, l, heard) { g.save(); g.translate(x, y); vbubble(-230, -48, 460, '০:২৪', 1, false, !heard); g.restore(); }
function shSite(f, a) {
  siteHot(f); const x = lerp(300, 1500, seg(f, a, a + 220));
  if (f >= 2016) { const p = pop(f, 2016, 10); g.save(); g.translate(1640, 330); g.scale(p, p); circ(g, 0, 0, 110, '#c0392b', 6); txt('৪৫°', 0, 6, 80, '#fff'); g.restore(); }
  who(f, 'sohelW', x, 1060, 0.9, Object.assign({ handR: [120, -40], handL: [-60, -40], lean: 0.08, face: { ex: 'worried', look: [8, 0], lid: 0.35, talk: 0 } }, walk(NF, 0.22)));
  rods(x + 20, 1060 - 0.9 * 780, 0.9, -0.05);
  for (let i = 0; i < 3; i++) { const t = (NF * 0.05 + i / 3) % 1; tear(x + 60, 1060 - 690 * 0.9 + t * 30, t, 0.8); }
  if (f >= 2036) chip(f, 2036, 'সকাল ৬টা → সন্ধ্যা ৬টা', 960, 980, '#a3352c', 128);
}
function shDorm8(f, a) {
  if (f < 2209) { dorm8(f, 0); labelTop(f, 2165, 'এক ঘরে ৮ জন', 44); for (let i = 0; i < 8; i++) { const [x, y] = [[260, 800], [720, 800], [1180, 800], [1640, 800]][i % 4]; who(f, ['w1', 'w2', 'ex1', 'kamal', 'sohel', 'w1', 'w2', 'ex1'][i], x - 60, (i < 4 ? y - 330 : y - 70) + 10, 0.32, { noLegs: true, shadow: false, face: { ex: 'neutral', lid: 0.5, talk: 0 } }); } return; }
  if (f < 2275) { split(() => { corridorBG(f); for (let i = 0; i < 6; i++) who(f, ['w1', 'w2', 'sohel', 'ex1', 'kamal', 'w2'][i], 500 + i * 220, 1040 - i * 20, 0.7, { flip: true, face: { ex: 'neutral', talk: 0 } }); txt('গোসলের লাইন', 960, 200, 80, '#fffaf0'); },
                         () => { corridorBG(f); for (let i = 0; i < 6; i++) who(f, ['ex1', 'sohel', 'w1', 'w2', 'kamal', 'w1'][i], 500 + i * 220, 1040 - i * 20, 0.7, { flip: true, handR: [120, 200], face: { ex: 'neutral', talk: 0 } }); txt('রান্নার লাইন', 960, 200, 80, '#fffaf0'); }); return; }
  dorm8(f, 0.35); const k = es(f, 2275, 2300);
  g.save(); g.translate(720, 800 - 70); g.rotate(-1.45 * k); who(f, 'sohel', 0, 300, 0.42, { shadow: false, noLegs: true, face: { ex: 'neutral', lid: lerp(0.3, 1, k), talk: 0 } }); g.restore();
  if (k > 0.9) txt('z z z', 780, 560 - (NF % 60), 40, '#fffaf0');
}
function shBadgeClimb(f, a) {
  dorm8(f, 0.6); const n = Math.round(lerp(3, 30, seg(f, 2348, 2600)));
  g.save(); g.translate(720, 730); g.rotate(-1.45); who(f, 'sohel', 0, 300, 0.42, { shadow: false, noLegs: true, face: { ex: 'neutral', lid: f > 2447 && f < 2540 ? 0.5 : 1, talk: 0 } }); g.restore();
  const lit = (Math.floor(NF / 45) % 2) ? 1 : 0.4; phone(980, 690, 0.45, lit > 0.5 ? '#c8f0ff' : '#3a6a8a'); glow(980, 690, 160, '#c8f0ff', 0.3 * lit);
  inset(1420, 420, 520, 520, pop(f, 2348, 10), () => { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, W, H); g.save(); g.translate(960, 540); g.scale(1.25, 1.25); chatList(n, 1); g.restore(); });
  if (f >= 2519) { const p = pop(f, 2519, 8); g.save(); g.translate(700, 330); g.scale(p, p); rbox(-200, -60, 400, 110, 40, '#fffaf0', 5); txt('রাতে শুনব…', 0, -2, 50, '#3a2c26'); g.restore(); }
  if (f >= 2566) { g.fillStyle = `rgba(10,12,30,${0.5 * es(f, 2566, 2590)})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
function shMoneySplit(f, a) {
  split(() => { siteBG(f); who(f, 'sohelW', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [150, 200], face: { ex: 'neutral', look: [6, 10], lid: 0.35, talk: 0 } }); const [px, py] = hw(960, 1500, 1.3, [150, 190], false); phone(px, py, 0.6, '#3a6a8a'); if (f >= 2683) { const p = pop(f, 2683, 8); g.save(); g.translate(1300, 420); g.scale(p * 1.6, p * 1.6); sentText(120, -40, 'টাকা পাঠাইছি'); g.restore(); } },
        () => { yardBG(f, 'day', 0.6); who(f, 'ammi', 960, 1500, 1.3, { noLegs: true, shadow: false, flip: true, handR: [150, 120], face: { ex: f > 2807 ? 'happy' : 'calm', look: [-6, 8], lid: 0.2, talk: f > 2807 && f < 2860 ? 0.6 * Math.abs(Math.sin(NF)) : 0 } }); const [px, py] = hw(960, 1500, 1.3, [150, 110], true); phone(px, py, 0.6, '#3a6a8a'); if (f >= 2807) micIcon(960, 220, 0.8, pop(f, 2807, 8)); });
  if (f >= 2861) { const p = pop(f, 2861, 10); g.save(); g.translate(960, 900); g.scale(p, p); badge(0, 0, 80, 31, 0.6); g.restore(); }
}
// 5. Kamal
function kamalBed(x, y, s, phoneOn = 1, turned = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rbox(-360, -40, 720, 70, 14, '#b8b0c8', 4); rbox(-340, -100, 200, 70, 30, '#f4eef0', 4);
  g.save(); g.translate(-230, -110); g.rotate(-1.4 - turned * 0.3); g.scale(0.8, 0.8); drawHead(g, CAST.kamal, { ex: 'worried', lid: 0.6, talk: 0, look: [0, 0] }); g.restore();
  if (phoneOn) { g.save(); g.translate(-200, -170); g.rotate(-0.4); glow(0, 0, 80, '#c8f0ff', 0.4); phone(0, 0, 0.36, '#c8f0ff'); g.restore(); }
  P(g, `M-170,-60 C-60,${-130 - turned * 20} 260,-110 360,-50 L360,20 L-170,20 Z`, '#d8c0a8', 5);
  g.restore();
}
function shKamal(f, a) {
  dorm8(f, f >= 3153 ? 0.55 : 0.1);
  if (f < 3153) { who(f, 'kamal', 1240, 1080, 0.9, { flip: true, face: { ex: 'neutral', look: [-6, 4], lid: 0.4, talk: 0 } }); who(f, 'sohel', 640, 1080, 0.86, { face: { ex: 'neutral', look: [8, 0], lid: 0.2, talk: 0 } }); chip(f, 3043, 'কামাল ভাই  •  ১৫ বছর প্রবাসে', 960, 980, '#2f5a7a'); return; }
  const turned = es(f, 3609, 3660); kamalBed(1250, 760, 1.15, f < 3620 ? 1 : 0, turned);
  if (f >= 3205 && f < 3600) { for (let i = 0; i < 3; i++) { const t = (NF * 0.02 + i / 3) % 1; g.globalAlpha = 1 - t; P(g, `M${1060 + t * 60},${520 - t * 40} q16,-10 0,-24`, null, 4, '#c8f0ff'); } g.globalAlpha = 1; }
  who(f, 'sohel', 480, 1300, 1.0, { noLegs: true, shadow: false, face: { ex: f >= 3496 && f < 3540 ? 'worried' : 'neutral', look: [10, 4], lid: 0.3 } });
}
// 6. stroke
function shStrokeSplit(f, a) {
  split(() => { hospitalBG(f); bedWithAmmi(1000, 920, 0.9); who(f, 'rumana', 1250, 1500, 1.25, { noLegs: true, shadow: false, flip: true, handR: [80, 10], face: { ex: 'worried', look: [-8, 4], lid: 0.3 } }); phoneAt(1250, 1500, 1.25, true, [88, 20], 0.3); },
        () => { corridorBG(f); who(f, 'sohel', 960, 1520, 1.35, { noLegs: true, shadow: false, handR: [80, 10], face: { ex: 'worried', look: [0, 2], lid: f > 4009 ? 0.1 : 0.2, talk: 0 } }); phoneAt(960, 1520, 1.35, false, [88, 20], 0.3); });
  if (f >= 3900) chip(f, 3900, 'স্ট্রোক', 480, 980, '#a3352c', 120);
}
function shAloneCrowd(f, a) {
  const k = es(f, a, a + 120);
  blurOf(6 + k * 10, () => { corridorBG(f); for (let i = 0; i < 9; i++) who(f, ['w1', 'w2', 'ex1', 'kamal'][i % 4], 960 + (i - 4) * (220 + k * 160), 1000 - (i % 2) * 40, 0.7 - k * 0.2, { face: { ex: 'neutral', talk: 0 } }); });
  g.fillStyle = `rgba(20,24,40,${0.3 + k * 0.3})`; g.fillRect(-300, -300, W + 600, H + 600);
  who(f, 'sohel', 960, 1950, 1.9, { shadow: false, face: { ex: 'worried', look: [0, 6], lid: 0.45, talk: 0 } });
}
// 7. rooftop voices
function shRoofOpen(f, a) { rooftopBG(f); who(f, 'sohel', 960, 1400, 1.05, { noLegs: true, shadow: false, handR: [130, 280], handL: [-60, 300], face: { ex: 'worried', look: [4, 10], lid: 0.4, talk: 0 } }); parapet(900); const [px, py] = hw(960, 1400, 1.05, [130, 270], false); glow(px, py, 120, '#c8f0ff', 0.4); phone(px, py, 0.45, '#c8f0ff'); if (f >= 4379) { const p = pop(f, 4379, 8); inset(1480, 380, 520, 520, p, () => voiceCard('০:১৮', seg(f, 4446, 4640), f < 4446), 'ভয়েস ১'); } }
const MEM = [
  [4446, 4650, 'ভয়েস ১', () => { yardBG(NF, 'day', 0.9); who(NF, 'ammi', 1200, 1080, 0.95, { flip: true, handR: [200, -100], face: { ex: 'happy', look: [-6, -8], talk: talkOf('ma') } }); }],
  [4650, 4820, 'ভয়েস ৯', () => { villageRoom(NF, 0.6); fan(960, 300, 1.3, NF * 0.4); who(NF, 'ammi', 1300, 1080, 0.9, { flip: true, handR: [150, 120], face: { ex: 'happy', look: [-6, -10], talk: talkOf('ma') } }); }],
  [4820, 5132, 'ভয়েস ১৭', () => { villageRoom(NF, 1); plateBhorta(760, 820, 1.4); who(NF, 'ammi', 1250, 1200, 1.0, { flip: true, noLegs: true, shadow: false, face: { ex: NF > 5040 ? 'worried' : 'happy', look: [-10, 10], lid: 0.3, talk: talkOf('ma') } }); }],
  [5132, 5310, 'ভয়েস ২৩', () => { villageRoom(NF, 0.7); who(NF, 'ammi', 1000, 1200, 1.0, { noLegs: true, shadow: false, lean: NF < 5170 ? Math.sin(NF * 0.8) * 0.04 : 0, handL: [-40, 80], face: { ex: 'worried', look: [0, 4], lid: 0.3, talk: talkOf('ma') } }); P(g, 'M760,520 C860,460 1140,460 1240,520 L1260,760 L740,760 Z', '#8a5a7a', 5); }],
];
function shRoofVoices(f, a) {
  rooftopBG(f); who(f, 'sohel', 560, 1400, 1.05, { noLegs: true, shadow: false, handR: [130, 280], handL: [-60, 300], face: { ex: 'worried', look: [10, 6], lid: 0.35, talk: 0 } }); parapet(900);
  const [px, py] = hw(560, 1400, 1.05, [130, 270], false); glow(px, py, 120, '#c8f0ff', 0.4); phone(px, py, 0.45, '#c8f0ff');
  let m = MEM[0]; for (const x of MEM) if (f >= x[0]) m = x;
  thoughtDots(640, 420, 920, 360, 1);
  inset(1300, 430, 900, 520, pop(f, m[0], 10), m[3], m[2]);
  if (f >= 4652 && f < 4700) chip(f, 4652, 'তারপর আরেকটা…', 560, 980, '#2f5a7a', 48);
  if (f >= 4825 && f < 4875) chip(f, 4825, 'তারপর আরেকটা…', 560, 980, '#2f5a7a', 50);
  if (f >= 5271) { const p = pop(f, 5271, 8); g.save(); g.translate(1300, 870); g.scale(p, p); rbox(-260, -50, 520, 100, 40, '#fffaf0', 5); txt('তুই খাইছস তো?', 0, 2, 50, '#c0392b'); g.restore(); }
}
function shEatenQ(f, a) {
  rooftopBG(f); who(f, 'sohel', 960, 1950, 1.9, { shadow: false, face: { ex: 'worried', look: [0, 10], lid: 0.45, talk: 0 } });
  const qs = [[5314, 420, 300, -0.08], [5340, 1500, 260, 0.06], [5370, 380, 700, 0.05], [5397, 1540, 640, -0.05], [5410, 960, 160, 0]];
  qs.forEach(([t, x, y, r]) => { if (f < t) return; const p = pop(f, t, 8); g.save(); g.translate(x, y); g.rotate(r); g.scale(p, p); rbox(-210, -44, 420, 88, 36, '#fffaf0', 4); txt('তুই খাইছস তো?', 0, 2, 42, '#3a2c26'); g.restore(); });
  if (f >= 5444) chip(f, 5444, 'একটারও উত্তর যায়নি', 960, 980, '#a3352c');
}
// 8. voice 29
function shVoice29(f, a) {
  rooftopBG(f); g.fillStyle = 'rgba(10,12,30,.4)'; g.fillRect(-300, -300, W + 600, H + 600);
  bigPhone(560, 560, 1.05, () => { chatHeader(); for (let i = 0; i < 3; i++) vbubble(-180, -220 + i * 130, 360, ['০:১১', '০:০৯', '০:১৪'][i], i === 2 ? seg(f, 5641, 5850) : 1, false, i === 2 && f < 5641); txt('ভয়েস ২৯', 0, 260, 34, '#6a6a6a'); });
  inset(1340, 520, 860, 600, pop(f, 5625, 10), () => { hospitalBG(NF); who(NF, 'boss', 1450, 1080, 0.9, { flip: true, hair: 'short', face: { ex: 'serious', look: [-8, 0], talk: 0 } }); who(NF, 'ammi', 700, 1300, 1.15, { noLegs: true, shadow: false, handL: [-20, 60], face: { ex: 'worried', look: [6, 0], lid: 0.3, talk: talkOf('ma') } }); circ(g, 1460, 520, 30, null, 6, '#9aa0a8'); }, 'ভয়েস ২৯');
}
function shSohelPhoneSad(f, a) { rooftopBG(f); who(f, 'sohel', 960, 1500, 1.25, { noLegs: true, shadow: false, handR: [120, 240], handL: [-100, 260], over: 'LR', face: { ex: 'worried', look: [0, 12], lid: 0.55, talk: 0 } }); parapet(980); const [px, py] = hw(960, 1500, 1.25, [100, 240], false); glow(px, py, 140, '#c8f0ff', 0.5); phone(px, py, 0.5, '#c8f0ff'); if (f >= 6015) chip(f, 6015, 'শুধু শোনা হয়নি', 960, 980, '#a3352c'); }
// 9. Kamal on the roof
function shKamalRoof(f, a) {
  rooftopBG(f); const k = es(f, a, a + 60);
  who(f, 'sohel', 680, 1400, 1.05, { noLegs: true, shadow: false, handR: [120, 280], face: { ex: 'worried', look: [10 * k, 6], lid: 0.4, talk: 0 } });
  who(f, 'kamal', lerp(1700, 1180, k), 1400, 1.05, Object.assign({ noLegs: true, shadow: false, flip: true, handR: [140, 260], face: { ex: 'calm', look: [-8, 4], lid: 0.35 } }, k < 1 ? { bob: Math.abs(Math.sin(NF * 0.25)) * -6 } : {}));
  parapet(900); teacup(900, 880, 1.0, 1); if (k > 0.9) teacup(1040, 880, 1.0, 1);
  if (f >= 6269) { const [px, py] = hw(1180, 1400, 1.05, [140, 250], true); glow(px, py, 120, '#c8f0ff', 0.45); phone(px, py, 0.45, '#c8f0ff'); }
}
function shKamalCU(f, a) {
  if (f >= 6505) { grave(f); g.fillStyle = 'rgba(30,20,40,.25)'; g.fillRect(-300, -300, W + 600, H + 600); inset(1420, 760, 620, 420, pop(f, 6505, 10), () => { rooftopBG(NF); who(NF, 'kamal', 960, 1950, 1.9, { shadow: false, flip: true, face: { ex: 'worried', look: [-2, 6], lid: 0.5 } }); }); labelTop(f, 6534, 'জানাজার ৩ দিন পরে', 60, '#3a3a42'); return; }
  rooftopBG(f); who(f, 'kamal', 960, 1950, 1.9, { shadow: false, flip: true, face: { ex: 'worried', look: [-4, 6], lid: 0.45 } });
}
function shKamalHand(f, a) {
  rooftopBG(f); const leave = es(f, 6700, 6780);
  who(f, 'sohel', 760, 1500, 1.25, { noLegs: true, shadow: false, face: { ex: 'worried', look: [10, 2], lid: 0.3, talk: 0 } });
  who(f, 'kamal', 1260 + leave * 600, 1500, 1.25, { noLegs: true, shadow: false, flip: true, handR: leave > 0 ? [140, 300] : [300, 160], face: { ex: 'calm', look: [-10, 2], lid: 0.3 } });
  parapet(1000); teacup(1000, 980, 1.1, 1);
}
// 10. voice 37
function shVoice37(f, a) {
  rooftopBG(f); g.fillStyle = 'rgba(10,12,30,.35)'; g.fillRect(-300, -300, W + 600, H + 600);
  bigPhone(560, 560, 1.05, () => { chatHeader(); for (let i = 0; i < 3; i++) vbubble(-180, -220 + i * 130, 360, ['০:১৩', '০:০৮', '০:১৬'][i], i === 2 ? seg(f, 6888, 7130) : 1, false, i === 2 && f < 6888); txt('শেষ ভয়েস: ৩৭', 0, 260, 34, '#c0392b'); });
  inset(1340, 520, 860, 600, pop(f, 6871, 10), () => { villageRoom(NF, 1); who(NF, 'ammi', 960, 1300, 1.15, { noLegs: true, shadow: false, handR: [120, 120], face: { ex: 'calm', look: [6, 10], lid: 0.35, talk: talkOf('ma') } }); const [px, py] = hw(960, 1300, 1.15, [120, 110], false); phone(px, py, 0.5, '#3a6a8a'); }, 'ভয়েস ৩৭');
}
function shSohelCry(f, a) { rooftopBG(f); who(f, 'sohel', 960, 1950, 1.9, { shadow: false, face: { ex: 'worried', look: [0, 8], lid: 0.55 } }); tear(900, 640, NF * 0.025, 1.3); tear(1030, 640, NF * 0.025 + 0.4, 1.3); }
function shDawnRoof(f, a) {
  const d = es(f, 7400, 7620); rooftopBG(f, d);
  who(f, 'sohel', 960, 1420, 1.0, { noLegs: true, shadow: false, handR: [40, 250], handL: [-30, 260], over: 'LR', face: { ex: 'worried', look: [0, 8], lid: 0.7, talk: 0 } });
  const [px, py] = hw(960, 1420, 1.0, [20, 240], false); phone(px, py, 0.4, '#3a6a8a'); parapet(920);
  if (f >= 7438) { for (let i = 0; i < 3; i++) { const t = ((NF * 0.012) + i / 3) % 1; g.globalAlpha = (1 - t) * 0.5; circ(g, 1188, 372, 30 + t * 200, null, 3, '#fff4d8'); } g.globalAlpha = 1; }
}
// 11. turn
function shSupervisor(f, a) {
  siteBG(f); box(1100, 460, 700, 300, '#d8d0c0', 6); box(1120, 480, 220, 140, '#bfe0f0', 4); txt('সাইট অফিস', 1450, 520, 40, '#3a2c26');
  who(f, 'boss', 1500, 1080, 0.9, { flip: true, handR: [150, 200], face: { ex: 'neutral', look: [-8, 6], talk: 0 } });
  who(f, 'sohelW', 860, 1080, 0.9, { handR: [220, 200], face: { ex: 'worried', look: [8, 0], lid: 0.2, talk: 0 } });
  const [px, py] = hw(860, 1080, 0.9, [230, 190], false); g.save(); g.translate(px + 40, py - 20); g.rotate(0.06); rbox(-80, -100, 160, 200, 6, '#fffaf0', 4); txt('ছুটির', 0, -60, 30, '#3a2c26'); txt('দরখাস্ত', 0, -24, 30, '#3a2c26'); for (let i = 0; i < 4; i++) P(g, `M-56,${10 + i * 20} L56,${10 + i * 20}`, null, 3, 'rgba(60,50,40,.35)'); g.restore();
  if (f >= 7789) chip(f, 7789, 'ছুটি মিলবে ৩ মাস পর', 960, 980, '#a3352c');
}
function shVideoCall(f, a) {
  split(() => { siteBG(f); who(f, 'sohelW', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [170, 120], face: { ex: f > 8268 ? 'happy' : 'worried', look: [8, 0], lid: 0.2 } }); const [px, py] = hw(960, 1500, 1.3, [180, 110], false); phone(px, py, 0.6, '#c8f0ff'); },
        () => { hospitalBG(f); bedWithAmmi(1000, 920, 0.85, { face: { ex: 'neutral', lid: f > 8148 ? 0.2 : 0.5, look: [0, 0] } }); who(f, 'rumana', 1250, 1500, 1.25, { noLegs: true, shadow: false, flip: true, handR: [300, 200], face: { ex: 'worried', look: [-10, 8], lid: 0.3, talk: 0 } }); const [px, py] = hw(1250, 1500, 1.25, [310, 190], true); phone(px, py, 0.55, '#c8f0ff'); });
}
function shAmmiTear(f, a) { hospitalBG(f); g.save(); g.translate(960, 600); g.scale(2.2, 2.2); g.translate(-960, -600); bedWithAmmi(1300, 760, 1.1, { face: { ex: 'worried', lid: 0.35, look: [0, 0] } }); g.restore(); if (f >= 8392) tear(560, 330, 0.2 + (seg(f, 8392, 8506) * 0.9), 2.2); }
function shDailyVoices(f, a) {
  split(() => { rooftopBG(f, 0.75); who(f, 'sohel', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [120, 80], face: { ex: 'happy', look: [6, 4], talk: 0.5 * Math.abs(Math.sin(NF * 0.9)) } }); const [px, py] = hw(960, 1500, 1.3, [120, 70], false); phone(px, py, 0.6, '#c8f0ff'); micIcon(1500, 260, 0.7, pop(f, 8577, 8));
          const ic = [[8662, () => { g.save(); g.translate(400, 300); g.scale(0.9, 0.9); P(g, 'M-90,0 L90,0 L70,70 L-70,70 Z', '#8a8a8a', 5); for (let i = 0; i < 3; i++) P(g, `M${-30 + i * 30},-20 q10,-20 0,-40`, null, 4, '#fff'); g.restore(); }], [8702, () => rods(400, 520, 0.6)], [8741, () => dateTree(1650, 900, 0.8, 4)]];
          ic.forEach(([t, fn]) => { if (f >= t) { g.save(); const p = pop(f, t, 8); g.globalAlpha = Math.min(1, p); fn(); g.restore(); } }); },
        () => { hospitalBG(f); bedWithAmmi(980, 920, 1.1, { face: { ex: f > 8816 ? 'calm' : 'neutral', lid: 0.3, look: [0, 0] } }); who(f, 'rumana', 600, 1500, 1.25, { noLegs: true, shadow: false, handR: [320, 80], face: { ex: 'calm', look: [10, 8], lid: 0.3, talk: 0 } }); const [px, py] = hw(600, 1500, 1.25, [330, 70], false); phone(px, py, 0.55, '#c8f0ff'); });
  labelTop(f, 8577, 'প্রতিদিন মাগরিবের পর', 200, '#2f6a5a');
}
// 12. callback
function shTwoMonths(f, a) {
  siteBG(f); labelTop(f, 8977, '২ মাস পর', 90, '#2f6a5a');
  const buzz = f >= 9077 ? Math.sin(NF * 2.2) * 6 * (f < 9140 ? 1 : 0) : 0;
  who(f, 'sohelW', 960, 1080, 0.95, { handR: [150, 250], handL: [-120, 380], face: { ex: f >= 9142 ? 'surprised' : 'neutral', look: [8, 10], lid: 0.2, talk: 0 } });
  const [px, py] = hw(960, 1080, 0.95, [150, 240], false); phone(px + buzz, py, 0.45, f >= 9077 ? '#c8f0ff' : '#3a6a8a');
  if (f >= 9077 && f < 9150) for (const d of [-1, 1]) P(g, `M${px + d * 50},${py - 30} l${d * 14},-10 M${px + d * 56},${py} l${d * 18},0 M${px + d * 50},${py + 30} l${d * 14},10`, null, 4, '#3a2c26');
  if (f >= 9142) inset(1450, 420, 600, 420, pop(f, 9142, 10), () => voiceCard('০:০৩', 0, true));
}
function shBaba(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#f6d27a', '#fbe8b8']); g.fillRect(-300, -300, W + 600, H + 600); glow(960, 540, 700, '#fff4c0', 0.6);
  who(f, 'sohelW', 560, 1950, 1.9, { shadow: false, face: { ex: f >= 9284 ? 'happy' : 'surprised', look: [10, 0], lid: f >= 9284 ? 0.45 : 0 , talk: 0 } });
  if (f >= 9300) { tear(470, 640, NF * 0.025, 1.3); tear(600, 640, NF * 0.025 + 0.5, 1.3); }
  g.save(); g.translate(1400, 540); g.scale(1.3, 1.3); vbubble(-200, -48, 400, '০:০৩', seg(f, 9250, 9310), false, f < 9250); g.restore();
  if (f >= 9250) { const p = pop(f, 9250, 10); g.save(); g.translate(1400, 330); g.scale(p, p); txt('বা… বাবা', 0, 0, 96, '#c0392b'); g.restore(); }
  if (f >= 9353) chip(f, 9353, 'থেরাপির পর প্রথম শব্দ', 1400, 840, '#2f6a5a');
  const bn = f < 9400 ? 1 : 0; if (bn) { badge(1700, 200, 70, 1, 0.5); } else { const p = pop(f, 9400, 8); g.save(); g.translate(1700, 200); g.scale(p, p); circ(g, 0, 0, 70, '#8a9a90', 4, '#fff'); txt('০', 0, 6, 74, '#fff'); g.restore(); }
}
// 13. home
function shHome(f, a) {
  yardBG(f, 'dawn', 1.6); labelTop(f, 9523, '৩ মাস পর', 70, '#2f6a5a');
  const walkK = es(f, 9523, 9600), st = es(f, 9601, 9665), pt = es(f, 9689, 9720);
  who(f, 'ammiSick', 1180, 1080, 0.95, { flip: true, lean: lerp(0.18, 0.04, st), handL: [-150, lerp(520, 430, st)], handR: pt > 0 ? [lerp(150, 300, pt), lerp(330, 0, pt)] : [150, 330], face: { ex: f > 9751 ? 'happy' : 'calm', look: pt > 0.5 ? [-10, -10] : [-10, 2], lid: 0.3 } });
  P(g, `M${1180 + 140},${1080 - 0.95 * 740 + 0.95 * lerp(520, 430, st)} L${1180 + 150},1080`, null, 10, '#8a5a32');
  const sx = lerp(-200, 820, walkK); const gone = es(f, 9790, 9840);
  who(f, 'sohel', sx, 1080, 0.98, Object.assign({ handR: [130, 380], handL: [-120, 300], face: { ex: f > 9800 ? 'happy' : 'worried', look: [10, -2], lid: 0.2, talk: 0 } }, walkK < 1 ? walk(NF, 0.24) : {}));
  bag(sx - 150, 1040, 0.9);
  if (f >= 9900) { g.fillStyle = `rgba(255,240,210,${0.25 * es(f, 9900, 9980)})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
// 14. lesson + end
function shLesson(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#1e2a48', '#3a2e48']); g.fillRect(-300, -300, W + 600, H + 600);
  bigPhone(400, 560, 0.95, () => chatList(f >= 10426 ? 0 : 37, f < 10426 ? 1 : 0));
  if (f >= 9986 && f < 10134) big(f, 9986, 'টাকা পাঠানো দায়িত্ব', '#2f5a7a', 70, 10134 - 9986, 200);
  if (f >= 10134) big(f, 10134, 'আসল খবর: আপনার গলাটা', '#c0392b', 80, 10700 - 10134, 200);
  card(1200, 420, '১', 'দিনে অন্তত ১টা ভয়েস শুনুন', '"পরে শুনব" বলে জমাবেন না', pop(f, 10369, 10));
  card(1200, 620, '২', 'অন্তত ১টার উত্তর দিন', 'আপনার গলাটাই আসল খবর', pop(f, 10426, 10));
  card(1200, 820, '৩', 'শরীরের খবর সরাসরি জিজ্ঞেস করুন', 'অনেক মা কষ্টের কথা বলেন না', pop(f, 10481, 10));
  if (f >= 10702) { g.fillStyle = 'rgba(15,18,40,.93)'; g.fillRect(-300, -300, W + 600, H + 600); const p = pop(f, 10702, 10); g.save(); g.translate(960, 420); g.scale(p, p); txt('আপনার ফোনে এখন', 0, -70, 70, '#ffe6b0'); txt('কয়টা না-শোনা ভয়েস আছে?', 0, 30, 84, '#ffffff'); g.restore(); }
  if (f >= 10821) chip(f, 10821, 'কমেন্টে শুধু সংখ্যাটা লিখুন', 960, 860, '#a3352c');
}
function shEnd(f, a) {
  yardBG(f, 'dawn', 1.0); g.fillStyle = 'rgba(20,16,30,.55)'; g.fillRect(-300, -300, W + 600, H + 600);
  const p = pop(f, a, 12); g.save(); g.translate(960, 380); g.scale(p, p); txt('মায়ের ৩৭টা ভয়েস মেসেজ', 0, 0, 110, '#ffffff'); g.restore();
  chip(f, a + 20, 'প্রতি বৃহস্পতিবার সন্ধ্যা ৬টায় নতুন গল্প', 960, 600, '#c0392b');
  chip(f, a + 40, 'সাবস্ক্রাইব করুন  •  Amin\'s Hub', 960, 740, '#2f6a5a');
}

const SHOTS = [
  [0, shCallSplit, 'night'], [290, shQueue, 'night'], [462, shPhone37, 'night'], [640, shQueueStill, 'night'],
  [840, shDeparturePack, 'dawn'], [1290, shTania, 'day'], [1570, shPromise, 'dawn'], [1722, shSohelPromise, 'warm'],
  [1840, shEarlyListen, 'warm'], [1940, shSite, 'day'], [2160, shDorm8, 'eve'], [2340, shBadgeClimb, 'night'], [2615, shMoneySplit, 'day'],
  [2940, shKamal, 'night'], [3770, shStrokeSplit, 'cold'], [4090, shAloneCrowd, 'cold'],
  [4300, shRoofOpen, 'night'], [4440, shRoofVoices, 'night'], [5300, shEatenQ, 'night'],
  [5530, shVoice29, 'night'], [5860, shSohelPhoneSad, 'night'],
  [6110, shKamalRoof, 'night'], [6420, shKamalCU, 'night'], [6585, shKamalHand, 'night'],
  [6780, shVoice37, 'night'], [7140, shSohelCry, 'night'], [7355, shDawnRoof, 'dawn'],
  [7640, shSupervisor, 'day'], [7850, shVideoCall, 'day'], [8335, shAmmiTear, 'warm'], [8515, shDailyVoices, 'eve'],
  [8960, shTwoMonths, 'day'], [9240, shBaba, 'warm'], [9500, shHome, 'dawn'],
  [9980, shLesson, 'night'], [10890, shEnd, 'dawn'],
].map(([a, fn, tone]) => ({ a, fn, tone }));
SHOTS.forEach((s, i) => s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : N);

const GRADE = { warm: 'brightness(1.04) saturate(1.05)', day: 'brightness(1.06) saturate(1.08)', eve: 'brightness(1.0) saturate(0.98)', night: 'brightness(1.02) saturate(0.95)', cold: 'brightness(0.96) saturate(0.7)', dawn: 'brightness(1.06) saturate(1.1)' };
const TINT = { warm: ['#ffe2b8', 0.1], day: ['#ffe8c8', 0.06], eve: ['#ffb880', 0.16], night: ['#6a80c8', 0.14], cold: ['#a8b4d0', 0.2], dawn: ['#ffc890', 0.14] };

window.renderFrame = function (nf) {
  NF = clamp(nf, 0, NN - 1); let f = MAP[NF];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#f6efe6'; g.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  f = clamp(f, 0, N - 1); BIG = null; CHIPS = [];
  let sh = SHOTS[0]; for (const s of SHOTS) if (f >= s.a) sh = s;
  const dk = (f - sh.a) / Math.max(1, sh.b - sh.a), dz = 1 + 0.035 * dk + 0.003 * Math.sin(NF * 0.07);
  g.save(); g.translate(960, 540); g.scale(dz, dz); g.translate(-960 + Math.sin(NF * 0.031) * 4, -540 + Math.cos(NF * 0.027) * 3); sh.fn(f, sh.a, sh.b); g.restore();
  ctx.save(); ctx.filter = GRADE[sh.tone]; ctx.drawImage(sc, 0, 0); ctx.restore();
  const t = TINT[sh.tone]; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = t[1]; ctx.fillStyle = t[0]; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(960, 540, 600, 960, 540, 1200); vg.addColorStop(0, 'rgba(20,12,8,0)'); vg.addColorStop(1, `rgba(20,12,8,${0.1 + es(f, N - 20, N - 1) * 0.6})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawOverlays(ctx, f);
  const lf = f - sh.a; if (lf < 5 && f > 3) { ctx.globalAlpha = (1 - lf / 5) * 0.35; ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (f < 12) { ctx.globalAlpha = 1 - f / 12; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
};

const ador = new FontFace('Ador', 'url(ador.ttf)', { weight: '700' });
Promise.all([ador.load().then(ff => document.fonts.add(ff)), document.fonts.load('bold 40px Kalpurush', 'চা'), document.fonts.load('40px "Nirmala UI"', 'চা')]).catch(e => console.log('font ' + e)).then(() => { window.ready = true; });

// ---------- thumbnail (thumb.html) ----------
window.drawThumb = function () {
  NF = 30; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
  g.save(); g.translate(260, 0); yardBG(0, 'day', 1.2); g.restore();
  who(0, 'ammi', 1690, 1120, 1.0, { flip: true, handR: [110, 40], face: { ex: 'worried', look: [-8, 2], lid: 0.15, talk: 0.4 } });
  const [ax, ay] = hw(1690, 1120, 1.0, [110, 30], true); phone(ax, ay, 0.42, '#c8f0ff');
  who(0, 'sohel', 1180, 1560, 1.45, { noLegs: true, shadow: false, handR: [140, 250], handL: [-100, 270], over: 'LR', face: { ex: 'worried', look: [4, 10], lid: 0.35, talk: 0 } });
  const [px, py] = hw(1180, 1560, 1.45, [120, 250], false); glow(px, py, 220, '#c8f0ff', 0.6); phone(px, py, 0.75, '#c8f0ff');
  tear(1100, 560, 0.55, 1.6); tear(1265, 560, 0.25, 1.6);
  g.save(); g.translate(px + 150, py - 170); badge(0, 0, 110, 37, 0); g.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'brightness(1.08) saturate(1.15)'; ctx.drawImage(sc, 0, 0); ctx.filter = 'none';
  const lg = ctx.createLinearGradient(0, 0, 1150, 0); lg.addColorStop(0, 'rgba(20,12,10,.82)'); lg.addColorStop(0.75, 'rgba(20,12,10,.55)'); lg.addColorStop(1, 'rgba(20,12,10,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, 1150, 1080);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const T = (s, x, y, size, fill, lw = 18) => { ctx.font = `bold ${size}px ${FONT}`; if (lw) { ctx.strokeStyle = '#120c0a'; ctx.lineWidth = lw; ctx.strokeText(s, x, y); } ctx.fillStyle = fill; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  T('মায়ের ৩৭টা ভয়েস', 70, 230, 138, '#ffffff', 22);
  T('শোনা হয়নি…', 70, 420, 150, '#ffe066', 22);
  ctx.font = `bold 128px ${FONT}`; const w = ctx.measureText('তারপর যা হলো').width + 70;
  ctx.fillStyle = '#d62f2a'; ctx.strokeStyle = '#120c0a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(50, 520, w, 180, 18); ctx.fill(); ctx.stroke();
  T('তারপর যা হলো', 85, 614, 128, '#ffffff', 0);
  ctx.font = `bold 58px ${FONT}`; const pw = ctx.measureText('প্রবাসীর গল্প').width + 70;
  ctx.fillStyle = '#d62f2a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(60, 860, pw, 100, 50); ctx.fill(); ctx.stroke();
  T('প্রবাসীর গল্প', 95, 912, 58, '#ffffff', 0);
};
