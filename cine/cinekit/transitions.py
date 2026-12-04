"""cinekit.transitions — motivated, non-generic transitions. Each takes progress p (0..1), A, B (RGBA frames).
  fabric : a sheer cloth sweeps across and leaves the next scene behind it (cloth/textile stories)
  paper  : the next scene arrives as a physical sheet sliding over the old one, with a moving shadow
  leak   : warm light-leak bloom dissolve (memory / time shift)
  black  : dip through black with a lamp-like flicker on the way in (gallery 'lights on')
  push   : both scenes slide together (spatial continuity, e.g. panning along a wall)
Choose by story meaning; default is a hard cut on a pause in the narration."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from .core import smooth, ease_in_out_cubic, ease_out_cubic, clamp
from . import textures as tx

_cache = {}

def apply(tr, p, A, B, fmt):
    return {'fabric': fabric, 'paper': paper, 'leak': leak, 'black': black, 'push': push}[tr.kind](p, A, B, fmt, **tr.params_clean())

def _params_clean(self): return {k: v for k, v in self.params.items() if k != 'at'}
from .core import Transition
Transition.params_clean = _params_clean


def fabric(p, A, B, fmt, direction=-1):
    W, H = fmt.w, fmt.h
    key = ('fab', W, H)
    if key not in _cache:
        _cache[key] = tx.muslin(int(W * 0.55), H + 80, seed=21, alpha=0.62, folds=4)
    cloth = _cache[key]
    e = ease_in_out_cubic(p)
    band = cloth.width
    # leading edge travels from off-right to off-left (direction -1)
    lead = W + band * 0.15 - e * (W + band * 1.3)
    trail = lead + band * 0.75                     # scene B visible right of the soft trailing edge
    yy = np.arange(H, dtype=np.float32)
    wav = 40 * np.sin(yy / H * 3.1 + p * 4) + 18 * np.sin(yy / H * 9.0 + 1.3)
    xx = np.arange(W, dtype=np.float32)[None, :]
    m = np.clip((xx - (trail + wav[:, None] - band * 0.35)) / (band * 0.5), 0, 1)
    out = Image.composite(B, A, Image.fromarray((m * 255).astype(np.uint8)))
    from .core import place
    place(out, cloth, lead, -40, anchor=(0, 0))
    return out

def paper(p, A, B, fmt, from_side='right', tilt=2.5):
    W, H = fmt.w, fmt.h
    e = ease_out_cubic(p) if p < 1 else 1
    out = A.copy()
    # A darkens slightly as the sheet covers it (occlusion)
    dim = Image.new('RGBA', A.size, (0, 0, 0, int(90 * e))); out.alpha_composite(dim)
    x = (1 - e) * (W * 1.08) * (1 if from_side == 'right' else -1)
    rot = (1 - e) * tilt
    from .core import place, quad_shadow
    sh = int(40 * (1 - e) + 18)
    quad = [(x, 0), (x + W, 0), (x + W, H), (x, H)]
    quad_shadow(out, quad, blur=sh, opacity=0.6 * (1 - e * 0.6), dx=-24 if from_side == 'right' else 24, dy=10)
    place(out, B, W / 2 + x, H / 2, 1.0, rot)
    return out

def leak(p, A, B, fmt, color=(255, 196, 120)):
    W, H = fmt.w, fmt.h
    k = smooth(p)
    out = Image.blend(A.convert('RGB'), B.convert('RGB'), k)
    a = np.asarray(out, np.float32) / 255
    yy, xx = np.mgrid[0:H:4, 0:W:4].astype(np.float32)
    cx = W * (0.15 + 0.7 * p); cy = H * 0.35
    g = np.exp(-(((xx - cx) / (W * 0.45)) ** 2 + ((yy - cy) / (H * 0.6)) ** 2))
    g = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) / 255
    s = math.sin(math.pi * p) * 0.85
    leakc = g[..., None] * np.array(color, np.float32)[None, None] / 255 * s
    a = 1 - (1 - a) * (1 - leakc)          # screen blend
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')

def black(p, A, B, fmt, flicker=True, floor=0.07):
    """Lights-off then lamp-on. Never fully black (floor) so QC sees no black frames and the eye keeps texture."""
    if p < 0.4:
        k = floor + (1 - floor) * (1 - smooth(p / 0.4)); return Image.blend(Image.new('RGBA', A.size, (0, 0, 0, 255)), A, k)
    q = (p - 0.4) / 0.6
    k = floor + (1 - floor) * smooth(q)
    if flicker:
        k *= (0.55 if 0.18 < q < 0.26 else 1.0) * (0.8 if 0.34 < q < 0.38 else 1.0)
    return Image.blend(Image.new('RGBA', B.size, (0, 0, 0, 255)), B, k)

def push(p, A, B, fmt, dx=-1):
    W = fmt.w; e = ease_in_out_cubic(p)
    out = Image.new('RGBA', A.size, (0, 0, 0, 255))
    from .core import place
    place(out, A, dx * e * W, 0, anchor=(0, 0)); place(out, B, dx * e * W - dx * W, 0, anchor=(0, 0))
    return out
