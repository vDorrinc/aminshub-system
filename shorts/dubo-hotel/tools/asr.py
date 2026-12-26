import sys,json,subprocess,numpy as np
from faster_whisper import WhisperModel
TAIL='tail' in sys.argv
m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=8)
for i,l in enumerate(json.load(open('lines.json',encoding='utf-8')),1):
    if i<1: continue
    s,_=m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error',*(['-sseof','-6'] if TAIL else []),'-i',f'voice/l{i}.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32),language='bn' if i<0 else "hi",beam_size=1,temperature=0,without_timestamps=True,condition_on_previous_text=False,max_new_tokens=200); print(i,l,'\n  =>',''.join(x.text for x in s),flush=True)
