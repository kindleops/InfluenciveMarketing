"""A mechanical movement alone in the dark, macro and low: finger bridges with striping and polished bevels, the train from center wheel to escapement, rubies, blued screws, one gold balance wheel in a peach glow.
run.sh scenes/still_solutions-movement.py [wide|tall] [sketch|proof|final] [key=value …]   units: the main plate is 2.6 in radius, its top is z = 0"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("solutions-movement", az=26, el=36, h=3.05, tx=-1.2, ty=-1.02, ax=.615, ay=.62, lens=85, blur=9, roll=-12, fx=-1.2, fy=-1.0, fz=.6, key=1, warm=1, back=1, panel=1.2, paz=180, pel=36, pw=1.9, ph=1.2, side=1, ga=62, gel=24, gk=1, fill=1, stripe=1, swing=24, sp=0, kaz=-100, kel=30)
if j.kind == "tall": vars(j.p).update(dict(h=4.9, ax=.36, ay=.71) | j.given)
p = j.p; j.spp = min(j.spp, 30); st = T.night(j.w, j.h, j.spp, size=3.0, at=(-1.0, -.4, .5), surface=False, key=.001, back=.001, warm=.001, boxes=0, fill=.7 * p.fill, crop=j.crop)
at = lambda x, y, z=0, a=0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, "Z"); tau = math.tau
# ---- outlines: a shape is a signed distance; its zero line becomes the edge of a solid
cap = lambda a, b, r0, r1=None: (lambda x, y: (lambda t: np.hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1])) - r0 - ((r1 if r1 is not None else r0) - r0) * t)(np.clip(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + 1e-9), 0, 1)))
disc = lambda c, r: (lambda x, y: np.hypot(x - c[0], y - c[1]) - r)
def smin(k, *f):
    def g(x, y):
        d = f[0](x, y)
        for q in f[1:]: e = q(x, y); w = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e * (1 - w) + d * w - k * w * (1 - w)
        return d
    return g
minus = lambda f, g, k=.04: (lambda x, y: -smin(k, lambda a, b: -f(a, b), g)(x, y))
def outline(f, box, step=.012, gap=.012):
    x0, y0, x1, y1 = box; xs, ys = np.arange(x0, x1, step), np.arange(y0, y1, step); D = f(*np.meshgrid(xs, ys)); D = np.where(D == 0, 1e-9, D); nx = {}; pt = {}
    def e(i, k, h):      # the crossing on a horizontal (h) or upright side
        q = (i, k, h)
        if q not in pt: a, b = D[k, i], (D[k, i + 1] if h else D[k + 1, i]); t = a / (a - b); pt[q] = (xs[i] + (t * step if h else 0), ys[k] + (0 if h else t * step))
        return q
    C = (D < 0); mix = C[:-1, :-1].astype(int) + C[:-1, 1:] + C[1:, :-1] + C[1:, 1:]
    for k, i in zip(*np.nonzero((mix > 0) & (mix < 4))):
        a, b, c, d = C[k, i], C[k, i + 1], C[k + 1, i + 1], C[k + 1, i]; s = [q for q, on in ((("b", a, b)), ("r", b, c), ("t", c, d), ("l", d, a)) for on in [None]] if False else []
        cr = [n for n, u, v in (("b", a, b), ("r", b, c), ("t", c, d), ("l", d, a)) if u != v]; en = {"b": lambda: e(i, k, True), "r": lambda: e(i + 1, k, False), "t": lambda: e(i, k + 1, True), "l": lambda: e(i, k, False)}
        out = [n for n, u, v in (("b", a, b), ("r", b, c), ("t", c, d), ("l", d, a)) if u and not v]; inn = [n for n in cr if n not in out]      # inside on the left hand
        for o, q in zip(out, inn if len(inn) == 1 else inn[::-1]): nx[en[o]()] = en[q]()
    loops = []
    while nx:
        s = next(iter(nx)); L = []; q = s
        while q in nx: L.append(pt[q]); q = nx.pop(q)
        loops.append(np.array(L))
    P = max(loops, key=len); d = np.r_[0, np.cumsum(np.hypot(*(np.roll(P, -1, 0) - P).T))]; n = int(d[-1] / gap); s = np.arange(n) * d[-1] / n; Q = np.vstack([P, P[:1]]); P = np.stack([np.interp(s, d, Q[:, 0]), np.interp(s, d, Q[:, 1])], 1)
    for _ in range(3): P = (P + (np.roll(P, 1, 0) + np.roll(P, -1, 0)) * .5) / 2
    if (P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]).sum() < 0: P = P[::-1]
    return P
def normals(P): t = np.roll(P, -1, 0) - np.roll(P, 1, 0); t /= np.hypot(*t.T)[:, None]; return np.stack([t[:, 1], -t[:, 0]], 1)
def solid(P, levels, mat, name, inner=None, sharp=32):
    """The outline P drawn up through (height, inset); inner: levels of a round opening, [(height, radius)], for a ring."""
    n = len(P); N = normals(P); V = [np.c_[P - N * q, np.full(n, z)] for z, q in levels]
    if inner: a = np.arctan2(P[:, 1], P[:, 0]); V += [np.c_[np.cos(a) * r, np.sin(a) * r, np.full(n, z)] for z, r in inner]
    m = len(V); V = np.concatenate(V); i = np.arange(n); k = (i + 1) % n; F = []
    for a in range(m - (0 if inner else 1)): b = (a + 1) % m; F += np.stack([a * n + i, a * n + k, b * n + k, b * n + i], 1).tolist()
    if not inner: F += [list(range(n))[::-1], list(range((m - 1) * n, m * n))]
    return T.mesh(V, F, mat, name, sharp=sharp)
def teeth(N, R, h, kind="train", ph=0):
    S1 = {"train": [(-.5, -h), (-.30, -h), (-.245, -h * .82), (-.225, -h * .32), (-.15, -h * .10), (0, 0), (.15, -h * .10), (.225, -h * .32), (.245, -h * .82), (.30, -h)], "leaf": [(-.5, -h), (-.27, -h), (-.17, -h * .7), (-.15, -h * .25), (-.08, -h * .04), (0, 0), (.08, -h * .04), (.15, -h * .25), (.17, -h * .7), (.27, -h)],
          "club": [(-.5, -h), (-.36, -h), (-.10, -h * .55), (.16, -h * .20), (.20, -h * .10), (.36, 0), (.40, -h * .16), (.30, -h * .45), (.27, -h * .75), (.33, -h * .95)], "ratchet": [(-.5, -h), (-.40, -h), (-.2, -h * .7), (0, -h * .42), (.2, -h * .14), (.30, 0), (.34, -h * .02), (.38, -h * .5), (.42, -h * .95), (.46, -h)]}[kind]
    a = np.array([(k + t + ph) / N * tau for k in range(N) for t, _ in S1]); r = np.array([R + d for _ in range(N) for _, d in S1]); return np.stack([np.cos(a) * r, np.sin(a) * r], 1)
# ---- finishes
def striped():
    """Geneva stripes: shallow waves next to each other, each drawn with a turning wooden peg, so that light walks over them."""
    h = T.Hand("striped nickel silver", metal=1.0); co = h.at(turn=p.swing); x = h.node("SeparateXYZ", Vector=co); y = h.node("SeparateXYZ", out=1, Vector=co); W = .215
    f = h.math("SUBTRACT", h.math("FRACT", h.math("DIVIDE", h.math("ADD", x, 20.03), W)), .5); hh = h.math("MULTIPLY", h.math("MULTIPLY", f, f), 4.0)      # 0 in the middle, 1 at the seam
    arc = h.math("ADD", y, h.math("MULTIPLY", h.math("MULTIPLY", f, f), .30)); fine = h.noise(1.0, 3, .65, 0, h.node("CombineXYZ", X=h.math("MULTIPLY", x, 2.0), Y=h.math("MULTIPLY", arc, 190), Z=0.0)); b = h.n.new("ShaderNodeBump"); h.put(b.inputs["Height"], hh); b.inputs["Distance"].default_value = .0068 * p.stripe; b.inputs["Strength"].default_value = 1.0
    tan = h.node("CombineXYZ", X=math.cos(math.radians(-p.swing)), Y=math.sin(math.radians(-p.swing)), Z=0.0)
    return h.set(color=h.mix(h.range(fine, .3, .7, 0, 1), (.50, .495, .52), (.66, .65, .67)), rough=h.range(fine, .25, .75, .17, .31), aniso=.55, tangent=tan, normal=h.bump(fine, .0010, .5, b.outputs[0])).m
def perlage():
    """The main plate: rows of small overlapping circles, each ground with a turning peg; its scratches run around, so every circle shows two bright wedges."""
    PPU, R = 420, 2.75; n = int(2 * R * PPU); A = np.zeros((n, n, 4), np.float32); A[..., 3] = 1; d, r = .165, .125; k = int(r * PPU) + 1; yy, xx = np.mgrid[-k:k + 1, -k:k + 1] / PPU; rr = np.hypot(xx, yy); on = rr < r; a = np.arctan2(yy, xx)
    rows = int(2 * R / (d * .86)) + 1
    for q in range(rows):
        for c in range(int(2 * R / d) + 1):
            cx, cy = int((c + (q % 2) * .5) * d * PPU), int(q * d * .86 * PPU)
            if cx - k < 0 or cy - k < 0 or cx + k >= n or cy + k >= n: continue
            s = A[cy - k:cy + k + 1, cx - k:cx + k + 1]; s[on] = np.stack([.5 - .5 * np.sin(a), .5 + .5 * np.cos(a), np.clip(rr / r, 0, 1), np.ones_like(a)], -1)[on]
    img = bpy.data.images.new("perlage", n, n, float_buffer=True, is_data=True, alpha=False); img.pixels.foreach_set(A.ravel()); img.update()
    h = T.Hand("perlage", metal=1.0); t = h.n.new("ShaderNodeTexImage"); t.image = img; t.interpolation = "Linear"; h.l.new(h.node("Mapping", Vector=h.at(), Location=(.5, .5, 0), Scale=(1 / (2 * R), 1 / (2 * R), 1)), t.inputs[0]); tn = h.node("VectorMath", {"operation": "MULTIPLY_ADD"}, i_0=t.outputs[0], i_1=(2, 2, 0), i_2=(-1, -1, 0)); sep = h.node("SeparateXYZ", out=2, Vector=t.outputs[0])
    edge = h.range(sep, .86, 1.0, 0, 1); return h.set(color=h.mix(edge, (.44, .44, .47), (.32, .32, .35)), rough=h.math("ADD", .23, h.math("MULTIPLY", edge, .12)), aniso=.86, tangent=tn).m
stripes, pearl = striped(), perlage(); bev = T.polished("anglage", color=(.72, .72, .76), rough=.09); flank = T.brushed_steel("flank", grain="blasted", rough=.30, color=(.46, .46, .50))
wheelm = T.brushed_steel("train wheel", grain="turned", color=(.70, .655, .60), rough=.22, aniso=.8, pitch=1.5); arb = T.polished("arbor", color=(.62, .63, .68), rough=.07); dark = T.brushed_steel("sunray", grain="turned", color=(.50, .50, .55), rough=.20, aniso=.85, pitch=2)
gold = T.brass("balance gold", rough=.10); gold2 = T.brass("chaton", rough=.09)
bl = T.Hand("blued steel", metal=1.0); bl.set(color=bl.mix(bl.smudge(3), (.018, .050, .36), (.030, .070, .44)), rough=.10); blue = bl.m; hs = T.Hand("blued spring", metal=1.0, color=(.10, .14, .38), rough=.20).m
ruby = T.Hand("ruby", color=(.80, .012, .07), rough=.03, ior=1.77, glass=.55, coat=1.0, coat_rough=.02, spec=.7, emit=(.60, .008, .045), emit_k=.055).m
black = T.Hand("deep", color=(.004, .004, .006), rough=.6, spec=.1).m
def finishbridge(o, top):
    T.paint(o, bev, lambda c, n: (n[:, 2] > .2) & (n[:, 2] < .97)); T.paint(o, top, lambda c, n: n[:, 2] >= .97); return o
# ---- main plate, with a well for the balance
B, E = Vector((-1.20, -1.02)), Vector((-1.47, .27)); ang = lambda a: Vector((math.cos(math.radians(a)), math.sin(math.radians(a))))
Fr = E + ang(43) * .80; Th = Fr + ang(-14) * .84; Ce = Th + ang(-49) * .99; Ba = Ce + ang(31) * 1.34
a = np.arange(720) / 720 * tau; ring = lambda r: np.stack([np.cos(a) * r, np.sin(a) * r], 1)
plate = solid(ring(2.6), [(-.42, .10), (-.40, .08), (-.24, .08), (-.24, .012), (-.228, 0), (-.03, 0), (0, .03)], flank, "main plate"); T.paint(plate, bev, lambda c, n: (n[:, 2] > .3) & (n[:, 2] < .97)); T.paint(plate, pearl, lambda c, n: n[:, 2] >= .97)
pk = T.brushed_steel("well", grain="turned", color=(.40, .40, .44), rough=.24)
def sink(o, c, z, r, depth, mat=bev, ch=.018):
    t = T.lathe([(0, z - depth), (r, z - depth), (r, z - ch), (r + ch * 1.6, z + ch * .6), (r + ch * 1.6, z + .05), (0, z + .05)], mat, bevel=0, seg=128); t.matrix_world = at(*c); T.cut(o, t)
sink(plate, B, 0, .99, .12, pk, .022); sink(plate, Ce, 0, .30, .05, bev); sink(plate, Fr, 0, .24, .05, bev)
# ---- jewels and screws
def jewel(c, z, r=.082, chaton=True):
    o = T.lathe([(.014, -.05), (r, -.05), (r, .004, .010), (r * .78, .012, .02), (r * .38, .004, .015), (.016, -.018)], ruby, bevel=0, seg=96, closed=True, name="ruby"); o.matrix_world = at(*c, z)
    if chaton: g = T.lathe([(r - .002, -.05), (r + .038, -.05), (r + .038, .006, .008), (r - .002, .010, .008)], gold2, bevel=0, seg=128, closed=True, name="chaton"); g.matrix_world = at(*c, z)
    q = T.lathe([(0, -.08), (.0145, -.08), (.0145, .0), (0, .006, .01)], arb, bevel=0, seg=32); q.matrix_world = at(*c, z)
rn = np.random.default_rng(4)
def bluescrew(o, c, z, r=.115, turn=None):
    sink(o, c, z, r + .014, .030); s = T.screw(r, blue, "slot", turn=float(rn.uniform(0, 180)) if turn is None else turn, dome=.10, loc=(c[0], c[1], z - .022)); return s
# ---- the train
def wheel(c, z, R, N, h, spokes=5, th=.055, rim=.10, mat=wheelm, kind="train", ph=0, hub=.15, sw=.034, turn=0):
    P = teeth(N, R, h, kind, ph); r = R - h - rim; t = th / 2; o = solid(P, [(-t, .006), (-t + .006, 0), (t - .006, 0), (t, .006)], mat, "rim", inner=[(t, r + .010), (t - .010, r), (-t + .010, r), (-t, r + .010)], sharp=28); o.matrix_world = at(*c, z); T.paint(o, bev, lambda m, n: (np.abs(n[:, 2]) > .3) & (np.abs(n[:, 2]) < .95))
    f = smin(.085, disc((0, 0), hub), *[cap((0, 0), tuple(ang(turn + 360 / spokes * i) * (r + rim * .35)), sw * 1.35, sw) for i in range(spokes)]); s = r + rim; L = outline(f, (-s, -s, s, s), .008, .010); t *= .86
    k = solid(L, [(-t, .008), (-t + .008, 0), (t - .010, 0), (t, .010)], mat, "spokes"); k.matrix_world = at(*c, z); T.paint(k, bev, lambda m, n: (np.abs(n[:, 2]) > .3) & (np.abs(n[:, 2]) < .95)); return o
def pinion(c, z0, z1, R=.12, N=10, ph=0):
    o = solid(teeth(N, R, R * .36, "leaf", ph), [(z0, .006), (z0 + .006, 0), (z1 - .006, 0), (z1, .006)], arb, "pinion"); o.matrix_world = at(*c)
def arbor(c, z0, z1, r=.05): o = T.lathe([(0, z0), (r * .3, z0), (r * .3, z0 + .06), (r, z0 + .07), (r, z1 - .07), (r * .3, z1 - .06), (r * .3, z1), (0, z1)], arb, bevel=.004, seg=64, name="arbor"); o.matrix_world = at(*c)
LEV = .56; TH = .20; TOP = LEV + TH
wheel(Ce, .23, .86, 80, .066, turn=12); wheel(Th, .40, .735, 72, .060, turn=30); wheel(Fr, .23, .715, 70, .060, turn=5); wheel(Ba, .26, 1.16, 90, .078, spokes=6, rim=.3)
for c, z0, z1, r in ((Th, .14, .33, .135), (Fr, .31, .50, .125), (E, .13, .33, .105), (Ce, .33, .52, .17)): pinion(c, z0, z1, r)
for c in (Ce, Th, Fr, E): arbor(c, .0, TOP - .03)
wheel(E, .41, .40, 15, .115, spokes=4, th=.040, rim=.045, mat=arb, kind="club", hub=.10, sw=.022, turn=20)
# pallet fork, between the escape wheel and the balance
d = (B - E).normalized(); nrm = Vector((-d.y, d.x)); PV = E + d * .56
fork = smin(.05, cap(tuple(PV), tuple(PV + d * .34), .036, .026), cap(tuple(PV), tuple(PV - d * .10 + nrm * .27), .034, .030), cap(tuple(PV), tuple(PV - d * .10 - nrm * .27), .034, .030)); L = outline(fork, (-2.2, -1.2, -.7, .8), .006, .008); T.paint(solid(L, [(.37, .006), (.376, 0), (.424, 0), (.434, .010)], arb, "fork"), bev, lambda c, n: n[:, 2] > .3); arbor(PV, .0, .60, .035)
for s in (1, -1): q = S.rounded_slab(.045, .15, .050, r=.006, bevel=.004, mat=ruby); q.matrix_world = Matrix.Translation((*(PV - d * .17 + nrm * .27 * s), .41)) @ Matrix.Rotation(math.atan2(d.y, d.x) + math.pi / 2 + .25 * s, 4, "Z")
# ---- finger bridges
def finger(piv, foot, r0=.165, r1=.30, neck=.10, z=LEV, th=TH, extra=(), k=.16, name="finger", screws=None, jr=.082):
    f = smin(k, disc(tuple(piv), r0), cap(tuple(piv), tuple(foot), neck, neck * 1.35), disc(tuple(foot), r1), *extra); f2 = minus(f, lambda x, y: 2.52 - np.hypot(x, y), .03); s = r1 + .5; c = [piv, foot]; bx = (min(q[0] for q in c) - s, min(q[1] for q in c) - s, max(q[0] for q in c) + s, max(q[1] for q in c) + s)
    o = finishbridge(solid(outline(f2, bx, .010, .012), [(z, .0), (z + th - .034, 0), (z + th, .034)], flank, name), stripes); t = z + th
    pl = solid(outline(minus(disc(tuple(foot), r1 - .02), lambda x, y: 2.50 - np.hypot(x, y), .03), bx, .012, .015), [(-.02, 0), (z + .01, 0)], flank, "foot")
    sink(o, piv, t, jr + .042, .055, bev, .020); jewel(piv, t - .030, jr)
    for q in (screws or [foot]): bluescrew(o, q, t)
    return o
rim = lambda a, r=2.2: ang(a) * r
finger(E, rim(158), r1=.27); finger(Fr, rim(121, 2.17), r1=.30); finger(Th, rim(88, 2.12), r1=.32)
# the large bridge over the barrel
f = smin(.22, disc(tuple(Ba + Vector((.12, .22))), 1.14), cap(tuple(Ba), tuple(Ce), .34, .17), disc(tuple(Ce), .20), disc((1.05, -1.42), .74), disc((1.55, -.80), .70)); f = minus(minus(f, disc(tuple(B), 1.10), .03), lambda x, y: 2.52 - np.hypot(x, y), .03); big = finishbridge(solid(outline(f, (-1, -3, 3.2, 3), .012, .014), [(LEV, 0), (TOP - .036, 0), (TOP, .036)], flank, "barrel bridge"), stripes)
sink(big, Ce, TOP, .142, .055, bev, .022); jewel(Ce, TOP - .030, .098)
for q in (Ba + Vector((-.62, .80)), Ba + Vector((.15, -.72)), Ba + Vector((-.55, .10)), Vector((.72, -1.98)), Vector((1.75, -1.42))): bluescrew(big, q, TOP, .12)
rt = solid(teeth(48, .56, .055, "ratchet"), [(.0, .006), (.006, 0), (.064, 0), (.074, .010)], dark, "ratchet wheel"); rt.matrix_world = at(*Ba, TOP + .006); T.screw(.21, blue, "slot", turn=35, dome=.12, loc=(*Ba, TOP + .076))
# ---- the balance: a gold ring with timing screws, two arms, the hairspring, and its cock
ZB = .53; R = .80; bal = []
g = T.lathe([(R - .105, -.055), (R, -.055), (R, .055), (R - .105, .055)], gold, bevel=.012, seg=256, closed=True, name="balance"); g.matrix_world = at(*B, ZB); bal.append(g)
f = smin(.08, disc((0, 0), .13), *[cap((0, 0), tuple(ang(22 + 120 * i) * (R - .06)), .046, .036) for i in range(3)]); g = solid(outline(f, (-.8, -.8, .8, .8), .008, .010), [(-.026, .008), (-.018, 0), (.016, 0), (.028, .012)], gold, "arms"); g.matrix_world = at(*B, ZB); bal.append(g)
sc = T.lathe([(0, 0), (.026, 0), (.026, .030), (.043, .030), (.043, .068), (0, .068)], gold, bevel=.007, seg=48, name="timing screw"); slot = S.rounded_slab(.011, .12, .03, r=.002, bevel=0, mat=black); T.shift(slot, 0, 0, .068); T.cut(sc, slot)
for i in range(24):
    if i % 8 == 4: continue
    o = sc if i == 0 else sc.copy(); bpy.context.collection.objects.link(o) if i else None; b = i / 24 * tau + math.radians(22); o.matrix_world = at(*B, ZB) @ Matrix.Rotation(b, 4, "Z") @ Matrix.Translation((R - .004, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Rotation(float(rn.uniform(0, 3)), 4, "Z"); bal.append(o)
arbor(B, -.1, .95, .045); rl = T.lathe([(0, .37), (.12, .37), (.12, .41), (0, .41)], arb, bevel=.006, seg=96); rl.matrix_world = at(*B)
n = 1500; u = np.linspace(0, 1, n); ha = u * 9.25 * tau; hr = .085 + u * .40; wd = .0045; V = []
for z, s in ((.625, -1), (.625, 1), (.668, 1), (.668, -1)): V.append(np.c_[(hr + s * wd) * np.cos(ha), (hr + s * wd) * np.sin(ha), np.full(n, z)])
V = np.concatenate(V); i = np.arange(n - 1); F = [q for a in range(4) for q in np.stack([a * n + i, ((a + 1) % 4) * n + i, ((a + 1) % 4) * n + i + 1, a * n + i + 1], 1).tolist()] + [[0, n, 2 * n, 3 * n], [4 * n - 1, 3 * n - 1, 2 * n - 1, n - 1]]; sp = T.mesh(V, F, hs, "hairspring", sharp=40); sp.matrix_world = at(*B)
cl = T.lathe([(.045, .612), (.088, .612), (.088, .690), (.045, .690)], gold2, bevel=.005, seg=64, closed=True); cl.matrix_world = at(*B); bal.append(cl)
TC = .962; ft = Vector((-2.17, -.27)); cock = finger(B, ft, r0=.20, r1=.30, neck=.115, z=.77, th=.19, k=.20, name="cock", jr=.090)
reg = T.lathe([(.185, 0), (.235, 0), (.235, .035), (.185, .035)], arb, bevel=.006, seg=128, closed=True); reg.matrix_world = at(*B, TC)      # the regulator lies around the jewel
rg = solid(outline(cap(tuple(ang(-62) * .22), tuple(ang(-62) * .50), .030, .013), (-.1, -.7, .5, .1), .004, .006), [(.004, 0), (.022, 0), (.030, .008)], arb, "index"); rg.matrix_world = at(*B, TC)
# ---- light: a lavender window mirrored in the bridges, a raking key, and the peach lamp that only the balance sees
T.lamp(st, "key", p.kaz, p.kel, 2.2, 1.5, 1.2, T.LAVENDER, 1.1 * p.key, fall=.6, mirror=False); T.box(st, "panel", p.az + p.paz, p.pel, 2.4, p.pw, p.ph, T.LAVENDER, 1.5 * p.panel, hard="left", falloff=.55, at=(-.2, -.7, .5))
T.box(st, "slit", p.az - 78, 14, 2.2, .35, 1.6, T.LAVENDER, 3.0 * p.side, hard="right", falloff=.7); T.lamp(st, "back", 150, 12, 2.2, 1.6, .4, T.INDIGO, .8 * p.back)
T.lamp(st, "warm", p.az + p.ga, p.gel, 1.5, .8, .7, (255, 160, 118), 2.6 * p.warm, at=(*B, ZB), fall=.5); T.lamp(st, "ember", p.az + 172, 32, 1.6, .7, .5, (255, 165, 125), .09 * p.gk, at=(*B, ZB), fall=.6)
col = bpy.data.collections.new("balance only"); [col.objects.link(o) for o in bal]
for l in (st.warm, st.ember): l.light_linking.receiver_collection = col
if p.sp: T.lamp(st, "spill", p.az + 30, 40, .5, .3, .3, (255, 160, 118), .16 * p.sp, at=(*B, .1), fall=.2, mirror=False)
T.cam(j.kind, (p.tx, p.ty, .6), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(p.fx, p.fy, p.fz), blur=p.blur, roll=p.roll)
print("balance", T.where((*B, ZB)), "escape", T.where((*E, .5)), "fourth", T.where((*Fr, TOP)), "third", T.where((*Th, TOP)), "center", T.where((*Ce, TOP)), "barrel", T.where((*Ba, TOP)), "leftmost", min(T.where((2.6 * math.cos(t), 2.6 * math.sin(t), z)) for t in np.linspace(0, tau, 90) for z in (0, -.3)))
T.finish(j.path, st)
