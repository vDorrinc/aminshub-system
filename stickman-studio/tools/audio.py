"""Music + sound effects for one story, all made in code (plus optional sfx-kit ambience). No voice, ever.
python tools/audio.py stories/<slug>.json public/audio/<slug>.wav
Writes a 48 kHz WAV mastered to -14 LUFS / -1 dBTP and prints the cue list (for the sync check)."""
import json, sys, os, subprocess
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt

SR = 48000
story = json.load(open(sys.argv[1], encoding='utf-8')); OUTP = sys.argv[2]
scenes = story['scenes']; starts = np.cumsum([0] + [s['dur'] for s in scenes])[:-1]; T = float(sum(s['dur'] for s in scenes))
N = int(T * SR) + SR; rng = np.random.default_rng(7)
mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2)); CUES = []
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def lp(x, a): return sosfilt(butter(2, a, 'low', fs=SR, output='sos'), x)
def add(tr, x, t, g=1., pan=0.):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; tr[i:i + len(x)] += np.stack([x * (1 - pan) ** .5, x * (1 + pan) ** .5], 1) * g

# ---------------- instruments
def pluck(m, d=1.0): t = tt(d); f = hz(m); return sum(np.sin(2*np.pi*f*k*t)/k**1.6*np.exp(-t*(3+k*1.6)) for k in range(1, 6)) * np.minimum(1, t/.004)
def mar(m, d=.7): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*4*f*t)*np.exp(-t*22)) * np.exp(-t*6.5) * np.minimum(1, t/.003)
def bass(m, d=.45): t = tt(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * np.exp(-t*5) * np.minimum(1, t/.006)
def pad(m, d=2.): t = tt(d); f = hz(m); return sum(np.sin(2*np.pi*f*r*t) for r in (1, 1.003, .5)) * np.sin(np.pi*t/d) ** 2 * .3
def shk(): t = tt(.06); return bp(rng.normal(0, 1, len(t)), 5000, 11000) * np.exp(-t*70)
def kick(): t = tt(.3); return np.sin(2*np.pi*(55*t + 80*(1-np.exp(-t*30))/30)) * np.exp(-t*9)

C, G, Am, F, E, Dm = (60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60), (52, 56, 59), (50, 53, 57)
MOODS = {
    'playful': dict(prog=[C, G, Am, F], gain=1.0), 'happy': dict(prog=[F, G, C, Am], gain=1.05),
    'tense': dict(prog=[Am, Am, F, E], gain=.9), 'sad': dict(prog=[Am, F, C, G], gain=.75), 'hush': dict(prog=[F, C], gain=.5),
}
def music():
    bpm = story.get('music', {}).get('bpm', 110); beat = 60 / bpm; bar = beat * 4
    secs = story.get('music', {}).get('sections') or [{'at': 0, 'mood': 'playful'}]
    for si, s in enumerate(secs):
        a, b = s['at'], secs[si + 1]['at'] if si + 1 < len(secs) else T
        mood = s.get('mood', 'playful'); M = MOODS.get(mood, MOODS['playful']); n = 0; t = a
        while t < b - .05:
            ch = M['prog'][n % len(M['prog'])]; g = M['gain']
            if mood == 'hush':
                for m in ch: add(mus, pad(m + 12, min(bar * 2, b - t + .5)), t, .10)
                t += bar * 2; n += 1; continue
            add(mus, bass(ch[0] - 12, beat * 1.6), t, .5 * g)
            for k in range(8):
                q = t + k * beat / 2
                if q >= b: break
                if mood == 'sad' and k % 2: continue
                if mood == 'tense': add(mus, pluck(ch[k % 3] - (0 if k % 2 else 12), .35), q, .15 * g, (-.25, .25)[k % 2]); add(mus, shk(), q, .06)
                else: add(mus, pluck(ch[k % 3] + 12, .8), q, .13 * g, (-.3, .3, -.1, .2)[k % 4])
                if mood in ('playful', 'happy') and k % 2: add(mus, shk(), q, .08, .35)
            if mood in ('playful', 'happy'):
                mel = [7, 4, 2, 4, 9, 7, 4, 2] if mood == 'playful' else [4, 7, 9, 12, 11, 9, 7, 4]
                for k in range(4): add(mus, mar(ch[0] + 12 + mel[(n * 4 + k) % 8] % 12, .6), t + k * beat, .11, .15)
            if mood == 'tense':
                for k in range(4): add(mus, kick(), t + k * beat, .25)
            t += bar; n += 1
    for si, s in enumerate(secs[1:], 1): add(mus, pluck(72, 1.2), s['at'], .06)   # little sting on each section change

# ---------------- effects (synthesised: no licence issues)
def pop(f=520): t = tt(.13); return np.sin(2*np.pi*(f*t + f*3*t*t)) * np.exp(-t*30)
def coin(): t = tt(.5); return (np.sin(2*np.pi*1568*t)*(t < .07) + np.sin(2*np.pi*2093*t)*(t >= .07)) * np.exp(-np.maximum(0, t-.07)*9)
def thud(): t = tt(.35); return np.sin(2*np.pi*(95*t - 60*t*t)) * np.exp(-t*14) + .5*bp(rng.normal(0, 1, len(t)), 300, 2500)*np.exp(-t*40)
def step(): t = tt(.05); return bp(rng.normal(0, 1, len(t)), 400, 1800) * np.exp(-t*80)
def ding(): t = tt(1.4); return (np.sin(2*np.pi*1319*t) + .6*np.sin(2*np.pi*1976*t)) * np.exp(-t*4)
def whoosh(d=.4): t = tt(d); return bp(rng.normal(0, 1, len(t)), 500, 5000) * np.sin(np.pi*t/d) ** 2
def boing(): t = tt(.5); f = 180 + 260*np.exp(-t*6)*np.abs(np.sin(t*40)); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*5)
def blip(): t = tt(.18); return np.sin(2*np.pi*(700*t + 1600*t*t)) * np.exp(-t*14)
def buzz(): t = tt(.45); return np.sign(np.sin(2*np.pi*130*t)) * .4 * np.exp(-t*3) * np.minimum(1, (.45-t)/.05)
def tick(): t = tt(.03); return bp(rng.normal(0, 1, len(t)), 2500, 7000) * np.exp(-t*150)
def sparkle():
    out = np.zeros(int(.9*SR))
    for i, m in enumerate((84, 88, 91, 96)): x = mar(m, .5); j = int(i*.07*SR); out[j:j+len(x)] += x[:len(out)-j] * .6
    return out
