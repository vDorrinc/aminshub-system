---
name: sound-design-standard
description: "From 30 Nov 2026 every video's audio follows the user's three sound skills (sound-engineer + audio-post-production + informational-youtube-audio-profile): documentary ambient music 20–25 dB under voice, very few SFX, -14 LUFS / -1 dBTP, QC report"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-11-30T23:11:11.639Z
---

On 30 Nov 2026 the user pasted three audio specs, installed as user skills:
- `~/.claude/skills/professional-video-sound-engineer/SKILL.md`
- `~/.claude/skills/professional-audio-post-production/SKILL.md`
- `~/.claude/skills/informational-youtube-audio-profile/SKILL.md`

Load all three for any work that creates, edits or replaces video audio. The profile is the user's default format and wins on music style, music level and SFX density:
- modern cinematic documentary ambient music picked by story type
- music 20–25 dB under the voice
- per 60–90 s: 1–3 accents and 0–2 transitions
- when unsure, simpler

**Why:** the user wants cinematic, purposeful, professionally mastered sound instead of a generic music bed and repeated whooshes.

**How to apply:**
- **Before mixing:** analyse the video, then write a sound-design blueprint table (time, event, emotion, music, ambience, Foley, SFX, with real asset filenames).
- **Mix structure:** keep separate stems (voice, music, ambience, Foley, SFX). Music is sectioned by emotion with crossfades, ducked 20–25 dB under voice with sidechain/automation, never one fixed level.
- **Voice:** gentle EQ, compression and de-ess.
- **Master:** about −14 LUFS integrated, −1 dBTP. Re-measure after mastering.
- **Deliver:** video, audio mix, blueprint timeline, asset list, and an automated QC report.
- **Tools:** all the FFmpeg filters are present. Python libs (librosa, scipy, soundfile, pyloudnorm, pydub, matplotlib) were installed on 30 Nov 2026.
- **Honesty:** I can't truly listen, so subjective calls are labelled as measurement-based. Never claim an asset I don't have.

**Disk conflict:** this skill says "keep intermediates, don't delete sources", but [[captioned-only-output]] says delete heavy intermediates (disk ~19 GB free). Resolution until the user decides otherwise:
- never delete the user's original voice files or music/SFX kit files
- keep the small deliverables (final mix as compressed audio, blueprint, asset list, QC report)
- still delete frames, stock clips and uncaptioned video copies

**8 Dec 2026 user complaint:** "amin er voice onek kom shona jasse". The cartoon projects (mayer-voice, luggage) had still used the old mix.py (music −6 dB, no master), giving −18 to −20 LUFS with the narrator buried. Fixed with `shorts/luggage/tools/mix2.py`: voice chain + music ducked −18 dB under speech / −11 in gaps + SFX −14, then volume + alimiter to −14 LUFS. **Every cartoon must be mixed with mix2.py, never mix.py.** Both videos were re-uploaded; the old ones were deleted with user OK.

This replaces the older house rule (music at 0.5× voice ≈ −6 dB, no ducking, synthesized SFX from mix.py/audio.py). Related: [[reference-style-guide]], [[editing-effects-playbook]].
