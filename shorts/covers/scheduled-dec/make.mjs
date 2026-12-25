// node make.mjs [id ...]  -> bg/<id>.jpg (3D) and ../out/cover-<id>.jpg (final 1080x1920). Run from PowerShell.
import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), FONT = path.join(here, '../../../fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf');
const COVERS = [
  { id: 'burger', head: 'পচা বার্গার দিয়ে<br><y>বিজ্ঞাপন কেন?</y>', band: 'বার্গার কিংয়ের সত্যি ঘটনা' },
  { id: 'panam', head: '৫২টা বাড়ি,<br><y>একজনও মানুষ নেই!</y>', band: 'পানাম নগরের রহস্য' },
  { id: 'hudson', head: 'দুটো ইঞ্জিনই বন্ধ!<br><y>বিমান নামল নদীতে</y>', band: '১৫৫ জনের কী হলো?' },
  { id: 'scrolls', head: 'ছাগল খুঁজতে গিয়ে<br><y>২০০০ বছরের পুঁথি!</y>', band: 'মৃত সাগরের গুহায়' },
  { id: 'mine', head: 'মাটির নিচে আটকা<br><y>৩৩ জন, ৬৯ দিন!</y>', band: 'কীভাবে বাঁচলেন?' },
  { id: 'voynich', head: '৬০০ বছরেও কেউ<br><y>পড়তে পারেনি!</y>', band: 'ভয়নিচ পাণ্ডুলিপির রহস্য' },
].filter(c => process.argv.length < 3 || process.argv.includes(c.id));
const css = `@font-face{font-family:Ador;src:url(/font.ttf);font-weight:700}*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Ador;color:#fff;background:#000;position:relative}
.bg{position:absolute;inset:0;width:100%;height:100%;filter:contrast(1.08) saturate(1.15)}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.6) 0%,rgba(0,0,0,.8) 16%,rgba(0,0,0,.72) 34%,rgba(0,0,0,.1) 50%,rgba(0,0,0,0) 80%,rgba(0,0,0,.4) 100%)}
.head{position:absolute;left:30px;right:30px;top:340px;text-align:center;font-weight:700;font-size:132px;line-height:1.18;white-space:nowrap;text-shadow:0 0 2px #000,0 6px 0 #000,0 10px 30px rgba(0,0,0,.9);-webkit-text-stroke:3px #000;paint-order:stroke fill}y{color:#FFD21F}
.band{position:absolute;left:50%;top:705px;transform:translateX(-50%) rotate(-2deg);white-space:nowrap;font-weight:700;font-size:78px;padding:22px 70px 10px;background:linear-gradient(180deg,#e0262f,#a3121a);clip-path:polygon(2% 8%,98% 0,100% 48%,97% 100%,3% 94%,0 50%);text-shadow:0 4px 0 rgba(0,0,0,.45)}`;
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = u.startsWith('/node_modules/') ? path.join(os.homedir(), 'lemo-opuscar', u) : u === '/font.ttf' ? FONT : u.startsWith('/bg/') ? path.join(here, u) : path.join(here, 'scene.html');
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.ttf') ? 'font/ttf' : f.endsWith('.jpg') ? 'image/jpeg' : 'text/html'); fs.createReadStream(f).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r)); const base = `http://127.0.0.1:${srv.address().port}`;
fs.mkdirSync(path.join(here, 'bg'), { recursive: true });
const b = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] });
const one = async c => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', c.id, e.message));
  try { await p.goto(`${base}/?s=${c.id}`); await p.waitForFunction('window.done', null, { timeout: 60000 }); await p.screenshot({ path: path.join(here, 'bg', c.id + '.jpg'), type: 'jpeg', quality: 93 });
    await p.evaluate(h => { document.open(); document.write(h); document.close(); }, `<style>${css}</style><img class="bg" src="/bg/${c.id}.jpg"><div class="shade"></div><div class="head"><span>${c.head}</span></div><div class="band">${c.band}</div>`);
    await p.evaluate(async () => { await document.fonts.load('700 132px Ador'); await document.fonts.ready; await document.querySelector('.bg').decode(); });
    const over = await p.evaluate(() => [...document.querySelectorAll('.head span,.band')].some(e => { const r = e.getBoundingClientRect(); return r.left < 25 || r.right > 1055; }));
    await p.screenshot({ path: path.join(here, '../out', `cover-${c.id}.jpg`), type: 'jpeg', quality: 90 }); console.log(c.id, over ? 'OVERFLOW' : 'ok');
  } catch (e) { console.log('FAIL', c.id, e.message.slice(0, 200)); } finally { await p.close(); } };
try { for (let i = 0; i < COVERS.length; i += 2) await Promise.all(COVERS.slice(i, i + 2).map(one)); } finally { await b.close(); srv.close(); }
