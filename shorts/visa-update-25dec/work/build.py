# Neon Explainer (Amin's Hub brand colours) build for ভিসা আপডেট #1, Fri 25 Dec 2026. 1920x1080, HyperFrames.
# Timings from work/words.json (python work/words.py). Run: python work/build.py
import json, os, re, html, shutil
W = r"C:\Meftahul Amin\shorts\visa-update-25dec"; ROOT = W + r"\hf"
for d in ('compositions', 'assets', 'assets/clips', 'assets/fonts'): os.makedirs(os.path.join(ROOT, d), exist_ok=True)
J = json.load(open(W + r"\work\words.json", encoding='utf-8')); WORDS = J['words']; DUR = 251.9
A_ = r"C:\Meftahul Amin\shorts\agency-check\hf\assets"
shutil.copy(os.path.join(A_, 'logo_round.png'), os.path.join(ROOT, 'assets', 'logo_round.png'))
for f in ('ador-bold.ttf', 'ador-semi.ttf'): shutil.copy(os.path.join(A_, 'fonts', f), os.path.join(ROOT, 'assets', 'fonts', f))
VC = r"C:\Meftahul Amin\shorts\visa-check\clips"
for c in ('airport_busy', 'phone_typing'):
    if not os.path.exists(os.path.join(ROOT, 'assets', 'clips', c + '.mp4')): shutil.copy(os.path.join(VC, c + '.mp4'), os.path.join(ROOT, 'assets', 'clips', c + '.mp4'))
G = '#E7C037'; RED = '#FA5442'
E = html.escape

els, tl, VIDS, VTL = [], [], [], []
uid = [0]
def nid(p='e'): uid[0] += 1; return f'{p}{uid[0]}'
def A(s): tl.append(s)
def clip(a, b, inner, cls='', style=''):
    i = nid(); els.append(f'<div id="{i}" class="clip {cls}" data-start="{a:.3f}" data-duration="{b - a:.3f}" style="{style}"><div class="in" id="{i}i">{inner}</div></div>')
    A(f'tl.fromTo("#{i}i", {{opacity: 0, scale: .9, filter: "blur(18px)"}}, {{opacity: 1, scale: 1, filter: "blur(0px)", duration: .3, ease: "back.out(1.6)"}}, {a:.3f});')
    A(f'tl.to("#{i}i", {{opacity: 0, filter: "blur(14px)", duration: .2, ease: "power2.in"}}, {b - .22:.3f});')
    A(f'tl.fromTo("#{i}i", {{y: 4}}, {{y: -4, duration: {b - a:.3f}, ease: "none"}}, {a:.3f});')
    return i
def pop(sel, t, d=.28):  # child element pop-in (blur-in)
    A(f'tl.fromTo("{sel}", {{opacity: 0, scale: .8, filter: "blur(14px)"}}, {{opacity: 1, scale: 1, filter: "blur(0px)", duration: {d}, ease: "back.out(1.8)"}}, {t:.3f});')
def src(a, b, text):
    clip(a, b, f'<div class="src">সূত্র: {E(text)}</div>', 'srcw')

def chips(a, b, items, title=None, cls='chips'):  # items: (t, text, kind)
    i = nid('c'); h = f'<div class="ttl">{E(title)}</div>' if title else ''
    h += '<div class="row">' + ''.join(f'<div class="chip {k}" id="{i}_{n}">{E(x)}</div>' for n, (t, x, k) in enumerate(items)) + '</div>'
    cid = clip(a, b, h, cls)
    for n, (t, x, k) in enumerate(items): pop(f'#{i}_{n}', t)
    return cid
def chapter(a, b, num, name, sub):
    i = clip(a, b, f'<div class="chtag">খবর</div><div class="chnum">{num}</div><div class="chname">{E(name)}</div><div class="chsub">{E(sub)}</div>', 'chap')
    A(f'tl.fromTo("#{i}", {{clipPath: "polygon(0 0,0 0,0 100%,0 100%)"}}, {{clipPath: "polygon(0 0,120% 0,100% 100%,-20% 100%)", duration: .4, ease: "power3.out"}}, {a:.3f});')
def stamp(t, b, text, col=RED, x=1250, y=330, rot=-8):
    i = nid('s')
    els.append(f'<div id="{i}" class="clip stampw" data-layout-allow-overlap data-layout-allow-overflow data-start="{t:.3f}" data-duration="{b - t:.3f}" style="left:{x}px;top:{y}px"><div class="stamp" id="{i}i" style="color:{col};border-color:{col};transform:rotate({rot}deg)">{E(text)}</div></div>')
    A(f'tl.fromTo("#{i}i", {{opacity: 0, scale: 2.4}}, {{opacity: 1, scale: 1, duration: .22, ease: "power4.in"}}, {t:.3f});')
def big(a, b, top, word, sub='', col=G):
    clip(a, b, f'<div class="bigtop">{E(top)}</div><div class="bigw" style="color:{col}">{E(word)}</div><div class="bigsub">{E(sub)}</div>', 'bigc')
