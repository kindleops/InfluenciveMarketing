# Develops the saved passes of backend_rest.py again, without rendering. args: out [env= etch= order= glow=]
import sys, numpy as np; from lib import sky as S
from PIL import Image, ImageFilter
out = sys.argv[1]; G = dict(env=1.0, etch=1.0, order=1.0, glow=1.0, light=.0)
for kv in sys.argv[2:]: k, v = kv.split("="); G[k] = float(v)
s = S.reset(w=64, h=64, samples=1, look="None"); s.view_settings.view_transform = "Standard"
al = np.load(out + ".alpha.npy"); H, W = al.shape; A = np.clip(al, 0, 1)[..., None]; st = lambda x: np.where(A > .004, x / np.maximum(A, .004), 0).astype(np.float32)
base = np.load(out + ".env.npy") * G["env"] + np.load(out + ".etch.npy") * G["etch"]; od_ = np.load(out + ".order.npy") * G["order"]
S.develop(st(base), out + ".b.png"); S.develop(st(base + od_), out + ".o.png"); b = np.asarray(Image.open(out + ".b.png").convert("RGB")); o2 = np.asarray(Image.open(out + ".o.png").convert("RGB"))
Image.fromarray(np.dstack([b, np.round(A[..., 0] * 255).astype(np.uint8)]), "RGBA").save(out + ".plate.png")
od = np.clip((o2.astype(np.int16) - b) * A, 0, 255).astype(np.float32); k = W / 1000
soft = lambda q: np.stack([np.asarray(Image.fromarray(np.clip(od[..., c], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q * k))).astype(np.float32) for c in range(3)], -1)
od = od + (soft(3) * .55 + soft(11) * .75 + soft(34) * .9) * G["glow"]; Image.fromarray(np.clip(od, 0, 255).astype(np.uint8)).save(out + ".order.png")
yy, xx = np.mgrid[0:H, 0:W]; t = yy / H; g = [np.array(c, float) for c in ((22, 24, 52), (62, 76, 176), (150, 158, 236), (244, 176, 148), (252, 218, 182))]
bg = np.where((t < .5)[..., None], g[0] + (g[1] - g[0]) * (t / .5)[..., None], g[1] + (g[2] - g[1]) * ((t - .5) / .5)[..., None]); dd = np.hypot((xx / W - .64) / 1.2, (yy / H - 1.14) / .82); wm = np.clip(1 - dd / .62, 0, 1)[..., None]; bg = bg * (1 - wm) + g[3] * wm
Image.fromarray(np.clip(b * A + bg * (1 - A) + np.clip(od, 0, 255), 0, 255).astype(np.uint8)).save(out + ".over.png"); print("mixed", out, G)
