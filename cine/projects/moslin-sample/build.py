"""Moslin er Itihash — 26 s style sample (16:9) for the Cinematic Editorial system.
    python build.py            -> typeset, render video, mix audio, mux, QC
    python build.py --still 2.4 5.6 ...   -> render single frames to work/stills for review
Voice: Audio/Moslin er itihash.mp3, 0.00–25.45 s. Phrase timings from silencedetect (see STORYBOARD.md)."""
import math, os, sys, json, subprocess, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = r"C:\Meftahul Amin\cine"
sys.path.insert(0, ROOT)
from cinekit.core import (LONG, Cam, Scene, Transition, Timeline, Finisher, view, w2s, place, place_card3d, quad_shadow,
                          cached, ramp, keys, word_times, clamp, lerp, smooth, ease_out_cubic, ease_out_expo, ease_in_out_sine,
                          ease_in_out_cubic, ease_out_back, shadow_of, with_alpha)
from cinekit.typo import Typesetter, STYLE
from cinekit import textures as tx

P = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(P, 'work'); CACHE = os.path.join(WORK, 'cache')
F = LONG
TOTAL = 26.05
VOICE_OUT = 25.45

INK = '#2a1f16'; IVORY = '#f3ead8'; VERMILION = '#c8372d'; GOLD_T = '#e2c58f'


def catmull(pts, n=400):
    """Smooth path through points -> (N,2) array + cumulative length param 0..1."""
    P_ = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = map(np.array, (P_[i - 1], P_[i], P_[i + 1], P_[i + 2]))
        for t in np.linspace(0, 1, n // (len(pts) - 1), endpoint=False):
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(np.array(pts[-1], float)); a = np.array(out)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(a, axis=0).T))]
    return a, d / d[-1]

def at(path, u, s):
    i = int(np.searchsorted(u, clamp(s), side='right')) - 1; i = max(0, min(i, len(path) - 2))
    k = (s - u[i]) / max(1e-9, u[i + 1] - u[i]); return path[i] + (path[i + 1] - path[i]) * clamp(k)


