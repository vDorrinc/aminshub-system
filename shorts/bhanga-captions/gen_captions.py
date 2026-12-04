# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.30, "রাত দুইটা।"), (1.84, 3.05, "হাসপাতালের বারান্দা।"), (3.49, 4.32, "বাবার অপারেশন।"), (4.85, 7.78, "আর ছেলেটা জানে না কী করতে হয়।"),
 (8.23, 8.70, "কেন?"), (9.04, 10.46, "চলো একটু পেছনে যাই।"), (11.01, 12.22, "একই পাড়ায় দুই মা।"), (12.63, 14.17, "দুইজনেরই একটা করে ছেলে।"),
 (14.55, 16.82, "প্রথম মা ছেলেকে কিছুই করতে দিতেন না।"), (17.20, 17.86, "বাজারে যাবি?"), (18.13, 19.00, "না, ঠকবি।"),
 (19.42, 20.19, "একা বাসে উঠবি?"), (20.49, 21.59, "না, হারিয়ে যাবি।"),
 (21.96, 26.23, "দ্বিতীয় মা দশ বছরের ছেলের হাতে একশো টাকা দিয়ে বললেন, বাজার করে আনো।"),
 (26.54, 27.37, "ছেলেটা ঠকল।"), (27.58, 28.51, "ভাঙা ডিম আনল।"), (28.85, 31.60, "একদিন ভুল বাসে উঠে কাঁদতে কাঁদতে বাড়ি ফিরল।"),
 (31.89, 32.79, "পাড়ার লোক বলল,"), (33.05, 34.21, "কী নিষ্ঠুর মা।"), (34.51, 35.88, "বিশ বছর পর।"), (36.15, 37.37, "সেই রাত দুইটা।"),
 (37.73, 39.50, "ডাক্তার হাতে দিল ওষুধের লিস্ট,"), (39.71, 40.42, "ভর্তির ফর্ম।"), (40.72, 42.51, "বলল, দুই ব্যাগ রক্ত লাগবে।"),
 (42.84, 45.31, "প্রথম ছেলেটা কাগজ হাতে দাঁড়িয়ে কাঁপছে।"), (45.70, 47.70, "খবর পেয়ে পাশের বাড়ির সেই ছেলেটা এল।"),
 (47.96, 50.79, "আধা ঘণ্টায় ওষুধ, ফর্ম, রক্ত, সব।"), (51.04, 52.31, "প্রথম ছেলেটা জিজ্ঞেস করল,"), (52.54, 53.65, "তুই এসব শিখলি কোথায়?"),
 (54.38, 55.03, "সে হাসল।"), (55.27, 57.23, "ভাঙা ডিম আর ভুল বাস থেকে।"), (57.53, 60.08, "মনোবিজ্ঞানে এর নাম স্ট্রেস ইনোকুলেশন।"),
 (60.40, 62.81, "ছোট ছোট কষ্ট টিকার মতো কাজ করে।"), (63.14, 65.01, "যে কখনও ছোট ঝড় দেখেনি,"), (65.33, 67.19, "বড় ঝড়ে সে-ই আগে ভেঙে পড়ে।"),
 (67.50, 69.95, "ভালোবাসা মানে ঝড় থামানো না।"), (70.24, 71.65, "ঝড়ে দাঁড়াতে শেখানো।"),
]
DUR = 71.96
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
