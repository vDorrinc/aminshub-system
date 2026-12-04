# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.07, 'গাইবান্ধা...'),
 (1.71, 3.31, 'নামটা শুনলেই মনে হয়,'),
 (3.71, 5.18, 'কেউ যেন গাই বেঁধে রেখেছে!'),
 (5.74, 6.89, 'আর মজার ব্যাপার হলো,'),
 (7.31, 9.24, 'প্রচলিত গল্পটাও ঠিক তাই বলে।'),
 (9.93, 10.89, 'জনশ্রুতি আছে,'),
 (11.26, 14.57, 'মহাভারতের যুগে এই অঞ্চলে ছিল বিরাট রাজার রাজ্য।'),
 (15.10, 17.62, 'আর রাজার নাকি ছিল ষাট হাজার গরু!'),
 (18.28, 19.68, 'ডাকাতের হাত থেকে বাঁচাতে,'),
 (19.96, 22.07, 'সেই গরুগুলো বেঁধে রাখা হতো নদীর তীরে।'),
 (22.66, 23.67, 'গাই মানে গরু,'),
 (24.06, 25.58, 'আর বান্ধা মানে বাঁধা।'),
 (26.09, 28.04, 'এভাবেই নাকি নাম হলো...'),
 (29.04, 29.77, 'গাইবান্ধা!'),
 (30.15, 31.06, 'কিন্তু এবার,'),
 (31.78, 32.65, 'আসল চমকটা শোনো!'),
 (33.10, 35.24, 'এটা জনশ্রুতি। এর নিশ্চিত ঐতিহাসিক প্রমাণ পাওয়া যায় না।'),
 (35.79, 36.82, 'আর কাগজে-কলমে,'),
 (37.15, 39.85, 'এই অঞ্চলের সদর একসময় ছিল অন্য নামে...'),
 (40.13, 40.81, 'ভবানীগঞ্জ!'),
 (41.55, 42.86, '১৮৫৮ সালে,'),
 (43.14, 44.85, 'ভবানীগঞ্জে তৈরি হয় মহকুমা।'),
 (45.44, 46.86, 'কিন্তু নদীভাঙনে একসময়,'),
 (47.22, 49.40, 'পুরো ভবানীগঞ্জ তলিয়ে যায় নদীর বুকে।'),
 (49.96, 51.56, 'তাই ১৮৭৫ সালে,'),
 (51.87, 54.22, 'মহকুমার সদর সরিয়ে আনা হয় গাইবান্ধায়।'),
 (54.84, 56.40, 'ভবানীগঞ্জ নামটা হারিয়ে যায়,'),
 (56.68, 58.31, 'আর টিকে থাকে... গাইবান্ধা।'),
 (59.00, 59.40, 'অর্থাৎ,'),
 (59.88, 62.33, 'নদী একটা শহরকে গিলে খেয়েছিল...'),
 (62.76, 63.83, 'আর গরুর গল্প,'),
 (64.10, 65.71, 'বাঁচিয়ে রেখেছে একটা নাম!'),
 (66.52, 68.64, 'তোমার জেলার নামের পেছনে কোন গল্প আছে?'),
 (69.11, 69.69, 'কমেন্টে লিখো।'),
 (70.20, 72.40, 'পরের পর্বে, হয়তো তোমার জেলাই আসবে!'),
]
DUR = 72.83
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
