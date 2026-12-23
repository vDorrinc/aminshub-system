#!/usr/bin/env python3
"""Short 23 Dec 2026: এসএসসি পাসে বৈধভাবে যাওয়া যায় যে কাজে. Paper Grid style, 9:16 (1080x1920), HyperFrames.
Voice = work/voice.mp3 (Amin, eleven_v4 s50/sim75, made by tts.py). Template: ../dalal-short/build.py.
usage: python build.py  -> hf/ (project) + work/mix.wav ; then render hf and mux."""
import json, os, sys, shutil, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, os.path.join(HERE, '..', '..', 'sfx-kit'))
from sfxkit import load_sfx, place
SR = 48000; MUS = os.path.join('..', 'nz', 'music')

def run(*a): subprocess.run(a, check=True)
def dec(path, af=None, ch=1):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return a.reshape(-1, ch) if ch > 1 else a
def write(path, a, ch=1):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', str(ch), '-i', '-', path], stdin=subprocess.PIPE)
    p.communicate(np.ascontiguousarray(a).tobytes())
def lufs(path):
    out = subprocess.run(['ffmpeg', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(out.rsplit('I:', 1)[1].split('LUFS')[0])
def words_of(js):
    al = json.load(open(js, encoding='utf-8')); out, cur, s0 = [], '', None
    for c, s, e in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if c.isspace():
            if cur: out.append({'w': cur, 's': s0, 'e': last}); cur = ''
            continue
        if not cur: s0 = s
        cur += c; last = e
    if cur: out.append({'w': cur, 's': s0, 'e': last})
    return out

# ---------- 1. voice ----------
LEAD = 0.2
vw = words_of('work/voice.json')
raw = dec('work/voice.mp3')[: int((vw[-1]['e'] + 0.2) * SR)]
voice = np.concatenate([np.zeros(int(LEAD * SR)), raw])
W = [dict(w, s=round(w['s'] + LEAD, 3), e=round(w['e'] + LEAD, 3)) for w in vw]
VEND = len(voice) / SR; DUR = round(VEND + 3.2, 2)
def at(word, n=1):
    k = 0
    for w in W:
        if w['w'].startswith(word):
            k += 1
            if k == n: return w['s']
    raise KeyError(word)
A = {'kapor': 'কাপড়', 'selai': 'সেলাই', 'sobji': 'সবজি', 'p1': ('পথ', 1), 'age1': ('বয়স', 1), 'jl1': ('জাপানি', 1), 'cap': 'সর্বোচ্চ',
     'malik': 'মালিকের', 'p2': ('পথ', 2), 'min': 'ন্যূনতম', 'age2': ('বয়স', 2), 'skill': 'দক্ষতার', 'p3': ('পথ', 3), 'boesl': 'বোয়েসেলের',
     'age3': ('বয়স', 3), 'kor': ('কোরিয়ান', 1), 'kheyal': 'খেয়াল', 'chabi': 'চাবি', 'tai': 'তাই', 'ttc': 'টিটিসিতে', 'dalal': 'দালাল',
     'dure': 'দূরে', 'apni': 'আপনি', 'comment': 'কমেন্টে', 'save': 'সেভ'}
T = {k: at(*v) if isinstance(v, tuple) else at(v) for k, v in A.items()}
RED = (T['kheyal'] - 0.12, T['tai'] - 0.12)

# ---------- 2. audio ----------
os.makedirs('work', exist_ok=True)
vpath, vproc = 'work/v.wav', 'work/v_p.wav'; write(vpath, voice)
run('ffmpeg', '-v', 'error', '-y', '-i', vpath, '-af', 'highpass=f=80,equalizer=f=250:t=q:w=1:g=-1.5,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2', '-ar', str(SR), vproc)
N = int(DUR * SR); v = dec(vproc); v = np.pad(v, (0, max(0, N - len(v))))[:N]; VL = lufs(vproc)
def music(file, src_in, start, end, fin, fout):
    a = dec(os.path.join(MUS, file), ch=2)[int(src_in * SR):]
    L = int((end - start) * SR); a = np.pad(a, ((0, max(0, L - len(a))), (0, 0)))[:L].copy()
    a[:int(fin * SR)] *= np.linspace(0, 1, int(fin * SR))[:, None]; a[-int(fout * SR):] *= np.linspace(1, 0, int(fout * SR))[:, None]
    m = np.zeros((N, 2)); s = int(start * SR); m[s:s + L] = a[:N - s]; return m
mus = music('nebula.mp3', 20.0, 0, T['tai'] + 0.5, 0.8, 1.2) + music('level.mp3', 20.0, T['tai'] - 0.6, DUR, 1.0, 2.0)
write('work/m.wav', mus, 2); mus *= 10 ** ((VL - 22 - lufs('work/m.wav')) / 20)
d0, d1 = int((T['chabi'] - 0.55) * SR), int((T['chabi'] - 0.05) * SR)  # 0.5 s hush before the payoff
env = np.ones(N); env[d0:d1] = 0.12; env[d0 - 2400:d0] = np.linspace(1, .12, 2400); env[d1:d1 + 9600] = np.linspace(.12, 1, 9600); mus *= env[:, None]
st = np.stack([v, v], 1) + mus
for name, t, lvl, kw in [('trans_small_sweep', T['p1'] - 0.12, -17, {}), ('trans_small_sweep', T['p2'] - 0.12, -17, {}),
                         ('trans_small_sweep', T['p3'] - 0.12, -17, {}), ('acc_short_bass_hit', RED[0] + 0.05, -12, {}),
                         ('acc_reverse_impact', T['chabi'], -11, {'max_len': 3.0, 'fade_out': .5}), ('acc_short_bass_hit', T['dalal'] + 0.05, -14, {})]:
    place(st, load_sfx(name, VL, lvl, **kw), t)
write('work/raw.wav', st, 2)
run('ffmpeg', '-v', 'error', '-y', '-i', 'work/raw.wav', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', 'work/mix.wav')
for f in (vpath, vproc, 'work/m.wav', 'work/raw.wav'): os.remove(f)

# ---------- 3. composition ----------
hf = 'hf'; os.makedirs(os.path.join(hf, 'assets', 'fonts'), exist_ok=True)
AG = '../agency-check/hf'
for f in ('package.json', 'hyperframes.json'): shutil.copy(os.path.join(AG, f), hf)
json.dump({'id': 'ssc-legal-jobs', 'name': 'ssc-legal-jobs'}, open(os.path.join(hf, 'meta.json'), 'w'))
shutil.copy(os.path.join(AG, 'assets', 'logo_round.png'), os.path.join(hf, 'assets'))
for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(AG, 'assets', 'fonts', f), os.path.join(hf, 'assets', 'fonts'))

ACC = ('এসএসসি', 'জাপানে', 'জাপানের', 'জাপানি', 'আঠারো', 'পঁয়তাল্লিশ', 'উনচল্লিশ', 'সর্বোচ্চ', 'এক', 'দুই', 'তিন', 'কোরিয়া', 'বোয়েসেলের',
       'কোরিয়ান', 'ভাষা', 'চাবি', 'টিটিসিতে', 'দালাল', 'কমেন্টে', 'সেভ', 'মালিকের', 'টাকা')
groups, cur = [], []
for w in W:
    cur.append(w)
    if len(cur) == 4 or w['w'][-1] in '।?,' and len(cur) >= 2 or w['w'][-1] in '।?': groups.append(cur); cur = []
if cur: groups.append(cur)
gend = [round(min(groups[i + 1][0]['s'], g[-1]['e'] + 0.5) if i + 1 < len(groups) else DUR - 0.05, 3) for i, g in enumerate(groups)]
caps = ''.join('<div class="cap%s" id="c%d">%s</div>' % (' red' if RED[0] <= g[0]['s'] < RED[1] else '', i,
        ' '.join('<span id="c%dw%d"%s>%s</span>' % (i, k, ' class="acc"' if any(w['w'].strip('।?,').startswith(a) for a in ACC) else '', w['w']) for k, w in enumerate(g)))
        for i, g in enumerate(groups))

JP = '<svg class="flag" viewBox="0 0 150 100"><rect width="150" height="100" fill="#fff" stroke="#ccc" stroke-width="2"/><circle cx="75" cy="50" r="30" fill="#bc002d"/></svg>'
# Korea: taegeuk + four trigrams (geon top-left, gon bottom-right, gam top-right, ri bottom-left)
def tri(cx, cy, ang, pat):
    bars = []
    for i, p in enumerate(pat):
        y = -12 + i * 12
        bars.append(f'<rect x="-12" y="{y - 4}" width="24" height="8"/>' if p == '1' else
                    f'<rect x="-12" y="{y - 4}" width="10" height="8"/><rect x="2" y="{y - 4}" width="10" height="8"/>')
    return f'<g transform="translate({cx} {cy}) rotate({ang})" fill="#000">{"".join(bars)}</g>'
KR = ('<svg class="flag" viewBox="0 0 150 100"><rect width="150" height="100" fill="#fff" stroke="#ccc" stroke-width="2"/>'
      '<g transform="translate(75 50) rotate(33.7)"><path d="M-25 0 A25 25 0 0 1 25 0 Z" fill="#cd2e3a"/><path d="M-25 0 A25 25 0 0 0 25 0 Z" fill="#0047a0"/>'
      '<circle cx="-12.5" cy="0" r="12.5" fill="#cd2e3a"/><circle cx="12.5" cy="0" r="12.5" fill="#0047a0"/></g>'
      + tri(30, 22, -56.3, '111') + tri(120, 78, -56.3, '000') + tri(120, 22, 56.3, '010') + tri(30, 78, 56.3, '101') + '</svg>')
def card(i, flag, title, sub, photo, rows, src):
    r = ''.join(f'<div class="row" id="k{i}r{j}"><div class="tick">✓</div><div class="rt">{t}</div></div>' for j, t in enumerate(rows))
    return (f'<div class="pcard" id="ph{i}"><img src="assets/{photo}"></div>'
            f'<div class="board" id="b{i}"><div class="bh">{flag}<div><div class="bt">{title}</div><div class="bs">{sub}</div></div></div>{r}'
            f'<div class="src" id="src{i}">ⓘ সূত্র: {src}</div></div>')
C1 = card(1, JP, 'পথ ১ · জাপান', 'টেকনিক্যাল ইন্টার্ন (TITP)', 'japan_factory.png',
          ['বয়স ১৮ বা বেশি', 'জাপানি ভাষা শিখতে হবে', 'এজেন্সি নেবে সর্বোচ্চ <b>৳১,৪৮,২৫০</b>', 'জাপানের খরচ মালিকের'],
          'প্রবাসী কল্যাণ মন্ত্রণালয়, ২০ সেপ্টেম্বর ২০২৬')
C2 = card(2, JP, 'পথ ২ · জাপান', 'স্পেসিফায়েড স্কিলড ওয়ার্কার (SSW)', 'jp_writing.jpg',
          ['ন্যূনতম যোগ্যতা <b>এসএসসি</b>', 'বয়স ১৮–৪৫', 'জাপানি ভাষা + দক্ষতা পরীক্ষা'], 'মন্ত্রণালয়ের SSW গাইডলাইন')
C3 = card(3, KR, 'পথ ৩ · দক্ষিণ কোরিয়া', 'ইপিএস (EPS)', 'seoul_street.png',
          ['শুধু <b>বোয়েসেল</b>-এর মাধ্যমে', 'বয়স ১৮–৩৯', 'কোরিয়ান ভাষা পরীক্ষায় পাস'], 'বোয়েসেল (boesl.gov.bd)')
ICON = {'loom': '<svg viewBox="0 0 120 120"><g fill="none" stroke="#151515" stroke-width="7" stroke-linecap="round"><path d="M20 20 V100 M100 20 V100 M20 30 H100 M20 90 H100"/><path d="M35 30 V90 M50 30 V90 M65 30 V90 M80 30 V90" stroke="#2453ff"/><path d="M20 55 H100 M20 70 H100" stroke="#d62d20"/></g></svg>',
        'needle': '<svg viewBox="0 0 120 120"><g fill="none" stroke-linecap="round"><path d="M95 15 L30 95" stroke="#151515" stroke-width="8"/><ellipse cx="90" cy="21" rx="5" ry="9" transform="rotate(40 90 21)" stroke="#151515" stroke-width="4"/><path d="M90 21 C60 40 100 70 55 80 S20 70 25 105" stroke="#2453ff" stroke-width="5"/></g></svg>',
        'plant': '<svg viewBox="0 0 120 120"><g stroke-linecap="round"><path d="M60 105 V45" stroke="#2f8a3a" stroke-width="8" fill="none"/><path d="M60 60 C30 60 22 38 25 25 C45 25 60 38 60 60 Z" fill="#3fae4d"/><path d="M60 50 C88 50 96 30 94 16 C74 16 60 28 60 50 Z" fill="#3fae4d"/><path d="M15 105 H105" stroke="#7a5a3a" stroke-width="9"/></g></svg>'}
notes = ''.join(f'<div class="note sm" id="hn{i}" style="left:{x}px;top:{y}px"><div class="tape"></div><div class="ic">{ICON[ic]}</div><div class="a">{t}</div></div>'
                for i, (ic, t, x, y) in enumerate([('loom', 'কাপড় বোনা', 60, 640), ('needle', 'সেলাই', 380, 700), ('plant', 'সবজি চাষ', 700, 640)]))
S = {'s1': (0, T['p1'] - 0.1), 's2': (T['p1'] - 0.1, T['p2'] - 0.1), 's3': (T['p2'] - 0.1, T['p3'] - 0.1), 's4': (T['p3'] - 0.1, RED[0]),
     's5': (RED[0], RED[1]), 's6': (RED[1], T['apni'] - 0.1), 's7': (T['apni'] - 0.1, DUR)}
def clip(k): a, b = S[k]; return f'id="{k}" class="clip layer" data-start="{round(a, 3)}" data-duration="{round(b - a, 3)}" data-track-index="1"'
html = f'''<!doctype html>
<html lang="bn"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face {{ font-family: Ador; src: url("assets/fonts/ador-bold.ttf"); font-weight: 700; }}
@font-face {{ font-family: Ador; src: url("assets/fonts/ador-semi.ttf"); font-weight: 600; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#f4f1e8; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Ador, sans-serif; font-weight:700; color:#151515; }}
.layer {{ position:absolute; inset:0; }}
#paper {{ background: radial-gradient(ellipse 85% 70% at 50% 45%, rgba(255,255,255,0) 55%, rgba(60,50,30,.22) 100%),
   linear-gradient(rgba(36,83,255,.13) 2px, transparent 2px), linear-gradient(90deg, rgba(36,83,255,.13) 2px, transparent 2px),
   linear-gradient(rgba(36,83,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(36,83,255,.06) 1px, transparent 1px), #f6f3ea;
   background-size: 100% 100%, 120px 120px, 120px 120px, 24px 24px, 24px 24px; }}
#redb {{ background: radial-gradient(ellipse at 50% 45%, #d8483a 0%, #b8322a 60%, #8f2620 100%); opacity:0; }}
#logo {{ position:absolute; left:54px; top:64px; width:150px; height:150px; border-radius:50%; border:6px solid #fff; background:#fff; overflow:hidden; box-shadow:0 8px 24px rgba(0,0,0,.25); }}
#logo img {{ width:100%; height:100%; object-fit:cover; }}
.photo {{ position:absolute; background:#fff; padding:16px 16px 70px; box-shadow:0 24px 48px rgba(0,0,0,.26); opacity:0; }}
.photo img {{ width:100%; height:100%; object-fit:cover; display:block; }}
.photo .lab {{ position:absolute; left:16px; right:16px; bottom:10px; text-align:center; font-size:44px; }}
.big {{ position:absolute; left:0; right:0; text-align:center; font-size:150px; line-height:1.1; color:#2453ff; opacity:0; }}
.note {{ position:absolute; background:#ffe98a; padding:40px 30px 26px; box-shadow:0 24px 40px rgba(0,0,0,.22); opacity:0; text-align:center; }}
.note .tape {{ position:absolute; left:50%; top:-24px; width:150px; height:50px; margin-left:-75px; background:rgba(255,255,255,.6); border:1px solid rgba(0,0,0,.06); transform:rotate(-4deg); }}
.note.sm {{ width:320px; }} .note .ic svg {{ width:150px; height:150px; }} .note .a {{ font-size:52px; line-height:1.2; }}
.note .b {{ font-size:96px; color:#2453ff; line-height:1.15; }}
.pcard {{ position:absolute; left:170px; top:250px; width:740px; height:240px; background:#fff; padding:14px; box-shadow:0 22px 44px rgba(0,0,0,.24); opacity:0; }}
.pcard img {{ width:100%; height:100%; object-fit:cover; display:block; }}
.board {{ position:absolute; left:80px; top:515px; width:900px; background:#fff; border-radius:26px; padding:30px 40px 20px; box-shadow:0 26px 56px rgba(0,0,0,.24); opacity:0; border-left:16px solid #2453ff; }}
.bh {{ display:flex; align-items:center; gap:28px; margin-bottom:12px; }}
.flag {{ width:150px; height:100px; flex:0 0 150px; box-shadow:0 4px 10px rgba(0,0,0,.15); }}
.bt {{ font-size:66px; line-height:1.1; }} .bs {{ font-size:38px; color:#555; font-weight:600; }}
.row {{ display:flex; align-items:center; gap:22px; height:84px; border-top:3px dashed rgba(36,83,255,.25); opacity:0; }}
.tick {{ flex:0 0 70px; height:70px; border-radius:50%; background:#2453ff; color:#fff; font-size:46px; text-align:center; line-height:76px; }}
.rt {{ flex:1; font-size:44px; line-height:1.15; white-space:nowrap; }} .rt b {{ color:#d62d20; }}
.src {{ margin-top:10px; padding-top:10px; border-top:3px solid rgba(21,21,21,.12); color:#666; font-size:28px; font-weight:600; opacity:0; }}
.key {{ position:absolute; left:340px; top:380px; width:400px; height:400px; opacity:0; }}
.redt {{ position:absolute; left:120px; right:120px; top:820px; text-align:center; color:#fff; font-size:104px; line-height:1.15; opacity:0; }}
.redt span {{ color:#ffe14d; }}
.stamp {{ position:absolute; border:10px solid #d62d20; color:#d62d20; border-radius:18px; padding:6px 36px 0; font-size:70px; line-height:1.2; background:rgba(255,255,255,.9); opacity:0; white-space:nowrap; }}
#cmt {{ position:absolute; left:90px; top:420px; width:860px; background:#fff; border-radius:30px; padding:30px 36px; box-shadow:0 22px 44px rgba(0,0,0,.22); opacity:0; display:flex; gap:24px; align-items:center; }}
#cmt .av {{ flex:0 0 96px; height:96px; border-radius:50%; background:#2453ff; color:#fff; font-size:56px; text-align:center; line-height:104px; }}
#cmt .tx {{ font-size:54px; line-height:1.2; }} #cmt .tx small {{ display:block; font-size:32px; color:#777; font-weight:600; }}
#saveI {{ position:absolute; left:420px; top:690px; width:240px; height:240px; opacity:0; }}
#disc {{ position:absolute; left:140px; right:140px; top:960px; text-align:center; font-size:34px; line-height:1.4; color:rgba(21,21,21,.6); font-weight:600; opacity:0; }}
#caps {{ position:absolute; left:110px; right:110px; top:1130px; height:130px; }}
.cap {{ position:absolute; left:0; right:0; top:0; text-align:center; font-size:88px; line-height:1.25; white-space:nowrap; }}
.cap span {{ display:inline-block; opacity:0; }} .cap .acc {{ color:#2453ff; }}
.cap.red {{ color:#fff; }} .cap.red .acc {{ color:#ffe14d; }}
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div id="bgL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="0"><div id="paper" class="layer"></div><div id="redb" class="layer"></div></div>
  <div {clip('s1')} data-layout-allow-overlap>
    <div class="photo" id="dip" style="left:250px;top:250px;width:580px;height:420px"><img src="assets/diploma.jpg"><div class="lab">এসএসসি পাস?</div></div>
    <div class="big" id="jpn" style="top:330px">জাপানে ✈</div>
    {notes}
  </div>
  <div {clip('s2')} data-layout-allow-overlap>{C1}</div>
  <div {clip('s3')} data-layout-allow-overlap>{C2}</div>
  <div {clip('s4')} data-layout-allow-overlap>{C3}</div>
  <div {clip('s5')}>
    <svg class="key" id="key" viewBox="0 0 200 200"><g fill="none" stroke="#ffe14d" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="100" r="36"/><path d="M96 100 H180 M150 100 V128 M172 100 V122"/></g></svg>
    <div class="redt" id="redt">আসল চাবি<br><span>ভাষা</span></div>
  </div>
  <div {clip('s6')} data-layout-allow-overlap>
    <div class="photo" id="ttc" style="left:170px;top:250px;width:740px;height:480px"><img src="assets/exam_class.jpg"><div class="lab">কাছের সরকারি টিটিসি · ভাষা কোর্স</div></div>
    <div class="stamp" id="noLang" style="left:150px;top:860px">"ভাষা লাগবে না" ✕</div>
  </div>
  <div {clip('s7')} data-layout-allow-overlap>
    <div id="cmt"><div class="av">আ</div><div class="tx"><small>আপনার কমেন্ট</small>আমি ___ যাওয়ার প্রস্তুতি নিচ্ছি</div></div>
    <svg id="saveI" viewBox="0 0 240 240"><path d="M60 30 H180 V214 L120 168 L60 214 Z" fill="#2453ff" stroke="#151515" stroke-width="10" stroke-linejoin="round"/></svg>
    <div id="disc">আমি কোনো এজেন্সি নই<br>আবেদনের আগে অফিসিয়াল নোটিশ দেখুন</div>
  </div>
  <div id="brand" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="2">
    <div id="logo"><img src="assets/logo_round.png"></div>
    <div id="caps">{caps}</div>
  </div>
</div>
<script>
const G = {json.dumps([[[w['s'], w['e']] for w in g] for g in groups])}, GE = {json.dumps(gend)};
const T = {json.dumps({k: round(v, 3) for k, v in T.items()})}, S = {json.dumps({k: [round(a, 3), round(b, 3)] for k, (a, b) in S.items()})};
const fit = () => document.querySelectorAll('.cap').forEach(c => {{ c.style.fontSize = '88px'; const k = c.clientWidth / c.scrollWidth; if (k < 1) c.style.fontSize = Math.floor(88 * k * 0.97) + 'px'; }});
fit(); if (document.fonts) document.fonts.ready.then(fit);
const tl = gsap.timeline({{ paused: true }});
const stamp = (s, t, r) => tl.fromTo(s, {{opacity:0, scale:2.6, rotation:r - 14}}, {{opacity:1, scale:1, rotation:r, duration:.24, ease:"power4.in"}}, t);
tl.fromTo("#logo", {{scale:.8}}, {{scale:1, duration:.4, ease:"back.out(1.8)"}}, 0);
// S1 hook: certificate, then three trades
tl.fromTo("#dip", {{opacity:1, scale:.92, rotation:-4}}, {{opacity:1, scale:1, rotation:-3, duration:.4, ease:"back.out(2)"}}, 0);
tl.to("#dip", {{opacity:0, y:-60, duration:.25}}, T.kapor - 0.9);
tl.fromTo("#jpn", {{opacity:0, x:-200}}, {{opacity:1, x:0, duration:.35, ease:"power3.out"}}, T.kapor - 0.75);
[["#hn0", T.kapor, -5], ["#hn1", T.selai, 3], ["#hn2", T.sobji, -2]].forEach(([s, t, r]) =>
  tl.fromTo(s, {{opacity:0, y:-260, rotation:r * 3}}, {{opacity:1, y:0, rotation:r, duration:.5, ease:"bounce.out"}}, t - 0.05));
// S2-S4 the three paths
const ROWS = {{1: [T.age1, T.jl1, T.cap, T.malik - 0.6], 2: [T.min, T.age2, T.skill - 0.5], 3: [T.boesl - 0.2, T.age3, T.kor]}};
[[1, "s2"], [2, "s3"], [3, "s4"]].forEach(([i, k]) => {{
  const s0 = S[k][0];
  tl.fromTo("#ph" + i, {{opacity:0, y:-120, rotation:-6}}, {{opacity:1, y:0, rotation:-2, duration:.45, ease:"back.out(1.6)"}}, s0 + 0.05);
  tl.fromTo("#b" + i, {{opacity:0, y:240}}, {{opacity:1, y:0, duration:.45, ease:"power3.out"}}, s0 + 0.2);
  tl.fromTo("#src" + i, {{opacity:0}}, {{opacity:1, duration:.3}}, s0 + 0.6);
  ROWS[i].forEach((t, j) => tl.fromTo("#k" + i + "r" + j, {{opacity:0, x:160}}, {{opacity:1, x:0, duration:.3, ease:"power3.out"}}, t - 0.05));
  tl.to("#ph" + i, {{scale:1.04, duration:S[k][1] - s0, ease:"none"}}, s0 + 0.5);
}});
// S5 red block: the key is language
tl.to("#redb", {{opacity:1, duration:.18}}, S.s5[0]); tl.to("#redb", {{opacity:0, duration:.25}}, S.s5[1]);
tl.fromTo("#key", {{opacity:0, rotation:-40, scale:.5}}, {{opacity:1, rotation:0, scale:1, duration:.45, ease:"back.out(2)"}}, S.s5[0] + 0.1);
tl.fromTo("#redt", {{opacity:0, scale:1.6}}, {{opacity:1, scale:1, duration:.3, ease:"power4.in"}}, T.chabi - 0.05);
// S6 TTC + dalal warning
tl.fromTo("#ttc", {{opacity:0, y:120, rotation:4}}, {{opacity:1, y:0, rotation:2, duration:.45, ease:"back.out(1.6)"}}, S.s6[0] + 0.1);
tl.to("#ttc", {{scale:1.04, duration:2.5, ease:"none"}}, S.s6[0] + 0.5);
stamp("#noLang", T.dalal - 0.1, -6);
// S7 end: comment + save
tl.fromTo("#cmt", {{opacity:0, y:120}}, {{opacity:1, y:0, duration:.4, ease:"back.out(1.8)"}}, S.s7[0] + 0.1);
tl.fromTo("#saveI", {{opacity:0, scale:.3, rotation:-20}}, {{opacity:1, scale:1, rotation:0, duration:.4, ease:"back.out(2.4)"}}, T.save - 0.1);
tl.fromTo("#disc", {{opacity:0}}, {{opacity:1, duration:.4}}, T.save + 0.3);
// kinetic captions: word-by-word blur-in, one line
G.forEach((g, i) => {{
  g.forEach((w, k) => tl.fromTo("#c" + i + "w" + k, {{opacity:0, y:26, filter:"blur(10px)"}}, {{opacity:1, y:0, filter:"blur(0px)", duration:.22, ease:"power3.out"}}, Math.max(0, w[0] - 0.06)));
  tl.to("#c" + i + " span", {{opacity:0, duration:.12}}, GE[i] - 0.1);
}});
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl; tl.seek(0);
</script></body></html>'''
open(os.path.join(hf, 'index.html'), 'w', encoding='utf-8').write(html)
json.dump({'dur': DUR, 'T': T, 'S': S, 'groups': [' '.join(w['w'] for w in g) for g in groups]}, open('work/timing.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('DUR', DUR, 'groups', len(groups), 'VL', VL)
