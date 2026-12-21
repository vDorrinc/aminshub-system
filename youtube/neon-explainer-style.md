# Neon Explainer style (learned from a reference video)

**Reference:** Barmon Tips, "30 দিনে ভাইরালের ভাঁওতাবাজি শেষ! ইউটিউবে আসল টিকে থাকার নিয়ম", https://www.youtube.com/watch?v=S1OMvWipgCs (10:56, 1920×1080, 60 fps, published 3 Dec 2026).
Analysed 4 Dec 2026: 2 fps contact sheets for the first 30 s, one frame every 4 s for the whole video, 30 fps strips of the caption animation, colour sampling, loudness and spectrogram.
Contact sheets: `Reference/neon-explainer/` (`hook_*.jpg` = 0–30 s at 2 fps; `all_*.jpg` = one frame per 4 s; `caption-anim-30fps.jpg`; `spectrogram-0-30s.jpg`). The source MP4 was deleted after the analysis.

We copy the **grammar** (layout, motion, pacing, sound balance), never their script, graphics or branding.

## 1. Look in one line
A dark, near-black motion-graphics canvas where **one neon-lime keyword** carries every sentence. The visuals are mostly UI-style diagrams: chips and nodes joined by lines, fake YouTube cards, charts, timelines, waveforms. Short stock-footage cutaways (about 5–10 % of runtime) carry the emotion.

## 2. Palette (sampled)

**Amin's Hub override (owner, 21 Dec 2026):** use the brand colours, not the reference palette.
- Canvas: deep green `#072016` (radial to about `#04140D` at the edges).
- Hero colour: gold `#E7C037` (lighter `#F1C839`) for keywords, underline, pills and chapter cards.
- Text: white.
- Red `#FA5442` means "wrong" only.
- Blue `#3CA8DE` only for data or the other side.
- Round logo top-left.

The table below is the reference, kept for record.

| Role | Hex | Where |
|---|---|---|
| Background | `#090A0F` → `#151D2B` | Soft radial gradient (navy/teal centre, black edges), faint dot or grid texture, slow drifting colour blobs (teal, maroon, olive) |
| **Primary accent (lime)** | `#CEFC34` (≈ `#D4FF33`) | Keyword captions, underline bar, main pill, chart lines, glowing dots, "কথা ০১" chapter background |
| Danger / "wrong" | `#FA5442` | Stamps ("চোখে ধুলো!", "ক্লান্ত!"), red pills, X crosses, chapter 05 background |
| Info / secondary | `#3CA8DE` | Blue pills, data lines, chapter 6:36 wipe |
| Wipe / soft | `#A78BFA` (lavender) | Diagonal colour-wipe transitions |
| Card gradients | orange `#F5541A→#F59E0B`, purple `#7C3AED→#D946EF`, green `#16A34A→#34D399` | Fake YouTube video cards |
| Text | `#FFFFFF`, secondary `#B9BEC8` | Small context line, chip labels |
| Chip fill | `#151A2B` with 1 px `#2A3045` border | Dark rounded nodes |

Rule: lime is the hero colour; red only means "wrong / pain"; blue means "the other side / data". Never more than 3 accent colours in one frame.

## 3. Captions (the signature)
- **Two tiers, centred, lower third** (around y = 78–85 % of frame):
  - top: a **small white context line** (≈ 26–30 px at 1080p), the words around the keyword.
  - bottom: **one big keyword in lime** (≈ 64–72 px, extra-bold) with a **lime underline bar** (≈ 6 px, rounded) that draws in left → right under it; the next 1–2 words follow in **white** at the same big size.
- **Word reveal = blur-in**: each word goes from heavy Gaussian blur (≈ 20 px) + 0 % opacity to sharp in about 4–5 frames at 30 fps (~0.15 s), with a tiny scale settle (1.05 → 1.0). Words land on the spoken syllable.
- Underline draws in ~0.25 s after the keyword is sharp.
- **Exit = blur-out** of the whole group (~0.15 s), then the next group blurs in. No slide, no bounce.
- One caption group = 2–5 spoken words. The small line can hold 4–6 words.
- Very short punch words ("তাই না?", "খেলা।") appear alone, white, mid size.
- Text has a soft dark glow/shadow so it reads over footage.
- Over footage, the caption moves to the **lower-left** with the same two-tier rule.
- Font: Li Ador Noirrit Bold for both tiers (our standard). Their font is a similar heavy rounded Bangla display face.

