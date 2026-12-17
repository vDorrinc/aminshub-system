"""Cozy 2D ASMR: encode rendered frames to 720x1280 and lay natural SFX (ElevenLabs) on the same timeline.
Step 1 (PowerShell):  $env:WEB="$PWD\\web"; $env:VW="1080"; $env:VH="1920"; node tools/render.mjs work/frames 0-485 1 0.95
Step 2:               python build.py   ->  out/cozy_2d_rain_720p.mp4"""
import pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parent
FR, SFX, OUT = HERE / "work" / "frames", HERE / "sfx", HERE / "out"
OUT.mkdir(exist_ok=True)
FPS, N = 30, 486
TOTAL = N / FPS
T = lambda frame: frame / FPS                      # shot starts: 0,60,114,162,204,240,285,351,396
IN_START, IN_END = T(240), T(396)                  # indoors: rain goes muffled

CUES = [  # (sfx, frame, gain, length)
    ("thunder", 4, 0.9, None), ("steps_wet", 60, 0.6, 1.8), ("ducks", 66, 0.8, 1.6), ("ducks", 120, 0.9, 1.5),
    ("bamboo_door", 162, 1.0, 1.4), ("drip_pot", 204, 1.0, 1.2), ("door_wood", 240, 0.9, 1.0),
    ("cloth_shake", 256, 0.8, 0.9), ("sticks", 288, 0.9, 0.9), ("match_fire", 309, 1.0, None), ("pot_set", 355, 0.9, 1.3)]

def run(cmd):
    subprocess.run([str(c) for c in cmd], check=True)

pic = OUT / "_picture.mp4"
run(["ffmpeg", "-y", "-v", "error", "-framerate", FPS, "-i", FR / "f%04d.jpg", "-vf", "scale=720:1280:flags=lanczos,format=yuv420p",
     "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-tune", "animation", pic])

inputs = ["-i", SFX / "rain_bed.mp3", "-i", SFX / "fire_crackle.mp3"]
fc, mix = [], ["[rout]", "[rin]", "[fire]"]
fc.append(f"[1:a]atrim=0:{TOTAL},asetpts=N/SR/TB,asplit[ro][ri]")
fc.append(f"[ro]volume='0.55*(1-between(t,{IN_START},{IN_END}))':eval=frame[rout]")
fc.append(f"[ri]lowpass=f=700,volume='0.45*between(t,{IN_START},{IN_END})':eval=frame[rin]")
fire0 = T(318)
fc.append(f"[2:a]atrim=0:{TOTAL - fire0},asetpts=N/SR/TB,volume='if(lt(t,{IN_END - fire0}),0.75,0.2)':eval=frame,"
          f"afade=t=in:d=0.6,adelay={int(fire0 * 1000)}:all=1[fire]")
for k, (name, fr, gain, ln) in enumerate(CUES, start=3):
    inputs += ["-i", SFX / f"{name}.mp3"]
    trim = f"atrim=0:{ln},afade=t=out:st={ln - 0.25}:d=0.25," if ln else ""
    fc.append(f"[{k}:a]{trim}asetpts=N/SR/TB,volume={gain},adelay={int(T(fr) * 1000)}:all=1[c{k}]")
    mix.append(f"[c{k}]")
fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,atrim=0:{TOTAL},afade=t=in:d=0.3,afade=t=out:st={TOTAL - 0.8}:d=0.8,"
          f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,volume=2.6dB,alimiter=limit=0.70:level=false[a]")
final = OUT / "cozy_2d_rain_720p.mp4"
run(["ffmpeg", "-y", "-v", "error", "-i", pic, *inputs, "-filter_complex", ";".join(fc), "-map", "0:v", "-map", "[a]",
     "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", TOTAL, final])
pic.unlink()
print("done", final, TOTAL, "s")
