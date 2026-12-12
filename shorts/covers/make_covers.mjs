// Shorts covers (1080x1920) in the Amin's Hub brand: green #072016, gold #E7C037, logo top-left.
// usage: node make_covers.mjs   -> out/<id>.jpg
import { chromium } from 'file:///C:/Meftahul%20Amin/cine/cinekit/node_modules/playwright/index.mjs';
import fs from 'fs'; import path from 'path'; import url from 'url';

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const b64 = p => fs.readFileSync(p).toString('base64');
const img = p => `data:image/${p.endsWith('.png') ? 'png' : 'jpeg'};base64,${b64(p)}`;
const PH = n => img(path.join(root, 'shorts/caregiver-edit/assets/photos', n + '.jpg'));
const font = f => `data:font/ttf;base64,${b64(path.join(root, 'fonts/LiAdorNoirrit', f))}`;
const LOGO = img(path.join(root, 'shorts/agency-check/hf/assets/logo_round.png'));
const HOST = img(path.join(root, 'shorts/agency-check/hf/assets/host_talk.png'));

const COVERS = [
  { id: 'agency', photo: 'money_hand', pos: '50% 50%', head: 'এজেন্সি আসল<br>নাকি <y>ভুয়া?</y>', band: '৩ ধাপে যাচাই করুন' },
  { id: 'A', photo: 'bigben_fog', pos: '40% 50%', head: 'UK কেয়ারগিভার<br>ভিসা কি <y>বন্ধ?</y>', band: '২০২৫ থেকে নতুন নিয়ম' },
  { id: 'B', photo: 'tokyo_elder', pos: '50% 50%', head: 'জাপানে কেয়ারগিভার<br><y>কোন ৩টা পরীক্ষা?</y>', band: 'SSW ভিসার আসল নিয়ম' },
  { id: 'C', photo: 'diploma', pos: '62% 50%', head: 'কোর্স করলেই কি<br><y>ভিসা নিশ্চিত?</y>', band: 'আসল সত্যিটা জানুন' },
  { id: 'D', photo: 'berlin', pos: '50% 50%', head: 'ইউরোপ কেয়ারগিভার<br><y>ভিসা প্যাকেজ?</y>', band: 'টাকা দেওয়ার আগে ৩ প্রশ্ন' },
  { id: 'E', photo: 'care_wheel', pos: '50% 50%', head: 'কেয়ারগিভার হয়ে<br><y>বিদেশ যাবেন?</y>', band: '৪ ধাপের চেকলিস্ট' },
];

const css = `
@font-face{font-family:Ador;src:url(${font('Li Ador Noirrit Bold.ttf')});font-weight:700}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Ador,sans-serif;color:#fff;background:#000;position:relative}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.15) saturate(1.2) brightness(.92)}
.glow{position:absolute;inset:0;background:radial-gradient(ellipse 620px 520px at 50% 68%,rgba(255,170,40,.38),rgba(255,120,0,.12) 45%,transparent 70%);mix-blend-mode:screen}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.92) 0%,rgba(0,0,0,.78) 24%,rgba(0,0,0,.15) 44%,rgba(0,0,0,0) 60%,rgba(0,0,0,.55) 100%),radial-gradient(ellipse at 50% 60%,transparent 45%,rgba(0,0,0,.55) 100%)}
.head{position:absolute;left:30px;right:30px;top:110px;text-align:center;font-weight:700;font-size:132px;line-height:1.18;
 text-shadow:0 0 2px #000,0 6px 0 #000,0 10px 30px rgba(0,0,0,.9);-webkit-text-stroke:3px #000;paint-order:stroke fill}
y{color:#FFD21F}
.band{position:absolute;left:50%;top:475px;transform:translateX(-50%) rotate(-2deg);white-space:nowrap;font-weight:700;font-size:78px;padding:22px 70px 10px;
 background:linear-gradient(180deg,#e0262f,#a3121a);clip-path:polygon(2% 8%,98% 0,100% 48%,97% 100%,3% 94%,0 50%);text-shadow:0 4px 0 rgba(0,0,0,.45);box-shadow:0 0 0 rgba(0,0,0,0)}
.ray{position:absolute;left:50%;top:560px;width:6px;height:520px;transform:translateX(-50%);background:linear-gradient(180deg,transparent,#ffd76a 40%,#fff6d0 70%,transparent);filter:blur(2px);opacity:.75}
`;
const page = c => `<html><head><style>${css}</style></head><body>
<img class="bg" src="${PH(c.photo)}" style="object-position:${c.pos}"><div class="glow"></div><div class="shade"></div>
<div class="head">${c.head}</div><div class="band">${c.band}</div></body></html>`;

const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
for (const c of COVERS) {
  await pg.setContent(page(c)); await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => [...document.querySelectorAll('.head,.band')].map(e => e.scrollWidth > e.clientWidth + 2 || e.getBoundingClientRect().right > 1080 || e.getBoundingClientRect().left < 0));
  await pg.screenshot({ path: path.join(out, `cover-${c.id}.jpg`), type: 'jpeg', quality: 88 });
  console.log(c.id, over.some(Boolean) ? 'OVERFLOW' : 'ok');
}
await br.close();
