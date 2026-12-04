from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json, subprocess, random

ROOT=Path(r"C:\Meftahul Amin\youtube\desh-deulia")
ASSETS=ROOT/"assets"; CLIPS=ROOT/"stock-scenes"; TEXT=ROOT/"caption-text-stock"
CLIPS.mkdir(exist_ok=True); TEXT.mkdir(exist_ok=True)
source=(ROOT/"build_video.py").read_text(encoding="utf-8")
scope={"__file__":str(ROOT/"build_video.py")}
exec(compile(source[:source.index("# Natural spoken chunks")],str(ROOT/"build_video.py"),"exec"),scope)
script=scope["script"]
W,H=1920,1080
words=script.split(); chunks=[]; current=[]
for word in words:
    current.append(word)
    if len(current)>=10 or (word.endswith(("।","!","?")) and len(current)>=7):
        chunks.append(" ".join(current)); current=[]
if current: chunks.append(" ".join(current))

labels=["দাম ও বাজার", "ব্যাংক ও ঋণ", "বিদেশি বাণিজ্য", "ঋণ শোধের চাপ", "মানুষের জীবন", "চাকরির বাজার", "সম্ভাব্য সমাধান", "অর্থনীতির ভবিষ্যৎ"]

def get_duration(path):
    r=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(path)],capture_output=True,text=True,check=True)
    return float(r.stdout.strip())

pool={
    "money":(ASSETS/"money-counting.mp4",get_duration(ASSETS/"money-counting.mp4")),
    "port":(ASSETS/"cargo-port.mp4",get_duration(ASSETS/"cargo-port.mp4")),
    "market":(ASSETS/"market.mp4",get_duration(ASSETS/"market.mp4")),
    "construction":(ASSETS/"construction.mp4",get_duration(ASSETS/"construction.mp4")),
    "bills":(ASSETS/"family-bills.mp4",get_duration(ASSETS/"family-bills.mp4")),
    "budget":(ASSETS/"budget-planning.mp4",get_duration(ASSETS/"budget-planning.mp4")),
    "office":(ASSETS/"people-working-office.mp4",get_duration(ASSETS/"people-working-office.mp4")) if (ASSETS/"people-working-office.mp4").exists() else (ASSETS/"construction.mp4",get_duration(ASSETS/"construction.mp4")),
}

weights=[len(c.split())+ (0.8 if c.endswith(("।","!","?")) else 0) for c in chunks]
lo,hi=0.01,2.0
for _ in range(80):
    mid=(lo+hi)/2
    total=sum(max(3.0,min(5.0,w*mid)) for w in weights)
    if total<257.802438: lo=mid
    else: hi=mid
durations=[max(3.0,min(5.0,w*(lo+hi)/2)) for w in weights]
# Correct sub-millisecond rounding while preserving the requested 3–5 second cut range.
durations[-1]+=257.802438-sum(durations)

def source_for(text):
    s=text
    if any(k in s for k in ("চাল","বাজার","দাম","খাবার","তেল","জিনিস","কেনা","দোকান")): return "market"
    if any(k in s for k in ("বিদেশি মুদ্রা","আমদানি","রপ্তানি","জ্বালানি","যন্ত্রাংশ","বিদেশি","সরবরাহ","বাণিজ্য")): return "port"
    if any(k in s for k in ("রাস্তা","সেতু","বিদ্যুৎকেন্দ্র","উন্নয়নকাজ","নির্মাণ")): return "construction"
    if any(k in s for k in ("পরিবার","সংসার","রফিক","সাধারণ মানুষ","মাসিক আয়","পকেট","বেতন")): return "bills"
    if any(k in s for k in ("চাকরি","ব্যবসায়ী","বিনিয়োগ","কারখানা","নিয়োগ","কর্মী","ছাঁটাই","উৎপাদন")): return "office"
    if any(k in s for k in ("সরকার","ঋণ","সুদ","কিস্তি","ঋণখেলাপি","ডিফল্ট","পুনর্গঠন","ঋণদাতা","রিজার্ভ")): return "budget"
    if any(k in s for k in ("টাকা","অঙ্ক","সঞ্চয়","খরচ","আয়","ব্যাংক","মুদ্রা","শোধ")): return "money"
    return ["market","bills","money","port","office","construction"][len(s)%6]

def wrap(text,limit=29):
    lines=[]; line=""
    for word in text.split():
        test=(line+" "+word).strip()
        if line and len(test)>limit: lines.append(line); line=word
        else: line=test
    if line: lines.append(line)
    if len(lines)>2:
        words=text.split(); mid=(len(words)+1)//2
        lines=[" ".join(words[:mid])," ".join(words[mid:])]
    return (lines+[""])[:2]

def esc(path): return path.as_posix().replace(":",r"\:").replace("'",r"\'")
font=esc(ASSETS/"HindSiliguri-SemiBold.ttf")
assignments=[]; usage={k:0 for k in pool}
for i,cap in enumerate(chunks):
    key=source_for(cap); path,dur=pool[key]
    usable=max(.1,dur-durations[i]-.1)
    offset=(usage[key]*4.17) % usable
    usage[key]+=1
    assignments.append((key,path,dur,offset))

