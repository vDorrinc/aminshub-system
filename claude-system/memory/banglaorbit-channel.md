---
name: banglaorbit-channel
description: "Bangla Orbit (@Banglaorbit) is the user's 2nd channel — cinematic Bangla history documentaries; full system in banglaorbit/, 4 approval gates"
metadata:
  node_type: memory
  type: project
  originSessionId: 357e5d74-5af0-458c-aa20-98cf3f0e748a
  modified: 2026-12-11T16:58:02.531Z
---

On 10 Dec 2026 the user handed Claude full production management of **Bangla Orbit**, a separate channel from Amin's Hub. Its positioning is "অজানা গল্প। অবিশ্বাস্য সত্য। ইতিহাসের নতুন দৃষ্টিভঙ্গি।": cinematic 8–10 min Bangla documentaries, 1 a week, plus 2–3 Shorts each. Amina is the presenter, ElevenLabs voices a female Bangla narrator, and the style is cinekit.

The whole system is in `C:\Meftahul Amin\banglaorbit\`:
- `BRIEF.md`: the user's brief
- `README.md`: pipeline and rules
- `CALENDAR_90D.md`: 14 Dec 2026 – 13 Mar 2027, with E01 publishing Sat 2 Jan
- `TRACKER.md`
- `episodes/BO_E##_Name/` (7 subfolders each)
The PDF playbook the user sent lost all its English text, so use BRIEF.md instead.

**Why:** the user wants Claude to run the channel like a senior producer, from research to analytics, without inventing facts.

**How to apply:**
- Stop at the 4 owner gates: G1 topic, G2 research and outline, G3 final script, G4 the first finished videos before publishing.
- Fact rules: tag each claim Confirmed / Single / Disputed, use safe wording for disputed numbers, and label every AI reconstruction.
- E08 (the 1971 steamer story) stays on hold until 2 independent sources confirm it.
- Paid generation, uploads and settings need a yes. The owner signs in to YouTube themselves.

**10 Dec, owner decision:** Amin's Hub becomes প্রবাসী and immigration only. Its history and money topics (Sundarbans E11, inflation E12) move to Bangla Orbit.

**11 Dec 2026 update:**
- **Cadence:** publish daily. Each week is 2 long videos (Tue 8 pm BD E-documentary, Sat 8 pm H-heritage of 4–5 min) and 5 Shorts at 3 pm BD, all cut from the long videos.
  - The owner records only the voiceover; Claude does everything else.
  - The calendar is in `CALENDAR_90D.md` and `CALENDAR_DAILY_90D.csv`.
- **Google Sheet:** the managed sheet is now id `1r4gPqSYWTpaiNA4lSJAYjA57OfEHRPGx8Uq88jfCa7w`. It is owned by the connected account and has these tabs:
  - ক্যালেন্ডার
  - সিদ্ধান্ত
  - ভয়েসওভার
  - YouTube অবস্থা
  - নস্টালজিয়া আইডিয়া
- **The old sheet** (`13-oAc22…`) is view-only for Claude.
- **Videos made Private:** at the owner's request, 18 old off-topic long videos and 32 Shorts (news and politics) were set to Private. The 90s TV ads video stayed Public; it is the top performer.
- **Studio:** Bangla Orbit is a brand channel on the same Google account. Switch through youtube.com/account → All channels.
- **Nostalgia:** the owner likes "old is gold" emotional nostalgia (BTV era) as a content direction. 14 ideas are in the sheet (N01–N14), true events only, and no old clips or songs because of copyright.
- **Styles chosen by the owner on 11 Dec:** E documentaries use **Cinematic Editorial**; N nostalgia uses **Story Film**. Both carry Bangla Orbit's saffron-yellow colours and logo, not Amin's Hub branding. Styles for the H heritage episodes and the Shorts are still open.
- **Nostalgia slots:**
  - N05 Meena: 26 Dec. No Meena art, because UNICEF owns the copyright.
  - N10 games: 9 Jan.
  - N11 school-gate snacks: 23 Jan.
  - N06 clay bank: 27 Feb.
  - N09 Eid card: 6 Mar.
- **Done 11 Dec:** H01 scheduled 12 Dec + H02 scheduled 15 Dec, both 14:00 GMT (8pm BD), cinekit thumbnails (cine/projects/puran-dhaka + lalbagh) uploaded; 6 cartoon Shorts moved to 13/16/20/23/27/30 Dec 09:00 GMT. Studio date-picker: click date field, pick day; time list option needs scroll_to; time zone GMT+0.

Related: [[ai-presenter-style]], [[cinematic-editorial-system]], [[script-writing-system]].
- **Shorts from long videos (11 Dec):** builder `shorts/bo-shorts/make_shorts.py` (9:16 frame-in-middle over blurred bg, hook 2.4 s then title, Li Ador captions from pieces.json, saffron "বাংলা অরবিট" pill). Run it via PowerShell (Edge typesetter fails from Bash). Scheduled 09:00 GMT: 14 Dec Rf4r-nIcQgo, 17 Dec 3ES3uVPJeiA, 18 Dec oaUF_nr42l0, 21 Dec 4XFwaTfT9Xg. Related-video link on Shorts needs the owner's one-time YouTube verification (not done). Studio switch to Bangla Orbit: youtube.com/account → All channels → Bangla Orbit option.
