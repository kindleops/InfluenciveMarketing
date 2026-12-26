"""Punched pattern cards from a loom, laced with cord, coming over an oak roller. Six steps of a run; the one where a person signs has no holes.
run.sh scenes/still_automate-cards.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("automate-cards", el=27, az=-20, h=2.4, ax=.80, ay=.36, tx=0, ty=-.55, tz=.72, lens=85, blur=9, key=1.5, pool=.5, back=.9, warm=.6, boxes=1, roll=0, kaz=-100, kel=27, phi=50, zr=1.02, R=.60, off=.30, seed=3)
if j.kind == "tall": vars(j.p).update(dict(h=3.5, ax=.74, ay=.585, az=-16) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, 2.0, 1.5, 1.2, T.LAVENDER, 2.0 * p.key, at=(-1.1, -.5, .8))
rng = np.random.default_rng(int(p.seed)); W, L, TH, GAP = 2.7, .50, .026, .052
q = np.array(S.rgb(T.PEACH)) / np.array(S.rgb(T.LAVENDER)); peachc = tuple(.90 * q / q.max() * .92 + .10 * .62)
stock = T.paper(None, "stock", (.76, .67, .50), tooth=1.3); peach = T.paper(None, "peach stock", peachc, tooth=1.3); core = S.principled("core", (.30, .26, .21), .95)
ink = S.principled("ink", (.012, .011, .020), .75); oak = T.oak("oak", .25, .9, .25); iron = T.brushed_steel("iron", color=(.20, .20, .23), rough=.34, bevel=.004); twine = T.Hand("twine", color=(.62, .58, .50), rough=.9, spec=.15, sheen=.2).m
STEPS = [("Inbox", "A request arrives"), ("Agent", "Reads it, drafts a reply"), ("Check", "Rules and tests"), ("A person signs", "Nothing is sent before"), ("CRM", "Record updated"), ("Reply", "Sent")]
LX = (-W / 2 + .13, .02, W / 2 - .13); LY = L / 2 - .040     # where the cord goes through

def rrect(w, h, r, k=6):
    return [(sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0 + 90, k))]
def blank(mat):
    c = .004; rings = [(rrect(W - 2 * c, L - 2 * c, .024), -TH), (rrect(W, L, .028), -TH + c), (rrect(W, L, .028), -c), (rrect(W - 2 * c, L - 2 * c, .024), 0)]; n = len(rings[0][0]); V = [(*q, z) for r, z in rings for q in r]
    F = [tuple(range(n - 1, -1, -1)), tuple(range(3 * n, 4 * n))] + [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(3) for i in range(n)]; o = T.mesh(V, F, mat, "card"); bm = bmesh.new(); bm.from_mesh(o.data)
    for ax, k0, k1 in ((0, -W / 2, W / 2), (1, -L / 2, L / 2)):
        for k in np.arange(k0 + .061, k1, .0833): no = (1, 0, 0) if ax == 0 else (0, 1, 0); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=tuple(k * v for v in no), plane_no=no, dist=1e-6)
    bm.to_mesh(o.data); bm.free(); return o
def punches(holes, mat, seg=20):
    """Cylinders through the card, opened a little at the top, as a punch leaves them."""
    V, F = [], []; th = np.arange(seg) / seg * math.tau
    for x, y, r in holes:
        n = len(V)
        for z, e in ((-TH - .01, 0), (-.003, 0), (.004, .006)): V += [(x + (r + e) * math.cos(t), y + (r + e) * math.sin(t), z) for t in th]
        F += [tuple(range(n + seg - 1, n - 1, -1)), tuple(range(n + 2 * seg, n + 3 * seg))] + [(n + a * seg + i, n + a * seg + (i + 1) % seg, n + (a + 1) * seg + (i + 1) % seg, n + (a + 1) * seg + i) for a in range(2) for i in range(seg)]
    return T.mesh(V, F, mat, "punches")
def card(k):
    word, sub = STEPS[k % 6]; me = k % 6 == 3; m = peach if me else stock; o = blank(m); holes = [(x + d, s * LY, .0165) for x in LX for d in (-.036, .036) for s in (-1, 1)] + [(s * (W / 2 - .30), 0, .040) for s in ((-1, 1) if not me else ())]
    x0 = -W / 2 + .46
    if not me:
        a = np.arange(27) * .0565 + .055; g = np.random.default_rng(40 + k % 6)
        for i, x in enumerate(a):
            for r in range(5):
                wave = math.sin(i * (.32 + .05 * (k % 6)) + r * 1.15 + k) > -.15
                if (wave and g.random() < .90 or g.random() < .10) and abs(x - (W / 2 - .30)) > .075 and x < W / 2 - .13: holes.append((x, (r - 2) * .068, .0205))
    cut = [punches(holes, core if not me else m), T.shift(T.words("%02d" % (k % 6 + 1), "mono-500", cap=.040, depth=.0025, mat=ink), x0, .112), T.shift(T.words(word, "inter-600", cap=.104, depth=.003, chamfer=.0008, mat=ink), x0 - .006, -.045), T.shift(T.words(sub, "inter-text-500", cap=.043, depth=.0025, mat=ink), x0, -.140)]
    T.cut(o, cut); b, t, w = rng.uniform(-.010, .012), rng.uniform(-.006, .006), rng.uniform(-.004, .004)
    return T.bend(o, lambda a: a + np.stack([0 * a[:, 0], 0 * a[:, 0], b * (1 - (2 * a[:, 0] / W) ** 2) + t * a[:, 0] * a[:, 1] * 4 + w * np.sin(a[:, 0] * 4)], 1))
# ---- the way of the chain: up behind the roller, over it, down a slope, along the floor
R, zr, f = math.hypot(p.R + TH + .004, (L + GAP) / 2), p.zr, math.radians(p.phi); way = [(R, z) for z in np.linspace(.06, zr, 40)] + [(R * math.cos(a), zr + R * math.sin(a)) for a in np.linspace(0, math.pi / 2 + f, 90)]
y0, z0 = way[-1]; rr = .55; dy, dz = -math.cos(f), -math.sin(f); fall = (z0 - TH - .012 - rr * (1 - math.cos(f))) / math.sin(f); way += [(y0 + dy * s, z0 + dz * s) for s in np.linspace(.01, fall, 60)]; yc, zc = way[-1]
way += [(yc - rr * (math.sin(f) - math.sin(f - a)), zc - rr * (math.cos(f - a) - math.cos(f))) for a in np.linspace(.02, f, 30)]; ye, ze = way[-1]; way += [(ye - s, ze) for s in np.linspace(.02, 3.5, 60)]
way = np.array(way); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(way, axis=0).T))]); at = lambda s: np.array([np.interp(s, d, way[:, i]) for i in range(2)]); step = L + GAP
top = d[40] + R * math.pi / 2; s0 = top - step * 6 + p.off * step; mats = {}
for k in range(0, 14):          # card 6 lies on the roller; the names run 1 to 6 from there down
    a, b = at(s0 + k * step), at(s0 + (k + 1) * step)
    if s0 + k * step < 0 or s0 + (k + 1) * step > d[-1]: continue
    y = np.array((0, *(a - b))); y /= np.linalg.norm(y); x = np.array((1.0, 0, 0)); z = np.cross(x, y); c = (a + b) / 2; M = Matrix(np.column_stack([x, y, z]).tolist()).to_4x4(); M.translation = Vector((rng.uniform(-.014, .014), *c))
    M = M @ Matrix.Rotation(math.radians(rng.uniform(-.55, .55)), 4, "Z") @ Matrix.Rotation(math.radians(rng.uniform(-1.6, 1.6)), 4, "X"); o = card(k); o.matrix_world = M; mats[k] = M
# ---- the cord: two strands twisted, crossing over every gap
cu = bpy.data.curves.new("cord", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0072; cu.bevel_resolution = 3; cu.use_fill_caps = True; cu.materials.append(twine); bpy.context.collection.objects.link(bpy.data.objects.new("cord", cu))
def cord(P, r=.0062, pitch=.046):
    P = np.array([tuple(v) for v in P]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); u = np.linspace(0, s[-1], 60); Q = np.stack([np.interp(u, s, P[:, i]) for i in range(3)], 1)
    for _ in range(5): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
    t = np.gradient(Q, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = np.cross(t, (.31, .22, .93)); n /= np.linalg.norm(n, axis=1)[:, None]; b = np.cross(t, n); ph = u / pitch * math.tau + rng.uniform(0, 6)
    for o in (0, math.pi):
        C = Q + r * (np.cos(ph + o)[:, None] * n + np.sin(ph + o)[:, None] * b); sp = cu.splines.new("POLY"); sp.points.add(len(C) - 1); sp.use_smooth = True
        for a, c in zip(sp.points, C): a.co = (*c, 1)
for k in mats:
    if k + 1 not in mats: continue
    A, B = mats[k], mats[k + 1]
    for x in LX:
        for s, lift in ((1, .015), (-1, .030)):
            a, b = x + s * .036, x - s * .036; e = rng.uniform(-.004, .004)
            cord([A @ Vector((a, -LY + .004, -TH - .02)), A @ Vector((a, -LY + .002, .002)), A @ Vector((a - s * .006, -LY - .016, lift + e)), (A @ Vector((x + s * .008, -L / 2, lift + .004)) + B @ Vector((x - s * .008, L / 2, lift + .004))) / 2, B @ Vector((b + s * .006, LY + .016, lift + e)), B @ Vector((b, LY - .002, .002)), B @ Vector((b, LY - .004, -TH - .02))])
# ---- the roller, its axle, the arm that carries it
def turned(prof, mat, name, seg=160):
    th = np.arange(seg) / seg * math.tau; V = [(x, r * math.cos(t), r * math.sin(t)) for x, r in prof for t in th]; F = [(a * seg + i, (a + 1) * seg + i, (a + 1) * seg + (i + 1) % seg, a * seg + (i + 1) % seg) for a in range(len(prof) - 1) for i in range(seg)] + [tuple(range(seg - 1, -1, -1))[::-1], tuple(((len(prof) - 1) * seg + i) for i in range(seg))[::-1]]
    o = T.mesh(V, F, mat, name); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.location = (0, 0, zr); return T.dress(o)
r = p.R; e = W / 2 + .17; turned([(-e, r - .05), (-e + .012, r - .03), (-e + .03, r - .012), (-e + .06, r - .002), (-e + .09, r), (e, r)], oak, "roller")
turned([(-e - .010, .20), (-e - .022, .194), (-e - .030, .185), (-e - .031, .075), (-e - .05, .072), (-e - .058, .064)][::-1], iron, "boss"); turned([(-e - .22, .040), (-e, .040)], iron, "axle")
arm = T.lathe([(0, 0), (.135, 0), (.135, .07), (0, .07)], iron, bevel=.010, stretch=1.7, name="arm"); arm.matrix_world = Matrix.Translation((-e - .125, 0, zr - .85)) @ Matrix.Rotation(-math.pi / 2, 4, "Y")
nut = T.lathe([(0, 0), (.085, 0), (.085, .035), (.055, .055), (0, .055)], iron, bevel=.008, seg=96, name="nut"); nut.matrix_world = Matrix.Translation((-e - .195, 0, zr)) @ Matrix.Rotation(-math.pi / 2, 4, "Y")
T.cam(j.kind, (p.tx, p.ty, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=mats[9] @ Vector((-.6, 0, 0)), blur=p.blur, roll=p.roll)
print("person card", T.where(mats[9] @ Vector((0, 0, 0))), "left end", T.where((-e, 0, zr)))
T.finish(j.path, st)
