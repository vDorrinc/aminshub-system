#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Bhanga Dim'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 71.967; N = int(SR * DUR); FPS = 30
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

# ---------------- music: night tension -> warm memory -> tension -> hopeful (78 bpm) ----------------
music = np.zeros(N); BPM = 78; beat = 60 / BPM
dark = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 58], [40, 47, 52, 56]]   # Am F Gm E
warm = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]   # C Am F G
hope = [[41, 48, 53, 57], [43, 50, 55, 59], [45, 52, 57, 60], [48, 55, 60, 64]]   # F G Am C
def section(t):
    if t < fr(330) or fr(1084) <= t < fr(1658): return 'dark'
    if t < fr(1084) or fr(1658) <= t < fr(1726): return 'warm'
    if fr(1894) <= t < fr(2025): return 'dark'
    return 'hope'
mute = [(fr(1631), fr(1658)), (fr(1955), fr(1962))]
in_mute = lambda t: any(a <= t < b for a, b in mute)
bar = 0; t = 0.0
while t < DUR - 0.5:
    sec = section(t); ch = {'dark': dark, 'warm': warm, 'hope': hope}[sec][bar % 4]
    if not in_mute(t) and t < fr(2150):
        for m in ch[1:]: put(music, t, tone(midi(m), beat * 3.9, (1, 0.35, 0.12, 0.05), a=0.04, r=2.8, curve=2.0), 0.13 if sec == 'dark' else 0.15)
        for b_, m in ((0, ch[0] - 12),) + (() if sec == 'dark' else ((2, ch[0] - 5),)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(m), 0.9, (1, 0.6, 0.3, 0.15), a=0.004, r=0.6, curve=3.0), 900), 0.42)
        if sec == 'dark':
            for b_ in (0, 1, 2, 3):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(55, 0.25, (1, 0.5), a=0.003, r=0.15, curve=3.0), 300), 0.18)
        else:
            for b_ in (1, 3):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, hpfast(noise(0.09), 3500) * env(int(0.09 * SR), 0.002, 0.05), 0.04)
            for b_, m in ((0.5, ch[3] + 12), (1.5, ch[2] + 12), (2.5, ch[1] + 12)):
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(m), 0.5, (1, 0.2, 0.08), a=0.01, r=0.35, curve=3.0, vib=0.02), 0.1)
    bar += 1; t += beat * 4
for m in (41, 53, 60, 65, 69): put(music, fr(2148), tone(midi(m), DUR - fr(2148), (1, 0.4, 0.15), a=0.02, r=1.0, curve=2.0), 0.18)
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
def crack(t, g=0.3): put(sfx, t, hpfast(noise(0.06), 1500) * env(int(0.06 * SR), 0.001, 0.03, 3.0), g); put(sfx, t + 0.05, hpfast(noise(0.04), 2000) * env(int(0.04 * SR), 0.001, 0.02, 3.0), g * 0.7)
def horn(t, g=0.12): h = tone(330, 0.5, (1, 0.6, 0.4), a=0.02, r=0.6, curve=1.5) + tone(415, 0.5, (1, 0.5), a=0.02, r=0.6, curve=1.5); put(sfx, t, lpfast(h, 1400), g)
def step(t, g=0.1): put(sfx, t, lpfast(noise(0.07), 700) * env(int(0.07 * SR), 0.002, 0.03), g)
def heartbeat(t, g=0.4): thud(t, g, 45); thud(t + 0.22, g * 0.7, 45)

def bed(a, b, fc, gain):
    n = int((b - a) * SR); s = lpfast(noise(b - a), fc) * gain; e = np.ones(n); kk = int(0.3 * SR); e[:kk] = np.linspace(0, 1, kk); e[-kk:] = np.linspace(1, 0, kk); put(sfx, a, s * e, 1.0)
bed(0, fr(330), 250, 0.05); bed(fr(1084), fr(1658), 250, 0.05)
for f_ in range(0, 246, 30): tick(fr(f_), 0.12, 900)
whoosh(fr(290), 1.0, 0.45)
horn(fr(590)); paper(fr(546), 0.25, 0.25); paper(fr(700), 0.2, 0.25)
for f_ in range(762, 795, 9): step(fr(f_))
crack(fr(834)); crack(fr(840)); horn(fr(870), 0.1)
for f_ in range(922, 952, 9): step(fr(f_))
whoosh(fr(1035), 0.6, 0.35); whoosh(fr(1084), 0.4, 0.3)
for f_ in range(1084, 1131, 15): tick(fr(f_), 0.2, 900)
paper(fr(1145), 0.3, 0.25); thud(fr(1248), 0.4, 60); thud(fr(1256), 0.4, 60)
for f_ in range(1288, 1370, 24): heartbeat(fr(f_), 0.35)
for f_ in range(1375, 1425, 10): step(fr(f_), 0.12)
popx(fr(1461), 0.2, 600); popx(fr(1482), 0.2, 700); popx(fr(1497), 0.2, 800); popx(fr(1513), 0.25, 950)
crack(fr(1660), 0.25); horn(fr(1690), 0.1)
popx(fr(1752), 0.2, 650); popx(fr(1846), 0.2, 800)
n = int((fr(2025) - fr(1894)) * SR); put(sfx, fr(1894), hpfast(noise(n / SR), 1500) * 0.5, 0.06)
thud(fr(1958), 0.7, 40); put(sfx, fr(1958), lpfast(noise(1.5), 300) * env(int(1.5 * SR), 0.01, 1.2, 1.5), 0.5)
thud(fr(2150), 0.5, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
