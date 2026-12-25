// Backgrounds: full 1080x1920 sets with the floor at FLOOR. Pass { type, tint, night } from the story.
import React from 'react';
import { W, H, FLOOR, INK, color } from './theme.js';
const X0 = -900, WW = W + 1800, Y0 = -800;   // sets reach past the frame so camera moves never show an edge

const wall = (c) => <rect x={X0} y={Y0} width={WW} height={FLOOR - Y0} fill={c} />;
const floor = (c, lineC = INK) => <><rect x={X0} y={FLOOR} width={WW} height={H - FLOOR + 800} fill={c} /><path d={`M${X0},${FLOOR} L${W - X0},${FLOOR}`} stroke={lineC} strokeWidth={8} /></>;
const sky = (id, a, b) => <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect x={X0} y={Y0} width={WW} height={H + 1600} fill={`url(#${id})`} /></>;
const cloud = (x, y, s, t, k) => <g key={k} transform={`translate(${((x + t * 12 * s) % 1300) - 110},${y}) scale(${s})`} fill="#fff"><ellipse cx={-50} cy={10} rx={46} ry={30} /><ellipse cx={0} cy={-8} rx={60} ry={44} /><ellipse cx={54} cy={10} rx={46} ry={30} /></g>;
const tree = (x, s, k) => <g key={k} transform={`translate(${x},${FLOOR - 30}) scale(${s})`} stroke={INK} strokeWidth={6}><rect x={-14} y={-120} width={28} height={124} fill="#8b5a35" /><circle cx={-40} cy={-150} r={56} fill="#5f9e4f" /><circle cx={40} cy={-156} r={58} fill="#5f9e4f" /><circle cx={0} cy={-200} r={64} fill="#6fb05c" /></g>;

