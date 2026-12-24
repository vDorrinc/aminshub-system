---
name: stickman-animation
description: Animates a stickman Short in stickman-studio - actor tracks (poses, actions, moods, movement), camera, props, backgrounds and effects in stories/<slug>.json - and adds new reusable poses, props, backgrounds or Three.js elements to the engine. Use for scene-by-scene animation of a stickman video or extending the animation library.
---

# Stickman Animation

Engine: `C:\Meftahul Amin\stickman-studio\src\studio`. Reference of every name: `docs/STORY-FORMAT.md`. Animate by writing data, not code.

## How motion works
- Pose library (`rig/pose.js` POSES) gives the shape; poses blend over 0.22 s.
- Actions add procedural motion on top: walk, run, wave, talk, nod, shake, tremble, type, dance, jump, breathe (default idle sway). Blink is automatic.
- Feet are auto-grounded: crouch, sit, kneel and walking bob all keep a foot on the floor.
- Numbers move from the keyframe just before the target: `[{t:1, action:'walk'}, {t:2.5, x:800, action:'breathe'}]` walks 1.0-2.5 s. Runs: add `"ease":"linear"`.
- Facing flips automatically when moving.

## Scene recipe
1. `bg` + 1-4 props that tell the place at a glance.
2. Actors: start pose, then 2-4 keyframes. Something moves in every second (walk in, react, gesture). Avoid a still frame longer than 0.8 s.
3. Acting = pose + mood + fx together: shock pose + shock face + exclaim + shake; sad pose + sad + sweat; cheer + joy + confetti.
4. Camera: slow push-in (zoom 1 -> 1.1) on emotional beats, punch zoom (1.4-1.6) for close-ups, shake on impacts.
5. Anticipation: lean back (pose crouch/shock) 0.2 s before a big action.
6. Timing: reaction 0.3-0.5 s after the cause; hold the punchline 1-1.5 s.

## Layout
- Floor at y 1500. Standing actor ~610 px tall. Two actors: x ~290 and ~800. One actor: x 420-640.
- Keep faces between y 850 and 1150 so captions (y 250-600) and the app buttons (bottom 360 px, right edge) stay clear.
- Lying in bed: `pose: lie`, actor x = feet position, y = mattress top - 40.

## Extending the library (reusable, never one-off)
- Pose: add to POSES (angles in degrees; 0 = limb straight down, + = toward facing; forearm/shin relative).
- Prop: add a component to `PROPS` in `props.jsx` (origin bottom-centre, props get `t` and `p` for animation). Held item: `HELD` (origin = hand).
- Background: add to `BACKGROUNDS` in `backgrounds.jsx`; use `wall()/floor()/sky()` so camera moves never show an edge.
- Effect: add to `FX` in `fx.jsx` (gets `k` = seconds since start).
- The validator reads these objects, so new names work at once. Check with `npm run make -- <slug> --stills`.
- Three.js: only when a 3D object clearly helps (globe, spinning coin, 3D chart). Install `@remotion/three three @react-three/fiber` (ask the owner first: download), wrap it in a prop component using `<ThreeCanvas>`, and keep it inside one prop so stories stay data-only.
