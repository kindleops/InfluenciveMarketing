"""A plan chest in porcelain-white lacquer: seven shallow drawers with brass pulls and card holders; the last one stands open, a drawing in it.
run.sh scenes/still_approach-chest.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("approach-chest", el=25, az=0, turn=17, h=2.75, ax=.46, ay=.49, lens=70, blur=3, sun=1, shade=.125, sel=24, saz=-104, soft=2, warm=.36, boxes=1, blush=1, out=1.05, open=7, W=4.2, D=2.4, dh=.285, tex="on", ped=.10)
if j.kind == "tall": vars(j.p).update(dict(h=3.9, ax=.10, ay=.64) | j.given)
p = j.p; j.spp = min(j.spp, 22); st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop)
W, D, dh, gap = p.W, p.D, p.dh, .019
white = T.porcelain("lacquer", color=(.74, .735, .775), rough=.38, glaze=.65, glaze_rough=.10, wobble=.004)
sidem = T.porcelain("lacquer side", color=(.50, .495, .575), rough=.38, glaze=.5, glaze_rough=.12, wobble=.004)
inner = T.porcelain("inside", color=(.60, .59, .66), rough=.6, glaze=.15, glaze_rough=.3)
dark = T.satin_black("dark", rough=.6); brass = T.brass("brass", age=.35, rough=.17); ink = T.Hand("ink", color=(.004, .003, .014), rough=.8, spec=.1).m
card = T.paper(color=(.86, .85, .83), name="card")

def block(x0, x1, y0, y1, z0, z1, mat, bev=.012, seg=3, name="block", div=6):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts); bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect="EDGES")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = T.dress(S._link(me, name, mat)); m = o.modifiers.new("weighted", "WEIGHTED_NORMAL"); m.keep_sharp = True; m.weight = 100; return o
rng = np.random.default_rng(7); TURN = Matrix.Rotation(math.radians(p.turn), 4, "Z")
# in the chest's own space: front at y = 0, looking to -y; x from 0 (left end) to W
parts = []; t = .075; z0 = p.ped; top = z0 + t + 7 * (dh + gap) + gap; O = []
side = block(0, t, 0, D, z0, top, sidem, .010); T.cut(side, block(-.1, .026, .16, D - .16, z0 + .17, top - .13, sidem, 0), solver="EXACT")
O += [side, block(.018, .05, .185, D - .185, z0 + .195, top - .155, sidem, .012), block(W - t, W, 0, D, z0, top, white, .010), block(t, W - t, 0, D, z0, z0 + t - gap, white, .006), block(-.045, W + .045, -.045, D + .03, top, top + .085, white, .018, 4)]
O += [block(t, W - t, .30, D - .02, z0 + t, top, dark, 0), block(.10, W - .10, .10, D - .1, 0, z0, dark, 0)]
for k in range(1, 8): O.append(block(t, W - t, .06, .3, z0 + t + (k - 1) * (dh + gap) - gap, z0 + t + (k - 1) * (dh + gap) - gap + .010, dark, 0))
NAMES = ["Diagnose", "Architect", "Design", "Build", "Launch", "Optimize", "Scale"]

def cup(x, z, y, w=.46, hh=.115, d=.105, n=36, m=12):
    """A cup pull: a quarter shell of brass with a flange, open below."""
    V, F = [], []
    for b in range(m + 1):
        ph = b / m * math.pi / 2
        for a in range(n + 1):
            th = a / n * math.pi; e = .62; c = math.copysign(abs(math.cos(th)) ** e, math.cos(th)); s_ = max(0, math.sin(th)) ** e
            V.append((x + w / 2 * c * math.cos(ph) ** .55, y - d * s_ * math.cos(ph) ** .75, z + hh * math.sin(ph)))
    for b in range(m):
        for a in range(n): q = b * (n + 1) + a; F.append((q, q + 1, q + n + 2, q + n + 1))
    o = T.mesh(V, F, brass, "cup", sharp=0); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .010; s.offset = 0
    f = block(x - w / 2 - .035, x + w / 2 + .035, y - .010, y, z + .0, z + hh + .030, brass, .006, 2, "flange")
    r = []
    for q in (-1, 1): s = T.screw(.013, brass, turn=float(rng.uniform(0, 180))); s.data.transform(Matrix.Rotation(math.radians(90), 4, "X")); s.matrix_world = Matrix.Translation((x + q * (w / 2 + .017), y - .010, z + .052)); r.append(s)
    return [o, f] + r
def holder(x, z, y, k, w=.80, hh=.170):
    """A brass frame with a card behind it, the stage printed on the card."""
    o = block(x, x + w, y - .026, y, z, z + hh, brass, .005, 2, "frame"); hole = block(x + .028, x + w - .028, y - .1, y + .1, z + .026, z + hh - .026, brass, 0); T.cut(o, hole, solver="EXACT")
    c = block(x + .02, x + w - .02, y - .006, y + .002, z + .015, z + hh - .015, card, 0, name="cardboard"); r = [o, c]; cap = .068; zz = z + hh / 2 - cap / 2; tilt = float(rng.uniform(-.35, .35))
    a = T.words("%02d" % (k + 1), "mono-500", cap=cap * .80, depth=.0006, mat=ink); b = T.words(NAMES[k], "inter-text-600", cap=cap, depth=.0006, mat=ink)
    for q, dx in ((a, .050), (b, .185)): q.data.transform(Matrix.Translation((x + dx, y - .0068, zz)) @ Matrix.Rotation(math.radians(tilt), 4, "Y") @ Matrix.Rotation(math.radians(90), 4, "X")); r.append(q)
    return r
for k in range(7):
    z = top - gap - (k + 1) * (dh + gap) + gap; op = p.open == k + 1; y = -p.out if op else float(rng.uniform(-.006, .006)); x0, x1 = t + gap, W - t - gap; L = []
    L.append(block(x0, x1, y, y + .055, z, z + dh, white, .012, 4, "front")); L += holder(x0 + .26, z + dh / 2 - .085, y, k)
    for cx in (x0 + 1.62, x1 - 1.62 if W > 5 else x1 - .75): L += cup(cx, z + dh / 2 - .072, y)
    if op:
        Y0, Y1 = y + .055, y + D - .12
        L += [block(x0 + .03, x0 + .065, Y0, Y1, z + .02, z + dh - .035, white, .005), block(x1 - .065, x1 - .03, Y0, Y1, z + .02, z + dh - .035, white, .005), block(x0 + .03, x1 - .03, Y0, Y1, z + .02, z + .04, inner, 0)]
        if p.tex == "on":
            pw, ph = x1 - x0 - .34, D - .46; zz = z + .044
            for q in range(3):   # two older sheets lie under it
                m = T.paper(T.TEX + "approach-chest/drawing.png", "drawing") if q == 2 else T.paper(color=(.80, .79, .80), name="old%d" % q)
                s = T.sheet(pw, ph, m, thick=.004, wave=.012, seed=q + 3, lift={"bl": .045, "br": .03} if q == 2 else {"tl": .02}); s.matrix_world = Matrix.Translation(((x0 + x1) / 2 + (.0, .035, -.02)[q], Y0 + ph / 2 + .10 + (.05, .02, 0)[q], zz + q * .010)) @ Matrix.Rotation(math.radians((.9, -.7, -.4)[q]), 4, "Z"); L.append(s)
    O += L
bpy.context.view_layer.update()
for o in O: o.matrix_world = TURN @ o.matrix_world
tgt = TURN @ Vector((.0, 0, top / 2)); zl = top - gap - 3 * (dh + gap); foc = TURN @ Vector((.7, 0, zl))
T.cam(j.kind, tgt, p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur)
print("corner", T.where(TURN @ Vector((0, 0, top))), "label1", T.where(TURN @ Vector((.6, 0, top - .15))), "center", T.where(TURN @ Vector((1.5, 0, top / 2))))
T.finish(j.path, st)
