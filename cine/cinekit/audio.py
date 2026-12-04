"""cinekit.audio — voice-first documentary mix for Bangla narration (informational-youtube-audio-profile).

    from cinekit.audio import mix
    qc = mix(plan_json_path)          # writes <out>/stems/*.wav, premaster.wav, master.wav, master.m4a, qc.json

sound_plan.json keys:
  voice: path, voice_in / voice_out (trim, s), out: folder
  voice_chain: ffmpeg filter chain for cleanup (default: HPF, gentle EQ, de-ess, 2.5:1 comp)
  music_dir, music: [{label, start, end, file, src_in, fade_in, xfade, trim_db}]
  music_under_voice_lu (20-25), music_gap_lift_db, music_end_fade, music_dropouts: [{start, end, why}]
  ambience: [{name, start, end, rel_lu, fade, why}]  sfx: [{name, at, rel_lu, align ('onset'|'hit'), max_len, why}]
  target_lufs (-14), target_tp (-1)
Every music/SFX decision carries a 'why' so the blueprint table can be generated from the plan."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln

sys.path.insert(0, r"C:\Meftahul Amin\sfx-kit")
from sfxkit import load_sfx, place, SR

VOICE_CHAIN = ('highpass=f=75,equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.4:g=1.5,'
               'deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=2.5:attack=15:release=220:makeup=2')
MUSIC_EQ = 'highpass=f=90,equalizer=f=180:t=q:w=1:g=-3,equalizer=f=2800:t=q:w=1.2:g=-4'

def _dec(path, af=None, ss=None, to=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + (['-to', str(to)] if to is not None else []) + ['-i', path]
    cmd += (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)

def _db(x): return 20 * np.log10(max(float(x), 1e-12))

def _ebu(path):
    t = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = t[t.rindex('Summary'):]
    g = lambda k: float(s.split(k)[1].split()[0])
    return dict(I=g('I:'), LRA=g('LRA:'), TP=g('Peak:'))

def mix(plan_path):
    plan = json.load(open(plan_path, encoding='utf-8'))
    OUT = plan['out']; os.makedirs(os.path.join(OUT, 'stems'), exist_ok=True)
    meter = pyln.Meter(SR); lufs = meter.integrated_loudness
    tail = plan.get('tail', 0.0)

    # 1. voice cleanup (trimmed), padded with room-tone-free tail for the outro
    voice = _dec(plan['voice'], af=plan.get('voice_chain', VOICE_CHAIN), ss=plan.get('voice_in'), to=plan.get('voice_out'))
    fo = int(plan.get('voice_fade_out', 0.08) * SR); voice[-fo:] *= np.linspace(1, 0, fo)[:, None]
    voice = np.vstack([voice, np.zeros((int(tail * SR), 2))])
    N = len(voice); dur = N / SR; V = lufs(voice)

    # speech activity -> ducking envelope (350 ms hold, ~80 ms attack, ~400 ms release)
    hop = int(0.05 * SR); m = N // hop
    rms = np.sqrt((voice[:m * hop].mean(1).reshape(m, hop) ** 2).mean(1))
    act = (20 * np.log10(rms + 1e-9) > -38).astype(float)
    hold = 7; act = np.array([act[max(0, i - hold):i + 1].max() for i in range(m)])
    out = np.zeros_like(act); s = 0.0
    for i, v in enumerate(act):
        s += (v - s) * (0.6 if v > s else 0.12); out[i] = s
    duck = np.interp(np.arange(N) / SR, np.arange(m) * 0.05, out)

    # 2. music: emotional sections, crossfaded, level = voice - under, lift in pauses, dropouts
    music = np.zeros((N, 2))
    for sec in plan['music']:
        a = _dec(os.path.join(plan['music_dir'], sec['file']), af=plan.get('music_eq', MUSIC_EQ))
        L = int((sec['end'] - sec['start'] + sec.get('xfade', 0)) * SR)
        seg = a[int(sec['src_in'] * SR):int(sec['src_in'] * SR) + L].copy()
        fi = int(sec.get('fade_in', 1) * SR); xf = int(sec.get('xfade', 0) * SR)
        if fi: seg[:fi] *= np.linspace(0, 1, fi)[:, None] ** 1.5
        if xf: seg[-xf:] *= np.linspace(1, 0, xf)[:, None] ** 1.5
        st = int(sec['start'] * SR); en = min(N, st + len(seg))
        music[st:en] += seg[:en - st] * 10 ** (sec.get('trim_db', 0) / 20)
    M0 = lufs(music)
    gain = 10 ** ((V - plan['music_under_voice_lu'] - M0) / 20) * 10 ** ((plan.get('music_gap_lift_db', 6) * (1 - duck)) / 20)
    t = np.arange(N) / SR
    for d in plan.get('music_dropouts', []):
        w = np.clip(np.minimum((t - d['start']) / 0.15, (d['end'] - t) / 0.25), 0, 1)
        gain *= 1 - w * (1 - 10 ** (-30 / 20))
    music *= gain[:, None]
    fe = int(plan.get('music_end_fade', 2.0) * SR); music[-fe:] *= np.linspace(1, 0, fe)[:, None]

    # 3. ambience + 4. sparse SFX (onset or hit aligned to the visual)
    amb = np.zeros((N, 2)); sfx = np.zeros((N, 2)); missing = []
    for b in plan.get('ambience', []):
        a, _ = load_sfx(b['name'], V, b['rel_lu'], fade_in=b.get('fade', 0.8), fade_out=b.get('fade', 0.8), max_len=b['end'] - b['start'])
        st = int(b['start'] * SR); en = min(N, st + len(a)); amb[st:en] += a[:en - st]
    amb *= (1 - 0.4 * duck)[:, None]
    for e in plan.get('sfx', []):
        try:
            s_ = load_sfx(e['name'], V, e['rel_lu'], fade_in=e.get('fade_in', 0.0), fade_out=e.get('fade_out', 0.08), max_len=e.get('max_len'))
            if e.get('align') == 'hit':
                tpk = np.argmax(np.abs(s_[0]).max(1)) / SR; place(sfx, s_, e['at'] - tpk, align_onset=False)
            else: place(sfx, s_, e['at'], align_onset=True)
        except KeyError: missing.append(e['name'])
    for name, x in (('voice', voice), ('music', music), ('ambience', amb), ('sfx', sfx)):
        sf.write(os.path.join(OUT, 'stems', name + '.wav'), x.astype(np.float32), SR, subtype='FLOAT')

    # 5. premaster -> two-pass loudnorm (linear) to target
    I, TP = plan.get('target_lufs', -14), plan.get('target_tp', -1.0)
    pre = os.path.join(OUT, 'premaster.wav'); mst = os.path.join(OUT, 'master.wav')
    sf.write(pre, (voice + music + amb + sfx).astype(np.float32), SR, subtype='FLOAT')
    p1 = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', f'loudnorm=I={I}:TP={TP}:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(p1[p1.rindex('{'):p1.rindex('}') + 1])
    ln = (f"loudnorm=I={I}:TP={TP}:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', ln + ',aresample=48000', '-c:a', 'pcm_s16le', mst], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mst, '-c:a', 'aac', '-b:a', '256k', os.path.join(OUT, 'master.m4a')], check=True)

    # 6. QC
    ms, _ = sf.read(mst)
    spk = duck > 0.9
    qc = dict(duration_s=round(dur, 3), voice_lufs=round(V, 1),
              music_vs_voice_while_speaking_db=round(_db(np.sqrt((music[spk] ** 2).mean())) - _db(np.sqrt((voice[spk] ** 2).mean())), 1),
              premaster=_ebu(pre), master=_ebu(mst), master_peak_dbfs=round(_db(np.abs(ms).max()), 2),
              clipped_samples=int((np.abs(ms) >= 0.999).sum()), sfx_events=len(plan.get('sfx', [])),
              ambience_beds=len(plan.get('ambience', [])), music_sections=len(plan['music']), missing_assets=missing)
    json.dump(qc, open(os.path.join(OUT, 'qc.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return qc

if __name__ == '__main__':
    print(json.dumps(mix(sys.argv[1]), ensure_ascii=False, indent=1))
