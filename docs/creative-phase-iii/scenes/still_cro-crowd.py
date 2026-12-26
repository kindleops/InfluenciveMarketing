"""Hundreds of turned pegs stream toward a narrow gate and jam before a low step.
run.sh scenes/still_cro-crowd.py [wide|tall] [sketch|proof|final] [key=value …]    In its own axes the wall lies along x, the gate at the origin, the crowd comes from +y; p.turn turns all of it."""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("cro-crowd", turn=-24, h=2.55, el=35, ax=.585, ay=.70, lens=85, blur=9, sun_el=18, sun_az=-130, soft=1.4, shade=.04, warm=.8, cool=1.45, n=620, wl=1.03, blush=1.0, roll=0, words=1, wh=.17, seed=4)
if j.kind == "tall": vars(j.p).update(dict(h=3.0, ax=.43, ay=.75, el=38, seed=5) | j.given)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, warm=p.warm, cool=p.cool, blush=p.blush, crop=j.crop)
M = Matrix.Rotation(math.radians(p.turn), 4, "Z")
GX = -.20      # where along the wall the gate is
R, GAP, WT, WH, SH = .066, .20, .13, p.wh, .046; Y1 = WT / 2 + .43      # a peg's foot, the gate's width, the wall, the step; Y1: where the step begins
SW = 1.02
C = np.load(T.TEX + "cro-crowd/crowd-%d.npy" % int(p.seed)); P, RR = C[:, :2], C[:, 2] * 1.07      # from still_cro-crowd_sim.py
rng = np.random.default_rng(9)
# ---- the pegs ----
h = T.Hand("limed maple", spec=.32, rough=.5, coat=.12, coat_rough=.35); rnd = h.node("ObjectInfo", out=5); off = h.node("CombineXYZ", X=h.math("MULTIPLY", rnd, 31), Y=h.math("MULTIPLY", rnd, 17), Z=h.math("MULTIPLY", rnd, 7)); co = h.node("VectorMath", {"operation": "ADD"}, i_0=h.at((26, 26, 2.4)), i_1=off)
gr = h.noise(1.0, 5, .62, .6, co); fib = h.noise(1.0, 3, .6, 0, h.node("VectorMath", {"operation": "ADD"}, i_0=h.at((130, 130, 6)), i_1=off)); tone = h.mix(rnd, (.47, .375, .28), (.63, .54, .44))
h.set(color=h.mix(h.math("MULTIPLY", h.range(gr, .48, .66, 0, 1), h.range(fib, .3, .7, .4, 1)), tone, (.27, .175, .11)), normal=h.bump(fib, .0012, .5)); maple = h.m
def peg(k):
    e = np.random.default_rng(k); a = e.uniform(-1, 1, 6); H = .315 * (1 + .035 * a[0]); hr = .0435 * (1 + .05 * a[1]); hz = H - hr; neck = .0215 * (1 + .08 * a[2]); sh = hz - hr * .84
    prof = [(0, 0, 0), (.060, 0, .004), (.0635, .008, .004), (.0635, .018, .004), (.057, .025, .003), (.054, .031, .004), (.049, .09, .1), (.0405, .165 + .008 * a[3], .15), (.036, sh - .022, .05), (.034, sh - .012, .006), (neck, sh - .002, .004)]
    t0 = -math.acos(min(1, neck / hr)); prof += [(hr * math.cos(t), hz + hr * math.sin(t), 0) for t in np.linspace(t0, math.pi / 2 - .10, 15)] + [(0, H - .0004, 0)]; return T.lathe(prof, maple, bevel=.002, seg=48, name="peg%d" % k)
kinds = [peg(k) for k in range(6)]
def stand(x, y, z=0.0, tilt=.014, r=1.0):
    k = kinds[rng.integers(6)]; o = bpy.data.objects.new("peg", k.data); bpy.context.collection.objects.link(o); o.matrix_world = M @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rng.normal(0, tilt), 4, "X") @ Matrix.Rotation(rng.normal(0, tilt), 4, "Y") @ Matrix.Rotation(rng.uniform(0, 6.28), 4, "Z") @ Matrix.Scale(r, 4); return o
