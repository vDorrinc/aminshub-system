"""cinekit.typo — typography system + kinetic text.

Text is shaped by Edge (correct Bangla conjuncts/matras) via typeset.mjs and cached as PNG sprites.
Usage in a build:
    T = Typesetter(cache_dir)
    hd = T.block('আংটির ভেতর দিয়ে', **STYLE['display'])   # declare all blocks first
    T.run()                                                 # one Edge launch for all blocks
    hd.reveal(canvas, t, x, y, times, mode='mask_up')
"""
import hashlib, json, os, subprocess
from PIL import Image, ImageFilter
from .core import place, ramp, ease_out_cubic, ease_out_expo, ease_out_quint, clamp, with_alpha, smooth

HERE = os.path.dirname(os.path.abspath(__file__))

# Headline font = Li Ador Noirrit (Lipighor, free for commercial use, do not redistribute the files).
# Bangla glyphs come from Ador via unicode-range in typeset.mjs; ? ! and Latin fall back to Baloo Da 2.
# ---- the type system (16:9 sizes; multiply by ~1.15 for 9:16 headline widths)
STYLE = {
    # big editorial headline / keyword line
    'display':  dict(font="'Li Ador Noirrit','Baloo Da 2'", size=104, weight=700, color='#f3ead8', ls=0.0),
    # accent keyword (one per line max)
    'accent':   dict(font="'Li Ador Noirrit','Baloo Da 2'", size=104, weight=700, color='#d8452f', ls=0.0),
    # quiet secondary line, scattered words
    'light':    dict(font="'Nirmala UI'", size=54, weight=300, color='#efe6d4', ls=0.02),
    # small caps-like label / placard title
    'label':    dict(font="'Li Ador Noirrit','Baloo Da 2'", size=40, weight=600, color='#2a1f16', ls=0.02),
    'placard':  dict(font="'Nirmala UI'", size=24, weight=400, color='#3b2f25', ls=0.01),
    # year / numerals
    'year':     dict(font="'Li Ador Noirrit','Baloo Da 2'", size=230, weight=700, color='#f1e4c8', ls=0.04),
    # ink on paper (documents)
    'ink':      dict(font="'Li Ador Noirrit','Baloo Da 2'", size=78, weight=700, color='#2b2018', ls=0.0),
    'ink_small': dict(font="'Nirmala UI'", size=34, weight=400, color='#4a3a2c', ls=0.03),
    # Latin editorial italic (dates, captions in English if ever needed)
    'serif_it': dict(font="Georgia", size=40, weight=400, color='#efe6d4', italic=True),
}

