# Stickman Compare (style 16)

Approved by the owner on 24 Dec 2026 from the test "চাকরি vs ব্যবসা". Idea came from a StickWorld reel (facebook.com/reel/2479160439558092). We use only the format (two lives compared), never their characters, shirts, scenes or layout.

**Template:** `shorts/chakri-vs-business` (`scene.js` = drawing and story, `audio.py` = sound, `render.mjs` = renderer).

## Format
- 9:16, about 25 s, 30 fps, no voice-over. Drawn in code on a canvas: no AI video, no credits.
- Two stacked worlds: option A on top (greyer), option B below (brighter). StickWorld uses side by side, we don't.
- Middle band in brand green and gold shows the time: ১ম বছর → ৩য় বছর → ৫ম বছর. At the end it grows into the message.
- The same man (same hair quiff) lives both lives.
- One fixed camera. The world changes, not the shot.

## Story
1. **0 s:** action in the first frame (boss slams files).
2. **Stage 1:** the good option is harder at first, and the other one has a real benefit. This keeps it believable.
3. **Stage 2:** the gap opens. One emotional line ("বাবা, কখন আসবে?").
4. **Stage 3:** clear contrast.
5. **End:** the losing side gets hope, plus one short message.

## Rules
- Text: two labels, the time band, 3–4 speech bubbles of 2–4 words, one final message. Li Ador Noirrit Bold.
- Round logo top-left, logo only. Keep the bottom ~300 px empty for the app's buttons and caption.
- Don't tell people to quit a job or promise income. Say "start small".
- If the topic needs facts (visa rules, fees, dates), use another style with voice.
- Use it now and then, not for every Short: the owner's voice is the channel's identity.

## Sound
Original tune made in code (sad → bouncy → hush → hopeful), synthesised pops, coins, thuds and wordless mumbling, plus typing and street sound from `sfx-kit`. Denser effects than the informational profile are fine here because there is no voice. Master −14 LUFS, −1 dBTP.

## Build (use PowerShell; run from the project folder)
1. `python audio.py`
2. `node render.mjs still 0 3.6 10.8 17 24` → check `work/still.jpg`
3. `node render.mjs video 0 375 a.mp4` and `node render.mjs video 375 750 b.mp4` in parallel (about 1 min)
4. Join a + b with ffmpeg concat and mux `work/mix.m4a`

## Topic ideas
- দালাল ধরে বিদেশ vs নিজে আবেদন
- IELTS প্রস্তুতি vs শুধু স্বপ্ন
