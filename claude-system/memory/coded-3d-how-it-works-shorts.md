---
name: coded-3d-how-it-works-shorts
description: "Bangla Orbit \"how it's built\" Shorts in code-made three.js 3D (Daily Cracks-like format); Padma Setu and Tubewell done 20 Dec 2026; template shorts/padma-setu"
metadata:
  node_type: memory
  type: project
  originSessionId: 8a0d26e8-9bcf-4381-adaa-d97805ef88fc
  modified: 2026-12-20T23:25:41.658Z
---

On 20 Dec 2026 the owner asked for test Shorts in the format of @Roy_1428 (Daily Cracks): how a real thing is built, problem → solution → new problem, action in the first second. They are made in code-made 3D with no vidIQ credits, and go on **Bangla Orbit**.

**Done:**
- Padma Setu piles: `shorts/padma-setu`, 1:43, _Pz3mMkxe70. Scheduled for 22 Dec 11:00 GMT.
- Tubewell: `shorts/tubewell`, 1:40, iqP9P1VIOiQ. Scheduled for 23 Dec 11:00 GMT.
- 100-storey building (T01, "তাহলে কি" series): `shorts/dalan-100`, 1:56, I8ExpEIWwRQ, scheduled for 1 Jan 2027 11:00 GMT; the richest template (12 scenes: tower that bends, wind, lift, fire).

The first two videos end by offering the next two topics: কাপ্তাই বাঁধ or ষাট গম্বুজ.

**Pipeline (copy a project folder):**
- `lines.json` holds the script.
- `tools/tts.py` voices it with Amin on eleven_v4.
- `tools/timing.py` builds the word times.
- `main.js` is the three.js scene plus a 2D layer, as a pure function of t. `at(line, word)` gives the anchor times, and a shots array sets the cameras.
- Renders use lemo-opuscar: `still.mjs` for contact sheets, then `video.mjs --fps 30 --workers 2`. A render takes about 5 min.
- `tools/mix.py` synthesises the music and SFX and adds a few sfx-kit hits; the music lands about 22 dB under the voice.
- `tools/finish.sh` does a two-pass loudnorm to −14 LUFS and muxes.

**Render alone:** on 25 Dec 2026, running the render with 5 workers beside faster_whisper and the mix used up RAM and disk (page file), and textures silently turned black. Use 4 workers at most, nothing heavy beside it, and look at frames of the finished video, not only the stills.

**Style name:** style #15 "Coded 3D" in youtube/STYLES.md (added 21 Dec 2026); the owner saying "Coded 3D" is the style pick. Also used for the 99 phones / Google Maps Short (W05).

**How to apply:** fact-check with sources first, and use safe wording for disputed numbers. Check a contact sheet before the full render. Keep only the final MP4.
Related: [[bangla-orbit-shorts]], [[lemo-opuscar-library]].
- Undersea hotel Short: `shorts/dubo-hotel` (1:55, made 26 Dec 2026, approved; upload package youtube/upload-dubo-hotel-bangla-orbit.md, scheduled 29 Dec 2026 02:00 GMT as AmxYXS7McZU, topic code T24; cover still to set, YouTube daily custom-thumbnail limit hit 26 Dec). Its `main.js` has a reusable cut-open sea (surface, front face, seabed, fish, shark, crane barge), an elephant and a sea-route map. `tools/asr.py tail` checks only the last 6 s of each line.
