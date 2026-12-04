"""cinekit.textures — procedural, copyright-free building blocks for mixed-media editorial scenes.
Everything here is generated from noise + geometry, so it is original and licence-free.
Real archival images (licensed / public domain) plug into the same functions (frame(), paper cards)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops


def _u8(a): return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))

def noise(w, h, scale=64, octaves=4, seed=0, persistence=0.5):
    """Fractal value noise in 0..1 (float32 HxW)."""
    rng = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        s = max(1, int(scale / 2 ** o))
        g = rng.random((h // s + 2, w // s + 2)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize(((w // s + 2) * s, (h // s + 2) * s), Image.BICUBIC)
        out += amp * np.asarray(im, np.float32)[:h, :w] / 255; tot += amp; amp *= persistence
    return out / tot

def solid(w, h, rgb, a=255): return Image.new('RGBA', (w, h), tuple(rgb) + (a,))

def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ---------------------------------------------------------------- surfaces
def plaster_wall(w, h, base='#3a2a1e', seed=1, grain=0.07, streak=0.03):
    """Painted plaster / gallery wall with soft mottling and faint vertical streaks."""
    b = np.array(hexrgb(base), np.float32) / 255
    n = noise(w, h, 180, 5, seed) - 0.5
    fine = noise(w, h, 6, 2, seed + 9) - 0.5
    st = (noise(w // 8 + 1, 1, 3, 2, seed + 3)[0] - 0.5)
    st = np.repeat(st, 8)[:w][None, :]
    k = 1 + n * grain * 2 + fine * grain * 0.6 + st * streak * 2
    return _u8(b[None, None, :] * k[..., None]).convert('RGBA')

def wainscot(img, rail_y, panel_w=420, color_hi=(255, 225, 180), color_lo=(0, 0, 0), seed=0):
    """Draws a chair rail + raised panels below it (the classic museum corridor wall)."""
    w, h = img.size; d = ImageDraw.Draw(img, 'RGBA')
    def line(y, hi=40, lo=70, th=3):
        d.rectangle([0, y, w, y + th], fill=color_lo + (lo,)); d.rectangle([0, y + th, w, y + th + 2], fill=color_hi + (hi,))
    line(rail_y - 14, 30, 90, 4); line(rail_y, 45, 60, 3)
    top, bot = rail_y + 50, h - 70
    x = 40
    while x < w:
        x1 = min(w - 40, x + panel_w)
        d.rectangle([x, top, x1, bot], outline=color_lo + (80,), width=4)
        d.rectangle([x + 5, top + 5, x1 + 5, bot + 5], outline=color_hi + (26,), width=2)
        x = x1 + 60
    # skirting board
    d.rectangle([0, h - 40, w, h], fill=(0, 0, 0, 90)); d.rectangle([0, h - 42, w, h - 40], fill=color_hi + (35,))
    return img

def upper_panels(img, y0, y1, panel_w=900, gap=80, color_hi=(255, 225, 180)):
    d = ImageDraw.Draw(img, 'RGBA'); w = img.size[0]; x = 60
    while x < w:
        x1 = min(w - 60, x + panel_w)
        d.rectangle([x, y0, x1, y1], outline=(0, 0, 0, 70), width=5)
        d.rectangle([x + 6, y0 + 6, x1 + 6, y1 + 6], outline=color_hi + (22,), width=2)
        x = x1 + gap
    return img

def spotlight(w, h, cx, top, spread=0.45, length=None, color=(255, 214, 160), strength=1.0, hot=0.6):
    """Additive cone of light from a picture lamp at (cx, top). Returns float32 HxWx3 light map (0..~1.5)."""
    length = length or h * 0.9
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dy = np.maximum(yy - top, 0.0) + 1; dx = xx - cx
    ang = np.abs(np.arctan2(dx, dy))
    cone = np.exp(-(ang / spread) ** 2 * 2.2)
    fall = np.exp(-(dy / length) ** 2 * 1.3) * (dy > 1)
    hotspot = np.exp(-((dx / (w * 0.06)) ** 2 + ((yy - top - 30) / (h * 0.05)) ** 2)) * hot
    L = cone * fall * strength + hotspot
    return L[..., None] * (np.array(color, np.float32) / 255)[None, None, :]

def light(img, L, ambient=0.35):
    """Lights an RGBA image: out = img * (ambient + L) (multiplicative lighting, keeps texture)."""
    a = np.asarray(img, np.float32) / 255
    rgb = a[..., :3] * (ambient + L * 1.35)
    out = np.concatenate([np.clip(rgb, 0, 1), a[..., 3:]], 2)
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')

def aged_paper(w, h, tone='#e8dcc0', seed=3, stains=6, edge=0.35, fibres=260, torn=False):
    """Aged paper card with fibres, foxing stains and darkened edges. Optionally torn/deckled edges."""
    rng = random.Random(seed)
    b = np.array(hexrgb(tone), np.float32) / 255
    n = noise(w, h, 120, 5, seed) - 0.5; f = noise(w, h, 3, 1, seed + 1) - 0.5
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ed = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) / (min(w, h) * 0.18)
    ed = 1 - np.clip(ed, 0, 1) ** 0.6
    k = 1 + n * 0.10 + f * 0.05 - ed * edge * 0.35
    rgb = b[None, None, :] * k[..., None]
    rgb[..., 2] -= ed * edge * 0.08
    img = _u8(rgb).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    for _ in range(fibres):
        x, y = rng.uniform(0, w), rng.uniform(0, h); L = rng.uniform(6, 30); a = rng.uniform(0, math.pi)
        d.line([x, y, x + L * math.cos(a), y + L * math.sin(a)], fill=(110, 85, 55, rng.randint(12, 30)), width=1)
    st = Image.new('L', (w, h), 0); sd = ImageDraw.Draw(st)
    for _ in range(stains):
        x, y, r = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(15, min(w, h) * 0.12)
        sd.ellipse([x - r, y - r, x + r, y + r * rng.uniform(0.6, 1.2)], fill=rng.randint(20, 45))
    st = st.filter(ImageFilter.GaussianBlur(14))
    brown = Image.new('RGBA', (w, h), (120, 80, 35, 0)); brown.putalpha(st)
    img.alpha_composite(brown)
    if torn: img.putalpha(torn_mask(w, h, seed, amp=torn if isinstance(torn, (int, float)) and torn > 1 else 7))
    return img

def torn_mask(w, h, seed=0, amp=7, step=5):
    """Irregular torn-paper alpha mask."""
    rng = random.Random(seed); pts = []
    def edge(p0, p1, n):
        for i in range(n + 1):
            t = i / n; x = p0[0] + (p1[0] - p0[0]) * t; y = p0[1] + (p1[1] - p0[1]) * t
            nx, ny = -(p1[1] - p0[1]), (p1[0] - p0[0]); L = math.hypot(nx, ny) or 1
            o = rng.uniform(0, amp) * (1 if rng.random() > 0.15 else 1.8)
            pts.append((x + nx / L * o, y + ny / L * o))
    edge((amp, amp), (w - amp, amp), max(2, w // step)); edge((w - amp, amp), (w - amp, h - amp), max(2, h // step))
    edge((w - amp, h - amp), (amp, h - amp), max(2, w // step)); edge((amp, h - amp), (amp, amp), max(2, h // step))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return m.filter(ImageFilter.GaussianBlur(0.7))

def torn_label(text_sprite, paper='#f1d35a', padx=28, pady=10, seed=5, ink_mult=True):
    """Torn paper tag behind a text sprite (like a museum sticker / name tag)."""
    w, h = text_sprite.width + 2 * padx, text_sprite.height + 2 * pady
    tag = aged_paper(w, h, paper, seed=seed, stains=2, edge=0.25, fibres=40)
    tag.putalpha(torn_mask(w, h, seed, amp=6, step=4))
    tag.alpha_composite(text_sprite, (padx, pady))
    a = np.asarray(tag.getchannel('A'))
    return tag

def gold_frame(inner, border=46, lip=10, mat=0, mat_color='#efe7d6', seed=2, style='gold'):
    """Museum picture frame around an RGBA/RGB image: bevelled gold (or 'walnut'/'black') moulding,
    optional mat board, inner shadow lip."""
    inner = inner.convert('RGBA')
    iw, ih = inner.size; W = iw + 2 * (border + mat); H = ih + 2 * (border + mat)
    pal = {'gold': [(92, 64, 26), (196, 150, 70), (240, 205, 130), (150, 108, 45), (70, 48, 20)],
           'walnut': [(30, 18, 10), (92, 60, 36), (130, 90, 56), (70, 44, 26), (26, 16, 9)],
           'black': [(10, 10, 10), (48, 46, 44), (80, 78, 74), (34, 33, 32), (8, 8, 8)]}[style]
    fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(fr)
    steps = border
    for i in range(steps):
        t = i / max(1, steps - 1)
        # profile: dark outer edge -> bright crest -> mid -> dark inner lip
        stops = [0, 0.25, 0.45, 0.75, 1.0]
        for k in range(4):
            if stops[k] <= t <= stops[k + 1]:
                u = (t - stops[k]) / (stops[k + 1] - stops[k]); c = tuple(int(pal[k][j] + (pal[k + 1][j] - pal[k][j]) * u) for j in range(3)); break
        d.rectangle([i, i, W - 1 - i, H - 1 - i], outline=c + (255,))
    # directional light: top/left brighter, bottom/right darker
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    shade = 1 + 0.18 * (1 - xx / W - yy / H)
    nz = 1 + (noise(W, H, 4, 2, seed) - 0.5) * 0.18
    a = np.asarray(fr, np.float32); a[..., :3] *= (shade * nz)[..., None]
    fr = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    if mat:
        m = aged_paper(iw + 2 * mat, ih + 2 * mat, mat_color, seed=seed, stains=1, edge=0.1, fibres=30)
        fr.alpha_composite(m, (border, border))
    fr.alpha_composite(inner, (border + mat, border + mat))
    # inner shadow cast by the moulding onto the picture
    sh = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(sh)
    sd.rectangle([0, 0, W, H], fill=170); sd.rectangle([border + lip * 0.3, border + lip * 0.3, W - border, H - border], fill=0)
    sh = sh.filter(ImageFilter.GaussianBlur(lip))
    inner_box = Image.new('L', (W, H), 0); ImageDraw.Draw(inner_box).rectangle([border, border, W - border - 1, H - border - 1], fill=255)
    sh = ImageChops.multiply(sh, inner_box)
    dark = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dark.putalpha(sh.point(lambda v: int(v * 0.65)))
    fr.alpha_composite(dark)
    return fr


# ---------------------------------------------------------------- cloth / objects
def muslin(w, h, seed=4, tone=(244, 236, 218), alpha=0.55, weave=3.2, folds=3, motif=False):
    """Sheer muslin: fine plain weave + soft fold shading + translucent alpha. motif=True adds a
    jamdani-style woven figure (small geometric flowers in a diagonal lattice)."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rng = np.random.default_rng(seed)
    warp = 0.5 + 0.5 * np.sin(xx * 2 * np.pi / weave + (noise(w, h, 40, 2, seed) - 0.5) * 3)
    weft = 0.5 + 0.5 * np.sin(yy * 2 * np.pi / weave + (noise(w, h, 40, 2, seed + 1) - 0.5) * 3)
    thread = 0.55 + 0.45 * np.maximum(warp, weft)
    slub = 1 + (noise(w, h, 7, 2, seed + 2) - 0.5) * 0.35          # uneven hand-spun thread
    fold = np.zeros_like(xx)
    for k in range(folds):
        ang = rng.uniform(-0.5, 0.5); fr = rng.uniform(1.2, 3.0); ph = rng.uniform(0, 6.28)
        fold += np.sin((xx * math.cos(ang) + yy * math.sin(ang)) / w * fr * 2 * np.pi + ph)
    fold = fold / folds
    shade = 0.82 + 0.18 * fold
    a = alpha * thread * slub * (0.8 + 0.25 * (0.5 + 0.5 * fold))
    if motif:
        m = np.zeros_like(xx); cell = 58.0
        u = ((xx + yy) / cell) % 1 - 0.5; v = ((xx - yy) / cell) % 1 - 0.5
        r = np.sqrt(u * u + v * v); th = np.arctan2(v, u)
        petal = (r < 0.17 + 0.07 * np.cos(4 * th)) & (r > 0.05)
        m = petal.astype(np.float32)
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255
        a = a + m * 0.35; shade = shade + m * 0.08
    rgb = np.array(tone, np.float32)[None, None, :] / 255 * shade[..., None]
    out = np.concatenate([np.clip(rgb, 0, 1), np.clip(a, 0, 1)[..., None]], 2)
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')

