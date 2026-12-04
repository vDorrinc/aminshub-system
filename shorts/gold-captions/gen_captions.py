# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.88, 'স্বর্ণের দাম কেন এত বাড়ছে জানেন?'),
 (2.39, 5.11, 'মাত্র ১ বছরে ৬৪% বেড়ে গেছে!'),
 (5.71, 7.53, '২০২৬ সালের জানুয়ারিতে'),
 (7.80, 11.17, 'স্বর্ণ রেকর্ড করেছে আউন্স প্রতি ৫,৪০০ ডলার!'),
 (11.75, 12.42, 'কিন্তু কেন?'),
 (13.05, 13.31, 'চলুন'),
 (13.60, 14.89, '৩টা আসল কারণ জেনে নিই।'),
 (15.70, 16.37, 'প্রথম কারণ,'),
 (16.70, 17.24, 'ইনফ্লেশন।'),
 (17.84, 19.72, 'সরকার যখন বেশি বেশি টাকা ছাপায়,'),
 (19.97, 20.89, 'টাকার দাম কমে যায়।'),
 (21.42, 22.72, 'কিন্তু স্বর্ণ ছাপানো যায় না।'),
 (23.25, 24.76, 'তাই টাকার দাম কমলেই'),
 (25.04, 25.92, 'স্বর্ণের দাম বাড়ে।'),
 (26.57, 30.24, 'স্বর্ণকে বলা হয় ইনফ্লেশনের বিরুদ্ধে সবচেয়ে নিরাপদ ঢাল।'),
 (30.94, 31.68, 'দ্বিতীয় কারণ,'),
 (32.13, 35.80, 'পৃথিবীর বড় বড় দেশের সেন্ট্রাল ব্যাংক এখন পাগলের মতো স্বর্ণ কিনছে।'),
 (36.25, 39.93, 'চীন সহ অনেক দেশ ডলারের উপর ভরসা কমিয়ে স্বর্ণ জমাচ্ছে।'),
 (40.37, 42.99, 'শুধু ২০২৬ সালের প্রথম ৩ মাসেই'),
 (43.27, 46.38, 'সেন্ট্রাল ব্যাংকগুলো কিনেছে প্রায় ২৪৪ টন স্বর্ণ।'),
 (46.87, 47.94, 'ওরা কিনছে মানে,'),
 (48.30, 48.90, 'ওরা জানে'),
 (49.32, 50.96, 'সামনে কিছু একটা হতে চলেছে।'),
 (51.69, 52.32, 'তৃতীয় কারণ,'),
 (52.69, 55.14, 'যুদ্ধ আর বিশ্ব রাজনীতির অস্থিরতা।'),
 (55.62, 58.63, 'যখনই যুদ্ধ, সংকট বা অর্থনৈতিক ভয় আসে,'),
 (58.95, 61.46, 'মানুষ শেয়ার বাজার থেকে টাকা তুলে স্বর্ণে রাখে।'),
 (61.92, 63.84, 'কারণ স্বর্ণ হলো Safe Haven,'),
 (64.26, 66.57, 'মানে বিপদের সময়ের নিরাপদ আশ্রয়।'),
 (67.04, 68.62, 'আর স্বর্ণের সরবরাহও সীমিত।'),
 (68.99, 71.00, 'খনি থেকে বছরে যতটুকু তোলা যায়,'),
 (71.30, 72.90, 'চাহিদা তার চেয়ে অনেক বেশি।'),
 (73.73, 76.46, 'তাই দাম বাড়লেও মানুষ স্বর্ণ কেনা বন্ধ করছে না।'),
 (76.95, 79.13, 'আপনি কি মনে করেন, স্বর্ণের দাম আরও বাড়বে?'),
 (79.48, 80.05, 'কমেন্টে লিখুন'),
 (80.38, 81.62, 'বাড়বে নাকি কমবে?'),
 (81.97, 85.55, 'আর এমন সহজ ব্যাখ্যা পেতে @aminshub চ্যানেলটা ফলো করুন।'),
]
DUR = 85.55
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
