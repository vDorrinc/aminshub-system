# Footage Explainer build for "২০২৭ সালে ওয়ার্ক পারমিটে যাওয়া যায় যে ৫টি দেশ" (1920x1080, HyperFrames). Thu 24 Dec 2026.
# Timings come from the ElevenLabs alignment (work/words.json, built from voice/sN.json). Run: python build.py
import json, os, re, html, shutil, subprocess, math
W = r"C:\Meftahul Amin\shorts\work-permit-5"
ROOT = W + r"\hf"
for d in ('compositions', 'assets', 'assets/clips', 'assets/fonts'): os.makedirs(os.path.join(ROOT, d), exist_ok=True)
J = json.load(open(W + r"\work\words.json", encoding='utf-8'))
WORDS = J['words']; DUR = 397.6
VC = r"C:\Meftahul Amin\shorts\visa-check\clips"; EU = r"C:\Meftahul Amin\shorts\europe-permit\clips"
REUSE_VC = ['airport_busy', 'departure_board', 'plane_takeoff', 'dhaka_aerial', 'dhaka_street', 'cash_hand', 'cash_count', 'phone_hands', 'phone_typing', 'laptop_typing',
            'docs_working', 'signing_docs', 'worried_head', 'man_head_shake', 'window_clouds', 'passport_hand', 'checkin_queue', 'riyadh_drive', 'riyadh_tower']
REUSE_EU = ['rome_street', 'naples_aerial', 'vatican_crowd', 'eu_flag', 'contract_pen', 'signing_contract', 'office_night', 'factory_machine']
srcs = [(W + r"\clips", f) for f in os.listdir(W + r"\clips")] + [(VC, c + '.mp4') for c in REUSE_VC] + [(EU, c + '.mp4') for c in REUSE_EU]
for d_, f in srcs:
    dst = os.path.join(ROOT, 'assets', 'clips', f)
    if not os.path.exists(dst): shutil.copy(os.path.join(d_, f), dst)
A_ = r"C:\Meftahul Amin\shorts\agency-check\hf\assets"
for f in ('logo_round.png',): shutil.copy(os.path.join(A_, f), os.path.join(ROOT, 'assets', f))
for f in ('host_calm.png', 'host_talk.png'): shutil.copy(os.path.join(r"C:\Meftahul Amin\shorts\host-character\dhaka-host", f), os.path.join(ROOT, 'assets', f))
for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(A_, 'fonts', f), os.path.join(ROOT, 'assets', 'fonts', f))
CLIPS = set(f[:-4] for f in os.listdir(os.path.join(ROOT, 'assets', 'clips')) if f.endswith('.mp4'))
CDUR = {c: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(ROOT, 'assets', 'clips', c + '.mp4')], capture_output=True, text=True).stdout) for c in CLIPS}
FALLBACK = ['phone_hands', 'docs_working', 'airport_busy', 'laptop_typing']