def render(i):
    cap=chunks[i]; dt=durations[i]; key,path,srcdur,offset=assignments[i]
    l1,l2=wrap(cap)
    p1=TEXT/f"{i:03}-1.txt"; p2=TEXT/f"{i:03}-2.txt"; tag=TEXT/f"{i:03}-tag.txt"
    p1.write_text(l1,encoding="utf-8"); p2.write_text(l2,encoding="utf-8"); tag.write_text(labels[min(7,int(i*8/len(chunks)))],encoding="utf-8")
    pct=int((i+1)*1920/len(chunks))
    zoom_in=i%2==0
    z=("if(eq(on,0),1.0,min(zoom+0.00025,1.08))" if zoom_in else "if(eq(on,0),1.07,max(zoom-0.00025,1.0))")
    vf=(f"scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
        f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=30,"
        "drawbox=x=130:y=736:w=1660:h=275:color=0x000d0abd:t=fill,"
        "drawbox=x=130:y=736:w=20:h=275:color=0xe8c337:t=fill,"
        "drawbox=x=1515:y=58:w=345:h=74:color=0x031915dd:t=fill,"
        "drawbox=x=1515:y=58:w=345:h=74:color=0xe8c337:t=5,"
        f"drawbox=x=0:y=1068:w={pct}:h=12:color=0xe8c337:t=fill,"
        f"drawtext=fontfile='{font}':textfile='{esc(tag)}':fontcolor=0xfff2b7:fontsize=34:borderw=1:bordercolor=black:x=1538:y=72:text_shaping=1,"
        f"drawtext=fontfile='{font}':textfile='{esc(p1)}':fontcolor=white:fontsize=58:borderw=3:bordercolor=black:x=(w-text_w)/2:y={788 if l2 else 840}:text_shaping=1")
    if l2: vf+=f",drawtext=fontfile='{font}':textfile='{esc(p2)}':fontcolor=0xffed86:fontsize=58:borderw=3:bordercolor=black:x=(w-text_w)/2:y=874:text_shaping=1"
    out=CLIPS/f"{i:03}.mp4"
    cmd=["ffmpeg","-y","-hide_banner","-loglevel","error","-ss",f"{offset:.3f}","-i",str(path),"-t",f"{dt:.6f}","-vf",vf,"-an","-r","30","-c:v","libx264","-preset","ultrafast","-crf","21","-pix_fmt","yuv420p","-threads","1",str(out)]
    subprocess.run(cmd,check=True)

with ThreadPoolExecutor(max_workers=4) as ex: list(ex.map(render,range(len(chunks))))

def stamp(sec):
    ms=round(sec*1000); h,ms=divmod(ms,3600000); m,ms=divmod(ms,60000); s,ms=divmod(ms,1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
subs=[]; cursor=0.0
for i,(cap,dt) in enumerate(zip(chunks,durations),1):
    subs.append(f"{i}\n{stamp(cursor)} --> {stamp(cursor+dt)}\n{cap}"); cursor+=dt
(ROOT/"desh deulia.srt").write_text("\ufeff"+"\n\n".join(subs)+"\n",encoding="utf-8")

concat=ROOT/"stock-timeline.txt"
with concat.open("w",encoding="utf-8") as f:
    for i in range(len(chunks)): f.write(f"file '{(CLIPS/f'{i:03}.mp4').as_posix()}'\n")
output=ROOT/"Desh-Deulia-Aminshub.mp4"; logo=ASSETS/"logo.png"
subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-f","concat","-safe","0","-i",str(concat),"-i",r"C:\Meftahul Amin\Audio\Long\desh deulia.mp3","-i",str(logo),"-filter_complex","[2:v]scale=124:124[lg];[0:v][lg]overlay=66:48:format=auto[v]","-map","[v]","-map","1:a:0","-c:v","libx264","-preset","ultrafast","-crf","21","-r","30","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest",str(output)],check=True)

credits="""Stock footage sources (Pexels, Free license; fetched 2026-11-29):
- Jessica Politi, People at the Grocery: https://www.pexels.com/video/people-at-the-grocery-992603/
- Erik McLean, Hyperlapse Footage of a Container Port: https://www.pexels.com/video/hyperlapse-footage-of-a-container-port-12579394/
- Mikhail Nilov, Woman Counting Money: https://www.pexels.com/video/woman-counting-money-7735860/
- Site Engine, Workers Working on a Construction Site: https://www.pexels.com/video/workers-working-on-a-construction-site-5348781/
- Mikhail Nilov, Couple Looking at Bill Invoice and Payments: https://www.pexels.com/video/couple-looking-at-bill-invoice-and-payments-6962708/
- Mikhail Nilov, Family Budget Chart and Dollar Bills: https://www.pexels.com/video/video-of-a-family-budget-chart-and-dollar-bills-7735809/
- cottonbro studio, People Working in the Office: https://www.pexels.com/video/people-working-in-the-office-7439776/
"""
(ROOT/"stock-credits.txt").write_text(credits,encoding="utf-8")
print(f"Rendered {output}; {len(chunks)} stock-footage cuts, each 3–5 seconds; {cursor:.2f}s total.")
