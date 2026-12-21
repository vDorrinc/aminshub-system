# Join voice/sN.json (ElevenLabs character alignment) into work/words.json: words [start, end, word, section]
import json, subprocess, glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
n = len(glob.glob('voice/s*.json')); GAP = 0.7
dur = lambda f: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
words, secs, off = [], [], 0.0
for i in range(1, n + 1):
    a = json.load(open(f'voice/s{i}.json', encoding='utf-8'))
    ch, st, en = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    cur = None
    for c, s, e in zip(ch, st, en):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = [round(off + s, 3), round(off + e, 3), c, i]
        else: cur[1] = round(off + e, 3); cur[2] += c
    if cur: words.append(cur)
    secs.append(round(off, 3)); off += dur(f'voice/s{i}.mp3') + (GAP if i < n else 0.3)
json.dump({'words': words, 'sections': secs, 'total': round(off, 2)}, open('work/words.json', 'w', encoding='utf-8'), ensure_ascii=False)
with open('work/words.txt', 'w', encoding='utf-8') as f:
    for w in words: f.write(f'{w[0]:7.2f} {w[1]:7.2f} s{w[3]} {w[2]}\n')
print(len(words), secs, round(off, 2))
