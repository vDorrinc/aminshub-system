// 2D cut-out puppet rig: Canvas 2D, vector paths, IK arms and legs. Deterministic, frame-based.
export const OL = '#3a2c26';
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const seg = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
export const es = (f, a, b) => ease(seg(f, a, b));
export const mix2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

export function P(ctx, d, fill, lw = 5, stroke = OL) {
  const p = new Path2D(d);
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (lw) { ctx.lineWidth = lw * 0.72; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
}
export function circ(ctx, x, y, r, fill, lw = 5, stroke = OL, ry) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, r), Math.max(0, ry ?? r), 0, 0, 7);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw * 0.72; ctx.strokeStyle = stroke; ctx.stroke(); }
}
export function limb(ctx, pts, w, col, lw = 5) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (lw) { ctx.strokeStyle = OL; ctx.lineWidth = w + lw * 2 * 0.72; ctx.stroke(); }
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function ik(S, T, L1, L2, side) {
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
  if (d < (L1 + L2) * 0.8) { const k = Math.max(d * 0.66, 60) / L1; L1 *= k; L2 *= k; }   // near target: arm comes toward camera
  const m = L1 + L2 - 0.5;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; }
  d = Math.max(d, Math.abs(L1 - L2) + 0.5);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), ph = Math.atan2(dy, dx);
  const c1 = [S[0] + L1 * Math.cos(ph + a), S[1] + L1 * Math.sin(ph + a)], c2 = [S[0] + L1 * Math.cos(ph - a), S[1] + L1 * Math.sin(ph - a)];
  const sc = c => side * c[0] + 1.2 * c[1];
  return { S, E: sc(c1) > sc(c2) ? c1 : c2, W: [S[0] + dx, S[1] + dy] };
}

// ---------- expressions ----------
// brows: [outerY, innerY, ctrlY] for left (viewer-left) and right
export const EX = {
  calm:      { brL: [-30, -28, -37], brR: [-38, -38, -50], lid: 0.45, mouth: 'smirk' },
  neutral:   { brL: [-32, -32, -40], brR: [-32, -32, -40], lid: 0.15, mouth: 'flat' },
  serious:   { brL: [-34, -18, -28], brR: [-34, -18, -28], lid: 0.35, mouth: 'flat' },
  happy:     { brL: [-32, -34, -42], brR: [-32, -34, -42], lid: 0.1, mouth: 'smile' },
  sly:       { brL: [-34, -22, -30], brR: [-40, -36, -50], lid: 0.4, mouth: 'smile' },
  worried:   { brL: [-26, -42, -36], brR: [-26, -42, -36], lid: 0, mouth: 'sad' },
  surprised: { brL: [-46, -46, -56], brR: [-46, -46, -56], lid: 0, mouth: 'o', eyeR: 15 },
};

