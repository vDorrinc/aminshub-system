# Builds the HyperFrames project for "বিদেশ যেতে কি কি লাগে?" (1920x1080) with the editing-effects playbook.
import json, os, re, html, math, subprocess
ROOT = r"C:\Meftahul Amin\shorts\bidesh-edit"
SRC = r"C:\Meftahul Amin\shorts\bidesh"
DUR = 274.364
CLIPS = set(f[:-4] for f in os.listdir(SRC + r"\clips") if f.endswith('.mp4'))
FALLBACK = ['airport_terminal', 'world_map', 'passport_map', 'airport_walkway']
os.makedirs(ROOT + r"\compositions", exist_ok=True); os.makedirs(ROOT + r"\assets\stills", exist_ok=True)

# ---------- picture plan ----------
# (a, b, pool, opts)  opts: zin=zoom-through at a, snap=[t], dolly=True, portal=True, fb=frame-break at a
# ('HOST', a, b, origin, opts)
PLAN = [
 (0, 2.1, ['airport_terminal'], {}), (2.1, 3.44, ['plane_takeoff'], {'snap': [2.2]}),
 (3.44, 8.6, ['baggage_claim', 'airport_seats'], {}), (8.6, 12.47, ['man_worried', 'money_machine'], {}),
 (12.47, 21.1, ['passport_map', 'world_map'], {'fb': True}), (21.1, 27.4, ['stressed_head'], {'dolly': True}),
 ('HOST', 27.4, 41.7, 27.0, {'reveal': 27.7}),
 (41.74, 46.1, ['passport_close'], {'zin': True}), (46.1, 50.7, ['passport_map'], {'snap': [46.2]}), (50.7, 55.6, ['calendar_circle', 'problem_man'], {}),
 (55.6, 59.8, ['passport_map'], {}), (59.8, 63.35, ['man_phone'], {}),
 (63.35, 69.1, ['stamping', 'drawing_map'], {'zin': True}), (69.1, 74.9, ['world_map', 'map_point'], {}),
 (74.9, 81.1, ['college_talk', 'library', 'students_outdoor'], {}), (81.1, 86.8, ['construction', 'scaffolding'], {}),
 (86.8, 90.78, ['hotel_room', 'hotel_bed'], {}), (90.78, 92.0, ['boarding'], {}), (92.0, 97.85, ['window_clouds', 'plane_wing'], {'portal': True}),
 (97.85, 105.7, ['interviewer', 'interview_woman', 'resume'], {}),
 (105.7, 115.8, ['holding_docs', 'flatlay_docs', 'signing_docs'], {'zin': True}), (115.8, 122.0, ['copier', 'docs_working'], {}),
 (122.0, 130.4, ['blood_pressure', 'doctor_checkup', 'xray'], {'zin': True}), (130.4, 137.5, ['police_working', 'police_belt'], {}),
 (137.5, 142.0, ['currency_stacks'], {'zin': True, 'dolly2': 138.7}), ('HOST', 142.0, 147.6, 142.0, {'bank': True}),
 (147.6, 158.2, ['library', 'counting_money', 'hotel_bed'], {}), (158.2, 173.1, ['money_machine', 'counting_money', 'currency_stacks'], {}),
 (173.1, 182.9, ['money_exchange', 'report_money'], {}),
 (182.9, 193.4, ['flight_search', 'flight_booking', 'plane_takeoff'], {'zin': True}), (193.4, 203.5, ['hospital_bed', 'iv_drip'], {'snap': [196.2]}),
 (203.5, 211.7, ['hotel_door', 'hotel_room', 'packing'], {'zin': True}), (211.7, 217.2, ['wallet_money', 'packed_bag'], {}),
 ('HOST', 217.2, 220.5, 217.0, {'dolly': True}),
 (220.5, 231.79, ['money_exchange', 'report_money', 'man_worried'], {}), (231.79, 238.7, ['finding_doc', 'flatlay_docs'], {'fb': True}),
 (238.7, 249.5, ['calendar_schedule', 'calendar_circle', 'stressed_head'], {}),
 ('HOST', 249.5, DUR, 249.5, {}),
]
PIPS = [(30.5, 35.1, 'airport_walkway')]
HOSTSRC = {27.0: 'assets/host_intro.mp4', 142.0: 'assets/host_bank.mp4', 217.0: 'assets/host_mistake.mp4', 249.5: 'assets/host_outro.mp4'}

vids, tweens, frames_at = [], [], []
n = 0; used = {}; prev = None
def kb(vid, s, e, z0, z1): tweens.append(f'tl.fromTo("#{vid}", {{scale: {z0:.3f}}}, {{scale: {z1:.3f}, duration: {e - s:.3f}, ease: "none"}}, {s:.3f});')
for item in PLAN:
    if item[0] == 'HOST':
        _, a, b, origin, o = item; n += 1; vid = f'v{n}'
        vids.append(f'<video id="{vid}" class="clip broll" src="{HOSTSRC[origin]}" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-media-start="{a - origin:.3f}" data-track-index="0" muted playsinline></video>')
        if o.get('reveal'):
            r = o['reveal']; tweens.append(f'tl.fromTo("#{vid}", {{scale: 2.3, transformOrigin: "70% 34%"}}, {{scale: 1, duration: 1.8, ease: "power2.inOut"}}, {r:.3f});')
        if o.get('dolly'):
            n += 1; v2 = f'v{n}'
            vids.append(f'<video id="{v2}" class="clip broll dollyfg host" src="{HOSTSRC[origin]}" data-start="{a + 0.034:.3f}" data-duration="{b - a - 0.034:.3f}" data-media-start="{a - origin + 0.034:.3f}" data-track-index="0" muted playsinline></video>')
            tweens.append(f'tl.fromTo("#{vid}", {{scale: 1.0, filter: "blur(0px)", transformOrigin: "70% 40%"}}, {{scale: 1.5, filter: "blur(3px)", duration: {b - a:.3f}, ease: "power1.in"}}, {a:.3f});')
        prev = None; continue
    a, b, pool, o = item
    pool = [c for c in pool if c in CLIPS] or [FALLBACK[n % len(FALLBACK)]]
    if o.get('portal') and vids:
        m = re.search(r'data-duration="([0-9.]+)"', vids[-1]); vids[-1] = vids[-1].replace(m.group(0), f'data-duration="{float(m.group(1)) + 0.95:.3f}"', 1)
    k = max(1, round((b - a) / 4.2)); step = (b - a) / k
    for i in range(k):
        s = a + i * step; d = step; e = s + d; c = pool[i % len(pool)]
        off = used.get(c, 0.0)
        if off + d > 9.9: off = 0.0
        used[c] = off + d if off + d < 9.9 else 0.0
        n += 1; vid = f'v{n}'
        z0, z1 = (1.0, 1.12) if n % 2 else (1.12, 1.0)
        extra = ' portal' if (i == 0 and o.get('portal')) else ''
        dur_el = d + (0.0)
        vids.append(f'<video id="{vid}" class="clip broll{extra}" src="assets/clips/{c}.mp4" data-start="{s:.3f}" data-duration="{dur_el:.3f}" data-media-start="{off:.2f}" data-track-index="{1 if extra else 0}" muted playsinline></video>')
        frames_at.append((s, e, c, off))
        t0 = s
        if i == 0 and o.get('zin'):
            tweens.append(f'tl.fromTo("#{vid}", {{scale: 1.7, filter: "blur(16px)"}}, {{scale: {z0:.3f}, filter: "blur(0px)", duration: 0.45, ease: "power3.out"}}, {s:.3f});'); t0 = s + 0.45
            if prev: tweens.append(f'tl.to("#{prev}", {{scale: 1.8, filter: "blur(12px)", duration: 0.3, ease: "power2.in"}}, {s - 0.3:.3f});')
        if i == 0 and o.get('portal'):
            tweens.append(f'tl.fromTo("#{vid}", {{clipPath: "circle(4% at 50% 50%)"}}, {{clipPath: "circle(80% at 50% 50%)", duration: 0.9, ease: "power2.in"}}, {s:.3f});')
        if o.get('dolly') and i == 0:
            n += 1; v2 = f'v{n}'
            vids.append(f'<video id="{v2}" class="clip broll dollyfg" src="assets/clips/{c}.mp4" data-start="{s + 0.034:.3f}" data-duration="{d - 0.034:.3f}" data-media-start="{off + 0.034:.3f}" data-track-index="0" muted playsinline></video>')
            tweens.append(f'tl.fromTo("#{vid}", {{scale: 1.0, filter: "blur(0px)"}}, {{scale: 1.6, filter: "blur(3px)", duration: {d:.3f}, ease: "power1.in"}}, {s:.3f});'); prev = vid; continue
        if o.get('dolly2') and i == 0:
            t = o['dolly2']; n += 1; v2 = f'v{n}'
            vids.append(f'<video id="{v2}" class="clip broll dollyfg" src="assets/clips/{c}.mp4" data-start="{t:.3f}" data-duration="{e - t:.3f}" data-media-start="{off + t - s:.2f}" data-track-index="0" muted playsinline></video>')
            kb(vid, t0, t, z0, 1.05); tweens.append(f'tl.fromTo("#{vid}", {{scale: 1.05}}, {{scale: 1.6, filter: "blur(3px)", duration: {e - t:.3f}, ease: "power1.in"}}, {t:.3f});'); prev = vid; continue
        snaps = [t for t in o.get('snap', []) if s <= t < e]
        if snaps:
            t = snaps[0]; kb(vid, t0, t, z0, z0 + 0.02)
            tweens.append(f'tl.fromTo("#{vid}", {{scale: {z0 + 0.02:.3f}, filter: "blur(0px)"}}, {{keyframes: [{{scale: 1.42, filter: "blur(6px)", duration: 0.1, ease: "power4.out"}}, {{filter: "blur(0px)", duration: 0.12}}]}}, {t:.3f});')
            kb(vid, t + 0.25, e, 1.42, 1.48)
        else:
            kb(vid, t0, e, z0, z1)
        prev = vid