export const BACKGROUNDS = {
  plain: ({ tint = '#f3efe6' }) => <rect x={X0} y={Y0} width={WW} height={H + 1600} fill={color(tint)} />,
  room: ({ tint = '#f1e4cf', night }) => <g>{wall(night ? '#5a5670' : color(tint))}
    <g stroke={INK} strokeWidth={8}><rect x={120} y={560} width={300} height={300} rx={10} fill={night ? '#1b2346' : '#9fd8f5'} /><path d="M270,560 L270,860 M120,710 L420,710" /></g>
    {night ? <circle cx={360} cy={620} r={26} fill="#f6edc6" /> : <circle cx={360} cy={625} r={30} fill="#ffd860" />}
    <rect x={680} y={600} width={190} height={140} rx={8} fill="#fff" stroke={INK} strokeWidth={8} /><path d="M700,710 L740,660 L780,700 L810,670 L850,720" stroke="#3d7bf0" strokeWidth={8} fill="none" />
    {floor(night ? '#6b5a4c' : '#c79a6b')}</g>,
  office: ({ tint = '#e4e9ef', night }) => <g>{wall(night ? '#4a5262' : color(tint))}
    <g stroke={INK} strokeWidth={8}><rect x={90} y={520} width={420} height={360} rx={8} fill={night ? '#17203f' : '#a8dcf5'} />{[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} d={`M90,${560 + i * 48} L510,${560 + i * 48}`} strokeWidth={5} stroke="#ffffff88" />)}</g>
    <rect x={0} y={1180} width={W} height={20} fill="#c9d1db" />{floor(night ? '#4b4f58' : '#9aa3ad')}</g>,
  street: ({ night }) => <g>{sky('sk', night ? '#141a3a' : '#8fd3f5', night ? '#3a3f6a' : '#e3f7ff')}
    {[[0, 520, 180], [190, 380, 160], [360, 600, 150], [520, 300, 200], [730, 480, 160], [900, 360, 180]].map(([x, h, w], i) =>
      <g key={i}><rect x={x} y={FLOOR - 120 - h} width={w} height={h} fill={night ? '#252b4f' : ['#c9d3e0', '#b4c2d4', '#d6dde6'][i % 3]} stroke={INK} strokeWidth={6} />
        {Array.from({ length: Math.floor(h / 90) }, (_, j) => <rect key={j} x={x + 30} y={FLOOR - 100 - h + j * 90} width={w - 60} height={40} fill={night ? '#ffd860' : '#eef7ff'} opacity={night ? .8 : 1} />)}</g>)}
    <rect x={X0} y={FLOOR - 120} width={WW} height={120} fill="#d8d2c4" stroke={INK} strokeWidth={6} /><rect x={X0} y={FLOOR} width={WW} height={H - FLOOR + 800} fill="#5c6068" />
    {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={i * 200 + 20} y={FLOOR + 120} width={110} height={18} fill="#e8e8e8" />)}</g>,
  park: ({ t = 0 }) => <g>{sky('pk', '#7fd0f5', '#e3f7ff')}<circle cx={880} cy={420} r={70} fill="#ffd23f" />
    {cloud(150, 380, 1, t, 'a')}{cloud(700, 300, .8, t, 'b')}
    <path d={`M0,1260 Q300,1120 600,1230 Q850,1150 1080,1240 L1080,${FLOOR} L0,${FLOOR}Z`} fill="#8fce7a" stroke={INK} strokeWidth={6} />
    {tree(110, 1, 't1')}{tree(960, 1.15, 't2')}{floor('#7cbf62')}</g>,
  kitchen: ({ tint = '#f6efe2' }) => <g>{wall(color(tint))}
    {Array.from({ length: 6 }, (_, r) => Array.from({ length: 10 }, (_, c) => <rect key={`${r}-${c}`} x={c * 110} y={900 + r * 70} width={106} height={66} fill="#fff" stroke="#e2d8c6" strokeWidth={3} />))}
    <g stroke={INK} strokeWidth={7}><rect x={520} y={1180} width={600} height={320} fill="#c98f55" /><rect x={500} y={1150} width={640} height={40} rx={8} fill="#e8e2d6" />{[560, 760, 960].map(x => <rect key={x} x={x} y={1230} width={170} height={230} rx={8} fill="#b07a48" />)}<rect x={560} y={640} width={520} height={200} rx={8} fill="#c98f55" /><path d="M820,640 L820,840" /></g>{floor('#b9b0a2')}</g>,
  night: ({ t = 0 }) => <g>{sky('nt', '#0d1230', '#2b2f5c')}
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 263) % W} cy={(i * 157) % 900 + 120} r={(i % 3) + 2} fill="#fff" opacity={.4 + .6 * Math.abs(Math.sin(t * 2 + i))} />)}
    <circle cx={820} cy={420} r={70} fill="#f6edc6" />{[0, 160, 300, 470, 640, 820, 960].map((x, i) => <rect key={i} x={x} y={FLOOR - 200 - (i * 97) % 260} width={140} height={400} fill="#151a3a" />)}{floor('#22263f', '#000')}</g>,
  classroom: () => <g>{wall('#efe6cf')}<rect x={140} y={480} width={800} height={420} rx={10} fill="#2e5a46" stroke="#8a5c36" strokeWidth={18} />{floor('#b88a5a')}</g>,
  stage: ({ t = 0 }) => <g><rect x={X0} y={Y0} width={WW} height={H + 1600} fill="#1c1626" />
    <path d={`M540,0 L${140 + Math.sin(t) * 20},${FLOOR} L${940 + Math.sin(t) * 20},${FLOOR}Z`} fill="#fff3b0" opacity={.22} />
    <path d="M0,0 L180,0 C140,600 200,1100 120,1500 L0,1500Z M1080,0 L900,0 C940,600 880,1100 960,1500 L1080,1500Z" fill="#a8242e" stroke={INK} strokeWidth={6} />{floor('#5a3a2a')}</g>,
  gym: () => <g>{wall('#dfe4ea')}<rect x={X0} y={700} width={WW} height={60} fill="#072016" />{floor('#a8825a')}</g>,
};
