#!/usr/bin/env python3
"""Caregiver Shorts rebuilt in Breaking Update style (style 13), brand green/gold, logo only.
Voice = the Amin v4 hook + the long-video cut (same as make.py). Scenes per Short live in SCENES.
usage: python breaking.py A   -> work/A/bu (HyperFrames project) + work/A/bu_mix.wav"""
import json, os, sys, shutil
import numpy as np
import make  # chdirs to caregiver-shorts
from make import dec, write, lufs, run, align_words, piece_words, SR, SRC_V
sys.path.insert(0, os.path.join(make.HERE, '..', '..', 'sfx-kit'))
from sfxkit import load_sfx, place

AG = '../agency-check/hf/assets'
PH = '../caregiver-edit/assets/photos'
TAIL = 4.4  # end card after the last word

def voice_and_words(cfg):
    W = os.path.join('work', cfg['id'])
    hw = align_words(json.load(open(os.path.join(W, 'hook.json'), encoding='utf-8')))
    h_s, h_e = hw[0]['s'], hw[-1]['e']
    hook = dec(os.path.join(W, 'hook.mp3'))[int(max(0, h_s - 0.04) * SR): int((h_e + 0.12) * SR)]
    a, b = cfg['seg']
    seg = dec(SRC_V)[int((a - 0.06) * SR): int((b + 0.12) * SR)]
    LEAD, GAP = 0.2, 0.35
    t_seg = LEAD + len(hook) / SR + GAP
    voice = np.concatenate([np.zeros(int(LEAD * SR)), hook, np.zeros(int(GAP * SR)), seg])
    words = [{'w': w['w'], 's': round(LEAD + w['s'] - max(0, h_s - 0.04), 3), 'e': round(LEAD + w['e'] - max(0, h_s - 0.04), 3)} for w in hw]
    words += [{'w': w['w'], 's': round(t_seg + 0.06 + w['s'] - a, 3), 'e': round(t_seg + 0.06 + w['e'] - a, 3)} for w in piece_words(a, b)]
    return voice, words

