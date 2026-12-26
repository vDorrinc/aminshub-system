"""Line starts + word times -> timing.json. Missing voice lines get an estimate (12 chars/s) so visuals can be built first."""
import json,os,subprocess
L=json.load(open('lines.json',encoding='utf-8')); t=0.15; out=[]
for i,s in enumerate(L,1):
    m=f'voice/l{i}.mp3'; est=not os.path.exists(m)
    if est: d=len(s)/12; ch=list(s); st=[k/12 for k in range(len(s))]; en=[(k+1)/12 for k in range(len(s))]
    else:
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',m])); a=json.load(open(f'voice/l{i}.json',encoding='utf-8')); ch,st,en=a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']
        d=min(d,max(en)+.12)
    W=[];cur=None
    for c,a0,b0 in zip(ch,st,en):
        if c.isspace():
            if cur: W.append(cur);cur=None
        elif cur: cur[0]+=c;cur[2]=round(t+b0,3)
        else: cur=[c,round(t+a0,3),round(t+b0,3)]
    if cur: W.append(cur)
    out.append(dict(s=round(t,3),e=round(t+d,3),w=W,est=est)); t+=d+.16
json.dump(dict(dur=round(t+.9,2),lines=out),open('timing.json','w',encoding='utf-8'),ensure_ascii=False)
print('dur',round(t+.9,2),[(o['s'],o['est']) for o in out])
