#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Dhakar Naam'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 107.076; N = int(SR * DUR); FPS = 30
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

# ---------------- music: playful mystery (D, 92 bpm), lighter in the funny hook, bright reveal ----------------
music = np.zeros(N); BPM = 92; beat = 60 / BPM
play = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]  # D Bm G A
myst = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]  # Dm Bb C A
def sec(t):
    if fr(2257) <= t < fr(2803): return 'myst'
    return 'play'
mute = [(fr(2320), fr(2332)), (fr(2955), fr(2968))]
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    sc_ = sec(t); ch = (myst if sc_ == 'myst' else play)[bar % 4]
    if not in_mute(t) and t < fr(3204):
        for m in ch[1:]: put(music, t, tone(midi(m), beat * 3.9, (1, 0.35, 0.12, 0.05), a=0.03, r=2.6, curve=2.2), 0.12)
        for b_, m in ((0, ch[0] - 12), (1.5, ch[0] - 12), (2, ch[0] - 5), (3, ch[0] - 12)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.4, (1, 0.6, 0.3, 0.15), a=0.004, r=0.3, curve=3.2), 900), 0.4)
        for b_ in (0.5, 1.5, 2.5, 3.5):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, hpfast(noise(0.07), 3500) * env(int(0.07 * SR), 0.002, 0.04), 0.045)
        for i, b_ in enumerate((0.5, 1.0, 2.0, 2.5, 3.0)):
            if bar % 2 == 0 and not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(ch[(i % 3) + 1] + 12), 0.3, (1, 0.25), a=0.006, r=0.2, curve=3.0), 0.08)
    bar += 1; t += beat * 4
for m in (38, 50, 57, 62, 66, 69): put(music, fr(3203), tone(midi(m), DUR - fr(3203), (1, 0.4, 0.15), a=0.02, r=0.8, curve=2.0), 0.18)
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
def stamp(t, g=0.4): thud(t, g, 90); put(sfx, t, hpfast(noise(0.05), 1500) * env(int(0.05 * SR), 0.001, 0.03), g * 0.6)
def dhak(t, g=0.3): thud(t, g, 85); put(sfx, t + 0.01, lpfast(noise(0.08), 1200) * env(int(0.08 * SR), 0.001, 0.05), g * 0.4)

n = int(fr(424) * SR); put(sfx, 0, lpfast(noise(fr(424)), 600) * 0.04, 1.0)
popx(fr(105), 0.18, 650); whoosh(fr(130), 0.6, 0.2); popx(fr(140), 0.15, 800)
for i in range(4): popx(fr(186 + i * 5), 0.08, 1000 + i * 100)
popx(fr(228), 0.15, 700); popx(fr(372), 0.15, 600)
whoosh(fr(440), 1.0, 0.4); popx(fr(500), 0.12, 650)
thud(fr(598), 0.35, 60); popx(fr(724), 0.12, 700); whoosh(fr(760), 1.5, 0.12); twinkle(fr(900), 0.1)
twinkle(fr(958), 0.12); popx(fr(1016), 0.18, 600)
popx(fr(1106), 0.12, 700)
for f_ in range(1180, 1235, 14): thud(fr(f_), 0.15, 110)
twinkle(fr(1245), 0.14); whoosh(fr(1350), 0.8, 0.2); popx(fr(1462), 0.15, 750)
popx(fr(1548), 0.12, 700)
for f_ in range(1550, 1836, 13): dhak(fr(f_), 0.18 if (f_ // 13) % 2 else 0.12)
for f_ in range(1840, 1970, 26): dhak(fr(f_), 0.08)
whoosh(fr(1880), 1.0, 0.12)
popx(fr(1980), 0.12, 700); whoosh(fr(2000), 1.2, 0.1)
thud(fr(2257), 0.3, 50); stamp(fr(2350), 0.45)
popx(fr(2429), 0.12, 700); twinkle(fr(2520), 0.12); whoosh(fr(2595), 0.6, 0.2)
whoosh(fr(2725), 0.8, 0.2); popx(fr(2740), 0.15, 650)
n = int((fr(2871) - fr(2803)) * SR); put(sfx, fr(2803), lpfast(noise(n / SR), 800) * 0.07, 1.0)
whoosh(fr(2905), 1.2, 0.35); thud(fr(2958), 0.35, 60)
popx(fr(3019), 0.18, 650); popx(fr(3060), 0.18, 750); popx(fr(3097), 0.18, 850); twinkle(fr(3135), 0.12)
thud(fr(3204), 0.4, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
