// Skeleton, named poses and procedural actions. One skeleton for every character = consistent proportions.
// Angles in degrees. 0 = limb hangs straight down. Positive = swings toward the way the character faces.
// Forearm (bFA/fFA) and shin (bSh/fSh) angles are relative to the upper limb.
// b* = back (far) limb, f* = front (near) limb. lean = torso tilt, tilt = head tilt, rot = whole body roll.
export const DIM = { head: 44, neck: 12, torso: 150, upper: 76, fore: 70, thigh: 88, shin: 86 };

const P = (o) => ({ lean: 0, tilt: 0, rot: 0, lift: 0, bUA: -8, bFA: 10, fUA: 8, fFA: 10, bTh: -4, bSh: 0, fTh: 4, fSh: 0, ...o });
export const POSES = {
  idle: P({}),
  stand: P({ bUA: -4, bFA: 4, fUA: 4, fFA: 4 }),
  wave: P({ fUA: 130, fFA: 30 }),
  point: P({ fUA: 92, fFA: 0, lean: 4 }),
  pointUp: P({ fUA: 135, fFA: 30 }),
  cheer: P({ bUA: -140, bFA: -15, fUA: 140, fFA: 15 }),        // arms in a V, clear of the head
  fist: P({ fUA: 120, fFA: 40, bUA: -15, bFA: 40 }),
  shrug: P({ bUA: -55, bFA: 110, fUA: 55, fFA: -110, tilt: 10 }),
  think: P({ fUA: 25, fFA: 140, tilt: -8, bUA: 20, bFA: 90 }),
  facepalm: P({ fUA: 35, fFA: 150, tilt: 18, lean: 8 }),
  sad: P({ lean: 12, tilt: 22, bUA: 0, bFA: 0, fUA: 2, fFA: 0 }),
  tired: P({ lean: 18, tilt: 16, bUA: 4, bFA: 0, fUA: 6, fFA: 0, bTh: -2, fTh: 2 }),
  shock: P({ lean: -10, bUA: -70, bFA: -40, fUA: 75, fFA: 40, bTh: -12, fTh: 12 }),
  scared: P({ lean: -12, bUA: 120, bFA: 70, fUA: 110, fFA: 75, bTh: 20, bSh: -40, fTh: 30, fSh: -45 }),
  angry: P({ lean: 8, bUA: -14, bFA: 30, fUA: -6, fFA: 40, bTh: -10, fTh: 10 }),
  hands: P({ bUA: 45, bFA: 55, fUA: 50, fFA: 50 }),          // holding something in front
  hold: P({ fUA: 45, fFA: 55 }),
  phone: P({ fUA: 30, fFA: 128, tilt: 10 }),
  sit: P({ bTh: 88, bSh: -88, fTh: 84, fSh: -84, bUA: 10, bFA: 40, fUA: 14, fFA: 40 }),
  typing: P({ bTh: 88, bSh: -88, fTh: 84, fSh: -84, lean: 6, bUA: 42, bFA: 62, fUA: 48, fFA: 58 }),
  sleepSit: P({ bTh: 88, bSh: -88, fTh: 84, fSh: -84, tilt: 34, lean: 10, bUA: 6, fUA: 10, fFA: 30 }),
  crouch: P({ lean: 28, bTh: 72, bSh: -120, fTh: 62, fSh: -112, bUA: 40, fUA: 50 }),
  jump: P({ bTh: 30, bSh: -70, fTh: 55, fSh: -75, bUA: -140, bFA: -15, fUA: 140, fFA: 15 }),
  lie: P({ rot: -90, bUA: 10, fUA: -10, fFA: 20 }),      // lying on the back (feet point away from facing side)
  lieSide: P({ rot: 90, bTh: 20, bSh: -30, fTh: 10, fSh: -20 }),
  run: P({ lean: 16, bUA: -30, bFA: 80, fUA: 30, fFA: 80 }),
  walk: P({}),
  bow: P({ lean: 55, tilt: 10, bUA: 20, fUA: 25 }),
  dance: P({ bUA: -130, bFA: -40, fUA: -40, fFA: 80 }),
  kneel: P({ bTh: 0, bSh: -90, fTh: 90, fSh: -90, lean: 4 }),
  tug: P({ lean: -16, tilt: -6, bUA: 78, bFA: 6, fUA: 84, fFA: 4, bTh: -22, bSh: 10, fTh: 26, fSh: -8 }),   // leaning back, pulling a rope held in front
};

