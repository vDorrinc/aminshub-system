---
name: story-film-style
description: "\"Story Film\" = the user's named storytelling style from Reference/story telling.mp4 (r5: photo-real period scenes, grain, push-ins, comic speech bubbles, newspaper props, small centred captions, talking-head CTA); build narrative videos this way when the user names it"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-01T23:24:39.232Z
---

On 1 Dec 2026 the user named the style of `C:\Meftahul Amin\Reference\story telling.mp4` (reel r5 in `youtube/reference-style-guide.md`, the Buffett/Graham story; 54 s, 9:16, −17.3 LUFS). When they say **"Story Film style"**, build the video this way.

**What the reference does (analysed 1 Dec 2026)**
- **One story told like a short film.** Every 1–3 s there is a new photo-real scene of the people in the story: office, desk, letters, interview. The camera slowly pushes in, or moves with a little parallax.
- **Period look:**
  - warm, slightly faded colour, film grain and dust specks
  - black-and-white for older or "real archive" moments, colour for re-enacted ones
  - soft vignette
- **Title slam:** the person's name in huge white condensed capitals at the very start ("WARREN BUFFETT"), partly behind the subject.
- **Comic speech bubbles** for dialogue: white with a thick black outline and a tail, for lines like "Can I work for you for free?", "No", "Not yet". They pop in, grow, and the same bubble returns as a callback.
- **Documentary props:** a newspaper front page with the headline ("BENJAMIN GRAHAM — THE MOST FAMOUS INVESTOR…") flying in tilted, plus a gold coin stack behind the hero for "richest men alive".
- **Captions:** small, centred, white, thin sans-serif with a soft shadow, mid-frame (not at the bottom), 2–4 words at a time. No keyword colour.
- **Ending:** the narrator on camera at a desk mic delivers the lesson, then a "Follow for more" button with a cursor tap.
- **Sound:** a soft piano or ambient bed, gentle whooshes and paper sounds; loudness about −17 LUFS (we master to −14 per [[sound-design-standard]]).

**How I'll build it for Amin's Hub**
- **Format:** 16:9 long-form by default (the channel is long-only); 9:16 only if asked. Story topics come from history and human stories (pillars 1 and 4).
- **Scenes:**
  - licensed photos or footage from Pexels (ask before each download), or public-domain/archival images (check the licence), or illustrated scenes.
  - Grade them with HyperFrames media-treatment (grain, warm fade, B&W for the past).
  - Real people's photo-real likenesses need a licensed or archival source; never generate fake "photos" of real people or present re-enactments as real archive. Label re-creations.
  - An AI image generator is used only if the user approves one.
- **Bubbles:** "chat" bubbles restyled as comic speech bubbles, for real quotes only. Label any paraphrase.
- **Headlines:** a newspaper prop for headlines and dates; a year stamp where useful.
- **Captions:** small centred white Bangla (Hind Siliguri or Baloo Da 2), 2–4 words per group, one line.
- **Ending:** the user's cartoon host, or the user's own camera clip if supplied, plus a Subscribe button and comment question.
- **Audio:** the same mix pipeline as [[footage-explainer-style]] (`mix_v2.py` + `sound_plan.json`), with an emotional/historical music choice and an extra Foley paper-turn where a letter or newspaper appears.

Sister styles: [[paper-grid-style]], [[footage-explainer-style]].
