# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.22, "ছোটবেলায় শুনেছো?"), (1.72, 2.68, "রোদে যেও না,"), (3.12, 3.83, "কালো হয়ে যাবে।"),
 (4.31, 5.81, "এই ভয়টা কে শেখালো?"), (6.23, 8.06, "সবটা এক জায়গা থেকে না।"),
 (8.47, 9.88, "কিন্তু একটা ক্রিম"), (10.23, 12.06, "এই ভয়টাকে বিজ্ঞাপন বানিয়েছে।"),
 (12.71, 13.90, "উনিশশো পঁচাত্তর সাল।"), (14.22, 16.08, "ভারতের বাজারে এল একটা ক্রিম।"),
 (16.42, 16.80, "নাম,"), (17.13, 18.12, "ফেয়ার অ্যান্ড লাভলি।"),
 (18.44, 20.39, "তারপর বিজ্ঞাপনের পর বিজ্ঞাপন।"), (20.73, 21.74, "গল্প প্রায় একই।"),
 (22.11, 23.14, "মেয়েটার রং চাপা।"), (23.48, 24.43, "ইন্টারভিউতে বাদ।"), (24.74, 25.80, "বিয়ের কথা এগোয় না।"),
 (26.13, 26.61, "তারপর"), (26.91, 27.84, "এক টিউব ক্রিম।"), (28.27, 29.34, "কয়েক সপ্তাহ।"),
 (29.64, 30.76, "চাকরি হলো,"), (31.02, 33.41, "বিয়ে হলো, মুখে হাসি।"),
 (33.74, 36.16, "বিজ্ঞাপনটা আসলে একটা কথাই বলত।"), (36.46, 37.50, "তুমি যেমন আছো,"), (37.79, 39.01, "তেমনটা যথেষ্ট না।"),
 (39.46, 40.98, "তারপর দুই হাজার বিশ।"), (41.21, 43.45, "বছরের পর বছর সমালোচনার পর"),
 (43.64, 46.65, "কোম্পানি নিজেই নাম থেকে ফেয়ার শব্দটা সরিয়ে দিল।"),
 (46.89, 47.55, "নতুন নাম,"), (47.74, 48.89, "গ্লো অ্যান্ড লাভলি।"),
 (49.19, 50.41, "নাম বদলাতে লাগল"), (50.67, 51.79, "পঁয়তাল্লিশ বছর।"),
 (52.04, 54.07, "কিন্তু মাথার ভেতরের কথাটা?"), (54.31, 55.35, "সেটা এখনও"), (55.61, 57.02, "আয়নার সামনে দাঁড়িয়ে আছে।"),
 (57.42, 59.16, "ফর্সা হওয়া কোনো যোগ্যতা না।"), (59.43, 60.25, "আর কালো হওয়া"), (60.51, 61.56, "কোনো অপরাধ না।"),
]
DUR = 61.87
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