def ring_halves(r=150, thick=26, tilt=0.36, seed=0):
    """Gold ring seen at an angle, split into back half and front half sprites (for 'passing through').
    Returns (back, front, (cx, cy) centre within sprite)."""
    W = int(2 * r + 2 * thick + 20); H = int(2 * r * tilt + 2 * thick + 20)
    cx, cy = W / 2, H / 2
    ss = 3
    big = Image.new('RGBA', (W * ss, H * ss), (0, 0, 0, 0))
    yy, xx = np.mgrid[0:H * ss, 0:W * ss].astype(np.float32) / ss
    # torus cross-section: points where ellipse distance ~ 1
    ex = (xx - cx) / r; ey = (yy - cy) / (r * tilt)
    rr = np.sqrt(ex ** 2 + ey ** 2)
    band = np.abs(rr - 1) * r
    t = thick / 2
    inside = band < t
    prof = np.sqrt(np.clip(1 - (band / t) ** 2, 0, 1))                 # round wire profile
    ang = np.arctan2(ey, ex)
    side = (rr - 1) * r / t                                            # -1 inner .. +1 outer
    lightv = 0.45 + 0.55 * prof * (0.6 - 0.4 * np.sin(ang)) + 0.25 * np.clip(-side, 0, 1) * (np.sin(ang) > 0)
    spec = np.exp(-((side + 0.25) ** 2) / 0.05) * np.clip(-np.sin(ang + 0.6), 0, 1) * 0.9
    gold = np.array([212, 160, 72], np.float32) / 255
    rgb = gold[None, None, :] * lightv[..., None] + spec[..., None] * np.array([1, 0.92, 0.75])[None, None, :]
    a = inside.astype(np.float32) * np.clip(prof * 3, 0, 1)
    arr = np.concatenate([np.clip(rgb, 0, 1), a[..., None]], 2)
    full = Image.fromarray((arr * 255).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)
    back = full.copy(); front = full.copy()
    mb = Image.new('L', (W, H), 0); ImageDraw.Draw(mb).rectangle([0, 0, W, cy], fill=255)
    back.putalpha(ImageChops.multiply(back.getchannel('A'), mb))
    front.putalpha(ImageChops.multiply(front.getchannel('A'), ImageChops.invert(mb)))
    return back, front, (cx, cy)

