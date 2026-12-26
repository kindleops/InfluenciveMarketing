"""The old lamp cord of the social pages: black rubber, dry with age, cracked where it was always bent, its copper bare. It enters from the left, turns and leaves to the left.
run.sh scenes/still_social-cord.py tall [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
T.SIZES["final"] = (T.SIZES["final"][0], (1200, 1500), *T.SIZES["final"][2:]); T.SIZES["proof"] = (T.SIZES["proof"][0], (600, 750), *T.SIZES["proof"][2:]); T.SIZES["sketch"] = (T.SIZES["sketch"][0], (360, 450), *T.SIZES["sketch"][2:])
j = T.job("social-cord", el=53, az=-12, h=2.36, ax=.51, ay=.412, tx=0, ty=0, lens=85, blur=7, sun=1, shade=.12, sel=35, saz=-116, soft=1.7, warm=.6, blush=.6, cool=1.2, boxes=1, k=40, baz=-62, bel=40, seed=7, gap=.17, reach=.95, deep=.055, lift=.05, R=.165, bend=.62, cu=.062, ct=6, slack=.42, sat=.30, spec=.20, wide=.034, hairs=.10, ease=1, wall=0, sharp=42)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool)
if p.k: T.box(st, "window", p.baz, p.bel, 2.6, .5, 1.5, (246, 244, 255), p.k, hard="left", falloff=.7)
g = np.random.default_rng(int(p.seed)); R = p.R; sm = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1)); fast = j.q == "sketch"

# ---- the way it lies: in from the left, round a tight bend, out to the left ----
B = p.bend; way = [(-5.2, 1.02), (-3.6, .92), (-2.2, .70), (-1.1, .66), (-.45, .63), (.12, .50), (.44, .20), (.50, -.12), (.33, -.44), (-.08, -.66), (-.75, -.80), (-1.7, -.86), (-2.9, -1.02), (-5.2, -1.45)]
W = np.array(way, float); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(W, axis=0).T))])
def smooth(P, n=5):                                            # Chaikin, then even steps
    for _ in range(n): Q = np.empty((2 * len(P) - 2, 2)); Q[0::2] = .75 * P[:-1] + .25 * P[1:]; Q[1::2] = .25 * P[:-1] + .75 * P[1:]; P = np.concatenate([P[:1], Q, P[-1:]])
    return P
P = smooth(W); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); s = np.arange(0, L[-1], .004); X = np.interp(s, L, P[:, 0]); Y = np.interp(s, L, P[:, 1]); mid = s[np.argmax(X + .12 * Y)]; s = s - mid
Z = R * 1.0 + .055 * np.exp(-(s / .55) ** 2) + .006 * np.sin(s * 2.3)
C = np.stack([X, Y, Z], 1); tan = np.gradient(C, s, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]; side = np.cross(tan, (0, 0, 1.0)); side /= np.linalg.norm(side, axis=1)[:, None]; up = np.cross(side, tan)
def at(u): i = np.clip((np.asarray(u, float) - s[0]) / (s[1] - s[0]), 0, len(s) - 1.001); a = i.astype(int); f = (i - a)[..., None]; return [M[a] * (1 - f) + M[a + 1] * f for M in (C, side, up)]
def on(u, r, th): c, b, n = at(u); return c + b * (r * np.cos(th))[..., None] + n * (r * np.sin(th))[..., None]

# ---- the rubber: cells between cracks, tighter and looser toward the break ----
fine = .0085 if fast else .0019; U = np.concatenate([np.arange(-5.4, -1.5, .05), np.arange(-1.5, 1.5, fine), np.arange(1.5, 5.4, .05)]); U = U[(U > s[0] + .02) & (U < s[-1] - .02)]; NT = 150 if fast else 620; th = np.arange(NT) / NT * 2 * math.pi
cu, ct = p.cu, int(p.ct)                                             # size of a cell along the cord; cells around it
iu = lambda u: u / cu
def worley(u, a, seed, cu, ct):                               # nearest and second nearest cell on the unrolled cord
    q = np.random.default_rng(seed); nu = 400; J = q.random((nu, ct, 2)); x, y = u / cu + nu / 2, a / (2 * math.pi) * ct; gx, gy = np.floor(x).astype(int), np.floor(y).astype(int); f1 = np.full(x.shape, 9.0); f2 = np.full(x.shape, 9.0); who = np.zeros(x.shape, int)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            cx, cy = gx + dx, gy + dy; k = J[np.clip(cx, 0, nu - 1), cy % ct]; r = np.hypot((cx + .1 + .8 * k[..., 0] - x) * 1.0, (cy + .1 + .8 * k[..., 1] - y) * .86); w = np.clip(cx, 0, nu - 1) * ct + cy % ct
            near = r < f1; f2 = np.where(near, f1, np.minimum(f2, r)); who = np.where(near, w, who); f1 = np.minimum(f1, r)
    return f1, f2, who
UU, TT = np.meshgrid(U, th, indexing="ij"); wob = lambda a, b, c: .10 * np.sin(UU * a + 3 * np.sin(TT + b)) + .06 * np.sin(UU * a * 2.7 + TT * 2 + c)
f1, f2, who = worley(UU + cu * wob(23, .4, 1.1), TT + 2 * math.pi / ct * wob(19, 2.0, .3), 11, cu, ct); g1, g2, _ = worley(UU, TT, 23, cu * .45, ct * 3)
near = np.exp(-(np.abs(UU) / p.reach) ** 1.7); outer = .62 + .38 * np.cos(TT)      # the outside of the bend is stretched the most
q = np.random.default_rng(3); cells = 400 * ct; tilt, high, gone = q.normal(size=cells), q.random(cells), q.random(cells); uc = np.zeros(cells); cnt = np.zeros(cells); np.add.at(uc, who.ravel(), UU.ravel()); np.add.at(cnt, who.ravel(), 1); uc = uc / np.maximum(cnt, 1)
width = p.wide + .13 * near * outer; crack = 1 - sm((f2 - f1) / width) ** .8
if p.wall: crack = 1 - np.clip(((f2 - f1) - p.wide * (.25 + near * outer)) / p.wall, 0, 1)      # steep walls: brittle, not soft
hair = (1 - np.clip((g2 - g1) / .07, 0, 1) ** .6) * near ** 2 * p.hairs
Rr = R + .0025 * np.sin(UU * 5 + 1); Rr = Rr - p.deep * crack * near * (.4 + .6 * outer) - .006 * hair
Rr = Rr + near ** 3 * p.lift * p.slack * (high[who] - .35) + near ** 3 * .16 * p.slack * tilt[who] * (UU - uc[who]) * 1.0                       # loose pieces stand off
def soft(a, k=int(p.ease)):                               # a crack that crosses the mesh at an angle has no steps
    for _ in range(k): a = (a + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 3; a[1:-1] = (a[1:-1] + a[2:] + a[:-2]) / 3
    return a
Rr = soft(Rr)
bone = np.abs(uc[who]) < p.gap + .085 * (gone[who] - .5) * 2; flake = (gone[who] < .32 * near ** 1.5) & (np.abs(uc[who]) < .62); keepv = ~(bone | flake)
n, m = UU.shape; NN = n * m; V = np.concatenate([on(UU, Rr, TT).reshape(-1, 3), on(UU, np.minimum(R - .060 + .003 * np.sin(UU * 40 + TT * 3), Rr - .004), TT).reshape(-1, 3)])      # the skin, and the inside of the wall
I = (np.arange(n - 1)[:, None] * m + np.arange(m)).ravel(); K = (np.arange(n - 1)[:, None] * m + (np.arange(m) + 1) % m).ravel(); Q = np.stack([I, K, K + m, I + m], 1); F = Q[keepv.ravel()[Q].all(1)]
E = np.concatenate([F[:, [a, (a + 1) % 4]] for a in range(4)]); key = E[:, 0].astype(np.int64) * NN + E[:, 1]; rim = E[~np.isin(E[:, 1].astype(np.int64) * NN + E[:, 0], key)]      # edges with one face only: there the wall is torn
A = np.concatenate([F, F[:, ::-1] + NN, np.stack([rim[:, 1], rim[:, 0], rim[:, 0] + NN, rim[:, 1] + NN], 1)]); use = np.zeros(len(V), bool); use[A.ravel()] = True; idx = np.cumsum(use) - 1; me = bpy.data.meshes.new("rubber"); me.from_pydata(V[use].tolist(), [], idx[A].tolist()); two = lambda a: np.concatenate([a.ravel(), a.ravel()])[use].astype(np.float32)
for name, a in (("crack", crack * near), ("near", near), ("tone", high[who])): me.attributes.new(name, "FLOAT", "POINT").data.foreach_set("value", two(a))
def attr(h, name): return h.node("Attribute", {"attribute_name": name}, out=2)
h = T.Hand("old rubber", rough=.62, spec=p.spec); cr, nr, tn = attr(h, "crack"), attr(h, "near"), attr(h, "tone"); dust = h.range(h.noise(5.5, 7, .66, .5), .42, .72, 0, 1); skin = h.mix(tn, (.0032, .0031, .0040), (.0062, .0058, .0068)); chalk = h.mix(h.math("MULTIPLY", dust, h.range(nr, 0, 1, .16, .55)), skin, (.0125, .0116, .0132))
h.set(color=h.mix(cr, chalk, (.0040, .0036, .0040)), rough=h.range(h.noise(8, 5, .6), .3, .7, p.sat, p.sat + .2), normal=h.bump(h.noise(150, 4, .6, .1), .0011, .6)); rubber = h.m
h = T.Hand("fresh break", color=(.034, .030, .031), rough=.86, spec=.16); h.set(color=h.mix(h.noise(20, 5, .6), (.013, .0115, .0122), (.040, .034, .034)), normal=h.bump(h.noise(90, 5, .7), .005, .9)); raw = h.m
o = bpy.data.objects.new("rubber", me); bpy.context.collection.objects.link(o); me.materials.append(rubber); me.materials.append(raw); me.polygons.foreach_set("material_index", (np.arange(len(A)) >= len(F)).astype(np.int32)); T.dress(o, True, p.sharp)

# ---- the copper inside: a loose twist, some strands broken and sprung ----
curves = {}
def tube(pts, r, mat, res=3):
    if (mat.name, r) not in curves:
        c = bpy.data.curves.new(mat.name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; c.materials.append(mat); x = bpy.data.objects.new(mat.name, c); bpy.context.collection.objects.link(x); curves[(mat.name, r)] = c
    k = curves[(mat.name, r)].splines.new("POLY"); k.points.add(len(pts) - 1); k.points.foreach_set("co", np.concatenate([np.asarray(pts), np.ones((len(pts), 1))], 1).ravel()); k.use_smooth = True
cu_ = T.copper("strand", rough=.20, heat=.30); dull = T.copper("strand dull", rough=.34, heat=.75); cr_ = .0092; ring = [(0, 0)] + [(1, 6)] * 6 + [(2, 12)] * 12 + [(3, 18)] * 18; count = {}
for r_, n_ in ring:
    i = count.get(r_, 0); count[r_] = i + 1; a0 = 2 * math.pi * i / max(n_, 1); u = np.linspace(-1.05, 1.05, 420); out = np.exp(-(u / .34) ** 2); rr = r_ * cr_ * 2.06 * (1 + .75 * out * (.5 + g.random())) + .0; a = a0 + 4.2 * u + .35 * g.normal() * out; pts = on(u, rr, a)
    pts[:, :2] += (g.normal(size=2) * .012 * out[:, None]); pts[:, 2] += .012 * g.normal() * out; mat = cu_ if g.random() < .72 else dull
    if r_ >= 2 and g.random() < .40:                          # broken: both ends spring away and curl
        cut = int(np.clip(210 + 34 * g.normal(), 165, 255)); c0, b0, n0 = [v[0] for v in at(np.array([0.0]))]; go = b0 * (.5 + .9 * g.random()) + n0 * (.35 + .8 * g.random()) + np.array([g.normal() * .25, g.normal() * .25, 0]); go /= np.linalg.norm(go)
        for part in (pts[:cut], pts[cut:][::-1]):
            v = np.clip((np.arange(len(part)) - (len(part) - 62)) / 62, 0, 1); l = .10 + .30 * g.random() ** 1.4; e = part + go * (l * v ** 2.1)[:, None]; e[:, 2] += .03 * np.sin(v * 3.0); e[:, 2] = np.maximum(e[:, 2], cr_); tube(e, cr_, mat)
    else: tube(pts, cr_, mat)

# ---- what has come off: flakes of the wall, then crumbs ----
c0, b0, n0 = [v[0] for v in at(np.array([0.0]))]
def fall(k): a = g.normal() * .75 + math.atan2(b0[1], b0[0]); r = .22 + abs(g.normal()) * k; return c0[0] + r * math.cos(a) * 1.05, c0[1] + r * math.sin(a) * 1.25 - .10
for q_ in range(17):
    x, y = fall(.36); m_ = int(g.integers(5, 8)); a = np.sort(g.uniform(0, 2 * math.pi, m_)); rad = (.030 + .052 * g.random()) * (1 + .22 * g.normal(size=m_)); hgt = .030 + .022 * g.random(); poly = np.stack([rad * np.cos(a) * 1.25, rad * np.sin(a)], 1); top = poly * .90
    vs = [(*v, 0) for v in poly] + [(*v, hgt) for v in top]; fs = [tuple(range(m_ - 1, -1, -1)), tuple(range(m_, 2 * m_))] + [(i, (i + 1) % m_, m_ + (i + 1) % m_, m_ + i) for i in range(m_)]; f_ = T.mesh(vs, fs, rubber, name="flake"); f_.data.materials.append(raw)
    for pl in f_.data.polygons: pl.material_index = 0 if pl.index == 1 else 1
    b_ = f_.modifiers.new("b", "BEVEL"); b_.width = .004; b_.segments = 2; f_.location = (x, y, .002); f_.rotation_euler = (g.normal() * .10, g.normal() * .10, g.uniform(0, 6.2))
for q_ in range(70):
    x, y = fall(.50); r = .004 + .011 * g.random() ** 2; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, r * .6)); c_ = bpy.context.object; v = np.array([q.co for q in c_.data.vertices]) * (1 + .30 * g.normal(size=(len(c_.data.vertices), 1))) * np.array([1.4, .9, .7]); c_.data.vertices.foreach_set("co", v.ravel()); c_.rotation_euler = (0, 0, g.uniform(0, 6)); c_.data.materials.append(raw if g.random() < .85 else cu_)
foc = Vector((c0[0], c0[1], R + .06)); T.cam(j.kind, (c0[0] + p.tx, c0[1] + p.ty, R), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur); T.finish(j.path, st)
