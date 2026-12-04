"""পুরান ঢাকার ইতিহাস — Cinematic Editorial, 16:9 long-form (285.9 s voice + tail).
    python build.py                      -> render video, mix audio, mux, QC
    python build.py --still 3 12 ...     -> review stills to work/stills
Storyboard: STORYBOARD.md. Assets + licences: shorts/puran-dhaka/ASSETS.md (Wikimedia Commons)."""
import math, os, sys, json, subprocess, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance

ROOT = r"C:\Meftahul Amin\cine"
sys.path.insert(0, ROOT)
from cinekit.core import (LONG, Cam, Scene, Transition, Timeline, view, w2s, place, place_card3d, cached, ramp, keys, word_times,
                          clamp, lerp, smooth, ease_out_cubic, ease_out_expo, ease_in_out_sine, ease_in_out_cubic, ease_out_back, shadow_of)
from cinekit.typo import Typesetter, Block
_rev = Block.reveal
def _reveal(self, canvas, t, x, y, times, *a, **k):
    if isinstance(times, tuple): times = word_times(times[0], times[1], self.job['text'].split())
    return _rev(self, canvas, t, x, y, times, *a, **k)
Block.reveal = _reveal
from cinekit import textures as tx

P = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(P, 'work'); CACHE = os.path.join(WORK, 'cache'); A = 'C:/Meftahul Amin/shorts/puran-dhaka/img'
F = LONG
VOICE_LEN = 285.884; TAIL = 0.6; TOTAL = round(VOICE_LEN + TAIL, 3)
INK = '#2a1f16'; GOLD_T = '#e2c58f'; VER = '#c8372d'; LIGHT = '#efe6d4'
PW, PH = 2112, 1188


# ------------------------------------------------------------------ image helpers
def cover(im, w, h, fx=0.5, fy=0.5):
    im = im.convert('RGB'); s = max(w / im.width, h / im.height)
    im = im.resize((max(w, int(im.width * s + 0.5)), max(h, int(im.height * s + 0.5))), Image.LANCZOS)
    x = int((im.width - w) * fx); y = int((im.height - h) * fy)
    return im.crop((x, y, x + w, y + h))

def shade(im, mode, k=0.62):
    if not mode: return im
    w, h = im.size; g = np.ones((h, w), np.float32)
    if mode == 'left':
        g *= np.clip(np.linspace(1 - k, 1.0, w) * 1.25, 0, 1)[None, :] ** 1.2
    elif mode == 'bottom':
        g *= np.clip(np.linspace(1.0, 1 - k, h) * 1.15, 0, 1)[:, None] ** 1.3
    elif mode == 'all':
        g *= (1 - k)
    a = np.asarray(im.convert('RGB'), np.float32) * g[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def night(im, moon=(1650, 210)):
    a = np.asarray(im.convert('RGB'), np.float32) / 255
    lum = a.mean(2, keepdims=True)
    a = (a * 0.35 + lum * 0.2) * np.array([0.55, 0.68, 1.0], np.float32)
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx - moon[0], yy - moon[1])
    glow = np.exp(-(d / 260) ** 2) * 0.55 + np.exp(-(d / 70) ** 2) * 0.9
    a += glow[..., None] * np.array([0.85, 0.88, 1.0], np.float32)
    disc = (d < 54).astype(np.float32)[..., None]
    a = a * (1 - disc) + disc * np.array([0.96, 0.95, 0.88], np.float32)
    return Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8))

def mono(im, sepia=0.25):
    g = ImageOps.grayscale(im).convert('RGB')
    a = np.asarray(g, np.float32) * np.array([1 + 0.08 * sepia, 1.0, 1 - 0.14 * sepia], np.float32)
    return ImageEnhance.Contrast(Image.fromarray(a.clip(0, 255).astype(np.uint8))).enhance(1.15)

def dimmed(im): return ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(0.6)).enhance(0.55)

def asset(name): return Image.open(os.path.join(A, name + '.jpg'))


def catmull(pts, n=400):
    P_ = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = map(np.array, (P_[i - 1], P_[i], P_[i + 1], P_[i + 2]))
        for t in np.linspace(0, 1, n // (len(pts) - 1), endpoint=False):
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(np.array(pts[-1], float)); a = np.array(out)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(a, axis=0).T))]
    return a, d / d[-1]


# ------------------------------------------------------------------ elements (drawn per frame, absolute time ta)
class Txt:
    """Kinetic text. times: list of word starts (absolute) or (start, end) tuple -> word_times."""
    def __init__(self, blk, x, y, times, mode='mask_up', anchor=(0, 0.5), out=None, world=False, dur=0.45, alpha=1.0):
        self.b, self.x, self.y, self.mode, self.anchor, self.out, self.world, self.dur, self.alpha = blk, x, y, mode, anchor, out, world, dur, alpha
        self.times = times
    def draw(self, out, ta, cam, psize):
        tm = self.times
        if isinstance(tm, tuple): tm = word_times(tm[0], tm[1], self.b.job['text'].split())
        elif not isinstance(tm, list): tm = [tm]
        if ta < tm[0]: return
        x, y, z = (w2s(F, psize, cam, self.x, self.y) if self.world else (self.x, self.y, 1.0))
        self.b.reveal(out, ta, x, y, tm, mode=self.mode, dur=self.dur, scale=z, anchor=self.anchor, out_t=self.out, alpha=self.alpha)

class Pop:
    """A sprite (torn label, stamp, plaque…) that lands. kind: back | stamp | fade."""
    def __init__(self, get, x, y, t0, rot=0.0, kind='back', world=False, scale=1.0, out=None, shadow=True):
        self.get, self.x, self.y, self.t0, self.rot, self.kind, self.world, self.s, self.out, self.sh = get, x, y, t0, rot, kind, world, scale, out, shadow
        self._shadow = None
    def draw(self, out, ta, cam, psize):
        if ta < self.t0: return
        spr = self.get()
        x, y, z = (w2s(F, psize, cam, self.x, self.y) if self.world else (self.x, self.y, 1.0))
        fo = 1.0 if self.out is None else 1 - ramp(ta, self.out, 0.35, smooth)
        if fo <= 0: return
        if self.kind == 'stamp':
            p = ramp(ta, self.t0, 0.16, ease_out_expo)
            place(out, spr, x, y, z * self.s * (1.45 - 0.45 * p), self.rot, min(1, (ta - self.t0) * 9) * 0.94 * fo); return
        if self.kind == 'fade':
            place(out, spr, x, y + (1 - ramp(ta, self.t0, 0.5)) * 14, z * self.s, self.rot, ramp(ta, self.t0, 0.5) * fo); return
        p = ramp(ta, self.t0, 0.38, ease_out_back)
        if self.sh and self._shadow is None: self._shadow = (*shadow_of(spr, 10, 0.5), 4, 8)
        place(out, spr, x, y, z * self.s * (0.9 + 0.1 * p), self.rot + 2 * (1 - p), min(1, (ta - self.t0) * 6) * fo,
              shadow=self._shadow if self.sh else None)

class Card:
    """A framed picture / paper card that flies onto the wall with 3D rotation and a contact shadow."""
    def __init__(self, get, x, y, t0, scale=1.0, frm=(700, -300), rot=(10, -1.0), tilt=(40, 0), world=True, dur=0.8, exit=None, exit_to=(1600, 200), paint=None):
        self.get, self.x, self.y, self.t0, self.s, self.frm, self.rot, self.tilt, self.world, self.dur = get, x, y, t0, scale, frm, rot, tilt, world, dur
        self.exit, self.exit_to, self.paint = exit, exit_to, paint
    def draw(self, out, ta, cam, psize):
        if ta < self.t0: return
        p = ramp(ta, self.t0, self.dur, ease_out_expo)
        wx = self.x + self.frm[0] * (1 - p); wy = self.y + self.frm[1] * (1 - p)
        r = lerp(self.rot[0], self.rot[1], p); ty = lerp(self.tilt[0], self.tilt[1], p)
        if self.exit is not None and ta > self.exit:
            q = ramp(ta, self.exit, 0.7, lambda u: u ** 2.2)
            wx += self.exit_to[0] * q; wy += self.exit_to[1] * q; r += 14 * q; ty -= 30 * q
            if q >= 1: return
        x, y, z = (w2s(F, psize, cam, wx, wy) if self.world else (wx, wy, 1.0))
        spr = self.get()
        if self.paint: spr = self.paint(spr.copy(), ta)
        place_card3d(out, spr, x, y, z * self.s, rot=r, tilt_y=ty, shadow=(24, 0.6, 14 * z, 24 * z), alpha=min(1, p * 3))

