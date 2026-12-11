# Footage Explainer build for "ভিসা আসল নাকি নকল? অনলাইনে চেক করবেন যেভাবে" (1920x1080, HyperFrames).
# Timings come from the ElevenLabs alignment (work/words.json). Run from anywhere: python build.py
import json, os, re, html, shutil
W = r"C:\Meftahul Amin\shorts\visa-check"
ROOT = W + r"\hf"
for d in ('compositions', 'assets', 'assets/clips', 'assets/fonts'): os.makedirs(os.path.join(ROOT, d), exist_ok=True)
J = json.load(open(W + r"\work\words.json", encoding='utf-8'))
WORDS = J['words']; DUR = 302.4
# assets
for f in os.listdir(W + r"\clips"):
    dst = os.path.join(ROOT, 'assets', 'clips', f)
    if not os.path.exists(dst): shutil.copy(os.path.join(W, 'clips', f), dst)
A_ = r"C:\Meftahul Amin\shorts\agency-check\hf\assets"
for f in ('logo_round.png',): shutil.copy(os.path.join(A_, f), os.path.join(ROOT, 'assets', f))
for f in ('host_calm.png', 'host_talk.png'): shutil.copy(os.path.join(r"C:\Meftahul Amin\shorts\host-character\dhaka-host", f), os.path.join(ROOT, 'assets', f))
for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(A_, 'fonts', f), os.path.join(ROOT, 'assets', 'fonts', f))
CLIPS = set(f[:-4] for f in os.listdir(os.path.join(ROOT, 'assets', 'clips')) if f.endswith('.mp4'))
FALLBACK = ['laptop_person', 'phone_hands', 'docs_working', 'airport_busy']