export function drawHead(ctx, c, e = {}) {
  const E = Object.assign({}, EX[e.ex || 'neutral'], e);
  const skin = c.skin, sh = c.skinsh, hc = c.hairCol || '#1b1512';
  ctx.save(); ctx.scale(c.faceW || 1, c.faceH || 1);
  if (c.hair === 'bun') circ(ctx, 0, -112, 44, hc);
  if (c.hair === 'long') { P(ctx, 'M-92,-40 C-114,60 -110,180 -74,220 L-44,220 C-66,150 -74,60 -66,-20 Z', hc); P(ctx, 'M92,-40 C114,60 110,180 74,220 L44,220 C66,150 74,60 66,-20 Z', hc); }
  circ(ctx, -82, 12, 14, skin, 5, OL, 22); circ(ctx, 82, 12, 14, skin, 5, OL, 22);
  P(ctx, 'M-78,-28 C-78,-94 78,-94 78,-28 L78,30 C76,82 38,106 0,106 C-38,106 -76,82 -78,30 Z', skin);
  ctx.globalAlpha = 0.5; P(ctx, 'M-74,40 C-66,84 -32,102 0,102 C32,102 66,84 74,40 C62,78 30,92 0,92 C-30,92 -62,78 -74,40 Z', sh, 0); ctx.globalAlpha = 1;
  // full beard sits under the features
  if (c.facial === 'beard') P(ctx, 'M-78,10 C-80,70 -44,116 0,118 C44,116 80,70 78,10 C70,44 50,56 34,56 C16,46 -16,46 -34,56 C-50,56 -70,44 -78,10 Z', c.beardCol || '#2b2420', 3.5);
  // hair
  const h = c.hair;
  if (h === 'quiff') {
    P(ctx, 'M-80,-18 C-85,-48 -80,-66 -66,-78 L-56,-62 C-68,-52 -72,-36 -74,-18 Z', '#4a3c34', 3.5);
    P(ctx, 'M80,-18 C85,-48 82,-64 72,-76 L60,-62 C68,-52 72,-36 74,-18 Z', '#4a3c34', 3.5);
    P(ctx, 'M-70,-62 C-80,-100 -52,-128 -12,-130 C20,-142 64,-134 80,-106 C90,-88 86,-70 74,-58 C66,-70 50,-76 30,-76 C0,-74 -30,-80 -52,-70 C-60,-66 -66,-64 -70,-62 Z', hc);
    P(ctx, 'M-50,-84 C-32,-112 10,-124 52,-114 M-22,-82 C0,-104 36,-108 64,-96 M14,-80 C30,-92 52,-92 68,-82', null, 4, '#4a3c34');
  } else if (h === 'full') {
    P(ctx, 'M-82,-8 C-92,-50 -86,-76 -68,-88 L-54,-64 C-68,-52 -74,-34 -76,-8 Z', hc, 3.5);
    P(ctx, 'M82,-8 C92,-50 86,-76 68,-88 L54,-64 C68,-52 74,-34 76,-8 Z', hc, 3.5);
    P(ctx, 'M-76,-58 C-94,-104 -60,-138 -30,-136 L-22,-148 L-10,-138 L2,-152 L14,-140 L30,-150 L40,-138 C70,-136 96,-104 78,-56 C72,-70 56,-80 34,-80 C12,-72 -2,-68 -20,-78 C-38,-86 -58,-76 -76,-58 Z', hc);
    P(ctx, 'M-52,-92 C-36,-116 -8,-124 20,-120 M-18,-88 C4,-108 34,-110 58,-98 M24,-86 C40,-96 56,-94 66,-84', null, 4, '#40343a');
  } else if (h === 'short' || h === 'hat') {
    P(ctx, 'M-80,-22 C-88,-80 -44,-106 4,-104 C52,-104 90,-80 80,-22 C78,-44 70,-58 56,-66 C30,-80 -22,-82 -48,-68 C-66,-60 -76,-44 -80,-22 Z', hc);
  } else if (h === 'part') {
    P(ctx, 'M-84,-12 C-98,-100 -24,-128 30,-114 C82,-106 98,-58 84,-10 C78,-46 56,-68 22,-72 C-8,-58 -50,-60 -68,-44 C-76,-36 -82,-26 -84,-12 Z', hc);
    P(ctx, 'M-40,-96 C-10,-108 30,-104 56,-84', null, 4, '#3a2e27');
  } else if (h === 'bald') {
    P(ctx, 'M-80,-10 C-88,-46 -82,-62 -70,-72 L-62,-52 C-70,-40 -74,-26 -74,-10 Z', hc, 3.5);
    P(ctx, 'M80,-10 C88,-46 82,-62 70,-72 L62,-52 C70,-40 74,-26 74,-10 Z', hc, 3.5);
  } else if (h === 'bun' || h === 'long') {
    P(ctx, 'M-82,-6 C-98,-96 -30,-122 0,-108 C30,-122 98,-96 82,-6 C74,-50 40,-76 0,-80 C-40,-76 -74,-50 -82,-6 Z', hc);
    if (h === 'bun' && !c.noDot) circ(ctx, 0, -46, 5, '#9a2b24', 0);
  }
  if (h === 'hat') { // sola topi
    P(ctx, 'M-92,-56 C-88,-140 88,-140 92,-56 Z', '#e6dcc0');
    P(ctx, 'M-124,-52 C-60,-72 60,-72 124,-52 C60,-38 -60,-38 -124,-52 Z', '#d6c9a8');
    P(ctx, 'M-90,-68 C-40,-80 40,-80 90,-68', null, 5, '#8a6a4e');
  }
  // eyes
  for (const sx of [-1, 1]) {
    const ex = 34 * sx, ey = -6, open = 1 - (E.blink || 0), ry = Math.max(1.5, (E.eyeR || 11) * open), lid = E.lid || 0;
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 15, ry, 0, 0, 7); ctx.clip();
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(ex - 20, ey - 20, 40, 40);
    circ(ctx, ex + 3 + (E.look ? E.look[0] : 0), ey + 3 + (E.look ? E.look[1] : 0), 7.5, '#1b1512', 0);
    const lh = ry * 2 * lid * 0.75;
    if (lid > 0) { ctx.fillStyle = skin; ctx.fillRect(ex - 20, ey - ry - 2, 40, lh + 2); }
    ctx.restore();
    circ(ctx, ex, ey, 15, null, 3.5, OL, ry);
    if (lid > 0.2 && open > 0.3) { const ly = ey - ry + lh, hw = 15 * Math.sqrt(Math.max(0, 1 - ((ly - ey) / ry) ** 2)); P(ctx, `M${ex - hw},${ly} L${ex + hw},${ly}`, null, 4.5); }
  }
  const bw = c.brow || 9, L = E.brL, R = E.brR;
  P(ctx, `M-56,${L[0]} Q-36,${L[2]} -16,${L[1]}`, null, bw); P(ctx, `M16,${R[1]} Q36,${R[2]} 56,${R[0]}`, null, bw);
  // nose
  P(ctx, c.nose === 'small' ? 'M-2,10 C-8,28 -8,38 4,38' : 'M-4,6 C-12,30 -12,42 0,42 C10,42 12,38 12,34', null, 3.5);
  // facial hair on top of the face
  if (c.facial === 'goatee') {
    P(ctx, 'M-36,62 C-22,48 22,48 36,62 C20,55 -20,55 -36,62 Z', '#2b2420', 2.5);
    P(ctx, 'M-36,62 C-40,98 -20,114 0,114 C20,114 40,98 36,62 C32,82 18,90 0,90 C-18,90 -32,82 -36,62 Z', '#2b2420', 3);
    P(ctx, 'M-14,100 L-12,108 M-4,102 L-3,110 M6,102 L6,110 M15,99 L13,107 M-24,92 L-22,99 M24,92 L22,99', null, 2.5, '#a39a90');
  } else if (c.facial === 'chin') {
    P(ctx, 'M-50,78 C-48,108 -24,122 0,122 C24,122 48,108 50,78 C34,92 16,94 0,94 C-16,94 -34,92 -50,78 Z', '#3a2a22', 3);
    P(ctx, 'M-8,86 L8,86 L6,98 L-6,98 Z', '#3a2a22', 0);
  } else if (c.facial === 'moustache' || c.facial === 'beard') {
    P(ctx, 'M-36,56 C-18,44 -6,48 0,52 C6,48 18,44 36,56 C18,63 6,60 0,60 C-6,60 -18,63 -36,56 Z', c.beardCol || hc, 3);
  }
  // mouth
  const talk = e.talk || 0, my = c.facial === 'moustache' || c.facial === 'beard' ? 76 : c.facial === 'chin' ? 66 : 72;
  if (talk > 0.12) {
    const ry2 = 4 + talk * 11; circ(ctx, 2, my, 15, '#4a1f1c', 3.5, OL, ry2);
    ctx.save(); ctx.beginPath(); ctx.ellipse(2, my, 15, ry2, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-14, my - ry2, 32, 5); ctx.restore();
  } else if (E.mouth === 'smirk') P(ctx, `M-18,${my} C-4,${my + 7} 12,${my + 6} 24,${my - 4}`, null, 4.5);
  else if (E.mouth === 'flat') P(ctx, `M-18,${my + 2} C-6,${my - 1} 8,${my - 1} 20,${my + 2}`, null, 4.5);
  else if (E.mouth === 'sad') P(ctx, `M-18,${my + 6} C-6,${my - 3} 8,${my - 3} 20,${my + 6}`, null, 4.5);
  else if (E.mouth === 'smile') { P(ctx, `M-24,${my - 8} C-10,${my - 2} 10,${my - 2} 24,${my - 8} C20,${my + 14} -20,${my + 14} -24,${my - 8} Z`, '#fbf6ea', 3.5); }
  else if (E.mouth === 'o') circ(ctx, 0, my + 4, 10, '#4a1f1c', 3.5, OL, 12);
  ctx.restore();
}

