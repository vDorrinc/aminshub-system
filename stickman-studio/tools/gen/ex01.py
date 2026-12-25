# Generates stories/ex01-busy-day.json (edit here, then re-run).
import json
DESK_TOP = 1297
def boxes(n, t0=None, x=700):   # a stack of small boxes on the desk
    out = []
    for k in range(n):
        b = dict(type="box", x=x + (k % 2) * 14, y=DESK_TOP - k * 98, scale=.48, color="#d9a066", z=1.7 + k * .01)
        if k == 0: b["text"] = "URGENT"; b["color"] = "#E7C037"
        if t0 is not None and k > 0: b["in"] = round(t0 + (k - 1) * .55, 2)
        out.append(b)
    return out
office = lambda: [dict(type="chair", x=300, z=.2), dict(type="desk", x=620, z=1.5), dict(type="laptop", x=530, y=DESK_TOP, z=1.6)]
MAXDESK = dict(id="max", x=320, face="right", pose="typing", z=1)
scenes = [
 dict(id="hook", dur=3.0, bg="room",
  props=[dict(type="bed", x=420), dict(type="alarm", x=965, on=True, scale=.9), dict(type="bigclock", x=380, y=1000, scale=.8, text="7:00", **{"in": .05})],
  actors=[dict(id="max", x=880, y=1328, pose="lie", mood="sleep", track=[dict(t=.5, x=880, y=1328), dict(t=.8, x=720, y=1500, pose="jump", mood="shock", action="jump"), dict(t=1.4, pose="shock", action="breathe")])],
  fx=[dict(type="burst", x=965, y=1420, t=0, scale=.7), dict(type="exclaim", on="max", t=.9, dx=70)],
  shake=[dict(t=.5, d=.3, amp=14)],
  captions=[dict(text="Every *office* worker's day:", t=.15, d=2.85)],
  sfx=[dict(name="alarm", t=0, len=1.4)]),
 dict(id="rush", dur=2.8, bg="kitchen", transition="whip",
  actors=[dict(id="max", x=-160, mood="scared", action="run", track=[dict(t=0, hold="toast"), dict(t=1.2, x=1260, ease="linear"), dict(t=1.4, hold="toothbrush"), dict(t=2.7, x=-160, ease="linear")])],
  fx=[dict(type="speed", on="max", dy=200, t=0, d=2.8)],
  captions=[dict(text="No time!", t=.2, d=2.5, style="stamp", pos="upper")]),
 dict(id="bus", dur=3.2, bg="street", transition="whipLeft",
  props=[dict(type="bus", x=640, track=[dict(t=1.7, x=640), dict(t=3.1, x=1700)])],
  actors=[dict(id="max", x=-160, mood="scared", action="run", out=1.55, track=[dict(t=0), dict(t=1.2, x=330, ease="linear", pose="jump", action="jump", mood="joy")])],
  fx=[dict(type="dust", x=360, y=1480, t=1.2), dict(type="check", x=640, y=1000, t=1.7, d=.9)],
  captions=[dict(text="*Made* it!", t=1.6, d=1.6, style="stamp", pos="upper")],
  sfx=[dict(name="engine", t=1.7)]),
 dict(id="desk", dur=3.4, bg="office", transition="iris",
  props=[dict(type="wallclock", x=250, y=800, text="9:00", scale=.9)] + office() + [dict(type="box", x=700, y=900, scale=.48, color="#E7C037", text="URGENT", z=1.7, **{"in": 1.0}, track=[dict(t=1.0, y=900), dict(t=1.35, y=DESK_TOP)])],
  actors=[dict(MAXDESK, mood="happy", track=[dict(t=1.4, mood="shock", action="breathe")]),
          dict(id="boss", x=900, face="left", pose="hold", mood="smug", track=[dict(t=1.0, pose="point", action="talk"), dict(t=2.6, action="breathe", pose="idle")])],
  shake=[dict(t=1.35, d=.3, amp=12)],
  bubbles=[dict(on="boss", text="Need this today!", t=1.0, d=2.2, shout=True, dx=80, size=56)],
  sfx=[dict(name="thud", t=1.35)]),
 dict(id="overload", dur=4.0, bg="office", transition="cut",
  camera=[dict(t=0, zoom=1.0), dict(t=4, zoom=1.06, y=60)],
  props=[dict(type="wallclock", x=250, y=800, text="", speed=12, scale=.9)] + office() + boxes(6, t0=.4),
  actors=[dict(MAXDESK, mood="scared", action="type")],
  fx=[dict(type="sweat", on="max", dx=40, t=.3, d=3.6), dict(type="steam", on="max", t=2.0, d=2.0)],
  captions=[dict(text="Meetings. Emails. *Deadlines.*", t=.3, d=3.7)],
  sfx=[dict(name="tick", t=round(.2 + i * .18, 2), gain=-9) for i in range(20)] + [dict(name="buzz", t=1.1), dict(name="buzz", t=2.4)]),
 dict(id="evening", dur=3.2, bg=dict(type="office", night=True), transition="dip",
  props=[dict(type="wallclock", x=250, y=800, text="", scale=.9)] + office() + boxes(6),
  actors=[dict(MAXDESK, pose="sleepSit", mood="tired")],
  fx=[dict(type="zzz", on="max", dx=60, t=.6, d=2.6)],
  captions=[dict(text="*6:00 PM*", t=.2, d=2.9, style="stamp", pos="upper")]),
 dict(id="home", dur=4.2, bg=dict(type="street", night=True), transition="cut",
  actors=[dict(id="max", x=1200, face="left", pose="tired", mood="tired", action="walk", hold="briefcase", track=[dict(t=0), dict(t=4.2, x=150, ease="linear")])],
  captions=[dict(text="The way home...", t=.4, d=3.6)]),
 dict(id="bed", dur=3.8, bg=dict(type="room", night=True), transition="dip",
  props=[dict(type="bed", x=420), dict(type="alarm", x=965, on=False, scale=.9)],
  actors=[dict(id="max", x=-120, face="right", pose="tired", mood="tired", action="walk", hold="briefcase", track=[dict(t=0), dict(t=1.4, x=600, action="breathe"), dict(t=1.7, x=880, y=1328, pose="lie", mood="sleep", hold=None)])],
  shake=[dict(t=1.8, d=.3, amp=12)],
  fx=[dict(type="zzz", on="max", dx=-200, dy=60, t=2.0, d=1.8)],
  captions=[dict(text="*Finally.*", t=2.0, d=1.8)],
  sfx=[dict(name="thud", t=1.8), dict(name="snore", t=2.2)]),
 dict(id="loop", dur=3.4, bg=dict(type="room", night=True), transition="flash",
  props=[dict(type="bed", x=420), dict(type="alarm", x=965, on=True, scale=.9), dict(type="bigclock", x=380, y=1000, scale=.8, text="7:00", **{"in": .05})],
  actors=[dict(id="max", x=880, y=1328, pose="lie", mood="shock", action="tremble")],
  fx=[dict(type="burst", x=965, y=1420, t=0, scale=.7), dict(type="exclaim", on="max", t=.3, dx=-200, dy=40)],
  shake=[dict(t=.1, d=.4, amp=16)],
  captions=[dict(text="Repeat. Tag a *coworker.*", t=.6, d=2.8)],
  sfx=[dict(name="alarm", t=0, len=1.6)]),
]
chars = json.load(open('characters.json', encoding='utf-8'))
starts, t = [], 0
for s in scenes: starts.append(round(t, 2)); t += s['dur']
story = dict(slug="ex01-busy-day", title="Every office worker's day",
 cast={"max": chars["max"], "boss": dict(chars["boss"], tie="gold")},
 music=dict(bpm=116, sections=[dict(at=0, mood="playful"), dict(at=starts[4], mood="tense"), dict(at=starts[5], mood="hush"), dict(at=starts[6], mood="sad"), dict(at=starts[8], mood="playful")]),
 ambience=[dict(name="amb_city_light_traffic", at=starts[2], len=3.2, level=-27), dict(name="amb_office", at=starts[3], len=7.4, level=-30), dict(name="amb_city_light_traffic", at=starts[6], len=4.2, level=-33)],
 scenes=scenes)
json.dump(story, open('stories/ex01-busy-day.json', 'w', encoding='utf-8'), indent=1)
print(round(t, 2), starts)
