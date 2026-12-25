// Effects, speech bubbles and captions.
import React from 'react';
import { spring } from 'remotion';
import { INK, FONT, HIGHLIGHT, BRAND, SAFE, W, color } from './theme.js';

export const popIn = (t, a, d = .35) => { if (t < a) return 0; const x = Math.min(1, (t - a) / d) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------- effects: placed at (x,y); `k` = seconds since start, `d` = duration
export const FX = {
  exclaim: ({ k }) => <g transform={`scale(${popIn(k, 0, .3)})`}><path d="M-12,-110 L12,-110 L7,-30 L-7,-30Z" fill="#ef4a4a" stroke={INK} strokeWidth={5} /><circle cy={-8} r={11} fill="#ef4a4a" stroke={INK} strokeWidth={5} /></g>,
  question: ({ k }) => <g transform={`scale(${popIn(k, 0, .3)}) rotate(${Math.sin(k * 4) * 8})`}><text fontFamily={FONT} fontSize={130} fill="#3d7bf0" stroke={INK} strokeWidth={6} paintOrder="stroke" textAnchor="middle">?</text></g>,
  sweat: ({ k }) => { const q = (k * 1.4) % 1; return <path d={`M0,${q * 50 - 10} q-12,18 0,26 q12,-8 0,-26Z`} fill="#7fd0f5" stroke={INK} strokeWidth={3} opacity={1 - q} />; },
  sparkle: ({ k }) => <g>{[[-60, -20], [50, -50], [10, 40]].map(([x, y], i) => { const s = Math.abs(Math.sin(k * 5 + i * 2)); return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M0,-26 L6,-6 L26,0 L6,6 L0,26 L-6,6 L-26,0 L-6,-6Z" fill={HIGHLIGHT} stroke={INK} strokeWidth={3} />; })}</g>,
  zzz: ({ k }) => <g>{[0, 1, 2].map(i => { const q = ((k * .7 + i / 3) % 1); return <text key={i} x={q * 60} y={-q * 120} fontFamily={FONT} fontSize={40 + q * 30} fill="#3d7bf0" opacity={1 - q} stroke={INK} strokeWidth={3} paintOrder="stroke">Z</text>; })}</g>,
  hearts: ({ k }) => <g>{[0, 1, 2].map(i => { const q = ((k * .8 + i / 3) % 1); return <path key={i} transform={`translate(${(i - 1) * 50 + Math.sin(q * 8) * 10},${-q * 140}) scale(${.6 + q * .5})`} d="M0,12 C-24,-4 -12,-22 0,-10 C12,-22 24,-4 0,12Z" fill="#ec4a6a" opacity={1 - q} stroke={INK} strokeWidth={3} />; })}</g>,
  steam: ({ k }) => <g>{[-1, 1].map(f => { const q = (k * 1.5) % 1; return <ellipse key={f} cx={f * (40 + q * 30)} cy={-q * 60} rx={18 + q * 14} ry={14 + q * 10} fill="#fff" stroke={INK} strokeWidth={3} opacity={1 - q} />; })}</g>,
  speed: ({ k }) => <g stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={.6}>{[-120, -60, 0, 60, 120].map((y, i) => { const o = ((k * 6 + i * .3) % 1) * 80; return <path key={i} d={`M${-160 - o},${y} L${-60 - o},${y}`} />; })}</g>,
  burst: ({ k }) => { const s = popIn(k, 0, .25) * (1 - clamp((k - .4) / .3)); return <path transform={`scale(${s})`} d={Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 60 : 120; return `${i ? 'L' : 'M'}${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(' ') + 'Z'} fill={HIGHLIGHT} stroke={INK} strokeWidth={6} />; },
  dust: ({ k }) => <g>{[-1, 1].map(f => { const q = clamp(k / .6); return <circle key={f} cx={f * (30 + q * 70)} cy={-10 - q * 20} r={12 + q * 18} fill="#d8cfc0" opacity={1 - q} />; })}</g>,
  confetti: ({ k }) => <g>{Array.from({ length: 26 }, (_, i) => { const x = ((i * 97) % 900) - 450, y = -500 + ((k * 420 + i * 61) % 900); return <rect key={i} x={x} y={y} width={18} height={10} fill={['#ef4a4a', '#3d7bf0', '#f5c234', '#2fb36b', '#ec5fa4'][i % 5]} transform={`rotate(${k * 200 + i * 40} ${x} ${y})`} />; })}</g>,
  idea: ({ k }) => <g transform={`scale(${popIn(k, 0, .35)}) translate(0,${-70 + Math.sin(k * 4) * 5})`}><circle r={70} fill="#ffe27a" opacity={.35} /><circle cy={-6} r={38} fill="#ffe27a" stroke={INK} strokeWidth={5} /><rect x={-16} y={30} width={32} height={22} rx={5} fill="#cfcfcf" stroke={INK} strokeWidth={5} /></g>,
  moneyrain: ({ k }) => <g>{Array.from({ length: 14 }, (_, i) => { const x = ((i * 131) % 800) - 400, y = -600 + ((k * 380 + i * 90) % 900); return <rect key={i} x={x} y={y} width={70} height={34} rx={4} fill="#74c26e" stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(k * 3 + i) * 30} ${x} ${y})`} />; })}</g>,
  cross: ({ k }) => <g transform={`scale(${popIn(k, 0, .3)})`} stroke="#ef4a4a" strokeWidth={26} strokeLinecap="round"><path d="M-70,-70 L70,70 M70,-70 L-70,70" /></g>,
  check: ({ k }) => <g transform={`scale(${popIn(k, 0, .3)})`}><path d="M-70,0 L-20,50 L80,-60" stroke="#2fb36b" strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>,
  dizzy: ({ k }) => <g>{[0, 1, 2].map(i => { const a = k * 5 + i * 2.1; return <path key={i} transform={`translate(${Math.cos(a) * 60},${Math.sin(a) * 18})`} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4Z" fill={HIGHLIGHT} stroke={INK} strokeWidth={2} />; })}</g>,
  tears: ({ k }) => <g>{[-1, 1].map(f => { const q = (k * 2 + (f > 0 ? .5 : 0)) % 1; return <path key={f} d={`M${f * 30},${q * 60} q-8,12 0,18 q8,-6 0,-18Z`} fill="#5ab8f0" opacity={1 - q} />; })}</g>,
};

// ---------- speech bubble (SVG). x,y = point of the tail. Text is short: 1 to 5 words.
export function Bubble({ text, x, y, k, d = 1.5, size = 54, tail = 'down', shout = false }) {
  const s = popIn(k, 0, .3) * (1 - clamp((k - d + .15) / .15));
  if (s <= 0) return null;
  const lines = String(text).split('\n'), w = Math.max(...lines.map(l => l.length)) * size * .6 + 70, h = lines.length * size * 1.15 + 44;
  const by = -h / 2 - 60, bx = clamp(x, SAFE.left + w / 2, SAFE.right - w / 2) - x, ty = Math.max(0, SAFE.top - (y + by - h / 2));
  return (
    <g transform={`translate(${x},${y + ty}) scale(${s})`}>
      <path d={`M${-18},${by + h / 2 - 6} L${tail === 'down' ? -10 : 30},0 L${22},${by + h / 2 - 6}Z`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={bx - w / 2} y={by - h / 2} width={w} height={h} rx={shout ? 10 : h / 2.4} fill={shout ? '#fff3c4' : '#fff'} stroke={INK} strokeWidth={6} />
      <path d={`M${-14},${by + h / 2 - 3} L${18},${by + h / 2 - 3}`} stroke="#fff" strokeWidth={9} />
      {lines.map((l, i) => <text key={i} x={bx} y={by + (i - (lines.length - 1) / 2) * size * 1.15} fontFamily={FONT} fontSize={size} fill={INK} textAnchor="middle" dominantBaseline="central">{l}</text>)}
    </g>);
}

// ---------- caption (HTML overlay, outside the camera). Words pop in one by one.
// style: pop | stamp | title. pos: top | center | upper. Words wrapped in *stars* are highlighted.
export function Caption({ text, k, d = 2, style = 'pop', pos = 'top', fps = 30, size }) {
  if (k < 0 || k > d) return null;
  const words = String(text).split(' ');
  const out = clamp((d - k) / .2);
  const z = size || (style === 'title' ? 112 : style === 'stamp' ? 120 : 84);
  const top = pos === 'center' ? 760 : pos === 'upper' ? 470 : SAFE.top + 40;
  return (
    <div style={{ position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${Math.round(z * .3)}px`, opacity: out }}>
      {words.map((w0, i) => {
        const hl = /^\*.*\*[.,!?]*$/.test(w0), w = w0.replace(/\*/g, '');
        const a = style === 'stamp' ? 0 : i * .12;
        const sp = spring({ frame: Math.max(0, (k - a) * fps), fps, config: { damping: 11, stiffness: 180 } });
        const sc = style === 'stamp' ? 1.8 - .8 * sp : sp;
        return <span key={i} style={{ fontFamily: FONT, fontSize: z, lineHeight: 1.08, color: hl || style === 'stamp' ? HIGHLIGHT : BRAND.white, WebkitTextStroke: `${Math.round(z / 7)}px ${BRAND.green}`, paintOrder: 'stroke fill', transform: `scale(${k < a ? 0 : sc}) rotate(${style === 'stamp' ? -4 : 0}deg)`, display: 'inline-block', textShadow: '0 8px 0 rgba(0,0,0,.18)' }}>{w}</span>;
      })}
    </div>);
}
