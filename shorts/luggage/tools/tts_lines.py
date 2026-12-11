"""Multi-voice TTS: python tts_lines.py <ep_dir> <scenes csv>  -> <ep_dir>/lines/sNN_KK_role.mp3"""
import json, os, sys, urllib.request, pathlib
ep = pathlib.Path(sys.argv[1]); scenes = [int(x) for x in sys.argv[2].split(',')]
lines = json.load(open(ep / 'lines.json', encoding='utf-8')); V = json.load(open(ep.parent / 'voices.json'))
out = ep / 'lines'; out.mkdir(exist_ok=True)
for s in scenes:
    for k, (role, text) in enumerate(lines[s - 1], 1):
        f = out / f's{s:02d}_{k:02d}_{role}.mp3'
        if f.exists(): continue
        body = json.dumps({"text": text, "model_id": "eleven_v4", "language_code": "bn", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}}).encode()
        req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V[role]}?output_format=mp3_44100_192', data=body,
                                     headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
        try: f.write_bytes(urllib.request.urlopen(req, timeout=300).read()); print(f.name, 'ok')
        except urllib.error.HTTPError as e: print(f.name, 'ERROR', e.code, e.read()[:300])
