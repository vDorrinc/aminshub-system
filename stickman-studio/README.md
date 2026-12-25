# Stickman Shorts Studio

Voice-free, faceless 9:16 stickman Shorts (1080 x 1920, 20–45 s, English on-screen text, music + SFX).
Remotion + React draw the frames, Python makes the sound, FFmpeg checks the result.
**One story JSON = one video.** No scene code is written per video.

## Make a video (one command)
```powershell
cd "C:\Meftahul Amin\stickman-studio"
npm run make -- snooze
```
Output in `out/`: `snooze.mp4`, `snooze-qc.jpg` (contact sheet), `snooze-qc.json` (checks), `snooze-stills.jpg`, `snooze-cues.txt` (sound cue list).

New video: `npm run new -- my-idea` → edit `stories/my-idea.json` → `npm run make -- my-idea --stills` (fast look) → `npm run make -- my-idea`.
Live preview while editing: `npm run studio`.

With Claude: say **"stickman-director: make a short about <topic>"**. The director skill runs the 13 steps with the other four skills.

## Architecture
```
stickman-studio/
  stories/<slug>.json        the whole video as data (format: docs/STORY-FORMAT.md)
  stories/_template.json     6-scene skeleton used by `npm run new`
  characters.json            recurring cast entries to copy into stories
  src/index.jsx, Root.jsx    one Remotion composition "Short"; length comes from the story
  src/studio/
    theme.js                 frame, floor, safe area, palette, font, default sizes
    rig/pose.js              one skeleton (DIM), 30 named poses, procedural actions, IK-free forward kinematics with auto grounding
    rig/Stickman.jsx         the character: body + 14 face moods + hair + accessories + held item
    track.js                 keyframe tracks: numbers glide, words switch, poses blend
    Scene.jsx                generic scene: background, props, actors, fx, bubbles, camera, shake, captions, transition
    Short.jsx                scenes in a row (0.4 s overlap for transitions) + audio + brand logo top-left (default on)
    props.jsx                28 props + 11 held items
    backgrounds.jsx          10 sets (edge-proof for camera moves)
    fx.jsx                   17 effects, speech bubble, kinetic caption
  tools/
    make.mjs                 validate → audio → stills → render → QC  (the one command)
    audio.py                 code-made music by mood sections + automatic and manual SFX, -14 LUFS / -1 dBTP
    stills.mjs               contact sheet of chosen moments
    qc.mjs                   size, fps, codec, length, audio, full decode, loudness, peak, black frames, no-voice, text list
    new.mjs, lib.mjs         new story; shared helpers + validator (reads names straight from the source)
  public/audio, public/brand generated audio, brand logo (logo.png)
  out/                       renders and reports (not in git)
```

## Skills (in ~/.claude/skills, synced to claude-system/skills)
| skill | job |
|---|---|
| stickman-director | runs the 13-step workflow and the approval gates |
| stickman-storyboard | topic → hook → beat sheet → storyboard table → scene skeleton |
| stickman-character | cast design and consistency, rig extensions |
| stickman-animation | tracks, camera, props, backgrounds, fx; adding library pieces; Three.js |
| shorts-editor | transitions, captions, music, SFX, render, QC checklist |

## Notes
- Font: Segoe UI Black (Windows system font) for captions and bubbles.
- Three.js is not installed. Add `@remotion/three three @react-three/fiber` only when a 3D prop is needed (ask first: download).
- Remotion is free for individuals and companies up to 3 people. A bigger company needs a Remotion company licence.
- Not in git: `node_modules/`, `out/`, `public/audio/*.wav`. Re-create with `npm install` and `npm run make`.
