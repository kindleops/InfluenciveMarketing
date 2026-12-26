"""A porcelain model of a small house in the morning, one window lit from inside.
run.sh scenes/still_real-estate-house.py [wide|tall] [sketch|proof|final] [key=value …]   The house is about 3.6 units wide; its front faces -y."""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("real-estate-house", h=2.75, el=12, az=-17.5, ax=.755, ay=.675, tx=.35, ty=-1.2, tz=.95, lens=85, blur=7, lamp=1.7, shade=.05, sun_el=30, sun_az=-122, soft=2.0, gz=.8, bev=.017, roll=0, warm=.06, sun=1, cool=1.0, gl=1.0, room=.25, bk=0, spill=4, baz=-164, bel=30, bw=.8, open=15, hall=0, gate=0, deep=1.15)
if j.kind == "tall": vars(j.p).update(dict(h=4.0, ax=.62, ay=.70, az=-34, el=18) | j.given)
if j.near: vars(j.p).update(dict(az=8, el=9, h=1.45, ax=.74, ay=.50, gx=-.44, gy=-1.45, gz=.62, ox=-.44, oy=-1.45, oz=.7, open=56, hall=1.6, gate=4, shade=.018, sun_az=-150, sun_el=32) | (dict(az=10, open=58, h=3.5, ax=.37, ay=.80, lens=200) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, warm=p.warm, cool=p.cool, crop=j.crop, blush=.8, boxes=p.room)
if j.near: T.far(st)
if p.bk: T.box(st, "sheen", p.baz, p.bel, 2.6, p.bw, 2.4, (246, 246, 255), p.bk, hard="left", falloff=.9)
def china(name, color=(.47, .46, .505), glaze=1.0):
    h = T.Hand(name, color=color, rough=.42, spec=.35, coat=glaze * p.gl, coat_ior=1.5); sm = h.smudge(.9); wob = h.bump(h.noise(1.9, 2, .4), .010, 1.0); h.set(coat_rough=h.range(sm, 0, 1, .05, .10), coat_normal=wob, normal=h.bump(h.noise(2.6, 3, .5), .004, 1.0)); return h.m
pot = china("china"); inner = T.Hand("bisque", color=(.62, .60, .62), rough=.9, spec=.1).m
def recalc(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def solid(poly, y0, y1, mat=None, name="part", along="y"):
    """A polygon in x, z, pushed from y0 to y1 (along x: the polygon lies in y, z)."""
    n = len(poly); f = (lambda a, z, t: (a, t, z)) if along == "y" else (lambda a, z, t: (t, a, z)); V = [f(a, z, y0) for a, z in poly] + [f(a, z, y1) for a, z in poly]
    return recalc(T.mesh(V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, name, smooth=False))
def block(x0, x1, y0, y1, z0, z1, mat=None, name="block"): return solid([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1, mat, name)
def soft(o, w=None, seg=3, up=0):
    """Slip-cast edges: round, never sharp."""
    o.modifiers.clear(); m = o.modifiers.new("b", "BEVEL"); m.width = w or p.bev; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = math.radians(28); m.use_clamp_overlap = True; m.harden_normals = True
    me = o.data; me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); o.modifiers.new("w", "WEIGHTED_NORMAL").keep_sharp = False; return o

BASE = .10; W = 1.0; D = 1.45; E = 1.42; K = 1.08; t = .085       # half width, half depth, eaves, pitch, wall
RZ = lambda x, e=E, w=W: e + (w - abs(x)) * K
G = BASE
gable = lambda w, e, z0, d=0: [(-w + d, z0), (w - d, z0), (w - d, e), (0, e + (w - d) * K), (-w + d, e)]
# ---- the main house ----
main = solid(gable(W, E, G - .02), -D, D, pot, "main")
rooms = [solid([(-W + t, G), (.02, G), (.02, .98), (-W + t, .98)], -D + t, D - t, inner), solid([(.08, G), (W - t, G), (W - t, .98), (.08, .98)], -D + t, D - t, inner), solid([(-W + t, 1.04), (W - t, 1.04), (W - t, E - .06), (0, E + (W - t) * K - .06), (-W + t, E - .06)], -D + t, D - t, inner)]
block(-W + t + .002, W - t - .002, -D + t + .002, D - t - .002, G - .01, G + .014, inner, 'floor boards')
if j.near: [block(x0, x1, -D + p.deep, -D + p.deep + .05, G, .985, inner, "hall") for x0, x1 in ((-W + t - .01, .03), (.07, W - t + .01))]      # seen from the front, a lit wall behind the door and the window
win = []      # (middle x, foot z, width, height, wall)  wall: f front, l left side
def opening(x, z, w, h, wall, y=-D):
    if wall == "f": return block(x - w / 2, x + w / 2, y - .1, y + t + .05, z, z + h, pot)
    return block(-W - .1, -W + t + .05, x - w / 2, x + w / 2, z, z + h, pot)
front = [(.50, .42, .44, .50, "f"), (-.21, 1.24, .34, .56, "f"), (.21, 1.24, .34, .56, "f")]; side = [(-.86, .42, .40, .50, "l"), (.0, .42, .40, .50, "l"), (.86, .42, .40, .50, "l")]; door = (-.44, G + .055, .42, .80)
T.cut(main, rooms + [opening(*w) for w in front + side] + [opening(door[0], door[1], door[2], door[3], "f")]); soft(main)
def frame(x, z, w, h, wall, y=-D, bars=(1, 1)):
    """Sash and glazing bars, set back into the wall, and a sill that stands out."""
    r, b, dep = .030, .017, .035; o = []; q = lambda x0, x1, z0, z1, d0, d1: o.append(block(x0, x1, d0, d1, z0, z1, pot))
    s0, s1 = .034, .034 + dep
    for a in ((x - w / 2 - .004, x - w / 2 + r, z, z + h), (x + w / 2 - r, x + w / 2 + .004, z, z + h), (x - w / 2 + r - .002, x + w / 2 - r + .002, z - .002, z + r), (x - w / 2 + r - .002, x + w / 2 - r + .002, z + h - r, z + h + .002)): q(*a, s0, s1)
    for i in range(bars[0]): c = x - w / 2 + w * (i + 1) / (bars[0] + 1); q(c - b / 2, c + b / 2, z + r - .004, z + h - r + .004, s0 + .008, s1 - .004)
    for i in range(bars[1]): c = z + h * (i + 1) / (bars[1] + 1); q(x - w / 2 + r - .004, x + w / 2 - r + .004, c - b / 2, c + b / 2, s0 + .010, s1 - .006)
    q(x - w / 2 - .045, x + w / 2 + .045, z - .042, z + .002, -.040, .05)
    for k in o: soft(k, .005 if k is not o[-1] else .009, 2); k.matrix_world = (Matrix.Translation((0, y, 0)) if wall == "f" else Matrix.Translation((-W, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ Matrix.Scale(-1, 4, (1, 0, 0)) if False else Matrix.Translation((-W, 0, 0)) @ Matrix(((0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))))
for w in front + side: frame(*w)
if j.near: [block(x - w / 2 - .01, x + w / 2 + .01, -D + t + .012, -D + t + .02, z - .02, z + h + .02, inner, "blind") for x, z, w, h, _ in front[1:]]
# the door: a hand's breadth open
lf = block(0, door[2] - .02, 0, .035, door[1] + .004, door[1] + door[3] - .008, pot, "door"); T.cut(lf, [block(.06, door[2] - .08, -.02, .010, door[1] + a, door[1] + b, pot) for a, b in ((.07, .33), (.40, .72))] + ([block(.115, door[2] - .135, -.02, .020, door[1] + .355, door[1] + .375, pot)] if j.near else [])); soft(lf, .005, 2); lf.matrix_world = Matrix.Translation((door[0] - door[2] / 2 + .01, -D + .045, 0)) @ Matrix.Rotation(math.radians(p.open), 4, "Z")
kn = T.lathe([(0, 0), (.010, 0), (.010, .018), (.020, .028), (.020, .040), (0, .046)], pot, bevel=.004, seg=40); kn.matrix_world = lf.matrix_world @ Matrix.Translation((door[2] - .06, 0, door[1] + .37)) @ Matrix.Rotation(math.pi / 2, 4, "X")
for i, (a, b, c) in enumerate(((.36, .30, .055), (.29, .17, .11))): soft(block(door[0] - a, door[0] + a, -D - b, -D + .02, G - .01, G + c, pot, "step"), .010)
hood = solid([(-.33, 0), (.33, 0), (.33, .035), (0, .035 + .33 * .5), (-.33, .035)], -.26, .03, pot, "hood"); soft(hood, .010); hood.matrix_world = Matrix.Translation((door[0], -D, door[1] + door[3] + .06))
# ---- roofs: one thin shell each, with standing seams ----
def roof(w, e, y0, y1, over=.12, th=.055, n=11, name="roof", place=Matrix()):
    a = w + over; lo = e - over * K; dz = th * math.sqrt(1 + K * K); o = solid([(-a, lo + .004), (0, e + w * K + .004), (a, lo + .004), (a, lo + dz), (0, e + w * K + dz), (-a, lo + dz)], y0, y1, pot, name); soft(o, .012); o.matrix_world = place; L = math.hypot(a, a * K)
    for s in (-1, 1):
        for i in range(n):
            y = y0 + .035 + (y1 - y0 - .07) * i / (n - 1); r = S.rounded_slab(.022, L - .05, .040, r=.008, bevel=.007, seg=3, mat=pot); u = Vector((s * a, 0, -a * K)).normalized(); nrm = Vector((s * K, 0, 1)).normalized(); mid = Vector((s * a / 2, y, (lo + e + w * K) / 2 + dz)) + nrm * .004
            r.matrix_world = place @ Matrix.Translation(mid) @ Matrix(((0, u.x, nrm.x, 0), (1, 0, 0, 0), (0, u.z, nrm.z, 0), (0, 0, 0, 1)))
    cap = T.tube([(0, y0 - .004, e + w * K + dz + .002), (0, y1 + .004, e + w * K + dz + .002)], .034, pot, "ridge", smooth=False); cap.matrix_world = place
if not (j.near and j.kind == "wide"): roof(W, E, -D - .15, D + .15, n=12)
# ---- the chimney ----
if not (j.near and j.kind == "wide"): ch = block(-.62, -.34, .15, .47, 1.7, 2.92, pot, "chimney"); T.cut(ch, block(-.57, -.39, .20, .42, 2.6, 3.0, inner)); soft(ch, .012); cap = block(-.655, -.305, .115, .505, 2.80, 2.86, pot, "cap"); T.cut(cap, block(-.57, -.39, .20, .42, 2.7, 3.0, inner)); soft(cap, .010)
# ---- the lower wing on the right ----
WW, WE, WX0, WX1, WY = .74, .98, W - .02, W + 1.75, .10
wing = solid([(WY - WW, G - .02), (WY + WW, G - .02), (WY + WW, WE), (WY, WE + WW * K), (WY - WW, WE)], WX0, WX1, pot, "wing", along="x"); T.cut(wing, [block(WX0 + .1, WX1 - t, WY - WW + t, WY + WW - t, G, WE - .03, inner)] + [opening(x, .36, .40, .48, "f", WY - WW) for x in (W + .48, W + 1.20)]); soft(wing)
for x in (W + .48, W + 1.20): frame(x, .36, .40, .48, "f", WY - WW)
roof(WW, WE, -(WX1 + .12), -(WX0 + .02), n=7, name="wing roof", place=Matrix.Translation((0, WY, 0)) @ Matrix(((0, -1, 0, 0), (1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))))
# ---- the plate it stands on ----
pl = S.rounded_slab(4.1, 3.9, BASE, r=.10, bevel=.022, seg=5, mat=pot, name="plate"); lo = min(v.co.z for v in pl.data.vertices); pl.location = Vector((.72, -.08, -lo))
# ---- the lamp inside ----
d = bpy.data.lights.new("in", "POINT"); d.color = S.rgb((255, 164, 108)); d.energy = 34 * p.lamp; d.shadow_soft_size = .09; o = bpy.data.objects.new("in", d); bpy.context.collection.objects.link(o); o.location = (.50, -D + .62, .74); o.visible_camera = False
if p.hall: d = bpy.data.lights.new("hall", "POINT"); d.color = S.rgb((255, 164, 108)); d.energy = 34 * p.hall; d.shadow_soft_size = .06; o = bpy.data.objects.new("hall", d); bpy.context.collection.objects.link(o); o.location = (-.24, -D + .62, .70); o.visible_camera = False
if p.gate: S.area((-.29, -D + .02, .42), (-.22, -D - 1.0, -.25), .10, (255, 164, 108), p.gate, size_y=.62, name="gate")
if p.spill: S.area((.50, -D - .03, .67), (.62, -D - 1.0, .05), .34, (255, 164, 108), p.spill, size_y=.40, name="spill")
T.cam(j.kind, Vector((p.gx, p.gy, p.gz)) if j.near else (p.tx, p.ty, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=Vector((p.ox, p.oy, p.oz)) if j.near else (.4, -D, .8), blur=p.blur, roll=p.roll)
print("window", T.where((.5, -D, .67)), "ridge", T.where((0, -D, E + K)), "corner", T.where((-W, -D, .1)))
T.finish(j.path, st)
