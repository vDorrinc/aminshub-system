// One component draws every character. Identity = colour + hair + accessories from the cast; the body never changes.
import React from 'react';
import { INK, SKIN, color } from '../theme.js';
import { solve } from './pose.js';
import { HELD } from '../props.jsx';

const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

// ---------- faces (drawn at head centre, facing +x, radius r=44 units)
function Eye({ x, y, mood, blink, look }) {
  const lx = x + look[0] * 5, ly = y + look[1] * 4;
  if (blink || mood === 'sleep') return <path d={`M${x - 8},${y} Q${x},${y + 6} ${x + 8},${y}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  switch (mood) {
    case 'joy': return <path d={`M${x - 8},${y + 3} Q${x},${y - 9} ${x + 8},${y + 3}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'shock': case 'scared': return <g><circle cx={x} cy={y} r={10} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={lx} cy={ly} r={4} fill={INK} /></g>;
    case 'tired': case 'smug': return <g><path d={`M${x - 9},${y - 1} L${x + 9},${y - 1}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" /><path d={`M${x - 6},${y + 3} Q${x},${y + 7} ${x + 6},${y + 3}`} stroke={INK} strokeWidth={3} fill="none" /></g>;
    case 'love': return <path d={`M${x},${y + 7} C${x - 14},${y - 2} ${x - 7},${y - 12} ${x},${y - 4} C${x + 7},${y - 12} ${x + 14},${y - 2} ${x},${y + 7}Z`} fill="#ec4a6a" />;
    case 'dizzy': return <g stroke={INK} strokeWidth={4} strokeLinecap="round"><path d={`M${x - 6},${y - 6} L${x + 6},${y + 6}`} /><path d={`M${x + 6},${y - 6} L${x - 6},${y + 6}`} /></g>;
    default: return <ellipse cx={lx} cy={ly} rx={5.5} ry={7} fill={INK} />;
  }
}
const BROWS = { angry: [12, -12], sad: [-12, 12], cry: [-12, 12], scared: [-10, 10], shock: [0, 0, -8], think: [0, -14], smug: [0, -8] };
const MOUTH = {
  neutral: 'M-8,22 L8,22', happy: 'M-13,17 Q0,31 13,17', joy: 'M-15,15 Q0,40 15,15 Z', love: 'M-12,17 Q0,30 12,17',
  sad: 'M-12,28 Q0,16 12,28', cry: 'M-13,29 Q0,14 13,29', angry: 'M-11,22 L11,22 L11,27 L-11,27 Z', shock: 'O', scared: 'M-12,24 q4,-5 8,0 q4,5 8,0 q4,-5 8,0',
  think: 'M0,22 L12,19', tired: 'M-8,23 L8,23', smug: 'M-10,22 Q4,26 13,15', sleep: 'O', dizzy: 'M-12,24 q4,-5 8,0 q4,5 8,0 q4,-5 8,0',
};
function Face({ mood = 'neutral', blink, look = [0.5, 0], talking, t }) {
  const ox = look[0] * 6, b = BROWS[mood] || [0, 0], brow = (x, a) => (
    <path d={`M${x - 9},${-18 + (b[2] || 0)} L${x + 9},${-18 + (b[2] || 0)}`} transform={`rotate(${a} ${x} -18)`} stroke={INK} strokeWidth={4} strokeLinecap="round" />);
  let m = MOUTH[mood] || MOUTH.neutral;
  const open = talking ? Math.abs(Math.sin(t * 14)) : 0;
  return (
    <g transform={`translate(${ox},0)`}>
      <Eye x={-13} y={-2} mood={mood} blink={blink} look={look} /><Eye x={15} y={-2} mood={mood} blink={blink} look={look} />
      {(BROWS[mood] || mood === 'shock') && <>{brow(-13, b[0])}{brow(15, b[1])}</>}
      {talking && mood !== 'joy'
        ? <ellipse cx={1} cy={22} rx={9} ry={2 + open * 8} fill="#7a2630" stroke={INK} strokeWidth={3.5} />
        : m === 'O' ? <ellipse cx={1} cy={23} rx={mood === 'sleep' ? 4 : 8} ry={mood === 'sleep' ? 4 : 11} fill="#7a2630" stroke={INK} strokeWidth={3.5} />
        : <path d={m} stroke={INK} strokeWidth={4.5} fill={m.endsWith('Z') ? '#7a2630' : 'none'} strokeLinecap="round" strokeLinejoin="round" />}
      {(mood === 'joy' || mood === 'love') && <><ellipse cx={-24} cy={12} rx={7} ry={4} fill="#ff8fa3" opacity={.6} /><ellipse cx={27} cy={12} rx={7} ry={4} fill="#ff8fa3" opacity={.6} /></>}
      {mood === 'cry' && <path d={`M-16,6 q-3,${10 + 8 * ((t * 1.5) % 1)} 0,${16 + 10 * ((t * 1.5) % 1)}`} stroke="#5ab8f0" strokeWidth={5} fill="none" strokeLinecap="round" />}
    </g>);
}

// ---------- hair and accessories (head space, r = 44)
function HairBack({ style, c }) {
  if (style === 'long') return <path d="M-44,-6 C-52,40 -40,70 -22,78 L-16,20 Z M40,-6 C50,40 40,66 26,72 L22,20 Z" fill={c} stroke={INK} strokeWidth={4} />;
  if (style === 'bun') return <circle cx={-8} cy={-54} r={17} fill={c} stroke={INK} strokeWidth={4} />;
  return null;
}
function HairFront({ style, c }) {
  const S = { fill: c, stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' };
  switch (style) {
    case 'spike': return <path d="M-42,-14 L-38,-44 L-24,-36 L-16,-60 L-2,-42 L10,-62 L18,-40 L34,-50 L32,-28 L44,-20 C30,-34 -24,-34 -42,-14Z" {...S} />;
    case 'bob': case 'long': case 'bun': return <path d="M-45,4 C-50,-40 -20,-52 4,-50 C34,-48 50,-30 45,2 C36,-18 20,-26 6,-28 C-8,-18 -28,-14 -45,4Z" {...S} />;
    case 'curly': return <g {...S}>{[[-34, -24], [-22, -40], [-4, -46], [14, -44], [30, -34], [40, -18]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} />)}</g>;
    case 'cap': return <g {...S}><path d="M-44,-8 C-44,-50 40,-56 44,-10 Z" /><path d="M30,-14 L72,-10 C70,-2 50,-2 34,-4 Z" /></g>;
    case 'beanie': return <g {...S}><path d="M-46,-6 C-46,-56 46,-56 46,-6 Z" /><rect x={-48} y={-14} width={96} height={16} rx={7} /><circle cx={0} cy={-52} r={9} /></g>;
    case 'side': return <path d="M-44,-6 C-46,-46 30,-58 44,-18 C20,-30 0,-22 -14,-34 C-22,-22 -34,-16 -44,-6Z" {...S} />;
    default: return null;
  }
}
const Glasses = () => <g stroke={INK} strokeWidth={3.5} fill="#ffffff55"><circle cx={-13} cy={-2} r={12} /><circle cx={17} cy={-2} r={12} /><path d="M-1,-3 L5,-3" /></g>;
const Beard = ({ c }) => <path d="M-30,10 C-26,48 30,48 34,10 C24,30 -20,30 -30,10Z" fill={c} stroke={INK} strokeWidth={3.5} />;

// ---------- the character
export function Stickman({ char, pose, mood, t = 0, face = 'right', look, talking, hold, scale = 1, seed = 0 }) {
  const sc = scale * (char.height || 1);
  const j = solve(pose, 1);
  const shirt = color(char.color || 'blue');
  const hair = color(char.hairColor || '#2b2320');
  const blink = ((t + seed * .7) % 3.6) < .11;
  const lw = 14, back = '#4a4a56';
  const limb = (pts, c) => <path d={line(pts)} stroke={c} strokeWidth={lw} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const foot = (leg, c) => { const [x, y] = leg[2]; return <ellipse cx={x + 9} cy={y - 2} rx={17} ry={8} fill={c} />; };
  const hand = (arm, c) => <circle cx={arm[2][0]} cy={arm[2][1]} r={9} fill={c} />;
  const torso = line([j.hip, j.sh]);
  const Held = hold && HELD[hold];
  return (
    <g transform={`scale(${(face === 'left' ? -1 : 1) * sc},${sc}) rotate(${j.rot})`}>
      {limb(j.bLeg, back)}{foot(j.bLeg, back)}
      {limb(j.bArm, back)}{hand(j.bArm, back)}
      <path d={torso} stroke={INK} strokeWidth={54} strokeLinecap="round" />
      <path d={torso} stroke={shirt} strokeWidth={42} strokeLinecap="round" />
      {char.tie && <path d={`M${j.sh[0] - 7},${j.sh[1] + 6} L${j.sh[0] + 7},${j.sh[1] + 6} L${j.sh[0] + 9 + j.lean},${j.sh[1] + 72} L${j.sh[0] + j.lean},${j.sh[1] + 86} L${j.sh[0] - 9 + j.lean},${j.sh[1] + 72}Z`} fill={color(char.tie)} stroke={INK} strokeWidth={3} />}
      {limb(j.fLeg, INK)}{foot(j.fLeg, INK)}
      <g transform={`translate(${j.head[0]},${j.head[1]}) rotate(${j.lean + j.tilt})`}>
        <HairBack style={char.hair} c={hair} />
        <circle r={44} fill={SKIN} stroke={INK} strokeWidth={6} />
        <Face mood={mood} blink={blink} look={look} talking={talking} t={t} />
        {char.beard && <Beard c={hair} />}
        <HairFront style={char.hair} c={hair} />
        {char.glasses && <Glasses />}
      </g>
      {limb(j.fArm, INK)}
      {Held && <g transform={`translate(${j.fArm[2][0]},${j.fArm[2][1]})`}><Held t={t} /></g>}
      {hand(j.fArm, INK)}
    </g>);
}
