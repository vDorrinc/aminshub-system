#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Bhalobasha Dibosh'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 54.439; N = int(SR * DUR); FPS = 30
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

# ---------------- music: light, warm, a little sly (F major, 92 bpm) ----------------
music = np.zeros(N); BPM = 92; beat = 60 / BPM
chords = [[53, 60, 65, 69], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]]  # F, Dm, Bb, C
mute = [(fr(932), fr(944))]                       # little stop when the shopkeepers catch on
sepia = (fr(205), fr(932))                        # flashback: softer, no bass pickup
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    ch = chords[bar % 4]; old = sepia[0] <= t < sepia[1]
    if not in_mute(t) and t < fr(1622):
        for m in ch[1:]:
            put(music, t, tone(midi(m), beat * 3.9, (1, 0.3, 0.1) if old else (1, 0.35, 0.12, 0.05), a=0.03, r=2.6, curve=2.2), 0.14)
        for b_, m in ((0, ch[0] - 12), (2, ch[0] - 5)) + (() if old else ((3.5, ch[0] - 12),)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.7, (1, 0.6, 0.3, 0.15), a=0.004, r=0.45, curve=3.2), 900), 0.45)
        for b_ in (1, 3):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, hpfast(noise(0.09), 3500) * env(int(0.09 * SR), 0.002, 0.05), 0.04 if old else 0.06)
        if bar % 2 == 1:
            for b_, m in ((0.5, ch[3] + 12), (1.0, ch[2] + 12), (1.5, ch[3] + 12), (2.5, ch[1] + 24)):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(m), 0.45, (1, 0.2, 0.08), a=0.01, r=0.3, curve=3.0, vib=0.02), 0.1)
    bar += 1; t += beat * 4
for m in (41, 53, 60, 65, 69): put(music, fr(1622), tone(midi(m), DUR - fr(1622), (1, 0.4, 0.15), a=0.02, r=1.4, curve=2.0), 0.18)
music = lpfast(music, 5200)
fade = np.ones(N); k = int(0.25 * SR); fade[-k:] = np.linspace(1, 0.15, k); music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(t, d=0.45, g=0.5):
    n = int(d * SR); x = np.linspace(0, 1, n); s = hpfast(lpfast(noise(d), 2400), 300) * np.sin(np.pi * x) ** 2; put(sfx, t - d / 2, s, g)
def thud(t, g=0.6, f0=70): n = int(0.28 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 16) + 0.3 * lpfast(noise(0.28), 500) * np.exp(-tt * 40), g)
def tick(t, g=0.35, f=1300): put(sfx, t, tone(f, 0.08, (1, 0.4), a=0.001, r=0.03, curve=3.0), g)
def popx(t, g=0.22, f=700): n = int(0.07 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f + 900 * tt / 0.07) * tt) * np.exp(-tt * 50), g)
def clink(t, g=0.2): put(sfx, t, tone(2300, 0.25, (1, 0.5, 0.3), a=0.001, r=0.12, curve=3.0) + tone(3100, 0.25, (1,), a=0.001, r=0.08), g)
def paper(t, d=0.18, g=0.25): n = int(d * SR); put(sfx, t, hpfast(lpfast(noise(d), 4500), 900) * env(n, 0.005, d * 0.6, 2.0), g)
def twinkle(t, g=0.12):
    for i, m in enumerate((84, 88, 91, 96)): put(sfx, t + i * 0.05, tone(midi(m), 0.3, (1, 0.3), a=0.002, r=0.2, curve=3.0), g)

for a, b in ((0, fr(205)), (fr(1227), fr(1346))):
    n = int((b - a) * SR); s = lpfast(noise(b - a), 700) * 0.05; e = np.ones(n); kk = int(0.3 * SR); e[:kk] = np.linspace(0, 1, kk); e[-kk:] = np.linspace(1, 0, kk); put(sfx, a, s * e, 1.0)
paper(fr(30), 0.15, 0.15)
whoosh(fr(205)); whoosh(fr(358), 0.35, 0.3); whoosh(fr(932), 0.5, 0.4); whoosh(fr(1513), 0.4, 0.3)
for f_ in range(362, 470, 12): thud(fr(f_), 0.12, 120); tick(fr(f_ + 6), 0.08, 600)
for i in range(16): paper(fr(476 + i * 3.5 + 9), 0.12, 0.12)
n = int(0.9 * SR); put(sfx, fr(605), hpfast(noise(0.9), 2500) * env(n, 0.02, 0.6, 1.5), 0.08)
n = int(0.5 * SR); put(sfx, fr(688), hpfast(noise(0.5), 2500) * env(n, 0.01, 0.35, 1.5), 0.12)
thud(fr(744), 0.5, 60); twinkle(fr(745), 0.12)
paper(fr(795), 0.3, 0.2); paper(fr(815), 0.3, 0.2)
paper(fr(851), 0.12, 0.2); thud(fr(875), 0.3, 90); paper(fr(899), 0.12, 0.2); thud(fr(918), 0.3, 90)
twinkle(fr(952), 0.12)
nz = int(0.5 * SR); tt = np.arange(nz) / SR; put(sfx, fr(999), np.sin(2 * np.pi * np.cumsum(300 + 900 * tt / 0.5) / SR) * env(nz, 0.01, 0.4, 1.5), 0.1)
for i in range(4): clink(fr(1007 + i * 6), 0.12)
paper(fr(1055), 0.25, 0.2); clink(fr(1070), 0.12)
for k in range(5): put(sfx, fr(1109) + k * 0.08, lpfast(np.sin(2 * np.pi * 160 * np.arange(int(0.06 * SR)) / SR), 500), 0.15)
popx(fr(1152), 0.2, 600); popx(fr(1180), 0.2, 750); popx(fr(1205), 0.2, 900)
whoosh(fr(1300), 0.8, 0.25)
tick(fr(1470), 0.25, 900); tick(fr(1490), 0.25, 900)
tick(fr(1577), 0.2, 1200); thud(fr(1624), 0.65, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
