// node overlays.mjs specs.json  -> writes PNGs listed in specs [{file, ...spec}]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ channel: 'msedge' });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://localhost:${srv.address().port}/overlay.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
for (const s of specs) { const d = await pg.evaluate(s => window.draw(s), s); fs.mkdirSync(path.dirname(s.file), { recursive: true }); fs.writeFileSync(s.file, Buffer.from(d.split(',')[1], 'base64')); }
console.log('overlays', specs.length); await b.close(); srv.close();
