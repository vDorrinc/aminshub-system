import './main.js';
const base = window.renderFrame;
window.renderFrame = () => {
  base(+(new URLSearchParams(location.search).get('a') || 6890));
  const c = document.getElementById('c'), x = c.getContext('2d');
  const k = document.createElement('canvas'); k.width = 1920; k.height = 1080; k.getContext('2d').drawImage(c, 0, 0);
  x.drawImage(k, 0, 0, 1920, 1080, -96, -108, 2112, 1188); // zoom 1.1 from bottom-centre, drops the in-frame badge
  // cover the small in-frame badge, darken top and bottom for text
  const tg = x.createLinearGradient(0, 0, 0, 300); tg.addColorStop(0, 'rgba(12,8,8,.85)'); tg.addColorStop(1, 'rgba(12,8,8,0)'); x.fillStyle = tg; x.fillRect(0, 0, 1920, 300);
  const bg = x.createLinearGradient(0, 700, 0, 1080); bg.addColorStop(0, 'rgba(12,8,8,0)'); bg.addColorStop(1, 'rgba(12,8,8,.8)'); x.fillStyle = bg; x.fillRect(0, 700, 1920, 380);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const T = (s, X, Y, size, fill, st = '#1a1214', lw = 16) => { x.font = `bold ${size}px Ador, "Nirmala UI"`; x.lineJoin = 'round'; if (lw) { x.strokeStyle = st; x.lineWidth = lw; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y); };
  T('ফেরার টিকিট', 960, 120, 150, '#ffe6b0', '#1a1214', 22);
  x.fillStyle = '#c0392b'; x.beginPath(); x.roundRect(1580, 60, 280, 92, 46); x.fill(); T('পর্ব ২', 1720, 108, 64, '#fff6e6', '#c0392b', 0);
  T('আজ আমার গায়ে হলুদ…', 960, 975, 118, '#ffffff', '#1a1214', 20);
};