def node_flow(a, b, nodes, links_t, break_t=None):  # nodes: (t, text, kind)
    i = nid('f')
    h = '<div class="flow">'
    for n, (t, x, k) in enumerate(nodes):
        if n: h += f'<div class="link" id="{i}_l{n}"><div class="bar" id="{i}_b{n}"></div><div class="dot" id="{i}_d{n}"></div></div>'
        h += f'<div class="node {k}" id="{i}_{n}">{x}</div>'
    h += '</div>'
    clip(a, b, h, 'flowc')
    for n, (t, x, k) in enumerate(nodes):
        pop(f'#{i}_{n}', t)
        if n:
            lt = links_t[n - 1]
            A(f'tl.fromTo("#{i}_b{n}", {{scaleX: 0}}, {{scaleX: 1, duration: .35, ease: "power2.out"}}, {lt:.3f});')
            A(f'tl.fromTo("#{i}_d{n}", {{x: 0, opacity: 1}}, {{x: 150, duration: .9, ease: "power1.inOut"}}, {lt + .3:.3f});')
            A(f'tl.to("#{i}_d{n}", {{opacity: 0, duration: .1}}, {lt + 1.2:.3f});')
    if break_t:
        A(f'tl.to("#{i}_b1", {{backgroundColor: "{RED}", duration: .2}}, {break_t:.3f});')
def bars(a, b, rows, title, note_t=None, note=''):  # rows: (t, label, value, frac, col)
    i = nid('b'); h = f'<div class="ttl">{E(title)}</div>'
    for n, (t, lab, val, fr, col) in enumerate(rows):
        h += f'<div class="brow"><div class="blab">{E(lab)}</div><div class="btrack"><div class="bfill" id="{i}_{n}" style="width:{fr*100:.0f}%;background:{col}"></div><div class="bval" id="{i}_v{n}" style="left:calc({fr*100:.0f}% + 24px)">{E(val)}</div></div></div>'
    if note: h += f'<div class="bnote" id="{i}_n">{E(note)}</div>'
    clip(a, b, h, 'barc" data-layout-allow-overflow="')
    for n, (t, lab, val, fr, col) in enumerate(rows):
        A(f'tl.fromTo("#{i}_{n}", {{scaleX: 0}}, {{scaleX: 1, duration: .7, ease: "power3.out"}}, {t:.3f});'); pop(f'#{i}_v{n}', t + .6)
    if note_t: pop(f'#{i}_n', note_t)
def checklist(a, b, title, items, cls='check'):  # items: (t, text)
    i = nid('k'); h = f'<div class="ttl">{E(title)}</div>' + ''.join(f'<div class="ci" id="{i}_{n}"><span class="tick">✓</span>{E(x)}</div>' for n, (t, x) in enumerate(items))
    clip(a, b, h, cls)
    for n, (t, x) in enumerate(items): A(f'tl.fromTo("#{i}_{n}", {{opacity: 0, x: -40, filter: "blur(12px)"}}, {{opacity: 1, x: 0, filter: "blur(0px)", duration: .3, ease: "power2.out"}}, {t:.3f});')
def video(a, b, c, media=0.0, push=True):
    i = nid('v')
    VIDS.append(f'<video id="{i}" class="clip foot" src="assets/clips/{c}.mp4" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-media-start="{media:.2f}" muted playsinline></video>')
    VIDS.append(f'<div id="{i}s" class="clip footshade" data-start="{a:.3f}" data-duration="{b - a:.3f}"></div>')
    if push: VTL.append(f'tl.fromTo("#{i}", {{scale: 1.0}}, {{scale: 1.05, duration: {b - a:.3f}, ease: "none"}}, {a:.3f});')

