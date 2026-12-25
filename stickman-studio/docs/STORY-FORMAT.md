# Story format (stories/<slug>.json)

One JSON file = one Short. The engine draws everything from it; no scene code is written per video.
Run `npm run make -- <slug>` to validate, score, render and QC it. The validator lists any unknown name.

## Frame and units
- 1080 x 1920, 30 fps. Times are **seconds**. Scene times start at 0 for each scene.
- `FLOOR` = y 1500: actors and props stand on it unless you give `y`.
- Text-safe area: x 70–930, y 250–1560. Never put text in the bottom 360 px or on the right edge (app buttons).
- Default sizes: a standing actor is about 610 px tall (`scale: 1`), props are drawn at 1.35x. `scale` multiplies these.

## Top level
```json
{
  "slug": "snooze", "title": "Never say these 3 words in the morning",
  "cast": { "max": { "name": "Max", "color": "blue", "hair": "spike" } },
  "music": { "bpm": 112, "sections": [ { "at": 0, "mood": "tense" }, { "at": 6, "mood": "playful" } ] },
  "ambience": [ { "name": "amb_office", "at": 15, "len": 10, "level": -30 } ],
  "brand": { "logo": "brand/logo.png" },
  "scenes": [ ... ]
}
```
- `music.sections[].mood`: `playful`, `happy`, `tense`, `sad`, `hush` (hush = soft pad, for a pause before a reveal). Times are seconds from the start of the video.
- `ambience`: optional sfx-kit files (`amb_office`, `amb_city_light_traffic`, `amb_airport_terminal`, `amb_wind_hum`). Level in LUFS, keep -26 to -32.
- `brand`: the Amin's Hub round logo (`public/brand/logo.png`) is shown top-left on every Short by default (150 px, white ring, pops in). `"brand": { "logo": "other.png" }` swaps the file; `"brand": false` hides it.
- Brand colours (theme.js `BRAND`): deep green `#072016`, gold `#E7C037`, white. Captions are white with a green outline, `*highlights*` and stamp labels are gold. Use `gold` / `brandGreen` as prop or cast colours where it fits.

## Cast (see the stickman-character skill)
`{ "color", "hair", "hairColor", "tie", "glasses", "beard", "height" }`
- color: `blue red green yellow purple orange pink teal grey brown` or any hex. Each character has a different colour.
- hair: `none spike side bob long bun curly cap beanie`. height: 0.6 (child) to 1.1.

## Scene
```json
{ "id": "boss", "dur": 4.4, "bg": "office", "transition": "iris",
  "camera": [ { "t": 0, "zoom": 1 }, { "t": 2, "zoom": 1.2, "x": 100, "y": 150 } ],
  "shake": [ { "t": 0.5, "d": 0.4, "amp": 18 } ],
  "props": [], "actors": [], "fx": [], "bubbles": [], "captions": [], "sfx": [] }
```
- `dur` 1.5–5 s. Each scene keeps playing 0.4 s under the next one, so transitions show both.
- `bg`: string or `{ "type", "night": true, "tint": "#hex" }`. Types: `plain room office street park kitchen night classroom stage gym`.
- `transition` (into this scene): `cut whip whipLeft slideUp zoom iris flash dip`.
- `camera`: keyframes of `zoom`, `x`, `y` (x/y = world offset of the centre). `shake`: impacts.

## Actors
```json
{ "id": "max", "x": 300, "face": "right", "pose": "idle", "mood": "neutral",
  "track": [ { "t": 0, "action": "walk" }, { "t": 1.5, "x": 700, "action": "breathe", "pose": "wave", "mood": "joy" } ] }
```
- Numbers (`x`, `y`, `scale`) move **from the keyframe just before** the one that sets them. Above: walks 0 → 1.5 s. Add `"ease": "linear"` for constant speed (runs).
- Words switch at their keyframe; poses blend over 0.22 s.
- Facing flips automatically while moving (turn off with `"autoFace": false`). Use `"face": "left"` to face left.
- `in` / `out`: seconds the actor appears / leaves. `z`: draw order (props 0, actors 1).
- **pose**: idle stand wave point pointUp cheer fist shrug think facepalm sad tired shock scared angry hands hold phone sit typing sleepSit crouch jump lie lieSide run walk bow dance kneel tug
- **action** (motion on top of the pose): breathe (default) walk run wave talk nod shake tremble type dance jump
- **mood** (face): neutral happy joy sad cry angry shock scared think tired smug love sleep dizzy
- **hold** (front hand): phone cup toast money coin briefcase book toothbrush umbrella flag pizza
- `look`: `[x, y]` eye direction, -1..1.

## Props
`{ "type": "desk", "x": 540, "y": 1500, "scale": 1, "in": 0.5, "out": 3, "z": 0, "flip": false, "track": [...] }`
- `in` > 0 pops the prop in (with a pop sound). `track` moves it like an actor (`x`, `y`, `rot`, and `open` for a door).
- Types: desk table chair laptop bed alarm wallclock bigclock phonebig door bus car coin money piggy cup plant box sign board chart trophy tv window bag pizza dumbbell lightbulb rope flag line
- Text props: `sign`, `board`, `box`, `tv` (`text`), `bigclock` (`text` "8:47"), `wallclock` (`text` label, `speed`), `phonebig` (`text`, `sub`), `chart` (`down: true` for a falling line; draws in over `grow` s), `door` (`open` 0..1), `alarm` (`on`), `rope` (`len`, `sag`), `line` (`len`, dashed ground mark).
- Crowds: give actors `"char": "exA"` (any cast id) instead of their own cast entry; `tools/gen/crowd.py` lays out 100 extras in rows (see `tools/gen/st024.py`).

## Effects, bubbles, captions
- fx: `{ "type", "t", "d", "on": "max", "dx", "dy", "scale" }` or `x`/`y`. Types: exclaim question sweat sparkle zzz hearts steam speed burst dust confetti idea moneyrain cross check dizzy tears
- bubble: `{ "on": "max", "text": "5 more minutes...", "t", "d", "size": 54, "shout": true, "dx", "dy" }`. Max 5–6 words. Kept on screen automatically.
- caption: `{ "text": "The most *dangerous* words", "t", "d", "style": "pop|stamp|title", "pos": "top|upper|center", "size" }`. `*word*` = yellow highlight. Max 8 words. English, sentence case.

## Sound
Automatic: transitions (whoosh), bubbles (pop), shout (thud), exclaim (boing), question (blip), burst/dust/shake (thud), confetti (sparkle), props popping in (pop), caption (tick, stamp = thud), walking/running (steps), jumping (boing).
Manual `sfx`: `{ "name", "t", "gain", "len" }` — pop coin thud step ding whoosh boing blip buzz tick sparkle alarm snore engine.
Master: -14 LUFS, -1 dBTP. **No voice, ever.**
