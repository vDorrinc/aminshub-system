import { OL, clamp, lerp, es, mix2, P, circ, drawPerson, CAST } from './rig.js';
import { SP } from './sp.js';
const W = 1920, H = 1080;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const GREEN = location.hash === '#green';
const talk = f => SP.some(([a, b]) => f >= a && f <= b) ? 0.2 + 0.8 * Math.abs(Math.sin(f * 1.05)) * (0.65 + 0.35 * Math.sin(f * 0.37 + 1)) : 0;
const blink = f => { const k = f % 97; return k < 2 ? 1 : k < 4 ? 0.5 : 0; };
function grad(y0, y1, cols) { const gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; }
function box(x, y, w, h, fill, lw = 5) { P(g, `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, fill, lw); }
function studio(f) {
  g.fillStyle = grad(0, 1080, ['#f6e6cc', '#efd6b0']); g.fillRect(0, 0, W, H);
  g.fillStyle = '#e4c79c'; g.fillRect(0, 760, W, 320);
  // world map frame
  box(120, 120, 760, 440, '#fbf6ea', 8); box(140, 140, 720, 400, '#bfe0ef', 0);
  for (const [cx, cy, rx, ry] of [[300, 260, 90, 70], [330, 420, 50, 80], [520, 250, 70, 60], [560, 400, 60, 90], [700, 280, 110, 70], [760, 450, 50, 35]]) { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0.3, 0, 7); g.fillStyle = '#9fcf7a'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); }
  g.setLineDash([12, 10]); P(g, 'M620,380 C680,300 720,280 780,300', null, 4, '#c0392b'); g.setLineDash([]); circ(g, 620, 380, 10, '#c0392b', 3);
  // window with sky + plane
  box(1000, 110, 380, 440, '#fbf6ea', 8); g.fillStyle = grad(130, 530, ['#8ccbef', '#e6f4fb']); g.fillRect(1018, 128, 344, 404);
  const px = 1018 + ((f * 2.2) % 520) - 80; g.save(); g.beginPath(); g.rect(1018, 128, 344, 404); g.clip(); P(g, `M${px},300 l90,0 l20,-14 l8,0 l-8,22 l-110,6 Z`, '#ffffff', 3); P(g, `M${px + 40},300 l-20,-30 l12,0 l34,30 Z`, '#d8dde4', 3); g.restore();
  P(g, 'M1190,110 L1190,550 M1000,330 L1380,330', null, 8, '#fbf6ea');
  // shelf + globe
  box(1500, 420, 300, 22, '#9a6a3e', 4); circ(g, 1580, 360, 56, '#6fb0d8', 5); P(g, 'M1580,416 L1580,420', null, 6); box(1680, 330, 40, 90, '#c0392b', 4); box(1725, 345, 36, 75, '#2f5a43', 4);
}
function desk() { box(-20, 900, 1960, 200, '#a8744a', 6); box(-20, 900, 1960, 26, '#c08a5a', 0);
  g.save(); g.translate(560, 905); g.rotate(-0.12); box(-60, -70, 120, 82, '#2f5a43', 5); P(g, 'M-20,-50 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0', null, 3, '#e6c86a'); g.restore();
  g.save(); g.translate(760, 905); g.rotate(0.08); box(-90, -12, 180, 14, '#fbf6ea', 3); box(-80, -24, 170, 14, '#f4ecd8', 3); g.restore(); }
function host(f, ex, wave) {
  const hand = wave ? [230, 40 + Math.sin(f * 0.35) * 40] : [200, 300 + Math.sin(f * 0.12) * 20];
  drawPerson(g, CAST.host, { x: GREEN ? 960 : 1340, y: 1230, s: 1.18, shadow: false, bob: Math.sin(f * 0.07) * 3, tilt: Math.sin(f * 0.035) * 0.02, handR: hand, face: { ex, talk: talk(f), blink: blink(f), look: [-4, 0] } });
}
window.renderFrame = function (f) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (GREEN) { g.fillStyle = '#00b140'; g.fillRect(0, 0, W, H); host(f, 'serious', false); return; }
  studio(f);
  if (f < 3000) host(f, 'happy', f < 900);
  else if (f < 7400) host(f, 'serious', false);
  else host(f, 'happy', f > 8120);
  desk();
  const vg = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.16)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
};
window.ready = true;
