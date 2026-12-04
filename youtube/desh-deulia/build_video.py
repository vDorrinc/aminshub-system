from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import subprocess, math, textwrap

ROOT = Path(r"C:\Meftahul Amin\youtube\desh-deulia")
ASSETS = ROOT / "assets"
FRAMES = ROOT / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)
W, H = 1920, 1080
DURATION = 257.802438

script = """সকালবেলা ঘুম থেকে উঠে রফিক দেখল, বাজারে চালের দাম রাতারাতি বেড়ে গেছে। ব্যাংকের সামনে লম্বা লাইন। টিভিতে জরুরি ঘোষণা—সরকার বিদেশি ঋণের কিস্তি দিতে পারছে না। কিন্তু রফিক তো কোনো ঋণ নেয়নি! তাহলে দেশের ঋণ শোধ করতে না পারলে তার পকেটের টাকা, চাকরি, এমনকি বাজারের খাবারের দামে প্রভাব পড়ে কেন? একটা দেশ কি সত্যিই দেউলিয়া হয়ে যায়? আর গেলে, সাধারণ মানুষের জীবনে ঠিক কী ঘটে? আজ গল্পটা রফিকের চোখ দিয়ে দেখব। রফিক থাকে কাল্পনিক এক দেশে। নাম তার নবরূপ। দেশটা অনেক বছর ধরে রাস্তা, সেতু, বিদ্যুৎকেন্দ্র বানাতে আর সরকারি খরচ চালাতে ঋণ নিচ্ছিল। ঋণ নেওয়া নিজে থেকেই খারাপ নয়। সমস্যা হলো, ধার করা টাকা দিয়ে আয় বাড়ানোর বদলে খরচ বাড়তেই থাকল। একসময় নতুন ঋণ নিয়ে পুরোনো ঋণের কিস্তি দেওয়া শুরু হলো। তারপর সুদের হার বাড়ল, রপ্তানি থেকে আয় কমল, আর বিদেশি মুদ্রার রিজার্ভও কমতে থাকল। দেশের সরকার হিসাব করে দেখল—নির্দিষ্ট সময়ে ঋণের কিস্তি দেওয়ার মতো টাকা হাতে নেই। এখানে দেশ দেউলিয়া কথাটা একটু বুঝে নেওয়া দরকার। কোনো দেশ কোম্পানির মতো আদালতে গিয়ে বন্ধ হয়ে যায় না। সাধারণত এর মানে হলো—সরকার ঋণের নির্ধারিত টাকা বা সুদ সময়মতো দিতে পারছে না, অথবা ঋণদাতাদের সঙ্গে শর্ত বদলানোর আলোচনা করছে। একে বলা হয় ঋণখেলাপি বা ডিফল্ট। কখনও ঋণ পুনর্গঠনের মাধ্যমে কিস্তি, সুদ বা পরিশোধের সময়সীমা নতুন করে ঠিক করা হয়। সব দেশের অভিজ্ঞতা এক নয়। এবার ফিরে আসি রফিকের কাছে। সরকারের হাতে বিদেশি মুদ্রা কমে যাওয়ায় আমদানি করা জিনিস কিনতে সমস্যা হচ্ছে। জ্বালানি, ওষুধ, যন্ত্রাংশ—যেগুলো বাইরে থেকে আসে, সেগুলোর দাম বাড়তে পারে, কিংবা সরবরাহে দেরি হতে পারে। দেশের মুদ্রার ওপর চাপ পড়লে টাকার বিনিময়মূল্য কমে যেতে পারে। তখন একই পরিমাণ টাকায় আগের চেয়ে কম জিনিস কেনা যায়। বাজারে চাল, তেল বা পরিবহনের খরচ বাড়লে রফিকের মাসিক আয় একই থাকলেও সংসার চালানো কঠিন হয়ে পড়ে। তবে মনে রেখো—ঋণখেলাপি হলেই সব জিনিসের দাম একই দিনে বেড়ে যাবে, এমন কোনো নিয়ম নেই। কী হবে, তা নির্ভর করে দেশের অর্থনীতি, আমদানির ওপর নির্ভরতা, সরকারের সিদ্ধান্ত, আর সংকট কতটা গভীর—এসবের ওপর। আরেকটা ধাক্কা আসে চাকরির বাজারে। ব্যবসায়ীরা ভবিষ্যৎ নিয়ে অনিশ্চিত হলে নতুন বিনিয়োগ কমাতে পারেন। কারখানায় উৎপাদন কমে, নতুন নিয়োগ থেমে যায়, কোথাও কোথাও কর্মী ছাঁটাইও হতে পারে। সরকারের আয় কমলে উন্নয়নকাজ বা বিভিন্ন সেবার খরচেও কাটছাঁট আসতে পারে। ব্যাংকগুলোও চাপে পড়তে পারে—বিশেষ করে তাদের বিনিয়োগের বড় অংশ যদি সরকারি ঋণে থাকে। মানুষ উদ্বিগ্ন হয়ে একসঙ্গে টাকা তুলতে চাইলে পরিস্থিতি আরও জটিল হতে পারে। তাই গুজব আর আতঙ্ক সংকটকে বাড়িয়ে দিতে পারে। তাহলে সরকার কি হাত গুটিয়ে বসে থাকে? সাধারণত না। সরকার খরচ কমায়, আয় বাড়ানোর চেষ্টা করে, ঋণদাতাদের সঙ্গে আলোচনায় বসে। কিস্তির সময় বাড়ানো, সুদ কমানো, অথবা কিছু ঋণের শর্ত বদলানোর মতো সমাধান খোঁজা হয়। কখনও আন্তর্জাতিক সংস্থার সহায়তাও নেওয়া হয়। তবে সাহায্য পেলেই সমস্যা এক মুহূর্তে শেষ হয়ে যায় না। সংস্কার, আলোচনা এবং অর্থনীতিতে আস্থা ফেরাতে সময় লাগে। রফিকের দেশেও তাই হলো। সরকার আর ঋণদাতারা নতুন শর্ত নিয়ে আলোচনা শুরু করল। কিছু সময়ের জন্য চাপ কমল, কিন্তু মানুষের জীবন সহজ হতে আরও সময় লাগল। কারণ ঋণের কাগজে সই করা আর বাজারে স্বস্তি ফিরে আসা—একই ঘটনা নয়। দেশের ঋণসংকট মানে শুধু বড় বড় অঙ্কের হিসাব নয়। এর প্রভাব পড়তে পারে মানুষের বাজারে, চাকরিতে, সঞ্চয়ে আর ভবিষ্যতের পরিকল্পনায়। তাই প্রশ্নটা শুধু দেশ কত ঋণ নিয়েছে নয়। ঋণের টাকা কোথায় খরচ হয়েছে? দেশ তা শোধ করার মতো আয় করতে পারছে কি না? আর সংকট এলে সাধারণ মানুষকে রক্ষা করার ব্যবস্থা আছে কি না? রফিকের গল্পটা কাল্পনিক, কিন্তু ঋণসংকটের চাপ বাস্তব মানুষের জীবনেই পড়ে। তোমার কী মনে হয়—একটি দেশ ঋণসংকটে পড়লে সরকার প্রথমে কোন বিষয়টা রক্ষা করবে: মানুষের নিত্যপ্রয়োজন, চাকরি, নাকি ঋণের কিস্তি? কমেন্টে জানাও। এমন সহজ গল্পে কঠিন বিষয় বুঝতে চাইলে Aminshub-এ সাবস্ক্রাইব করো। পরের ভিডিওতে আবার দেখা হবে—নতুন এক প্রশ্নের উত্তর খুঁজতে।"""

