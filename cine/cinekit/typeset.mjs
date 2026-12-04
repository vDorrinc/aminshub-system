// Bangla-safe typesetter: Edge (Chromium) shapes the text, we export transparent PNG sprites.
// usage: node typeset.mjs jobs.json
// jobs.json: [{id, out, text, font, size, weight, color, ls, italic, shadow, maxw, align, lh, pad}]
// For every job writes  <out>/block.png, <out>/w<N>.png (one per word, block height) and <out>/layout.json
import { chromium } from 'playwright';
import fs from 'fs'; import path from 'path'; import url from 'url';

const here = path.dirname(url.fileURLToPath(import.meta.url));
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const fontUrl = f => 'data:font/ttf;base64,' + fs.readFileSync(path.join(here, f)).toString('base64');
const css = `
@font-face{font-family:'Hind Siliguri';src:url('${fontUrl('HindSiliguri-SemiBold.ttf')}');font-weight:600}
@font-face{font-family:'Baloo Da 2';src:url('${fontUrl('BalooDa2-wght.ttf')}');font-weight:400 800}
@font-face{font-family:'Li Ador Noirrit';src:url('${fontUrl('LiAdorNoirrit-Regular.ttf')}');font-weight:400;unicode-range:U+0980-09FF,U+200C-200D,U+25CC}
@font-face{font-family:'Li Ador Noirrit';src:url('${fontUrl('LiAdorNoirrit-SemiBold.ttf')}');font-weight:600;unicode-range:U+0980-09FF,U+200C-200D,U+25CC}
@font-face{font-family:'Li Ador Noirrit';src:url('${fontUrl('LiAdorNoirrit-Bold.ttf')}');font-weight:700;unicode-range:U+0980-09FF,U+200C-200D,U+25CC}
html,body{margin:0;background:transparent}
#b{display:inline-block;white-space:nowrap;position:absolute;left:0;top:0}
#b.wrap{white-space:normal}
`;
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const pg = await b.newPage({ viewport: { width: 4000, height: 1600 }, deviceScaleFactor: 1 });
await pg.setContent(`<html><head><style>${css}</style></head><body><div id="b"></div></body></html>`);
const fstat = await pg.evaluate(() => Promise.all([...document.fonts].map(f => f.load().then(() => 'ok', () => 'ERR ' + f.family + ' ' + f.weight))));
if (fstat.some(s => s !== 'ok')) console.error('font load problem:', fstat.filter(s => s !== 'ok'));
for (const j of jobs) {
  fs.mkdirSync(j.out, { recursive: true });
  const words = j.text.split(/\s+/).filter(Boolean);
  const lay = await pg.evaluate(([j, words]) => {
    const el = document.getElementById('b');
    const pad = j.pad ?? Math.round(j.size * 0.45);
    el.className = j.maxw ? 'wrap' : '';
    Object.assign(el.style, {
      fontFamily: j.font, fontSize: j.size + 'px', fontWeight: j.weight || 400, color: j.color || '#fff',
      letterSpacing: (j.ls || 0) + 'em', fontStyle: j.italic ? 'italic' : 'normal', textShadow: j.shadow || 'none',
      lineHeight: j.lh || 1.25, padding: pad + 'px', width: j.maxw ? j.maxw + 'px' : 'auto', textAlign: j.align || 'left'
    });
    el.innerHTML = words.map((w, i) => `<span data-i="${i}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ');
    return document.fonts.ready.then(() => {
      const R = el.getBoundingClientRect();
      const ws = [...el.querySelectorAll('span')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; });
      return { W: Math.ceil(R.width), H: Math.ceil(R.height), pad, ws };
    });
  }, [j, words]);
  const el = await pg.$('#b');
  await el.screenshot({ path: path.join(j.out, 'block.png'), omitBackground: true });
  const out = { W: lay.W, H: lay.H, pad: lay.pad, words: [] };
  for (let i = 0; i < words.length; i++) {
    await pg.evaluate(i => document.querySelectorAll('#b span').forEach(s => s.style.visibility = (+s.dataset.i === i ? 'visible' : 'hidden')), i);
    const r = lay.ws[i]; const px = Math.round(lay.pad * 0.8);
    const x0 = Math.max(0, Math.floor(r.x - px)), x1 = Math.min(lay.W, Math.ceil(r.x + r.w + px));
    const y0 = Math.max(0, Math.floor(r.y - lay.pad * 0.9)), y1 = Math.min(lay.H, Math.ceil(r.y + r.h + lay.pad * 0.9));
    await pg.screenshot({ path: path.join(j.out, `w${i}.png`), omitBackground: true, clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } });
    out.words.push({ text: words[i], x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: r.x + r.w / 2, cy: r.y + r.h / 2, file: `w${i}.png` });
  }
  await pg.evaluate(() => document.querySelectorAll('#b span').forEach(s => s.style.visibility = 'visible'));
  fs.writeFileSync(path.join(j.out, 'layout.json'), JSON.stringify(out));
}
await b.close();
console.log(`typeset ${jobs.length} blocks`);