# ---------- picture plan: (start, end, [clips], opts)  opts: zin, snap=[t] ----------
PLAN = [
 # 1 hook
 (0, 2.48, ['tv_news'], {}), (2.48, 6.5, ['tokyo_street'], {'zin': True}), (6.5, 9.1, ['phone_hands', 'tv_news'], {}),
 (9.1, 13.6, ['phone_typing', 'cash_hand'], {}), (13.6, 19.9, ['tokyo_traffic'], {'snap': [18.0]}), (19.9, 25.9, ['airport_busy', 'departure_board'], {'zin': True}),
 (25.9, 26.8, ['tokyo_street'], {}), (26.8, 27.3, ['seoul_street'], {}), (27.3, 27.8, ['riyadh_traffic'], {}), (27.8, 28.3, ['kl_petronas'], {}), (28.3, 29.8, ['rome_street'], {}),
 (29.8, 37.9, ['docs_working', 'man_head_shake'], {}),
 # 2 context
 (37.9, 41.2, ['dhaka_aerial'], {'zin': True}), (41.2, 48.7, ['airport_busy', 'checkin_queue'], {}), (48.7, 52.6, ['dhaka_street'], {}),
 (52.6, 56.6, ['departure_board', 'passport_hand'], {}), (56.6, 63.96, ['window_clouds', 'plane_takeoff'], {}),
 # 3 Japan
 (63.96, 70.2, ['tokyo_street', 'tokyo_traffic'], {'zin': True}), (70.2, 77.3, ['japan_factory', 'factory_machine'], {}), (77.3, 84.5, ['japan_factory', 'warehouse_forklift'], {}),
 (84.5, 92.8, ['signing_docs', 'contract_pen'], {}), (92.8, 106.0, ['chalkboard_hello', 'exam_class', 'chalkboard_hello'], {'zin': True}),
 (106.0, 115.6, ['tokyo_street', 'exam_class'], {'zin': True}), (115.6, 119.6, ['cash_hand'], {'snap': [118.52]}), (119.6, 129.86, ['tokyo_traffic', 'chalkboard_hello'], {}),
 # 4 Korea
 (129.86, 137.0, ['seoul_street'], {'zin': True}), (137.0, 145.1, ['seoul_market', 'docs_working'], {}), (145.1, 154.9, ['exam_class', 'laptop_typing'], {}),
 (154.9, 164.0, ['warehouse_forklift', 'factory_machine'], {}), (164.0, 173.0, ['seoul_market', 'seoul_street'], {'zin': True}),
 (173.0, 178.4, ['man_head_shake'], {'snap': [177.58]}), (178.4, 180.72, ['seoul_street'], {}),
 # 5 Saudi
 (180.72, 186.0, ['riyadh_traffic'], {'zin': True}), (186.0, 192.3, ['desert_workers', 'riyadh_drive'], {}), (192.3, 203.6, ['riyadh_drive', 'laptop_typing', 'riyadh_tower'], {}),
 (203.6, 211.8, ['tv_news'], {'zin': True}), (211.8, 216.4, ['docs_working', 'signing_docs'], {}), (216.4, 222.7, ['worried_head'], {'zin': True}),
 (222.7, 226.86, ['man_head_shake'], {'snap': [222.68]}),
 # 6 mid CTA
 (226.86, 237.72, ['phone_typing', 'phone_hands'], {'zin': True}),
 # 7 Malaysia
 (237.72, 243.5, ['kl_aerial'], {'zin': True}), (243.5, 248.3, ['cash_count'], {}), (248.3, 258.6, ['kl_petronas', 'palm_plantation'], {}),
 (258.6, 268.1, ['airport_busy', 'plane_takeoff'], {'zin': True}), (268.1, 273.2, ['signing_docs'], {}), (273.2, 282.3, ['kl_aerial', 'palm_plantation'], {}),
 (282.3, 286.9, ['passport_hand'], {}),
 # 8 Italy
 (286.9, 291.6, ['rome_street'], {'zin': True}), (291.6, 303.5, ['vatican_crowd', 'naples_aerial', 'eu_flag'], {}), (303.5, 311.9, ['contract_pen', 'signing_contract'], {}),
 (311.9, 315.2, ['office_night'], {'snap': [313.06]}), (315.2, 320.64, ['eu_flag'], {}),
 # 9 dalal rules
 (320.64, 326.4, ['man_head_shake'], {'zin': True}), (326.4, 334.5, ['laptop_typing', 'phone_typing'], {}), (334.5, 342.0, ['docs_working', 'signing_docs'], {}),
 (342.0, 348.4, ['phone_hands'], {}), (348.4, 352.8, ['passport_hand'], {}), (352.8, 361.2, ['airport_busy', 'checkin_queue'], {}), (361.2, 369.34, ['worried_head', 'cash_hand'], {'zin': True}),
 # 10 recap
 (369.34, 371.1, ['airport_busy'], {'zin': True}), (371.1, 376.38, ['tokyo_street'], {}), (376.38, 378.54, ['seoul_street'], {}), (378.54, 383.69, ['riyadh_traffic'], {}),
 (383.69, 387.18, ['kl_petronas'], {}), (387.18, 390.34, ['rome_street'], {}), (390.34, 395.26, ['phone_hands'], {}), (395.26, DUR, ['plane_takeoff'], {}),
]
vids, tweens = [], []
n = 0; used = {}; prev = None
def kb(vid, s, e, z0, z1): tweens.append(f'tl.fromTo("#{vid}", {{scale: {z0:.3f}}}, {{scale: {z1:.3f}, duration: {e - s:.3f}, ease: "none"}}, {s:.3f});')
for a, b, pool, o in PLAN:
    pool = [c for c in pool if c in CLIPS] or [FALLBACK[n % len(FALLBACK)]]
    k = max(1, round((b - a) / 4.4))
    while (b - a) / k > min(CDUR[c] for c in pool) - 0.3: k += 1
    step = (b - a) / k
    for i in range(k):
        s = a + i * step; e = s + step; c = pool[i % len(pool)]; lim = CDUR[c] - 0.2
        off = used.get(c, 0.0)
        if off + step > lim: off = 0.0
        used[c] = off + step if off + step < lim else 0.0
        n += 1; vid = f'v{n}'; z0, z1 = (1.0, 1.12) if n % 2 else (1.12, 1.0)
        vids.append(f'<video id="{vid}" class="clip broll" src="assets/clips/{c}.mp4" data-start="{s:.3f}" data-duration="{step:.3f}" data-media-start="{off:.2f}" data-track-index="0" muted playsinline></video>')
        t0 = s
        if i == 0 and o.get('zin'):
            tweens.append(f'tl.fromTo("#{vid}", {{scale: 1.7, filter: "blur(16px)"}}, {{scale: {z0:.3f}, filter: "blur(0px)", duration: 0.45, ease: "power3.out"}}, {s:.3f});'); t0 = s + 0.45
            if prev: tweens.append(f'tl.to("#{prev}", {{scale: 1.8, filter: "blur(12px)", duration: 0.3, ease: "power2.in"}}, {s - 0.3:.3f});')
        snaps = [t for t in o.get('snap', []) if s <= t < e]
        if snaps:
            t = snaps[0]; kb(vid, t0, t, z0, z0 + 0.02)
            tweens.append(f'tl.fromTo("#{vid}", {{scale: {z0 + 0.02:.3f}, filter: "blur(0px)"}}, {{keyframes: [{{scale: 1.42, filter: "blur(6px)", duration: 0.1, ease: "power4.out"}}, {{filter: "blur(0px)", duration: 0.12}}]}}, {t:.3f});')
            kb(vid, t + 0.25, e, 1.42, 1.48)
        else: kb(vid, t0, e, z0, z1)
        prev = vid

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
els, tl = [], []; uid = [0]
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
def slam(a, b, t, col='#E7C037'):
    i = nid('sl'); clip(a, b, f'<div class="slam" id="{i}i" style="color:{col}">{t}</div>', 'slamw', i=i)
    A(f'tl.fromTo("#{i}i", {{scale: 2.6, opacity: 0, filter: "blur(10px)"}}, {{scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power4.out"}}, {a:.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, scale: 0.9, duration: 0.2}}, {b - 0.22:.2f});')
def flash(t, col='rgba(255,255,255,.85)'):
    i = nid('fl'); clip(t - 0.05, t + 0.4, '', 'flash', f'background: radial-gradient(circle, {col} 0%, rgba(255,255,255,0) 70%);', i=i)
    A(f'tl.fromTo("#{i}", {{opacity: 1}}, {{opacity: 0, duration: 0.4}}, {t - 0.05:.2f});')
def stamp(a, b, t, col='#ff3a2a'):
    i = nid('st'); clip(a, b, f'<div class="bigstamp" id="{i}i" style="color:{col};border-color:{col}">{t}</div>', 'stw', i=i)
    A(f'tl.fromTo("#{i}i", {{scale: 3, opacity: 0, rotation: -20}}, {{scale: 1, opacity: 1, rotation: -10, duration: 0.22, ease: "power4.out"}}, {a:.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, duration: 0.2}}, {b - 0.22:.2f});')
def chapter(a, b, flag, name, sub):
    i = nid('cp'); clip(a, b, f'<div class="chap" id="{i}i"><div class="cflag">{flag}</div><div><div class="cname">{name}</div><div class="csub">{sub}</div></div></div>', 'chw2', i=i)
    A(f'tl.fromTo("#{i}i", {{x: -1400}}, {{x: 0, duration: 0.5, ease: "power4.out"}}, {a:.2f});')
    A(f'tl.to("#{i}i", {{x: 1400, duration: 0.4, ease: "power3.in"}}, {b - 0.42:.2f});')
def listpanel(a, b, title, items, kind='good', recap_at=None):
    # items: (t, text). Each row pops at t.
    i = nid('lp'); rows = ''.join(f'<div class="lrow" id="{i}r{k}"><span class="lnum">{"১২৩৪৫৬"[k]}</span>{t}</div>' for k, (_, t) in enumerate(items))
    clip(a, b, f'<div class="lpin {kind}" id="{i}i"><div class="lph">{title}</div>{rows}</div>', 'lpw', i=i)
    A(f'tl.fromTo("#{i}i", {{x: -700, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out"}}, {a:.2f});')
    for k, (t, _) in enumerate(items):
        A(f'tl.fromTo("#{i}r{k}", {{opacity: 0, x: -40, scale: 0.8}}, {{opacity: 1, x: 0, scale: 1.05, duration: 0.3, ease: "back.out(2.2)"}}, {t:.2f});')
        A(f'tl.to("#{i}r{k}", {{scale: 1, duration: 0.2}}, {t + 0.3:.2f});')
    A(f'tl.to("#{i}i", {{x: -700, opacity: 0, duration: 0.35, ease: "power2.in"}}, {b - 0.37:.2f});')