// ---------- props (drawn at the wrist) ----------
export function glass(ctx, x, y, level = 0.6, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.75; P(ctx, 'M-19,-56 L19,-56 L15,6 L-15,6 Z', '#f6f1e4', 0); ctx.globalAlpha = 1;
  if (level > 0) { const top = 6 - 56 * level; P(ctx, `M${-15 - (6 - top) * 0.06},${top} L${15 + (6 - top) * 0.06},${top} L14,5 L-14,5 Z`, '#a3421f', 0); }
  P(ctx, 'M-19,-56 L19,-56 L15,6 L-15,6 Z', null, 3.5);
  ctx.restore();
}
export function cup(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(ctx, 'M18,-26 C40,-28 40,-2 16,-6', null, 6); P(ctx, 'M18,-26 C40,-28 40,-2 16,-6', null, 2.5, '#f6f1e4');
  P(ctx, 'M-24,-34 L24,-34 C24,-6 14,6 0,6 C-14,6 -24,-6 -24,-34 Z', '#f6f1e4', 3.5);
  circ(ctx, 0, -34, 24, '#a3421f', 3.5, OL, 6);
  ctx.restore();
}
export function kettle(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(ctx, 'M-40,-70 C-40,-110 40,-110 40,-70', null, 7);
  P(ctx, 'M44,-30 C70,-34 78,-60 92,-66 L96,-56 C84,-48 76,-18 46,-10 Z', '#b9b4a6', 3.5);
  P(ctx, 'M-50,-64 L50,-64 C62,-30 56,10 40,22 L-40,22 C-56,10 -62,-30 -50,-64 Z', '#c9c4b6', 4);
  P(ctx, 'M-50,-64 L50,-64', null, 5); circ(ctx, 0, -70, 9, '#8a8578', 3.5);
  ctx.globalAlpha = 0.5; P(ctx, 'M-36,-50 C-44,-20 -40,4 -30,14', null, 6, '#f6f1e4'); ctx.globalAlpha = 1;
  ctx.restore();
}
export function packet(ctx, x, y, s = 1, label = 'চা') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(ctx, 'M-34,-46 L34,-46 L30,40 L-30,40 Z', '#d9c79a', 3.5); P(ctx, 'M-34,-46 L34,-46 L28,-30 L-28,-30 Z', '#b8a47a', 3);
  P(ctx, 'M-20,-16 L20,-16 L20,22 L-20,22 Z', '#f6f1e4', 2.5);
  ctx.fillStyle = OL; ctx.font = 'bold 30px Kalpurush, "Nirmala UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 4);
  ctx.restore();
}
export function rose(ctx, x, y, s = 1, tag = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  P(ctx, 'M0,0 C4,-60 -4,-120 2,-170', null, 10); P(ctx, 'M0,0 C4,-60 -4,-120 2,-170', null, 5, '#4f7a3c');
  P(ctx, 'M0,-90 C-30,-104 -46,-90 -50,-76 C-30,-74 -12,-80 0,-90 Z', '#5f8a48', 3.5);
  P(ctx, 'M2,-120 C30,-136 48,-122 52,-108 C32,-104 14,-110 2,-120 Z', '#5f8a48', 3.5);
  P(ctx, 'M-30,-196 C-34,-232 -10,-246 4,-236 C18,-248 40,-232 34,-196 C26,-170 -22,-170 -30,-196 Z', '#c0392b', 4);
  P(ctx, 'M-14,-214 C-6,-226 10,-226 16,-212 M-22,-196 C-8,-184 14,-184 26,-198', null, 3, '#7e1f17');
  if (tag > 0) { ctx.save(); ctx.translate(2, -150); ctx.rotate(Math.sin(tag * 9) * 0.3 * (1 - Math.min(1, tag * 1.4)) + 0.15); ctx.scale(Math.min(1, tag * 3), Math.min(1, tag * 3));
    P(ctx, 'M0,0 L22,30', null, 2.5); P(ctx, 'M10,30 L54,30 L66,48 L54,66 L10,66 Z', '#efe6d0', 3.5); circ(ctx, 18, 48, 4, '#fff', 2);
    ctx.fillStyle = OL; ctx.font = 'bold 26px Kalpurush, "Nirmala UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('৳', 40, 49); ctx.restore(); }
  ctx.restore();
}
export function magazine(ctx, x, y, s = 1, rot = 0, title = 'ভালোবাসা দিবস', col = '#b5533c') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(ctx, 'M-90,-125 L90,-125 L90,125 L-90,125 Z', '#f1ead8', 4.5);
  P(ctx, 'M-90,-125 L90,-125 L90,-80 L-90,-80 Z', col, 4);
  ctx.fillStyle = '#f6efd8'; ctx.font = 'bold 30px Kalpurush, "Nirmala UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('সাপ্তাহিক', 0, -102);
  P(ctx, 'M0,40 C-70,-10 -50,-70 0,-34 C50,-70 70,-10 0,40 Z', '#c0392b', 4);
  ctx.fillStyle = OL; ctx.font = 'bold 34px Kalpurush, "Nirmala UI", sans-serif'; ctx.fillText(title, 0, 84);
  P(ctx, 'M-60,108 L60,108', null, 3, 'rgba(36,26,21,.4)');
  ctx.restore();
}
const PROPS = { rose: (c, w, a) => rose(c, w[0], w[1] + 30, 1.05, a || 0), mag: (c, w) => magazine(c, w[0] + 10, w[1] - 60, 0.75, 0.08), glass: (c, w, a) => glass(c, w[0] - 2, w[1] + 8, a ?? 0.6, 1.25), cup: (c, w) => cup(c, w[0], w[1] - 6, 1.1), kettle: (c, w) => kettle(c, w[0], w[1] + 96, 0.95), packet: (c, w) => packet(c, w[0], w[1] - 30, 0.8), basket: () => {} };

