import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs';
const b64 = p => fs.readFileSync(p).toString('base64');
const R = 'C:/Meftahul Amin/';
const font = `data:font/ttf;base64,${b64(R + 'fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf')}`;
const bg = `data:image/jpeg;base64,${b64(R + 'shorts/europe-permit/work/thumb_bg.jpg')}`;
const host = `data:image/png;base64,${b64(R + 'shorts/host-character/dhaka-host/host_calm.png')}`;
const html = `<html><head><style>
@font-face{font-family:Ador;src:url(${font})}
*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Ador;background:#000}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.6) saturate(1.1) blur(2px)}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.2),rgba(0,0,0,.75) 55%)}
.urls{position:absolute;left:40px;top:170px;width:460px}
.u{background:#fff;border-radius:16px;padding:18px 22px;margin-bottom:26px;font:700 30px "Segoe UI",Arial;color:#111;display:flex;align-items:center;gap:14px;box-shadow:0 14px 30px rgba(0,0,0,.5)}
.u .m{margin-left:auto;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:44px}
.ok{border:6px solid #22a35a;transform:rotate(-3deg)} .ok .m{background:#22a35a}
.bad{border:6px solid #e0302a;transform:rotate(2deg)} .bad .m{background:#e0302a}
.head{position:absolute;right:40px;top:40px;width:760px;text-align:right;font-size:104px;line-height:1.12;color:#fff;-webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000,0 10px 30px rgba(0,0,0,.8)}
y{color:#FFD21F} .bn{font-family:Ador;font-size:36px}
.band{position:absolute;right:40px;top:330px;transform:rotate(-2deg);font-size:58px;color:#fff;padding:14px 40px 4px;background:linear-gradient(180deg,#e0262f,#a3121a);clip-path:polygon(2% 8%,98% 0,100% 48%,97% 100%,3% 94%,0 50%)}
.host{position:absolute;right:30px;bottom:-20px;height:330px}
.stamp{position:absolute;left:40px;top:480px;font-size:46px;color:#072016;border-radius:16px;padding:14px 30px 4px;background:#E7C037;box-shadow:0 12px 30px rgba(0,0,0,.5)}
</style></head><body><img class="bg" src="${bg}"><div class="sh"></div>
<div class="urls"><div class="u ok"><span class="bn">নিয়োগকর্তার আবেদন</span><span class="m">✓</span></div><div class="u bad"><span class="bn">"ঢাকায় বসে পারমিট"</span><span class="m">✗</span></div></div>
<div class="stamp">ইতালি • রোমানিয়া • ক্রোয়েশিয়া • পোল্যান্ড</div>
<div class="head">ইউরোপ পারমিট<br>আসল নাকি <y>ফাঁদ?</y></div><div class="band">দালালের ৫ লক্ষণ</div>
<img class="host" src="${host}"></body></html>`;
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: R + 'shorts/europe-permit/thumbnail.jpg', type: 'jpeg', quality: 90 });
await br.close(); console.log('ok');
