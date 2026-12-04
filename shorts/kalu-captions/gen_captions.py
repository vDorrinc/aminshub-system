# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.62, "ঢাকার এক গলিতে"), (2.08, 3.72, "একদল রাস্তার কুকুর থাকত।"), (4.32, 4.89, "ক্ষুধার্ত,"), (5.41, 6.14, "কিন্তু স্বাধীন।"),
 (6.67, 8.43, "দলের সবচেয়ে শক্তিশালী ছিল কালু।"), (9.40, 12.67, "এক রাতে কালু এক বড় বাড়ির গেটে খাবার চুরি করতে গেল।"),
 (13.06, 14.54, "বাড়ির মালিক লাঠি তুলল না।"), (14.95, 16.42, "উল্টো এক থালা ভাত দিল।"), (16.74, 17.09, "বলল,"), (17.41, 18.11, "রোজ আসিস।"),
 (18.44, 19.27, "কালু রোজ এল।"), (19.61, 20.21, "রোজ খেল।"), (20.61, 21.58, "গায়ে মাংস লাগল।"),
 (21.89, 24.33, "একদিন মালিক গলায় একটা বেল্ট পরিয়ে দিল।"), (24.81, 25.84, "কালু আপত্তি করল না।"), (26.25, 26.98, "ভাত তো পাচ্ছে।"),
 (27.35, 28.09, "তারপর"), (28.34, 29.40, "বেল্টের সাথে এল"), (29.64, 30.10, "শিকল।"),
 (30.77, 31.53, "এক রাতে"), (31.73, 33.77, "পুরনো দলটা গেটের সামনে দিয়ে যাচ্ছিল।"), (34.27, 34.83, "শুকনো,"), (35.32, 35.88, "ক্ষুধার্ত।"),
 (36.20, 37.87, "কালু ঘেউ ঘেউ করে তাদের তাড়িয়ে দিল।"), (38.28, 39.02, "নিজের দলকেই।"), (39.43, 40.44, "কেউ তাকে শেখায়নি।"),
 (40.91, 42.29, "শিকল নিজেই শিখিয়ে দেয়,"), (42.61, 43.59, "তুমি কার ভাত খাও।"),
 (43.97, 44.50, "এবার"), (44.71, 45.95, "নিজের গলার দিকে তাকাও।"), (46.34, 47.79, "অফিসের আইডি কার্ডের ফিতা।"), (48.12, 49.16, "মাসের শেষে বেতন।"),
 (49.49, 51.06, "আমরা ভাবি এটা নিরাপত্তা।"), (51.42, 52.81, "কিন্তু দশ বছর পর"), (53.11, 54.35, "তুমি কার স্বপ্ন বানাচ্ছ?"),
 (54.76, 55.10, "তোমার,"), (55.55, 56.49, "না মালিকের?"), (56.83, 57.75, "চাকরি খারাপ না।"), (58.07, 59.11, "ভাত সবারই লাগে।"),
 (59.48, 60.76, "কিন্তু শিকলটা যেন"), (61.06, 62.34, "এত আরাম না দেয়,"), (62.62, 63.65, "যে তুমি ভুলে যাও,"), (64.03, 65.58, "তুমি একসময় দৌড়াতে পারতে।"),
]
DUR = 65.87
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
