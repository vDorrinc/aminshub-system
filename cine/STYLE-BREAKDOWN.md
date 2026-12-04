# Cinematic Editorial style: technical breakdown of the reference

**Reference studied:** `Reference/klickpin-home-office-decor.mp4` (renamed 4 Dec 2026 from a too-long "From Klickpin.com- Home office decor ideas…" name). Despite the file name, this is the 42 s *The Scream* (Edvard Munch) reel, r3 in `youtube/reference-style-guide.md`. It's 720×1280, 30 fps, English voice, −14.4 LUFS.
**Secondary reference:** `Reference/story telling 2.mp4`, the *Tulip mania* reel (r4), for colour blocks and condensed type.

**Method:**
- I looked at frames at 2 fps (contact sheets).
- I ran cut detection (scene > 0.25).
- I measured loudness (EBU R128), loudness range (LRA), true peak, onsets and an RMS envelope.
- I can't listen, so the sound notes are measurements, not a listening review.

This document extracts the *grammar* of the reference. The engine (`cine/cinekit`) re-implements that grammar with original, procedurally generated assets. No frames, artwork or templates from the reel are reused.

---

## 1. Scene composition
| Beat | What's on screen | Composition rule |
|---|---|---|
| 0–3 s | Painter at an easel in a dim room. Title "What if **Fear** could be turned into a **Painting**?" sits top-right, in the empty wall area. | The subject sits in the lower ⅔ and the type lives in the negative space. The type is never placed over a face. |
| 3–6 s | Empty museum corridor wall, one picture lamp, year **1892** builds with a red underline. | A **single hero element** on a lit wall: ~60% of the frame is empty, warm wall. |
| 6–9 s | Portrait cut-out over a clouds/fjord collage, flag, a **yellow torn tag** "EDVARD MUNCH" pinned to the chest. | Mixed media: a photo subject, illustrated background and a paper label. The label sits *on* the subject like a museum sticker. |
| 9–14 s | Framed painting swings onto the wall under the lamp; "THE SCREAM" builds underneath; labels "Oil / Pastel / Paper" float around it. | A museum hang: frame centred under the light, a placard-like title below, annotation words orbiting the object. |
| 14–20 s | War photos tumble in as a B&W photo collage; red "WW" stamp. | Archive = **black-and-white, tilted, overlapping prints**, with colour used only as an accent (red). |
| 20–27 s | Back to colour: the painting on a wall, spotlight, words "Fear / Isolation / Anxiety" placed *inside* the painting's empty areas. | Keywords are anchored to the parts of the image they describe. |
| 27–30 s | Black/copper grid floor with a spotlight; single words "And… strange… fact". | A **reset beat**: an almost empty frame before the turn. |
| 30–38 s | Bright white wall, a 2×2 grid of framed versions, word "Pastel". A red-glow pill hides something. A cutting-mat insert shows a hand painting. | A **light scene** used for contrast. Not everything is dark: brightness marks a change of topic. |
| 38–42 s | Spotlight reveal on a blue wall; scattered words "it became a symbol of fear itself" on black. | The conclusion is told with **scattered typography**: words at different sizes and positions, read in voice order. |

**Grammar:**
- About one composition per sentence; hard cuts land on breaths.
- **Negative space is deliberate.** One hero object, one lamp, one line of type.
- The same physical space (the gallery wall) returns as a *home base* between excursions.

## 2. Typography
- **Families:**
  - a condensed italic serif in red for the hook ("Fear", "Painting")
  - a heavy rounded/condensed sans for titles ("THE SCREAM", "1892")
  - a thin geometric sans for scattered words
  - a classic italic serif for annotation labels ("Pastel", "Paint")
