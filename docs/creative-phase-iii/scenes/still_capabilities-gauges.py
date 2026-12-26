"""Twelve steel gauge blocks in a walnut case lined with indigo felt, each engraved with one kind of work; one lies across the edge.
run.sh scenes/still_capabilities-gauges.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector, Euler
from lib import sky as S, still as T
j = T.job("capabilities-gauges", el=36, az=24, h=2.85, ax=.86, ay=.49, tx=0, ty=-.3, lens=85, blur=3.6, chf=.003, sol="MANIFOLD", raw=0, key=1, pool=1, back=.9, warm=1, boxes=.62, kick=.25, baz=180, bel=38, roll=0, lx=-.98, ly=-1.78, lr=1.5, cap=.135, fk=.22, bw=1.5, bh=1.6)
if j.kind == "tall": vars(j.p).update(dict(h=3.6, ax=.89, ay=.66) | j.given)
p = j.p; j.spp = min(j.spp, 22); st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "warm", 70, 13, 1.9, .5, 1.0, T.PEACH, .28 * p.warm); T.lamp(st, "kick", -58, 12, 2.2, 1.0, 1.0, T.LAVENDER, p.kick); T.lamp(st, "front", 6, 9, 2.4, 1.6, .7, T.LAVENDER, p.fk)
T.box(st, "panel", p.baz, p.bel, 2.6, p.bw, p.bh, T.LAVENDER, 1.25 * p.boxes, hard="left", falloff=.95)
rng = np.random.default_rng(11)

def block(x0, x1, y0, y1, z0, z1, mat, bev=.012, seg=3, name="block", div=0, weight=True):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts); bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect="EDGES")
    for k in range(1, div): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(x0 + (x1 - x0) * k / div, 0, 0), plane_no=(1, 0, 0))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = T.dress(S._link(me, name, mat))
    if weight: m = o.modifiers.new("weighted", "WEIGHTED_NORMAL"); m.keep_sharp = True; m.weight = 100
    return o
def walnut(name, seed=0.0):
    """Oiled black walnut, grain along the object's x."""
    h = T.Hand(name, coat=.06, coat_rough=.35, spec=.28); o = (seed, seed * 1.7, seed * .6); lo = h.noise(1.0, 3, .5, 0, h.at((.5, 2.4, 2.4), shift=o))
    rings = h.node("TexWave", {"wave_type": "BANDS", "bands_direction": "Y", "wave_profile": "SIN"}, out=1, Vector=h.at((.16, 1.3, 1.3), shift=o), Scale=1.6, Distortion=h.math("MULTIPLY", lo, 11.0), Detail=3, Detail_Scale=1.3)
    fig = h.noise(1.0, 6, .62, .2, h.at((1.1, 34, 34), shift=o)); pores = h.range(h.noise(1.0, 3, .55, .1, h.at((4.5, 110, 110), shift=o)), .57, .70, 0, 1)
    t = h.range(h.math("ADD", h.math("MULTIPLY", rings, .55), h.math("MULTIPLY", fig, .55)), .28, .85, 0, 1)
    return h.set(color=h.mix(h.math("MULTIPLY", pores, .8), h.mix(t, (.185, .098, .052), (.055, .027, .015)), (.012, .006, .004)), rough=h.range(pores, 0, 1, .50, .7), normal=h.bump(h.math("SUBTRACT", h.math("MULTIPLY", fig, .25), pores), .0032, .6, h.soft_edge(.012))).m
def felt():
    h = T.Hand("felt", rough=1.0, spec=.05, sheen=.55, sheen_rough=.45, sheen_tint=S.rgb((150, 146, 255))); f = h.noise(95, 5, .75, .8); g = h.noise(7, 4, .6)
    return h.set(color=h.mix(h.range(f, .3, .7, 0, 1), (.012, .010, .055), h.mix(g, (.040, .034, .185), (.028, .024, .135))), normal=h.bump(f, .012, .8)).m
felt_m = felt(); steel = T.brushed_steel("lapped", grain="along", color=(.66, .67, .71), rough=.16, aniso=.5, lines=.22, bevel=.007, pitch=2.4); side = T.brushed_steel("ground side", grain="along", color=(.56, .57, .61), rough=.36, aniso=.85, lines=.5, bevel=.007, pitch=1.6); fill = T.Hand("fill", color=(.0035, .0035, .0045), rough=.85, spec=.06).m; peach = T.enamel("line", glow=.45, rough=.5, gloss=.1); brass = T.brass("brass", age=.2, rough=.18)

