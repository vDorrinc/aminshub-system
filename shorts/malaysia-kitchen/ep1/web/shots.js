
// ================= মালয়েশিয়ার রান্নাঘর =================
Object.assign(CAST, {
  nayeem:  { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.9, nose: 'small', top: 'shirt', topCol: '#8aa6bc', sleeve: 'short', bottom: 'trousers', pants: '#3a4252', shoes: 'sandal' },
  nayeemV: { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.9, nose: 'small', top: 'shirt', topCol: '#e6d8b0', sleeve: 'short', bottom: 'lungi', pants: '#4f7a6a' },
  nayeemW: { skin: '#9c6844', skinsh: '#82553a', hair: 'hat', hairCol: '#f2b632', facial: 'none', faceW: 0.9, nose: 'small', top: 'shirt', topCol: '#e8823a', sleeve: 'long', bottom: 'trousers', pants: '#2a3348', shoes: '#2a2220' },
  nayeemO: { skin: '#9c6844', skinsh: '#82553a', hair: 'part', hairCol: '#16110f', facial: 'chin', beardCol: '#2a201a', faceW: 0.96, nose: 'small', top: 'shirt', topCol: '#4a7a5a', sleeve: 'short', bottom: 'lungi', pants: '#5a6a8a' },
  kashem:  { skin: '#8f5b3a', skinsh: '#774a2e', hair: 'bald', hairCol: '#d8d4cc', facial: 'beard', beardCol: '#d8d4cc', faceW: 0.98, top: 'panjabi', topCol: '#e6e0d0', sleeve: 'long', bottom: 'lungi', pants: '#4f5a7a' },
  kashemY: { skin: '#946040', skinsh: '#7a4e32', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.88, nose: 'small', top: 'shirt', topCol: '#b8a890', sleeve: 'short', bottom: 'lungi', pants: '#5a6a5a' },
  babul:   { skin: '#a9714b', skinsh: '#8f5b3a', hair: 'short', hairCol: '#16110f', facial: 'moustache', beardCol: '#16110f', faceW: 1.04, top: 'shirt', topCol: '#3f8a9a', sleeve: 'short', bottom: 'lungi', pants: '#8a4a3a' },
  maN:     { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'bun', hairCol: '#5a5450', faceW: 0.92, nose: 'small', brow: 6, top: 'saree', topCol: '#f2eee4', blouse: '#5a8a6a', sleeve: 'short', sleeveCol: '#5a8a6a', bottom: 'saree', pants: '#f2eee4', border: '#3f7a5a', noDot: true },
  rm1:     { skin: '#8f5b3a', skinsh: '#774a2e', hair: 'short', faceW: 0.95, top: 'genji', topCol: '#e8e2d0', sleeve: 'none', bottom: 'lungi', pants: '#4f6a7a' },
  rm2:     { skin: '#a9714b', skinsh: '#8f5b3a', hair: 'part', facial: 'moustache', faceW: 0.92, top: 'shirt', topCol: '#a85a3a', sleeve: 'short', bottom: 'lungi', pants: '#3a5a4a' },
  rm3:     { skin: '#b98258', skinsh: '#9c6a46', hair: 'short', faceW: 0.95, top: 'shirt', topCol: '#c9a04a', sleeve: 'short', bottom: 'lungi', pants: '#5a4a6a' },
  rm4:     { skin: '#94603e', skinsh: '#7a4e32', hair: 'part', facial: 'beard', beardCol: '#2a201a', faceW: 1.0, top: 'genji', topCol: '#9ab0c8', sleeve: 'none', bottom: 'lungi', pants: '#6a4a3a' },
  rm5:     { skin: '#a06c48', skinsh: '#86583a', hair: 'short', facial: 'chin', beardCol: '#2a201a', faceW: 0.93, top: 'shirt', topCol: '#7a6a9a', sleeve: 'short', bottom: 'lungi', pants: '#3a4a6a' },
  newboy:  { skin: '#b07a52', skinsh: '#946240', hair: 'part', hairCol: '#16110f', facial: 'none', faceW: 0.9, nose: 'small', top: 'shirt', topCol: '#d8a0a0', sleeve: 'short', bottom: 'trousers', pants: '#3a4252' },
  stranger:{ skin: '#946040', skinsh: '#7a4e32', hair: 'short', hairCol: '#5a5450', facial: 'beard', beardCol: '#5a5450', faceW: 1.0, top: 'genji', topCol: '#d8d0c0', sleeve: 'none', bottom: 'lungi', pants: '#5a5a6a' },
});
TK.nayeemV = 'nayeem'; TK.nayeemW = 'nayeem'; TK.nayeemO = 'nayeem'; TK.maN = 'ma';

// ---------- overlays on people ----------
function headXY(x, y, s) { return [x, y - 740 * s]; }
function tupi(x, y, s, col = '#f6f4ee') { const [hx, hy] = headXY(x, y, s); g.save(); g.translate(hx, hy); g.scale(s, s); P(g, 'M-74,-52 C-74,-104 74,-104 74,-52 Z', col, 4); for (let i = -2; i <= 2; i++) P(g, `M${i * 26},-96 L${i * 26},-54`, null, 1.5, 'rgba(120,110,90,.35)'); g.restore(); }
function ghomta(x, y, s, col = '#f2eee4', bord = '#3f7a5a') { const [hx, hy] = headXY(x, y, s); g.save(); g.translate(hx, hy); g.scale(s * 0.92, s); P(g, 'M-104,90 C-126,-60 -74,-134 0,-134 C74,-134 126,-60 104,90 L84,92 C86,-24 62,-98 0,-100 C-62,-98 -86,-24 -84,92 Z', col, 4); P(g, 'M-104,90 C-126,-60 -74,-134 0,-134 C74,-134 126,-60 104,90', null, 8, bord); g.restore(); }

// ---------- generic helpers ----------
function darkCard(c1 = '#1e2a48', c2 = '#3a2e48') { g.fillStyle = grad(0, 0, 0, H, [c1, c2]); g.fillRect(-300, -300, W + 600, H + 600); }
function labelTop(f, a, text, dur = 120, col = '#c0392b') { big(f, a, text, col, 74, dur, 130); }
function bubble(x, y, text, k = 1, w = 0, col = '#3a2c26') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = `bold 46px ${FONT}`; const bw = w || g.measureText(text).width + 70; rbox(-bw / 2, -55, bw, 104, 40, '#fffaf0', 5); P(g, 'M-40,46 L-70,96 L0,46 Z', '#fffaf0', 5); box(-48, 40, 56, 12, '#fffaf0', 0); txt(text, 0, -2, 46, col); g.restore(); }
function inset(x, y, w, h, k, fn, label) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 14, w, h, 30); g.fill();
  rbox(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 36, '#fffaf0', 5);
  g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.clip(); { const us = Math.max(w / 1920, h / 1080); g.scale(us, us); g.translate(-960, -540); } fn(); g.restore();
  if (label) { g.font = `bold 40px ${FONT}`; const lw = g.measureText(label).width + 50; rbox(-lw / 2, -h / 2 - 36, lw, 64, 32, '#c0392b', 4); txt(label, 0, -h / 2 - 3, 40, '#fff'); }
  g.restore();
}
function bigPhone(x, y, s, fn, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(-206, -414, 440, 860, 50); g.fill();
  rbox(-220, -430, 440, 860, 50, '#1d1d22', 6); rbox(-200, -404, 400, 808, 30, '#efe8dc', 0);
  g.save(); g.beginPath(); g.roundRect(-200, -404, 400, 808, 30); g.clip(); if (fn) fn(); g.restore();
  rbox(-50, -420, 100, 12, 6, '#333', 0); g.restore();
}
function steam(x, y, s = 1, a = 1, n = 3) { for (let i = 0; i < n; i++) { const t = (NF * 0.015 + i / n) % 1; g.globalAlpha = (1 - t) * 0.45 * a; circ(g, x + Math.sin(t * 6 + i) * 14 * s, y - t * 140 * s, (10 + t * 22) * s, '#ffffff', 0); } g.globalAlpha = 1; }
function sitP(f, c, x, yF, s, o = {}) { // seated cross-legged on the floor; yF = floor line
  const lap = CAST[c].pants || '#555';
  who(f, c, x, yF + 300 * s, s, Object.assign({ noLegs: true, shadow: false }, o));
  P(g, `M${x - 150 * s},${yF} C${x - 150 * s},${yF - 70 * s} ${x + 150 * s},${yF - 70 * s} ${x + 150 * s},${yF} Z`, lap, 4);
}
function lieP(f, c, x, y, s, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot ?? -1.45); who(f, c, 0, 300 * s / 0.42, s, Object.assign({ shadow: false, noLegs: true }, o)); g.restore(); }