class Fn:
    def __init__(self, f): self.f = f
    def draw(self, out, ta, cam, psize): self.f(out, ta, cam, psize)


def mk_scene(name, t0, t1, plane, look, cam, elems, trans=None, fg=None, depth=1.0):
    def draw(t, ctx):
        ta = t + t0
        c = Cam(x=keys(ta, cam.get('x', [(t0, 0.0), (t1, 0.0)])), y=keys(ta, cam.get('y', [(t0, 0.0), (t1, 0.0)])),
                zoom=keys(ta, cam.get('zoom', [(t0, 1.0), (t1, 1.05)])), rot=keys(ta, cam.get('rot', [(t0, 0.0), (t1, 0.0)])))
        out = view(plane, F, c, depth=depth)
        for e in elems: e.draw(out, ta, c, plane.size)
        if fg is not None: view(fg, F, Cam(x=c.x - t * 24, y=c.y - t * 10, zoom=c.zoom), depth=1.6, out=out)
        return out
    return Scene(name, t0, t1, draw, look, trans)


# ------------------------------------------------------------------ timeline
def make_timeline():
    T = Typesetter(os.path.join(CACHE, 'type'))
    C = lambda n, fn: cached(os.path.join(CACHE, n + '.png'), fn)
    def B(text, style, **kw): return T.block(text, style, **kw)
    lazy = {}
    def L(key, fn):
        def g():
            if key not in lazy: lazy[key] = fn()
            return lazy[key]
        return g
    def tag(text, paper='#f0cf4f', size=36, seed=5, color=INK):
        b = B(text, 'label', size=size, color=color); return L(('tag', text, paper, size), lambda: tx.torn_label(b.sprite(), paper, seed=seed))
    def stamp(text, size=58, color=(176, 36, 30), seed=2):
        b = B(text, 'label', size=size, color='#ffffff'); return L(('stamp', text, size, color), lambda: tx.rubber_stamp(b.sprite(), color=color, seed=seed))

    def photo(name, fx=0.5, fy=0.5, sh=None, k=0.62, fn=None, w=PW, h=PH):
        def mk():
            im = cover(asset(name), w, h, fx, fy)
            if fn: im = fn(im)
            return shade(im, sh, k).convert('RGBA')
        return C(f'ph_{name}_{fx}_{fy}_{sh}_{k}_{fn.__name__ if fn else ""}_{w}', mk)

    def framed(name, w, h, style='gold', mat=28, fx=0.5, fy=0.5, bw=False):
        def mk():
            im = cover(asset(name), w, h, fx, fy)
            if bw: im = mono(im)
            return tx.gold_frame(im, border=38, mat=mat, mat_color='#efe6d2', style=style)
        return L(('fr', name, w, h, style, bw), lambda: C(f'fr_{name}_{w}_{h}_{style}_{bw}', mk))

    def empty_frame(w, h):
        def mk():
            back = tx.plaster_wall(w, h, '#d9cdb5', seed=77, grain=0.05)
            veil = tx.muslin(w, h, seed=9, tone=(250, 244, 230), alpha=0.55, folds=3)
            back.alpha_composite(veil); return tx.gold_frame(back, border=38, mat=28, mat_color='#efe6d2')
        return L(('empty', w, h), lambda: C(f'empty_{w}_{h}', mk))

    def wall(name, W, lamps, base='#4a3423', seed=12, ambient=0.36):
        def mk():
            w_ = tx.plaster_wall(W, PH, base, seed=seed)
            tx.upper_panels(w_, 90, 830, panel_w=820, gap=90); tx.wainscot(w_, 880, panel_w=520)
            Lm = sum(tx.spotlight(W, PH, lx, 120, spread=0.45, length=950, strength=1.55, hot=0.9) for lx in lamps)
            w_ = tx.light(w_, Lm, ambient=ambient); d = ImageDraw.Draw(w_)
            for lx in lamps:
                d.rounded_rectangle([lx - 120, 98, lx + 120, 118], 8, fill=(176, 132, 64)); d.rectangle([lx - 120, 98, lx + 120, 102], fill=(236, 200, 128))
                d.line([(lx, 118), (lx, 150)], fill=(120, 88, 40), width=6); d.ellipse([lx - 12, 146, lx + 12, 166], fill=(120, 88, 40))
                d.rounded_rectangle([lx - 110, 114, lx + 110, 122], 4, fill=(255, 236, 190))
            return w_
        return C(name, mk)

    def ivory(name, W=PW):
        return C(name, lambda: tx.light(tx.plaster_wall(W, PH, '#e9e1d2', seed=31, grain=0.04, streak=0.0),
                                        tx.spotlight(W, PH, W / 2, -400, spread=1.0, length=1700, color=(255, 236, 205), strength=0.32, hot=0.0), ambient=0.9))
    def dark(name, base='#0d1119', col=(120, 140, 190), s=0.5, seed=7):
        return C(name, lambda: tx.light(tx.plaster_wall(PW, PH, base, seed=seed, grain=0.12), tx.spotlight(PW, PH, PW / 2, -500, spread=0.9, length=1500, color=col, strength=s), ambient=0.75))
    def paperplane(name, tone='#e9d9b8', seed=21):
        return C(name, lambda: tx.aged_paper(PW, PH, tone, seed=seed, stains=10, edge=0.45))

    digits_l = [B(d, 'year', size=230) for d in '০১২৩৪৫৬৭৮৯']
    digits_i = [B(d, 'year', size=230, color=INK) for d in '০১২৩৪৫৬৭৮৯']

    def number(canvas, v, cx, cy, z=1.0, digits=digits_l, n=None):
        s = str(int(v)); s = s if n is None else s.zfill(n)
        sp = [digits[int(c)].sprite() for c in s]; pad = (digits[0].sprite(), digits[0].pad)[1]
        cw = int(max(x.width - 2 * pad for x in [d.sprite() for d in digits]) * 1.02)
        x0 = cx - len(s) * cw * z / 2
        for k, im in enumerate(sp): place(canvas, im, x0 + (k + 0.5) * cw * z, cy, z)
        return len(s) * cw * z

    def odometer(canvas, v, cx, cy, z, digits=digits_l):
        dsp = [digits[i].sprite() for i in range(10)]; pad = (digits[0].sprite(), digits[0].pad)[1]
        cw = int(max(s.width - 2 * pad for s in dsp) * 1.06); ch = int(dsp[0].height - 1.2 * pad)
        n = 4; x0 = cx - n * cw * z / 2
        for k in range(n):
            p = 10 ** (n - 1 - k); q = v / p; d = int(math.floor(q)) % 10
            frac = clamp((v % p - (p - 1)) if p > 1 else (v % 1))
            cell = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
            for dd, off in ((d, -frac), ((d + 1) % 10, 1 - frac)): place(cell, dsp[dd], cw / 2, ch / 2 + off * ch)
            place(canvas, cell, x0 + (k + 0.5) * cw * z, cy, z)
        return n * cw * z

    def bar(canvas, x, y, w, t, t0, z=1.0, col=(200, 55, 45, 255), h=10):
        u = ramp(t, t0, 0.35, ease_out_expo)
        if u > 0: place(canvas, Image.new('RGBA', (max(1, int(w * u)), int(h * z)), col), x, y, 1, 0, 1, anchor=(0, 0.5))

    S = []

    # ---------------------------------------------------------------- shared helpers for this film
    def pin(canvas, x, y, z, k):
        if k <= 0: return
        s = Image.new('RGBA', (60, 84), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
        d.ellipse([8, 4, 52, 48], fill=(186, 48, 36)); d.polygon([(14, 38), (46, 38), (30, 80)], fill=(186, 48, 36)); d.ellipse([22, 18, 38, 34], fill=(240, 228, 205))
        place(canvas, s, x, y, z * (0.6 + 0.4 * k), 0, min(1, k * 2), anchor=(0.5, 0.95))

    def gridpaper(name, seed):
        def mk():
            m = tx.aged_paper(PW, PH, '#ead9b8', seed=seed, stains=8, edge=0.45); d = ImageDraw.Draw(m, 'RGBA')
            for x in range(0, PW, 150): d.line([(x, 0), (x, PH)], fill=(110, 80, 45, 28), width=1)
            for y in range(0, PH, 150): d.line([(0, y), (PW, y)], fill=(110, 80, 45, 28), width=1)
            d.rectangle([40, 40, PW - 40, PH - 40], outline=(90, 62, 36, 120), width=3)
            return m
        return C(name, mk)

    def archive_map(name, w=PW, h=PH, k=0.45):
        def mk():
            im = cover(asset(name), w, h)
            pap = tx.aged_paper(w, h, '#e6d3ad', seed=17, stains=6, edge=0.5).convert('RGB')
            return Image.blend(im, pap, k).convert('RGBA')
        return C(f'map_{name}_{w}_{k}', mk)

    # ============ S1 HOOK (0–6.3) a narrow Old Dhaka lane
    p1 = photo('rickshaw_lane', 0.5, 0.5, 'bottom', 0.72)
    S.append(mk_scene('S1 hook', 0.0, 6.3, p1, 'walnut', dict(zoom=[(0, 1.0), (6.3, 1.1)], x=[(0, -20.0), (6.3, 20.0)]), [
        Txt(B('পুরান ঢাকার একটা সরু গলি', 'light', size=58), 140, 780, (0.15, 2.4), 'fade_rise'),
        Txt(B('একসাথে', 'light', size=54), 140, 890, [3.1], 'fade_rise'),
        Txt(B('চারশো বছরের ইতিহাস', 'accent', size=104), 380, 890, [3.7, 4.2, 4.7], 'mask_up', dur=0.5),
    ]))

    # ============ S2 THREE LAYERS (6.3–15.08) gallery wall: wall / palace / bakarkhani
    GW2 = 3400; p2 = wall('s2_wall', GW2, [800, 1700, 2600], seed=14)
    el2 = []
    for (nm, x, ta, lab, fy) in [('chotokatra', 800, 6.35, 'মুঘল আমলের ভাঙা দেয়াল', 0.5), ('ahsan_front', 1700, 8.9, 'নবাবদের গোলাপি প্রাসাদ', 0.5),
                                 ('bakarkhani_oven', 2600, 11.8, 'রিকশার ভিড়ে বাকরখানির গন্ধ', 0.5)]:
        el2.append(Card(framed(nm, 560, 420, fy=fy), x, 500, ta, 0.82, frm=(0, -700), rot=(-6, -0.8), tilt=(35, 0)))
        el2.append(Txt(B(lab, 'label', size=34, color='#efe4cc'), x, 800, [ta + 0.5], 'fade_rise', anchor=(0.5, 0.5), world=True))
    S.append(mk_scene('S2 layers', 6.3, 15.08, p2, 'walnut', dict(x=[(6.3, 800 - GW2 / 2.0), (8.4, 800 - GW2 / 2 + 60.0), (9.2, 1700 - GW2 / 2.0), (11.3, 1700 - GW2 / 2 + 60.0),
                                                                    (12.1, 2600 - GW2 / 2.0), (15.08, 2600 - GW2 / 2 + 80.0)], zoom=[(6.3, 1.0), (15.08, 1.04)]), el2))

    # ============ S3 THE QUESTION (15.08–19.49)
    p3 = dark('s3_bg')
    S.append(mk_scene('S3 question', 15.08, 19.49, p3, 'indigo', dict(zoom=[(15.08, 1.0), (19.49, 1.06)], rot=[(15.08, 0.0), (19.49, -0.8)]), [
        Txt(B('কিন্তু কখনো ভেবেছেন?', 'light', size=58), PW / 2 - 96, 380, (15.1, 16.4), 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('আমরা', 'light', size=62), 560, 560, [16.8], 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('"পুরান"', 'accent', size=170, color='#d9432c'), 960, 600, [17.55], 'mask_up', anchor=(0.5, 0.5), dur=0.55),
        Txt(B('ঢাকা বলি কেন?', 'display', size=84, color=GOLD_T), 1360, 760, (17.9, 18.8), 'mask_up', anchor=(0.5, 0.5)),
    ], depth=0.4))

    # ============ S4 ONCE THE CAPITAL (19.49–24.75) Rennell's 1780 map
    p4 = archive_map('rennell_1780', k=0.35)
    S.append(mk_scene('S4 capital', 19.49, 24.75, p4, 'paper', dict(zoom=[(19.49, 1.25), (24.75, 1.05)], x=[(19.49, 40.0), (24.75, 0.0)]), [
        Txt(B('একসময় পুরো বাংলার', 'ink', size=60), 140, 180, (19.5, 20.8), 'mask_up'),
        Txt(B('রাজধানী', 'accent', size=120), 140, 320, [21.2], 'mask_up'),
        Txt(B('তাহলে কবে? কীভাবে?', 'ink', size=58), 140, 930, (22.8, 24.0), 'mask_up'),
        Txt(B('জেমস রেনেলের মানচিত্র, ১৭৮০', 'placard', size=22, color='#5a4632'), 1880, 1040, [19.8], 'fade_rise', anchor=(1, 0.5)),
    ], trans=Transition('paper', 0.6, {'at': 19.2})))

    # ============ S5 TITLE (24.75–30.5) archive panorama
    p5 = photo('dacca_panorama', 0.5, 0.5, 'all', 0.45, fn=mono, w=2900)
    S.append(mk_scene('S5 title', 24.75, 30.5, p5, 'archive', dict(x=[(24.75, -250.0), (30.5, 150.0)], zoom=[(24.75, 1.08), (30.5, 1.0)]), [
        Txt(B('পুরান ঢাকা', 'display', size=190), PW / 2 - 96, 480, [24.85, 25.15], 'mask_up', anchor=(0.5, 0.5), dur=0.6),
        Txt(B('পুরো গল্পটা', 'light', size=54, color=GOLD_T), PW / 2 - 96, 640, [28.4], 'fade_rise', anchor=(0.5, 0.5)),
        Txt(B('ঢাকা, আনুমানিক ১৮৪৭ · খোদাই চিত্র', 'placard', size=22, color='#d9ccb2'), 1880, 1040, [25.2], 'fade_rise', anchor=(1, 0.5)),
    ], trans=Transition('black', 0.7, {'at': 24.4})))

    # ============ S6 ROADMAP (30.5–43.0) torn labels on the wall
    GW6 = 3600; p6 = wall('s6_wall', GW6, [900, 1800, 2700], seed=19)
    q6 = [('মুঘলদের আগের ঢাকা', 700, 420, 30.5, -3, '#f0cf4f'), ('রাজধানী হওয়ার গল্প', 1150, 620, 32.22, 2, '#efe2bf'),
          ('হঠাৎ গুরুত্ব হারানো', 1650, 420, 33.81, -2, '#f0cf4f'), ('নবাবদের ঢাকা', 2100, 640, 35.38, 3, '#efe2bf')]
    el6 = [Pop(tag(t, c, 42, seed=i + 3), x, y, ta, rot=r, world=True) for i, (t, x, y, ta, r, c) in enumerate(q6)]
    env6 = C('s6_env', lambda: tx.aged_paper(620, 380, '#e7d7b5', seed=19, stains=4))
    e6a = B('শেষে', 'ink_small', size=40); e6b = B('"পুরান" শব্দটা', 'ink', size=58); e6c = B('এল কোথা থেকে?', 'ink', size=58)
    def paint6(pap, ta):
        e6a.reveal(pap, ta, 60, 70, [36.8], mode='fade_rise'); e6b.reveal(pap, ta, 60, 170, (39.6, 40.8), mode='mask_up')
        e6c.reveal(pap, ta, 60, 270, (40.9, 42.4), mode='mask_up'); return pap
    el6 += [Card(lambda: env6, 2850, 520, 36.6, 1.0, frm=(900, -500), rot=(14, -2), tilt=(50, 0), paint=paint6)]
    S.append(mk_scene('S6 roadmap', 30.5, 43.0, p6, 'walnut', dict(x=[(30.5, 700 - GW6 / 2 + 250.0), (35.9, 2100 - GW6 / 2 - 150.0), (37.0, 2850 - GW6 / 2 - 80.0), (43.0, 2850 - GW6 / 2 - 30.0)],
                                                                   zoom=[(30.5, 1.0), (43.0, 1.06)]), el6))

    # ============ S7 BEFORE THE MUGHALS? (43.0–48.22) ivory
    p7 = ivory('s7_wall')
    S.append(mk_scene('S7 before', 43.0, 48.22, p7, 'ivory', dict(zoom=[(43.0, 1.0), (48.22, 1.05)]), [
        Txt(B('ঢাকার ইতিহাস শুরু', 'display', size=78, color=INK), PW / 2 - 96, 400, (43.9, 45.2), 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('মুঘলদের হাতে?', 'display', size=78, color=INK), PW / 2 - 96, 510, (45.2, 46.0), 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('পুরোপুরি ঠিক না', 'accent', size=110), PW / 2 - 96, 700, [46.5, 47.0, 47.4], 'mask_up', anchor=(0.5, 0.5)),
    ], trans=Transition('leak', 0.6, {'at': 42.7})))

    # ============ S8 BINAT BIBI MOSQUE (48.22–59.24)
    p8 = photo('binat', 0.5, 0.45, 'left', 0.72)
    y8 = B('১৪৫৬', 'year', size=230)
    S.append(mk_scene('S8 binat bibi', 48.22, 59.24, p8, 'walnut', dict(zoom=[(48.22, 1.0), (59.24, 1.1)], x=[(48.22, 40.0), (59.24, -40.0)]), [
        Pop(tag('নারিন্দা · বিনত বিবির মসজিদ', '#f0cf4f', 42), 480, 170, 49.6, rot=-3),
        Txt(B('শিলালিপিতে লেখা', 'light', size=50), 140, 560, (53.9, 54.8), 'fade_rise', out=56.5),
        Txt(B('হিজরি ৮৬১', 'display', size=96, color=GOLD_T), 140, 680, [55.2], 'mask_up', out=56.5),
        Txt(B('মোটামুটি', 'light', size=50), 140, 560, [56.7], 'fade_rise'),
        Txt(y8, 140, 730, [57.2, 57.4, 57.6, 57.8], 'blur_in', anchor=(0, 0.5), dur=0.6),
        Txt(B('সাল', 'light', size=60), 800, 760, [58.3], 'fade_rise'),
    ]))

    # ============ S9 150 YEARS BEFORE (59.24–63.25) paper timeline
    p9 = paperplane('s9_paper', seed=23)
    def f9(out, ta, cam, ps):
        u = ramp(ta, 59.4, 1.2, ease_in_out_cubic)
        if u <= 0: return
        d = ImageDraw.Draw(out, 'RGBA'); x0, x1, y = 360, 1560, 520
        d.line([(x0, y), (x0 + (x1 - x0) * u, y)], fill=(60, 44, 28, 230), width=6)
        for xx, t0 in ((x0, 59.4), (x1, 60.5)):
            if ta > t0: d.ellipse([xx - 16, y - 16, xx + 16, y + 16], fill=(178, 38, 30, 255))
    S.append(mk_scene('S9 150 years', 59.24, 63.25, p9, 'paper', dict(zoom=[(59.24, 1.0), (63.25, 1.04)]), [
        Fn(f9), Txt(B('১৪৫৬', 'year', size=110, color=INK), 360, 400, [59.4], 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('১৬১০', 'year', size=110, color='#8a7a66'), 1560, 400, [60.5], 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('দেড়শো বছর আগে', 'accent', size=88), 960, 640, [60.6, 61.1], 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('মানুষ ছিল · মসজিদ ছিল · শহর ছিল', 'ink', size=50), 960, 820, (61.3, 62.9), 'fade_rise', anchor=(0.5, 0.5)),
    ], trans=Transition('paper', 0.6, {'at': 58.95})))

    # ============ S10 1610 + JAHANGIR (63.25–74.24)
    GW10 = 3000; L10a, L10b = 950, 2100; p10 = wall('s10_wall', GW10, [L10a, L10b], seed=12)
    def f10(out, ta, cam, ps):
        sx, sy, z = w2s(F, ps, cam, L10a, 470)
        if -1500 < sx < F.w + 1500:
            v = keys(ta, [(63.4, 2026.0), (64.9, 1610.0)], ease_in_out_cubic)
            w = odometer(out, v, sx, sy, z); bar(out, sx - w / 2, sy + 118 * z, w, ta, 64.9, z)
    S.append(mk_scene('S10 1610', 63.25, 74.24, p10, 'walnut', dict(x=[(63.25, L10a - GW10 / 2 - 40.0), (69.6, L10a - GW10 / 2 + 40.0), (70.5, L10b - GW10 / 2 + 60.0), (74.24, L10b - GW10 / 2 + 100.0)],
                                                                    zoom=[(63.25, 1.0), (69.6, 1.05), (70.5, 1.0), (74.24, 1.05)]), [
        Fn(f10), Txt(B('সুবাদার ইসলাম খান', 'display', size=74, color=GOLD_T), L10a, 685, (66.6, 68.0), 'mask_up', anchor=(0.5, 0.5), world=True),
        Txt(B('রাজধানী এল ঢাকায়', 'light', size=50), L10a, 790, (68.3, 69.9), 'fade_rise', anchor=(0.5, 0.5), world=True),
        Card(framed('jahangir', 400, 560, fy=0.2), L10b - 250, 500, 70.4, 0.78, frm=(900, -520), rot=(16, -1.0), tilt=(55, 0)),
        Txt(B('সম্রাট জাহাঙ্গীর', 'label', size=34, color='#efe4cc'), L10b + 60, 430, [70.9], 'fade_rise', world=True),
        Txt(B('মুঘল চিত্রকর্ম', 'placard', size=23, color='#d9ccb2'), L10b + 60, 475, [71.2], 'fade_rise', world=True),
        Txt(B('জাহাঙ্গীরনগর', 'accent', size=96), L10b + 60, 610, [72.6], 'mask_up', world=True),
    ]))

    # ============ S11 MAHALLAS ON THE BURIGANGA (74.24–77.98)
    p11 = photo('sadarghat', 0.5, 0.5, 'bottom', 0.55, w=2600)
    S.append(mk_scene('S11 buriganga', 74.24, 77.98, p11, 'walnut', dict(x=[(74.24, -220.0), (77.98, 220.0)], zoom=[(74.24, 1.02), (77.98, 1.05)]), [
        Pop(tag('বুড়িগঙ্গার পাড়', '#f0cf4f', 42), 420, 170, 74.9, rot=-3),
        Txt(B('একটার পর একটা মহল্লা', 'display', size=70, color='#f3ead8'), 140, 920, (75.8, 77.5), 'mask_up'),
    ]))

    # ============ S12 A MAP OF TRADES (77.98–94.92) Taylor's 1840 map + trade tags
    p12 = archive_map('taylor_1840', k=0.5)
    tr = [('শাঁখারি বাজার', 'শাঁখা বানাতেন শাঁখারিরা', 85.0, 86.3, '#f0cf4f'), ('তাঁতি বাজার', 'তাঁতিদের এলাকা', 87.9, 88.5, '#efe2bf'),
          ('কুমারটুলি', 'কুমারদের পাড়া', 89.75, 90.9, '#f0cf4f'), ('সূত্রাপুর', 'কাঠমিস্ত্রিদের এলাকা', 91.9, 92.95, '#efe2bf')]
    el12 = [Txt(B('এলাকার নাম', 'ink', size=64), 140, 170, (82.7, 83.8), 'mask_up'),
            Txt(B('= পেশার নাম', 'accent', size=80), 520, 170, [84.2], 'mask_up'),
            Txt(B('ঢাকার মানচিত্র, টেলর ১৮৪০', 'placard', size=22, color='#5a4632'), 1880, 1040, [78.2], 'fade_rise', anchor=(1, 0.5)),
            Txt(B('এখানেই একটা মজার ব্যাপার', 'ink', size=56), 140, 170, (78.2, 80.6), 'mask_up', out=82.4)]
    for i, (a_, b_, ta, tb, col) in enumerate(tr):
        y = 360 + i * 175
        el12.append(Pop(tag(a_, col, 46, seed=i + 11), 1060, y, ta, rot=(-2, 2, -1, 2)[i]))
        el12.append(Txt(B(b_, 'ink_small', size=36), 1290, y + 4, [tb], 'fade_rise'))
    el12.append(Card(framed('shankhari_lane', 420, 300), 520, 600, 85.3, 0.9, frm=(-700, 300), rot=(-10, -2), tilt=(-35, 0), world=False))
    S.append(mk_scene('S12 trades', 77.98, 94.92, p12, 'paper', dict(zoom=[(77.98, 1.12), (94.92, 1.0)], y=[(77.98, -40.0), (94.92, 30.0)]), el12,
                      trans=Transition('paper', 0.6, {'at': 77.7})))

    # ============ S13 DANI: THE OLDEST RESIDENTS (94.92–105.46) archive conch worker
    p13 = photo('conch_worker', 0.5, 0.35, 'left', 0.7, fn=mono)
    card13 = C('s13_card', lambda: tx.aged_paper(760, 420, '#ecdcbc', seed=33, stains=4, torn=3))
    c13a = B('ইতিহাসবিদ আহমদ হাসান দানি', 'ink_small', size=36)
    c13b = B('তাঁতি আর শাঁখারিরাই এই শহরের সবচেয়ে পুরোনো বাসিন্দা', 'ink', size=50, maxw=660, lh=1.3)
    def paint13(pap, ta): c13a.reveal(pap, ta, 50, 70, [95.0], mode='fade_rise'); c13b.reveal(pap, ta, 50, 200, (97.85, 101.3), mode='mask_up'); return pap
    S.append(mk_scene('S13 dani', 94.92, 105.46, p13, 'walnut', dict(zoom=[(94.92, 1.0), (105.46, 1.1)], x=[(94.92, -30.0), (105.46, 30.0)]), [
        Card(lambda: card13, 560, 430, 94.95, 0.95, frm=(-700, -300), rot=(-8, -1.5), tilt=(-30, 0), world=False, paint=paint13, ),
        Txt(B('মানে, ম্যাপটা আসলে', 'light', size=52), 140, 820, (101.75, 103.3), 'fade_rise'),
        Txt(B('পেশার ম্যাপ', 'accent', size=116), 140, 940, [103.6], 'mask_up'),
        Txt(B('শাঁখার কারিগর · আর্কাইভ ছবি', 'placard', size=22, color='#d9ccb2'), 1880, 1040, [95.5], 'fade_rise', anchor=(1, 0.5)),
    ]))

    # ============ S14 BARA KATRA 1906 (105.46–117.42) archive
    p14 = photo('barakatra_1906', 0.5, 0.45, 'bottom', 0.55, fn=mono)
    S.append(mk_scene('S14 bara katra', 105.46, 117.42, p14, 'archive', dict(zoom=[(105.46, 1.0), (117.42, 1.14)], y=[(105.46, 10.0), (117.42, -30.0)]), [
        Txt(B('ব্যবসায়ী আর মুসাফিরদের', 'light', size=52), 140, 760, (106.9, 108.6), 'fade_rise', out=111.3),
        Txt(B('বিশাল সরাইখানা', 'display', size=78, color=GOLD_T), 140, 870, (109.6, 110.9), 'mask_up', out=111.3),
        Txt(B('কাটরা', 'accent', size=150), 140, 840, [112.1], 'mask_up', dur=0.55, out=113.0),
        Txt(B('বড় কাটরা · শিলালিপি', 'light', size=50), 140, 740, [113.2], 'fade_rise'),
        Txt(B('১৬৪৪', 'year', size=200), 140, 880, [114.2, 114.4, 114.6, 114.8], 'blur_in', anchor=(0, 0.5)),
        Pop(tag('শাহজাদা শাহ সুজার আমলে', '#efe2bf', 40), 1450, 900, 116.0, rot=-2),
        Txt(B('বড় কাটরা, ১৯০৬ · আর্কাইভ ছবি', 'placard', size=22, color='#d9ccb2'), 1880, 1040, [105.8], 'fade_rise', anchor=(1, 0.5)),
    ]))

    # ============ S15 CHHOTO KATRA + SHAISTA KHAN (117.42–126.27)
    p15 = photo('chotokatra', 0.5, 0.5, 'left', 0.7)
    S.append(mk_scene('S15 chhoto katra', 117.42, 126.27, p15, 'walnut', dict(x=[(117.42, 60.0), (126.27, -60.0)], zoom=[(117.42, 1.0), (126.27, 1.06)]), [
        Pop(tag('ছোট কাটরা', '#f0cf4f', 46), 330, 170, 118.6, rot=-3),
        Card(framed('shaista', 360, 470, fy=0.2), 1450, 480, 119.6, 0.8, frm=(800, -400), rot=(12, 1), tilt=(45, 0), world=False),
        Txt(B('শায়েস্তা খান', 'label', size=36, color='#efe4cc'), 1450, 790, [120.4], 'fade_rise', anchor=(0.5, 0.5)),
        Txt(B('১৬৬৩–৬৪', 'year', size=170), 140, 860, [122.2, 122.6, 123.2], 'blur_in', anchor=(0, 0.5)),
    ]))

    # ============ S16 RUINS TODAY (126.27–131.87)
    p16 = photo('barakatra', 0.5, 0.5, 'bottom', 0.6, fn=dimmed)
    S.append(mk_scene('S16 ruins', 126.27, 131.87, p16, 'walnut', dict(zoom=[(126.27, 1.08), (131.87, 1.0)]), [
        Txt(B('আজ দুটোই ভাঙাচোরা', 'light', size=56), 140, 780, (126.3, 127.6), 'fade_rise'),
        Txt(B('প্রায় হারিয়ে গেছে', 'accent', size=104), 140, 900, [129.6, 130.2, 130.8], 'mask_up'),
        Txt(B('বড় কাটরা, আজ', 'placard', size=22, color='#d9ccb2'), 1880, 1040, [126.6], 'fade_rise', anchor=(1, 0.5)),
    ]))

    # ============ S17 THE BLOW (131.87–133.8) dark beat
    p17 = dark('s17_bg', '#10141f', (150, 160, 200), 0.6, seed=9)
    S.append(mk_scene('S17 blow', 131.87, 133.8, p17, 'indigo', dict(zoom=[(131.87, 1.0), (133.8, 1.05)]), [
        Txt(B('কিন্তু তারপর…', 'light', size=58), PW / 2 - 96, 440, [131.95], 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('ধাক্কা', 'accent', size=170, color='#d9432c'), PW / 2 - 96, 620, [133.05], 'mask_up', anchor=(0.5, 0.5), dur=0.4),
    ], depth=0.4))

    # ============ S18 TO MURSHIDABAD (133.8–147.3) sketch map
    p18 = gridpaper('s18_map', 52)
    DH, MU = (1500, 840), (760, 560)
    route, ru = catmull([DH, (1350, 640), (1050, 540), MU], 400)
    m_dh = B('ঢাকা', 'label', size=50, color=INK); m_mu = B('মুর্শিদাবাদ', 'label', size=50, color=INK)
    def f18(out, ta, cam, ps):
        head = ramp(ta, 136.0, 3.0, ease_in_out_sine); d = ImageDraw.Draw(out, 'RGBA'); last = None
        for i in range(int(np.searchsorted(ru, head))):
            x, y, z = w2s(F, ps, cam, *route[i])
            if last is None or math.hypot(x - last[0], y - last[1]) > 18 * z:
                r = 5 * z; d.ellipse([x - r, y - r, x + r, y + r], fill=(150, 40, 30, 225)); last = (x, y)
        x, y, z = w2s(F, ps, cam, *DH); pin(out, x, y, z, ramp(ta, 134.0, 0.35, ease_out_back)); m_dh.reveal(out, ta, x + 40 * z, y - 30 * z, [134.1], mode='fade_rise', scale=z)
        x, y, z = w2s(F, ps, cam, *MU); pin(out, x, y, z, ramp(ta, 139.0, 0.35, ease_out_back)); m_mu.reveal(out, ta, x + 40 * z, y - 30 * z, [139.1], mode='fade_rise', scale=z)
        if 146.3 < ta:
            u = ramp(ta, 146.3, 0.45, ease_out_cubic); x, y, z = w2s(F, ps, cam, *DH)
            place(out, Image.new('RGBA', (max(1, int(330 * u * z)), int(12 * z)), (200, 55, 45, 255)), x + 30 * z, y + 70 * z, 1, -3, 1, anchor=(0, 0.5))
    S.append(mk_scene('S18 murshidabad', 133.8, 147.3, p18, 'paper', dict(zoom=[(133.8, 1.1), (147.3, 1.0)], x=[(133.8, 60.0), (147.3, -20.0)]), [
        Fn(f18),
        Txt(B('সতেরোশো সালের শুরুর দিকে', 'ink_small', size=40), 140, 140, (133.9, 135.4), 'fade_rise'),
        Txt(B('দেওয়ান মুর্শিদ কুলি খান', 'ink', size=60), 140, 230, (135.4, 137.6), 'mask_up'),
        Txt(B('প্রশাসনের কেন্দ্র সরে গেল', 'ink', size=50), 140, 960, (138.0, 140.8), 'mask_up', out=141.4),
        Pop(stamp('সাল নিয়ে মতভেদ', 50), 1560, 250, 142.6, rot=-8, kind='stamp'),
        Txt(B('তবে ফল পরিষ্কার:', 'ink', size=50), 140, 960, (145.0, 145.9), 'mask_up'),
        Txt(B('রাজধানী থাকল না', 'accent', size=74), 1530, 990, [146.3], 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('চিত্রণ, মাপমতো নয়', 'placard', size=20, color='#6a5a44'), 1880, 1040, [134.0], 'fade_rise', anchor=(1, 0.5)),
    ], trans=Transition('paper', 0.6, {'at': 133.5})))

    # ============ S19 A TRADING CITY (147.3–150.29)
    p19 = photo('shankhari_shop', 0.5, 0.5, 'bottom', 0.6)
    S.append(mk_scene('S19 trade city', 147.3, 150.29, p19, 'walnut', dict(x=[(147.3, -60.0), (150.29, 60.0)], zoom=[(147.3, 1.04), (150.29, 1.08)]), [
        Txt(B('তবু শহরটা মরে যায়নি', 'light', size=56), 140, 790, (147.35, 148.2), 'fade_rise'),
        Txt(B('ব্যবসার শহর', 'accent', size=120), 140, 910, [149.3], 'mask_up'),
    ]))

    # ============ S20 ARMENIANS (150.29–165.16) ivory wall
    GW20 = 2800; p20 = ivory('s20_wall', GW20)
    el20 = [Card(framed('armenian_church', 520, 390), 760, 470, 150.4, 0.85, frm=(-800, -300), rot=(-10, -1), tilt=(-40, 0)),
            Txt(B('দূর আর্মেনিয়া থেকে ব্যবসায়ীরা', 'display', size=58, color=INK), 760, 830, (150.3, 152.4), 'mask_up', anchor=(0.5, 0.5), world=True)]
    for i, (w_, ta, col) in enumerate([('পাট', 153.2, '#e7c46a'), ('চামড়া', 154.1, '#c98d5a'), ('রেশম', 155.0, '#efe2bf')]):
        el20.append(Pop(tag(w_, col, 44, seed=21 + i), 1330, 300 + i * 150, ta, rot=(-3, 2, -2)[i], world=True))
    el20 += [Card(framed('armenian_plaque', 500, 340), 2000, 480, 156.2, 0.85, frm=(800, -300), rot=(10, 1), tilt=(40, 0)),
             Txt(B('১৭৮১', 'year', size=150, color=INK), 2000, 800, [157.9, 158.3], 'blur_in', anchor=(0.5, 0.5), world=True),
             Txt(B('আরমানিটোলার গির্জা · আজও দাঁড়িয়ে', 'label', size=32, color=INK), 2000, 920, [161.3], 'fade_rise', anchor=(0.5, 0.5), world=True),
             Txt(B('আরমানিটোলা = আর্মেনীয়দের পাড়া', 'accent', size=58), 2000, 1020, [162.9], 'mask_up', anchor=(0.5, 0.5), world=True)]
    S.append(mk_scene('S20 armenians', 150.29, 165.16, p20, 'ivory', dict(x=[(150.29, 760 - GW20 / 2 + 150.0), (153.0, 760 - GW20 / 2 + 300.0), (156.0, 2000 - GW20 / 2 - 60.0), (165.16, 2000 - GW20 / 2.0)],
                                                                         y=[(150.29, 0.0), (160.5, 0.0), (163.0, 60.0), (165.16, 60.0)], zoom=[(150.29, 1.0), (165.16, 1.05)]), el20,
                      trans=Transition('leak', 0.6, {'at': 150.0})))

    # ============ S21 THE NAWABS (165.16–176.7) Ahsan Manzil front, lateral
    p21 = photo('ahsan_front', 0.5, 0.5, 'all', 0.5, w=2600)
    S.append(mk_scene('S21 nawabs', 165.16, 176.7, p21, 'walnut', dict(x=[(165.16, 200.0), (176.7, -200.0)], zoom=[(165.16, 1.0), (176.7, 1.04)]), [
        Txt(B('ঢাকার নবাবদের সময়', 'display', size=76, color='#f3ead8'), 140, 170, (165.2, 166.4), 'mask_up'),
        Pop(tag('নবাব আবদুল গনি · কুমারটুলি, বুড়িগঙ্গার তীরে', '#f0cf4f', 40), 640, 900, 167.4, rot=-2),
        Txt(B('১৮৫৯ – ১৮৭২', 'year', size=150), PW / 2 - 96, 560, [172.3, 172.6, 174.6, 174.9], 'blur_in', anchor=(0.5, 0.5)),
    ]))

    # ============ S22 AHSAN MANZIL (176.7–182.6) aerial push
    p22 = photo('ahsan_aerial', 0.5, 0.5, 'bottom', 0.75, fn=dimmed)
    S.append(mk_scene('S22 ahsan manzil', 176.7, 182.6, p22, 'ivory', dict(zoom=[(176.7, 1.0), (182.6, 1.14)], y=[(176.7, 20.0), (182.6, -20.0)]), [
        Txt(B('ছেলে খাজা আহসানুল্লাহর নামে', 'light', size=50), 140, 790, (176.75, 178.6), 'fade_rise'),
        Txt(B('আহসান মঞ্জিল', 'accent', size=120), 140, 910, [179.3], 'mask_up'),
        Pop(tag('সেই গোলাপি প্রাসাদ', '#f2b6c0', 42), 1500, 180, 180.9, rot=3),
    ]))

    # ============ S23 FOOD: BAKARKHANI (182.6–189.67)
    p23 = photo('bakarkhani_oven', 0.5, 0.5, 'left', 0.85)
    S.append(mk_scene('S23 food', 182.6, 189.67, p23, 'walnut', dict(zoom=[(182.6, 1.0), (189.67, 1.1)], x=[(182.6, 40.0), (189.67, -40.0)]), [
        Txt(B('খাবারের কথা না বললে', 'light', size=54), 140, 420, (184.65, 186.1), 'fade_rise'),
        Txt(B('তা তো হয় না', 'display', size=78, color=GOLD_T), 140, 530, (186.6, 187.5), 'mask_up'),
        Txt(B('বাকরখানি', 'accent', size=130), 140, 700, [187.7], 'mask_up'),
    ]))

    # ============ S24 THE LOVE STORY (189.67–202.78) paper card, জনশ্রুতি
    p24 = C('s24_bg', lambda: tx.light(tx.plaster_wall(PW, PH, '#1b2331', seed=5, grain=0.09), tx.spotlight(PW, PH, 1500, -200, spread=0.6, length=1300, color=(255, 214, 170), strength=0.8), ambient=0.5))
    paper24 = C('s24_paper', lambda: tx.aged_paper(1240, 660, '#e7d7b5', seed=9, stains=7, torn=4))
    k24 = B('প্রচলিত একটা প্রেমের গল্প…', 'ink_small', size=38)
    h24a = B('সেনাপতি আগা বাকের', 'ink', size=62); h24b = B('নর্তকী খনি বেগম', 'ink', size=62)
    h24c = B('বাকের + খনি = বাকরখানি?', 'ink', size=58)
    st24 = stamp('জনশ্রুতি', 62)
    def paint24(pap, ta):
        k24.reveal(pap, ta, 100, 100, [189.8], mode='fade_rise', dur=0.5)
        h24a.reveal(pap, ta, 100, 220, (189.7, 191.4), mode='mask_up'); h24b.reveal(pap, ta, 100, 330, (191.6, 193.6), mode='mask_up')
        h24c.reveal(pap, ta, 100, 500, (194.6, 198.0), mode='mask_up')
        if ta > 199.6:
            p = ramp(ta, 199.6, 0.16, ease_out_expo); place(pap, st24(), 960, 560, 1.4 - 0.4 * p, -9, min(1, (ta - 199.6) * 9) * 0.92)
        return pap
    S.append(mk_scene('S24 legend', 189.67, 202.78, p24, 'indigo', dict(x=[(189.67, -24.0), (202.78, 22.0)], zoom=[(189.67, 1.0), (202.78, 1.07)]), [
        Card(lambda: paper24, PW / 2 + 6, PH / 2 - 20, 189.7, 0.98, frm=(0, 900), rot=(-7, -1.2), tilt=(24, 0), paint=paint24),
        Txt(B('ইতিহাসবিদরা একমত নন', 'light', size=46, color='#efe4cc'), PW / 2 - 96, 1030, (200.9, 202.4), 'fade_rise', anchor=(0.5, 0.5)),
    ], trans=Transition('paper', 0.6, {'at': 189.4}), depth=0.5))

    # ============ S25 HAJI BIRYANI (202.78–215.47)
    p25 = photo('haji_biryani', 0.5, 0.3, 'left', 0.88)
    S.append(mk_scene('S25 haji', 202.78, 215.47, p25, 'walnut', dict(zoom=[(202.78, 1.0), (215.47, 1.12)], y=[(202.78, -20.0), (215.47, 30.0)]), [
        Txt(B('মানুষ আজও লাইনে দাঁড়ায়', 'light', size=54), 140, 300, (205.0, 207.9), 'fade_rise'),
        Txt(B('হাজির বিরিয়ানি', 'accent', size=112), 140, 430, [208.4], 'mask_up'),
        Txt(B('১৯৩৯', 'year', size=200), 140, 640, [209.9, 210.1, 210.3, 210.5], 'blur_in', anchor=(0, 0.5)),
        Pop(tag('নাজিরা বাজার · রাস্তার পাশের ছোট্ট দোকান', '#f0cf4f', 40), 560, 900, 211.5, rot=-2),
    ]))

    # ============ S26 THE ANSWER (215.47–219.01) hush
    p26 = dark('s26_bg')
    S.append(mk_scene('S26 answer', 215.47, 219.01, p26, 'indigo', dict(zoom=[(215.47, 1.0), (219.01, 1.06)]), [
        Txt(B('এবার সেই প্রশ্নের উত্তর', 'light', size=58), PW / 2 - 96, 420, (215.5, 216.9), 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('ঢাকা "পুরান" হলো কবে?', 'display', size=96, color=GOLD_T), PW / 2 - 96, 600, (217.2, 218.6), 'mask_up', anchor=(0.5, 0.5)),
    ], trans=Transition('black', 0.5, {'at': 215.2}), depth=0.4))

    # ============ S27 1905 (219.01–225.57) paper
    p27 = paperplane('s27_paper', '#ecdcbc', seed=31)
    def f27(out, ta, cam, ps):
        if ta < 219.05: return
        v = keys(ta, [(219.05, 1610.0), (220.3, 1905.0)], ease_in_out_cubic); w = odometer(out, v, PW / 2 - 96, 380, 0.9, digits_i)
        bar(out, PW / 2 - 96 - w / 2, 490, w, ta, 220.3)
    S.append(mk_scene('S27 1905', 219.01, 225.57, p27, 'paper', dict(zoom=[(219.01, 1.0), (225.57, 1.05)]), [
        Fn(f27), Txt(B('বঙ্গভঙ্গ', 'accent', size=120), PW / 2 - 96, 620, [220.1], 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('ঢাকা আবার রাজধানী', 'ink', size=60), PW / 2 - 96, 790, (221.3, 222.7), 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('নতুন প্রদেশ: পূর্ববঙ্গ ও আসাম', 'ink_small', size=42), PW / 2 - 96, 890, (223.0, 225.0), 'fade_rise', anchor=(0.5, 0.5)),
    ], trans=Transition('paper', 0.6, {'at': 218.7})))

    # ============ S28 RAMNA BUILDINGS (225.57–234.84)
    GW28 = 3000; p28 = wall('s28_wall', GW28, [900, 2100], seed=22)
    S.append(mk_scene('S28 ramna', 225.57, 234.84, p28, 'walnut', dict(x=[(225.57, 900 - GW28 / 2 - 100.0), (230.6, 900 - GW28 / 2 + 60.0), (232.6, 2100 - GW28 / 2.0), (234.84, 2100 - GW28 / 2 + 60.0)],
                                                                      zoom=[(225.57, 1.0), (234.84, 1.05)]), [
        Txt(B('নতুন সরকারি ভবন', 'display', size=70, color=GOLD_T), 900, 220, (225.6, 227.0), 'mask_up', anchor=(0.5, 0.5), world=True),
        Txt(B('পুরোনো শহরের বাইরে · উত্তরে, রমনার দিকে', 'light', size=44), 900, 320, (228.0, 231.0), 'fade_rise', anchor=(0.5, 0.5), world=True),
        Card(framed('curzon', 560, 380), 900, 600, 229.0, 0.85, frm=(-800, -300), rot=(-10, -1), tilt=(-40, 0)),
        Txt(B('কার্জন হল', 'label', size=36, color='#efe4cc'), 900, 880, [231.3], 'fade_rise', anchor=(0.5, 0.5), world=True),
        Pop(tag('সচিবালয়', '#efe2bf', 42), 1500, 560, 232.4, rot=-3, world=True),
        Card(framed('high_court', 560, 380), 2100, 600, 232.7, 0.85, frm=(800, -300), rot=(10, 1), tilt=(40, 0)),
        Txt(B('গভর্নর হাউস (আজকের হাইকোর্ট)', 'label', size=34, color='#efe4cc'), 2100, 880, [233.4], 'fade_rise', anchor=(0.5, 0.5), world=True),
    ]))

    # ============ S29 THE CITY GROWS NORTH (234.84–248.27) sketch map payoff
    MW, MH = 2200, 2000
    def growmap():
        m = tx.aged_paper(MW, MH, '#ead9b8', seed=61, stains=9, edge=0.45); d = ImageDraw.Draw(m, 'RGBA')
        for x in range(0, MW, 150): d.line([(x, 0), (x, MH)], fill=(110, 80, 45, 26), width=1)
        for y in range(0, MH, 150): d.line([(0, y), (MW, y)], fill=(110, 80, 45, 26), width=1)
        top = [(x, 1700 + 50 * math.sin(x / 300)) for x in range(0, MW + 40, 40)]; bot = [(x, 1880 + 50 * math.sin(x / 300 + 0.6)) for x in range(MW, -40, -40)]
        d.polygon(top + bot, fill=(96, 126, 140, 120))
        rnd = random.Random(7)
        for _ in range(260):
            x = rnd.gauss(1100, 260); y = rnd.gauss(1520, 90)
            if 1380 < y < 1680: d.rectangle([x, y, x + rnd.randint(14, 30), y + rnd.randint(12, 24)], fill=(110, 64, 40, 170))
        d.rectangle([40, 40, MW - 40, MH - 40], outline=(90, 62, 36, 120), width=3)
        m.alpha_composite(tx.compass_rose(110), (MW - 300, 120)); return m
    p29 = C('s29_map', growmap)
    rnd29 = random.Random(11)
    north = [(rnd29.gauss(1100, 300), rnd29.uniform(300, 1120), rnd29.randint(12, 24)) for _ in range(220)]
    north.sort(key=lambda b: -b[1])
    m_old = B('পুরোনো শহর', 'label', size=46, color=INK); m_rm = B('রমনা', 'label', size=50, color=INK); m_rv = B('বুড়িগঙ্গা', 'ink_small', size=42, color='#2f4a56')
    def f29(out, ta, cam, ps):
        d = ImageDraw.Draw(out, 'RGBA'); u = ramp(ta, 235.0, 4.0, ease_in_out_sine)
        for k, (bx, by, s) in enumerate(north[:int(len(north) * u)]):
            x, y, z = w2s(F, ps, cam, bx, by); d.rectangle([x, y, x + s * z, y + s * 0.8 * z], fill=(70, 70, 76, 110))
        x, y, z = w2s(F, ps, cam, 1100, 1450); m_old.reveal(out, ta, x, y - 150 * z, [234.9], mode='fade_rise', scale=z, anchor=(0.5, 0.5))
        x, y, z = w2s(F, ps, cam, 1100, 600); m_rm.reveal(out, ta, x, y, [235.6], mode='fade_rise', scale=z, anchor=(0.5, 0.5))
        x, y, z = w2s(F, ps, cam, 250, 1790); m_rv.reveal(out, ta, x, y, [234.9], mode='fade_rise', scale=z)
        if ta > 236.0:
            a = ramp(ta, 236.0, 1.2, ease_out_cubic); x0, y0, z = w2s(F, ps, cam, 1700, 1300); x1, y1, _ = w2s(F, ps, cam, 1700, 1300 - 700 * a)
            d.line([(x0, y0), (x1, y1)], fill=(178, 38, 30, 235), width=int(12 * z))
            d.polygon([(x1 - 30 * z, y1 + 10 * z), (x1 + 30 * z, y1 + 10 * z), (x1, y1 - 40 * z)], fill=(178, 38, 30, 235))
        if ta > 246.0:
            x, y, z = w2s(F, ps, cam, 1100, 1530); p = ramp(ta, 246.0, 0.16, ease_out_expo)
            place(out, st29(), x, y, z * (1.45 - 0.45 * p), -4, min(1, (ta - 246.0) * 9))
    st29 = tag('পুরান ঢাকা', '#c8372d', 84, seed=4, color='#fbf3e4')
    S.append(mk_scene('S29 grows north', 234.84, 248.27, p29, 'paper', dict(y=[(234.84, -150.0), (238.6, -200.0), (241.0, 300.0), (248.27, 330.0)],
                                                                               zoom=[(234.84, 0.78), (238.6, 0.8), (241.0, 0.98), (248.27, 1.06)]), [
        Fn(f29), Txt(B('শহর বাড়তে থাকল উত্তরে', 'ink', size=56), 140, 150, (234.9, 237.6), 'mask_up', out=240.0),
        Txt(B('আর নদীর পাড়ের সেই পুরোনো শহর…', 'ink', size=52), 140, 150, (241.0, 244.5), 'mask_up'),
        Txt(B('চিত্রণ, মাপমতো নয়', 'placard', size=20, color='#6a5a44'), 1880, 1040, [235.0], 'fade_rise', anchor=(1, 0.5)),
    ], trans=Transition('paper', 0.6, {'at': 234.55})))

    # ============ S30 NEVER WANTED TO BE OLD (248.27–252.47) ivory
    p30 = ivory('s30_wall')
    S.append(mk_scene('S30 never old', 248.27, 252.47, p30, 'ivory', dict(zoom=[(248.27, 1.0), (252.47, 1.05)]), [
        Txt(B('নতুন ঢাকা জন্ম নেওয়ার পর', 'display', size=72, color=INK), PW / 2 - 96, 440, (248.3, 250.0), 'mask_up', anchor=(0.5, 0.5)),
        Txt(B('সে পুরোনো হয়ে গেছে', 'accent', size=104), PW / 2 - 96, 620, [250.3, 251.0, 251.4], 'mask_up', anchor=(0.5, 0.5)),
    ], trans=Transition('leak', 0.5, {'at': 248.0})))

    # ============ S31 TODAY'S LANES (252.47–258.63)
    p31 = photo('shankhari_lane', 0.5, 0.5, 'bottom', 0.6, w=2600)
    S.append(mk_scene('S31 lanes', 252.47, 258.63, p31, 'walnut', dict(x=[(252.47, -220.0), (258.63, 220.0)], zoom=[(252.47, 1.02), (258.63, 1.06)]), [
        Txt(B('ভিড়ে ঠাসা', 'light', size=72), 520, 340, [254.4], 'blur_in', anchor=(0.5, 0.5), dur=0.7),
        Txt(B('এলোমেলো', 'light', size=72, weight=300), 1300, 480, [255.9], 'blur_in', anchor=(0.5, 0.5), dur=0.7),
        Txt(B('কিন্তু প্রতিটা গলির নামে…', 'display', size=70, color='#f3ead8'), 140, 920, (256.9, 258.3), 'mask_up'),
    ]))

    # ============ S32 A STORY IN EVERY WALL (258.63–270.16) archive panorama, names
    p32 = photo('dacca_panorama', 0.5, 0.5, 'all', 0.6, fn=mono, w=2900)
    w32 = [('শাঁখারি', 520, 600, 263.2), ('তাঁতি', 900, 700, 263.9), ('আর্মেনীয় ব্যবসায়ী', 1380, 600, 264.85), ('মুঘল সুবাদার', 700, 820, 266.8), ('নবাব', 1300, 820, 268.2)]
    S.append(mk_scene('S32 stories', 258.63, 270.16, p32, 'walnut', dict(x=[(258.63, 300.0), (270.16, -300.0)], zoom=[(258.63, 1.0), (270.16, 1.05)]), [
        Txt(B('প্রতিটা ভাঙা দেয়ালে লুকিয়ে আছে একটা', 'light', size=56), PW / 2 - 96, 330, (258.7, 261.6), 'fade_rise', anchor=(0.5, 0.5)),
        Txt(B('গল্প', 'accent', size=130), PW / 2 - 96, 460, [262.1], 'mask_up', anchor=(0.5, 0.5)),
    ] + [Txt(B(w, 'display', size=66, color=GOLD_T), x, y, [ta], 'blur_in', anchor=(0.5, 0.5), dur=0.6) for w, x, y, ta in w32]))

    # ============ S33 CTA (270.16–end)
    GW33 = 2600; p33 = wall('s33_wall', GW33, [800, 1800], seed=26)
    S.append(mk_scene('S33 cta', 270.16, TOTAL, p33, 'walnut', dict(x=[(270.16, -80.0), (TOTAL, 120.0)], zoom=[(270.16, 1.0), (TOTAL, 1.05)]), [
        Pop(tag('আপনি কি পুরান ঢাকায় থাকেন?', '#f0cf4f', 42), 960, 330, 270.2, rot=-3, world=True),
        Pop(tag('প্রিয় জায়গা বা প্রিয় খাবার?', '#efe2bf', 42, seed=8), 1050, 530, 274.6, rot=2, world=True),
        Txt(B('কমেন্টে লিখুন', 'accent', size=96), 700, 740, [278.85], 'mask_up', world=True),
        Txt(B('বাংলাদেশের অজানা ইতিহাস · Amin\'s Hub সাবস্ক্রাইব', 'light', size=44, color=GOLD_T), 700, 900, (279.8, 284.0), 'fade_rise', world=True),
    ]))

    T.run()
    return Timeline(F, S, TOTAL, fade_out=0.8)


if __name__ == '__main__':
    os.makedirs(WORK, exist_ok=True)
    if '--still' in sys.argv:
        tl = make_timeline(); os.makedirs(os.path.join(WORK, 'stills'), exist_ok=True)
        for s in sys.argv[sys.argv.index('--still') + 1:]:
            n = int(round(float(s) * F.fps)); p = os.path.join(WORK, 'stills', f's{float(s):06.2f}.jpg')
            tl.frame(n).save(p, quality=90); print(p)
        sys.exit()
    from cinekit.core import render
    make_timeline()
    silent = os.path.join(WORK, 'video.mp4')
    if '--audio-only' not in sys.argv:
        render(os.path.abspath(__file__), silent, F, TOTAL, workers=7)
    from cinekit.audio import mix
    qc = mix(os.path.join(P, 'sound_plan.json')); print(json.dumps(qc, ensure_ascii=False))
    final = os.path.join(P, 'Puran-Dhakar-Itihash.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', os.path.join(WORK, 'audio', 'master.m4a'), '-map', '0:v', '-map', '1:a',
                    '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', final], check=True)
    from cinekit import qc as Q
    print(json.dumps(Q.run(final), indent=1))
