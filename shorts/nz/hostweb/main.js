import { OL, clamp, lerp, es, mix2, P, circ, drawPerson, CAST } from './rig.js';
import { SP } from './sp.js';
const W = 1920, H = 1080;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const blink = f => { const k = f % 97; return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function grad(y0, y1, cols) { const gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function landscape(f, eve) {
  g.fillStyle = grad(0, 760, eve ? ['#f5a27a', '#fbd2a8', '#fff0d8'] : ['#8ccbef', '#d6edf7', '#f4fbfd']); g.fillRect(0, 0, W, H);
  if (eve) { g.globalAlpha = 0.5; circ(g, 560, 520, 120, '#fff2c0', 0); g.globalAlpha = 1; }
  for (let i = 0; i < 6; i++) { const x = ((i * 380 + f * 0.25) % 2400) - 240, y = 150 + (i % 3) * 60; g.globalAlpha = 0.85; for (const [dx, dy, r] of [[0, 0, 50], [55, -20, 60], [115, 0, 48], [60, 18, 55]]) circ(g, x + dx, y + dy, r, '#ffffff', 0); g.globalAlpha = 1; }
  const mts = [[-100, 760, 380, 460, '#7a9cb8'], [260, 760, 560, 360, '#8aa8c0'], [700, 760, 1050, 300, '#7a98b4'], [1150, 760, 1500, 390, '#8eaac2'], [1520, 760, 2050, 340, '#7c9ab6']];
  for (const [x0, by, x1, top, col] of mts) { const mx = (x0 + x1) / 2; P(g, `M${x0},${by} L${mx},${top} L${x1},${by} Z`, col, 5); P(g, `M${mx - (mx - x0) * 0.22},${top + (by - top) * 0.22} L${mx},${top} L${mx + (x1 - mx) * 0.22},${top + (by - top) * 0.22} L${mx + 30},${top + (by - top) * 0.3} L${mx},${top + (by - top) * 0.24} L${mx - 30},${top + (by - top) * 0.3} Z`, '#fbfdff', 4); }
  g.fillStyle = eve ? '#e8b896' : '#9fd0e6'; g.fillRect(0, 760, W, 90); for (let i = 0; i < 14; i++) { const x = (i * 157 + f * 0.6) % W; P(g, `M${x},${790 + (i % 3) * 18} l60,0`, null, 3, 'rgba(255,255,255,.7)'); }
  P(g, `M0,840 C400,800 800,860 1200,830 C1500,810 1700,840 1920,820 L1920,1080 L0,1080 Z`, eve ? '#9cb870' : '#8cc46a', 5);
  for (let i = 0; i < 9; i++) { const x = 120 + i * 105 + (i % 2) * 30, y = 905 + (i % 3) * 30; circ(g, x, y, 22, '#fbfbf6', 3, OL, 15); circ(g, x + 22, y - 6, 9, '#3a3a3a', 0); }
}
function host(f, ex, wave) {
  const hand = wave ? [230, 40 + Math.sin(f * 0.35) * 40] : [200, 300 + Math.sin(f * 0.12) * 20];
  drawPerson(g, CAST.host, { x: 1470, y: 1230, s: 1.18, shadow: false, bob: Math.sin(f * 0.07) * 3, tilt: Math.sin(f * 0.035) * 0.02, handR: hand, face: { ex, talk: talk(f), blink: blink(f), look: [-4, 0] } });
}
window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const eve = f >= 10600;
  landscape(f, eve);
  if (f < 3000) host(f, f < 1420 ? 'happy' : 'happy', f < 1400);
  else if (f < 7000) host(f, 'serious', false);
  else if (f < 10000) host(f, 'serious', false);
  else host(f, 'happy', f > 11450);
  const vg = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
};
window.ready = true;
