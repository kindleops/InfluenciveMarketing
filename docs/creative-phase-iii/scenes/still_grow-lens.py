"""The lens of a lighthouse, close: a bull's eye, refracting rings, reflecting prisms in the outer zone, held in turned brass; a small warm lamp behind.
run.sh scenes/still_grow-lens.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("grow-lens", el=9, az=-21, h=2.75, ax=.80, ay=.60, lens=85, blur=5, key=.45, pool=.35, back=1, warm=.25, boxes=1, roll=0, F=1.45, lx=1.0, ly=.9, lz=1.0, lamp=3.6, lr=.085, zc=2.1, dens=.22, rim=1, fa=178, rb=1.2, face=1.2, baz=20, bel=-2)
if j.kind == "tall": vars(j.p).update(dict(h=4.3, ax=.66, ay=.70, az=-20) | j.given)
p = j.p; C = Vector((0, 0, p.zc)); st = T.night(j.w, j.h, j.spp, size=3.4, at=C, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop); c = st.s.cycles; c.transmission_bounces = 16; c.max_bounces = 18; c.sample_clamp_indirect = 5
stand = Matrix.Translation(C) @ Matrix.Rotation(math.pi / 2, 4, "X")       # turned around z, then stood up: z looks at the camera
glass = S.optical_glass("lens glass", (.86, .88, 1.0), p.dens, 0, 1.54); turned = T.brushed_steel("turned brass", color=(.82, .56, .25), rough=.24, lines=.8, bevel=.003); bright = T.brass("bright brass", rough=.14, bevel=.004); dark = T.lacquer("fill", (.004, .004, .005), .35)
made = []
def ring(prof, mat, name, bevel=.006, seg=320, closed=True): o = T.lathe(prof, mat, bevel=bevel, seg=seg, closed=closed, name=name); made.append(o); return o
# ---- glass: every ring is cut for the angle at which it meets the lamp
n = 1.54; base = .075
def slope(r): b = math.asin(math.sin(math.atan(r / p.F)) / n); return n * math.sin(b) / (n * math.cos(b) - 1)
R0 = .37; rr = np.linspace(0, R0, 64); hh = [0]
for a, b in zip(rr[:-1], rr[1:]): hh.append(hh[-1] - slope((a + b) / 2) * (b - a))
hh = np.array(hh) - hh[-1] + base; th = np.arange(256) / 256 * math.tau
V = [(0, 0, 0)] + [(r * math.cos(t), r * math.sin(t), z) for r, z in [(R0, 0)] + list(zip(rr[:0:-1], hh[:0:-1])) for t in th] + [(0, 0, float(hh[0]))]; N = 256; K = 1 + len(rr) - 1; idx = lambda a, i: 1 + a * N + i % N
bull = T.mesh(V, [(0, idx(0, i + 1), idx(0, i)) for i in range(N)] + [(idx(a, i), idx(a, i + 1), idx(a + 1, i + 1), idx(a + 1, i)) for a in range(K - 1) for i in range(N)] + [(idx(K - 1, i), idx(K - 1, i + 1), len(V) - 1) for i in range(N)], glass, "bull", sharp=40); made.append(bull)
EDGES = [.405, .555, .695, .825, .945, 1.055, 1.158]
for a, b in zip(EDGES[:-1], EDGES[1:]):
    b -= .007; s = slope((a + b) / 2); ring([(a, 0), (b, 0), (b, base), (a, base + s * (b - a))], glass, "prism", bevel=.005)
for i in range(4):          # the reflecting zone: triangles that lean back towards the lamp
    a = 1.245 + i * .128; z = -.02 - i * .105; ring([(a, z - .055), (a + .112, z - .075), (a + .030, z + .085)], glass, "reflector", bevel=.006)
# ---- brass
ring([(.374, -.03), (.401, -.03), (.401, .10), (.374, .10)], bright, "collar", .005); ring([(1.166, -.09), (1.212, -.09), (1.212, .16), (1.166, .16)], bright, "waist", .007)
RI, RO, ZF = 1.775, 2.06, .13
frame = ring([(RI, -.62), (RO - .05, -.62), (RO - .05, -.02), (RO, -.02), (RO, ZF - .03), (RO - .03, ZF), (RI + .045, ZF), (RI + .045, ZF - .035), (RI, ZF - .035)], turned, "frame", .007, 400)
ws = []
for w, a in (("FOUND", 222), ("CHOSE", 190), ("STAYED", 157), ("RETURNED", 88), ("FOUND", 34), ("CHOSE", 0)): ws.append(T.on_ring(T.words(w, "inter-600", cap=.088, depth=.015, chamfer=.0050, track=.20, align="center", mat=dark), RI + .115, a, ZF))
holes = []
T.cut(frame, ws)
for a in (206, 173, 138, 112, 60, 20, 232, 262):
    o = T.screw(.030, bright, "slot", turn=float(a * 7 % 180), dome=.30); o.matrix_world = stand @ Matrix.Translation(((RI + .158) * math.cos(math.radians(a)), (RI + .158) * math.sin(math.radians(a)), ZF)) @ o.matrix_world
for a in range(0, 360, 45):          # the ribs that carry the outer prisms
    a += 17; L = RI - 1.19; b = T.mesh([(x, y, z) for z in (0, 1) for x, y in ((0, -.017), (L, -.017), (L, .017), (0, .017))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], bright, "rib", smooth=False)
    T.bend(b, lambda q: np.stack([q[:, 0], q[:, 1], (.135 - .44 * np.clip(q[:, 0] / L, 0, 1)) * q[:, 2] + (-.10 - .40 * q[:, 0] / L) * (1 - q[:, 2]) + 0 * q[:, 0]], 1)); b.data.transform(Matrix.Rotation(math.radians(a), 4, "Z") @ Matrix.Translation((1.19, 0, 0))); made.append(b)
for o in made: o.matrix_world = stand
# ---- the lamp: a small mantle on a brass burner, near the line from the lens to the camera, so that some rings fill with it
v = T._dir(p.az, p.el); k = p.F * p.lz; Lp = C + Vector((-v.x / -v.y * -1 * k * p.lx, k, -v.z / -v.y * -1 * k * p.ly)) if False else C + Vector((-v.x * k * p.lx * 1.0, k, -v.z * k * p.ly))
h = T.Hand("mantle", color=(0, 0, 0), spec=0, emit=S.rgb((255, 184, 134)), ); f = h.node("LayerWeight", Blend=.5, out=1); h.set(emit_k=h.range(f, .05, .95, p.lamp * 1.25, p.lamp * .30)); m = T.lathe([(0, 0), (p.lr * .8, 0), (p.lr, p.lr * .8), (p.lr * .9, p.lr * 2.2), (0, p.lr * 2.9)], h.m, bevel=p.lr * .4, seg=64, name="mantle"); m.location = Lp + Vector((0, 0, -p.lr * 1.4))
b = T.lathe([(0, -1.2), (.05, -1.2), (.05, -.14), (.11, -.12), (.11, -.02), (.07, 0), (0, 0)], bright, bevel=.01, seg=96, name="burner"); b.location = m.location
T.lamp(st, "rimlight", -150, 24, 2.2, .9, 1.6, T.LAVENDER, .9 * p.rim)
f = T.box(st, "facelight", p.baz, p.bel, 2.0, 1.6, 1.4, (240, 226, 226), p.face, hard="left", falloff=.9, at=C); q = bpy.data.collections.new("frame only"); q.objects.link(frame); f.light_linking.receiver_collection = q
a = math.radians(p.fa); T.cam(j.kind, C, p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=stand @ Vector((1.9 * math.cos(a), 1.9 * math.sin(a), ZF)), blur=p.blur, roll=p.roll)
print("center", T.where(C), "lamp", T.where(Lp), "left", T.where(stand @ Vector((-RO, 0, ZF))), "top", T.where(stand @ Vector((0, RO, ZF))))
T.finish(j.path, st)
