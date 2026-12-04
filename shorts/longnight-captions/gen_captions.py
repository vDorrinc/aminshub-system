# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 0.92, "ভাবতে পারেন,"),
 (1.28, 5.59, "এমন একটা দেশ আছে যেখানে রাত ১২টায়ও সূর্য আকাশে জ্বলজ্বল করে?"),
 (6.65, 7.85, "ঘড়িতে রাত ১২টা,"),
 (8.31, 9.51, "কিন্তু বাইরে দিনের আলো!"),
 (10.08, 11.92, "সেটা কোন দেশ? চলুন জেনে নিই।"),
 (12.56, 14.00, "দেশটার নাম নরওয়ে।"),
 (14.55, 16.87, "একে বলা হয় Land of the Midnight Sun,"),
 (17.23, 19.36, "মানে মধ্যরাতের সূর্যের দেশ।"),
 (20.02, 24.32, "নরওয়ের উত্তর দিকে, আর্কটিক সার্কেলের উপরে গ্রীষ্মকালে সূর্য ডোবে না।"),
 (24.86, 27.98, "ট্রমসো শহরে ২০ মে থেকে ২২ জুলাই পর্যন্ত,"),
 (28.28, 30.09, "টানা ৬৪ দিন সূর্য ডোবে না।"),
 (30.56, 32.76, "আর সোয়ালবার্ড দ্বীপে তো আরও অবাক করা ব্যাপার,"),
 (33.23, 35.81, "২০ এপ্রিল থেকে ২২ আগস্ট পর্যন্ত"),
 (36.13, 39.09, "টানা ১২৫ দিন একটানা দিন থাকে।"),
 (39.65, 41.38, "কারণ পৃথিবী একটু হেলে আছে,"),
 (41.78, 43.70, "প্রায় ২৩.৪ ডিগ্রি কোণে।"),
 (44.28, 47.27, "গ্রীষ্মকালে পৃথিবীর উত্তর মেরু সূর্যের দিকে হেলে থাকে।"),
 (47.64, 51.54, "তাই আর্কটিক সার্কেলের উত্তরের জায়গাগুলো ২৪ ঘণ্টাই সূর্যের আলো পায়।"),
 (52.07, 54.02, "সূর্য ডোবার সুযোগই পায় না।"),
 (54.71, 56.29, "নরওয়ে ছাড়াও আইসল্যান্ড,"),
 (56.55, 60.61, "ফিনল্যান্ড, সুইডেন, আলাস্কা আর কানাডার উত্তর দিকেও এমনটা হয়।"),
 (61.15, 63.14, "কিন্তু এখানেই সবচেয়ে বড় চমক।"),
 (63.50, 64.98, "গ্রীষ্মে যেখানে রাত হয় না,"),
 (65.29, 66.99, "শীতে সেখানে দিনই হয় না!"),
 (67.67, 69.22, "একে বলে Polar Night।"),
 (69.66, 72.68, "ট্রমসোতে শীতকালে প্রায় ২ মাস সূর্য ওঠেই না।"),
 (73.16, 74.18, "টানা অন্ধকার!"),
 (74.75, 75.19, "মানে,"),
 (75.55, 77.03, "ওরা গ্রীষ্মে রাত দেখে না,"),
 (77.41, 78.97, "আর শীতে দিন দেখে না।"),
 (79.67, 83.31, "আপনি কি এমন দেশে থাকতে পারবেন, যেখানে রাত ১২টায়ও দিনের আলো?"),
 (83.72, 84.38, "কমেন্টে জানান।"),
 (84.74, 88.07, "আর এমন অবাক করা তথ্য পেতে @aminshub চ্যানেলটা ফলো করুন।"),
]
DUR = 88.346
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
