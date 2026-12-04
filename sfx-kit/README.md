# Amin's Hub SFX kit (30 Nov 2026)

17 sound effects from **Mixkit**, under the **Mixkit Sound Effects Free License** (checked 30 Nov 2026 at mixkit.co/license):
- **Allowed:** YouTube videos (commercial included), with no attribution needed.
- **Not allowed:** redistributing the files on their own, or claiming or registering them in any rights-management service such as Content ID.

Picked for the **informational-youtube-audio-profile** (very few, restrained effects). Per 60–90 s: 1–3 accents and 0–2 transitions, plus ambience only where the scene calls for it.

| File | Role | Length | Loudness | When to use |
|---|---|---|---|---|
| transition/trans_windy_swoosh | Soft transition | 3.2 s | −10.2 LUFS | Section change over a landscape or sky shot |
| transition/trans_small_sweep | Very short sweep | 0.8 s | −15.2 | Zoom Through Cut, quick card change |
| transition/trans_air_woosh | Airy pass | 2.3 s | −18.0 | Zoom Portal, plane or window moments |
| accent/acc_riser_short | Short riser | 2.6 s | −21.5 | Build into a reveal (audible from about 1.0 s) |
| accent/acc_suspense_swell | Suspense swell | 11.3 s | −13.1 | "But there's a dark side…" setups (mystery, warnings) |
| accent/acc_reverse_impact | Reverse swell into hit | 10.1 s | −12.1 | One big reveal per video at most |
| accent/acc_deep_impact | Deep cinematic hit | 4.1 s | −13.3 | Key fact landing ("৬৪ দিন!", "প্রতারণা") |
| accent/acc_short_bass_hit | Short low hit | 1.1 s | −14.5 | Stamp, checklist tick, Frame Break |
| accent/acc_heartbeat_impact | Heartbeat thump | 3.5 s | −16.3 | Tension, risk or emotional beat |
| ambience/amb_office | Office room tone | 42 s | −26.9 | Interviews, documents, bank scenes |
| ambience/amb_airport_terminal | Airport crowd | 66 s | −22.9 | Travel and airport B-roll |
| ambience/amb_city_light_traffic | City street | 24 s | −21.9 | City B-roll |
| ambience/amb_wind_hum | Low wind hum | 54 s | −18.0 | Landscapes, cold or polar scenes, mystery beds |
| foley/foley_page_turn | Page turn | 0.5 s | −28.4 | Documents and Paper Cutout |
| foley/foley_signing_paper | Pen signing | 2.9 s | −19.9 | Forms, applications |
| foley/foley_slow_typing | Keyboard typing | 23.8 s | −30.8 | Phone or laptop mock-ups, online applications |
| foley/foley_airport_ding | Announcement chime | 4.7 s | −9.7 | Airport or travel section openers |

**Levels:** set each sound relative to the narration's loudness. Starting points:
- transitions about −16 LU
- accents −10 to −12 LU
- ambience −24 to −28 LU
- Foley −14 to −18 LU

Then adjust by measurement. Use `sfxkit.py`'s `load_sfx()` and `place()`. They line the audible onset up exactly with the visual, using the `onset_s` value in `index.json`.

**Not in the kit:** Bangladesh- or South-Asia-specific ambience (rickshaw bells, bazaar, azan). Add these from a licensed source when a video needs them, and never invent one.

**Music** stays with the YouTube Audio Library: modern cinematic documentary ambient, chosen per story type.