def alarm(d=2.):
    t = tt(d); on = (np.sin(2*np.pi*7*t) > 0) & ((t % .5) < .32)
    return (np.sin(2*np.pi*2100*t) + .5*np.sin(2*np.pi*4200*t)) * on * .35
def snore(d=1.2): t = tt(d); return lp(rng.normal(0, 1, len(t)), 400) * (np.sin(np.pi*t/d) ** 2) * 1.4
def engine(d=1.8): t = tt(d); f = 60 + 25*t; s = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)); return lp(s*.5 + .3*rng.normal(0, 1, len(t)), 700) * np.sin(np.pi*np.minimum(1, t/d)) ** .7
SFX = dict(pop=lambda c: pop(c.get('f', 520)), coin=lambda c: coin(), thud=lambda c: thud(), step=lambda c: step(), ding=lambda c: ding(),
           whoosh=lambda c: whoosh(c.get('len', .4)), boing=lambda c: boing(), blip=lambda c: blip(), buzz=lambda c: buzz(), tick=lambda c: tick(),
           sparkle=lambda c: sparkle(), alarm=lambda c: alarm(c.get('len', 2)), snore=lambda c: snore(c.get('len', 1.2)), engine=lambda c: engine(c.get('len', 1.8)))
GAIN = dict(pop=.32, coin=.16, thud=.6, step=.3, ding=.2, whoosh=.35, boing=.3, blip=.25, buzz=.18, tick=.12, sparkle=.18, alarm=.22, snore=.25, engine=.35)

def cue(name, t, why, **c):
    if name not in SFX or t < 0 or t > T: return
    add(fx, SFX[name](c), t, GAIN[name] * c.get('gain', 1), c.get('pan', 0)); CUES.append((round(t, 2), name, why))

def num_moves(track, key):
    out = []
    for i, kf in enumerate(track):
        if key in kf and i > 0: out.append((track[i - 1]['t'], kf['t']))
    return out
def word_at(track, key, t, d):
    v = d
    for kf in track:
        if key in kf and kf['t'] <= t: v = kf[key]
    return v