// ---------- props ----------
function riceCooker(x, y, s, lid = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 8, 130, 22, 0, 0, 7); g.fill(); rbox(-120, -150, 240, 150, 40, '#f2f0ea', 5); box(-120, -70, 240, 14, '#d84a3a', 0); rbox(-30, -50, 60, 30, 8, '#3a3a44', 3); circ(g, 14, -35, 5, '#ff7a4a', 0); if (lid) { P(g, 'M-112,-150 C-112,-200 112,-200 112,-150 Z', '#e6e2da', 5); rbox(-26, -206, 52, 20, 8, '#3a3a44', 3); } g.restore(); }
function lidUp(x, y, s, notes = 0, rot = 0) { // lid held upside down like a bowl
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  P(g, 'M-112,-10 C-112,60 112,60 112,-10 Z', '#e6e2da', 5); g.fillStyle = '#cfcac0'; g.beginPath(); g.ellipse(0, -10, 112, 20, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < Math.min(notes, 12); i++) { g.save(); g.translate(-60 + (i % 4) * 40 + rnd(i) * 10, -16 - Math.floor(i / 4) * 8); g.rotate((rnd(i + 3) - 0.5) * 0.9); rmNote(0, 0, 0.55, i); g.restore(); }
  g.restore();
}
function rmNote(x, y, s, i = 0) { g.save(); g.translate(x, y); g.scale(s, s); const col = ['#5a7ac8', '#c86a4a', '#4a9a7a', '#8a6ac8'][i % 4]; rbox(-70, -32, 140, 64, 6, col, 3); circ(g, 30, 0, 18, 'rgba(255,255,255,.35)', 0); txt('RM', -28, 2, 26, '#fbf8f0', 'center', 'Arial'); g.restore(); }
function foilPack(x, y, s, open = 1) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-110, -40, 220, 80, 12, '#d8dce2', 4); if (open) { g.fillStyle = '#fbf8ee'; g.beginPath(); g.ellipse(-20, -12, 70, 22, 0, 0, 7); g.fill(); circ(g, 50, -10, 26, '#b8642a', 3); } g.restore(); }
function ricePlate(x, y, s, side = '#c9a04a') { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-140,0 C-140,40 140,40 140,0 Z', '#f4f4f0', 5); g.fillStyle = '#f4f4f0'; g.beginPath(); g.ellipse(0, 0, 140, 34, 0, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 18; i++) circ(g, -70 + rnd(i) * 120, -12 + rnd(i + 5) * 14, 10, '#fbf8ee', 2); if (side) circ(g, 70, -4, 24, side, 3); g.restore(); }
function bowl(x, y, s, fill = '#d8a040', chunky = 0) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-90,-10 C-90,60 90,60 90,-10 Z', '#f2ece0', 5); g.fillStyle = fill; g.beginPath(); g.ellipse(0, -10, 86, 18, 0, 0, 7); g.fill(); g.stroke(); if (chunky) for (let i = 0; i < 9; i++) circ(g, -60 + rnd(i) * 120, -12 + (rnd(i + 2) - 0.5) * 12, 7, ['#c0392b', '#3a7a3a', '#f2e6c0'][i % 3], 0); g.restore(); }
function newspaper(x, y, w, h) { P(g, `M${x - w / 2},${y} L${x + w / 2},${y} L${x + w / 2 + 60},${y + h} L${x - w / 2 - 60},${y + h} Z`, '#ece6d4', 4); for (let i = 0; i < 7; i++) P(g, `M${x - w / 2 + 30},${y + 12 + i * h / 8} L${x + w / 2 - 30},${y + 12 + i * h / 8}`, null, 3, 'rgba(60,60,70,.25)'); }
function shutki(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); P(g, 'M-60,0 C-30,-18 30,-18 50,0 C30,18 -30,18 -60,0 Z', '#c8a060', 3); P(g, 'M50,0 L76,-16 L72,0 L76,16 Z', '#b88a50', 3); for (let i = 0; i < 5; i++) P(g, `M${-40 + i * 18},-8 L${-34 + i * 18},8`, null, 2, 'rgba(90,60,30,.5)'); circ(g, -46, -3, 3, OL, 0); g.restore(); }
function chili(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); P(g, 'M-40,0 C-20,-14 30,-10 46,6 C26,4 -20,10 -40,0 Z', '#3f9a3a', 3); P(g, 'M-40,0 L-52,-10', null, 4, '#4a6a2a'); g.restore(); }
function onion(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M0,-44 C30,-20 42,10 26,30 C12,42 -12,42 -26,30 C-42,10 -30,-20 0,-44 Z', '#b8506a', 3); P(g, 'M0,-44 C10,-10 10,20 0,38', null, 2, 'rgba(255,255,255,.4)'); g.restore(); }
function sack(x, y, s, col, label) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-90,0 C-100,-120 -70,-170 -40,-180 L40,-180 C70,-170 100,-120 90,0 Z', '#d8c8a0', 5); g.fillStyle = col; g.beginPath(); g.ellipse(0, -178, 46, 14, 0, 0, 7); g.fill(); g.stroke(); if (label) txt(label, 0, -80, 30, '#6a4a2a'); g.restore(); }
function stove(x, y, s, fire = 1) { g.save(); g.translate(x, y); g.scale(s, s); rbox(-140, -40, 280, 50, 10, '#3a3a44', 5); circ(g, 0, -44, 40, '#2a2a30', 4); if (fire) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, fl = 1 + 0.2 * Math.sin(NF * 0.8 + i); P(g, `M${Math.cos(a) * 30},-46 Q${Math.cos(a) * 36},${-70 * fl} ${Math.cos(a) * 26},${-78 * fl}`, null, 5, '#4a8ae8'); } g.restore(); }
function pot(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); P(g, 'M-120,-120 L-110,0 C-100,30 100,30 110,0 L120,-120 Z', '#b8bcc4', 5); g.fillStyle = '#d8a040'; g.beginPath(); g.ellipse(0, -120, 120, 24, 0, 0, 7); g.fill(); g.stroke(); P(g, 'M-120,-100 L-160,-110 M120,-100 L160,-110', null, 8); g.restore(); }
function palms(f, a) {
  for (const d of [-1, 1]) { g.save(); g.translate(960 + d * 260, 600); g.scale(d, 1); g.rotate(-0.12);
    for (let i = 0; i < 4; i++) rbox(-150 + i * 76, -360, 62, 240, 30, '#b07a52', 5); rbox(150, -160, 60, 180, 30, '#b07a52', 5); g.save(); g.translate(180, -40); g.rotate(0.7); rbox(-30, -110, 60, 170, 30, '#b07a52', 5); g.restore();
    rbox(-170, -160, 340, 360, 110, '#b07a52', 5); P(g, 'M-110,-40 C-40,0 40,-10 110,-60 M-120,60 C-30,90 60,70 120,30', null, 3, 'rgba(90,50,30,.45)');
    const k = es(f, a + 6, a + 30); for (const [bx, by, r] of [[-60, -80, 30], [50, -30, 26], [-10, 80, 34], [-112, -250, 20]]) { g.globalAlpha = k; circ(g, bx, by, r, '#e86a5a', 3); circ(g, bx - r * 0.3, by - r * 0.3, r * 0.3, 'rgba(255,240,230,.7)', 0); g.globalAlpha = 1; }
    g.restore(); }
}

