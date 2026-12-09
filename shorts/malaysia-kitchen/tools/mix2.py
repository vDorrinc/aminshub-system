#!/usr/bin/env python3
"""Voice-first mix (informational audio profile) -> mix_raw.wav, 48 kHz stereo.
   python mix2.py voice.wav music.wav sfx.wav [music_db=-18] [gap_db=-11] [sfx_db=-14]

Voice: HPF 80 Hz, low-mid cleanup, +2.5 dB presence at 3 kHz, de-ess, 2.5:1 compression.
Music: ducked to music_db under the voice while someone speaks, rising to gap_db in pauses (300 ms ramps).
SFX: gated RMS at sfx_db under the voice, peaks capped at 0.5 x voice peak.
The master is then loudness-normalised (two-pass loudnorm) to -14 LUFS / -1 dBTP by finish2.sh."""
import sys, subprocess, wave, numpy as np
SR = 48000
args = sys.argv[1:]
VO, MU, SX = args[:3]
MUSIC_DB = float(args[3]) if len(args) > 3 else -18.0
GAP_DB = float(args[4]) if len(args) > 4 else -11.0
SFX_DB = float(args[5]) if len(args) > 5 else -14.0

def load(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype='<f4').astype(np.float64)

def gated_rms(x, win=0.05, rel_db=-30):
    n = int(win * SR); m = len(x) // n
    r = np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1)); thr = r.max() * 10 ** (rel_db / 20)
    return float(np.sqrt(np.mean(r[r > thr] ** 2)))

VOICE_FX = ('highpass=f=80,equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.0:g=2.5,'
            'deesser=i=0.35,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2')
voice = load(VO, VOICE_FX); music = load(MU); sfx = load(SX)
n = len(voice); music = np.pad(music, (0, max(0, n - len(music))))[:n]; sfx = np.pad(sfx, (0, max(0, n - len(sfx))))[:n]
vr, vp = gated_rms(voice), np.max(np.abs(voice))

# speech mask from a 50 ms envelope, held 250 ms, then 300 ms smoothing ramp
w = int(0.05 * SR); m = n // w
env = np.sqrt(np.mean(voice[:m * w].reshape(m, w) ** 2, axis=1))
act = env > vr * 10 ** (-28 / 20)
hold = 5
act = np.convolve(act.astype(float), np.ones(2 * hold + 1), 'same') > 0
db_curve = np.where(act, MUSIC_DB, GAP_DB)
k = 6; db_curve = np.convolve(np.pad(db_curve, k, mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), 'valid')
gain_frames = 10 ** (db_curve / 20)
gain = np.interp(np.arange(n), np.arange(m) * w + w / 2, gain_frames)

music = music * (vr / max(gated_rms(music), 1e-9)) * gain
sfx = sfx * min(10 ** (SFX_DB / 20) * vr / max(gated_rms(sfx), 1e-9), 0.5 * vp / max(np.max(np.abs(sfx)), 1e-9))
mix = voice + music + sfx
mix *= 0.7 / np.max(np.abs(mix))   # headroom; loudnorm does the final level
db = lambda a: 20 * np.log10(max(a, 1e-12))
sp = act.repeat(w)[:n] if len(act) * w >= n else np.pad(act.repeat(w), (0, n - len(act) * w))
print(f'music under speech {db(gated_rms(music[sp > 0]) / vr):6.1f} dB re voice; in gaps {db(gated_rms(music[sp == 0]) / vr) if np.any(sp == 0) else 0:6.1f} dB')
print(f'sfx {db(gated_rms(sfx) / vr):6.1f} dB re voice')
st = np.repeat((mix * 32767).astype('<i2')[:, None], 2, axis=1)
with wave.open('mix_raw.wav', 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(st.tobytes())
print('mix_raw.wav', round(n / SR, 3), 's')
