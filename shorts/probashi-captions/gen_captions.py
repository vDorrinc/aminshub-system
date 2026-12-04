# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 3.30, 'বিদেশে থাকা মানুষটা হয়তো ঈদের দিনেও পরিবারের সঙ্গে নেই।'),
 (3.81, 5.17, 'কিন্তু তাঁর পাঠানো টাকায়'),
 (5.49, 7.45, 'চলে পুরো পরিবারের ঈদের আনন্দ!'),
 (7.98, 9.91, 'প্রতিদিন হাজার হাজার বাংলাদেশি'),
 (10.26, 12.32, 'নিজের পরিবার ছেড়ে বিদেশে কাজ করছেন।'),
 (12.95, 14.43, 'কেউ রোদে নির্মাণকাজ করছেন,'),
 (14.72, 15.49, 'কেউ কারখানায়,'),
 (15.80, 16.60, 'কেউ রেস্টুরেন্টে,'),
 (17.00, 18.72, 'আবার কেউ রাত জেগে ডিউটি করছেন।'),
 (19.32, 19.94, 'কিন্তু জানো কি?'),
 (20.50, 21.61, 'তাঁদের পাঠানো টাকা'),
 (21.89, 23.78, 'শুধু একটি পরিবারের খরচ চালায় না,'),
 (24.27, 26.63, 'শক্তি জোগায় পুরো দেশের অর্থনীতিকে!'),
 (27.08, 28.75, 'এই টাকাকেই বলা হয় রেমিট্যান্স।'),
 (29.29, 30.55, 'আর এর পরিমাণ কত জানো?'),
 (31.02, 32.66, 'বাংলাদেশ ব্যাংকের তথ্য অনুযায়ী,'),
 (32.97, 35.28, '২০২৫–২৬ অর্থবছরে'),
 (35.62, 37.37, 'বাংলাদেশে প্রবাসী আয় এসেছে'),
 (37.69, 40.65, 'প্রায় ৩৫.৬ বিলিয়ন মার্কিন ডলার!'),
 (41.00, 43.28, 'এই অর্থ দিয়ে পরিবারগুলো চালায় সংসার,'),
 (43.62, 44.69, 'সন্তানদের পড়াশোনা,'),
 (45.00, 45.53, 'চিকিৎসা'),
 (45.79, 47.00, 'এবং স্বপ্ন পূরণের খরচ।'),
 (47.54, 48.10, 'অন্যদিকে,'),
 (48.45, 51.01, 'এই বৈদেশিক মুদ্রা দেশের আমদানি ব্যয় মেটাতে'),
 (51.32, 55.12, 'এবং বৈদেশিক মুদ্রার রিজার্ভকে সহায়তা করতেও গুরুত্বপূর্ণ ভূমিকা রাখে।'),
 (55.57, 56.68, 'কিন্তু একটা কথা'),
 (56.99, 58.01, 'আমরা প্রায়ই ভুলে যাই!'),
 (58.48, 60.48, 'এই টাকার প্রতিটি নোটের পেছনে'),
 (60.86, 61.86, 'হয়তো লুকিয়ে আছে'),
 (62.18, 63.50, 'একজন বাবার দীর্ঘশ্বাস,'),
 (64.23, 65.42, 'একজন মায়ের অপেক্ষা,'),
 (65.94, 68.17, 'কিংবা সন্তানের মুখে হাসি ফোটানোর জন্য'),
 (68.54, 70.06, 'একজন মানুষের নিরলস পরিশ্রম।'),
 (70.86, 72.45, 'প্রবাসীরা শুধু টাকা পাঠান না,'),
 (72.94, 74.12, 'তাঁরা দূর দেশে থেকেও'),
 (74.39, 76.89, 'দেশের হাজারো পরিবারের স্বপ্ন বাঁচিয়ে রাখেন!'),
]
DUR = 77.24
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
