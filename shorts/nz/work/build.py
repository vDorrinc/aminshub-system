# Builds the HyperFrames project for the New Zealand long-form video (1920x1080).
import json, os, re, html, math
ROOT = r"C:\Meftahul Amin\shorts\nz-edit"
DUR = 386.586
CLIPS = set(f[:-4] for f in os.listdir(r"C:\Meftahul Amin\shorts\nz\clips") if f.endswith('.mp4'))
FALLBACK = ['nz_countryside', 'green_hills', 'lake_tekapo', 'road_lake', 'glenorchy_lakeside', 'countryside_aerial']

# ---------- B-roll plan: (start, end, [clip pool]) ; cut roughly every 4 s ----------
PLAN = [
 (0, 7.2, ['countryside_aerial', 'green_hills']), (7.2, 11.0, ['sheep_pasture']),
 (11.0, 13.2, ['mountain_wild']), (13.2, 14.8, ['westcoast_beach']), (14.8, 19.7, ['snow_peaks_pink', 'volcano_snow']),
 (19.7, 23.9, ['auckland_street']), (23.9, 27.2, ['boarding_pass']), (27.2, 32.6, ['stormy_mountains']),
 (32.6, 43.07, ['lake_tekapo', 'road_lake', 'drone_trees_lake']),
 ('HOST', 43.07, 51.6, 43.07), (51.6, 58.0, ['mountains_clouds', 'snow_valley']), ('HOST', 58.0, 62.0, 43.07),
 (62.0, 72.9, ['coast_aerial', 'cliffs_aerial']), (72.9, 74.5, ['wellington_waterfront']), (74.5, 76.8, ['auckland_skytower']),
 (76.8, 85.4, ['rural_aerial', 'nz_countryside']), (85.4, 90.6, ['green_hills', 'forest_hills']),
 (90.6, 98.1, ['milford_sound', 'waterfall_cliff']), (98.1, 101.0, ['speedboat_lake', 'southern_lights']),
 (101.0, 105.2, ['bungee_bridge', 'bungee_jump']), (105.2, 111.2, ['rural_aerial']),
 (111.2, 119.1, ['forest_river', 'green_hills']), (119.1, 132.7, ['maori_carvings', 'lake_taupo', 'glenorchy_walk']),
 (132.7, 142.3, ['people_waving', 'man_waving', 'auckland_crosswalk']), (142.3, 149.4, ['auckland_ferry_skyline', 'auckland_street']),
 (149.4, 154.8, ['oakura_sunrise']), (154.8, 163.0, ['lake_tekapo', 'glenorchy_walk']), (163.0, 167.3, ['clear_water', 'forest_river']),
 (167.3, 181.7, ['kids_school', 'kids_backpacks', 'family_park', 'family_picnic']),
 (181.7, 193.1, ['wellington_beachfront', 'city_windy', 'people_crossing']), (193.1, 202.8, ['stormy_mountains', 'sky_timelapse', 'beach_sunset']),
 ('HOST', 202.8, 210.0, 202.8), (210.0, 218.4, ['auckland_skytower', 'auckland_street']), (218.4, 221.2, ['coffee_pour', 'coffee_table']),
 (221.2, 228.7, ['auckland_street', 'auckland_ferry_terminal']), (228.7, 238.8, ['auckland_crosswalk', 'office']),
 (238.8, 250.5, ['cows_nz_hill', 'construction', 'nurse', 'programmer']), (250.5, 260.4, ['sheep_aerial', 'sheep_grazing']),
 (260.4, 266.2, ['cows_pasture']), (266.2, 276.6, ['students_campus', 'auckland_skytower']),
 (276.6, 284.4, ['graduating', 'diploma']), (284.4, 294.8, ['boarding_pass', 'auckland_ferry_skyline', 'office']),
 (294.8, 306.2, ['family_park', 'a380_sky', 'glenorchy_lakeside']), ('HOST', 306.2, 310.0, 306.2),
 (310.0, 319.7, ['lake_mountains', 'glenorchy_lakeside', 'pebble_beach']), (319.7, 328.7, ['a380_sky', 'auckland_airport']),
 (328.7, 333.2, ['auckland_crosswalk']), (333.2, 336.5, ['volcano_snow']), (336.5, 343.7, ['lonely_window', 'sitting_alone', 'video_call_grandpa']),
 (343.7, 354.08, ['taranaki_sunset', 'sunset_aerial', 'hamilton_sunset']), ('HOST', 354.08, DUR, 354.08),
]
HOSTSRC = {43.07: 'assets/host_intro.mp4', 202.8: 'assets/host_money.mp4', 306.2: 'assets/host_truth.mp4', 354.08: 'assets/host_outro.mp4'}

