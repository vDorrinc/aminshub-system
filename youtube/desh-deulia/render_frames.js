const fs = require('fs');
const path = require('path');
process.env.NODE_PATH = 'C:\\Meftahul Amin\\shorts\\nz\\node_modules';
require('module').Module._initPaths();
const { chromium } = require('playwright');

const root = __dirname;
const meta = JSON.parse(fs.readFileSync(path.join(root, 'timeline.json'), 'utf8'));
const font = fs.readFileSync(path.join(root, 'assets', 'HindSiliguri-SemiBold.ttf')).toString('base64');
const logo = fs.readFileSync(path.join(root, 'assets', 'logo.png')).toString('base64');
const frames = path.join(root, 'frames');
const uri = p => 'file:///' + p.replace(/\\/g, '/').replace(/^([A-Za-z]):/, '$1:');

function wrap(text, limit=32) {
  const lines=[]; let line='';
  for (const word of text.split(/\s+/)) {
    const next=(line+' '+word).trim();
    if (line && next.length>limit) { lines.push(line); line=word; }
    else line=next;
  }
  if (line) lines.push(line);
  if (lines.length>2) {
    const words=text.split(/\s+/), mid=Math.ceil(words.length/2);
    return [words.slice(0,mid).join(' '),words.slice(mid).join(' ')];
  }
  return lines;
}

(async()=>{
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  const html=`<!doctype html><meta charset="utf-8"><style>
  @font-face{font-family:HindBangla;src:url(data:font/ttf;base64,${font}) format('truetype');font-weight:600}
  *{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#061410;color:#fff;font-family:HindBangla,sans-serif}
  #bg{position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,14,16,.08),rgba(1,9,11,.22) 56%,rgba(0,8,7,.48))}
  #logo{position:absolute;left:66px;top:48px;width:124px;height:124px;border-radius:50%;border:5px solid #fff;background:#041610;object-fit:cover;box-shadow:0 4px 18px #0008}
  #tag{position:absolute;right:64px;top:58px;max-width:480px;padding:13px 28px 9px;border-radius:24px;background:rgba(3,25,21,.88);border:4px solid #e8c337;color:#fff2b7;font-size:34px;line-height:1.2;text-shadow:0 2px 3px #000}
  #panel{position:absolute;left:130px;right:130px;bottom:68px;height:278px;border-radius:28px;background:rgba(0,13,10,.76);box-shadow:0 8px 24px #0005}
  #edge{position:absolute;left:130px;bottom:68px;width:20px;height:278px;border-radius:9px;background:#e8c337}
  #caption{position:absolute;left:190px;right:190px;bottom:118px;height:172px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;font-size:58px;line-height:1.28;font-weight:600;text-shadow:0 3px 3px #000,-2px 0 2px #000,2px 0 2px #000;white-space:nowrap}
  .line2{color:#fff08a}
  #barbg{position:absolute;left:0;right:0;bottom:0;height:12px;background:#ffffff28}#bar{height:12px;background:#e8c337;width:0}
  </style><img id="bg"><div class="shade"></div><img id="logo" src="data:image/png;base64,${logo}"><div id="tag"></div><div id="panel"></div><div id="edge"></div><div id="caption"></div><div id="barbg"><div id="bar"></div></div>`;
  await page.setContent(html,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  for(let i=0;i<meta.captions.length;i++){
    const lines=wrap(meta.captions[i]);
    await page.evaluate(({i,lines,heading,pct,src})=>{
      document.querySelector('#bg').src=src;
      document.querySelector('#tag').textContent=heading;
      document.querySelector('#caption').innerHTML=lines.map((x,n)=>`<div class="line${n+1}">${x.replaceAll('&','&amp;').replaceAll('<','&lt;')}</div>`).join('');
      document.querySelector('#bar').style.width=pct+'%';
    },{i,lines,heading:meta.headings[i],pct:(i+1)/meta.captions.length*100,src:uri(path.join(frames,`${String(i).padStart(3,'0')}.png`))});
    await page.evaluate(()=>document.querySelector('#bg').decode());
    await page.evaluate(()=>new Promise(requestAnimationFrame));
    await page.screenshot({path:path.join(frames,`${String(i).padStart(3,'0')}.png`)});
  }
  await browser.close();
  const concat=path.join(root,'timeline.txt'); let list='';
  for(let i=0;i<meta.durations.length;i++) list+=`file '${path.join(frames,`${String(i).padStart(3,'0')}.png`).replace(/\\/g,'/')}'\nduration ${meta.durations[i].toFixed(6)}\n`;
  list+=`file '${path.join(frames,`${String(meta.durations.length-1).padStart(3,'0')}.png`).replace(/\\/g,'/')}'\n`;
  fs.writeFileSync(concat,list,'utf8');
  const {spawnSync}=require('child_process');
  const output=path.join(root,'Desh-Deulia-Aminshub.mp4');
  const ff=spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',concat,'-i','C:\\Meftahul Amin\\Audio\\Long\\desh deulia.mp3','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','ultrafast','-crf','21','-r','30','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest',output],{encoding:'utf8'});
  if(ff.status!==0) throw new Error(ff.stderr||`ffmpeg exited ${ff.status}`);
  console.log(`Rendered ${output} with ${meta.captions.length} caption cards.`);
})().catch(e=>{console.error(e);process.exit(1)});
