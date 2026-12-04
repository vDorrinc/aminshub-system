---
name: sfx-kit
description: "Licensed SFX kit at C:\\Meftahul Amin\\sfx-kit (17 Mixkit sounds, Mixkit SFX Free License) with index.json loudness data and sfxkit.py helper — use it for all video sound effects; never delete it"
metadata:
  node_type: memory
  type: reference
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-11-30T23:19:05.464Z
---

The SFX kit lives at `C:\Meftahul Amin\sfx-kit`. It was built on 30 Nov 2026 with the user's OK ("Haan, Mixkit theke").

**What's in it:**
- 17 sounds from Mixkit in transition/, accent/, ambience/ and foley/
- `README.md` saying when to use each one
- `index.json` with duration, LUFS, peak and audible onset for each sound
- `sfxkit.py` with `load_sfx(name, voice_lufs, rel_lu)` and `place(track, sfx, at_s)`, which set the level relative to the narration and align the onset

**License:** Mixkit Sound Effects Free License. YouTube and commercial use are allowed with no attribution. Don't redistribute the files on their own or register them in Content ID.

**Why a separate source:** the YouTube Audio Library's sound effects are dated 2014 Foley with no proper whooshes, risers or impacts, and its Studio search couldn't be automated reliably. Music still comes from the YouTube Audio Library.

**How to apply:**
- Use only these files for sound effects unless the user approves a new licensed source, and never invent an asset.
- Follow [[sound-design-standard]] for sparing use.
- Never delete the kit; it's a source asset, not an intermediate.
- Missing so far: Bangladesh-specific ambience (bazaar, rickshaw, azan).