// ---------- sets ----------
function hutBG(f, mode = 'night') { // kongsi: plywood walls, tin roof, bunks; mode night | morning | dim
  const night = mode !== 'morning';
  g.fillStyle = night ? '#8a7656' : '#c8a87a'; g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 12; i++) P(g, `M${i * 200 - 160},120 L${i * 200 - 160},760`, null, 4, 'rgba(60,40,20,.3)');
  g.fillStyle = night ? '#6a7078' : '#a8b0b8'; g.fillRect(-300, -300, W + 600, 420); for (let i = 0; i < 30; i++) P(g, `M${i * 80 - 200},-300 L${i * 80 - 200},120`, null, 5, 'rgba(40,40,50,.25)'); P(g, 'M-300,120 L2300,120', null, 8, '#4a4a52');
  box(1380, 170, 240, 170, night ? '#1c2448' : '#fff4d0', 6); P(g, 'M1500,170 L1500,340 M1380,255 L1620,255', null, 5);
  if (!night) glow(1500, 260, 520, '#fff0c0', 0.6);
  P(g, 'M-100,330 L2100,310', null, 3); for (let i = 0; i < 8; i++) { const x = 380 + i * 120; if (x > 1300) continue; P(g, `M${x},${327 - i * 2} L${x + 14},${410 - i * 2} L${x + 90},${410 - i * 2} L${x + 104},${326 - i * 2}`, ['#4f7a9a', '#c0392b', '#e8b83a', '#3f8a5a', '#8a6a9a'][i % 5], 3); }
  g.fillStyle = night ? '#5e5444' : '#9a8a6a'; g.fillRect(-300, 760, W + 600, 600); P(g, 'M-300,760 L2300,760', null, 5);
  if (mode === 'night' || mode === 'dim') bulb(960, 160, f, mode === 'dim' ? 0.5 : 0.9);
}
function hutDark(a) { g.fillStyle = `rgba(14,16,36,${a})`; g.fillRect(-300, -300, W + 600, H + 600); }
function bunkB(x, y, s, col = '#c9c0b0') { g.save(); g.translate(x, y); g.scale(s, s); for (const yy of [-260, 0]) { box(-180, yy - 40, 360, 40, '#6a6e78', 4); rbox(-170, yy - 70, 340, 34, 10, col, 3); rbox(-160, yy - 92, 90, 30, 12, '#f4eef0', 3); } box(-190, -340, 16, 360, '#5a5e68', 3); box(174, -340, 16, 360, '#5a5e68', 3); g.restore(); }
function hutBunks() { bunkB(260, 800, 1, '#c9c0b0'); bunkB(1660, 800, 1, '#b8b0c8'); }
function groceryBG(f) {
  g.fillStyle = '#efe2c4'; g.fillRect(-300, -300, W + 600, H + 600);
  rbox(460, 60, 1000, 100, 12, '#2f6a4a', 5); txt('বাংলাদেশি গ্রোসারি', 960, 112, 56, '#ffe6b0');
  for (const sy of [330, 540]) box(80, sy, 1760, 18, '#9a6a3e', 4);
  const cols = ['#c9a04a', '#c0392b', '#3a8a6a', '#5a7aa8', '#e8b83a', '#8a5a3a'];
  for (let i = 0; i < 18; i++) { const x = 140 + (i % 9) * 195, y = i < 9 ? 330 : 540; rbox(x, y - 110, 120, 108, 10, cols[i % 6], 4); rbox(x + 20, y - 80, 80, 36, 6, '#fbf6e6', 2); }
  g.fillStyle = '#c8b08a'; g.fillRect(-300, 700, W + 600, 600); P(g, 'M-300,700 L2300,700', null, 5);
}
function siteShade(f) { siteBG(f); g.fillStyle = 'rgba(40,30,20,.18)'; g.fillRect(-300, -300, W + 600, H + 600); P(g, 'M-100,200 L900,140 L900,170 L-100,230 Z', '#8a9aa8', 5); }
function duskOut(f) {
  g.fillStyle = grad(0, 0, 0, 760, ['#3a2e5a', '#c86a5a', '#f6b86a']); g.fillRect(-300, -300, W + 600, 1100);
  P(g, 'M1500,60 L1520,760 M1500,60 L1900,60 M1500,60 L1300,60', null, 12, '#2a2030'); P(g, 'M300,760 L300,260 L700,260 L700,760', null, 10, '#2a2030');
  for (let k = 0; k < 4; k++) P(g, `M300,${300 + k * 110} L700,${300 + k * 110}`, null, 6, '#2a2030');
  g.fillStyle = '#4a3a3a'; g.fillRect(-300, 760, W + 600, 600); box(1000, 420, 700, 340, '#6a5a4a', 5); P(g, 'M960,430 L1740,430 L1700,380 L1000,380 Z', '#5a6068', 5); box(1180, 540, 140, 220, '#3a2e2a', 4); box(1420, 520, 160, 110, '#ffcf7a', 4);
}
function maHome(f, night = 1) { courtyardBG(f, night, 0); }
function card2(x, y, title, sub, k, col = '#e8b83a') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rbox(-720, -84, 1440, 168, 30, 'rgba(30,30,40,.92)', 4, col); txt(title, 0, -26, 54, '#ffffff'); if (sub) txt(sub, 0, 40, 36, col); g.restore(); }

// phone chat with Ma
function chatHeader() { box(-200, -404, 400, 120, '#1d6b4e', 0); circ(g, -140, -344, 36, '#f4e6c8', 3, '#fff'); g.save(); g.translate(-140, -334); g.scale(0.26, 0.26); drawHead(g, CAST.maN, { ex: 'happy', talk: 0 }); g.restore(); txt('মা', -88, -360, 36, '#fff', 'left'); txt('অনলাইন', -88, -322, 22, '#cfe8dc', 'left'); }
function voiceBubble(y, prog, dur = '০:২৪') { rbox(-186, y, 330, 90, 22, '#ffffff', 2, 'rgba(60,50,40,.3)'); circ(g, -146, y + 45, 26, '#1d6b4e', 0); if (prog > 0 && prog < 1) { box(-156, y + 32, 7, 26, '#fff', 0); box(-142, y + 32, 7, 26, '#fff', 0); } else P(g, `M-154,${y + 30} L-132,${y + 45} L-154,${y + 60} Z`, '#fff', 0);
  for (let i = 0; i < 26; i++) { const h = 8 + Math.abs(Math.sin(i * 1.7) * 26) + rnd(i) * 10, x = -108 + i * 9; box(x, y + 45 - h / 2, 5, h, i / 26 < prog ? '#1d6b4e' : '#b8c0bc', 0); }
  txt(dur, 120, y + 72, 20, '#6a7a72', 'right'); }