vids, tweens = [], []
n = 0; used = {}
for item in PLAN:
    if item[0] == 'HOST':
        _, a, b, origin = item
        n += 1; vid = f'v{n}'
        vids.append(f'<video id="{vid}" class="clip broll" src="{HOSTSRC[origin]}" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-media-start="{a - origin:.3f}" data-track-index="0" muted playsinline></video>')
        continue
    a, b, pool = item
    pool = [c if c in CLIPS else None for c in pool]
    pool = [c for c in pool if c] or [FALLBACK[n % len(FALLBACK)]]
    k = max(1, round((b - a) / 4.2)); step = (b - a) / k
    for i in range(k):
        s = a + i * step; d = step; c = pool[i % len(pool)]
        off = used.get(c, 0.0); used[c] = (off + d) % max(0.1, 10 - d) if d < 10 else 0
        if off + d > 9.9: off = 0
        n += 1; vid = f'v{n}'
        vids.append(f'<video id="{vid}" class="clip broll" src="assets/clips/{c}.mp4" data-start="{s:.3f}" data-duration="{d:.3f}" data-media-start="{off:.2f}" data-track-index="0" muted playsinline></video>')
        z0, z1 = (1.0, 1.12) if n % 2 else (1.12, 1.0)
        tweens.append(f'tl.fromTo("#{vid}", {{scale: {z0}}}, {{scale: {z1}, duration: {d:.3f}, ease: "none"}}, {s:.3f});')

