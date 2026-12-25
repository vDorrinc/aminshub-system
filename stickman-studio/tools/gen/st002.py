# Generates stories/st002-noob-pro-hacker.json (edit here, then re-run).
import json
D=640
def door(**k): return dict(type="door",x=D,scale=1.6,z=0,**k)
def exitS(**k): return dict(type="sign",text="EXIT",color="gold",x=D,y=852,scale=.75,z=0,**k)
def pull(**k): return dict(type="sign",text="PULL",color="#ffffff",x=700,y=1130,scale=.35,z=.5,**k)
set3=lambda **k:[door(**k.get('d',{})),exitS(**k.get('e',{})),pull(**k.get('p',{}))]
LBL=lambda txt,t=.1,d=1.6: dict(text=txt,t=t,d=d,style="stamp",pos="top",size=150)
scenes=[
 dict(id="hook",dur=3.2,bg="gym",
  camera=[dict(t=0,zoom=1.0),dict(t=3.2,zoom=1.08,y=60)],
  props=set3(),
  actors=[dict(id="max",x=230,in_=0,pose="idle",mood="happy"),
          dict(id="mia",x=540,pose="idle",mood="neutral"),
          dict(id="zed",x=850,pose="idle",mood="smug",face="left")],
  captions=[dict(text="1 locked door. *3 players.*",t=.15,d=3.0)]),
 dict(id="noob",dur=3.4,bg="gym",transition="whip",
  props=set3(),
  actors=[dict(id="max",x=110,face="right",pose="idle",mood="smug",track=[
     dict(t=0,action="breathe"),dict(t=1.0,x=110,action="run",pose="run",mood="angry"),
     dict(t=1.9,x=380,ease="linear",action="breathe",pose="shock",mood="shock"),
     dict(t=2.3,x=250,pose="tired",mood="dizzy",autoFace=False)])],
  shake=[dict(t=1.9,d=.4,amp=22)],
  fx=[dict(type="burst",x=440,y=1150,t=1.9,scale=.8),dict(type="dizzy",on="max",t=2.0,d=1.4)],
  bubbles=[dict(on="max",text="Easy.",t=.2,d=.9,size=72)],
  captions=[LBL("*NOOB*")]),
 dict(id="noob2",dur=3.2,bg="gym",transition="cut",
  camera=[dict(t=0,zoom=1),dict(t=1.9,zoom=1),dict(t=2.5,zoom=2.1,x=150,y=100)],
  props=set3(),
  actors=[dict(id="max",x=300,face="right",pose="angry",mood="angry",track=[
     dict(t=.4,x=300,pose="angry"),dict(t=.6,x=360,pose="run",mood="angry"),
     dict(t=.9,x=320,pose="crouch",mood="cry"),dict(t=1.4,pose="sit",mood="cry")])],
  shake=[dict(t=.6,d=.3,amp=16)],
  fx=[dict(type="burst",x=440,y=1380,t=.6,scale=.5),dict(type="tears",on="max",t=1.2,d=2)],
  bubbles=[dict(on="max",text="WHY?!",t=1.0,d=1.2,shout=True,size=80)],
  sfx=[dict(name="boing",t=.95)]),
 dict(id="pro",dur=5.2,bg="gym",transition="iris",
  props=set3(d=dict(track=[dict(t=2.9,open=0),dict(t=3.4,open=1)]),p=dict(out=2.95)),
  actors=[dict(id="max",x=230,face="right",pose="sit",mood="cry"),
          dict(id="mia",x=1150,face="left",pose="walk",mood="neutral",track=[
     dict(t=0,action="walk"),dict(t=1.2,x=900,action="breathe",pose="think",mood="think",look=[-.6,-.5]),
     dict(t=2.6,pose="point",mood="happy"),dict(t=3.5,x=900,action="walk",pose="walk"),
     dict(t=4.3,x=660,action="breathe",pose="cheer",mood="joy")])],
  fx=[dict(type="idea",on="mia",t=2.0,d=1.0),dict(type="check",on="mia",t=4.4,d=.8,dy=-130)],
  captions=[LBL("*PRO*",d=1.6),dict(text="Reads the *sign.*",t=2.2,d=2.9)]),
 dict(id="hacker",dur=3.6,bg="gym",transition="flash",
  camera=[dict(t=0,zoom=1.15,x=-120,y=120),dict(t=3.6,zoom=1.5,x=-200,y=230)],
  props=[door(),pull(),dict(type="chair",x=160,z=.2),dict(type="table",x=370,z=1.5),
         dict(type="laptop",x=330,y=1324,z=1.6),dict(type="cup",x=460,y=1324,z=1.6,scale=.7)],
  actors=[dict(id="zed",x=175,face="right",pose="typing",mood="smug",z=1,track=[dict(t=0,action="type")])],
  captions=[LBL("*HACKER*",d=1.8)],
  sfx=[dict(name="tick",t=round(.3+i*.22,2),gain=-8) for i in range(12)]),
 dict(id="delete",dur=4.0,bg="gym",transition="cut",
  camera=[dict(t=0,zoom=1.0)],
  props=[door(out=1.0),exitS(out=1.0),pull(out=1.0),dict(type="chair",x=160,z=.2),dict(type="table",x=370,z=1.5),
         dict(type="laptop",x=290,y=1324,z=1.6),dict(type="trophy",x=440,y=1324,in_=1.4,scale=.6,z=1.6)],
  actors=[dict(id="zed",x=175,face="right",pose="typing",mood="smug",z=1,track=[
     dict(t=0,action="type"),dict(t=.8,action="breathe"),dict(t=1.8,pose="sit",hold="cup",mood="smug")])],
  shake=[dict(t=.95,d=.45,amp=26)],
  fx=[dict(type="burst",x=D,y=1150,t=.95,scale=1.3),dict(type="dust",x=D,y=1480,t=1.0),
      dict(type="sparkle",x=440,y=1150,t=1.5,d=1.4)],
  captions=[dict(text="Deleted the *door.*",t=1.2,d=2.8)],
  sfx=[dict(name="tick",t=.85,gain=-2)]),
 dict(id="button",dur=5.0,bg="gym",transition="zoom",
  camera=[dict(t=0,zoom=1.15,x=60,y=80),dict(t=5,zoom=1.0)],
  props=[dict(type="chair",x=160,z=.2),dict(type="table",x=370,z=1.5),
         dict(type="laptop",x=290,y=1324,z=1.6),dict(type="trophy",x=440,y=1324,scale=.6,z=1.6)],
  actors=[dict(id="zed",x=175,face="right",pose="sit",hold="cup",mood="smug",z=1),
          dict(id="mia",x=990,face="left",pose="idle",mood="neutral",z=.8,track=[dict(t=2.9,pose="facepalm",mood="tired")]),
          dict(id="max",x=600,face="right",pose="sit",mood="cry",z=1.2,track=[
     dict(t=.7,pose="idle",mood="angry"),dict(t=1.3,x=600,pose="hands",mood="angry",action="walk"),
     dict(t=2.2,x=680,action="breathe",pose="hands",mood="shock"),dict(t=2.5,x=470,pose="lieSide",mood="dizzy")])],
  shake=[dict(t=2.5,d=.35,amp=18)],
  fx=[dict(type="dust",x=700,y=1480,t=2.5),dict(type="question",on="max",t=2.1,d=.6)],
  captions=[dict(text="Which one are *you?*",t=3.0,d=2.0)]),
]
# 'in' is a Python keyword: store as in_ and rename
def fix(o):
    if isinstance(o,dict): return {('in' if k=='in_' else k):fix(v) for k,v in o.items()}
    if isinstance(o,list): return [fix(v) for v in o]
    return o
for s in scenes:
    for a in s.get('actors',[]): a.pop('in_',None) if a.get('in_')==0 else None
hook=scenes[0]
hook['actors'][1]['in']=.45; hook['actors'][2]['in']=.9
chars=json.load(open('characters.json',encoding='utf-8'))
story=dict(slug="st002-noob-pro-hacker",title="Noob vs Pro vs Hacker: 1 locked door",
 cast={k:chars[k] for k in ("max","mia","zed")},
 music=dict(bpm=118,sections=[dict(at=0,mood="tense"),dict(at=3.2,mood="playful"),dict(at=15.0,mood="hush"),dict(at=19.5,mood="happy")]),
 scenes=fix(scenes))
json.dump(story,open('stories/st002-noob-pro-hacker.json','w',encoding='utf-8'),indent=1)
print(sum(s['dur'] for s in scenes))
