"""cinekit.core — formats, easing, sprites, camera/parallax planes, timeline + parallel renderer.

Design rules baked in (see cine/SKILL notes):
  * every scene is a function of local time t -> RGB frame (pure, so frames can render in parallel)
  * sub-pixel accurate transforms (affine/perspective with BICUBIC) so slow moves never "step"
  * planes carry a depth factor; one Camera drives all planes -> 2.5D parallax for free
"""
import hashlib, json, math, os, subprocess, sys, time
from dataclasses import dataclass, field
import numpy as np
from PIL import Image, ImageFilter, ImageDraw


# ---------------------------------------------------------------- formats
@dataclass(frozen=True)
class Fmt:
    w: int
    h: int
    fps: int = 30

LONG = Fmt(1920, 1080, 30)    # YouTube long-form 16:9
SHORT = Fmt(1080, 1920, 30)   # Shorts 9:16


# ---------------------------------------------------------------- easing / timing
def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def lerp(a, b, t): return a + (b - a) * t
def smooth(t): t = clamp(t); return t * t * (3 - 2 * t)
def ease_out_cubic(t): t = clamp(t); return 1 - (1 - t) ** 3
def ease_out_quint(t): t = clamp(t); return 1 - (1 - t) ** 5
def ease_out_expo(t): t = clamp(t); return 1.0 if t >= 1 else 1 - 2 ** (-10 * t)
def ease_in_out_sine(t): t = clamp(t); return -(math.cos(math.pi * t) - 1) / 2
def ease_in_out_cubic(t): t = clamp(t); return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
def ease_in_cubic(t): t = clamp(t); return t ** 3
def ease_out_back(t, s=1.2): t = clamp(t) - 1; return 1 + (s + 1) * t ** 3 + s * t ** 2

def ramp(t, t0, dur, ease=ease_out_cubic):
    """0..1 progress of an animation that starts at t0 and lasts dur seconds."""
    return ease((t - t0) / dur) if dur > 0 else float(t >= t0)

def keys(t, pts, ease=ease_in_out_sine):
    """Piecewise keyframes [(time, value), ...] with easing between them (value: float or tuple)."""
    if t <= pts[0][0]: return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1:
            k = ease((t - t0) / (t1 - t0))
            return tuple(lerp(a, b, k) for a, b in zip(v0, v1)) if isinstance(v0, tuple) else lerp(v0, v1, k)
    return pts[-1][1]

def word_times(start, end, words, lead=0.0):
    """Estimate when each word is spoken inside a phrase [start, end] by grapheme length (Bangla friendly)."""
    lens = [max(1, len(w.strip('।,!?…'))) for w in words]
    tot = sum(lens); out = []; acc = 0
    for L in lens:
        out.append(start + (end - start) * acc / tot - lead); acc += L
    return out


# ---------------------------------------------------------------- image helpers
def rgba(img): return img if img.mode == 'RGBA' else img.convert('RGBA')

def with_alpha(img, a):
    if a >= 0.999: return img
    img = img.copy(); al = img.getchannel('A').point(lambda v: int(v * a)); img.putalpha(al); return img

def shadow_of(sprite, blur=18, opacity=0.55, color=(0, 0, 0), spread=1.0):
    """Soft drop shadow image the same size as sprite + 2*blur*2 margin. Returns (img, margin)."""
    m = int(blur * 2.5)
    a = sprite.getchannel('A')
    base = Image.new('L', (sprite.width + 2 * m, sprite.height + 2 * m), 0)
    base.paste(a, (m, m))
    if spread != 1.0: base = base.point(lambda v: min(255, int(v * spread)))
    base = base.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * opacity))
    sh = Image.new('RGBA', base.size, color + (0,)); sh.putalpha(base)
    return sh, m

def _affine_inv(cx, cy, scale, rot_deg, ox, oy):
    """Inverse affine coefficients mapping output (x,y) -> source, for a sprite whose anchor (ox,oy)
    is placed at output (cx,cy), scaled and rotated (degrees, clockwise positive)."""
    r = math.radians(rot_deg); c, s = math.cos(r) / scale, math.sin(r) / scale
    # src = R^-1 * (out - C) / scale + O
    a, b = c, s
    d, e = -s, c
    return (a, b, ox - a * cx - b * cy, d, e, oy - d * cx - e * cy)

