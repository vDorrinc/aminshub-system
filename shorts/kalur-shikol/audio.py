#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Kalur Shikol'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 65.881; N = int(SR * DUR); FPS = 30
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

# ---------------- music: street fable (D dorian, 88 bpm) -> office (sparse) -> breakout lift ----------------
music = np.zeros(N); BPM = 88; beat = 60 / BPM
fable = [[50, 57, 62, 65], [48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60]]   # Dm C G Am
office = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]  # Am F G Em
lift = [[50, 57, 62, 66], [48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 61]]    # D C G A
def sec(t):
    if t >= fr(1890): return 'lift'
    if fr(1319) <= t < fr(1784): return 'office'
    return 'fable'
mute = [(fr(885), fr(895)), (fr(1086), fr(1095)), (fr(1908), fr(1918))]
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    sc_ = sec(t); ch = {'fable': fable, 'office': office, 'lift': lift}[sc_][bar % 4]
    if not in_mute(t) and t < fr(1966):
        for m in ch[1:]: put(music, t, tone(midi(m), beat * 3.9, (1, 0.35, 0.12, 0.05), a=0.03, r=2.6, curve=2.2), 0.14)
        for b_, m in ((0, ch[0] - 12), (1.5, ch[0] - 12), (2, ch[0] - 5)) if sc_ != 'office' else ((0, ch[0] - 12),):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.6, (1, 0.6, 0.3, 0.15), a=0.004, r=0.4, curve=3.2), 900), 0.42)
        for b_ in ((0.5, 1, 1.5, 2.5, 3, 3.5) if sc_ == 'lift' else (1, 3)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, hpfast(noise(0.08), 3500) * env(int(0.08 * SR), 0.002, 0.05), 0.05)
        if sc_ != 'office' and bar % 2 == 1 or sc_ == 'lift':
            for b_, m in ((0.5, ch[3] + 12), (1.0, ch[2] + 12), (1.5, ch[3] + 12), (2.5, ch[1] + 24)):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(m), 0.4, (1, 0.25, 0.08), a=0.008, r=0.3, curve=3.0, vib=0.02), 0.1)
    bar += 1; t += beat * 4
for m in (38, 50, 57, 62, 66, 69): put(music, fr(1964), tone(midi(m), DUR - fr(1964), (1, 0.4, 0.15), a=0.02, r=1.0, curve=2.0), 0.18)
music = lpfast(music, 5200)
fade = np.ones(N); k = int(0.2 * SR); fade[-k:] = np.linspace(1, 0.2, k); music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(t, d=0.45, g=0.5):
    n = int(d * SR); x = np.linspace(0, 1, n); s = hpfast(lpfast(noise(d), 2400), 300) * np.sin(np.pi * x) ** 2; put(sfx, t - d / 2, s, g)
def thud(t, g=0.6, f0=70): n = int(0.28 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 16) + 0.3 * lpfast(noise(0.28), 500) * np.exp(-tt * 40), g)
def tick(t, g=0.35, f=1300): put(sfx, t, tone(f, 0.08, (1, 0.4), a=0.001, r=0.03, curve=3.0), g)
def popx(t, g=0.22, f=700): n = int(0.07 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f + 900 * tt / 0.07) * tt) * np.exp(-tt * 50), g)
def paw(t, g=0.07): put(sfx, t, lpfast(noise(0.05), 900) * env(int(0.05 * SR), 0.002, 0.025), g)
def clank(t, g=0.25):
    for i, f0 in enumerate((2100, 2900, 3700)): put(sfx, t + i * 0.012, tone(f0, 0.3, (1, 0.4), a=0.001, r=0.15, curve=3.0), g / (i + 1))
    put(sfx, t, hpfast(noise(0.08), 2000) * env(int(0.08 * SR), 0.001, 0.04), g * 0.6)
def bark(t, g=0.3):
    n = int(0.22 * SR); tt = np.arange(n) / SR; f0 = 420 - 260 * tt / 0.22
    s = np.sin(2 * np.pi * np.cumsum(f0) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f0) / SR) + 0.4 * lpfast(noise(0.22), 1800)
    put(sfx, t, lpfast(s * env(n, 0.005, 0.14, 2.5), 2200), g)
def growl(t, d=0.8, g=0.12): n = int(d * SR); tt = np.arange(n) / SR; put(sfx, t, lpfast(noise(d) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * tt)), 400) * env(n, 0.05, d * 0.7, 1.5), g)
def chomp(t, g=0.12): put(sfx, t, lpfast(noise(0.06), 1200) * env(int(0.06 * SR), 0.002, 0.03), g)

n = int(fr(282) * SR); put(sfx, 0, lpfast(noise(fr(282)), 600) * 0.04, 1.0)
for f_ in range(0, 200, 7): paw(fr(f_), 0.05)
for f_ in range(160, 200, 4): paw(fr(f_), 0.06)
growl(fr(205)); for_i = [paw(fr(f_), 0.05) for f_ in range(286, 380, 11)]
whoosh(fr(400), 0.3, 0.2); thud(fr(425), 0.2, 120); clank(fr(452), 0.15)
for f_ in range(588, 640, 8): chomp(fr(f_))
popx(fr(642), 0.18, 700); clank(fr(698), 0.15)
clank(fr(889), 0.35); thud(fr(889), 0.5, 55)
for f_ in range(923, 1080, 9): paw(fr(f_), 0.05)
for i, f_ in enumerate(range(1086, 1140, 13)): bark(fr(f_), 0.3)
for f_ in range(1098, 1140, 4): paw(fr(f_), 0.06)
whoosh(fr(1150), 0.8, 0.15)
clank(fr(1235), 0.1)
for f_ in range(1392, 1440, 5): tick(fr(f_), 0.05, 2400 + (f_ % 3) * 300)
popx(fr(1440), 0.22, 900); tick(fr(1444), 0.2, 1600)
for i in range(6): clank(fr(1552 + i * 11), 0.1)
popx(fr(1648), 0.18, 650)
for f_ in range(1838, 1925, 5): paw(fr(f_), 0.05)
growl(fr(1890), 0.5, 0.12); clank(fr(1915), 0.4); thud(fr(1915), 0.5, 60); whoosh(fr(1925), 0.5, 0.35)
for f_ in range(1925, 1975, 4): paw(fr(f_), 0.07)
thud(fr(1966), 0.45, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