def bokeh_field(w, h, n=40, seed=0, color=(255, 220, 170), rmin=4, rmax=22):
    """Soft out-of-focus dust motes for a foreground parallax plane."""
    rng = random.Random(seed); img = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for _ in range(n):
        x, y, r = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(rmin, rmax)
        d.ellipse([x - r, y - r, x + r, y + r], fill=color + (rng.randint(18, 60),))
    return img.filter(ImageFilter.GaussianBlur(5))

def dust(w, h, seed, n=7):
    """Sparse film dust/hair for a single frame (use a different seed per frame, low density)."""
    rng = random.Random(seed); img = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for _ in range(n):
        x, y = rng.uniform(0, w), rng.uniform(0, h); c = (20, 15, 10, rng.randint(40, 110)) if rng.random() < .6 else (255, 245, 225, rng.randint(30, 80))
        if rng.random() < .75:
            r = rng.uniform(0.8, 2.2); d.ellipse([x - r, y - r, x + r, y + r], fill=c)
        else:
            pts = [(x, y)]
            for _ in range(5): x += rng.uniform(-9, 9); y += rng.uniform(-9, 9); pts.append((x, y))
            d.line(pts, fill=c, width=1)
    return img

def ink_circle(w, h, progress, color=(178, 38, 30), width=6, seed=0):
    """Hand-drawn ink ellipse that draws itself (progress 0..1), slightly overshooting like a pen."""
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    if progress <= 0: return img
    rng = random.Random(seed); d = ImageDraw.Draw(img)
    cx, cy, rx, ry = w / 2, h / 2, w / 2 - width * 2, h / 2 - width * 2
    n = 120; end = int(n * 1.12 * progress); pts = []
    for i in range(end):
        a = -2.4 + i / n * 2 * math.pi; wob = 1 + 0.03 * math.sin(i * 0.21 + seed) + i / n * 0.05
        pts.append((cx + rx * wob * math.cos(a), cy + ry * wob * math.sin(a)))
    if len(pts) > 1:
        for k in range(len(pts) - 1):
            wd = max(1, int(width * (0.6 + 0.4 * math.sin(k / len(pts) * math.pi))))
            d.line([pts[k], pts[k + 1]], fill=color + (235,), width=wd)
    return img.filter(ImageFilter.GaussianBlur(0.6))

