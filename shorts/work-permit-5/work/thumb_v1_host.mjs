import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs';
const b64 = p => fs.readFileSync(p).toString('base64');
const R = 'C:/Meftahul Amin/';
const font = `data:font/ttf;base64,${b64(R + 'fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf')}`;
const bg = `data:image/jpeg;base64,${b64(R + 'shorts/work-permit-5/work/thumb_bg.jpg')}`;
const host = `data:image/png;base64,${b64(R + 'shorts/host-character/dhaka-host/host_calm.png')}`;
const chips = ['জাপান','কোরিয়া','সৌদি','মালয়েশিয়া','ইতালি'];
const html = `<html><head><style>
@font-face{font-family:Ador;src:url(${font})}
*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Ador;background:#000}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.75) saturate(1.1) blur(2px)}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.8),rgba(0,0,0,.35) 70%)}
.big{position:absolute;left:40px;top:10px;font-size:330px;line-height:1;color:#FFD21F;-webkit-text-stroke:6px #000;paint-order:stroke fill;text-shadow:0 10px 0 #000}
.head{position:absolute;left:300px;top:52px;width:700px;font-size:92px;line-height:1.15;color:#fff;-webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000,0 10px 30px rgba(0,0,0,.8)}
y{color:#FFD21F}
.chips{position:absolute;left:40px;top:420px;width:900px;display:flex;flex-wrap:nowrap;gap:12px}
.c{background:#fff;color:#072016;border-radius:14px;padding:10px 18px 0;font-size:40px;border:5px solid #E7C037;box-shadow:0 10px 24px rgba(0,0,0,.5)}
.band{position:absolute;left:40px;top:585px;transform:rotate(-2deg);font-size:60px;color:#fff;padding:14px 40px 4px;background:linear-gradient(180deg,#e0262f,#a3121a);clip-path:polygon(2% 8%,98% 0,100% 48%,97% 100%,3% 94%,0 50%)}
.host{position:absolute;right:20px;bottom:-20px;height:470px}
.yr{position:absolute;right:40px;top:40px;font-size:64px;color:#072016;background:#E7C037;border-radius:16px;padding:10px 26px 0}
</style></head><body><img class="bg" src="${bg}"><div class="sh"></div>
<div class="big">৫</div><div class="head">দেশে বৈধ<br><y>কাজের ভিসা</y></div>
<div class="yr">২০২৭</div>
<div class="chips">${chips.map(c=>`<div class="c">${c}</div>`).join('')}</div>
<div class="band">দালাল চেনার উপায়</div>
<img class="host" src="${host}"></body></html>`;
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: R + 'shorts/work-permit-5/thumbnail.jpg', type: 'jpeg', quality: 90 });
await br.close(); console.log('ok');
