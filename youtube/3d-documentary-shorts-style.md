# 3D Story and 3D Map: two named Shorts styles (styles 9 and 10)

The owner calls a style by name and production starts in that style:
- **"3D Story"** = reference A: 3D models (planes, buildings, generic people) + real archive photos as proof + explainer graphics (airflow arrows, cost bar, scale comparison). For a person, building or event story.
- **"3D Map"** = reference B: 3D globe and satellite terrain + glowing borders, routes, rivers, fault lines, icons, cross-section diagrams. For geography, routes, "where/how far/how many".

Both share the hook card, captions, sound and credit rules below.

Learned 11 Dec 2026 from two Bangla Shorts the owner shared. Copy the STYLE only: never their scripts, models, footage or layouts.

| Ref | Channel | Length | Views (11 Dec) | Look |
|---|---|---|---|---|
| A. [UgVunH2CPbo](https://www.youtube.com/shorts/UgVunH2CPbo) "এসি ছাড়াই জেদ্দা এয়ারপোর্ট ঠান্ডা রাখার বাঙালি কৌশল!" | Mahbub Rahman | 1:47 | 470K, 17K likes, 4,752 views/hour, outlier 3.4× | ~70% 3D models (plane, tents, crowds), ~25% real archive photos, ~5% 2D graphics |
| B. [sy_e8PZ-ZoM](https://www.youtube.com/shorts/sy_e8PZ-ZoM) "১৩ কোটি বছর আগে বাংলাদেশ কোথায় ছিল? 🌍" | Bongo Specter | 2:50 | 60K | 3D globe and satellite terrain + 2D map graphics; no photos, no AI footage |

**Not really "AI video".** Neither uses AI-generated footage. Both are 3D renders (models or satellite terrain) plus motion graphics, with a calm human-sounding narrator. That is good news: it is honest, rights-clean and buildable with our own tools.

## What makes them work
1. **Hook = a contradiction or a big number in sentence 1.** A: "ইস্পাতের ইঞ্জিনিয়ার, কাপড়ের ছাদ". B: "১৩ কোটি বছর আগে". The hook card sits top-centre in 2 lines (line 1 white, line 2 yellow).
2. **A Bangladeshi link to a global thing.** A: a Dhaka-born engineer built the Hajj terminal every Bangladeshi pilgrim stands under. B: your own district's soil.
3. **The camera never stops.** Slow push, orbit, tilt, fly-through; a new focal point every 2.5–4 s.
4. **Explain with graphics, not words.** Airflow arrows (blue in, orange out), a red cost bar filling up, a 15-storey building next to a pylon for scale, plates drifting with a speed tag "বছরে ১৮ সেমি", glowing outlines, red fault lines, green "নতুন চর" / red "ভাঙন".
5. **Real proof cut in** (A): archive photos with Ken Burns, a 1979 aerial photo, a magazine cover. Each has a small credit line on screen.
6. **Captions:** bottom third, 2–4 words, white with black stroke; A highlights the active word in yellow.
7. **Sound:** calm documentary voice (~130–140 wpm), low ambient music, real ambience (jet engines, wind), soft whooshes on moves, UI pops when a label appears, a low rumble for impacts.
8. **Credits:** micro-text on screen + a full source list in the description (A lists 12 sources plus every image/model/sound licence).
9. **Ending:** an emotional or personal CTA. A: "হজে যাওয়া পরিবারের মানুষকে পাঠিয়ে দিন". B: "আপনার জেলা কোন মাটির উপর? কমেন্টে জানান". A also teases the long video.

## Palette and type
- Text: yellow `#FFD200` + white, soft drop shadow, Li Ador Noirrit Bold (our rule), topic card top-centre.
- A: warm desert ochre / gold / sky blue. B: ocean blue `#0E2A47`, terrain green `#2D5A27`, gold `#E5A93C`, red/cyan for lines.
- Light vignette top and bottom so text reads on bright sky or sand.

## How we can build it
- **Maps (style B):** a Three.js or HyperFrames scene with a terrain/DEM texture and our own vector overlays (borders, routes, arrows). Imagery licence must allow video use with credit: check before each download (Esri/Maxar terms, NASA Blue Marble and Natural Earth are free). Google Earth Studio needs Google's attribution and terms; ask first.
- **Models (style A):** simple low-poly 3D in Three.js (planes, buildings, people), or CC BY / CC0 models from Sketchfab or Poly Haven with credit. Ask before each download.
- **Archive photos:** Wikimedia Commons PD / CC with the credit on screen, logged in ASSETS.md.
- **Captions, cards, arrows, bars:** HyperFrames (registry has map overlays, kinetic captions, charts).
- **Sound:** our sfx-kit + informational audio profile (music 20–25 dB under voice, −14 LUFS).
- Format 1080×1920, 30 fps, 60–110 s (A's 1:47 is the stronger performer).

## Topic fit
- **Amin's Hub (immigration):** routes and maps suit it well, e.g. "ঢাকা থেকে কুয়ালালামপুর: একজন শ্রমিকের ভিসা কোন কোন অফিস ঘুরে যায়", "কোন দেশে কত বাংলাদেশি কাজ করেন" (map with sourced numbers), the comment-answer Shorts.
- **Bangla Orbit (history/geography):** style B is almost made for it (বদ্বীপ, নদী, পুরনো জনপদ).

## Rules that still apply
- Every number needs a cited source; myths labelled.
- No fabricated photos of real people; 3D figures are generic.
- Owner picks the style before each video.

---

# Dark Map (style 11)

Learned 11 Dec 2026 from reference C: [UdsiB9ydaBg](https://www.youtube.com/shorts/UdsiB9ydaBg) "একই দেশ, তবু ৩টা ভাষা? ঢাকা থেকে ২০০ কিমি দূরেই সব বদলে যায়!" (Bongo Specter, 1:57, 135K views, 393 comments, outlier 3.9×). This is a sibling of **3D Map**, but different enough to name on its own.

**How it differs from 3D Map**
- **Dark mode.** The map is a dark, desaturated relief map (oceans charcoal `#0d0f12`) with a heavy vignette, where 3D Map uses natural green/blue satellite colours.
- **One canvas, no cuts.** The whole video is one map with a 2.5D virtual camera that zooms into region 1, pans to region 2, then pulls out to summarise.
- **Colour-coded regions.** Each region has its own soft colour (purple, sea green, slate blue, ochre) and lights up when discussed. Alerts and key words are neon red `#FF3B30`, paths gold.
- **HUD cards.** Dark frosted rounded cards with a thin white border, white text, grey secondary text, plus drop pins with a pulse.
- **Chat bubbles** pop up on the map to show what people say in each region.
- **Dashed distance lines** shoot out from a centre city with a km label ("২০০ কিলোমিটার দূরে").
- **Rivers and routes glow** as they trace in (trim-path reveal); boats or arrows move along trade routes; coloured arrows converge to show rival powers.
- **Hook card:** line 1 white, line 2 big glowing red ("একই দেশ, তবু / ভাষা আলাদা!"); it returns at the end over the fully lit map.
- **Captions:** bottom, 2–4 words, white with key words in red.
- **Sound:** brisk documentary voice, low pulsing ambient synth, whoosh on each pan, pop/click for each card, a soft "laser" hum as lines trace.
- **Credits:** map imagery credit in micro-text (Esri etc.).
- **Ending:** an identity question ("আপনার জেলার ভাষায় প্রিয় একটা বাক্য কমেন্টে লিখুন"). That one line drew 393 comments.

**Best for:** comparing regions or countries. For example:
- On Amin's Hub: "কোন দেশে বাংলাদেশিরা কোন কাজ করেন" (sourced map), "মালয়েশিয়া বনাম সৌদি: খরচ, বেতন, নিয়ম", and visa routes from Dhaka.
- On Bangla Orbit: regional history.

**Build:** HyperFrames or Three.js. Make one large map plate (licensed DEM/hillshade, darkened) and drive the camera with one timeline; region masks come from GeoJSON (Natural Earth or GADM, check each licence before download).

---

# Red Grid News (style 12)

Learned 11 Dec 2026 from reference D: [r5jYQSuFS6w](https://www.youtube.com/shorts/r5jYQSuFS6w) "What the Amendment Would Have Protected" (UK Visa and Immigration Updates, English, 1:03, 8.8K views, 42 likes, 0 comments, outlier 3.4×).

**Look**
- **Persistent template.** A dark red background with a glowing synthwave perspective wire grid locked across the bottom third of every scene.
- **Graded B-roll.** Stock B-roll (workers, passports, forms, clocks, worried faces) and news footage are all tinted with a heavy red wash (50–70%) so mixed clips look like one piece.
- **Hook:** 3 stacked rectangular pills pop in one by one, yellow `#FFEB3B` text on black ("UK ILR 2026 UPDATE" / "… AMENDMENT" / "REJECTED BY MPs"). Section titles alternate yellow-on-black and white-on-red pills.
- **Keyword slams:** 1–2 huge words dead centre ("FIVE-YEAR", "Skilled Workers").
- **Captions:** 1–2 lines of plain white subtitle text above the grid.
- **Cuts:** every 1.5–2.5 s; white flash or VHS glitch on topic changes; scan lines and light noise.
- **Branding:** channel logo top-right; a rotating social handle tag top-left.
- **Sound:** urgent, neutral news voice (likely AI); low synth news-pulse bed; glitch, whoosh and pop SFX.
- **Ending:** an animated cursor clicks Subscribe and the bell, with the voice line "Subscribe for verified … updates".
- **Description:** official sources (Hansard, bills.parliament.uk, GOV.UK) plus a clear "not legal advice" disclaimer. That part we already do.

**Best for:** fast immigration news (rule changes, votes, deadlines), which is exactly Amin's Hub's new Monday "প্রবাসী আপডেট" slot.

**Our version (changes on purpose)**
- Bangla text in Li Ador Noirrit, keeping the yellow/black and white/red pills.
- No crying or despair stock to milk fear: use neutral people, documents and places. Facts first, calm voice, per [[voice.md]] (no fake urgency).
- **Parliament or news-broadcast footage:** don't use it unless its licence allows (UK Parliament footage has its own terms, and news channels' clips are copyrighted). Use a still of the official page or document with a credit instead.
- **Stock:** Pexels or Pixabay (free licence), ask before each download.
- Keep our informational audio profile (music 20–25 dB under the voice, very few SFX); the reference is louder.

**Caution:** this reference is small (8.8K views, 0 comments, lowest engagement of the four refs). The look is worth copying for news speed, but it is not proven to drive comments the way Dark Map was.

---

# Breaking Update (style 13)

Learned 11 Dec 2026 from reference E: [eC6nLbYSyk0](https://www.youtube.com/shorts/eC6nLbYSyk0) "Germany Updates Visa Rules 2025" (Vedantu Study Abroad, Hindi, 0:56, 108K views, 4.3K likes, engagement 4.0%, the best of the 5 refs).

**Look**
- **Hook:** a "BREAKING NEWS" banner in red and blue blocks snaps in on black, with a news riser SFX. The voice says "Big news for Indian students…" (the audience is named in the first line).
- **Graphics:** a waving 3D country flag; flat vector passport, visa form and stamp icons pop up from below.
- **Big text cards, not running captions.** Text is 1–3 words in ALL CAPS, heavy condensed sans, white on solid red `#FF0000` boxes with navy blue accents, centred mid-screen ("FEB 2025", "STEP 1", "SLOT CONFIRM", "JULY 2025").
- **Step list:** "FOLLOW THESE STEPS" → STEP 1–4, each a red card followed by a matching stock shot (calendar on a laptop, visa centre, files).
- **Money and date callouts:** an infographic card with a big red price badge (blocked account amount).
- **Presenter:** short talking-head jump cuts in front of a red grid. A circular PiP head floats over a screen mock-up (email, official portal).
- **Rhythm:** a new visual every 1–1.8 s, cycling text card → stock → presenter → infographic. Cuts are hard; snap wipes, pops and thuds land on the text.
- **Sound:** high-energy human voice, a steady corporate/electronic beat, swooshes.
- **Ending:** "check the official German mission website", then a thumbnail-style end card.

**Best for:** Amin's Hub "নতুন নিয়ম" Shorts, e.g. "মালয়েশিয়ার নতুন নিয়ম: ৪ ধাপে আবেদন", Italy Nulla Osta steps, UK rule changes.

**Our version**
- Text cards in Li Ador Noirrit Bold (white on red). Hook line names the audience: "প্রবাসী ভাইদের জন্য বড় খবর".
- **Presenter:** AI Presenter Amina (style 7) or our cartoon host, never a fake real person. The PiP circle sits over a screenshot of the official page (GOV.UK, BMET, embassy) with its URL visible as the source.
- **Stock:** Pexels or Pixabay, ask before each download. Flag and passport icons are our own vectors.
- **Amounts and dates:** every number on a card needs an official source in the description, plus the "এজেন্সি নই / আইনি পরামর্শ নয়" line. The reference has no sources; we must.
- **Voice:** energetic but no fake urgency ("🤯", "viral") per voice.md. Music stays under the voice per our audio profile.
