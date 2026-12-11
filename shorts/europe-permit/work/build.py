# Footage Explainer build for "ইউরোপে ওয়ার্ক পারমিট: আসল সুযোগ, দালালের ফাঁদ" (1920x1080, HyperFrames).
# Timings come from the ElevenLabs alignment (work/words.json). Run from anywhere: python build.py
import json, os, re, html, shutil
W = r"C:\Meftahul Amin\shorts\europe-permit"
ROOT = W + r"\hf"
for d in ('compositions', 'assets', 'assets/clips', 'assets/fonts'): os.makedirs(os.path.join(ROOT, d), exist_ok=True)
J = json.load(open(W + r"\work\words.json", encoding='utf-8'))
WORDS = J['words']; DUR = 297.9
# assets
VC = r"C:\Meftahul Amin\shorts\visa-check\clips"
REUSE = ['airport_busy', 'departure_board', 'plane_takeoff', 'dhaka_aerial', 'dhaka_street', 'cash_hand', 'phone_hands', 'phone_typing', 'laptop_typing', 'laptop_person', 'docs_working', 'signing_docs', 'worried_head', 'man_head_shake', 'window_clouds']
srcs = [(W + r"\clips", f) for f in os.listdir(W + r"\clips")] + [(VC, c + '.mp4') for c in REUSE]
for d_, f in srcs:
    dst = os.path.join(ROOT, 'assets', 'clips', f)
    if not os.path.exists(dst): shutil.copy(os.path.join(d_, f), dst)
A_ = r"C:\Meftahul Amin\shorts\agency-check\hf\assets"
for f in ('logo_round.png',): shutil.copy(os.path.join(A_, f), os.path.join(ROOT, 'assets', f))
for f in ('host_calm.png', 'host_talk.png'): shutil.copy(os.path.join(r"C:\Meftahul Amin\shorts\host-character\dhaka-host", f), os.path.join(ROOT, 'assets', f))
for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(A_, 'fonts', f), os.path.join(ROOT, 'assets', 'fonts', f))
CLIPS = set(f[:-4] for f in os.listdir(os.path.join(ROOT, 'assets', 'clips')) if f.endswith('.mp4'))
FALLBACK = ['laptop_person', 'phone_hands', 'docs_working', 'airport_busy']


