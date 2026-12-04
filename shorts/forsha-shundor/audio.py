#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Forsha mane shundor?'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 61.884; N = int(SR * DUR); FPS = 30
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

# ---------------- music: tender, a little bittersweet (A minor -> C major at the end, 84 bpm) ----------------
music = np.zeros(N); BPM = 84; beat = 60 / BPM
chords = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]]  # Am, F, C, G
hope = [[48, 55, 60, 64], [43, 50, 55, 62], [45, 52, 57, 64], [41, 48, 57, 65]]  # C, G, Am, F (lift after 1723)
mute = [(fr(1094), fr(1108)), (fr(1712), fr(1723))]
ads = (fr(784), fr(1003))                        # TV ad: brighter, jingly
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    up = t >= fr(1723); ch = (hope if up else chords)[bar % 4]; ad = ads[0] <= t < ads[1]
    if not in_mute(t) and t < fr(1848):
        for m in ch[1:]: put(music, t, tone(midi(m), beat * 3.9, (1, 0.35, 0.12, 0.05), a=0.03, r=2.6, curve=2.2), 0.15)
        for b_, m in ((0, ch[0] - 12), (2, ch[0] - 5)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.7, (1, 0.6, 0.3, 0.15), a=0.004, r=0.45, curve=3.2), 900), 0.42)
        for b_ in (1, 3):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, hpfast(noise(0.09), 3500) * env(int(0.09 * SR), 0.002, 0.05), 0.07 if ad else 0.04)
        if ad:
            for b_ in (0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(ch[(int(b_ * 2) % 3) + 1] + 24), 0.18, (1, 0.3), a=0.002, r=0.12, curve=3.0), 0.07)
        elif bar % 2 == 1 or up:
            for b_, m in ((0.5, ch[3] + 12), (1.5, ch[2] + 12), (2.5, ch[1] + 12)):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(m), 0.5, (1, 0.2, 0.08), a=0.01, r=0.35, curve=3.0, vib=0.02), 0.1)
    bar += 1; t += beat * 4
for m in (36, 48, 55, 60, 64, 67): put(music, fr(1846), tone(midi(m), DUR - fr(1846), (1, 0.4, 0.15), a=0.02, r=1.2, curve=2.0), 0.18)
music = lpfast(music, 5200)
fade = np.ones(N); k = int(0.2 * SR); fade[-k:] = np.linspace(1, 0.2, k); music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(t, d=0.45, g=0.5):
    n = int(d * SR); x = np.linspace(0, 1, n); s = hpfast(lpfast(noise(d), 2400), 300) * np.sin(np.pi * x) ** 2; put(sfx, t - d / 2, s, g)
def thud(t, g=0.6, f0=70): n = int(0.28 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 16) + 0.3 * lpfast(noise(0.28), 500) * np.exp(-tt * 40), g)
def tick(t, g=0.35, f=1300): put(sfx, t, tone(f, 0.08, (1, 0.4), a=0.001, r=0.03, curve=3.0), g)
def popx(t, g=0.22, f=700): n = int(0.07 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f + 900 * tt / 0.07) * tt) * np.exp(-tt * 50), g)
def paper(t, d=0.18, g=0.25): n = int(d * SR); put(sfx, t, hpfast(lpfast(noise(d), 4500), 900) * env(n, 0.005, d * 0.6, 2.0), g)
def twinkle(t, g=0.12):
    for i, m in enumerate((84, 88, 91, 96)): put(sfx, t + i * 0.05, tone(midi(m), 0.3, (1, 0.3), a=0.002, r=0.2, curve=3.0), g)
def birds(a, b):
    for i in range(int((b - a) * 2.2)):
        t0 = a + i / 2.2 + rng.random() * 0.2; f0 = 2600 + rng.random() * 900; n = int(0.12 * SR); tt = np.arange(n) / SR
        put(sfx, t0, np.sin(2 * np.pi * (f0 + 600 * np.sin(tt * 60)) * tt) * env(n, 0.005, 0.08, 3.0), 0.035)

birds(0, fr(126)); birds(fr(1783), DUR - 0.3)
paper(fr(56), 0.25, 0.25)
whoosh(fr(254), 0.4, 0.3); n = int((fr(381) - fr(254)) * SR); put(sfx, fr(254), np.sin(2 * np.pi * 60 * np.arange(n) / SR) * 0.15 + lpfast(noise(n / SR), 300) * 0.3, 0.12)
whoosh(fr(381)); thud(fr(434), 0.3, 110); popx(fr(443), 0.18, 650)
thud(fr(512), 0.45, 60); twinkle(fr(513), 0.12)
for f_ in (570, 600, 630): tick(fr(f_), 0.25, 700)
whoosh(fr(661), 0.4, 0.3); thud(fr(714), 0.55, 55)
for i, m in enumerate((64, 62, 60)): put(sfx, fr(745) + i * 0.22, tone(midi(m), 0.35, (1, 0.3), a=0.01, r=0.25, curve=3.0), 0.08)
twinkle(fr(786), 0.14); paper(fr(860), 0.12, 0.2); paper(fr(872), 0.12, 0.2); thud(fr(900), 0.3, 120); twinkle(fr(955), 0.14)
whoosh(fr(1004), 0.5, 0.35); thud(fr(1094), 0.6, 50)
whoosh(fr(1184), 0.4, 0.3); paper(fr(1193), 0.12, 0.2)
for i in range(5): popx(fr(1240 + i * 12), 0.16, 600 + i * 60)
n = int(1.2 * SR); put(sfx, fr(1362), hpfast(lpfast(noise(1.2), 3000), 500) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 9)), 0.08)
popx(fr(1432), 0.22, 800); twinkle(fr(1434), 0.1)
for f_ in range(1482, 1552, 5): tick(fr(f_), 0.12, 1000)
tick(fr(1566), 0.2, 600)
n = int(2.8 * SR); put(sfx, fr(1629), lpfast(noise(2.8), 400) * env(n, 0.5, 2.5, 1.2), 0.15)
put(sfx, fr(1724), hpfast(noise(0.35), 2500) * env(int(0.35 * SR), 0.002, 0.2, 3.0), 0.3); for_i = [put(sfx, fr(1726) + k * 0.04, tone(3000 + k * 400, 0.2, (1,), a=0.001, r=0.1, curve=3.0), 0.06) for k in range(4)]
twinkle(fr(1736), 0.1); whoosh(fr(1783), 0.5, 0.3); thud(fr(1846), 0.5, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
