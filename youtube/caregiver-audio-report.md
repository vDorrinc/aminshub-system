# Caregiver video: audio report (1 Dec 2026)

Video: "কেয়ারগিভার কোর্স কোথায় করবেন? জাপান, UK, ইউরোপ" (4:03). Built to the informational-youtube-audio-profile, with the voice first.

## Processing
- **Voice:** `Audio/Long/Caregiver.mp3`, unchanged in timing. Processing: 75 Hz high-pass, de-esser, 2.5:1 compression. No denoise, because the recording is clean.
- **Music:** YouTube Audio Library tracks, the same set as the Bidesh video: nebula, level and event_horizon.
  - EQ: high-pass at 90 Hz, −3 dB at 180 Hz, and −4 dB at 2.8 kHz to leave room for the voice.
  - Level: 22 LU under the voice while speaking, rising by up to 6 dB only in real pauses.
  - Dropout: 5.9–6.6 s, before the hook payoff "দরজাটাই বন্ধ!".
- **Sound effects:** 10 events from the Mixkit kit, which covers 6 accents plus 4 section transitions. No ambience, because the paper-explainer look has no location scenes.

| Time | Sound | Why |
|---|---|---|
| 6.6 | short bass hit | Red block: "দরজাটাই বন্ধ!" |
| 31.7 | small sweep | UK chapter |
| 74.2 | short bass hit | Red block: old or false information |
| 78.9 | small sweep | Japan chapter |
| 96.2 | deep impact | Red block: "কোনো শর্টকাট নেই" |
| 129.6 | small sweep | Course chapter |
| 153.2 | short bass hit | Red block: "গ্যারান্টি নেই" |
| 175.7 | air woosh | Europe chapter |
| 181.1 | short bass hit | Red block: "একটাই ভিসা নেই" |
| 199.1 | page turn | Checklist lands |

**Music sections:**
| Section | Time (s) | Track | Character |
|---|---|---|---|
| A | 0–14.7 | nebula | Tension, dark pad |
| B | 14.7–78.8 | level | Informational pulse |
| C | 78.8–129.5 | event_horizon | Smooth ambient |
| D | 129.5–198.9 | level | Informational pulse |
| E | 198.9–end | event_horizon | Warm outro |

## QC (measured)
| Check | Result |
|---|---|
| Integrated loudness | **−14.0 LUFS** |
| True peak | **−1.0 dBTP** |
| Loudness range | 2.2 LU |
| Music vs voice while speaking | −21.5 dB |
| Clipped samples | 0 |
| Longest silence | 0.06 s |

**Loudness by section:**
| Section | Loudness |
|---|---|
| A | −14.0 LUFS |
| B | −14.2 LUFS |
| C | −14.4 LUFS |
| D | −13.8 LUFS |
| E | −13.7 LUFS |

## Assets and licences
- **Music:** YouTube Audio Library.
- **Sound effects:** Mixkit Sound Effects Free License. YouTube use is allowed with no attribution needed. Don't register these sounds in Content ID.
- **Photos:** Pexels (free licence), 38 photos in `shorts/caregiver/photos`.

Files: `shorts/caregiver/work/sound_plan.json` (blueprint), `work/mix.py`, `work/audio/qc.json`.
