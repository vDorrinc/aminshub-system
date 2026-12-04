# Builds "কেয়ারগিভার কোর্স" (1920x1080) in the r1 reference style:
# light grid paper, word-by-word kinetic text (blue accents), tilted photo cards, SVG cut-out props, red colour blocks.
import json, os, re, html, shutil
from PIL import Image
ROOT = r"C:\Meftahul Amin\shorts\ukkemon-edit"
SRC = r"C:\Meftahul Amin\shorts\ukkemon"
BID = r"C:\Meftahul Amin\shorts\bidesh-edit"
DUR = 505.966
for d in ('compositions', r'assets\photos', r'assets\fonts'): os.makedirs(ROOT + '\\' + d, exist_ok=True)
for f in os.listdir(BID + r'\assets\fonts'): shutil.copy(BID + r'\assets\fonts\\' + f, ROOT + r'\assets\fonts\\' + f)
shutil.copy(BID + r'\assets\logo_round.png', ROOT + r'\assets\logo_round.png')
for f in ('hyperframes.json', 'package.json'): shutil.copy(BID + '\\' + f, ROOT + '\\' + f)
json.dump({'id': 'ukkemon-edit', 'name': 'ukkemon-edit', 'createdAt': '2026-12-01T00:00:00.000Z'}, open(ROOT + r'\meta.json', 'w'))
for f in os.listdir(SRC + r'\photos'):
    out = ROOT + r'\assets\photos\\' + f
    if not os.path.exists(out):
        im = Image.open(SRC + r'\photos\\' + f).convert('RGB'); im.thumbnail((1280, 1280)); im.save(out, quality=86)

BN = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
RED = [(29.3, 32.0), (65.0, 68.3), (151.2, 153.7), (182.0, 185.45), (314.4, 316.0), (424.0, 425.5)]
# text-zone modes: L = text left / props right, CB = text low centre / props top, RED = white text centre on red
MODES = [(0, 'L'), (44.7, 'CB'), (61.2, 'L'), (68.4, 'CB'), (101.7, 'L'), (138.8, 'CB'), (143.6, 'L'), (153.8, 'CB'), (165.8, 'L'), (212.9, 'CB'), (220.6, 'L'), (260.4, 'CB'), (276.7, 'L'), (292.4, 'CB'), (298.4, 'L'), (333.1, 'CB'), (338.3, 'L'), (381.1, 'CB'), (417.7, 'L'), (474.3, 'CB')]
def mode_at(t):
    for a, b in RED:
        if a <= t < b: return 'RED'
    m = 'L'
    for s, mm in MODES:
        if t >= s: m = mm
    return m

# ================= scenes (props) =================
els, tl = [], []
uid = [0]
def nid(p): uid[0] += 1; return f'{p}{uid[0]}'
def A(s): tl.append(s)
def clip(a, b, inner, cls='', style='', i=None, z=10):
    i = i or nid('e'); els.append(f'<div id="{i}" class="clip {cls}" data-start="{a:.2f}" data-duration="{b - a:.2f}" style="z-index:{z};{style}">{inner}</div>'); return i
def enter(sel, a, kind='fly', rot=0):
    if kind == 'fly': A(f'tl.fromTo("{sel}", {{x: 380, y: 40, opacity: 0, rotation: {rot + 10}}}, {{x: 0, y: 0, opacity: 1, rotation: {rot}, duration: 0.55, ease: "back.out(1.3)"}}, {a:.2f});')
    elif kind == 'drop': A(f'tl.fromTo("{sel}", {{y: -420, opacity: 0, rotation: {rot - 14}}}, {{y: 0, opacity: 1, rotation: {rot}, duration: 0.55, ease: "back.out(1.4)"}}, {a:.2f});')
    elif kind == 'pop': A(f'tl.fromTo("{sel}", {{scale: 0.2, opacity: 0, rotation: {rot - 8}}}, {{scale: 1, opacity: 1, rotation: {rot}, duration: 0.45, ease: "back.out(2)"}}, {a:.2f});')
    elif kind == 'up': A(f'tl.fromTo("{sel}", {{y: 420, opacity: 0, rotation: {rot + 8}}}, {{y: 0, opacity: 1, rotation: {rot}, duration: 0.55, ease: "back.out(1.3)"}}, {a:.2f});')
def leave(sel, b): A(f'tl.to("{sel}", {{opacity: 0, scale: 0.92, duration: 0.25, ease: "power2.in"}}, {b - 0.27:.2f});')
def drift(sel, a, b, dy=-16, dr=1.2): A(f'tl.to("{sel}", {{y: "+={dy}", rotation: "+={dr}", duration: {b - a - 0.9:.2f}, ease: "sine.inOut"}}, {a + 0.6:.2f});')

