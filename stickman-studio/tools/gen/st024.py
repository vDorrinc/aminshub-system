# Generates stories/st024-1-vs-100.json (edit here, then re-run).
import json, sys; sys.path.insert(0, 'tools/gen'); from crowd import crowd, EXTRAS
CR = dict(rows=4, gap=46, row_dy=60, front_scale=.6)
def C(x0, **k):
    ex = k.pop('extra', None)
    def e(i, r, c, a):
        d = {"autoFace": False}
        if ex: d.update(ex(i, r, c, a))
        return d
    return crowd(x0=x0, extra=e, **CR, **k)
WIDE = dict(zoom=.7, x=200, y=-80)
def rope(x=600, **k): return dict(type="rope", x=x, y=1290, len=700, z=.9, **k)
def flag(**k): return dict(type="flag", x=360, z=.1, **k)
def line(**k): return dict(type="line", x=360, y=1560, len=120, z=.05, **k)
MAX = lambda **k: dict(id="max", scale=.8, autoFace=False, face="right", **k)

# pull: three jerks, everyone moves right together
J = [(.4, .8, 60), (1.6, 2.0, 60), (2.8, 3.2, 50)]
def pull_track(x0, extra=None):
    tr, x = [], x0
    for a, b, d in J:
        tr += [dict(t=a, x=x), dict(t=b, x=x + d)]; x += d
    if extra: tr[0].update(extra)
    return tr
def fall(i, r, c, a):   # dominoes: the front columns go first
    tf = round(.35 + c * .022 + r * .03, 3)
    return {"track": [dict(t=tf, x=a["x"]), dict(t=tf + .3, x=a["x"] + 260, pose="lie", face="right", mood="dizzy")]}
def lying(i, r, c, a): return {"x": a["x"] + 260, "pose": "lie", "face": "right", "mood": "dizzy"}

