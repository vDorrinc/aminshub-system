# Builds "কেয়ারগিভার কোর্স" (1920x1080) in the r1 reference style:
# light grid paper, word-by-word kinetic text (blue accents), tilted photo cards, SVG cut-out props, red colour blocks.
import json, os, re, html, shutil
from PIL import Image
ROOT = r"C:\Meftahul Amin\shorts\caregiver-edit"
SRC = r"C:\Meftahul Amin\shorts\caregiver"
BID = r"C:\Meftahul Amin\shorts\bidesh-edit"
DUR = 243.069
for d in ('compositions', r'assets\photos', r'assets\fonts'): os.makedirs(ROOT + '\\' + d, exist_ok=True)
for f in os.listdir(BID + r'\assets\fonts'): shutil.copy(BID + r'\assets\fonts\\' + f, ROOT + r'\assets\fonts\\' + f)
shutil.copy(BID + r'\assets\logo_round.png', ROOT + r'\assets\logo_round.png')
for f in ('hyperframes.json', 'package.json'): shutil.copy(BID + '\\' + f, ROOT + '\\' + f)
json.dump({'id': 'caregiver-edit', 'name': 'caregiver-edit', 'createdAt': '2026-12-01T00:00:00.000Z'}, open(ROOT + r'\meta.json', 'w'))
for f in os.listdir(SRC + r'\photos'):
    out = ROOT + r'\assets\photos\\' + f
    if not os.path.exists(out):
        im = Image.open(SRC + r'\photos\\' + f).convert('RGB'); im.thumbnail((1280, 1280)); im.save(out, quality=86)

BN = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
RED = [(6.55, 8.25), (74.1, 78.6), (96.1, 99.7), (153.1, 159.5), (181.0, 184.95)]
# text-zone modes: L = text left / props right, CB = text low centre / props top, RED = white text centre on red
MODES = [(0, 'L'), (14.8, 'CB'), (24.9, 'L'), (31.5, 'CB'), (37.2, 'L'), (49.8, 'CB'), (65.1, 'L'), (78.8, 'CB'), (99.8, 'L'),
         (129.5, 'CB'), (134.8, 'L'), (159.7, 'CB'), (163.9, 'L'), (177.4, 'CB'), (198.9, 'L'), (232.2, 'CB')]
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

