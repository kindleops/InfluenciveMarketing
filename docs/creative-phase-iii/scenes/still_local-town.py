"""An architect's plaster model of a neighborhood at dusk; one corner shop is open.
run.sh scenes/still_local-town.py [wide|tall] [sketch|proof|final] [key=value …]    The model is turned by p.turn; in its own axes the shop's corner is the origin, the block lies towards +x +y."""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
exec(open(T.ROOT + "scenes/still_local-town_kit.py").read())
j = T.job("local-town", turn=10, h=1.6, el=22, ax=.62, ay=.535, lens=85, blur=11, key=.40, pool=.4, back=.7, warm=.03, boxes=1, fill=.55, shop=1.3, spill=5.0, face=.045, faz=-14, roll=0, kaz=-112, kel=17, sz=.2)
if j.kind == "tall": vars(j.p).update(dict(h=1.95, ax=.42, ay=.62, turn=18, el=25) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, fill=p.fill, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, 2.4, 1.5, 1.0, T.LAVENDER, 2.0 * p.key)
RIM = dict(st=st, rim=(None, None, (.10, .36)) if j.kind == "tall" else ((.20, .42), None, None))
T.lamp(st, "face", p.faz, 9, 2.2, .8, .8, T.LAVENDER, p.face)
white = plaster("plaster", **RIM); road = plaster("road", color=(.23, .23, .255), edge=.003, grain=1.4, **RIM); base = plaster("base", color=(.50, .49, .52), edge=.006, **RIM); room = T.Hand("room", color=(.80, .74, .70), rough=.9, spec=.1).m; foam = plaster("foam", color=(.58, .57, .60), edge=0, rough=.95, grain=2.5, **RIM); wire = T.brushed_steel("wire", rough=.35); dark = T.Hand("dark pane", color=(.10, .10, .13), rough=.5, spec=.3).m; ink = T.ink()
g = Geo(); rng = np.random.default_rng(11); KERB = .014
def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def cornice(P, z, k=1.0): g.prism(grow(P, .012 * k), z, z + .010, white); g.prism(grow(P, .024 * k), z + .010, z + .022, white); g.prism(grow(P, .030 * k), z + .022, z + .032, white)
def sash(a, b, s, z, w, h, sill=True):
    if sill: g.on(a, b, s - w / 2 - .010, s + w / 2 + .010, z - .010, z, 0, .013, white)
    g.on(a, b, s - w / 2 - .006, s + w / 2 + .006, z + h + .006, z + h + .016, 0, .009, white); g.on(a, b, s - .0035, s + .0035, z, z + h, -.012, -.005, white); g.on(a, b, s - w / 2, s + w / 2, z + h * .5 - .0035, z + h * .5 + .0035, -.012, -.004, white)
def flats(P, zs, w=.055, h=.092, gap=.115, skip=(), top=.045, street=None):
    """A house of plaster with rows of recessed windows on every side; zs: the sills of the rows, the last number the eaves."""
    n = len(P)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; L = math.dist(a, b); m = max(0, int((L - .05) / gap)); at = [(k - (m - 1) / 2) * gap + L / 2 for k in range(m)]
        holes = [] if i in skip else [(s - w / 2, s + w / 2, z, z + h, .016, False) for z in zs[:-1] for s in at]
        g.wall(a, b, KERB, zs[-1], holes, white, dark)
        for h0 in holes: sash(a, b, (h0[0] + h0[1]) / 2, h0[2], w, h)
def flat_roof(P, z, par=.035):
    cornice(P, z); I = grow(P, -.018); z += .032; n = len(P)
    for i in range(n): k = (i + 1) % n; q = [(*P[i], z), (*P[k], z), (*P[k], z + par), (*P[i], z + par)]; g.quad(*q, white); g.quad((*P[i], z + par), (*P[k], z + par), (*I[k], z + par), (*I[i], z + par), white); g.quad((*I[k], z), (*I[i], z), (*I[i], z + par), (*I[k], z + par), white)
    g.poly([(*q, z + .004) for q in P], [tuple(range(n))], white)
def gable(x0, y0, x1, y1, z, up, along="x", over=.022):
    """A pitched roof with a thin eave; the ridge runs along x or y."""
    if along == "x": m = (y0 + y1) / 2; E = lambda a, b, zz: (a, b, zz); u0, u1, v0, v1 = x0, x1, y0, y1
    else: E = lambda a, b, zz: (b, a, zz); u0, u1, v0, v1 = y0, y1, x0, x1
    m = (v0 + v1) / 2; k = up / (m - v0)
    for u in (u0, u1): g.poly([E(u, v0, z), E(u, v1, z), E(u, m, z + up)], [(0, 1, 2)], white)
    for s, v in ((-1, v0), (1, v1)):
        o = v + s * over; zo = z - over * k; t = .014; A = [E(u0 - over, o, zo), E(u1 + over, o, zo), E(u1 + over, m, z + up), E(u0 - over, m, z + up)]; B = [(q[0], q[1], q[2] + t) for q in A]; g.poly(A + B, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], white)
