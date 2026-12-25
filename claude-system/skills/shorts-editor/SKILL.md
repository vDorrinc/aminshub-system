---
name: shorts-editor
description: Edits and finishes a voice-free stickman Short in stickman-studio - transitions, captions, music sections, sound effects and sync, render with one command, and the full QC checklist before the owner sees it. Use for the sound, text, render and quality-check steps of a stickman video, or to fix a rendered stickman Short.
---

# Shorts Editor

## Transitions (scene field `transition`)
cut, whip, whipLeft, slideUp, zoom, iris, flash, dip. Each scene plays 0.4 s under the next, so whips and irises reveal over the old scene.
- Time jumps or reveals: flash. Fast action / place change: whip or whipLeft (alternate). Into a close-up: zoom. New chapter: iris. Mood drop: dip. Same place, new moment: cut.
- Do not use the same transition twice in a row.

## Captions
- Max 8 words, `*word*` highlights one key word in yellow. Styles: pop (default, word by word), stamp (one-word punch: "No time!"), title (big). Positions: top (default), upper, center.
- Caption by 0.5 s in the first scene. 4-8 text moments per video. Sentence case, check spelling.

## Music (`music.sections`)
Moods playful, happy, tense, sad, hush. Change mood at story turns (setup -> problem -> payoff). Put `hush` for 1-3 s before a reveal, then switch to happy/playful on the payoff. bpm 100-120.

## Sound effects
Mostly automatic from events (see docs/STORY-FORMAT.md "Sound"). Add manual `sfx` only for things the engine cannot infer: alarm, snore, engine, coin, buzz. Fewer is better: 1-2 effects per second at most. Ambience from `sfx-kit` at -26 to -32 LUFS. The cue list is written to `out/<slug>-cues.txt`: read it to check sync.

## Render: one command
```powershell
cd "C:\Meftahul Amin\stickman-studio"
npm run make -- <slug>
```
validate -> audio (`public/audio/<slug>.wav`, -14 LUFS / -1 dBTP) -> stills sheet -> Remotion render (h264, bt709, yuv420p, AAC 256k) -> QC. Fast loop while editing: `npm run make -- <slug> --stills`.

## QC checklist (the video is not done until all are true)
Automatic (`out/<slug>-qc.json`): 1080x1920, 30 fps h264 yuv420p, 20-45 s and matches story, AAC audio, full decode with no errors, -14 LUFS +-1, true peak <= -1 dBTP, no black gaps, no voice.
By eye (open `out/<slug>-qc.jpg`, then watch the MP4 once):
- character consistency (same colours/hair every scene), continuity (positions match across cuts),
- scene timing (nothing static > 0.8 s, punchline held), text spelling (QC prints every word), text inside the safe area,
- sound sync (cues on the action), nothing cut off by the frame.
Fix in the story JSON and re-run. Then send the MP4 and a post caption (2-3 lines, English, 3 hashtags) to the owner. The owner posts it.

## Brand (every Short)
- The Amin's Hub round logo sits top-left on every Short by default (Short.jsx, `public/brand/logo.png`). Logo only: no bar, no name text.
- Brand colours have priority: deep green `#072016`, gold `#E7C037`, white. Captions are white with a green outline and gold highlights; stamp labels are gold. Pick `gold` / `brandGreen` for signs, props and accents before other colours.
- QC: check the logo is visible and nothing important (caption, face) sits under it (top-left 54-220 px).
