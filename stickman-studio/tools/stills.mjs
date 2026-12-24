// node tools/stills.mjs <slug> [seconds...]  -> out/<slug>-stills.jpg (contact sheet). Default: middle of every scene.
import fs from 'fs';
import path from 'path';
import { ROOT, OUT, FPS, loadStory, bundleOnce, composition, run } from './lib.mjs';

export async function stills(story, times) {
  const { renderStill } = await import('@remotion/renderer');
  const serveUrl = await bundleOnce();
  const props = { ...story, audio: null };
  const comp = await composition(serveUrl, props);
  if (!times?.length) { let s = 0; times = story.scenes.map(sc => { const m = s + sc.dur * .6; s += sc.dur; return m; }); }
  const dir = path.join(OUT, `${story.slug}-stills`); fs.mkdirSync(dir, { recursive: true });
  for (const [i, t] of times.entries()) {
    const frame = Math.min(comp.durationInFrames - 1, Math.round(t * FPS));
    await renderStill({ composition: comp, serveUrl, inputProps: props, frame, output: path.join(dir, `${String(i).padStart(2, '0')}.png`), imageFormat: 'png' });
  }
  const sheet = path.join(OUT, `${story.slug}-stills.jpg`), cols = Math.min(times.length, 4);
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, '%02d.png'), '-vf', `scale=360:-1,tile=${cols}x${Math.ceil(times.length / cols)}:padding=6:color=white`, '-frames:v', '1', sheet]);
  fs.rmSync(dir, { recursive: true, force: true });
  return sheet;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(ROOT, 'tools', 'stills.mjs')) {
  const [slug, ...ts] = process.argv.slice(2);
  console.log(await stills(loadStory(slug || 'snooze'), ts.map(Number)));
}
