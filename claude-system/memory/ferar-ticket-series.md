---
name: ferar-ticket-series
description: "Ferar Ticket 3-episode 2D cartoon drama: per-character ElevenLabs voices, multi-voice pipeline, Ep1+Ep2 done 6 Dec 2026"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-06T11:09:11.100Z
---

"ফেরার টিকিট" (shorts/ferar-ticket) is an original 3-episode 2D cartoon story, 16:9 long-form. Ep1 (5:04), Ep2 (4:09) and Ep3 (4:58, ep3/Ferar-Ticket-Ep3.mp4, ends with the 3-check visa list) all rendered 6 Dec 2026. Ep3 uploaded 6 Dec (https://youtu.be/Oke7KqtDxHw), scheduled public 9 Dec 2026 14:00 GMT = 8 pm BD; package youtube/upload-ferar-ticket-ep3.md. If Studio opens on "Amin Adventures", switch account to Amin's Hub (UCwOpjWiz8voswsAwP1xTyxQ) via avatar → Switch account. Next: user wants a weekly প্রবাসী cartoon-story slot; vidIQ-checked idea ranking in youtube/probashi-story-ideas-research.md. Ep1 uploaded **Private** 6 Dec 2026 (https://youtu.be/mYY6w53jaDE, playlist "ফেরার টিকিট: কার্টুন গল্প"); scheduled public 6 Dec 2026 09:00 GMT. Ep2 (https://youtu.be/2OLxvJS1WCU) scheduled public 8 Dec 2026 14:00 GMT = 20:00 BD (user's chosen slot: 8 pm Bangladesh time; Studio offers no Dhaka zone, so use GMT +6 h maths). Upload method: Chrome chunk upload (see youtube/upload-ferar-ticket-ep1.md). Bangla typed into Studio can garble conjuncts, so re-read the description after saving. Extra voices: dalalman = Kupjoler Manush, bhai = Aslam Hasib (added with approval).

The user wants **every character in their own voice** (asked 5 Dec 2026). With approval, 5 Bangladeshi-accent library voices were added to the user's ElevenLabs account. The mapping is in `shorts/ferar-ticket/voices.json`: narrator = Amin (cloned), মিতু = Israt, মা = Farzana, হাশেম সাহেব = Rakib, মজনু = Huzaifa, শাওন = Sabbir.

**Why:** a single narrator voice reading the dialogue felt flat. Account voices besides Amin are all US/UK-accent.

**How to apply:** for each episode:
1. Write `epN/lines.json` (speaker, text segments).
2. Run `tools/tts_lines.py`, then `tools/assemble.py`. It loudness-matches the voices, writes `talk.js` (TALK + MAP) and the timing.
3. Then `ep_audio.py`, `mix.py`, `render.mjs`, `finish.sh`.

In `main.js`, idle motion must use `NF` (the real frame); story cues use the mapped `f`. Otherwise the image freezes during long pauses.

Related: [[bangla-cartoon-video-style]], [[sound-design-standard]].

**Thumbnails v2 (8 Dec 2026):** all 3 episodes were redesigned in the new bold-text-left style (`thumb2.js` per episode, template `tools/thumb2.tpl.js`) and uploaded. The rig.js files in all episodes now honour `noDot`; ma, maOld, mituS and mituH have `noDot: true`, because this is a Muslim family and they should not have a bindi. The rendered Ep1–3 MP4s still contain the old bindi frames: a re-render is needed to remove them from the videos.
