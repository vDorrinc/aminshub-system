# মসলিনের ইতিহাস: Cinematic Editorial sample (0:00–0:26, 16:9)

## Creative direction
*"A museum after closing time."* The story of muslin is told the way a curator would walk you through a dark gallery:
- one lamp at a time
- a rumour pinned to the wall as a document
- the city framed like a treasure
- a voyage drawn on an old chart
- then the lights come up on the cloth itself

## Palette and looks
| Role | Hex | Used for |
|---|---|---|
| Walnut wall | `#4a3423` | the past, gallery home base (look **walnut**) |
| Indigo night | `#1b2331` / `#0d1119` | rumour and the turn (look **indigo**) |
| Chart paper | `#ead9b8` | maps and documents (look **paper**) |
| Ivory wall | `#e9e1d2` | luxury, clarity (look **ivory**) |
| Muslin | `#f4ecda` | the cloth, the hero material |
| Vermilion | `#c8372d` | one keyword per beat, stamps, route, underline |
| Lamp gold | `#e2c58f` | period titles, frame gilding |

Warm/cool separation: tungsten-warm highlights in walnut scenes, cool indigo for tension, bright neutral ivory for the resolution.

## Type system
- **Headlines:** Hind Siliguri SemiBold (`display` / `accent` / `ink`).
- **Quiet words:** Nirmala UI Light (`light`).
- **Labels and placards:** Hind Siliguri (`label`) + Nirmala UI (`placard`).
- **Numerals:** Bangla digits in Hind Siliguri (`year`).
- Max three sizes per frame; one vermilion keyword per beat.

## Scene table
| # | Time | Narration | Visual | Camera | Typography | Transition in | Sound |
|---|---|---|---|---|---|---|---|
| 1 | 0.00–3.80 | একটা কাপড়… যেটা আংটির ভেতর দিয়ে চলে যেত! | Sheer muslin threads through a gold ring under one spotlight; a glint on the ring; floating dust | Slow push-in + drift toward the ring; background at 0.55 depth, dust at 1.6 (parallax) | "আংটির ভেতর দিয়ে" mask-up per word; torn tag "প্রচলিত গল্প" (accuracy) | — | Dark pad fades in |
| 2 | 3.80–9.35 | শুনেছো, এই কাপড় তৈরি বন্ধ করতে নাকি তাঁতিদের আঙুল কেটে দেওয়া হয়েছিল? | Aged document slides onto an indigo desk under a lamp; loom threads blur past in the foreground; ink circle around "আঙুল"; red stamp "জনশ্রুতি" | Card tilts in 3D and settles; slow push and rotate; threads at 1.5 depth | Kicker fade-rise; headline mask-up synced; circle at 8.05 s; stamp at 8.92 s | **Fabric** sweep (cloth story) | — |
| 3 | 9.35–12.55 | কিন্তু আসল গল্পটা আরও ভয়ংকর। | Darkness; scattered words; "ভয়ংকর" in vermilion | Slow counter-rotation + push | Blur-in scattered words at their spoken times | Hard cut on the breath | **Music hush 9.05–9.6**; heartbeat impact on "ভয়ংকর" (11.6) |
| 4 | 12.55–15.0 | একটু পেছনে যাই। মুঘল আমল। | Walnut gallery wall, brass picture lamp; year rewinds ২০২৬ → ১৬১০; red underline | Lamp-on reveal, slow push | Odometer digits; "মুঘল আমল" mask-up | **Black + lamp flicker** | Music section B (warm ambient) |
| 5 | 15.0–17.55 | ঢাকার নাম তখন শুধু একটা শহর ছিল না। | Camera tracks right along the same wall; a gilt-framed engraved riverside city swings onto the wall under the second lamp; yellow tag "শুধু শহর নয়"; placard "ঢাকা · জাহাঙ্গীরনগর / মুঘল বাংলার রাজধানী, ১৬১০" | Lateral track (spatial continuity), frame flies in with a 3D swing and a moving wall shadow | Placard fade-rise; tag pop | (continuous) | — |
| 6 | 17.55–20.95 | এই শহরের তৈরি মসলিন যেত ইউরোপের রাজপ্রাসাদে। | Old chart; pin "ঢাকা"; dotted voyage line drawn by a little ship; pin "ইউরোপের রাজপ্রাসাদ" | Camera rides the ship (1.3× zoom), then pulls out to reveal the whole route | Labels at the pins | **Paper** slide (a sheet over the gallery) | Page-turn Foley on the slide (17.33) |
| 7 | 20.95–26.05 | রানি, সম্রাট, অভিজাতদের কাছে এই কাপড় ছিল বিলাসিতার প্রতীক। | Bright ivory gallery; three framed textile swatches (sheer muslin and jamdani-style figured muslin on dyed grounds) land one per spoken noun, with placards; title "বিলাসিতার প্রতীক" | Frames arrive from three directions; slow push-in with side frames easing outward (depth); fade to black | Placards per noun; title mask-up in two words, the keyword in vermilion | **Light-leak** dissolve (time shift) | Music fades with the end |

## Assets (all original or licensed)
| Asset | Source | Licence |
|---|---|---|
| Walls, lamps, paper, chart, compass, ship, ring, muslin, swatches, engraved skyline, tags, stamp | Procedural (`cinekit/textures.py`) | Original |
| Fonts: Hind Siliguri, Baloo Da 2 | Google Fonts | OFL |
| Fonts: Nirmala UI, Georgia | Windows system fonts | Use in video rendering is fine |
| Voice | `Audio/Moslin er itihash.mp3` (the user's own) | Owned |
| Music: nebula, event_horizon | YouTube Audio Library (already in `shorts/nz/music`) | YouTube Audio Library |
| SFX: acc_heartbeat_impact, foley_page_turn | `sfx-kit` (Mixkit) | Mixkit SFX Free License |

**Accuracy notes on screen:**
- The ring line is tagged "প্রচলিত গল্প".
- The finger-cutting line is stamped "জনশ্রুতি".
- 1610 is the year Islam Khan made Dhaka (Jahangirnagar) the Mughal capital of Bengal.
- The skyline is an illustration, not a historical view.

## Upgrade slots (need the user's OK to download)
Public-domain archival images would make scenes 5 and 7 stronger: a period view of Dhaka, a museum muslin or jamdani piece, a period portrait in muslin. They drop straight into `tx.gold_frame(Image.open(...))`, replacing `engraving_city()` and `swatch()`.
