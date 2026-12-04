import subprocess, numpy as np, json, sys
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
a = np.frombuffer(raw, np.float32)
m = WhisperModel('small', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, language='bn', word_timestamps=True, beam_size=3)
out=[]
for s in segs:
    out.append(dict(s=round(s.start,2), e=round(s.end,2), t=s.text, w=[(round(w.start,2),round(w.end,2),w.word) for w in s.words]))
json.dump(out, open(sys.argv[2],'w',encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out))
