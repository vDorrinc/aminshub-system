// Generic scene: background + props + actors + effects + bubbles under one camera, captions on top, transition in.
// Every scene of every video is this one component fed with data from the story file.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { W, H, FLOOR, ACTOR, PROP } from './theme.js';
import { BACKGROUNDS } from './backgrounds.jsx';
import { PROPS } from './props.jsx';
import { Stickman } from './rig/Stickman.jsx';
import { applyAction, solve } from './rig/pose.js';
import { FX, Bubble, Caption, popIn } from './fx.jsx';
import { num, word, poseAt } from './track.js';

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

function actorState(a, t, cast, i) {
  const tr = a.track || [];
  const x = num(tr, 'x', t, a.x ?? 540), y = num(tr, 'y', t, a.y ?? FLOOR);
  const scale = num(tr, 'scale', t, a.scale ?? 1).v * ACTOR;
  const action = word(tr, 'action', t, a.action || 'breathe').v;
  let face = word(tr, 'face', t, a.face || 'right').v;
  if (x.moving && a.autoFace !== false) face = x.dir < 0 ? 'left' : 'right';
  const seed = i * 1.7 + 0.3;
  const pose = applyAction(poseAt(tr, t, a.pose || 'idle'), action, t, seed);
  const char = cast[a.id] || cast[a.char] || {};
  const sc = scale * (char.height || 1);
  const j = solve(pose, sc), f = face === 'left' ? -1 : 1;
  const r = (pose.rot || 0) * Math.PI / 180, rotP = ([px, py]) => [px * Math.cos(r) - py * Math.sin(r), px * Math.sin(r) + py * Math.cos(r)];
  const hp = rotP(j.head);
  return {
    x: x.v, y: y.v, scale, action, face, seed, pose, char,
    mood: word(tr, 'mood', t, a.mood || 'neutral').v, look: word(tr, 'look', t, a.look || [0.5, 0]).v, hold: word(tr, 'hold', t, a.hold).v,
    head: [x.v + hp[0] * f, y.v + hp[1]], top: [x.v + hp[0] * f, y.v + hp[1] - 44 * sc],
  };
}