def rubber_stamp(text_sprite, color=(176, 36, 30), pad=22, seed=1):
    """Ink rubber stamp: double border + text, with patchy ink (text_sprite should be white-ish)."""
    w, h = text_sprite.width + 2 * pad, text_sprite.height + 2 * pad
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([3, 3, w - 4, h - 4], 10, outline=color + (255,), width=6)
    d.rounded_rectangle([13, 13, w - 14, h - 14], 6, outline=color + (255,), width=2)
    t = Image.new('RGBA', text_sprite.size, color + (0,)); t.putalpha(text_sprite.getchannel('A'))
    img.alpha_composite(t, (pad, pad))
    patch = noise(w, h, 9, 3, seed)
    a = np.asarray(img.getchannel('A'), np.float32) * np.clip(0.35 + patch * 1.1, 0, 1) * 0.9
    img.putalpha(Image.fromarray(a.astype(np.uint8)))
    return img

def compass_rose(r=120, color=(90, 62, 36)):
    S = int(r * 2.4); img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(img); c = S / 2
    d.ellipse([c - r, c - r, c + r, c + r], outline=color + (150,), width=2)
    d.ellipse([c - r * 0.82, c - r * 0.82, c + r * 0.82, c + r * 0.82], outline=color + (90,), width=1)
    for k in range(16):
        a = k * math.pi / 8; L = r * (1.0 if k % 4 == 0 else 0.62 if k % 2 == 0 else 0.4); wd = r * (0.12 if k % 4 == 0 else 0.08)
        tip = (c + L * math.sin(a), c - L * math.cos(a)); l = (c + wd * math.sin(a - math.pi / 2), c - wd * math.cos(a - math.pi / 2)); rr = (c + wd * math.sin(a + math.pi / 2), c - wd * math.cos(a + math.pi / 2))
        d.polygon([tip, l, (c, c)], fill=color + (200,)); d.polygon([tip, rr, (c, c)], fill=color + (110,))
    return img

