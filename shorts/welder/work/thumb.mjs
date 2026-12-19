// Welder thumbnail. Run from PowerShell: node thumb.mjs
import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs';
const R = 'C:/Meftahul Amin/', W = R + 'shorts/welder/';
const d = (p, t) => `data:${t};base64,${fs.readFileSync(p).toString('base64')}`;
const h = `<style>@font-face{font-family:Ador;src:url(${d(R + 'fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf', 'font/ttf')})}*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Ador;background:#000}
.bg{position:absolute;width:1400px;left:0;top:-20px;filter:saturate(1.3) contrast(1.08) brightness(1.25)}
.s{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5),transparent 32%,transparent 60%,rgba(0,0,0,.65))}
.t{position:absolute;-webkit-text-stroke:16px #000;paint-order:stroke fill;text-shadow:0 8px 0 #000;white-space:nowrap;line-height:1.25}
.p{position:absolute;right:44px;width:470px;text-align:center;border:7px solid #fff;border-radius:22px;color:#fff;line-height:1.2;box-shadow:0 14px 30px rgba(0,0,0,.6);white-space:nowrap;padding:14px 0 4px}</style>
<img class="bg" src="${d(W + 'work/thumb_bg.jpg', 'image/jpeg')}"><div class="s"></div>
<div class="p" style="top:215px;background:#0b9a3a;font-size:118px;transform:rotate(-2deg)">৬ লাখ</div>
<div class="p" style="top:395px;background:#d8141c;font-size:96px;transform:rotate(2deg)">৬৩ হাজার</div>
<div class="t" style="top:4px;left:0;right:0;text-align:center;color:#FFE600;font-size:146px">ওয়েল্ডারের বেতন</div>
<div class="t" style="bottom:-20px;left:0;right:0;text-align:center;color:#fff;font-size:136px">কোন দেশে কত?</div>`;
const br = await chromium.launch({ channel: 'msedge' }); const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
await pg.setContent(`<body>${h}</body>`); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
await pg.screenshot({ path: W + 'thumbnail-draft.jpg', type: 'jpeg', quality: 92 }); await br.close(); console.log('ok');
