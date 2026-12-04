# Builds compositions/captions.html from the voiceover's speech segments + script (word times spread by Bangla syllables).
import re, json, html
PIECES = [
 (0.00, 4.55, 'একটা ১০০ টাকার নোটকে যদি আজ থেকে ১০ বছর আগে নিয়ে যেতে পারতে,'),
 (4.98, 8.69, 'তাহলে সেই টাকা দিয়ে তুমি আজকের চেয়ে অনেক বেশি জিনিস কিনতে পারতে!'),
 (9.33, 9.67, 'কিন্তু'),
 (9.93, 10.88, 'কখনো ভেবে দেখেছ?'),
 (11.42, 12.64, 'নোটটা একই আছে,'),
 (13.15, 15.37, 'বদলে গেছে শুধু তার কেনার ক্ষমতা!'),
 (15.91, 20.67, 'ধরো, কয়েক বছর আগে ১০০ টাকা নিয়ে বাজারে গেলে চাল, ডাল, তেল'),
 (21.03, 22.09, 'অনেক কিছুই কিনতে পারতে।'),
 (22.56, 23.24, 'কিন্তু আজ'),
 (23.51, 25.44, 'সেই একই ১০০ টাকা নিয়ে বাজারে গেলে,'),
 (25.75, 27.33, 'ব্যাগ প্রায় খালিই থেকে যেতে পারে!'),
 (27.91, 28.15, 'কিন্তু'),
 (28.49, 29.21, 'কেন এমন হয়?'),
 (29.74, 31.27, 'এর নাম মুদ্রাস্ফীতি!'),
 (31.76, 33.47, 'ইংরেজিতে যাকে বলে ইনফ্লেশন।'),
 (34.02, 37.22, 'যখন বাজারে পণ্য ও সেবার দাম ক্রমাগত বাড়তে থাকে,'),
 (37.60, 40.82, 'তখন একই পরিমাণ টাকা দিয়ে আগের চেয়ে কম জিনিস কেনা যায়।'),
 (41.33, 42.97, 'এবার আসল চমকটা শোনো!'),
 (43.43, 46.67, 'মুদ্রাস্ফীতির কারণে তোমার পকেট থেকে টাকা চুরি হচ্ছে না।'),
 (47.12, 49.33, 'কিন্তু তোমার টাকার ক্রয়ক্ষমতা কমে যাচ্ছে!'),
 (49.82, 50.22, 'অর্থাৎ,'),
 (50.69, 52.71, 'তোমার পকেটে ১০০ টাকা ঠিকই আছে।'),
 (53.18, 56.31, 'কিন্তু সেই ১০০ টাকা দিয়ে আগের মতো জিনিস কেনা যাচ্ছে না!'),
 (56.88, 58.92, 'আর জিনিসপত্রের দাম বাড়ে কেন?'),
 (59.36, 60.80, 'এর পেছনে অনেক কারণ আছে।'),
 (61.29, 62.66, 'উৎপাদন খরচ বেড়ে যাওয়া,'),
 (62.93, 64.17, 'জ্বালানির দাম বৃদ্ধি,'),
 (64.53, 66.04, 'পণ্যের সরবরাহ কমে যাওয়া'),
 (66.33, 67.80, 'কিংবা বাজারে চাহিদা বেড়ে যাওয়া'),
 (68.19, 69.91, 'সবকিছুই এর জন্য দায়ী হতে পারে।'),
 (70.43, 72.69, 'কিন্তু এবার সবচেয়ে গুরুত্বপূর্ণ প্রশ্ন!'),
 (73.17, 74.74, 'তুমি যদি টাকা জমিয়ে রাখো,'),
 (75.09, 77.46, 'তাহলে কি তোমার সম্পদের মূল্য সত্যিই বাড়ছে?'),
 (77.94, 78.60, 'সবসময় নয়!'),
 (79.03, 79.42, 'কারণ,'),
 (79.78, 83.01, 'তোমার জমানো টাকার চেয়ে যদি জিনিসপত্রের দাম দ্রুত বাড়ে,'),
 (83.41, 85.97, 'তাহলে সেই টাকার প্রকৃত ক্রয়ক্ষমতা কমে যায়।'),
 (86.41, 87.07, 'তাই মনে রেখো,'),
 (87.49, 89.27, 'শুধু তোমার কাছে কত টাকা আছে,'),
 (89.57, 90.57, 'সেটাই আসল কথা নয়।'),
 (91.02, 93.64, 'সেই টাকা দিয়ে তুমি কতটা কিনতে পারছ,'),
 (93.97, 94.59, 'সেটাই আসল!'),
 (95.03, 95.41, 'কারণ,'),
 (95.84, 98.12, '১০০ টাকার নোটের সংখ্যা একই থাকতে পারে,'),
 (98.57, 99.68, 'কিন্তু সময়ের সঙ্গে'),
 (99.97, 101.90, 'তার কেনার ক্ষমতা বদলে যেতে পারে!'),
]
DUR = 102.19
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
