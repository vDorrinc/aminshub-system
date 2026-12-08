#!/usr/bin/env python3
"""Original synthesized emotional music bed + sparse SFX stem for a Ferar Ticket episode.
python ep_audio.py <ep_dir> <cues.json>   ->  <ep_dir>/work/music.wav, sfx.wav (48 kHz mono)
cues.json: {"sections":[[start_s, mood], ...], "sfx":[[t_s, "folder/name", gain, max_len_s], ...]}
moods: warm, tender, tense, sad, hope, dark, end"""
import sys, json, subprocess, wave, numpy as np
SR = 48000
ep, cues = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{ep}/voice.wav'], capture_output=True, text=True).stdout)
N = int(dur * SR) + SR; rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# chord progressions (MIDI) per mood, 4 chords, one per bar
PROG = {
 'warm':   [[48, 55, 64, 67], [45, 52, 60, 64], [41, 48, 57, 60], [43, 50, 59, 62]],   # C Am F G
 'tender': [[41, 48, 57, 64], [43, 50, 59, 62], [45, 52, 60, 64], [41, 48, 57, 60]],   # Fmaj7 G Am F
 'tense':  [[45, 52, 57, 60], [45, 51, 57, 60], [44, 52, 56, 59], [45, 52, 57, 60]],
 'sad':    [[45, 52, 60, 64], [41, 48, 57, 60], [48, 55, 60, 64], [43, 50, 55, 59]],   # Am F C G
 'hope':   [[48, 55, 64, 67], [43, 50, 59, 67], [45, 52, 60, 69], [41, 48, 60, 65]],
 'dark':   [[45, 52, 57, 60], [41, 48, 53, 56], [44, 51, 56, 59], [45, 52, 57, 60]],
 'end':    [[41, 48, 57, 64], [43, 50, 59, 62], [48, 55, 64, 67], [48, 55, 64, 67]],
}
BAR = {'warm': 2.6, 'tender': 3.0, 'tense': 3.2, 'sad': 3.4, 'hope': 2.8, 'dark': 3.6, 'end': 3.2}
ARP = {'warm': 1, 'tender': 1, 'tense': 0, 'sad': 1, 'hope': 1, 'dark': 0, 'end': 1}

def pad(freqs, n, bright):
    t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        for k, a in ((1, 1), (2, 0.25 * bright), (3, 0.08 * bright)):
            x += a * np.sin(2 * np.pi * f * k * t * (1 + 0.0015 * np.sin(2 * np.pi * 0.2 * t + f)))
    e = np.minimum(1, t / 0.8) * np.minimum(1, (n / SR - t) / 0.8); return x * e / len(freqs)

def pluck(f, n):
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.1 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.004)

music = np.zeros(N); secs = cues['sections'] + [[dur + 1, None]]
for (s0, mood), (s1, _) in zip(secs, secs[1:]):
    if mood is None or mood == 'silence': continue
    i0, i1 = int(s0 * SR), min(N, int(s1 * SR)); seg = np.zeros(i1 - i0); b = BAR[mood]; nb = int(np.ceil((s1 - s0) / b))
    for k in range(nb):
        ch = PROG[mood][k % 4]; a = int(k * b * SR); n = min(int((b + 0.8) * SR), len(seg) - a)
        if n <= 0: break
        seg[a:a + n] += pad([hz(m) for m in ch], n, 0.5 if mood in ('dark', 'tense') else 1.0)[:n] * 0.6
        if mood in ('dark', 'tense'): seg[a:a + n] += 0.35 * np.sin(2 * np.pi * hz(ch[0] - 12) * np.arange(n) / SR) * np.minimum(1, np.arange(n) / SR / 1.5)
        if ARP[mood]:
            notes = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12]
            for j, m in enumerate(notes):
                p = a + int(j * b / 4 * SR); L = min(int(1.6 * SR), len(seg) - p)
                if L > 0: seg[p:p + L] += 0.32 * pluck(hz(m), L)
    fade = int(1.2 * SR); e = np.ones(len(seg)); e[:fade] = np.linspace(0, 1, min(fade, len(seg))); e[-fade:] = np.minimum(e[-fade:], np.linspace(1, 0, fade))
    music[i0:i1] += seg * e
# simple room: two feedback delays
for d, g in ((0.113, 0.28), (0.171, 0.2)):
    k = int(d * SR); y = music.copy()
    for i in range(k, N, k): y[i:i + k] += g * y[i - k:i - k + min(k, N - i)]
    music = 0.7 * music + 0.3 * y

def dec(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)
sfx = np.zeros(N)
for t, name, gain, mx in cues['sfx']:
    x = dec(f'C:/Meftahul Amin/sfx-kit/{name}.mp3'); x = x[:int(mx * SR)]
    f = min(len(x), int(0.4 * SR)); x[-f:] *= np.linspace(1, 0, f); x /= max(1e-9, np.max(np.abs(x)))
    i = int(t * SR); n = min(len(x), N - i); sfx[i:i + n] += x[:n] * gain

def save(p, x):
    x = (np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.8, -1, 1) * 32767).astype('<i2')
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
save(f'{ep}/work/music.wav', music); save(f'{ep}/work/sfx.wav', sfx); print('ok', round(dur, 2))