scenes = [
 dict(id="hook", dur=3.2, bg="park",
  camera=[dict(t=0, zoom=1.6, x=-420, y=290), dict(t=.5, zoom=1.6, x=-420, y=290), dict(t=2.0, **WIDE)],
  props=[flag(), line()],
  actors=[MAX(x=120, pose="idle", mood="smug", track=[dict(t=1.8, mood="shock", pose="shock")])] + C(540, pose="idle", mood="angry"),
  fx=[dict(type="exclaim", on="max", t=1.9, dx=60)],
  captions=[dict(text="1 vs *100.*", t=.2, d=3.0, style="title", size=150)],
  sfx=[dict(name="step", t=1.0 + i * .12, gain=-6) for i in range(6)]),
 dict(id="rope", dur=2.6, bg="park", transition="cut", camera=[dict(t=0, **WIDE)],
  props=[rope(in_=.3), flag(), line()],
  actors=[MAX(x=120, pose="shock", mood="scared", track=[dict(t=1.2, pose="tug", mood="angry")])] + C(540, pose="idle", mood="angry", extra=lambda i, r, c, a: {"track": [dict(t=1.2 + c * .01, pose="tug")]}),
  captions=[dict(text="Tug of war.", t=.2, d=2.4)]),
 dict(id="pull", dur=4.4, bg="park", transition="cut",
  camera=[dict(t=0, zoom=.8, x=260, y=-40)],
  props=[rope(track=pull_track(600)), flag(), line()],
  actors=[MAX(x=120, pose="tug", mood="scared", action="tremble", track=pull_track(120))] + C(540, pose="tug", mood="angry", extra=lambda i, r, c, a: {"track": pull_track(a["x"])}),
  shake=[dict(t=a, d=.3, amp=10) for a, _, _ in J],
  fx=[dict(type="sweat", on="max", dx=40, t=.5, d=3.8)],
  captions=[dict(text="No chance...", t=1.0, d=3.3)],
  sfx=[dict(name="thud", t=a, gain=-4) for a, _, _ in J]),
 dict(id="edge", dur=2.8, bg="park", transition="zoom",
  camera=[dict(t=0, zoom=2.2, x=-200, y=430), dict(t=2.8, zoom=2.4, x=-190, y=450)],
  props=[rope(x=770), flag(), line()],
  actors=[MAX(x=290, pose="tug", mood="scared", action="tremble")] + C(710, pose="tug", mood="angry"),
  sfx=[dict(name="tick", t=.3 + i * .4, gain=-6) for i in range(6)]),
 dict(id="idea", dur=2.4, bg="park", transition="cut",
  camera=[dict(t=0, zoom=1.6, x=-250, y=240)],
  props=[rope(x=770), flag(), line()],
  actors=[MAX(x=290, pose="tug", mood="scared", track=[dict(t=.9, mood="smug")])] + C(710, pose="tug", mood="angry"),
  fx=[dict(type="idea", on="max", t=.5, d=1.6)],
  sfx=[dict(name="ding", t=.55)]),
 dict(id="letgo", dur=4.0, bg="park", transition="cut",
  camera=[dict(t=0, zoom=.75, x=260, y=-60)],
  props=[rope(x=770, out=.9, track=[dict(t=.3, x=770), dict(t=.9, x=1500)]), flag(), line()],
  actors=[MAX(x=290, pose="tug", mood="smug", track=[dict(t=.3, pose="shrug", mood="smug")])] + C(710, pose="tug", mood="angry", extra=fall),
  shake=[dict(t=.6, d=.9, amp=26)],
  fx=[dict(type="dust", x=900 + k * 220, y=1480, t=.65 + k * .12, scale=1.2) for k in range(5)],
  captions=[dict(text="He let *go.*", t=1.5, d=2.5, style="stamp", size=130)],
  sfx=[dict(name="whoosh", t=.3), dict(name="thud", t=.65), dict(name="thud", t=.9, gain=-3), dict(name="boing", t=1.2)]),
 dict(id="pile", dur=4.6, bg="park", transition="cut",
  camera=[dict(t=0, zoom=.75, x=260, y=-60), dict(t=4.6, zoom=.85, x=200, y=-20)],
  props=[flag(), line(), dict(type="trophy", x=560, in_=.4, scale=.8, z=1.2, track=[dict(t=2.3, x=560, y=1500), dict(t=2.6, x=450, y=965)])],
  actors=[MAX(x=290, pose="idle", mood="smug", track=[dict(t=.8, x=290, action="walk"), dict(t=2.0, x=450, action="breathe"), dict(t=2.4, pose="cheer", mood="joy")])] + C(710, extra=lying),
  fx=[dict(type="dizzy", on=f"c{k}", t=.2, d=4.2) for k in (0, 3, 8, 26, 31)] + [dict(type="sparkle", x=560, y=1350, t=.5, d=1.5)],
  captions=[dict(text="Nobody said he had to *hold* it.", t=2.6, d=2.0, size=76)]),
 dict(id="win", dur=6.0, bg="park", transition="cut",
  camera=[dict(t=0, zoom=1.0, x=60, y=-100)],
  props=[flag(), line(), dict(type="trophy", x=450, y=965, scale=.8, z=1.2)],
  actors=[MAX(x=450, pose="cheer", mood="joy")] + C(710, extra=lambda i, r, c, a: dict(lying(i, r, c, a), **({"track": [dict(t=2.4, pose="sit", mood="dizzy"), dict(t=3.4, pose="lie")]} if i == 0 else {}))),
  fx=[dict(type="confetti", x=540, y=500, t=.2, d=2.5), dict(type="sparkle", x=450, y=870, t=.2, d=5.5), dict(type="dizzy", on="c0", t=2.5, d=1.2)],
  captions=[dict(text="Who *really* won?", t=.9, d=5.1, size=96)],
  sfx=[dict(name="boing", t=3.4)]),
]
def fix(o):
    if isinstance(o, dict): return {('in' if k == 'in_' else k): fix(v) for k, v in o.items()}
    if isinstance(o, list): return [fix(v) for v in o]
    return o
chars = json.load(open('characters.json', encoding='utf-8'))
starts, t = [], 0
for s in scenes: starts.append(round(t, 2)); t += s['dur']
story = dict(slug="st024-1-vs-100", title="1 vs 100 Stickmen: tug of war",
 cast={"max": chars["max"], **EXTRAS},
 music=dict(bpm=120, sections=[dict(at=0, mood="tense"), dict(at=starts[3], mood="hush"), dict(at=starts[4], mood="playful"), dict(at=starts[6], mood="happy")]),
 scenes=fix(scenes))
json.dump(story, open('stories/st024-1-vs-100.json', 'w', encoding='utf-8'), indent=1)
print(round(t, 2), starts)
