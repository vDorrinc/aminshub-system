// node render.mjs -> cover_bg.jpg (three.js comes from ~/lemo-opuscar)
import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url));
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0];
  const f = u.startsWith('/node_modules/') ? path.join(os.homedir(), 'lemo-opuscar', u) : u === '/font.ttf' ? path.join(here, '../../../fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf') : path.join(here, 'scene.html');
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.ttf') ? 'font/ttf' : 'text/html'); fs.createReadStream(f).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const b = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('ERR', e.message));
try { await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.done', null, { timeout: 40000 }); await p.screenshot({ path: path.join(here, 'cover_bg.jpg'), type: 'jpeg', quality: 93 }); console.log('bg ok'); } finally { await b.close(); srv.close(); }
