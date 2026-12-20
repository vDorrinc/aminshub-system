"""Two new Amin-voice lines for the dalal Short (eleven_v4 s50/sim75). Skips finished files."""
import os,json,base64,urllib.request,pathlib
P=pathlib.Path(__file__).parent/'work'
L={'hook':'পারমিট আমি বানিয়ে দেবো? এ কথা শুনলেই সাবধান। কারণ পারমিটের আবেদন করে নিয়োগকর্তা, দালাল না।','end':'পুরো গাইড নিচের ভিডিওতে। কাজে লাগলে সেভ করে রাখুন।'}
for k,t in L.items():
    if (P/f'{k}.mp3').exists(): continue
    b=json.dumps({'text':t,'model_id':'eleven_v4','language_code':'bn','voice_settings':{'stability':.5,'similarity_boost':.75,'style':0.0,'use_speaker_boost':True,'speed':1.0}}).encode()
    r=json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/c4pBTETdi0y1RFtNS9bI/with-timestamps?output_format=mp3_44100_192',data=b,headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY'],'Content-Type':'application/json'}),timeout=300).read())
    (P/f'{k}.mp3').write_bytes(base64.b64decode(r['audio_base64'])); (P/f'{k}.json').write_text(json.dumps(r.get('alignment') or r.get('normalized_alignment'),ensure_ascii=False),encoding='utf-8'); print(k,'ok')
