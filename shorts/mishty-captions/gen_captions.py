# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 1.06, "রসগোল্লা কার?"),
 (1.49, 2.70, "বাংলার নাকি ওড়িশার?"),
 (3.73, 8.13, "এই একটা মিষ্টি নিয়ে দুই রাজ্যের লড়াই চলছে ১৫০ বছর ধরে,"),
 (8.60, 10.25, "এমনকি আদালত পর্যন্ত গেছে!"),
 (10.91, 11.67, "বাংলা বলে,"),
 (12.06, 13.01, "রসগোল্লা আমাদের।"),
 (13.74, 16.64, "১৮৬৮ সালে কলকাতার নবীনচন্দ্র দাস"),
 (16.86, 19.82, "প্রথম এই সাদা, নরম, স্পঞ্জি রসগোল্লা বানান।"),
 (20.40, 21.62, "ছানা আর সুজি দিয়ে,"),
 (21.93, 23.47, "গরম চিনির সিরায় ডুবিয়ে,"),
 (23.77, 26.32, "তিনি তৈরি করেন আজকের এই বিখ্যাত রসগোল্লা।"),
 (26.97, 29.86, "তারপর থেকেই এটা বাংলার পরিচয় হয়ে যায়।"),
 (30.55, 31.72, "কিন্তু ওড়িশা বলে,"),
 (31.98, 34.34, "না, রসগোল্লা আমাদের আরও পুরনো।"),
 (34.93, 37.49, "পুরীর জগন্নাথ মন্দিরে ১২শ শতাব্দী থেকেই"),
 (37.66, 40.15, "খীরমোহন নামে এই মিষ্টি ভোগ হিসেবে দেওয়া হতো।"),
 (40.69, 42.69, "ওদের রসগোলা হালকা বাদামি রঙের,"),
 (43.05, 44.58, "নরম আর কম মিষ্টি।"),
 (45.04, 48.29, "আর বাংলারটা সাদা, স্পঞ্জি আর বেশি মিষ্টি।"),
 (48.89, 50.22, "২০১৭ সালে পশ্চিমবঙ্গ পায়"),
 (50.35, 52.89, "বাংলার রসগোল্লার GI ট্যাগ।"),
 (53.29, 53.58, "মানে,"),
 (53.89, 56.31, "বাংলার রসগোল্লা এখন আইনত বাংলারই।"),
 (56.95, 58.54, "কিন্তু গল্প এখানেই শেষ না।"),
 (59.02, 61.11, "২০১৯ সালের ২৯ জুলাই"),
 (61.32, 63.77, "ওড়িশাও পেয়ে যায় ওড়িশা রসগোলার GI ট্যাগ।"),
 (64.31, 64.64, "মানে,"),
 (64.98, 66.12, "দুই পক্ষই জিতেছে,"),
 (66.44, 67.66, "দুইটাই আলাদা মিষ্টি।"),
 (68.31, 69.72, "তো আপনি কোনটা খেয়েছেন?"),
 (70.08, 71.92, "বাংলার সাদা স্পঞ্জি রসগোল্লা,"),
 (72.30, 74.06, "নাকি ওড়িশার বাদামি রসগোলা?"),
 (74.46, 75.31, "কমেন্টে জানান।"),
]
DUR = 75.311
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