function drawArm(ctx, c, a, prop, propArg) {
  const sl = c.sleeve || 'long';
  if (sl === 'long') {
    limb(ctx, [a.S, a.E, a.W], 46, c.sleeveCol || c.topCol);
    if (c.cuff) limb(ctx, [mix2(a.W, a.E, 0.1), a.W], 46, c.cuff, 3);
  } else {
    limb(ctx, [a.S, a.E, a.W], 40, c.skin);
    if (sl === 'short') limb(ctx, [a.S, mix2(a.S, a.E, 0.72)], 50, c.sleeveCol || c.topCol);
  }
  if (prop && PROPS[prop]) PROPS[prop](ctx, a.W, propArg);
  circ(ctx, a.W[0], a.W[1], 25, c.skin);
  if (prop === 'point') {
    const x = a.W[0], y = a.W[1];
    circ(ctx, x, y + 6, 58, c.skin, 5, OL, 50);
    P(ctx, `M${x - 44},${y + 26} q14,-22 28,0 q14,-22 28,0 q14,-22 30,0`, null, 4);
    P(ctx, `M${x + 34},${y - 30} q26,-6 30,22`, null, 4);
    circ(ctx, x - 4, y - 14, 27, c.skin, 5); circ(ctx, x - 4, y - 14, 15, '#e3b592', 0);
    P(ctx, `M${x - 15},${y - 22} Q${x - 4},${y - 34} ${x + 7},${y - 22}`, null, 3, '#f6e6d6');
  }
}

function drawBottom(ctx, c, p) {
  const b = c.bottom || 'trousers', lL = p.liftL || 0, lR = p.liftR || 0;
  if (b === 'trousers') {
    for (const [sx, lift] of [[-1, lL], [1, lR]]) {
      const a = ik([46 * sx, 414], [48 * sx + (p.stepX || 0) * sx, 706 - lift], 147, 147, sx * 0.4);
      limb(ctx, [a.S, a.E, a.W], 66, c.pants);
      if (c.shoes === 'sandal') { circ(ctx, a.W[0] + 2 * sx, a.W[1] + 18, 40, c.skin, 4, OL, 14); P(ctx, `M${a.W[0] - 26},${a.W[1] + 14} L${a.W[0] + 30},${a.W[1] + 14}`, null, 6, '#5b3a22'); }
      else P(ctx, `M${a.W[0] - 44},${a.W[1] + 20} C${a.W[0] - 44},${a.W[1] + 4} ${a.W[0] + 44},${a.W[1] + 4} ${a.W[0] + 44},${a.W[1] + 20} C${a.W[0] + 46},${a.W[1] + 36} ${a.W[0] - 46},${a.W[1] + 36} ${a.W[0] - 44},${a.W[1] + 20} Z`, c.shoes || '#1f1a18');
    }
  } else { // lungi / dhoti / saree skirt
    const sw = p.sway || 0;
    for (const [sx, lift] of [[-1, lL], [1, lR]]) { limb(ctx, [[40 * sx, 660], [42 * sx, 712 - lift]], 30, c.skin, 4); circ(ctx, 46 * sx, 724 - lift, 36, c.skin, 4, OL, 13); }
    const d = `M-102,404 L102,404 L${90 + sw},692 C${40 + sw},704 ${-40 + sw},704 ${-90 + sw},692 Z`;
    P(ctx, d, c.pants);
    ctx.save(); ctx.clip(new Path2D(d));
    if (b === 'lungi') { ctx.globalAlpha = 0.45; for (let y = 440; y < 700; y += 52) P(ctx, `M-120,${y} L120,${y}`, null, 5, c.check || '#f6f1e4'); for (let x = -80; x <= 80; x += 54) P(ctx, `M${x},400 L${x + sw * 0.8},700`, null, 5, c.check || '#f6f1e4'); ctx.globalAlpha = 1; }
    else { P(ctx, `M-30,410 L${-40 + sw},700 M20,410 L${30 + sw},700 M60,430 L${70 + sw},700`, null, 3, 'rgba(36,26,21,.45)'); }
    if (b === 'saree') P(ctx, `M-110,660 L110,660`, null, 16, c.border || '#c9a04a');
    ctx.restore(); P(ctx, d, null, 5);
  }
}