def mix(W, voice, DUR, fx_events):
    vpath, vproc = os.path.join(W, 'bv.wav'), os.path.join(W, 'bv_p.wav')
    write(vpath, voice)
    run('ffmpeg', '-v', 'error', '-y', '-i', vpath, '-af', 'highpass=f=80,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2', '-ar', str(SR), vproc)
    v = dec(vproc); N = int(DUR * SR); v = np.pad(v, (0, max(0, N - len(v))))[:N]
    VL = lufs(vproc)
    # original bed: Dm-Bb-C-A pads + 8th pulse at 96 bpm (news energy), ~22 LU under the voice
    t = np.arange(N) / SR; note = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]; bar = 4 * 60 / 96; mus = np.zeros(N)
    for i in range(int(DUR / bar) + 1):
        a0 = int(i * bar * SR); a1 = min(N, int((i + 1) * bar * SR))
        if a0 >= N: break
        tt = t[a0:a1] - t[a0]; env = np.minimum(1, tt / .5) * np.minimum(1, (bar - tt) / .5)
        for m in chords[i % 4]:
            f = note(m); mus[a0:a1] += env * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt + .5)) * .08
        for k in range(8):
            p0 = a0 + int(k * bar / 8 * SR); p1 = min(a1, p0 + int(.16 * SR))
            if p0 >= a1: break
            pt = t[p0:p1] - t[p0]; mus[p0:p1] += np.exp(-pt * 30) * np.sin(2 * np.pi * note(chords[i % 4][0] - 12) * pt) * .4
    mus = np.convolve(mus, np.ones(24) / 24, mode='same')
    fade = np.ones(N); fade[:SR // 2] = np.linspace(0, 1, SR // 2); fade[-int(1.5 * SR):] = np.linspace(1, 0, int(1.5 * SR)); mus *= fade
    mp = os.path.join(W, 'bmus.wav'); write(mp, mus); mus *= 10 ** ((VL - 22 - lufs(mp)) / 20)
    st = np.stack([v + mus, v + np.roll(mus, 240)], 1)
    for name, at, lvl, kw in fx_events:
        place(st, load_sfx(name, VL, lvl, **kw), at)
    raw = os.path.join(W, 'bmix_raw.wav'); write(raw, st, 2)
    out = os.path.join(W, 'bu_mix.wav')
    run('ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', out)
    for f in (vpath, vproc, mp, raw): os.remove(f)

CSS = '''
@font-face { font-family: Ador; src: url("assets/fonts/ador-bold.ttf"); font-weight: 700; }
@font-face { font-family: Ador; src: url("assets/fonts/ador-semi.ttf"); font-weight: 600; }
:root { --g:#072016; --g2:#0f3a28; --gold:#E7C037; --ink:#fff; }
* { margin:0; padding:0; box-sizing:border-box; }
html, body { width:1080px; height:1920px; overflow:hidden; background:var(--g); }
#root { position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Ador, sans-serif; font-weight:700; color:var(--ink); }
.layer { position:absolute; inset:0; }
#bg { background: radial-gradient(ellipse 70% 45% at 50% 48%, #11432e 0%, rgba(7,32,22,0) 70%),
   repeating-linear-gradient(135deg, rgba(231,192,55,.045) 0 2px, transparent 2px 46px), var(--g); }
#bgGrid { position:absolute; left:-200px; right:-200px; bottom:0; height:520px; perspective:600px; overflow:hidden; }
#bgGrid .plane { position:absolute; left:0; right:0; bottom:-200px; height:900px; transform-origin:50% 100%; transform:rotateX(68deg);
   background-image: linear-gradient(rgba(231,192,55,.22) 2px, transparent 2px), linear-gradient(90deg, rgba(231,192,55,.22) 2px, transparent 2px);
   background-size: 90px 90px; -webkit-mask-image: linear-gradient(to top, #000 10%, transparent 85%); mask-image: linear-gradient(to top, #000 10%, transparent 85%); }
#logo { position:absolute; left:54px; top:64px; width:150px; height:150px; border-radius:50%; border:6px solid #fff; background:#fff; overflow:hidden; box-shadow:0 8px 30px rgba(0,0,0,.4); }
#logo img { width:100%; height:100%; object-fit:cover; }
#pip { position:absolute; right:52px; top:350px; width:250px; height:250px; border-radius:50%; border:8px solid var(--gold); overflow:hidden; background:#f1e6d2; box-shadow:0 14px 40px rgba(0,0,0,.5); opacity:0; }
#pip img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transform:scale(1.08) translateY(6px); }
#pipTalk { opacity:0; }
.pill { position:absolute; left:60px; top:376px; padding:10px 40px 4px; background:var(--gold); color:var(--g); font-size:72px; border-radius:14px; box-shadow:0 10px 0 #b8952a; opacity:0; white-space:nowrap; }
.pill.red { background:#fff; }
.head { position:absolute; left:60px; right:130px; text-align:center; font-size:92px; line-height:1.15; opacity:0; text-shadow:0 6px 24px rgba(0,0,0,.45); }
.head.narrow { right:330px; text-align:left; font-size:84px; }
.gold { color:var(--gold); }
.card { position:absolute; left:60px; right:130px; background:#fff; color:#15251d; border-radius:26px; padding:26px 34px 22px; box-shadow:0 18px 50px rgba(0,0,0,.45); opacity:0; }
.photo { position:absolute; left:70px; right:140px; height:470px; background:#fff; padding:14px; border-radius:20px; box-shadow:0 18px 50px rgba(0,0,0,.5); opacity:0; }
.photo img { width:100%; height:100%; object-fit:cover; border-radius:10px; display:block; }
.photo .lab { position:absolute; left:34px; bottom:34px; background:var(--g); color:#fff; font-size:44px; padding:10px 26px 4px; border-radius:10px; border-left:10px solid var(--gold); }
.photo .src { position:absolute; right:30px; top:28px; font-size:24px; color:#fff; background:rgba(0,0,0,.45); padding:4px 12px; border-radius:8px; font-weight:600; }
.cal { position:absolute; left:250px; width:500px; background:#fff; border-radius:28px; overflow:hidden; text-align:center; box-shadow:0 18px 50px rgba(0,0,0,.5); opacity:0; color:var(--g); }
.cal .top { background:var(--gold); font-size:64px; padding:16px 0 6px; }
.cal .num { font-size:250px; line-height:1.05; padding-top:10px; }
.cal .yr { font-size:56px; padding-bottom:20px; color:#3b5146; }
.stamp { position:absolute; padding:14px 46px 6px; border:9px solid var(--gold); color:var(--gold); font-size:96px; border-radius:18px; background:rgba(7,32,22,.9); opacity:0; }
.row { position:absolute; left:100px; right:100px; font-size:70px; display:flex; align-items:center; gap:28px; opacity:0; }
.row .bx { flex:0 0 84px; height:84px; border:7px solid var(--gold); border-radius:16px; color:var(--gold); text-align:center; line-height:80px; font-size:62px; }
.row .bx.ok { background:var(--gold); color:var(--g); }
.badge { position:absolute; left:60px; right:130px; background:var(--g2); color:#fff; border:6px solid var(--gold); border-radius:24px; font-size:56px; text-align:center; padding:22px 20px 14px; opacity:0; box-shadow:0 14px 40px rgba(0,0,0,.45); }
.chat { position:absolute; left:70px; right:150px; background:#e9fbe1; color:#15251d; border-radius:30px 30px 30px 6px; padding:24px 32px 18px; box-shadow:0 14px 40px rgba(0,0,0,.45); opacity:0; }
.chat .who { font-size:32px; color:#4d6b5a; font-weight:600; }
.chat .txt { font-size:62px; line-height:1.2; }
.bigX { position:absolute; text-align:center; font-size:330px; line-height:1; color:var(--gold); text-shadow:0 0 30px rgba(0,0,0,.7); opacity:0; }
.big { position:absolute; left:0; right:70px; text-align:center; opacity:0; }
.big .n { font-size:300px; line-height:1; color:var(--gold); text-shadow:0 14px 0 #b8952a; }
.big .t { font-size:84px; margin-top:-20px; }
.chips { position:absolute; left:60px; right:130px; display:flex; gap:22px; justify-content:center; }
.chip { background:#fff; color:var(--g); font-size:56px; padding:14px 30px 6px; border-radius:50px; opacity:0; border:5px solid var(--gold); }
#end { position:absolute; inset:0; background:var(--g); opacity:0; }
#endLogo { position:absolute; left:370px; top:430px; width:340px; height:340px; border-radius:50%; border:12px solid #fff; overflow:hidden; background:#fff; }
#endLogo img { width:100%; height:100%; object-fit:cover; }
#endTitle { position:absolute; left:60px; right:60px; top:820px; text-align:center; font-size:66px; line-height:1.2; }
#followBtn { position:absolute; left:290px; top:1020px; width:500px; height:120px; border-radius:60px; background:var(--gold); color:var(--g); font-size:64px; text-align:center; line-height:128px; }
#followDone { position:absolute; inset:0; border-radius:60px; background:#fff; color:var(--g); opacity:0; }
#cursor { position:absolute; left:640px; top:1230px; width:70px; height:96px; opacity:0; filter:drop-shadow(0 4px 8px rgba(0,0,0,.5)); }
#disc { position:absolute; left:80px; right:80px; top:1190px; text-align:center; font-size:34px; line-height:1.4; color:rgba(255,255,255,.78); font-weight:600; }
#caps { position:absolute; left:60px; right:130px; top:1300px; height:120px; }
.cap { position:absolute; left:0; right:0; top:0; text-align:center; font-size:66px; line-height:1.2; opacity:0;
   text-shadow: -4px -4px 0 #04130d, 4px -4px 0 #04130d, -4px 4px 0 #04130d, 4px 4px 0 #04130d, 0 6px 18px rgba(0,0,0,.6); }
.cap span.on { color:var(--gold); }
'''

JS_HELPERS = '''
const tl = gsap.timeline({ paused: true });
const pop = (sel, t, from) => tl.fromTo(sel, Object.assign({opacity:0, scale:.6}, from||{}), {opacity:1, scale:1, x:0, y:0, duration:.32, ease:"back.out(2)"}, t);
const slam = (sel, t) => tl.fromTo(sel, {opacity:0, x:-500}, {opacity:1, x:0, duration:.28, ease:"power4.out"}, t);
const fadeUp = (sel, t) => tl.fromTo(sel, {opacity:0, y:40}, {opacity:1, y:0, duration:.35, ease:"power3.out"}, t);
const out = (sel, t) => tl.to(sel, {opacity:0, y:-30, duration:.22, ease:"power2.in"}, t);
const stamp = (sel, t, rot) => tl.fromTo(sel, {opacity:0, scale:2.4, rotation:rot}, {opacity:1, scale:1, rotation:rot, duration:.25, ease:"power4.in"}, t);
const rowIn = (sel, t) => tl.fromTo(sel, {opacity:0, x:220}, {opacity:1, x:0, duration:.3, ease:"power3.out"}, t);
const kb = (sel, t0, t1) => tl.fromTo(sel + " img", {scale:1.0}, {scale:1.12, duration:t1 - t0, ease:"none"}, t0);
'''

# ---------- per-Short scenes: (sections, html, js, pip windows, sfx, photos, end title) ----------
def scenes_A():
    S = [0, 6.3, 18.8, 34.15, 39.5]   # hook | rule 2025 | people already in UK | not for nurses | warning
    html = f'''
  <div id="s1" class="clip layer" data-start="0" data-duration="{S[1]}" data-track-index="1">
    <div class="pill" id="p1">নতুন নিয়ম</div>
    <div class="photo" id="ph1" style="top:520px"><img src="assets/bigben_blue.jpg"><div class="lab">যুক্তরাজ্য (UK)</div></div>
    <div class="chat" id="ch1" style="top:1010px"><div class="who">একজন এজেন্ট বলছে…</div><div class="txt">UK-তে কেয়ারগিভার ভিসা করে দেবো!</div></div>
    <div class="head" id="h1" style="top:600px">আগে <span class="gold">নিয়মটা</span><br>জেনে নিন</div>
  </div>
  <div id="s2" class="clip layer" data-start="{S[1]}" data-duration="{round(S[2]-S[1],3)}" data-track-index="1">
    <div class="pill" id="p2">যেদিন থেকে</div>
    <div class="cal" id="cal1" style="top:560px"><div class="top">জুলাই</div><div class="num">২২</div><div class="yr">২০২৫</div></div>
    <div class="head narrow" id="h2" style="top:560px">বিদেশ থেকে<br><span class="gold">নতুন আবেদন</span></div>
    <div class="photo" id="ph2" style="top:800px"><img src="assets/padlock_gate.jpg"><div class="lab">কেয়ার ওয়ার্কার ভিসা</div></div>
    <div class="stamp" id="st2" style="left:330px;top:960px">বন্ধ</div>
    <div class="row" id="r21" style="top:620px"><div class="bx">✕</div>কেয়ার ওয়ার্কার</div>
    <div class="row" id="r22" style="top:760px"><div class="bx">✕</div>সিনিয়র কেয়ার ওয়ার্কার</div>
    <div class="badge" id="b2" style="top:960px">এই দুই পদে বিদেশ থেকে <span class="gold">ভিসার আবেদন বন্ধ</span></div>
  </div>
  <div id="s3" class="clip layer" data-start="{S[2]}" data-duration="{round(S[3]-S[2],3)}" data-track-index="1">
    <div class="pill" id="p3">যারা UK-তে আছেন</div>
    <div class="photo" id="ph3" style="top:560px"><img src="assets/care_home.jpg"><div class="lab">ভেতর থেকে সুযোগ</div></div>
    <div class="cal" id="cal2" style="top:540px"><div class="top">জুলাই</div><div class="num">২২</div><div class="yr">২০২৮ পর্যন্ত</div></div>
    <div class="head narrow" id="h3" style="top:560px">UK-র <span class="gold">ভেতরে থেকে</span></div>
    <div class="row" id="r31" style="top:800px"><div class="bx ok">✓</div>ভিসা বদলানো</div>
    <div class="row" id="r32" style="top:940px"><div class="bx ok">✓</div>ভিসা বাড়ানো</div>
    <div class="pill" id="p3b" style="top:376px">শর্ত আছে</div>
    <div class="head" id="h3b" style="top:560px">একই <span class="gold">স্পনসরের</span> কাছে</div>
    <div class="big" id="big3" style="top:720px"><div class="n">৩ মাস</div><div class="t">অন্তত কাজ করতে হবে</div></div>
  </div>
  <div id="s4" class="clip layer" data-start="{S[3]}" data-duration="{round(S[4]-S[3],3)}" data-track-index="1">
    <div class="pill" id="p4">এই নিয়ম তাদের জন্য নয়</div>
    <div class="photo" id="ph4" style="top:520px"><img src="assets/nurse_scrubs.jpg"></div>
    <div class="chips" style="top:1030px"><div class="chip" id="c41">ডাক্তার</div><div class="chip" id="c42">নার্স</div><div class="chip" id="c43">স্বাস্থ্যকর্মী</div></div>
    <div class="badge" id="b4" style="top:1140px">তাদের রাস্তা <span class="gold">খোলা আছে ✓</span></div>
  </div>
  <div id="s5" class="clip layer" data-start="{S[4]}" data-duration="{{DUR_S5}}" data-track-index="1">
    <div class="pill" id="p5">সাবধান</div>
    <div class="chat" id="ch5" style="top:660px"><div class="who">কেউ যদি এখন বলে…</div><div class="txt">UK-তে কেয়ারগিভার ভিসা করে দেব</div></div>
    <div class="bigX" id="x5" data-layout-allow-overlap style="left:0;right:70px;top:600px">✕</div>
    <div class="row" id="r51" style="top:930px"><div class="bx">!</div>পুরনো তথ্য দিচ্ছে</div>
    <div class="row" id="r52" style="top:1070px"><div class="bx">!</div>নয়তো ভুল বোঝাচ্ছে</div>
  </div>'''
    js = '''
// S1 hook
slam("#p1", 0.0);
pop("#ph1", 0.15, {y:120}); kb("#ph1", 0.15, 4.2);
pop("#ch1", 1.75, {y:80});
out(["#ph1","#ch1"], 4.05);
fadeUp("#h1", 4.25);
// S2 rule from 22 Jul 2025
slam("#p2", 6.35);
tl.fromTo("#cal1", {opacity:0, y:-300, rotation:-6}, {opacity:1, y:0, rotation:0, duration:.4, ease:"bounce.out"}, 6.45);
out(["#cal1","#p2"], 8.05);
fadeUp("#h2", 8.2);
pop("#ph2", 8.6, {y:120}); kb("#ph2", 8.6, 13.2);
stamp("#st2", 11.9, -8);
out(["#h2","#ph2","#st2"], 13.15);
rowIn("#r21", 13.35);
rowIn("#r22", 15.0);
pop("#b2", 17.2, {y:80});
// S3 people already in UK
slam("#p3", 19.0);
pop("#ph3", 19.35, {y:120}); kb("#ph3", 19.35, 22.4);
out("#ph3", 22.35);
tl.fromTo("#cal2", {opacity:0, y:-300, rotation:6}, {opacity:1, y:0, rotation:0, duration:.4, ease:"bounce.out"}, 22.5);
out(["#cal2","#p3"], 25.75);
fadeUp("#h3", 25.9);
rowIn("#r31", 27.2);
rowIn("#r32", 28.45);
out(["#h3","#r31","#r32"], 29.85);
slam("#p3b", 30.0);
fadeUp("#h3b", 30.6);
tl.fromTo("#big3", {opacity:0, scale:.3}, {opacity:1, scale:1, duration:.4, ease:"back.out(2.2)"}, 32.4);
// S4 not for doctors / nurses
slam("#p4", 34.3);
pop("#ph4", 34.4, {y:120}); kb("#ph4", 34.4, 39.4);
pop("#c41", 34.55); pop("#c42", 35.42); pop("#c43", 35.8);
pop("#b4", 38.15, {y:80});
// S5 warning
slam("#p5", 39.65);
pop("#ch5", 40.95, {y:80});
tl.fromTo("#x5", {opacity:0, scale:0}, {opacity:1, scale:1, duration:.25, ease:"back.out(3)"}, 43.3);
rowIn("#r51", 44.1);
rowIn("#r52", 46.0);
tl.to("#s5 > *", {opacity:0, duration:.25}, 47.7);
'''
    pip = [[S[1] + 7.0, S[2] - 0.2], [25.8, 29.8], [S[4] + 0.1, 43.2]]
    sfx = [('trans_small_sweep', s, -16, {}) for s in (6.35, 19.0, 34.3, 39.65)] + [
        ('acc_short_bass_hit', 11.9 + 0.25, -12, {}),          # বন্ধ stamp lands
        ('acc_short_bass_hit', 32.4 + 0.1, -14, {}),           # ৩ মাস
        ('acc_deep_impact', 43.3 + 0.1, -11, {'max_len': 2.5, 'fade_out': .6}),  # big ✕ on the fake offer
    ]
    photos = ['bigben_blue', 'padlock_gate', 'care_home', 'nurse_scrubs']
    endt = 'UK কেয়ারগিভার ভিসা: <span class="gold">নতুন নিয়ম</span>'
    disc = 'সূত্র: gov.uk (Skilled Worker visa)<br>আমি কোনো এজেন্সি নই • এটা আইনি পরামর্শ নয়'
    return html, js, pip, sfx, photos, endt, disc

def scenes_B():
    S = [0, 5.95, 12.3, 16.05, 27.35, 33.85]   # hook | one road SSW | 3 exams | exam 1-2-3 | language | truth
    html = f'''
  <div id="s1" class="clip layer" data-start="0" data-duration="{S[1]}" data-track-index="1">
    <div class="pill" id="p1">জাপান</div>
    <div class="photo" id="ph1" style="top:520px"><img src="assets/care_wheel.jpg"><div class="lab">কেয়ারগিভারের কাজ</div></div>
    <div class="head" id="h1" style="top:1010px;font-size:80px">কোন পথে? <span class="gold">কোন পরীক্ষা?</span></div>
  </div>
  <div id="s2" class="clip layer" data-start="{S[1]}" data-duration="{round(S[2]-S[1],3)}" data-track-index="1">
    <div class="pill" id="p2">রাস্তা একটাই</div>
    <div class="big" id="big2" style="top:560px"><div class="n">SSW</div></div>
    <div class="head" id="h2" style="top:900px;font-size:64px">Specified Skilled Worker</div>
    <div class="chips" style="top:1060px"><div class="chip" id="c2">নার্সিং কেয়ার</div></div>
  </div>
  <div id="s3" class="clip layer" data-start="{S[2]}" data-duration="{round(S[3]-S[2],3)}" data-track-index="1">
    <div class="pill" id="p3">শর্টকাট নেই</div>
    <div class="big" id="big3" style="top:560px"><div class="n">৩টা</div><div class="t">পরীক্ষা দিতেই হবে</div></div>
  </div>
  <div id="s4" class="clip layer" data-start="{S[3]}" data-duration="{round(S[4]-S[3],3)}" data-track-index="1">
    <div class="pill" id="p41">পরীক্ষা ১</div>
    <div class="photo" id="ph41" style="top:540px"><img src="assets/exam_test.jpg"><div class="lab">নার্সিং কেয়ার স্কিল পরীক্ষা</div></div>
    <div class="pill" id="p42">পরীক্ষা ২</div>
    <div class="head" id="h42" style="top:540px">জাপানি <span class="gold">ভাষা</span></div>
    <div class="row" id="r421" style="top:720px"><div class="bx ok">✓</div>JFT-Basic: ২০০ নম্বর</div>
    <div class="head" id="h42or" style="top:860px;font-size:54px">অথবা</div>
    <div class="row" id="r422" style="top:950px"><div class="bx ok">✓</div>JLPT N4</div>
    <div class="pill" id="p43">পরীক্ষা ৩</div>
    <div class="photo" id="ph43" style="top:540px"><img src="assets/jp_books.jpg"><div class="lab">কেয়ারের জাপানি ভাষা পরীক্ষা</div></div>
  </div>
  <div id="s4b" class="clip layer" data-start="{S[4]}" data-duration="{round(S[5]-S[4],3)}" data-track-index="1">
    <div class="pill" id="p5">মনে রাখুন</div>
    <div class="head narrow" id="h5" style="top:540px">ভাষা ছাড়া<br><span class="gold">জাপান হবে না</span></div>
    <div class="photo" id="ph5" style="top:780px;height:420px"><img src="assets/care_tea.jpg"><div class="lab">সারাদিন মানুষের সঙ্গে কথা</div></div>
  </div>
  <div id="s5" class="clip layer" data-start="{S[5]}" data-duration="{{DUR_S5}}" data-track-index="1">
    <div class="pill" id="p6">সত্যি কথা</div>
    <div class="head narrow" id="h6" style="top:540px">SSW ভিসায়</div>
    <div class="big" id="big6" style="top:680px"><div class="n">৫ বছর</div><div class="t">সর্বোচ্চ থাকা যায়</div></div>
    <div class="row" id="r6" style="top:1110px;font-size:62px"><div class="bx">✕</div>পরিবার সঙ্গে নেওয়া যায় না</div>
  </div>'''
    js = '''
// S1 hook
slam("#p1", 0.0);
pop("#ph1", 0.15, {y:120}); kb("#ph1", 0.15, 5.9);
fadeUp("#h1", 3.4);
// S2 one road: SSW
slam("#p2", 6.0);
tl.fromTo("#big2", {opacity:0, scale:.3}, {opacity:1, scale:1, duration:.4, ease:"back.out(2.2)"}, 8.3);
fadeUp("#h2", 9.2);
pop("#c2", 11.0);
// S3 no shortcut, 3 exams
slam("#p3", 12.4);
tl.fromTo("#big3", {opacity:0, scale:.3}, {opacity:1, scale:1, duration:.4, ease:"back.out(2.2)"}, 14.35);
// S4 exams 1-2-3
slam("#p41", 16.1);
pop("#ph41", 16.25, {y:120}); kb("#ph41", 16.25, 18.3);
out(["#p41","#ph41"], 18.2);
slam("#p42", 18.4);
fadeUp("#h42", 18.5);
rowIn("#r421", 20.06);
fadeUp("#h42or", 22.0);
rowIn("#r422", 22.6);
out(["#p42","#h42","#r421","#h42or","#r422"], 23.95);
slam("#p43", 24.1);
pop("#ph43", 24.25, {y:120}); kb("#ph43", 24.25, 27.3);
// S4b language
slam("#p5", 27.45);
fadeUp("#h5", 27.6);
pop("#ph5", 30.66, {y:120}); kb("#ph5", 30.66, 33.8);
// S5 the truth
slam("#p6", 33.95);
fadeUp("#h6", 34.9);
tl.fromTo("#big6", {opacity:0, scale:.3}, {opacity:1, scale:1, duration:.4, ease:"back.out(2.2)"}, 35.9);
rowIn("#r6", 38.15);
tl.to("#s5 > *", {opacity:0, duration:.25}, E - 0.15);
'''
    pip = [[6.0, 12.2], [27.45, 30.5], [33.95, 39.9]]
    sfx = [('trans_small_sweep', s, -16, {}) for s in (6.0, 12.4, 16.1, 18.4, 24.1, 27.45, 33.95)] + [
        ('acc_short_bass_hit', 8.3 + 0.1, -12, {}),    # SSW lands
        ('acc_short_bass_hit', 14.35 + 0.1, -12, {}),  # ৩টা
        ('acc_short_bass_hit', 35.9 + 0.1, -14, {}),   # ৫ বছর
    ]
    photos = ['care_wheel', 'exam_test', 'jp_books', 'care_tea']
    endt = 'জাপানে কেয়ারগিভার: <span class="gold">৩টা পরীক্ষা</span>'
    disc = 'সূত্র: ssw.go.jp • jpf.go.jp/jft-basic<br>আমি কোনো এজেন্সি নই • এটা আইনি পরামর্শ নয়'
    return html, js, pip, sfx, photos, endt, disc

def scenes_C():
    S = [0, 5.6, 26.2, 37.0, 45.05]   # hook | courses in BD | no guarantee | govt proposal | warning
    inst = 'style="top:{top}px;padding:22px 30px 16px"><div style="font-size:50px;line-height:1.15">{t}</div><div style="font-size:40px;color:#2d6b4c;font-weight:600;margin-top:6px">{s}</div>'
    html = f'''
  <div id="s1" class="clip layer" data-start="0" data-duration="{S[1]}" data-track-index="1">
    <div class="pill" id="p1">প্রশ্ন</div>
    <div class="photo" id="ph1" style="top:520px"><img src="assets/diploma.jpg"><div class="lab">কোর্স সার্টিফিকেট</div></div>
    <div class="head" id="h1" style="top:1010px;font-size:76px">কোর্স করলেই <span class="gold">চাকরি নিশ্চিত?</span></div>
  </div>
  <div id="s2" class="clip layer" data-start="{S[1]}" data-duration="{round(S[2]-S[1],3)}" data-track-index="1">
    <div class="pill" id="p2">বাংলাদেশে কোর্স</div>
    <div class="photo" id="ph2" style="top:540px"><img src="assets/train_manikin.jpg"><div class="lab">থিওরি + প্র্যাকটিক্যাল</div></div>
    <div class="card" id="k1" {inst.format(top=520, t='কেয়ারগিভার ইনস্টিটিউট অব বাংলাদেশ', s='লেভেল ২ • ৩৬০ ঘণ্টা')}</div>
    <div class="card" id="k2" {inst.format(top=730, t='SIMEC', s='লেভেল ২ ও ৩ • ৮–২৪ সপ্তাহ')}</div>
    <div class="card" id="k3" {inst.format(top=940, t='BTI, সিলেট', s='UK লেভেল ২ + জাপানের পরীক্ষার প্রস্তুতি')}</div>
    <div class="note" id="n2" style="position:absolute;opacity:0;font-weight:600;left:60px;right:130px;top:1170px;text-align:center;font-size:30px;color:rgba(255,255,255,.75)">সময়, ফি আর লেভেল ভর্তির আগে প্রতিষ্ঠান থেকে যাচাই করুন</div>
  </div>
  <div id="s3" class="clip layer" data-start="{S[2]}" data-duration="{round(S[3]-S[2],3)}" data-track-index="1">
    <div class="pill" id="p3">পরিষ্কার কথা</div>
    <div class="head narrow" id="h3" style="top:560px">কোর্স করলেই<br><span class="gold">ভিসা?</span></div>
    <div class="stamp" id="st3" style="left:190px;top:860px">গ্যারান্টি নেই</div>
    <div class="row" id="r31" style="top:600px"><div class="bx ok">✓</div>কোর্স = আপনি প্রস্তুত</div>
    <div class="row" id="r32" style="top:760px"><div class="bx">!</div>ভিসা = সরকারের সিদ্ধান্ত</div>
  </div>
  <div id="s4" class="clip layer" data-start="{S[3]}" data-duration="{round(S[4]-S[3],3)}" data-track-index="1">
    <div class="pill" id="p4">সরকারি প্রস্তাব</div>
    <div class="big" id="big4" style="top:540px"><div class="n" style="font-size:230px">৫০,১০০</div><div class="t" style="font-size:66px;margin-top:14px">জনকে প্রশিক্ষণের প্রস্তাব</div></div>
    <div class="stamp" id="st4" style="left:200px;top:880px;font-size:84px">এখনো খোলেনি</div>
    <div class="badge" id="b4" style="top:1080px">আবেদন <span class="gold">শুরু হয়নি</span></div>
  </div>
  <div id="s5" class="clip layer" data-start="{S[4]}" data-duration="{{DUR_S5}}" data-track-index="1">
    <div class="pill" id="p5">সাবধান</div>
    <div class="chat" id="ch5" style="top:660px"><div class="who">কেউ যদি বলে…</div><div class="txt">সরকারি কোর্সে ভর্তি করে দেব</div></div>
    <div class="bigX" id="x5" data-layout-allow-overlap style="left:0;right:70px;top:600px">✕</div>
    <div class="row" id="r5" style="top:960px"><div class="bx ok">✓</div>আগে যাচাই করে নেবেন</div>
  </div>'''
    js = '''
// S1 hook
slam("#p1", 0.0);
pop("#ph1", 0.15, {y:120}); kb("#ph1", 0.15, 5.6);
fadeUp("#h1", 1.6);
// S2 courses
slam("#p2", 5.7);
pop("#ph2", 5.8, {y:120}); kb("#ph2", 5.8, 7.9);
out("#ph2", 7.8);
pop("#k1", 8.0, {y:80});
pop("#k2", 15.38, {y:80});
pop("#k3", 19.88, {y:80});
fadeUp("#n2", 21.6);
// S3 no guarantee
slam("#p3", 26.35);
fadeUp("#h3", 26.5);
stamp("#st3", 31.0, -6);
out(["#h3","#st3"], 32.7);
rowIn("#r31", 32.94);
rowIn("#r32", 34.9);
// S4 govt proposal
slam("#p4", 37.1);
tl.fromTo("#big4", {opacity:0, scale:.3}, {opacity:1, scale:1, duration:.4, ease:"back.out(2.2)"}, 37.9);
stamp("#st4", 41.4, -6);
pop("#b4", 43.74, {y:80});
// S5 warning
slam("#p5", 45.15);
pop("#ch5", 45.9, {y:80});
tl.fromTo("#x5", {opacity:0, scale:0}, {opacity:1, scale:1, duration:.25, ease:"back.out(3)"}, 47.4);
rowIn("#r5", 47.98);
tl.to("#s5 > *", {opacity:0, duration:.25}, E - 0.15);
'''
    pip = [[26.4, 32.6], [45.2, 49.4]]
    sfx = [('trans_small_sweep', s, -16, {}) for s in (5.7, 26.35, 37.1, 45.15)] + [
        ('foley_page_turn', 8.0, -14, {}),                 # course cards
        ('acc_short_bass_hit', 31.0 + 0.25, -12, {}),      # গ্যারান্টি নেই stamp
        ('acc_short_bass_hit', 41.4 + 0.25, -13, {}),      # এখনো খোলেনি stamp
        ('acc_deep_impact', 47.4 + 0.1, -11, {'max_len': 2.0, 'fade_out': .5}),  # ✕ on the fake offer
    ]
    photos = ['diploma', 'train_manikin']
    endt = 'কেয়ারগিভার কোর্স: <span class="gold">গ্যারান্টি নেই</span>'
    disc = 'সূত্র: boesl.gov.bd • কোর্সের তথ্য প্রতিষ্ঠান থেকে যাচাই করুন<br>আমি কোনো এজেন্সি নই • এটা আইনি পরামর্শ নয়'
    return html, js, pip, sfx, photos, endt, disc

def scenes_D():
    S = [0, 5.6, 9.1, 14.9, 17.85]   # hook | myth | truth | countries | 3 questions
    q = '<div class="row" id="{i}" style="top:{top}px;font-size:62px"><div class="bx">?</div>{t}</div>'
    html = f'''
  <div id="s1" class="clip layer" data-start="0" data-duration="{S[1]}" data-track-index="1">
    <div class="pill" id="p1">সাবধান</div>
    <div class="photo" id="ph1" style="top:520px"><img src="assets/money_cash.jpg"><div class="lab">"ইউরোপ ভিসা প্যাকেজ"</div></div>
    <div class="head" id="h1" style="top:1010px;font-size:76px">টাকা দেওয়ার আগে <span class="gold">শুনুন</span></div>
  </div>
  <div id="s2" class="clip layer" data-start="{S[1]}" data-duration="{round(S[2]-S[1],3)}" data-track-index="1">
    <div class="pill" id="p2">অনেকেই ভাবেন</div>
    <div class="head narrow" id="h2" style="top:600px">ইউরোপ মানে<br><span class="gold">একটাই ভিসা?</span></div>
  </div>
  <div id="s3" class="clip layer" data-start="{S[2]}" data-duration="{round(S[3]-S[2],3)}" data-track-index="1">
    <div class="pill" id="p3">আসল সত্যি</div>
    <div class="head" id="h3" style="top:560px;font-size:80px">ইউরোপে কেয়ারগিভারের</div>
    <div class="stamp" id="st3" style="left:170px;top:760px">একটাই ভিসা নেই</div>
    <div class="badge" id="b3" style="top:1020px">প্রত্যেক দেশের <span class="gold">নিয়ম আলাদা</span></div>
  </div>
  <div id="s4" class="clip layer" data-start="{S[3]}" data-duration="{round(S[4]-S[3],3)}" data-track-index="1">
    <div class="pill" id="p4">দেশ ধরে</div>
    <div class="photo" id="ph4" style="top:500px"><img src="assets/berlin.jpg"><div class="lab">সবার রাস্তা আলাদা</div></div>
    <div class="chips" style="top:1020px"><div class="chip" id="c41">জার্মানি</div><div class="chip" id="c42">ইতালি</div><div class="chip" id="c43">রোমানিয়া</div></div>
  </div>
  <div id="s5" class="clip layer" data-start="{S[4]}" data-duration="{{DUR_S5}}" data-track-index="1">
    <div class="pill" id="p5">জিজ্ঞেস করুন</div>
    <div class="chat" id="ch5" style="top:660px"><div class="who">কেউ যদি বিক্রি করে…</div><div class="txt">ইউরোপ কেয়ারগিভার ভিসা প্যাকেজ</div></div>
    {q.format(i='r51', top=600, t='কোন দেশ?')}
    {q.format(i='r52', top=770, t='কোন ভিসা?')}
    {q.format(i='r53', top=940, t='অফিসিয়াল লিংক কোথায়?')}
  </div>'''
    js = '''
// S1 hook
slam("#p1", 0.0);
pop("#ph1", 0.15, {y:120}); kb("#ph1", 0.15, 5.6);
fadeUp("#h1", 3.5);
// S2 myth
slam("#p2", 5.7);
fadeUp("#h2", 6.6);
// S3 truth
slam("#p3", 9.2);
fadeUp("#h3", 10.3);
stamp("#st3", 11.95, -6);
pop("#b3", 13.35, {y:80});
// S4 countries
slam("#p4", 14.95);
pop("#ph4", 14.95, {y:120}); kb("#ph4", 14.95, 17.85);
pop("#c41", 14.98, {y:40});
pop("#c42", 15.6, {y:40});
pop("#c43", 16.05, {y:40});
// S5 questions
slam("#p5", 17.95);
pop("#ch5", 18.6, {y:80});
out("#ch5", 23.4);
rowIn("#r51", 24.0);
rowIn("#r52", 24.85);
rowIn("#r53", 25.7);
tl.to("#s5 > *", {opacity:0, duration:.25}, E - 0.15);
'''
    pip = [[5.7, 9.0], [18.0, 23.3]]
    sfx = [('trans_small_sweep', s, -16, {}) for s in (5.6, 9.1, 14.9, 17.85)] + [
        ('acc_short_bass_hit', 11.95 + 0.25, -12, {}),     # একটাই ভিসা নেই stamp
    ]
    photos = ['money_cash', 'berlin']
    endt = 'ইউরোপে কেয়ারগিভার: <span class="gold">দেশ ধরে যাচাই</span>'
    disc = 'সূত্র: প্রতিটি দেশের সরকারি ইমিগ্রেশন সাইট<br>আমি কোনো এজেন্সি নই • এটা আইনি পরামর্শ নয়'
    return html, js, pip, sfx, photos, endt, disc

def scenes_E():
    S = [0, 4.85, 11.4, 16.15, 19.4]   # hook | step 1 | step 2 | step 3 | step 4
    r = '<div class="row" id="{i}" style="top:{top}px;font-size:56px"><div class="bx{c}">{m}</div>{t}</div>'
    inst = 'style="top:{top}px;padding:22px 30px 16px"><div style="font-size:54px;line-height:1.15">{t}</div><div style="font-size:42px;color:#2d6b4c;font-weight:600;margin-top:6px">{s}</div>'
    html = f'''
  <div id="s1" class="clip layer" data-start="0" data-duration="{S[1]}" data-track-index="1">
    <div class="pill" id="p1">চেকলিস্ট</div>
    <div class="head" id="h1" style="top:600px">কেয়ারগিভার হয়ে<br><span class="gold">বিদেশ যাবেন?</span></div>
    <div class="badge" id="b1" style="top:960px">সেভ করে রাখুন <span class="gold">৪ ধাপ</span></div>
  </div>
  <div id="s2" class="clip layer" data-start="{S[1]}" data-duration="{round(S[2]-S[1],3)}" data-track-index="1">
    <div class="pill" id="p2">ধাপ ১</div>
    <div class="head" id="h2" style="top:500px;font-size:84px">দেশ ঠিক করুন</div>
    {r.format(i='r21', top=700, c=' ok', m='✓', t='জাপান: খোলা')}
    {r.format(i='r22', top=850, c='', m='✕', t='UK: বিদেশ থেকে বন্ধ')}
    {r.format(i='r23', top=1000, c='', m='!', t='ইউরোপ: দেশ ধরে যাচাই')}
  </div>
  <div id="s3" class="clip layer" data-start="{S[2]}" data-duration="{round(S[3]-S[2],3)}" data-track-index="1">
    <div class="pill" id="p3">ধাপ ২</div>
    <div class="head" id="h3" style="top:500px;font-size:84px;right:330px;text-align:left">ভাষা শুরু করুন</div>
    <div class="card" id="k31" {inst.format(top=700, t='জাপান', s='জাপানি ভাষা')}</div>
    <div class="card" id="k32" {inst.format(top=910, t='UK', s='ইংরেজি B2')}</div>
  </div>
  <div id="s4" class="clip layer" data-start="{S[3]}" data-duration="{round(S[4]-S[3],3)}" data-track-index="1">
    <div class="pill" id="p4">ধাপ ৩</div>
    <div class="photo" id="ph4" style="top:520px"><img src="assets/diploma.jpg"><div class="lab">কোর্স সার্টিফিকেট</div></div>
    <div class="stamp" id="st4" style="left:230px;top:1020px">যাচাই করুন</div>
  </div>
  <div id="s5" class="clip layer" data-start="{S[4]}" data-duration="{{DUR_S5}}" data-track-index="1">
    <div class="pill" id="p5">ধাপ ৪</div>
    <div class="photo" id="ph5" style="top:520px"><img src="assets/money_hand.jpg"><div class="lab">এজেন্টকে টাকা দেওয়ার আগে</div></div>
    {r.format(i='r51', top=640, c=' ok', m='✓', t='অফিসিয়াল সাইট দেখুন')}
    {r.format(i='r52', top=800, c=' ok', m='✓', t='BOESL-এর বিজ্ঞপ্তি দেখুন')}
  </div>'''
    js = '''
// S1 hook
slam("#p1", 0.0);
fadeUp("#h1", 0.3);
pop("#b1", 3.4, {y:80});
// S2 step 1
slam("#p2", 4.93);
fadeUp("#h2", 5.2);
rowIn("#r21", 6.13);
rowIn("#r22", 7.15);
rowIn("#r23", 8.86);
// S3 step 2
slam("#p3", 11.47);
fadeUp("#h3", 11.8);
pop("#k31", 12.69, {y:80});
pop("#k32", 14.11, {y:80});
// S4 step 3
slam("#p4", 16.25);
pop("#ph4", 16.6, {y:120}); kb("#ph4", 16.6, 19.4);
stamp("#st4", 18.55, -6);
// S5 step 4
slam("#p5", 19.48);
pop("#ph5", 19.8, {y:120}); kb("#ph5", 19.8, 21.5);
out("#ph5", 21.45);
rowIn("#r51", 21.56);
rowIn("#r52", 23.2);
tl.to("#s5 > *", {opacity:0, duration:.25}, E - 0.15);
'''
    pip = [[11.5, 16.0]]
    sfx = [('trans_small_sweep', s, -16, {}) for s in (4.85, 11.4, 16.15, 19.4)] + [
        ('acc_short_bass_hit', 18.55 + 0.25, -12, {}),     # যাচাই করুন stamp
    ]
    photos = ['diploma', 'money_hand']
    endt = 'কেয়ারগিভার: <span class="gold">৪ ধাপের চেকলিস্ট</span>'
    disc = 'সূত্র: boesl.gov.bd • প্রতিটি দেশের সরকারি সাইট<br>আমি কোনো এজেন্সি নই • এটা আইনি পরামর্শ নয়'
    return html, js, pip, sfx, photos, endt, disc

SCENES = {'A': scenes_A, 'B': scenes_B, 'C': scenes_C, 'D': scenes_D, 'E': scenes_E}

def build(sid):
    cfg = {c['id']: c for c in json.load(open('shorts.json', encoding='utf-8'))}[sid]
    W = os.path.join('work', sid); hf = os.path.join(W, 'bu')
    os.makedirs(os.path.join(hf, 'assets', 'fonts'), exist_ok=True)
    for f in ('package.json', 'hyperframes.json'): shutil.copy(os.path.join('../agency-check/hf', f), hf)
    json.dump({'id': f'cg-bu-{sid}', 'name': f'cg-bu-{sid}'}, open(os.path.join(hf, 'meta.json'), 'w'))
    for f in ('logo_round.png', 'host_calm.png', 'host_talk.png'): shutil.copy(os.path.join(AG, f), os.path.join(hf, 'assets'))
    for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(AG, 'fonts', f), os.path.join(hf, 'assets', 'fonts'))
    body, js, pip, sfx, photos, endt, disc = SCENES[sid]()
    for p in photos: shutil.copy(os.path.join(PH, p + '.jpg'), os.path.join(hf, 'assets'))
    voice, words = voice_and_words(cfg)
    vend = len(voice) / SR; DUR = round(vend + TAIL, 2); E = round(vend + 0.15, 2)
    mix(W, voice, DUR, sfx)
    # captions
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or w['w'][-1] in '।?,—': groups.append(cur); cur = []
    if cur: groups.append(cur)
    gend = [round(groups[i + 1][0]['s'] if i + 1 < len(groups) and groups[i + 1][0]['s'] - g[-1]['e'] < 0.6 else g[-1]['e'] + 0.25, 3) for i, g in enumerate(groups)]
    caps = ''.join('<div class="cap" id="cap%d">%s</div>' % (i, ' '.join(f'<span id="w{i}_{k}">{w["w"]}</span>' for k, w in enumerate(g))) for i, g in enumerate(groups))
    data = {'groups': [[[w['s'], w['e']] for w in g] for g in groups], 'gend': gend, 'words': [[w['s'], w['e']] for w in words]}
    s5start = float(body.split('id="s5" class="clip layer" data-start="')[1].split('"')[0])
    body = body.replace('{DUR_S5}', str(round(DUR - s5start, 3)))
    page = f'''<!doctype html>
<html lang="bn"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{CSS}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div id="bgL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="0">
    <div id="bg" class="layer"></div><div id="bgGrid" data-layout-allow-overflow><div class="plane" id="plane"></div></div>
  </div>
{body}
  <div id="endL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="3">
    <div id="end"><div id="endLogo"><img src="assets/logo_round.png"></div>
      <div id="endTitle">{endt}<br><span style="font-size:48px">পুরো ভিডিও চ্যানেলে ▶</span></div>
      <div id="followBtn">ফলো করুন<div id="followDone">✓ ফলো করা হলো</div></div>
      <svg id="cursor" viewBox="0 0 70 96"><path d="M6 4 L6 78 L24 62 L36 90 L48 84 L36 57 L60 57 Z" fill="#fff" stroke="#072016" stroke-width="5" stroke-linejoin="round"/></svg>
      <div id="disc">{disc}</div></div>
  </div>
  <div id="brand" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="2">
    <div id="logo"><img src="assets/logo_round.png"></div>
    <div id="pip" data-layout-allow-overflow><img src="assets/host_calm.png"><img id="pipTalk" src="assets/host_talk.png"></div>
    <div id="caps">{caps}</div>
  </div>
</div>
<script>
const D = {json.dumps(data)};
const DUR = {DUR}, E = {E};
{JS_HELPERS}
tl.fromTo("#plane", {{backgroundPosition:"0px 0px"}}, {{backgroundPosition:"0px 900px", duration:DUR, ease:"none"}}, 0);
tl.fromTo("#logo", {{scale:0, rotation:-90}}, {{scale:1, rotation:0, duration:.5, ease:"back.out(1.8)"}}, 0);
{js}
// end card
tl.to("#end", {{opacity:1, duration:.35}}, E);
tl.to(["#pip","#caps","#logo"], {{opacity:0, duration:.3}}, E);
tl.fromTo("#endLogo", {{scale:.4, rotation:-120}}, {{scale:1, rotation:0, duration:.6, ease:"back.out(1.6)"}}, E + 0.05);
fadeUp("#endTitle", E + 0.35);
pop("#followBtn", E + 0.6);
fadeUp("#disc", E + 0.6);
tl.fromTo("#cursor", {{opacity:0, x:160, y:160}}, {{opacity:1, x:0, y:-130, duration:.5, ease:"power2.out"}}, E + 0.9);
tl.to("#cursor", {{scale:.8, duration:.08, yoyo:true, repeat:1}}, E + 1.45);
tl.to("#followDone", {{opacity:1, duration:.15}}, E + 1.5);
// host pip
{json.dumps(pip)}.forEach(([a, b]) => {{
  tl.fromTo("#pip", {{opacity:0, scale:.5}}, {{opacity:1, scale:1, duration:.3, ease:"back.out(2)"}}, a);
  tl.to("#pip", {{opacity:0, duration:.2}}, b);
}});
D.words.forEach(([s, e]) => {{
  for (let t = s; t < e - 0.05; t += 0.22) {{ tl.set("#pipTalk", {{opacity:1}}, t); tl.set("#pipTalk", {{opacity:0}}, Math.min(t + 0.12, e)); }}
}});
D.groups.forEach((g, i) => {{
  tl.set("#cap" + i, {{opacity:1}}, g[0][0]);
  g.forEach((w, k) => {{ tl.set("#w" + i + "_" + k, {{className:"on"}}, w[0]); tl.set("#w" + i + "_" + k, {{className:""}}, w[1] + 0.02); }});
  tl.set("#cap" + i, {{opacity:0}}, D.gend[i]);
}});
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl; tl.seek(0);
</script></body></html>'''
    open(os.path.join(hf, 'index.html'), 'w', encoding='utf-8').write(page)
    print(sid, 'DUR', DUR, 'voice end', round(vend, 2))

if __name__ == '__main__':
    for sid in sys.argv[1:]: build(sid)
