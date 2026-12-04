# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 2.59, "তুমি ভাবো চৌদ্দই ফেব্রুয়ারি সবসময়ই ছিল?"), (3.17, 6.49, "এই দেশে এর বয়স মাত্র তিরিশ বছরের একটু বেশি।"),
 (7.03, 11.65, "উনিশশো তিরানব্বই সালের আগে এখানে এই তারিখটা আর দশটা দিনের মতোই ছিল।"),
 (12.14, 15.57, "তারপর সাপ্তাহিক যায়যায়দিন বের করল একটা বিশেষ সংখ্যা।"), (16.05, 17.99, "পাঠকদের লেখা ভালোবাসার গল্প দিয়ে।"),
 (18.44, 21.51, "সম্পাদক শফিক রেহমান তারিখ বাছলেন চৌদ্দই ফেব্রুয়ারি।"), (21.99, 23.67, "কিন্তু নাম দিলেন না ভ্যালেন্টাইন।"),
 (24.11, 26.01, "নাম দিলেন, ভালোবাসা দিবস।"), (26.45, 27.85, "পত্রিকা হাতে হাতে ঘুরল।"), (28.29, 29.43, "পরের বছর আবার।"),
 (29.89, 30.79, "তারপর আবার।"), (31.24, 32.76, "তারপর দোকানিরা বুঝে গেল।"), (33.15, 34.84, "গোলাপের দাম হঠাৎ বেড়ে যায়।"),
 (35.25, 36.59, "রেস্টুরেন্টে বিশেষ মেনু।"), (36.94, 38.04, "ফোনে বিশেষ অফার।"), (38.34, 40.79, "লাল জামা, লাল কার্ড, লাল বেলুন।"),
 (41.08, 42.82, "একটা পত্রিকার একটা সংখ্যা।"), (43.15, 44.65, "আজ সেটা একটা বাজার।"),
 (45.06, 48.15, "কেউ তোমাকে বলেনি, ভালোবাসতে একটা তারিখ লাগে।"), (48.53, 50.23, "তবু তুমি তারিখের অপেক্ষা করো।"),
 (50.60, 52.07, "ভালোবাসা সারা বছরের।"), (52.47, 54.16, "দামটা শুধু এক দিনের।"),
]
DUR = 54.43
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
