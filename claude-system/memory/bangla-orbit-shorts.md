---
name: bangla-orbit-shorts
description: "Cartoon Shorts cut from Amin's Hub episodes go to the user's other channel Bangla Orbit (@Banglaorbit), not Amin's Hub; builder shorts/cartoon-shorts"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-10T18:19:40.881Z
---

On 10 Dec 2026 the user decided that Shorts cut from the cartoon episodes go to their other channel **Bangla Orbit** (@Banglaorbit, about 1.7K subs), not to Amin's Hub. The user chose a Bangla Orbit label plus a "full story" link to the Amin's Hub video.

**Why:** the user wants Amin's Hub to stay long-form and cartoon only. The Shorts are a feeder from the second channel.

**How to apply:**
- **Builder:** `shorts/cartoon-shorts/build.py`.
  - Layout: 9:16, blurred backdrop, the scene crop at 1600x1010+160+70, a hook title block and Bangla captions timed from timing2.json.
  - `BRAND` sets the label.
  - Run it through the PowerShell tool, because the Edge overlay render fails from Bash.
  - A short clip can land below −14 LUFS after single-pass loudnorm; m1 needed +1.9 dB.
- **Upload package:** `youtube/upload-bangla-orbit-shorts-dec.md` holds the titles, dates (Sat/Tue 09:00 GMT) and the description.
- **Chrome:** on 10 Dec, Chrome was signed in to a different Google account (Maxed Out What If / Laura channels), which has neither Amin's Hub nor Bangla Orbit. The user signs in themselves.
- Related: [[weekly-cartoon-story-slot]], [[luggage-32kg-project]].
