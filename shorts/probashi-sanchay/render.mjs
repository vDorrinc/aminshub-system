// node render.mjs still 0.6 3 ...  -> work/still.jpg sheet | node render.mjs video a b out.mp4 (frame range)
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';
const req=createRequire('C:/Meftahul Amin/cine/cinekit/typeset.mjs');const {chromium}=req('playwright');
const D=import.meta.dirname,[,,mode,...a]=process.argv;fs.mkdirSync(D+'/work',{recursive:true});
const b=await chromium.launch({channel:'msedge'});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
const b64=f=>fs.readFileSync(f).toString('base64');await p.setContent(fs.readFileSync(D+'/index.html','utf8').replace('<script src="scene.js"></script>',''));
await p.evaluate(async([f,l])=>{const ff=new FontFace('Ador',`url(data:font/ttf;base64,${f})`,{weight:700});await ff.load();document.fonts.add(ff);window.logo=new Image();logo.src='data:image/png;base64,'+l;await logo.decode()},[b64('C:/Meftahul Amin/cine/cinekit/LiAdorNoirrit-Bold.ttf'),b64('C:/Meftahul Amin/shorts/nz/assets/logo_round.png')]);
await p.addScriptTag({content:fs.readFileSync(D+'/scene.js','utf8')});
if(mode==='still'){const d=await p.evaluate(ts=>{const n=ts.length,cols=Math.min(6,n),o=document.createElement('canvas');o.width=cols*360;o.height=Math.ceil(n/cols)*640;const x=o.getContext('2d');ts.forEach((t,i)=>{draw(t);x.drawImage(cv,(i%cols)*360,Math.floor(i/cols)*640,356,636)});return o.toDataURL('image/jpeg',.9)},a.map(Number));fs.writeFileSync(D+'/work/still.jpg',Buffer.from(d.split(',')[1],'base64'))}
else{const[s,e,o]=[+a[0],+a[1],a[2]];const f=spawn('ffmpeg',['-v','error','-y','-f','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',D+'/work/'+o]);f.stderr.on('data',x=>console.log(''+x));const t0=Date.now();
 for(let i=s;i<e;i+=5){const n=Math.min(5,e-i);const ds=await p.evaluate(([i,n])=>Array.from({length:n},(_,k)=>{draw((i+k)/30);return cv.toDataURL('image/jpeg',.93).split(',')[1]}),[i,n]);for(const d of ds)if(!f.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await new Promise(r=>f.on('close',r));console.log(o,((Date.now()-t0)/1000).toFixed(0)+'s')}
await b.close();
