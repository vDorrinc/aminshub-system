"""Helper for the Amin's Hub SFX kit (Mixkit Sound Effects Free License).

    from sfxkit import load_sfx, place
    voice_lufs = -20.0                                   # measured narration loudness
    s = load_sfx('acc_deep_impact', voice_lufs, rel_lu=-10)
    place(sfx_track, s, at_s=93.0, align_onset=True)     # audible start lands exactly at 93.0 s

Levels are relative to the narration's integrated loudness (LU below voice).
Suggested starting points (adjust by measurement and judgement):
  transition -16 · accent -10 to -12 · ambience -24 to -28 · foley -14 to -18
"""
import json, os, subprocess
import numpy as np

KIT = os.path.dirname(os.path.abspath(__file__))
SR = 48000
INDEX = {os.path.splitext(os.path.basename(e['file']))[0]: e for e in json.load(open(os.path.join(KIT, 'index.json'), encoding='utf-8'))}


def _decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def load_sfx(name, voice_lufs, rel_lu, fade_in=0.0, fade_out=0.05, max_len=None):
    """Return (audio[n,2], onset_s) scaled so its loudness = voice_lufs + rel_lu."""
    e = INDEX[name]
    a = _decode(os.path.join(KIT, e['file']))
    if max_len: a = a[:int(max_len * SR)]
    if e.get('lufs') is not None:
        a = a * 10 ** ((voice_lufs + rel_lu - e['lufs']) / 20)
    n = len(a)
    if fade_in > 0:
        k = min(n, int(fade_in * SR)); a[:k] *= np.linspace(0, 1, k)[:, None]
    if fade_out > 0:
        k = min(n, int(fade_out * SR)); a[-k:] *= np.linspace(1, 0, k)[:, None]
    return a, e['onset_s']


def place(track, sfx, at_s, align_onset=True):
    """Add sfx (from load_sfx) into track[n,2] so its audible onset lands at at_s seconds."""
    a, onset = sfx
    start = int((at_s - (onset if align_onset else 0)) * SR)
    if start < 0: a = a[-start:]; start = 0
    end = min(len(track), start + len(a))
    if end > start: track[start:end] += a[:end - start]
    return track
