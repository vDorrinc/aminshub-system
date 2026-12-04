# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 2.93, "আচ্ছা, ঢাকা শহরের নাম ঢাকা হলো কেন?"), (3.31, 5.80, "শহরটাকে কি কেউ কাপড় দিয়ে ঢেকে রেখেছিল?"), (6.13, 6.90, "আরে না!"),
 (7.27, 10.86, "কিন্তু মজার ব্যাপার হলো, এই নামের পেছনে একাধিক গল্প আছে।"), (11.19, 12.18, "আর কোনটা সত্যি,"), (12.43, 13.70, "সেটা আজও নিশ্চিত নয়!"),
 (14.32, 14.80, "চলো,"), (14.92, 16.14, "কয়েকশ বছর পেছনে যাই।"), (16.61, 19.34, "মুঘল আমলের আগেও এই অঞ্চলে জনবসতি ছিল।"),
 (19.68, 23.72, "কিন্তু ১৬১০ সালে ঢাকার ইতিহাসে ঘটল এক বড় পরিবর্তন।"),
 (24.12, 30.25, "মুঘল সম্রাট জাহাঙ্গীরের আমলে বাংলার সুবাদার ইসলাম খান রাজধানী রাজমহল থেকে সরিয়ে নিয়ে এলেন ঢাকায়।"),
 (30.64, 33.41, "নতুন রাজধানীর নাম রাখা হলো... জাহাঙ্গীরনগর!"), (33.80, 36.33, "কিন্তু তাহলে ঢাকা নামটা এল কোথা থেকে?"),
 (36.88, 37.58, "প্রথম গল্প,"), (37.89, 38.87, "ঢাকেশ্বরী মন্দির।"),
 (39.30, 44.50, "জনশ্রুতি আছে, রাজা বল্লাল সেন এক দেবীমূর্তি মাটির নিচে লুকানো অবস্থায় খুঁজে পান।"), (44.84, 46.48, "পরে সেখানে মন্দির তৈরি করেন।"),
 (46.84, 48.40, "মন্দিরের নাম হয় ঢাকেশ্বরী।"), (48.74, 51.19, "অনেকের ধারণা, এই নাম থেকেই এসেছে ঢাকা।"), (51.59, 53.75, "দ্বিতীয় গল্প, ঢাক বাদ্যযন্ত্র।"),
 (54.11, 60.88, "কথিত আছে, ইসলাম খান নতুন রাজধানীর সীমানা নির্ধারণ করতে বিভিন্ন জায়গায় ঢাক বাজানোর ব্যবস্থা করেছিলেন।"),
 (61.23, 65.56, "যত দূর সেই শব্দ শোনা যেত, তত দূর পর্যন্ত ছিল শহরের সীমানা!"), (65.99, 67.77, "তৃতীয় গল্প, ঢাক গাছ।"),
 (68.10, 70.99, "একসময় এই অঞ্চলে নাকি প্রচুর ঢাক গাছ জন্মাত।"), (71.30, 74.76, "সেই গাছের নাম থেকেও ঢাকা নামটি আসতে পারে বলে ধারণা করা হয়।"),
 (75.24, 77.32, "কিন্তু সবচেয়ে মজার বিষয় জানো কী?"), (77.72, 80.51, "এই গল্পগুলোর কোনোটাই নিশ্চিতভাবে প্রমাণিত নয়।"),
 (80.95, 86.16, "কাশ্মীরি ঐতিহাসিক কলহনের লেখা রাজতরঙ্গিণীতেও 'ঢাক্কা' নামে একটি স্থানের উল্লেখ পাওয়া যায়।"),
 (86.51, 89.62, "একটি ব্যাখ্যায় এর অর্থ প্রহরী চৌকি বা Watchtower।"), (89.93, 93.05, "অর্থাৎ, ঢাকার নাম মুঘল আমলেরও আগের হতে পারে!"),
 (93.44, 95.34, "আজকের ঢাকা কোটি মানুষের শহর।"), (95.70, 99.20, "কিন্তু এর নামের পেছনে আসল গল্পটা এখনও রহস্যে ঢাকা!"),
 (99.56, 100.27, "তোমার কী মনে হয়?"), (100.62, 101.70, "ঢাকেশ্বরী মন্দির,"), (101.99, 102.94, "ঢাকের শব্দ,"), (103.22, 104.09, "নাকি ঢাক গাছ?"),
 (104.42, 106.76, "কোন গল্পটা তোমার কাছে সবচেয়ে বিশ্বাসযোগ্য?"),
]
DUR = 107.07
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
