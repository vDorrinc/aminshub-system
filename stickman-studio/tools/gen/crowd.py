# Crowd helper: many small extras in rows (back rows smaller and higher). Used by ST024.
EXTRAS = {
  "exA": {"name": "Extra A", "color": "grey",   "hair": "none"},
  "exB": {"name": "Extra B", "color": "orange", "hair": "spike", "hairColor": "#2b2320"},
  "exC": {"name": "Extra C", "color": "teal",   "hair": "cap",   "hairColor": "#072016"},
  "exD": {"name": "Extra D", "color": "brown",  "hair": "side",  "hairColor": "#3a2a1e"},
  "exE": {"name": "Extra E", "color": "red",    "hair": "curly", "hairColor": "#2a211b"},
}
def crowd(n=100, x0=470, rows=5, gap=44, front_scale=.62, row_dy=42, face="left", pose="idle", mood="angry", extra=None, z0=0.6):
    per = -(-n // rows); out = []; keys = list(EXTRAS)
    for i in range(n):
        r, c = divmod(i, per)
        sc = front_scale * (1 - r * .07)
        a = {"id": f"c{i}", "char": keys[(i * 7 + r) % 5], "x": x0 + c * gap + (r % 2) * gap / 2,
             "y": 1500 - r * row_dy, "scale": round(sc, 3), "face": face, "pose": pose, "mood": mood,
             "z": round(z0 - r * .05, 3)}
        if extra: a.update(extra(i, r, c, a))
        out.append(a)
    return out