function drawTorso(ctx, c) {
  const t = c.top;
  P(ctx, 'M-30,84 L30,84 L32,140 L-32,140 Z', c.skinsh);
  if (t === 'suit') {
    P(ctx, 'M-112,140 C-70,118 -34,120 0,132 C34,120 70,118 112,140 C120,240 120,330 116,424 C60,434 -60,434 -116,424 C-120,330 -120,240 -112,140 Z', c.topCol);
    ctx.globalAlpha = 0.7; P(ctx, 'M70,150 C100,150 106,160 110,200 C116,290 116,360 113,420 C100,424 90,425 78,426 C86,330 84,240 70,150 Z', '#2c2f35', 0); ctx.globalAlpha = 1;
    P(ctx, 'M-32,120 C-12,134 12,134 32,120 L0,264 Z', '#f6f1e4', 4);
    P(ctx, 'M-10,134 L10,134 L8,152 L-8,152 Z', c.tie, 3.5); P(ctx, 'M-8,152 L8,152 L13,236 L0,256 L-13,236 Z', c.tie, 3.5);
    P(ctx, 'M-6,176 L8,190 M-8,200 L10,216', null, 3, '#c9a04a');
    P(ctx, 'M-32,120 L-10,134 L-20,156 Z', '#f6f1e4', 3.5); P(ctx, 'M32,120 L10,134 L20,156 Z', '#f6f1e4', 3.5);
    P(ctx, 'M-34,120 L-68,136 L-54,202 L-34,194 L0,266 Z', '#4a4e56', 4); P(ctx, 'M34,120 L68,136 L54,202 L34,194 L0,266 Z', '#4a4e56', 4);
    P(ctx, 'M0,270 L0,428', null, 3); circ(ctx, 0, 296, 6, '#1f1a18', 2.5); circ(ctx, 0, 340, 6, '#1f1a18', 2.5);
    P(ctx, 'M50,214 L60,202 L66,212 L76,204 L80,216 Z', '#c9a04a', 3); P(ctx, 'M46,216 L84,216 M-92,356 L-44,356 M48,356 L96,356', null, 3);
  } else if (t === 'blazer') {
    P(ctx, 'M-112,140 C-70,118 -34,120 0,132 C34,120 70,118 112,140 C120,240 120,330 116,424 C60,434 -60,434 -116,424 C-120,330 -120,240 -112,140 Z', c.topCol);
    ctx.globalAlpha = 0.6; P(ctx, 'M70,150 C100,150 106,160 110,200 C116,290 116,360 113,420 C100,424 90,425 78,426 C86,330 84,240 70,150 Z', '#17131a', 0); ctx.globalAlpha = 1;
    P(ctx, 'M-40,116 C-14,132 14,132 40,116 L8,306 L-8,306 Z', c.shirt, 4);
    P(ctx, 'M-18,126 L0,170 L18,126 C8,132 -8,132 -18,126 Z', c.skin, 3.5);
    P(ctx, 'M0,170 L0,304', null, 3); for (const y of [204, 246, 286]) circ(ctx, 0, y, 5.5, '#e6edfb', 2.5);
    P(ctx, 'M-40,114 L-12,150 L-34,178 L-50,128 Z', c.shirt, 3.5); P(ctx, 'M40,114 L12,150 L34,178 L50,128 Z', c.shirt, 3.5);
    P(ctx, 'M-46,118 L-78,136 L-60,208 L-38,200 L-6,308 Z', '#3b3438', 4); P(ctx, 'M46,118 L78,136 L60,208 L38,200 L6,308 Z', '#3b3438', 4);
    P(ctx, 'M0,310 L0,428', null, 3); circ(ctx, 0, 336, 7, '#17131a', 2.5);
    P(ctx, 'M52,218 L94,214 M-94,356 L-46,356 M48,356 L96,356', null, 3);
  } else if (t === 'shirt' || t === 'waistcoat') {
    P(ctx, 'M-108,140 C-66,120 -32,122 0,132 C32,122 66,120 108,140 C114,240 114,330 110,424 C56,434 -56,434 -110,424 C-114,330 -114,240 -108,140 Z', t === 'waistcoat' ? '#f6f1e4' : c.topCol);
    P(ctx, 'M0,140 L0,426', null, 3); for (const y of [190, 250, 310, 370]) circ(ctx, 0, y, 5, '#f6f1e4', 2.5);
    if (t === 'waistcoat') {
      P(ctx, 'M-102,138 L-40,124 L-6,270 L-6,430 C-50,432 -82,430 -110,424 C-114,330 -114,240 -102,138 Z', c.topCol);
      P(ctx, 'M102,138 L40,124 L6,270 L6,430 C50,432 82,430 110,424 C114,330 114,240 102,138 Z', c.topCol);
      P(ctx, 'M-14,140 L0,150 L14,140 L14,160 L0,152 L-14,160 Z', '#3a2e27', 3);
    }
    P(ctx, 'M-34,118 L-4,140 L-26,166 Z', t === 'waistcoat' ? '#f6f1e4' : c.topCol, 3.5); P(ctx, 'M34,118 L4,140 L26,166 Z', t === 'waistcoat' ? '#f6f1e4' : c.topCol, 3.5);
  } else if (t === 'kameez') {
    P(ctx, 'M-104,140 C-62,120 -30,124 0,134 C30,124 62,120 104,140 C112,260 118,400 122,540 C60,550 -60,550 -122,540 C-118,400 -112,260 -104,140 Z', c.topCol);
    for (let i = 0; i < 9; i++) circ(ctx, -70 + (i % 3) * 70 + (Math.floor(i / 3) % 2) * 35, 300 + Math.floor(i / 3) * 80, 7, c.trim || '#f6efd8', 0);
    P(ctx, 'M-30,124 C-16,166 16,166 30,124 C14,132 -14,132 -30,124 Z', c.skin, 4);
    P(ctx, 'M-108,146 C-60,236 60,236 108,146 L106,186 C60,276 -60,276 -106,186 Z', c.orna || '#c0392b', 4);
    P(ctx, 'M-106,150 L-136,430 L-100,440 L-84,190 Z', c.orna || '#c0392b', 4); P(ctx, 'M106,150 L136,430 L100,440 L84,190 Z', c.orna || '#c0392b', 4);
  } else if (t === 'panjabi') {
    P(ctx, 'M-104,140 C-62,120 -30,124 0,134 C30,124 62,120 104,140 C110,260 114,400 118,524 C60,534 -60,534 -118,524 C-114,400 -110,260 -104,140 Z', c.topCol);
    P(ctx, 'M-28,122 C-12,138 12,138 28,122 L24,142 C10,152 -10,152 -24,142 Z', c.topCol, 4); P(ctx, 'M0,148 L0,290', null, 3.5);
    for (const y of [176, 214, 252]) circ(ctx, 0, y, 5, '#b8893a', 2.5);
  } else if (t === 'genji') {
    P(ctx, 'M-104,142 C-64,122 -32,124 0,132 C32,124 64,122 104,142 C110,240 110,330 106,424 C56,434 -56,434 -106,424 C-110,330 -110,240 -104,142 Z', c.topCol);
    P(ctx, 'M-50,126 C-34,196 34,196 50,126 C30,134 -30,134 -50,126 Z', c.skin, 4);
  } else if (t === 'saree') {
    P(ctx, 'M-100,142 C-62,122 -30,124 0,132 C30,124 62,122 100,142 C106,240 106,330 104,424 C56,434 -56,434 -104,424 C-106,330 -106,240 -100,142 Z', c.blouse || '#7a2f2a');
    P(ctx, 'M-100,142 C-62,122 -30,124 -10,130 L104,330 L104,424 C56,434 -56,434 -104,424 C-106,330 -106,240 -100,142 Z', c.topCol);
    P(ctx, 'M-12,130 L104,330', null, 12, c.border || '#c9a04a');
  }
  if (c.lanyard) { P(ctx, 'M-36,122 L-12,262 M36,122 L12,262', null, 9, c.lanyard); P(ctx, 'M-28,262 L28,262 L28,334 L-28,334 Z', '#f8f8f4', 3.5); P(ctx, 'M-28,262 L28,262 L28,280 L-28,280 Z', c.lanyard, 0); circ(ctx, 0, 304, 10, '#c8d0d8', 2); }
  if (c.steth) { P(ctx, 'M-44,126 C-70,230 -24,300 10,300 C44,300 70,230 44,126', null, 7, '#3a3a3a'); circ(ctx, 10, 312, 16, '#a8b0b4', 4); }
  if (c.gamcha) { P(ctx, 'M-104,134 C-84,118 -58,118 -40,126 L-52,330 L-98,330 C-104,260 -110,200 -104,134 Z', '#a3352c'); ctx.globalAlpha = 0.5; P(ctx, 'M-98,180 L-46,180 M-100,230 L-48,230 M-100,280 L-50,280 M-72,124 L-76,330', null, 4, '#f6f1e4'); ctx.globalAlpha = 1; }
}