# ---------------- the plan (times from work/pieces.json) ----------------
# 0 hook
photo(0.05, 3.0, 'train_students', 1060, 170, 720, -3, 'fly', 'কেয়ারগিভার কোর্স')
photo(3.0, 6.55, 'money_cash', 1100, 140, 640, 4, 'drop', 'টাকা খরচ')
flag(4.5, 6.55, 'jp', 1150, 650, 230, -5); flag(4.9, 6.55, 'uk', 1470, 640, 260, 5)
redblock(6.55, 8.25); photo(6.6, 8.25, 'padlock_door', 1260, 110, 520, 5, 'pop', None, None)
# Japan open / UK closed
photo(8.6, 14.6, 'tokyo_skytree', 1020, 110, 560, -4, 'fly', 'জাপান', (9.6, 'খোলা', '#18763d'))
photo(10.73, 14.6, 'bigben_fog', 1340, 520, 520, 4, 'fly', 'UK', (12.4, 'বন্ধ', '#d62d20'))
# intro: what this video covers (CB: props across the top)
note(14.93, 24.7, 'কোর্স কোথায়?', 170, 170, -4, '#fff7c2', 54)
note(17.91, 24.7, 'জাপানের পরীক্ষা', 600, 260, 3, '#d9ecff', 54)
note(20.49, 24.7, 'UK-র আসল নিয়ম', 1070, 170, -2, '#ffe0dc', 54)
note(22.63, 24.7, 'ইউরোপের ভুল ধারণা', 1450, 280, 4, '#e3f6df', 50)
photo(25.05, 28.1, 'money_hand', 1080, 150, 600, -3, 'fly', 'এজেন্টের কথা', (25.6, '✗', '#d62d20'))
note(26.44, 28.1, 'অফিসিয়াল নিয়ম ✓', 1250, 660, 3, '#e3f6df', 54)
note(28.14, 31.4, 'শেষে চেকলিস্ট', 1180, 300, -3, '#fff7c2', 66, None, 'drop', 'শেষ পর্যন্ত দেখুন')
# UK chapter
chapter(31.66, 37.2, 'UK', 'uk', 'আমি UK-তে থাকি')
photo(37.31, 44.1, 'padlock_gate', 1040, 120, 620, 3, 'fly', 'বিদেশ থেকে নতুন আবেদন')
stamp(38.0, 44.1, '২২ জুলাই ২০২৫', 1110, 610, '#d62d20', 60)
photo(44.18, 49.7, 'care_home', 1020, 110, 580, -3, 'fly')
note(44.6, 49.7, 'কেয়ার ওয়ার্কার ✗', 1090, 560, -3, '#ffe0dc', 50)
note(46.0, 49.7, 'সিনিয়র কেয়ার ওয়ার্কার ✗', 1170, 720, 2, '#ffe0dc', 50)
timeline_bar(49.88, 60.7)
note(60.84, 65.0, 'শর্ত: একই স্পনসর · অন্তত ৩ মাস', 430, 250, -2, '#fff7c2', 56)
fixnote(60.84, 65.0, 'শর্তের বিস্তারিত gov.uk-এ যাচাই করুন')
photo(65.19, 70.4, 'doctor_patient', 1030, 110, 560, -3, 'fly', 'ডাক্তার · নার্স')
photo(66.6, 70.4, 'nurse_scrubs', 1380, 500, 440, 4, 'fly', None, (69.1, 'খোলা', '#18763d'))
photo(70.56, 74.1, 'laptop', 1050, 380, 560, 3, 'up')
bubble(70.8, 74.1, 'UK-তে কেয়ারগিভার ভিসা করে দেব! 😎', 1010, 150, 'l', '#ffffff', 44, 800)
redblock(74.1, 78.6); stamp(76.0, 78.6, 'পুরনো / ভুল তথ্য', 690, 160, '#ffffff', 62)
# Japan chapter
chapter(78.94, 84.0, 'জাপান', 'jp')
photo(84.0, 89.6, 'care_retire', 160, 90, 600, -3, 'fly')
counter(84.2, 89.6, 135000, 900, 170, 150, '', '', 1.8, '#2453ff', 'নার্সিং কেয়ার কর্মী · ২০২৪–২০২৯')
fixnote(84.2, 89.6, 'লক্ষ্যমাত্রা: জাপান মন্ত্রিসভার সিদ্ধান্ত, মার্চ ২০২৪')
note(89.84, 96.0, '<span style="font-size:150px; color:#2453ff">SSW</span>', 740, 110, -2, '#ffffff', 60, None, 'pop')
note(93.06, 96.0, 'Specified Skilled Worker · নার্সিং কেয়ার', 520, 470, 2, '#fff7c2', 46)
redblock(96.1, 99.7)
exam(99.96, 111.1, '১', 'নার্সিং কেয়ার স্কিল পরীক্ষা', 1010, 150, -5)
exam(102.27, 111.1, '২', 'JFT-Basic ২০০ / JLPT N4', 1380, 300, 3)
exam(107.96, 111.1, '৩', 'কেয়ার কাজের জাপানি ভাষা', 1100, 590, -2)
photo(111.27, 117.6, 'jp_writing', 1030, 120, 600, -3, 'fly', 'ভাষা আগে')
photo(114.53, 117.6, 'care_tea', 1300, 560, 480, 4, 'fly')
note(117.77, 123.7, 'সর্বোচ্চ ৫ বছর', 1080, 170, -3, '#d9ecff', 70)
note(122.02, 123.7, 'পরিবার সঙ্গে ✗', 1200, 480, 3, '#ffe0dc', 62)
photo(123.81, 129.4, 'yen', 1050, 110, 600, -4, 'fly', None, None, True)
counter(125.73, 129.4, 200000, 1040, 560, 110, '≈ ¥', '', 1.4, '#2453ff', 'প্রতি মাসে · শুরুতে')
fixnote(125.73, 129.4, 'আনুমানিক; প্রতিষ্ঠান ও এলাকাভেদে আলাদা')
# where to do the course
chapter(129.58, 134.7, 'কোর্স কোথায় করবেন?', None, 'বাংলাদেশে কোর্স আছে')
photo(131.0, 134.7, 'dhaka_sunset', 1300, 560, 420, 4, 'up')
photo(134.86, 142.1, 'train_manikin', 1040, 110, 560, -3, 'fly')
note(135.5, 142.1, 'কেয়ারগিভার ইনস্টিটিউট অব বাংলাদেশ', 1050, 520, -2, '#fff7c2', 42, 760, 'pop', 'লেভেল ২ · ৩৬০ ঘণ্টা')
note(142.27, 146.6, 'SIMEC', 1100, 200, 3, '#d9ecff', 80, None, 'pop', 'লেভেল ২ ও ৩ · ৮–২৪ সপ্তাহ')
note(146.77, 153.0, 'BTI, সিলেট', 1100, 180, -3, '#e3f6df', 72, None, 'pop', 'UK লেভেল ২ + জাপানের পরীক্ষার প্রস্তুতি')
fixnote(134.86, 153.0, 'কোর্সের সময়, ফি ও লেভেল ভর্তির আগে প্রতিষ্ঠান থেকে যাচাই করুন')
redblock(153.1, 159.5); stamp(155.0, 159.5, 'গ্যারান্টি নেই', 700, 150, '#ffffff', 70)
note(159.83, 163.8, 'কোর্স = আপনি প্রস্তুত', 230, 220, -3, '#e3f6df', 62)
note(161.79, 163.8, 'ভিসা = সরকারের সিদ্ধান্ত', 1000, 330, 3, '#ffe0dc', 62)
counter(163.97, 172.0, 50100, 1080, 150, 150, '', ' জন', 1.6, '#2453ff', 'কেয়ারগিভার প্রশিক্ষণের প্রস্তাব')
stamp(170.0, 172.0, 'এখনো খোলেনি', 1150, 520, '#d62d20', 58)
fixnote(164.2, 172.0, 'প্রকল্প প্রস্তাবটি পরিকল্পনা কমিশনে (খবর, ২০২৬)')
photo(172.0, 175.6, 'money_cash', 1060, 170, 600, -3, 'fly', 'সরকারি কোর্সে ভর্তি?', (173.6, 'যাচাই করুন', '#d62d20'))
# Europe
chapter(175.7, 181.0, 'ইউরোপ', None, 'একটা ভিসা? একটা নিয়ম?')
photo(176.2, 181.0, 'europe_frankfurt', 1350, 560, 440, 4, 'up')
redblock(181.0, 184.95); stamp(182.4, 184.95, 'একটাই ভিসা নেই', 640, 150, '#ffffff', 70)
photo(185.21, 190.4, 'berlin', 130, 130, 500, -4, 'drop', 'জার্মানি')
photo(186.9, 190.4, 'rome', 710, 170, 500, 3, 'drop', 'ইতালি')
photo(188.0, 190.4, 'bucharest', 1290, 120, 500, -2, 'drop', 'রোমানিয়া')
note(190.5, 194.5, 'ইউরোপ কেয়ারগিভার ভিসা প্যাকেজ', 620, 200, -3, '#ffe0dc', 56, None, 'pop')
stamp(192.6, 194.5, 'সাবধান', 1150, 360, '#d62d20', 64)
bubble(194.62, 198.9, 'কোন দেশ?', 300, 230, 'l', '#d9ecff', 60)
bubble(196.71, 198.9, 'কোন ভিসা?', 820, 330, 'l', '#fff7c2', 60)
bubble(197.59, 198.9, 'অফিসিয়াল লিংক কোথায়?', 1150, 200, 'r', '#e3f6df', 60)
# checklist
checklist(199.03, 224.0, [(202.91, 'দেশ ঠিক করুন'), (209.45, 'ভাষা শুরু করুন'), (214.23, 'কোর্স + সার্টিফিকেট যাচাই'), (217.46, 'টাকার আগে অফিসিয়াল সাইট')])
fixnote(199.3, 224.0, 'স্ক্রিনশট নিয়ে রাখুন')
# Bidesh video reference
note(224.02, 232.1, 'বিদেশ যেতে কি কি লাগে?', 1040, 220, -3, '#ffffff', 64, 740, 'fly', 'সম্পূর্ণ চেকলিস্ট · ৭ ডিসেম্বর')
bubble(228.74, 232.1, 'কার্ডে লিংক আছে ↗', 1240, 620, 'r', '#fff7c2', 52)
ring(229.5, 232.1, 1790, 100, 70)
# CTA
flag(232.32, 243.07, 'jp', 520, 170, 300, -5, 'drop'); flag(232.9, 243.07, 'uk', 1080, 170, 340, 5, 'drop')
note(235.47, 243.07, 'নাকি', 880, 260, 0, '#ffffff', 60, None, 'pop')
bubble(237.04, 243.07, 'কমেন্টে জানান 💬', 760, 560, 'l', '#d9ecff', 56)
note(238.0, 243.07, 'শেয়ার করুন ↗', 1380, 560, 3, '#e3f6df', 54)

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
ACC = {'জাপান', 'জাপানে', 'জাপানের', 'UK', 'UK-র', 'UK-তে', 'ইউরোপ', 'ইউরোপে', 'SSW,', 'SSW', 'বন্ধ!', 'বন্ধ', 'খোলা', 'শর্টকাট', 'গ্যারান্টি', 'চেকলিস্ট', 'চেকলিস্টটা', 'অফিসিয়াল', 'যাচাই', 'B2।', 'N4।', 'BOESL-এর', 'SIMEC-এ', 'BTI', 'কেয়ারগিভার'}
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