def glass(a, b, items, highlights):
    i = nid('gl'); cs = ''.join(f'<div class="gc" id="{i}g{k}"><div class="gt">{t}</div><div class="gs" id="{i}d{k}">{d}</div></div>' for k, (tt, t, d) in enumerate(items))
    clip(a, b, f'<div class="glw" id="{i}i">{cs}</div>', 'gla', i=i)
    for k, (tt, t, d) in enumerate(items): A(f'tl.fromTo("#{i}g{k}", {{y: 60, opacity: 0, scale: 0.9}}, {{y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)"}}, {tt:.2f});')
    for k, ht in highlights:
        A(f'tl.to("#{i}g{k}", {{scale: 1.08, borderColor: "rgba(231,192,55,.95)", boxShadow: "0 0 40px rgba(231,192,55,.55)", duration: 0.3}}, {ht:.2f});')
        nxt = [h for kk, h in highlights if h > ht]
        if nxt: A(f'tl.to("#{i}g{k}", {{scale: 1, borderColor: "rgba(255,255,255,.55)", boxShadow: "0 10px 40px rgba(0,0,0,.25)", duration: 0.3}}, {min(nxt):.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')
def chat(a, b, msgs, stamp_=None, title=''):
    i = nid('ch'); bs = []
    for k, (t, side, who, txt) in enumerate(msgs):
        bs.append(f'<div class="bub {side}" id="{i}m{k}" style="top:{170 + k * 160}px"><span class="who">{who}</span>{txt}</div>')
        A(f'tl.fromTo("#{i}m{k}", {{scale: 0.75, opacity: 0, transformOrigin: "{"0% 100%" if side == "l" else "100% 100%"}"}}, {{scale: 1, opacity: 1, duration: 0.14, ease: "power2.out"}}, {t:.2f});')
    st = ''
    if stamp_:
        st = f'<div class="bigstamp abs" id="{i}st">{stamp_[1]}</div>'; A(f'tl.fromTo("#{i}st", {{scale: 3, opacity: 0, rotation: -18}}, {{scale: 1, opacity: 1, rotation: -10, duration: 0.22, ease: "power4.out"}}, {stamp_[0]:.2f});')
    clip(a, b, f'<div class="chdim" id="{i}d"></div>{f"<div class=chtitle>{title}</div>" if title else ""}' + ''.join(bs) + st, 'chw', i=i)
    A(f'tl.fromTo("#{i}d", {{opacity: 0}}, {{opacity: 1, duration: 0.3}}, {a:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.25}}, {b - 0.25:.2f});')

def typed(i, text, t, dur=0.7):
    # each character is its own span, revealed in order between t and t+dur
    chars = list(text); spans = ''.join(f'<span class="ch" id="{i}c{k}">{html.escape(c)}</span>' for k, c in enumerate(chars))
    for k in range(len(chars)): A(f'tl.set("#{i}c{k}", {{opacity: 1}}, {t + dur * k / max(1, len(chars)):.2f});')
    return spans
def browser(a, b, url, title, fields, btn=None, result=None, badge=None, note=None):
    """Mock-up of an official portal. fields: (label, value, t_type). btn: (label, t). result: (t, title, rows). badge: (t, text)."""
    i = nid('br'); fh = []
    for k, (lab, val, t) in enumerate(fields):
        fid = f'{i}f{k}'
        fh.append(f'<div class="fl">{lab}</div><div class="fi" id="{fid}">{typed(fid, val, t) if val else ""}<span class="caret" id="{fid}k"></span></div>')
        A(f'tl.to("#{fid}", {{borderColor: "#2f6af5", boxShadow: "0 0 0 4px rgba(47,106,245,.18)", duration: 0.15}}, {t - 0.2:.2f});')
    bh = f'<div class="bbtn" id="{i}b">{btn[0]}</div>' if btn else ''
    if btn:
        A(f'tl.to("#{i}b", {{scale: 0.92, duration: 0.08, yoyo: true, repeat: 1}}, {btn[1]:.2f});')
        A(f'tl.fromTo("#{i}cur", {{x: 760, y: 560, opacity: 0}}, {{x: 330, y: {170 + 118 * len(fields):.0f}, opacity: 1, duration: 0.6, ease: "power2.inOut"}}, {btn[1] - 0.65:.2f});')
    rh = ''
    if result:
        rt, rtit, rows = result
        rh = f'<div class="res" id="{i}r"><div class="rh">✓ {rtit}</div>' + ''.join(f'<div class="rr"><span>{k_}</span><b>{v_}</b></div>' for k_, v_ in rows) + '<div class="sample">নমুনা তথ্য · আসল ব্যক্তি নয়</div></div>'
        A(f'tl.fromTo("#{i}r", {{y: 80, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.5)"}}, {rt:.2f});')
    bd = ''
    if badge:
        bd = f'<div class="badge" id="{i}bd">{badge[1]}</div>'
        A(f'tl.fromTo("#{i}bd", {{scale: 2.5, opacity: 0, rotation: 8}}, {{scale: 1, opacity: 1, rotation: 4, duration: 0.25, ease: "power4.out"}}, {badge[0]:.2f});')
    nt = f'<div class="bnote">{note}</div>' if note else ''
    clip(a, b, f'''<div class="bdim" id="{i}d"></div><div class="win" id="{i}w">
      <div class="wbar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
        <div class="url"><span class="lock">🔒</span>{url}</div></div>
      <div class="wbody"><div class="wtitle">{title}</div>{"".join(fh)}{bh}</div>{rh}{bd}
      <div class="cursor" id="{i}cur">➤</div></div>{nt}''', 'brw', i=i)
    A(f'tl.fromTo("#{i}d", {{opacity: 0}}, {{opacity: 1, duration: 0.3}}, {a:.2f});')
    A(f'tl.fromTo("#{i}w", {{y: 700, rotationX: 25, opacity: 0, transformPerspective: 1600}}, {{y: 0, rotationX: 0, opacity: 1, duration: 0.6, ease: "power3.out"}}, {a:.2f});')
    A(f'tl.to("#{i}w", {{scale: 1.6, opacity: 0, duration: 0.4, ease: "power3.in"}}, {b - 0.42:.2f});')
    A(f'tl.to("#{i}d", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')
def phone(a, b, screen):
    i = nid('ph'); clip(a, b, f'<div class="phone" id="{i}p"><div class="notch"></div><div class="scr">{screen}</div></div>', 'phw', i=i)
    A(f'tl.fromTo("#{i}p", {{y: 900, rotation: 8}}, {{y: 0, rotation: -4, duration: 0.6, ease: "power3.out"}}, {a:.2f});')
    A(f'tl.to("#{i}p", {{rotation: 0, duration: 1.2, ease: "sine.inOut"}}, {a + 0.6:.2f});')
    A(f'tl.to("#{i}p", {{y: 900, duration: 0.4, ease: "power2.in"}}, {b - 0.4:.2f});')
    return i