def make_timeline():
    T = Typesetter(os.path.join(CACHE, 'type'))
    C = lambda name, fn: cached(os.path.join(CACHE, name + '.png'), fn)

    # ================================================================ S1 HOOK (0.00–3.80)
    # "একটা কাপড়… যেটা আংটির ভেতর দিয়ে চলে যেত!"  — cloth threads through a gold ring in a single spotlight
    s1_plane = C('s1_bg', lambda: tx.light(tx.plaster_wall(2112, 1188, '#2b1e15', seed=2), tx.spotlight(2112, 1188, 1296, -60, spread=0.30, length=1000, strength=1.25), ambient=0.40))
    s1_bokeh = C('s1_bokeh', lambda: tx.bokeh_field(2400, 1400, 34, seed=3))
    s1_weave = C('s1_weave', lambda: tx.muslin(F.w, F.h, seed=8, alpha=1.0, weave=3.0, folds=2))
    ring_b, ring_f, (rcx, rcy) = tx.ring_halves(205, 30, 0.38)
    s1_kw = T.block('আংটির ভেতর দিয়ে', 'display', size=100)
    s1_tag_txt = T.block('প্রচলিত গল্প', 'label', size=38)
    ring_xy = (1200 + 96, 470 + 54)              # world coords on the 2112x1188 plane
    rib_path, rib_u = catmull([(-260, 220), (420, 190), (960, 380), ring_xy, (1600, 640), (1950, 700), (2450, 760)])
    weave_a = np.asarray(s1_weave.getchannel('A'), np.float32) / 255

    def ribbon(canvas, cam, t):
        head = lerp(0.18, 0.97, ease_in_out_sine(t / 3.5))
        sel = rib_u <= head; pts = rib_path[sel]; us = rib_u[sel]
        if len(pts) < 3: return
        scr = np.array([w2s(F, s1_plane.size, cam, x, y)[:2] for x, y in pts])
        z = cam.zoom
        tang = np.gradient(scr, axis=0); nrm = np.stack([-tang[:, 1], tang[:, 0]], 1); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
        ring_u = rib_u[np.argmin(np.hypot(*(rib_path - np.array(ring_xy)).T))]
        width = 190 * z * (1 - 0.8 * np.exp(-((us - ring_u) / 0.06) ** 2)) * np.clip((head - us) / 0.05, 0.25, 1)
        shade = 0.72 + 0.28 * np.sin(us * 26 - t * 2.2)
        col = Image.new('RGB', (F.w, F.h), (0, 0, 0)); al = Image.new('L', (F.w, F.h), 0)
        dc, da = ImageDraw.Draw(col), ImageDraw.Draw(al)
        for i in range(len(scr) - 1):
            a0 = scr[i] + nrm[i] * width[i] / 2; b0 = scr[i] - nrm[i] * width[i] / 2
            a1 = scr[i + 1] + nrm[i + 1] * width[i + 1] / 2; b1 = scr[i + 1] - nrm[i + 1] * width[i + 1] / 2
            q = [tuple(a0), tuple(a1), tuple(b1), tuple(b0)]
            v = shade[i]; dc.polygon(q, fill=(int(min(255, 275 * v)), int(min(255, 255 * v)), int(min(255, 222 * v)))); da.polygon(q, fill=int(80 + 80 * v))
        a = np.asarray(al.filter(ImageFilter.GaussianBlur(1.2)), np.float32) * (0.3 + 0.7 * weave_a)
        rib = col.convert('RGBA'); rib.putalpha(Image.fromarray(a.astype(np.uint8)))
        gl = Image.fromarray((a * 0.35).astype(np.uint8)).resize((F.w // 4, F.h // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4.5)).resize((F.w, F.h), Image.BILINEAR)
        glow = Image.new('RGBA', (F.w, F.h), (255, 236, 200, 0)); glow.putalpha(gl)
        canvas.alpha_composite(glow); canvas.alpha_composite(rib)

    def sparkle(size, k):
        im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = size / 2; L = c * k
        d.ellipse([c - L, c - 2, c + L, c + 2], fill=(255, 240, 200, 230)); d.ellipse([c - 2, c - L * .7, c + 2, c + L * .7], fill=(255, 240, 200, 230))
        return im.filter(ImageFilter.GaussianBlur(1.5))

    def draw_s1(t, ctx):
        cam = Cam(x=keys(t, [(0, -10.0), (3.8, 34.0)]), y=keys(t, [(0, 0.0), (3.8, 14.0)]), zoom=keys(t, [(0, 1.0), (3.8, 1.075)]), rot=keys(t, [(0, 0.0), (3.8, 0.45)]))
        out = view(s1_plane, F, cam, depth=0.55)
        rx, ry, z = w2s(F, s1_plane.size, cam, *ring_xy)
        bob = math.sin(t * 1.3) * 3
        place(out, ring_b, rx, ry + bob, z, 0, 1, anchor=(rcx / ring_b.width, rcy / ring_b.height))
        ribbon(out, cam, t)
        place(out, ring_f, rx, ry + bob, z, 0, 1, anchor=(rcx / ring_f.width, rcy / ring_f.height))
        k = math.sin(math.pi * clamp((t - 0.7) / 0.7))
        if k > 0: place(out, sparkle(150, k), rx - 150 * z, ry - 40 * z + bob, 1, 20 * t, k)
        fg = Cam(x=cam.x, y=cam.y - t * 22, zoom=cam.zoom, rot=cam.rot)
        view(s1_bokeh, F, fg, depth=1.6, out=out)
        s1_kw.reveal(out, t, 150, 790, word_times(1.7, 3.0, ['আংটির', 'ভেতর', 'দিয়ে']), mode='mask_up', dur=0.5)
        if t > 2.95:
            p = ramp(t, 2.95, 0.35, ease_out_back)
            place(out, s1_tag, 150 + s1_tag.width / 2, 915, 0.9 + 0.1 * p, -3 + 1.5 * (1 - p), min(1, (t - 2.95) * 5), shadow=s1_tag_sh)
        return out

    # ================================================================ S2 RUMOUR (3.80–9.35)
    # "শুনেছো, এই কাপড় তৈরি বন্ধ করতে নাকি তাঁতিদের আঙুল কেটে দেওয়া হয়েছিল?" — a hearsay document, stamped
    s2_plane = C('s2_bg', lambda: tx.light(tx.plaster_wall(2112, 1188, '#1b2331', seed=5, grain=0.09), tx.spotlight(2112, 1188, 700, -200, spread=0.6, length=1300, color=(255, 205, 150), strength=0.9), ambient=0.5))
    s2_paper = C('s2_paper', lambda: tx.aged_paper(1240, 660, '#e7d7b5', seed=9, stains=7, torn=4))
    def threads():
        im = Image.new('RGBA', (2600, 1400), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = random.Random(4)
        for x in list(np.arange(0, 380, 13)) + list(np.arange(2250, 2600, 13)):
            d.line([(x + r.uniform(-2, 2), 0), (x + r.uniform(-6, 6), 1400)], fill=(236, 222, 196, r.randint(70, 150)), width=r.choice([2, 3]))
        return im.filter(ImageFilter.GaussianBlur(7))
    s2_threads = C('s2_threads', threads)
    s2_kick = T.block('এই কাপড় তৈরি বন্ধ করতে…', 'ink_small', size=36)
    s2_head = T.block('নাকি তাঁতিদের আঙুল কেটে দেওয়া হয়েছিল?', 'ink', size=76, maxw=1000, lh=1.32)
    s2_stamp_t = T.block('জনশ্রুতি', 'label', size=60, color='#ffffff')
    S2 = 3.80
    def draw_s2(t, ctx):
        cam = Cam(x=keys(t, [(-0.4, -24.0), (5.6, 22.0)]), zoom=keys(t, [(-0.4, 1.0), (5.6, 1.085)]), rot=keys(t, [(-0.4, -0.3), (5.6, 0.3)]))
        out = view(s2_plane, F, cam, depth=0.5)
        pap = s2_paper.copy()
        s2_kick.reveal(pap, t, 110, 120, word_times(5.06 - S2, 6.6 - S2, s2_kick.job['text'].split()), mode='fade_rise', dur=0.5)
        hw = s2_head.job['text'].split()
        ht = word_times(7.15 - S2, 8.7 - S2, hw)
        s2_head.reveal(pap, t, 100, 300, ht, mode='mask_up', dur=0.45)
        if t > 4.25:
            cx, cy, w = s2_head.word_center(2, 100, 300)          # 'আঙুল'
            ring = tx.ink_circle(int(w['w'] + 30), int(w['h'] * 0.95), ramp(t, 4.25, 0.55, ease_in_out_sine), seed=3)
            place(pap, ring, cx, cy + 4)
        if t > 5.12:
            p = ramp(t, 5.12, 0.16, ease_out_expo)
            place(pap, s2_stamp, 960, 540, 1.45 - 0.45 * p, -9, min(1, (t - 5.12) * 9) * 0.92)
        y = lerp(1500, 560, ramp(t, -0.4, 0.95, ease_out_cubic)) - 12 * ramp(t, 0.55, 5.0, smooth)
        sx, sy, z = w2s(F, s2_plane.size, cam, 1056 + 6, y + 54)
        rot = keys(t, [(-0.4, -7.0), (0.55, -2.0), (5.6, -1.0)], ease_out_cubic)
        tilt = keys(t, [(-0.4, 24.0), (0.6, 3.0), (5.6, 0.0)], ease_out_cubic)
        place_card3d(out, pap, sx, sy, z * 0.98, rot, tilt_x=tilt, shadow=(26, 0.6, 14, 24))
        view(s2_threads, F, Cam(x=cam.x - t * 30, y=0, zoom=cam.zoom), depth=1.5, out=out)
        return out

    # ================================================================ S3 TURN (9.35–12.55)
    # "কিন্তু আসল গল্পটা আরও ভয়ংকর।" — scattered words in darkness, one hot keyword
    s3_plane = C('s3_bg', lambda: tx.light(tx.plaster_wall(2112, 1188, '#0d1119', seed=7, grain=0.12), tx.spotlight(2112, 1188, 1056, -500, spread=0.9, length=1500, color=(120, 140, 190), strength=0.5), ambient=0.75))
    S3 = 9.35
    s3_words = [  # text, style, kwargs, (x, y), t_abs
        ('কিন্তু', 'light', dict(size=50), (560, 330), 9.58),
        ('আসল', 'display', dict(size=92), (760, 455), 9.85),
        ('গল্পটা', 'light', dict(size=84, weight=300), (1150, 560), 10.3),
        ('আরও', 'light', dict(size=62), (620, 700), 11.31),
        ('ভয়ংকর', 'accent', dict(size=180, color='#d9432c'), (1210, 770), 11.6),
    ]
    s3_blocks = [(T.block(w, st, **kw), xy, ta - S3) for w, st, kw, xy, ta in s3_words]
    def draw_s3(t, ctx):
        cam = Cam(zoom=keys(t, [(0, 1.0), (3.2, 1.06)]), rot=keys(t, [(0, 0.0), (3.2, -1.0)]))
        out = view(s3_plane, F, cam, depth=0.4)
        for b, (x, y), tt in s3_blocks:
            sx, sy, z = w2s(F, (F.w, F.h), cam, x, y, depth=1.0)
            b.reveal(out, t, sx, sy, [tt], mode='blur_in', dur=0.7, scale=z, anchor=(0.5, 0.5))
        return out

    # ================================================================ S4+S5 GALLERY (12.55–17.55)
    # "একটু পেছনে যাই। মুঘল আমল।" year rewinds 2026→1610 under a picture lamp;
    # camera tracks right along the same wall: "ঢাকার নাম তখন শুধু একটা শহর ছিল না।" — a framed view of the city flies onto the wall
    GW, GH = 4300, 1188; L1, L2 = 1250, 3050
    def gallery():
        wall = tx.plaster_wall(GW, GH, '#4a3423', seed=12)
        tx.upper_panels(wall, 90, 830, panel_w=820, gap=90)
        tx.wainscot(wall, 880, panel_w=520)
        Lm = tx.spotlight(GW, GH, L1, 120, spread=0.40, length=900, strength=1.6, hot=0.9) + tx.spotlight(GW, GH, L2, 120, spread=0.50, length=1000, strength=1.6, hot=0.9)
        wall = tx.light(wall, Lm, ambient=0.36)
        d = ImageDraw.Draw(wall)
        for lx in (L1, L2):  # brass picture lamps
            d.rounded_rectangle([lx - 120, 98, lx + 120, 118], 8, fill=(176, 132, 64)); d.rectangle([lx - 120, 98, lx + 120, 102], fill=(236, 200, 128))
            d.line([(lx, 118), (lx, 150)], fill=(120, 88, 40), width=6); d.ellipse([lx - 12, 146, lx + 12, 166], fill=(120, 88, 40))
            d.rounded_rectangle([lx - 110, 114, lx + 110, 122], 4, fill=(255, 236, 190))
        return wall
    g_plane = C('g_wall', gallery)
    city = C('g_city', lambda: tx.gold_frame(tx.engraving_city(760, 480, seed=11), border=42, mat=34, mat_color='#efe6d2'))
    digits = [T.block(d, 'year', size=230) for d in '০১২৩৪৫৬৭৮৯']
    g_mughal = T.block('মুঘল আমল', 'display', size=82, color=GOLD_T)
    g_tag_t = T.block('শুধু শহর নয়', 'label', size=36)
    g_pl1 = T.block('ঢাকা · জাহাঙ্গীরনগর', 'label', size=30, color='#efe4cc')
    g_pl2 = T.block('মুঘল বাংলার রাজধানী, ১৬১০', 'placard', size=23, color='#d9ccb2')
    G = 12.55

    def odometer(canvas, v, cx, cy, z):
        dsp = [digits[i].sprite() for i in range(10)]
        pad = digits[0].pad
        cw = int(max(s.width - 2 * pad for s in dsp) * 1.06); ch = int(dsp[0].height - 1.2 * pad)
        n = 4; x0 = cx - n * cw * z / 2
        for k in range(n):                       # k=0 thousands
            p = 10 ** (n - 1 - k); q = v / p
            d = int(math.floor(q)) % 10
            frac = (v % p - (p - 1)) if p > 1 else (v % 1)
            frac = clamp(frac)
            cell = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
            for dd, off in ((d, -frac), ((d + 1) % 10, 1 - frac)):
                place(cell, dsp[dd], cw / 2, ch / 2 + off * ch)
            place(canvas, cell, x0 + (k + 0.5) * cw * z, cy, z)
        return n * cw * z

    def draw_g(t, ctx):
        ta = t + G
        cx = keys(ta, [(12.3, L1 - GW / 2 - 40.0), (14.82, L1 - GW / 2 + 30.0), (15.5, L2 - GW / 2 + 60.0), (17.8, L2 - GW / 2 + 90.0)], ease_in_out_cubic)
        zoom = keys(ta, [(12.3, 1.0), (14.8, 1.05), (15.5, 1.0), (17.8, 1.045)])
        cam = Cam(x=cx, y=keys(ta, [(12.3, 0.0), (17.8, -10.0)]), zoom=zoom)
        out = view(g_plane, F, cam)
        # --- year rewinds
        sx, sy, z = w2s(F, g_plane.size, cam, L1, 470)
        if -1500 < sx < F.w + 1500:
            v = keys(ta, [(12.85, 2026.0), (13.95, 1610.0)], ease_in_out_cubic)
            wtot = odometer(out, v, sx, sy, z)
            u = ramp(ta, 13.95, 0.35, ease_out_expo)
            if u > 0:
                bar = Image.new('RGBA', (max(1, int(wtot * u)), int(10 * z)), (200, 55, 45, 255))
                place(out, bar, sx - wtot / 2, sy + 118 * z, 1, 0, 1, anchor=(0, 0.5))
            g_mughal.reveal(out, ta, sx, sy + 215 * z, word_times(14.06, 14.6, ['মুঘল', 'আমল']), mode='mask_up', dur=0.5, scale=z, anchor=(0.5, 0.5))
        # --- framed city flies onto the wall
        if ta > 15.0:
            p = ramp(ta, 15.0, 0.75, ease_out_expo)
            fx, fy, z2 = w2s(F, g_plane.size, cam, L2 + (1 - p) * 900, 500 - (1 - p) * 520)
            place_card3d(out, city, fx, fy, z2 * (0.78 + 0.08 * (1 - p)), rot=lerp(16, -1.2, p), tilt_y=lerp(55, 0, p), tilt_x=lerp(-10, 0, p),
                         shadow=(24, 0.62, 16 * z2, 26 * z2))
            if ta > 16.25:
                q = ramp(ta, 16.25, 0.35, ease_out_back)
                tx_, ty_, _ = w2s(F, g_plane.size, cam, L2 - 300, 770)
                place(out, g_tag, tx_, ty_, z2 * (0.92 + 0.08 * q), -4 + 2 * (1 - q), min(1, (ta - 16.25) * 6), shadow=g_tag_sh)
            if ta > 15.85:
                px_, py_, _ = w2s(F, g_plane.size, cam, L2 + 455, 735)
                g_pl1.reveal(out, ta, px_, py_, [15.85], mode='fade_rise', dur=0.6, scale=z2, anchor=(0, 0.5))
                g_pl2.reveal(out, ta, px_, py_ + 44 * z2, [16.05], mode='fade_rise', dur=0.6, scale=z2, anchor=(0, 0.5))
        return out

    # ================================================================ S6 MAP (17.55–20.95)
    # "এই শহরের তৈরি মসলিন যেত ইউরোপের রাজপ্রাসাদে।" — a voyage line drawn across an old chart, camera rides the ship
    MW, MH = 2700, 1500
    def chart():
        m = tx.aged_paper(MW, MH, '#ead9b8', seed=21, stains=10, edge=0.45)
        d = ImageDraw.Draw(m, 'RGBA')
        for x in range(0, MW, 150): d.line([(x, 0), (x, MH)], fill=(110, 80, 45, 34), width=1)
        for y in range(0, MH, 150): d.line([(0, y), (MW, y)], fill=(110, 80, 45, 34), width=1)
        d.rectangle([40, 40, MW - 40, MH - 40], outline=(90, 62, 36, 120), width=3); d.rectangle([54, 54, MW - 54, MH - 54], outline=(90, 62, 36, 70), width=1)
        cr = tx.compass_rose(130); m.alpha_composite(cr, (300 - cr.width // 2, MH - 330 - cr.height // 2))
        return m
    m_plane = C('m_chart', chart)
    DHAKA, EUROPE = (2230, 860), (600, 400)
    route, route_u = catmull([DHAKA, (2020, 1120), (1600, 1260), (1080, 1210), (760, 930), (640, 650), EUROPE], 900)
    ship = tx.ship_glyph(84).transpose(Image.FLIP_LEFT_RIGHT)
    m_dhaka = T.block('ঢাকা', 'label', size=44, color=INK)
    m_eu = T.block('ইউরোপের রাজপ্রাসাদ', 'label', size=40, color=INK)
    M = 17.55

    def pin(canvas, x, y, z, k):
        if k <= 0: return
        s = Image.new('RGBA', (60, 84), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
        d.ellipse([8, 4, 52, 48], fill=(186, 48, 36)); d.polygon([(14, 38), (46, 38), (30, 80)], fill=(186, 48, 36)); d.ellipse([22, 18, 38, 34], fill=(240, 228, 205))
        place(canvas, s, x, y, z * (0.6 + 0.4 * k), 0, min(1, k * 2), anchor=(0.5, 0.95))

    def draw_m(t, ctx):
        ta = t + M
        head = keys(ta, [(17.9, 0.0), (20.25, 1.0)], ease_in_out_sine)
        hp = at(route, route_u, head)
        follow = np.array(hp) - np.array([MW / 2, MH / 2])
        wide = np.array([(DHAKA[0] + EUROPE[0]) / 2 - MW / 2 + 30, 820 - MH / 2])
        k = ramp(ta, 20.05, 0.9, ease_in_out_cubic)
        c = follow * (1 - k) + wide * k
        start = np.array(DHAKA) - np.array([MW / 2, MH / 2])
        k0 = ramp(ta, 17.3, 0.75, ease_in_out_sine)
        c = start * (1 - k0) + c * k0
        zm = lerp(1.3, 0.93, k)
        hx = MW / 2 - F.w / zm / 2 * 1.04; hy = MH / 2 - F.h / zm / 2 * 1.05      # keep the view on the paper
        cam = Cam(x=float(np.clip(c[0], -hx, hx)), y=float(np.clip(c[1], -hy, hy)), zoom=zm, rot=lerp(-1.2, 0.0, k))
        out = view(m_plane, F, cam)
        # dotted route up to head
        n_on = int(np.searchsorted(route_u, head))
        d = ImageDraw.Draw(out, 'RGBA')
        dist = 0; last = None
        for i in range(0, n_on):
            x, y, z = w2s(F, m_plane.size, cam, *route[i])
            if last is None or math.hypot(x - last[0], y - last[1]) > 17 * z:
                r = 4.2 * z; d.ellipse([x - r, y - r, x + r, y + r], fill=(150, 40, 30, 225)); last = (x, y)
        x, y, z = w2s(F, m_plane.size, cam, *DHAKA)
        pin(out, x, y, z, ramp(ta, 17.75, 0.35, ease_out_back))
        m_dhaka.reveal(out, ta, x + 40 * z, y - 30 * z, [17.95], mode='fade_rise', dur=0.5, scale=z, anchor=(0, 0.5))
        if 0.001 < head < 0.999:
            sx, sy, z = w2s(F, m_plane.size, cam, *hp)
            nx = at(route, route_u, min(1, head + 0.01)); ang = math.degrees(math.atan2(nx[1] - hp[1], nx[0] - hp[0]))
            place(out, ship, sx, sy - 10 * z, z * 0.9, (ang + 180) * 0.12 + math.sin(ta * 5) * 2, 1, anchor=(0.5, 0.85))
        x, y, z = w2s(F, m_plane.size, cam, *EUROPE)
        pin(out, x, y, z, ramp(ta, 20.2, 0.35, ease_out_back))
        m_eu.reveal(out, ta, x + 40 * z, y - 30 * z, [20.3, 20.5], mode='mask_up', dur=0.5, scale=z, anchor=(0, 0.5))
        return out

    # ================================================================ S7 LUXURY (20.95–26.05)
    # "রানি, সম্রাট, অভিজাতদের কাছে এই কাপড় ছিল বিলাসিতার প্রতীক।" — bright gallery, three textile frames, a title
    LW, LH = 2200, 1240
    l_plane = C('l_wall', lambda: tx.light(tx.plaster_wall(LW, LH, '#e9e1d2', seed=31, grain=0.04, streak=0.0), tx.spotlight(LW, LH, LW / 2, -400, spread=1.0, length=1700, color=(255, 236, 205), strength=0.32, hot=0.0), ambient=0.9))
    def swatch(seed, motif):
        back = tx.plaster_wall(300, 380, ('#7a2a22', '#26355f', '#5c3a1c')[seed % 3], seed=seed, grain=0.15)
        cloth = tx.muslin(300, 380, seed=seed, tone=(250, 240, 218), alpha=0.62, folds=3, motif=motif)
        back.alpha_composite(cloth); return tx.gold_frame(back, border=22, mat=30, mat_color='#f1eadb', style='walnut')
    frames = [C(f'l_sw{i}', lambda i=i: swatch(40 + i, i != 1)) for i in range(3)]
    l_lab = [T.block(w, 'label', size=34, color=INK) for w in ('রানি', 'সম্রাট', 'অভিজাত')]
    l_t1 = T.block('বিলাসিতার', 'display', size=96, color='#b3302a')
    l_t2 = T.block('প্রতীক', 'display', size=96, color=INK)
    L = 20.95
    fr_pos = [(LW / 2 - 430, 560), (LW / 2, 560), (LW / 2 + 430, 560)]
    fr_from = [(-700, -400), (0, 900), (900, -200)]
    fr_t = [21.2, 21.68, 22.25]

    def draw_l(t, ctx):
        ta = t + L
        push = ramp(ta, 23.55, 2.4, ease_in_out_sine)
        cam = Cam(x=0, y=keys(ta, [(20.7, -20.0), (26.1, 25.0)]), zoom=1.0 + 0.1 * push)
        out = view(l_plane, F, cam)
        for i in range(3):
            if ta < fr_t[i]: continue
            p = ramp(ta, fr_t[i], 0.7, ease_out_expo)
            spread = (i - 1) * 40 * push
            wx = fr_pos[i][0] + fr_from[i][0] * (1 - p) + spread; wy = fr_pos[i][1] + fr_from[i][1] * (1 - p)
            sx, sy, z = w2s(F, l_plane.size, cam, wx, wy)
            place_card3d(out, frames[i], sx, sy, z * 0.86, rot=lerp((-12, 6, 14)[i], (-0.8, 0.4, 1.0)[i], p), tilt_y=lerp((-40, 0, 45)[i], 0, p), tilt_x=lerp(0, 0, p),
                         shadow=(20, 0.35, 10 * z, 20 * z), alpha=min(1, p * 3))
            lx, ly, _ = w2s(F, l_plane.size, cam, fr_pos[i][0] + spread, fr_pos[i][1] + 265)
            l_lab[i].reveal(out, ta, lx, ly, [fr_t[i] + 0.15], mode='fade_rise', dur=0.5, scale=z, anchor=(0.5, 0.5), out_t=23.9, out_dur=0.5)
        w1, w2 = (l_t1.size[0] - 2 * l_t1.pad), (l_t2.size[0] - 2 * l_t2.pad)
        gap = 26; x0 = F.w / 2 - (w1 + w2 + gap) / 2
        l_t1.reveal(out, ta, x0, 905, [24.2], mode='mask_up', dur=0.55)
        l_t2.reveal(out, ta, x0 + w1 + gap, 905, [24.7], mode='mask_up', dur=0.55)
        return out

    # ---- tags/stamps need typeset sprites -> build after T.run()
    T.run()
    s1_tag = tx.torn_label(s1_tag_txt.sprite(), '#efe2bf', seed=6)
    s1_tag_sh = (*shadow_of(s1_tag, 10, 0.5), 4, 8)
    s2_stamp = tx.rubber_stamp(s2_stamp_t.sprite(), seed=2)
    g_tag = tx.torn_label(g_tag_t.sprite(), '#f0cf4f', seed=8)
    g_tag_sh = (*shadow_of(g_tag, 10, 0.55), 5, 9)
    globals().update(s1_tag=s1_tag, s1_tag_sh=s1_tag_sh, s2_stamp=s2_stamp, g_tag=g_tag, g_tag_sh=g_tag_sh)

    scenes = [
        Scene('S1 hook', 0.0, 3.80, draw_s1, 'walnut'),
        Scene('S2 rumour', 3.80, 9.35, draw_s2, 'indigo', Transition('fabric', 0.62, {'at': 3.42})),
        Scene('S3 turn', 9.35, 12.55, draw_s3, 'indigo'),
        Scene('S4-5 gallery', 12.55, 17.55, draw_g, 'walnut', Transition('black', 0.6, {'at': 12.3})),
        Scene('S6 map', 17.55, 20.95, draw_m, 'paper', Transition('paper', 0.6, {'at': 17.3})),
        Scene('S7 luxury', 20.95, TOTAL, draw_l, 'ivory', Transition('leak', 0.55, {'at': 20.7})),
    ]
    return Timeline(F, scenes, TOTAL, fade_out=0.6)


if __name__ == '__main__':
    os.makedirs(WORK, exist_ok=True)
    if '--still' in sys.argv:
        tl = make_timeline(); os.makedirs(os.path.join(WORK, 'stills'), exist_ok=True)
        for s in sys.argv[sys.argv.index('--still') + 1:]:
            n = int(round(float(s) * F.fps)); p = os.path.join(WORK, 'stills', f's{float(s):05.2f}.jpg')
            tl.frame(n).save(p, quality=92); print(p)
        sys.exit()
    from cinekit.core import render, patch
    make_timeline()
    if '--patch' in sys.argv:                              # python build.py --patch 12.2 13.0  (then audio/mux/QC)
        i = sys.argv.index('--patch'); patch(os.path.abspath(__file__), os.path.join(WORK, 'video.mp4'), F, float(sys.argv[i + 1]), float(sys.argv[i + 2]))
        sys.argv.append('--audio-only')                                        # typesets + caches statics once in the parent
    silent = os.path.join(WORK, 'video.mp4')
    if '--audio-only' not in sys.argv:
        render(os.path.abspath(__file__), silent, F, TOTAL)
    from cinekit.audio import mix
    qc = mix(os.path.join(P, 'sound_plan.json')); print(json.dumps(qc, ensure_ascii=False))
    final = os.path.join(P, 'moslin-cinematic-sample.mp4')
    # delivery encode: YouTube-friendly 1080p30 (grain is costly to encode, so cap the rate; CRF 18 keeps it clean)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', os.path.join(WORK, 'audio', 'master.m4a'), '-map', '0:v', '-map', '1:a',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '16M', '-bufsize', '32M', '-pix_fmt', 'yuv420p',
                    '-profile:v', 'high', '-g', '15', '-bf', '2', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', final], check=True)
    from cinekit import qc as Q
    print(json.dumps(Q.run(final), indent=1))