index = f'''<!doctype html>
<html lang="bn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}
      .broll {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: cover; z-index: 1; }}
      #overlay {{ z-index: 5; }} #captions {{ z-index: 6; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR:.3f}" data-width="1920" data-height="1080">
      {chr(10).join('      ' + v for v in vids).strip()}
      <audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="{DUR:.3f}" data-track-index="1" data-volume="1"></audio>
      <div id="overlay" data-composition-id="overlay" data-composition-src="compositions/overlay.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="2" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DUR:.3f}" data-track-index="3" data-track-kind="captions" data-width="1920" data-height="1080"></div>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join('      ' + t for t in tweens).strip()}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
os.makedirs(ROOT + r"\compositions", exist_ok=True)
open(ROOT + r"\index.html", 'w', encoding='utf-8').write(index)

# ---------- Overlay graphics ----------
els, tl = [], []
uid = [0]
def nid(p): uid[0] += 1; return f'{p}{uid[0]}'
def card(a, b, title, sub='', pos='left', kind='info'):
    i = nid('c')
    cls = {'info': 'card', 'fix': 'card fix', 'big': 'card big'}[kind]
    head = '<div class="tag">✔ সংশোধিত তথ্য</div>' if kind == 'fix' else ''
    els.append(f'<div id="{i}" class="clip {cls} {pos}" data-start="{a:.2f}" data-duration="{b - a:.2f}"><div class="in" id="{i}i">{head}<div class="t">{title}</div>' + (f'<div class="s">{sub}</div>' if sub else '') + '</div></div>')
    tl.append(f'tl.fromTo("#{i}i", {{opacity: 0, y: 30, scale: 0.94}}, {{opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(1.6)"}}, {a:.2f});')
    tl.append(f'tl.to("#{i}i", {{opacity: 0, y: -16, duration: 0.25, ease: "power2.in"}}, {b - 0.27:.2f});')
def title(a, b, t, s=''):
    i = nid('T')
    els.append(f'<div id="{i}" class="clip title" data-start="{a:.2f}" data-duration="{b - a:.2f}"><div class="in" id="{i}i"><div class="t">{t}</div>' + (f'<div class="s">{s}</div>' if s else '') + '</div></div>')
    tl.append(f'tl.fromTo("#{i}i", {{opacity: 0, scale: 1.25, filter: "blur(10px)"}}, {{opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "power3.out"}}, {a:.2f});')
    tl.append(f'tl.to("#{i}i", {{opacity: 0, duration: 0.3}}, {b - 0.32:.2f});')
def svgscene(a, b, inner, anims):
    i = nid('S')
    els.append(f'<div id="{i}" class="clip scene" data-start="{a:.2f}" data-duration="{b - a:.2f}">{inner}</div>')
    tl.append(f'tl.fromTo("#{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.4}}, {a:.2f});')
    for an in anims: tl.append(an)

# hook
card(4.2, 7.0, '✗ একটাও সাপ নেই!', '', 'center', 'big')
card(7.4, 10.9, 'মানুষের চেয়ে ভেড়া বেশি 🐑', '', 'center', 'big')
card(7.3, 12.8, 'জনপ্রতি প্রায় ৪.৫টি ভেড়া', 'সূত্র: Stats NZ / Beef + Lamb NZ (২০২৫)', 'tr', 'fix')
card(11.2, 13.1, '🌄 সকালে পাহাড়', '', 'left'); card(13.3, 14.7, '🌊 দুপুরে সমুদ্র', '', 'left'); card(14.9, 19.5, '❄️ বিকেলে বরফের পাহাড়', 'সব একদিনেই!', 'left')
card(19.9, 23.6, 'মাসে কত টাকা লাগে? 💸', '', 'center', 'big'); card(24.0, 27.0, 'যাওয়া কি সহজ? ✈️', '', 'center', 'big')
card(27.4, 32.4, 'অন্ধকার দিক?', 'যা কেউ বলে না', 'center', 'big')
title(32.8, 42.9, 'নিউজিল্যান্ড দেশ কেমন?', 'সত্যিটা শেষ পর্যন্ত দেখুন')
# intro
card(43.3, 51.4, 'স্বাগতম @aminshub', 'আমি আমিন', 'lower', 'info')
title(51.8, 57.8, 'আওতেয়ারোয়া', 'Aotearoa — লম্বা সাদা মেঘের দেশ')
# map
mapsvg = '''<svg viewBox="0 0 1920 1080" class="full"><rect width="1920" height="1080" fill="#0d2a3f"/>
<g fill="none" stroke="#1d4a66" stroke-width="2">''' + ''.join(f'<line x1="0" y1="{y}" x2="1920" y2="{y}"/>' for y in range(60, 1080, 120)) + ''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="1080"/>' for x in range(60, 1920, 120)) + '''</g>
<path id="aus" d="M200,300 C330,220 560,230 700,300 C800,350 860,450 840,560 C820,690 720,760 600,770 C520,780 470,830 400,820 C300,800 230,720 200,640 C160,540 140,400 200,300 Z" fill="#c8b88a" stroke="#fff6e0" stroke-width="4"/>
<text x="470" y="540" fill="#3a2c18" font-size="46" font-family="Hind Siliguri" text-anchor="middle">অস্ট্রেলিয়া</text>
<path id="ni" d="M1300,300 C1330,330 1360,360 1370,420 C1400,440 1450,460 1430,500 C1400,540 1370,560 1340,600 C1320,630 1300,640 1290,600 C1300,560 1290,520 1260,480 C1240,440 1270,400 1260,360 C1255,330 1275,300 1300,300 Z" fill="#7fcf8a" stroke="#ffffff" stroke-width="5"/>
<path id="si" d="M1270,640 C1300,660 1290,700 1260,740 C1230,790 1190,840 1150,880 C1110,920 1060,950 1030,930 C1010,900 1050,860 1080,820 C1120,770 1160,720 1200,690 C1230,660 1250,640 1270,640 Z" fill="#7fcf8a" stroke="#ffffff" stroke-width="5"/>
<circle id="wlg" cx="1300" cy="610" r="12" fill="#ffd24a" stroke="#fff" stroke-width="3"/><circle id="akl" cx="1320" cy="400" r="12" fill="#ff6a4a" stroke="#fff" stroke-width="3"/>
<text id="nzt" x="1450" y="520" fill="#ffffff" font-size="64" font-family="Baloo Da 2" font-weight="800">নিউজিল্যান্ড</text>
<text id="nil" x="1460" y="380" fill="#d6f5dc" font-size="38" font-family="Hind Siliguri">নর্থ আইল্যান্ড</text>
<text id="sil" x="1330" y="720" fill="#d6f5dc" font-size="38" font-family="Hind Siliguri">সাউথ আইল্যান্ড</text>
<text id="pac" x="1560" y="260" fill="#7fb8d8" font-size="36" font-family="Hind Siliguri">প্রশান্ত মহাসাগর</text>
<path id="arc" d="M720,520 Q1000,380 1250,520" fill="none" stroke="#ffd24a" stroke-width="6" stroke-dasharray="14 12"/></svg>'''
svgscene(62.49, 72.9, mapsvg, [
  'tl.fromTo("#aus", {opacity: 0}, {opacity: 1, duration: 0.6}, 62.6);', 'tl.fromTo("#arc", {opacity: 0}, {opacity: 1, duration: 0.6}, 63.6);',
  'tl.fromTo(["#ni", "#si"], {opacity: 0, scale: 0.6, transformOrigin: "50% 50%"}, {opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.7)", stagger: 0.3}, 64.2);',
  'tl.fromTo("#nzt", {opacity: 0, x: 40}, {opacity: 1, x: 0, duration: 0.5}, 65.0);', 'tl.fromTo("#pac", {opacity: 0}, {opacity: 1, duration: 0.5}, 66.0);',
  'tl.fromTo("#nil", {opacity: 0}, {opacity: 1, duration: 0.4}, 70.9);', 'tl.fromTo("#sil", {opacity: 0}, {opacity: 1, duration: 0.4}, 71.6);',
  'tl.fromTo(["#wlg", "#akl"], {scale: 0, transformOrigin: "50% 50%"}, {scale: 1, duration: 0.4, stagger: 0.3}, 66.4);'])
card(73.0, 74.4, '🏛️ রাজধানী: ওয়েলিংটন', '', 'left'); card(74.6, 76.7, '🏙️ সবচেয়ে বড় শহর: অকল্যান্ড', '', 'left')
card(76.9, 82.0, 'জনসংখ্যা: প্রায় ৫২ লাখ', 'ঢাকা শহরের চেয়েও কম', 'left')
card(82.2, 85.3, 'আয়তন: বাংলাদেশের প্রায় ১.৮ গুণ', '২.৬৮ লাখ বর্গকিমি বনাম ১.৪৮ লাখ', 'left')
card(85.5, 90.5, 'ফাঁকা জায়গা · সবুজ মাঠ · পাহাড় · সমুদ্র', '', 'lower')
card(90.8, 97.9, 'মিলফোর্ড সাউন্ড', '“পৃথিবীর অষ্টম আশ্চর্য” — রুডিয়ার্ড কিপলিং', 'left')
card(98.2, 100.9, 'কুইন্সটাউন', 'অ্যাডভেঞ্চারের রাজধানী', 'left')
card(100.6, 105.1, 'বাণিজ্যিক বাঞ্জি জাম্পের শুরু এখানে (১৯৮৮)', 'স্কাইডাইভিংয়ের জন্ম এখানে নয়', 'tr', 'fix')
hob = '''<svg viewBox="0 0 1920 1080" class="full"><defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#f6fbff"/></linearGradient></defs>
<rect width="1920" height="1080" fill="url(#hsky)"/><path d="M0,700 C400,520 900,520 1300,660 C1550,740 1750,700 1920,660 L1920,1080 L0,1080 Z" fill="#7cc46a" stroke="#3a6a2a" stroke-width="5"/>
<path d="M500,700 C600,540 900,540 1000,700 Z" fill="#8fd47a" stroke="#3a6a2a" stroke-width="5"/><circle id="door" cx="750" cy="690" r="80" fill="#2f7a3a" stroke="#3a2c18" stroke-width="8"/><circle cx="750" cy="690" r="10" fill="#e6c86a"/>
<rect x="620" y="560" width="40" height="60" fill="#b0503a"/><circle cx="890" cy="640" r="40" fill="#fff6d8" stroke="#3a2c18" stroke-width="6"/>
<g id="flowers">''' + ''.join(f'<circle cx="{560 + i * 40}" cy="{770 + (i % 2) * 14}" r="10" fill="{["#ff6a8a", "#ffd24a", "#fff"][i % 3]}"/>' for i in range(10)) + '''</g>
<text x="1350" y="420" fill="#2f5a2a" font-size="72" font-family="Baloo Da 2" font-weight="800" text-anchor="middle">হবিটন</text>
<text x="1350" y="490" fill="#3a3a3a" font-size="40" font-family="Hind Siliguri" text-anchor="middle">লর্ড অফ দ্য রিংস · হবিট</text></svg>'''
svgscene(106.0, 111.0, hob, ['tl.fromTo("#door", {scale: 0.5, transformOrigin: "50% 50%"}, {scale: 1, duration: 0.6, ease: "back.out(2)"}, 106.3);'])
kiwi = '''<svg viewBox="0 0 1920 1080" class="full"><rect width="1920" height="1080" fill="#e9f4dc"/><path d="M0,820 L1920,820 L1920,1080 L0,1080 Z" fill="#9ccf7a"/>
<g transform="translate(700,700)"><g id="kiwi"><ellipse cx="0" cy="0" rx="170" ry="125" fill="#8a5a32" stroke="#3a2412" stroke-width="7"/><circle cx="150" cy="-60" r="62" fill="#8a5a32" stroke="#3a2412" stroke-width="7"/>
<circle cx="170" cy="-75" r="9" fill="#111"/><path d="M205,-50 L380,10" stroke="#e6c48a" stroke-width="14" stroke-linecap="round"/>
<g id="kl1"><path d="M-40,110 L-50,200 L-10,205" stroke="#c8a060" stroke-width="12" fill="none" stroke-linecap="round"/></g><g id="kl2"><path d="M40,110 L50,200 L90,205" stroke="#c8a060" stroke-width="12" fill="none" stroke-linecap="round"/></g></g></g>
<g transform="translate(1420,560)"><g id="fruit"><circle r="150" fill="#7a5a2a" stroke="#3a2412" stroke-width="7"/><circle r="128" fill="#9fd45a"/><circle r="40" fill="#f6f0c8"/>''' + ''.join(f'<circle cx="{round(70 * math.cos(i * 0.52), 1)}" cy="{round(70 * math.sin(i * 0.52), 1)}" r="6" fill="#222"/>' for i in range(12)) + '''</g></g>
<text x="960" y="220" fill="#3a2412" font-size="96" font-family="Baloo Da 2" font-weight="800" text-anchor="middle">কিউই 🥝</text>
<text x="960" y="300" fill="#3a3a3a" font-size="44" font-family="Hind Siliguri" text-anchor="middle">মানুষ · জাতীয় পাখি · ফল</text></svg>'''
svgscene(111.2, 119.0, kiwi, ['tl.fromTo("#kiwi", {x: -300}, {x: 0, duration: 3, ease: "power1.out"}, 111.3);', 'tl.fromTo("#kl1", {rotation: -12, transformOrigin: "0 0"}, {rotation: 12, duration: 0.25, repeat: 11, yoyo: true}, 111.3);', 'tl.fromTo("#kl2", {rotation: 12, transformOrigin: "0 0"}, {rotation: -12, duration: 0.25, repeat: 11, yoyo: true}, 111.3);', 'tl.fromTo("#fruit", {scale: 0, transformOrigin: "50% 50%"}, {scale: 1, duration: 0.6, ease: "back.out(2)"}, 112.0);'])
card(119.3, 126.0, 'মাওরি সম্প্রদায়', 'সংস্কৃতি · হাকা নাচ · আতিথেয়তা', 'left')
card(128.0, 132.6, 'ভাষা: ইংরেজি · মাওরি · NZ সাইন ল্যাঙ্গুয়েজ', '', 'lower')
card(133.0, 142.1, 'বন্ধুত্বপূর্ণ · শান্ত · সাহায্যপ্রবণ 😊', '', 'lower')
card(142.5, 149.2, '১৮৯৩', 'বিশ্বে প্রথম — নারীর ভোটাধিকার', 'left', 'big')
card(149.6, 154.6, '☀️ সবার আগে সূর্যোদয়', 'পৃথিবীর প্রথম দেশগুলোর একটা', 'left')
card(158.6, 162.5, 'জ্যাম নেই · হর্ন নেই · ধুলো নেই', '', 'lower')
card(163.1, 167.1, 'পরিষ্কার বাতাস ও পানি 💧', '', 'left'); card(167.5, 174.4, 'নিরাপদ দেশ 🛡️', '', 'left'); card(175.0, 181.5, 'ওয়ার্ক-লাইফ ব্যালান্স 👨‍👩‍👧', '', 'left')
card(183.9, 192.9, 'ওয়েলিংটন 🌬️', 'পৃথিবীর অন্যতম বাতাসের শহর', 'left')
card(193.2, 202.6, 'একদিনে চার ঋতু', '☀️ রোদ · 🌧️ বৃষ্টি · ❄️ ঠান্ডা', 'center', 'big')
card(203.0, 210.2, 'টাকা-পয়সা 💰', 'সুন্দর, কিন্তু সস্তা না', 'left', 'big')
card(210.6, 218.2, 'অকল্যান্ডে ১ বেডরুম', 'মাসে প্রায় NZ$১,৮০০–২,২০০', 'left')
card(218.5, 221.0, '☕ কফি: NZ$৫–৬', '', 'left')
card(221.4, 228.5, 'মাসিক খরচ (একজন)', 'প্রায় ২–২.৫ লাখ টাকা · আনুমানিক', 'left')
card(228.9, 238.6, 'সর্বনিম্ন মজুরি', 'NZ$২৩.৯৫/ঘণ্টা (১ এপ্রিল ২০২৬)', 'left')
for k, (a, b, t) in enumerate([(239.0, 241.4, '🐄 ডেইরি ও কৃষি'), (241.8, 245.3, '🏗️ ট্যুরিজম · কনস্ট্রাকশন'), (245.5, 250.3, '🩺 নার্স · কেয়ারগিভার · 💻 আইটি')]): card(a, b, t, '', 'left')
card(251.6, 260.2, 'ভেড়া প্রায় ২.৩ কোটি · মানুষ ~৫২ লাখ', 'জনপ্রতি ~৪.৫টি · সূত্র: Stats NZ (২০২৪–২৫)', 'tr', 'fix')
card(260.6, 266.0, 'দুধ ও মাখন যায় সারা পৃথিবীতে 🧈', '', 'lower')
card(266.4, 276.4, '🎓 পড়াশোনা', 'অকল্যান্ড ইউনিভার্সিটি — বিশ্ব র‍্যাঙ্কিংয়ে', 'left')
card(276.8, 284.2, 'স্টুডেন্ট ভিসা → কাজের ভিসা → স্থায়ী', 'পড়ার পাশাপাশি পার্টটাইম কাজ', 'lower')
card(284.6, 294.6, '⚠️ খরচ বেশি', 'অফিশিয়াল তথ্য যাচাই করুন: immigration.govt.nz', 'left')
card(295.0, 305.9, 'পরিবার একসাথে · শক্তিশালী পাসপোর্ট 🛂', '', 'lower')
card(306.4, 309.8, 'শেষ সত্যিটা…', '', 'left', 'big')
for k, t in enumerate(['✅ সুন্দর প্রকৃতি', '✅ নিরাপদ জীবন', '✅ ভালো শিক্ষা', '✅ পরিষ্কার পরিবেশ', '✅ শান্ত মানুষ']):
    i = nid('p'); els.append(f'<div id="{i}" class="clip pro" data-start="{311.4 + k * 1.2:.2f}" data-duration="{319.0 - 311.4 - k * 1.2:.2f}" style="top:{220 + k * 92}px"><div class="in" id="{i}i">{t}</div></div>'); tl.append(f'tl.fromTo("#{i}i", {{opacity: 0, x: -60}}, {{opacity: 1, x: 0, duration: 0.35, ease: "power3.out"}}, {311.4 + k * 1.2:.2f});')
card(319.9, 322.6, '❌ পৃথিবীর একদম শেষ প্রান্তে', '', 'left')
card(323.2, 328.5, 'সরাসরি ফ্লাইট নেই', 'এক স্টপে সাধারণত ~১৬–১৮ ঘণ্টা · সূত্র: Rome2rio, Cheapflights', 'tr', 'fix')
card(328.8, 333.0, '❌ সবকিছুর দাম বেশি', 'বিশেষ করে বাড়ি ভাড়া', 'left'); card(333.3, 336.3, '❌ ভূমিকম্প-প্রবণ', '', 'left')
card(336.7, 343.5, '❌ প্রথম প্রথম একা লাগে', 'পরিবার, বন্ধু, দেশি খাবার থেকে দূরে', 'left')
title(343.9, 353.9, 'স্বপ্নের দেশ, কিন্তু সবার জন্য না', 'শান্ত জীবন · প্রকৃতি · পরিশ্রমী মানুষের জন্য পারফেক্ট')
card(357.2, 364.0, 'আপনি কি নিউজিল্যান্ডে যেতে চান?', 'কমেন্টে জানান 💬', 'left', 'big')
card(364.4, 375.9, 'কমেন্টে লিখুন: “নিউজিল্যান্ড”', 'পড়াশোনা · ভিসা · খরচ — পরের ভিডিও', 'left', 'big')
card(376.3, 386.3, '👍 লাইক · 🔔 সাবস্ক্রাইব', '@aminshub', 'left', 'big')

overlay = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; }}
    @font-face {{ font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    #logo {{ position: absolute; left: 44px; top: 36px; width: 112px; height: 112px; z-index: 20; border-radius: 50%; box-shadow: 0 0 0 5px #ffffff, 0 6px 18px rgba(0,0,0,.35); }}
    .full {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
    .scene {{ position: absolute; inset: 0; z-index: 2; }}
    .card {{ position: absolute; z-index: 5; }}
    .card .in {{ background: rgba(10,22,20,.78); border-left: 10px solid #e6c34a; border-radius: 18px; padding: 22px 34px; color: #fff; box-shadow: 0 12px 40px rgba(0,0,0,.35); }}
    .card .t {{ font-family: "Baloo Da 2", sans-serif; font-weight: 800; font-size: 58px; line-height: 1.2; }}
    .card .s {{ font-family: "Hind Siliguri", sans-serif; font-weight: 600; font-size: 34px; color: #f3e7a6; margin-top: 6px; }}
    .card.left {{ left: 120px; top: 200px; max-width: 1100px; }}
    .card.lower {{ left: 50%; top: 170px; transform: translateX(-50%); }}
    .card.center {{ left: 50%; top: 300px; transform: translateX(-50%); text-align: center; }}
    .card.tr {{ right: 60px; top: 40px; max-width: 760px; }}
    .card.big .t {{ font-size: 86px; }}
    .card.fix .in {{ background: rgba(255,246,242,.96); border-left-color: #c0392b; color: #6a1a12; }}
    .card.fix .t {{ font-size: 44px; }} .card.fix .s {{ color: #5a4a3a; font-size: 30px; }}
    .tag {{ display: inline-block; background: #c0392b; color: #fff; font-family: "Hind Siliguri"; font-size: 30px; padding: 2px 14px; border-radius: 14px; margin-bottom: 8px; }}
    .title {{ position: absolute; inset: 0; z-index: 4; display: flex; align-items: center; justify-content: center; }}
    .title .in {{ text-align: center; background: rgba(0,0,0,.35); padding: 40px 70px; border-radius: 30px; }}
    .title .t {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 120px; color: #fff; text-shadow: 0 8px 30px rgba(0,0,0,.6); }}
    .title .s {{ font-family: "Hind Siliguri"; font-weight: 600; font-size: 44px; color: #f3e7a6; }}
    .pro {{ position: absolute; left: 140px; z-index: 5; }}
    .pro .in {{ font-family: "Baloo Da 2"; font-weight: 800; font-size: 60px; color: #fff; background: rgba(10,40,24,.72); padding: 8px 30px; border-radius: 14px; }}
  </style>
  <div id="root" data-composition-id="overlay" data-width="1920" data-height="1080">
    <img id="logo" src="assets/logo_round.png" alt="logo" />
    {chr(10).join('    ' + e for e in els).strip()}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + t for t in tl).strip()}
    window.__timelines["overlay"] = tl;
  </script>
</template>
'''
open(ROOT + r"\compositions\overlay.html", 'w', encoding='utf-8').write(overlay)

