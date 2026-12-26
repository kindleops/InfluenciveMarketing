"""A facade in raking light: the pale ghost of CRADWELL MUTUAL in weathered limestone with its drill holes, and the first new letter, a steel C, just mounted.
run.sh scenes/still_solution-rebrand.py [wide|tall] [sketch|proof|final] [key=value …]   units: the new letter is 1 high; the wall stands upright in y = 0"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from lib import sky as S, still as T
j = T.job("solution-rebrand", el=-11, az=-50, h=1.62, ax=.575, ay=.54, tx=0, tz=.5, lens=48, blur=5, roll=0, key=1, kaz=-76, kel=38, kd=2.2, warm=.5, back=0, face=1, faz=57, fel=6, tape=0, halo=1, l0=.14, l1=.52, ghost=1, dirt=1, cap=1.08, dep=.17, off=.07, rub=1)
if j.kind == "tall": vars(j.p).update(dict(h=2.1, ax=.41, ay=.61, el=-12) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, at=(1.0, 0, .5), surface=False, key=.001, back=.001, warm=.001, boxes=0, fill=.55, crop=j.crop)
WALL = Matrix.Rotation(math.pi / 2, 4, "X")      # x along the wall, y up, z out of it
rng = np.random.default_rng(7)
# ---- what sixty years left on the stone: a map of the wall (red: where the old letters kept it clean; green: dirt that ran down; blue: rust below the holes)
X0, Y0, X1, Y1, PPU = -1.4, -1.5, 8.6, 2.5, 480; W, Hh = int((X1 - X0) * PPU), int((Y1 - Y0) * PPU); px = lambda x, y: ((x - X0) * PPU, (Y1 - y) * PPU)
caph = 1.0; f0 = ImageFont.truetype(T.FONTS + "news-500.ttf", 1000); b = f0.getbbox("H", anchor="ls"); em = p.cap / (-b[1] / 1000); font = ImageFont.truetype(T.FONTS + "news-500.ttf", int(round(em * PPU)))
mask = Image.new("L", (W, Hh), 0); x = -.56; base = -.035; track = .10; spans = []
for ch in "CRADWELL MUTUAL":
    one = Image.new("L", (W, Hh), 0); ImageDraw.Draw(one).text(px(x, base), ch, font=font, fill=255, anchor="ls"); a = font.getlength(ch) / PPU
    if ch != " ": spans.append((x, x + a, np.asarray(one) > 127)); mask = Image.fromarray(np.maximum(np.asarray(mask), np.asarray(one)))
    x += a + track
    if x > X1 - .2: break
g = np.asarray(mask).astype(np.float32) / 255
def smooth(shape, cells, seed):      # soft value noise by enlarging random numbers
    r = np.random.default_rng(seed).random(cells).astype(np.float32); return np.asarray(Image.fromarray(r).resize((shape[1], shape[0]), Image.BICUBIC))
holes = []; q = 8      # three or four holes to a letter, in the middle of its strokes
for a, b2, m in spans:
    s = np.asarray(Image.fromarray((m[::q, ::q] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.4))).astype(float); ys, xs = np.nonzero(s > .88 * s.max()); P = np.stack([xs, ys], 1).astype(float); c = [P[np.argmin(P[:, 0] * .3 + P[:, 1])]]
    for _ in range(3): d = np.min([np.hypot(*(P - k).T) for k in c], 0); c.append(P[np.argmax(d)])
    holes += [(X0 + k[0] * q / PPU, Y1 - k[1] * q / PPU) for k in c]
streak = np.zeros((Hh, W), np.float32); col = smooth((1, W), (1, 420), 3)[0] * .6 + smooth((1, W), (1, 1500), 4)[0] * .4; col = np.clip((col - .42) / .4, 0, 1); run = np.zeros(W, np.float32); edge = np.maximum(0, g - np.roll(g, -1, 0))
keep = .9955 + .003 * smooth((1, W), (1, 700), 9)[0]
for y in range(Hh): run = run * keep + edge[y] * col; streak[y] = np.minimum(run, 1)
streak *= (1 - g * .75); rust = np.zeros((Hh, W), np.float32); YY, XX = np.mgrid[0:Hh, 0:W].astype(np.float32)
for hx, hy in holes:
    cx, cy = px(hx, hy); L = rng.uniform(.12, .42) * PPU; w = rng.uniform(.010, .017) * PPU; x0, x1, y0, y1 = int(cx - 40), int(cx + 40), int(cy), int(min(Hh, cy + 2.6 * L))
    if x0 < 0 or x1 > W: continue
    u, v = XX[y0:y1, x0:x1], YY[y0:y1, x0:x1] - cy; wob = 2.2 * np.sin(v / 23 + hx * 9); rust[y0:y1, x0:x1] = np.maximum(rust[y0:y1, x0:x1], np.exp(-((u - cx - wob) / w) ** 2) * np.exp(-v / L) * rng.uniform(.5, 1))
soft = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
img = bpy.data.images.new("wall", W, Hh, float_buffer=True, is_data=True, alpha=False); d = np.ones((Hh, W, 4), np.float32); d[..., 0], d[..., 1], d[..., 2] = soft, streak, rust; img.pixels.foreach_set(d[::-1].ravel()); img.update()
# ---- limestone
h = T.Hand("limestone", rough=.92, spec=.18); co = h.at(); t = h.n.new("ShaderNodeTexImage"); t.image = img; t.interpolation = "Cubic"; t.extension = "EXTEND"
h.l.new(h.node("Mapping", Vector=co, Location=(-X0 / (X1 - X0), -Y0 / (Y1 - Y0), 0), Scale=(1 / (X1 - X0), 1 / (Y1 - Y0), 1)), t.inputs[0]); sep = h.n.new("ShaderNodeSeparateColor"); h.l.new(t.outputs[0], sep.inputs[0]); G, D, R = sep.outputs[0], sep.outputs[1], sep.outputs[2]
big = h.noise(.9, 6, .6, .3); mid = h.noise(5.5, 6, .62); rain = h.noise(1.0, 5, .62, .2, h.at((2.6, .34, 1))); fine = h.noise(120, 4, .6); pit = h.range(h.noise(26, 4, .6), .66, .74, 0, 1)
grime = h.math("ADD", h.math("MULTIPLY", h.range(rain, .32, .70, 0, 1), .42), h.math("MULTIPLY", h.range(big, .3, .7, 0, 1), .58))
old = h.mix(grime, (.085, .083, .090), (.026, .026, .034)); clean = h.mix(h.range(mid, .3, .7, 0, 1), (.36, .345, .335), (.27, .262, .262))
worn = h.math("MULTIPLY", G, h.range(h.math("ADD", h.math("MULTIPLY", mid, .5), h.math("MULTIPLY", big, .5)), .30, .62, .97 * p.ghost, .58 * p.ghost))      # the pale letters are not equally pale
c = h.mix(worn, old, clean); c = h.mix(h.math("MULTIPLY", D, .72 * p.dirt), c, (.016, .016, .022)); c = h.mix(h.math("MULTIPLY", R, .75), c, (.060, .026, .014)); c = h.mix(h.math("MULTIPLY", pit, .5), c, (.02, .02, .025))
hgt = h.math("ADD", h.math("ADD", h.math("MULTIPLY", fine, .13), h.math("MULTIPLY", mid, .55)), h.math("ADD", h.math("MULTIPLY", pit, -.55), h.math("MULTIPLY", G, -.20)))
h.set(color=c, normal=h.bump(hgt, .022, .85)); T._rim(h, st.ground, None if st.tall else (p.l0, p.l1), None if st.tall else (.0, .10), (.15, .44) if st.tall else None); stone = h.m
wall = T.mesh([(-9, -5, -.8), (16, -5, -.8), (16, 6, -.8), (-9, 6, -.8), (-9, -5, 0), (16, -5, 0), (16, 6, 0), (-9, 6, 0)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], stone, "wall", smooth="flat")
hole = T.Hand("hole", color=(.006, .006, .008), rough=.9, spec=.1).m; J = []
rows = [-2.05, -.78, .49, 1.76, 3.03]      # courses of stone, 1.27 high
for y in rows: J.append((Matrix.Translation((16, y, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), .020, 25))
for i, y in enumerate(rows[:-1]):
    for k in range(-2, 7): J.append((Matrix.Translation((k * 2.36 + (.35 if i % 2 else 1.53), y, 0)), .018, 1.27))
T.cut(wall, T.bars(J[:len(rows)], .024, slope=.35, mat=stone)); T.cut(wall, T.bars(J[len(rows):], .022, slope=.35, mat=stone))
def drill(x, y, r, depth):
    n = 20; a = np.arange(n) / n * math.tau + rng.uniform(0, 1); w = 1 + rng.normal(0, .07, n); V = [(x + r * q * k * math.cos(t), y + r * q * k * math.sin(t), z) for z, q in ((-depth, .82), (.02, 1.05)) for t, k in zip(a, w)]
    return T.mesh(V, [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], hole, "drill")
T.cut(wall, T.join([drill(x, y, .0215, .10) for x, y in holes])); wall.matrix_world = WALL
# ---- the new letter
steel = T.polished("mirror steel", color=(.66, .67, .71), rough=.10); side = T.brushed_steel("milled edge", grain="blasted", rough=.24)
C = T.words("C", "inter-600", cap=1.0, depth=p.dep, chamfer=.016, align="center", mat=steel); cw = C["width"]; T.paint(C, side, lambda c, n: np.abs(n[:, 2]) < .3)
C.matrix_world = WALL @ Matrix.Translation((-.05, 0, p.off + p.dep + .032))
for x, y in ((-.40, .5), (.13, .90), (.13, .10)): s = T.lathe([(0, -.03), (.016, -.03), (.016, p.off + .05), (0, p.off + .05)], side, bevel=.002, seg=40); s.matrix_world = WALL @ Matrix.Translation((x, y, 0))
x1 = cw / 2 + .10
if p.tape:      # the line on which the next letters will stand
    pt = T.enamel("tape", rough=.7, gloss=.0, glow=.03); tp = T.sheet(9.0, .055, pt, thick=.0035, wave=.0015, seed=5, n=400)
    def torn(a): e = np.clip(1 - (a[:, 0] + 4.5) / .03, 0, 1); a = a.copy(); a[:, 0] += e * (.016 * np.sin(a[:, 1] * 210) + .010 * np.sin(a[:, 1] * 530 + 1)); a[:, 2] += .02 * np.clip(1 - (a[:, 0] + 4.5) / .10, 0, 1) ** 2; return a
    T.bend(tp, torn); tp.matrix_world = WALL @ Matrix.Translation((x1 + 4.5, -.034, .002))
if p.halo:
    e = T.words("C", "inter-400", cap=.92, depth=.004, align="center", mat=S.emission("led", S.rgb((255, 190, 150)), 9.0 * p.halo) if hasattr(S, "emission") else None); e.matrix_world = WALL @ Matrix.Translation((-.05, .04, p.off - .002))
    if not hasattr(S, "emission"): m = T.Hand("led", color=(0, 0, 0), emit=S.rgb((255, 176, 132)), emit_k=13.0 * p.halo).m; e.data.materials.clear(); e.data.materials.append(m)
# ---- light: one low lamp far to the left, along the wall
T.lamp(st, "key", p.kaz, p.kel, p.kd, 1.2, 1.2, T.LAVENDER, 3.8 * p.key, at=(1.6, 0, .5), fall=.2); T.lamp(st, "warm", 80, -8, 2.2, .5, .9, T.PEACH, .22 * p.warm, at=(2.2, 0, .3))
T.box(st, "panel", p.faz, p.fel, 2.4, 1.1, 2.6, T.LAVENDER, 2.4 * p.face, hard="left", falloff=.95, at=(0, 0, .5)); T.box(st, "slit", -48, 34, 2.4, .35, 2.4, T.LAVENDER, 4.0 * p.face, hard="right", falloff=.6, at=(0, 0, .5))
wp = lambda x, y, z=0: WALL @ Vector((x, y, z)); top = p.off + p.dep + .03
T.cam(j.kind, wp(p.tx, p.tz, .12), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=wp(.45, .3, .1), blur=p.blur, roll=p.roll)
print("C", T.where(wp(-.05 - cw / 2, .5, top)), T.where(wp(-.05 + cw / 2, 0, top)), "top", T.where(wp(0, 1.0, top)), "old", [(round(a, 2), T.where(wp(a, .5)), T.where(wp(b2, .5))) for a, b2, _ in spans[:8]], "tape", T.where(wp(x1, -.03)))
T.finish(j.path, st)