// p: {x, y (ground), s, flip, bob, lean, handL, handR, propL, propR, propArg, over ('L','R','LR'), tilt, hx, hy, face, liftL, liftR, sway, shadow}
export function drawPerson(ctx, c, p = {}) {
  const s = p.s || 1;
  ctx.save(); ctx.translate(p.x || 0, (p.y || 0) - 740 * s); ctx.scale(s * (p.flip ? -1 : 1), s);
  if (p.shadow !== false) { ctx.fillStyle = 'rgba(30,20,15,.22)'; ctx.beginPath(); ctx.ellipse(0, 742, 150, 18, 0, 0, 7); ctx.fill(); }
  if (!p.noLegs) drawBottom(ctx, c, p);
  ctx.save(); ctx.translate(0, 420 + (p.bob || 0)); ctx.rotate(p.lean || 0); ctx.translate(0, -420);
  const aL = ik([-104, 154], p.handL || [-132, 440], 146, 146, -1), aR = ik([104, 154], p.handR || [132, 440], 146, 146, 1);
  const over = p.over || '';
  if (!over.includes('L')) drawArm(ctx, c, aL, p.propL, p.propArg);
  if (p.armRback && !over.includes('R')) drawArm(ctx, c, aR, p.propR, p.propArg);
  drawTorso(ctx, c);
  if (!p.armRback && !over.includes('R')) drawArm(ctx, c, aR, p.propR, p.propArg);
  ctx.save(); ctx.translate(p.hx || 0, p.hy || 0); ctx.rotate(p.tilt || 0); drawHead(ctx, c, p.face || {}); ctx.restore();
  if (over.includes('L')) drawArm(ctx, c, aL, p.propL, p.propArg);
  if (over.includes('R')) drawArm(ctx, c, aR, p.propR, p.propArg);
  ctx.restore(); ctx.restore();
}

