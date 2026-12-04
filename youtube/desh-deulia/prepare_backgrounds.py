from pathlib import Path
from PIL import Image
import json

root = Path(r"C:\Meftahul Amin\youtube\desh-deulia")
source = (root / "build_video.py").read_text(encoding="utf-8")
prefix = source[:source.index("subtitle_entries=")]
scope = {"__file__": str(root / "build_video.py")}
exec(compile(prefix, str(root / "build_video.py"), "exec"), scope)
FRAMES, W, H = scope["FRAMES"], scope["W"], scope["H"]
make_bg, chunks, times, headings = scope["make_bg"], scope["chunks"], scope["times"], scope["headings"]
if FRAMES.exists():
    for old in FRAMES.glob("*.png"):
        old.unlink()
wash = (4, 18, 19, 54)
metadata = {"captions": chunks, "durations": times, "headings": [headings[min(11, int(i*12/len(chunks)))] for i in range(len(chunks))], "duration": scope["DURATION"]}
for i in range(len(chunks)):
    bg = make_bg(i).convert("RGBA")
    bg.alpha_composite(Image.new("RGBA", (W, H), wash))
    bg.convert("RGB").save(FRAMES / f"{i:03}.png", compress_level=2)
(root / "timeline.json").write_text(json.dumps(metadata, ensure_ascii=False), encoding="utf-8")
print(f"Prepared {len(chunks)} clean background frames.")