# ---------- picture plan: (start, end, [clips], opts)  opts: zin, snap=[t], dim ----------
PLAN = [
 (0, 2.0, ['naples_aerial'], {}), (2.0, 6.48, ['naples_street'], {'zin': True}), (6.48, 9.4, ['empty_office'], {'snap': [8.24]}),
 (9.4, 15.44, ['worried_phone', 'worried_head'], {}), (15.44, 21.12, ['eu_flag'], {'zin': True}), (21.12, 24.2, ['construction_crew'], {}),
 (24.2, 32.64, ['rome_street', 'zagreb_square'], {}),
 (33.24, 46.6, ['eu_flag', 'departure_board', 'airport_busy'], {'zin': True}), (46.6, 56.3, ['rome_street', 'vatican_crowd', 'naples_aerial'], {'zin': True}),
 (56.3, 57.9, ['bucharest_cars'], {}), (57.9, 58.9, ['zagreb_tram'], {}), (58.9, 59.7, ['malta_valletta'], {}), (59.7, 60.5, ['warsaw_crossing'], {}), (60.5, 61.44, ['lisbon_aerial'], {}),
 (61.44, 71.52, ['factory_machine', 'office_night', 'empty_office'], {}),
 (71.52, 76.5, ['office_night'], {'zin': True}), (76.5, 83.4, ['handshake', 'job_interview'], {}), (83.4, 88.9, ['signing_contract'], {}),
 (88.9, 95.0, ['contract_pen', 'docs_working'], {}), (95.0, 100.2, ['dhaka_aerial'], {}), (100.2, 103.5, ['signing_docs'], {'snap': [100.28]}), (103.5, 109.08, ['phone_typing'], {}),
 (109.08, 113.0, ['vatican_crowd'], {'zin': True}), (113.0, 120.9, ['rome_street', 'naples_aerial'], {}), (120.9, 126.0, ['contract_pen'], {'snap': [124.28]}),
 (126.0, 138.9, ['office_night', 'signing_contract', 'docs_working'], {}), (138.9, 142.96, ['worried_head'], {}),
 (142.96, 147.0, ['office_night'], {'zin': True}), (147.0, 154.9, ['docs_working', 'contract_pen'], {}), (154.9, 157.5, ['signing_docs'], {'snap': [154.96]}),
 (157.5, 164.2, ['empty_office', 'office_night'], {}), (164.2, 174.2, ['naples_street', 'euro_count'], {'zin': True}),
 (174.2, 184.6, ['bucharest_cars', 'factory_machine'], {'zin': True}), (184.6, 191.08, ['worried_phone'], {}),
 (191.08, 194.8, ['man_head_shake'], {'zin': True}), (194.8, 198.5, ['empty_office'], {}), (198.5, 202.0, ['phone_typing'], {}), (202.0, 205.8, ['euro_count'], {}),
 (205.8, 210.96, ['phone_hands'], {}), (210.96, 215.6, ['departure_board'], {}), (215.6, 219.12, ['cash_hand'], {'snap': [216.44]}),
 (219.12, 228.3, ['laptop_typing', 'laptop_person'], {'zin': True}), (228.3, 235.1, ['contract_pen', 'signing_contract'], {}),
 (235.1, 243.7, ['bucharest_palace', 'bucharest_cars'], {}), (243.7, 250.0, ['dhaka_street'], {}), (250.0, 256.2, ['phone_hands'], {}),
 (256.2, 262.0, ['field_worker'], {'zin': True}), (262.0, 266.9, ['greenhouse'], {}), (266.9, 272.0, ['tomato_harvest'], {'snap': [266.92]}),
 (272.0, DUR, ['lisbon_aerial', 'malta_valletta', 'plane_takeoff', 'window_clouds'], {'zin': True}),
]
vids, tweens = [], []
n = 0; used = {}; prev = None
def kb(vid, s, e, z0, z1): tweens.append(f'tl.fromTo("#{vid}", {{scale: {z0:.3f}}}, {{scale: {z1:.3f}, duration: {e - s:.3f}, ease: "none"}}, {s:.3f});')
for a, b, pool, o in PLAN:
    pool = [c for c in pool if c in CLIPS] or [FALLBACK[n % len(FALLBACK)]]
    k = max(1, round((b - a) / 4.4)); step = (b - a) / k
    for i in range(k):
        s = a + i * step; e = s + step; c = pool[i % len(pool)]
        off = used.get(c, 0.0)
        if off + step > 9.9: off = 0.0
        used[c] = off + step if off + step < 9.9 else 0.0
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
card(0.2, 3.8, 'নেপলস, ইতালি', 'ঢাকা থেকে আসা এক তরুণ', 'left', 'big')
card(4.0, 6.4, '📄 কোম্পানির ঠিকানা হাতে', '', 'left', 'info')
stamp(8.24, 10.5, 'কোম্পানি নেই'); flash(8.24, 'rgba(255,60,40,.6)')
slam(11.0, 14.95, '৪ বছরে ১,২০০+ মানুষ', '#ffffff')
card(11.0, 15.3, 'সূত্র: Hyphen · Il Post', 'নেপলস, ২০২৬', 'tr', 'fix')
card(15.5, 19.6, 'ইউরোপে বৈধভাবে কাজে যাওয়া', '২০২৬, প্রথম ছয় মাস', 'left', 'good')
slam(19.7, 21.05, '+৪৬% ↑')
card(21.2, 24.1, 'সুযোগ আসল', 'কিন্তু ফাঁদও আসল ⚠️', 'left', 'bad')
host(24.2, 32.6, 'right')
quad(24.6, 30.0, [(25.44, 'rome_street', '', 'ইতালি'), (26.28, 'bucharest_palace', '', 'রোমানিয়া'), (27.92, 'zagreb_square', '', 'ক্রোয়েশিয়া'), (29.0, 'warsaw_aerial', '', 'পোল্যান্ড')])
card(30.1, 32.55, 'শেষে: ফাঁদের ৫ লক্ষণ 🚩', '', 'left', 'info')
# 2 which countries
card(35.2, 42.55, '২০২৬ · প্রথম ছয় মাস', 'ইউরোপে ১৮,২২০ জন কর্মী · সূত্র: BMET', 'left', 'good')
card(42.7, 46.45, 'উপসাগরীয় দেশে', '−৩৮.২% ↓', 'left', 'bad')
glass(46.6, 56.2, [(46.6, 'ইতালি', '১ নম্বর বাজার'), (48.72, '২০২৫', '৯,৩৬৫ জন'), (53.35, '২০২৬ (৬ মাস)', '৪,৬৪৫ জন')], [(0, 47.96), (1, 50.0), (2, 54.6)])
listpanel(56.3, 61.35, 'এর পরে', [(57.16, 'রোমানিয়া'), (58.0, 'ক্রোয়েশিয়া'), (58.96, 'মাল্টা'), (59.76, 'পোল্যান্ড'), (60.52, 'পর্তুগাল')])
card(61.45, 70.8, '⚠️ একটা সতর্কতা', 'পূর্ব ইউরোপ ও বলকানের অনেক নিয়োগকর্তা এখন কম আগ্রহী', 'left', 'bad')
# 3 real permit
chapter(71.6, 73.9, '১', 'আসল ওয়ার্ক পারমিট', 'কীভাবে আসে')
steps(76.5, 99.3, [(76.56, '🏢 নিয়োগকর্তার আবেদন'), (83.44, '✅ সরকারের অনুমোদন'), (88.96, '🏛️ দূতাবাসে ভিসা'), (93.92, '🪪 BMET কার্ড')])
card(86.2, 88.85, 'ইতালিতে: নুল্লা ওস্তা', 'Nulla Osta', 'tr', 'info')
slam(100.28, 103.45, 'আবেদন করে নিয়োগকর্তা, আপনি না', '#ffffff')
chat(103.56, 108.4, [(104.8, 'l', 'দালাল', 'টাকা দিন, ঢাকায় বসে পারমিট বানিয়ে দিচ্ছি 😎')], (107.44, '✋ থামুন'), 'কেউ যদি বলে')
# 4 Italy
chapter(109.1, 111.3, '২', 'ইতালি', 'নুল্লা ওস্তা মানেই ভিসা না')
card(113.1, 120.8, 'ইতালির কোটা ২০২৬', 'প্রায় ১,৬৪,৮৫০ · সব দেশ মিলিয়ে · সূত্র: OECD', 'left', 'info')
card(120.9, 124.15, 'নুল্লা ওস্তা হাতে = কাজ শেষ?', '', 'left', 'big')
stamp(124.28, 126.0, 'না')
card(126.1, 131.0, 'সূত্র: ঢাকার ইতালিয়ান দূতাবাস', '', 'tr', 'fix')
glass(126.1, 138.8, [(127.64, 'নুল্লা ওস্তা', '= ভিসা না'), (129.64, 'এটা শুধু', 'কর্মী আনার অনুমতি'), (133.36, 'ভিসা দেয়', 'কাগজ যাচাইয়ের পরে')], [(0, 128.84), (1, 131.64), (2, 137.56)])
card(138.92, 142.3, 'আগে ধরা পড়েছে', 'অনেক নকল নুল্লা ওস্তা', 'left', 'bad')
# 5 three real cases
chapter(143.0, 145.2, '৩', 'তিনটা আসল ঘটনা', 'যেগুলো থেকে শেখার আছে')
card(146.96, 154.85, '১ · নর্থ মেসিডোনিয়া', 'দূতাবাসে জমা পড়া পারমিট · রিপোর্ট অনুযায়ী', 'left', 'info')
card(147.0, 163.6, 'সূত্র: VisaVerge', '', 'tr', 'fix')
stamp(154.96, 157.4, '~৯০% নকল'); flash(154.96, 'rgba(255,60,40,.5)')
card(157.5, 163.6, '২০২৫-এর শেষে', 'নর্থ মেসিডোনিয়া + সার্বিয়া · পারমিট সাময়িক বন্ধ', 'left', 'bad')
card(164.2, 169.95, '২ · ইতালি', 'একটা চক্র · প্রতি আবেদনে €২,০০০–৪,০০০', 'left', 'info')
card(164.2, 173.95, 'সূত্র: bdnews24', '', 'tr', 'fix')
card(170.05, 173.95, 'যাদের নামে নিয়োগকর্তা দেখানো', 'তাদের অনেকেই জানতেন না', 'left', 'bad')
card(174.2, 180.0, '৩ · রোমানিয়া (অভিযোগ)', 'এজেন্সিকে €৮,০০০ কমিশন', 'left', 'info')
card(174.2, 184.5, 'সূত্র: BHRRC', '', 'tr', 'fix')
card(180.1, 184.5, 'গিয়ে দেখেন', 'কাজ অন্য কোম্পানিতে · পাসপোর্ট রেখে দেওয়া', 'left', 'bad')
card(184.6, 190.4, 'কয়েকজন দালালের জন্য', 'সবার দরজা ছোট হয়ে যাচ্ছে', 'left', 'big')
# 6 red flags
slam(191.1, 193.4, 'দালালের ফাঁদের ৫ লক্ষণ 🚩', '#ff6a5a')
listpanel(193.5, 215.5, '🚩 এগুলো দেখলেই সাবধান', [(194.84, 'কোম্পানির নাম-ঠিকানা দেয় না'), (198.52, '"পারমিট আমি বানিয়ে দেবো"'), (202.0, 'চুক্তির আগেই পুরো টাকা'), (205.8, 'শুধু হোয়াটসঅ্যাপে ছবি, আসল কপি না'), (210.96, '"BMET লাগবে না"')], 'bad')
slam(215.6, 218.45, 'টাকা দেওয়ার আগে থামুন ✋', '#ffffff')
# 7 verify
browser(220.6, 228.2, 'google.com', 'কোম্পানির নাম দিয়ে খুঁজুন', [('সার্চ', 'Esempio Agricola S.r.l. Napoli', 221.76)], ('Search', 223.3),
        (224.2, 'যা দেখবেন', [('ঠিকানা', '✓'), ('ওয়েবসাইট', '✓'), ('ফোন নম্বর', '✓')]))
