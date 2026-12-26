"""Puts the moving parts of the picture together: base + cast (the capsule's shadow and gleam) + capsule + front (the brass mouth) = the full picture.
python still_workflow-tube_layer.py wide|tall"""
import sys, numpy as np; from PIL import Image, ImageDraw, ImageFilter
O = "/work/ascervon/render/out/still/"; W = "/work/ascervon/work/still/"; k = sys.argv[1]
def load(p, m="RGB"): return np.asarray(Image.open(O + p).convert(m)).astype(np.float32) / 255
def im(x): return Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))
def ar(x): return np.asarray(x).astype(np.float32) / 255
def blur(x, r): return ar(im(x).filter(ImageFilter.GaussianBlur(r)))
def grow(x, n): return ar(im(x).filter(ImageFilter.MaxFilter(2 * n + 1)))
def shrink(x, n): return ar(im(x).filter(ImageFilter.MinFilter(2 * n + 1)))
def over(b, l): return l[..., :3] * l[..., 3:] + b * (1 - l[..., 3:])
def save(l, n): q = im(l); q.save(O + f"workflow-tube-{n}-{k}.png"); return ar(q)
F, B = load(f"workflow-tube-{k}.png"), load(f"workflow-tube-base-{k}.png"); a, s, f = [load(f"workflow-tube-layers-{k}.{q}.png", "RGBA") for q in "asf"]
front = f[..., 3]; FR = save(np.dstack([F, front]), "front"); sil = s[..., 3]
d = np.abs(F - B).max(2); near = np.maximum(shrink(sil, 4), grow(sil, 3) * np.clip((d - .03) / .06, 0, 1)); hid = np.clip(grow(front, 4), 0, 1); near = near * (1 - hid) + sil * hid   # the glass bends the outline by a hair
under = blur(grow(front, 7), 4)[..., None]; col = F * (1 - under) + s[..., :3] * under; CA = save(np.dstack([col, near]), "capsule")
d = F - B; m = np.abs(d).max(2); keep = blur(grow((blur(np.clip(m * 8, 0, 1), 10) > .16).astype(np.float32), 10), 4); need = np.where(d > 0, d / np.maximum(1 - B, 1e-3), -d / np.maximum(B, 1e-3)).max(2); al = np.clip(need, 0, 1) * keep
al = al * (1 - shrink(np.maximum(near, front), 3)); C = np.clip((F - (1 - al[..., None]) * B) / np.maximum(al[..., None], 1 / 255), 0, 1); C[al < 1 / 255] = 0; CS = save(np.dstack([C, al]), "cast")
full = over(over(over(B, CS), CA), FR); e = np.abs(full - F).max(2) * 255; print("against the full picture: mean %.2f, 99.9%% %.1f, max %.0f" % (e.mean(), np.percentile(e, 99.9), e.max()))
H, L = near.shape; ys, xs = np.where(near > .5); print("capsule box %%: x %.1f-%.1f, y %.1f-%.1f" % (xs.min() / L * 100, xs.max() / L * 100, ys.min() / H * 100, ys.max() / H * 100))
def move(l, dx, dy, z=1.0, o=(0, 0)):
    q = im(l); ox, oy = o[0] * L, o[1] * H; return ar(q.transform(q.size, Image.AFFINE, (1 / z, 0, ox - (ox + dx * L) / z, 0, 1 / z, oy - (oy + dy * H) / z), Image.BICUBIC))
v = eval(sys.argv[2]) if len(sys.argv) > 2 else (.104, -.0535); z = float(sys.argv[3]) if len(sys.argv) > 3 else .985; o = eval(sys.argv[4]) if len(sys.argv) > 4 else (.751, .28)
S = [full, over(over(B, move(CA, v[0], v[1], z, o)), FR), over(np.ones_like(B) * [.2, .5, .3], CA), over(np.ones_like(B) * [.2, .5, .3], CS)]; w = 700; h = int(w * H / L); sh = Image.new("RGB", (2 * w + 6, 2 * h + 6))
for i, x in enumerate(S): sh.paste(im(x).resize((w, h)), ((i % 2) * (w + 6), (i // 2) * (h + 6)))
sh.save(W + f"_layer_{k}.png")
