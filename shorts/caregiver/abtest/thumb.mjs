import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs';
const b64 = p => fs.readFileSync(p).toString('base64');
const R = 'C:/Meftahul Amin/';
const font = `data:font/ttf;base64,${b64(R + 'fonts/LiAdorNoirrit/Li Ador Noirrit Bold.ttf')}`;
const host = `data:image/png;base64,${b64(R + 'shorts/host-character/dhaka-host/host_talk.png')}`;
const uk = `<svg viewBox="0 0 60 30" width="380" height="190"><clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#s)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>`;
const jp = `<svg viewBox="0 0 90 60" width="300" height="200"><rect width="90" height="60" fill="#fff"/><circle cx="45" cy="30" r="18" fill="#BC002D"/></svg>`;
const html = `<html><head><style>
@font-face{font-family:Ador;src:url(${font})}
*{margin:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Ador;background:linear-gradient(90deg,#e1121b 50%,#10a53a 50%)}
.flag{position:absolute;top:150px;box-shadow:0 12px 30px rgba(0,0,0,.45);line-height:0}
.uk{left:30px}.jp{right:30px}
.mark{position:absolute;font-family:"Segoe UI Symbol",Arial;font-weight:900;font-size:230px;line-height:1;-webkit-text-stroke:10px #000;paint-order:stroke fill}
.mk{position:absolute}.x{left:110px;top:375px}.ok{right:110px;top:370px}
.t{position:absolute;left:0;right:0;text-align:center;-webkit-text-stroke:8px #000;paint-order:stroke fill;text-shadow:0 8px 0 #000}
.top{top:-6px;font-size:150px;color:#FFE600}
.bot{bottom:-14px;font-size:140px;color:#fff}
.tag{position:absolute;left:50%;top:182px;transform:translateX(-50%) rotate(-2deg);background:#072016;color:#E7C037;font-size:44px;padding:8px 26px 0;border-radius:12px;border:4px solid #E7C037;z-index:3}
.host{position:absolute;left:50%;bottom:118px;transform:translateX(-50%);height:420px}
</style></head><body>
<div class="flag uk">${uk}</div><div class="flag jp">${jp}</div>
<svg class="mk x" viewBox="0 0 100 100" width="220" height="220"><path d="M18 18 L82 82 M82 18 L18 82" stroke="#000" stroke-width="30" stroke-linecap="round"/><path d="M18 18 L82 82 M82 18 L18 82" stroke="#ff2a2a" stroke-width="18" stroke-linecap="round"/></svg><svg class="mk ok" viewBox="0 0 100 100" width="230" height="230"><path d="M14 55 L40 80 L88 20" fill="none" stroke="#000" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 55 L40 80 L88 20" fill="none" stroke="#2ee05a" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>
<img class="host" src="${host}">
<div class="tag">কেয়ারগিভার ভিসা</div>
<div class="t top">UK বন্ধ!</div><div class="t bot">জাপান খোলা!</div>
</body></html>`;
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: R + 'shorts/caregiver/abtest/thumb-C-host.jpg', type: 'jpeg', quality: 90 });
await br.close(); console.log('ok');
