"""Amin-voice narration for a long video (ElevenLabs Eleven v4, s50/sim75, same as the UK video).
Usage: python long_tts.py <project> <OutName>            e.g. python long_tts.py welder Welder
       python long_tts.py <project> <OutName> --check    count characters and credits only
Reads <project>/record-script.md, one request per "## " section. Finished sections are skipped, so it is safe to rerun.
Writes <project>/voice/sN.mp3 + sN.json (timings) and Audio/Long/<OutName>.mp3. Stops before spending if credits are short."""
import sys, os, re, json, base64, pathlib, subprocess, urllib.request, hashlib
V = 'c4pBTETdi0y1RFtNS9bI'; GAP = 0.7
S = pathlib.Path(__file__).resolve().parent; proj, name = sys.argv[1], sys.argv[2]
P = S / proj; out = P / 'voice'; H = {'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'}
txt = (P / 'record-script.md').read_text(encoding='utf-8').replace('\r', '')
secs = [re.sub(r'\n+', '\n', b.split('\n', 1)[1]).strip() for b in re.split(r'^## ', txt, flags=re.M)[1:]]
def done(i, t):
    h = out / f's{i}.txt'; return (out / f's{i}.mp3').exists() and h.exists() and h.read_text(encoding='utf-8') == t
need = sum(len(t) for i, t in enumerate(secs, 1) if not done(i, t))
d = json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers=H), timeout=60).read())
left = d['character_limit'] - d['character_count']
print(f'{proj}: {len(secs)} sections, {need} characters to make, {left} credits left')
if '--check' in sys.argv: sys.exit()
if need > left: sys.exit('STOP: not enough credits, nothing generated')
out.mkdir(exist_ok=True)
for i, t in enumerate(secs, 1):
    if done(i, t): continue
    body = json.dumps({'text': t, 'model_id': 'eleven_v4', 'language_code': 'bn', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'style': 0.0, 'use_speaker_boost': True, 'speed': 1.0}}).encode()
    r = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_192', data=body, headers=H), timeout=300).read())
    (out / f's{i}.mp3').write_bytes(base64.b64decode(r['audio_base64']))
    (out / f's{i}.json').write_text(json.dumps(r.get('alignment') or r.get('normalized_alignment'), ensure_ascii=False), encoding='utf-8')
    (out / f's{i}.txt').write_text(t, encoding='utf-8'); print('section', i, 'ok')
n = len(secs); dst = S.parent / 'Audio' / 'Long' / f'{name}.mp3'
if dst.exists() and not (out / 'joined_by_tool').exists(): sys.exit(f'{dst} already exists and is not ours (owner recording?): not overwritten')
inp = sum([['-i', str(out / f's{i}.mp3')] for i in range(1, n + 1)], [])
fc = ''.join(f'[{i}:a]apad=pad_dur={GAP if i < n - 1 else 0.3}[a{i}];' for i in range(n)) + ''.join(f'[a{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '192k', str(dst)], check=True); (out / 'joined_by_tool').touch()
pb = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)
for i, t in enumerate(secs, 1):
    s = pb(out / f's{i}.mp3'); print(f's{i}: {s:.1f}s, {len(t) / s:.1f} chars/s')
print(dst, f'{pb(dst):.1f}s')
