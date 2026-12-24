// Keyframe tracks. A track is [{ t, ...values }] sorted by t (seconds from scene start).
// Numbers (x, y, scale, zoom...) move from the keyframe just before the target keyframe to the target: so
//   [{t:1, action:'walk'}, {t:2.4, x:700, action:'idle'}]  walks from 1.0 s to 2.4 s.
// Words (pose, mood, action, face, hold...) switch at their keyframe; poses blend over BLEND seconds.
import { Easing } from 'remotion';
import { POSES, mixPose } from './rig/pose.js';

export const BLEND = .22;
const ease = Easing.inOut(Easing.quad);

export function num(track, key, t, def) {
  let cur = def;
  for (let i = 0; i < track.length; i++) {
    const kf = track[i]; if (kf[key] === undefined) continue;
    const start = i > 0 ? track[i - 1].t : kf.t;
    if (t >= kf.t) { cur = kf[key]; continue; }
    if (t <= start) return { v: cur, moving: false };
    const p = (t - start) / (kf.t - start);
    return { v: cur + (kf[key] - cur) * (kf.ease === 'linear' ? p : ease(p)), moving: kf[key] !== cur, dir: Math.sign(kf[key] - cur) };
  }
  return { v: cur, moving: false };
}
export function word(track, key, t, def) {
  let cur = def, at = -99, prev = def;
  for (const kf of track) { if (kf[key] === undefined) continue; if (kf.t <= t) { prev = cur; cur = kf[key]; at = kf.t; } else break; }
  return { v: cur, at, prev };
}
export function poseAt(track, t, def = 'idle') {
  const p = word(track, 'pose', t, def);
  const to = POSES[p.v] || POSES.idle, from = POSES[p.prev] || POSES.idle;
  const k = Math.min(1, Math.max(0, (t - p.at) / BLEND));
  return k >= 1 ? to : mixPose(from, to, ease(k));
}
export const sceneStarts = (scenes) => { let s = 0; return scenes.map(sc => { const a = s; s += sc.dur; return a; }); };
export const totalDur = (scenes) => scenes.reduce((s, sc) => s + sc.dur, 0);
