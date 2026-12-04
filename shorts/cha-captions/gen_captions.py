# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 2.48, "তুমি ভাবো চা আমাদের ঐতিহ্য?"), (3.02, 4.24, "এটা একটা বিজ্ঞাপন ছিল।"),
 (4.80, 8.36, "একশো বছর আগেও এই বাংলার বেশিরভাগ মানুষ চা খেত না।"),
 (8.90, 9.84, "চা হতো এখানে,"), (10.18, 11.25, "কিন্তু যেত বিলেতে।"),
 (11.77, 14.21, "তারপর উনিশশো তিরিশের দশকে মন্দা এল।"), (14.59, 15.86, "বিদেশে বিক্রি কমে গেল।"),
 (16.29, 19.92, "বাগান মালিকদের গুদামে জমে গেল দশ কোটি পাউন্ডেরও বেশি চা।"),
 (20.40, 21.11, "কেনার লোক নেই।"), (21.60, 23.10, "তাই তারা নতুন ক্রেতা বানাল।"), (23.53, 23.93, "তোমাকে।"),
 (24.42, 25.37, "একটা বোর্ড বসল।"), (25.81, 27.76, "শত শত লোক নামল গ্রামে-গঞ্জে।"),
 (28.22, 30.76, "গাড়ি থেকে বিলানো হলো লাখ লাখ কাপ চা।"), (31.16, 32.34, "একদম বিনা পয়সায়।"),
 (32.84, 34.48, "রেল স্টেশনে বসল চায়ের দোকান।"), (34.88, 36.03, "দেয়ালে লিখে দেওয়া হলো,"), (36.27, 37.53, "চা কীভাবে বানাতে হয়।"),
 (38.00, 40.22, "তারপর এল এক পয়সার ছোট্ট প্যাকেট।"),
 (40.61, 41.30, "প্রথমে ফ্রি।"), (41.69, 42.57, "তারপর সস্তা।"), (42.88, 43.89, "তারপর অভ্যাস।"),
 (44.28, 46.66, "আজ সকালে চা না পেলে তোমার মাথা ধরে।"), (47.07, 48.01, "কাপটা তোমার হাতে।"), (48.53, 49.70, "অভ্যাসটা কার বানানো?"),
]
DUR = 49.93
def syl(w):
    vs = len(re.findall(r"[অ-ঔা-ৌ]", w)); cons = len(re.findall(r"[ক-হৎড়-য়]", w))
    signs = len(re.findall(r"[া-ৌ]", w)); has = w.count("্")
    return max(1, vs + (max(0, cons - has - signs) + 1) // 2)
vis = lambda w: len(re.sub(r"[া-্ঁ-ঃ়]", "", w))   # rough visible width in letters
groups = []
for a, b, text in PIECES:
    ws = text.split(); sy = [syl(w) for w in ws]; T = sum(sy); t = a; words = []
    for w, s in zip(ws, sy):
        d = (b - a) * s / T; words.append((w, round(t, 3), round(t + d, 3))); t += d
    cur = []
    for w in words:
        if cur and (len(cur) >= 3 or sum(vis(x[0]) for x in cur) + vis(w[0]) > 11): groups.append(cur); cur = []
        cur.append(w)
    if cur:
        if len(cur) == 1 and groups and len(groups[-1]) >= 3 and groups[-1][0][1] >= a: cur.insert(0, groups[-1].pop())   # no one-word orphan
        groups.append(cur)
out = []; tl = []
for i, g in enumerate(groups):
    s = max(0.15, g[0][1] - 0.04) if i == 0 else g[0][1] - 0.04
    nxt = groups[i + 1][0][1] - 0.04 if i + 1 < len(groups) else DUR
    e = min(g[-1][2] + 0.22, nxt, DUR)
    spans = "".join(f'<span class="cap-w" id="cap{i}w{k}">{html.escape(w)}</span>' + (" " if k < len(g) - 1 else "") for k, (w, _, _) in enumerate(g))
    width = sum(vis(w) for w, _, _ in g) + (len(g) - 1) * 0.5; fs = min(96, int(840 / (width * 0.66) / 2) * 2)
    out.append(f'    <div id="cap{i}" class="clip cap-group" data-start="{s:.3f}" data-duration="{e - s:.3f}" data-track-index="0"><span class="cap-in" id="cap{i}in" style="font-size: {fs}px">{spans}</span></div>')
    tl.append(f'    grp("#cap{i}in", {s:.3f}, {e:.3f});')
    for k, (w, ws_, we) in enumerate(g): tl.append(f'    word("#cap{i}w{k}", {max(ws_, s):.3f}, {min(we, e):.3f});')
doc = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; font-style: normal; }}
    #root {{ position: absolute; inset: 0; overflow: visible; }}
    .cap-group {{ position: absolute; left: 0; width: 100%; top: 1500px; text-align: center; overflow: visible; }}
    .cap-in {{ display: inline-block; font-family: "Baloo Da 2", sans-serif; font-weight: 800; font-size: 96px; line-height: 1.35; color: #fff8ea;
      -webkit-text-stroke: 12px #1a120d; paint-order: stroke fill; text-shadow: 0 9px 0 rgba(26, 18, 13, 0.55); }}
    .cap-w {{ display: inline-block; margin: 0 0.13em; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(out)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    const grp = (sel, s, e) => {{
      tl.fromTo(sel, {{ opacity: 0, scale: 0.86, y: 14 }}, {{ opacity: 1, scale: 1, y: 0, duration: 0.1, ease: "back.out(2)" }}, s);
      tl.to(sel, {{ opacity: 0, duration: 0.06, ease: "power2.in" }}, e - 0.06);
      tl.set(sel, {{ opacity: 0 }}, e);
    }};
    const word = (sel, s, e) => {{
      tl.set(sel, {{ color: "#ffd24a" }}, s);
      tl.fromTo(sel, {{ scale: 1 }}, {{ scale: 1.1, duration: 0.07, ease: "power2.out" }}, s);
      tl.to(sel, {{ scale: 1, duration: 0.08, ease: "power2.in" }}, Math.max(s + 0.07, e - 0.08));
      tl.set(sel, {{ color: "#fff8ea" }}, e);
    }};
{chr(10).join(tl)}
    window.__timelines["captions"] = tl;
  </script>
</template>
'''
open('compositions/captions.html', 'w', encoding='utf-8').write(doc)
print(len(groups), 'groups'); print(' | '.join(' '.join(w for w, _, _ in g) for g in groups))