## 4. Graphic vocabulary (build these as reusable blocks)
1. **Counter hook**: big lime number ticking fast ("৫২,১৯৬ → ৯৯,৯৬৯ সাবস্ক্রাইবার") under a small red tag ("৩০ দিনে").
2. **Fake YouTube cards**: 3 tilted cards with gradient thumbnails and icons, title + "২৫ লাখ views" in lime; they pop in one by one, then get **stamped** and **blurred out**.
3. **Red rubber stamp**: rotated −6°, red outline box, bold red text, slams in (scale 1.4 → 1.0 in 4 frames) with a small shake.
4. **Node / mind-map graph**: dark pill chips with a coloured icon, joined by thin grey curved lines; a **glowing lime dot travels along each line** as the next chip appears. A lime centre pill for the main idea ("আসল কাজ ৪টা"), four branches.
5. **Chapter cards ("কথা ০১ … ১০")**: full-screen **lime** (sometimes red) background, small black "কথা" tag, a huge numeral ("০১") in black with a 3D drop shadow, a white label box with black text tilted slightly + a one-line subtitle. Hold ~2.5 s.
6. **Charts**: flat lime line that suddenly curves up (hockey stick), timelines with dots and labels, bar charts (lime bars, one blue), a gauge (red → yellow → lime) whose needle swings, an audience-retention curve.
7. **Checklist card**: dark card, lime header ("আজকের ভিডিওতে"), lines tick in one by one with lime ✓.
8. **Compare cards**: red-X card vs lime-✓ card side by side.
9. **Crowd grid**: rows of small grey person icons; one turns lime ("শুধু আপনি").
10. **Audio waveform**: red jagged waveform = bad audio, lime clean waveform = good audio.
11. **App windows**: mac-style window (search box, comments panel, script editor) with typed text.
12. **Strike-through**: red X lines crossing out previous chips.
13. **Logo ident**: channel name in lime with glow + YouTube icon, at ~0:29 after the hook, and again at the end over a sunset silhouette with "কাজে লেগে থাকুন" + Subscribe button.

## 5. Motion and camera
- Everything floats: chips and cards drift slightly (1–3 px/s) and have a gentle 2.5D tilt.
- Pop-ins: scale 0.85 → 1.0 with a little overshoot, 6–8 frames, plus blur-in.
- Lines draw on (stroke-dashoffset style), then a glowing dot runs along them.
- Background blobs move slowly all the time, so no frame is ever static.
- Stock footage gets a slow push-in (≈ 3–5 % over the shot) and a cool or warm grade, with a dark vignette.

## 6. Transitions
- Default: **blur dissolve** (outgoing blurs + fades, incoming blurs in), ~0.2 s.
- Section change: **diagonal colour wipe** (lavender, blue or red plate sweeps across at an angle), ~0.4 s, then the chapter card.
- Into footage: quick blur cut; footage to graphics: fade through dark.
- Only ~47 hard scene changes in 11 minutes; the rest are in-place builds on the same canvas.

## 7. Pacing and structure
- 0:00–0:29 **hook**: counter, fake viral cards, "চোখে ধুলো" stamp, empathy footage (late-night editor, sad boy), then logo ident.
- 0:29–1:15 promise + checklist of what the video covers + "আসল কাজ ৪টা" map.
- Then **10 numbered "কথা" chapters**, each: chapter card → 30–60 s of diagrams + 1 footage cutaway.
- "শেষ কথা" lime card → recap chips → logo outro + Subscribe.
- A new visual element appears every **2–4 s**; a new caption group every ~1–1.5 s.

## 8. Sound (measured)
- Integrated **−14.0 LUFS**, loudness range only **2.9 LU** → voice is heavily levelled/compressed and very forward.
- Nearly mono (side signal −23 dB under mid).
- Energy sits 80 Hz–2 kHz (warm, close mic); little air above 6 kHz.
- **Music bed is very low**: in pauses the level drops to ≈ −36 dB vs speech ≈ −15 dB (≈ 20 dB under the voice), and in a few spots it goes fully silent. It reads as a soft tonal pad, not a beat.
- **SFX are sparse and tied to graphics**: a rising tick under the counter (0:02.5), soft whooshes/impacts on transitions (0:04.5, 0:11.8), low boom on the logo hit (0:29.5), light UI tones when chips appear. Roughly 1 accent every 5–10 s, always quiet.
- This matches our informational audio profile (voice first, music 20–25 dB under, few SFX), so we use our existing sound rules and `sfx-kit/` unchanged.

## 9. How we build it (Amin's Hub)
- **Engine:** HyperFrames (HTML + GSAP): chips, node graphs, cards, charts and blur captions are native there. Template to create on the first video: `shorts/<slug>-neon/`.
- **Font:** Li Ador Noirrit Bold (bundle via `@font-face` from `fonts/LiAdorNoirrit/`).
- **Footage cutaways:** Pexels clips as in Footage Explainer (licence logged), graded and pushed in.
- **Captions:** word timings from our timing tool, then the two-tier blur-in caption component (keyword chosen per group: the one word that carries the meaning).
- **Our branding, not theirs:** our own logo ident ("Amin's Hub"), our chapter word (e.g. "পয়েন্ট ০১" or "ধাপ ০১"); keep the lime system but never copy their card texts, stamps or script.
- **Best for:** advice, how-to, YouTube/creator tips, money and career explainers, list videos ("১০টা ভুল"). Less suited to history (use Cinematic Editorial or Story Film there).
