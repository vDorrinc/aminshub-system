# Generates stories/st001-poor-vs-rich.json (edit here, then re-run).
import json
LBL=lambda txt,t=.1,d=1.5: dict(text=txt,t=t,d=d,style="stamp",pos="top",size=150)
scenes=[
 dict(id="hook",dur=3.0,bg="plain",
  camera=[dict(t=0,zoom=1.0),dict(t=3,zoom=1.08,y=80)],
  actors=[dict(id="max",x=290,face="right",pose="hold",hold="coin",mood="sad"),
          dict(id="rex",x=790,face="left",pose="hold",hold="money",mood="smug")],
  fx=[dict(type="moneyrain",on="rex",t=0,d=3.0)],
  captions=[dict(text="Poor vs Rich: *same* day.",t=.15,d=2.9)],
  sfx=[dict(name="coin",t=.5)]),
 dict(id="poorWake",dur=2.6,bg=dict(type="room",night=True),transition="whip",
  props=[dict(type="bed",x=420),dict(type="alarm",x=965,on=True,scale=.9),dict(type="bigclock",x=380,y=1000,scale=.8,text="6:00",in_=.05)],
  actors=[dict(id="max",x=880,y=1328,pose="lie",mood="sleep",track=[dict(t=.6,x=880,y=1328),dict(t=.9,x=700,y=1500,pose="tired",mood="tired")])],
  fx=[dict(type="burst",x=965,y=1420,t=0,scale=.7)],
  shake=[dict(t=.6,d=.3,amp=12)],
  captions=[LBL("*POOR*")],
  sfx=[dict(name="alarm",t=0,len=1.2)]),
 dict(id="richWake",dur=2.6,bg="room",transition="whipLeft",
  props=[dict(type="bed",x=420,color="#e7c037"),dict(type="bigclock",x=380,y=1000,scale=.8,text="11:00",color="#2fb36b",in_=.05),dict(type="plant",x=1000,scale=.9)],
  actors=[dict(id="rex",x=880,y=1328,pose="lie",mood="sleep",track=[dict(t=.7,x=880,y=1328),dict(t=.95,x=720,y=1500,pose="cheer",mood="happy"),dict(t=2.0,pose="idle",mood="smug")])],
  fx=[dict(type="sparkle",on="rex",t=1.2,d=1.2)],
  captions=[LBL("*RICH*")],
  sfx=[dict(name="ding",t=.3)]),
 dict(id="poorBus",dur=3.2,bg="street",transition="whip",
  props=[dict(type="bus",x=640,track=[dict(t=.3),dict(t=2.0,x=1600)])],
  actors=[dict(id="max",x=-160,mood="scared",action="run",hold="toast",track=[dict(t=0),dict(t=1.3,x=360,ease="linear"),dict(t=1.35,action="breathe",pose="tired",mood="sad")])],
  fx=[dict(type="sweat",on="max",dx=50,t=1.5,d=1.7)],
  bubbles=[dict(on="max",text="WAIT!",t=.4,d=1.1,shout=True,size=70)],
  sfx=[dict(name="engine",t=.3)]),
 dict(id="richCar",dur=2.8,bg="street",transition="cut",
  props=[dict(type="car",x=-300,track=[dict(t=0),dict(t=1.1,x=420)])],
  actors=[dict(id="rex",x=760,in_=1.2,face="left",pose="hold",hold="briefcase",mood="smug")],
  fx=[dict(type="sparkle",on="rex",t=1.3,d=1.4),dict(type="dust",x=560,y=1480,t=1.1)],
  captions=[dict(text="Round 1: *Rich.*",t=1.4,d=1.4)],
  sfx=[dict(name="engine",t=0)]),
 dict(id="flip",dur=2.0,bg="office",transition="flash",
  camera=[dict(t=0,zoom=1.0),dict(t=2,zoom=1.1,y=120)],
  props=[dict(type="phonebig",x=560,y=1460,text="MEETING x5",sub="Tonight 9 PM",in_=.3,z=5,scale=.85)],
  actors=[dict(id="rex",x=270,pose="phone",hold="phone",mood="smug",track=[dict(t=.7,mood="shock")])],
  fx=[dict(type="exclaim",on="rex",t=.75,dx=60)],
  captions=[dict(text="But then...",t=.1,d=1.9,pos="upper")]),
 dict(id="richNight",dur=4.2,bg=dict(type="office",night=True),transition="dip",
  props=[dict(type="desk",x=640),dict(type="laptop",x=640,y=1298),dict(type="chart",x=640,y=980,down=True,grow=2.2,color="#ef4a4a",in_=.2)],
  actors=[dict(id="rex",x=330,face="right",pose="tired",mood="tired",track=[dict(t=1.8,pose="facepalm",mood="sad")])],
  fx=[dict(type="sweat",on="rex",dx=50,t=.4,d=3.6)],
  bubbles=[dict(on="rex",text="No time for family.",t=2.2,d=1.9,size=56)],
  sfx=[dict(name="buzz",t=.6),dict(name="buzz",t=1.2),dict(name="buzz",t=3.0)]),
 dict(id="poorNight",dur=4.6,bg="kitchen",transition="slideUp",
  actors=[dict(id="max",x=-120,face="right",pose="tired",mood="tired",track=[dict(t=0,action="walk"),dict(t=1.3,x=320,action="breathe",pose="crouch",mood="joy"),dict(t=3.0,pose="cheer",action="dance")]),
          dict(id="lily",x=1180,face="left",mood="joy",track=[dict(t=.6,x=1180,action="run"),dict(t=1.4,x=500,action="breathe",pose="cheer",ease="linear"),dict(t=3.0,action="dance")]),
          dict(id="mia",x=1260,face="left",mood="happy",hold="pizza",track=[dict(t=1.8,x=1260,action="walk"),dict(t=2.9,x=800,action="breathe",pose="hold",mood="joy")])],
  fx=[dict(type="hearts",x=420,y=950,t=1.5,d=2.5),dict(type="confetti",x=540,y=500,t=3.1,d=1.5)]),
 dict(id="question",dur=4.0,bg="plain",transition="zoom",
  props=[dict(type="money",x=320,scale=1.2,n=6)],
  actors=[dict(id="rex",x=160,face="right",pose="sad",mood="sad"),
          dict(id="max",x=660,face="right",pose="dance",action="dance",mood="joy"),
          dict(id="mia",x=840,face="left",pose="dance",action="dance",mood="joy"),
          dict(id="lily",x=985,face="left",pose="cheer",action="jump",mood="joy")],
  fx=[dict(type="hearts",x=800,y=880,t=.3,d=3.5),dict(type="tears",on="rex",t=.5,d=3.4)],
  captions=[dict(text="Who is really *rich?*",t=.6,d=3.9)]),
]
def fix(o):
    if isinstance(o,dict): return {('in' if k=='in_' else k):fix(v) for k,v in o.items()}
    if isinstance(o,list): return [fix(v) for v in o]
    return o
chars=json.load(open('characters.json',encoding='utf-8'))
starts=[];t=0
for s in scenes: starts.append(round(t,2)); t+=s['dur']
story=dict(slug="st001-poor-vs-rich",title="Poor vs Rich: same day",
 cast={k:chars[k] for k in ("max","rex","mia","lily")},
 music=dict(bpm=112,sections=[dict(at=0,mood="playful"),dict(at=starts[5],mood="hush"),dict(at=starts[6],mood="tense"),dict(at=starts[7],mood="happy")]),
 ambience=[dict(name="amb_city_light_traffic",at=starts[3],len=6.0,level=-28),dict(name="amb_office",at=starts[6],len=4.2,level=-30)],
 scenes=fix(scenes))
json.dump(story,open('stories/st001-poor-vs-rich.json','w',encoding='utf-8'),indent=1)
print(round(t,2),starts)
