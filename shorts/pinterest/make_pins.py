"""Pinterest pin images (1000x1500) from YouTube thumbnails. Run from PowerShell (typeset needs Edge):
   python shorts/pinterest/make_pins.py [ids]"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
WORK, OUT = os.path.join(HERE, 'work'), os.path.join(HERE, 'out')
CINEKIT = os.path.join(ROOT, 'cine', 'cinekit')
FONT = "'Li Ador Noirrit','Baloo Da 2',sans-serif"
GREEN, GOLD = (7, 32, 22), (231, 192, 55)
W, H = 1000, 1500

def typeset(jobs):
    os.makedirs(WORK, exist_ok=True)
    jf = os.path.join(WORK, 'jobs.json')
    json.dump(jobs, open(jf, 'w', encoding='utf-8'), ensure_ascii=False)
    subprocess.run(['node', os.path.join(CINEKIT, 'typeset.mjs'), jf], check=True, cwd=CINEKIT)

def blk(p): return Image.open(os.path.join(p, 'block.png')).convert('RGBA')

def make(p):
    d = os.path.join(WORK, p['id'])
    jobs = [
        dict(id='label', out=d+'/label', text=p['label'], font=FONT, size=40, weight=700, color='#072016', pad=6),
        dict(id='head', out=d+'/head', text=p['head'], font=FONT, size=76, weight=700, color='#ffffff',
             maxw=900, align='center', lh=1.3, pad=10),
        dict(id='sub', out=d+'/sub', text=p['sub'], font="'Segoe UI','Baloo Da 2',sans-serif", size=38, weight=600,
             color='#E7C037', maxw=880, align='center', lh=1.3, pad=6),
        dict(id='cta', out=d+'/cta', text="▶  Watch on YouTube  ·  Amin's Hub", font="'Segoe UI',sans-serif",
             size=40, weight=700, color='#072016', pad=6),
    ]
    typeset(jobs)
    im = Image.new('RGB', (W, H), GREEN); dr = ImageDraw.Draw(im)
    # logo
    logo = Image.open(os.path.join(ROOT, 'shorts/caregiver-edit/assets/logo_round.png')).convert('RGBA').resize((110, 110))
    dr.ellipse([W//2-62, 43, W//2+62, 167], fill=(255,255,255))
    im.paste(logo, (W//2-55, 50), logo)
    # label pill
    lb = blk(d+'/label'); lw, lh = lb.size
    x0 = (W-lw)//2-26; dr.rounded_rectangle([x0, 185, x0+lw+52, 185+lh+16], radius=(lh+16)//2, fill=GOLD)
    im.paste(lb, ((W-lw)//2, 193), lb)
    # headline
    hd = blk(d+'/head'); y = 185+lh+50
    im.paste(hd, ((W-hd.size[0])//2, y), hd); y += hd.size[1]+40
    # thumbnail with gold frame
    th = Image.open(os.path.join(ROOT, p['thumb'])).convert('RGB').resize((920, 518))
    dr.rectangle([34, y-6, W-34, y+518+6], fill=GOLD); im.paste(th, (40, y)); y += 518+50
    sb = blk(d+'/sub'); im.paste(sb, ((W-sb.size[0])//2, y), sb)
    # CTA pill at bottom
    ct = blk(d+'/cta'); cw, ch = ct.size; cy = H-60-ch-20
    dr.rounded_rectangle([(W-cw)//2-36, cy, (W+cw)//2+36, cy+ch+20], radius=(ch+20)//2, fill=GOLD)
    im.paste(ct, ((W-cw)//2, cy+10), ct)
    os.makedirs(OUT, exist_ok=True)
    o = os.path.join(OUT, p['id']+'.jpg'); im.save(o, quality=90); print(o, 'y_end_sub', y+sb.size[1], 'cta_top', cy)

pins = json.load(open(os.path.join(HERE, 'pins.json'), encoding='utf-8'))
want = sys.argv[1:]
for p in pins:
    if not want or p['id'] in want: make(p)