def place(canvas, sprite, cx, cy, scale=1.0, rot=0.0, alpha=1.0, anchor=(0.5, 0.5), shadow=None):
    """Composite sprite onto canvas (RGBA, in place) with sub-pixel position, scale, rotation.
    shadow: (shadow_img, margin, dx, dy) from shadow_of()."""
    if alpha <= 0.003 or scale <= 0.001: return
    if shadow is not None:
        sh, m, dx, dy = shadow
        place(canvas, sh, cx + dx, cy + dy, scale, rot, alpha,
              anchor=((anchor[0] * sprite.width + m) / sh.width, (anchor[1] * sprite.height + m) / sh.height))
    ox, oy = anchor[0] * sprite.width, anchor[1] * sprite.height
    # bounding box of transformed sprite in output space
    r = math.radians(rot); c, s = math.cos(r), math.sin(r)
    pts = [((x - ox) * scale, (y - oy) * scale) for x, y in ((0, 0), (sprite.width, 0), (0, sprite.height), (sprite.width, sprite.height))]
    pts = [(cx + px * c - py * s, cy + px * s + py * c) for px, py in pts]
    x0 = max(0, int(math.floor(min(p[0] for p in pts))) - 1); y0 = max(0, int(math.floor(min(p[1] for p in pts))) - 1)
    x1 = min(canvas.width, int(math.ceil(max(p[0] for p in pts))) + 1); y1 = min(canvas.height, int(math.ceil(max(p[1] for p in pts))) + 1)
    if x1 <= x0 or y1 <= y0: return
    coef = _affine_inv(cx - x0, cy - y0, scale, rot, ox, oy)
    if abs(scale - 1) < 1e-4 and abs(rot) < 1e-4 and abs(cx - ox - round(cx - ox)) < 1e-3 and abs(cy - oy - round(cy - oy)) < 1e-3:
        out = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
        out.paste(sprite, (int(round(cx - ox)) - x0, int(round(cy - oy)) - y0))
    else:
        out = sprite.transform((x1 - x0, y1 - y0), Image.AFFINE, coef, resample=Image.BICUBIC)
    if alpha < 0.999: out = with_alpha(out, alpha)
    canvas.alpha_composite(out, (x0, y0))

def persp_coeffs(dst_quad, w, h):
    """Coefficients for Image.transform(PERSPECTIVE) mapping output quad -> source rect (0,0,w,h)."""
    src = [(0, 0), (w, 0), (w, h), (0, h)]
    A = []; B = []
    for (x, y), (u, v) in zip(dst_quad, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()

def place_card3d(canvas, sprite, cx, cy, scale=1.0, rot=0.0, tilt_x=0.0, tilt_y=0.0, alpha=1.0, persp=1800.0, shadow=None):
    """Place a flat card (photo/frame/paper) rotated in 3D: tilt_y = swing around vertical axis (deg),
    tilt_x = around horizontal axis, rot = in-plane rotation. Simple pinhole projection."""
    w, h = sprite.width * scale, sprite.height * scale
    ry, rx, rz = map(math.radians, (tilt_y, tilt_x, rot))
    quad = []
    for x, y in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)):
        x, y = x * math.cos(rz) - y * math.sin(rz), x * math.sin(rz) + y * math.cos(rz)
        x, z = x * math.cos(ry), x * math.sin(ry)
        y, z = y * math.cos(rx) - z * math.sin(rx), y * math.sin(rx) + z * math.cos(rx)
        f = persp / (persp + z)
        quad.append((cx + x * f, cy + y * f))
    if shadow is not None:                       # shadow = (blur, opacity, dx, dy)
        quad_shadow(canvas, quad, *shadow, alpha=alpha)
    _warp(canvas, sprite, quad, alpha)
    return quad