TRANS = {'whip': 'whoosh', 'whipLeft': 'whoosh', 'zoom': 'whoosh', 'slideUp': 'whoosh', 'iris': 'whoosh', 'flash': 'sparkle'}
FXS = {'exclaim': 'boing', 'question': 'blip', 'burst': 'thud', 'confetti': 'sparkle', 'idea': 'ding', 'cross': 'buzz', 'check': 'ding', 'dust': 'thud', 'hearts': 'sparkle', 'moneyrain': 'coin'}
L = lambda v: v if isinstance(v, list) else ([] if v is None else [v])
for i, sc in enumerate(scenes):
    a = starts[i]; tag = f"s{i+1}:{sc.get('id', '')}"
    tr = sc.get('transition'); tr = tr.get('type') if isinstance(tr, dict) else tr
    if i and tr in TRANS: cue(TRANS[tr], a - .12, f'{tag} transition {tr}', gain=.8)
    for b in L(sc.get('bubbles')): cue('pop', a + b['t'], f'{tag} bubble'); b.get('shout') and cue('thud', a + b['t'], f'{tag} shout', gain=.5)
    for f in L(sc.get('fx')):
        n = FXS.get(f['type'])
        if n: cue(n, a + f['t'], f"{tag} fx {f['type']}", gain=.5 if f['type'] == 'dust' else 1)
    for c in L(sc.get('captions') or sc.get('caption')):
        cue('thud' if c.get('style') == 'stamp' else 'tick', a + c.get('t', 0), f'{tag} caption', gain=.7 if c.get('style') == 'stamp' else 1)
    for p in L(sc.get('props')):
        if p.get('in', 0) > 0: cue('pop', a + p['in'], f"{tag} prop {p['type']}", f=380)
    for s in L(sc.get('shake')): cue('thud', a + s['t'], f'{tag} shake', gain=.7)
    for ac in L(sc.get('actors')):
        trk = ac.get('track', [])
        for (s0, s1) in num_moves(trk, 'x'):
            act = word_at(trk, 'action', s0 + .01, ac.get('action', 'breathe'))
            if act in ('run', 'walk'):
                step_t = .17 if act == 'run' else .3
                for q in np.arange(s0, s1, step_t): cue('step', a + q, f"{tag} {ac['id']} {act}", gain=.8, pan=float(rng.uniform(-.3, .3)))
        for kf in trk:
            if kf.get('action') == 'jump':
                end = next((k['t'] for k in trk if k['t'] > kf['t'] and 'action' in k), sc['dur'])
                for q in np.arange(kf['t'], end, 1 / 1.6)[:3]: cue('boing', a + q, f"{tag} jump", gain=.4)
    for s in L(sc.get('sfx')): cue(s['name'], a + s['t'], f"{tag} manual", **{k: v for k, v in s.items() if k not in ('name', 't')})
music()

# ---------------- optional ambience from the licensed sfx-kit
for am in L(story.get('ambience')):
    try:
        sys.path.insert(0, r"C:\Meftahul Amin\sfx-kit"); from sfxkit import load_sfx
        x = load_sfx(am['name'], -18, am.get('level', -26), fade_in=.3, fade_out=.5, max_len=am.get('len', 6))
        x = x if x.ndim == 2 else np.stack([x, x], 1); i = int(am['at'] * SR); amb[i:i + len(x)] += x[:N - i]
    except Exception as e: print('ambience skipped:', am['name'], e)

mix_t = int(T * SR); mt = pyln.Meter(SR)
mus = mus[:mix_t]; fx = fx[:mix_t]; amb = amb[:mix_t]
if np.abs(mus).max() > 0: mus *= 10 ** ((-20 - mt.integrated_loudness(mus)) / 20)
mix = mus + fx + amb
mix[:240] *= np.linspace(0, 1, 240)[:, None]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]
mix *= 10 ** ((-14 - mt.integrated_loudness(mix)) / 20)
os.makedirs(os.path.dirname(OUTP), exist_ok=True); tmp = OUTP + '.pre.wav'
for _ in range(4):   # the limiter can pull loudness down when SFX peaks are big: measure after it and push again
    sf.write(tmp, mix.astype(np.float32), SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', OUTP], check=True)
    got = mt.integrated_loudness(sf.read(OUTP)[0])
    if abs(got + 14) < .3: break
    mix *= 10 ** ((-14 - got) / 20)
os.remove(tmp)
for c in sorted(CUES): print(f'{c[0]:6.2f}s  {c[1]:8s} {c[2]}')
print(f'audio: {OUTP}  ({T:.1f}s, music + {len(CUES)} effects, no voice)')