export function Scene({ scene, cast }) {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), t = frame / fps;
  const cam = scene.camera || [];
  const zoom = num(cam, 'zoom', t, 1).v, cx = num(cam, 'x', t, 0).v, cy = num(cam, 'y', t, 0).v;
  let sx = 0, sy = 0;
  for (const s of list(scene.shake)) if (t >= s.t && t < s.t + (s.d || .4)) { const k = 1 - (t - s.t) / (s.d || .4), A = (s.amp || 18) * k; sx += Math.sin(t * 83) * A; sy += Math.cos(t * 71) * A; }
  const bg = typeof scene.bg === 'string' ? { type: scene.bg } : (scene.bg || { type: 'plain' });
  const Bg = BACKGROUNDS[bg.type] || BACKGROUNDS.plain;
  const actors = list(scene.actors).map((a, i) => ({ a, s: actorState(a, t, cast, i) }));
  const byId = Object.fromEntries(actors.map(({ a, s }) => [a.key || a.id, s]));
  const anchor = (o) => { const s = o.on && byId[o.on]; if (s) return [s.top[0] + (o.dx || 0) * (s.face === 'left' ? -1 : 1), s.top[1] + (o.dy || 0)]; return [o.x ?? 540, o.y ?? 900]; };

  const toScreen = ([x, y]) => [540 + sx + zoom * (x - 540 - cx), 960 + sy + zoom * (y - 960 - cy)];   // world -> frame, so bubbles stay readable and on screen
  const items = [];
  list(scene.props).forEach((p, i) => {
    const appear = p.in ?? 0; if (t < appear || (p.out != null && t > p.out + .2)) return;
    const tr = p.track || [];
    const x = num(tr, 'x', t, p.x ?? 540).v, y = num(tr, 'y', t, p.y ?? FLOOR).v, rot = num(tr, 'rot', t, p.rot || 0).v;
    const k = appear > 0 ? popIn(t, appear, .35) : 1, o = p.out != null ? 1 - Math.min(1, Math.max(0, (t - p.out) / .2)) : 1;
    const Comp = PROPS[p.type]; if (!Comp) return;
    items.push({ z: p.z ?? 0, el: <g key={'p' + i} transform={`translate(${x},${y}) rotate(${rot}) scale(${(p.scale || 1) * PROP * k * o * (p.flip ? -1 : 1)},${(p.scale || 1) * PROP * k * o})`}><Comp {...p} open={num(tr, 'open', t, p.open ?? 0).v} t={t} p={Math.min(1, (t - appear) / (p.grow || 1))} /></g> });
  });
  actors.forEach(({ a, s }, i) => {
    if (a.in != null && t < a.in) return; if (a.out != null && t > a.out) return;
    items.push({ z: a.z ?? 1, el: <g key={'a' + i} transform={`translate(${s.x},${s.y})`}><Stickman char={s.char} pose={s.pose} mood={s.mood} t={t} face={s.face} look={s.look} talking={s.action === 'talk'} hold={s.hold} scale={s.scale} seed={s.seed} /></g> });
  });
  items.sort((p, q) => p.z - q.z);

  // transition into this scene
  const tr = typeof scene.transition === 'string' ? { type: scene.transition } : (scene.transition || { type: 'cut' });
  const td = tr.d || .3, tk = Math.min(1, t / td), te = 1 - Math.pow(1 - tk, 3);
  let wrap = {}, overlay = null;
  if (tk < 1) switch (tr.type) {
    case 'whip': wrap = { transform: `translateX(${(1 - te) * W * .8}px)`, filter: `blur(${(1 - te) * 24}px)` }; break;
    case 'whipLeft': wrap = { transform: `translateX(${-(1 - te) * W * .8}px)`, filter: `blur(${(1 - te) * 24}px)` }; break;
    case 'slideUp': wrap = { transform: `translateY(${(1 - te) * H * .6}px)` }; break;
    case 'zoom': wrap = { transform: `scale(${1 + (1 - te) * .45})`, filter: `blur(${(1 - te) * 16}px)` }; break;
    case 'iris': wrap = { clipPath: `circle(${te * 120}% at 50% 55%)` }; break;
    case 'flash': overlay = <AbsoluteFill style={{ background: '#fff', opacity: 1 - tk }} />; break;
    case 'dip': overlay = <AbsoluteFill style={{ background: '#111', opacity: 1 - tk }} />; break;
    default: break;
  }
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={wrap}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
          <g transform={`translate(${540 + sx},${960 + sy}) scale(${zoom}) translate(${-540 - cx},${-960 - cy})`}>
            <Bg {...bg} t={t} />
            {items.map(i => i.el)}
            {list(scene.fx).map((f, i) => { const k = t - f.t; if (k < 0 || k > (f.d || 1.2)) return null; const C = FX[f.type]; if (!C) return null; const [x, y] = anchor(f); return <g key={'f' + i} transform={`translate(${x},${y}) scale(${f.scale || 1})`}><C k={k} /></g>; })}
          </g>
        </svg>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
          {list(scene.bubbles).map((b, i) => { const k = t - b.t; if (k < 0 || k > (b.d || 1.5)) return null; const [x, y] = toScreen(anchor({ dy: -20, ...b })); return <Bubble key={'b' + i} {...b} x={x} y={y} k={k} />; })}
        </svg>
        {list(scene.captions || scene.caption).map((c, i) => <Caption key={'c' + i} {...c} k={t - (c.t || 0)} d={c.d ?? (scene.dur - (c.t || 0))} fps={fps} />)}
      </AbsoluteFill>
      {overlay}
    </AbsoluteFill>);
}