def host(a, b, side='right'):
    """Dhaka host, big, with mouth flapping on the word timings."""
    i = nid('ho'); clip(a, b, f'<div class="host {side}" id="{i}i"><img class="hc" src="assets/host_calm.png"><img class="ht" id="{i}t" src="assets/host_talk.png"></div>', 'how', i=i)
    A(f'tl.fromTo("#{i}i", {{y: 700}}, {{y: 0, duration: 0.5, ease: "back.out(1.3)"}}, {a:.2f});')
    A(f'tl.to("#{i}i", {{y: 700, duration: 0.4, ease: "power2.in"}}, {b - 0.42:.2f});')
    for s, e, w, _ in WORDS:
        if a + 0.4 <= s < b - 0.4:
            A(f'tl.set("#{i}t", {{opacity: 1}}, {s:.2f});'); A(f'tl.set("#{i}t", {{opacity: 0}}, {min(e, s + 0.22):.2f});')
import subprocess
def qstill(c):
    os.makedirs(ROOT + r"\assets\stills", exist_ok=True); out = ROOT + rf"\assets\stills\{c}.jpg"
    if not os.path.exists(out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '3', '-i', ROOT + rf"\assets\clips\{c}.mp4", '-frames:v', '1', '-vf', 'scale=960:-1', '-q:v', '3', out], check=True)
    return f'assets/stills/{c}.jpg'
def quad(a, b, items):
    # four city tiles with flag + name, popping one by one
    i = nid('qd'); ts = ''.join(f'<div class="qt" id="{i}q{k}"><img class="qv" src="{qstill(c)}"><div class="ql">{n_}</div></div>' for k, (t, c, f, n_) in enumerate(items))
    clip(a, b, f'<div class="qg">{ts}</div>', 'qw', i=i)
    for k, (t, *_r) in enumerate(items): A(f'tl.fromTo("#{i}q{k}", {{scale: 0, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.8)"}}, {t:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')
def match(a, b, rows, all_t):
    i = nid('mt'); rh = ''.join(f'<div class="mrow" id="{i}r{k}"><span class="mk">{k_}</span><span class="mv">{v_}</span><span class="mv">{v_}</span><span class="tick" id="{i}t{k}">✓</span></div>' for k, (t, k_, v_) in enumerate(rows))
    clip(a, b, f'<div class="mtin" id="{i}i"><div class="mhead"><span></span><span>🖥️ পোর্টালে</span><span>📄 আপনার কাগজে</span><span></span></div>{rh}<div class="mall" id="{i}a">সব এক = ✅ নিশ্চিন্ত</div></div>', 'mtw', i=i)
    A(f'tl.fromTo("#{i}i", {{y: 60, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out"}}, {a:.2f});')
    for k, (t, *_r) in enumerate(rows):
        A(f'tl.fromTo("#{i}r{k}", {{opacity: 0, x: -30}}, {{opacity: 1, x: 0, duration: 0.25}}, {t:.2f});')
        A(f'tl.fromTo("#{i}t{k}", {{scale: 3, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.2, ease: "power4.out"}}, {t + 0.25:.2f});')
    A(f'tl.fromTo("#{i}a", {{scale: 0.5, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)"}}, {all_t:.2f});')
    A(f'tl.to("#{i}i", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')
def steps(a, b, items):
    i = nid('sp'); clip(a, b, ''.join(('<div class="arrow" id="%sa%d">→</div>' % (i, k) if k else '') + f'<div class="step" id="{i}s{k}">{t}</div>' for k, (tt, t) in enumerate(items)), 'stepw', i=i)
    for k, (tt, t) in enumerate(items):
        if k: A(f'tl.fromTo("#{i}a{k}", {{opacity: 0}}, {{opacity: 1, duration: 0.2}}, {tt - 0.1:.2f});')
        A(f'tl.fromTo("#{i}s{k}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)"}}, {tt:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')