function sentMsg(y, text, k = 1) { if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k); g.font = `26px ${FONT}`; const w = g.measureText(text).width + 50; rbox(186 - w, y, w, 64, 18, '#d8f4c0', 2, 'rgba(60,50,40,.3)'); txt(text, 186 - w / 2, y + 34, 26, '#2a2420'); g.restore(); }
function typeBar(text, caret) { box(-200, 320, 400, 84, '#f6f2ea', 0); rbox(-186, 334, 300, 56, 28, '#ffffff', 2, 'rgba(60,50,40,.3)'); g.save(); g.beginPath(); g.rect(-180, 334, 290, 56); g.clip(); txt(text + (caret && Math.floor(NF / 12) % 2 ? '|' : ''), -166, 364, 24, '#2a2420', 'left', FONT, 'normal'); g.restore(); circ(g, 156, 362, 28, '#1d6b4e', 0); P(g, 'M144,350 L172,362 L144,374 Z', '#fff', 0); }
function maChat(f, prog, typed = '', sent = 0) { chatHeader(); voiceBubble(-240, prog); if (sent) sentMsg(-120, 'খাইছি মা। অনেক মজা।', sent); typeBar(typed, typed.length > 0 && !sent); }

// ================= shots =================
// 1. hook
function shHut(f, a) {
  const z = es(f, 40, 128); g.save(); g.translate(960, 540); g.scale(1 + z * 1.1, 1 + z * 1.1); g.translate(-960 - z * 520, -540 + z * 180);
  hutBG(f); hutBunks(); riceCooker(1240, 900, 0.7);
  newspaper(800, 840, 760, 150);
  [['babul', 560, 0.62], ['rm1', 760, 0.6], ['rm2', 980, 0.6], ['rm3', 1180, 0.6]].forEach(([c, x, s], i) => sitP(f, c, x, 1010, s, { handR: [110, 260], face: { ex: 'neutral', look: [0, 10], lid: 0.4, talk: 0 } }));
  ricePlate(660, 960, 0.5); ricePlate(870, 980, 0.5); ricePlate(1080, 960, 0.5); ricePlate(1300, 990, 0.55, '#b8642a');
  if (f >= 30) { g.save(); g.translate(1300, 990); txt('?', 0, -80, 40, '#c0392b'); g.restore(); }
  lieP(f, 'nayeem', 1590, 480, 0.42, { face: { ex: 'worried', lid: 0.55, look: [0, 4], talk: 0 } });
  glow(1640, 430, 140, '#c8f0ff', 0.6); phone(1660, 440, 0.32, '#c8f0ff');
  if (f >= 60) for (let i = 0; i < 2; i++) tear(1555, 418, NF * 0.03 + i * 0.5, 0.5);
  hutDark(0.25); g.restore();
  if (f >= 20) chip(f, 20, 'প্রথম রাত', 960, 980, '#2f5a7a', 100);
}
function shLidHook(f, a) {
  darkCard('#2a2230', '#4a3a3a'); glow(960, 600, 520, '#ffcf7a', 0.45);
  const n = Math.floor(seg(f, a + 20, a + 190) * 8.99);
  lidUp(960, 640, 2.4, n);
  for (let i = 0; i < 8; i++) { const t = a + 20 + i * 21; if (f >= t && f < t + 22) { const k = es(f, t, t + 18), dir = i % 2 ? 1 : -1; hand(960 + dir * (760 - k * 500), 360 - k * 60, 0.9, -dir, ['#9c6a46', '#8f5b3a', '#a8744e', '#94603e'][i % 4]); rmNote(960 + dir * (700 - k * 500), 400 + k * 160, 1.2, i); } }
  chip(f, a + 30, `${BN(Math.max(1, n))} জন  •  একদিনের বেতন`, 960, 180, '#a3352c');
}
// 2. Nayeem
function shVillage(f, a) {
  courtyardBG(f); labelTop(f, 360, 'নাঈম  •  বয়স ১৯', 110, '#2f5a7a');
  // father's photo on the wall
  g.save(); g.translate(690, 455); rbox(-60, -70, 120, 140, 8, '#8a6a4a', 5); rbox(-46, -56, 92, 112, 4, '#d8d0c0', 0); g.save(); g.translate(0, 6); g.scale(0.42, 0.42); drawHead(g, CAST.stranger, { ex: 'calm', talk: 0 }); g.restore(); P(g, 'M-50,-62 C-20,-40 20,-40 50,-62', null, 6, '#e8e0d0'); g.restore();
  if (f >= 424) chip(f, 424, 'বাবা নেই, দুই বছর', 690, 620, '#3a3a52');
  who(f, 'nayeemV', 1250, 1080, 0.9, { handR: [120, 360], face: { ex: f >= 424 ? 'worried' : 'calm', look: [-8, 4], lid: 0.3, talk: 0 } });
  if (f >= 496) inset(1500, 330, 560, 340, pop(f, 496, 10), () => { g.fillStyle = grad(0, 0, 0, H, ['#bfe2f2', '#fdf4e2']); g.fillRect(0, 0, W, H); g.fillStyle = '#8ab84a'; g.fillRect(0, 420, W, 700); for (let i = 0; i < 40; i++) P(g, `M${(i * 53) % W},${460 + (i * 37) % 600} l-8,-34 M${(i * 53) % W},${460 + (i * 37) % 600} l8,-30`, null, 4, '#4a7a2a'); box(940, 380, 24, 420, '#6a4a32', 4); rbox(760, 300, 400, 150, 10, '#fbf6e6', 5); txt('বন্ধক', 960, 376, 90, '#c0392b'); }, 'জমি');
}
function shMaBye(f, a) {
  courtyardBG(f, 0, 1);
  const give = es(f, 640, 690);
  who(f, 'maN', 760, 1080, 0.88, { handR: [lerp(120, 300, give), lerp(330, 250, give)], face: { ex: f > 690 ? 'worried' : 'calm', look: [8, 4], lid: 0.3, talk: f > 690 && f < 765 ? 0.6 * Math.abs(Math.sin(NF * 0.9)) : 0 } }); ghomta(760, 1080, 0.88);
  const [tx, ty] = hw(760, 1080, 0.88, [lerp(120, 300, give), lerp(330, 250, give)], false);
  g.save(); g.translate(tx + 20, ty); rbox(-40, -50, 80, 100, 10, '#c9ccd2', 4); P(g, 'M-40,-16 L40,-16 M-40,16 L40,16', null, 3); P(g, 'M-24,-50 C-24,-80 24,-80 24,-50', null, 5); g.restore();
  who(f, 'nayeemV', 1240, 1080, 0.9, { flip: true, handR: [lerp(120, 240, give), lerp(330, 260, give)], face: { ex: 'worried', look: [-8, 4], lid: 0.3, talk: 0 } });
  bag(1420, 1060, 0.8);
  if (f >= 693) bubble(620, 230, 'তিন বেলা খাইস বাবা', pop(f, 693, 8));
}
function shPlane(f, a) {
  g.fillStyle = grad(0, 0, 0, H, ['#6aa8d8', '#cfe8f6']); g.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 5; i++) cloud(((i * 520 - NF * 3) % 2600 + 2600) % 2600 - 300, 300 + (i % 3) * 200, 0.9, '#ffffff', 0.9);
  plane(lerp(300, 1500, seg(f, a, a + 60)), 520 - seg(f, a, a + 60) * 80, 1.0, 1);
  labelTop(f, a + 4, 'মালয়েশিয়া', 60, '#2f5a7a');
}
// 3. first day
function shSite(f, a) {
  siteBG(f); const k = seg(f, a, a + 125);
  const x = lerp(300, 1100, k);
  who(f, 'nayeemW', x, 1080, 0.9, Object.assign({ handR: [60, 120], handL: [-40, 140], lean: 0.12, face: { ex: 'worried', look: [8, 6], lid: 0.45, talk: 0 } }, walk(NF, 0.18)));
  cementBag(x + 10, 1080 - 690 * 0.9, 1.1, -0.15);
  for (let i = 0; i < 3; i++) { const t = (NF * 0.04 + i / 3) % 1; tear(x - 40 + i * 34, 1080 - 700 * 0.9 + t * 40, t, 0.6); }
  chip(f, 860, 'রোদ', 520, 980, '#c06a2a', 125); if (f >= 912) chip(f, 912, 'সিমেন্ট আর বালির বস্তা', 1180, 980, '#6a5a4a');
}
function shPalms(f, a) { darkCard('#e8c89a', '#d8a870'); palms(f, a); chip(f, a + 10, 'দুপুরের মধ্যে দুই হাতে ফোস্কা', 960, 960, '#a3352c'); }
function shLunch(f, a) {
  siteShade(f); box(420, 860, 420, 110, '#d8d0c0', 5); box(440, 800, 380, 70, '#cfc6b4', 5);
  const down = es(f, 1290, 1320), bite = es(f, 1254, 1272) * (1 - es(f, 1276, 1292));
  who(f, 'nayeemW', 960, 1500, 1.25, { noLegs: true, shadow: false, handR: [lerp(lerp(60, 50, bite), 200, down), lerp(lerp(260, 120, bite), 360, down)], handL: [-80, 280], face: { ex: f >= 1189 ? 'worried' : 'neutral', look: [0, 12], lid: 0.45, talk: bite > 0.5 ? 0.6 : 0 } });
  const [px, py] = hw(960, 1500, 1.25, [-60, 300], false); foilPack(px + 40, py + 20, 1.1);
  if (f >= 1150) chip(f, 1150, 'ভাত শুকনা', 520, 300, '#6a5a4a'); if (f >= 1189) chip(f, 1189, 'তরকারির স্বাদ অচেনা', 1420, 300, '#a3352c');
}
function shBabul(f, a) {
  siteShade(f);
  who(f, 'nayeemW', 700, 1480, 1.15, { noLegs: true, shadow: false, handL: [-80, 300], face: { ex: 'worried', look: [6, 10], lid: 0.45, talk: 0 } });
  const [px, py] = hw(700, 1480, 1.15, [-60, 300], false); foilPack(px + 30, py + 20, 1.0);
  who(f, 'babul', 1240, 1480, 1.2, { noLegs: true, shadow: false, flip: true, handR: [lerp(150, 330, es(f, 1440, 1460)), lerp(260, 120, es(f, 1440, 1460))], face: { ex: 'happy', look: [-8, 4], lid: 0.1 } });
  if (f >= 1346 && f < 1440) bubble(1360, 230, 'কী রে নতুন মিয়া?', pop(f, 1346, 8));
  if (f >= 1440) bubble(1360, 230, 'খা, খা!', pop(f, 1440, 8));
  if (f >= 1471) chip(f, 1471, 'পয়লা সপ্তাহ সবারই এমন যায়', 960, 980, '#2f6a5a');
}
// 4. voice message
function shVoice(f, a) {
  hutBG(f, 'dim'); hutDark(0.45);
  const prog = seg(f, 1644, 2020);
  bigPhone(520, 560, 1.12, () => maChat(f, prog));
  inset(1350, 520, 840, 640, pop(f, 1640, 10), () => { courtyardBG(NF, 1, 0); lantern2(560, 760); choki2(1000, 900, 900); bowl(1000, 850, 1.4, '#c8783a', 1); who(NF, 'maN', 1000, 1500, 1.3, { noLegs: true, shadow: false, handR: [60, 300], handL: [-60, 300], over: 'LR', face: { ex: NF >= 1924 ? 'worried' : 'calm', look: [0, 12], lid: 0.4, talk: talkOf('ma') } }); ghomta(1000, 1500, 1.3); }, 'মা');
  if (f >= 1728 && f < 1924) chip(f, 1728, 'শুঁটকি ভর্তা', 1350, 960, '#a3352c');
}
function lantern2(x, y) { g.save(); g.translate(x, y); glow(0, -40, 420, '#ffcf7a', 0.6); P(g, 'M-38,-114 C-56,-60 -56,0 -38,40 L38,40 C56,0 56,-60 38,-114 Z', 'rgba(255,236,190,.85)', 5); box(-50, -130, 100, 16, '#5a4a3a', 4); box(-56, 40, 112, 30, '#5a4a3a', 4); circ(g, 0, -40, 14, '#fff3c0', 0); g.restore(); }
function choki2(x, y, w) { box(x - w / 2, y - 40, w, 40, '#8a5a32', 5); box(x - w / 2 + 20, y, 24, 140, '#6a4428', 4); box(x + w / 2 - 44, y, 24, 140, '#6a4428', 4); }
function shTyping(f, a) {
  hutBG(f, 'dim'); hutDark(0.5);
  const full = 'খাইছি মা। অনেক মজা।', typed = full.slice(0, Math.floor(full.length * seg(f, 2034, 2092))), sent = f >= 2098 ? es(f, 2098, 2106) : 0;
  bigPhone(520, 560, 1.12, () => maChat(f, 1, sent ? '' : typed, sent));
  inset(1350, 520, 840, 640, 1, () => { hutBG(NF, 'dim'); hutDark(0.5); glow(960, 500, 300, '#c8f0ff', NF < 2110 ? 0.6 : 0.15); who(NF, 'nayeem', 960, 1700, 1.6, { noLegs: true, shadow: false, flip: NF >= 2120, face: { ex: 'worried', look: [NF >= 2120 ? -12 : 0, 12], lid: 0.5, talk: 0 } }); if (NF >= 2140) tear(900, 760, NF * 0.03, 1.2); });
  if (f >= 2102) chip(f, 2102, 'বিদেশে প্রথম মিথ্যা', 960, 980, '#a3352c');
}
// 5. the lid goes round
function shKashem(f, a) {
  hutBG(f); g.save(); g.translate(960, 1180); g.scale(2.0, 2.0); g.translate(-960, -800); bunkB(960, 800, 1, '#b8b0c8'); g.restore();
  glow(1100, 180, 220, '#c8f0ff', 0.4);
  who(f, 'kashem', 900, 1560, 1.25, { noLegs: true, shadow: false, face: { ex: 'calm', look: [8, -10], lid: 0.3, talk: 0 } }); tupi(900, 1560, 1.25);
  hutDark(0.3);
  if (f >= 2300) chip(f, 2300, 'কাশেম চাচা', 960, 980, '#2f6a5a', 120); if (f >= 2415) chip(f, 2415, '২২ বছর মালয়েশিয়ায়', 960, 980, '#2f5a7a', 95); if (f >= 2506) chip(f, 2506, 'কথা বলেন কম', 960, 980, '#3a3a52');
}
function shLidGive(f, a) {
  hutBG(f); hutBunks(); hutDark(0.2);
  const lift = es(f, 2560, 2600), put = es(f, 2663, 2690), pass = es(f, 2714, 2770);
  riceCooker(760, 960, 0.9, lift < 0.5 ? 1 : 0);
  const kx = 620;
  who(f, 'kashem', kx, 1080, 0.9, { handR: [lerp(120, 300, lift) + pass * 260, lerp(330, 240, lift)], handL: put > 0 && put < 1 ? [200, 200] : [-110, 340], face: { ex: 'calm', look: [10, 8], lid: 0.3, talk: 0 } }); tupi(kx, 1080, 0.9);
  if (lift >= 0.5) { const [hx, hy] = hw(kx, 1080, 0.9, [lerp(120, 300, lift) + pass * 260, lerp(330, 240, lift)], false); lidUp(hx + 40, hy, 0.8, put > 0.6 ? 1 : 0); if (put > 0 && put < 0.7) rmNote(hx - 20, hy - 80 + put * 60, 0.7, 0); }
  who(f, 'babul', 1380, 1080, 0.9, { flip: true, handR: [lerp(120, 280, pass), lerp(330, 240, pass)], face: { ex: pass > 0.6 ? 'surprised' : 'neutral', look: [-10, 6], lid: 0.2, talk: 0 } });
}
function shRound(f, a) {
  hutBG(f); hutDark(0.2);
  if (f < 2960) {
    who(f, 'babul', 1180, 1480, 1.2, { noLegs: true, shadow: false, flip: true, handR: [200, 200], face: { ex: f >= 2822 ? 'worried' : 'surprised', look: [-10, 4], lid: 0.2 } });
    const [hx, hy] = hw(1180, 1480, 1.2, [200, 200], true); lidUp(hx, hy, 0.8, 1);
    who(f, 'kashem', 620, 1480, 1.2, { noLegs: true, shadow: false, face: { ex: 'calm', look: [8, 2], lid: 0.3 } }); tupi(620, 1480, 1.2);
    if (f >= 2794 && f < 2875) bubble(1320, 230, 'এইটা কি সেই নিয়ম?', pop(f, 2794, 8));
    if (f >= 2878) bubble(560, 230, 'হ। কাইল ছুটি।', pop(f, 2878, 8));
    return;
  }
  // the lid goes round the seated men
  newspaper(960, 760, 900, 220);
  const ring = [['kashem', 520, 0.55], ['rm1', 760, 0.55], ['rm2', 1000, 0.55], ['rm3', 1240, 0.55], ['rm4', 1460, 0.55], ['rm5', 1680, 0.55], ['babul', 300, 0.55]];
  ring.forEach(([c, x, s]) => { sitP(f, c, x, 1000, s, { face: { ex: 'calm', look: [0, 8], lid: 0.3, talk: 0 } }); if (c === 'kashem') tupi(x, 1000 + 300 * s, s); });
  const k = seg(f, 2970, 3085), lx = lerp(300, 1680, k);
  lidUp(lx, 820 - Math.abs(Math.sin(k * 18)) * 30, 0.8, 1 + Math.floor(k * 7.99));
  chip(f, 2970, 'ঢাকনা ঘুরল পুরো রুম', 960, 160, '#2f5a7a');
}
// 6. Sunday cooking
function shShop(f, a) {
  groceryBG(f); labelTop(f, 3101, 'রবিবার  •  ছুটির দিন', 85, '#2f6a5a');
  sack(300, 900, 1.2, '#f2e6c0', 'চাল'); sack(560, 900, 1.0, '#e8a040', 'ডাল');
  rbox(1260, 740, 420, 160, 20, '#c9a04a', 5); for (let i = 0; i < 7; i++) shutki(1340 + (i % 4) * 90, 790 + Math.floor(i / 4) * 50, 0.7, (rnd(i) - 0.5) * 0.4);
  who(f, 'kashem', 960, 1100, 0.92, { flip: f > 3190, handR: [150, 360], face: { ex: 'calm', look: [f > 3190 ? -8 : 8, 6], lid: 0.3, talk: 0 } }); tupi(960, 1100, 0.92);
  const items = [[3181, (x, y) => shutki(x, y, 1.0)], [3300, (x, y) => bowl(x, y + 10, 0.7, '#e8a040')], [3330, (x, y) => { chili(x - 30, y, 1.1, 0.3); chili(x + 30, y + 10, 1.1, -0.2); }], [3348, (x, y) => onion(x, y, 1.1)]];
  items.forEach(([t, fn], i) => { if (f >= t) { const p = pop(f, t, 8); g.save(); g.translate(520 + i * 300, 220); g.scale(p, p); rbox(-110, -80, 220, 160, 24, '#fffaf0', 4); fn(0, 0); g.restore(); } });
}
function shCook(f, a) {
  hutBG(f, 'morning'); box(500, 700, 920, 70, '#8a6a4a', 5);
  stove(960, 700, 1.1); pot(960, 640, 0.9); steam(960, 480, 1.4, 1, 4);
  who(f, 'kashem', 760, 1100, 0.9, { handR: [220, 230 + Math.sin(NF * 0.2) * 14], face: { ex: 'calm', look: [8, 8], lid: 0.35, talk: 0 } }); tupi(760, 1100, 0.9);
  who(f, 'babul', 1180, 1100, 0.9, { flip: true, handR: [160, 260], face: { ex: 'happy', look: [-8, 8], lid: 0.2, talk: 0 } });
  who(f, 'rm2', 1420, 1110, 0.85, { flip: true, handR: [140, 300], face: { ex: 'happy', look: [-8, 6], lid: 0.2, talk: 0 } });
  if (f >= 3420) { const [hx, hy] = hw(760, 1100, 0.9, [220, 230], false); shutki(hx + 40, hy - 20, 0.8, -0.3); }
  const L = [[3395, 'এক চুলা'], [3420, 'একটা হাঁড়ি'], [3441, 'তিনজন মানুষ']]; L.forEach(([t, s], i) => { if (f >= t && f < 3500) chip(f, t, s, 480 + i * 480, 180, ['#2f5a7a', '#6a5a4a', '#2f6a5a'][i]); });
  if (f >= 3503 && f < 3586) chip(f, 3503, 'মাপ নেই, রেসিপি নেই', 960, 180, '#a3352c');
  if (f >= 3586) chip(f, 3586, 'যার যার মায়ের রান্না মনে করে', 960, 180, '#2f6a5a');
}
function shChili(f, a) {
  hutBG(f, 'morning');
  who(f, 'babul', 1180, 1480, 1.2, { noLegs: true, shadow: false, flip: true, handR: [180, 230 + Math.abs(Math.sin(NF * 0.35)) * 40], face: { ex: 'happy', look: [-6, 10], lid: 0.15 } });
  const [hx, hy] = hw(1180, 1480, 1.2, [180, 230 + Math.abs(Math.sin(NF * 0.35)) * 40], true); g.save(); g.translate(hx, hy); rbox(-24, -110, 48, 130, 16, '#4a8a5a', 4); g.restore();
  bowl(hx, 1120, 1.3, '#c8783a', 1);
  who(f, 'kashem', 620, 1480, 1.2, { noLegs: true, shadow: false, face: { ex: f >= 3868 ? 'happy' : 'calm', look: [10, 6], lid: 0.3, talk: 0 } }); tupi(620, 1480, 1.2);
  if (f >= 3681 && f < 3744) bubble(1260, 230, 'মরিচ আরেকটা দেন!', pop(f, 3681, 8));
  if (f >= 3744 && f < 3868) bubble(1200, 230, 'ঝাল না থাকলে ওইটা শুঁটকি না…', pop(f, 3744, 8));
  if (f >= 3868) big(f, 3868, 'শাস্তি!', '#c0392b', 140, 140, 230);
}
// 7. the meal
function shWake(f, a) {
  hutBG(f, 'morning'); hutBunks();
  for (let i = 0; i < 5; i++) { const t = (NF * 0.012 + i / 5) % 1; g.globalAlpha = 0.5 * Math.sin(t * Math.PI); P(g, `M${900 + t * 500},${700 - t * 260} q30,-20 0,-40 q-30,-20 0,-40`, null, 6, '#fff6e0'); } g.globalAlpha = 1;
  const down = es(f, 4124, 4200);
  if (down < 0.5) lieP(f, 'nayeem', 1590, 480, 0.42, { face: { ex: f >= 4040 ? 'surprised' : 'neutral', lid: f >= 4040 ? 0.1 : 1, look: [0, 0], talk: 0 } });
  else who(f, 'nayeem', lerp(1400, 1100, es(f, 4200, 4300)), 1080, 0.9, Object.assign({ flip: true, handR: [120, 360], face: { ex: 'surprised', look: [-10, 8], lid: 0.1, talk: 0 } }, walk(NF, 0.2)));
  if (f >= 4160) chip(f, 4160, 'ভাত, ডাল, শুঁটকি ভর্তা', 960, 980, '#a3352c');
}
function shSpread(f, a) {
  hutBG(f, 'morning'); newspaper(960, 780, 1000, 240);
  ricePlate(760, 880, 0.9); bowl(1000, 860, 0.9, '#e8b040'); bowl(1220, 880, 0.9, '#c8783a', 1); steam(1000, 820, 1, 1); steam(1220, 840, 1, 1);
  const ring = [['kashem', 300], ['babul', 520], ['rm1', 1440], ['rm2', 1660], ['rm3', 1880], ['rm4', 80]];
  ring.forEach(([c, x], i) => { sitP(f, c, x, 1040, 0.55, { flip: x > 960, face: { ex: 'happy', look: [x > 960 ? -10 : 10, 8], lid: 0.2, talk: 0 } }); if (c === 'kashem') tupi(x, 1040 + 165, 0.55); });
  if (f >= 4325) chip(f, 4325, 'আটজন মানুষ, অপেক্ষায়', 960, 180, '#2f5a7a', 70);
  if (f >= 4392) chip(f, 4392, 'তার আগে কেউ খাবে না', 960, 180, '#a3352c');
}
function shBite(f, a) {
  hutBG(f, 'morning');
  const bite = es(f, 4458, 4490) * (1 - es(f, 4530, 4560));
  who(f, 'nayeem', 960, 1500, 1.3, { noLegs: true, shadow: false, handR: [lerp(120, 40, bite), lerp(320, 100, bite)], face: { ex: f >= 4520 ? 'worried' : 'neutral', look: [0, f >= 4684 ? 0 : 10], lid: f >= 4520 ? 0.35 : 0.2 } });
  ricePlate(960, 1120, 1.3, '#c8783a');
  if (f >= 4561) { tear(910, 560, NF * 0.025, 1.1); tear(1010, 560, NF * 0.025 + 0.45, 1.1); }
  if (f >= 4609 && f < 4684) chip(f, 4609, 'এবারের কান্নাটা অন্য রকম', 960, 980, '#2f6a5a');
  if (f >= 4718) bubble(1340, 240, 'একদম মায়ের হাতের মতো', pop(f, 4718, 8));
}
// 8. the rule
function shKashemPast(f, a) {
  hutBG(f, 'dim'); hutBunks(); g.fillStyle = 'rgba(150,110,60,.45)'; g.fillRect(-300, -300, W + 600, H + 600);
  labelTop(f, 4955, '২২ বছর আগে', 120, '#6a4a2a');
  sitP(f, 'kashemY', 820, 1020, 0.75, { face: { ex: 'worried', look: [6, 10], lid: 0.5, talk: 0 } });
  if (f >= 4990) { tear(790, 1020 + 225 - 555 + 10, NF * 0.03, 0.8); }
  const k = es(f, 5044, 5110);
  blurOf(3, () => who(f, 'stranger', lerp(1500, 1120, k), 1080, 0.85, Object.assign({ flip: true, handR: [200, 280], face: { ex: 'calm', look: [-8, 8], talk: 0 } }, k < 1 ? walk(NF, 0.2) : {})));
  bowl(lerp(1500, 1120, k) - 160, 1080 - 740 * 0.85 + 280 * 0.85, 0.7, '#e8b040');
  if (f >= 5146) chip(f, 5146, 'নামটাও জানা নেই', 960, 980, '#6a4a2a');
  g.fillStyle = 'rgba(120,90,50,.18)'; g.fillRect(-300, -300, W + 600, H + 600);
}
function shRule(f, a) {
  hutBG(f, 'morning');
  who(f, 'nayeem', 1300, 1500, 1.15, { noLegs: true, shadow: false, flip: true, face: { ex: f >= 5290 ? 'calm' : 'surprised', look: [-10, 2], lid: 0.2 } });
  who(f, 'kashem', 640, 1500, 1.2, { noLegs: true, shadow: false, handR: [f >= 5298 ? 230 : 120, f >= 5298 ? 200 : 320], face: { ex: 'calm', look: [10, 2], lid: 0.3 } }); tupi(640, 1500, 1.2);
  if (f >= 5240 && f < 5298) bubble(1380, 230, 'কী নিয়ম, চাচা?', pop(f, 5240, 8));
  if (f >= 5298 && f < 5434) card2(960, 250, 'নতুন যে আসে, পয়লা সপ্তাহে', 'একবেলা বাড়ির খানা', pop(f, 5298, 10));
  if (f >= 5434) card2(960, 240, 'পেট ভরলে মানুষ কাজ করতে পারে', null, pop(f, 5434, 10), '#e8b83a');
  if (f >= 5518) card2(960, 420, 'মন ভরলে মানুষ টিকতে পারে', null, pop(f, 5518, 10), '#8ad0a0');
}
function shCall(f, a) {
  duskOut(f);
  who(f, 'nayeem', 760, 1500, 1.2, { noLegs: true, shadow: false, handR: [140, 80], face: { ex: 'happy', look: [10, -2], lid: 0.2 } });
  const [px, py] = hw(760, 1500, 1.2, [150, 70], false); glow(px, py, 160, '#c8f0ff', 0.4); phone(px, py, 0.5, '#c8f0ff');
  if (f >= 5715) tear(700, 640, NF * 0.02, 0.9);
  inset(1380, 480, 640, 640, pop(f, 5700, 10), () => { courtyardBG(NF, 0, 1); who(NF, 'maN', 960, 1700, 1.6, { noLegs: true, shadow: false, face: { ex: 'happy', look: [0, 4], lid: 0.2, talk: NF > 5850 ? 0.3 * Math.abs(Math.sin(NF * 0.6)) : 0 } }); ghomta(960, 1700, 1.6); }, 'মা');
  if (f >= 5732) chip(f, 5732, 'আজ সত্যি খেয়েছে', 760, 980, '#2f6a5a');
}
// 9. three years later
function shYears(f, a) {
  if (f < a + 45) { darkCard('#1a1a24', '#2a2a36'); const p = pop(f, a + 2, 10); g.save(); g.translate(960, 540); g.scale(p, p); txt('তিন বছর পর', 0, 0, 130, '#ffe6b0'); g.restore(); return; }
  hutBG(f); hutBunks(); hutDark(0.25);
  g.save(); g.translate(260, 730); g.rotate(-0.05); rbox(-130, -60, 260, 120, 6, '#fbf6e6', 4); txt('দেশে গেছি, আর আসব না।', 0, -22, 26, '#24407a', 'center', HAND, 'normal'); txt('নিয়মটা রাইখো। — কাশেম', 0, 22, 26, '#24407a', 'center', HAND, 'normal'); g.restore();
  glow(260, 720, 300, '#ffe6a0', 0.3);
  if (f >= 6000) chip(f, 6000, 'কাশেম চাচা দেশে ফিরে গেছেন', 960, 980, '#2f6a5a', 120);
  if (f >= 6090) lieP(f, 'newboy', 1590, 480, 0.42, { face: { ex: 'worried', lid: 0.6, look: [0, 4], talk: 0 } });
}
function shNew(f, a) {
  hutBG(f); hutBunks(); hutDark(0.2);
  lieP(f, 'newboy', 1590, 480, 0.42, { face: { ex: 'worried', lid: 0.6, look: [0, 4], talk: 0 } }); tear(1555, 418, NF * 0.03, 0.5);
  riceCooker(760, 960, 0.9, f < 6270 ? 1 : 0);
  const put = es(f, 6300, 6340);
  who(f, 'nayeemO', 560, 1080, 0.92, { handR: f >= 6270 ? [300, 240] : [120, 340], handL: put > 0 && put < 1 ? [220, 200] : [-110, 340], face: { ex: 'calm', look: [10, 8], lid: 0.3, talk: 0 } });
  if (f >= 6270) { const [hx, hy] = hw(560, 1080, 0.92, [300, 240], false); lidUp(hx + 40, hy, 0.8, put > 0.6 ? 1 : 0); if (put > 0 && put < 0.7) rmNote(hx - 10, hy - 80 + put * 60, 0.7, 2); }
  if (f >= 6340) chip(f, 6340, 'নিয়মটা এখনো চলে', 960, 180, '#a3352c');
}
// 10. lesson + CTA
function shLesson(f, a) {
  darkCard('#2a2230', '#3a2e2a'); glow(960, 560, 600, '#ffcf7a', 0.3);
  lidUp(960, 760, 1.8, 8);
  if (f < 6754) { if (f >= 6520) card2(960, 220, 'প্রবাসে আত্মীয় থাকে না', null, pop(f, 6520, 10), '#8ab0d8'); if (f >= 6611) card2(960, 420, 'অচেনা মানুষগুলোই হয়ে যায় পরিবার', null, pop(f, 6611, 10), '#e8b83a'); return; }
  g.fillStyle = 'rgba(15,18,40,.9)'; g.fillRect(-300, -300, W + 600, H + 600);
  const p = pop(f, 6754, 10); g.save(); g.translate(960, 420); g.scale(p, p); txt('বিদেশে আপনার প্রথম রাতে', 0, -70, 70, '#ffe6b0'); txt('কে আপনাকে খাইয়েছিল?', 0, 50, 96, '#ffffff'); g.restore();
  if (f >= 6946) chip(f, 6946, 'কমেন্টে নামটা লিখুন', 960, 860, '#a3352c');
}
function shEnd(f, a) {
  hutBG(f, 'morning'); g.fillStyle = 'rgba(20,16,30,.55)'; g.fillRect(-300, -300, W + 600, H + 600);
  const p = pop(f, a, 12); g.save(); g.translate(960, 380); g.scale(p, p); txt('মালয়েশিয়ার রান্নাঘর', 0, 0, 110, '#ffffff'); g.restore();
  chip(f, a + 20, 'প্রতি শুক্রবার দুপুর ৩টায় নতুন গল্প', 960, 600, '#c0392b');
  chip(f, a + 40, 'সাবস্ক্রাইব করুন  •  Amin\'s Hub', 960, 740, '#2f6a5a');
}

