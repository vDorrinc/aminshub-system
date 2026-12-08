import './main.js';
// New thumbnail style (8 Dec 2026): bold text left (white / yellow / red block), pill label, characters right.
const base = window.renderFrame;
const snap = f => { base(f); const k = document.createElement('canvas'); k.width = 1920; k.height = 1080; k.getContext('2d').drawImage(document.getElementById('c'), 0, 0); return k; };
const CFG = { x0: 900, maxW: 860, l1: 'বিদেশে গিয়ে জানলো', l2: 'ভিসাটাই মিথ্যা!', l3: 'আজ আমার গায়ে হলুদ…', pill: 'ফেরার টিকিট • পর্ব ২', panels: [{ f: 6890, cx: 440, top: 120, z: 1.15 }, { f: 6890, cx: 1460, top: 120, z: 1.15 }] };
window.renderFrame = () => {
  const P = CFG.panels.map(p => ({ ...p, img: snap(p.f) }));
  const c = document.getElementById('c'), x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.globalAlpha = 1;
  x.fillStyle = '#140e0c'; x.fillRect(0, 0, 1920, 1080);
  // background for the text side: first panel's frame, blurred and dark
  x.save(); x.filter = 'blur(18px) brightness(0.55)'; x.drawImage(P[0].img, -60, -60, 2040, 1200); x.restore();
  const X0 = CFG.x0, W = (1920 - X0) / P.length;
  P.forEach((p, i) => {
    const sw = W / p.z, sh = 1080 / p.z;
    x.save(); x.beginPath(); x.rect(X0 + i * W, 0, W, 1080); x.clip();
    x.filter = 'brightness(1.06) saturate(1.18)';
    x.drawImage(p.img, p.cx - sw / 2, p.top, sw, sh, X0 + i * W, 0, W, 1080); x.restore();
    if (i) { x.fillStyle = '#140e0c'; x.fillRect(X0 + i * W - 5, 0, 10, 1080); }
  });
  const lg = x.createLinearGradient(X0 - 260, 0, X0 + 120, 0); lg.addColorStop(0, 'rgba(20,14,12,1)'); lg.addColorStop(1, 'rgba(20,14,12,0)');
  x.fillStyle = 'rgba(20,14,12,.55)'; x.fillRect(0, 0, X0 - 260, 1080); x.fillStyle = lg; x.fillRect(X0 - 260, 0, 380, 1080);
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const F = (s, max, size) => { do { x.font = `bold ${size}px Ador, "Nirmala UI"`; if (x.measureText(s).width <= max) break; size -= 4; } while (size > 40); return size; };
  const T = (s, X, Y, size, fill, lw) => { x.font = `bold ${size}px Ador, "Nirmala UI"`; if (lw) { x.strokeStyle = '#120c0a'; x.lineWidth = lw; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y); };
  const MAX = CFG.maxW, L = 64;
  const s1 = F(CFG.l1, MAX, 132), s2 = F(CFG.l2, MAX, 150), s3 = F(CFG.l3, MAX - 70, 122);
  T(CFG.l1, L, 250, s1, '#ffffff', 22);
  T(CFG.l2, L, 250 + s1 / 2 + s2 / 2 + 40, s2, '#ffe066', 22);
  const y3 = 250 + s1 / 2 + s2 + 40 + 60;
  x.font = `bold ${s3}px Ador, "Nirmala UI"`; const w3 = x.measureText(CFG.l3).width + 70;
  x.fillStyle = '#d62f2a'; x.strokeStyle = '#120c0a'; x.lineWidth = 8; x.beginPath(); x.roundRect(L - 16, y3, w3, s3 + 58, 18); x.fill(); x.stroke();
  T(CFG.l3, L + 19, y3 + (s3 + 58) / 2 + 4, s3, '#ffffff', 0);
  x.font = `bold 56px Ador, "Nirmala UI"`; const pw = x.measureText(CFG.pill).width + 70;
  x.fillStyle = '#d62f2a'; x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.roundRect(L - 4, 880, pw, 98, 49); x.fill(); x.stroke();
  T(CFG.pill, L + 31, 931, 56, '#ffffff', 0);
};
