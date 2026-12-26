"""Develops the passes of industry_street.py or industry_house.py again without rendering: industry_develop.py <out base without .png> group=gain … (groups left out keep 1)."""
import sys, glob, numpy as np
from lib import sky as S
out = sys.argv[1]; G = {k: float(v) for k, v in (a.split("=") for a in sys.argv[2:])}
s = S.reset(w=64, h=64, samples=1, look="AgX - Medium High Contrast"); names = sorted(f[len(out) + 1:-4] for f in glob.glob(out + ".*.npy")); names = [n for n in names if "." not in n]
res = {n: np.load(f"{out}.{n}.npy") * G.get(n, 1.0) for n in names}

S.light_passes(res, ["env"], [n for n in names if n != "env"], out); print("developed", names)