for (x, y), r in zip(P, RR):
    if y < 7: stand(x, y, 0, r=r / .0705)
stand(GX - .02, -.01, SH); beyond = [(-.10, -.60), (.13, -1.02), (-.42, -1.10)] if j.kind == "wide" else [(-.10, -.60), (.16, -.98), (-.30, -1.12)]
for x, y in beyond: stand(x + GX, y)
for k in kinds: bpy.data.objects.remove(k)
# ---- the wall and the step ----
china = T.Hand("wall", color=(.77, .765, .785), rough=.42, spec=.4); china = china.set(normal=china.bump(china.noise(170, 4, .6), .0009, .5)).m; ink = T.ink(); c = np.array(T.unfilm((246, 204, 180))); peach = T.Hand("edge", color=(.42, .32, .27), rough=.6, spec=.1, emit=tuple(c / c.max()), emit_k=float(c.max()) * .66).m
def wall(x0, x1): o = S.rounded_slab(x1 - x0, WT, WH, r=.030, bevel=.010, seg=8, mat=china, name="wall"); return o
def ends(o):
    a = np.array([v.co[:] for v in o.data.vertices]); return a.min(0), a.max(0)
WL = p.wl; left, right = wall(-WL, GX - GAP / 2), wall(GX + GAP / 2, 3.6); lo, hi = ends(left); print("slab", lo, hi)
for o, cx in ((left, (GX - GAP / 2 - WL) / 2), (right, (GX + GAP / 2 + 3.6) / 2)): o.data.transform(Matrix.Translation((cx, 0, -lo[2])))
up = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
w = T.words("Checkout", "inter-500", cap=.082, depth=.002, mat=ink); w.data.transform(Matrix.Translation((GX + GAP / 2 + .13, -WT / 2 - .0012, .042)) @ up); w.matrix_world = M      # printed: cut into the rounded slab, a pale line ran through the letters
step = T.mesh(*(lambda x, y0, y1, z: ([(-x, y0, -.05), (x, y0, -.05), (x, y1, -.05), (-x, y1, -.05), (-x, y0, z), (x, y0, z), (x, y1, z), (-x, y1, z)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]))(SW / 2, -WT / 2 + .004, Y1, SH), china, "step", smooth=False)
b = step.modifiers.new("b", "BEVEL"); b.width = .006; b.segments = 3
nose = T.mesh(*(lambda x, y0, y1, z0, z: ([(-x, y0, z0), (x, y0, z0), (x, y1, z0), (-x, y1, z0), (-x, y0, z), (x, y0, z), (x, y1, z), (-x, y1, z)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]))(SW / 2 + .001, Y1 - .055, Y1 + .001, .012, SH + .0015), peach, "nose", smooth=False); b = nose.modifiers.new("b", "BEVEL"); b.width = .005; b.segments = 3
if p.words:
    for t, y, f in (("Shipping", Y1 - .158, "inter-500"), ("$5.00", Y1 - .275, "inter-600")): s = T.words(t, f, cap=.075, depth=.004, mat=ink); s.data.transform(Matrix.Translation((GX + GAP / 2 + .085, y, SH + .0006))); s.matrix_world = M
for o in (left, right, step, nose): o.matrix_world = M
post = T.satin_black("post", color=(.007, .007, .010), rough=.34)
for x in (GX - GAP / 2 - .014, GX + GAP / 2 + .014): o = S.rounded_slab(.030, WT + .024, .40, r=.008, bevel=.0025, seg=5, mat=post, name="post"); a = ends(o); o.data.transform(Matrix.Translation((x, 0, -a[0][2]))); o.matrix_world = M
q = M @ Vector((0, 0, .1)); T.cam(j.kind, q, p.h, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=M @ Vector((.1, .12, .1)), blur=p.blur, roll=p.roll)
print("center", T.where(q), "wall", T.where(M @ Vector((-WL, 0, WH))), "word", T.where(M @ Vector((.5, 0, .12))))
T.finish(j.path, st)
