"""Make 9:16 Facebook Reels from Amin's Hub long videos.

usage:  python shorts/fb-reels/make_reel.py [clip-id ...]      (all clips in clips.json if none given)

Layout (1080x1920): dark brand background (#10141c); 'Amin's Hub' mark at the top; the 16:9 video sits in the middle
(1080x608); a yellow hook block sits on top (Li Ador Noirrit Bold, shaped by Edge via cine/cinekit/typeset.mjs);
a small CTA line sits under the video; for the last 2.5 s an end card fades in ("পুরো ভিডিও YouTube-এ").
Output: shorts/fb-reels/out/<id>.mp4 (not in git).
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
CINEKIT = os.path.join(ROOT, 'cine', 'cinekit')
WORK = os.path.join(HERE, 'work')
OUT = os.path.join(HERE, 'out')
W, H = 1080, 1920
VID_Y = 656                      # top of the 1080x608 video
FONT = "'Li Ador Noirrit','Baloo Da 2',sans-serif"
YELLOW = (255, 210, 63, 255)
END_LEN = 2.5


def typeset(jobs):
    jf = os.path.join(WORK, 'jobs.json')
    with open(jf, 'w', encoding='utf8') as f:
        json.dump(jobs, f, ensure_ascii=False)
    subprocess.run(['node', os.path.join(CINEKIT, 'typeset.mjs'), jf], check=True, cwd=CINEKIT)


def block(job_out):
    return Image.open(os.path.join(job_out, 'block.png')).convert('RGBA')


def overlays(c):
    d = os.path.join(WORK, c['id'])
    jobs = [
        dict(id='hook', out=os.path.join(d, 'hook'), text=c['hook'], font=FONT, size=84, weight=700,
             color='#111111', maxw=940, align='center', lh=1.3, pad=10),
        dict(id='cta', out=os.path.join(d, 'cta'), text='পুরো ভিডিও YouTube-এ · লিংক কমেন্টে 👇', font=FONT,
             size=46, weight=600, color='#ffffff', pad=8, shadow='0 3px 10px rgba(0,0,0,.8)'),
        dict(id='end1', out=os.path.join(d, 'end1'), text='পুরো ভিডিও YouTube-এ', font=FONT, size=84,
             weight=700, color='#ffffff', pad=10),
        dict(id='end2', out=os.path.join(d, 'end2'), text='লিংক প্রথম কমেন্টে 👇', font=FONT, size=66,
             weight=700, color='#111111', pad=10),
        dict(id='brand', out=os.path.join(d, 'brand'), text="Amin's Hub", font="'Baloo Da 2',sans-serif",
             size=44, weight=800, color='#ffffff', pad=6, shadow='0 2px 8px rgba(0,0,0,.8)'),
    ]
    typeset(jobs)
    # main overlay: hook block on top, CTA under the video, brand at the bottom
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(ov)
    hook = block(jobs[0]['out'])
    hw, hh = hook.size
    bx0, by1 = 50, VID_Y - 70
    by0 = by1 - hh - 70
    dr.rounded_rectangle([bx0, by0, W - bx0, by1], radius=28, fill=YELLOW)
    ov.alpha_composite(hook, ((W - hw) // 2, by0 + 35))
    cta = block(jobs[1]['out'])
    ov.alpha_composite(cta, ((W - cta.size[0]) // 2, VID_Y + 608 + 60))
    br = block(jobs[4]['out'])
    ov.alpha_composite(br, ((W - br.size[0]) // 2, 150))
    ov.save(os.path.join(d, 'overlay.png'))
    # end card: dark panel, white headline, yellow pill
    ec = Image.new('RGBA', (W, H), (8, 10, 14, 228))
    e1 = block(jobs[2]['out'])
    e2 = block(jobs[3]['out'])
    y = H // 2 - e1.size[1] - 40
    ec.alpha_composite(e1, ((W - e1.size[0]) // 2, y))
    py0 = H // 2 + 40
    pw, ph = e2.size[0] + 80, e2.size[1] + 40
    ImageDraw.Draw(ec).rounded_rectangle([(W - pw) // 2, py0, (W + pw) // 2, py0 + ph], radius=ph // 2, fill=YELLOW)
    ec.alpha_composite(e2, ((W - e2.size[0]) // 2, py0 + 20))
    ec.alpha_composite(br, ((W - br.size[0]) // 2, 150))
    ec.save(os.path.join(d, 'endcard.png'))
    return os.path.join(d, 'overlay.png'), os.path.join(d, 'endcard.png')


def render(c):
    os.makedirs(os.path.join(WORK, c['id']), exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    ov, ec = overlays(c)
    segs = c['segments']
    total = sum(b - a for a, b in segs)
    fc = []
    for i, (a, b) in enumerate(segs):
        fc.append(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}]')
        fc.append(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,'
                  f'afade=t=out:st={b - a - 0.06:.3f}:d=0.06[a{i}]')
    fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=1[cv][ca]')
    fc.append('[cv]scale=1080:608[fg]')
    fc.append(f'[3:v][fg]overlay=0:{VID_Y}[base]')
    fc.append('[base][1:v]overlay=0:0[o1]')
    st = total - END_LEN
    fc.append(f'[2:v]format=rgba,fade=t=in:st={st:.3f}:d=0.4:alpha=1[ec]')
    fc.append(f"[o1][ec]overlay=0:0:enable='gte(t,{st:.3f})',format=yuv420p[vout]")
    fc.append(f'[ca]afade=t=out:st={total - 0.6:.3f}:d=0.6[aout]')
    out = os.path.join(OUT, c['id'] + '.mp4')
    cmd = ['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(ROOT, c['src']),
           '-loop', '1', '-t', f'{total:.3f}', '-i', ov, '-loop', '1', '-t', f'{total:.3f}', '-i', ec,
           '-f', 'lavfi', '-i', f'color=c=0x10141c:s={W}x{H}:r=30:d={total:.3f}',
           '-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]',
           '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-profile:v', 'high',
           '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{total:.3f}', out]
    subprocess.run(cmd, check=True)
    print(f'{c["id"]}: {total:.1f}s -> {out}')


if __name__ == '__main__':
    clips = json.load(open(os.path.join(HERE, 'clips.json'), encoding='utf8'))
    want = set(sys.argv[1:])
    for c in clips:
        if not want or c['id'] in want:
            render(c)
