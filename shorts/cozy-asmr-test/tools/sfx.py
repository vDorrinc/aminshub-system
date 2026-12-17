"""Generate the natural SFX for the Cozy Anime ASMR test with ElevenLabs Sound Effects.
Output: ../sfx/<name>.mp3. Skips files that already exist."""
import json, os, pathlib, urllib.request

OUT = pathlib.Path(__file__).resolve().parent.parent / "sfx"
OUT.mkdir(exist_ok=True)

SFX = {
    "rain_bed":     ("Steady heavy monsoon rain falling on a thatched roof and a village pond, constant, no thunder", 22),
    "thunder":      ("Distant deep rolling thunder over open countryside, rain in the background", 5),
    "ducks":        ("A small group of ducks quacking softly and paddling feet on wet ground in the rain", 4),
    "steps_wet":    ("Quick bare footsteps on wet muddy earth in the rain", 3),
    "bamboo_door":  ("Small woven bamboo door creaking shut and jute rope being pulled tight and tied", 3),
    "drip_pot":     ("Close-up water drips from a roof falling into a clay pot of water, plops and ripples", 4),
    "door_wood":    ("Old wooden house door creaking open then thudding shut", 3),
    "cloth_shake":  ("Wet cotton cloth being shaken out, soft flaps", 2),
    "sticks":       ("Dry jute sticks being placed and snapped into a clay stove, wooden clatter", 3),
    "match_fire":   ("A match strike and flare, then a small wood fire catching with a soft whoosh", 4),
    "fire_crackle": ("Small cozy wood fire crackling gently inside a clay stove, steady", 12),
    "pot_set":      ("Small aluminium pot set down on a clay stove with a light metallic clink, faint simmer", 3),
}

key = os.environ["ELEVENLABS_API_KEY"]
for name, (text, dur) in SFX.items():
    dst = OUT / f"{name}.mp3"
    if dst.exists():
        print("skip", name); continue
    body = json.dumps({"text": text, "duration_seconds": dur, "prompt_influence": 0.5}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=body,
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        dst.write_bytes(r.read())
    print("ok", name, dst.stat().st_size)
