"""লালবাগ কেল্লার রহস্য — Cinematic Editorial, 16:9 long-form (267.7 s voice + tail).
    python build.py                      -> render video, mix audio, mux, QC
    python build.py --still 3 12 ...     -> review stills to work/stills
Storyboard: STORYBOARD.md. Assets + licences: ASSETS.md (Wikimedia Commons)."""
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
WORK = os.path.join(P, 'work'); CACHE = os.path.join(WORK, 'cache'); A = os.path.join(P, 'assets')
F = LONG
VOICE_LEN = 267.729; TAIL = 0.6; TOTAL = round(VOICE_LEN + TAIL, 3)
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

    # ============ S1 HOOK (0–7.6) night tomb
    p1 = photo('tomb_pool', 0.5, 0.55, 'bottom', 0.5, fn=night)
    S.append(mk_scene('S1 hook', 0.0, 7.6, p1, 'indigo', dict(zoom=[(0, 1.0), (7.6, 1.085)], x=[(0, -30.0), (7.6, 25.0)], y=[(0, 10.0), (7.6, -8.0)]), [
        Txt(B('রাত তখন গভীর।', 'light', size=66), 140, 760, (0.15, 1.3), 'blur_in', out=2.0),
        Txt(B('পুরান ঢাকার লালবাগে লাল ইটের একটা কেল্লা,', 'light', size=54), 140, 760, (2.14, 5.0), 'fade_rise', out=5.5),
        Txt(B('আর তার ভেতরে একটা', 'light', size=54), 140, 760, (5.66, 6.6), 'fade_rise'),
        Txt(B('কবর।', 'accent', size=120), 140, 880, [6.55], 'mask_up', dur=0.55),
    ]))

    # ============ S2 LEGEND (7.6–16.7) hearsay paper on a moonlit wall
    p2 = C('s2_bg', lambda: tx.light(tx.plaster_wall(PW, PH, '#1b2331', seed=5, grain=0.09), tx.spotlight(PW, PH, 1500, -200, spread=0.6, length=1300, color=(190, 205, 255), strength=0.9), ambient=0.5))
    paper2 = C('s2_paper', lambda: tx.aged_paper(1240, 660, '#e7d7b5', seed=9, stains=7, torn=4))
    k2 = B('লোকমুখে শোনা যায়…', 'ink_small', size=38)
    h2 = B('প্রতি পূর্ণিমার রাতে নাকি সেই কবর থেকে এক রাজকন্যা বেরিয়ে আসেন', 'ink', size=62, maxw=1040, lh=1.32)
    l2 = B('আর কেল্লার ভেতরে হেঁটে বেড়ান।', 'ink', size=46)
    st2 = stamp('জনশ্রুতি', 60)
    def paint2(pap, ta):
        k2.reveal(pap, ta, 100, 110, [7.95], mode='fade_rise', dur=0.5)
        h2.reveal(pap, ta, 100, 300, (9.43, 13.3), mode='mask_up', dur=0.45)
        if ta > 10.4:
            cx, cy, w = h2.word_center(1, 100, 300)
            place(pap, tx.ink_circle(int(w['w'] + 30), int(w['h'] * 0.95), ramp(ta, 10.4, 0.55, ease_in_out_sine), seed=3), cx, cy + 4)
        l2.reveal(pap, ta, 100, 540, (13.84, 15.2), mode='fade_rise', dur=0.45)
        if ta > 14.9:
            p = ramp(ta, 14.9, 0.16, ease_out_expo); place(pap, st2(), 980, 560, 1.4 - 0.4 * p, -9, min(1, (ta - 14.9) * 9) * 0.92)
        return pap
    S.append(mk_scene('S2 legend', 7.6, 16.7, p2, 'indigo', dict(x=[(7.2, -24.0), (16.7, 22.0)], zoom=[(7.2, 1.0), (16.7, 1.08)], rot=[(7.2, -0.3), (16.7, 0.3)]), [
        Card(lambda: paper2, PW / 2 + 6, PH / 2 + 10, 7.6, 0.98, frm=(0, 900), rot=(-7, -1.2), tilt=(24, 0), paint=paint2),
    ], trans=Transition('paper', 0.6, {'at': 7.3}), depth=0.5))

    # ============ S3 TUNNEL LEGEND (16.7–22.0) ride down the channel
    p3 = photo('channel', 0.5, 0.45, 'bottom', 0.55, fn=dimmed)
    S.append(mk_scene('S3 tunnel', 16.7, 22.0, p3, 'indigo', dict(zoom=[(16.7, 1.0), (22.0, 1.42)], y=[(16.7, 0.0), (22.0, -60.0)], rot=[(16.7, 0.0), (22.0, -1.2)]), [
        Txt(B('এই কেল্লার নিচে আছে', 'light', size=56), 140, 790, (16.91, 17.8), 'fade_rise', out=18.9),
        Txt(B('সুড়ঙ্গ', 'accent', size=150), 140, 900, [17.95], 'mask_up', dur=0.6, out=18.9),
        Txt(B('যেখানে একবার ঢুকলে আর কেউ ফিরে আসে না।', 'light', size=54), 140, 860, (18.98, 21.6), 'blur_in'),
        Pop(tag('জনশ্রুতি', '#efe2bf', 38), 1640, 170, 20.4, rot=-4),
    ]))

    # ============ S4 TURN (22.0–28.0) scattered words in the dark
    p4 = dark('s4_bg')
    words4 = [('কিন্তু', 'light', dict(size=52), 560, 330, 22.2), ('আসলে', 'display', dict(size=94), 770, 450, 22.6),
              ('কোনটা সত্যি,', 'light', dict(size=80, weight=300), 1180, 540, 23.3), ('আর কোনটা শুধু', 'light', dict(size=62), 640, 700, 24.42),
              ('গল্প?', 'accent', dict(size=180, color='#d9432c'), 1230, 760, 25.0)]
    el4 = [Txt(B(w, st, **kw), x, y, [ta], 'blur_in', anchor=(0.5, 0.5), dur=0.7, out=25.85) for w, st, kw, x, y, ta in words4]
    el4 += [Txt(B('আর সবচেয়ে বড় রহস্যটা হলো…', 'display', size=74, color=GOLD_T), PW / 2 - 96, 540, (25.94, 27.6), 'mask_up', anchor=(0.5, 0.5))]
    S.append(mk_scene('S4 turn', 22.0, 28.0, p4, 'indigo', dict(zoom=[(22, 1.0), (28, 1.06)], rot=[(22, 0.0), (28, -1.0)]), el4, depth=0.4))

    # ============ S5 350 YEARS, UNFINISHED (28.0–33.85)
    p5 = photo('wall', 0.5, 0.5, 'left', 0.7)
    yrs = B('বছরেরও বেশি আগে শুরু', 'light', size=50)
    def f5(out, ta, cam, ps):
        if ta < 28.2: return
        v = keys(ta, [(28.2, 0.0), (29.6, 350.0)], ease_out_cubic)
        w = number(out, v, 330, 330, 0.9)
        if ta > 29.6:
            plus = digits_l[0]  # visual spacer
        bar(out, 330 - w / 2, 460, w + 60, ta, 29.6)
    S.append(mk_scene('S5 350 years', 28.0, 33.85, p5, 'walnut', dict(x=[(28, -70.0), (33.85, 70.0)], zoom=[(28, 1.04), (33.85, 1.08)]), [
        Fn(f5), Txt(B('+', 'year', size=180), 560, 330, [29.6], 'blur_in'),
        Txt(yrs, 140, 540, (29.7, 30.9), 'fade_rise'),
        Txt(B('আজও', 'light', size=62), 140, 680, [31.2], 'fade_rise'),
        Txt(B('অসম্পূর্ণ', 'accent', size=128), 140, 800, [31.6], 'mask_up', dur=0.55),
        Txt(B('কেন?', 'display', size=150), 1500, 820, [33.28], 'blur_in', anchor=(0.5, 0.5), dur=0.4),
    ]))

    # ============ S6 TITLE (33.85–38.3)
    p6 = photo('panorama_fort', 0.5, 0.55, 'all', 0.35)
    S.append(mk_scene('S6 title', 33.85, 38.3, p6, 'walnut', dict(zoom=[(33.85, 1.12), (38.3, 1.0)]), [
        Txt(B('লালবাগ কেল্লা', 'display', size=170), PW / 2 - 96, 500, [33.95, 34.25], 'mask_up', anchor=(0.5, 0.5), dur=0.6),
        Txt(B('পুরো গল্পটা', 'light', size=54, color=GOLD_T), PW / 2 - 96, 640, [36.3], 'fade_rise', anchor=(0.5, 0.5)),
    ], trans=Transition('black', 0.7, {'at': 33.5})))

    # ============ S7 FOUR QUESTIONS (38.3–52.1) gallery wall
    GW7 = 3700; p7 = wall('s7_wall', GW7, [800, 1700, 2600], seed=14)
    q = [('কে বানাতে শুরু করেছিলেন?', 650, 430, 38.44, -3, '#f0cf4f'), ('কেন শেষ হলো না?', 1150, 640, 40.1, 2, '#efe2bf'),
         ('পরী বিবি আসলে কে?', 1700, 430, 41.4, -2, '#f0cf4f'), ('সুড়ঙ্গ: কতটুকু সত্যি?', 2250, 650, 43.13, 3, '#efe2bf')]
    el7 = [Pop(tag(t, c, 42, seed=i + 3), x, y, ta, rot=r, world=True) for i, (t, x, y, ta, r, c) in enumerate(q)]
    env = C('s7_env', lambda: tx.aged_paper(560, 360, '#e7d7b5', seed=19, stains=4))
    e7a = B('শেষে', 'ink_small', size=40); e7b = B('একটা অজানা তথ্য', 'ink', size=56); e7q = B('?', 'accent', size=150)
    def paint7(pap, ta):
        e7a.reveal(pap, ta, 60, 70, [48.0], mode='fade_rise'); e7b.reveal(pap, ta, 60, 170, (48.6, 50.3), mode='mask_up')
        e7q.reveal(pap, ta, 440, 250, [50.7], mode='blur_in', anchor=(0.5, 0.5)); return pap
    el7 += [Card(lambda: env, 2900, 520, 47.3, 1.0, frm=(900, -500), rot=(14, -2), tilt=(50, 0), paint=paint7),
            Txt(B('শেষ পর্যন্ত থাকুন', 'light', size=50, color=GOLD_T), 140, 960, [46.1], 'fade_rise', out=47.4)]
    S.append(mk_scene('S7 questions', 38.3, 52.1, p7, 'walnut', dict(x=[(38.3, 650 - GW7 / 2 + 300.0), (45.4, 2250 - GW7 / 2 - 150.0), (47.6, 2900 - GW7 / 2 - 80.0), (52.1, 2900 - GW7 / 2 - 40.0)],
                                                                    zoom=[(38.3, 1.0), (52.1, 1.06)]), el7))

    # ============ S8 1678 + AURANGZEB (52.1–59.9)
    GW8 = 3000; L81, L82 = 950, 2100; p8 = wall('s8_wall', GW8, [L81, L82], seed=12)
    def f8(out, ta, cam, ps):
        sx, sy, z = w2s(F, ps, cam, L81, 470)
        if -1500 < sx < F.w + 1500:
            v = keys(ta, [(52.25, 2026.0), (53.6, 1678.0)], ease_in_out_cubic)
            w = odometer(out, v, sx, sy, z); bar(out, sx - w / 2, sy + 118 * z, w, ta, 53.6, z)
    S.append(mk_scene('S8 1678', 52.1, 59.9, p8, 'walnut', dict(x=[(52.1, L81 - GW8 / 2 - 40.0), (56.4, L81 - GW8 / 2 + 30.0), (57.3, L82 - GW8 / 2 + 60.0), (59.9, L82 - GW8 / 2 + 90.0)],
                                                                zoom=[(52.1, 1.0), (56.4, 1.05), (57.3, 1.0), (59.9, 1.04)]), [
        Fn(f8), Txt(B('মুঘল আমল', 'display', size=82, color=GOLD_T), L81, 685, (54.75, 55.6), 'mask_up', anchor=(0.5, 0.5), world=True),
        Card(framed('aurangzeb', 430, 560, fy=0.25), L82, 500, 57.0, 0.78, frm=(900, -520), rot=(16, -1.0), tilt=(55, 0)),
        Txt(B('সম্রাট আওরঙ্গজেব', 'label', size=34, color='#efe4cc'), L82 + 320, 700, [57.6], 'fade_rise', world=True),
        Txt(B('দিল্লির সিংহাসনে · মুঘল চিত্রকর্ম', 'placard', size=23, color='#d9ccb2'), L82 + 320, 745, [57.9], 'fade_rise', world=True),
    ]))

    # ============ S9 PRINCE AZAM (59.9–64.9)
    p9 = wall('s9_wall', PW + 400, [PW / 2 + 200], seed=16)
    S.append(mk_scene('S9 azam', 59.9, 64.9, p9, 'walnut', dict(zoom=[(59.9, 1.0), (64.9, 1.07)], x=[(59.9, -30.0), (64.9, 30.0)]), [
        Card(framed('azam_horse', 520, 600), PW / 2 + 200, 520, 59.95, 0.8, frm=(-900, -300), rot=(-14, 0.8), tilt=(-50, 0)),
        Txt(B('শাহজাদা মুহাম্মদ আজম', 'label', size=38, color='#efe4cc'), PW / 2 + 560, 690, [60.9], 'fade_rise', world=True),
        Txt(B('আওরঙ্গজেবের ছেলে · বাংলার সুবাদার', 'placard', size=24, color='#d9ccb2'), PW / 2 + 560, 740, [62.6], 'fade_rise', world=True),
    ]))

    # ============ S10 BIG FORT ON THE BURIGANGA (64.9–69.6) aerial
    p10 = photo('aerial', 0.5, 0.5, None)
    def f10(out, ta, cam, ps):
        if ta > 66.4:
            x, y, z = w2s(F, ps, cam, PW / 2 - 40, PH / 2 - 30)
            place(out, tx.ink_circle(int(820 * z), int(520 * z), ramp(ta, 66.4, 0.8, ease_in_out_sine), color=(214, 50, 38), width=7, seed=5), x, y)
    S.append(mk_scene('S10 aerial', 64.9, 69.6, p10, 'walnut', dict(zoom=[(64.9, 1.0), (69.6, 1.12)], rot=[(64.9, 0.0), (69.6, 4.0)]), [
        Fn(f10), Pop(tag('বুড়িগঙ্গার তীরে · বিশাল দুর্গ', '#f0cf4f', 40), 430, 960, 66.8, rot=-3),
    ], trans=Transition('paper', 0.6, {'at': 64.6})))

    # ============ S11 15 MONTHS, HALF-BUILT (69.6–77.5) paper
    p11 = paperplane('s11_paper', seed=23)
    def f11(out, ta, cam, ps):
        if ta < 69.9: return
        v = keys(ta, [(69.9, 0.0), (71.2, 15.0)], ease_out_cubic); number(out, v, 420, 400, 0.85, digits_i)
    S.append(mk_scene('S11 recall', 69.6, 77.5, p11, 'paper', dict(zoom=[(69.6, 1.0), (77.5, 1.05)], x=[(69.6, 0.0), (77.5, 30.0)]), [
        Fn(f11), Txt(B('মাস', 'ink', size=70), 620, 420, [70.6], 'fade_rise'),
        Txt(B('সম্রাট ছেলেকে ফিরিয়ে নিলেন', 'ink', size=52), 160, 640, (71.6, 73.6), 'mask_up'),
        Card(framed('azam_horse', 360, 420), 1480, 480, 69.7, 0.85, frm=(500, -600), rot=(8, 2), tilt=(30, 0), world=False, exit=74.1, exit_to=(1200, 300)),
        Txt(B('কেল্লার কাজ পড়ে রইল', 'ink', size=58), 160, 800, (75.3, 76.2), 'mask_up'),
        Txt(B('অর্ধেক', 'accent', size=130), 160, 930, [76.4], 'mask_up', dur=0.55),
    ]))

    # ============ S12 SHAISTA KHAN (77.5–89.7)
    GW12 = 3000; L12 = 1100; p12 = wall('s12_wall', GW12, [L12, 2200], seed=18)
    slip = C('s12_slip', lambda: tx.aged_paper(620, 250, '#efe2c4', seed=12, stains=3, torn=3))
    s12a = B('টাকায় আট মন চাল', 'ink', size=58)
    def paint12(pap, ta): s12a.reveal(pap, ta, 50, 130, (84.4, 86.4), mode='mask_up'); return pap
    S.append(mk_scene('S12 shaista', 77.5, 89.7, p12, 'walnut', dict(x=[(77.5, L12 - GW12 / 2 + 120.0), (81.6, L12 - GW12 / 2 + 220.0), (82.6, 2050 - GW12 / 2.0), (89.7, 2050 - GW12 / 2 + 60.0)],
                                                                      zoom=[(77.5, 1.0), (89.7, 1.05)]), [
        Card(framed('shaista', 430, 560, fy=0.2), L12, 500, 77.55, 0.78, frm=(-900, -500), rot=(-14, 1.0), tilt=(-50, 0)),
        Txt(B('শায়েস্তা খান', 'label', size=40, color='#efe4cc'), L12 + 320, 700, [78.4], 'fade_rise', world=True),
        Txt(B('বাংলার সুবাদার · মুঘল চিত্রকর্ম', 'placard', size=24, color='#d9ccb2'), L12 + 320, 748, [78.8], 'fade_rise', world=True),
        Pop(tag('প্রচলিত কথা', '#f0cf4f', 40), 1900, 360, 82.1, rot=-4, world=True),
        Card(lambda: slip, 2150, 540, 84.1, 1.0, frm=(600, 400), rot=(9, -2), tilt=(30, 0), paint=paint12),
        Txt(B('কেল্লার কাজ আবার শুরু', 'display', size=64, color=GOLD_T), 1880, 840, (87.1, 88.9), 'mask_up', world=True),
    ]))

    # ============ S13 PARI BIBI (89.7–101.2) ivory, empty frame
    p13 = ivory('s13_wall')
    def thread(out, ta, cam, ps):
        u = ramp(ta, 97.6, 1.4, ease_in_out_sine)
        if u <= 0: return
        a = w2s(F, ps, cam, 760, 430); b = w2s(F, ps, cam, 1360, 430)
        d = ImageDraw.Draw(out, 'RGBA'); n = 40
        pts = [(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + math.sin(math.pi * i / n) * 70) for i in range(int(n * u) + 1)]
        if len(pts) > 1: d.line(pts, fill=(196, 150, 70, 255), width=5)
    S.append(mk_scene('S13 pari', 89.7, 101.2, p13, 'ivory', dict(zoom=[(89.7, 1.0), (101.2, 1.06)], y=[(89.7, -20.0), (101.2, 20.0)]), [
        Card(framed('azam_horse', 380, 460), 640, 470, 89.8, 0.8, frm=(-700, -200), rot=(-10, -1.5), tilt=(-40, 0)),
        Card(empty_frame(380, 460), 1480, 470, 90.4, 0.8, frm=(700, -200), rot=(10, 1.5), tilt=(40, 0)),
        Txt(B('শাহজাদা আজম', 'label', size=34, color=INK), 640, 760, [90.6], 'fade_rise', anchor=(0.5, 0.5), world=True),
        Txt(B('শায়েস্তা খানের মেয়ে · ইরান দুখত', 'placard', size=26, color='#5a4632'), 1480, 760, (92.42, 94.1), 'fade_rise', anchor=(0.5, 0.5), world=True),
        Txt(B('পরী বিবি', 'accent', size=96), 1480, 850, [94.65], 'mask_up', anchor=(0.5, 0.5), world=True),
        Txt(B('তাঁর কোনো প্রতিকৃতি নেই', 'placard', size=22, color='#7a6650'), 1480, 930, [95.4], 'fade_rise', anchor=(0.5, 0.5), world=True),
        Fn(thread), Txt(B('বিয়ের কথা পাকা', 'display', size=64, color=INK), 1060, 210, (97.8, 100.5), 'mask_up', anchor=(0.5, 0.5), world=True),
    ], trans=Transition('leak', 0.6, {'at': 89.4})))

    # ============ S14 1684 DEATH (101.2–111.0)
    p14 = dark('s14_bg', '#10141f', (150, 160, 200), 0.6, seed=9)
    grave = framed('grave_inside', 380, 500, style='black', mat=20, bw=True)
    S.append(mk_scene('S14 1684', 101.2, 111.0, p14, 'indigo', dict(zoom=[(101.2, 1.0), (111.0, 1.07)], rot=[(101.2, 0.0), (111.0, -0.8)]), [
        Txt(B('১৬৮৪', 'year', size=230), 520, 380, [101.35, 101.5, 101.65, 101.8], 'blur_in', anchor=(0.5, 0.5), dur=0.6),
        Card(grave, 1450, 520, 103.0, 0.95, frm=(500, -800), rot=(-18, 4), tilt=(30, 0), world=False),
        Txt(B('হঠাৎ পরী বিবি মারা যান', 'light', size=54), 160, 640, (104.03, 105.2), 'fade_rise'),
        Txt(B('কেল্লা অশুভ?', 'light', size=58), 160, 780, [105.9], 'fade_rise'),
        Txt(B('অশুভ', 'accent', size=130), 160, 900, [107.2], 'mask_up'),
        Pop(stamp('কাজ বন্ধ', 64), 1450, 860, 109.6, rot=-10, kind='stamp'),
    ]))

    # ============ S15 STILL UNFINISHED, TOMB (111.0–119.0) archive
    p15 = photo('tomb_bw', 0.5, 0.5, 'bottom', 0.5, fn=mono)
    S.append(mk_scene('S15 tomb', 111.0, 119.0, p15, 'archive', dict(zoom=[(111.0, 1.0), (119.0, 1.1)], x=[(111.0, 20.0), (119.0, -30.0)]), [
        Txt(B('সেই থেকে আজ পর্যন্ত', 'light', size=54), 140, 780, (111.11, 112.6), 'fade_rise', out=115.2),
        Txt(B('অসম্পূর্ণ', 'accent', size=130), 140, 900, [113.4], 'mask_up', out=115.2),
        Pop(tag('পরী বিবির সমাধি · মসজিদের পূর্ব দিকে', '#efe2bf', 38), 560, 900, 115.6, rot=-2),
        Txt(B('আর্কাইভ ছবি', 'placard', size=22, color='#d9ccb2'), 1880, 1030, [111.5], 'fade_rise', anchor=(1, 0.5)),
    ]))

    # ============ S16 DISPUTE (119.0–129.0) paper
    p16 = paperplane('s16_paper', '#ecdcbc', seed=31)
    y84 = B('১৬৮৪', 'year', size=210, color=INK)
    def f16(out, ta, cam, ps):
        if ta > 127.9:
            place(out, tx.ink_circle(560, 260, ramp(ta, 127.9, 0.6, ease_in_out_sine), seed=8), 1360, 560)
    S.append(mk_scene('S16 dispute', 119.0, 129.0, p16, 'paper', dict(zoom=[(119.0, 1.0), (129.0, 1.05)]), [
        Txt(B('ইতিহাসবিদদের মতভেদ', 'ink', size=70), 160, 200, (121.2, 123.5), 'mask_up'),
        Txt(B('পরিচয় · মৃত্যুর সাল', 'ink_small', size=40), 160, 300, [123.6], 'fade_rise'),
        Txt(B('১৬৭৮ ?', 'year', size=170, color='#8a7a66'), 560, 580, [122.8], 'blur_in', anchor=(0.5, 0.5)),
        Txt(B('বেশিরভাগ সূত্র', 'ink_small', size=40), 1360, 380, [125.8], 'fade_rise', anchor=(0.5, 0.5)),
        Txt(y84, 1360, 560, [127.46], 'blur_in', anchor=(0.5, 0.5)), Fn(f16),
    ], trans=Transition('paper', 0.6, {'at': 118.7})))

    # ============ S17 THREE STRUCTURES (129.0–134.0) ivory
    p17 = ivory('s17_wall')
    fr17 = [framed('mosque', 360, 270), framed('tomb_back', 360, 270), framed('diwan', 360, 270)]
    pos17 = [(560, 560), (1056, 560), (1552, 560)]
    el17 = [Txt(B('কেল্লার ভেতরে আজ', 'display', size=74, color=INK), 1056, 230, (129.2, 131.4), 'mask_up', anchor=(0.5, 0.5), world=True)]
    for i, (fr, (x, y), ta) in enumerate(zip(fr17, pos17, [131.9, 132.4, 132.9])):
        el17.append(Card(fr, x, y, ta, 0.82, frm=((-700, 0, 700)[i], (0, 800, 0)[i]), rot=((-12, 6, 14)[i], (-1, 0.5, 1)[i]), tilt=((-40, 0, 40)[i], 0)))
        el17.append(Txt(B('১২৩'[i], 'display', size=64, color=VER), x, y + 240, [ta + 0.2], 'fade_rise', anchor=(0.5, 0.5), world=True))
    S.append(mk_scene('S17 three', 129.0, 134.0, p17, 'ivory', dict(zoom=[(129.0, 1.0), (134.0, 1.05)]), el17))

    # ============ S18 MOSQUE (134.0–136.9)
    p18 = photo('mosque', 0.5, 0.5, 'bottom', 0.45)
    S.append(mk_scene('S18 mosque', 134.0, 136.9, p18, 'walnut', dict(zoom=[(134.0, 1.0), (136.9, 1.07)], x=[(134.0, -40.0), (136.9, 30.0)]), [
        Pop(tag('১ · তিন গম্বুজের মসজিদ', '#f0cf4f', 44), 480, 960, 134.5, rot=-3),
    ]))

    # ============ S19 TOMB PLAN + MATERIALS (136.9–146.0)
    p19 = photo('tomb_pool', 0.5, 0.55, 'left', 0.7)
    plan = C('s19_plan_paper', lambda: tx.aged_paper(520, 520, '#e7d7b5', seed=41, stains=3))
    cells = [(1, 1)] + [(0, 0), (1, 0), (2, 0), (2, 1), (2, 2), (1, 2), (0, 2), (0, 1)]
    def paint19(pap, ta):
        d = ImageDraw.Draw(pap, 'RGBA')
        for k, (cx, cy) in enumerate(cells):
            t0 = 138.2 if k == 0 else 139.45 + (k - 1) * 0.2
            u = ramp(ta, t0, 0.3)
            if u <= 0: continue
            x0, y0 = 60 + cx * 136, 60 + cy * 136
            col = (178, 38, 30, int(255 * u)) if k == 0 else (60, 44, 28, int(230 * u))
            d.rectangle([x0, y0, x0 + 128, y0 + 128], outline=col, width=6 if k == 0 else 4)
        return pap
    S.append(mk_scene('S19 tomb plan', 136.9, 146.0, p19, 'walnut', dict(zoom=[(136.9, 1.0), (146.0, 1.06)], x=[(136.9, 30.0), (146.0, -30.0)]), [
        Pop(tag('২ · পরী বিবির সমাধি', '#f0cf4f', 44), 430, 170, 137.0, rot=-3),
        Card(lambda: plan, 1500, 560, 137.9, 1.0, frm=(700, 300), rot=(12, -2), tilt=(40, 0), world=False, paint=paint19),
        Txt(B('মাঝে ১ ঘর · চারপাশে ৮ ঘর', 'placard', size=28, color='#efe4cc'), 1500, 870, [140.0], 'fade_rise', anchor=(0.5, 0.5)),
        Pop(tag('কালো ব্যাসল্ট', '#2b2622', 40, color='#f1e7d2'), 330, 520, 141.6, rot=-3),
        Pop(tag('সাদা মার্বেল', '#f4efe6', 40), 360, 660, 143.8, rot=2),
        Pop(tag('রঙিন টালি', '#e7a74a', 40), 320, 800, 144.6, rot=-2),
    ]))

    # ============ S20 DIWAN + HAMMAM (146.0–158.7)
    p20 = photo('hall_hammam', 0.5, 0.5, 'bottom', 0.5, w=2600)
    S.append(mk_scene('S20 hall', 146.0, 158.7, p20, 'walnut', dict(x=[(146.0, -200.0), (158.7, 200.0)], zoom=[(146.0, 1.0), (158.7, 1.05)]), [
        Pop(tag('৩ · দিওয়ান-ই-আম', '#f0cf4f', 44), 420, 170, 146.5, rot=-3),
        Txt(B('সুবাদারের দোতলা বাসভবন আর দরবার', 'light', size=50), 140, 940, (147.5, 149.8), 'fade_rise', out=150.0),
        Card(framed('hammam_tub', 420, 320), 1450, 470, 150.2, 0.85, frm=(700, -400), rot=(12, -1), tilt=(45, 0), world=False),
        Txt(B('হাম্মামখানা · মুঘল আমলের গোসলখানা', 'label', size=34, color='#efe4cc'), 1450, 720, [152.2], 'fade_rise', anchor=(0.5, 0.5)),
        Txt(B('মাটির নিচে পানি গরমের ঘর', 'light', size=54), 140, 940, (154.0, 157.5), 'blur_in'),
    ]))

    # ============ S21 TUNNEL MAP (158.7–172.7) + S23 reuse
    MW, MH = 2400, 1350
    def mapimg():
        m = tx.aged_paper(MW, MH, '#ead9b8', seed=51, stains=9, edge=0.45); d = ImageDraw.Draw(m, 'RGBA')
        for x in range(0, MW, 150): d.line([(x, 0), (x, MH)], fill=(110, 80, 45, 30), width=1)
        for y in range(0, MH, 150): d.line([(0, y), (MW, y)], fill=(110, 80, 45, 30), width=1)
        top = [(x, 760 + 40 * math.sin(x / 260)) for x in range(0, MW + 40, 40)]; bot = [(x, 920 + 40 * math.sin(x / 260 + 0.6)) for x in range(MW, -40, -40)]
        d.polygon(top + bot, fill=(96, 126, 140, 120))
        for k in range(4):
            d.line([(x, 800 + 28 * k + 30 * math.sin(x / 260 + k)) for x in range(0, MW, 30)], fill=(70, 96, 110, 70), width=2)
        d.rectangle([40, 40, MW - 40, MH - 40], outline=(90, 62, 36, 120), width=3)
        cr = tx.compass_rose(110); m.alpha_composite(cr, (MW - 300, 180)); return m
    mp = C('s21_map', mapimg)
    LB, JZ = (1000, 430), (1330, 1150)
    route, ru = catmull([LB, (1080, 650), (1180, 840), (1260, 990), JZ], 500)
    m_lb = B('লালবাগ কেল্লা', 'label', size=44, color=INK); m_jz = B('জিঞ্জিরা প্রাসাদ', 'label', size=42, color=INK); m_rv = B('বুড়িগঙ্গা', 'ink_small', size=40, color='#2f4a56')
    m_q = B('?', 'accent', size=120)
    def pin(canvas, x, y, z, k):
        if k <= 0: return
        s = Image.new('RGBA', (60, 84), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
        d.ellipse([8, 4, 52, 48], fill=(186, 48, 36)); d.polygon([(14, 38), (46, 38), (30, 80)], fill=(186, 48, 36)); d.ellipse([22, 18, 38, 34], fill=(240, 228, 205))
        place(canvas, s, x, y, z * (0.6 + 0.4 * k), 0, min(1, k * 2), anchor=(0.5, 0.95))
    def mapdraw(head_keys, t_lb, t_jz, x_at=None):
        def f(out, ta, cam, ps):
            head = keys(ta, head_keys, ease_in_out_sine)
            d = ImageDraw.Draw(out, 'RGBA'); last = None
            for i in range(int(np.searchsorted(ru, head))):
                x, y, z = w2s(F, ps, cam, *route[i])
                if last is None or math.hypot(x - last[0], y - last[1]) > 18 * z:
                    r = 4.6 * z; d.ellipse([x - r, y - r, x + r, y + r], fill=(150, 40, 30, 225)); last = (x, y)
            x, y, z = w2s(F, ps, cam, *LB); pin(out, x, y, z, ramp(ta, t_lb, 0.35, ease_out_back))
            m_lb.reveal(out, ta, x + 40 * z, y - 30 * z, [t_lb + 0.1], mode='fade_rise', scale=z)
            x, y, z = w2s(F, ps, cam, *JZ); pin(out, x, y, z, ramp(ta, t_jz, 0.35, ease_out_back))
            m_jz.reveal(out, ta, x + 40 * z, y - 30 * z, [t_jz + 0.1], mode='fade_rise', scale=z)
            x, y, z = w2s(F, ps, cam, 300, 860); m_rv.reveal(out, ta, x, y, [min(t_lb, t_jz)], mode='fade_rise', scale=z)
            if x_at is not None and ta > x_at:
                u = ramp(ta, x_at, 0.5, ease_out_cubic); cx, cy, z = w2s(F, ps, cam, 1180, 830); L_ = 150 * z
                d.line([(cx - L_, cy - L_), (cx - L_ + 2 * L_ * u, cy - L_ + 2 * L_ * u)], fill=(200, 40, 30, 240), width=int(16 * z))
                if u >= 1:
                    v = ramp(ta, x_at + 0.45, 0.45, ease_out_cubic)
                    d.line([(cx + L_, cy - L_), (cx + L_ - 2 * L_ * v, cy - L_ + 2 * L_ * v)], fill=(200, 40, 30, 240), width=int(16 * z))
        return f
    def qmark(out, ta, cam, ps):
        x, y, z = w2s(F, ps, cam, 1300, 840); m_q.reveal(out, ta, x, y, [167.9], mode='blur_in', scale=z, anchor=(0.5, 0.5))
    S.append(mk_scene('S21 tunnel map', 158.7, 172.7, mp, 'paper', dict(x=[(158.7, -120.0), (172.7, 40.0)], y=[(158.7, -120.0), (172.7, 60.0)], zoom=[(158.7, 1.18), (172.7, 1.02)]), [
        Fn(mapdraw([(164.3, 0.0), (168.6, 1.0)], 163.5, 166.2)), Fn(qmark),
        Txt(B('সবচেয়ে আলোচিত:', 'ink_small', size=42), 140, 140, [158.9], 'fade_rise'),
        Txt(B('সুড়ঙ্গ', 'accent', size=120), 140, 260, [161.3], 'mask_up'),
        Txt(B('ভেতরে ঢুকলে কেউ আর ফিরে আসে না?', 'ink', size=46), 140, 980, (169.3, 171.0), 'mask_up', out=171.5),
        Pop(stamp('জনশ্রুতি', 58), 1640, 280, 169.6, rot=-9, kind='stamp'),
        Txt(B('কিন্তু আসল তথ্য কী?', 'ink', size=60), 140, 980, (171.6, 172.4), 'mask_up'),
        Txt(B('চিত্রণ, মাপমতো নয়', 'placard', size=20, color='#6a5a44'), 1880, 1040, [159.0], 'fade_rise', anchor=(1, 0.5)),
    ], trans=Transition('black', 0.7, {'at': 158.4})))

    # ============ S22 EXCAVATED TUNNEL (172.7–182.5) aerial, south bastion
    p22 = photo('aerial', 0.5, 0.5, None)
    paper22 = C('s22_card', lambda: tx.aged_paper(640, 200, '#ecdcbc', seed=61, stains=3))
    c22 = B('প্রত্নতত্ত্ব অধিদপ্তরের খনন', 'ink', size=46)
    def paint22(pap, ta): c22.reveal(pap, ta, 40, 100, (173.3, 174.4), mode='mask_up'); return pap
    def f22(out, ta, cam, ps):
        x, y, z = w2s(F, ps, cam, PW / 2, PH / 2 + 250); pin(out, x, y, z * 1.2, ramp(ta, 175.6, 0.35, ease_out_back))
    S.append(mk_scene('S22 excavation', 172.7, 182.5, p22, 'walnut', dict(zoom=[(172.7, 1.0), (182.5, 1.3)], y=[(172.7, 0.0), (182.5, 160.0)]), [
        Card(lambda: paper22, 520, 170, 172.8, 1.0, frm=(-600, -200), rot=(-8, -2), tilt=(-30, 0), world=False, paint=paint22),
        Fn(f22), Pop(tag('দক্ষিণের বড় বুরুজ · ভূগর্ভস্থ সুড়ঙ্গ ✓', '#f0cf4f', 42), 1300, 980, 177.4, rot=-2),
        Txt(B('সুড়ঙ্গ একেবারে বানানো গল্প না', 'display', size=60, color='#f3ead8'), 1880, 860, (180.2, 182.0), 'mask_up', anchor=(1, 0.5), out=182.3),
    ]))

    # ============ S23 NO PROOF (182.5–194.5) map again
    S.append(mk_scene('S23 no proof', 182.5, 194.5, mp, 'paper', dict(zoom=[(182.5, 1.0), (194.5, 1.06)]), [
        Fn(mapdraw([(182.5, 1.0), (194.5, 1.0)], 182.0, 182.0, x_at=183.6)),
        Txt(B('জিঞ্জিরা পর্যন্ত? মানুষ হারিয়ে যায়?', 'ink', size=50), 140, 160, (182.7, 187.6), 'mask_up'),
        Txt(B('নির্ভরযোগ্য প্রমাণ', 'ink', size=60), 140, 960, (188.2, 190.0), 'mask_up'),
        Txt(B('নেই', 'accent', size=120), 720, 960, [190.6], 'mask_up'),
        Pop(stamp('লোককথা', 64), 1640, 300, 192.95, rot=-8, kind='stamp'),
    ], trans=Transition('paper', 0.6, {'at': 182.2})))

    # ============ S24 1857 (194.5–216.2) archive panorama
    p24 = photo('dacca_panorama', 0.5, 0.5, 'all', 0.42, fn=mono, w=2900)
    paper24 = C('s24_paper', lambda: tx.aged_paper(900, 380, '#e9dcbf', seed=71, stains=5, torn=3))
    h24a = B('২২ নভেম্বর, ১৮৫৭', 'ink_small', size=36); h24b = B('লালবাগের সিপাহিরা অস্ত্র জমা দিতে অস্বীকার করেন', 'ink', size=48, maxw=800, lh=1.3)
    def paint24(pap, ta):
        h24a.reveal(pap, ta, 60, 70, [202.45], mode='fade_rise'); h24b.reveal(pap, ta, 60, 200, (203.7, 207.6), mode='mask_up'); return pap
    S.append(mk_scene('S24 1857', 194.5, 216.2, p24, 'archive', dict(x=[(194.5, -380.0), (216.2, 380.0)], zoom=[(194.5, 1.0), (216.2, 1.04)]), [
        Txt(B('গল্প না,', 'light', size=58), 140, 780, [197.5], 'fade_rise', out=198.6),
        Txt(B('সত্যি', 'accent', size=120), 140, 900, [197.95], 'mask_up', out=198.6),
        Txt(B('১৮৫৭', 'year', size=220), 520, 380, [198.8, 199.0, 199.2, 199.4], 'blur_in', anchor=(0.5, 0.5), out=208.0),
        Txt(B('সিপাহি বিদ্রোহ', 'display', size=64, color=GOLD_T), 520, 560, (200.2, 201.4), 'mask_up', anchor=(0.5, 0.5), out=208.0),
        Card(lambda: paper24, 1380, 640, 202.3, 0.95, frm=(700, 500), rot=(10, -1.5), tilt=(35, 0), world=False, paint=paint24),
        Txt(B('সংঘর্ষ', 'accent', size=130), 520, 800, [208.2], 'mask_up', out=209.8),
        Txt(B('আমার মনে হয়…', 'light', size=46, color=GOLD_T), 140, 780, [209.9], 'fade_rise'),
        Txt(B('রক্তাক্ত ইতিহাসের কারণেও ভয়ের গল্প এত ছড়িয়েছে', 'light', size=48), 140, 880, (210.8, 215.6), 'fade_rise'),
        Txt(B('ঢাকা, আনুমানিক ১৮৪৭ · খোদাই চিত্র', 'placard', size=22, color='#d9ccb2'), 1880, 1040, [195.0], 'fade_rise', anchor=(1, 0.5)),
    ]))

    # ============ S25 THE NAME (216.2–231.5) ivory, plaque
    p25 = ivory('s25_wall')
    def plaque_mk():
        b = B('কেল্লা আওরঙ্গাবাদ', 'display', size=88, color='#e8c983')
        return b
    pl_b = B('কেল্লা আওরঙ্গাবাদ', 'display', size=88, color='#e8c983')
    plaque = L('plaque', lambda: tx.gold_frame(_plaque_bg(pl_b), border=30, mat=0))
    lb25 = B('লালবাগ কেল্লা', 'display', size=100, color=INK)
    def strike(out, ta, cam, ps):
        if ta < 221.4 or ta > 223.2: return
        u = ramp(ta, 221.4, 0.5, ease_out_cubic); w = lb25.size[0] - 2 * lb25.pad
        x0 = PW / 2 - 96 - w / 2; place(out, Image.new('RGBA', (max(1, int((w + 40) * u)), 12), (200, 55, 45, 255)), x0 - 20, 400, 1, -3, 1, anchor=(0, 0.5))
    S.append(mk_scene('S25 name', 216.2, 231.5, p25, 'ivory', dict(zoom=[(216.2, 1.0), (231.5, 1.06)]), [
        Txt(B('সেই তথ্যটা', 'display', size=80, color=INK), PW / 2 - 96, 400, (216.35, 217.6), 'mask_up', anchor=(0.5, 0.5), out=219.0),
        Txt(lb25, PW / 2 - 96, 400, [219.3, 219.7], 'mask_up', anchor=(0.5, 0.5), out=223.0), Fn(strike),
        Txt(B('শুরুতে এই নাম ছিলই না', 'light', size=50, color='#5a4632'), PW / 2 - 96, 520, (221.2, 222.9), 'fade_rise', anchor=(0.5, 0.5), out=223.0),
        Card(plaque, PW / 2 - 96 - 220, 470, 223.35, 0.9, frm=(0, -700), rot=(-6, 0), tilt=(30, 0), world=False),
        Card(framed('aurangzeb', 300, 380, fy=0.25), 1560, 470, 225.85, 0.8, frm=(600, -300), rot=(10, 1), tilt=(40, 0), world=False),
        Txt(B('সম্রাট আওরঙ্গজেবের নামে', 'label', size=34, color=INK), 1560, 740, [226.3], 'fade_rise', anchor=(0.5, 0.5)),
        Txt(B('পরে এলাকার নাম থেকে: লালবাগ', 'display', size=62, color=INK), PW / 2 - 96, 900, (227.7, 230.6), 'mask_up', anchor=(0.5, 0.5)),
    ], trans=Transition('leak', 0.6, {'at': 215.9})))

    # ============ S26 THREE PEOPLE (231.5–242.0)
    GW26 = 2600; p26 = wall('s26_wall', GW26, [700, 1300, 1900], seed=22)
    S.append(mk_scene('S26 three people', 231.5, 242.0, p26, 'walnut', dict(x=[(231.5, -80.0), (242.0, 80.0)], zoom=[(231.5, 1.06), (242.0, 1.0)]), [
        Txt(B('রহস্যটা আসলে কী?', 'display', size=70, color=GOLD_T), 1300, 220, (231.6, 233.6), 'mask_up', anchor=(0.5, 0.5), world=True, out=234.6),
        Card(framed('azam_horse', 320, 380), 700, 500, 235.25, 0.82, frm=(-600, -300), rot=(-10, -1), tilt=(-40, 0)),
        Txt(B('শুরু করলেন', 'label', size=36, color='#efe4cc'), 700, 760, [236.0], 'fade_rise', anchor=(0.5, 0.5), world=True),
        Card(framed('shaista', 320, 380, fy=0.2), 1300, 500, 237.45, 0.82, frm=(0, -700), rot=(0, 0.5), tilt=(30, 0)),
        Txt(B('চালিয়ে নিলেন', 'label', size=36, color='#efe4cc'), 1300, 760, [238.2], 'fade_rise', anchor=(0.5, 0.5), world=True),
        Card(empty_frame(320, 380), 1900, 500, 239.55, 0.82, frm=(600, -300), rot=(10, 1), tilt=(40, 0)),
        Txt(B('থেমে গেল', 'accent', size=56), 1900, 760, [240.6], 'mask_up', anchor=(0.5, 0.5), world=True),
    ]))

    # ============ S27 VERDICT (242.0–253.9) scattered over the dim fort
    p27 = photo('panorama_fort', 0.5, 0.55, 'all', 0.62)
    w27 = [('সুড়ঙ্গ আছে ✓', 'light', dict(size=58), 520, 260, 242.15, 249.0), ('সব গল্প সত্যি না', 'light', dict(size=58, weight=300), 1300, 380, 243.3, 249.0),
           ('পরী বিবি ছিলেন ✓', 'light', dict(size=58), 560, 520, 245.15, 249.0), ('পূর্ণিমার গল্প: লোককথা', 'light', dict(size=58, weight=300), 1300, 660, 246.4, 249.0),
           ('এই অসম্পূর্ণতাই', 'display', dict(size=80, color=GOLD_T), 700, 800, 249.6, None), ('রহস্যময়', 'accent', dict(size=150, color='#d9432c'), 1300, 930, 251.6, None)]
    S.append(mk_scene('S27 verdict', 242.0, 253.9, p27, 'indigo', dict(zoom=[(242.0, 1.0), (253.9, 1.08)], rot=[(242.0, 0.0), (253.9, 0.8)]),
                      [Txt(B(w, st, **kw), x, y, [ta], 'blur_in', anchor=(0.5, 0.5), dur=0.7, out=o) for w, st, kw, x, y, ta, o in w27]))

    # ============ S28 CTA (253.9–end)
    GW28 = 2600; p28 = wall('s28_wall', GW28, [800, 1800], seed=26)
    nxt = C('s28_next', lambda: tx.aged_paper(620, 260, '#e7d7b5', seed=81, stains=3))
    n28a = B('পরের পর্ব', 'ink_small', size=36); n28b = B('সুন্দরবনের রহস্য', 'ink', size=60)
    def paint28(pap, ta): n28a.reveal(pap, ta, 50, 70, [264.4], mode='fade_rise'); n28b.reveal(pap, ta, 50, 170, (264.9, 266.0), mode='mask_up'); return pap
    S.append(mk_scene('S28 cta', 253.9, TOTAL, p28, 'walnut', dict(x=[(253.9, -80.0), (TOTAL, 120.0)], zoom=[(253.9, 1.0), (TOTAL, 1.05)]), [
        Pop(tag('আপনি কি লালবাগ কেল্লায় গিয়েছেন?', '#f0cf4f', 42), 960, 360, 254.0, rot=-3, world=True),
        Pop(tag('কোন সুড়ঙ্গের গল্প শুনেছেন?', '#efe2bf', 42, seed=8), 1000, 560, 256.2, rot=2, world=True),
        Txt(B('কমেন্টে লিখুন', 'accent', size=96), 700, 760, [258.4], 'mask_up', world=True),
        Txt(B('বাংলাদেশের অজানা ইতিহাস · Amin\'s Hub সাবস্ক্রাইব', 'light', size=44, color=GOLD_T), 1100, 220, (259.5, 263.6), 'fade_rise', world=True),
        Card(lambda: nxt, 1950, 600, 264.3, 1.0, frm=(800, -300), rot=(12, -2), tilt=(45, 0), paint=paint28),
    ]))

    T.run()
    return Timeline(F, S, TOTAL, fade_out=0.8)


def _plaque_bg(b):
    spr = b.sprite(); w, h = spr.width + 80, spr.height + 60
    bg = tx.plaster_wall(w, h, '#2a2018', seed=91, grain=0.08)
    place(bg, spr, w / 2, h / 2); return bg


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
    final = os.path.join(P, 'Lalbagh-Kellar-Rohoshyo.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', os.path.join(WORK, 'audio', 'master.m4a'), '-map', '0:v', '-map', '1:a',
                    '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', final], check=True)
    from cinekit import qc as Q
    print(json.dumps(Q.run(final), indent=1))