card(228.3, 234.95, 'নুল্লা ওস্তা / পারমিটের কপি চান', '→ সংশ্লিষ্ট দেশের দূতাবাসে জিজ্ঞেস করুন', 'left', 'info')
card(235.1, 243.6, 'রোমানিয়া: নিয়ম বদলাচ্ছে (২০২৬)', 'আবেদনের সময় দূতাবাসের সাইটে মিলিয়ে নিন', 'left', 'fix')
phone(243.75, 249.9, '<div class="app"><div class="apph">BMET ক্লিয়ারেন্স</div><div class="appu">employee.oep.gov.bd</div><div class="fld">🪪 স্মার্ট কার্ড</div><div class="btn">আইনি সুরক্ষা</div><div class="appn">এটা ছাড়া যাবেন না</div></div>')
card(250.0, 255.5, '▶️ ভিসা অনলাইনে চেক করার ভিডিও', 'লিংক ডেসক্রিপশনে', 'left', 'good')
# 8 Article 23
chapter(256.2, 258.3, '✓', 'একটা ভালো খবর', 'ইতালির আইনে একটা পথ')
card(258.4, 266.8, 'ইতালি · আর্টিকেল ২৩', 'শ্রম মন্ত্রণালয় অনুমোদিত প্রশিক্ষণ, দেশে বসে · সূত্র: Dhaka Tribune', 'left', 'good')
slam(266.92, 269.0, 'কোটার বাইরেও সুযোগ')
card(269.1, 271.35, 'আলাদা ভিডিও আসছে 🔔', '', 'left', 'info')
# 9 outro
host(272.0, DUR, 'right')
listpanel(273.0, 287.3, 'মনে রাখুন', [(273.36, 'ইউরোপে সুযোগ বাড়ছে'), (276.8, 'আবেদন করে নিয়োগকর্তা'), (280.48, 'নুল্লা ওস্তা ≠ ভিসা'), (282.44, '১টা লক্ষণেই থামুন'), (284.76, 'BMET ছাড়া কখনোই না')], 'good')
card(287.4, 291.4, 'আমি কোনো এজেন্সি নই', 'কাউকে পাঠাই না · শুধু তথ্য', 'left', 'fix')
card(291.5, 295.6, '↗️ ইউরোপ যেতে চায় এমন কাউকে পাঠান', '', 'left', 'good')
card(295.7, DUR, '👍 লাইক · 🔔 সাবস্ক্রাইব', '@aminshub', 'left', 'big')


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
