"""Amin voice for the SSC Short (eleven_v4 s50/sim75). One take with timestamps -> work/voice.mp3 + work/voice.json. Skips if done."""
import os,json,base64,urllib.request,pathlib
P=pathlib.Path(__file__).parent/'work'
T=("এসএসসি পাস? এই বছরই বাংলাদেশিরা সরকারি অনুমতিতে জাপানে গেছেন কাপড় বোনা, সেলাইয়ের কাজ আর সবজি চাষের কাজে। "
"পথ এক, জাপানের টেকনিক্যাল ইন্টার্ন। বয়স আঠারো বা বেশি, জাপানি ভাষা শিখতে হবে। মন্ত্রণালয়ের চিঠি বলছে, এজেন্সি সর্বোচ্চ এক লাখ আটচল্লিশ হাজার দুইশো পঞ্চাশ টাকা নিতে পারবে, জাপানের দিকের খরচ মালিকের। "
"পথ দুই, জাপানের স্পেসিফায়েড স্কিলড ওয়ার্কার। সরকারি গাইডলাইনে ন্যূনতম যোগ্যতা এসএসসি, বয়স আঠারো থেকে পঁয়তাল্লিশ, সাথে জাপানি ভাষা আর কাজের দক্ষতার পরীক্ষা। "
"পথ তিন, দক্ষিণ কোরিয়া। শুধু বোয়েসেলের মাধ্যমে, বয়স আঠারো থেকে উনচল্লিশ, কোরিয়ান ভাষার পরীক্ষায় পাস করতে হয়। "
"খেয়াল করেছেন? তিনটা পথেই আসল চাবি সার্টিফিকেট না, ভাষা। "
"তাই এসএসসি সার্টিফিকেট থাকলে আজই কাছের সরকারি টিটিসিতে জাপানি বা কোরিয়ান ভাষা কোর্সের খোঁজ নিন। আর যে দালাল বলে ভাষা লাগবে না, তার থেকে দূরে থাকুন। "
"আপনি কোন দেশের জন্য প্রস্তুতি নিচ্ছেন, কমেন্টে লিখুন। ভিডিওটা সেভ করে রাখুন।")
if not (P/'voice.mp3').exists():
    b=json.dumps({'text':T,'model_id':'eleven_v4','language_code':'bn','voice_settings':{'stability':.5,'similarity_boost':.75,'style':0.0,'use_speaker_boost':True,'speed':1.0}}).encode()
    r=json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/c4pBTETdi0y1RFtNS9bI/with-timestamps?output_format=mp3_44100_192',data=b,headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY'],'Content-Type':'application/json'}),timeout=300).read())
    (P/'voice.mp3').write_bytes(base64.b64decode(r['audio_base64'])); (P/'voice.json').write_text(json.dumps(r.get('alignment') or r.get('normalized_alignment'),ensure_ascii=False),encoding='utf-8')
print('ok')
