#!/usr/bin/env python3
"""Contact sheet of stills:  python sheet.py stills/x sheet.jpg [cols] [tile_w]"""
import sys, glob
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; C = int(sys.argv[3]) if len(sys.argv) > 3 else 6; TW = int(sys.argv[4]) if len(sys.argv) > 4 else 480
fs = sorted(glob.glob(d + "/f*.jpg")); im0 = Image.open(fs[0]); TH = round(TW * im0.height / im0.width)
ims = [Image.open(f).resize((TW, TH)) for f in fs]
sh = Image.new("RGB", (TW * min(C, len(ims)), TH * ((len(ims) + C - 1) // C)))
for i, im in enumerate(ims): sh.paste(im, ((i % C) * TW, (i // C) * TH))
sh.save(out, quality=88); print(out, len(ims))