const SHOTS = [
  [0, shHut, 'night'], [132, shLidHook, 'warm'],
  [355, shVillage, 'day'], [600, shMaBye, 'dawn'], [795, shPlane, 'day'],
  [858, shSite, 'day'], [980, shPalms, 'day'], [1060, shLunch, 'day'], [1340, shBabul, 'day'],
  [1600, shVoice, 'night'], [2025, shTyping, 'night'],
  [2280, shKashem, 'night'], [2550, shLidGive, 'night'], [2788, shRound, 'night'],
  [3090, shShop, 'day'], [3390, shCook, 'dawn'], [3675, shChili, 'dawn'],
  [4010, shWake, 'dawn'], [4318, shSpread, 'dawn'], [4450, shBite, 'warm'],
  [4945, shKashemPast, 'warm'], [5232, shRule, 'dawn'], [5655, shCall, 'eve'],
  [5955, shYears, 'night'], [6170, shNew, 'night'],
  [6500, shLesson, 'night'], [7005, shEnd, 'dawn'],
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
  g.save(); g.translate(200, 0); hutBG(0, 'night'); g.restore(); glow(1400, 500, 600, '#ffcf7a', 0.5);
  who(0, 'kashem', 1680, 1520, 1.15, { noLegs: true, shadow: false, flip: true, handR: [200, 220], face: { ex: 'calm', look: [-8, 8], lid: 0.3, talk: 0 } }); tupi(1680, 1520, 1.15);
  { const [hx, hy] = hw(1680, 1520, 1.15, [200, 220], true); lidUp(hx, hy, 0.9, 6); }
  who(0, 'nayeem', 1180, 1560, 1.45, { noLegs: true, shadow: false, face: { ex: 'worried', look: [8, 10], lid: 0.4, talk: 0 } });
  ricePlate(1180, 1010, 1.2, '#c8783a');
  tear(1115, 560, 0.55, 1.6); tear(1250, 560, 0.25, 1.6);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'brightness(1.12) saturate(1.15)'; ctx.drawImage(sc, 0, 0); ctx.filter = 'none';
  const lg = ctx.createLinearGradient(0, 0, 1150, 0); lg.addColorStop(0, 'rgba(20,12,10,.85)'); lg.addColorStop(0.75, 'rgba(20,12,10,.55)'); lg.addColorStop(1, 'rgba(20,12,10,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, 1150, 1080);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const T = (s, x, y, size, fill, lw = 18) => { ctx.font = `bold ${size}px ${FONT}`; if (lw) { ctx.strokeStyle = '#120c0a'; ctx.lineWidth = lw; ctx.strokeText(s, x, y); } ctx.fillStyle = fill; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  T('প্রথম রাতে', 70, 200, 140, '#ffffff', 22);
  T('খেতে পারেনি…', 70, 370, 140, '#ffe066', 22);
  const L3 = '৮ জন অচেনা মানুষ যা করল'; let s3 = 104; ctx.font = `bold ${s3}px ${FONT}`; while (ctx.measureText(L3).width > 1000 && s3 > 60) { s3 -= 4; ctx.font = `bold ${s3}px ${FONT}`; }
  const w = ctx.measureText(L3).width + 70;
  ctx.fillStyle = '#d62f2a'; ctx.strokeStyle = '#120c0a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(50, 480, w, s3 + 60, 18); ctx.fill(); ctx.stroke();
  T(L3, 85, 480 + (s3 + 60) / 2 + 4, s3, '#ffffff', 0);
  ctx.font = `bold 58px ${FONT}`; const pw = ctx.measureText('প্রবাসীর গল্প').width + 70;
  ctx.fillStyle = '#d62f2a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(60, 860, pw, 100, 50); ctx.fill(); ctx.stroke();
  T('প্রবাসীর গল্প', 95, 912, 58, '#ffffff', 0);
};
