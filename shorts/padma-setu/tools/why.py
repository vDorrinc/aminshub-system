import os,json,urllib.request,urllib.error
K={'xi-api-key':os.environ['ELEVENLABS_API_KEY'],'Content-Type':'application/json'}
t=json.load(open('lines.json',encoding='utf-8'))[7]
b=json.dumps({"text":t,"model_id":"eleven_v4","language_code":"bn","voice_settings":{"stability":.5,"similarity_boost":.75}}).encode()
for u,d in(('https://api.elevenlabs.io/v1/user/subscription',None),('https://api.elevenlabs.io/v1/text-to-speech/c4pBTETdi0y1RFtNS9bI/with-timestamps',b)):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,data=d,headers=K),timeout=120).read()
        j=json.loads(r); print({k:j[k] for k in('tier','character_count','character_limit','next_character_count_reset_unix','status') if k in j} or 'ok')
    except urllib.error.HTTPError as e: print(u[-30:],e.code,e.read()[:400])