def chimney(x, y, z, h=.10): g.box(x - .028, x + .028, y - .018, y + .018, z, z + h, white); g.box(x - .034, x + .034, y - .024, y + .024, z + h, z + h + .010, white); [T.lathe([(0, 0), (.0085, 0), (.007, .026), (0, .026)], white, bevel=.001, seg=16).data.transform(g.M @ Matrix.Translation((x + d, y, z + h + .01))) for d in (-.014, .014)]

# ---- the ground: a cast slab whose corner points at us, streets sunk between the blocks ----
XW, YS, TH, SW = -.52, -.56, .17, .085                  # west edge, south edge, thickness; width of a pavement
XE, YN = 4.6, 5.2; STREETX, STREETY = .40, .34
slab = [(XW, YS), (XE, YS), (XE, YN), (XW, YN)]
g.prism(slab, -TH, 0, base, top=road)
def block(x0, y0, x1, y1, cut=None):
    P = [(x0 + (cut or .05), y0), (x1 - .05, y0), (x1, y0 + .05), (x1, y1 - .05), (x1 - .05, y1), (x0 + .05, y1), (x0, y1 - .05), (x0, y0 + (cut or .05))]; g.prism(P, 0, KERB, white); g.prism(grow(P, .010), 0, KERB * .55, base)
# the shop's block and its neighbors
BX, BY = 1.75, 1.30
block(-SW, -SW, BX + SW, BY + SW, .11)
xs = [(BX + SW + STREETY, 3.05), (3.05 + STREETY, 4.55)]; ys = [(BY + SW + STREETY, 2.75), (2.75 + STREETY, 4.05), (4.05 + STREETY, 5.15)]
for a, b in xs: block(a, -SW, b, BY + SW)
for c, d in ys:
    block(-SW, c, BX + SW, d)
    for a, b in xs: block(a, c, b, d)
g.prism([(XW, YS), (XE, YS), (XE, YS + SW), (XW + SW + .05, YS + SW), (XW + SW + .02, YS + SW + .03), (XW + SW + .02, YN), (XW, YN)], 0, KERB, white)

# ---- the shop: a corner house with its door on the cut corner ----
C, W, D, G1, EA = .17, .86, .74, .335, .74        # cut, width, depth, ceiling of the shop, eaves
P = [(C, 0), (W, 0), (W, D), (0, D), (0, C)]; sides = [(P[i], P[(i + 1) % 5]) for i in range(5)]; z0 = KERB
Lf, Ls, Lc = W - C, D - C, C * math.sqrt(2)
win = (z0 + .070, z0 + .245)
front = [(.055, .355, *win, .020, True), (.405, .635, *win, .020, True)]; side = [(.06, .30, *win, .020, True), (.36, .51, *win, .020, True)]; door = [(Lc / 2 - .055, Lc / 2 + .055, z0 + .012, z0 + .245, .020, True)]
up = lambda L, xs: [(x - .036, x + .036, z, z + .135, .018, False) for x in xs for z in (.455,)]
fu, su = up(Lf, (.115, .285, .455, .60)), up(Ls, (.10, .285, .47)); cu = [(Lc / 2 - .036, Lc / 2 + .036, .455, .59, .018, False)]
for (a, b), hs in zip(sides, (front + fu, [], [], side + su, door + cu)): g.wall(a, b, z0, EA, hs, white, dark)
I = grow(P, -.020); g.prism(I, z0 + .004, z0 + .012, room); g.poly([(*q, G1 - .03) for q in I], [tuple(range(4, -1, -1))], room)
for i in range(5): a, b = I[i], I[(i + 1) % 5]; hs = [front, [], [], side, door][i]; off = [0, 0, 0, 0, 0][i]; g.wall(b, a, z0 + .012, G1 - .03, [(math.dist(a, b) - h1 + (0), math.dist(a, b) - h0, zz0, zz1, .001, True) for h0, h1, zz0, zz1, _, _ in hs], room)
def panes(a, b, h, n):
    u0, u1, w0, w1 = h[:4]; f = .007
    for k in range(n + 1): s = u0 + (u1 - u0) * k / n; s = min(max(s, u0 + f / 2), u1 - f / 2); g.on(a, b, s - f / 2, s + f / 2, w0, w1, -.016, -.006, white)
    for z in (w0 + f / 2, w1 - f / 2, w0 + (w1 - w0) * .74): g.on(a, b, u0, u1, z - f / 2, z + f / 2, -.016, -.006, white)
