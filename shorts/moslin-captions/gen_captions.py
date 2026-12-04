# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.15, "একটা কাপড়..."), (1.56, 3.47, "যেটা আংটির ভেতর দিয়ে চলে যেত!"), (4.08, 4.55, "শুনেছো,"), (5.06, 6.87, "এই কাপড় তৈরি বন্ধ করতে"),
 (7.15, 8.81, "নাকি তাঁতিদের আঙুল কেটে দেওয়া হয়েছিল?"), (9.58, 10.92, "কিন্তু আসল গল্পটা"), (11.31, 12.26, "আরও ভয়ংকর।"),
 (12.80, 13.62, "একটু পেছনে যাই।"), (14.06, 14.73, "মুঘল আমল।"), (15.12, 17.31, "ঢাকার নাম তখন শুধু একটা শহর ছিল না।"),
 (17.77, 20.73, "এই শহরের তৈরি মসলিন যেত ইউরোপের রাজপ্রাসাদে।"), (21.19, 23.30, "রানি, সম্রাট, অভিজাতদের কাছে"), (23.57, 25.29, "এই কাপড় ছিল বিলাসিতার প্রতীক।"),
 (25.59, 27.55, "কিন্তু এই কাপড় এত বিশেষ ছিল কেন?"), (27.98, 30.06, "এর পেছনে ছিল এক আশ্চর্য তুলা।"), (30.43, 30.80, "নাম,"), (31.08, 31.70, "ফুটি কার্পাস।"),
 (32.27, 35.19, "যেটা মূলত ঢাকার আশপাশের নির্দিষ্ট অঞ্চলে জন্মাত।"), (35.53, 38.46, "আর সেই তুলা থেকে এমন সূক্ষ্ম সুতা তৈরি হতো,"),
 (38.77, 41.70, "যা দিয়ে বোনা যেত অবিশ্বাস্য রকমের পাতলা কাপড়।"), (42.13, 43.53, "তারপর এল ব্রিটিশ শাসন।"), (44.00, 46.09, "ইংল্যান্ডে তখন মেশিনে কাপড় তৈরি হচ্ছে।"),
 (46.44, 50.39, "ব্রিটিশ কারখানার কাপড়ের সঙ্গে প্রতিযোগিতায় টিকতে পারছিল না স্থানীয় শিল্প।"), (50.75, 53.57, "ভারতীয় কাপড়ের ওপর শুল্ক, বাণিজ্যিক নিয়ন্ত্রণ,"),
 (53.84, 54.89, "তাঁতিদের ওপর চাপ..."), (55.34, 58.13, "ধীরে ধীরে দুর্বল হয়ে পড়ল ঢাকার মসলিন শিল্প।"), (58.52, 60.00, "আর সেই আঙুল কেটে দেওয়ার গল্প?"),
 (60.38, 62.81, "ইতিহাসবিদদের কাছে এর নির্ভরযোগ্য প্রমাণ নেই।"), (63.16, 64.24, "কিন্তু সত্যিটা হলো..."), (64.72, 66.33, "একটা কাপড় হারিয়ে যায়নি শুধু।"),
 (66.80, 70.49, "হারিয়ে গিয়েছিল প্রজন্মের পর প্রজন্ম ধরে তৈরি হওয়া দক্ষতা।"), (70.93, 74.21, "একসময় যে কাপড়ের জন্য পৃথিবী ঢাকার দিকে তাকিয়ে থাকত..."),
 (74.58, 77.37, "সেই মসলিনই একদিন ইতিহাসের পাতায় হারিয়ে গেল।"), (77.91, 78.60, "প্রশ্ন হলো..."), (79.00, 81.02, "আমরা কি শুধু মসলিনের গল্প মনে রাখব?"),
 (81.48, 84.51, "নাকি সেই হারিয়ে যাওয়া গৌরব ফিরিয়ে আনার চেষ্টাও করব?"),
]
DUR = 84.92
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