def quad_shadow(canvas, quad, blur=22, opacity=0.5, dx=0, dy=14, alpha=1.0, color=(0, 0, 0)):
    """Soft contact/drop shadow under any projected card (polygon)."""
    m = int(blur * 2.5)
    q = [(x + dx, y + dy) for x, y in quad]
    x0 = int(min(p[0] for p in q)) - m; y0 = int(min(p[1] for p in q)) - m
    x1 = int(max(p[0] for p in q)) + m; y1 = int(max(p[1] for p in q)) + m
    L = Image.new('L', (x1 - x0, y1 - y0), 0)
    ImageDraw.Draw(L).polygon([(x - x0, y - y0) for x, y in q], fill=int(255 * opacity * alpha))
    L = L.filter(ImageFilter.GaussianBlur(blur))
    sh = Image.new('RGBA', L.size, color + (0,)); sh.putalpha(L)
    cx0, cy0 = max(0, x0), max(0, y0)
    if x1 <= 0 or y1 <= 0 or cx0 >= canvas.width or cy0 >= canvas.height: return
    canvas.alpha_composite(sh.crop((cx0 - x0, cy0 - y0, min(x1, canvas.width) - x0, min(y1, canvas.height) - y0)), (cx0, cy0))

def _warp(canvas, sprite, quad, alpha):
    x0 = max(0, int(min(p[0] for p in quad)) - 2); y0 = max(0, int(min(p[1] for p in quad)) - 2)
    x1 = min(canvas.width, int(max(p[0] for p in quad)) + 2); y1 = min(canvas.height, int(max(p[1] for p in quad)) + 2)
    if x1 <= x0 or y1 <= y0 or alpha <= 0.003: return
    q = [(x - x0, y - y0) for x, y in quad]
    out = sprite.transform((x1 - x0, y1 - y0), Image.PERSPECTIVE, persp_coeffs(q, sprite.width, sprite.height), resample=Image.BICUBIC)
    if alpha < 0.999: out = with_alpha(out, alpha)
    canvas.alpha_composite(out, (x0, y0))


# ---------------------------------------------------------------- camera + planes (2.5D)
@dataclass
class Cam:
    x: float = 0.0      # world offset of frame centre from plane centre (px)
    y: float = 0.0
    zoom: float = 1.0
    rot: float = 0.0    # degrees

def view(plane, fmt, cam, depth=1.0, out=None, resample=Image.BILINEAR):
    """Render a plane (RGBA, any size, centred on world origin) through the camera.
    depth: 1 = moves with the subject, <1 = far background (moves less), >1 = foreground (moves more)."""
    z = 1 + (cam.zoom - 1) * depth
    cx = plane.width / 2 + cam.x * depth; cy = plane.height / 2 + cam.y * depth
    coef = _affine_inv(fmt.w / 2, fmt.h / 2, z, cam.rot * depth, cx, cy)
    img = plane.transform((fmt.w, fmt.h), Image.AFFINE, coef, resample=resample)
    if out is None: return img
    out.alpha_composite(img); return out


def w2s(fmt, plane_size, cam, x, y, depth=1.0):
    """World (plane pixel) -> screen coords for the same camera as view(). Returns (sx, sy, scale).
    Use it to draw animated sprites in screen space so they stay locked to a camera-moved plane."""
    pw, ph = plane_size
    z = 1 + (cam.zoom - 1) * depth
    cx = pw / 2 + cam.x * depth; cy = ph / 2 + cam.y * depth
    r = math.radians(cam.rot * depth); c, s = math.cos(r), math.sin(r)
    dx, dy = x - cx, y - cy
    return fmt.w / 2 + z * (c * dx - s * dy), fmt.h / 2 + z * (s * dx + c * dy), z

def cached(path, fn):
    """Build an expensive static image once and reuse it (PNG on disk)."""
    if os.path.exists(path): return Image.open(path).convert('RGBA')
    img = fn(); os.makedirs(os.path.dirname(path), exist_ok=True); img.save(path); return img


# ---------------------------------------------------------------- grading / finishing
@dataclass
class Look:
    """A colour look. Values are gentle by default — avoid over-processing."""
    contrast: float = 1.08        # S-curve strength around mid grey
    lift: tuple = (0.0, 0.0, 0.0)     # shadows offset per channel (0..0.1)
    gain: tuple = (1.0, 1.0, 1.0)     # highlights multiplier per channel
    gamma: float = 1.0
    sat: float = 0.92
    shadow_tint: tuple = (0.0, 0.0, 0.0)   # split tone added in shadows (-0.05..0.05)
    high_tint: tuple = (0.0, 0.0, 0.0)     # split tone added in highlights
    vignette: float = 0.28
    grain: float = 0.030
    mono: float = 0.0             # 0 colour .. 1 black-and-white
    sepia: float = 0.0            # tint mono toward warm paper

