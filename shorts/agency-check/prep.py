import json, subprocess, re
GAP = 0.30
words, sections, parts, t0 = [], [], [], 0.25
for i in range(1, 6):
    a = json.load(open(f'voice/l{i}.json', encoding='utf-8'))
    ch, st, en = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    s0 = max(0, st[next(k for k, c in enumerate(ch) if c.strip())] - 0.05)
    s1 = en[max(k for k, c in enumerate(ch) if c.strip())] + 0.12
    parts.append((f'voice/l{i}.mp3', s0, s1))
    cur, ws = '', None
    for c, a0, a1 in zip(ch, st, en):
        if c.isspace():
            if cur: words.append({'w': cur, 's': round(t0 + ws - s0, 3), 'e': round(t0 + we - s0, 3), 'sec': i}); cur = ''
        else:
            if not cur: ws = a0
            cur += c; we = a1
    if cur: words.append({'w': cur, 's': round(t0 + ws - s0, 3), 'e': round(t0 + we - s0, 3), 'sec': i})
    sections.append({'sec': i, 's': round(t0, 3), 'e': round(t0 + s1 - s0, 3)})
    t0 += (s1 - s0) + GAP
total = round(t0 + 0.9, 2)
# build voice.wav: silence lead + parts with gaps
inputs, filt = [], []
for k, (f, a, b) in enumerate(parts):
    inputs += ['-i', f]
    filt.append(f'[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=mono[a{k}];')
chain = ''.join(filt)
seq = '[s0]' + ''.join(f'[a{k}][g{k}]' for k in range(len(parts)))
gen = 'anullsrc=r=48000:cl=mono,atrim=0:0.25[s0];' + ''.join(f'anullsrc=r=48000:cl=mono,atrim=0:{GAP}[g{k}];' for k in range(len(parts)))
cmd = ['ffmpeg', '-y', '-v', 'error'] + inputs + ['-filter_complex', chain + gen + seq + f'concat=n={1+2*len(parts)}:v=0:a=1,apad,atrim=0:{total}[out]', '-map', '[out]', 'voice.wav']
subprocess.run(cmd, check=True)
json.dump({'total': total, 'sections': sections, 'words': words}, open('timing.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(total, sections)
print(' | '.join(f"{w['w']}@{w['s']}" for w in words))
