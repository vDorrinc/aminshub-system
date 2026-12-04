# python mkhead.py <dir> <dur> <title> <subtitle>  -> web/_head.js, web/_tail.js (from gold) with N, SP, title
import sys, json, re
d, dur, title, sub = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4]
N = round(dur * 30)
P = json.load(open(f'{d}/work/pieces.json', encoding='utf-8'))
SP = [[round(a * 30), round(b * 30)] for a, b, t in P]
h = open('gold/web/_head.js', encoding='utf-8').read()
h = h.replace('N = 2567', f'N = {N}')
h = re.sub(r'const SP = \[.*?\];', 'const SP = ' + json.dumps(SP).replace(' ', '') + ';', h, flags=re.S)
h = h.replace("'স্বর্ণের দাম কেন বাড়ে?'", repr(title)).replace("'টাকা ও অর্থনীতি'", repr(sub))
assert repr(title) in h
t = open('gold/web/_tail.js', encoding='utf-8').read().replace('es(f, 2556, 2566)', f'es(f, {N-11}, {N-1})')
open(f'{d}/web/_head.js', 'w', encoding='utf-8').write(h); open(f'{d}/web/_tail.js', 'w', encoding='utf-8').write(t)
print(d, 'N', N, 'SP', len(SP))
for a, b, t in P: print(round(a*30), round(b*30), t[:40])
