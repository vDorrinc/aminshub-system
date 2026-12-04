import json, sys, urllib.request, io, time, re
from PIL import Image, ImageDraw
UA = {'User-Agent': 'StoryFilmResearch/1.0 (educational video research)'}
c = json.load(open(sys.argv[1], encoding='utf-8')); per = int(sys.argv[3])
items, seen = [], set()
for q, v in c.items():
    if not isinstance(v, list): continue
    for it in v[:per]:
        if it['title'] in seen: continue
        seen.add(it['title']); items.append(it)
json.dump(items, open(sys.argv[1].replace('.json', '_items.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
W, H = 300, 200; cols = 8; rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, (H + 18) * rows), 'white'); d = ImageDraw.Draw(sheet)
for i, it in enumerate(items):
    url = re.sub(r'/\d+px-', '/330px-', it['thumb'])
    for a in range(3):
        try:
            im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read())).convert('RGB'); break
        except Exception as e:
            im = None; time.sleep(3)
    if im: im.thumbnail((W, H)); sheet.paste(im, ((i % cols) * W, (i // cols) * (H + 18)))
    d.text(((i % cols) * W + 3, (i // cols) * (H + 18) + H + 2), f'{i} {it["title"][5:38]} [{it["lic"][:12]}]', fill='black')
    time.sleep(0.4)
sheet.save(sys.argv[2], quality=72); print(len(items))