// ---------- cast ----------
export const CAST = {
  host:   { skin: '#dba274', skinsh: '#c08a5e', hair: 'full', hairCol: '#1c1718', facial: 'chin', faceW: 1.04, top: 'blazer', topCol: '#2b2528', shirt: '#b9c9ea', cuff: '#b9c9ea', bottom: 'trousers', pants: '#2b2528', shoes: '#1a1616' },
  cust:   { skin: '#b07a52', skinsh: '#946240', hair: 'part', facial: 'moustache', faceW: 0.93, top: 'shirt', topCol: '#8fa58f', sleeve: 'short', bottom: 'trousers', pants: '#5b4a3c', shoes: 'sandal', nose: 'small' },
  owner:  { skin: '#e6bf9f', skinsh: '#c99f80', hair: 'hat', hairCol: '#7a5a3a', facial: 'moustache', beardCol: '#7a5a3a', faceW: 0.96, top: 'waistcoat', topCol: '#6b5a48', sleeveCol: '#f6f1e4', bottom: 'trousers', pants: '#b8a47a', shoes: '#5b3a22' },
  vill1:  { skin: '#8f5b3a', skinsh: '#774a2e', hair: 'short', facial: 'beard', faceW: 0.9, top: 'genji', topCol: '#f1ead8', sleeve: 'none', bottom: 'lungi', pants: '#4f6a7a', gamcha: true },
  vill2:  { skin: '#a9714b', skinsh: '#8f5b3a', hair: 'bald', hairCol: '#8a8580', facial: 'moustache', beardCol: '#8a8580', faceW: 1.02, top: 'panjabi', topCol: '#e6dcc0', bottom: 'lungi', pants: '#5f7a4a' },
  woman:  { skin: '#b9825a', skinsh: '#9c6a46', hair: 'bun', facial: 'none', faceW: 0.88, nose: 'small', brow: 6, top: 'saree', topCol: '#b5533c', blouse: '#2f5a43', sleeve: 'short', sleeveCol: '#2f5a43', bottom: 'saree', pants: '#b5533c' },
  agent:  { skin: '#a9714b', skinsh: '#8f5b3a', hair: 'part', facial: 'moustache', faceW: 0.92, top: 'shirt', topCol: '#f1ead8', bottom: 'dhoti', pants: '#f1ead8' },
  girl:    { skin: '#9c6a46', skinsh: '#835838', hair: 'long', facial: 'none', faceW: 1.25, faceH: 1.25, nose: 'small', brow: 6, top: 'kameez', topCol: '#e0b040', orna: '#c0392b', sleeve: 'short', sleeveCol: '#e0b040', bottom: 'trousers', pants: '#c0392b', shoes: 'sandal' },
  heroine: { skin: '#8a5636', skinsh: '#71452a', hair: 'long', facial: 'none', faceW: 0.9, nose: 'small', brow: 6, top: 'kameez', topCol: '#2f6a5a', orna: '#e6c86a', sleeve: 'long', bottom: 'trousers', pants: '#e6dcc0', shoes: 'sandal' },
  aunt:    { skin: '#b07a52', skinsh: '#946240', hair: 'bun', hairCol: '#6a625c', faceW: 0.98, nose: 'small', brow: 6, top: 'saree', topCol: '#5a6a8a', blouse: '#c9a04a', sleeve: 'short', sleeveCol: '#c9a04a', bottom: 'saree', pants: '#5a6a8a', border: '#c9a04a' },
  malik: { skin: '#d8a27a', skinsh: '#bd8660', hair: 'bald', hairCol: '#3a3030', facial: 'moustache', beardCol: '#2a2424', faceW: 1.1, top: 'panjabi', topCol: '#f4e8c8', sleeve: 'long', bottom: 'trousers', pants: '#f4e8c8', shoes: 'sandal' },
  son1:  { skin: '#b98258', skinsh: '#9c6a46', hair: 'part', facial: 'none', faceW: 0.94, nose: 'small', top: 'shirt', topCol: '#5a7aa8', sleeve: 'long', bottom: 'trousers', pants: '#3a3a44', shoes: '#1f1a18' },
  son2:  { skin: '#93603e', skinsh: '#7a4e32', hair: 'short', facial: 'none', faceW: 0.98, top: 'shirt', topCol: '#c9a04a', sleeve: 'short', bottom: 'trousers', pants: '#4a5a3a', shoes: '#1f1a18' },
  ma1:   { skin: '#c48c62', skinsh: '#a8744e', hair: 'bun', faceW: 0.92, nose: 'small', brow: 6, top: 'saree', topCol: '#a8456a', blouse: '#e6c86a', sleeve: 'short', sleeveCol: '#e6c86a', bottom: 'saree', pants: '#a8456a', border: '#e6c86a' },
  ma2:   { skin: '#9c6a46', skinsh: '#835838', hair: 'long', faceW: 0.9, nose: 'small', brow: 6, top: 'kameez', topCol: '#3f6a8a', orna: '#e6c86a', trim: '#e6c86a', sleeve: 'long', bottom: 'trousers', pants: '#e6dcc0', shoes: 'sandal' },
  doctor:{ skin: '#c8926a', skinsh: '#ab7650', hair: 'short', facial: 'moustache', faceW: 0.96, top: 'shirt', topCol: '#f4f4f0', sleeve: 'long', steth: true, bottom: 'trousers', pants: '#5a5a66', shoes: '#1f1a18' },
  tanti:   { skin: '#9c6a46', skinsh: '#835838', hair: 'short', hairCol: '#3a3030', facial: 'beard', beardCol: '#6a625c', faceW: 0.98, top: 'genji', topCol: '#f4ecd8', sleeve: 'none', bottom: 'lungi', pants: '#5a7a9a', gamcha: true },
  spinner: { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'bun', faceW: 0.9, nose: 'small', brow: 6, top: 'saree', topCol: '#f2e6cc', blouse: '#b5533c', sleeve: 'short', sleeveCol: '#b5533c', bottom: 'saree', pants: '#f2e6cc', border: '#b5533c' },
  lady:    { skin: '#e8c4a8', skinsh: '#d0a88a', hair: 'long', hairCol: '#8a5a32', faceW: 0.9, nose: 'small', brow: 5, top: 'saree', topCol: '#fbf8f0', blouse: '#fbf8f0', sleeve: 'short', sleeveCol: '#fbf8f0', bottom: 'saree', pants: '#fbf8f0', border: '#c9a04a' },
  noble:   { skin: '#e8c4a8', skinsh: '#d0a88a', hair: 'part', hairCol: '#d8d0c0', facial: 'none', faceW: 0.95, top: 'waistcoat', topCol: '#3f5a8a', sleeveCol: '#fbf8f0', bottom: 'trousers', pants: '#fbf8f0', shoes: '#1f1a18' },
  company: { skin: '#e6bf9f', skinsh: '#c99f80', hair: 'hat', hairCol: '#7a5a3a', facial: 'moustache', beardCol: '#7a5a3a', faceW: 0.96, top: 'waistcoat', topCol: '#9a3a2e', sleeveCol: '#f6f1e4', bottom: 'trousers', pants: '#e6dcc0', shoes: '#3a2a1e' },
  kidt:    { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'short', facial: 'none', faceW: 1.25, faceH: 1.25, nose: 'small', top: 'genji', topCol: '#e6c86a', sleeve: 'none', bottom: 'lungi', pants: '#6a8a5a' },
  weaverNow: { skin: '#9c6a46', skinsh: '#835838', hair: 'long', faceW: 0.9, nose: 'small', brow: 6, top: 'kameez', topCol: '#2f8a7a', orna: '#e6c86a', trim: '#e6c86a', sleeve: 'long', bottom: 'trousers', pants: '#e6dcc0', shoes: 'sandal' },
  seller: { skin: '#9c6a46', skinsh: '#835838', hair: 'short', facial: 'moustache', faceW: 0.97, top: 'genji', topCol: '#d9b25a', sleeve: 'none', bottom: 'lungi', pants: '#3f5a7a', gamcha: true },
  youth:  { skin: '#c48c62', skinsh: '#a8744e', hair: 'part', facial: 'none', faceW: 0.92, nose: 'small', top: 'shirt', topCol: '#c0392b', sleeve: 'short', bottom: 'trousers', pants: '#37465a', shoes: '#1f1a18' },
  agent2: { skin: '#96623f', skinsh: '#7d5033', hair: 'short', facial: 'none', faceW: 0.95, nose: 'small', top: 'shirt', topCol: '#d9cfb4', bottom: 'dhoti', pants: '#f1ead8' },
};

