---
name: paper-grid-style
description: "Paper Grid" = the user's named long-form editing style (grid-paper background, word-by-word Bangla kinetic text, tilted photo cards, red colour blocks); when the user says "Paper Grid style" build the video exactly this way
metadata:
  type: feedback
---

On 1 Dec 2026 the user asked me to name and remember the editing style of the Caregiver and "UK কেমন দেশ" videos. When they say **"Paper Grid style"** (or "Paper Grid"), edit the video this way without asking about the look.

**Look**
- Format: 1920×1080 long-form, made in HyperFrames.
- Background: light grid paper with a soft vignette. The logo sits top-left the whole time.
- Text: narration appears word by word with a blur-in, in Baloo Da 2 800, black. Numbers and keywords are blue (#2453ff).
  - One line only, at most 4 words per group.
  - The font size is fitted to the zone width.
  - This text is the caption layer; don't add separate captions.
- Text zones:
  - **L:** text on the left, props on the right.
  - **CB:** text low and centred, props across the top.
  - **RED:** a full red block with white text and yellow accents, for twists such as "কিন্তু…", "আসলে তা নয়", "নিশ্চয়তা নেই".
- Props:
  - tilted Pexels photo cards (white border, dark label tag)
  - paper sticky notes with tape
  - rubber stamps
  - SVG UK and Japan flags (never emoji flags)
  - number counters with Bangla digits
  - chat bubbles, a dashed blue ring
  - a checklist clipboard, a timeline bar, exam papers
  - chapter titles (big, blur-in)
- Fact handling: corrections and source chips appear in a small "ⓘ" note top-right whenever a spoken figure is outdated or unverified. The voice itself is never edited.

**How to build it (reuse these files)**
- Template: `shorts/caregiver/work/build.py`. For a new video, copy the method in `shorts/ukkemon/work/`:
  - `plan_uk.py` holds the header, the RED and MODES timings, the ACC keyword set and the PLAN of prop calls.
  - `make_build.py` splices the plan into the template.
- Timing: `shorts/bidesh/work/align.py`, run with silencedetect at −35 dB, d=0.22. Whisper doesn't work for Bangla here.
- Checks:
  - `hyperframes check` and fix the content_overlap errors (text_occluded on photo stamps is a known false positive).
  - Snapshot about 30 frames to review.
  - Render with `-q standard`. It takes about 4 min per minute of video, so keep the PC awake.
- Audio: `mix.py` plus `sound_plan.json` from the same folders, following [[sound-design-standard]].
  - 5–7 music sections: nebula, level, event_horizon.
  - SFX: a bass hit on each red block, a sweep on each chapter, one reverse impact on the main payoff after a music dropout.
  - Master to −14 LUFS / −1 dBTP.
- Photos:
  - Pexels downloads need the user's OK for each video.
  - Fetch the IDs from pexels.com search HTML in the browser, then download from images.pexels.com at w=1600 and make a contact sheet.
  - Avoid off-topic currency or foreign passports.
- Afterwards: delete the audio stems, master.wav and snapshots, as in [[captioned-only-output]]. Write the metadata package to `youtube/upload-<slug>.md`.

**Why:** the user liked this look (based on reference reel r1, see [[reference-style-guide]]) and wants it as a reusable named style.