# the case: rails with the felt bed between them; two columns of six
COLS = [["Brand", "Web", "Growth", "Paid media", "Analytics", "Automation"], ["Content", "Product", "SEO", "Conversion", "Intelligence", "AI"]]
TH = [[.46, .42, .38, .335, .30, .265], [.44, .40, .36, .32, .285, .25]]      # a set runs from thick to thin
L, GAP, MX, MY, RAIL = 1.42, .135, .17, .20, .17; ZB, ZR, UP = .46, .60, .13    # block length, gaps, height of the bed, of the rail, how far the blocks stand out
IW, ID = 2 * L + 3 * MX, max(sum(t) for t in TH) + 5 * GAP + 2 * MY; X0, Y0 = -IW / 2, -ID / 2
bed = block(X0, -X0, Y0, -Y0, .05, ZB, felt_m, 0, name="bed", div=8, weight=False)
R = .5 * RAIL; rails = []
for k, (a, b) in enumerate((((0, Y0 - R), 0), ((0, -Y0 + R), 0), ((X0 - R, 0), 90), ((-X0 + R, 0), 90))):
    ln = IW + 2 * RAIL if b == 0 else ID; o = block(-ln / 2, ln / 2, -R, R, 0, ZR, walnut("walnut%d" % k, 3.1 * k), .020, 4, "rail"); o.matrix_world = Matrix.Translation((*a, 0)) @ Matrix.Rotation(math.radians(b), 4, "Z"); rails.append(o)
base = block(X0 - RAIL - .035, -X0 + RAIL + .035, Y0 - RAIL - .035, -Y0 + RAIL + .035, 0, .075, walnut("walnut-base", 9.3), .022, 4, "foot")
lip = [block(X0, -X0, Y0 - .001, Y0 + .022, .1, ZR - .035, felt_m, .008, 2), block(X0, -X0, -Y0 - .022, -Y0 + .001, .1, ZR - .035, felt_m, .008, 2), block(X0 - .001, X0 + .022, Y0, -Y0, .1, ZR - .035, felt_m, .008, 2), block(-X0 - .022, -X0 + .001, Y0, -Y0, .1, ZR - .035, felt_m, .008, 2)]
def gauge(name, w, line=False):
    """One block, its engraved face up at z = 0, centred."""
    o = block(-L / 2, L / 2, -w / 2, w / 2, -.44, 0, steel, .010, 2, name, div=14); T.paint(o, side, lambda c, n: np.abs(n[:, 2]) < .5); k = [T.shift(T.words(name, "inter-600", cap=p.cap, depth=.010, chamfer=p.chf, mat=fill), -L / 2 + .11, -p.cap / 2, 0)]
    n = T.words("%02d" % (1 + sum([[a, b] for a, b in zip(*COLS)], []).index(name)), "mono-500", cap=.066, depth=.006, chamfer=.002, align="right", mat=fill); k.append(T.shift(n, L / 2 - .10, -p.cap / 2, 0))
    if line: k.append(T.bars([(Matrix.Translation((L / 2 - .30, -w / 2 - .02, 0)), .034, w + .04)], .007, slope=.2, mat=peach))
    return T.cut(o, k, solver=p.sol)
OUT = "Automation"; holes = []; G = {}
for c in (0, 1):
    y = -Y0 - MY; spare = (ID - 2 * MY - sum(TH[c]) - 5 * GAP) / 5
    for n, w in zip(COLS[c], TH[c]):
        cx, cy = X0 + MX + L / 2 + c * (L + MX), y - w / 2; y -= w + GAP + spare; holes.append(block(cx - L / 2 - .014, cx + L / 2 + .014, cy - w / 2 - .014, cy + w / 2 + .014, ZB - .31, ZB + .2, felt_m, 0, weight=False))
        o = gauge(n, w, n == OUT); G[n] = o
        if n != OUT: o.matrix_world = Matrix.Translation((cx + rng.uniform(-.006, .006), cy, ZB + UP + rng.uniform(-.006, .006))) @ Euler((math.radians(rng.uniform(-.5, .5)), math.radians(rng.uniform(-.25, .25)), math.radians(rng.uniform(-.35, .35)))).to_matrix().to_4x4()
T.cut(bed, holes)
# the one that is out: its far end on the rail, its near end on the table
o = G[OUT]; w = TH[0][4]; edge = Y0 - RAIL
ang = math.degrees(math.asin((ZR + .004) / (L - .10)))
M = Matrix.Translation((p.lx, 0, 0)) @ Matrix.Rotation(math.radians(p.lr), 4, "Z")
o.matrix_world = Matrix.Translation((p.lx, p.ly, ZR + .012 + .44)) @ Matrix.Rotation(math.radians(p.lr), 4, "Z")
foc = o.matrix_world @ Vector((-.2, 0, 0))
T.cam(j.kind, (p.tx, p.ty, ZR), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
print("out", T.where(foc), "center", T.where((0, 0, ZR)), "corners", [T.where((a * (IW / 2 + RAIL), b * (ID / 2 + RAIL), ZR)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
T.finish(j.path, st)
