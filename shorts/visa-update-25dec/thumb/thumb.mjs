import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs';
const b64 = p => fs.readFileSync(p).toString('base64');
const R = 'C:/Meftahul Amin/';
const font = `data:font/ttf;base64,${b64(R + 'fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf')}`;
const bg = `data:image/jpeg;base64,${b64(R + 'shorts/visa-update-25dec/thumb/bg.jpg')}`;
const logo = `data:image/png;base64,${b64(R + 'shorts/nz/assets/logo_round.png')}`;
// Rules: revival-plan-30-days-2026-12-19.md "Thumbnails" — real worker large, bright, 3–4 words + one sourced number, logo, bottom-right empty.
// Number: 11.3 lakh Bangladeshis went abroad for work in 2025 (minister in parliament, Financial Express).
const html = `<html><head><style>
@font-face{font-family:Ador;src:url(${font})}
*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Ador}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,32,22,.95) 0%,rgba(7,32,22,.8) 45%,rgba(7,32,22,0) 66%)}
.logo{position:absolute;left:34px;top:30px;width:92px;height:92px;border-radius:50%;box-shadow:0 0 0 4px #fff,0 6px 16px rgba(0,0,0,.4)}
.head{position:absolute;left:40px;top:140px;width:700px;font-size:112px;line-height:1.08;color:#fff;-webkit-text-stroke:4px #000;paint-order:stroke fill;text-shadow:0 8px 0 #000}
y{color:#FFD21F}
.num{position:absolute;left:40px;top:470px;background:#E7C037;color:#072016;border-radius:18px;padding:14px 26px 2px;font-size:54px;box-shadow:0 10px 24px rgba(0,0,0,.45)}
.cty{position:absolute;left:40px;top:560px;background:#FA5442;color:#fff;border-radius:14px;padding:10px 22px 0;font-size:38px}
.src{position:absolute;left:46px;top:640px;font-size:24px;color:#fff;opacity:.85}
</style></head><body><img class="bg" src="${bg}"><div class="sh"></div>
<img class="logo" src="${logo}">
<div class="head">ভিসা থাকলেও<br><y>আটকাবে?</y></div>
<div class="num">১২ দেশে আগে অনুমতি</div><div class="cty">রাশিয়া · জাপান · ভিয়েতনাম +৯</div>
<div class="src">সূত্র: মন্ত্রণালয়ের চিঠি, ৪ নভেম্বর ২০২৬</div>
</body></html>`;
const br = await chromium.launch({ executablePath: 'C:/Users/hp/.cache/hyperframes/chrome/chrome-headless-shell/win64-158.0.8127.107/chrome-headless-shell-win64/chrome-headless-shell.exe' });
const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: R + 'shorts/visa-update-25dec/thumbnail.jpg', type: 'jpeg', quality: 90 });
await br.close(); console.log('ok');
