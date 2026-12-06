import './main.js';
const base = window.renderFrame;
const snap = f => { base(f); const k = document.createElement('canvas'); k.width = 1920; k.height = 1080; k.getContext('2d').drawImage(document.getElementById('c'), 0, 0); return k; };
window.renderFrame = () => {
  const L = snap(4250), R = snap(4400);
  const c = document.getElementById('c'), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1920, 1080);
  // left: Shawon, zoom 1.15 around his face; right: Mitu crying, zoom 1.1
  x.save(); x.beginPath(); x.rect(0, 0, 958, 1080); x.clip(); x.drawImage(L, 160, 110, 840, 940, 0, 0, 958, 1080); x.restore();
  x.save(); x.beginPath(); x.rect(962, 0, 958, 1080); x.clip(); x.drawImage(R, 520, 90, 880, 990, 962, 0, 958, 1080); x.restore();
  x.fillStyle = '#1a1214'; x.fillRect(956, 0, 8, 1080);
  const tg = x.createLinearGradient(0, 0, 0, 300); tg.addColorStop(0, 'rgba(12,8,8,.88)'); tg.addColorStop(1, 'rgba(12,8,8,0)'); x.fillStyle = tg; x.fillRect(0, 0, 1920, 300);
  const bg = x.createLinearGradient(0, 700, 0, 1080); bg.addColorStop(0, 'rgba(12,8,8,0)'); bg.addColorStop(1, 'rgba(12,8,8,.85)'); x.fillStyle = bg; x.fillRect(0, 700, 1920, 380);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const T = (s, X, Y, size, fill, st = '#1a1214', lw = 16) => { x.font = `bold ${size}px Ador, "Nirmala UI"`; x.lineJoin = 'round'; if (lw) { x.strokeStyle = st; x.lineWidth = lw; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y); };
  T('ফেরার টিকিট', 960, 120, 150, '#ffe6b0', '#1a1214', 22);
  x.fillStyle = '#c0392b'; x.beginPath(); x.roundRect(1580, 60, 280, 92, 46); x.fill(); T('পর্ব ৩', 1720, 108, 64, '#fff6e6', '#c0392b', 0);
  T('জীবনের সবচেয়ে কঠিন মিথ্যা…', 960, 975, 112, '#ffffff', '#1a1214', 20);
};
