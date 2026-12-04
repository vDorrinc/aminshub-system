#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Fuchka o Chotpoti'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 72.829; N = int(SR * DUR); FPS = 30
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

# ---------------- music: bouncy groove (G, 100 bpm), softer in the history part ----------------
music = np.zeros(N); BPM = 100; beat = 60 / BPM
groove = [[43, 50, 55, 59], [40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 54]]  # G Em C D
hist = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]   # Am F G Em
def sec(t): return 'hist' if (fr(298) <= t < fr(680)) or (fr(993) <= t < fr(1770)) else 'groove'
mute = [(fr(898), fr(912))]
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    sc_ = sec(t); ch = (hist if sc_ == 'hist' else groove)[bar % 4]
    if not in_mute(t) and t < fr(2172):
        for m in ch[1:]: put(music, t, tone(midi(m + 12), beat * 3.9, (1, 0.3, 0.1), a=0.03, r=2.4, curve=2.2), 0.1)
        if sc_ == 'groove':
            for b_, m in ((0, ch[0]), (0.75, ch[0]), (1.5, ch[0] + 7), (2, ch[0]), (2.75, ch[0] + 12), (3.5, ch[0] + 7)):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.3, (1, 0.6, 0.3, 0.15), a=0.003, r=0.2, curve=3.2), 900), 0.38)
            for b_ in (0, 1, 2, 3): put(music, t + b_ * beat, lpfast(tone(60, 0.18, (1, 0.5), a=0.002, r=0.1, curve=3.0), 300), 0.16)
            for b_ in (0.5, 1.5, 2.5, 3.5): put(music, t + b_ * beat, hpfast(noise(0.06), 4000) * env(int(0.06 * SR), 0.002, 0.03), 0.05)
            for i, b_ in enumerate((0.5, 1.0, 1.75, 2.5, 3.25)):
                if bar % 2 == 1: put(music, t + b_ * beat, tone(midi(ch[(i % 3) + 1] + 24), 0.22, (1, 0.25), a=0.004, r=0.15, curve=3.0), 0.07)
        else:
            for b_ in (0, 2): put(music, t + b_ * beat, lpfast(tone(midi(ch[0]), 0.8, (1, 0.6, 0.3), a=0.004, r=0.6, curve=3.0), 800), 0.35)
    bar += 1; t += beat * 4
for m in (43, 55, 59, 62, 67): put(music, fr(2172), tone(midi(m), DUR - fr(2172), (1, 0.4, 0.15), a=0.02, r=0.9, curve=2.0), 0.18)
music = lpfast(music, 5200)
fade = np.ones(N); k = int(0.2 * SR); fade[-k:] = np.linspace(1, 0.2, k); music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(t, d=0.45, g=0.5):
    n = int(d * SR); x = np.linspace(0, 1, n); s = hpfast(lpfast(noise(d), 2400), 300) * np.sin(np.pi * x) ** 2; put(sfx, t - d / 2, s, g)
def thud(t, g=0.6, f0=70): n = int(0.28 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 16) + 0.3 * lpfast(noise(0.28), 500) * np.exp(-tt * 40), g)
def popx(t, g=0.22, f=700): n = int(0.07 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f + 900 * tt / 0.07) * tt) * np.exp(-tt * 50), g)
def twinkle(t, g=0.12):
    for i, m in enumerate((84, 88, 91, 96)): put(sfx, t + i * 0.05, tone(midi(m), 0.3, (1, 0.3), a=0.002, r=0.2, curve=3.0), g)
def crunch(t, g=0.3): put(sfx, t, hpfast(noise(0.12), 1800) * env(int(0.12 * SR), 0.001, 0.06, 2.5), g); put(sfx, t + 0.05, hpfast(noise(0.08), 2500) * env(int(0.08 * SR), 0.001, 0.04), g * 0.6)
def plop(t, g=0.18): n = int(0.1 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (500 - 300 * tt / 0.1) * tt) * np.exp(-tt * 35), g)
def pour(t, d=1.0, g=0.12): n = int(d * SR); put(sfx, t, lpfast(noise(d), 1500) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 14)) * env(n, 0.05, d * 0.8, 1.2), g)
def stamp(t, g=0.4): thud(t, g, 90); put(sfx, t, hpfast(noise(0.05), 1500) * env(int(0.05 * SR), 0.001, 0.03), g * 0.6)
def clink(t, g=0.14):
    for fq, gg in ((2600, 1.0), (3900, 0.5), (5200, 0.25)): put(sfx, t, tone(fq, 0.5, (1,), a=0.001, r=0.45, curve=4.0), g * gg)
def tickt(t, n=8, g=0.06):
    for i in range(n): put(sfx, t + i * 0.12, hpfast(noise(0.02), 3000) * env(int(0.02 * SR), 0.001, 0.01), g)

def wind(t, d, g=0.06):
    n = int(d * SR); put(sfx, t, lpfast(noise(d), 500) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 0.3)) * env(n, d * 0.3, d * 0.5, 1.2), g)
def bird(t, g=0.05):
    for k in range(3):
        n = int(0.08 * SR); tt = np.arange(n) / SR; put(sfx, t + k * 0.12, np.sin(2 * np.pi * (2600 + 900 * np.sin(tt * 60)) * tt) * env(n, 0.005, 0.05), g)

popx(fr(2), 0.15, 650); whoosh(fr(105), 0.6, 0.12); popx(fr(112), 0.15, 750)
popx(fr(220), 0.12, 700); whoosh(fr(298), 0.5, 0.12); twinkle(fr(340), 0.1)
for i in range(14): plop(fr(453 + i * 4), 0.05)
popx(fr(458), 0.15, 650)
wind(fr(548), 4.0, 0.06)
popx(fr(680), 0.15, 650); popx(fr(722), 0.15, 750); twinkle(fr(871), 0.14); stamp(fr(871), 0.25)
thud(fr(905), 0.35, 60); popx(fr(955), 0.15, 800)
stamp(fr(1000), 0.4); popx(fr(1076), 0.12, 600)
popx(fr(1180), 0.1, 650); popx(fr(1240), 0.14, 700)
for i in range(3): thud(fr(1294 + i * 10), 0.15, 100)
wind(fr(1417), 4.5, 0.07)
for t_ in range(1430, 1545, 18): plop(fr(t_), 0.08)
thud(fr(1499), 0.35, 45)
popx(fr(1558), 0.15, 650); whoosh(fr(1560), 1.5, 0.1)
whoosh(fr(1648), 0.6, 0.08); popx(fr(1700), 0.15, 750); twinkle(fr(1702), 0.1)
popx(fr(1798), 0.12, 600); twinkle(fr(1925), 0.12)
for i in range(5): popx(fr(2000 + i * 10), 0.1, 650 + i * 60)
popx(fr(2075), 0.15, 700); thud(fr(2172), 0.3, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
