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
function bazaarBG(f) {
  g.fillStyle = grad(0, 0, 0, 1300, ['#f6d8a8', '#fbe8c8', '#fff4e0']); g.fillRect(-300, -300, 1700, 2600);
  for (let i = 0; i < 4; i++) { const x = -60 + i * 300; box(x, 820, 260, 560, ['#e8c89a', '#d8b088', '#ecd2a6', '#d8b896'][i], 5); P(g, `M${x - 20},820 L${x + 280},820 L${x + 250},740 L${x + 10},740 Z`, ['#c0503a', '#2f8a5a', '#d8a04a', '#3a6a9a'][i], 5); }
  g.fillStyle = '#d8c49a'; g.fillRect(-300, 1380, 1700, 900); P(g, 'M-300,1380 L1400,1380', null, 6);
  for (let i = 0; i < 6; i++) { box(80 + i * 160, 1300, 120, 80, '#c9a77a', 4); for (let k = 0; k < 4; k++) circ(g, 100 + i * 160 + k * 26, 1296, 14, ['#e04a3a', '#f2b03a', '#6f9a52', '#c86aa0'][(i + k) % 4], 2); }
}

