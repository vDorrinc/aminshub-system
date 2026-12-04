import json, sys, time, os
sys.path.insert(0, os.path.dirname(__file__))
from commons import search
f = sys.argv[1]; res = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
for q in sys.argv[2:]:
    if isinstance(res.get(q), list): continue
    for a in range(3):
        try: res[q] = search(q); break
        except Exception as e: res[q] = str(e); time.sleep(20)
    print(q, len(res[q]) if isinstance(res[q], list) else res[q], flush=True); time.sleep(6)
json.dump(res, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
