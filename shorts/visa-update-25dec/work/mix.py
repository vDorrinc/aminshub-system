"""Visa update 25 Dec — audio post (v2): processed voice + sectioned, ducked music + sparse SFX/ambience, mastered to -14 LUFS / -1 dBTP.
Follows: professional-video-sound-engineer, professional-audio-post-production, informational-youtube-audio-profile.
Outputs (work/audio/): stems/*.wav, premaster.wav, master.wav, master.m4a, qc.json; prints the QC summary."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
sys.path.insert(0, r"C:\Meftahul Amin\sfx-kit")
from sfxkit import load_sfx, place, SR

W = r"C:\Meftahul Amin\shorts\visa-update-25dec"; OUT = W + r"\work\audio"; os.makedirs(OUT + r"\stems", exist_ok=True)
MUS = r"C:\Meftahul Amin\shorts\nz\music"
plan = json.load(open(W + r"\work\sound_plan.json", encoding='utf-8'))

def dec(path, ch=2, af=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).astype(np.float64)
meter = pyln.Meter(SR)
def lufs(x): return meter.integrated_loudness(x)
def db(x): return 20 * np.log10(max(x, 1e-12))

# 1. voice: gentle HPF, de-ess, 2.5:1 compression (no denoise: recording is clean)
vproc = OUT + r"\stems\voice.wav"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', r"C:\Meftahul Amin\Audio\Long\VisaUpdate25Dec.mp3", '-af',
                'highpass=f=75,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=2.5:attack=15:release=220:makeup=2,aresample=48000',
                '-ac', '2', vproc], check=True)
voice = dec(vproc); N = len(voice); dur = N / SR
V = lufs(voice)

# speech activity envelope (50 ms RMS, gate -38 dBFS), with hold + smooth attack/release for ducking
hop = int(0.05 * SR); m = N // hop
rms = np.sqrt((voice[:m * hop].mean(1).reshape(m, hop) ** 2).mean(1))
act = (20 * np.log10(rms + 1e-9) > -38).astype(float)
hold = int(0.35 / 0.05)
act = np.array([act[max(0, i - hold):i + 1].max() for i in range(m)])          # hold 350 ms after speech
def smooth(a, att, rel):
    out = np.zeros_like(a); s = 0.0
    for i, v in enumerate(a):
        k = att if v > s else rel; s += (v - s) * k; out[i] = s
    return out
duck = smooth(act, 0.6, 0.12)                                                    # ~80 ms in, ~400 ms out
duck_s = np.interp(np.arange(N) / SR, np.arange(m) * 0.05, duck)

# 2. music sections with crossfades, base level, ducking automation, dropout
music = np.zeros((N, 2))
for s in plan['music']:
    a = dec(MUS + '\\' + s['file'], af=plan.get('music_eq'))
    seg = a[int(s['src_in'] * SR):int((s['src_in'] + (s['end'] - s['start']) + s['xfade']) * SR)].copy()
    L = len(seg); fi = int(s['fade_in'] * SR); fo = int(s['xfade'] * SR)
    if fi: seg[:fi] *= np.linspace(0, 1, fi)[:, None] ** 1.5
    if fo: seg[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    st = int(s['start'] * SR); en = min(N, st + L); music[st:en] += seg[:en - st] * 10 ** (s.get('trim_db', 0) / 20)
M0 = lufs(music)
under = plan['music_under_voice_lu']; lift = plan['music_gap_lift_db']
g = 10 ** ((V - under - M0) / 20)                                             # music loudness = voice - under (while speaking)
gain = g * 10 ** ((lift * (1 - duck_s)) / 20)                                  # lifts a few dB only in real pauses
for d in plan.get('music_dropouts', []):
    t = np.arange(N) / SR
    w = np.clip(np.minimum((t - d['start']) / 0.15, (d['end'] - t) / 0.25), 0, 1)
    gain *= 1 - w * (1 - 10 ** (-30 / 20))
music *= gain[:, None]
fade_end = int(plan['music_end_fade'] * SR); music[-fade_end:] *= np.linspace(1, 0, fade_end)[:, None]

# 3. ambience beds (lightly ducked) and 4. SFX accents (onset-aligned to the visual)
amb = np.zeros((N, 2)); sfx = np.zeros((N, 2)); missing = []
for b in plan['ambience']:
    a, _ = load_sfx(b['name'], V, b['rel_lu'], fade_in=b.get('fade', 0.8), fade_out=b.get('fade', 0.8), max_len=b['end'] - b['start'])
    st = int(b['start'] * SR); en = min(N, st + len(a)); amb[st:en] += a[:en - st]
amb *= (1 - 0.4 * duck_s)[:, None]
for e in plan['sfx']:
    try:
        s_ = load_sfx(e['name'], V, e['rel_lu'], fade_out=e.get('fade_out', 0.08), max_len=e.get('max_len'))
        if e.get('align') == 'hit':                        # put the loudest moment (the hit) on the visual, not the swell start
            tpk = np.argmax(np.abs(s_[0]).max(1)) / SR; place(sfx, s_, e['at'] - tpk, align_onset=False); e['hit_offset_s'] = round(tpk, 2)
        else: place(sfx, s_, e['at'], align_onset=True)
    except KeyError: missing.append(e['name'])

for name, x in (('music', music), ('ambience', amb), ('sfx', sfx)): sf.write(OUT + rf"\stems\{name}.wav", x.astype(np.float32), SR, subtype='FLOAT')

# 5. premaster, then 2-pass loudnorm to -14 LUFS / -1 dBTP
pre = voice + music + amb + sfx
sf.write(OUT + r"\premaster.wav", pre.astype(np.float32), SR, subtype='FLOAT')
p1 = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUT + r"\premaster.wav", '-af', 'loudnorm=I=-14:TP=-1.0:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(p1[p1.rindex('{'):p1.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-1.0:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + r"\premaster.wav", '-af', ln + ',aresample=48000', '-c:a', 'pcm_s16le', OUT + r"\master.wav"], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + r"\master.wav", '-c:a', 'aac', '-b:a', '256k', OUT + r"\master.m4a"], check=True)

# 6. QC
def ebu(path):
    t = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = t[t.rindex('Summary'):]
    g_ = lambda k: float(s.split(k)[1].split()[0])
    return dict(I=g_('I:'), LRA=g_('LRA:'), TP=g_('Peak:'))
mst, _ = sf.read(OUT + r"\master.wav")
def seg_l(x, a, b):
    y = x[int(a * SR):int(b * SR)]
    try: return round(lufs(y), 1)
    except Exception: return None
spk = duck_s > 0.9
mus_rel = db(np.sqrt((music[spk] ** 2).mean())) - db(np.sqrt((voice[spk] ** 2).mean()))
qc = dict(duration_s=round(dur, 3), voice_lufs=round(V, 1), music_vs_voice_while_speaking_db=round(mus_rel, 1),
          premaster=ebu(OUT + r"\premaster.wav"), master=ebu(OUT + r"\master.wav"),
          master_peak_dbfs=round(db(np.abs(mst).max()), 2), clipped_samples=int((np.abs(mst) >= 0.999).sum()),
          longest_silence_s=None, sfx_events=len(plan['sfx']), ambience_beds=len(plan['ambience']), music_sections=len(plan['music']),
          missing_assets=missing, loudness_by_section={s['label']: seg_l(mst, s['start'], s['end']) for s in plan['music']})
quiet = np.abs(mst).max(1) < 10 ** (-60 / 20); runs = np.diff(np.r_[0, quiet.astype(int), 0]); st = np.where(runs == 1)[0]; en = np.where(runs == -1)[0]
qc['longest_silence_s'] = round(float(((en - st).max() if len(st) else 0) / SR), 2)
json.dump(qc, open(OUT + r"\qc.json", 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(qc, ensure_ascii=False, indent=1))