export const mixPose = (a, b, k) => { const o = {}; for (const key in a) o[key] = a[key] + ((b[key] ?? a[key]) - a[key]) * k; return o; };

// Procedural actions layered on the pose. t = scene seconds, seed keeps characters out of sync.
export function applyAction(p, action, t, seed = 0) {
  const s = (f, ph = 0) => Math.sin(t * f * Math.PI * 2 + seed + ph);
  const o = { ...p };
  switch (action) {
    case 'walk': { const w = s(1.7); o.bTh += 26 * w; o.fTh -= 26 * w; o.bSh -= 34 * Math.max(0, -w); o.fSh -= 34 * Math.max(0, w); o.bUA -= 18 * w; o.fUA += 18 * w; o.lean += 3; break; }
    case 'run': { const w = s(2.8); o.bTh += 48 * w; o.fTh -= 48 * w; o.bSh -= 75 * Math.max(0, -w); o.fSh -= 75 * Math.max(0, w); o.bUA -= 45 * w; o.fUA += 45 * w; o.lean = Math.max(o.lean, 18); o.bFA = 85; o.fFA = 85; break; }
    case 'wave': o.fFA += 28 * s(2.2); break;
    case 'talk': o.fUA += 10 * s(.9); o.fFA += 14 * s(.9, 1); o.tilt += 3 * s(.6); break;
    case 'nod': o.tilt += 9 * s(2); break;
    case 'shake': o.tilt += 8 * s(3); break;            // head shake "no"
    case 'tremble': o.lean += 2.5 * s(9); o.bUA += 4 * s(11); o.fUA += 4 * s(10); break;
    case 'type': o.bFA += 9 * s(6); o.fFA += 9 * s(6, 2); break;
    case 'dance': { const w = s(1.6); o.bUA = -(115 + 25 * w); o.fUA = 115 - 25 * w; o.lean = 8 * w; o.bTh += 12 * w; o.fTh -= 12 * w; break; }
    case 'jump': { const k = ((t * 1.6 + seed * .1) % 1); o.lift = Math.max(0, Math.sin(k * Math.PI)) * 130; break; }
    case 'breathe': default: o.lean += 1.2 * s(.35); break;
  }
  return o;
}

const rad = (d) => d * Math.PI / 180;
const down = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
const up = (a) => [Math.sin(rad(a)), -Math.cos(rad(a))];
// Forward kinematics. Feet origin at (0,0); the lower foot always touches the ground (auto grounding).
export function solve(p, scale = 1) {
  const D = DIM, ext = (a1, a2) => D.thigh * Math.cos(rad(a1)) + D.shin * Math.cos(rad(a1 + a2));
  const hipH = Math.max(ext(p.bTh, p.bSh), ext(p.fTh, p.fSh), 20);
  const hip = [0, -hipH - (p.lift || 0)];
  const add = (a, v, l) => [a[0] + v[0] * l, a[1] + v[1] * l];
  const sh = add(hip, up(p.lean), D.torso);
  const head = add(sh, up(p.lean + p.tilt), D.neck + D.head);
  const limb = (root, a1, a2, l1, l2) => { const j = add(root, down(a1), l1); return [root, j, add(j, down(a1 + a2), l2)]; };
  const k = (pt) => [pt[0] * scale, pt[1] * scale];
  const pack = (arr) => arr.map(k);
  return {
    hip: k(hip), sh: k(sh), head: k(head), r: D.head * scale,
    bArm: pack(limb(sh, p.bUA, p.bFA, D.upper, D.fore)), fArm: pack(limb(sh, p.fUA, p.fFA, D.upper, D.fore)),
    bLeg: pack(limb(hip, p.bTh, p.bSh, D.thigh, D.shin)), fLeg: pack(limb(hip, p.fTh, p.fSh, D.thigh, D.shin)),
    lean: p.lean, tilt: p.tilt, rot: p.rot,
  };
}
