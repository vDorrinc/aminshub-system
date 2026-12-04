# Audio report: বিদেশ যেতে কি কি লাগে? (v2 mix, 30 Nov 2026)

Follows the user's skills: professional-video-sound-engineer, professional-audio-post-production, informational-youtube-audio-profile.

**Limit:** I can't listen, so every level and timing decision below comes from measurement and the visual timeline. Please give it one listen on headphones and on a phone speaker.

## 1. Sound design blueprint

| Time (s) | Visual event | Emotion | Music | Ambience | SFX / Foley |
|---|---|---|---|---|---|
| 0.0–41.7 | Section start: A hook + intro | tension, dark pad | **nebula.mp3** from 20 s, fade in 1.5 s, crossfade out 2.0 s | | |
| 0.0–8.6 | airport terminal + baggage claim B-roll | | | amb_airport_terminal at -27 LU vs voice, 1.0 s fades, ducked 40% under speech | |
| 12.55 | Frame Break: frame shatters into the checklist cover | | | | **acc_short_bass_hit** at -12 LU vs voice, onset aligned to the visual |
| 21.20 | Dolly Zoom on '3 mistakes' tease | | | | **acc_suspense_swell** at -18 LU vs voice, onset aligned to the visual |
| 41.7–137.5 | Section start: B checklist 1-4 | informational pulse | **level.mp3** from 0 s, fade in 2.0 s, crossfade out 2.0 s | | |
| 63.35 | Zoom Through Cut into section 2 (visa) | | | | **trans_small_sweep** at -17 LU vs voice, onset aligned to the visual |
| 92.00 | Zoom Portal through the plane window | | | | **trans_air_woosh** at -17 LU vs voice, onset aligned to the visual |
| 97.9–105.6 | visa interview room | | | amb_office at -27 LU vs voice, 0.8 s fades, ducked 40% under speech | |
| 101.95 | 'REJECT' stamp in the interview chat | | | | **acc_short_bass_hit** at -13 LU vs voice, onset aligned to the visual |
| 108.90 | first paper cut-out lands | | | | **foley_page_turn** at -16 LU vs voice, onset aligned to the visual |
| 137.5–217.2 | Section start: C bank, ticket, stay | smooth ambient | **event_horizon.mp3** from 100 s, fade in 2.0 s, crossfade out 1.5 s | | |
| 138.85 | 'most important' slam (bank statement) | | | | **acc_deep_impact** at -12 LU vs voice, onset aligned to the visual |
| 142.0–147.6 | bank scene under the host | | | amb_office at -28 LU vs voice, 0.6 s fades, ducked 40% under speech | |
| 163.20 | suspicious deposit spike on the chart | | | | **acc_heartbeat_impact** at -13 LU vs voice, onset aligned to the visual |
| 182.94 | Zoom Through Cut into section 6 | | | | **trans_small_sweep** at -18 LU vs voice, onset aligned to the visual |
| 216.60–217.35 | Music dropout | Anticipation | Music down 30 dB | | silence before the '3 mistakes' reveal |
| 217.3–249.5 | Section start: D three mistakes | tension, dark pad | **nebula.mp3** from 60 s, fade in 0.4 s, crossfade out 2.5 s | | |
| 217.40 | main reveal: '3 big mistakes' (after the music dropout) | | | | **acc_reverse_impact** at -12 LU vs voice, the hit lands on the visual |
| 226.85 | 'FRAUD' stamp on the broker chat | | | | **acc_short_bass_hit** at -14 LU vs voice, onset aligned to the visual |
| 249.5–274.4 | Section start: E outro | bright, warm | **level.mp3** from 120 s, fade in 2.5 s, crossfade out 0.0 s | | |

**Totals:** 5 music sections, 3 ambience beds, 11 sound effects over 4:34. That's 7 accents and 4 transitions or Foley sounds, within the profile's rough 1–3 accents and 0–2 transitions per 60–90 s.

## 2. Processing

- **Voice:**
  - high-pass at 75 Hz
  - de-esser
  - compressor at 2.5:1 (threshold −22 dB, attack 15 ms, release 220 ms)
  - no noise reduction, because the recording is clean
- **Music:**
  - EQ: `highpass=f=90,equalizer=f=180:t=q:w=1:g=-3,equalizer=f=2800:t=q:w=1.2:g=-4`, which cuts the bass and carves out the speech presence band
  - level: voice loudness − 22 LU while speaking, lifted 6 dB only in real pauses
  - ducking: ~80 ms attack and ~400 ms release, with a 350 ms hold
  - a 3 s fade at the end
- **Mastering:** two-pass `loudnorm` to I −14 LUFS, TP −1 dBTP, LRA 7, in linear mode.

## 3. Asset list and licenses

| Asset | Source | License |
|---|---|---|
| Narration (`Audio/Long/bidesh checklist.mp3`) | Recorded by the user | Owned |
| nebula.mp3, level.mp3, event_horizon.mp3 | YouTube Audio Library (The Grey Room / Density & Time) | YouTube Audio Library, no attribution |
| acc_deep_impact.mp3 (Cinematic whoosh deep impact) | https://mixkit.co (Mixkit sfx #1143) | Mixkit Sound Effects Free License |
| acc_heartbeat_impact.mp3 (Deep heartbeat impact) | https://mixkit.co (Mixkit sfx #498) | Mixkit Sound Effects Free License |
| acc_reverse_impact.mp3 (Reverse cinematic impact trailer) | https://mixkit.co (Mixkit sfx #784) | Mixkit Sound Effects Free License |
| acc_short_bass_hit.mp3 (Short bass hit) | https://mixkit.co (Mixkit sfx #2299) | Mixkit Sound Effects Free License |
| acc_suspense_swell.mp3 (Cinematic suspense swell) | https://mixkit.co (Mixkit sfx #786) | Mixkit Sound Effects Free License |
| amb_airport_terminal.mp3 (Busy crowd at airport terminal) | https://mixkit.co (Mixkit sfx #1573) | Mixkit Sound Effects Free License |
| amb_office.mp3 (Office ambience) | https://mixkit.co (Mixkit sfx #447) | Mixkit Sound Effects Free License |
| foley_page_turn.mp3 (Page turn single) | https://mixkit.co (Mixkit sfx #1104) | Mixkit Sound Effects Free License |
| trans_air_woosh.mp3 (Air woosh) | https://mixkit.co (Mixkit sfx #1489) | Mixkit Sound Effects Free License |
| trans_small_sweep.mp3 (Fast small sweep transition) | https://mixkit.co (Mixkit sfx #166) | Mixkit Sound Effects Free License |

## 4. Automated QC report

- **Duration:** 274.364 s; video and audio match.
- **Narration loudness after processing:** -20.7 LUFS.
- **Music under the voice while speaking:** -21.4 dB (target 20–25 dB).
- **Premaster:** I -20.7 LUFS, LRA 2.6 LU, true peak -2.1 dBTP.
- **Master:** I **-14.0 LUFS**, LRA 2.6 LU, true peak **-1.0 dBTP**, sample peak -1.0 dBFS.
- **Clipped samples:** 0.
- **Longest digital silence:** 0.06 s.
- **Missing assets:** none.
- **Loudness by section:** A hook + intro -14.0 LUFS, B checklist 1-4 -14.2 LUFS, C bank, ticket, stay -14.3 LUFS, D three mistakes -13.7 LUFS, E outro -13.0 LUFS.
- **Track count:** stems for voice, music, ambience and SFX (in `work/audio/stems`), summed into one stereo master.
