// Shared helpers for the studio tools.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = path.join(ROOT, 'out');
export const FPS = 30;

export function loadStory(slugOrPath) {
  const p = fs.existsSync(slugOrPath) ? slugOrPath : path.join(ROOT, 'stories', `${slugOrPath}.json`);
  if (!fs.existsSync(p)) throw new Error(`Story not found: ${slugOrPath}`);
  const story = JSON.parse(fs.readFileSync(p, 'utf8'));
  story.slug ||= path.basename(p, '.json');
  return story;
}
export const duration = (story) => story.scenes.reduce((s, sc) => s + sc.dur, 0);

export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: process.platform === 'win32' && cmd === 'npx', ...opts });
  if (r.status !== 0 && !opts.allowFail) throw new Error(`${cmd} failed:\n${(r.stderr || '').slice(-2000)}`);
  return r;
}

let bundled = null;
export async function bundleOnce() {
  if (bundled) return bundled;
  const { bundle } = await import('@remotion/bundler');
  bundled = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.jsx'), publicDir: path.join(ROOT, 'public') });
  return bundled;
}
export async function composition(serveUrl, inputProps) {
  const { selectComposition } = await import('@remotion/renderer');
  return selectComposition({ serveUrl, id: 'Short', inputProps });
}
// Every on-screen word, for the spelling check.
export function allText(story) {
  const out = [];
  story.scenes.forEach((sc, i) => {
    const tag = `${i + 1}:${sc.id || ''}`;
    for (const c of [].concat(sc.captions || sc.caption || [])) out.push([tag, 'caption', c.text.replace(/\*/g, '')]);
    for (const b of [].concat(sc.bubbles || [])) out.push([tag, 'bubble', b.text]);
    for (const p of [].concat(sc.props || [])) for (const k of ['text', 'sub']) if (p[k]) out.push([tag, p.type, p[k]]);
  });
  return out;
}

// Names the engine knows, read from the source so the list never goes stale.
const keysOf = (file, obj) => { const src = fs.readFileSync(path.join(ROOT, 'src', 'studio', file), 'utf8'); const start = src.indexOf(`export const ${obj}`); const end = src.indexOf('\n};', start); return [...src.slice(start, end).matchAll(/^ {2}(\w+): /gm)].map(m => m[1]); };
export function engineNames() {
  return { poses: keysOf('rig/pose.js', 'POSES'), props: keysOf('props.jsx', 'PROPS'), held: keysOf('props.jsx', 'HELD'), bgs: keysOf('backgrounds.jsx', 'BACKGROUNDS'), fx: keysOf('fx.jsx', 'FX'),
    actions: ['breathe', 'walk', 'run', 'wave', 'talk', 'nod', 'shake', 'tremble', 'type', 'dance', 'jump'],
    moods: ['neutral', 'happy', 'joy', 'sad', 'cry', 'angry', 'shock', 'scared', 'think', 'tired', 'smug', 'love', 'sleep', 'dizzy'],
    transitions: ['cut', 'whip', 'whipLeft', 'slideUp', 'zoom', 'iris', 'flash', 'dip'],
    sfx: ['pop', 'coin', 'thud', 'step', 'ding', 'whoosh', 'boing', 'blip', 'buzz', 'tick', 'sparkle', 'alarm', 'snore', 'engine'] };
}
// Catch mistakes before spending time on a render. Returns { errors, warnings }.
export function validate(story) {
  const n = engineNames(), errors = [], warnings = [], L = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const d = duration(story);
  if (d < 20 || d > 45) errors.push(`length ${d.toFixed(1)} s: must be 20-45 s`);
  if (!story.cast || !Object.keys(story.cast).length) errors.push('no cast');
  story.scenes.forEach((sc, i) => {
    const at = `scene ${i + 1} (${sc.id || '?'})`;
    if (!(sc.dur > 0)) errors.push(`${at}: dur missing`);
    if (sc.dur > 6) warnings.push(`${at}: ${sc.dur}s is long for a Short; cut or add a beat`);
    const bg = typeof sc.bg === 'string' ? sc.bg : sc.bg?.type; if (bg && !n.bgs.includes(bg)) errors.push(`${at}: unknown bg "${bg}"`);
    const tr = typeof sc.transition === 'string' ? sc.transition : sc.transition?.type; if (tr && !n.transitions.includes(tr)) errors.push(`${at}: unknown transition "${tr}"`);
    for (const p of L(sc.props)) if (!n.props.includes(p.type)) errors.push(`${at}: unknown prop "${p.type}"`);
    for (const f of L(sc.fx)) { if (!n.fx.includes(f.type)) errors.push(`${at}: unknown fx "${f.type}"`); if (f.t > sc.dur) warnings.push(`${at}: fx ${f.type} starts after the scene ends`); }
    for (const s of L(sc.sfx)) if (!n.sfx.includes(s.name)) errors.push(`${at}: unknown sfx "${s.name}"`);
    const ids = L(sc.actors).map(a => a.key || a.id);
    for (const a of L(sc.actors)) {
      if (!story.cast[a.id] && !story.cast[a.char]) errors.push(`${at}: actor "${a.id}" is not in the cast (give it a cast id or "char")`);
      for (const kf of [a, ...L(a.track)]) {
        if (kf.pose && !n.poses.includes(kf.pose)) errors.push(`${at}: ${a.id} unknown pose "${kf.pose}"`);
        if (kf.mood && !n.moods.includes(kf.mood)) errors.push(`${at}: ${a.id} unknown mood "${kf.mood}"`);
        if (kf.action && !n.actions.includes(kf.action)) errors.push(`${at}: ${a.id} unknown action "${kf.action}"`);
        if (kf.hold && !n.held.includes(kf.hold)) errors.push(`${at}: ${a.id} unknown held item "${kf.hold}"`);
        if (kf.t > sc.dur) warnings.push(`${at}: ${a.id} keyframe at ${kf.t}s is after the scene ends`);
      }
      const ts = L(a.track).map(k => k.t); if (ts.some((t, j) => j && t < ts[j - 1])) errors.push(`${at}: ${a.id} track times not in order`);
    }
    for (const b of L(sc.bubbles)) { if (b.on && !ids.includes(b.on)) errors.push(`${at}: bubble on "${b.on}" who is not in the scene`); if (b.text.split(/\s+/).length > 6) warnings.push(`${at}: bubble "${b.text}" is long (max 5-6 words)`); }
    for (const c of L(sc.captions || sc.caption)) if (c.text.split(/\s+/).length > 8) warnings.push(`${at}: caption "${c.text}" is long (max 8 words)`);
  });
  const first = story.scenes[0]; if (first && !L(first.captions || first.caption).some(c => (c.t || 0) <= .5)) warnings.push('hook: no caption in the first 0.5 s');
  return { errors, warnings };
}
