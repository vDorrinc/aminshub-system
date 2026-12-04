---
name: cinematic-editorial
description: Cinematic Editorial Motion Design & Mixed-Media Storytelling for Amin's Hub. Use to plan and build Bangla documentary, history, culture, immigration and explainer videos in the gallery/archival editorial style (museum walls and picture lamps, framed archival images, aged paper, torn labels, kinetic Bangla typography, 2.5D parallax, film grain, voice-first documentary sound) with the cine/cinekit Python + FFmpeg engine. Triggers - "cinematic editorial", "museum style", "gallery style", "archival documentary edit", "mixed-media", or a request to edit a history/culture video in this style; 16:9 long-form by default, 9:16 Shorts on request.
---

# Cinematic Editorial — production system

**Engine:** `C:\Meftahul Amin\cine\cinekit`. **Reference breakdown:** `C:\Meftahul Amin\cine\STYLE-BREAKDOWN.md` (read it first).
**Template project:** `C:\Meftahul Amin\cine\projects\moslin-sample` (`build.py`, `sound_plan.json`, `STORYBOARD.md`). Copy it for each new video.

Also load the three audio skills (professional-video-sound-engineer, professional-audio-post-production, informational-youtube-audio-profile). The profile wins on music level and SFX density.

## Non-negotiables
1. **Story first.** Every sentence gets a visual with a purpose (what it means, what the viewer must see). No random stock, no decoration-only motion.
2. **Variety of movement.** Never the same zoom twice in a row. Alternate the moves:
   - push-in
   - lateral track along a wall
   - an object flying in while the camera holds
   - a camera ride along a path
   - a pull-out reveal
   - a slow rotation
3. **Typography carries meaning:**
   - max 3 sizes on screen
   - one accent keyword (vermilion `#c8372d`) per beat
   - no subtitle bar, no bouncing
   - type lives in negative space or *on* the object it names
4. **Motivated transitions only.** Default is a hard cut on a breath. Otherwise use `fabric` (textiles), `paper` (documents/maps), `black` + lamp flicker (entering the gallery), `leak` (memory/time), or `push` (continuous space).
5. **Light and colour by meaning.** Pick from these looks:
   - walnut gallery = the past
   - indigo = rumour, tension, the turn
   - paper = maps and documents
   - ivory = luxury, clarity, resolution
   - archive (B&W) = real historical record

   Not everything dark or sepia.
6. **Honesty and licensing:**
   - Real archival images must be public domain or licensed, with the source logged in `ASSETS.md`. Ask the user before every download (filename, source, size).
   - Procedural illustrations are labelled as illustrations, never presented as archive.
   - Myths get a "প্রচলিত গল্প"/"জনশ্রুতি" tag.
   - No fabricated photos of real people.
7. **Sound:**
   - voice dominant, cleaned (HPF, gentle EQ, de-ess, 2.5:1 compression)
   - documentary ambient music 20–25 dB under the voice, sectioned by emotion, ducked
   - a 0.5 s hush before the turn or payoff
   - per 60–90 s: 1–3 accents, 0–2 transitions, Foley only when an object physically moves
   - master −14 LUFS / −1 dBTP

## Workflow (every video)
1. **Script analysis:** mark the hook, key facts, emotional beats, the turn, the conclusion. Get phrase timings with `ffmpeg -af silencedetect=n=-32dB:d=0.18` and map them to the script lines. `core.word_times()` estimates word starts inside a phrase.
2. **Art direction (write `STORYBOARD.md` before any code):**
   - creative direction (one line)
   - palette (5–7 hex values plus look per scene)
   - type system (styles from `typo.STYLE`)
   - scene table: time, narration, visual, assets, camera, typography, transition, SFX/music
   - an asset list with licences
3. **Assets:**
   - procedural first (`textures.py`: walls, lamps, paper, torn labels, frames, muslin/textiles, ring, chart, compass, ship, engraved skyline, ink circle, stamp)
   - plug licensed archival images into `gold_frame()` or `aged_paper` cards
   - static heavy images go through `core.cached()`
4. **Motion design:** write one `draw_sX(t, ctx)` per scene in `build.py`:
   - backgrounds via `view(plane, F, cam, depth)`
   - animated sprites in screen space via `w2s()` so they stay locked to the camera
   - cards with `place_card3d(..., shadow=(blur, opacity, dx, dy))`
   - text with `Block.reveal(t, x, y, times, mode)`; modes are `mask_up`, `blur_in`, `fade_rise`, `track_in`
5. **Review stills before rendering:**
   - `python build.py --still 1.0 4.2 …`
   - tile the stills into a contact sheet and look at every scene
   - fix collisions, edges and darkness, then render
6. **Sound:** edit `sound_plan.json` (every event has a `why`). `cinekit/audio.py` writes the stems, the master and `qc.json`.
7. **Render, mux and QC:**
   - `python build.py` renders in parallel chunks → mixes audio → muxes → runs `cinekit/qc.py`
   - QC checks format, A/V drift, black/frozen frames and loudness, and writes a contact sheet
   - watch the contact sheet; the only black allowed is the intentional end fade
8. **Clean-up** (disk is tight): keep `build.py`, `sound_plan.json`, `STORYBOARD.md`, the final MP4 and `work/audio/master.m4a` + `qc.json`. Delete `work/video.mp4`, `work/_chunks` and the stills once the final is approved.

## Formats
- **Long-form:** `core.LONG` (1920×1080, 30 fps).
- **Shorts:** `core.SHORT` (1080×1920). Re-compose, don't crop:
  - stack the hero object top-centre and the type in the lower third
  - frames scale to about 80% of the width
  - bigger type (`size × 1.15`)
  - camera moves become vertical tilts more than lateral tracks

## Engine map
- `core.py`:
  - `Fmt`, easing, `ramp`/`keys`, `word_times`
  - `place` (sub-pixel affine), `place_card3d` (perspective), `quad_shadow`, `view` + `Cam` (2.5D planes), `w2s`
  - `Look`/`LOOKS`, `Finisher` (grade, vignette, grain)
  - `Scene`/`Transition`/`Timeline`, `render()` (parallel chunks)
- `typo.py`: `Typesetter` (Edge shapes Bangla, cached PNG sprites per word), `STYLE`, `Block.reveal`
- `typeset.mjs`: the Playwright/Edge typesetter (Pillow here has no raqm, so Bangla must come from the browser)
- `textures.py`: procedural mixed-media assets
- `transitions.py`: fabric, paper, leak, black, push
- `audio.py`: voice-first mix from `sound_plan.json`
- `qc.py`: final validation and contact sheet

## Performance notes (8 GB PC, measured 3–4 Dec 2026)
- **Single-frame cost on an idle machine:**
  - 0.4–1.4 s per frame
  - transitions about 3 s, because they draw two scenes
  - the finisher (grade, vignette, grain) is about 40 ms after the Pillow-LUT rewrite
- **RAM is the bottleneck, not CPU.** With Chrome and other apps open, free RAM drops to about 200–400 MB, and extra workers make Windows page to disk. The first 26 s sample took 13 min with 7 workers for this reason.
  - `render()` now sizes workers from free RAM (about 700 MB each).
  - Before a long render, close Chrome and other heavy apps.
  - Budget: a 10-minute video at 1 s per frame is 18,000 frames. That's about 2.5 h on 2 workers, so run it in the background, overnight for long videos.
- **Use `python build.py --patch t0 t1` after a local fix.** It re-renders only that range and splices it in; never re-render the whole film for one scene.
- Keep full-frame operations per frame few:
  - one `view()` per plane, bilinear
  - small sprites through `place()`
  - blur big glows at quarter resolution
