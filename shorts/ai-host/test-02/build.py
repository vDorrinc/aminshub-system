#!/usr/bin/env python3
"""Amina test reel 02 (off-camera podcast look): square frame on black like the reference reel,
B&W grade + grain, stacked left-aligned Bangla captions, music bed, -14 LUFS.
Run from this folder:  python build.py   ->  amina-test-02.mp4"""
import os, re, shutil, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
WORK = "work"
os.makedirs(WORK, exist_ok=True)
FONT_DIR = os.path.join(HERE, "..", "..", "..", "fonts", "LiAdorNoirrit")
MUSIC = os.path.join(HERE, "..", "..", "probashi", "music.wav")
W, H, FPS = 1080, 1920, 30

# (clip, trim start, trim end, punch-in zoom, hold seconds at end)
CUTS = [("s1", 0.18, 4.65, 1.00, 0), ("s2", 0.36, 7.00, 1.10, 0), ("s3", 0.00, 4.30, 1.00, 0),
        ("s4", 1.49, 5.00, 1.12, 0), ("s5", 1.76, 6.59, 1.00, 1.30)]
END = 25.05
SQ, SQ_Y = 1080, 420          # square picture size and its top on the 1080x1920 black canvas

# caption groups: (start, end, [(text, size)])  sizes: S small, B big
S, B = 54, 104
CAPS = [
    (0.15, 2.30, [("বিদেশ যাওয়ার আগে এই", S), ("তিনটা ভুল", B)]),
    (2.30, 4.47, [("করলে,", S), ("সব হারাবেন", B)]),
    (4.55, 5.80, [("এক নম্বর", B)]),
    (5.80, 8.50, [("দালালের মুখের কথায়", S), ("টাকা দেবেন না", B)]),
    (8.50, 11.11, [("রসিদ ছাড়া", S), ("এক টাকাও না", B)]),
    (11.11, 12.00, [("দুই", B)]),
    (12.00, 15.41, [("পাসপোর্ট আর", S), ("আসল কাগজ", B), ("কারো হাতে দেবেন না", S)]),
    (15.41, 16.20, [("তিন", B)]),
    (16.20, 18.92, [("কন্ট্রাক্ট", B), ("না পড়ে সই করবেন না", S)]),
    (18.92, 21.40, [("বেতন, কাজ,", B), ("থাকার জায়গা", S)]),
    (21.40, 23.75, [("সব লেখা আছে কিনা", S), ("দেখে নিন", B)]),
    (23.75, END, [("Amin's Hub", B), ("ফলো করুন", S)]),
]


def run(cmd, cwd=None):
    print(">", " ".join(cmd)[:160])
    subprocess.run(cmd, check=True, cwd=cwd)


def ts(t):
    h, t = divmod(t, 3600); m, s = divmod(t, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def write_ass(path):
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Li Ador Noirrit,{S},&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,0,6,1,110,60,{1920-SQ_Y-SQ+70},1
Style: Tag,Li Ador Noirrit,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,2,0,1,0,3,9,0,40,{SQ_Y+30},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for a, b, parts in CAPS:
        txt = r"\N".join(
            (r"{\fs%d\fscx100\fscy100}" % sz) + t if sz == S else
            (r"{\fs%d\fscx70\fscy70\t(0,160,\fscx100\fscy100)}" % sz) + t
            for t, sz in parts)
        lines.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fad(90,60)}}{txt}")
    lines.append(f"Dialogue: 0,{ts(0)},{ts(END)},Tag,,0,0,0,,{{\\alpha&H40&}}AI উপস্থাপক")
    with open(path, "w", encoding="utf-8") as f:
        f.write(head + "\n".join(lines) + "\n")


def main():
    # 1. trim + frame each scene, B&W grade, grain
    parts = []
    for name, a, b, z, hold in CUTS:
        out = f"{WORK}/{name}.mp4"
        side = int(768 / z) // 2 * 2
        x0, y0 = (768 - side) // 2, 140 + (768 - side) // 3
        vf = (f"crop={side}:{side}:{x0}:{y0},scale={SQ}:{SQ},"
              f"fps={FPS},hue=s=0,eq=contrast=1.12:brightness=-0.02:gamma=0.96,"
              f"noise=alls=9:allf=t,vignette=PI/5,pad={W}:{H}:0:{SQ_Y}:black,"
              + (f"tpad=stop_mode=clone:stop_duration={hold}," if hold else "") + "format=yuv420p")
        af = "aresample=48000,aformat=channel_layouts=stereo" + (f",apad=pad_dur={hold}" if hold else "")
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", f"clips/{name}.mp4",
             "-vf", vf, "-af", af,
             "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "pcm_s16le", out.replace(".mp4", ".mov")])
        parts.append(out.replace(".mp4", ".mov"))

    # 2. concat
    with open(f"{WORK}/list.txt", "w") as f:
        f.writelines(f"file '{os.path.basename(p)}'\n" for p in parts)
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "list.txt",
         "-c", "copy", "joined.mov"], cwd=WORK)

    # 3. captions (libass, Li Ador Noirrit; font copied next to the .ass so filter paths stay simple)
    fdir = os.path.join(WORK, "fonts"); os.makedirs(fdir, exist_ok=True)
    shutil.copy(os.path.join(FONT_DIR, "Li Ador Noirrit Bold.ttf"), fdir)
    shutil.copy(os.path.join(FONT_DIR, "Li Ador Noirrit Regular.ttf"), fdir)
    write_ass(os.path.join(WORK, "caps.ass"))

    # 4. audio: voice level, music bed ~22 dB under voice, master -14 LUFS
    vol = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{WORK}/joined.mov", "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    voice_mean = float(re.search(r"mean_volume: ([-\d.]+)", vol).group(1))
    mus = subprocess.run(["ffmpeg", "-hide_banner", "-i", MUSIC, "-t", str(END + 1), "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    music_mean = float(re.search(r"mean_volume: ([-\d.]+)", mus).group(1))
    gain = (voice_mean - 22) - music_mean
    print(f"voice {voice_mean} dB, music {music_mean} dB -> music gain {gain:.1f} dB")

    shutil.copy(MUSIC, os.path.join(WORK, "music.wav"))
    fc = (f"[0:v]ass=caps.ass:fontsdir=fonts[v];"
          f"[1:a]atrim=0:{END},volume={gain:.1f}dB,afade=t=in:d=0.8,afade=t=out:st={END-1.5}:d=1.5,"
          f"aformat=channel_layouts=stereo[m];"
          f"[0:a]highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80[vo];"
          f"[vo][m]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[a]")
    run(["ffmpeg", "-v", "error", "-y", "-i", "joined.mov", "-i", "music.wav", "-filter_complex", fc,
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-preset", "slow",
         "-maxrate", "14M", "-bufsize", "28M",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
         "-movflags", "+faststart", "../amina-test-02.mp4"], cwd=WORK)
    print("done -> amina-test-02.mp4")


if __name__ == "__main__":
    main()
