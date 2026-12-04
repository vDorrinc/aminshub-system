# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 0.83, 'একবার ভাবো তো!'),
 (1.39, 6.24, 'তোমার পকেটে থাকা পাঁচশ টাকার নোটের নাম যদি টাকা না হয়ে অন্য কিছু হতো, কেমন লাগত?'),
 (6.72, 7.25, 'কিন্তু'),
 (7.83, 8.47, 'জানো কি?'),
 (9.01, 13.65, 'এই ছোট্ট একটা শব্দের পেছনে লুকিয়ে আছে কয়েকশ বছরের পুরোনো এক ইতিহাস!'),
 (14.35, 16.54, 'গল্পটা শুরু আজকের বাংলাদেশ থেকে নয়।'),
 (17.15, 19.93, 'শুরু হয়েছিল মধ্যযুগের ভারতীয় উপমহাদেশে।'),
 (20.45, 24.57, 'তখন টঙ্কা বা টঙ্ক নামে এক ধরনের মুদ্রা প্রচলিত ছিল।'),
 (25.09, 26.70, 'আর সবচেয়ে মজার ব্যাপার হলো,'),
 (27.04, 28.62, 'এটি কোনো কাগজের নোট ছিল না।'),
 (29.07, 31.16, 'ছিল রুপার তৈরি আসল মুদ্রা!'),
 (31.67, 32.92, 'এবার আসল চমকটা শোনো!'),
 (33.43, 36.34, '১৩৪৬ থেকে ১৩৪৭ সালের দিকে'),
 (36.68, 40.00, 'বাংলার সোনারগাঁওয়ে তৈরি হয়েছিল এমনই একটি রুপার টঙ্কা।'),
 (40.45, 43.38, 'তখন সোনারগাঁও ছিল একটি স্বাধীন রাজ্যের রাজধানী।'),
 (43.84, 44.21, 'অর্থাৎ,'),
 (44.63, 49.50, 'আজকের টাকার ইতিহাসের সঙ্গে জড়িয়ে আছে আমাদেরই বাংলার এক ঐতিহাসিক জনপদ!'),
 (50.04, 50.35, 'কিন্তু'),
 (50.62, 52.43, 'টঙ্কা কীভাবে টাকা হয়ে গেল?'),
 (52.99, 57.44, 'সময়ের সঙ্গে মানুষের মুখের ভাষায় টঙ্কা শব্দটি বদলে টাকায় রূপ নেয়।'),
 (57.91, 59.56, 'আর ধীরে ধীরে শুধু মুদ্রা নয়,'),
 (60.02, 62.91, 'যেকোনো অর্থ বোঝাতেও এই শব্দটি ব্যবহার শুরু হয়।'),
 (63.42, 65.12, 'তবে গল্পের শেষ এখানেই নয়!'),
 (65.62, 67.60, 'একাত্তরে বাংলাদেশ স্বাধীন হওয়ার পর,'),
 (67.97, 72.61, '১৯৭২ সালে পাকিস্তানি রুপির পরিবর্তে চালু হয় আমাদের নিজস্ব মুদ্রা।'),
 (73.04, 74.25, 'আর তার নাম রাখা হয়—'),
 (74.65, 74.97, 'টাকা!'),
 (75.46, 76.04, 'ভাবতে পারো?'),
 (76.52, 79.38, 'যে শব্দের শিকড় কয়েকশ বছর আগের ইতিহাসে,'),
 (79.72, 82.91, 'সেই একই নাম আজও আমাদের প্রতিদিনের জীবনের অংশ।'),
 (83.41, 86.48, 'তাই পরেরবার পকেট থেকে টাকা বের করার সময় মনে রেখো,'),
 (86.94, 88.58, 'এটা শুধু কেনাকাটার মাধ্যম নয়।'),
 (89.08, 91.70, 'এর নামের মধ্যেও লুকিয়ে আছে বাংলার ইতিহাস!'),
]
DUR = 92.11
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
