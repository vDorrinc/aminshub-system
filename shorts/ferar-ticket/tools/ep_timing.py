"""Per-scene silence alignment -> <ep>/work/timing.json  (python tools/ep_timing.py 1)"""
import json,re,subprocess,sys,os
sys.path.insert(0,os.path.dirname(__file__)); import timing as T
ep=sys.argv[1]; d=f'ep{ep}'; GAP=0.8
scenes=json.load(open('scenes.json',encoding='utf-8'))[ep]
out=[];t0=0.0
for i,txt in enumerate(scenes,1):
    a=f'{d}/voice/scene{i:02d}.mp3'
    clean=re.sub(r'\[[^\]]*\]','',txt).replace('…',',')
    segs,D=T.speech_segments(a)
    words,phr,cost=T.align(clean,segs)
    out.append({'scene':i,'s':round(t0,3),'e':round(t0+D,3),'phrases':[{'text':p['text'],'s':round(p['s']+t0,3),'e':round(p['e']+t0,3)} for p in phr]})
    print(f'scene {i} {t0:7.2f}-{t0+D:7.2f} cost {cost:.2f} phrases {len(phr)}')
    t0+=D+GAP
json.dump({'duration':t0-GAP,'frames':int(round((t0-GAP)*30)),'scenes':out},open(f'{d}/work/timing.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