LOOKS = {
    # warm documentary night interior (gallery wall, lamp light)
    'walnut':  Look(contrast=1.10, lift=(0.012, 0.008, 0.006), gain=(1.03, 1.0, 0.94), sat=0.9, shadow_tint=(0.0, 0.004, 0.012), high_tint=(0.02, 0.008, -0.015), vignette=0.34, grain=0.032),
    # cool indigo tension
    'indigo':  Look(contrast=1.12, lift=(0.008, 0.012, 0.022), gain=(0.97, 1.0, 1.03), sat=0.85, shadow_tint=(-0.004, 0.004, 0.018), high_tint=(0.012, 0.006, -0.004), vignette=0.36, grain=0.036),
    # bright aged paper / map
    'paper':   Look(contrast=1.05, lift=(0.02, 0.015, 0.008), gain=(1.0, 0.985, 0.94), sat=0.88, high_tint=(0.01, 0.004, -0.01), vignette=0.22, grain=0.026),
    # light ivory gallery (luxury)
    'ivory':   Look(contrast=1.04, lift=(0.02, 0.018, 0.016), gain=(1.0, 0.99, 0.965), sat=0.9, high_tint=(0.006, 0.002, -0.006), vignette=0.18, grain=0.022),
    # archival black-and-white
    'archive': Look(contrast=1.15, mono=1.0, sepia=0.25, vignette=0.38, grain=0.045),
    'neutral': Look(contrast=1.0, sat=1.0, vignette=0.0, grain=0.0),
}