- **Hierarchy:** at most 3 sizes on screen. One accent colour (red #c8372d-ish) for at most one keyword per beat.
- **Motion:**
  - word-by-word builds synced to the voice
  - letters building left to right ("TH" → "THE SCREA" → "THE SCREAM")
  - mask/blur reveals
  - numbers counting up digit by digit
  - no bouncing or elastic pops
- **Placement:**
  - type moves around the frame: top-right on the hook, under the object for titles, *inside* the artwork for labels, scattered across the frame for the conclusion
  - there's no fixed subtitle bar

## 3. Camera movement
- **Slow push-ins** (≈3–8% over a shot) on almost every still. The direction changes: sometimes toward the subject, sometimes drifting sideways.
- **Objects move more than the camera.** Frames swing in with 3D rotation and settle with a soft overshoot; prints tumble in.
- **2.5D depth:**
  - a cut-out subject over the background
  - a lamp glow over the wall
  - floating dust and particles in the foreground
- **Spatial continuity:** the camera "walks" the gallery wall from object to object instead of cutting.

## 4. Image transitions
- Mostly **hard cuts on a breath**, which is what keeps it from feeling template-y.
- **Motivated** transitions only:
  - lamp light flicking on (fade from black with a flicker)
  - a frame flying in *as* the transition
  - photos tumbling over the previous scene
  - a white flash into the light wall
- No generic dissolves, zooms or glitch wipes.

## 5. Texture and colour
- **Base palette:**
  - warm walnut/umber walls lit by tungsten picture lamps (warm highlights, near-black corners)
  - occasional cool scenes: blue-teal spotlight wall, slate black
  - one bright scene: an off-white gallery wall
- **Archive in B&W** with high contrast and soft blacks. Colour reserved for the "present" and for the artwork itself.
- **Finishing:**
  - fine film grain all the way through
  - soft vignette
  - plaster/paper textures on every background
  - no flat digital colour fields

## 6. Motion graphics
- Picture lamp and light cone; museum frames with drop shadows on the wall; torn yellow paper tags; label words with thin leader placement.
- Counter digits with a red underline wipe.
- Red glow highlights (a "censor" pill with a red bloom) used once.
- A cutting-mat/grid insert for "making-of" moments.
- All elements cast **soft, believable shadows**, so they feel like physical objects in a room rather than overlays.

## 7. Editing rhythm
- 42 s, 9 main compositions. That's ~4.5 s per composition, with something changing every 1–1.5 s inside each shot (a word, a label, a frame landing).
- Builds are synced to the voice at word level; every cut lands on a pause.
- One **reset beat** of near-black and single words before the final turn.

## 8. Sound design (measured)
- **Loudness:** −14.4 LUFS integrated with LRA 1.9 LU, which means very compressed, even narration.
  - The true peak is **+0.2 dBFS**: the reference clips slightly. We don't copy that; we master to −1 dBTP.
- **Voice:** present almost 100% of the time. The RMS envelope stays within −15 to −24 dB the whole way, with only one deep dip (−31.6 dB at 39 s) before the closing line. That's the "silence before payoff".
- **Effects:** ≈65 onsets in 42 s (≈90/min including speech). Earlier analysis counted ~43 SFX-like transients/min: ticks, swishes and paper on nearly every build. Low impacts are rare (≈9) and saved for reveals.
- **Music:** a continuous soft bed, clearly under the voice.
- **Amin's Hub rule** (informational-youtube-audio-profile, which wins here):
  - keep the even, compressed voice, the soft continuous bed and the pre-payoff hush
  - **do not** copy the dense SFX
  - per 60–90 s: 1–3 accents, 0–2 transitions, Foley only where an object physically moves

---

## How the reference grammar maps to Amin's Hub (Bangla, 16:9 long-form first)
| Reference device | Our version | Engine function |
|---|---|---|
| Museum wall + picture lamp as home base | Walnut gallery wall with brass picture lamps and wainscot, plus an ivory wall for "bright" topics | `textures.plaster_wall/wainscot/upper_panels/spotlight/light` |
| Year build + red underline | Odometer that **rewinds** (২০২৬ → ১৬১০) for "going back in time" | `odometer()` in the build, Bangla numerals |
| Yellow torn name tag | Torn paper labels in Hind Siliguri | `textures.torn_label` |
| Frame swings in with 3D rotation | Perspective card fly-in with a moving contact shadow on the wall | `core.place_card3d` + `quad_shadow` |
| Annotation words around the object | Museum placard (title + one line of fact) beside each frame | `typo.Block.reveal(mode='fade_rise')` |
| Scattered conclusion words | Scattered Bangla words, blur-in, one hot keyword | `reveal(mode='blur_in')` |
| B&W tumbling archive prints | `Look 'archive'` (mono + slight sepia) and paper cards | `core.LOOKS['archive']`, `aged_paper` |
| Light scene for contrast | Ivory gallery, textile swatches in frames | `LOOKS['ivory']`, `muslin(motif=True)` |
| Lamp-on transition | `Transition('black')` with flicker | `transitions.black` |
| Film grain, vignette, warm/cool split | `Finisher` + per-scene `Look`, crossfaded across transitions | `core.Finisher` |