# ---------------- timeline ----------------
# HOOK
chips(0.6, 4.5, [(0.68, 'রাশিয়া', 'g'), (1.48, 'জাপান', 'g'), (2.48, 'ভিয়েতনাম', 'g'), (3.36, '✓ কাজের ভিসা আছে', 'ok')], 'হাতে ভিসা')
video(4.5, 9.6, 'airport_busy')
clip(5.6, 9.6, '<div class="pill bad">✈ এয়ারপোর্টে আটকে যাবেন</div>', 'midl')
clip(8.3, 9.6, '<div class="pill g">একটা কাগজ ছাড়া</div>', 'midl2')
clip(9.7, 14.2, '<div class="doc"><div class="dh">প্রবাসী কল্যাণ মন্ত্রণালয় → বিএমইটি</div><div class="dd">চিঠি · ৪ নভেম্বর ২০২৬</div><div class="dl"></div><div class="dl s"></div><div class="dl"></div></div>', 'docw')
big(14.3, 18.0, 'যেতে হলে আগে', '১২টি দেশ', 'মন্ত্রণালয়ের অনুমতি লাগবে')
clip(18.1, 26.6, '<div class="papers"><div class="pp p1">১২ দেশের তালিকা…<br><span>কসোভো · বসনিয়া …</span></div><div class="pp p2">১২ দেশে কর্মী পাঠাতে…<br><span>ক্রোয়েশিয়া …</span></div><div class="pp p3">নতুন নির্দেশনা…<br><span>১২টি দেশ</span></div></div>', 'paperw')
stamp(22.28, 26.6, 'ভুল আছে', RED, 760, 600, -6)
clip(24.8, 28.6, '<div class="pill g big">আসল চিঠি → আজ দেখাবো</div>', 'midc')
# PROMISE
checklist(28.9, 47.4, 'এই সপ্তাহের ভিসা আপডেট', [(31.74, '১২ দেশের আসল তালিকা'), (36.46, 'লাওস: ৩১ ডিসেম্বর পর্যন্ত বন্ধ, তারপর?'), (41.86, 'সৌদি: কতজন গেলেন, কত টাকা বেশি')])
# CHAPTER 1
chapter(47.64, 49.5, '০১', '১২ দেশ', 'আসল তালিকা')
clip(49.6, 53.0, '<div class="memo"><div class="mt">মন্ত্রণালয়ের চিঠি</div><div class="mm">স্মারক ৪৯.০০.০০০০.০০০.০৪৭.০৬.০০০৩.২৬.৫০</div><div class="md">তারিখ: ৪ নভেম্বর ২০২৬ · প্রাপক: মহাপরিচালক, বিএমইটি</div></div>', 'memow')
src(49.6, 74.4, 'মন্ত্রণালয়ের চিঠি, বায়রা নোটিশ ৪৮৩ (৪ নভেম্বর ২০২৬)')
CT = [(54.2, 'সার্বিয়া'), (55.16, 'মলদোভা'), (56.08, 'বেলারুশ'), (57.0, 'কঙ্গো'), (57.88, 'রাশিয়া'), (58.8, 'জাপান'), (59.72, 'ইরাক'), (60.52, 'লাওস'), (61.4, 'ভিয়েতনাম'), (62.36, 'কম্বোডিয়া'), (63.4, 'ইউক্রেন'), (64.36, 'লিবিয়া')]
chips(53.1, 65.2, [(t, f'{n + 1:d}. {x}'.translate(str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')), 'g') for n, (t, x) in enumerate(CT)], 'যে ১২ দেশে আগে অনুমতি লাগবে', 'grid12')
i = nid('cmp')
els.append(f'<div id="{i}" class="clip cmpw" data-start="65.3" data-duration="9.1"><div class="cmp"><div class="col bad" id="{i}a"><div class="ch">কিছু পত্রিকায়</div><div class="x" id="{i}a1">✗ কসোভো</div><div class="x" id="{i}a2">✗ বসনিয়া</div><div class="x" id="{i}a3">✗ ক্রোয়েশিয়া</div></div><div class="col good" id="{i}b"><div class="ch">আসল চিঠিতে</div><div class="y" id="{i}b1">✓ কঙ্গো</div><div class="y" id="{i}b2">✓ রাশিয়া</div></div></div></div>')
pop(f'#{i}a', 65.3); pop(f'#{i}a1', 68.04); pop(f'#{i}a2', 68.92); pop(f'#{i}a3', 70.96); pop(f'#{i}b', 66.2); pop(f'#{i}b1', 66.3); pop(f'#{i}b2', 66.96)
A(f'tl.to("#{i}", {{opacity: 0, duration: .2}}, 74.2);')
stamp(72.44, 74.4, 'চিঠিতে নেই', RED, 330, 640, -6)
clip(74.5, 79.4, '<div class="nob"><span class="strike" id="nob1">নিষেধাজ্ঞা</span></div><div class="nob2" id="nob2">যাওয়া বন্ধ হয়নি</div>', 'nobw')
A('tl.fromTo("#nob1", {"--sw": "0%"}, {"--sw": "100%", duration: .35}, 76.4);'); pop('#nob2', 77.04)
node_flow(79.5, 89.5, [(80.6, 'মন্ত্রণালয়ের<br><b>নিয়োগানুমতি</b>', 'g'), (83.64, 'বিএমইটি<br><b>বহির্গমন ছাড়পত্র</b>', 'n'), (87.48, 'বৈধভাবে<br><b>বিদেশে কাজ</b>', 'ok')], [83.3, 87.1], break_t=82.96)
clip(82.96, 86.2, '<div class="pill bad">অনুমতি ছাড়া → ছাড়পত্র নেই</div>', 'lowc')
big(89.6, 92.0, 'চিঠিতে কারণ লেখা নেই', 'কেন?', '')
chips(92.1, 98.3, [(95.08, 'পাচার', 'r'), (95.76, 'প্রতারণা', 'r'), (97.2, 'বিদেশে আটক', 'r')], 'মন্ত্রণালয়ের চিন্তা (ডেইলি স্টার)')
big(98.4, 105.1, 'জানুয়ারি–অক্টোবর ২০২৬, এই ১২ দেশে ছাড়পত্র', '৪৪,১২২ জন', '')
src(92.1, 105.1, 'ডেইলি স্টার')
clip(105.2, 115.5, '<div class="chat"><div class="cbub me" id="chq">মন্ত্রণালয়ের নিয়োগানুমতি আছে?</div><div class="cbub ag" id="cha">ওসব লাগবে না ভাই, টাকা দেন 🙂</div></div>', 'chatw')
pop('#chq', 108.4); pop('#cha', 110.6)
clip(111.3, 115.5, '<div class="pill g">কাগজটা দেখতে চান</div>', 'lowc')
stamp(112.84, 115.5, 'না দেখালে টাকা নয়', RED, 1180, 120, -5)
# CHAPTER 2 LAOS
chapter(115.62, 117.6, '০২', 'লাওস', 'কাজের ভিসা বন্ধ')
i = nid('tl')
els.append(f'<div id="{i}" class="clip tlw" data-start="117.7" data-duration="16.3"><div class="tlbox"><div class="ttl">লাওস: বাংলাদেশিদের নতুন ওয়ার্ক পারমিট ও লেবার ভিসা</div><div class="track"><div class="span" id="{i}s"><span>বন্ধ</span></div></div><div class="ends"><span id="{i}a">১ সেপ্টেম্বর ২০২৬</span><span id="{i}b">৩১ ডিসেম্বর ২০২৬</span></div><div class="tlnote" id="{i}n">বাংলাদেশের মন্ত্রণালয়: এই সময়ে লাওসে যাবেন না</div></div></div>')
pop(f'#{i}a', 122.26); A(f'tl.fromTo("#{i}s", {{scaleX: 0}}, {{scaleX: 1, duration: 1.2, ease: "power2.inOut"}}, 123.0);'); pop(f'#{i}b', 123.42); pop(f'#{i}n', 129.94)
A(f'tl.fromTo("#{i}", {{opacity: 0}}, {{opacity: 1, duration: .3}}, 117.7); tl.to("#{i}", {{opacity: 0, duration: .2}}, 133.8);')
src(117.7, 134.0, 'লাওস শ্রম মন্ত্রণালয় (দ্য লাওশিয়ান টাইমস), বিডিনিউজ২৪')
big(134.1, 138.9, 'বন্ধের মেয়াদ শেষ হতে বাকি', '৬ দিন', '')
big(139.0, 143.1, '১ জানুয়ারি থেকে খুলবে?', 'কোনো ঘোষণা নেই', 'লাওস বা বাংলাদেশ, কেউ জানায়নি', RED)
video(143.2, 155.9, 'phone_typing')
clip(143.6, 155.9, '<div class="chat"><div class="cbub ag big" id="dal">জানুয়ারিতে খুলছে! এখনই সিট বুক করুন 😎</div></div>', 'chatw')
pop('#dal', 144.14)
stamp(148.1, 155.9, 'ঘোষণা ছাড়া ১ টাকাও না', RED, 1000, 600, -4)
# MID CTA
clip(156.1, 165.4, '<div class="sub"><div class="subt">প্রতি শুক্রবার</div><div class="subbig">ভিসা আপডেট</div><div class="subs">শুধু অফিসিয়াল সোর্স থেকে</div><div class="btn" id="subb">সাবস্ক্রাইব</div></div>', 'subw')
A('tl.fromTo("#subb", {scale: 1}, {scale: 1.12, duration: .25, yoyo: true, repeat: 3, ease: "power1.inOut"}, 163.64);')
# CHAPTER 3 SAUDI
chapter(165.58, 168.9, '০৩', 'সৌদি আরব', 'সবচেয়ে বড় শ্রমবাজার')
bars(169.0, 184.8, [(175.66, '২০২৬ (১ জানু–১৭ ডিসে)', '৩.৭৫ লাখ+', .5, G), (181.42, '২০২৫ (পুরো বছর)', '৭.৫৫ লাখ', 1.0, '#3CA8DE')], 'সৌদির বহির্গমন ছাড়পত্র', 183.66, 'প্রায় অর্ধেক')
src(169.0, 184.8, 'বিএমইটি, ডেইলি স্টার ১৮ ডিসেম্বর ২০২৬')
bars(184.9, 200.9, [(190.78, 'সরকার ঠিক করা খরচ', '১,৬৫,০০০ টাকা', .35, G), (197.66, 'গড়ে দিয়েছেন', '৪,৭৫,০০০ টাকা', 1.0, RED)], 'সৌদি যেতে খরচ (পুরুষ কর্মী)', 199.76, '≈ ৩ গুণ')
src(184.9, 210.8, 'ওকাপ জরিপ: ৮৫ জন অভিযোগকারী (নভেম্বর ২০২৪–জুন ২০২৬), ডেইলি স্টার')
clip(201.0, 210.8, '<div class="pill n">ছোট জরিপ, সবার হিসাব না</div>', 'topc')
chips(204.4, 210.8, [(205.34, '১. সরকারি খরচ আগে জানুন', 'g'), (209.42, '২. যত টাকা, তত রসিদ', 'g')], 'বার্তাটা পরিষ্কার')
# RECAP
checklist(210.95, 235.8, 'এই সপ্তাহের ৩টা কথা', [(213.6, '১২ দেশে আগে মন্ত্রণালয়ের নিয়োগানুমতি (জাপান, রাশিয়া আছে)'), (222.68, 'লাওস ৩১ ডিসেম্বর পর্যন্ত বন্ধ: ঘোষণা ছাড়া টাকা না'), (228.88, 'সৌদি: কম মানুষ গেছেন, খরচ অনেক বেশি')], 'check recap')
# END
clip(235.95, 244.2, '<div class="disc"><div class="dt">ⓘ আমি কোনো এজেন্সি নই</div><div class="ds">কাউকে বিদেশে পাঠাই না। আবেদনের আগে বিএমইটি বা মন্ত্রণালয়ের ওয়েবসাইটে মিলিয়ে নিন।</div><div class="du">bmet.gov.bd · probashi.gov.bd</div></div>', 'discw')
clip(244.3, 251.9, '<div class="vcard"><div class="vth"><div class="vtag">আগের ভিডিও</div><div class="vbig">৫টি দেশ</div><div class="vsm">বৈধভাবে কাজের ভিসা · ২০২৭</div></div><div class="vt">২০২৭ সালে ওয়ার্ক পারমিটে যাওয়া যায় যে ৫টি দেশ</div><div class="vs">▶ এই ভিডিওটা দেখুন</div></div>', 'vcw')

CSS = f'''
@font-face {{ font-family: "Ador"; src: url("assets/fonts/ador-bold.ttf") format("truetype"); font-weight: 700; }}
@font-face {{ font-family: "Ador"; src: url("assets/fonts/ador-semi.ttf") format("truetype"); font-weight: 600; }}
#root {{ position: absolute; inset: 0; overflow: hidden; font-family: "Ador", sans-serif; color: #fff; }}
.clip {{ position: absolute; }}
.in {{ transform-origin: 50% 50%; }}
.foot {{ left: 0; top: 0; width: 1920px; height: 1080px; object-fit: cover; z-index: 1; }}
.footshade {{ left: 0; top: 0; width: 1920px; height: 1080px; z-index: 2; background: radial-gradient(ellipse at 50% 45%, rgba(7,32,22,.35), rgba(4,20,13,.85)); }}
.ttl {{ font-weight: 700; font-size: 44px; color: {G}; margin-bottom: 22px; text-align: center; }}
.chips, .grid12 {{ left: 160px; width: 1600px; top: 230px; z-index: 5; }}
.row {{ display: flex; flex-wrap: wrap; justify-content: center; gap: 22px; }}
.chip {{ font-weight: 700; font-size: 52px; padding: 16px 34px 6px; border-radius: 22px; background: #0c2e20; border: 2px solid #1f5a40; box-shadow: 0 10px 30px rgba(0,0,0,.35); }}
.chip.g {{ border-color: {G}; }} .chip.ok {{ background: {G}; color: #072016; }} .chip.r {{ border-color: {RED}; color: #ffd6d0; }}
.grid12 .row {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px 26px; }}
.grid12 .chip {{ font-size: 46px; text-align: left; }}
.pill {{ display: inline-block; font-weight: 700; font-size: 54px; padding: 16px 38px 6px; border-radius: 999px; background: #0c2e20; border: 3px solid {G}; box-shadow: 0 12px 36px rgba(0,0,0,.4); }}
.pill.g {{ background: {G}; color: #072016; }} .pill.bad {{ background: {RED}; border-color: {RED}; }} .pill.n {{ font-size: 38px; border-color: #3a6a55; color: #cfe6da; }}
.pill.big {{ font-size: 64px; }}
.midl {{ left: 140px; top: 330px; z-index: 5; }} .midl2 {{ left: 140px; top: 470px; z-index: 5; }}
.midc {{ left: 0; width: 1920px; top: 700px; text-align: center; z-index: 6; }}
.lowc {{ left: 0; width: 1920px; top: 700px; text-align: center; z-index: 6; }}
.topc {{ left: 0; width: 1920px; top: 600px; text-align: center; z-index: 6; }}
.docw {{ left: 200px; top: 230px; z-index: 5; }}
.doc {{ width: 640px; height: 420px; background: #f6f1e4; color: #1d2a22; border-radius: 14px; padding: 36px 40px; transform: rotate(-3deg); box-shadow: 0 24px 60px rgba(0,0,0,.5); }}
.doc .dh {{ font-weight: 700; font-size: 34px; }} .doc .dd {{ font-weight: 600; font-size: 28px; color: #6a5a3a; margin: 8px 0 30px; }}
.doc .dl {{ height: 16px; background: #d8cfba; border-radius: 8px; margin: 18px 0; }} .doc .dl.s {{ width: 60%; }}
.bigc {{ left: 0; width: 1920px; top: 260px; text-align: center; z-index: 6; }}
.docw ~ .bigc {{ }}
.bigtop {{ font-weight: 600; font-size: 44px; color: #d9efe4; }}
.bigw {{ font-weight: 700; font-size: 150px; line-height: 1.15; text-shadow: 0 0 40px rgba(231,192,55,.35); }}
.bigsub {{ font-weight: 600; font-size: 44px; color: #fff; }}
.paperw {{ left: 260px; top: 220px; z-index: 5; }}
.papers {{ position: relative; width: 1400px; height: 460px; }}
.pp {{ position: absolute; width: 520px; background: #ece6d6; color: #2a2a2a; padding: 30px 34px; border-radius: 10px; font-weight: 700; font-size: 38px; line-height: 1.4; box-shadow: 0 20px 50px rgba(0,0,0,.5); }}
.pp span {{ font-weight: 600; font-size: 30px; color: #7a6a4a; }}
.p1 {{ left: 0; top: 40px; transform: rotate(-6deg); }} .p2 {{ left: 440px; top: 0; transform: rotate(3deg); }} .p3 {{ left: 880px; top: 60px; transform: rotate(-2deg); }}
.stampw {{ z-index: 9; }}
.stamp {{ display: inline-block; font-weight: 700; font-size: 72px; padding: 10px 34px 0; border: 8px solid; border-radius: 14px; background: rgba(0,0,0,.25); white-space: nowrap; }}
.check {{ left: 360px; width: 1200px; top: 200px; z-index: 5; }}
.check .ttl {{ text-align: left; }}
.ci {{ font-weight: 700; font-size: 50px; padding: 20px 30px 10px; margin: 16px 0; border-radius: 18px; background: #0c2e20; border-left: 10px solid {G}; }}
.tick {{ color: {G}; margin-right: 18px; }}
.recap {{ left: 240px; width: 1440px; }} .recap .ci {{ font-size: 46px; }}
.chap {{ left: 0; top: 0; width: 1920px; height: 1080px; z-index: 20; }}
.chap .in {{ width: 1920px; height: 1080px; background: {G}; color: #072016; display: flex; flex-direction: column; align-items: center; justify-content: center; }}
.chtag {{ font-weight: 700; font-size: 48px; background: #072016; color: {G}; padding: 8px 30px 0; border-radius: 12px; }}
.chnum {{ font-weight: 700; font-size: 260px; line-height: 1.1; text-shadow: 10px 12px 0 rgba(0,0,0,.18); }}
.chname {{ font-weight: 700; font-size: 84px; background: #fff; padding: 8px 40px 0; border-radius: 14px; transform: rotate(-2deg); }}
.chsub {{ font-weight: 600; font-size: 42px; margin-top: 22px; }}
.memow {{ left: 0; width: 1920px; top: 300px; text-align: center; z-index: 5; }}
.memo {{ display: inline-block; background: #0c2e20; border: 3px solid {G}; border-radius: 22px; padding: 30px 50px 20px; }}
.mt {{ font-weight: 700; font-size: 64px; color: {G}; }} .mm {{ font-weight: 600; font-size: 40px; margin: 10px 0; }} .md {{ font-weight: 600; font-size: 34px; color: #cfe6da; }}
.srcw {{ right: 50px; top: 46px; z-index: 12; }}
.src {{ font-weight: 600; font-size: 28px; color: #cfe6da; background: rgba(4,20,13,.75); border: 1px solid #2e6a50; border-radius: 10px; padding: 8px 16px 2px; max-width: 760px; }}
.cmpw {{ left: 260px; top: 220px; z-index: 5; }}
.cmp {{ display: flex; gap: 60px; }}
.col {{ width: 640px; border-radius: 24px; padding: 30px 40px 20px; background: #0c2e20; border: 3px solid; }}
.col.bad {{ border-color: {RED}; }} .col.good {{ border-color: {G}; }}
.ch {{ font-weight: 700; font-size: 46px; margin-bottom: 14px; }}
.x, .y {{ font-weight: 700; font-size: 56px; margin: 10px 0; }} .x {{ color: #ff8a7a; }} .y {{ color: {G}; }}
.nobw {{ left: 0; width: 1920px; top: 280px; text-align: center; z-index: 5; }}
.nob {{ font-weight: 700; font-size: 140px; color: #ffb3a8; }}
.strike {{ position: relative; --sw: 0%; }}
.strike::after {{ content: ""; position: absolute; left: -10px; top: 52%; height: 16px; width: var(--sw); background: {RED}; border-radius: 8px; }}
.nob2 {{ font-weight: 700; font-size: 90px; color: {G}; margin-top: 10px; }}
.flowc {{ left: 0; width: 1920px; top: 300px; z-index: 5; }}
.flow {{ display: flex; align-items: center; justify-content: center; }}
.node {{ width: 420px; text-align: center; font-weight: 600; font-size: 38px; line-height: 1.35; padding: 30px 20px 20px; border-radius: 26px; background: #0c2e20; border: 3px solid #2e6a50; }}
.node b {{ font-size: 50px; font-weight: 700; }}
.node.g {{ border-color: {G}; }} .node.g b {{ color: {G}; }} .node.ok {{ background: {G}; color: #072016; border-color: {G}; }}
.link {{ position: relative; width: 150px; height: 10px; margin: 0 10px; }}
.bar {{ position: absolute; inset: 0; background: #4d8a6e; border-radius: 6px; transform-origin: 0 50%; }}
.dot {{ position: absolute; left: 0; top: -9px; width: 28px; height: 28px; margin-left: -14px; border-radius: 50%; background: {G}; box-shadow: 0 0 24px 8px rgba(231,192,55,.7); opacity: 0; }}
.chatw {{ left: 0; width: 1920px; top: 260px; z-index: 6; }}
.chat {{ width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 30px; }}
.cbub {{ font-weight: 700; font-size: 54px; padding: 24px 40px 14px; border-radius: 30px; max-width: 900px; box-shadow: 0 14px 40px rgba(0,0,0,.4); }}
.cbub.me {{ align-self: flex-end; background: {G}; color: #072016; border-bottom-right-radius: 6px; }}
.cbub.ag {{ align-self: flex-start; background: #f3f3f3; color: #222; border-bottom-left-radius: 6px; }}
.cbub.big {{ font-size: 62px; }}
.tlw {{ left: 210px; width: 1500px; top: 230px; z-index: 5; }}
.tlbox .ttl {{ font-size: 46px; }}
.track {{ height: 90px; background: #0c2e20; border: 2px solid #2e6a50; border-radius: 45px; position: relative; overflow: hidden; }}
.span {{ position: absolute; left: 0; top: 0; bottom: 0; width: 100%; background: linear-gradient(90deg, #b8322a, {RED}); transform-origin: 0 50%; display: flex; align-items: center; justify-content: center; }}
.span span {{ font-weight: 700; font-size: 50px; padding-top: 10px; }}
.ends {{ display: flex; justify-content: space-between; font-weight: 700; font-size: 44px; margin-top: 18px; color: {G}; }}
.tlnote {{ margin-top: 40px; text-align: center; font-weight: 700; font-size: 46px; background: #fff; color: #072016; border-radius: 18px; padding: 16px 30px 6px; }}
.subw {{ left: 0; width: 1920px; top: 230px; text-align: center; z-index: 5; }}
.subt {{ font-weight: 600; font-size: 52px; color: #d9efe4; }} .subw .subw {{}}
.subbig {{ font-weight: 700; font-size: 150px; color: {G}; line-height: 1.15; }}
.subs {{ font-weight: 600; font-size: 42px; margin-bottom: 30px; }}
.btn {{ display: inline-block; font-weight: 700; font-size: 56px; background: #ff2a2a; color: #fff; padding: 16px 60px 6px; border-radius: 14px; }}
.barc {{ left: 260px; width: 1400px; top: 220px; z-index: 5; }}
.brow {{ display: flex; align-items: center; margin: 30px 0; }}
.blab {{ width: 440px; font-weight: 700; font-size: 40px; }}
.btrack {{ width: 620px; flex: none; position: relative; height: 100px; }}
.bfill {{ height: 100%; border-radius: 0 20px 20px 0; transform-origin: 0 50%; }}
.bval {{ position: absolute; top: 22px; white-space: nowrap; font-weight: 700; font-size: 54px; }}
.bnote {{ text-align: center; font-weight: 700; font-size: 76px; color: {G}; margin-top: 20px; }}
.discw {{ left: 0; width: 1920px; top: 280px; text-align: center; z-index: 5; }}
.disc {{ display: inline-block; max-width: 1300px; background: #0c2e20; border: 3px solid {G}; border-radius: 26px; padding: 36px 56px 26px; }}
.dt {{ font-weight: 700; font-size: 70px; color: {G}; }} .ds {{ font-weight: 600; font-size: 44px; line-height: 1.45; margin: 14px 0; }} .du {{ font-weight: 600; font-size: 34px; color: #cfe6da; }}
.vcw {{ left: 0; width: 1920px; top: 160px; text-align: center; z-index: 5; }}
.vcard {{ display: inline-block; width: 880px; background: #0c2e20; border: 3px solid {G}; border-radius: 24px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,.5); }}
.vth {{ height: 420px; background: radial-gradient(ellipse at 50% 40%, #155a3e, #072016); display: flex; flex-direction: column; align-items: center; justify-content: center; }} .vtag {{ font-weight: 700; font-size: 34px; background: #E7C037; color: #072016; padding: 6px 22px 0; border-radius: 10px; }} .vbig {{ font-weight: 700; font-size: 150px; color: #E7C037; line-height: 1.15; }} .vsm {{ font-weight: 600; font-size: 40px; }}
.vt {{ font-weight: 700; font-size: 40px; padding: 20px 28px 0; }} .vs {{ font-weight: 700; font-size: 36px; color: {G}; padding: 6px 0 18px; }}
'''
ov = f'''<template>
  <style>{CSS}</style>
  <div id="root" data-composition-id="overlay" data-width="1920" data-height="1080">
    {chr(10).join('    ' + e for e in els).strip()}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + t for t in tl).strip()}
    window.__timelines["overlay"] = tl;
  </script>
</template>
'''
open(ROOT + r"\compositions\overlay.html", 'w', encoding='utf-8').write(ov)

# ---------------- captions: neon two-tier style (white words blur in, one gold keyword with underline) ----------------
KEY = set('''রাশিয়া, জাপান ভিয়েতনামের এয়ারপোর্ট কাগজ বিএমইটিকে বারোটা অনুমতি ভুল আসল তিনটা লাওসের সৌদিতে টাকা সার্বিয়া, মলদোভা, বেলারুশ, কঙ্গো,
রাশিয়া, জাপান, ইরাক, লাওস, ভিয়েতনাম, কম্বোডিয়া, ইউক্রেন, লিবিয়া। কসোভো বসনিয়া ক্রোয়েশিয়াও নিষেধাজ্ঞা নিয়োগানুমতি ছাড়পত্র কেন? পাচার, প্রতারণা, আটক চুয়াল্লিশ
লাওস কঠিন। বন্ধ ছয় জানুয়ারি জানায়নি। দালালরা টাকাও শুক্রবার সাবস্ক্রাইব সৌদি অর্ধেক। খরচ? ওকাপ, পঁয়ষট্টি চার তিন রসিদ এজেন্সি ওয়েবসাইটে গতকালের'''.split())
groups = []; cur = []
for k, w in enumerate(WORDS):
    cur.append(w); nxt = WORDS[k + 1] if k + 1 < len(WORDS) else None
    brk = nxt is None or nxt[3] != w[3] or len(cur) >= 4 or (w[2].endswith(('।', '?', '!', ',')) and len(cur) >= 2) or (nxt and nxt[0] - w[1] > 0.45)
    if brk: groups.append(cur); cur = []
cels, ctl = [], []
for i, g in enumerate(groups):
    s = g[0][0]; e = g[-1][1]
    e2 = min(e + 0.25, groups[i + 1][0][0] - 0.02) if i + 1 < len(groups) else min(e + 0.4, DUR)
    kidx = next((n for n, w in enumerate(g) if w[2] in KEY), None)
    spans = []
    for n, w in enumerate(g):
        c = 'kw' if n == kidx else 'w'
        spans.append(f'<span id="k{i}_{n}" class="{c}">{E(w[2])}</span>')
        ctl.append(f'tl.fromTo("#k{i}_{n}", {{opacity: 0, filter: "blur(16px)", scale: 1.06}}, {{opacity: 1, filter: "blur(0px)", scale: 1, duration: .15, ease: "power2.out"}}, {max(s, w[0] - .03):.3f});')
    if kidx is not None:
        ctl.append(f'tl.fromTo("#k{i}_{kidx}", {{"--ul": "0%"}}, {{"--ul": "100%", duration: .25, ease: "power2.out"}}, {g[kidx][0] + .15:.3f});')
    cels.append(f'<div id="k{i}" class="clip cap" data-start="{s - .03:.3f}" data-duration="{max(0.2, e2 - s + .03):.3f}"><div class="ci" id="k{i}i">{" ".join(spans)}</div></div>')
    ctl.append(f'tl.to("#k{i}i", {{opacity: 0, filter: "blur(12px)", duration: .12, ease: "power2.in"}}, {max(s + 0.15, e2 - 0.12):.3f});')
caps = f'''<template>
  <style>
    @font-face {{ font-family: "Ador"; src: url("assets/fonts/ador-bold.ttf") format("truetype"); font-weight: 700; }}
    #root {{ position: absolute; inset: 0; }}
    .cap {{ position: absolute; left: 0; width: 100%; bottom: 76px; text-align: center; overflow: visible; }}
    .ci {{ display: inline-block; white-space: nowrap; font-family: "Ador", sans-serif; font-weight: 700; font-size: 66px; line-height: 1.3; color: #ffffff; text-shadow: 0 4px 18px rgba(0,0,0,.85); }}
    .ci span {{ display: inline-block; }}
    .ci .kw {{ color: {G}; position: relative; --ul: 0%; }}
    .ci .kw::after {{ content: ""; position: absolute; left: 0; bottom: 2px; height: 8px; width: var(--ul); background: {G}; border-radius: 4px; }}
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

# ---------------- root: brand-green neon canvas, drifting blobs, dot grid, logo ----------------
index = f'''<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #04140d; }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; background: radial-gradient(ellipse at 50% 42%, #0d3a28 0%, #072016 48%, #04140d 100%); }}
      .blob {{ position: absolute; border-radius: 50%; filter: blur(90px); opacity: .45; z-index: 0; }}
      #b1 {{ width: 700px; height: 700px; left: -150px; top: -200px; background: #1d6b4a; }}
      #b2 {{ width: 600px; height: 600px; right: -120px; bottom: -180px; background: #6b5a12; opacity: .35; }}
      #b3 {{ width: 500px; height: 500px; left: 800px; top: 600px; background: #0f4f5a; opacity: .3; }}
      #dots {{ position: absolute; inset: 0; z-index: 0; background-image: radial-gradient(rgba(231,192,55,.10) 1.5px, transparent 1.6px); background-size: 46px 46px; }}
      #logo {{ position: absolute; left: 44px; top: 36px; width: 104px; height: 104px; z-index: 40; border-radius: 50%; box-shadow: 0 0 0 5px #ffffff, 0 6px 18px rgba(0,0,0,.35); }}
      .foot {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: cover; z-index: 1; }}
      .footshade {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; z-index: 2; background: radial-gradient(ellipse at 50% 45%, rgba(7,32,22,.35), rgba(4,20,13,.85)); }}
      #overlay {{ z-index: 5; }} #captions {{ z-index: 30; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1920" data-height="1080">
      <div id="bg" class="clip" data-layout-allow-overflow data-start="0" data-duration="{DUR:.3f}" style="position:absolute;inset:0"><div id="dots"></div><div id="b1" class="blob"></div><div id="b2" class="blob"></div><div id="b3" class="blob"></div></div>
      {chr(10).join('      ' + v for v in VIDS).strip()}
      <img id="logo" class="clip" src="assets/logo_round.png" data-start="0" data-duration="{DUR:.3f}" alt="logo" />
      <audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="{DUR:.3f}" data-track-index="3" data-volume="1"></audio>
      <div id="overlay" data-composition-id="overlay" data-composition-src="compositions/overlay.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="4" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="5" data-track-kind="captions" data-width="1920" data-height="1080"></div>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      tl.fromTo("#b1", {{x: 0, y: 0}}, {{x: 420, y: 260, duration: {DUR / 2:.1f}, ease: "sine.inOut"}}, 0);
      tl.to("#b1", {{x: 60, y: 120, duration: {DUR / 2:.1f}, ease: "sine.inOut"}}, {DUR / 2:.1f});
      tl.fromTo("#b2", {{x: 0, y: 0}}, {{x: -500, y: -220, duration: {DUR / 2:.1f}, ease: "sine.inOut"}}, 0);
      tl.to("#b2", {{x: -100, y: -40, duration: {DUR / 2:.1f}, ease: "sine.inOut"}}, {DUR / 2:.1f});
      tl.fromTo("#b3", {{x: 0, y: 0}}, {{x: -600, y: -300, duration: {DUR:.1f}, ease: "sine.inOut"}}, 0);
      tl.fromTo("#dots", {{backgroundPosition: "0px 0px"}}, {{backgroundPosition: "0px -460px", duration: {DUR:.1f}, ease: "none"}}, 0);
      {chr(10).join('      ' + v for v in VTL).strip()}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
open(ROOT + r"\index.html", 'w', encoding='utf-8').write(index)
shutil.copy(r"C:\Meftahul Amin\shorts\work-permit-5\hf\hyperframes.json", ROOT + r"\hyperframes.json")
print('overlay els', len(els), 'caption groups', len(groups))