# Natural spoken chunks, sized for two-line subtitles.
words = script.split()
chunks, current = [], []
for word in words:
    current.append(word)
    end_sentence = word.endswith(("।", "!", "?"))
    if len(current) >= 7 or (end_sentence and len(current) >= 4):
        chunks.append(" ".join(current)); current = []
if current: chunks.append(" ".join(current))

font_path = str(ASSETS / "HindSiliguri-SemiBold.ttf")
font = ImageFont.truetype(font_path, 58)
small_font = ImageFont.truetype(font_path, 35)
logo = Image.open(ASSETS / "logo.png").convert("RGBA")
logo.thumbnail((116, 116))

panels = [
    ("panels-economic.png", (0, 0, 830, 465)), ("panels-economic.png", (850, 0, 1680, 465)),
    ("panels-economic.png", (0, 480, 830, 949)), ("panels-economic.png", (850, 480, 1680, 949)),
    ("panels-crisis.png", (0, 0, 830, 465)), ("panels-crisis.png", (850, 0, 1680, 465)),
    ("panels-crisis.png", (0, 480, 830, 949)), ("panels-crisis.png", (850, 480, 1680, 949)),
    ("panels-recovery.png", (0, 0, 830, 465)), ("panels-recovery.png", (850, 0, 1680, 465)),
    ("panels-recovery.png", (0, 480, 830, 949)), ("panels-recovery.png", (850, 480, 1680, 949)),
]
headings = ["দাম বাড়ছে", "ব্যাংকের সামনে লাইন", "বিদেশি ঋণ", "দেশের হিসাব", "ঋণ শোধের চাপ", "আমদানি ও রিজার্ভ", "চাকরির অনিশ্চয়তা", "সরকারের করণীয়", "সমাধানের আলোচনা", "সময় লাগে", "মানুষের জীবনে প্রভাব", "শেষ প্রশ্ন"]

