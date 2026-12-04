import re, sys
sys.path.insert(0, '.')
import plan_uk as P
src = open(r'C:\Meftahul Amin\shorts\caregiver\work\build.py', encoding='utf-8').read()
src = re.sub(r'ROOT = r".*?"\nSRC = r".*?"\nBID = r".*?"\nDUR = [0-9.]+\n', lambda m: P.HEADER, src, count=1)
src = re.sub(r"json\.dump\(\{'id': 'caregiver-edit'.*?\n", lambda m: P.META + "\n", src, count=1)
src = re.sub(r"RED = \[.*?\]\n", lambda m: P.RED + "\n", src, count=1)
src = re.sub(r"MODES = \[.*?\]\n", lambda m: P.MODES + "\n", src, count=1, flags=re.S)
src = re.sub(r"ACC = \{.*?\}\n", lambda m: P.ACC + "\n", src, count=1)
a = src.index('# ---------------- the plan'); b = src.index("scenes = f'''")
src = src[:a] + '# ---------------- the plan ----------------' + P.PLAN + '\n' + src[b:]
open('build.py', 'w', encoding='utf-8').write(src)
print('ok', src.count('caregiver'), 'caregiver mentions left')
