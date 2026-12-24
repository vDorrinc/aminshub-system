---
name: stickman-character
description: Designs and keeps consistent the cast of a stickman Short - one shared skeleton, a unique colour, hair and accessories per character, moods and naming - and extends the character rig (new hair, accessory, mood) in stickman-studio. Use when defining characters for a stickman video or changing the Stickman rig.
---

# Stickman Character

All characters share ONE skeleton (`src/studio/rig/pose.js` DIM): head r 44, torso 150, arms 76+70, legs 88+86. That is the consistency guarantee: never draw a character any other way. Identity comes only from the cast entry.

## Cast entry (stories/<slug>.json -> "cast")
```json
"max":  { "name": "Max",  "color": "blue", "hair": "spike" },
"boss": { "name": "Boss", "color": "red",  "hair": "side", "hairColor": "#6b6259", "tie": "yellow", "glasses": true, "height": 1.05 },
"kid":  { "name": "Lily", "color": "pink", "hair": "long", "height": 0.65 }
```
- `color` = shirt/torso, the main identifier: every character a different colour family (blue, red, green, yellow, purple, orange, pink, teal). Hero = blue or green; antagonist/boss = red or purple.
- `hair`: none spike side bob long bun curly cap beanie. `hairColor` any hex.
- Accessories: `tie` (colour), `glasses`, `beard`. `height` 0.6-1.1 (children 0.6-0.7).
- Max 3 characters on screen at once; 4 in a whole Short.
- Keep the cast block identical across all scenes. Never change a character's colour mid-story to show a mood: use `mood`, pose and fx.

## Moods (face)
neutral happy joy sad cry angry shock scared think tired smug love sleep dizzy. Pair them with a pose (shock + shock, sad + sad, joy + cheer) and an fx (sweat, steam, hearts, exclaim) for clarity on small screens.

## Reusing a character across videos
Recurring hero? Save the cast block in `stickman-studio/characters.json` and copy it into each story unchanged.

## Changing the rig
- New hair: add a case to `HairFront` (and `HairBack` if it goes behind) in `src/studio/rig/Stickman.jsx`, head space r = 44.
- New accessory: add a boolean/colour to the cast and draw it in `Stickman` (torso items use `j.sh`/`j.hip`, head items inside the head group).
- New mood: add to `MOUTH`/`BROWS`/`Eye` in `Stickman.jsx` and to `moods` in `tools/lib.mjs`.
- Check with `npm run make -- <slug> --stills` before rendering.
- Designs must stay original; do not copy any existing stickman franchise's characters.