# ---------- Captions (two-line style from the channel's earlier video) ----------
def syl(w):
    vs = len(re.findall(r"[\u0985-\u0994\u09be-\u09cc]", w)); cons = len(re.findall(r"[\u0995-\u09b9\u09ce\u09dc\u09dd\u09df]", w)); signs = len(re.findall(r"[\u09be-\u09cc]", w)); has = w.count("\u09cd")
    return max(1, vs + (max(0, cons - has - signs) + 1) // 2) + len(re.findall(r"[A-Za-z0-9০-৯]", w)) // 3
pieces = json.load(open(r"C:\Meftahul Amin\shorts\nz\work\pieces.json", encoding='utf-8'))
groups = []
for a, b, text in pieces:
    ws = text.split(); sy = [syl(w) for w in ws]; T = sum(sy)
    chunks = []; cur = []
    for w, s in zip(ws, sy):
        cur.append((w, s))
        if len(cur) >= 8 or (w.endswith((',', '।', '?', '!')) and len(cur) >= 4): chunks.append(cur); cur = []
    if cur:
        if chunks and len(cur) <= 2: chunks[-1] += cur
        else: chunks.append(cur)
    t = a
    for ch in chunks:
        d = (b - a) * sum(s for _, s in ch) / T; groups.append((t, t + d, [w for w, _ in ch])); t += d
cels, ctl = [], []
for i, (s, e, ws) in enumerate(groups):
    e2 = min(e + 0.15, groups[i + 1][0] - 0.02) if i + 1 < len(groups) else min(e + 0.3, DUR)
    h = (len(ws) + 1) // 2
    l1 = html.escape(' '.join(ws[:h])); l2 = html.escape(' '.join(ws[h:]))
    cels.append(f'<div id="k{i}" class="clip cap" data-start="{s:.3f}" data-duration="{max(0.2, e2 - s):.3f}"><div class="ci" id="k{i}i"><div class="l1">{l1}</div>' + (f'<div class="l2">{l2}</div>' if l2 else '') + '</div></div>')
    ctl.append(f'tl.fromTo("#k{i}i", {{opacity: 0, y: 14}}, {{opacity: 1, y: 0, duration: 0.14, ease: "power2.out"}}, {s:.3f});')
caps = f'''<template>
  <style>
    @font-face {{ font-family: "Baloo Da 2"; src: url("assets/fonts/BalooDa2-wght.ttf") format("truetype"); font-weight: 400 800; }}
    @font-face {{ font-family: "Hind Siliguri"; src: url("assets/fonts/HindSiliguri-SemiBold.ttf") format("truetype"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; }}
    .cap {{ position: absolute; left: 0; width: 100%; top: 760px; text-align: center; }}
    .ci {{ display: inline-block; text-align: left; }}
    .l1 {{ font-family: "Hind Siliguri", sans-serif; font-weight: 600; font-size: 64px; line-height: 1.25; color: #ffffff; text-shadow: 0 3px 0 #000, 0 0 12px rgba(0,0,0,.85); -webkit-text-stroke: 3px #000; paint-order: stroke fill; }}
    .l2 {{ font-family: "Baloo Da 2", sans-serif; font-weight: 800; font-size: 70px; line-height: 1.2; color: #f3ea9a; margin-left: 160px; text-shadow: 0 4px 0 #000, 0 0 12px rgba(0,0,0,.85); -webkit-text-stroke: 4px #000; paint-order: stroke fill; }}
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
print('videos', len(vids), 'overlay els', len(els), 'caption groups', len(groups), 'missing', sorted(set(sum([p[2] for p in PLAN if p[0] != 'HOST'], [])) - CLIPS))
