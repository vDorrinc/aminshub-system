# BanglaOrbit production system

The user's second channel, **Bangla Orbit** (@Banglaorbit). It is kept separate from Amin's Hub: separate positioning, calendar and rules.
**Source of truth:** the role brief the user pasted on 10 Dec 2026, saved as [`BRIEF.md`](BRIEF.md). The PDF version (`BanglaOrbit_Channel_Operations_Playbook.pdf`) lost all of its English text when it was exported, so the brief is used instead.

**Tagline:** অজানা গল্প। অবিশ্বাস্য সত্য। ইতিহাসের নতুন দৃষ্টিভঙ্গি।
**Format:** cinematic Bangla documentary and explainer, 8–10 min long-form plus 2–3 Shorts per episode.
**Audience:** Bangladesh first, then Bangla speakers worldwide. Mobile-first.

---

## 1. Pillars (planning shares)
| Code | Pillar | Share |
|---|---|---|
| H | Bangladesh history and forgotten stories | 30–35% |
| C | Food, traditions and culture | 20–25% |
| E | Economy and society | 20% |
| M | Mystery, historical places, myth vs reality | 10–15% |
| P | Important people and biographies | 10–15% |

Mystery is a way of telling the story. It never permits inventing facts.

## 2. Pipeline: 11 stages and 4 approval gates
Every episode moves through these stages in order. Its status lives in `TRACKER.md`.

| # | Stage | Output (in the episode folder) | Gate |
|---|---|---|---|
| 1 | Topic and angle | `01_Research/angle.md` | **G1: owner approves topic and angle** |
| 2 | Research | `01_Research/research-report.md`: source log with 3–5+ sources and a quality grade for each | |
| 3 | Fact sheet | Claims table in the research report: **Confirmed** (2+ independent sources) / **Single-source** / **Disputed** / **Rejected** | |
| 4 | Outline | `02_Script/outline.md` | **G2: owner approves research and outline** (always for sensitive topics) |
| 5 | Script | `02_Script/BO_E##_Name_Script_v01.md` and later versions | **G3: owner approves final script** |
| 6 | Voiceover script | `03_Voiceover/vo-script.md`, `pronunciation.md` | |
| 7 | Voiceover | ElevenLabs takes, listened to in full; re-run bad sections | |
| 8 | Visuals | `04_Visuals/storyboard.md`, prompts, `licences.md` (source and licence for every asset) | |
| 9 | Edit | `05_Edit/`: build files, captions, mix at −14 LUFS with voice on top | |
| 10 | QA and packaging | `07_Thumbnail_Metadata/`: 3 titles, 2 thumbnails, SEO, chapters, pinned comment | **G4: owner approves the first finished videos and thumbnails before publishing** |
| 11 | Publish, Shorts, review | Upload (the owner signs in), 2–3 Shorts, review at 24 h / 7 d / 28 d | |

The gates stay in place until the owner says in writing that a stage can run without approval. Paid generation (ElevenLabs credits, vidIQ/AI video), uploads, channel settings, deletions and any money always need an explicit yes.

## 3. Fact rules (from the brief, §5)
- Prefer primary documents, official records, academic work, archives, museums, universities, UNESCO and reputable journalism. Wikipedia is used only as a map to its references; it is never the final source.
- No invented dialogue, eyewitness accounts, dates, numbers or quotes. Legends are labelled as legends.
- AI reconstructions carry an on-screen label: **"AI দিয়ে পুনর্নির্মিত দৃশ্য"**. They are never passed off as archival photos.
- Any gap in the research is reported to the owner; never fill it with a guess.
- If a number differs between sources, the script either gives the range with attribution ("কোনো সূত্রে ২৬, কোনো সূত্রে আরও বেশি") or leaves it out.

## 4. Production assets already in this repo
| Need | Use |
|---|---|
| Amina presenter | `shorts/ai-host/character/AMINA.md` (identity lock prompt and pose library). BanglaOrbit look: cream outfit, gold accessories, dark warm studio, podcast mic (`look-podcast-mic`). Amina appears only in the intro, key transitions and the conclusion. |
| Documentary edit engine | `cine/cinekit` (Cinematic Editorial: archival frames, aged paper, kinetic Bangla type, grain). This is the default style for BanglaOrbit long-form. |
| Script process | `youtube/script-writing-system.md`, with the long-form structure in §5 below |
| Bangla font | Li Ador Noirrit (`fonts/`) |
| SFX | `sfx-kit/` |
| Audio standard | informational audio profile: music 20–25 dB under the voice, very few SFX, −14 LUFS |
| Voice | ElevenLabs. **Still to pick:** a female Bangladeshi Bangla documentary voice. Test 2–3 voices on the E01 cold open, then lock the winner and its settings in `voice-preset.md`. |

## 5. Long-form structure (8–10 min)
| Block | Time | Content |
|---|---|---|
| A. Cold open | 0:00–0:25 | A powerful moment, question or fact. No channel intro. |
| B. Intro and context | 0:25–1:00 | What the subject is and why it matters. Amina on camera. |
| C. Main story | 1:00–5:30 | Chronological story, re-hook every 60–90 s |
| D. Turning point | 5:30–7:30 | The reveal, the conflict, the consequence |
| E. Evidence | inside C and D | What is known, what is disputed, what the evidence supports |
| F. Conclusion | last 45–60 s | A restrained, meaningful takeaway. Amina on camera. |
| G. CTA | last 10–15 s | A natural subscribe or comment prompt, and the next episode |

Narration pace for planning: about **120–130 Bangla words per minute**, so a 9-minute episode is roughly 1,100 words. Never pad to reach a length.

## 6. Voice direction (paste into every voiceover session)
> Read in natural Bangladeshi Bengali. Sound like a thoughtful documentary storyteller, not a newsreader or an advertisement. Keep the opening intriguing, factual sections clear and measured, and the emotional ending sincere but restrained. Pronounce names carefully. Pause naturally after important questions and revelations.

## 7. Folder and file naming
```
banglaorbit/episodes/BO_E01_OperationJackpot/
  01_Research/  02_Script/  03_Voiceover/  04_Visuals/  05_Edit/  06_Exports/  07_Thumbnail_Metadata/
```
Files: `BO_E01_OperationJackpot_Script_v01`, `..._Voiceover_Final`, `..._FinalVideo`, `..._Thumbnail_Final`.
Rendered MP4s and WAVs are not in git (re-create them from the build files). Copy `episodes/_TEMPLATE/` for each new episode.

## 8. Weekly cycle
| Day | Work |
|---|---|
| Mon | Next topic: angle and research plan (G1) |
| Tue | Research, fact sheet, outline (G2) |
| Wed | Script and fact-check (G3) |
| Thu | Voiceover and visual collection |
| Fri | Edit, captions, thumbnail |
| Sat | QA, SEO, schedule (G4 while it applies); **publish** |
| Sun | Comments, 24 h review, weekly report |

## 9. Analytics review
Check at **24 h, 7 d and 28 d**. Compare each video only with the channel's own earlier videos of the same format and age.
**What to track:**
- impressions
- CTR
- average view duration (AVD)
- retention at 30 s
- the main drop-off points
- traffic sources
- returning viewers
- subscribers gained
- useful comments

Log every check in `TRACKER.md`. Write the weekly report from `reports/_weekly-template.md`.

## 10. Owner keeps control of
- channel ownership
- account security
- monetisation and payments
- sponsorships
- ad spend
- major brand changes
- deleting anything

Claude never asks for or handles the Google password. The owner signs in to YouTube Studio themselves.
