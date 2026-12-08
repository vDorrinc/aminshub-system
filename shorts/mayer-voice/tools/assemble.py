"""Assemble multi-voice episode audio + timing + old->new frame map.
python tools/assemble.py 1 [keep_scenes_csv]   (run from shorts/ferar-ticket)
Writes ep<N>/voice.wav, ep<N>/work/timing2.json, ep<N>/web/talk.js (TALK in new frames + MAP new->old frame)."""
import json, re, subprocess, sys, os, wave, tempfile, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import timing as T
ep = sys.argv[1]; d = f'ep{ep}'; keep = {int(x) for x in sys.argv[2].split(',')} if len(sys.argv) > 2 else set()
SR = 48000; FPS = 30; GAP_SCENE = 1.3; GAP_LINE = 0.55
HOLD = {1: 1.0, 2: 1.5, 4: 1.0, 5: 1.5, 6: 2.0, 7: 1.0, 8: 1.5, 9: 2.0, 10: 3.5, 11: 1.5, 12: 3.0, 13: 3.5}; TAIL = 5.0
lines = json.load(open(f'{d}/lines.json', encoding='utf-8'))

def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)
def trim(x, db=-42, pad=0.08):
    n = int(0.02 * SR); m = len(x) // n; r = np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1)) + 1e-12
    on = np.where(20 * np.log10(r / r.max()) > db)[0]
    a = max(0, on[0] * n - int(pad * SR)); b = min(len(x), (on[-1] + 1) * n + int(pad * SR)); return x[a:b]
def grms(x):
    n = int(0.05 * SR); m = len(x) // n; r = np.sqrt(np.mean(x[:m * n].reshape(m, n) ** 2, axis=1)); thr = r.max() * 10 ** (-30 / 20)
    return float(np.sqrt(np.mean(r[r > thr] ** 2)))
clean = lambda t: re.sub(r'\[[^\]]*\]', '', t).replace('…', ',').replace('"', '')
norm = lambda t: re.sub(r'[^ঀ-৿0-9A-Za-z]', '', re.sub(r'\[[^\]]*\]', '', t))

ref = None; audio = []; t = 0.0; items = []; phrases = []; scenes = []
for si, scene in enumerate(lines, 1):
    src = [('narrator', '\n'.join(x[1] for x in scene), f'{d}/voice/scene{si:02d}.mp3')] if si in keep else \
          [(r, tx, f'{d}/lines/s{si:02d}_{k:02d}_{r}.mp3') for k, (r, tx) in enumerate(scene, 1)]
    s0 = t
    for k, (role, tx, p) in enumerate(src):
        x = trim(dec(p))
        if role == 'narrator' and ref is None: ref = grms(x)
        if ref is not None: x *= ref / grms(x)
        if k: audio.append(np.zeros(int(GAP_LINE * SR))); t += GAP_LINE
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tf: tmp = tf.name
        with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
        segs, D = T.speech_segments(tmp); os.remove(tmp); D = len(x) / SR
        _, phr, cost = T.align(clean(tx), segs)
        items.append({'scene': si, 'role': role, 's': round(t, 3), 'e': round(t + D, 3)})
        phrases += [{'scene': si, 'role': role, 'text': q['text'], 's': round(q['s'] + t, 3), 'e': round(q['e'] + t, 3)} for q in phr]
        audio.append(x); t += D
    scenes.append({'scene': si, 's': round(s0, 3), 'e': round(t, 3)}); print(f'scene {si} {s0:7.2f}-{t:7.2f}')
    if si < len(lines): gp = GAP_SCENE + HOLD.get(si, 0); audio.append(np.zeros(int(gp * SR))); t += gp
    else: audio.append(np.zeros(int(TAIL * SR))); t += TAIL
y = np.concatenate(audio); y *= 0.89 / max(np.max(np.abs(y)), 1e-9)
with wave.open(f'{d}/voice.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
N = int(round(t * FPS)); json.dump({'duration': t, 'frames': N, 'scenes': scenes, 'items': items, 'phrases': phrases}, open(f'{d}/work/timing2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---- new -> old frame map, anchored on character positions inside each scene
old = json.load(open(f'{d}/work/timing.json', encoding='utf-8')) if os.path.exists(f'{d}/work/timing.json') else {'scenes': [{'scene': x['scene'], 'e': x['e'], 'phrases': [q for q in phrases if q['scene'] == x['scene']]} for x in scenes], 'duration': t, 'frames': N}
def anchors(phl):
    pts = []; c = 0
    for q in phl:
        L = len(norm(q['text'])); pts += [(c, q['s']), (c + L, q['e'])]; c += L
    return pts, c
nt, ot = [0.0], [0.0]
for so in old['scenes']:
    si = so['scene']; sn = scenes[si - 1]
    po, co = anchors(so['phrases']); pn, cn = anchors([q for q in phrases if q['scene'] == si])
    if co != cn: print(f'  scene {si}: text length differs old {co} new {cn}, scaling')
    for c, tn in pn:
        cc = c * co / max(cn, 1); to = np.interp(cc, [p[0] for p in po], [p[1] for p in po])
        nt.append(tn); ot.append(to)
    nt += [sn['e']]; ot += [so['e']]
nt.append(t); ot.append(old['duration'])
nt, ot = np.array(nt), np.array(ot); o = np.argsort(nt, kind='stable'); nt, ot = nt[o], np.maximum.accumulate(ot[o])
MAP = [int(round(np.interp(f / FPS, nt, ot) * FPS)) for f in range(N)]
TALK = {}
for q in phrases:
    if q['role'] != 'narrator': TALK.setdefault(q['role'], []).append([int(q['s'] * FPS), int(q['e'] * FPS)])
open(f'{d}/web/talk.js', 'w', encoding='utf-8').write(f'export const TALK={json.dumps(TALK)};\nexport const N={old["frames"]};\nexport const NN={N};\nexport const MAP={json.dumps(MAP, separators=(",", ":"))};\n')
print('duration', round(t, 2), 'frames', N, 'talk', {k: len(v) for k, v in TALK.items()})
