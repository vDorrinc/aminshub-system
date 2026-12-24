// ONE COMMAND:  npm run make -- <slug>      (story file: stories/<slug>.json)
// validate -> music + SFX -> review stills -> render 1080x1920 MP4 -> QC report.  Output in out/.
// Flags: --stills (stop after the stills sheet)   --no-stills   --force (render even with warnings)
import fs from 'fs';
import path from 'path';
import { ROOT, OUT, loadStory, validate, bundleOnce, composition, run, duration } from './lib.mjs';
import { stills } from './stills.mjs';
import { qc } from './qc.mjs';

const args = process.argv.slice(2), flag = (f) => args.includes(f), slug = args.find(a => !a.startsWith('--'));
if (!slug) { console.log('Usage: npm run make -- <slug>   (stories/<slug>.json)'); process.exit(1); }
const story = loadStory(slug); fs.mkdirSync(OUT, { recursive: true });
const step = (n, s) => console.log(`\n[${n}/5] ${s}`);
const t0 = Date.now();

step(1, `validate "${story.title || story.slug}" (${duration(story).toFixed(1)} s, ${story.scenes.length} scenes)`);
const v = validate(story);
v.warnings.forEach(w => console.log('  warn: ' + w)); v.errors.forEach(e => console.log('  ERROR: ' + e));
if (v.errors.length) process.exit(1);

step(2, 'music + sound effects (code-made, no voice)');
const wavRel = `audio/${story.slug}.wav`;
const py = process.platform === 'win32' ? 'python' : 'python3';
const a = run(py, [path.join(ROOT, 'tools', 'audio.py'), path.join(ROOT, 'stories', `${story.slug}.json`), path.join(ROOT, 'public', wavRel)]);
console.log('  ' + a.stdout.trim().split('\n').pop());
fs.writeFileSync(path.join(OUT, `${story.slug}-cues.txt`), a.stdout);

if (!flag('--no-stills')) {
  step(3, 'review stills');
  console.log('  ' + await stills(story));
  if (flag('--stills')) process.exit(0);
} else step(3, 'review stills (skipped)');

step(4, 'render');
const { renderMedia } = await import('@remotion/renderer');
const serveUrl = await bundleOnce();
const props = { ...story, audio: wavRel };
const comp = await composition(serveUrl, props);
const mp4 = path.join(OUT, `${story.slug}.mp4`);
let last = -1;
await renderMedia({
  composition: comp, serveUrl, inputProps: props, codec: 'h264', crf: 18, pixelFormat: 'yuv420p', colorSpace: 'bt709', audioCodec: 'aac', audioBitrate: '256k',
  outputLocation: mp4, concurrency: Math.max(2, Math.min(6, (await import('os')).cpus().length - 1)),
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`  ${p * 10}%`); } },
});
console.log(`\n  ${mp4}`);

step(5, 'quality check');
const r = qc(story);
console.log(`\nDone in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
process.exit(r.pass ? 0 : 1);
