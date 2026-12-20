#!/usr/bin/env python3
"""Short 22 Dec 2026: দালাল চেনার ৫ লক্ষণ. Paper Grid style, 9:16 (1080x1920), HyperFrames.
Voice = new hook (work/hook.mp3) + Europe guide section 5 from "এক," (../europe-permit/voice/l6.mp3) + new end line (work/end.mp3).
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
LEAD, GAP1, GAP2 = 0.2, 0.35, 0.45
hw, sw, ew = words_of('work/hook.json'), words_of('../europe-permit/voice/l6.json')[6:], words_of('work/end.json')
hook = dec('work/hook.mp3')[: int((hw[-1]['e'] + 0.12) * SR)]
a0 = sw[0]['s'] - 0.06; seg = dec('../europe-permit/voice/l6.mp3')[int(a0 * SR): int((sw[-1]['e'] + 0.15) * SR)]
end = dec('work/end.mp3')[: int((ew[-1]['e'] + 0.15) * SR)]
T_SEG = LEAD + len(hook) / SR + GAP1; T_END = T_SEG + len(seg) / SR + GAP2
voice = np.concatenate([np.zeros(int(LEAD * SR)), hook, np.zeros(int(GAP1 * SR)), seg, np.zeros(int(GAP2 * SR)), end])
W = [dict(w, s=round(w['s'] + LEAD, 3), e=round(w['e'] + LEAD, 3)) for w in hw]
W += [dict(w, s=round(w['s'] - a0 + T_SEG, 3), e=round(w['e'] - a0 + T_SEG, 3)) for w in sw]
W += [dict(w, s=round(w['s'] + T_END, 3), e=round(w['e'] + T_END, 3)) for w in ew]
VEND = len(voice) / SR; DUR = round(VEND + 2.2, 2)
def at(word, n=1):  # start time of the n-th occurrence of a word
    k = 0
    for w in W:
        if w['w'].startswith(word):
            k += 1
            if k == n: return w['s']
    raise KeyError(word)
T = {k: at(*v) if isinstance(v, tuple) else at(v) for k, v in {
    'sabdhan': 'সাবধান', 'karon': 'কারণ', 'niyog': 'নিয়োগকর্তা', 'dalal': ('দালাল', 1),
    'p1': 'এক,', 'p2': 'দুই,', 'p3': 'তিন,', 'p4': 'চার,', 'p5': 'পাঁচ,', 'ekta': 'একটাও', 'thamun': 'থামুন',
    'puro': 'পুরো', 'save': 'সেভ'}.items()}
T['puro'] = [w['s'] for w in W if w['w'] == 'পুরো'][-1]
RED = ([w['s'] for w in W if w['w'] == 'এর'][-1] - 0.12, T_END - 0.15)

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
mus = music('nebula.mp3', 20.0, 0, T_END + 0.5, 0.8, 1.2) + music('level.mp3', 20.0, T_END - 0.6, DUR, 1.0, 2.0)
write('work/m.wav', mus, 2); mus *= 10 ** ((VL - 22 - lufs('work/m.wav')) / 20)
d0, d1 = int((T['thamun'] - 0.55) * SR), int((T['thamun'] - 0.05) * SR)  # 0.5 s hush before the payoff
env = np.ones(N); env[d0:d1] = 0.12; env[d0 - 2400:d0] = np.linspace(1, .12, 2400); env[d1:d1 + 9600] = np.linspace(.12, 1, 9600); mus *= env[:, None]
st = np.stack([v, v], 1) + mus
for name, t, lvl, kw in [('trans_small_sweep', T_SEG - 0.12, -16, {}), ('acc_short_bass_hit', T['sabdhan'] + 0.05, -12, {}),
                         ('acc_short_bass_hit', RED[0] + 0.05, -12, {}), ('acc_reverse_impact', T['thamun'], -11, {'max_len': 3.0, 'fade_out': .5}),
                         ('trans_small_sweep', T_END - 0.15, -17, {})]:
    place(st, load_sfx(name, VL, lvl, **kw), t)
write('work/raw.wav', st, 2)
run('ffmpeg', '-v', 'error', '-y', '-i', 'work/raw.wav', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', 'work/mix.wav')
for f in (vpath, vproc, 'work/m.wav', 'work/raw.wav'): os.remove(f)

# ---------- 3. composition ----------
hf = 'hf'; os.makedirs(os.path.join(hf, 'assets', 'fonts'), exist_ok=True)
AG = '../agency-check/hf'
for f in ('package.json', 'hyperframes.json'): shutil.copy(os.path.join(AG, f), hf)
json.dump({'id': 'dalal-short', 'name': 'dalal-short'}, open(os.path.join(hf, 'meta.json'), 'w'))
shutil.copy(os.path.join(AG, 'assets', 'logo_round.png'), os.path.join(hf, 'assets'))
for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(AG, 'assets', 'fonts', f), os.path.join(hf, 'assets', 'fonts'))
shutil.copy('../europe-permit/thumbnail-v2.jpg', os.path.join(hf, 'assets', 'guide.jpg'))

# caption groups: one line, at most 4 words, break after punctuation
ACC = ('নিয়োগকর্তা', 'সাবধান', 'পারমিট', 'টাকা', 'হোয়াটসঅ্যাপে', 'বিএমইটি', 'থামুন', 'নাম', 'ঠিকানা', 'চুক্তি', 'আসল', 'সেভ', 'গাইড', 'এক,', 'দুই,', 'তিন,', 'চার,', 'পাঁচ,')
groups, cur = [], []
for w in W:
    cur.append(w)
    if len(cur) == 4 or w['w'][-1] in '।?,' and len(cur) >= 2 or w['w'][-1] in '।?': groups.append(cur); cur = []
if cur: groups.append(cur)
gend = [round(min(groups[i + 1][0]['s'], g[-1]['e'] + 0.5) if i + 1 < len(groups) else DUR - 0.05, 3) for i, g in enumerate(groups)]
caps = ''.join('<div class="cap%s" id="c%d">%s</div>' % (' red' if RED[0] <= g[0]['s'] < RED[1] else '', i,
        ' '.join('<span id="c%dw%d"%s>%s</span>' % (i, k, ' class="acc"' if any(w['w'].startswith(a) for a in ACC) else '', w['w']) for k, w in enumerate(g)))
        for i, g in enumerate(groups))
rows = [('কোম্পানির নাম-ঠিকানা দেয় না', T['p1']), ('"পারমিট আমি বানিয়ে দেবো"', T['p2']), ('চুক্তির আগেই পুরো টাকা চায়', T['p3']),
        ('কাগজ শুধু হোয়াটসঅ্যাপে ছবি', T['p4']), ('"বিএমইটি ক্লিয়ারেন্স লাগবে না"', T['p5'])]
BN = '১২৩৪৫'
rows_html = ''.join(f'<div class="row" id="r{i}"><div class="num">{BN[i]}</div><div class="rt">{t}</div><div class="x" id="x{i}">✕</div></div>' for i, (t, _) in enumerate(rows))
S3 = T_SEG - 0.1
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
.chat {{ position:absolute; left:80px; top:400px; width:780px; background:#dcf8c6; border-radius:34px 34px 34px 8px; padding:30px 40px 24px; box-shadow:0 22px 44px rgba(0,0,0,.22); opacity:0; }}
.chat .who {{ font-size:34px; color:#4c6b55; font-weight:600; }}
.chat .txt {{ font-size:74px; line-height:1.2; }}
.chat .tm {{ text-align:right; font-size:28px; color:#6b8a73; font-weight:600; }}
.strike {{ position:absolute; left:70px; top:540px; width:820px; height:16px; background:#d62d20; border-radius:8px; transform-origin:0 50%; transform:rotate(-8deg) scaleX(0); }}
.stamp {{ position:absolute; border:10px solid #d62d20; color:#d62d20; border-radius:18px; padding:6px 40px 0; font-size:110px; line-height:1.15; background:rgba(255,255,255,.85); opacity:0; white-space:nowrap; }}
.note {{ position:absolute; background:#ffe98a; padding:44px 46px 34px; box-shadow:0 24px 40px rgba(0,0,0,.22); opacity:0; text-align:center; }}
.note .tape {{ position:absolute; left:50%; top:-26px; width:200px; height:54px; margin-left:-100px; background:rgba(255,255,255,.6); border:1px solid rgba(0,0,0,.06); transform:rotate(-4deg); }}
.note .a {{ font-size:58px; line-height:1.2; }} .note .b {{ font-size:112px; color:#2453ff; line-height:1.15; }}
.note.pink {{ background:#ffc9c2; }} .note.pink .b {{ color:#d62d20; font-size:84px; }}
#clip {{ position:absolute; left:60px; top:262px; width:860px; height:795px; background:#fff; border-radius:24px; box-shadow:0 28px 60px rgba(0,0,0,.25); border-top:70px solid #6b4a2b; opacity:0; padding:36px 40px 0; }}
#clip .clamp {{ position:absolute; left:50%; top:-96px; width:260px; height:70px; margin-left:-130px; background:#b9bcc2; border-radius:14px; box-shadow:inset 0 -6px 0 rgba(0,0,0,.18); }}
#clip h2 {{ font-size:64px; text-align:center; margin-bottom:14px; }} #clip h2 span {{ color:#d62d20; }}
.row {{ display:flex; align-items:center; gap:24px; height:114px; border-bottom:3px dashed rgba(36,83,255,.25); opacity:0; }}
.row .num {{ flex:0 0 86px; height:86px; border-radius:50%; background:#2453ff; color:#fff; font-size:58px; text-align:center; line-height:96px; }}
.row .rt {{ flex:1; font-size:46px; line-height:1.15; }}
.row .x {{ flex:0 0 86px; height:86px; border:7px solid #d62d20; border-radius:14px; color:#d62d20; font-size:62px; text-align:center; line-height:78px; opacity:0; }}
.row.done .rt {{ color:#7a7a7a; }}
#hand {{ position:absolute; left:640px; top:860px; font-size:150px; color:#fff; opacity:0; }}
#guide {{ position:absolute; left:110px; top:330px; width:760px; background:#fff; padding:16px; box-shadow:0 26px 50px rgba(0,0,0,.28); opacity:0; }}
#guide img {{ width:100%; display:block; }}
#guide .lab {{ position:absolute; left:34px; bottom:34px; background:#151515; color:#fff; font-size:40px; padding:10px 24px 4px; border-left:10px solid #2453ff; }}
#arrow {{ position:absolute; left:420px; top:810px; width:140px; height:150px; opacity:0; }}
#saveI {{ position:absolute; left:370px; top:500px; width:240px; height:240px; opacity:0; }}
#disc {{ position:absolute; left:60px; right:60px; top:800px; text-align:center; font-size:34px; line-height:1.4; color:rgba(21,21,21,.6); font-weight:600; opacity:0; }}
#caps {{ position:absolute; left:80px; right:160px; top:1075px; height:130px; }}
.cap {{ position:absolute; left:0; right:0; top:0; text-align:center; font-size:88px; line-height:1.25; white-space:nowrap; }}
.cap span {{ display:inline-block; opacity:0; }} .cap .acc {{ color:#2453ff; }}
.cap.red {{ color:#fff; }} .cap.red .acc {{ color:#ffe14d; }}
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div id="bgL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="0"><div id="paper" class="layer"></div><div id="redb" class="layer"></div></div>
  <div id="s1" class="clip layer" data-start="0" data-duration="{round(T['karon'] - 0.05, 3)}" data-track-index="1">
    <div class="chat" id="chat"><div class="who">একজন দালাল</div><div class="txt">পারমিট আমি বানিয়ে দেবো ✓</div><div class="tm">১০:৪২ ✓✓</div></div>
    <div class="strike" id="strike"></div>
    <div class="stamp" id="stS" style="left:250px;top:800px">সাবধান</div>
  </div>
  <div id="s2" class="clip layer" data-start="{round(T['karon'] - 0.05, 3)}" data-duration="{round(S3 - T['karon'] + 0.05, 3)}" data-track-index="1">
    <div class="note" id="n1" style="left:90px;top:360px;width:800px"><div class="tape"></div><div class="a">পারমিটের আবেদন করে</div><div class="b">নিয়োগকর্তা</div></div>
    <div class="note pink" id="n2" style="left:250px;top:800px;width:480px"><div class="tape"></div><div class="b">দালাল নয়</div></div>
  </div>
  <div id="s3" class="clip layer" data-start="{round(S3, 3)}" data-duration="{round(RED[0] - S3, 3)}" data-track-index="1">
    <div id="clip"><div class="clamp"></div><h2>দালাল চেনার <span>৫ লক্ষণ</span></h2>{rows_html}</div>
  </div>
  <div id="s4" class="clip layer" data-start="{round(RED[0], 3)}" data-duration="{round(RED[1] - RED[0], 3)}" data-track-index="1">
    <div class="stamp" id="stT" style="left:200px;top:560px;border-color:#fff;color:#fff;background:transparent;font-size:150px">থামুন ✋</div>
  </div>
  <div id="s5" class="clip layer" data-start="{round(RED[1], 3)}" data-duration="{round(DUR - RED[1], 3)}" data-track-index="1">
    <div id="guide"><img src="assets/guide.jpg"></div>
    <svg id="arrow" viewBox="0 0 140 150"><path d="M70 6 V110 M22 70 L70 124 L118 70" fill="none" stroke="#2453ff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <svg id="saveI" viewBox="0 0 240 240"><path d="M60 30 H180 V214 L120 168 L60 214 Z" fill="#2453ff" stroke="#151515" stroke-width="10" stroke-linejoin="round"/></svg>
    <div id="disc">সূত্র: বিএমইটি, সংশ্লিষ্ট দেশের দূতাবাস • আমি কোনো এজেন্সি নই</div>
  </div>
  <div id="brand" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="2">
    <div id="logo"><img src="assets/logo_round.png"></div>
    <div id="caps">{caps}</div>
  </div>
</div>
<script>
const G = {json.dumps([[[w['s'], w['e']] for w in g] for g in groups])}, GE = {json.dumps(gend)};
const T = {json.dumps({k: round(v, 3) for k, v in T.items()})}, ROWS = {json.dumps([round(t, 3) for _, t in rows])};
const RED = {json.dumps([round(RED[0], 3), round(RED[1], 3)])}, S3 = {S3:.3f}, DUR = {DUR};
const fit = () => document.querySelectorAll('.cap').forEach(c => {{ c.style.fontSize = '88px'; const k = c.clientWidth / c.scrollWidth; if (k < 1) c.style.fontSize = Math.floor(88 * k * 0.97) + 'px'; }});
fit(); if (document.fonts) document.fonts.ready.then(fit);
const tl = gsap.timeline({{ paused: true }});
const pop = (s, t, f) => tl.fromTo(s, Object.assign({{opacity:0, scale:.6}}, f || {{}}), {{opacity:1, scale:1, y:0, x:0, duration:.34, ease:"back.out(2)"}}, t);
const stamp = (s, t, r) => tl.fromTo(s, {{opacity:0, scale:2.6, rotation:r - 14}}, {{opacity:1, scale:1, rotation:r, duration:.24, ease:"power4.in"}}, t);
tl.fromTo("#logo", {{scale:.8}}, {{scale:1, duration:.4, ease:"back.out(1.8)"}}, 0);
// S1 the dalal's promise, crossed out
tl.fromTo("#chat", {{opacity:1, scale:.94}}, {{opacity:1, scale:1, duration:.4, ease:"back.out(2)"}}, 0);
tl.to("#strike", {{scaleX:1, rotation:-8, duration:.3, ease:"power3.out"}}, T.sabdhan - 0.4);
stamp("#stS", T.sabdhan, -10);
// S2 who really applies
tl.fromTo("#n1", {{opacity:0, y:-260, rotation:-9}}, {{opacity:1, y:0, rotation:-2, duration:.5, ease:"bounce.out"}}, T.karon);
tl.fromTo("#n2", {{opacity:0, y:-200, rotation:8}}, {{opacity:1, y:0, rotation:4, duration:.45, ease:"bounce.out"}}, T.dalal - 0.05);
// S3 checklist
tl.fromTo("#clip", {{opacity:0, y:260, rotation:3}}, {{opacity:1, y:0, rotation:0, duration:.45, ease:"power3.out"}}, S3);
ROWS.forEach((t, i) => {{
  tl.fromTo("#r" + i, {{opacity:0, x:160}}, {{opacity:1, x:0, duration:.3, ease:"power3.out"}}, t);
  tl.fromTo("#x" + i, {{opacity:0, scale:2.2}}, {{opacity:1, scale:1, duration:.22, ease:"power4.in"}}, t + 0.45);
  if (i) tl.set("#r" + (i - 1), {{className:"row done"}}, t);
}});
tl.to("#clip", {{scale:.96, duration:2, ease:"none"}}, ROWS[4] + 0.6);
// S4 red block
tl.to("#redb", {{opacity:1, duration:.18}}, RED[0]); tl.to("#redb", {{opacity:0, duration:.25}}, RED[1]);
stamp("#stT", T.thamun, -6);
// S5 end card
pop("#guide", RED[1] + 0.1, {{y:120, rotation:-3}}); tl.to("#guide", {{rotation:-2, duration:.01}}, RED[1] + 0.45);
tl.fromTo("#arrow", {{opacity:0, y:-40}}, {{opacity:1, y:0, duration:.35, ease:"power2.out"}}, T.puro + 0.9);
tl.to("#arrow", {{y:30, duration:.4, yoyo:true, repeat:3, ease:"sine.inOut"}}, T.puro + 1.3);
tl.to(["#guide", "#arrow"], {{opacity:0, y:-40, duration:.25}}, T.save - 0.35);
tl.fromTo("#saveI", {{opacity:0, scale:.3, rotation:-20}}, {{opacity:1, scale:1, rotation:0, duration:.4, ease:"back.out(2.4)"}}, T.save - 0.1);
tl.fromTo("#disc", {{opacity:0}}, {{opacity:1, duration:.4}}, T.save + 0.4);
// kinetic captions: word-by-word blur-in, one line
G.forEach((g, i) => {{
  g.forEach((w, k) => tl.fromTo("#c" + i + "w" + k, {{opacity:0, y:26, filter:"blur(10px)"}}, {{opacity:1, y:0, filter:"blur(0px)", duration:.22, ease:"power3.out"}}, Math.max(0, w[0] - 0.06)));
  tl.to("#c" + i + " span", {{opacity:0, duration:.12}}, GE[i] - 0.1);
}});
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl; tl.seek(0);
</script></body></html>'''
open(os.path.join(hf, 'index.html'), 'w', encoding='utf-8').write(html)
json.dump({'dur': DUR, 'T': T, 'red': RED, 'groups': [' '.join(w['w'] for w in g) for g in groups]}, open('work/timing.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('DUR', DUR, 'T_SEG', round(T_SEG, 2), 'T_END', round(T_END, 2), 'groups', len(groups), 'VL', VL)
