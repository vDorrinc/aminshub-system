import './main.js';
const base = window.renderFrame;
const snap = f => { base(f); const k = document.createElement('canvas'); k.width = 1920; k.height = 1080; k.getContext('2d').drawImage(document.getElementById('c'), 0, 0); return k; };
window.renderFrame = () => {
  const A = snap(+(new URLSearchParams(location.search).get('a') || 680)), B = snap(900);
  const c = document.getElementById('c'), x = c.getContext('2d');
  x.fillStyle = '#1a1214'; x.fillRect(0, 0, 1920, 1080);
  // right: glowing radio
  x.drawImage(B, 380, 140, 900, 840, 960, 160, 1000, 933);
  // left: Shawon close-up, diagonal edge
  x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(1180, 0); x.lineTo(980, 1080); x.lineTo(0, 1080); x.closePath(); x.clip();
  x.drawImage(A, 520, 0, 1180, 1080, -40, 0, 1180, 1080); x.restore();
  x.strokeStyle = '#ffe6b0'; x.lineWidth = 14; x.beginPath(); x.moveTo(1180, 0); x.lineTo(980, 1080); x.stroke();
  const vg = x.createLinearGradient(0, 600, 0, 1080); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,6,.65)'); x.fillStyle = vg; x.fillRect(0, 540, 1920, 540);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const T = (s, X, Y, size, fill, st = '#1a1214', lw = 16) => { x.font = `bold ${size}px Ador, "Nirmala UI"`; x.lineJoin = 'round'; x.strokeStyle = st; x.lineWidth = lw; x.strokeText(s, X, Y); x.fillStyle = fill; x.fillText(s, X, Y); };
  T('ফেরার টিকিট', 1440, 150, 150, '#ffe6b0', '#1a1214', 22);
  x.fillStyle = '#c0392b'; x.beginPath(); x.roundRect(1580, 930, 280, 92, 46); x.fill(); T('পর্ব ১', 1720, 978, 64, '#fff6e6', '#c0392b', 0);
  T('রেডিওর ভেতরে চিঠি…', 560, 960, 110, '#ffffff', '#1a1214', 20);
};