for k, (a, b, c) in enumerate(PIPS):
    vids.append(f'<video id="pip{k}" class="clip pipvid" src="assets/clips/{c}.mp4" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-media-start="0" data-track-index="2" muted playsinline></video>')
    tweens.append(f'tl.fromTo("#pip{k}", {{x: -900, rotation: -6}}, {{x: 0, rotation: -2, duration: 0.5, ease: "back.out(1.4)"}}, {a:.3f});')
    tweens.append(f'tl.to("#pip{k}", {{x: -900, duration: 0.35, ease: "power2.in"}}, {b - 0.37:.3f});')
def frame_at(t):
    for s, e, c, off in frames_at:
        if s <= t < e: return c, off + (t - s)
    return None
def still(name, t):
    c, mt = frame_at(t)
    out = ROOT + rf"\assets\stills\{name}.jpg"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{mt:.2f}', '-i', SRC + rf"\clips\{c}.mp4", '-frames:v', '1', '-q:v', '3', out], check=True)
    return f'assets/stills/{name}.jpg'

index = f'''<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}
      .broll {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: cover; z-index: 1; }}
      .broll.portal {{ z-index: 2; }}
      .pipvid {{ position: absolute; left: 90px; top: 170px; width: 840px; height: 482px; object-fit: cover; border: 10px solid #fff; border-radius: 18px; z-index: 3; box-shadow: 0 20px 60px rgba(0,0,0,.5); }}
      .broll.dollyfg {{ z-index: 2; -webkit-mask-image: radial-gradient(ellipse 26% 46% at 50% 50%, #000 55%, transparent 100%); mask-image: radial-gradient(ellipse 26% 46% at 50% 50%, #000 55%, transparent 100%); }}
      .broll.dollyfg.host {{ -webkit-mask-image: radial-gradient(ellipse 20% 60% at 70% 55%, #000 60%, transparent 100%); mask-image: radial-gradient(ellipse 20% 60% at 70% 55%, #000 60%, transparent 100%); }}
      #overlay {{ z-index: 5; }} #captions {{ z-index: 6; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1920" data-height="1080">
      {chr(10).join('      ' + v for v in vids).strip()}
      <audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="{DUR:.3f}" data-track-index="3" data-volume="1"></audio>
      <div id="overlay" data-composition-id="overlay" data-composition-src="compositions/overlay.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="4" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="5" data-track-kind="captions" data-width="1920" data-height="1080"></div>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join('      ' + t for t in tweens).strip()}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
open(ROOT + r"\index.html", 'w', encoding='utf-8').write(index)

# ---------- overlay ----------
els, tl = [], []
uid = [0]
def nid(p): uid[0] += 1; return f'{p}{uid[0]}'
def A(s): tl.append(s)
def clip(a, b, inner, cls='', style='', i=None):
    i = i or nid('e'); els.append(f'<div id="{i}" class="clip {cls}" data-start="{a:.2f}" data-duration="{b - a:.2f}" style="{style}">{inner}</div>'); return i
def card(a, b, t, s='', pos='left', kind='info'):
    i = nid('c'); cls = {'info': 'card', 'fix': 'card fix', 'big': 'card big', 'bad': 'card bad', 'good': 'card good'}[kind]
    head = '<div class="tag">ⓘ নোট</div>' if kind == 'fix' else ''
    clip(a, b, f'<div class="in" id="{i}i">{head}<div class="t">{t}</div>' + (f'<div class="s">{s}</div>' if s else '') + '</div>', f'{cls} {pos}', i=i)
    A(f'tl.fromTo("#{i}i", {{opacity: 0, y: 30, scale: 0.94}}, {{opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.6)"}}, {a:.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, y: -16, duration: 0.25, ease: "power2.in"}}, {b - 0.27:.2f});')
def slam(a, b, t, col='#ffd24a', left=False):  # snap-zoom text slam
    i = nid('sl'); clip(a, b, f'<div class="slam" id="{i}i" style="color:{col}">{t}</div>', 'slamw' + (' sleft' if left else ''), i=i)
    A(f'tl.fromTo("#{i}i", {{scale: 2.6, opacity: 0, filter: "blur(10px)"}}, {{scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power4.out"}}, {a:.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, scale: 0.9, duration: 0.2}}, {b - 0.22:.2f});')
def flash(t, col='rgba(255,255,255,.85)'):
    i = nid('fl'); clip(t - 0.05, t + 0.4, '', 'flash', f'background: radial-gradient(circle, {col} 0%, rgba(255,255,255,0) 70%);', i=i)
    A(f'tl.fromTo("#{i}", {{opacity: 1}}, {{opacity: 0, duration: 0.4}}, {t - 0.05:.2f});')

# Checklist Pop
ITEMS = ['পাসপোর্ট', 'ভিসা', 'সব ডকুমেন্ট', 'মেডিকেল ও পুলিশ ক্লিয়ারেন্স', 'ব্যাংক স্টেটমেন্ট', 'টিকিট ও ইন্স্যুরেন্স', 'থাকার ঠিকানা']
NUM = ['১', '২', '৩', '৪', '৫', '৬', '৭']
def checklist(a, b, cur, recap=False):
    i = nid('ck'); rows = []
    for k, it in enumerate(ITEMS):
        st = 'done' if k < cur else ('cur' if k == cur else 'todo')
        if recap: st = 'todo'
        rows.append(f'<div class="row {st}" id="{i}r{k}"><span class="box" id="{i}b{k}">{"✓" if st == "done" else NUM[k]}</span>{it}</div>')
    clip(a, b, f'<div class="ckin" id="{i}i"><div class="ckh">✈️ বিদেশ যাওয়ার চেকলিস্ট</div>{"".join(rows)}</div>', 'ck', i=i)
    A(f'tl.fromTo("#{i}i", {{x: -520, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out"}}, {a:.2f});')
    if recap:
        for k in range(7):
            A(f'tl.to("#{i}r{k}", {{backgroundColor: "rgba(47,138,90,.9)", duration: 0.15}}, {a + 0.4 + k * 0.28:.2f});')
            A(f'tl.fromTo("#{i}b{k}", {{scale: 1}}, {{scale: 1.35, duration: 0.12, yoyo: true, repeat: 1}}, {a + 0.4 + k * 0.28:.2f});')
    else:
        A(f'tl.fromTo("#{i}r{cur}", {{scale: 0.6, opacity: 0}}, {{scale: 1.06, opacity: 1, duration: 0.35, ease: "back.out(2.4)"}}, {a + 0.35:.2f});')
        A(f'tl.to("#{i}r{cur}", {{scale: 1, duration: 0.2}}, {a + 0.7:.2f});')
    A(f'tl.to("#{i}i", {{x: -520, opacity: 0, duration: 0.35, ease: "power2.in"}}, {b - 0.37:.2f});')

# Headline Stack
def headline_stack(a, b, items):
    i = nid('hs'); cards = []
    for k, (t, txt, sub) in enumerate(items):
        rot = [-4, 3, -2][k % 3]
        cards.append(f'<div class="hl" id="{i}h{k}" data-layout-allow-overlap style="top:{140 + k * 205}px; transform: rotate({rot}deg)"><div class="hlk">খবর</div><div class="hlt">{txt}</div><div class="hls">{sub}</div><div class="stamp" id="{i}s{k}">❌</div></div>')
        A(f'tl.fromTo("#{i}h{k}", {{y: -500, opacity: 0, rotation: {rot - 12}}}, {{y: 0, opacity: 1, rotation: {rot}, duration: 0.45, ease: "back.out(1.4)"}}, {t:.2f});')
        A(f'tl.fromTo("#{i}s{k}", {{scale: 3, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.2, ease: "power4.out"}}, {t + 0.5:.2f});')
    clip(a, b, ''.join(cards), 'hsw', i=i)
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.2}}, {b - 0.2:.2f});')

# Frame Break (shards of the outgoing frame fly apart)
def frame_break(t, name):
    img = still(name, t - 0.04); i = nid('fb'); sh = []
    pts = [(0, 0), (640, 0), (1280, 0), (1920, 0), (0, 420), (700, 380), (1250, 470), (1920, 400), (0, 1080), (600, 1080), (1300, 1080), (1920, 1080)]
    tris = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10)]
    for k, q in enumerate(tris):
        poly = ', '.join(f'{pts[j][0]}px {pts[j][1]}px' for j in q)
        cx = sum(pts[j][0] for j in q) / 4 - 960; cy = sum(pts[j][1] for j in q) / 4 - 540
        sh.append(f'<div class="shard" id="{i}s{k}" style="background-image:url({img}); clip-path: polygon({poly});"></div>')
        A(f'tl.fromTo("#{i}s{k}", {{x: 0, y: 0, rotation: 0, opacity: 1}}, {{x: {cx * 1.4:.0f}, y: {cy * 1.6 + 300:.0f}, rotation: {(k * 37 % 50) - 25}, opacity: 0, duration: 0.75, ease: "power2.in"}}, {t + 0.08:.2f});')
    clip(t, t + 0.85, ''.join(sh) + f'<svg class="cracks" viewBox="0 0 1920 1080"><path d="M700,380 L640,0 M700,380 L0,420 M700,380 L1250,470 M1250,470 L1280,0 M1250,470 L1920,400 M700,380 L600,1080 M1250,470 L1300,1080" stroke="#fff" stroke-width="6" fill="none"/></svg>', 'fbw', i=i)
    A(f'tl.fromTo("#{i} .cracks", {{opacity: 1}}, {{opacity: 0, duration: 0.15}}, {t + 0.1:.2f});')

# Magazine Cover
def magazine(a, b, lines):
    i = nid('mg'); ls = ''.join(f'<div class="ml" id="{i}l{k}">▸ {t}</div>' for k, (tt, t) in enumerate(lines))
    clip(a, b, f'''<div class="mgin" id="{i}i"><div class="mast">AMIN'S HUB</div><div class="issue">বিশেষ সংখ্যা · ২০২৬</div>
      <div class="mgt">বিদেশ যাওয়ার<br/>সম্পূর্ণ চেকলিস্ট</div><div class="mls">{ls}</div><div class="bar">|||| ||| || |||| |</div></div>''', 'mgw', i=i)
    A(f'tl.fromTo("#{i}i", {{scale: 1.15, rotationY: -25, opacity: 0, transformPerspective: 1400}}, {{scale: 1, rotationY: 0, opacity: 1, duration: 0.7, ease: "power3.out"}}, {a + 0.5:.2f});')
    for k, (tt, t) in enumerate(lines): A(f'tl.fromTo("#{i}l{k}", {{x: 80, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.3, ease: "power2.out"}}, {tt:.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, scale: 0.92, duration: 0.3}}, {b - 0.32:.2f});')

# Orbit
def orbit(a, b, center, items):
    i = nid('ob'); cs = []
    for k, (t, txt) in enumerate(items):
        cs.append(f'<div class="orb" id="{i}o{k}">{txt}</div>')
        frames = []; steps = 24; tot = b - t
        for s in range(steps + 1):
            ang = 2 * math.pi * (s / steps) * (tot / 4.5) + k * 2.1
            frames.append(f'{{x: {math.cos(ang) * 330:.0f}, y: {math.sin(ang) * 120:.0f}, scale: {0.95 + 0.15 * math.sin(ang):.3f}, zIndex: {int(10 + 10 * math.sin(ang))}, duration: {tot / steps:.3f}, ease: "none"}}')
        A(f'tl.fromTo("#{i}o{k}", {{opacity: 0}}, {{opacity: 1, duration: 0.3}}, {t:.2f});')
        A(f'tl.to("#{i}o{k}", {{keyframes: [{", ".join(frames)}]}}, {t:.2f});')
    clip(a, b, f'<div class="orbc" id="{i}c" data-layout-allow-overlap><div class="globe">🌍</div><div class="orbt">{center}</div>{"".join(cs)}</div>', 'obw', i=i)
    A(f'tl.fromTo("#{i}c", {{scale: 0.4, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)"}}, {a:.2f});')
    A(f'tl.to("#{i}c", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')

# Liquid Glass cards
def glass(a, b, items, highlights):
    i = nid('gl'); cs = ''.join(f'<div class="gc" id="{i}g{k}"><div class="gt">{t}</div><div class="gs" id="{i}d{k}">{d}</div></div>' for k, (tt, t, d) in enumerate(items))
    clip(a, b, f'<div class="glw" id="{i}i">{cs}</div>', 'gla', i=i)
    for k, (tt, t, d) in enumerate(items): A(f'tl.fromTo("#{i}g{k}", {{y: 60, opacity: 0, scale: 0.9}}, {{y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)"}}, {tt:.2f});')
    for k, ht in highlights:
        A(f'tl.to("#{i}g{k}", {{scale: 1.08, borderColor: "rgba(255,226,120,.95)", boxShadow: "0 0 40px rgba(255,220,120,.55)", duration: 0.3}}, {ht:.2f});')
        A(f'tl.fromTo("#{i}d{k}", {{opacity: 0, height: 0}}, {{opacity: 1, height: "auto", duration: 0.3}}, {ht:.2f});')
        nxt = [h for kk, h in highlights if h > ht]
        if nxt: A(f'tl.to("#{i}g{k}", {{scale: 1, borderColor: "rgba(255,255,255,.55)", boxShadow: "0 10px 40px rgba(0,0,0,.25)", duration: 0.3}}, {min(nxt):.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')

# Chat Takeover
def chat(a, b, msgs, stamp=None, title=''):
    i = nid('ch'); bs = []
    for k, (t, side, who, txt) in enumerate(msgs):
        bs.append(f'<div class="bub {side}" id="{i}m{k}" style="top:{130 + k * 150}px"><span class="who">{who}</span>{txt}</div>')
        A(f'tl.fromTo("#{i}m{k}", {{scale: 0.75, opacity: 0, transformOrigin: "{"0% 100%" if side == "l" else "100% 100%"}"}}, {{scale: 1, opacity: 1, duration: 0.12, ease: "power2.out"}}, {t:.2f});')
    st = ''
    if stamp:
        st = f'<div class="bigstamp" id="{i}st">{stamp[1]}</div>'; A(f'tl.fromTo("#{i}st", {{scale: 3, opacity: 0, rotation: -18}}, {{scale: 1, opacity: 1, rotation: -12, duration: 0.22, ease: "power4.out"}}, {stamp[0]:.2f});')
    clip(a, b, f'<div class="chdim" id="{i}d"></div>{f"<div class=chtitle>{title}</div>" if title else ""}' + ''.join(bs) + st, 'chw', i=i)
    A(f'tl.fromTo("#{i}d", {{opacity: 0}}, {{opacity: 1, duration: 0.3}}, {a:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.25}}, {b - 0.25:.2f});')

# Phone Mockup (with dive into the screen at the end)
def phone(a, b, screen, dive=True):
    i = nid('ph'); clip(a, b, f'<div class="phone" id="{i}p"><div class="notch"></div><div class="scr">{screen}</div></div>', 'phw', i=i)
    A(f'tl.fromTo("#{i}p", {{y: 900, rotation: 8}}, {{y: 0, rotation: -4, duration: 0.6, ease: "power3.out"}}, {a:.2f});')
    A(f'tl.to("#{i}p", {{rotation: 0, duration: 1.2, ease: "sine.inOut"}}, {a + 0.6:.2f});')
    if dive: A(f'tl.to("#{i}p", {{scale: 5, opacity: 0, duration: 0.5, ease: "power3.in"}}, {b - 0.5:.2f});')
    else: A(f'tl.to("#{i}p", {{y: 900, duration: 0.4, ease: "power2.in"}}, {b - 0.4:.2f});')
    return i

# Paper Cutout
def paper(a, b, items, title):
    i = nid('pp'); ps = []
    for k, (t, txt, emoji) in enumerate(items):
        x = 140 + (k % 3) * 560; y = 230 + (k // 3) * 300; rot = [-5, 4, -2, 6, -4][k % 5]
        ps.append(f'<div class="cut" id="{i}c{k}" style="left:{x}px; top:{y}px; transform: rotate({rot}deg)"><div class="tape"></div><div class="ce">{emoji}</div><div class="ct">{txt}</div></div>')
        A(f'tl.fromTo("#{i}c{k}", {{scale: 0, rotation: {rot - 20}}}, {{scale: 1, rotation: {rot}, duration: 0.35, ease: "back.out(2.2)"}}, {t:.2f});')
    clip(a, b, f'<div class="paperbg"></div><div class="ptitle" id="{i}t">{title}</div>' + ''.join(ps), 'ppw', i=i)
    A(f'tl.fromTo("#{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.3}}, {a:.2f});'); A(f'tl.fromTo("#{i}t", {{y: -120}}, {{y: 0, duration: 0.4, ease: "back.out(1.5)"}}, {a:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')

# Growth Curve (balance chart with a suspicious spike)
def growth(a, b, spike_t, good_t):
    i = nid('gc')
    pts = [(200 + k * 120, 760 - k * 14) for k in range(9)]
    flat = 'M' + ' L'.join(f'{x},{y}' for x, y in pts)
    spike = f'M{pts[-1][0]},{pts[-1][1]} L{pts[-1][0] + 60},{pts[-1][1]} L{pts[-1][0] + 80},250 L{pts[-1][0] + 200},250'
    good = 'M' + ' L'.join(f'{200 + k * 120},{760 - k * 50}' for k in range(12))
    svg = f'''<svg viewBox="0 0 1920 1080" class="full"><rect width="1920" height="1080" fill="#0f1d2b"/>
      <g stroke="#23405a" stroke-width="2">{"".join(f'<line x1="160" y1="{y}" x2="1760" y2="{y}"/>' for y in range(200, 820, 100))}</g>
      <text x="160" y="150" fill="#ffffff" font-size="56" font-family="Baloo Da 2" font-weight="800">ব্যাংক ব্যালান্স 📈</text>
      <path id="{i}f" d="{flat}" stroke="#7fc8ff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path id="{i}s" d="{spike}" stroke="#ff4a3a" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g id="{i}w"><rect x="1240" y="170" width="560" height="140" rx="24" fill="#ff4a3a"/><text x="1520" y="230" fill="#fff" font-size="46" font-family="Baloo Da 2" font-weight="800" text-anchor="middle">⚠️ হঠাৎ বড় জমা</text><text x="1520" y="285" fill="#fff" font-size="38" font-family="Hind Siliguri" text-anchor="middle">= সন্দেহজনক!</text></g>
      <path id="{i}g" d="{good}" stroke="#4ade80" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g id="{i}gl"><rect x="200" y="200" width="560" height="110" rx="24" fill="#1f8a4a"/><text x="480" y="270" fill="#fff" font-size="46" font-family="Baloo Da 2" font-weight="800" text-anchor="middle">✅ নিয়মিত লেনদেন</text></g></svg>'''
    clip(a, b, svg, 'gcw', i=i)
    L1 = 1200; L2 = 900; L3 = 1600
    A(f'tl.fromTo("#{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.4}}, {a:.2f});')
    A(f'tl.fromTo("#{i}f", {{strokeDasharray: {L1}, strokeDashoffset: {L1}}}, {{strokeDashoffset: 0, duration: 3.5, ease: "none"}}, {a + 0.3:.2f});')
    A(f'tl.fromTo("#{i}s", {{strokeDasharray: {L2}, strokeDashoffset: {L2}}}, {{strokeDashoffset: 0, duration: 0.5, ease: "power4.out"}}, {spike_t:.2f});')
    A(f'tl.fromTo("#{i}w", {{scale: 0, transformOrigin: "1520px 240px"}}, {{scale: 1, duration: 0.3, ease: "back.out(2)"}}, {spike_t + 0.4:.2f});')
    A(f'tl.to(["#{i}f", "#{i}s", "#{i}w"], {{opacity: 0.18, duration: 0.3}}, {good_t:.2f});')
    A(f'tl.fromTo("#{i}g", {{strokeDasharray: {L3}, strokeDashoffset: {L3}}}, {{strokeDashoffset: 0, duration: 1.6, ease: "power2.out"}}, {good_t:.2f});')
    A(f'tl.fromTo("#{i}gl", {{opacity: 0, y: 30}}, {{opacity: 1, y: 0, duration: 0.3}}, {good_t + 0.5:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')

# B-roll Overlay (picture in picture)
def pip(a, b, c, label):
    i = nid('pi'); clip(a, b, f'<div class="pipl" id="{i}f">{label}</div>', 'pipw', i=i)
    A(f'tl.fromTo("#{i}f", {{x: -900}}, {{x: 0, duration: 0.5, ease: "back.out(1.4)"}}, {a:.2f});')
    A(f'tl.to("#{i}f", {{x: -900, duration: 0.35, ease: "power2.in"}}, {b - 0.37:.2f});')

def portal_ring(t):
    i = nid('pr'); clip(t, t + 1.0, f'<div class="ring" id="{i}r"></div>', 'prw', i=i)
    A(f'tl.fromTo("#{i}r", {{scale: 0.08, opacity: 1}}, {{scale: 1.6, opacity: 0, duration: 0.95, ease: "power2.in"}}, {t:.2f});')

# ================= timeline =================
card(0.3, 2.1, 'বিদেশ যাওয়ার স্বপ্ন? ✈️', '', 'center', 'big')
slam(2.2, 3.45, 'কিন্তু জানেন কি…')
headline_stack(3.44, 12.4, [(3.5, 'এয়ারপোর্ট থেকে ফেরত', 'কাগজপত্রের একটা ভুলে'), (8.73, 'ভিসা রিজেক্ট', 'আবেদন বাতিল'), (10.24, 'লাখ লাখ টাকা নষ্ট', 'ফেরত আসে না')])
frame_break(12.47, 'fb1')
magazine(12.47, 21.0, [(16.7, 'পাসপোর্ট'), (17.6, 'ভিসা'), (18.6, 'ব্যাংক স্টেটমেন্ট'), (19.7, 'মেডিকেল')])
card(21.3, 27.2, '৩টা ভুল ⚠️', 'যেগুলো অনেকেই করে', 'center', 'big')
card(23.4, 27.2, '“৯০%” কোনো জরিপের হিসাব নয়', 'কথার কথা হিসেবে বলা', 'tr', 'fix')
card(28.0, 30.2, 'স্বাগতম @aminshub', 'আমি আমিন', 'leftlow', 'info')
pip(30.5, 35.1, 'airport_walkway', 'আজকের বিষয়: সম্পূর্ণ চেকলিস্ট')
orbit(35.3, 41.5, 'সবার জন্য', [(35.6, '🎓 স্টুডেন্ট ভিসা'), (37.3, '💼 ওয়ার্ক ভিসা'), (39.2, '🧳 ভিজিট ভিসা')])
checklist(41.74, 45.6, 0); flash(41.74)
slam(46.2, 49.0, 'মেয়াদ: কমপক্ষে ৬ মাস!')
card(50.8, 55.4, '৩–৪ মাস মেয়াদ বাকি?', '→ ভিসা রিজেক্টের ঝুঁকি ❌', 'left', 'bad')
card(55.7, 59.6, '✅ আগে পাসপোর্ট চেক করুন', 'মেয়াদ কম হলে আগেই রিনিউ', 'left', 'good')
phone(59.8, 63.4, '<div class="app"><div class="apph">ই-পাসপোর্ট</div><div class="appu">epassport.gov.bd</div><div class="fld">নাম</div><div class="fld">জন্ম তারিখ</div><div class="fld">এনআইডি নম্বর</div><div class="btn">অনলাইন আবেদন</div><div class="appn">অফিশিয়াল সাইট থেকেই আবেদন করুন</div></div>')
checklist(63.35, 67.0, 1); flash(63.35)
card(65.3, 68.9, 'ভিসা = সেই দেশের অনুমতি', '', 'right', 'info')
glass(69.1, 90.5, [(71.05, '🎓 স্টুডেন্ট ভিসা', 'ভর্তির অফার লেটার'), (72.4, '💼 ওয়ার্ক ভিসা', 'চাকরির অফার লেটার · BMET ক্লিয়ারেন্স'), (73.7, '🧳 ভিজিট / টুরিস্ট', 'ইনভাইটেশন লেটার বা হোটেল বুকিং')], [(0, 74.9), (1, 81.15), (2, 86.85)])
portal_ring(92.0)
card(92.1, 94.6, 'ভিসা ছাড়া প্লেনে ওঠা যায় না ✈️', '', 'left', 'big')
card(92.6, 97.6, 'ভিসা-ফ্রি বা অন-অ্যারাইভাল দেশ ছাড়া', 'গন্তব্য দেশের নিয়ম আগে দেখে নিন', 'tr', 'fix')
card(94.8, 97.6, '১️⃣ ভিসা কনফার্ম → ২️⃣ তারপর টিকিট', '', 'left', 'good')
chat(97.9, 103.0, [(98.9, 'l', 'অফিসার', 'কেন যাচ্ছেন?'), (99.8, 'r', 'আপনি', 'ইয়ে… মানে…'), (100.6, 'l', 'অফিসার', 'খরচ কে দেবে?'), (101.4, 'l', 'অফিসার', 'পড়া শেষে কী করবেন?')], (101.9, '❌ রিজেক্ট'), 'ভিসা ইন্টারভিউ')
card(103.1, 105.5, '✅ ইন্টারভিউয়ের আগে প্রস্তুতি নিন', '', 'left', 'good')
checklist(105.76, 108.7, 2); flash(105.76)
paper(108.8, 115.7, [(108.9, 'জন্ম নিবন্ধন', '📄'), (109.9, 'এনআইডি', '🪪'), (110.8, 'শিক্ষাগত সার্টিফিকেট', '🎓'), (112.2, 'মার্কশিট', '📑'), (113.4, 'অরিজিনাল + ফটোকপি', '🗂️')], 'সব ডকুমেন্ট ঠিকঠাক')
phone(115.9, 121.8, '<div class="app"><div class="apph">📁 স্ক্যান কপি</div><div class="file">📄 passport.pdf</div><div class="file">📄 nid.pdf</div><div class="file">📄 certificates.pdf</div><div class="file">📄 marksheet.pdf</div><div class="btn">✉️ ইমেইলে সেভ ✓</div></div>', dive=False)
checklist(122.01, 125.4, 3); flash(122.01)
card(125.6, 130.2, 'মধ্যপ্রাচ্যে ওয়ার্ক ভিসা: মেডিকেল টেস্ট বাধ্যতামূলক', '', 'left', 'info')
card(126.2, 130.2, 'ইউরোপে দেশ ও ভিসাভেদে নিয়ম আলাদা', 'যে দেশে যাবেন, তার অফিশিয়াল তালিকা দেখুন', 'tr', 'fix')
card(130.6, 134.0, '👮 পুলিশ ক্লিয়ারেন্স', 'আপনার নামে ক্রিমিনাল রেকর্ড নেই — তার প্রমাণ', 'left', 'info')
card(134.4, 137.3, '⏳ সময় লাগে — আগেই আবেদন করুন', '', 'left', 'good')
checklist(137.55, 138.75, 4); flash(137.55)
slam(138.85, 141.6, 'সবচেয়ে গুরুত্বপূর্ণ ⭐')
card(142.6, 147.3, 'ব্যাংক স্টেটমেন্ট = প্রমাণ', 'বিদেশে খরচ চালাতে পারবেন', 'left', 'info')
card(149.3, 152.4, '🎓 স্টুডেন্ট: টিউশন ফি + থাকার খরচ', 'ব্যাংকে দেখাতে হয়', 'left', 'info')
card(152.8, 157.8, '🧳 ভিজিট: যথেষ্ট টাকা আছে কিনা', 'এম্বাসি দেখতে চায়', 'left', 'info')
growth(158.2, 173.0, 163.1, 167.5)
card(169.9, 172.9, 'স্পন্সর থাকলে তার কাগজপত্রও ঠিক রাখুন', '', 'lowc', 'info')
slam(175.1, 177.6, 'টাকার উৎস কী? 🔍')
glass(177.8, 182.8, [(177.9, '💼 বেতন', 'সেলারি স্লিপ'), (178.5, '🏪 ব্যবসা', 'ট্রেড লাইসেন্স'), (179.1, '🏠 সম্পত্তি', 'বিক্রির দলিল')], [])
card(181.2, 182.8, '✅ উৎস পরিষ্কার থাকতে হবে', '', 'lowc', 'good')
checklist(182.94, 186.8, 5); flash(182.94)
card(187.5, 192.9, '১️⃣ ভিসা কনফার্ম → ২️⃣ টিকিট', 'আগে টিকিট কাটলে টাকা নষ্টের ঝুঁকি', 'left', 'good')
slam(196.2, 200.4, 'হাসপাতালের বিল: লাখ টাকা+ 🏥', '#ff8a7a')
card(201.0, 203.3, '🛡️ ট্রাভেল ইন্স্যুরেন্স = নিশ্চিন্ত', '', 'left', 'good')
checklist(203.56, 207.2, 6); flash(203.56)
glass(207.5, 211.6, [(207.62, '🏨 হোটেল', ''), (208.3, '🛏️ হোস্টেল', ''), (209.1, '🏠 আত্মীয়ের বাসা', '')], [])
card(210.5, 211.6, '✅ ঠিকানার প্রমাণ রাখুন', '', 'lowc', 'good')
card(211.9, 217.0, '💵 হাতে কিছু ডলার', 'প্রথম কয়েকদিনের খাবার ও যাতায়াত', 'left', 'info')
slam(217.4, 220.2, '৩টা বড় ভুল ❌', '#ff8a7a', left=True)
card(220.6, 223.6, 'ভুল ১: দালালকে অগ্রিম টাকা', '', 'left', 'bad')
chat(223.7, 228.5, [(223.9, 'l', 'দালাল', 'ভিসা গ্যারান্টি দেবো! 😎'), (225.0, 'l', 'দালাল', 'আগে টাকা দিন, কাজ হয়ে যাবে'), (225.9, 'r', 'আপনি', 'সত্যি তো?')], (226.8, '⚠️ প্রতারণা'))
card(228.7, 231.5, '🏛️ ভিসা দেয় শুধু এম্বাসি', 'কোনো দালাল না', 'left', 'good')
frame_break(231.79, 'fb2')
card(232.0, 234.4, 'ভুল ২: ভুয়া কাগজপত্র', '', 'left', 'bad')
card(234.6, 238.5, 'ধরা পড়লে আজীবন নিষেধাজ্ঞাও হতে পারে', 'দেশভেদে নিয়ম ভিন্ন', 'left', 'bad')
card(238.8, 241.5, 'ভুল ৩: সব শেষ মুহূর্তে', '', 'left', 'bad')
i = nid('tl'); clip(241.8, 246.0, ''.join(f'<div class="step" id="{i}s{k}">{t}</div>' + ('<div class="arrow">→</div>' if k < 3 else '') for k, t in enumerate(['পাসপোর্ট', 'মেডিকেল', 'পুলিশ ক্লিয়ারেন্স', 'ভিসা'])), 'stepw', i=i)
for k in range(4): A(f'tl.fromTo("#{i}s{k}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)"}}, {241.9 + k * 0.6:.2f});')
slam(246.1, 249.3, 'অন্তত ৩–৪ মাস আগে শুরু করুন ⏳')
checklist(250.6, 253.3, 0, recap=True)
card(253.5, 255.2, '📌 ভিডিওটা সেভ করুন', '', 'leftlow', 'info'); card(255.3, 258.2, '↗️ বন্ধুকে শেয়ার করুন', '', 'leftlow', 'info')
chat(258.3, 265.6, [(258.8, 'l', 'আমিন', 'আপনি কোন দেশে যেতে চান?'), (261.2, 'l', 'আপনি', 'যুক্তরাজ্য / কানাডা / মালয়েশিয়া … কমেন্টে লিখুন'), (262.4, 'l', 'আমিন', 'কোন দেশের ভিসা ভিডিও চান?')], None)
card(265.9, 274.2, '👍 লাইক · 🔔 সাবস্ক্রাইব', '@aminshub', 'leftlow', 'big')

overlay = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; }}
    @font-face {{ font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; font-family: "Hind Siliguri", sans-serif; }}
    #logo {{ position: absolute; left: 44px; top: 36px; width: 112px; height: 112px; z-index: 40; border-radius: 50%; box-shadow: 0 0 0 5px #ffffff, 0 6px 18px rgba(0,0,0,.35); }}
    .full {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
    .card {{ position: absolute; z-index: 8; }}
    .card .in {{ background: rgba(10,22,20,.8); border-left: 10px solid #e6c34a; border-radius: 18px; padding: 22px 34px; color: #fff; box-shadow: 0 12px 40px rgba(0,0,0,.35); }}
    .card .t {{ font-family: "Baloo Da 2", sans-serif; font-weight: 800; font-size: 56px; line-height: 1.2; }}
    .card .s {{ font-size: 34px; color: #f3e7a6; margin-top: 6px; }}
    .card.left {{ left: 200px; top: 200px; max-width: 1150px; }} .card.right {{ right: 90px; top: 220px; max-width: 900px; }}
    .card.leftlow {{ left: 120px; top: 460px; max-width: 1000px; }} .card.lowc {{ left: 50%; top: 600px; transform: translateX(-50%); white-space: nowrap; }}
    .card.center {{ left: 50%; top: 300px; transform: translateX(-50%); text-align: center; white-space: nowrap; }}
    .card.tr {{ right: 60px; top: 40px; max-width: 760px; }}
    .card.big .t {{ font-size: 84px; }}
    .card.bad .in {{ border-left-color: #ff4a3a; background: rgba(60,8,8,.82); }} .card.good .in {{ border-left-color: #4ade80; background: rgba(8,42,24,.82); }}
    .card.fix .in {{ background: rgba(255,250,236,.96); border-left-color: #e0a020; color: #4a3410; }} .card.fix .t {{ font-size: 40px; }} .card.fix .s {{ color: #6a5a3a; font-size: 28px; }}
    .tag {{ display: inline-block; background: #e0a020; color: #fff; font-size: 28px; padding: 2px 14px; border-radius: 14px; margin-bottom: 8px; }}
    .slamw {{ position: absolute; inset: 0; z-index: 9; display: flex; align-items: flex-start; justify-content: center; padding-top: 230px; }}
    .slamw.sleft {{ justify-content: flex-start; padding-left: 110px; }}
    .slam {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 110px; -webkit-text-stroke: 8px #111; paint-order: stroke fill; text-shadow: 0 10px 30px rgba(0,0,0,.6); white-space: nowrap; }}
    .flash {{ position: absolute; inset: 0; z-index: 30; }}
    .ck {{ position: absolute; left: 60px; top: 165px; z-index: 12; }}
    .ckin {{ width: 620px; background: rgba(255,250,240,.96); border-radius: 26px; padding: 20px 26px; box-shadow: 0 20px 60px rgba(0,0,0,.4); }}
    .ckh {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 36px; line-height: 1.2; color: #2f5a43; margin-bottom: 6px; }}
    .row {{ font-family: "Baloo Da 2"; font-weight: 700; font-size: 30px; line-height: 1.25; color: #3a3a3a; padding: 3px 10px; border-radius: 12px; margin: 2px 0; display: flex; align-items: center; gap: 16px; }}
    .row .box {{ width: 40px; height: 40px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; background: #e8e2d4; font-size: 30px; }}
    .row.done {{ color: #6a7a6a; }} .row.done .box {{ background: #4ade80; color: #0a3a1a; }}
    .row.cur {{ background: #2f5a43; color: #fff; font-size: 34px; }} .row.cur .box {{ background: #ffd24a; color: #2f2a20; }}
    .row.todo {{ opacity: .55; }}
    .hsw {{ position: absolute; inset: 0; z-index: 9; }}
    .hl {{ position: absolute; left: 520px; width: 880px; background: #fbf7ee; border-radius: 10px; padding: 20px 34px; box-shadow: 0 16px 50px rgba(0,0,0,.45); border-top: 10px solid #c0392b; }}
    .hlk {{ font-size: 28px; color: #c0392b; letter-spacing: 2px; }} .hlt {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 60px; color: #1a1a1a; line-height: 1.1; }} .hls {{ font-size: 30px; color: #555; }}
    .stamp {{ position: absolute; right: 30px; top: 30px; font-size: 80px; }}
    .fbw {{ position: absolute; inset: 0; z-index: 35; }} .shard {{ position: absolute; inset: 0; background-size: 1920px 1080px; }} .cracks {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
    .mgw {{ position: absolute; inset: 0; z-index: 9; display: flex; justify-content: center; align-items: flex-start; padding-top: 34px; }}
    .mgin {{ position: relative; width: 700px; height: 800px; border: 14px solid #fff; background: linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.05) 40%, rgba(0,0,0,.55)); box-shadow: 0 30px 80px rgba(0,0,0,.5); padding: 30px 40px; color: #fff; }}
    .mast {{ font-family: Georgia, serif; font-weight: 900; font-size: 100px; letter-spacing: -3px; color: #ffd24a; line-height: 1; text-shadow: 0 6px 20px rgba(0,0,0,.5); }}
    .issue {{ font-size: 28px; color: #fff; margin-top: 4px; }} .mgt {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 68px; line-height: 1.05; margin-top: 230px; text-shadow: 0 6px 24px rgba(0,0,0,.7); }}
    .mls {{ position: absolute; right: 30px; top: 230px; text-align: right; }} .ml {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 40px; background: #c0392b; padding: 2px 18px; margin: 8px 0; border-radius: 6px; display: inline-block; }}
    .bar {{ position: absolute; left: 40px; bottom: 26px; background: #fff; color: #000; font-family: monospace; font-size: 34px; padding: 4px 10px; }}
    .obw {{ position: absolute; inset: 0; z-index: 9; }} .orbc {{ position: absolute; left: 560px; top: 380px; width: 0; height: 0; }}
    .globe {{ position: absolute; left: -110px; top: -120px; font-size: 200px; line-height: 1; }} .orbt {{ position: absolute; left: -150px; top: 110px; width: 300px; text-align: center; font-family: "Baloo Da 2"; font-weight: 800; font-size: 44px; color: #fff; -webkit-text-stroke: 6px #111; paint-order: stroke fill; }}
    .orb {{ position: absolute; left: -170px; top: -40px; width: 340px; text-align: center; font-family: "Baloo Da 2"; font-weight: 800; font-size: 46px; color: #fff; background: rgba(20,60,110,.85); border: 3px solid rgba(255,255,255,.7); border-radius: 40px; padding: 8px 10px; }}
    .gla {{ position: absolute; inset: 0; z-index: 9; }} .glw {{ position: absolute; left: 0; right: 0; top: 190px; display: flex; justify-content: center; gap: 40px; }}
    .gc {{ width: 520px; padding: 28px 30px; border-radius: 32px; background: rgba(12,22,34,.42); border: 2px solid rgba(255,255,255,.55); backdrop-filter: blur(22px) saturate(1.5); box-shadow: 0 10px 40px rgba(0,0,0,.25); color: #fff; text-align: center; }}
    .gt {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 52px; text-shadow: 0 3px 10px rgba(0,0,0,.5); }} .gs {{ font-size: 32px; color: #fff4c0; overflow: hidden; text-shadow: 0 2px 8px rgba(0,0,0,.6); }}
    .chw {{ position: absolute; inset: 0; z-index: 10; }} .chdim {{ position: absolute; inset: 0; background: rgba(8,12,20,.6); }}
    .chtitle {{ position: absolute; left: 0; right: 0; top: 50px; text-align: center; font-family: "Baloo Da 2"; font-weight: 800; font-size: 60px; color: #ffd24a; }}
    .bub {{ position: absolute; max-width: 900px; font-family: "Baloo Da 2"; font-weight: 700; font-size: 50px; padding: 18px 30px; border-radius: 34px; box-shadow: 0 8px 24px rgba(0,0,0,.35); }}
    .bub.l {{ left: 260px; background: #ffffff; color: #111; border-bottom-left-radius: 6px; }} .bub.r {{ right: 260px; background: #2f8af5; color: #fff; border-bottom-right-radius: 6px; }}
    .who {{ display: block; font-size: 28px; opacity: .65; font-family: "Hind Siliguri"; }}
    .bigstamp {{ position: absolute; left: 50%; top: 380px; transform: translateX(-50%); font-family: "Baloo Da 2"; font-weight: 800; font-size: 130px; color: #ff3a2a; border: 12px solid #ff3a2a; border-radius: 24px; padding: 0 40px; background: rgba(255,255,255,.88); }}
    .phw {{ position: absolute; inset: 0; z-index: 10; display: flex; justify-content: center; align-items: flex-start; padding-top: 40px; }}
    .phone {{ position: relative; width: 370px; height: 720px; border-radius: 64px; background: #111; padding: 22px; box-shadow: 0 30px 80px rgba(0,0,0,.6), inset 0 0 0 4px #444; }}
    .notch {{ position: absolute; left: 50%; top: 22px; transform: translateX(-50%); width: 140px; height: 30px; background: #111; border-radius: 0 0 18px 18px; z-index: 2; }}
    .scr {{ width: 100%; height: 100%; border-radius: 46px; overflow: hidden; background: #f4f7fb; }}
    .app {{ padding: 50px 24px; }} .apph {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 44px; color: #0b5a3a; }} .appu {{ font-size: 28px; color: #2f6af5; margin-bottom: 26px; }}
    .fld {{ background: #fff; border: 2px solid #d8dee8; border-radius: 14px; padding: 14px 16px; font-size: 28px; color: #888; margin: 12px 0; }}
    .btn {{ margin-top: 24px; background: #0b8a4a; color: #fff; font-family: "Baloo Da 2"; font-weight: 800; font-size: 32px; text-align: center; border-radius: 18px; padding: 14px; }}
    .appn {{ margin-top: 18px; font-size: 28px; color: #666; text-align: center; }} .file {{ background: #fff; border-radius: 14px; padding: 16px; font-size: 28px; margin: 12px 0; box-shadow: 0 2px 8px rgba(0,0,0,.08); }}
    .ppw {{ position: absolute; inset: 0; z-index: 9; }}
    .paperbg {{ position: absolute; inset: 0; background: #e9dcc2; background-image: radial-gradient(rgba(120,90,50,.12) 1px, transparent 1.5px), radial-gradient(rgba(255,255,255,.4) 1px, transparent 1.5px); background-size: 7px 7px, 11px 11px; }}
    .ptitle {{ position: absolute; left: 0; right: 0; top: 60px; text-align: center; font-family: "Baloo Da 2"; font-weight: 800; font-size: 78px; color: #2f2a20; }}
    .cut {{ position: absolute; width: 460px; height: 250px; background: #fffdf6; border-radius: 6px; box-shadow: 0 0 0 10px #fff, 0 14px 30px rgba(0,0,0,.3); display: flex; flex-direction: column; align-items: center; justify-content: center; }}
    .tape {{ position: absolute; top: -26px; left: 50%; transform: translateX(-50%) rotate(-4deg); width: 160px; height: 44px; background: rgba(240,220,150,.85); }}
    .ce {{ font-size: 84px; line-height: 1; }} .ct {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 44px; color: #2f2a20; text-align: center; }}
    .gcw {{ position: absolute; inset: 0; z-index: 9; }}
    .pipw {{ position: absolute; inset: 0; z-index: 9; }}
    .pipl {{ position: absolute; left: 100px; top: 650px; width: 820px; background: rgba(0,0,0,.72); color: #fff; font-family: "Baloo Da 2"; font-weight: 800; font-size: 38px; padding: 8px 22px; border-radius: 0 0 14px 14px; }}
    .prw {{ position: absolute; inset: 0; z-index: 9; display: flex; align-items: center; justify-content: center; }} .ring {{ width: 1500px; height: 1500px; border-radius: 50%; border: 30px solid rgba(255,255,255,.85); }}
    .stepw {{ position: absolute; left: 0; right: 0; top: 240px; z-index: 9; display: flex; justify-content: center; align-items: center; gap: 20px; }}
    .step {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 46px; color: #fff; background: rgba(20,60,110,.88); padding: 16px 30px; border-radius: 20px; }} .arrow {{ font-size: 60px; color: #ffd24a; font-weight: 800; }}
  </style>
  <div id="root" data-composition-id="overlay" data-width="1920" data-height="1080">
    <img id="logo" src="assets/logo_round.png" alt="logo" />
    {chr(10).join('    ' + e for e in els).strip()}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + t for t in tl).strip()}
    window.__timelines["overlay"] = tl;
  </script>
</template>
'''
open(ROOT + r"\compositions\overlay.html", 'w', encoding='utf-8').write(overlay)

