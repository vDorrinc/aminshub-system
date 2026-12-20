---
name: bangla-orbit-shorts
description: "Cartoon Shorts cut from Amin's Hub episodes go to the user's other channel Bangla Orbit (@Banglaorbit), not Amin's Hub; builder shorts/cartoon-shorts"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-20T23:25:22.268Z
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
- **Studio upload:** Bangla Orbit is not monetised, so the flow is Details, Video elements, Checks, Visibility.
  - Always type the date into the date textbox (open the date picker, triple-click, type "Dec 23, 2026", Enter), even when the default already shows the right day. On 20 Dec the default was left, and the Padma Short saved as the next day even though the confirmation box said 21 Dec. Read the date back in the Shorts list afterwards.
  - The channel's upload defaults put Facebook group and page text in the description. Clear the box, then retype: own text first, the channel text after the sources.
  - Over 10 MB: split the file into 9 MB parts and send them through an injected `#__chunk` file input (see [[luggage-32kg-project]]).
  - Pick the time from the list: typing it does not stick.
  - The first Schedule click often only closes the list, so click Schedule again.
  - Never press Escape: it closes the dialog and saves a draft.
  - The confirmation can say "Video published" for a scheduled Short. Confirm in the Shorts list.
- **Done 10 Dec:** 6 Shorts scheduled from 12 to 29 Dec. The IDs are in the upload package.
- Related: [[weekly-cartoon-story-slot]], [[luggage-32kg-project]].
