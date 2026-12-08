---
name: luggage-32kg-project
description: "৩২ কেজির লাগেজ" 4:40 cartoon story #2 (shorts/luggage), scheduled Fri 18 Dec 2026; pipeline notes and upload tricks
metadata:
  type: project
  modified: 2026-12-08T15:47:38.631Z
---

"৩২ কেজির লাগেজ" is weekly cartoon story #2. It was built on 8 Dec 2026 in `shorts/luggage/ep1`, from a copy of the [[mayer-voice-project]] pipeline: base.js plus shots.js, joined into main.js.

**Setup:**
- Cast: mizan (+ mizanW work / mizanY young), abba, rasel, shila, tuhin.
- Voices are in `voices.json`; all are voices already in the account.
- Runtime is 4:40, shorter than the 6 minutes planned. The user accepted the script as it was.

**Status:**
- Uploaded as https://youtu.be/R0cnkbfu8g0.
- Scheduled for Fri 18 Dec 2026, 09:00 GMT.
- In playlist প্রবাসীর গল্প.
- Package: `youtube/upload-luggage-18-dec.md`.
- The pinned comment still needs user OK once the video is public.

**Audio fix (8 Dec):** the first upload used mix.py and the narrator was too quiet. It was remixed with `tools/mix2.py` (−13.8 LUFS) and re-uploaded as R0cnkbfu8g0; the old one was deleted. Use "Reuse details" in the upload dialog to copy metadata from the earlier video.

**Pipeline gotchas:**
- **Upload:** files over 10 MB can't go through `file_upload` in one call.
  1. `split -b 9000000` the MP4.
  2. Upload each part, one call per part, to an injected `#__chunk` input that pushes to `window.__parts`.
  3. Build `new File(parts)` and set it on Studio's file input via DataTransfer.
- **Description typing:** a long description freezes the Studio tab for about 60 s. Wait; it finishes.
- **Schedule date:** triple-click the date textbox and type "Dec 18, 2026" + Enter. For the time, `scroll_to` the option ref and click it. The Studio time zone is Europe/London, so 9:00 AM = 3 PM BD.

Related: [[weekly-cartoon-story-slot]].
