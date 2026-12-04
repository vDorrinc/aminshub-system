#!/usr/bin/env python3
"""Mix voice + music + sfx -> mix_raw.wav (48 kHz stereo).  python mix.py voice.mp3 music.wav sfx.wav

Voice is never altered apart from the single linear gain applied to the whole mix.
Music: gated RMS = 0.50 x voice gated RMS (-6 dB).  SFX: gated RMS <= 0.45 x voice, peak <= 0.70 x voice peak.
One linear gain + a hard peak ceiling on the sum. No ducking, no compression."""
import sys, subprocess, wave, numpy as np
SR = 48000

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)

def gated_rms(x, win=0.05, rel_db=-30):
    n = int(win * SR); m = len(x) // n
    if m == 0: return float(np.sqrt(np.mean(x ** 2)))
    r = np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1)); thr = r.max() * 10 ** (rel_db / 20)
    return float(np.sqrt(np.mean(r[r > thr] ** 2)))

voice, music, sfx = (load(p) for p in sys.argv[1:4])
n = len(voice); music = np.pad(music, (0, max(0, n - len(music))))[:n]; sfx = np.pad(sfx, (0, max(0, n - len(sfx))))[:n]
vr, vp = gated_rms(voice), np.max(np.abs(voice))
mg = 0.5 * vr / gated_rms(music)
sg = min(0.45 * vr / gated_rms(sfx), 0.7 * vp / np.max(np.abs(sfx)))
music *= mg; sfx *= sg
mix = voice + music + sfx
g = min(1.0, 0.89 / np.max(np.abs(mix)))          # one linear gain; only reduces if the sum would clip
mix = np.clip(mix * g, -0.891, 0.891)             # peak ceiling (-1 dBFS)
db = lambda a: 20 * np.log10(max(a, 1e-12))
print(f'voice  gated RMS {db(vr):6.1f} dBFS  peak {db(vp):6.1f}')
print(f'music  gated RMS {db(gated_rms(music)):6.1f} dBFS  = {gated_rms(music) / vr:.2f} x voice  (target 0.50)')
print(f'sfx    gated RMS {db(gated_rms(sfx)):6.1f} dBFS  = {gated_rms(sfx) / vr:.2f} x voice  peak {np.max(np.abs(sfx)) / vp:.2f} x voice peak (cap 0.70)')
print(f'mix    gain {g:.3f}  peak {db(np.max(np.abs(mix))):6.1f} dBFS  samples at ceiling {int(np.sum(np.abs(mix) >= 0.8909))}')
st = np.repeat((mix * 32767).astype('<i2')[:, None], 2, axis=1)
with wave.open('mix_raw.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print('mix_raw.wav', round(n / SR, 3), 's')
