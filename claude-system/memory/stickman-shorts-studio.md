---
name: stickman-shorts-studio
description: Stickman Shorts Studio at stickman-studio/ - Remotion engine for voice-free English 9:16 stickman Shorts (20-45 s) for the owner's FB profile; one story JSON per video, npm run make -- <slug>
metadata:
  type: project
---

Built 24 Dec 2026 at the owner's request (their spec: "AI Stickman Shorts Studio", USA/worldwide, English text, no voice, Remotion + React + FFmpeg). The owner chose to install Remotion (4.0.551, plus its headless Chrome). Videos go to the owner's **own Facebook profile**, so there is no channel logo by default (`brand.logo` slot is optional).

How to use: skill `stickman-director` runs the 13 steps with `stickman-storyboard`, `stickman-character`, `stickman-animation`, `shorts-editor`. Command: `cd stickman-studio; npm run make -- <slug>` (validate, code-made music and SFX, stills, render, QC). New story: `npm run new -- <slug>`. Sample: `stories/snooze.json`. Format: `stickman-studio/docs/STORY-FORMAT.md`.

**Why:** the owner wants a repeatable studio, not one-off scenes. This is separate from the Bangla [[stickman-compare-style]] (canvas engine, Amin's Hub brand).

**How to apply:** extend the libraries (poses, props, backgrounds, fx) instead of writing scene code. Characters must stay original. Three.js is not installed; ask before adding it (download). Never post: the owner uploads after approving. Related: [[ask-editing-style-first]].