def photo(a, b, name, x, y, w, rot=-3, kind='fly', label=None, stamp=None, blend=False, h=None):
    i = nid('p'); h = h or int(w * 0.64)
    lab = f'<div class="plab">{label}</div>' if label else ''
    st = ''
    if stamp:
        st = f'<div class="stamp" id="{i}s" style="color:{stamp[2]}; border-color:{stamp[2]}">{stamp[1]}</div>'
        A(f'tl.fromTo("#{i}s", {{scale: 3, opacity: 0, rotation: -24}}, {{scale: 1, opacity: 1, rotation: -12, duration: 0.22, ease: "power4.out"}}, {stamp[0]:.2f});')
    cls = 'pcut' if blend else 'pcard'
    clip(a, b, f'<div class="{cls}" id="{i}c" style="width:{w}px; height:{h}px; transform: rotate({rot}deg)"><img src="assets/photos/{name}.jpg"/>{lab}{st}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i)
    enter(f'#{i}c', a, kind, rot); drift(f'#{i}c', a, b); leave(f'#{i}c', b); return i

def note(a, b, text, x, y, rot=-2, col='#fff7c2', size=46, w=None, kind='pop', sub=None):
    i = nid('n'); ws = f'width:{w}px;' if w else ''
    s2 = f'<div class="nsub">{sub}</div>' if sub else ''
    clip(a, b, f'<div class="note" id="{i}c" style="background:{col}; font-size:{size}px; {ws} transform: rotate({rot}deg)"><div class="tape"></div>{text}{s2}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=12)
    enter(f'#{i}c', a, kind, rot); leave(f'#{i}c', b); return i

def stamp(a, b, text, x, y, col='#d62d20', size=64):
    i = nid('st'); clip(a, b, f'<div class="stamp big" id="{i}c" style="color:{col}; border-color:{col}; font-size:{size}px">{text}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=14)
    A(f'tl.fromTo("#{i}c", {{scale: 3, opacity: 0, rotation: -24}}, {{scale: 1, opacity: 1, rotation: -10, duration: 0.22, ease: "power4.out"}}, {a:.2f});'); leave(f'#{i}c', b)

UK = '''<svg viewBox="0 0 60 30" width="{w}" height="{h}"><clipPath id="u{k}"><rect width="60" height="30"/></clipPath><g clip-path="url(#u{k})"><rect width="60" height="30" fill="#012169"/><path d="M0,0 60,30 M60,0 0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 60,30 M60,0 0,30" stroke="#C8102E" stroke-width="2.4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g></svg>'''
JP = '<svg viewBox="0 0 60 40" width="{w}" height="{h}"><rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/></svg>'
def flag(a, b, which, x, y, w=260, rot=4, kind='pop'):
    i = nid('f'); hgt = int(w / 2) if which == 'uk' else int(w * 2 / 3)
    svg = (UK if which == 'uk' else JP).format(w=w, h=hgt, k=uid[0])
    clip(a, b, f'<div class="flag" id="{i}c" style="transform: rotate({rot}deg)">{svg}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=13)
    enter(f'#{i}c', a, kind, rot); drift(f'#{i}c', a, b, -10, -1); leave(f'#{i}c', b)

def counter(a, b, to, x, y, size=150, pre='', suf='', dur=1.6, col='#2453ff', sub=None):
    i = nid('ct'); s2 = f'<div class="csub">{sub}</div>' if sub else ''
    clip(a, b, f'<div class="cnt" id="{i}c"><div class="cnum" style="font-size:{size}px; color:{col}">{pre}<span id="{i}n">০</span>{suf}</div>{s2}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=12)
    enter(f'#{i}c', a, 'pop', 0)
    A(f'(function(){{ const o={{v:0}}; tl.to(o, {{v: {to}, duration: {dur}, ease: "power2.out", onUpdate: () => {{ document.getElementById("{i}n").textContent = bn(Math.round(o.v)); }} }}, {a + 0.2:.2f}); }})();')
    leave(f'#{i}c', b)

def chapter(a, b, title, which=None, sub=None):
    i = nid('ch'); fl = ''
    if which: fl = f'<div class="chflag">{(UK if which == "uk" else JP).format(w=230, h=115 if which == "uk" else 153, k=uid[0])}</div>'
    s2 = f'<div class="chsub">{sub}</div>' if sub else ''
    clip(a, b, f'<div class="chap" id="{i}c">{fl}<div class="cht">{title}</div>{s2}</div>', 'abs', 'left:0; top:120px; width:1920px; text-align:center;', i=i, z=12)
    A(f'tl.fromTo("#{i}c", {{scale: 1.6, opacity: 0, filter: "blur(14px)"}}, {{scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out"}}, {a:.2f});')
    leave(f'#{i}c', b)

def bubble(a, b, text, x, y, side='l', col='#ffffff', size=44, w=None):
    i = nid('b'); ws = f'max-width:{w}px;' if w else ''
    clip(a, b, f'<div class="bub {side}" id="{i}c" style="background:{col}; font-size:{size}px; {ws}">{text}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=13)
    A(f'tl.fromTo("#{i}c", {{scale: 0.6, opacity: 0, transformOrigin: "{"0% 100%" if side == "l" else "100% 100%"}"}}, {{scale: 1, opacity: 1, duration: 0.2, ease: "back.out(2)"}}, {a:.2f});'); leave(f'#{i}c', b)

def ring(a, b, x, y, r=170):  # dashed blue ring (reference r1)
    i = nid('r'); clip(a, b, f'<svg width="{2 * r + 20}" height="{2 * r + 20}" class="ring" id="{i}c"><circle cx="{r + 10}" cy="{r + 10}" r="{r}" fill="none" stroke="#2453ff" stroke-width="12" stroke-dasharray="46 30" stroke-linecap="round"/></svg>', 'abs', f'left:{x - r - 10}px; top:{y - r - 10}px;', i=i, z=15)
    A(f'tl.fromTo("#{i}c", {{scale: 0.3, opacity: 0, rotation: -90}}, {{scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: "back.out(1.6)"}}, {a:.2f});')
    A(f'tl.to("#{i}c", {{rotation: 90, duration: {b - a - 0.6:.2f}, ease: "none"}}, {a + 0.5:.2f});'); leave(f'#{i}c', b)

def fixnote(a, b, text):  # small correction / source chip, top-right
    i = nid('fx'); clip(a, b, f'<div class="fix" id="{i}c"><span class="fixk">ⓘ</span> {text}</div>', 'abs', 'right:40px; top:34px;', i=i, z=30)
    A(f'tl.fromTo("#{i}c", {{y: -40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.35, ease: "power2.out"}}, {a:.2f});'); leave(f'#{i}c', b)

def redblock(a, b):
    i = nid('rd'); clip(a, b, '', 'redb', '', i=i, z=5)
    A(f'tl.fromTo("#{i}", {{clipPath: "circle(0% at 50% 50%)"}}, {{clipPath: "circle(75% at 50% 50%)", duration: 0.35, ease: "power3.out"}}, {a:.2f});')
    A(f'tl.to("#{i}", {{clipPath: "circle(0% at 50% 50%)", duration: 0.25, ease: "power2.in"}}, {b - 0.25:.2f});')

def checklist(a, b, items, x=1010, y=150):
    i = nid('ck'); rows = ''.join(f'<div class="row" id="{i}r{k}"><span class="box" id="{i}b{k}">{"১২৩৪"[k]}</span><span>{t}</span></div>' for k, (tt, t) in enumerate(items))
    clip(a, b, f'<div class="clipb" id="{i}c"><div class="clipt"></div><div class="ckh">চেকলিস্ট</div>{rows}</div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=12)
    enter(f'#{i}c', a, 'up', 2)
    for k, (tt, t) in enumerate(items):
        A(f'tl.fromTo("#{i}r{k}", {{opacity: 0.25}}, {{opacity: 1, duration: 0.2}}, {tt:.2f});')
        A(f'tl.to("#{i}b{k}", {{backgroundColor: "#22a35a", color: "#ffffff", scale: 1.25, duration: 0.18, ease: "back.out(3)"}}, {tt:.2f});')
        A(f'tl.to("#{i}b{k}", {{scale: 1, duration: 0.15}}, {tt + 0.2:.2f});')
        A(f'tl.set("#{i}b{k}", {{textContent: "✓"}}, {tt + 0.05:.2f});')
    leave(f'#{i}c', b)

def timeline_bar(a, b):
    i = nid('tb')
    svg = '''<svg viewBox="0 0 1500 330" width="1500" height="330">
      <line x1="250" y1="170" x2="1250" y2="170" stroke="#1b1b1b" stroke-width="10" stroke-linecap="round"/>
      <line id="{i}p" x1="250" y1="170" x2="1250" y2="170" stroke="#2453ff" stroke-width="18" stroke-linecap="round"/>
      <circle cx="250" cy="170" r="30" fill="#d62d20"/><circle cx="1250" cy="170" r="30" fill="#1b1b1b"/>
      <text x="250" y="95" text-anchor="middle" font-family="Baloo Da 2" font-weight="800" font-size="52" fill="#d62d20">২২ জুলাই ২০২৫</text>
      <text x="250" y="260" text-anchor="middle" font-family="Hind Siliguri" font-size="38" fill="#333">বিদেশ থেকে বন্ধ</text>
      <text x="1250" y="95" text-anchor="middle" font-family="Baloo Da 2" font-weight="800" font-size="52" fill="#1b1b1b">২২ জুলাই ২০২৮</text>
      <text x="1250" y="260" text-anchor="middle" font-family="Hind Siliguri" font-size="38" fill="#333">ভেতরের সুযোগও শেষ</text>
      <text x="750" y="245" text-anchor="middle" font-family="Baloo Da 2" font-weight="800" font-size="38" fill="#2453ff">UK-র ভেতরে থেকে বদলানো/বাড়ানো যায়</text></svg>'''.replace('{i}', i)
    clip(a, b, f'<div class="tbar" id="{i}c">{svg}</div>', 'abs', 'left:210px; top:150px;', i=i, z=12)
    A(f'tl.fromTo("#{i}c", {{y: -60, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out"}}, {a:.2f});')
    A(f'tl.fromTo("#{i}p", {{attr: {{x2: 250}}}}, {{attr: {{x2: 1250}}, duration: 3.0, ease: "power1.inOut"}}, {a + 1.6:.2f});')
    leave(f'#{i}c', b)

def exam(a, b, n, title, x, y, rot, kind='drop'):
    i = nid('ex')
    clip(a, b, f'<div class="exam" id="{i}c" style="transform: rotate({rot}deg)"><div class="exn">{n}</div><div class="ext">{title}</div><div class="exl"></div><div class="exl"></div><div class="exl s"></div><div class="exbox">✓ পাস</div></div>', 'abs', f'left:{x}px; top:{y}px;', i=i, z=12)
    enter(f'#{i}c', a, kind, rot); leave(f'#{i}c', b)

# ---------------- the plan ----------------
# hook: the dream
photo(0.05, 6.5, 'london_bus', 1040, 120, 640, -3, 'fly', 'স্বপ্নের দেশ?')
flag(1.2, 6.5, 'uk', 1500, 600, 260, 5)
photo(6.6, 16.8, 'bigben_blue', 1020, 100, 520, -4, 'fly', 'সুন্দর রাস্তা')
note(12.8, 16.8, 'বড় বিল্ডিং', 1500, 160, 4, '#d9ecff', 44)
note(13.4, 16.8, 'ভালো বেতন', 1520, 330, -3, '#e3f6df', 44)
note(14.3, 16.8, 'উন্নত জীবন', 1180, 560, 3, '#fff7c2', 44)
note(15.5, 16.8, 'সুন্দর পরিবেশ', 1480, 720, -2, '#ffe0dc', 44)
photo(17.0, 29.2, 'family_park', 1030, 110, 600, -3, 'fly', 'জীবনটাই বদলে যাবে?')
note(23.6, 29.2, 'চাকরি ✓', 1060, 600, -3, '#e3f6df', 52)
note(25.1, 29.2, 'বেতন ✓', 1330, 640, 3, '#e3f6df', 52)
note(26.8, 29.2, 'পরিবার ✓', 1580, 590, -2, '#e3f6df', 52)
redblock(29.3, 32.0)
bubble(32.5, 44.6, 'জীবন কেমন?', 1060, 140, 'l', '#d9ecff', 54)
bubble(34.6, 44.6, 'চাকরি সহজ?', 1420, 300, 'r', '#fff7c2', 54)
bubble(36.9, 44.6, 'বেতন বেশি?', 1080, 470, 'l', '#e3f6df', 54)
bubble(39.2, 44.6, 'কী কী সমস্যা?', 1380, 650, 'r', '#ffe0dc', 54)
note(44.8, 58.9, 'UK নিয়ে বাস্তব তথ্য', 640, 140, -2, '#fff7c2', 64)
note(50.1, 58.9, 'ভালো দিক ✓', 420, 420, 3, '#e3f6df', 58)
note(51.9, 58.9, 'খারাপ দিক ✗', 1080, 430, -3, '#ffe0dc', 58)
# what is the UK
chapter(59.0, 61.2, 'UK মানে কী?', 'uk')
note(61.3, 65.0, 'England = UK ?', 1080, 300, -3, '#ffffff', 84)
redblock(65.0, 68.3); stamp(66.0, 68.3, 'এক জিনিস নয়', 680, 160, '#ffffff', 70)
photo(68.5, 78.5, 'bigben_fog', 90, 110, 400, -3, 'drop', 'England')
photo(73.3, 78.5, 'edinburgh', 530, 150, 400, 3, 'drop', 'Scotland')
photo(73.9, 78.5, 'cardiff', 970, 110, 400, -2, 'drop', 'Wales')
photo(74.6, 78.5, 'belfast', 1410, 150, 400, 4, 'drop', 'Northern Ireland')
photo(78.7, 87.1, 'london_bus2', 160, 120, 560, -3, 'fly', 'রাজধানী: London')
note(80.4, 87.1, 'জনসংখ্যা ≈ ৬ কোটি ৯৬ লাখ', 900, 230, 3, '#fff7c2', 62)
fixnote(81.5, 87.1, 'সর্বশেষ সরকারি হিসাব (ONS, mid-2025): প্রায় ৬ কোটি ৯৫ লাখ')
photo(87.2, 101.6, 'piccadilly', 160, 120, 520, -3, 'drop', 'নানা দেশের মানুষ')
photo(93.4, 101.6, 'london_bus', 760, 160, 440, 3, 'drop', 'London')
photo(96.0, 101.6, 'edinburgh', 1260, 110, 440, -2, 'drop', 'Edinburgh')
# good: diversity, freedom
photo(101.8, 117.6, 'bricklane', 1030, 110, 600, -3, 'fly', 'বহু সংস্কৃতি')
note(108.8, 117.6, 'বাংলাদেশ · ভারত · পাকিস্তান', 1060, 590, 2, '#e3f6df', 46)
note(112.8, 117.6, 'খাবার · ভাষা · সংস্কৃতি', 1130, 740, -2, '#fff7c2', 46)
note(117.7, 132.0, 'Personal freedom', 1100, 200, -3, '#d9ecff', 62)
note(119.6, 132.0, 'Personal space', 1200, 420, 3, '#e3f6df', 62)
note(127.1, 132.0, 'অন্যের ব্যাপারে নাক গলানো কম', 1060, 640, -2, '#fff7c2', 44)
photo(132.1, 138.7, 'london_bus2', 1020, 110, 480, -3, 'fly', 'London')
photo(134.6, 138.7, 'lake', 1380, 460, 440, 4, 'fly', 'ছোট শহর')
# jobs and pay
chapter(138.9, 143.5, 'চাকরি ও বেতন')
photo(143.7, 151.1, 'dhaka_sunset', 1030, 160, 560, -3, 'fly')
bubble(145.0, 151.1, 'UK-তে গেলেই চাকরি!', 1100, 600, 'l', '#ffffff', 50)
redblock(151.2, 153.7); stamp(152.0, 153.7, 'বাস্তবতা ভিন্ন', 680, 160, '#ffffff', 70)
note(158.6, 165.8, 'Healthcare', 120, 160, -3, '#e3f6df', 50)
note(159.0, 165.8, 'IT', 560, 220, 3, '#d9ecff', 50)
note(159.4, 165.8, 'Engineering', 860, 150, -2, '#fff7c2', 50)
note(159.8, 165.8, 'Construction', 1330, 210, 3, '#ffe0dc', 50)
note(160.6, 165.8, 'Education', 260, 440, 2, '#fff7c2', 50)
note(161.6, 165.8, 'Hospitality', 760, 470, -3, '#e3f6df', 50)
note(162.6, 165.8, 'Logistics', 1260, 440, 2, '#d9ecff', 50)
checklist(165.9, 170.2, [(165.9, 'Qualification'), (166.6, 'Experience'), (167.4, 'English communication'), (168.7, 'কাজের দক্ষতা')])
photo(170.3, 182.0, 'coins', 1040, 110, 560, -3, 'fly')
note(172.0, 182.0, '£১২.৭১ / ঘণ্টা', 1080, 520, -2, '#ffffff', 96, None, 'pop', '২১+ বছর · এপ্রিল ২০২৬ থেকে · tax-এর আগে')
fixnote(172.0, 182.0, 'National Living Wage — gov.uk, এপ্রিল ২০২৬')
redblock(182.0, 185.45); stamp(183.0, 185.45, 'minimum ≠ average', 640, 160, '#ffffff', 66)
photo(185.6, 198.2, 'office', 1040, 110, 540, -3, 'fly')
note(190.9, 198.2, 'কোন কাজ?', 1100, 560, -3, '#fff7c2', 50)
note(192.5, 198.2, 'কত ঘণ্টা?', 1420, 600, 3, '#d9ecff', 50)
note(194.0, 198.2, 'কত experience?', 1180, 760, -2, '#e3f6df', 50)
photo(198.4, 212.8, 'laptop', 1040, 120, 560, -3, 'fly', 'visa requirements')
stamp(202.0, 212.8, 'বৈধ অনুমতি আগে', 1100, 560, '#d62d20', 56)
note(210.0, 212.8, 'বাস্তব পরিকল্পনা ✓', 1180, 740, 2, '#e3f6df', 48)
# cost of living
chapter(213.0, 220.5, 'থাকা-খাওয়ার খরচ', None, 'Cost of Living')
photo(220.7, 231.0, 'coins', 1040, 140, 560, -3, 'fly', 'বেতন দেখতে অনেক')
note(231.1, 240.0, 'বাড়িভাড়া', 1060, 140, -3, '#ffe0dc', 58)
note(234.5, 240.0, 'বিদ্যুৎ', 1440, 180, 3, '#fff7c2', 50)
note(235.3, 240.0, 'গ্যাস · পানি', 1120, 330, 2, '#d9ecff', 50)
note(236.3, 240.0, 'Council Tax', 1480, 400, -2, '#e3f6df', 50)
note(237.6, 240.0, 'খাবার · যাতায়াত', 1150, 560, -3, '#fff7c2', 50)
photo(240.1, 251.0, 'terraced', 1040, 150, 560, -3, 'fly')
counter(245.4, 251.0, 1411, 1060, 580, 120, '£', ' / মাস', 1.5, '#2453ff', 'গড় private rent · UK · Oct 2026')
fixnote(245.4, 251.0, 'ONS Price Index of Private Rents (প্রাথমিক): England £১,৪৭২ · Scotland £১,০১৫ · Wales £৮৪৯')
photo(251.1, 260.3, 'bigben_fog', 1040, 120, 540, -3, 'fly', 'London')
stamp(252.6, 260.3, 'ভাড়া সবচেয়ে বেশি', 1100, 560, '#d62d20', 54)
note(255.8, 260.3, 'আয়ের বড় অংশ ভাড়ায়', 1160, 740, 2, '#fff7c2', 46)
photo(260.5, 276.6, 'manchester', 100, 120, 400, -3, 'drop', 'Manchester')
photo(262.4, 276.6, 'birmingham', 530, 160, 400, 3, 'drop', 'Birmingham')
photo(264.0, 276.6, 'liverpool', 960, 120, 400, -2, 'drop', 'Liverpool')
photo(265.4, 276.6, 'leeds', 1400, 160, 400, 4, 'drop', 'Leeds')
note(267.7, 276.6, 'তুলনামূলক কম খরচ', 720, 520, -2, '#e3f6df', 54)
photo(276.8, 292.3, 'calculator', 1040, 100, 520, -3, 'fly')
note(281.6, 292.3, 'বেতন', 1080, 470, -2, '#e3f6df', 46)
note(282.6, 292.3, '− ভাড়া', 1300, 470, 2, '#ffe0dc', 46)
note(283.6, 292.3, '− বিল', 1520, 470, -2, '#ffe0dc', 46)
note(284.8, 292.3, '− যাতায়াত', 1140, 620, 3, '#ffe0dc', 46)
note(288.0, 292.3, '= হাতে কত থাকবে?', 1220, 770, -2, '#fff7c2', 54)
# NHS
chapter(292.5, 298.3, 'চিকিৎসা: NHS', None, 'National Health Service')
photo(298.5, 308.2, 'doctor_patient', 1040, 110, 560, -3, 'fly', 'GP · Hospital')
stamp(302.0, 308.2, 'অনেক চিকিৎসা বিনামূল্যে', 1060, 560, '#18763d', 50)
note(304.0, 308.2, 'যোগ্য হলে', 1300, 740, 2, '#fff7c2', 44)
bubble(310.7, 314.3, 'UK-তে সব চিকিৎসা free!', 1080, 300, 'l', '#ffffff', 52)
redblock(314.4, 316.0)
photo(316.2, 333.0, 'pharmacy', 1030, 160, 470, -3, 'fly', 'Prescription')
photo(318.6, 333.0, 'dentist', 1420, 340, 420, 4, 'fly', 'Dental')
note(321.2, 333.0, 'GP / specialist: অপেক্ষা', 1060, 700, -2, '#ffe0dc', 46)
fixnote(316.6, 333.0, 'প্রেসক্রিপশন চার্জ শুধু England-এ; Scotland, Wales ও Northern Ireland-এ প্রেসক্রিপশন ফ্রি')
# weather
chapter(333.2, 338.2, 'আবহাওয়া')
photo(338.4, 344.0, 'dhaka_sunset', 1030, 140, 440, -3, 'fly', 'বাংলাদেশ: গরম')
photo(341.7, 344.0, 'rain_window', 1420, 420, 420, 4, 'fly', 'UK: আলাদা')
note(348.3, 353.6, 'সকাল: রোদ', 1060, 200, -3, '#fff7c2', 56)
note(349.8, 353.6, 'দুপুর: মেঘ', 1300, 380, 3, '#d9ecff', 56)
note(351.9, 353.6, 'বিকাল: বৃষ্টি', 1100, 560, -2, '#e8ecf3', 56)
photo(353.8, 370.1, 'winter_street', 1030, 110, 560, -3, 'fly', 'শীতে দিন ছোট')
photo(359.9, 370.1, 'rain_window', 1430, 560, 400, 4, 'fly', 'ঠান্ডা · মেঘলা · বৃষ্টি')
note(364.0, 370.1, 'মানিয়ে নিতে সময় লাগে', 1000, 820, -2, '#fff7c2', 40)
photo(370.3, 381.0, 'lake', 1030, 110, 560, -3, 'fly', 'Lake District')
photo(376.0, 381.0, 'family_park', 1400, 480, 420, 4, 'fly', 'Park')
# pros vs cons
note(381.2, 400.0, 'ভালো দিক ✓', 120, 140, -3, '#e3f6df', 66)
note(386.0, 400.0, 'শিক্ষা ও কাজের সুযোগ', 560, 160, 2, '#e3f6df', 48)
note(389.3, 400.0, 'বহু সংস্কৃতি', 1180, 140, -2, '#e3f6df', 48)
note(393.0, 400.0, 'ভালো public services', 300, 420, 3, '#e3f6df', 48)
note(396.2, 400.0, 'পরিবারের জন্য পরিবেশ', 950, 440, -2, '#e3f6df', 48)
note(400.2, 417.6, 'খারাপ দিক ✗', 120, 140, -3, '#ffe0dc', 66)
note(402.4, 417.6, 'ভাড়া বেশি', 600, 150, 3, '#ffe0dc', 48)
note(404.7, 417.6, 'খরচ বেশি', 980, 160, -2, '#ffe0dc', 48)
note(406.6, 417.6, 'একাকিত্ব', 1380, 140, 2, '#ffe0dc', 48)
note(410.3, 417.6, 'শীত সবার ভালো লাগে না', 260, 430, -2, '#ffe0dc', 48)
note(413.4, 417.6, 'জায়গা তৈরিতে সময়', 940, 450, 3, '#ffe0dc', 48)
photo(406.8, 417.6, 'lonely', 1420, 380, 380, 4, 'fly')
note(420.2, 424.0, 'জীবন রাতারাতি বদলাবে?', 1060, 320, -3, '#ffffff', 60)
redblock(424.0, 425.5)
checklist(426.0, 438.2, [(426.0, 'Qualification'), (428.4, 'কাজের দক্ষতা'), (430.0, 'English communication'), (432.6, 'Clear plan')])
photo(438.4, 457.2, 'phone', 1040, 110, 560, -3, 'fly', 'অন্যের lifestyle')
note(446.3, 457.2, 'বাড়ি · গাড়ি · ঘোরাঘুরি', 1100, 560, 2, '#d9ecff', 46)
note(451.7, 457.2, 'পেছনে: পরিশ্রম · খরচ · struggle', 1040, 720, -2, '#fff7c2', 42)
note(458.0, 464.8, 'সুযোগ ✓', 1080, 180, -3, '#e3f6df', 58)
note(461.8, 464.8, 'ভালো দিক ✓', 1380, 330, 3, '#e3f6df', 58)
note(463.0, 464.8, 'challenge ✗', 1120, 500, -2, '#ffe0dc', 58)
checklist(465.0, 474.2, [(465.0, 'Financial planning'), (467.9, 'Visa requirements'), (469.2, 'Job opportunities'), (470.6, 'Living cost')])
# CTA
bubble(478.5, 494.3, 'UK কি ভালো দেশ?', 220, 170, 'l', '#d9ecff', 54)
bubble(480.9, 494.3, 'UK-তে থাকতে চান?', 760, 280, 'l', '#fff7c2', 54)
bubble(483.6, 494.3, 'UK-তে আছেন? কেমন লাগছে?', 1100, 140, 'r', '#e3f6df', 54)
note(488.9, 494.3, 'কমেন্টে জানান', 720, 470, -2, '#ffffff', 60)
flag(494.5, 505.9, 'uk', 360, 170, 300, -4, 'drop')
note(496.0, 505.9, 'Subscribe: Amin\'s Hub', 900, 200, 3, '#ffe0dc', 64)
note(498.0, 505.9, 'বিদেশে যাওয়ার বাস্তব গাইড', 840, 450, -2, '#fff7c2', 48, None, 'pop', 'প্লেলিস্টে আরও ভিডিও')

scenes = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; }}
    @font-face {{ font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; font-family: "Hind Siliguri", sans-serif; }}
    .abs {{ position: absolute; }}
    #logo {{ position: absolute; left: 40px; top: 32px; width: 96px; height: 96px; z-index: 40; border-radius: 50%; box-shadow: 0 0 0 4px #fff, 0 6px 16px rgba(0,0,0,.25); }}
    .pcard .stamp {{ z-index: 3; }} .pcard {{ position: relative; background: #fff; padding: 14px 14px 14px; box-shadow: 0 26px 50px rgba(0,0,0,.28), 0 6px 12px rgba(0,0,0,.15); }}
    .pcard img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
    .pcut {{ position: relative; }} .pcut img {{ width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; filter: drop-shadow(0 20px 26px rgba(0,0,0,.25)); }}
    .plab {{ position: absolute; left: 50%; bottom: -34px; transform: translateX(-50%); background: #151515; color: #fff; font-family: "Baloo Da 2"; font-weight: 800; font-size: 40px; padding: 4px 26px; border-radius: 8px; white-space: nowrap; }}
    .stamp {{ position: absolute; right: 24px; top: 20px; border: 8px solid; border-radius: 14px; padding: 2px 24px; font-family: "Baloo Da 2"; font-weight: 800; font-size: 64px; line-height: 1.15; background: rgba(255,255,255,.82); white-space: nowrap; }}
    .stamp.big {{ position: relative; right: auto; top: auto; background: transparent; }}
    .note {{ position: relative; font-family: "Baloo Da 2"; font-weight: 800; color: #151515; line-height: 1.15; padding: 26px 40px 22px; box-shadow: 0 18px 36px rgba(0,0,0,.2); white-space: nowrap; }}
    .note .nsub {{ font-family: "Hind Siliguri"; font-weight: 600; font-size: 34px; color: #3a3a3a; margin-top: 8px; }}
    .tape {{ position: absolute; left: 50%; top: -18px; width: 130px; height: 36px; margin-left: -65px; background: rgba(255,255,255,.6); border: 1px solid rgba(0,0,0,.06); transform: rotate(-3deg); }}
    .flag svg {{ display: block; border: 10px solid #fff; box-shadow: 0 18px 34px rgba(0,0,0,.25); }}
    .cnt {{ text-align: left; }} .cnum {{ font-family: "Baloo Da 2"; font-weight: 800; line-height: 1; white-space: nowrap; text-shadow: 0 10px 24px rgba(36,83,255,.18); }}
    .csub {{ font-family: "Hind Siliguri"; font-weight: 600; font-size: 40px; color: #222; margin-top: 10px; background: #fff; display: inline-block; padding: 4px 18px; box-shadow: 0 8px 18px rgba(0,0,0,.12); }}
    .chap .cht {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 170px; line-height: 1.05; color: #151515; }}
    .chap .chsub {{ font-family: "Hind Siliguri"; font-weight: 600; font-size: 46px; color: #2453ff; margin-top: 6px; }}
    .chflag svg {{ border: 12px solid #fff; box-shadow: 0 18px 34px rgba(0,0,0,.22); margin-bottom: 18px; }}
    .bub {{ position: relative; font-family: "Baloo Da 2"; font-weight: 800; color: #151515; border: 5px solid #151515; border-radius: 34px; padding: 20px 38px; line-height: 1.2; box-shadow: 0 14px 26px rgba(0,0,0,.18); }}
    .fix {{ background: rgba(255,255,255,.96); border-left: 8px solid #2453ff; color: #222; font-size: 30px; padding: 10px 22px; max-width: 900px; box-shadow: 0 8px 22px rgba(0,0,0,.15); }}
    .fixk {{ color: #2453ff; font-weight: 800; }}
    .redb {{ position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, #d8483a 0%, #b8322a 60%, #8f2620 100%); }}
    .clipb {{ position: relative; width: 800px; background: #fffdf6; border-radius: 18px; border: 4px solid #6b4a2a; padding: 70px 44px 34px; box-shadow: 0 26px 50px rgba(0,0,0,.25); transform: rotate(2deg); }}
    .clipt {{ position: absolute; left: 50%; top: -26px; width: 240px; height: 60px; margin-left: -120px; background: #8a8f98; border-radius: 12px; }}
    .ckh {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 56px; color: #2453ff; margin-bottom: 10px; }}
    .row {{ display: flex; align-items: center; gap: 22px; font-family: "Baloo Da 2"; font-weight: 800; font-size: 42px; color: #151515; padding: 12px 0; border-bottom: 2px dashed #ddd; white-space: nowrap; }}
    .row .box {{ width: 64px; height: 64px; border-radius: 12px; border: 4px solid #151515; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; flex: none; }}
    .exam {{ position: relative; width: 460px; height: 380px; background: #fff; padding: 30px 34px; box-shadow: 0 22px 40px rgba(0,0,0,.22); }}
    .exn {{ position: absolute; right: 24px; top: 14px; font-family: "Baloo Da 2"; font-weight: 800; font-size: 90px; color: #2453ff; line-height: 1; }}
    .ext {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 40px; line-height: 1.15; color: #151515; width: 320px; }}
    .exl {{ height: 12px; background: #e3e6ee; border-radius: 6px; margin-top: 22px; width: 92%; }} .exl.s {{ width: 60%; }}
    .exbox {{ position: absolute; left: 34px; bottom: 26px; font-family: "Baloo Da 2"; font-weight: 800; font-size: 38px; color: #1f9a50; border: 4px solid #1f9a50; padding: 0 16px; border-radius: 10px; }}
    .tbar {{ background: rgba(255,255,255,.9); box-shadow: 0 18px 40px rgba(0,0,0,.15); border-radius: 18px; }}
  </style>
  <div id="root" data-composition-id="scenes" data-width="1920" data-height="1080">
    <img id="logo" src="assets/logo_round.png"/>
    {chr(10).join('    ' + e for e in els).strip()}
  </div>
  <script>
    const bnd = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    function bn(n) {{ let s = String(n); if (s.length > 3) {{ const last = s.slice(-3); let rest = s.slice(0, -3); const parts = []; while (rest.length > 2) {{ parts.unshift(rest.slice(-2)); rest = rest.slice(0, -2); }} if (rest) parts.unshift(rest); s = parts.join(',') + ',' + last; }} return s.replace(/[0-9]/g, d => bnd[+d]); }}
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + t for t in tl).strip()}
    window.__timelines["scenes"] = tl;
  </script>
</template>
'''
open(ROOT + r"\compositions\scenes.html", 'w', encoding='utf-8').write(scenes)

# ================= kinetic text (also the captions) =================
def syl(w):
    vs = len(re.findall(r"[\u0985-\u0994\u09be-\u09cc]", w)); cons = len(re.findall(r"[\u0995-\u09b9\u09ce\u09dc\u09dd\u09df]", w)); signs = len(re.findall(r"[\u09be-\u09cc]", w)); has = w.count("\u09cd")
    return max(1, vs + (max(0, cons - has - signs) + 1) // 2) + len(re.findall(r"[A-Za-z0-9০-৯]", w)) // 3
ACC = {'UK', 'UK-এর', 'UK-তে', 'UK-কে', 'United', 'Kingdom', 'Kingdom।', 'London', 'London।', 'London-এ', 'London-এর', 'England', 'Scotland', 'Scotland,', 'Wales', 'Ireland।', 'NHS,', 'NHS', 'free।', 'Cost', 'Living।', 'challenge।', 'struggle-গুলো', 'বাড়িভাড়া', 'বেতন', 'বেতন,', 'চাকরি', 'আবহাওয়া।', 'নিশ্চয়তা', 'Subscribe'}
def is_acc(w): return bool(re.search(r"[0-9০-৯]", w)) or w.strip('—,।?!:') in ACC or w in ACC
pieces = json.load(open(SRC + r"\work\pieces.json", encoding='utf-8'))
groups = []
for a, b, text in pieces:
    ws = [w for w in text.split() if w not in ('—', '-')]; sy = [syl(w) for w in ws]; T = sum(sy)
    times = []; t = a
    for s in sy: d = (b - a) * s / T; times.append((t, t + d)); t += d
    cur = []
    for k, w in enumerate(ws):
        cur.append((w, times[k]))
        if len(cur) >= 4 or (w.endswith((',', '।', '?', '!', ':')) and len(cur) >= 2): groups.append(cur); cur = []
    if cur:
        if groups and len(cur) == 1 and len(groups[-1]) <= 4 and groups[-1][-1][1][1] > a: groups[-1] += cur
        else: groups.append(cur)
from PIL import ImageFont
FONT = ImageFont.truetype(ROOT + '/assets/fonts/BalooDa2-wght.ttf', 100)
try: FONT.set_variation_by_axes([800])
except Exception as ex: print('var', ex)
ZONE = {'L': (110, 900, 540, 'left'), 'CB': (160, 1600, 905, 'center'), 'RED': (160, 1600, 560, 'center')}
cels, ctl = [], []
for i, g in enumerate(groups):
    s = g[0][1][0]; e = g[-1][1][1]
    e2 = min(e + 0.45, groups[i + 1][0][1][0] - 0.02) if i + 1 < len(groups) else min(e + 0.4, DUR)
    m = mode_at(s + 0.05); x, w, yc, al = ZONE[m]
    wid = FONT.getlength(' '.join(ww for ww, _ in g)) / 100 * 0.97
    fs = int(max(50, min(118 if m == 'RED' else (112 if m == 'L' else 92), w / wid)))
    spans = []
    for k, (ww, (t0, t1)) in enumerate(g):
        cls = 'acc' if is_acc(ww) else 'w'
        spans.append(f'<span class="{cls}" id="k{i}w{k}">{html.escape(ww)}</span>')
        ctl.append(f'tl.fromTo("#k{i}w{k}", {{opacity: 0, y: 26, filter: "blur(10px)"}}, {{opacity: 1, y: 0, filter: "blur(0px)", duration: 0.22, ease: "power3.out"}}, {max(s, t0 - 0.06):.3f});')
    style = f'left:{x}px; width:{w}px; top:{yc}px; text-align:{al};'
    cels.append(f'<div id="k{i}" class="clip kt {m.lower()}" data-start="{s - 0.06:.3f}" data-duration="{max(0.25, e2 - s + 0.06):.3f}" style="{style}"><div class="ki" id="k{i}i" style="font-size:{fs}px">{" ".join(spans)}</div></div>')
    ctl.append(f'tl.to("#k{i}i", {{opacity: 0, y: -14, duration: 0.12, ease: "power2.in"}}, {max(s + 0.2, e2 - 0.12):.3f});')
    ctl.append(f'tl.set("#k{i}i", {{opacity: 0, visibility: "hidden"}}, {e2:.3f});')
caps = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; }}
    #root {{ position: absolute; inset: 0; }}
    .kt {{ position: absolute; transform: translateY(-50%); overflow: visible; }}
    .ki {{ white-space: nowrap; font-family: "Baloo Da 2", sans-serif; font-weight: 800; line-height: 1.3; color: #151515; letter-spacing: -0.5px; }}
    .ki span {{ display: inline-block; }}
    .ki .acc {{ color: #2453ff; }}
    .kt.cb .ki {{ background: rgba(255,255,255,.0); }}
    .kt.red .ki {{ color: #ffffff; text-shadow: 0 8px 24px rgba(0,0,0,.25); }} .kt.red .ki .acc {{ color: #ffe14d; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080">
    {chr(10).join('    ' + c for c in cels).strip()}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + t for t in ctl).strip()}
    window.__timelines["captions"] = tl;
  </script>
</template>
'''
open(ROOT + r"\compositions\captions.html", 'w', encoding='utf-8').write(caps)

index = f'''<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #f3f3f1; }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}
      #paper {{ position: absolute; inset: 0; background-color: #f4f4f2;
        background-image: linear-gradient(rgba(0,0,0,.075) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,.075) 2px, transparent 2px);
        background-size: 64px 64px; }}
      #vig {{ position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0) 55%, rgba(120,120,120,.28) 100%); }}
      #scenes {{ z-index: 3; }} #captions {{ z-index: 6; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1920" data-height="1080">
      <div id="paper"></div><div id="vig"></div>
      <audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="{DUR:.3f}" data-track-index="3" data-volume="1"></audio>
      <div id="scenes" data-composition-id="scenes" data-composition-src="compositions/scenes.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="4" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="5" data-track-kind="captions" data-width="1920" data-height="1080"></div>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
open(ROOT + r"\index.html", 'w', encoding='utf-8').write(index)
print('scene els', len(els), 'text groups', len(groups))
