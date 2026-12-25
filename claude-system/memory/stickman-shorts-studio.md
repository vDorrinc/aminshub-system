---
name: stickman-shorts-studio
description: Stickman Shorts Studio at stickman-studio/ - Remotion engine for voice-free English 9:16 stickman Shorts (20-45 s) for the owner's FB profile; one story JSON per video, npm run make -- <slug>
metadata:
  type: project
---

Built 24 Dec 2026 at the owner's request (their spec: "AI Stickman Shorts Studio", USA/worldwide, English text, no voice, Remotion + React + FFmpeg). The owner chose to install Remotion (4.0.551, plus its headless Chrome). Videos go to the owner's **own Facebook profile**.

**Brand (owner, 25 Dec 2026):** "amar branding logo color ta ke beshi priority dibe. ar amar logo ta ager video gulor moto top left e use korbe." So every studio Short shows the round MA logo top-left (`public/brand/logo.png`, 150 px, white ring, logo only, no bar) and uses the brand colours from [[amins-hub-brand-kit]]: captions white with a deep-green outline, highlights and stamp labels gold, phone screens green. When picking sets, props and signs, prefer brand green and gold (e.g. the gym stripe is brand green, the EXIT sign is gold). `"brand": false` hides the logo only if the owner asks.

How to use: skill `stickman-director` runs the 13 steps with `stickman-storyboard`, `stickman-character`, `stickman-animation`, `shorts-editor`. Command: `cd stickman-studio; npm run make -- <slug>` (validate, code-made music and SFX, stills, render, QC). New story: `npm run new -- <slug>`. Sample: `stories/snooze.json`. Format: `stickman-studio/docs/STORY-FORMAT.md`.

**Why:** the owner wants a repeatable studio, not one-off scenes. This is separate from the Bangla [[stickman-compare-style]] (canvas engine, Amin's Hub brand).

**How to apply:** extend the libraries (poses, props, backgrounds, fx) instead of writing scene code. Characters must stay original. Three.js is not installed; ask before adding it (download). Never post: the owner uploads after approving. Related: [[ask-editing-style-first]].