class Finisher:
    """Look + vignette + film grain, all in Pillow C paths (~30-40 ms/frame at 1080p):
    saturation/mono via ImageEnhance, per-channel curve (gain, lift, gamma, contrast, split tone) baked into
    one 768-entry LUT per look, vignette as an L multiply, grain as signed add/subtract plates."""
    def __init__(self, fmt, seed=7):
        from PIL import ImageEnhance, ImageChops
        self.fmt = fmt
        yy, xx = np.mgrid[0:fmt.h, 0:fmt.w].astype(np.float32)
        nx = (xx - fmt.w / 2) / (fmt.w / 2); ny = (yy - fmt.h / 2) / (fmt.h / 2)
        self.vig = np.clip((np.sqrt(nx ** 2 * 0.8 + ny ** 2) - 0.45) / 0.9, 0, 1) ** 1.6
        self._vig_cache = {}; self._lut_cache = {}; self._grain_cache = {}
        rng = np.random.default_rng(seed)
        self._g = []
        for _ in range(10):  # grain plates at half res, upscaled = soft film clumps
            g = rng.normal(0, 1, (fmt.h // 2 + 1, fmt.w // 2 + 1)).astype(np.float32)
            gi = Image.fromarray(((g * 40) + 128).clip(0, 255).astype(np.uint8)).resize((fmt.w, fmt.h), Image.BILINEAR)
            self._g.append((np.asarray(gi, np.float32) - 128) / 40)

    def _lut(self, L):
        k = id(L)
        if k not in self._lut_cache:
            x = np.arange(256, dtype=np.float32) / 255; out = []
            for c in range(3):
                a = x * L.gain[c] + L.lift[c] * (1 - x)
                if L.gamma != 1.0: a = np.clip(a, 0, 1) ** (1 / L.gamma)
                if L.contrast != 1.0: a = np.clip(a, 0, 1); a = a + (a * a * (3 - 2 * a) - a) * (L.contrast - 1) * 2.2
                a = a + L.shadow_tint[c] * (1 - a) ** 2 + L.high_tint[c] * a ** 2
                out += list((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
            self._lut_cache[k] = out
        return self._lut_cache[k]

    def _vigL(self, v):
        if v not in self._vig_cache:
            self._vig_cache[v] = Image.fromarray(((1 - v * self.vig) * 255 + 0.5).astype(np.uint8)).convert('RGB')
        return self._vig_cache[v]

    def _grain(self, amt, i):
        k = (round(amt, 4), i % len(self._g))
        if k not in self._grain_cache:
            g = self._g[k[1]] * amt * 255
            pos = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).convert('RGB')
            neg = Image.fromarray(np.clip(-g, 0, 255).astype(np.uint8)).convert('RGB')
            self._grain_cache[k] = (pos, neg)
        return self._grain_cache[k]

    def _grade(self, img, L):
        from PIL import ImageEnhance, ImageOps
        if L.mono > 0:
            g = ImageOps.grayscale(img)
            mono = ImageOps.colorize(g, (0, 0, 0), (255, int(255 * (1 - 0.06 * L.sepia)), int(255 * (1 - 0.16 * L.sepia))))
            img = Image.blend(img, mono, L.mono)
        if L.sat != 1.0: img = ImageEnhance.Color(img).enhance(L.sat)
        return img.point(self._lut(L))

    def __call__(self, img, look, frame_idx=0, blend=None):
        from PIL import ImageChops
        img = img.convert('RGB')
        out = self._grade(img, look)
        if blend is not None:
            l2, k = blend
            if k > 0.001: out = Image.blend(out, self._grade(img, l2), k)
            look = look if k < 0.5 else l2
        if look.vignette > 0: out = ImageChops.multiply(out, self._vigL(round(look.vignette, 3)))
        if look.grain > 0:
            pos, neg = self._grain(look.grain, frame_idx)
            out = ImageChops.subtract(ImageChops.add(out, pos), neg)
        return out


# ---------------------------------------------------------------- timeline
@dataclass
class Scene:
    name: str
    start: float
    end: float
    draw: object                 # function(t_local, ctx) -> PIL RGBA/RGB at fmt size
    look: str = 'walnut'
    trans_in: object = None      # Transition into this scene (from previous)

@dataclass
class Transition:
    kind: str                    # 'cut' | 'fabric' | 'paper' | 'leak' | 'black' | 'dip'
    dur: float = 0.4             # total overlap; centred on the boundary unless 'at' given
    params: dict = field(default_factory=dict)

class Timeline:
    def __init__(self, fmt, scenes, total, finisher=None, transitions=None, fade_out=0.6):
        self.fmt, self.scenes, self.total = fmt, scenes, total
        self.fin = finisher or Finisher(fmt)
        self.transitions = transitions or {}
        self.fade_out = fade_out

    def scene_at(self, t):
        for i, s in enumerate(self.scenes):
            if s.start <= t < s.end: return i
        return len(self.scenes) - 1

    def frame(self, n):
        fmt = self.fmt; t = n / fmt.fps
        i = self.scene_at(t); s = self.scenes[i]
        img = None
        # transition window around boundaries
        for j in (i, i + 1):
            if 0 < j < len(self.scenes) and self.scenes[j].trans_in is not None and self.scenes[j].trans_in.kind != 'cut':
                b = self.scenes[j]; tr = b.trans_in; a = self.scenes[j - 1]
                t0 = b.start - tr.dur / 2 if 'at' not in tr.params else tr.params['at']
                if t0 <= t < t0 + tr.dur:
                    p = (t - t0) / tr.dur
                    A = rgba(a.draw(t - a.start, {'fmt': fmt}))
                    B = rgba(b.draw(t - b.start, {'fmt': fmt}))
                    from . import transitions as T
                    img = T.apply(tr, p, A, B, fmt)
                    k = smooth(p)
                    out = self.fin(img, LOOKS[a.look], n, blend=(LOOKS[b.look], k))
                    return self._fade(out, t)
        img = rgba(s.draw(t - s.start, {'fmt': fmt}))
        return self._fade(self.fin(img, LOOKS[s.look], n), t)

    def _fade(self, img, t):
        if self.fade_out and t > self.total - self.fade_out:
            k = clamp((self.total - t) / self.fade_out)
            return img.point(lambda v, f=ease_in_out_sine(k): int(v * f))
        return img


# ---------------------------------------------------------------- rendering
def _worker(args):
    build_mod, build_path, a, b, out, fmt_t = args
    import importlib.util
    spec = importlib.util.spec_from_file_location(build_mod, build_path); m = importlib.util.module_from_spec(spec)
    sys.modules[build_mod] = m; spec.loader.exec_module(m)
    tl = m.make_timeline()
    w, h, fps = fmt_t
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p',
                          '-x264-params', 'keyint=60', out], stdin=subprocess.PIPE)
    t0 = time.time()
    for n in range(a, b):
        p.stdin.write(tl.frame(n).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    return out, b - a, time.time() - t0

def free_ram_mb():
    """Available physical memory (Windows), used to size the worker pool so renders never swap."""
    try:
        import ctypes
        class MS(ctypes.Structure):
            _fields_ = [('l', ctypes.c_ulong), ('load', ctypes.c_ulong), ('tot', ctypes.c_ulonglong), ('avail', ctypes.c_ulonglong),
                        ('tp', ctypes.c_ulonglong), ('ap', ctypes.c_ulonglong), ('tv', ctypes.c_ulonglong), ('av', ctypes.c_ulonglong), ('x', ctypes.c_ulonglong)]
        m = MS(); m.l = ctypes.sizeof(MS); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return m.avail // 2 ** 20
    except Exception:
        return 4096

def auto_workers(per_worker_mb=700, cap=None):
    cap = cap or max(1, (os.cpu_count() or 2) - 1)
    return max(1, min(cap, int((free_ram_mb() - 500) // per_worker_mb)))

def render(build_path, out_mp4, fmt, total, workers=None, frames=None):
    """workers=None -> sized from free RAM (about 700 MB each) and CPU count. On an 8 GB machine with Chrome open
    this is usually 1-3; too many workers makes Windows page to disk and everything runs 5-10x slower."""
    workers = workers or auto_workers()
    print(f'render: {workers} worker(s), {free_ram_mb()} MB RAM free', flush=True)
    for v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ[v] = '1'
    """Render the build module's make_timeline() in parallel chunks, then concat (stream copy)."""
    from concurrent.futures import ProcessPoolExecutor
    N = int(round(total * fmt.fps)); a0, b0 = frames or (0, N)
    work = os.path.join(os.path.dirname(out_mp4), '_chunks'); os.makedirs(work, exist_ok=True)
    step = math.ceil((b0 - a0) / workers)
    jobs = [('cine_build', build_path, a, min(b0, a + step), os.path.join(work, f'c{a:05d}.mp4'), (fmt.w, fmt.h, fmt.fps))
            for a in range(a0, b0, step)]
    t0 = time.time()
    with ProcessPoolExecutor(workers) as ex:
        res = list(ex.map(_worker, jobs))
    lst = os.path.join(work, 'list.txt')
    with open(lst, 'w') as f:
        for o, _, _ in res: f.write(f"file '{o.replace(os.sep, '/')}'\n")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out_mp4], check=True)
    for o, _, _ in res: os.remove(o)
    os.remove(lst)
    print(f'rendered {b0 - a0} frames in {time.time() - t0:.1f}s -> {out_mp4}')


def patch(build_path, video_mp4, fmt, t0, t1, workers=None):
    """Re-render only [t0, t1) seconds of an existing silent render and splice it in (one re-encode pass).
    Use after a local fix instead of re-rendering the whole timeline."""
    a, b = int(round(t0 * fmt.fps)), int(round(t1 * fmt.fps))
    d = os.path.dirname(video_mp4); part = os.path.join(d, '_patch.mp4'); out = os.path.join(d, '_spliced.mp4')
    render(build_path, part, fmt, 0, workers=workers, frames=(a, b))
    fc = (f"[0:v]trim=end_frame={a},setpts=PTS-STARTPTS[x];[1:v]setpts=PTS-STARTPTS[y];"
          f"[0:v]trim=start_frame={b},setpts=PTS-STARTPTS[z];[x][y][z]concat=n=3:v=1:a=0[v]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video_mp4, '-i', part, '-filter_complex', fc, '-map', '[v]',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', str(fmt.fps), out], check=True)
    os.replace(out, video_mp4); os.remove(part)
    print(f'patched frames {a}-{b} into {video_mp4}')
