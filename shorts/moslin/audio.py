#!/usr/bin/env python3
"""Original synthesized music bed + SFX stems for 'Moslin er Itihash'.  ->  music.wav, sfx.wav (48 kHz mono)"""
import numpy as np, wave

SR = 48000; DUR = 84.924; N = int(SR * DUR); FPS = 30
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

# ---------------- music: documentary, raga-flavoured drone (A, 76 bpm) -> darker colonial -> hopeful ----------------
music = np.zeros(N); BPM = 76; beat = 60 / BPM
gold = [[45, 52, 57, 61], [43, 50, 55, 59], [41, 48, 53, 57], [43, 50, 55, 62]]   # A G F G
dark = [[45, 52, 57, 60], [41, 48, 53, 56], [44, 51, 56, 59], [40, 47, 52, 55]]   # Am F G#dim-ish E
hope = [[45, 52, 57, 61], [50, 57, 62, 66], [47, 54, 59, 62], [52, 59, 64, 68]]   # A D Bm E
def sec(t):
    if fr(1261) <= t < fr(1892): return 'dark'
    if t >= fr(2443): return 'hope'
    return 'gold'
mute = [(fr(330), fr(345)), (fr(1810), fr(1822))]
in_mute = lambda t: any(a <= t < b for a, b in mute)
# tanpura-like drone
n = N; tt = np.arange(n) / SR
drone = 0.06 * (np.sin(2 * np.pi * 110 * tt) + 0.5 * np.sin(2 * np.pi * 165 * tt) + 0.3 * np.sin(2 * np.pi * 220 * tt)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * tt))
music += lpfast(drone, 1800)
bar = 0; t = 0.0; scale = [69, 71, 73, 76, 78, 81]
while t < DUR - 0.5:
    sc_ = sec(t); ch = {'gold': gold, 'dark': dark, 'hope': hope}[sc_][bar % 4]
    if not in_mute(t) and t < fr(2540):
        for m in ch[1:]: put(music, t, tone(midi(m), beat * 3.9, (1, 0.35, 0.12, 0.05), a=0.05, r=2.8, curve=2.0), 0.11)
        for b_ in ((0, 2) if sc_ != 'dark' else (0, 1, 2, 3)):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(midi(ch[0] - 12), 0.5, (1, 0.6, 0.3), a=0.004, r=0.35, curve=3.0), 700), 0.38 if sc_ != 'dark' else 0.3)
        for b_ in (1, 3, 3.5):
            if not in_mute(t + b_ * beat): put(music, t + b_ * beat, lpfast(tone(180 if b_ == 1 else 260, 0.12, (1, 0.3), a=0.002, r=0.08, curve=3.0), 1500), 0.08)
        if sc_ != 'dark':
            for i, b_ in enumerate((0.5, 1.25, 2.0, 2.75)):
                m = scale[(bar * 3 + i * 2) % len(scale)]
                if not in_mute(t + b_ * beat): put(music, t + b_ * beat, tone(midi(m), 0.55, (1, 0.25, 0.1), a=0.01, r=0.4, curve=2.8, vib=0.04), 0.09)
    bar += 1; t += beat * 4
for m in (45, 57, 61, 64, 69): put(music, fr(2536), tone(midi(m), DUR - fr(2536), (1, 0.4, 0.15), a=0.02, r=0.9, curve=2.0), 0.18)
music = lpfast(music, 5200)
fade = np.ones(N); k = int(0.2 * SR); fade[-k:] = np.linspace(1, 0.2, k); music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N)
def whoosh(t, d=0.45, g=0.5):
    n = int(d * SR); x = np.linspace(0, 1, n); s = hpfast(lpfast(noise(d), 2400), 300) * np.sin(np.pi * x) ** 2; put(sfx, t - d / 2, s, g)
def thud(t, g=0.6, f0=70): n = int(0.28 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 16) + 0.3 * lpfast(noise(0.28), 500) * np.exp(-tt * 40), g)
def tick(t, g=0.35, f=1300): put(sfx, t, tone(f, 0.08, (1, 0.4), a=0.001, r=0.03, curve=3.0), g)
def popx(t, g=0.22, f=700): n = int(0.07 * SR); tt = np.arange(n) / SR; put(sfx, t, np.sin(2 * np.pi * (f + 900 * tt / 0.07) * tt) * np.exp(-tt * 50), g)
def twinkle(t, g=0.12):
    for i, m in enumerate((84, 88, 91, 96)): put(sfx, t + i * 0.05, tone(midi(m), 0.3, (1, 0.3), a=0.002, r=0.2, curve=3.0), g)
def stamp(t, g=0.4): thud(t, g, 90); put(sfx, t, hpfast(noise(0.05), 1500) * env(int(0.05 * SR), 0.001, 0.03), g * 0.6)
def clack(t, g=0.1): put(sfx, t, lpfast(noise(0.04), 2200) * env(int(0.04 * SR), 0.001, 0.02), g)

whoosh(fr(10), 1.0, 0.2); twinkle(fr(52), 0.14); popx(fr(60), 0.15, 700)
popx(fr(215), 0.2, 600); thud(fr(339), 0.45, 45)
whoosh(fr(395), 1.0, 0.4); popx(fr(422), 0.15, 650)
n = int((fr(633) - fr(452)) * SR); put(sfx, fr(452), lpfast(noise(n / SR), 500) * 0.06, 1.0)
popx(fr(470), 0.15, 700); whoosh(fr(560), 0.8, 0.2); twinkle(fr(610), 0.1); popx(fr(735), 0.15, 750); twinkle(fr(740), 0.1)
popx(fr(768), 0.2, 600)
for i in range(18): popx(fr(845 + i * 3), 0.06, 900 + i * 20)
popx(fr(928), 0.18, 650)
for i in range(7): popx(fr(975 + i * 6), 0.1, 800)
for f_ in range(1063, 1160, 12): clack(fr(f_), 0.05)
for f_ in range(1161, 1260, 17): clack(fr(f_), 0.12)
whoosh(fr(1264), 0.8, 0.3)
for f_ in range(1319, 1390, 8): clack(fr(f_), 0.12); 
n = int((fr(1391) - fr(1319)) * SR); put(sfx, fr(1319), lpfast(noise(n / SR), 300) * 0.1, 1.0)
thud(fr(1430), 0.3, 80)
stamp(fr(1523)); stamp(fr(1568)); stamp(fr(1613))
whoosh(fr(1680), 1.2, 0.15)
popx(fr(1756), 0.2, 600); stamp(fr(1815), 0.45)
whoosh(fr(1950), 1.5, 0.2); twinkle(fr(2040), 0.08)
for i in range(8): whoosh(fr(2135 + i * 4), 0.3, 0.06)
whoosh(fr(2300), 0.4, 0.25); thud(fr(2318), 0.3, 70)
twinkle(fr(2468), 0.14); thud(fr(2536), 0.4, 48)
def save(name, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.9, -1, 1)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
save('music.wav', music); save('sfx.wav', sfx); print('music.wav sfx.wav', DUR, 's')
