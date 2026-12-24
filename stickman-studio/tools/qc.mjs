// node tools/qc.mjs <slug>  -> checks out/<slug>.mp4 and writes out/<slug>-qc.jpg + out/<slug>-qc.json.
// A video is not done until this passes AND a person has looked at the QC sheet.
import fs from 'fs';
import path from 'path';
import { ROOT, OUT, loadStory, duration, run, allText } from './lib.mjs';

export function qc(story) {
  const mp4 = path.join(OUT, `${story.slug}.mp4`), checks = [], ok = (name, pass, info = '') => checks.push({ name, pass, info });
  if (!fs.existsSync(mp4)) { ok('file exists', false, mp4); return finish(); }
  const pr = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt:format=duration', '-of', 'json', mp4]).stdout);
  const v = pr.streams.find(s => s.codec_type === 'video'), a = pr.streams.find(s => s.codec_type === 'audio');
  const dur = +pr.format.duration, want = duration(story);
  ok('1080 x 1920', v && v.width === 1080 && v.height === 1920, v ? `${v.width}x${v.height}` : 'no video');
  ok('30 fps, h264, yuv420p', v && v.r_frame_rate === '30/1' && v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', v ? `${v.r_frame_rate} ${v.codec_name} ${v.pix_fmt}` : '');
  ok('length 20-45 s and matches story', dur >= 20 && dur <= 45 && Math.abs(dur - want) < .2, `${dur.toFixed(2)} s (story ${want.toFixed(2)} s)`);
  ok('has audio (AAC)', !!a && a.codec_name === 'aac', a ? a.codec_name : 'missing');
  const dec = run('ffmpeg', ['-v', 'error', '-i', mp4, '-f', 'null', '-'], { allowFail: true });
  ok('plays end to end (full decode, no errors)', dec.status === 0 && !dec.stderr.trim(), dec.stderr.trim().slice(0, 200));
  const lo = run('ffmpeg', ['-nostats', '-i', mp4, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { allowFail: true }).stderr;
  const I = +(lo.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop().match(/-?[\d.]+/)[0]), P = +(lo.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop().match(/-?[\d.]+/)[0]);
  ok('loudness -14 LUFS (+-1)', Math.abs(I + 14) <= 1, `${I} LUFS`); ok('true peak <= -1 dBTP', P <= -0.9, `${P} dBTP`);
  const bl = run('ffmpeg', ['-v', 'info', '-i', mp4, '-vf', 'blackdetect=d=0.25:pix_th=0.08', '-an', '-f', 'null', '-'], { allowFail: true }).stderr;
  const blacks = [...bl.matchAll(/black_start:([\d.]+)/g)].map(m => +m[1]);
  ok('no black gaps', !blacks.length, blacks.length ? `black at ${blacks.join(', ')} s` : '');
  ok('no voice-over (audio is code-made music + SFX only)', !story.voice && !story.scenes.some(s => s.voice), story.voice ? 'story has voice' : '');
  // contact sheet: one frame every 1.5 s
  const sheet = path.join(OUT, `${story.slug}-qc.jpg`), n = Math.ceil(dur / 1.5);
  run('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', `fps=1/1.5,scale=270:-1,tile=6x${Math.ceil(n / 6)}:padding=4:color=white`, '-frames:v', '1', sheet]);
  return finish(sheet);
  function finish(sheet) {
    const text = allText(story), report = { slug: story.slug, file: mp4, checks, text, sheet, pass: checks.every(c => c.pass) };
    fs.writeFileSync(path.join(OUT, `${story.slug}-qc.json`), JSON.stringify(report, null, 2));
    console.log('\nQC ' + story.slug);
    for (const c of checks) console.log(`  ${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.info ? '  — ' + c.info : ''}`);
    console.log('\n  On-screen text (check spelling):'); for (const [s, k, tx] of text) console.log(`    [${s}] ${k}: ${tx}`);
    if (sheet) console.log(`\n  Look at: ${sheet}`);
    console.log(report.pass ? '\n  RESULT: PASS (now watch it once)' : '\n  RESULT: FAIL');
    return report;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(ROOT, 'tools', 'qc.mjs')) {
  const r = qc(loadStory(process.argv[2] || 'snooze')); process.exit(r.pass ? 0 : 1);
}
