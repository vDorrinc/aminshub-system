// v2 thumbnails (18 Dec 2026): real person, huge text. Run from PowerShell: node thumb_v2.mjs
import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs';
const R = 'C:/Meftahul Amin/', S = R + 'shorts/';
const d = (p, t) => `data:${t};base64,${fs.readFileSync(p).toString('base64')}`;
const font = d(R + 'fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf', 'font/ttf');
const man = d(S + 'visa-check/work/thumb_man.png', 'image/png');
const crew = d(S + 'europe-permit/work/thumb_factory.jpg', 'image/jpeg');
const css = `@font-face{font-family:Ador;src:url(${font})}*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Ador}
.t{position:absolute;left:0;right:0;text-align:center;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 8px 0 #000;white-space:nowrap;line-height:1.25}
.y{color:#FFE600}.w{color:#fff}`;
const X = `<svg viewBox="0 0 100 100"><path d="M18 18L82 82M82 18L18 82" stroke="#000" stroke-width="32" stroke-linecap="round"/><path d="M18 18L82 82M82 18L18 82" stroke="#ff2a2a" stroke-width="19" stroke-linecap="round"/></svg>`;
const OK = `<svg viewBox="0 0 110 100"><path d="M18 55L44 80L90 20" fill="none" stroke="#000" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 55L44 80L90 20" fill="none" stroke="#2ee05a" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const card = `<div class="c"><b>VISA</b><i></i><u></u><u></u><u style="width:60%"></u></div>`;
const stars = [...Array(12)].map((_, i) => { const a = i * Math.PI / 6; const cx = 45 + 20 * Math.sin(a), cy = 30 - 20 * Math.cos(a);
  const p = [...Array(10)].map((_, k) => { const r = k % 2 ? 1.35 : 3.5, b = k * Math.PI / 5; return (cx + r * Math.sin(b)).toFixed(2) + ',' + (cy - r * Math.cos(b)).toFixed(2); }).join(' ');
  return `<polygon points="${p}" fill="#FFCC00"/>`; }).join('');
const pages = {
 'visa-check/thumbnail-v2.jpg': `<style>${css}
 body{background:linear-gradient(90deg,#e1121b 50%,#10a53a 50%)}
 .c{width:270px;height:190px;background:#fffdf3;border-radius:14px;border:6px solid #111;padding:14px 18px;box-shadow:0 14px 30px rgba(0,0,0,.4);position:relative}
 .c b{font:900 52px Arial;color:#14315e;display:block;line-height:1}.c i{position:absolute;right:16px;top:70px;width:72px;height:90px;background:#b9c4d4;border-radius:6px}
 .c u{display:block;width:62%;height:13px;background:#9aa7ba;margin-top:15px;border-radius:6px;max-width:140px}
 .l,.r{position:absolute;top:205px}.l{left:55px;transform:rotate(-6deg)}.r{right:55px;transform:rotate(6deg)}
 .m{position:absolute;width:215px;top:330px}.mx{left:85px}.mk{right:75px}
 img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:545px;filter:drop-shadow(0 0 4px #fff) drop-shadow(0 0 3px #fff)}</style>
 <div class="l">${card}</div><div class="r">${card}</div><img src="${man}"><div class="m mx">${X}</div><div class="m mk">${OK}</div>
 <div class="t y" style="top:6px;font-size:146px">ভিসা নকল?</div><div class="t w" style="bottom:-26px;font-size:142px">৫ মিনিটে চেক!</div>`,
 'europe-permit/thumbnail-v2.jpg': `<style>${css}
 .bg{position:absolute;width:2100px;left:-560px;top:-95px;filter:saturate(1.25) contrast(1.06) brightness(1.08)}
 .s{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),transparent 34%,transparent 62%,rgba(0,0,0,.6))}
 .f{position:absolute;left:50px;top:235px;width:330px;border:7px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.55);transform:rotate(-5deg);line-height:0}</style>
 <img class="bg" src="${crew}"><div class="s"></div><div class="f"><svg viewBox="0 0 90 60" width="316"><rect width="90" height="60" fill="#003399"/>${stars}</svg></div>
 <div class="t y" style="top:6px;font-size:150px">ইউরোপে কাজ</div><div class="t w" style="bottom:-26px;font-size:142px">কোন দেশ নিচ্ছে?</div>` };
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
for (const [f, h] of Object.entries(pages)) { await pg.setContent(`<body>${h}</body>`); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300); await pg.screenshot({ path: S + f, type: 'jpeg', quality: 92 }); console.log(f); }
await br.close();
