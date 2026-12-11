#!/usr/bin/env python3
"""Caregiver long video -> 5 vertical Shorts (brand frame + original Paper Grid clip + Amin v4 hook line).
usage: python make.py [ID ...]   -> per short: work/<ID>/hf (HyperFrames project) + work/<ID>/mix.wav"""
import json, os, sys, base64, shutil, subprocess, urllib.request
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
SRC_V = '../caregiver/voice.mp3'; SRC_MP4 = '../caregiver-edit/renders/Caregiver-Course.mp4'
AGENCY = '../agency-check'
SR = 48000
PIECES = json.load(open('../caregiver/work/pieces.json', encoding='utf-8'))
PIECES = [[a, b, t] for a, b, t in PIECES]
for p in PIECES:  # piece that runs past "নেবেন।" into the next topic
    if p[2].endswith('এবার ইউরোপ।'): p[1], p[2] = 175.93, p[2].replace(' এবার ইউরোপ।', '')
VOICE = "c4pBTETdi0y1RFtNS9bI"  # Amin clone; UK-video setup (eleven_v4, s50/sim75)
sys.path.insert(0, os.path.join(HERE, '..', '..', 'sfx-kit'))
from sfxkit import load_sfx, place

def run(*a): subprocess.run(a, check=True)
def dec(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def write(path, a, ch=1):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', str(ch), '-i', '-', path], stdin=subprocess.PIPE)
    p.communicate(np.ascontiguousarray(a).tobytes())
def lufs(path):
    out = subprocess.run(['ffmpeg', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(out.rsplit('I:', 1)[1].split('LUFS')[0])

def tts(text, mp3, js):
    if os.path.exists(mp3): return
    body = json.dumps({"text": text, "model_id": "eleven_v4", "language_code": "bn",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192', data=body,
                                 headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
    d = json.loads(urllib.request.urlopen(req, timeout=300).read())
    open(mp3, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d.get('alignment') or d.get('normalized_alignment'), open(js, 'w', encoding='utf-8'), ensure_ascii=False)

def align_words(al):
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    words, cur, s0 = [], '', None
    for c, s, e in zip(ch, st, en):
        if c.isspace():
            if cur: words.append({'w': cur, 's': s0, 'e': last}); cur = ''
            continue
        if not cur: s0 = s
        cur += c; last = e
    if cur: words.append({'w': cur, 's': s0, 'e': last})
    return words

def piece_words(a, b):
    out = []
    for s, e, t in PIECES:
        if e <= a + 0.01 or s >= b - 0.01: continue
        toks = t.split(); L = sum(len(x) for x in toks) + 0.6 * len(toks); x = s
        for w in toks:
            d = (e - s) * (len(w) + 0.6) / L
            out.append({'w': w, 's': round(x, 3), 'e': round(x + d * 0.92, 3)}); x += d
    return out

def build(cfg):
    sid = cfg['id']; W = os.path.join('work', sid); os.makedirs(W, exist_ok=True)
    hf = os.path.join(W, 'hf')
    if not os.path.exists(hf):
        os.makedirs(os.path.join(hf, 'assets', 'fonts'))
        for f in ('package.json', 'hyperframes.json'): shutil.copy(os.path.join(AGENCY, 'hf', f), hf)
        json.dump({'id': f'cg-short-{sid}', 'name': f'cg-short-{sid}'}, open(os.path.join(hf, 'meta.json'), 'w'))
        for f in ('logo_round.png',): shutil.copy(os.path.join(AGENCY, 'hf', 'assets', f), os.path.join(hf, 'assets'))
        for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(AGENCY, 'hf', 'assets', 'fonts', f), os.path.join(hf, 'assets', 'fonts'))
    # 1. hook voice (Amin v4)
    hmp3, hjs = os.path.join(W, 'hook.mp3'), os.path.join(W, 'hook.json')
    tts(cfg['hook'], hmp3, hjs)
    hw = align_words(json.load(open(hjs, encoding='utf-8')))
    h_s, h_e = hw[0]['s'], hw[-1]['e']
    hook = dec(hmp3)[int(max(0, h_s - 0.04) * SR): int((h_e + 0.12) * SR)]
    a, b = cfg['seg']
    seg = dec(SRC_V)[int((a - 0.06) * SR): int((b + 0.12) * SR)]
    LEAD, GAP = 0.2, 0.35
    t_seg = LEAD + len(hook) / SR + GAP
    voice = np.concatenate([np.zeros(int(LEAD * SR)), hook, np.zeros(int(GAP * SR)), seg])
    words = [{'w': w['w'], 's': round(LEAD + w['s'] - max(0, h_s - 0.04), 3), 'e': round(LEAD + w['e'] - max(0, h_s - 0.04), 3)} for w in hw]
    words += [{'w': w['w'], 's': round(t_seg + 0.06 + w['s'] - a, 3), 'e': round(t_seg + 0.06 + w['e'] - a, 3)} for w in piece_words(a, b)]
    total = len(voice) / SR; DUR = round(total + 1.3, 2)
    # 2. clip of the long video (video only) + still for the hook
    clip_len = b - a + 0.25
    run('ffmpeg', '-v', 'error', '-y', '-ss', f'{a - 0.06:.2f}', '-t', f'{clip_len:.2f}', '-i', SRC_MP4, '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', os.path.join(hf, 'assets', 'clip.mp4'))
    run('ffmpeg', '-v', 'error', '-y', '-ss', f'{a + 0.3:.2f}', '-i', SRC_MP4, '-frames:v', '1', os.path.join(hf, 'assets', 'still.jpg'))
    # 3. audio mix: voice clean + soft original bed ~22 LU under + one sweep at the cut
    vpath = os.path.join(W, 'voice.wav'); write(vpath, voice)
    vproc = os.path.join(W, 'voice_p.wav')
    run('ffmpeg', '-v', 'error', '-y', '-i', vpath, '-af', 'highpass=f=80,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2', '-ar', str(SR), vproc)
    v = dec(vproc); N = int(DUR * SR); v = np.pad(v, (0, max(0, N - len(v))))[:N]
    VL = lufs(vproc)
    t = np.arange(N) / SR; note = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]; bar = 4 * 60 / 92; mus = np.zeros(N)
    for i in range(int(DUR / bar) + 1):
        a0 = int(i * bar * SR); a1 = min(N, int((i + 1) * bar * SR))
        if a0 >= N: break
        tt = t[a0:a1] - t[a0]; env = np.minimum(1, tt / .6) * np.minimum(1, (bar - tt) / .6)
        for m in chords[i % 4]:
            f = note(m); mus[a0:a1] += env * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt + .5)) * .08
        for k in range(8):
            p0 = a0 + int(k * bar / 8 * SR); p1 = min(a1, p0 + int(.16 * SR))
            if p0 >= a1: break
            pt = t[p0:p1] - t[p0]; mus[p0:p1] += np.exp(-pt * 30) * np.sin(2 * np.pi * note(chords[i % 4][0] - 12) * pt) * .35
    mus = np.convolve(mus, np.ones(24) / 24, mode='same')
    fade = np.ones(N); fade[:SR] = np.linspace(0, 1, SR); fade[-int(1.3 * SR):] = np.linspace(1, 0, int(1.3 * SR)); mus *= fade
    mp = os.path.join(W, 'mus.wav'); write(mp, mus); mus *= 10 ** ((VL - 22 - lufs(mp)) / 20)
    st = np.stack([v + mus, v + np.roll(mus, 240)], 1)
    place(st, load_sfx('trans_small_sweep', VL, -16), t_seg - 0.1)
    raw = os.path.join(W, 'mix_raw.wav'); write(raw, st, 2)
    run('ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', os.path.join(W, 'mix.wav'))
    for f in (vpath, vproc, mp, raw): os.remove(f)
    # 4. composition
    html(cfg, hf, words, t_seg, DUR, clip_len)
    json.dump({'dur': DUR, 't_seg': t_seg, 'words': words}, open(os.path.join(W, 'timing.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(sid, 'dur', DUR, 'hook', round(t_seg, 2), 'words', len(words))

def html(cfg, hf, words, t_seg, DUR, clip_len):
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or w['w'][-1] in '।?,—': groups.append(cur); cur = []
    if cur: groups.append(cur)
    gend = []
    for i, g in enumerate(groups):
        gend.append(round(groups[i + 1][0]['s'] if i + 1 < len(groups) and groups[i + 1][0]['s'] - g[-1]['e'] < 0.6 else g[-1]['e'] + 0.25, 3))
    caps = ''.join('<div class="cap" id="cap%d">%s</div>' % (i, ' '.join(f'<span id="w{i}_{k}">{w["w"]}</span>' for k, w in enumerate(g))) for i, g in enumerate(groups))
    data = {'groups': [[[w['s'], w['e']] for w in g] for g in groups], 'gend': gend}
    tick = '  •  '.join(['কেয়ারগিভার গাইড ২০২৬', 'অফিসিয়াল নিয়ম', 'এজেন্টকে টাকা দেওয়ার আগে যাচাই', 'পুরো ভিডিও চ্যানেলে'] * 4)
    page = f'''<!doctype html>
<html lang="bn"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face {{ font-family: Ador; src: url("assets/fonts/ador-bold.ttf"); font-weight: 700; }}
@font-face {{ font-family: Ador; src: url("assets/fonts/ador-semi.ttf"); font-weight: 600; }}
:root {{ --g:#072016; --gold:#E7C037; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:var(--g); }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Ador, sans-serif; font-weight:700; color:#fff; }}
.layer {{ position:absolute; inset:0; }}
#bg {{ background: radial-gradient(ellipse 70% 45% at 50% 48%, #11432e 0%, rgba(7,32,22,0) 70%),
   repeating-linear-gradient(135deg, rgba(231,192,55,.045) 0 2px, transparent 2px 46px), var(--g); }}
#logo {{ position:absolute; left:54px; top:64px; width:150px; height:150px; border-radius:50%; border:6px solid #fff; background:#fff; overflow:hidden; box-shadow:0 8px 30px rgba(0,0,0,.4); }}
#logo img {{ width:100%; height:100%; object-fit:cover; }}
#brandTxt {{ position:absolute; left:226px; top:82px; }}
#brandTxt .a {{ font-size:54px; line-height:1.1; }}
#brandTxt .b {{ font-size:36px; color:var(--gold); font-weight:600; }}
#ticker {{ position:absolute; left:0; right:0; top:252px; height:64px; background:var(--gold); color:var(--g); overflow:hidden; }}
#tickTrack {{ position:absolute; left:0; top:6px; white-space:nowrap; font-size:40px; }}
#tickLabel {{ position:absolute; left:0; top:0; height:64px; padding:6px 26px 0 30px; background:#fff; color:var(--g); font-size:40px; z-index:2; }}
#head {{ position:absolute; left:50px; right:50px; top:360px; text-align:center; font-size:80px; line-height:1.18; text-shadow:0 6px 24px rgba(0,0,0,.45); }}
#head .gold {{ color:var(--gold); }}
#frame {{ position:absolute; left:0; top:600px; width:1080px; height:608px; border-top:8px solid var(--gold); border-bottom:8px solid var(--gold); background:#f3f1ea; overflow:hidden; box-shadow:0 20px 60px rgba(0,0,0,.55); }}
#still, #vid {{ position:absolute; left:0; top:-4px; width:1080px; height:608px; object-fit:cover; }}
#full {{ position:absolute; left:640px; top:1150px; padding:10px 24px 4px; background:var(--g); border:4px solid var(--gold); border-radius:30px; color:var(--gold); font-size:34px; opacity:0; }}
#caps {{ position:absolute; left:50px; right:50px; top:1262px; height:120px; }}
.cap {{ position:absolute; left:0; right:0; top:0; text-align:center; font-size:68px; line-height:1.2; opacity:0;
   text-shadow:-4px -4px 0 #04130d, 4px -4px 0 #04130d, -4px 4px 0 #04130d, 4px 4px 0 #04130d, 0 6px 18px rgba(0,0,0,.6); }}
.cap span.on {{ color:var(--gold); }}
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div id="bgL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="0"><div id="bg" class="layer"></div></div>
  <div id="frameL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="1">
    <div id="frame" data-layout-allow-overflow><img id="still" src="assets/still.jpg"></div>
  </div>
  <video id="vid" class="clip" src="assets/clip.mp4" muted data-start="{t_seg:.3f}" data-duration="{min(clip_len, DUR - t_seg):.3f}" data-track-index="2"
     style="position:absolute;left:0;top:604px;width:1080px;height:600px;object-fit:cover"></video>
  <div id="brand" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="3">
    <div id="logo"><img src="assets/logo_round.png"></div>
    <div id="head">{cfg['head']}</div>
    <div id="full">পুরো ভিডিও চ্যানেলে ▶</div>
    <div id="caps">{caps}</div>
  </div>
</div>
<script>
const D = {json.dumps(data)}; const DUR = {DUR}; const TS = {t_seg:.3f};
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#logo", {{scale:0, rotation:-90}}, {{scale:1, rotation:0, duration:.45, ease:"back.out(1.8)"}}, 0);
tl.fromTo("#head", {{opacity:0, scale:1.3}}, {{opacity:1, scale:1, duration:.3, ease:"power4.out"}}, 0.05);
tl.fromTo("#frame", {{opacity:0, y:60}}, {{opacity:1, y:0, duration:.4, ease:"power3.out"}}, 0.15);
tl.fromTo("#still", {{scale:1.0}}, {{scale:1.08, duration:TS, ease:"none"}}, 0);
tl.fromTo("#full", {{opacity:0, x:40}}, {{opacity:1, x:0, duration:.3}}, Math.max(TS + 2, DUR - 4.5));
D.groups.forEach((g, i) => {{
  tl.set("#cap" + i, {{opacity:1}}, g[0][0]);
  g.forEach((w, k) => {{ tl.set("#w" + i + "_" + k, {{className:"on"}}, w[0]); tl.set("#w" + i + "_" + k, {{className:""}}, w[1] + 0.02); }});
  tl.set("#cap" + i, {{opacity:0}}, D.gend[i]);
}});
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl; tl.seek(0);
</script></body></html>'''
    open(os.path.join(hf, 'index.html'), 'w', encoding='utf-8').write(page)

if __name__ == '__main__':
    cfgs = json.load(open('shorts.json', encoding='utf-8'))
    ids = sys.argv[1:] or [c['id'] for c in cfgs]
    for c in cfgs:
        if c['id'] in ids: build(c)
