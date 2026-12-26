# Mixes the light groups of signpro_dawn.py and develops them. args: out [sky= sun= key= screen= exp=] ; writes out.mix.png (straight alpha) and out.over.png (over the page's sky)
import sys, numpy as np; from lib import sky as S; import bpy
from PIL import Image
out = sys.argv[1]; G = dict(sky=1.0, sun=1.0, key=1.0, screen=1.0, exp=0.0, edge=.19)
for kv in sys.argv[2:]: k, v = kv.split("="); G[k] = float(v)
S.reset(w=64, h=64, samples=1); al = np.load(out + ".alpha.npy"); lin = sum(np.load(f"{out}.{g}.npy") * G[g] for g in ("sky", "sun", "key", "screen"))
# The far edge of the desk is level and out of focus, so its coverage is the same all along a row: the mean of the row, without the grain.
row = al.mean(1); last = int(np.argmax(row > .995)); al = al.copy(); al[:last] = row[:last, None]
near = slice(last, last + max(2, al.shape[0] // 90)); hold = sum(np.load(f"{out}.{g}.npy") * G[g] for g in ("sky", "sun", "key", "screen"))[near].mean(0)
kw = max(3, al.shape[1] // 60) | 1; pad = np.pad(hold, ((kw // 2, kw // 2), (0, 0)), "edge"); hold = np.stack([np.convolve(pad[:, c], np.ones(kw) / kw, "valid") for c in range(3)], -1)
a = np.clip(al, 0, 1)[..., None]; lin[:last] = hold[None] * a[:last]; st = np.where(a > .004, lin / np.maximum(a, .004), 0).astype(np.float32); S.develop(st, out + ".mix.rgb.png", G["exp"])
rgb = np.asarray(Image.open(out + ".mix.rgb.png").convert("RGB")); im = np.dstack([rgb, np.round(a[..., 0] * 255).astype(np.uint8)]); Image.fromarray(im, "RGBA").save(out + ".mix.png")
H, W = al.shape; yy, xx = np.mgrid[0:H, 0:W]; e = G["edge"]  # the page's sky, down to the edge of the desk
t = np.clip(yy / H / max(e, .02), 0, 1); c1, c2, c3, c4 = [np.array(c, float) for c in ((62, 76, 176), (150, 158, 236), (244, 176, 148), (252, 218, 182))]
bg = c1 + (c2 - c1) * t[..., None]; d = np.hypot((xx / W - .62) / .75, (yy / H - e * 1.1) / .22); w = np.clip(1 - d, 0, 1)[..., None] ** 1.2; bg = bg * (1 - w) + c3 * w; w2 = np.clip(1 - d / .4, 0, 1)[..., None]; bg = bg * (1 - w2) + c4 * w2
Image.fromarray(np.clip(rgb * a + bg * (1 - a), 0, 255).astype(np.uint8)).save(out + ".over.png"); print("mixed", out, G)
