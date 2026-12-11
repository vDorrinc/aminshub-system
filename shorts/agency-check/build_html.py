#!/usr/bin/env python3
"""Breaking Update style (style 13) in Amin's Hub brand colours.
Short: এজেন্সি আসল নাকি ভুয়া? ৩ ধাপে যাচাই.  Writes hf/index.html from timing.json."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, 'timing.json'), encoding='utf-8'))
DUR = round(T['total'] + 1.6, 2)
SEC = {s['sec']: s for s in T['sections']}
WORDS = T['words']

# caption groups: <=3 words, break after punctuation
groups, cur = [], []
for w in WORDS:
    cur.append(w)
    if len(cur) == 3 or w['w'][-1] in '।?,' :
        groups.append(cur); cur = []
if cur: groups.append(cur)
for i, g in enumerate(groups):
    g_end = groups[i + 1][0]['s'] if i + 1 < len(groups) and groups[i + 1][0]['s'] - g[-1]['e'] < 0.6 else g[-1]['e'] + 0.25
    for w in g: w['gend'] = round(g_end, 3)

cap_html = []
for i, g in enumerate(groups):
    spans = ''.join(f'<span id="w{i}_{k}">{w["w"]}</span> ' for k, w in enumerate(g))
    cap_html.append(f'<div class="cap" id="cap{i}">{spans.strip()}</div>')

data = {'groups': [[{'s': w['s'], 'e': w['e']} for w in g] for g in groups],
        'gend': [g[-1]['gend'] for g in groups],
        'words': [[w['s'], w['e']] for w in WORDS]}

G, GOLD = '#072016', '#E7C037'

html = f'''<!doctype html>
<html lang="bn">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face {{ font-family: Ador; src: url("assets/fonts/ador-bold.ttf"); font-weight: 700; }}
@font-face {{ font-family: Ador; src: url("assets/fonts/ador-semi.ttf"); font-weight: 600; }}
:root {{ --g: {G}; --g2: #0f3a28; --gold: {GOLD}; --gold2: #F1C839; --ink: #fff; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:var(--g); }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Ador, sans-serif; font-weight:700; color:var(--ink); }}
.layer {{ position:absolute; inset:0; }}
#bg {{ background:
   radial-gradient(ellipse 70% 45% at 50% 48%, #11432e 0%, rgba(7,32,22,0) 70%),
   repeating-linear-gradient(135deg, rgba(231,192,55,.045) 0 2px, transparent 2px 46px), var(--g); }}
#bgGrid {{ position:absolute; left:-200px; right:-200px; bottom:0; height:520px; perspective:600px; overflow:hidden; }}
#bgGrid .plane {{ position:absolute; left:0; right:0; bottom:-200px; height:900px; transform-origin:50% 100%; transform:rotateX(68deg);
   background-image: linear-gradient(rgba(231,192,55,.22) 2px, transparent 2px), linear-gradient(90deg, rgba(231,192,55,.22) 2px, transparent 2px);
   background-size: 90px 90px; -webkit-mask-image: linear-gradient(to top, #000 10%, transparent 85%); mask-image: linear-gradient(to top, #000 10%, transparent 85%); }}
/* brand bar */
#logo {{ position:absolute; left:54px; top:64px; width:150px; height:150px; border-radius:50%; border:6px solid #fff; background:#fff; overflow:hidden; box-shadow:0 8px 30px rgba(0,0,0,.4); }}
#logo img {{ width:100%; height:100%; object-fit:cover; }}
#brandTxt {{ position:absolute; left:226px; top:82px; }}
#brandTxt .a {{ font-size:54px; line-height:1.1; }}
#brandTxt .b {{ font-size:36px; color:var(--gold); font-weight:600; }}
#ticker {{ position:absolute; left:0; right:0; top:252px; height:64px; background:var(--gold); color:var(--g); overflow:hidden; }}
#tickTrack {{ position:absolute; left:0; top:6px; white-space:nowrap; font-size:40px; }}
#tickLabel {{ position:absolute; left:0; top:0; height:64px; padding:6px 26px 0 30px; background:#fff; color:var(--g); font-size:40px; z-index:2; }}
/* host pip */
#pip {{ position:absolute; right:52px; top:350px; width:250px; height:250px; border-radius:50%; border:8px solid var(--gold); overflow:hidden; background:#f1e6d2; box-shadow:0 14px 40px rgba(0,0,0,.5); opacity:0; }}
#pip img {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transform:scale(1.08) translateY(6px); }}
#pipTalk {{ opacity:0; }}
#pipTag {{ position:absolute; right:52px; top:612px; width:250px; text-align:center; font-size:30px; color:var(--gold); opacity:0; }}
/* common */
.pill {{ position:absolute; left:60px; top:376px; padding:10px 40px 4px; background:var(--gold); color:var(--g); font-size:72px; border-radius:14px; box-shadow:0 10px 0 #b8952a; opacity:0; }}
.head {{ position:absolute; left:60px; right:130px; text-align:center; font-size:92px; line-height:1.15; opacity:0; text-shadow:0 6px 24px rgba(0,0,0,.45); }}
.head.narrow {{ right:330px; text-align:left; font-size:84px; }}
.head .gold {{ color:var(--gold); }}
.card {{ position:absolute; left:60px; right:130px; background:#fff; color:#15251d; border-radius:26px; padding:26px 34px 22px; box-shadow:0 18px 50px rgba(0,0,0,.45); opacity:0; }}
.note {{ position:absolute; font-size:28px; color:rgba(255,255,255,.7); font-weight:600; opacity:0; }}
/* s1 */
.cmt {{ display:flex; gap:24px; align-items:center; }}
.cmt .av {{ flex:0 0 92px; height:92px; border-radius:50%; background:#3d6b55; color:#fff; font-size:50px; text-align:center; line-height:100px; }}
.cmt .who {{ font-size:30px; color:#6b7c73; font-weight:600; }}
.cmt .txt {{ font-size:54px; line-height:1.2; }}
#stamp {{ position:absolute; left:300px; top:1095px; padding:14px 40px 6px; border:8px solid var(--gold); color:var(--gold); font-size:66px; border-radius:16px; transform:rotate(-8deg); background:rgba(7,32,22,.85); opacity:0; }}
#noName {{ position:absolute; left:60px; right:130px; top:700px; text-align:center; opacity:0; }}
#noName .big {{ font-size:120px; position:relative; display:inline-block; }}
#strike {{ position:absolute; left:-20px; right:-20px; top:52%; height:16px; background:var(--gold); transform-origin:0 50%; border-radius:8px; }}
#noName .sub {{ font-size:58px; color:var(--gold); margin-top:20px; }}
#three {{ position:absolute; left:0; right:70px; top:760px; text-align:center; opacity:0; }}
#three .n {{ font-size:360px; line-height:1; color:var(--gold); text-shadow:0 14px 0 #b8952a; }}
#three .t {{ font-size:110px; margin-top:-30px; }}
/* s2 certificate */
#cert {{ top:720px; background:#fbf7ea; border:10px double var(--gold); padding:34px 40px; }}
#cert .ct {{ font-size:58px; text-align:center; color:var(--g); margin-bottom:22px; }}
#cert .row {{ font-size:46px; padding:12px 18px; border-radius:12px; color:#33463c; font-weight:600; margin:6px 0; }}
#cert .row b {{ color:#15251d; }}
#rlRow {{ position:relative; }}
#rlGlow {{ position:absolute; inset:0; border-radius:12px; border:6px solid var(--gold); background:rgba(231,192,55,.25); opacity:0; }}
#seal {{ position:absolute; right:34px; bottom:26px; width:120px; height:120px; border-radius:50%; background:var(--gold); color:var(--g); font-size:30px; text-align:center; padding-top:40px; border:6px solid #b8952a; }}
#okBadge {{ top:1150px; background:var(--g2); color:#fff; border:5px solid var(--gold); font-size:46px; text-align:center; }}
#okBadge span {{ color:var(--gold); }}
/* s3 browser */
#browser {{ top:745px; padding:0; overflow:hidden; }}
#browser .bar {{ background:#e4e9e6; padding:20px 26px; display:flex; align-items:center; gap:14px; }}
#browser .dot {{ width:22px; height:22px; border-radius:50%; background:#c4ccc8; }}
#browser .url {{ flex:1; margin-left:14px; background:#fff; border-radius:40px; height:70px; position:relative; overflow:hidden; font-size:44px; color:#15251d; }}
#browser .url span {{ position:absolute; left:30px; top:12px; white-space:nowrap; }}
#url1 {{ clip-path: inset(0 100% 0 0); }}
#url2 {{ opacity:0; }}
#browser .ph {{ background:var(--g); color:#fff; font-size:44px; padding:20px 30px 14px; }}
#browser .body {{ padding:26px 30px 34px; }}
#browser .search {{ border:4px solid #c4ccc8; border-radius:14px; height:84px; font-size:46px; padding:14px 22px; color:#15251d; position:relative; }}
#q {{ clip-path: inset(0 100% 0 0); display:inline-block; }}
#browser .res {{ margin-top:24px; display:flex; justify-content:space-between; align-items:center; font-size:42px; color:#33463c; font-weight:600; }}
#status {{ background:var(--g); color:var(--gold); padding:10px 24px 4px; border-radius:40px; font-size:42px; opacity:0; }}
#browser .ln {{ height:26px; border-radius:13px; background:#e9eeeb; margin-top:18px; }}
/* s4 */
.xrow {{ position:absolute; left:120px; right:120px; font-size:64px; display:flex; align-items:center; gap:26px; opacity:0; }}
.xrow .bx {{ flex:0 0 74px; height:74px; border:7px solid var(--gold); border-radius:14px; color:var(--gold); text-align:center; line-height:68px; font-size:58px; }}
#warn {{ position:absolute; left:60px; right:130px; top:790px; height:420px; border:10px solid var(--gold); border-radius:30px; background:rgba(15,58,40,.92); opacity:0; }}
#pass {{ position:absolute; left:100px; top:50px; width:190px; height:260px; background:#123d2a; border:6px solid #0a2a1c; border-radius:18px; box-shadow:inset 0 0 0 6px #1b5038; }}
#pass .em {{ position:absolute; left:45px; top:60px; width:100px; height:100px; border-radius:50%; border:8px solid var(--gold); }}
#pass .pt {{ position:absolute; left:0; right:0; top:184px; text-align:center; color:var(--gold); font-size:30px; }}
#cash {{ position:absolute; right:90px; top:90px; width:290px; height:180px; }}
#cash .note2 {{ position:absolute; width:260px; height:140px; background:#cfe5c4; border:6px solid #6f9c62; border-radius:12px; color:#2e5a24; font-size:80px; text-align:center; line-height:136px; }}
#bigX {{ position:absolute; left:0; right:0; top:0; height:330px; text-align:center; font-size:380px; line-height:330px; color:var(--gold); text-shadow:0 0 30px rgba(0,0,0,.6); }}
#warnTxt {{ position:absolute; left:0; right:0; bottom:26px; text-align:center; font-size:62px; }}
/* s5 */
#list {{ top:780px; }}
#list .li {{ font-size:50px; padding:6px 6px; display:flex; gap:22px; align-items:center; border-bottom:3px solid #eef1ef; }}
#list .tk {{ flex:0 0 60px; height:60px; border-radius:50%; background:#e6ebe8; color:#fff; text-align:center; line-height:62px; font-size:44px; }}
#list .lt {{ text-align:center; font-size:40px; color:var(--g); margin-top:14px; }}
#end {{ position:absolute; inset:0; background:var(--g); opacity:0; }}
#endLogo {{ position:absolute; left:370px; top:430px; width:340px; height:340px; border-radius:50%; border:12px solid #fff; overflow:hidden; background:#fff; }}
#endLogo img {{ width:100%; height:100%; object-fit:cover; }}
#endName {{ position:absolute; left:0; right:0; top:800px; text-align:center; font-size:110px; }}
#endSub {{ position:absolute; left:0; right:0; top:930px; text-align:center; font-size:46px; color:var(--gold); font-weight:600; }}
#followBtn {{ position:absolute; left:290px; top:1020px; width:500px; height:120px; border-radius:60px; background:var(--gold); color:var(--g); font-size:64px; text-align:center; line-height:128px; }}
#followDone {{ position:absolute; inset:0; border-radius:60px; background:#fff; color:var(--g); opacity:0; }}
#cursor {{ position:absolute; left:640px; top:1230px; width:70px; height:96px; opacity:0; filter:drop-shadow(0 4px 8px rgba(0,0,0,.5)); }}
#disc {{ position:absolute; left:80px; right:80px; top:1190px; text-align:center; font-size:34px; line-height:1.35; color:rgba(255,255,255,.75); font-weight:600; }}
/* captions */
#caps {{ position:absolute; left:60px; right:130px; top:1290px; height:120px; }}
.cap {{ position:absolute; left:0; right:0; top:0; text-align:center; font-size:66px; line-height:1.2; opacity:0;
   text-shadow: -4px -4px 0 #04130d, 4px -4px 0 #04130d, -4px 4px 0 #04130d, 4px 4px 0 #04130d, 0 6px 18px rgba(0,0,0,.6); }}
.cap span.on {{ color:var(--gold); }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div id="bgL" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="0">
    <div id="bg" class="layer"></div>
    <div id="bgGrid" data-layout-allow-overflow><div class="plane" id="plane"></div></div>
  </div>

  <!-- S1 hook -->
  <div id="s1" class="clip layer" data-start="0" data-duration="{SEC[2]['s']}" data-track-index="1">
    <div class="pill" id="s1pill">আপনার প্রশ্ন</div>
    <div class="card" id="c1" style="top:510px"><div class="cmt"><div class="av">দ</div><div><div class="who">একজন দর্শক • কমেন্ট</div><div class="txt">কোন এজেন্সি ভালো?</div></div></div></div>
    <div class="card" id="c2" style="top:695px"><div class="cmt"><div class="av" style="background:#5a7f3e">ক</div><div><div class="who">আরেকজন দর্শক</div><div class="txt">কোন এজেন্সির সাথে কথা বলবো?</div></div></div></div>
    <div class="card" id="c3" style="top:880px"><div class="cmt"><div class="av" style="background:#8a6d1f">স</div><div><div class="who">আরেকজন দর্শক</div><div class="txt">ভালো এজেন্সি আর কত টাকা লাগবে?</div></div></div></div>
    <div id="stamp">সবচেয়ে বেশি প্রশ্ন</div>
    <div id="noName"><div class="big">এজেন্সির নাম<div id="strike"></div></div><div class="sub">আমরা কারো নাম সুপারিশ করি না</div></div>
    <div class="head narrow" id="s1h" style="top:600px">আসল এজেন্সি চেনার</div>
    <div id="three"><div class="n">৩</div><div class="t">ধাপ</div></div>
  </div>

  <!-- S2 step 1 -->
  <div id="s2" class="clip layer" data-start="{SEC[2]['s']}" data-duration="{round(SEC[3]['s']-SEC[2]['s'],3)}" data-track-index="1">
    <div class="pill" id="s2pill">ধাপ ১</div>
    <div class="head" id="s2h" style="top:600px"><span class="gold">RL নম্বর</span> চান</div>
    <div class="card" id="cert"><div style="position:absolute;right:22px;top:10px;font-size:26px;color:#8a978f;font-weight:600">নমুনা ছবি</div><div class="ct">রিক্রুটিং লাইসেন্স</div>
      <div class="row">এজেন্সির নাম: <b>………………</b></div>
      <div class="row" id="rlRow"><div id="rlGlow"></div>লাইসেন্স নং: <b>RL-০০০০</b></div>
      <div class="row">মেয়াদ: <b>………………</b></div>
      <div id="seal">সরকারি</div></div>
    <div class="card" id="okBadge">সরকারি লাইসেন্স থাকলে <span>RL নম্বর থাকবেই</span></div>
  </div>

  <!-- S3 step 2 -->
  <div id="s3" class="clip layer" data-start="{SEC[3]['s']}" data-duration="{round(SEC[4]['s']-SEC[3]['s'],3)}" data-track-index="1">
    <div class="pill" id="s3pill">ধাপ ২</div>
    <div class="head narrow" id="s3h" style="top:560px">তালিকায় <span class="gold">মিলিয়ে দেখুন</span></div>
    <div class="card" id="browser">
      <div class="bar"><div class="dot"></div><div class="dot"></div><div class="dot"></div>
        <div class="url"><span id="url1">bmet.gov.bd</span><span id="url2">baira.org.bd</span></div></div>
      <div class="ph">রিক্রুটিং এজেন্সির তালিকা</div>
      <div class="body"><div class="search">🔍 <span id="q">RL-০০০০</span></div>
        <div class="res"><span>RL-০০০০ • এজেন্সি</span><span id="status">লাইসেন্স: চালু ✓</span></div>
        <div style="margin-top:22px;font-size:28px;color:#8a978f;font-weight:600">নমুনা ছবি • আসল সাইটে নিজে দেখুন</div></div>
    </div>
  </div>

  <!-- S4 step 3 -->
  <div id="s4" class="clip layer" data-start="{SEC[4]['s']}" data-duration="{round(SEC[5]['s']-SEC[4]['s'],3)}" data-track-index="1">
    <div class="pill" id="s4pill">ধাপ ৩</div>
    <div class="xrow" id="x1" style="top:520px"><div class="bx">✕</div>লাইসেন্স যাচাই ছাড়া</div>
    <div class="xrow" id="x2" style="top:640px"><div class="bx">✕</div>লিখিত চুক্তি ছাড়া</div>
    <div id="warn"><div id="pass"><div class="em"></div><div class="pt">পাসপোর্ট</div></div>
      <div id="cash"><div class="note2" style="left:30px;top:0">৳</div><div class="note2" style="left:0;top:30px">৳</div></div>
      <div id="bigX">✕</div><div id="warnTxt">টাকা বা পাসপোর্ট <span style="color:var(--gold)">দেবেন না</span></div></div>
  </div>

  <!-- S5 outro -->
  <div id="s5" class="clip layer" data-start="{SEC[5]['s']}" data-duration="{round(DUR-SEC[5]['s'],3)}" data-track-index="1">
    <div class="head narrow" id="s5h" style="top:600px;font-size:76px">বিদেশ যেতে <span class="gold">কী কী কাগজ</span> লাগে?</div>
    <div class="card" id="list">
      <div class="li"><div class="tk" id="t1">✓</div>পাসপোর্ট</div>
      <div class="li"><div class="tk" id="t2">✓</div>ভিসা ও চাকরির চুক্তি</div>
      <div class="li"><div class="tk" id="t3">✓</div>মেডিকেল ও ট্রেনিং</div>
      <div class="li" style="border:0"><div class="tk" id="t4">✓</div>বিএমইটি ছাড়পত্র</div>
      <div class="lt" id="lt">পুরো চেকলিস্ট আমাদের চ্যানেলে</div>
    </div>
    <div id="end"><div id="endLogo"><img src="assets/logo_round.png"></div>
      <div id="endName">Amin's Hub</div><div id="endSub">প্রবাসীদের জন্য সঠিক তথ্য</div>
      <div id="followBtn">ফলো করুন<div id="followDone">✓ ফলো করা হলো</div></div>
      <svg id="cursor" viewBox="0 0 70 96"><path d="M6 4 L6 78 L24 62 L36 90 L48 84 L36 57 L60 57 Z" fill="#fff" stroke="#072016" stroke-width="5" stroke-linejoin="round"/></svg>
      <div id="disc">আমরা কোনো এজেন্সি নই<br>সিদ্ধান্তের আগে সরকারি সূত্রে যাচাই করুন</div></div>
  </div>

  <!-- persistent brand + host + captions -->
  <div id="brand" class="clip layer" data-start="0" data-duration="{DUR}" data-track-index="2">
    <div id="ticker" data-layout-allow-overlap data-layout-allow-overflow><div id="tickLabel">প্রবাসী আপডেট</div>
      <div id="tickTrack">{'  •  '.join(['কমেন্টের প্রশ্নের উত্তর', 'এজেন্সি যাচাই করুন', 'চুক্তি ছাড়া টাকা নয়', 'সরকারি সূত্রে যাচাই'] * 4)}</div></div>
    <div id="logo"><img src="assets/logo_round.png"></div>
    <div id="brandTxt"><div class="a">Amin's Hub</div><div class="b">প্রবাসীদের জন্য তথ্য</div></div>
    <div id="pip" data-layout-allow-overflow><img src="assets/host_calm.png"><img id="pipTalk" src="assets/host_talk.png"></div>
    <div id="caps">{''.join(cap_html)}</div>
  </div>
</div>
<script>
const D = {json.dumps(data)};
const S = {json.dumps({k: v['s'] for k, v in SEC.items()})};
const DUR = {DUR};
const tl = gsap.timeline({{ paused: true }});
const pop = (sel, t, from) => tl.fromTo(sel, Object.assign({{opacity:0, scale:.6}}, from||{{}}), {{opacity:1, scale:1, x:0, y:0, duration:.32, ease:"back.out(2)"}}, t);
const slam = (sel, t) => tl.fromTo(sel, {{opacity:0, x:-500}}, {{opacity:1, x:0, duration:.28, ease:"power4.out"}}, t);
const fadeUp = (sel, t) => tl.fromTo(sel, {{opacity:0, y:40}}, {{opacity:1, y:0, duration:.35, ease:"power3.out"}}, t);
const out = (sel, t) => tl.to(sel, {{opacity:0, y:-30, duration:.22, ease:"power2.in"}}, t);

// background drift + ticker
tl.fromTo("#plane", {{backgroundPosition:"0px 0px"}}, {{backgroundPosition:"0px 900px", duration:DUR, ease:"none"}}, 0);
tl.fromTo("#tickTrack", {{x:330}}, {{x:-2600, duration:DUR, ease:"none"}}, 0);
tl.fromTo("#logo", {{scale:0, rotation:-90}}, {{scale:1, rotation:0, duration:.5, ease:"back.out(1.8)"}}, 0);
fadeUp("#brandTxt", .1);

// S1
slam("#s1pill", 0.0);
pop("#c1", 0.25);
pop("#c2", 1.85);
pop("#c3", 2.85);
tl.fromTo("#stamp", {{opacity:0, scale:2.4, rotation:-8}}, {{opacity:1, scale:1, rotation:-8, duration:.25, ease:"power4.in"}}, 3.5);
out(["#c1","#c2","#c3","#stamp","#s1pill"], 4.85);
fadeUp("#noName", 5.1);
tl.fromTo("#strike", {{scaleX:0}}, {{scaleX:1, duration:.3, ease:"power2.out"}}, 6.3);
out("#noName", 6.85);
fadeUp("#s1h", 7.1);
tl.fromTo("#three", {{opacity:0, scale:.3}}, {{opacity:1, scale:1, duration:.4, ease:"back.out(2.2)"}}, 8.95);

// S2
const s2 = S[2];
slam("#s2pill", s2);
fadeUp("#s2h", s2 + 0.85);
pop("#cert", s2 + 1.3, {{y:120}});
tl.fromTo("#rlGlow", {{opacity:0}}, {{opacity:1, duration:.2, repeat:3, yoyo:true}}, s2 + 2.05);
tl.set("#rlGlow", {{opacity:1}}, s2 + 2.9);
pop("#okBadge", s2 + 3.75, {{y:80}});

// S3
const s3 = S[3];
slam("#s3pill", s3);
fadeUp("#s3h", s3 + 0.9);
pop("#browser", s3 + 1.4, {{y:120}});
tl.to("#url1", {{clipPath:"inset(0 0% 0 0)", duration:.6, ease:"steps(11)"}}, s3 + 2.5);
tl.to("#q", {{clipPath:"inset(0 0% 0 0)", duration:.5, ease:"steps(7)"}}, s3 + 3.2);
tl.to("#url1", {{opacity:0, y:-60, duration:.2}}, s3 + 4.9);
tl.fromTo("#url2", {{opacity:0, y:60}}, {{opacity:1, y:0, duration:.25}}, s3 + 4.95);
pop("#status", s3 + 6.35);

// S4
const s4 = S[4];
slam("#s4pill", s4);
tl.fromTo("#x1", {{opacity:0, x:200}}, {{opacity:1, x:0, duration:.3, ease:"power3.out"}}, s4 + 1.1);
tl.fromTo("#x2", {{opacity:0, x:200}}, {{opacity:1, x:0, duration:.3, ease:"power3.out"}}, s4 + 3.1);
pop("#warn", s4 + 3.6, {{y:120}});
tl.fromTo("#bigX", {{scale:0}}, {{scale:1, duration:.25, ease:"back.out(3)"}}, s4 + 4.55);

// S5
const s5 = S[5];
fadeUp("#s5h", s5 + 0.05);
pop("#list", s5 + 1.0, {{y:120}});
["#t1","#t2","#t3","#t4"].forEach((id, i) => tl.to(id, {{backgroundColor:"#072016", color:"#E7C037", duration:.15}}, s5 + 1.3 + i*.3));
pop("#lt", s5 + 2.2);
out(["#s5h","#list"], s5 + 3.8);
tl.to("#end", {{opacity:1, duration:.35}}, s5 + 3.95);
tl.fromTo("#endLogo", {{scale:.4, rotation:-120}}, {{scale:1, rotation:0, duration:.6, ease:"back.out(1.6)"}}, s5 + 4.0);
fadeUp("#endName", s5 + 4.3);
fadeUp("#endSub", s5 + 4.45);
pop("#followBtn", s5 + 4.6);
tl.fromTo("#cursor", {{opacity:0, x:160, y:160}}, {{opacity:1, x:0, y:-130, duration:.5, ease:"power2.out"}}, s5 + 4.75);
tl.to("#cursor", {{scale:.8, duration:.08, yoyo:true, repeat:1}}, s5 + 5.3);
tl.to("#followDone", {{opacity:1, duration:.15}}, s5 + 5.35);
fadeUp("#disc", s5 + 4.9);
// hide brand pieces that clash with end card
tl.to(["#pip","#caps","#brandTxt","#logo","#ticker"], {{opacity:0, duration:.3}}, s5 + 3.95);

// host pip windows
[[5.0, S[2] - 0.3], [S[3] + 1.0, S[4] - 0.05], [S[5] - 0.05, S[5] + 3.9]].forEach(([a, b]) => {{
  tl.fromTo("#pip", {{opacity:0, scale:.5}}, {{opacity:1, scale:1, duration:.3, ease:"back.out(2)"}}, a);
  tl.to("#pip", {{opacity:0, duration:.2}}, b);
}});
// lip flap while words are spoken
D.words.forEach(([s, e]) => {{
  for (let t = s; t < e - 0.05; t += 0.22) {{ tl.set("#pipTalk", {{opacity:1}}, t); tl.set("#pipTalk", {{opacity:0}}, Math.min(t + 0.12, e)); }}
}});
// captions
D.groups.forEach((g, i) => {{
  tl.set("#cap" + i, {{opacity:1}}, g[0].s);
  g.forEach((w, k) => {{ tl.set("#w" + i + "_" + k, {{className:"on"}}, w.s); tl.set("#w" + i + "_" + k, {{className:""}}, w.e + 0.02); }});
  tl.set("#cap" + i, {{opacity:0}}, D.gend[i]);
}});
window.__timelines = window.__timelines || {{}};
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
'''
open(os.path.join(HERE, 'hf', 'index.html'), 'w', encoding='utf-8').write(html)
print('groups', len(groups), 'dur', DUR)