# ---------- captions (single line, 3-6 words per group) ----------
def syl(w):
    vs = len(re.findall(r"[\u0985-\u0994\u09be-\u09cc]", w)); cons = len(re.findall(r"[\u0995-\u09b9\u09ce\u09dc\u09dd\u09df]", w)); signs = len(re.findall(r"[\u09be-\u09cc]", w)); has = w.count("\u09cd")
    return max(1, vs + (max(0, cons - has - signs) + 1) // 2) + len(re.findall(r"[A-Za-z0-9০-৯]", w)) // 3
pieces = json.load(open(SRC + r"\work\pieces.json", encoding='utf-8'))
groups = []
for a, b, text in pieces:
    ws = text.split(); sy = [syl(w) for w in ws]; T = sum(sy); chunks = []; cur = []
    for w, s in zip(ws, sy):
        cur.append((w, s))
        if len(cur) >= 6 or (w.endswith((',', '।', '?', '!')) and len(cur) >= 3): chunks.append(cur); cur = []
    if cur:
        if chunks and len(cur) <= 1 and len(chunks[-1]) <= 5: chunks[-1] += cur
        else: chunks.append(cur)
    t = a
    for ch in chunks:
        d = (b - a) * sum(s for _, s in ch) / T; groups.append((t, t + d, [w for w, _ in ch])); t += d
cels, ctl = [], []
for i, (s, e, ws) in enumerate(groups):
    e2 = min(e + 0.15, groups[i + 1][0] - 0.02) if i + 1 < len(groups) else min(e + 0.3, DUR)
    vis = sum(len(re.sub(r"[া-্ঁ-ঃ়]", "", w)) for w in ws) + len(ws) - 1
    fs = max(46, min(66, int(1600 / (vis * 0.62))))
    words = ' '.join(f'<span class="{"num" if re.search(r"[0-9০-৯%$৳]", w) else "w"}">{html.escape(w)}</span>' for w in ws)
    cels.append(f'<div id="k{i}" class="clip cap" data-start="{s:.3f}" data-duration="{max(0.2, e2 - s):.3f}"><div class="ci" id="k{i}i" style="font-size:{fs}px">{words}</div></div>')
    ctl.append(f'tl.fromTo("#k{i}i", {{opacity: 0, y: 12}}, {{opacity: 1, y: 0, duration: 0.14, ease: "power2.out"}}, {s:.3f});')
    ctl.append(f'tl.to("#k{i}i", {{opacity: 0, duration: 0.1, ease: "power2.in"}}, {max(s + 0.15, e2 - 0.1):.3f});')
    ctl.append(f'tl.set("#k{i}i", {{opacity: 0, visibility: "hidden"}}, {e2:.3f});')
caps = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; }}
    @font-face {{ font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; }}
    .cap {{ position: absolute; left: 0; width: 100%; bottom: 92px; text-align: center; overflow: visible; }}
    .ci {{ display: inline-block; white-space: nowrap; font-family: "Baloo Da 2", sans-serif; font-weight: 800; line-height: 1.25; color: #ffffff; -webkit-text-stroke: 5px #000; paint-order: stroke fill; text-shadow: 0 4px 0 #000, 0 0 14px rgba(0,0,0,.8); }}
    .ci .num {{ color: #ffd24a; }}
    .l1 {{ font-family: "Hind Siliguri", sans-serif; font-weight: 600; font-size: 62px; line-height: 1.25; color: #ffffff; text-shadow: 0 3px 0 #000, 0 0 12px rgba(0,0,0,.85); -webkit-text-stroke: 3px #000; paint-order: stroke fill; }}
    .l2 {{ font-family: "Baloo Da 2", sans-serif; font-weight: 800; font-size: 68px; line-height: 1.2; color: #f3ea9a; margin-left: 160px; text-shadow: 0 4px 0 #000, 0 0 12px rgba(0,0,0,.85); -webkit-text-stroke: 4px #000; paint-order: stroke fill; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080">
    {chr(10).join('    ' + c for c in cels).strip()}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + t for t in ctl).strip()}
    window.__timelines["captions"] = tl;
  </script>
</template>
'''
open(ROOT + r"\compositions\captions.html", 'w', encoding='utf-8').write(caps)
missing = sorted(set(c for p in PLAN if p[0] != 'HOST' for c in p[2]) - CLIPS)
print('videos', len(vids), 'overlay els', len(els), 'caption groups', len(groups), 'missing', missing)
