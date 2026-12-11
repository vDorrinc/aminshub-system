---
name: amin-voice-and-host
description: ALL videos use this voice setup (user, 11 Dec). Narrator voice = "Amin" clone on Eleven v4 (s50/sim75, same as the UK video); default host character = the Dhaka Naam host (CAST.host), never Shanto
metadata:
  type: feedback
---

On 11 Dec 2026 the user rejected Short #1 (agency check) twice: "tumi amar voice change kore feleso" and "amar character o wrong".

**Voice:** use the UK video's setup exactly (the video is "UK কেমন দেশ"; its file is `Audio/Long/Uk keno.mp3`).
- ElevenLabs voice "Amin" (cloned), id c4pBTETdi0y1RFtNS9bI
- model **eleven_v4**
- stability 0.50, similarity_boost 0.75, style 0, speaker boost on, speed 1.0
- The user's own UI exports are named `ElevenLabs_*_Amin_ivc_s50_sim75_v4.mp3`.
- Never use eleven_v3; it made the voice sound like someone else.
- Working example: `shorts/agency-check/tts.py`.

**Character:** the host from the "ঢাকার নাম কেন ঢাকা" Short: `CAST.host` in `shorts/dhaka-naam/web/rig.js` (dark blazer, light-blue shirt, chin beard). Ready PNGs and the re-render script are in `shorts/host-character/dhaka-host/`. Do not use the old "Shanto" sheet.

**Why:** the channel's identity is the user's own cloned voice and their one recurring host. A different model or a different face reads as a different channel.

**User's standing rule (11 Dec 2026):** "amar shob video te ai voice setup ta use korbe". Every video in every format, long-form, Shorts and cartoons, uses this ElevenLabs setup. That means model eleven_v4 at s50/sim75 for every voice we generate. The narrator is always Amin.

**How to apply:**
- The shared TTS templates (`shorts/*/tools/tts_lines.py` and `shorts/agency-check/tts.py`) are already switched to eleven_v4 s50/sim75.
- Ferar Ticket characters keep their own voice ids but use the same model and settings.
- Bangla Orbit is out of scope for this rule; the user said to ignore it (11 Dec). Don't raise it.
- Any video needing a presenter or host uses this character. Related: [[ferar-ticket-series]], [[banglaorbit-channel]], [[sound-design-standard]].