class Block:
    def __init__(self, T, key, job):
        self.T, self.key, self.job = T, key, job
        self._loaded = False

    def _load(self):
        if self._loaded: return
        d = os.path.join(self.T.cache, self.key)
        self.layout = json.load(open(os.path.join(d, 'layout.json'), encoding='utf-8'))
        self.img = Image.open(os.path.join(d, 'block.png')).convert('RGBA')
        self.words = [(Image.open(os.path.join(d, w['file'])).convert('RGBA'), w) for w in self.layout['words']]
        self.pad = self.layout['pad']
        self._blur = {}
        self._loaded = True

    @property
    def size(self): self._load(); return self.img.size
    @property
    def n(self): self._load(); return len(self.words)

    def sprite(self): self._load(); return self.img

    def _blurred(self, i, r):
        k = (i, r)
        if k not in self._blur:
            im = self.words[i][0] if i >= 0 else self.img
            self._blur[k] = im.filter(ImageFilter.GaussianBlur(r))
        return self._blur[k]

    def draw(self, canvas, x, y, alpha=1.0, scale=1.0, rot=0.0, anchor=(0, 0.5)):
        """Draw the whole block. (x, y) = anchor point in canvas; anchor (0, .5) = left-middle of the text."""
        self._load()
        # anchor relative to the visible text (inside the padding)
        ax = (self.pad + anchor[0] * (self.img.width - 2 * self.pad)) / self.img.width
        ay = (self.pad + anchor[1] * (self.img.height - 2 * self.pad)) / self.img.height
        place(canvas, self.img, x, y, scale, rot, alpha, anchor=(ax, ay))

    def reveal(self, canvas, t, x, y, times, mode='mask_up', dur=0.45, scale=1.0, alpha=1.0, anchor=(0, 0.5), out_t=None, out_dur=0.35):
        """Word-by-word reveal synced to narration. times: start time of each word (len == n).
        modes: mask_up (rises out of an invisible baseline mask), blur_in (defocus -> sharp),
               track_in (letters drift in from the right, settle), fade_rise (soft fade + 14px rise)."""
        self._load()
        times = list(times)
        times += [times[-1] + 0.07 * (k + 1) for k in range(len(self.words) - len(times))]   # one time = gentle stagger
        W, H = self.img.size
        x0 = x - (self.pad + anchor[0] * (W - 2 * self.pad)) * scale
        y0 = y - (self.pad + anchor[1] * (H - 2 * self.pad)) * scale
        fo = 1.0 if out_t is None else 1 - ramp(t, out_t, out_dur, smooth)
        if fo <= 0: return
        for i, (spr, w) in enumerate(self.words):
            if t < times[i]: continue
            p = clamp((t - times[i]) / dur)
            cx = x0 + (w['x'] + spr.width / 2) * scale; cy = y0 + (w['y'] + spr.height / 2) * scale
            a = alpha * fo
            if mode == 'mask_up':
                e = ease_out_quint(p)
                # crop the sprite from the bottom: text rises out of a line just under the baseline
                h = spr.height; base = int(h * 0.78)
                off = (1 - e) * h * 0.55
                im = Image.new('RGBA', spr.size, (0, 0, 0, 0))
                shifted = spr.crop((0, 0, spr.width, base)) if True else spr
                tmp = Image.new('RGBA', spr.size, (0, 0, 0, 0)); tmp.paste(spr, (0, int(round(off))))
                mask_h = base + int(h * 0.22 * e)              # let descenders in at the end
                im.paste(tmp.crop((0, 0, spr.width, mask_h)), (0, 0))
                place(canvas, im, cx, cy, scale, 0, a * min(1, p * 3))
            elif mode == 'blur_in':
                r = (1 - ease_out_cubic(p)) * 10
                im = spr if r < 0.6 else self._blurred(i, round(r))
                place(canvas, im, cx, cy, scale * (1 + 0.06 * (1 - ease_out_expo(p))), 0, a * ease_out_cubic(p))
            elif mode == 'track_in':
                e = ease_out_expo(p)
                place(canvas, spr, cx + (1 - e) * 40 * scale, cy, scale, 0, a * min(1, p * 2.2))
            else:  # fade_rise
                e = ease_out_cubic(p)
                place(canvas, spr, cx, cy + (1 - e) * 14 * scale, scale, 0, a * e)

    def word_center(self, i, x, y, scale=1.0, anchor=(0, 0.5)):
        self._load(); W, H = self.img.size; w = self.words[i][1]
        x0 = x - (self.pad + anchor[0] * (W - 2 * self.pad)) * scale
        y0 = y - (self.pad + anchor[1] * (H - 2 * self.pad)) * scale
        return x0 + w['cx'] * scale, y0 + w['cy'] * scale, w


class Typesetter:
    def __init__(self, cache):
        self.cache = cache; os.makedirs(cache, exist_ok=True); self.pending = []

    def block(self, text, style=None, **kw):
        job = dict(STYLE[style]) if style else {}
        job.update(kw); job['text'] = text
        key = hashlib.md5(json.dumps(job, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:14]
        job['out'] = os.path.join(self.cache, key)
        if not os.path.exists(os.path.join(job['out'], 'layout.json')): self.pending.append(job)
        return Block(self, key, job)

    def run(self):
        if not self.pending: return
        jf = os.path.join(self.cache, '_jobs.json')
        json.dump(self.pending, open(jf, 'w', encoding='utf-8'), ensure_ascii=False)
        subprocess.run(['node', os.path.join(HERE, 'typeset.mjs'), jf], check=True, cwd=HERE)
        self.pending = []