// ---- Ferar Ticket cast ----
Object.assign(CAST, {
  shawon:    { skin: '#a8744e', skinsh: '#8f5f3e', hair: 'part', hairCol: '#1b1512', facial: 'none', faceW: 0.94, nose: 'small', top: 'shirt', topCol: '#4f7ab0', sleeve: 'long', cuff: '#3f6a9a', bottom: 'trousers', pants: '#3a3f4a', shoes: '#2a2220' },
  shawonOld: { skin: '#93603e', skinsh: '#7a4e32', hair: 'part', hairCol: '#1b1512', facial: 'beard', beardCol: '#231c18', faceW: 0.9, nose: 'small', top: 'shirt', topCol: '#7a8494', sleeve: 'long', bottom: 'trousers', pants: '#3a3a3e', shoes: '#2a2220' },
  mitu:      { skin: '#b07a52', skinsh: '#946240', hair: 'long', hairCol: '#16110f', facial: 'none', faceW: 0.88, nose: 'small', brow: 6, top: 'kameez', topCol: '#e8b83a', orna: '#3f8a5a', trim: '#fff3c8', sleeve: 'short', sleeveCol: '#e8b83a', bottom: 'trousers', pants: '#3f8a5a', shoes: 'sandal' },
  ma:        { noDot: true, skin: '#a8744e', skinsh: '#8f5f3e', hair: 'bun', hairCol: '#8a8580', faceW: 0.92, nose: 'small', brow: 6, top: 'saree', topCol: '#f2eee4', blouse: '#c9c4b6', sleeve: 'short', sleeveCol: '#c9c4b6', bottom: 'saree', pants: '#f2eee4', border: '#4f6a9a' },
  hashem:    { skin: '#b9825a', skinsh: '#9c6a46', hair: 'part', hairCol: '#5a5450', facial: 'moustache', beardCol: '#4a4440', faceW: 1.0, top: 'panjabi', topCol: '#a8a49c', sleeve: 'long', bottom: 'trousers', pants: '#e6e0d0', shoes: 'sandal' },
  majnu:     { skin: '#9c6a46', skinsh: '#835838', hair: 'short', hairCol: '#16110f', facial: 'moustache', beardCol: '#16110f', faceW: 1.04, top: 'panjabi', topCol: '#faf8f2', sleeve: 'long', bottom: 'trousers', pants: '#faf8f2', shoes: '#3a2a1e' },
  shawonT:   { skin:'#9c6a46', skinsh:'#835838', hair:'part', hairCol:'#1b1512', facial:'chin', beardCol:'#2a201a', faceW:0.92, nose:'small', top:'shirt', topCol:'#8a8478', sleeve:'long', bottom:'trousers', pants:'#4a4640', shoes:'#2a2220' },
  dalalman:  { skin:'#8f5b3a', skinsh:'#774a2e', hair:'hat', hairCol:'#2a2a30', facial:'moustache', beardCol:'#16110f', faceW:1.06, top:'shirt', topCol:'#3a3a42', sleeve:'short', bottom:'trousers', pants:'#5a4a3a', shoes:'#2a2220' },
  bhai:      { skin:'#a9714b', skinsh:'#8f5b3a', hair:'short', hairCol:'#3a3430', facial:'beard', beardCol:'#4a4440', faceW:1.0, top:'shirt', topCol:'#5a7a6a', sleeve:'short', bottom:'trousers', pants:'#4a4a52', shoes:'sandal' },
  guard:     { skin:'#b9825a', skinsh:'#9c6a46', hair:'hat', hairCol:'#1f2a44', faceW:1.0, top:'shirt', topCol:'#2f3f66', sleeve:'short', bottom:'trousers', pants:'#1f2a44', shoes:'#111' },
  rashed:    { skin:'#a8744e', skinsh:'#8f5f3e', hair:'part', hairCol:'#1b1512', facial:'none', faceW:0.96, top:'panjabi', topCol:'#cfe0c8', sleeve:'long', bottom:'trousers', pants:'#e6e0d0', shoes:'sandal' },
  mituH:     { noDot: true, skin:'#b07a52', skinsh:'#946240', hair:'long', hairCol:'#16110f', facial:'none', faceW:0.88, nose:'small', brow:6, top:'saree', topCol:'#f2c21a', blouse:'#3f8a5a', sleeve:'short', sleeveCol:'#3f8a5a', bottom:'saree', pants:'#f2c21a', border:'#d8432a' },
  mituS:     { noDot: true, skin:'#b07a52', skinsh:'#946240', hair:'bun', hairCol:'#16110f', facial:'none', faceW:0.88, nose:'small', brow:6, top:'saree', topCol:'#f2ece0', blouse:'#c0392b', sleeve:'short', sleeveCol:'#c0392b', bottom:'saree', pants:'#f2ece0', border:'#c0392b' },
  maOld:     { noDot: true, skin:'#a8744e', skinsh:'#8f5f3e', hair:'bun', hairCol:'#dcd8d0', faceW:0.92, nose:'small', brow:6, top:'saree', topCol:'#f2eee4', blouse:'#c9c4b6', sleeve:'short', sleeveCol:'#c9c4b6', bottom:'saree', pants:'#f2eee4', border:'#4f6a9a' },
  kid:       { skin:'#a8744e', skinsh:'#8f5f3e', hair:'short', facial:'none', faceW:1.25, faceH:1.25, nose:'small', top:'shirt', topCol:'#e8b83a', sleeve:'short', bottom:'trousers', pants:'#4a5a8a', shoes:'sandal' },
  w1:        { skin:'#8f5b3a', skinsh:'#774a2e', hair:'short', faceW:0.95, top:'genji', topCol:'#e8e2d0', sleeve:'none', bottom:'lungi', pants:'#4f6a7a' },
  w2:        { skin:'#a9714b', skinsh:'#8f5b3a', hair:'part', facial:'moustache', faceW:0.92, top:'shirt', topCol:'#a85a3a', sleeve:'short', bottom:'trousers', pants:'#3a3a40' },
  ex1:       { skin: '#b98258', skinsh: '#9c6a46', hair: 'short', faceW: 0.95, top: 'shirt', topCol: '#c9a04a', sleeve: 'short', bottom: 'trousers', pants: '#4a4a52' },
  ex2:       { skin: '#9c6a46', skinsh: '#835838', hair: 'bun', faceW: 0.9, nose: 'small', brow: 6, top: 'saree', topCol: '#a8456a', blouse: '#e6c86a', sleeve: 'short', sleeveCol: '#e6c86a', bottom: 'saree', pants: '#a8456a', border: '#e6c86a' },
});

// ---- brighter character pass (Bhanga Dim look): clothes clearly lighter, skin a little lighter; relative tones kept ----
const _mix = (hex, a) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = v => Math.round(v + (255 - v) * a).toString(16).padStart(2, '0'); return '#' + f(r) + f(g) + f(b); };
const _CLOTH = ['topCol', 'pants', 'sleeveCol', 'blouse', 'orna', 'shirt', 'cuff', 'border', 'check', 'trim', 'tie'];
for (const [k, c] of Object.entries(CAST)) {
  if (k !== 'host') for (const f of _CLOTH) if (typeof c[f] === 'string' && c[f][0] === '#') c[f] = _mix(c[f], 0.28);
  for (const f of ['skin', 'skinsh']) if (c[f]) c[f] = _mix(c[f], k === 'host' ? 0.06 : 0.14);
}
