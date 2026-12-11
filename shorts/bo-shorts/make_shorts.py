"""Bangla Orbit Shorts cut from the H01 (পুরান ঢাকা) and H02 (লালবাগ) long videos.

Layout 1080x1920: blurred, darkened copy of the clip as the background; the 16:9 cinekit frame
full-width in the middle; a hook line on top for the first 2.4 s, then a smaller standing title;
phrase captions under the frame (Li Ador Noirrit). Audio = the long video's mastered mix for the
same span, re-normalised to -14 LUFS.
Usage: python make_shorts.py [ids...]   (default: every short whose source exists)
"""
import json, os, subprocess, sys
sys.path.insert(0, 'C:/Meftahul Amin/cine')
from PIL import Image, ImageDraw, ImageFilter
from cinekit.typo import Typesetter

ROOT = 'C:/Meftahul Amin'
HERE = f'{ROOT}/shorts/bo-shorts'; WORK = f'{HERE}/work'; OUTD = f'{HERE}/out'
W, H = 1080, 1920; VY = 640; VH = 608           # video strip
SAFFRON = '#f6b21b'; IVORY = '#f3ead8'
FONT = "'Li Ador Noirrit','Baloo Da 2'"

SHORTS = [
    dict(id='BO_S_H01a_purano', date='2026-12-14', src=f'{WORK}/H01_purano_src.mp4', src_t0=216.60, t0=216.60, t1=252.30,
         audio=f'{ROOT}/cine/projects/puran-dhaka/work/audio/master.m4a', pieces=f'{ROOT}/shorts/puran-dhaka/work/pieces.json',
         first_text='ঢাকা "পুরান" হলো কবে?',
         hook=['পুরান ঢাকা', 'আসলে পুরান না!'], title='ঢাকা "পুরান" হলো কবে?'),
    dict(id='BO_S_H01b_pesha', date='2026-12-17', src=f'{WORK}/H01_pesha_src.mp4', src_t0=82.45, t0=82.45, t1=105.50,
         audio=f'{ROOT}/cine/projects/puran-dhaka/work/audio/master.m4a', pieces=f'{ROOT}/shorts/puran-dhaka/work/pieces.json',
         hook=['শাঁখারি বাজার, তাঁতি বাজার', 'নাম এল কোথা থেকে?'], title='পুরান ঢাকার গলির নামের রহস্য'),
    dict(id='BO_S_H02a_surongo', date='2026-12-18', src=f'{ROOT}/cine/projects/lalbagh/Lalbagh-Kellar-Rohoshyo.mp4', src_t0=0, t0=161.15, t1=194.40,
         audio=f'{ROOT}/cine/projects/lalbagh/work/audio/master.m4a', pieces=f'{ROOT}/shorts/lalbagh/work/pieces.json',
         hook=['লালবাগ কেল্লার নিচে', 'সত্যিই সুড়ঙ্গ আছে?'], title='লালবাগ কেল্লার সুড়ঙ্গ: গল্প না সত্যি?'),
    dict(id='BO_S_H02b_paribibi', date='2026-12-21', src=f'{ROOT}/cine/projects/lalbagh/Lalbagh-Kellar-Rohoshyo.mp4', src_t0=0, t0=92.30, t1=115.25,
         audio=f'{ROOT}/cine/projects/lalbagh/work/audio/master.m4a', pieces=f'{ROOT}/shorts/lalbagh/work/pieces.json',
         last_text='লালবাগ কেল্লা একটা অসম্পূর্ণ কেল্লা।',
         hook=['লালবাগ কেল্লা', 'কেন আজও অসম্পূর্ণ?'], title='পরী বিবি আর অসম্পূর্ণ কেল্লা'),
]


def caption_chunks(s):
    """Phrases inside [t0, t1] -> (start, end, text) chunks of at most 3 words, times relative to t0."""
    P = [dict(start=p[0], end=p[1], text=p[2]) if isinstance(p, list) else p for p in json.load(open(s['pieces'], encoding='utf-8'))]
    rows = [p for p in P if p['end'] > s['t0'] + 0.05 and p['start'] < s['t1'] - 0.05]
    out = []
    for i, p in enumerate(rows):
        a, b, txt = max(p['start'], s['t0']), min(p['end'], s['t1']), p['text']
        if i == 0 and s.get('first_text'): txt = s['first_text']
        if i == len(rows) - 1 and s.get('last_text'): txt = s['last_text']
        words = txt.split(); groups, cur = [], []
        for w in words:
            cur.append(w)
            if len(cur) == 3 or w[-1] in ',।?!': groups.append(' '.join(cur)); cur = []
        if cur: groups.append(' '.join(cur))
        tot = sum(len(g) for g in groups); t = a
        for g in groups:
            d = (b - a) * len(g) / tot
            out.append((t - s['t0'], t + d - s['t0'], g)); t += d
    # hold each caption until the next one starts (no flicker in short gaps)
    fixed = []
    for i, (a, b, g) in enumerate(out):
        nb = out[i + 1][0] if i + 1 < len(out) else s['t1'] - s['t0']
        fixed.append((a, nb if nb - b < 0.6 else b + 0.15, g))
    return fixed


def shadowed(img, blur=10, op=0.85, grow=4):
    a = img.split()[-1].filter(ImageFilter.MaxFilter(grow * 2 + 1)).filter(ImageFilter.GaussianBlur(blur))
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: int(v * op)))
    sh.alpha_composite(img); return sh