for h in front: panes(*sides[0], h, 3 if h[1] - h[0] > .25 else 2)
for h in side: panes(*sides[3], h, 3 if h[1] - h[0] > .2 else 2)
a, b = sides[4]; panes(a, b, (door[0][0], door[0][1], z0 + .205, z0 + .245), 1); g.on(a, b, door[0][0] + .004, door[0][1] - .004, z0 + .012, z0 + .075, -.016, -.007, white); g.on(a, b, door[0][0], door[0][0] + .012, z0 + .012, z0 + .205, -.016, -.006, white); g.on(a, b, door[0][1] - .012, door[0][1], z0 + .012, z0 + .205, -.016, -.006, white); g.on(a, b, .02, Lc - .02, KERB, KERB + .012, 0, .035, white)
for (a, b), L, hs in ((sides[0], Lf, front), (sides[3], Ls, side), (sides[4], Lc, [])):      # stall riser, sign board, cornices, corner stones
    g.on(a, b, 0, L, .292, .300, 0, .016, white); g.on(a, b, .012, L - .012, .300, .372, 0, .010, white); g.on(a, b, 0, L, .372, .380, 0, .018, white); g.on(a, b, 0, L, .380, .390, 0, .028, white); g.on(a, b, 0, L, .428, .436, 0, .008, white)
    for s in (0, L): g.on(a, b, max(0, s - .014), min(L, s + .014), z0, .292, 0, .010, white)
    for h in hs: g.on(a, b, h[0], h[1], z0 + .018, h[2] - .016, 0, .006, white); g.on(a, b, h[0] - .008, h[1] + .008, h[2] - .010, h[2], 0, .012, white)
for (a, b), hs in ((sides[0], fu), (sides[3], su), (sides[4], cu)):
    for h in hs: sash(a, b, (h[0] + h[1]) / 2, h[2], .072, .135)
for i, L in ((0, Lf), (3, Ls), (4, Lc)):      # brackets under the eaves
    for s in np.linspace(.02, L - .02, max(3, int(L / .040))): g.on(*sides[i], s - .006, s + .006, EA - .022, EA, 0, .013, white)
flat_roof(P, EA, .045); chimney(.70, .60, EA + .03, .13); chimney(.30, .66, EA + .03, .11); g.box(.36, .52, .30, .44, EA + .03, EA + .075, white)
def boiler(x, y, r, h): return T.lathe([(0, 0), (r, 0), (r, h - .008), (r * .82, h, .006), (0, h + .002)], room, bevel=.004, seg=48)
goods = []
for x, y, r, h in ((.30, .095, .026, .125), (.375, .10, .026, .125), (.45, .095, .021, .095), (.66, .10, .026, .125), (.74, .10, .021, .095), (.095, .36, .026, .125), (.10, .44, .021, .095)): o = boiler(x, y, r, h); o.data.transform(Matrix.Translation((x, y, z0 + .068))); goods.append(o)
g.box(C + .04, W - .04, .060, .14, z0 + .012, z0 + .066, room); g.box(.045, .13, C + .06, D - .05, z0 + .012, z0 + .066, room); g.box(.34, .70, .40, .48, z0 + .012, z0 + .12, room)
for z in (.11, .17, .23): g.box(.10, W - .03, D - .085, D - .03, z0 + z, z0 + z + .006, room)

# ---- the neighborhood ----
def row(x0, y0, x1, y1, zs, roof, rise=.13, ridge="x", ch=True):
    Q = rect(x0, y0, x1, y1); flats(Q, zs)
    if roof == "flat": flat_roof(Q, zs[-1])
    else: gable(x0, y0, x1, y1, zs[-1], rise, ridge)
    if ch: chimney(x0 + (x1 - x0) * rng.uniform(.2, .35), (y0 + y1) / 2 + (.05 if roof == "flat" else 0), zs[-1] + (.03 if roof == "flat" else rise * .8), rng.uniform(.07, .11))
row(.875, .02, 1.27, .60, [.10, .29, .46], "gable", .15, "x"); row(1.285, .0, 1.74, .56, [.10, .29, .48, .64], "flat")      # along the front street
row(.0, .755, .50, 1.28, [.10, .28, .45], "gable", .16, "y"); row(.80, .82, 1.74, 1.28, [.10, .28, .44], "gable", .14, "x")
def infill(x0, y0, x1, y1, seed):
    """Houses round a small court; a pavement's width stays free."""
    r = np.random.default_rng(seed); x0 += SW; x1 -= SW; y0 += SW; y1 -= SW; d = min(.40, (y1 - y0) * .42)
    for ya, yb in ((y0, y0 + d), (y1 - d, y1)):
        x = x0
        while x < x1 - .15:
            w = min(r.uniform(.30, .60), x1 - x); w = x1 - x if x1 - x - w < .24 else w; n = r.integers(2, 4); zs = [.10 + .175 * k for k in range(n)] + [.10 + .175 * n - r.uniform(0, .03)]; dy = r.uniform(0, .03); kind = r.random()
            row(x, ya + dy, x + w - .012, yb - dy, zs, "flat" if kind < .35 else "gable", r.uniform(.12, .17), "x" if kind < .8 else "y"); x += w