def wrap_bengali(text, max_chars=31):
    lines, line = [], ""
    for word in text.split():
        test = f"{line} {word}".strip()
        if line and len(test) > max_chars:
            lines.append(line); line = word
        else: line = test
    if line: lines.append(line)
    if len(lines) > 2:
        lines = [" ".join(text.split()[:max(3, len(text.split())//2)]), " ".join(text.split()[max(3, len(text.split())//2):])]
    return lines

durations = [max(1, len(c.split())) for c in chunks]
total_weight = sum(durations)
times = [DURATION * x / total_weight for x in durations]

def make_bg(n):
    fname, box = panels[n % len(panels)]
    source = Image.open(ASSETS / fname).convert("RGB").crop(box)
    sw, sh = source.size
    # Alternate crop position and scale to create visual variation from each generated scene.
    scale = 1.0 + (0.035 if (n // len(panels)) % 2 else 0)
    target_ratio = W / H
    crop_h = sh / scale
    crop_w = crop_h * target_ratio
    if crop_w > sw / scale:
        crop_w = sw / scale; crop_h = crop_w / target_ratio
    cx = sw * (0.43 if n % 2 else 0.57)
    cy = sh * (0.48 if n % 3 else 0.52)
    left = max(0, min(sw-crop_w, cx-crop_w/2)); top = max(0, min(sh-crop_h, cy-crop_h/2))
    return source.crop((int(left), int(top), int(left+crop_w), int(top+crop_h))).resize((W,H), Image.Resampling.LANCZOS)

def draw_center(draw, text, y, f, fill, stroke=3):
    box = draw.textbbox((0,0), text, font=f, stroke_width=stroke)
    x = (W-(box[2]-box[0]))/2
    draw.text((x,y), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0,0,0,230))

subtitle_entries=[]
cursor=0.0
for i, (cap, dt) in enumerate(zip(chunks, times)):
    bg = make_bg(i).convert("RGBA")
    # Cinematic dark wash and lower subtitle bed.
    wash = Image.new("RGBA", (W,H), (4,18,19,54))
    bg = Image.alpha_composite(bg, wash)
    overlay = Image.new("RGBA", (W,H), (0,0,0,0)); d = ImageDraw.Draw(overlay)
    d.rounded_rectangle((54, 44, 184, 174), radius=65, fill=(0,0,0,65), outline=(255,255,255,240), width=5)
    d.rounded_rectangle((1515, 58, 1856, 132), radius=24, fill=(3,25,21,205), outline=(232,195,54,255), width=4)
    label = headings[min(11, int(i*12/len(chunks)))]
    d.text((1540,75), label, font=small_font, fill=(255,246,196), stroke_width=1, stroke_fill=(0,0,0,170))
    # Subtitle panel and signature yellow edge.
    d.rounded_rectangle((130, 736, 1790, 1011), radius=28, fill=(0,13,10,184))
    d.rounded_rectangle((130, 736, 150, 1011), radius=9, fill=(234,195,55,255))
    bg = Image.alpha_composite(bg, overlay)
    bg.alpha_composite(logo, (70, 53))
    d = ImageDraw.Draw(bg)
    lines = wrap_bengali(cap)
    if len(lines) == 1:
        draw_center(d, lines[0], 825, font, (255,255,255,255))
    else:
        draw_center(d, lines[0], 790, font, (255,255,255,255))
        draw_center(d, lines[1], 873, font, (255,235,126,255))
    d.rectangle((0, 1068, W, 1080), fill=(255,255,255,36))
    d.rectangle((0, 1068, int(W*(cursor+dt)/DURATION), 1080), fill=(231,194,51,255))
    frame = FRAMES / f"{i:03}.png"
    bg.convert("RGB").save(frame, quality=92)
    start, end = cursor, cursor+dt
    subtitle_entries.append(f"{i+1}\n{stamp if False else ''}")
    cursor = end

def srt_time(sec):
    ms=round(sec*1000); h,ms=divmod(ms,3600000); m,ms=divmod(ms,60000); s,ms=divmod(ms,1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

lines=[]; cursor=0.0
for i,(cap,dt) in enumerate(zip(chunks,times),1):
    lines.append(f"{i}\n{srt_time(cursor)} --> {srt_time(cursor+dt)}\n{cap}")
    cursor += dt
(ROOT / "desh deulia.srt").write_text("\ufeff"+"\n\n".join(lines)+"\n", encoding="utf-8")

concat = ROOT / "timeline.txt"
with concat.open("w",encoding="utf-8") as f:
    for i,dt in enumerate(times):
        f.write(f"file '{(FRAMES / f'{i:03}.png').as_posix()}'\n")
        f.write(f"duration {dt:.6f}\n")
    f.write(f"file '{(FRAMES / f'{len(times)-1:03}.png').as_posix()}'\n")

output=ROOT / "Desh-Deulia-Aminshub.mp4"
subprocess.run([
    "ffmpeg","-y","-hide_banner","-loglevel","error","-f","concat","-safe","0","-i",str(concat),
    "-i",r"C:\Meftahul Amin\Audio\Long\desh deulia.mp3","-map","0:v:0","-map","1:a:0",
    "-c:v","libx264","-preset","ultrafast","-crf","21","-r","30","-pix_fmt","yuv420p",
    "-c:a","aac","-b:a","192k","-shortest",str(output)
],check=True)
print(f"Rendered: {output}\nSRT: {ROOT/'desh deulia.srt'}\nCaption cards: {len(chunks)}\nDuration: {cursor:.2f}s")
