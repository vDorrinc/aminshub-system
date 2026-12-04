# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.11, 'একটা শহর ছিল,'),
 (1.52, 3.47, 'যেখানে একসময় টাকার অভাব ছিল না,'),
 (3.95, 5.08, 'ব্যবসার অভাব ছিল না,'),
 (5.54, 7.33, 'ছিল না মানুষের কোলাহলেরও অভাব!'),
 (9.04, 12.05, 'কিন্তু আজ সেই শহরের রাস্তায় হাঁটলে মনে হবে,'),
 (12.64, 14.42, 'সময় যেন হঠাৎ থেমে গেছে!'),
 (15.23, 16.11, 'জায়গাটার নাম'),
 (16.52, 17.14, 'পানাম নগর!'),
 (17.84, 20.99, 'নারায়ণগঞ্জের সোনারগাঁওয়ে অবস্থিত এই ঐতিহাসিক নগর'),
 (21.34, 22.02, 'একসময় ছিল'),
 (22.32, 24.85, 'বাংলার সমৃদ্ধ বাণিজ্যকেন্দ্রগুলোর একটি।'),
 (25.34, 29.05, 'উনিশ শতকে এখানে গড়ে ওঠে ধনী হিন্দু ব্যবসায়ীদের বসতি।'),
 (29.59, 32.37, 'রাস্তার দুপাশে তৈরি হয় দৃষ্টিনন্দন সব বাড়ি।'),
 (32.80, 36.63, 'যেখানে মিশে ছিল ইউরোপীয় আর বাংলার নিজস্ব স্থাপত্যশৈলী।'),
 (37.48, 38.49, 'কিন্তু প্রশ্ন হলো,'),
 (38.93, 40.62, 'এত সমৃদ্ধ একটা শহর'),
 (41.05, 42.88, 'ধীরে ধীরে জনশূন্য হয়ে গেল কেন?'),
 (43.59, 46.93, 'দেশভাগের পর অনেক বাসিন্দা এই অঞ্চল ছেড়ে চলে যান।'),
 (47.45, 49.59, 'সময়ের সঙ্গে বদলে যায় ব্যবসা-বাণিজ্য,'),
 (49.96, 51.32, 'কমে যায় মানুষের আনাগোনা।'),
 (51.73, 53.35, 'অবহেলা আর ক্ষয়ের কারণে'),
 (53.65, 55.26, 'একসময় বাড়িগুলো হারাতে থাকে'),
 (55.58, 56.65, 'তাদের পুরোনো জৌলুস।'),
 (57.35, 61.26, 'যে বাড়িগুলো একসময় ছিল মানুষের স্বপ্ন আর সাফল্যের প্রতীক,'),
 (61.83, 62.80, 'সেগুলোই হয়ে যায়'),
 (63.16, 64.60, 'নীরব ইতিহাসের সাক্ষী।'),
 (65.42, 68.21, 'আজও পানাম নগরের পুরোনো বাড়িগুলো দাঁড়িয়ে আছে।'),
 (68.76, 72.07, 'কিন্তু তাদের জানালা দিয়ে আর ভেসে আসে না মানুষের হাসি,'),
 (72.40, 73.34, 'ব্যবসার শব্দ'),
 (73.72, 74.83, 'কিংবা সংসারের গল্প।'),
 (75.43, 77.19, 'কিছু শহর ধ্বংস হয়ে যায় না...'),
 (77.70, 78.24, 'তারা শুধু'),
 (78.56, 80.43, 'মানুষের স্মৃতি হয়ে বেঁচে থাকে!'),
]
DUR = 80.43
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
