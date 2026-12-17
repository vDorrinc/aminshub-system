"""Cozy Anime ASMR test: cut the 9 AI clips with hard cuts, lay natural SFX, render 720x1280.
Clips: clips/s1.mp4 .. s9.mp4 (from vidIQ). SFX: sfx/*.mp3 (ElevenLabs, tools/sfx.py).
Run: python build.py  ->  out/cozy_asmr_test_720p.mp4"""
import pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parent
CLIPS, SFX, OUT = HERE / "clips", HERE / "sfx", HERE / "out"
OUT.mkdir(exist_ok=True)
W, H, FPS = 720, 1280, 30

# (clip, in-point, length) - hard cuts, final wide shot held longest
SHOTS = [(1, 0.4, 2.0), (2, 0.6, 1.8), (3, 0.6, 1.6), (4, 0.8, 1.4), (5, 0.6, 1.2),
         (6, 0.5, 1.5), (7, 2.0, 2.2), (8, 2.4, 1.5), (9, 0.5, 3.0)]
starts, t = [], 0.0
for _, _, d in SHOTS:
    starts.append(round(t, 3)); t += d
TOTAL = round(t, 3)
IN_START, IN_END = starts[5], starts[8]          # indoor shots 6-8: rain goes muffled

# (sfx, start time, gain, optional length)
CUES = [("thunder", 0.2, 0.9, None), ("steps_wet", starts[1], 0.7, 1.8),
        ("ducks", starts[1] + 0.3, 0.8, 1.5), ("ducks", starts[2], 0.9, 1.6),
        ("bamboo_door", starts[3], 1.0, 1.4), ("drip_pot", starts[4], 1.0, 1.2),
        ("door_wood", starts[5], 0.9, 1.0), ("cloth_shake", starts[5] + 0.6, 0.8, 0.9),
        ("sticks", starts[6], 0.9, 1.0), ("match_fire", starts[6] + 0.9, 1.0, None),
        ("pot_set", starts[7] + 0.2, 0.9, 1.3)]

def run(cmd):
    print(" ".join(map(str, cmd))[:200]); subprocess.run(cmd, check=True)

# 1) picture: trim + scale/crop each shot to 720x1280, concat
vparts = []
for i, (n, a, d) in enumerate(SHOTS):
    p = OUT / f"_v{i}.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-ss", str(a), "-t", str(d), "-i", CLIPS / f"s{n}.mp4", "-an",
         "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1",
         "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", p])
    vparts.append(p)
lst = OUT / "_list.txt"
lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in vparts))
pic = OUT / "_picture.mp4"
run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", pic])

# 2) sound
inputs, fc, mix = ["-i", SFX / "rain_bed.mp3", "-i", SFX / "fire_crackle.mp3"], [], []
fc.append(f"[1:a]atrim=0:{TOTAL},asetpts=N/SR/TB,asplit[ro][ri]")
fc.append(f"[ro]volume='0.55*(1-between(t,{IN_START},{IN_END}))':eval=frame[rout]")
fc.append(f"[ri]lowpass=f=700,volume='0.45*between(t,{IN_START},{IN_END})':eval=frame[rin]")
mix += ["[rout]", "[rin]"]
fire0 = starts[6] + 1.1
fc.append(f"[2:a]atrim=0:{TOTAL - fire0},asetpts=N/SR/TB,"
          f"volume='if(lt(t,{IN_END - fire0}),0.75,0.22)':eval=frame,"
          f"afade=t=in:d=0.6,adelay={int(fire0*1000)}:all=1[fire]")
mix.append("[fire]")
for k, (name, st, g, ln) in enumerate(CUES, start=3):
    inputs += ["-i", SFX / f"{name}.mp3"]
    trim = f"atrim=0:{ln},afade=t=out:st={ln-0.25}:d=0.25," if ln else ""
    fc.append(f"[{k}:a]{trim}asetpts=N/SR/TB,volume={g},adelay={int(st*1000)}:all=1[c{k}]")
    mix.append(f"[c{k}]")
fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},"
          f"afade=t=in:d=0.4,afade=t=out:st={TOTAL-0.8}:d=0.8,"
          f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,volume=2.6dB,alimiter=limit=0.70:level=false[a]")
final = OUT / "cozy_asmr_test_720p.mp4"
run(["ffmpeg", "-y", "-v", "error", "-i", pic, *inputs, "-filter_complex", ";".join(fc),
     "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
     "-movflags", "+faststart", "-t", str(TOTAL), final])
for p in [*vparts, lst, pic]:
    p.unlink()
print("done", final, TOTAL, "s")
