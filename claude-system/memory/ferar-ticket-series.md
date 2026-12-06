---
name: ferar-ticket-series
description: "Ferar Ticket 3-episode 2D cartoon drama: per-character ElevenLabs voices, multi-voice pipeline, Ep1+Ep2 done 6 Dec 2026"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-06T00:04:43.994Z
---

"ফেরার টিকিট" (shorts/ferar-ticket) is an original 3-episode 2D cartoon story, 16:9 long-form. Ep1 (5:04) and Ep2 (4:09) rendered 6 Dec 2026; Ep3 still to make. Extra voices: dalalman = Kupjoler Manush, bhai = Aslam Hasib (added with approval).

The user wants **every character in their own voice** (asked 5 Dec 2026). With approval, 5 Bangladeshi-accent library voices were added to the user's ElevenLabs account. The mapping is in `shorts/ferar-ticket/voices.json`: narrator = Amin (cloned), মিতু = Israt, মা = Farzana, হাশেম সাহেব = Rakib, মজনু = Huzaifa, শাওন = Sabbir.

**Why:** a single narrator voice reading the dialogue felt flat. Account voices besides Amin are all US/UK-accent.

**How to apply:** for each episode:
1. Write `epN/lines.json` (speaker, text segments).
2. Run `tools/tts_lines.py`, then `tools/assemble.py`. It loudness-matches the voices, writes `talk.js` (TALK + MAP) and the timing.
3. Then `ep_audio.py`, `mix.py`, `render.mjs`, `finish.sh`.

In `main.js`, idle motion must use `NF` (the real frame); story cues use the mapped `f`. Otherwise the image freezes during long pauses.

Related: [[bangla-cartoon-video-style]], [[sound-design-standard]].