# ================= timeline =================
# 1 hook
card(0.2, 2.4, 'অক্টোবর ২০২৬', 'একটা খবর ছড়িয়ে পড়লো', 'left', 'big')
slam(3.6, 6.4, 'জাপান নেবে বছরে ১ লাখ?', '#ffffff')
card(6.56, 9.0, '📺 টিভি · 📱 ফেসবুক', 'সবখানে', 'left', 'info')
chat(9.1, 13.5, [(9.96, 'l', 'দালাল', 'জাপান কোটার সিট আছে, এখনই বুক করুন 😎')], None, 'আর সাথে সাথে')
card(13.7, 17.9, '৩০ অক্টোবর', 'জাপানের পররাষ্ট্র মন্ত্রণালয় বললো', 'left', 'info')
card(13.7, 19.8, 'সূত্র: bdnews24', '', 'tr', 'fix')
stamp(18.0, 19.8, 'এমন তথ্য নেই'); flash(18.0, 'rgba(255,60,40,.6)')
card(20.0, 25.8, '২০২৭ সালে আসলে', 'কোন দেশে বৈধভাবে কাজে যাওয়া যায়?', 'left', 'big')
listpanel(25.9, 29.7, 'আজকের ৫ দেশ', [(26.3, 'জাপান'), (26.8, 'দক্ষিণ কোরিয়া'), (27.3, 'সৌদি আরব'), (27.8, 'মালয়েশিয়া'), (28.3, 'ইতালি')])
host(29.8, 37.8, 'right')
steps(29.8, 37.7, [(29.92, '🚦 খোলা কিনা'), (30.96, '🏛️ সরকারি পথ'), (32.52, '📋 কী লাগে'), (34.68, '🚩 দালালের মিথ্যা')])
# 2 context
card(38.0, 39.7, 'আগে একটা ছোট হিসাব', '', 'left', 'big')
card(39.8, 42.3, '২০২৫ সালে বিদেশে কাজে গেছেন', '', 'left', 'info')
slam(42.4, 46.1, 'প্রায় ১১ লাখ ৩৩ হাজার জন', '#E7C037')
card(39.8, 48.6, 'সূত্র: সংসদে মন্ত্রী · Financial Express', '', 'tr', 'fix')
card(46.2, 48.6, 'সংসদে মন্ত্রীর দেওয়া সংখ্যা', '', 'left', 'info')
card(48.8, 52.5, '২০২৬ সালে', 'সংখ্যা অনেক কমেছে ↓', 'left', 'bad')
listpanel(52.6, 56.5, 'কেন কমলো', [(52.7, 'মধ্যপ্রাচ্যের যুদ্ধ'), (54.18, 'ফ্লাইট বাতিল'), (55.42, 'ভিসার কড়াকড়ি')], 'bad')
card(56.7, 63.7, '২০২৭: কোন দরজা', 'আসলেই খোলা? 🚪', 'left', 'big')
# 3 Japan
chapter(64.0, 66.3, '১', 'জাপান', '২০২৭-এর সবচেয়ে বড় পরিবর্তন')
card(66.5, 70.0, 'সবচেয়ে বড় পরিবর্তন', 'এখানেই', 'left', 'info')
card(70.2, 77.2, '১ এপ্রিল ২০২৭ থেকে', 'টেকনিক্যাল ইন্টার্ন প্রোগ্রাম বন্ধ', 'left', 'bad')
card(70.2, 84.4, 'সূত্র: জাপান বিচার মন্ত্রণালয়', '', 'tr', 'fix')
card(77.4, 84.4, 'নতুন ব্যবস্থা: ESD', 'Employment for Skill Development', 'left', 'good')
card(84.6, 92.6, 'বাংলাদেশ–জাপান চুক্তি (অক্টোবর)', 'নিয়োগ শুরু: এপ্রিল ২০২৭', 'left', 'info')
card(84.6, 92.6, 'সূত্র: Financial Express', '', 'tr', 'fix')
glass(92.8, 105.9, [(93.8, 'জাপানি ভাষা', 'ESD: অন্তত A1'), (98.0, 'SSW ভিসা', 'স্কিল টেস্ট'), (101.32, 'সাথে', 'JFT-Basic A2 / JLPT N4')], [(0, 93.9), (1, 100.28), (2, 102.04)])
card(92.8, 105.9, 'সূত্র: ssw.go.jp · Japan Foundation', '', 'tr', 'fix')
card(106.1, 109.9, 'জাপান কোনো দেশকে', 'কোটা দেয় না', 'left', 'big')
steps(110.0, 115.5, [(110.04, '🗣️ ভাষার পরীক্ষা'), (111.12, '🛠️ দক্ষতার পরীক্ষা'), (112.6, '🏢 নিয়োগকর্তা বাছাই')])
card(115.7, 118.4, '"জাপান কোটার সিট" বিক্রি?', '', 'left', 'bad')
stamp(118.52, 119.55, 'মিথ্যা'); flash(118.52, 'rgba(255,60,40,.5)')
slam(121.44, 125.5, '২০২৫: মাত্র ১,৫৬৩ জন', '#ffffff')
card(121.44, 129.7, 'সূত্র: The Daily Star', '', 'tr', 'fix')
card(125.6, 129.7, 'সুযোগ বাড়ছে', 'শুরু ভাষা শেখা দিয়ে 📚', 'left', 'good')
# 4 Korea
chapter(129.9, 132.1, '২', 'দক্ষিণ কোরিয়া', 'সবচেয়ে পরিষ্কার পথ')
card(132.26, 136.9, 'এখানে দালালের', 'কোনো জায়গা নেই', 'left', 'good')
card(137.0, 141.5, 'EPS: সরকার থেকে সরকারে', '', 'left', 'info')
slam(141.66, 145.0, 'একমাত্র পথ: BOESL', '#E7C037')
card(137.0, 145.0, 'সূত্র: boesl.gov.bd', '', 'tr', 'fix')
steps(145.2, 160.6, [(146.66, '📝 EPS-TOPIK রেজিস্ট্রেশন'), (151.42, '🗣️ ভাষা · দক্ষতা · মেডিকেল'), (154.95, '📋 তালিকায় নাম'), (157.9, '🏭 কোম্পানি বেছে নেয়')])
card(160.8, 163.9, 'বয়স: ১৮–৩৯ বছর', '', 'left', 'info')
card(164.1, 172.9, '২০২৬: কোরিয়ার কোটা কমে', '৮০,০০০ · সব দেশ মিলিয়ে', 'left', 'bad')
card(164.1, 172.9, 'সূত্র: Korea Times', '', 'tr', 'fix')
chat(173.0, 178.3, [(174.14, 'l', 'প্রাইভেট এজেন্সি', 'কোরিয়ার ভিসা করে দেবো 😎')], (177.58, 'ভুয়া'), 'কেউ যদি বলে')
slam(178.46, 180.6, 'কোরিয়া = BOESL', '#E7C037')
# 5 Saudi
chapter(180.8, 182.7, '৩', 'সৌদি আরব', 'সবচেয়ে বড় শ্রমবাজার')
card(182.8, 185.9, 'এখনো বাংলাদেশের', 'সবচেয়ে বড় শ্রমবাজার', 'left', 'info')
slam(186.08, 192.2, '২০২৫: ৭.৫ লাখ+ কর্মী', '#ffffff')
card(186.0, 192.2, 'সূত্র: BMET · TBS News', '', 'tr', 'fix')
listpanel(192.4, 203.4, 'নিয়ম বদলেছে', [(195.2, 'তাকামুল স্কিল পরীক্ষা বাধ্যতামূলক'), (200.36, 'চুক্তি থাকে কিওয়া প্ল্যাটফর্মে')], 'good')
card(192.4, 203.4, 'সূত্র: qiwa.sa', '', 'tr', 'fix')
card(203.6, 211.6, '⚠️ ঝুঁকিও বেড়েছে', 'অক্টোবর: রিয়াদ বিমানবন্দরে হামলায় ২ বাংলাদেশি নিহত', 'left', 'bad')
card(203.6, 211.6, 'সূত্র: Prothom Alo', '', 'tr', 'fix')
card(211.8, 216.3, 'এখন লাগে', 'দূতাবাসে সত্যায়িত ডিমান্ড লেটার', 'left', 'info')
card(216.48, 222.55, 'সবচেয়ে বড় মিথ্যা', '"ফ্রি ভিসা" · "আজাদ ভিসা"', 'left', 'big')
stamp(222.68, 224.0, 'বৈধ ভিসা নেই'); flash(222.68, 'rgba(255,60,40,.5)')
card(224.1, 226.7, 'গেলে প্রথম দিন থেকেই অবৈধ', '', 'left', 'bad')
# 6 mid CTA
host(226.9, 237.6, 'right')
card(227.0, 232.2, 'একটু থামি ✋', '', 'left', 'big')
card(232.3, 237.6, '💬 কমেন্টে দেশের নাম লিখুন', 'পরের ভিডিও সেই দেশ নিয়ে', 'left', 'good')
# 7 Malaysia
chapter(237.8, 239.9, '৪', 'মালয়েশিয়া', 'আবার খুলছে, নির্দিষ্ট পথে')
card(240.0, 243.4, 'মে ২০২৪ থেকে বাজার বন্ধ', '', 'left', 'bad')
card(243.5, 248.2, 'কারণ: সিন্ডিকেট', 'অনেকে দিয়েছিলেন ৬ লাখ টাকারও বেশি', 'left', 'bad')
card(240.0, 258.5, 'সূত্র: Global Voices', '', 'tr', 'fix')
card(248.36, 251.9, 'এখন আবার খুলছে', 'শুধু নির্দিষ্ট পথে', 'left', 'good')
glass(252.0, 258.5, [(252.84, '২৫টি', 'প্রধান এজেন্সি'), (254.56, '৩১২টি', 'সহযোগী এজেন্সি'), (256.8, '+ BOESL', 'সরকারি')], [(0, 253.0), (1, 254.6), (2, 256.8)])
slam(259.96, 262.8, 'BOESL: শূন্য খরচ', '#4ade80')
card(262.92, 268.0, '২৬ নভেম্বর', 'প্রথম ১১২ জন কর্মী মালয়েশিয়া গেছেন', 'left', 'good')
card(258.6, 273.1, 'সূত্র: Financial Express', '', 'tr', 'fix')
card(268.16, 273.1, 'প্রাইভেট এজেন্সির সর্বোচ্চ খরচ', '৳১,৫৪,০০০ (সরকার নির্ধারিত)', 'left', 'info')
card(273.24, 278.1, '"৬ মাসে ২ লাখ কর্মী"?', '', 'left', 'big')
card(278.2, 282.2, 'মালয়েশিয়া সরকার:', 'এটা অফিশিয়াল অবস্থান না', 'left', 'bad')
card(273.24, 282.2, 'সূত্র: Global Voices', '', 'tr', 'fix')
card(282.32, 286.7, 'সরকারি নির্দেশনার আগে', 'টাকা বা পাসপোর্ট দেবেন না ✋', 'left', 'bad')
# 8 Italy
chapter(287.0, 289.0, '৫', 'ইতালি', 'ইউরোপের সবচেয়ে বড় পথ')
card(289.14, 291.5, 'ইউরোপের সবচেয়ে বড় পথ', '', 'left', 'info')
glass(291.6, 303.4, [(292.26, '২০২৬–২০২৮', '৩ বছরের কোটা'), (295.78, 'প্রায় ৫ লাখ', 'কর্মী'), (298.82, '২০২৭ সালে', '১,৬৫,০০০+')], [(0, 292.3), (1, 296.0), (2, 299.5)])
card(291.6, 303.4, 'সূত্র: diritto.it · সব দেশ মিলিয়ে', '', 'tr', 'fix')
steps(303.6, 311.8, [(304.58, '🏢 নিয়োগকর্তা: নুল্লা ওস্তা'), (308.62, '🏛️ আপনি: ঢাকার দূতাবাসে ভিসা')])
slam(313.06, 315.1, 'নুল্লা ওস্তা ≠ ভিসা', '#ffffff')
card(315.22, 320.5, '▶️ ইউরোপ ওয়ার্ক পারমিট ভিডিও', 'লিংক ডেসক্রিপশনে', 'left', 'good')
# 9 dalal rules
slam(320.7, 323.3, 'দালাল চেনার ৫ নিয়ম 🚩', '#ff6a5a')
listpanel(323.4, 360.6, '🚩 যে দেশেই যান', [(326.4, 'RL নম্বর চান, BMET তালিকায় মেলান'), (334.48, 'শূন্য খরচের পথ = শুধু BOESL'), (342.04, '"কোটার সিট · ফ্রি ভিসা · গ্যারান্টি"'), (348.4, 'ভিসার আগে পুরো টাকা বা পাসপোর্ট না'), (352.84, 'BMET স্মার্ট কার্ড ছাড়া যাবেন না')], 'bad')
card(361.2, 369.2, 'গত ১০ বছরে আগে টাকা দিয়েছেন যারা', 'প্রায় ১৯% কখনো বিদেশেই যেতে পারেননি', 'left', 'bad')
card(361.2, 369.2, 'সূত্র: The Daily Star (গবেষণা)', '', 'tr', 'fix')
# 10 recap
host(369.4, DUR, 'right')
listpanel(369.5, 390.2, 'এক নজরে', [(371.1, 'জাপান: এপ্রিল ২০২৭, আগে ভাষা'), (376.38, 'কোরিয়া: শুধু BOESL'), (378.54, 'সৌদি: তাকামুল + সত্যায়িত লেটার'), (383.69, 'মালয়েশিয়া: শুধু অনুমোদিত পথ'), (387.5, 'ইতালি: নুল্লা ওস্তা ≠ ভিসা')], 'good')
card(390.34, 395.1, '▶️ ভিসা আসল কিনা চেক করুন', 'আগের ভিডিও · লিংক ডেসক্রিপশনে', 'left', 'good')
card(395.26, DUR, 'আমি কোনো এজেন্সি নই', 'নিরাপদে যান, বৈধভাবে যান', 'left', 'fix')


