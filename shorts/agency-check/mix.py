#!/usr/bin/env python3
"""Voice-first mix: cleaned narration, original synth news bed ~22 LU under voice,
a few Mixkit SFX (sfx-kit), master -14 LUFS / -1 dBTP.  -> mix.wav"""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, os.path.join(HERE, '..', '..', 'sfx-kit'))
from sfxkit import load_sfx, place, SR

T = json.load(open('timing.json', encoding='utf-8'))
DUR = round(T['total'] + 1.6, 2)
S = {s['sec']: s['s'] for s in T['sections']}
N = int(DUR * SR)

def dec(path, ch=2, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).astype(np.float64)

def lufs(a):
    tmp = 'work_tmp.wav'; write(tmp, a)
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    os.remove(tmp)
    return float(out.rsplit('I:', 1)[1].split('LUFS')[0])

def write(path, a):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', path], stdin=subprocess.PIPE)
    p.communicate(np.ascontiguousarray(a).tobytes())

# voice: HPF, gentle presence, de-ess, 2.5:1 compression
voice = dec('voice.wav', af='highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2,deesser=i=0.4,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2')
v = np.zeros((N, 2)); v[:min(N, len(voice))] = voice[:N]
VL = lufs(v)

# original music bed: soft pad chords + muted pulse, 92 bpm (synthesised here)
t = np.arange(N) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]  # Dm Bb C A
bar = 4 * 60 / 92
mus = np.zeros(N)
for i in range(int(DUR / bar) + 1):
    a0 = int(i * bar * SR); a1 = min(N, int((i + 1) * bar * SR))
    if a0 >= N: break
    tt = t[a0:a1] - t[a0]
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (bar - tt) / 0.6)
    for m in chords[i % 4]:
        f = note(m)
        mus[a0:a1] += env * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt + .5)) * 0.08
    for b in range(8):  # eighth-note low pulse
        p0 = a0 + int(b * bar / 8 * SR); p1 = min(a1, p0 + int(0.16 * SR))
        if p0 >= a1: break
        pt = t[p0:p1] - t[p0]
        mus[p0:p1] += np.exp(-pt * 30) * np.sin(2 * np.pi * note(chords[i % 4][0] - 12) * pt) * 0.35
mus = np.convolve(mus, np.ones(24) / 24, mode='same')  # soften
fade = np.ones(N); k = int(1.0 * SR); fade[:k] = np.linspace(0, 1, k); fade[-int(1.8 * SR):] = np.linspace(1, 0, int(1.8 * SR))
m2 = np.stack([mus * fade, np.roll(mus, 240) * fade], 1)
m2 *= 10 ** ((VL - 22 - lufs(m2)) / 20)
# 0.5 s hush before step 3 warning payoff
h0, h1 = int((S[4] + 4.05) * SR), int((S[4] + 4.55) * SR)
m2[h0:h1] *= np.linspace(1, 0.25, h1 - h0)[:, None]; m2[h1:h1 + int(.4 * SR)] *= np.linspace(.25, 1, int(.4 * SR))[:, None]

fx = np.zeros((N, 2))
for s in (S[2], S[3], S[4]):
    place(fx, load_sfx('trans_small_sweep', VL, -16), s)
place(fx, load_sfx('acc_short_bass_hit', VL, -12), 3.61 + 0.25)        # 'most asked' stamp lands
place(fx, load_sfx('foley_page_turn', VL, -14), S[2] + 1.3)            # licence card
place(fx, load_sfx('foley_slow_typing', VL, -16, fade_out=.2, max_len=1.3), S[3] + 2.5)  # typing URL/RL
place(fx, load_sfx('acc_deep_impact', VL, -11, max_len=2.5, fade_out=.6), S[4] + 4.55)   # don't hand over money/passport

mix = v + m2 + fx
write('mix_raw.wav', mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', 'mix.wav'], check=True)
print('voice LUFS', round(VL, 1), 'dur', DUR)
