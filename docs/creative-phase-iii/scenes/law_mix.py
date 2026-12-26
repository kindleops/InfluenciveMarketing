"""Rebalances the lights of a finished render: run.sh is not needed, nothing is rendered. python scenes/law_mix.py <npy base> <out.png> room=.. window=r,g,b*k lamp=.. exposure=.. look=.."""
import sys; sys.path.insert(0, "/work/ascervon/render")
from lib import sky as S
import numpy as np
base, out = sys.argv[1], sys.argv[2]; o = dict(a.split("=") for a in sys.argv[3:])
def k(v): 
    c = [float(x) for x in v.split(",")]; return np.array(c if len(c) == 3 else c * 3, dtype=np.float32)
s = S.reset(w=64, h=64, samples=1, look=o.get("look", "AgX - Medium High Contrast"))
tot = 0
for g in ("room", "window", "lamp"): tot = tot + np.load(f"{base}.{g}.npy") * k(o.get(g, "1"))
S.develop(tot, out, float(o.get("exposure", 0)))
