"""The 48 states cast in plaster: real elevation, coast and borders exact (Albers); 18 brass pins at the markets of the site, one with a peach head.
run.sh scenes/still_locations-relief.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
for _c in ("_FACES", "_GLYPHS", "PROFILES"):
    for _l in (S, T): getattr(_l, _c, {}).clear()
j = T.job("locations-relief", el=26, az=0, rot=50, h=1.78, tx=.7, ty=-.35, ax=.73, ay=.56, lens=50, blur=4, sun_el=10.5, sun_az=-105, soft=1.2, shade=.058, cool=1.3, low=.07, alb=.75, rough=.5, thick=.085, ex=.0215, hi=.34, ff=.35, warm=1, k=1.1, step=2, flag=1.0, bul=.0050, wav=.0030, br=.50)
if j.kind == "tall": vars(j.p).update(dict(h=2.4, rot=48, el=33, ax=.565, ay=.64, tx=.55, ty=-.35) | j.given)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, cool=p.cool, low=p.low, warm=p.warm, crop=j.crop)
SC = 4 / 975; D = np.load(T.TEX + "locations-relief/us.npz"); K = int(D["K"])
if j.q == "sketch": p.step = 4

# ---- the cast: one height field, its rim as steep as a mould gives
def blur(a, s):
    n = int(3 * s) + 1; w = np.exp(-.5 * (np.arange(-n, n + 1) / s) ** 2); w /= w.sum(); w = w.astype(np.float32); a = np.pad(a, n, mode="edge")
    o = sum(w[i] * a[:, i:a.shape[1] - 2 * n + i] for i in range(2 * n + 1)); return sum(w[i] * o[i:o.shape[0] - 2 * n + i] for i in range(2 * n + 1))
smooth = lambda t: t * t * (3 - 2 * t)
e = np.clip(D["e"], 0, 4400).astype(np.float32); m = D["m"].astype(np.float32) / 255; b = D["b"].astype(np.float32) / 255
m = np.clip((blur(m, 7) - .5) * 5 + .5, 0, 1); mb = blur(m, 1.8)   # bays and islands no mould could hold are rounded away
mb = mb; e1 = blur(e, 4.6); e0 = blur(e, 1.6); e2 = blur(e, 16)
hill = (e1 * .72 + (e1 - e2) * p.hi + (e0 - e1) * .22 * p.rough) / 1000 * p.ex; wall = smooth(np.clip((mb - .16) / .62, 0, 1)); edge = smooth(np.clip((blur(m, 5) - .45) / .5, 0, 1))
g = np.random.default_rng(3); z = wall * (p.thick + hill * edge - .0065 * (1 - edge)) - .0085 * np.clip(blur(b, 1.5) * 1.9, 0, 1) * edge
q = p.step = int(p.step); z = z[::q, ::q]; keep = blur(m, 3)[::q, ::q] > .003; H, W = z.shape
X, Y = np.meshgrid(((np.arange(W) * q + .5) / K - 487.5) * SC, (305 - (np.arange(H) * q + .5) / K) * SC); z = z - .0004 * (~keep)
line = (np.clip(blur(b, 1.3) * 1.7, 0, 1) * edge)[::q, ::q]; idx = np.full(H * W, -1, np.int64); f = keep[:-1, :-1] | keep[1:, :-1] | keep[:-1, 1:] | keep[1:, 1:]; r, c = np.nonzero(f); a = r * W + c; quad = np.stack([a + W, a + W + 1, a + 1, a], 1); used = np.unique(quad); idx[used] = np.arange(len(used)); quad = idx[quad]
ca, sa = math.cos(math.radians(p.rot)), math.sin(math.radians(p.rot)); turnmap = lambda x, y: ((x - p.tx) * ca + (y - p.ty) * sa, -(x - p.tx) * sa + (y - p.ty) * ca)   # the camera walks around the map: the map turns, so that light and lens stay the studio's
X, Y = turnmap(X, Y)
me = bpy.data.meshes.new("us"); co = np.stack([X.ravel(), Y.ravel(), z.ravel()], 1)[used].astype(np.float32); me.vertices.add(len(co)); me.vertices.foreach_set("co", co.ravel()); me.loops.add(quad.size); me.loops.foreach_set("vertex_index", quad.ravel().astype(np.int32)); me.polygons.add(len(quad)); me.polygons.foreach_set("loop_start", np.arange(0, quad.size, 4, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(quad), bool)); me.update()
at = me.attributes.new("line", "FLOAT", "POINT"); at.data.foreach_set("value", line.ravel()[used].astype(np.float32)); h = T.Hand("plaster", rough=.93, spec=.16); ln = h.node("Attribute", {"attribute_name": "line"}, out=2); pit = h.range(h.noise(95, 3, .6), .66, .78, 0, 1); mott = h.noise(2.2, 6, .62, .3); rub = h.noise(1, 4, .6, .2, h.at((5, 60, 20), 24)); cav = h.range(h.occlusion(.022), .30, .92, 1, 0)
h.set(color=h.mix(h.math("MAXIMUM", h.math("MULTIPLY", cav, .7), h.math("MULTIPLY", ln, .85)), h.mix(h.range(mott, .35, .7, 0, 1), (p.alb, p.alb * .985, p.alb * .97), (p.alb * .95, p.alb * .935, p.alb * .925)), (.25, .235, .34)), normal=h.bump(h.math("SUBTRACT", h.math("ADD", h.math("MULTIPLY", h.noise(60, 4, .65), .5), h.math("MULTIPLY", rub, .35)), pit), .0022, .55))
us = S._link(me, "us", h.m); print("cast", len(co))
def ground(x, y): c, r = int(round(x * K / q)), int(round(y * K / q)); return float(z[max(0, r - 1):r + 2, max(0, c - 1):c + 2].max())

# ---- the pins, from src/content/geo.ts
C = dict(NewYork=(869.7, 215.7), Boston=(908.7, 167.1), Philadelphia=(854.2, 237.1), WashingtonDC=(827.4, 267.3), Chicago=(638.2, 226.1), Minneapolis=(541.9, 161), Dallas=(480, 440), Houston=(510.4, 509.2), Austin=(463.9, 497.4), Miami=(822.7, 572.5), Atlanta=(715, 405.1), Charlotte=(775.3, 362.4), LosAngeles=(86.8, 363.1), SanFrancisco=(34.8, 261.4), SanDiego=(99.7, 397.5), Seattle=(97.6, 46.3), Phoenix=(197.2, 399.8), Denver=(342.8, 273.9))
FLAG = {"Austin": "Austin", "Dallas": "Dallas", "Houston": "Houston", "Denver": "Denver", "Atlanta": "Atlanta", "Miami": "Miami", "Charlotte": "Charlotte", "Chicago": "Chicago"}
TALL = dict(Austin=.37, Houston=.16, Dallas=.17, Denver=.24, Phoenix=.17, SanDiego=.15, LosAngeles=.2, Miami=.30, Atlanta=.27, Charlotte=.19, Chicago=.24)
if p.flag < .5: FLAG = {}
if j.kind == "tall": FLAG.pop("Charlotte", None)
brass = T.brushed_steel("brass", "turned", color=(.60, .385, .135), rough=.17, lines=.4); peach = T.enamel("peach", color=(250, 184, 154), rough=.30, gloss=.5); pflag = T.enamel("peach flag", color=(250, 184, 154), rough=.35, gloss=.35)
def flagbrass():
    """Hand-beaten sheet: a little proud along its middle and not quite flat; done in the shading, so that the cut letters leave no trace in it."""
    h = T.Hand("plate", metal=1.0, color=(p.br, p.br * .62, p.br * .215)); x = h.node("SeparateXYZ", Vector=h.at()); y = h.node("SeparateXYZ", out=1, Vector=h.at()); BH = .076 * p.k; v = h.math("SUBTRACT", h.math("MULTIPLY", y, 2 / BH), 1.0); info = h.node("ObjectInfo", out=5)
    hill = h.math("SUBTRACT", 1.0, h.math("MULTIPLY", v, v)); wave = h.math("SINE", h.math("ADD", h.math("ADD", h.math("MULTIPLY", x, 17 / p.k), h.math("MULTIPLY", y, 9 / p.k)), h.math("MULTIPLY", info, 6.28)))
    return h.set(rough=h.math("ADD", h.range(h.smudge(7), 0, 1, .15, .24), h.math("MULTIPLY", h.scratches(5), .08)), normal=h.bump(h.math("ADD", h.math("MULTIPLY", hill, p.bul * p.k), h.math("MULTIPLY", wave, p.wav * p.k)), 1.0)).m
plate = flagbrass(); inkm = T.ink()
for i, (n, (x, y)) in enumerate(C.items()):
    x, y = (x - 7, y - 3) if n == 'Miami' else (x, y)   # the cast rounds the coast away under this one: 40 km inland it stands on plaster
    P = Vector((*turnmap((x - 487.5) * SC, (305 - y) * SC), ground(x, y))); hh = TALL.get(n, .175 + .012 * math.sin(i * 2.3)) * p.k; r = .0055 * p.k; R = (.027 if n == 'Austin' else .0225) * p.k; objs = []
    objs.append(T.lathe([(0, -.03), (r, -.03), (r, hh), (0, hh)], brass, bevel=.0008, seg=24, name="shaft"))
    objs.append(T.lathe([(0, .0005), (.013 * p.k, .0005), (.013 * p.k, .003), (.0065 * p.k, .009), (.0065 * p.k, .011), (0, .011)], brass, bevel=.0008, seg=40, name="foot"))
    prof = [(0, hh - .002), (.0085 * p.k, hh - .002), (.0085 * p.k, hh + .004, .001)] + [(max(0, R * math.sin(math.radians(t))), hh + .006 + R - R * math.cos(math.radians(t))) for t in np.linspace(28, 180, 22)]
    objs.append(T.lathe(prof, peach if n == "Austin" else brass, bevel=0, seg=64, name="head"))
    if n in FLAG:
        cap = .036 * p.k; w = T.words(FLAG[n], "inter-600", cap=cap, depth=.0035, chamfer=.0006, track=.01, mat=inkm); wd = w.dimensions.x; bh = .076 * p.k; L = wd + .056 * p.k
        pl = T.mesh([(sx, sy, sz) for sz in (-.0075, 0) for sx, sy in ((0, 0), (L, 0), (L, bh), (0, bh))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], pflag if n == "Austin" else plate, "flag", smooth=False)
        T.cut(pl, T.shift(w, .030 * p.k, (bh - cap) / 2, 0)); mod = pl.modifiers.new("b", "BEVEL"); mod.width = .0012; mod.segments = 2; mod.limit_method = "ANGLE"; mod.angle_limit = math.radians(60)
        tube = T.lathe([(r, 0), (r * 1.75, 0), (r * 1.75, bh), (r, bh)], brass, bevel=.0008, seg=32, closed=True, name="sleeve"); tube.matrix_world = Matrix.Translation((0, 0, hh - bh - .014)); objs.append(tube)
        turn = p.az + (6, -5, 4, -7, 3, -4, 7, -3, 5)[i % 9]; pl.matrix_world = Matrix.Translation((0, 0, hh - bh - .014)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((r * 1.2, .004, 0)) @ Matrix.Rotation(math.radians(90), 4, "X"); objs.append(pl)
    E = bpy.data.objects.new("pin", None); bpy.context.collection.objects.link(E); lean = Matrix.Rotation(math.radians(1.6 * math.sin(i * 1.7)), 4, "Y") @ Matrix.Rotation(math.radians(1.4 * math.cos(i * 2.9)), 4, "X")
    for o in objs: o.parent = E
    E.matrix_world = Matrix.Translation(P) @ lean; C[n] = P + Vector((0, 0, hh))
T.cam(j.kind, (0, 0, .08), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(0, -p.ff, .15), blur=p.blur)
print({n: T.where(v) for n, v in C.items()})
T.finish(j.path, st)
