"""Re-render only the Old Dhaka spans the two Bangla Orbit Shorts need (16:9 silent)."""
import os, sys, importlib.util
sys.path.insert(0, 'C:/Meftahul Amin/cine')
BP = 'C:/Meftahul Amin/cine/projects/puran-dhaka/build.py'
spec = importlib.util.spec_from_file_location('pd_build', BP); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
from cinekit.core import render
OUT = 'C:/Meftahul Amin/shorts/bo-shorts/work'
if __name__ == '__main__':
    m.make_timeline()
    for name, t0, t1 in [('H01_purano', 216.60, 252.30), ('H01_pesha', 82.45, 105.50)]:
        out = f'{OUT}/{name}_src.mp4'
        if os.path.exists(out): continue
        render(os.path.abspath(BP), out, m.F, m.TOTAL, frames=(int(round(t0 * 30)), int(round(t1 * 30))))
