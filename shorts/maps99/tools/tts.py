import json, os, base64, urllib.request, pathlib
V = "c4pBTETdi0y1RFtNS9bI"  # "Amin" cloned voice
# Same setup as the UK video (Audio/Long, ElevenLabs_*_Amin_ivc_s50_sim75_v4): Eleven v4, stability 0.50, similarity 0.75
lines = json.load(open('lines.json', encoding='utf-8'))
out = pathlib.Path('voice')
for i, t in enumerate(lines, 1):
    f = out / f'l{i}.mp3'
    if f.exists(): continue
    body = json.dumps({"text": t, "model_id": "eleven_v4", "language_code": "bn", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_192', data=body,
          headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
    d = json.loads(urllib.request.urlopen(req, timeout=300).read())
    f.write_bytes(base64.b64decode(d['audio_base64']))
    json.dump(d.get('alignment') or d.get('normalized_alignment'), open(out / f'l{i}.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(f.name, 'ok')