def ship_glyph(s=70, color=(60, 40, 24)):
    """Tiny engraved-style sailing ship icon (side view)."""
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.polygon([(s * .08, s * .66), (s * .92, s * .66), (s * .78, s * .82), (s * .2, s * .82)], fill=color + (240,))
    d.line([(s * .5, s * .12), (s * .5, s * .66)], fill=color + (240,), width=max(1, s // 30))
    d.polygon([(s * .52, s * .16), (s * .52, s * .6), (s * .84, s * .6)], fill=color + (200,))
    d.polygon([(s * .48, s * .22), (s * .48, s * .6), (s * .2, s * .6)], fill=color + (160,))
    return img

def engraving_city(w, h, seed=11, ink=(58, 40, 24), paper='#e9dcbf'):
    """Original engraved-style riverside skyline (domes, minarets, boats, river hatching).
    A neutral illustrative fallback when no licensed archival image is supplied."""
    rng = random.Random(seed)
    img = aged_paper(w, h, paper, seed=seed, stains=4, edge=0.25)
    d = ImageDraw.Draw(img, 'RGBA'); C = ink + (230,)
    horizon = h * 0.62
    # sky hatching
    for y in range(int(h * 0.08), int(horizon - 40), 9):
        x0 = rng.uniform(0, w * 0.1); d.line([(x0, y), (w - rng.uniform(0, w * .1), y)], fill=ink + (int(18 + 20 * (y / horizon)),), width=1)
    # buildings
    x = w * 0.04
    while x < w * 0.96:
        kind = rng.random(); bw = rng.uniform(60, 150)
        if kind < 0.3:   # domed mosque/tomb
            bh = rng.uniform(70, 120); d.rectangle([x, horizon - bh, x + bw, horizon], fill=ink + (200,))
            r = bw * 0.38; cx = x + bw / 2; d.pieslice([cx - r, horizon - bh - r * 1.25, cx + r, horizon - bh + r * 0.75], 180, 360, fill=ink + (225,))
            d.line([(cx, horizon - bh - r * 1.25), (cx, horizon - bh - r * 1.6)], fill=C, width=3)
            for k in range(3): ax = x + bw * (0.2 + 0.3 * k); d.rectangle([ax - 6, horizon - bh * 0.6, ax + 6, horizon - 4], fill=(233, 220, 191, 150))
            for side in (x - 4, x + bw - 6):  # minarets
                mh = bh + r * 1.9; d.rectangle([side, horizon - mh, side + 10, horizon], fill=ink + (215,)); d.ellipse([side - 4, horizon - mh - 12, side + 14, horizon - mh + 4], fill=ink + (225,))
        elif kind < 0.7:  # flat-roof house / warehouse
            bh = rng.uniform(40, 95); d.rectangle([x, horizon - bh, x + bw, horizon], fill=ink + (int(rng.uniform(120, 190)),))
            for wx in np.arange(x + 10, x + bw - 10, 22): d.rectangle([wx, horizon - bh * 0.7, wx + 9, horizon - bh * 0.4], fill=(233, 220, 191, 120))
            d.line([(x - 3, horizon - bh), (x + bw + 3, horizon - bh)], fill=C, width=3)
        else:             # trees
            bh = rng.uniform(50, 110)
            for k in range(4): r = rng.uniform(18, 34); tx = x + rng.uniform(0, bw); d.ellipse([tx - r, horizon - bh - r + k * 8, tx + r, horizon - bh + r + k * 8], fill=ink + (int(rng.uniform(110, 170)),))
            d.rectangle([x + bw / 2 - 3, horizon - bh, x + bw / 2 + 3, horizon], fill=ink + (180,))
        x += bw + rng.uniform(-10, 25)
    # river bank + water hatching with reflections
    d.rectangle([0, horizon, w, horizon + 10], fill=ink + (200,))
    for y in range(int(horizon + 16), h - 10, 7):
        xs = 0
        while xs < w:
            L = rng.uniform(30, 160); d.line([(xs, y), (xs + L, y)], fill=ink + (int(rng.uniform(40, 110)),), width=1); xs += L + rng.uniform(8, 40)
    # boats with square sails
    for _ in range(4):
        bx, by = rng.uniform(w * .08, w * .9), rng.uniform(horizon + 40, h - 50); s = rng.uniform(0.7, 1.3)
        d.polygon([(bx - 60 * s, by), (bx + 60 * s, by), (bx + 44 * s, by + 16 * s), (bx - 44 * s, by + 16 * s)], fill=ink + (230,))
        d.line([(bx, by), (bx, by - 80 * s)], fill=C, width=3)
        d.polygon([(bx + 3, by - 76 * s), (bx + 46 * s, by - 66 * s), (bx + 40 * s, by - 18 * s), (bx + 3, by - 14 * s)], fill=(233, 220, 191, 220), outline=C)
    return img.filter(ImageFilter.GaussianBlur(0.45))