overlay = f'''<template>
  <style>
    @font-face {{ font-family: "Ador"; src: url("assets/fonts/ador-bold.ttf") format("truetype"); font-weight: 700; }}
    @font-face {{ font-family: "Ador"; src: url("assets/fonts/ador-semi.ttf") format("truetype"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; font-family: "Ador", sans-serif; }}
    #logo {{ position: absolute; left: 44px; top: 36px; width: 112px; height: 112px; z-index: 40; border-radius: 50%; box-shadow: 0 0 0 5px #ffffff, 0 6px 18px rgba(0,0,0,.35); }}
    .card {{ position: absolute; z-index: 8; }}
    .card .in {{ background: rgba(7,32,22,.86); border-left: 10px solid #E7C037; border-radius: 18px; padding: 22px 34px 14px; color: #fff; box-shadow: 0 12px 40px rgba(0,0,0,.35); }}
    .card .t {{ font-weight: 700; font-size: 58px; line-height: 1.2; }}
    .card .s {{ font-weight: 600; font-size: 36px; color: #f3e7a6; margin-top: 4px; }}
    .card.left {{ left: 200px; top: 200px; max-width: 1150px; }} .card.right {{ right: 90px; top: 240px; max-width: 900px; }}
    .card.tr {{ right: 60px; top: 40px; max-width: 760px; }}
    .card.big .t {{ font-size: 86px; }}
    .card.bad .in {{ border-left-color: #ff4a3a; background: rgba(60,8,8,.86); }} .card.good .in {{ border-left-color: #4ade80; background: rgba(8,42,24,.86); }}
    .card.fix .in {{ background: rgba(255,250,236,.96); border-left-color: #e0a020; color: #4a3410; }} .card.fix .t {{ font-size: 42px; }} .card.fix .s {{ color: #6a5a3a; font-size: 30px; }}
    .tag {{ display: inline-block; background: #e0a020; color: #fff; font-size: 28px; padding: 2px 14px; border-radius: 14px; margin-bottom: 8px; }}
    .slamw {{ position: absolute; inset: 0; z-index: 9; display: flex; align-items: flex-start; justify-content: center; padding-top: 250px; }}
    .slam {{ font-weight: 700; font-size: 120px; -webkit-text-stroke: 8px #111; paint-order: stroke fill; text-shadow: 0 10px 30px rgba(0,0,0,.6); white-space: nowrap; }}
    .flash {{ position: absolute; inset: 0; z-index: 30; }}
    .stw {{ position: absolute; inset: 0; z-index: 12; display: flex; justify-content: center; align-items: center; }}
    .bigstamp {{ font-weight: 700; font-size: 150px; color: #ff3a2a; border: 14px solid #ff3a2a; border-radius: 26px; padding: 10px 50px 0; background: rgba(255,255,255,.9); white-space: nowrap; }}
    .bigstamp.abs {{ position: absolute; left: 50%; top: 560px; transform: translateX(-50%); font-size: 110px; }}
    .chw2 {{ position: absolute; inset: 0; z-index: 11; display: flex; align-items: center; justify-content: center; }}
    .chap {{ display: flex; align-items: center; gap: 40px; background: #072016; border-top: 10px solid #E7C037; border-bottom: 10px solid #E7C037; padding: 30px 90px 20px; box-shadow: 0 30px 80px rgba(0,0,0,.6); }}
    .cflag {{ width: 190px; height: 190px; border-radius: 50%; background: #E7C037; color: #072016; font-weight: 700; font-size: 130px; display: flex; align-items: center; justify-content: center; padding-top: 14px; }} .cname {{ font-weight: 700; font-size: 130px; color: #fff; line-height: 1.1; }} .csub {{ font-weight: 600; font-size: 44px; color: #E7C037; }}
    .lpw {{ position: absolute; left: 70px; top: 190px; z-index: 12; }}
    .lpin {{ width: 900px; background: rgba(255,250,240,.97); border-radius: 26px; padding: 26px 32px; box-shadow: 0 20px 60px rgba(0,0,0,.45); border-top: 12px solid #2f8a5a; }}
    .lpin.bad {{ border-top-color: #e0302a; }}
    .lph {{ font-weight: 700; font-size: 50px; color: #072016; margin-bottom: 10px; }}
    .lrow {{ display: flex; align-items: center; gap: 20px; font-weight: 700; font-size: 44px; color: #222; padding: 10px 6px 4px; opacity: 0; }}
    .lnum {{ flex: 0 0 64px; height: 64px; border-radius: 16px; background: #2f8a5a; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 42px; padding-top: 6px; }}
    .lpin.bad .lnum {{ background: #e0302a; }}
    .gla {{ position: absolute; inset: 0; z-index: 9; }} .glw {{ position: absolute; left: 0; right: 0; top: 220px; display: flex; justify-content: center; gap: 36px; }}
    .gc {{ min-width: 400px; padding: 28px 30px 18px; border-radius: 32px; background: rgba(7,32,22,.55); border: 3px solid rgba(255,255,255,.55); backdrop-filter: blur(22px) saturate(1.4); box-shadow: 0 10px 40px rgba(0,0,0,.25); color: #fff; text-align: center; }}
    .gt {{ font-weight: 700; font-size: 58px; text-shadow: 0 3px 10px rgba(0,0,0,.5); }} .gs {{ font-weight: 700; font-size: 46px; color: #E7C037; text-shadow: 0 2px 8px rgba(0,0,0,.6); }}
    .chw {{ position: absolute; inset: 0; z-index: 10; }} .chdim {{ position: absolute; inset: 0; background: rgba(5,16,11,.72); opacity: 0; }}
    .chtitle {{ position: absolute; left: 0; right: 0; top: 60px; text-align: center; font-weight: 700; font-size: 66px; color: #E7C037; }}
    .bub {{ position: absolute; max-width: 1150px; font-weight: 700; font-size: 54px; padding: 18px 34px 10px; border-radius: 34px; box-shadow: 0 8px 24px rgba(0,0,0,.35); }}
    .bub.l {{ left: 240px; background: #ffffff; color: #111; border-bottom-left-radius: 6px; }} .bub.r {{ right: 240px; background: #1f9d55; color: #fff; border-bottom-right-radius: 6px; }}
    .who {{ display: block; font-size: 30px; opacity: .65; font-weight: 600; }}
    .brw {{ position: absolute; inset: 0; z-index: 10; }} .bdim {{ position: absolute; inset: 0; background: rgba(5,16,11,.66); opacity: 0; }}
    .win {{ position: absolute; left: 300px; top: 50px; width: 1320px; height: 800px; background: #f6f8fb; border-radius: 22px; overflow: hidden; box-shadow: 0 40px 100px rgba(0,0,0,.6); }}
    .wbar {{ height: 78px; background: #e4e8ee; display: flex; align-items: center; gap: 12px; padding: 0 24px; }}
    .dot {{ width: 20px; height: 20px; border-radius: 50%; }} .dot.r {{ background: #ff5f57; }} .dot.y {{ background: #febc2e; }} .dot.g {{ background: #28c840; }}
    .url {{ margin-left: 20px; flex: 1; height: 50px; background: #fff; border-radius: 25px; display: flex; align-items: center; padding: 0 24px; font-family: "Segoe UI", Arial, sans-serif; font-size: 30px; color: #1a1a1a; font-weight: 600; }}
    .lock {{ font-size: 28px; margin-right: 12px; }}
    .wbody {{ padding: 34px 70px; width: 760px; }}
    .wtitle {{ font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; font-size: 40px; color: #0b5a3a; margin-bottom: 14px; }}
    .fl {{ font-family: "Segoe UI", "Ador", sans-serif; font-size: 28px; color: #555; margin-top: 14px; }}
    .fi {{ height: 64px; background: #fff; border: 3px solid #d3d9e2; border-radius: 12px; padding: 0 18px; display: flex; align-items: center; font-family: Consolas, "Segoe UI", monospace; font-size: 32px; color: #111; }}
    .ch {{ opacity: 0; white-space: pre; }} .caret {{ display: inline-block; width: 3px; height: 34px; background: transparent; }}
    .bbtn {{ margin-top: 26px; display: inline-block; background: #0b8a4a; color: #fff; font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; font-size: 34px; border-radius: 14px; padding: 12px 60px; }}
    .res {{ position: absolute; right: 40px; top: 150px; width: 470px; background: #fff; border-radius: 18px; border-top: 10px solid #1f9d55; padding: 22px 26px; box-shadow: 0 16px 40px rgba(0,0,0,.2); }}
    .rh {{ font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; font-size: 36px; color: #1f9d55; margin-bottom: 10px; }}
    .rr {{ display: flex; flex-direction: column; border-bottom: 1px solid #eee; padding: 8px 0; }} .rr span {{ font-weight: 600; font-size: 28px; color: #777; }} .rr b {{ font-family: "Segoe UI", Arial, sans-serif; font-size: 30px; color: #111; }}
    .sample {{ margin-top: 12px; font-weight: 600; font-size: 28px; color: #b06a00; }}
    .badge {{ position: absolute; right: 50px; top: 140px; background: #E7C037; color: #072016; font-weight: 700; font-size: 50px; padding: 18px 34px 8px; border-radius: 18px; box-shadow: 0 10px 30px rgba(0,0,0,.3); }}
    .cursor {{ position: absolute; left: 0; top: 0; font-size: 56px; color: #111; transform: rotate(-30deg); opacity: 0; text-shadow: 0 0 6px #fff; }}
    .bnote {{ position: absolute; left: 300px; top: 856px; font-weight: 600; font-size: 30px; color: #f3e7a6; }}
    .phw {{ position: absolute; inset: 0; z-index: 10; display: flex; justify-content: center; align-items: flex-start; padding-top: 50px; }}
    .phone {{ position: relative; width: 420px; height: 800px; border-radius: 64px; background: #111; padding: 22px; box-shadow: 0 30px 80px rgba(0,0,0,.6), inset 0 0 0 4px #444; }}
    .notch {{ position: absolute; left: 50%; top: 22px; transform: translateX(-50%); width: 140px; height: 30px; background: #111; border-radius: 0 0 18px 18px; z-index: 2; }}
    .scr {{ width: 100%; height: 100%; border-radius: 46px; overflow: hidden; background: #f4f7fb; }}
    .app {{ padding: 60px 26px; }} .apph {{ font-weight: 700; font-size: 44px; color: #0b5a3a; }} .appu {{ font-family: "Segoe UI", Arial, sans-serif; font-size: 28px; color: #2f6af5; margin-bottom: 26px; }}
    .fld {{ background: #fff; border: 2px solid #d8dee8; border-radius: 14px; padding: 16px 16px 10px; font-weight: 600; font-size: 28px; color: #777; margin: 14px 0; }}
    .btn {{ margin-top: 24px; background: #0b8a4a; color: #fff; font-weight: 700; font-size: 34px; text-align: center; border-radius: 18px; padding: 14px 14px 8px; }}
    .appn {{ margin-top: 18px; font-weight: 600; font-size: 28px; color: #666; text-align: center; }}
    .how {{ position: absolute; inset: 0; z-index: 7; }}
    .host {{ position: absolute; bottom: -10px; width: 620px; height: 780px; }} .host.right {{ right: 40px; }}
    .host img {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: bottom; filter: drop-shadow(0 20px 40px rgba(0,0,0,.55)); }}
    .host .ht {{ opacity: 0; }}
    .qw {{ position: absolute; inset: 0; z-index: 9; }} .qg {{ position: absolute; left: 140px; top: 170px; width: 1060px; display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }}
    .qt {{ position: relative; height: 330px; border-radius: 22px; overflow: hidden; border: 6px solid #fff; box-shadow: 0 16px 40px rgba(0,0,0,.5); }}
    .qv {{ width: 100%; height: 100%; object-fit: cover; }} .ql {{ position: absolute; left: 0; bottom: 0; right: 0; background: rgba(7,32,22,.85); color: #fff; font-weight: 700; font-size: 50px; padding: 10px 22px 2px; }}
    .mtw {{ position: absolute; inset: 0; z-index: 10; background: rgba(5,16,11,.6); }}
    .mtin {{ position: absolute; left: 160px; top: 150px; width: 1600px; background: rgba(255,250,240,.97); border-radius: 26px; padding: 30px 40px; box-shadow: 0 20px 60px rgba(0,0,0,.45); }}
    .mhead, .mrow {{ display: grid; grid-template-columns: 360px 1fr 1fr 80px; align-items: center; }}
    .mhead span {{ font-weight: 700; font-size: 44px; color: #072016; }}
    .mrow {{ border-top: 2px solid #e5dccb; padding: 12px 0 6px; }} .mk {{ font-weight: 700; font-size: 42px; color: #444; }} .mv {{ font-family: "Segoe UI", Arial, sans-serif; font-weight: 700; font-size: 38px; color: #111; }}
    .tick {{ font-size: 56px; color: #1f9d55; font-weight: 700; }}
    .mall {{ margin-top: 20px; text-align: center; font-weight: 700; font-size: 64px; color: #1f7a45; }}
    .stepw {{ position: absolute; left: 60px; right: 640px; top: 260px; z-index: 9; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 18px; }}
    .step {{ font-weight: 700; font-size: 52px; color: #072016; background: #E7C037; padding: 18px 30px 8px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }} .arrow {{ font-size: 64px; color: #fff; font-weight: 700; -webkit-text-stroke: 4px #000; paint-order: stroke fill; }}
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

# ---------- captions: one line, 3-6 words, from real word timings ----------
groups = []; cur = []
for k, w in enumerate(WORDS):
    cur.append(w); nxt = WORDS[k + 1] if k + 1 < len(WORDS) else None
    brk = nxt is None or nxt[3] != w[3] or len(cur) >= 5 or (w[2].endswith(('।', '?', '!', ',')) and len(cur) >= 2) or (nxt and nxt[0] - w[1] > 0.45)
    if brk: groups.append(cur); cur = []
cels, ctl = [], []
for i, g in enumerate(groups):
    s = g[0][0]; e = g[-1][1]
    e2 = min(e + 0.25, groups[i + 1][0][0] - 0.02) if i + 1 < len(groups) else min(e + 0.4, DUR)
    ws = [w[2] for w in g]
    vis = sum(len(re.sub(r"[\u09be-\u09cd\u0981-\u0983\u09bc]", "", w)) for w in ws) + len(ws) - 1
    fs = max(48, min(70, int(1650 / (vis * 0.6))))
    words = ' '.join(f'<span class="{"num" if re.search(r"[0-9০-৯%৳]", w) else "w"}">{html.escape(w)}</span>' for w in ws)
    cels.append(f'<div id="k{i}" class="clip cap" data-start="{s:.3f}" data-duration="{max(0.2, e2 - s):.3f}"><div class="ci" id="k{i}i" style="font-size:{fs}px">{words}</div></div>')
    ctl.append(f'tl.fromTo("#k{i}i", {{opacity: 0, y: 12}}, {{opacity: 1, y: 0, duration: 0.14, ease: "power2.out"}}, {s:.3f});')
    ctl.append(f'tl.to("#k{i}i", {{opacity: 0, duration: 0.1, ease: "power2.in"}}, {max(s + 0.15, e2 - 0.1):.3f});')
caps = f'''<template>
  <style>
    @font-face {{ font-family: "Ador"; src: url("assets/fonts/ador-bold.ttf") format("truetype"); font-weight: 700; }}
    #root {{ position: absolute; inset: 0; }}
    .cap {{ position: absolute; left: 0; width: 100%; bottom: 70px; text-align: center; overflow: visible; }}
    .ci {{ display: inline-block; white-space: nowrap; font-family: "Ador", sans-serif; font-weight: 700; line-height: 1.3; color: #ffffff; -webkit-text-stroke: 6px #000; paint-order: stroke fill; text-shadow: 0 4px 0 #000, 0 0 14px rgba(0,0,0,.8); }}
    .ci .num {{ color: #E7C037; }}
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
missing = sorted(set(c for p in PLAN for c in p[2]) - CLIPS)
print('videos', len(vids), 'overlay els', len(els), 'caption groups', len(groups), 'missing', missing)
