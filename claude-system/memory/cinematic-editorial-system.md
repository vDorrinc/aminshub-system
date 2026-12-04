---
name: cinematic-editorial-system
description: "Cinematic Editorial (museum/gallery mixed-media) video system built 3 Dec 2026 — engine C:\\Meftahul Amin\\cine\\cinekit, skill ~/.claude/skills/cinematic-editorial, template project cine/projects/moslin-sample"
metadata:
  node_type: memory
  type: project
  originSessionId: 7eb175c3-7b2f-4343-809a-0004aeb9f430
  modified: 2026-12-04T00:16:30.969Z
---

On 2–3 Dec 2026 the user asked for a reusable "Cinematic Editorial Motion Design & Mixed-Media Storytelling" skill, built from the r3 "The Scream" reel (file `Reference/klickpin-home-office-decor.mp4`, renamed 4 Dec 2026 from the long Klickpin name; the user called it "the attached reference video", but nothing was attached).

**What exists:**
- **Engine:** `C:\Meftahul Amin\cine\cinekit` (Python, Pillow and numpy feeding FFmpeg, plus an Edge/Playwright typesetter for Bangla, because Pillow has no raqm).
- **Breakdown:** `cine/STYLE-BREAKDOWN.md`.
- **Skill:** `~/.claude/skills/cinematic-editorial/SKILL.md`.
- **Template project:** `cine/projects/moslin-sample`, a 26 s muslin hook in 16:9. It contains `build.py`, `sound_plan.json` and `STORYBOARD.md`.

**Why:** the user wants this to become a repeatable production system for Amin's Hub history and culture videos.

**How to apply:**
- When the user names this style (gallery, museum, archival editorial), load the skill.
- Write the storyboard and review stills (`build.py --still`) before rendering.
- Render speed is about 0.4–1.4 s per frame per core after the Pillow-LUT finisher rewrite.
- Procedural assets stand in for archival images. Ask before downloading any public-domain images.

Related: [[sound-design-standard]], [[reference-style-guide]], [[story-film-style]], [[captioned-only-output]].
