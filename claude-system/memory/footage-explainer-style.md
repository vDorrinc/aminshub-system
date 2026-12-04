---
name: footage-explainer-style
description: "Footage Explainer" = the user's named long-form style used before Paper Grid (Pexels video B-roll, cartoon host on green screen, editing-playbook effects, single-line animated captions); build it this way when the user names it
metadata:
  type: feedback
---

On 1 Dec 2026 the user asked me to name the style of the earlier long videos (NZ "নিউজিল্যান্ড দেশ কেমন?" and Bidesh "বিদেশ যেতে কি কি লাগে?"). When they say **"Footage Explainer style"** (or "Footage Explainer"), edit the video this way.

**Look**
- Format: 1920×1080 long-form, made in HyperFrames.
- B-roll: full-screen **Pexels stock video** cut every ~4 s, with a slow Ken Burns zoom (1.0↔1.12).
- Host: the user's cartoon host (CAST.host, `rig.js`) for the intro, section moments and outro. It's rendered on green #00b140 and keyed with ffmpeg `colorkey=0x00b140:0.28:0.06,despill`, or appears as a picture-in-picture.
- Effects from [[editing-effects-playbook]]:
  - zoom-through cuts, snap zoom text slams
  - zoom portal, dolly zoom, frame break
  - magazine cover, orbit, liquid-glass stat cards
  - chat takeover, phone mock-up, paper cutout
  - growth chart, headline stack, checklist pop
- Overlay cards: dark cards with a gold left border, plus "ⓘ নোট" correction cards for outdated or unverified spoken facts.
- **Captions:** Baloo Da 2 800, white with a black stroke, numbers in yellow, at the bottom (92 px), **one line only** (3–6 words). The user rejected two-line captions.
- Logo top-left.

**How to build it (reuse these files)**
- Template: `shorts/bidesh/work/build.py`, which holds the PLAN of clips and effects, the overlay helpers and the captions. The project is `shorts/bidesh-edit`.
- Clips:
  - Pexels videos via `curl https://www.pexels.com/download/video/{id}/`, trimmed to 10 s at 1080p.
  - Download in parallel with `dl1.sh` (xargs -P 4, `--speed-limit`, retries).
  - Ask the user before downloading, for each video.
  - Check the clips for off-topic or misleading shots (e.g. foreign passports, empty tables).
- Host: `bidesh/hostweb` (green mode) rendered with `render.mjs` from PowerShell (msedge Playwright).
- Timing: `bidesh/work/align.py`.
- Audio: `bidesh/work/mix_v2.py` plus `sound_plan.json`, following [[sound-design-standard]], mastered to −14 LUFS.
- Render: about 30 min for 4.5 min of video, so keep the PC awake.
- Afterwards: clean up as in [[captioned-only-output]].

**Difference from [[paper-grid-style]]:** Footage Explainer is real moving footage plus the host, with captions at the bottom. Paper Grid is a paper background with stills, where the kinetic text is the main visual.
