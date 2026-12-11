---
name: amin-voice-and-host
description: Default narrator voice = "Amin" clone on Eleven v4 (s50/sim75, same as the UK video); default host character = the Dhaka Naam host (CAST.host), never Shanto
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

**How to apply:** every Amin's Hub video or Short narrated by AI uses this voice setup. Any video needing a presenter or host uses this character. Exceptions: Ferar Ticket multi-voice characters ([[ferar-ticket-series]]), and Bangla Orbit, which has its own female narrator ([[banglaorbit-channel]]).
