"""Cut 9:16 Shorts from the finished cartoon episodes.

python build.py            -> out/<id>.mp4 for every short in SHORTS
python build.py k1 m2      -> only those

Layout (1080x1920): blurred full-bleed backdrop, the 16:9 scene centre-cropped to 1600x1080
and scaled to 1080x729, a hook title block on top, and one-line Bangla captions under the
scene, timed from each episode's work/timing2.json. Audio is the episode's final mix,
re-normalised to -14 LUFS.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SH = os.path.dirname(ROOT)
BRAND = "Bangla Orbit • প্রবাসীর গল্প"  # these Shorts go to the Bangla Orbit channel (user, 10 Dec)

SHORTS = [
    dict(id="m1", ep="mayer-voice", mp4="Mayer-37-Voice-v2.mp4", a=0.0, b=26.4,
         t1="মায়ের ৩৭টা ভয়েস", t2="একটাও শোনা হয়নি…"),
    dict(id="m2", ep="mayer-voice", mp4="Mayer-37-Voice-v2.mp4", a=203.9, b=250.6,
         t1="মায়ের শেষ ভয়েস", t2="শুনতে দেরি করবেন না"),
    dict(id="l1", ep="luggage", mp4="Luggage-32kg-v2.mp4", a=29.9, b=75.2,
         t1="সবাই লিস্ট পাঠাল…", t2="শুধু আব্বা কিছু চাইলেন না"),
    dict(id="l2", ep="luggage", mp4="Luggage-32kg-v2.mp4", a=177.7, b=208.4,
         t1="ছেঁড়া শার্টটা কেন", t2="সেলাই করছিলেন আব্বা?"),
    dict(id="k1", ep="malaysia-kitchen", mp4="Malaysia-Kitchen.mp4", a=28.4, b=72.7,
         t1="প্রবাসে প্রথম দিন", t2="মাকে বলা প্রথম মিথ্যা"),
    dict(id="k2", ep="malaysia-kitchen", mp4="Malaysia-Kitchen.mp4", a=165.0, b=195.4,
         t1="প্রবাসী রুমের", t2="এক অদ্ভুত নিয়ম"),
]

def clean(t):
    t = re.sub(r"\[[^\]]*\]\s*", "", t)
    return re.sub(r"\s+", " ", t.replace("\n", " ")).strip()

def chunks(text, maxc=30):
    # split on sentence punctuation first, then pack words up to maxc chars
    out = []
    for sent in re.split(r"(?<=[।?!])\s+", text):
        cur = ""
        for w in sent.split():
            if cur and len(cur) + 1 + len(w) > maxc:
                out.append(cur); cur = w
            else:
                cur = (cur + " " + w).strip()
        if cur: out.append(cur)
    return out

def captions(ep, a, b):
    T = json.load(open(f"{SH}/{ep}/ep1/work/timing2.json", encoding="utf-8"))
    L = json.load(open(f"{SH}/{ep}/ep1/lines.json", encoding="utf-8"))
    flat = [t for sc in L for _, t in sc]
    caps = []
    for it, t in zip(T["items"], flat):
        s, e = it["s"], it["e"]
        if e <= a or s >= b: continue
        parts = chunks(clean(t)); tot = sum(len(p) for p in parts) or 1
        cur = s
        for p in parts:
            d = (e - s) * len(p) / tot
            c0, c1 = max(cur, a), min(cur + d, b)
            if c1 - c0 > 0.25: caps.append((round(c0 - a, 2), round(c1 - a, 2), p))
            cur += d
    return caps

def build(sp):
    wd = f"{ROOT}/work/{sp['id']}"; os.makedirs(wd, exist_ok=True); os.makedirs(f"{ROOT}/out", exist_ok=True)
    caps = captions(sp["ep"], sp["a"], sp["b"])
    specs = [dict(kind="title", t1=sp["t1"], t2=sp["t2"], brand=BRAND, file=f"{wd}/title.png")]
    specs += [dict(kind="cap", text=t, file=f"{wd}/c{i:02d}.png") for i, (_, _, t) in enumerate(caps)]
    json.dump(specs, open(f"{wd}/specs.json", "w", encoding="utf-8"), ensure_ascii=False)
    subprocess.run(["node", "overlays.mjs", f"work/{sp['id']}/specs.json"], cwd=ROOT, check=True)
    dur = sp["b"] - sp["a"]
    src = f"{SH}/{sp['ep']}/ep1/out/{sp['mp4']}"
    inputs = ["-ss", str(sp["a"]), "-t", f"{dur:.2f}", "-i", src, "-loop", "1", "-i", f"{wd}/title.png"]
    for i in range(len(caps)): inputs += ["-loop", "1", "-i", f"{wd}/c{i:02d}.png"]
    f = ("[0:v]split[a][b];"
         "[a]scale=-2:1920,crop=1080:1920,boxblur=28:2,eq=brightness=-0.28[bg];"
         "[b]crop=1600:1010:160:70,scale=1080:682[fg];"
         "[bg][fg]overlay=0:630[v0];[v0][1:v]overlay=0:0:shortest=1[v1]")
    last = "v1"
    for i, (c0, c1, _) in enumerate(caps):
        f += f";[{last}][{i+2}:v]overlay=0:0:shortest=1:enable='between(t,{c0},{c1})'[v{i+2}]"
        last = f"v{i+2}"
    fo = dur - 0.5
    f += f";[{last}]fade=t=in:d=0.25,fade=t=out:st={fo:.2f}:d=0.5,format=yuv420p[vo]"
    f += f";[0:a]afade=t=in:d=0.2,afade=t=out:st={fo:.2f}:d=0.5,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ao]"
    out = f"{ROOT}/out/{sp['id']}.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", f, "-map", "[vo]", "-map", "[ao]",
           "-t", f"{dur:.2f}", "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    print(sp["id"], f"{dur:.1f}s", len(caps), "captions ->", out)

if __name__ == "__main__":
    want = set(sys.argv[1:])
    for sp in SHORTS:
        if not want or sp["id"] in want: build(sp)