infill(xs[0][0], -SW, xs[0][1], BY + SW, 5); infill(xs[1][0], -SW, xs[1][1], BY + SW, 6)
for i, (c, d) in enumerate(ys):
    infill(-SW, c, BX + SW, d, 20 + i)
    for k, (a, b) in enumerate(xs): infill(a, c, b, d, 30 + 3 * i + k)
c0 = ys[0][0]
spots = [(XW + .055, y, KERB, rng.uniform(.060, .082), rng.uniform(.13, .17)) for y in (.10, .52, .80, 1.42, 1.70, 2.35, 2.62, 3.3, 3.55, 4.3)]
spots += [(x, YS + .042, KERB, rng.uniform(.055, .075), rng.uniform(.12, .155)) for x in (.95, 1.42, 1.80, 2.3, 2.7, 3.3)] + [(-.045, y, KERB, .05, .125) for y in (.82, 1.10)] + [(x, -.045, KERB, .048, .12) for x in (1.10, 1.52)]
trees(spots, foam, wire)
parts = g.build()
slabo = next(o for o in parts if o.data.materials[0] is base)
# ---- words: the district cut into the slab's edge, the streets into the road, the name raised on the sign board ----
def onwall(o, a, b, s, z, d=0.0):
    """Stands flat work up against a facade: its x along it, its y up, its face outwards."""
    a, b = Vector((*a, 0)), Vector((*b, 0)); u = (b - a).normalized(); n = Vector((u.y, -u.x, 0)); M = Matrix((( u.x, 0, n.x), (u.y, 0, n.y), (0, 1, 0))).to_4x4(); M.translation = a + u * s + n * d + Vector((0, 0, z)); o.data.transform(M); return o
black = T.Hand("letters", color=(.02, .02, .028), rough=.6, spec=.2).m
onwall(T.words("TERVALE", "inter-600", cap=.040, depth=.006, track=.14, align="center", mat=black), *sides[0], .195, .316, .0155)
onwall(T.words("PLUMBING & AIR", "inter-600", cap=.022, depth=.006, track=.09, align="center", mat=black), *sides[0], .505, .325, .0155)
onwall(T.words("TERVALE", "inter-600", cap=.040, depth=.006, track=.14, align="center", mat=black), *sides[3], Ls / 2, .316, .0155)
edge = [onwall(T.words(s, f, cap=c, depth=.008, chamfer=.002, track=tr, mat=ink), (XW, YS), (XE, YS), x, -TH / 2 - c / 2, .0) for s, f, c, tr, x in (("LARKFIELD", "inter-500", .062, .22, .34), ("1:200", "mono-500", .044, .04, 1.16))]
bm = bmesh.new(); bm.from_mesh(slabo.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(slabo.data); bm.free()
Mt = Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation((-.10, 0, TH))
for t in edge: t.name = "cutletters"
# the slab's front is cut as a strip of its own, so that the letters meet a closed solid
strip = Geo(); strip.box(XW - .004, XE, YS - .010, YS + .05, -TH, -.004, base); strip = strip.build("strip")[0]; T.recalc = None
for t in edge: t.data.transform(Matrix.Translation((0, -.010, 0)))
T.cut(strip, edge)
lampz = G1 - .05
def lit(x, y, z, w, h, k, to=(0, 0, -1)):
    d = bpy.data.lights.new("shop", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = w, h; d.color = S.rgb((255, 176, 120)); d.energy = k; o = bpy.data.objects.new("shop", d); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = Vector(to).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; return o
L = [lit(.48, .30, lampz, .5, .3, 1.1 * p.shop), lit(.46, .24, .24, .5, .05, 1.0 * p.spill, (0, -1, -.45)), lit(.20, .42, .24, .40, .05, .7 * p.spill, (-1, 0, -.45)), lit(.22, .22, .24, .12, .05, .35 * p.spill, (-1, -1, -.45))]
bpy.context.view_layer.update()
keep = {"floor"}; own = {o for o in bpy.data.objects if o.type in ("MESH", "CURVE") and o.name not in keep and "panel" not in o.name and o is not getattr(st, "panel", None)} | set(L)
for o in own: o.matrix_world = Mt @ o.matrix_world
bpy.context.view_layer.update()
q = Mt @ Vector((C * .8, 0, .30)); foc = Mt @ Vector((.30, 0, .30))
T.cam(j.kind, q, p.h, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
print("center", T.where(q), "sign", T.where(Mt @ Vector((.2, 0, .33))), "slab corner", T.where(Mt @ Vector((XW, YS, 0))))
T.finish(j.path, st)
