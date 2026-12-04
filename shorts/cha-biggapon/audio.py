#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Cha Was Never Our Habit'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 49.946; N = int(SR * DUR); FPS = 30
rng = np.random.default_rng(7)
fr = lambda f: f / FPS

def put(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i < 0: return
    n = min(len(sig), len(buf) - i); buf[i:i + n] += sig[:n] * g

def env(n, a=0.005, r=0.2, curve=3.0):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * curve / max(r, 1e-3)); return e

def lp(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y

def lpfast(x, fc):  # vectorised one-pole via FFT shaping (zero-phase)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 2), len(x))

def hpfast(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (f / fc) / np.sqrt(1 + (f / fc) ** 2), len(x))

def tone(freq, dur, harm=(1, 0.5, 0.25), a=0.005, r=0.3, curve=3.0, vib=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * freq * t + vib * np.sin(2 * np.pi * 5 * t)
    s = sum(h * np.sin(ph * (k + 1)) for k, h in enumerate(harm)); return s * env(n, a, r, curve)

def noise(dur): return rng.standard_normal(int(dur * SR))

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music: slow, warm, slightly sly (D minor, 84 bpm) ----------------
music = np.zeros(N); BPM = 84; beat = 60 / BPM
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]  # Dm, Bb, Gm, A
mute = [(fr(699), fr(729))]                                                       # music stop on "তোমাকে"
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    ch = chords[bar % 4]
    if not in_mute(t) and t < fr(1486):
        # soft electric-piano pad
        for m in ch[1:]:
            put(music, t, tone(midi(m), beat * 3.9, (1, 0.35, 0.12, 0.05), a=0.03, r=2.6, curve=2.2), 0.16)
        # plucked bass: root on 1, fifth on 3, pickup
        for b_, m in ((0, ch[0] - 12), (2, ch[0] - 5), (3.5, ch[0] - 12)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.7, (1, 0.6, 0.3, 0.15), a=0.004, r=0.45, curve=3.2), 900), 0.5)
        # brush tick on 2 and 4
        for b_ in (1, 3):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, hpfast(noise(0.09), 3500) * env(int(0.09 * SR), 0.002, 0.05), 0.05)
        # little answering melody every second bar
        if bar % 2 == 1:
            for k, (b_, m) in enumerate(((0.5, ch[2] + 12), (1.5, ch[3] + 12), (2.5, ch[2] + 12))):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(m), 0.5, (1, 0.2, 0.08), a=0.01, r=0.35, curve=3.0, vib=0.02), 0.11)
    bar += 1; t += beat * 4
# final held chord under the last word
for m in (38, 50, 57, 62, 65): put(music, fr(1489), tone(midi(m), 0.3 + (DUR - fr(1489)), (1, 0.4, 0.15), a=0.02, r=1.6, curve=2.0), 0.2)
music = lpfast(music, 5200)
fade = np.ones(N); k = int(0.25 * SR); fade[-k:] = np.linspace(1, 0.15, k); music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(t, d=0.45, g=0.5):
    n = int(d * SR); x = np.linspace(0, 1, n); s = hpfast(lpfast(noise(d), 2400), 300) * np.sin(np.pi * x) ** 2; put(sfx, t - d / 2, s, g)
def thud(t, g=0.6, f0=70): n = int(0.28 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 16) + 0.3 * lpfast(noise(0.28), 500) * np.exp(-tt * 40), g)
def tick(t, g=0.35, f=1300): put(sfx, t, tone(f, 0.08, (1, 0.4), a=0.001, r=0.03, curve=3.0), g)
def pop(t, g=0.22, f=700): n = int(0.07 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f + 900 * tt / 0.07) * tt) * np.exp(-tt * 50), g)
def clink(t, g=0.2): put(sfx, t, tone(2300, 0.25, (1, 0.5, 0.3), a=0.001, r=0.12, curve=3.0) + tone(3100, 0.25, (1,), a=0.001, r=0.08), g)
def step(t, g=0.12): put(sfx, t, lpfast(noise(0.07), 700) * env(int(0.07 * SR), 0.002, 0.03), g)

# ambience under the present-day stall shots
for a, b in ((0, fr(136)), (fr(1323), fr(1407))):
    n = int((b - a) * SR); s = lpfast(noise(b - a), 600) * 0.05; e = np.ones(n); kk = int(0.3 * SR); e[:kk] = np.linspace(0, 1, kk); e[-kk:] = np.linspace(1, 0, kk); put(sfx, a, s * e, 1.0)
# sip
n = int(0.35 * SR); x = np.linspace(0, 1, n); put(sfx, fr(22), hpfast(lpfast(noise(0.35), 3000), 900) * x * np.exp(-((x - 0.8) * 6) ** 2), 0.25)
whoosh(fr(136)); whoosh(fr(260), 0.35, 0.3); whoosh(fr(346), 0.35, 0.3); whoosh(fr(727)); whoosh(fr(1323), 0.5, 0.45)
# ship horn
h = tone(98, 1.0, (1, 0.6, 0.4, 0.2), a=0.08, r=1.4, curve=1.2) + tone(130.8, 1.0, (1, 0.5, 0.3), a=0.08, r=1.4, curve=1.2); put(sfx, fr(268), lpfast(h, 900), 0.22)
# falling chart tone
n = int(3.6 * SR); tt = np.arange(n) / SR; f_ = 520 * np.exp(-tt * 0.42); put(sfx, fr(358), np.sin(2 * np.pi * np.cumsum(f_) / SR) * np.minimum(1, tt / 0.3) * np.minimum(1, (3.6 - tt) / 0.5), 0.07)
# crates
for i in range(42):
    if i % 3 == 0: thud(fr(489 + i * 2.5 + 7), 0.3 - i * 0.003, 60 + (i % 5) * 6)
# map dots
for i in range(14): pop(fr(656 + i * 2.6), 0.16, 600 + i * 40)
# "তোমাকে": hit
thud(fr(705), 0.85, 52); tick(fr(705), 0.3, 900)
# footsteps
for f_ in range(735, 838, 9): step(fr(f_), 0.12)
# van: cups
for f_ in (862, 884, 906, 950): clink(fr(f_), 0.16)
tick(fr(932), 0.25, 1000)
# station: whistle + steam
w = tone(1180, 0.7, (1, 0.3), a=0.05, r=1.0, curve=1.0, vib=0.03) + tone(1480, 0.7, (1, 0.2), a=0.05, r=1.0, curve=1.0, vib=0.03); put(sfx, fr(981), w, 0.07)
n = int(1.2 * SR); x = np.linspace(0, 1, n); put(sfx, fr(990), hpfast(noise(1.2), 2500) * np.sin(np.pi * x) ** 2, 0.05)
whoosh(fr(1055), 0.6, 0.3)
# packet + coin
put(sfx, fr(1152), hpfast(lpfast(noise(0.1), 2500), 400) * env(int(0.1 * SR), 0.001, 0.04), 0.4); thud(fr(1152), 0.2, 110)
clink(fr(1180), 0.28)
# free / cheap / habit
tick(fr(1213), 0.4, 700); tick(fr(1247), 0.4, 880); tick(fr(1283), 0.4, 1050); clink(fr(1258), 0.2)
for i in range(12): pop(fr(1286 + i * 2.4), 0.14, 700 + i * 50)
# headache throb
for f_ in range(1334, 1400, 14): thud(fr(f_), 0.22, 58)
# final
tick(fr(1410), 0.2, 800); thud(fr(1490), 0.7, 48)

def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
