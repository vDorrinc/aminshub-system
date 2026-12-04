from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import json, subprocess

ROOT=Path(r"C:\Meftahul Amin\youtube\desh-deulia")
FRAMES=ROOT/"frames"
OVER=ROOT/"captioned"
TEXT=ROOT/"caption-text"
OVER.mkdir(exist_ok=True); TEXT.mkdir(exist_ok=True)
meta=json.loads((ROOT/"timeline.json").read_text(encoding="utf-8"))
font=(ROOT/"assets"/"HindSiliguri-SemiBold.ttf").as_posix().replace(":",r"\:")

def wrap(text, limit=29):
    lines=[]; line=""
    for word in text.split():
        test=(line+" "+word).strip()
        if line and len(test)>limit:
            lines.append(line); line=word
        else: line=test
    if line: lines.append(line)
    if len(lines)>2:
        words=text.split(); mid=(len(words)+1)//2
        lines=[" ".join(words[:mid])," ".join(words[mid:])]
    return lines

def escaped(p):
    return p.as_posix().replace(":",r"\:").replace("'",r"\'")

def render(i):
    lines=wrap(meta["captions"][i])
    lines=(lines+[""])[:2]
    p1=TEXT/f"{i:03}-1.txt"; p2=TEXT/f"{i:03}-2.txt"
    p1.write_text(lines[0],encoding="utf-8"); p2.write_text(lines[1],encoding="utf-8")
    tag=TEXT/f"{i:03}-tag.txt"; tag.write_text(meta["headings"][i],encoding="utf-8")
    pct=int((i+1)*1920/len(meta["captions"]))
    draw=[
        "drawbox=x=130:y=736:w=1660:h=275:color=0x000d0abd:t=fill",
        "drawbox=x=130:y=736:w=20:h=275:color=0xe8c337:t=fill",
        "drawbox=x=1515:y=58:w=345:h=74:color=0x031915dd:t=fill",
        "drawbox=x=1515:y=58:w=345:h=74:color=0xe8c337:t=5",
        f"drawbox=x=0:y=1068:w={pct}:h=12:color=0xe8c337:t=fill",
        f"drawtext=fontfile='{font}':textfile='{escaped(tag)}':fontcolor=0xfff2b7:fontsize=34:borderw=1:bordercolor=black:x=1538:y=72:text_shaping=1",
        f"drawtext=fontfile='{font}':textfile='{escaped(p1)}':fontcolor=white:fontsize=58:borderw=3:bordercolor=black:x=(w-text_w)/2:y={788 if lines[1] else 840}:text_shaping=1",
    ]
    if lines[1]:
        draw.append(f"drawtext=fontfile='{font}':textfile='{escaped(p2)}':fontcolor=0xffed86:fontsize=58:borderw=3:bordercolor=black:x=(w-text_w)/2:y=874:text_shaping=1")
    vf=",".join(draw)
    inp=FRAMES/f"{i:03}.png"; out=OVER/f"{i:03}.png"
    subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-threads","1","-i",str(inp),"-vf",vf,"-frames:v","1",str(out)],check=True)

with ThreadPoolExecutor(max_workers=5) as pool:
    list(pool.map(render,range(len(meta["captions"]))))

def stamp(sec):
    ms=round(sec*1000); h,ms=divmod(ms,3600000); m,ms=divmod(ms,60000); s,ms=divmod(ms,1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
subs=[]; cursor=0.0
for i,(cap,dt) in enumerate(zip(meta["captions"],meta["durations"]),1):
    subs.append(f"{i}\n{stamp(cursor)} --> {stamp(cursor+dt)}\n{cap}"); cursor+=dt
(ROOT/"desh deulia.srt").write_text("\ufeff"+"\n\n".join(subs)+"\n",encoding="utf-8")

concat=ROOT/"timeline.txt"
with concat.open("w",encoding="utf-8") as f:
    for i,dt in enumerate(meta["durations"]):
        f.write(f"file '{(OVER/f'{i:03}.png').as_posix()}'\nduration {dt:.6f}\n")
    f.write(f"file '{(OVER/f'{len(meta['durations'])-1:03}.png').as_posix()}'\n")
output=ROOT/"Desh-Deulia-Aminshub.mp4"
logo=ROOT/"assets"/"logo.png"
subprocess.run([
    "ffmpeg","-y","-hide_banner","-loglevel","error","-f","concat","-safe","0","-i",str(concat),"-i",r"C:\Meftahul Amin\Audio\Long\desh deulia.mp3","-i",str(logo),
    "-filter_complex","[2:v]scale=124:124[lg];[0:v][lg]overlay=66:48:format=auto[v]","-map","[v]","-map","1:a:0",
    "-c:v","libx264","-preset","ultrafast","-crf","21","-r","30","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest",str(output)
],check=True)
print(f"Rendered {output}; {len(subs)} timed Bengali subtitles; {cursor:.2f}s")