def canvas_with(block_img, cy, cx=W // 2):
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); im = shadowed(block_img)
    c.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2))); return c


def build(s):
    sid = s['id']; d = f'{WORK}/{sid}'; os.makedirs(d, exist_ok=True); os.makedirs(OUTD, exist_ok=True)
    T = Typesetter(f'{WORK}/type')
    caps = caption_chunks(s)
    b_hook1 = T.block(s['hook'][0], font=FONT, size=96, weight=700, color=IVORY, maxw=1000, align='center', lh=1.15)
    b_hook2 = T.block(s['hook'][1], font=FONT, size=104, weight=700, color=SAFFRON, maxw=1000, align='center', lh=1.15)
    b_title = T.block(s['title'], font=FONT, size=62, weight=700, color=IVORY, maxw=960, align='center', lh=1.2)
    b_badge = T.block('বাংলা অরবিট', font=FONT, size=40, weight=700, color='#1a1208', ls=0.02)
    b_more = T.block('পুরো ভিডিও চ্যানেলে', font=FONT, size=38, weight=700, color=SAFFRON)
    b_caps = [T.block(g, font=FONT, size=74, weight=700, color='#ffffff', maxw=980, align='center', lh=1.2) for _, _, g in caps]
    T.run()

    # static layer: video-strip rules, badge pill (top), "full video" line under the captions
    st = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(st)
    for y in (VY - 4, VY + VH): dr.rectangle([0, y, W, y + 3], fill=(226, 197, 143, 255))
    bd = b_badge.sprite(); pw, ph = bd.width + 36, bd.height + 6
    dr.rounded_rectangle([W // 2 - pw // 2, 150, W // 2 + pw // 2, 150 + ph], radius=ph // 2, fill=SAFFRON)
    st.alpha_composite(bd, (W // 2 - bd.width // 2, 153))
    mo = b_more.sprite(); st.alpha_composite(shadowed(mo), (W // 2 - mo.width // 2 - 4, 1590))
    st.save(f'{d}/static.png')
    # hook (0-2.4 s): two lines above the strip; title afterwards
    hk = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    h1, h2 = shadowed(b_hook1.sprite()), shadowed(b_hook2.sprite())
    top = 395 - (h1.height + h2.height - 40) // 2
    hk.alpha_composite(h1, (W // 2 - h1.width // 2, top)); hk.alpha_composite(h2, (W // 2 - h2.width // 2, top + h1.height - 40))
    hk.save(f'{d}/hook.png')
    canvas_with(b_title.sprite(), 440).save(f'{d}/title.png')
    for i, b in enumerate(b_caps): canvas_with(b.sprite(), 1420).save(f'{d}/cap{i:02d}.png')

    dur = s['t1'] - s['t0']; ss = s['t0'] - s['src_t0']
    inputs = ['-ss', f'{ss:.3f}', '-t', f'{dur:.3f}', '-i', s['src'], '-ss', f"{s['t0']:.3f}", '-t', f'{dur:.3f}', '-i', s['audio'],
              '-loop', '1', '-i', f'{d}/static.png', '-loop', '1', '-i', f'{d}/hook.png', '-loop', '1', '-i', f'{d}/title.png']
    for i in range(len(caps)): inputs += ['-loop', '1', '-i', f'{d}/cap{i:02d}.png']
    HK = 2.4
    fc = [f'[0:v]fps=30,split[a][b]',
          f'[a]scale=-2:{H},crop={W}:{H},boxblur=28:3,eq=brightness=-0.22:saturation=0.8[bg]',
          f'[b]scale={W}:{VH}[fg]',
          f'[bg][fg]overlay=0:{VY}[v0]', '[v0][2:v]overlay=0:0:shortest=1[v1]',
          f"[3:v]format=rgba,fade=t=out:st={HK - 0.3}:d=0.3:alpha=1[hk]", f"[v1][hk]overlay=0:0:enable='lt(t,{HK})':shortest=1[v2]",
          f"[4:v]format=rgba,fade=t=in:st={HK - 0.2}:d=0.35:alpha=1[ti]", f"[v2][ti]overlay=0:0:enable='gte(t,{HK - 0.2})':shortest=1[v3]"]
    last = 'v3'
    for i, (a, b, _) in enumerate(caps):
        fc.append(f"[{last}][{5 + i}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})':shortest=1[c{i}]"); last = f'c{i}'
    fc.append(f'[{last}]format=yuv420p[vout]')
    fc.append(f'[1:a]afade=t=in:d=0.08,afade=t=out:st={dur - 0.35:.3f}:d=0.35,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[aout]')
    out = f"{OUTD}/{s['date']}_{sid}.mp4"
    cmd = ['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]',
           '-t', f'{dur:.3f}', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-r', '30', '-c:a', 'aac', '-b:a', '192k',
           '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True)
    json.dump([dict(start=round(a, 2), end=round(b, 2), text=g) for a, b, g in caps], open(f'{d}/captions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('made', out, f'{dur:.1f}s', len(caps), 'captions')


if __name__ == '__main__':
    want = sys.argv[1:]
    for s in SHORTS:
        if want and s['id'] not in want: continue
        if not os.path.exists(s['src']): print('skip (no source yet)', s['id']); continue
        build(s)