# ---------- picture plan: (start, end, [clips], opts)  opts: zin, snap=[t], dim ----------
PLAN = [
 (0, 2.4, ['departure_board'], {}), (2.4, 4.84, ['plane_takeoff'], {'zin': True}), (4.84, 7.92, ['checkin_queue'], {}),
 (7.92, 10.68, ['boarding'], {'snap': [9.8]}), (10.68, 13.76, ['airport_busy'], {}),
 (13.76, 20.08, ['cash_count', 'worried_head'], {}), (20.08, 25.56, ['phone_hands'], {'zin': True}),
 (25.56, 32.12, ['riyadh_highway', 'dubai_skyline', 'kl_petronas', 'doha_dhow'], {}), (32.12, 37.4, ['man_head_shake'], {'snap': [33.12]}),
 (37.4, 52.68, ['docs_working', 'laptop_person', 'signing_docs'], {'zin': True}), (52.68, 67.6, ['laptop_typing', 'laptop_person'], {}),
 (67.6, 71.68, ['phone_typing'], {}),
 (71.68, 96.28, ['riyadh_highway', 'laptop_person', 'riyadh_drive'], {'zin': True}), (96.28, 105.4, ['riyadh_highway'], {}),
 (105.4, 117.88, ['dubai_skyline', 'dubai_streets'], {'zin': True}), (117.88, 134.48, ['laptop_typing', 'dubai_drive'], {}), (134.48, 139.04, ['dubai_drive'], {}),
 (139.04, 156.16, ['kl_petronas', 'laptop_person'], {'zin': True}), (156.16, 167.96, ['kl_aerial', 'phone_typing'], {}),
 (167.96, 188.04, ['doha_dhow', 'laptop_typing', 'doha_promenade'], {'zin': True}), (188.04, 196.24, ['doha_promenade'], {}),
 (196.24, 206.44, ['dhaka_aerial', 'dhaka_street'], {'zin': True}), (206.44, 217.4, ['phone_hands'], {}), (217.4, 224.68, ['cash_hand'], {}),
 (224.68, 233.56, ['man_head_shake', 'worried_head'], {'zin': True}), (233.56, 239.04, ['phone_typing'], {}), (239.04, 244.08, ['phone_hands'], {}),
 (244.08, 249.28, ['signing_docs'], {}), (249.28, 256.56, ['cash_count', 'cash_hand'], {'snap': [254.6]}),
 (256.56, 278.68, ['docs_working', 'signing_docs', 'laptop_typing', 'worried_head'], {'zin': True}),
 (278.68, DUR, ['window_clouds', 'airport_busy', 'plane_takeoff'], {}),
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
    i = nid('sp'); clip(a, b, ''.join(f'<div class="step" id="{i}s{k}">{t}</div>' + ('<div class="arrow">→</div>' if k < len(items) - 1 else '') for k, (tt, t) in enumerate(items)), 'stepw', i=i)
    for k, (tt, t) in enumerate(items): A(f'tl.fromTo("#{i}s{k}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)"}}, {tt:.2f});')
    A(f'tl.to("#{i}", {{opacity: 0, duration: 0.3}}, {b - 0.3:.2f});')

# ================= timeline =================
# 1 hook
card(0.2, 2.35, '৪ জুলাই ২০২৬', 'ঢাকা → কুয়ালালামপুর · রাতের ফ্লাইট', 'left', 'big')
card(4.9, 6.5, 'চেক-ইন ✓', '', 'left', 'good'); card(6.55, 7.85, 'বোর্ডিং পাস ✓', '', 'left', 'good')
slam(9.8, 12.7, 'বোর্ডিং গেটে ধরা ৫ জন', '#ffffff')
card(9.9, 13.6, 'সূত্র: Dhaka Tribune', 'জুলাই ২০২৬', 'tr', 'fix')
stamp(12.8, 15.4, 'নকল ভিসা'); flash(12.8, 'rgba(255,60,40,.6)')
card(15.5, 19.95, 'লাখ লাখ টাকা খরচ', 'বাড়ি বিক্রি… তারপর জানলেন ভিসাই আসল না', 'left', 'bad')
slam(23.1, 25.45, 'মাত্র ৫ মিনিটে 📱')
host(25.4, 37.2, 'right')
quad(26.4, 32.0, [(26.56, 'riyadh_highway', '', 'সৌদি'), (27.16, 'dubai_skyline', '', 'দুবাই'), (27.68, 'kl_petronas', '', 'মালয়েশিয়া'), (28.61, 'doha_dhow', '', 'কাতার')])
card(32.6, 36.9, 'শেষে: নকল ভিসার ৫টা লক্ষণ 🚩', 'মিস করবেন না', 'left', 'info')
# 2 before you check
listpanel(37.5, 53.9, 'চেক করার আগে হাতে রাখুন', [(39.88, 'পাসপোর্ট নম্বর'), (42.36, 'ভিসা / অ্যাপ্লিকেশন নম্বর'), (51.92, 'শুধু সরকারি ওয়েবসাইট')])
card(47.6, 51.6, 'নম্বর দিতে চায় না?', '⚠️ প্রথম সতর্ক সংকেত', 'right', 'bad')
glass(54.0, 67.45, [(54.6, 'সৌদি', '.gov.sa'), (58.56, 'আমিরাত', '.gov.ae'), (61.48, 'মালয়েশিয়া', '.gov.my'), (64.64, 'কাতার', '.gov.qa')], [(0, 56.1), (1, 59.3), (2, 62.3), (3, 65.4)])
chat(67.6, 71.6, [(67.75, 'l', 'অচেনা নম্বর', 'ভিসা চেক করুন 👉 saudi-visa-check.xyz')], (69.76, '❌ লিখবেন না'), 'হোয়াটসঅ্যাপে লিংক এলে')
# 3 Saudi
chapter(71.7, 73.9, '১', 'সৌদি আরব', 'পররাষ্ট্র মন্ত্রণালয়ের ভিসা প্ল্যাটফর্ম')
browser(74.0, 96.2, 'visa.mofa.gov.sa', 'Inquiry · ভিসা ইনকোয়ারি',
        [('Passport Number', 'A01234567', 84.56), ('Visa / Application Number', '6012345678', 86.24), ('Captcha', '7 K 4 Q', 88.48)],
        ('Search', 89.52), (90.56, 'Visa found', [('নাম', 'MD RAHIM UDDIN'), ('ভিসার ধরন', 'Work'), ('নিয়োগকর্তা', 'ABC Trading Est.')]), note='মেনুর নাম সময়ের সাথে বদলাতে পারে')
card(96.4, 100.4, '💡 যে নম্বরে আবেদন, সেই নম্বর দিন', '', 'left', 'good')
card(100.5, 105.2, 'কিছু না এলে?', 'ভিসা নম্বর ⇄ অ্যাপ্লিকেশন নম্বর, দুটোই চেষ্টা করুন', 'left', 'info')
# 4 UAE
chapter(105.4, 107.6, '২', 'আরব আমিরাত', 'দুইটা অফিস')
glass(107.7, 117.7, [(108.92, 'GDRFA দুবাই', 'দুবাইয়ের ভিসা'), (113.32, 'ICP', 'আবুধাবি, শারজাহ ও অন্য আমিরাত')], [(0, 109.3), (1, 116.76)])
browser(117.9, 134.3, 'smartservices.icp.gov.ae', 'File Validity · Passport Information',
        [('Visa / Residency', 'Visa', 126.88), ('Passport Number', 'A01234567', 127.59), ('Passport Expiry', '15/03/2031', 128.8), ('Nationality', 'Bangladesh', 130.04)],
        ('Search', 130.9), (131.32, 'File valid', [('ইস্যুর তারিখ', '02/11/2026'), ('মেয়াদ', '01/01/2027')]), note='মেনুর নাম সময়ের সাথে বদলাতে পারে')
card(134.5, 138.9, 'কোন অফিস বুঝছেন না?', '→ আগে ICP-তে দেখুন', 'left', 'info')
# 5 Malaysia
chapter(139.05, 141.4, '৩', 'মালয়েশিয়া', 'নিয়মটা একটু আলাদা')
browser(141.5, 156.0, 'malaysiavisa.imi.gov.my', 'MYVISA · eVISA Login',
        [('Email / User ID', 'your-login', 154.2), ('Password', '••••••••', 154.6)], ('LOG IN', 155.1), None,
        badge=(151.36, 'একমাত্র অফিসিয়াল সাইট ✓'))
chat(156.2, 167.8, [(156.4, 'l', 'তথ্য', 'এজেন্সি আবেদন করলে লগইন এজেন্সির কাছে থাকে'), (161.68, 'r', 'আপনি', 'লগইনটা দিন, আমি নিজে দেখবো 🔍'), (164.0, 'l', 'সৎ এজেন্সি', 'এই নিন ✓')], None, 'এজেন্সিকে বলুন')
# 6 Qatar
chapter(167.96, 170.2, '৪', 'কাতার', 'স্বরাষ্ট্র মন্ত্রণালয়ের পোর্টাল')
browser(170.3, 190.2, 'portal.moi.gov.qa', 'Visa Services · Visa Inquiry',
        [('Visa Number (জানা থাকলে)', '', 180.68), ('অথবা Passport Number', 'A01234567', 183.56), ('Nationality', 'Bangladesh', 184.68), ('Code', '58 31', 186.12)],
        ('Search', 186.84), (187.1, 'Visa status', [('অবস্থা', 'Issued')]))
card(190.3, 195.5, 'কাজের ভিসা?', 'অনেক সময় QVC (কাতার ভিসা সেন্টার) দিয়ে প্রসেস হয়', 'left', 'info')
# 7 BMET
slam(196.3, 199.2, 'বিদেশি ভিসা ✓ ≠ কাজ শেষ', '#ffffff')
card(199.4, 206.3, 'BMET ইমিগ্রেশন ক্লিয়ারেন্স', '= স্মার্ট কার্ড · বৈধভাবে কাজে যেতে লাগবেই', 'left', 'info')
phone(206.45, 217.3, '<div class="app"><div class="apph">ওভারসিজ এমপ্লয়মেন্ট</div><div class="appu">employee.oep.gov.bd</div><div class="fld">📱 মোবাইল নম্বর (BMET-এ দেওয়া)</div><div class="fld">🔑 ওটিপি</div><div class="btn">লগইন</div><div class="appn">স্মার্ট কার্ড / ক্লিয়ারেন্স দেখুন</div></div>')
chat(217.4, 224.5, [(217.5, 'l', 'দালাল', 'ক্লিয়ারেন্স লাগবে না 😎'), (219.8, 'l', 'দালাল', 'অন্যভাবে পার করে দেবো')], (222.64, '⚠️ বৈধ রাস্তা না'))
# 8 five red flags
slam(224.7, 226.85, 'নকল ভিসার ৫ লক্ষণ 🚩', '#ff6a5a')
listpanel(226.9, 253.1, '🚩 এগুলো দেখলেই সাবধান', [(226.92, 'সরকারি সাইটে ভিসা নেই / নাম মেলে না'), (233.56, 'নম্বর বা লগইন দিতে চায় না'), (239.04, 'লিংক হোয়াটসঅ্যাপে, .gov নেই'), (244.08, 'পেশা / কোম্পানি চুক্তির সাথে মেলে না'), (249.28, 'পুরো টাকা আগে, রসিদ নেই')], 'bad')
slam(253.2, 256.3, 'টাকা দেওয়ার আগে থামুন ✋', '#ffffff')
# 9 match it
card(256.6, 260.7, 'স্ট্যাটাস দেখা গেলেই সব শেষ না', '', 'left', 'big')
match(261.0, 271.7, [(265.28, 'নাম', 'MD RAHIM UDDIN'), (265.96, 'পাসপোর্ট নম্বর', 'A01234567'), (267.08, 'ভিসা নম্বর', '6012345678'), (268.12, 'পেশা', 'Driver'), (268.96, 'নিয়োগকর্তা', 'ABC Trading')], 270.16)
card(271.85, 278.4, 'সন্দেহ হলে যোগাযোগ করুন', 'প্রবাসী কল্যাণ মন্ত্রণালয়ের হেল্পলাইন · BMET অফিস', 'left', 'info')
# 10 outro
host(278.7, DUR, 'right')
steps(279.0, 287.4, [(280.04, 'নম্বর হাতে'), (282.44, 'সরকারি সাইট'), (284.44, 'কাগজ মেলান'), (286.12, 'তারপর টাকা')])
card(287.6, 294.6, '↗️ এমন কাউকে পাঠান', 'যে এখন বিদেশ যাওয়ার চেষ্টা করছে', 'left', 'good')
card(294.9, 299.0, 'আমি কোনো এজেন্সি নই', 'এটা আইনি পরামর্শ নয় · শুধু তথ্য', 'left', 'fix')
card(299.1, DUR, '👍 লাইক · 🔔 সাবস্ক্রাইব', '@aminshub', 'left', 'big')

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
    .step {{ font-weight: 700; font-size: 52px; color: #072016; background: #E7C037; padding: 18px 30px 8px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }} .arrow {{ font-size: 64px; color: #fff; font-weight: 700; }}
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
