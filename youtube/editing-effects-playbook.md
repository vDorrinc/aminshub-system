# Editing effects playbook — Amin's Hub (30 Nov 2026)

These are the 19 effects you asked me to use in upcoming videos. For each one:
- **What it is:** the effect in one line. These names are common editing terms; I couldn't find one app that uses all 19, so if your list came from a specific template pack, send a reference link and I'll match it exactly.
- **When to use it:** where it fits our videos (long-form explainers and Shorts).
- **How I build it:** the HyperFrames registry item I start from (checked in the local catalog today), or how I hand-build it when nothing fits.

## Rules so the effects help retention instead of hurting it
1. **Story first.** Every effect has to point at something the voice is saying at that moment, never just decoration.
2. **Light effects (Snap Zoom, Digital Zoom):** every 2–3 sentences in long-form, on the key word.
3. **Signature effects (Orbit, Dolly Zoom, Frame Break, Magazine Cover, Zoom Portal):** at most one every 30–45 s, and only at section openings or twists.
4. **Hook:** use one signature effect in the first 3–5 seconds.
5. **Readability:** text effects stay ≥ 28 px at 1080p and never cover the caption band.
6. **Transitions:** stick to two or three types per video (e.g. Zoom Through Cut and Snap Zoom). Mixing every style looks amateur.

## The 19 effects

| # | Effect | What it is | When to use it in our videos | How I build it |
|---|---|---|---|---|
| 1 | **Orbit Effect** | The camera circles a subject (globe, product, the host) in 3D while labels or cards orbit around it | Country intros: a globe orbit landing on নিউজিল্যান্ড/মালয়েশিয়া | `orbit-card`, `locked-nucleus-orbit`, `carousel-orbit-5` |
| 2 | **Chat Takeover** | Chat bubbles pop in fast until they fill the screen | Viewer questions: "ভাই, খরচ কত?", "ভিসা কীভাবে?" as a hook or section intro | `message-thread-reveal`, `thread-message-stack`, `chat-message` |
| 3 | **Frame Escape** | The subject steps out of the frame or border it sits in (pop-out, 3D look) | Hook: the host leans out of a photo card or a TV frame | `freeze-frame-dressing` + a cutout layer (the cartoon host is already a separate layer; for stock people I make a cutout first) |
| 4 | **Snap Zoom** | A fast punch-in with motion blur, timed to a word or beat | Key numbers: "৬৪ দিন!", "NZ$২৩.৯৫" | `velocity-throw-snap`, `yt-camera-move` (zoom), GSAP scale with blur |
| 5 | **Checklist Pop** | List items appear one by one with a ✓ pop | **7 Dec "বিদেশ যেতে কি কি লাগে?"**: পাসপোর্ট ✓ ভিসা ✓ … | `mk-specs-list`, `marker-checklist-card`, `success-check` |
| 6 | **Headline Stack** | News headlines or clippings stack up on screen | Fact-backed claims: gold price, remittance, GI tag news (always with the source name) | `keyframe-scrub-stack`, `camera-rig-depth-stack`, restyled as newspaper cards |
| 7 | **Zoom Portal** | The camera zooms into an object (map, window, eye, screen) and comes out in the next scene | Map → country, phone screen → website, window → landscape | `vfx-portal`, `zoom-through-transition`, `wireframe-portal-title` |
| 8 | **Growth Curve** | An animated line or bar chart rising, with value labels | Money topics: wages, prices, remittance, gold | `data-chart`, `animated-bar-chart`, `bar-chart-race`, `decline-chart` (for drops) |
| 9 | **Studio Reveal** | A pull-back from a close-up reveals the full set or studio around the host | Intro "হ্যালো বন্ধুরা, আমি আমিন" and section changes | `ui-3d-reveal`, `panel-reveal`, plus a camera pull-back on the host scene |
| 10 | **B-roll Overlay** | Picture-in-picture: B-roll in a framed window over the host, or the host in a corner over B-roll | Host keeps talking while proof footage plays (cities, offices, documents) | Custom PiP frame + `hw-frame` / `device-frame-stage`, `organic-light-leak-overlay` on entry |
| 11 | **Paper Cutout** | Subjects and props look like cut-out paper on a textured background (white edge, tape, torn paper) | History topics: ৬৪ জেলার নাম, মসলিন, রসগোল্লা | `paper-collage-reveal`, `torn-paper-rip`, `freeze-frame-dressing` |
| 12 | **Dolly Zoom** | Vertigo shot: the subject stays the same size while the background stretches | Twist moments: "কিন্তু এখানেই সবচেয়ে বড় চমক!" | `camera-dolly-zoom` |
| 13 | **Magazine Cover** | The subject is placed on a magazine-cover layout (masthead, cover lines) | Country or person intro: "NEW ZEALAND — দেশ কেমন?" as a cover | Hand-built HTML layout (masthead + cover lines) + a cutout; `transitions-cover` for the entry |
| 14 | **Liquid Glass** | Frosted, glossy glass cards or notifications over footage | Stat cards (খরচ, বেতন, জনসংখ্যা) and info pills over B-roll | `liquid-glass-widgets`, `liquid-glass-notification`, `vfx-liquid-glass` |
| 15 | **Zoom Through Cut** | A transition that zooms through a focal object into the next scene | Section changes in long-form (default transition) | `zoom-through-transition`, `cinematic-zoom`, `transitions-scale` |
| 16 | **Green Screen** | The host is keyed over footage, screenshots or websites | The host "presenting" a website, map or news page | The cartoon host renders on a transparent background, so no keying is needed. For your real camera footage, record on green or any plain background and I key it (`media-use` cutout tools). `filmed-screen`/`yt-screen-warp` make a page look like it's on a screen |
| 17 | **Frame Break** | The frame shatters or breaks apart into the next scene | Big reveals: "উত্তর হলো… নরওয়ে!" | `transitions-destruction` |
| 18 | **Digital Zoom** | A slow push-in or crop-in on the same shot (Ken Burns or a punch-in on a talking head) | Every long talking or B-roll stretch, to keep the frame moving | Already in use (NZ video: 1.0↔1.12 Ken Burns); `yt-camera-move` |
| 19 | **Phone Mockup** | Content shown inside a phone frame, often with the camera diving into the screen | Official websites (immigration.govt.nz), apps, YouTube comments | `device-frame-stage`, `parallax-device-dive`, `multi-device-splay` |

## Ready-made plan for the next long-form (7 Dec · বিদেশ যেতে কি কি লাগে?)
| Moment | Effect |
|---|---|
| Hook (0–5 s) | **Chat Takeover**: "বিদেশ যেতে কি কি লাগে ভাই?" bubbles flood the screen → **Frame Break** into the title |
| Host intro | **Studio Reveal** |
| Each document (পাসপোর্ট, ভিসা, পুলিশ ক্লিয়ারেন্স…) | **Checklist Pop** + **Snap Zoom** on the item name |
| Official websites | **Phone Mockup** with a dive into the screen |
| Cost section | **Growth Curve** or bar chart + **Liquid Glass** stat cards |
| News or official notices | **Headline Stack** (with sources) |
| Section changes | **Zoom Through Cut** |
| Twist or warning ("দালাল থেকে সাবধান") | **Dolly Zoom** |
| B-roll stretches | **Digital Zoom** + **B-roll Overlay** with the host |

## What I need from you for some effects
- **Green Screen, Frame Escape, Magazine Cover, Paper Cutout with your real face:** a clip of you on a plain or green background. Otherwise I use the cartoon host, which works now.
- **The exact look from a specific app:** a reference video link for each effect, and I'll match it.
