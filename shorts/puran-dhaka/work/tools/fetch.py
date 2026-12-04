import json, sys, urllib.request, time, re, os
UA = {'User-Agent': 'StoryFilmResearch/1.0 (educational video research)'}
items = json.load(open(sys.argv[1], encoding='utf-8')); pick = json.loads(sys.argv[2]); out = sys.argv[3]
os.makedirs(out, exist_ok=True); rows = []
for name, idx in pick.items():
    it = items[idx]; url = it['thumb']
    for a in range(4):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read(); break
        except Exception as e:
            print('retry', name, e); time.sleep(6)
    open(os.path.join(out, name + '.jpg'), 'wb').write(data)
    rows.append(f"| {name}.jpg | {it['title'][5:]} | {it['artist'] or 'see page'} | {it['lic']} | {it['page']} |")
    print(name, len(data)); time.sleep(1.5)
open(os.path.join(out, '..', 'ASSETS.md'), 'w', encoding='utf-8').write(
    '# Puran Dhaka video: image assets (downloaded 4 Dec 2026 from Wikimedia Commons, with the user\'s OK)\n\n'
    '| File | Commons title | Author | Licence | Source page |\n|---|---|---|---|---|\n' + '\n'.join(rows) + '\n')
