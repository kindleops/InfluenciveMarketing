"""A wristwatch with its dial taken off: the movement open in its steel case, a gold balance, and the new white dial beside it.
run.sh scenes/still_solution-website-redesign.py [wide|tall] [sketch|proof|final] [key=value …]   units: the movement is 2.40 in radius; its main plate's top is z = 0, the table z = -.80"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("solution-website-redesign", az=0, el=44, h=6.1, tx=0, ty=0, tz=.6, ax=.70, ay=.45, lens=85, blur=2.8, roll=0, yaw=4, fx=-.2, fy=-.9, fz=.6, key=.8, pool=.8, back=1, warm=.2, boxes=1, panel=1, paz=180, pel=44, da=-44, dt=50, dd=5.4, dr=34, stripe=1, swing=24, ga=40, gel=26, gk=1, slit=1, fa_=-20, fe=42, fk=1, fr=1, fd=.46)
if j.kind == "tall": vars(j.p).update(dict(h=8.8, ax=.515, ay=.525, da=-46, dr=30) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=6.5, at=(0, 0, 1.1), key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop); old = set(bpy.data.objects)
exec(open(T.ROOT + "scenes/still_solution-website-redesign_kit.txt").read())
B, E, Fr, Th, Ce = Vector((-.98, -.98)), Vector((.52, -1.42)), Vector((1.32, -.62)), Vector((1.02, .50)), Vector((0, 0)); ang = lambda a: Vector((math.cos(math.radians(a)), math.sin(math.radians(a)))); rim = lambda a, r=2.2: ang(a) * r
Ba, Cw = Vector((-.42, 1.22)), Vector((.80, 1.12)); LEV, TH = .42, .20; TOP = LEV + TH
# ---- the case
steel = T.polished("case steel", rough=.075, color=(.66, .67, .71)); satin = T.brushed_steel("case satin", grain="blasted", rough=.26, lines=.6, color=(.58, .58, .62)); lugm = T.brushed_steel("lug", grain="blasted", rough=.26, lines=.6, color=(.58, .58, .62))
RI, RO = 2.45, 3.00; case = T.lathe([(RI, -.55), (2.55, -.72, .05), (2.72, -.72, .08), (RO, -.46, .10), (RO, .42, .03), (RO - .03, .46, .02), (RO - .06, .50, .02), (RO - .10, .60, .05), (2.66, 1.02, .06), (2.58, 1.02, .03), (2.50, .90, .02), (RI, .86, .02)], steel, bevel=.006, seg=360, closed=True, name="case")
T.paint(case, satin, lambda c, n: (np.abs(n[:, 2]) < .1) & (np.hypot(c[:, 0], c[:, 1]) > RO - .02))
bot = T.lathe([(0, -.70), (2.6, -.70), (2.6, -.42), (0, -.42)], satin, bevel=0, seg=128)
# lugs: a side view (y, z), drawn out in x
def lug(sx, sy):
    f = smin(.10, cap((2.35, .10), (3.25, -.12), .34, .26), cap((3.25, -.12), (3.62, -.50), .26, .16)); L = outline(f, (1.8, -1.2, 4.2, .9), .012, .02); W = .24; o = solid(L, [(-W, .045), (-W + .045, 0), (W - .045, 0), (W, .045)], lugm, "lug")
    T.paint(o, steel, lambda c, n: (np.abs(n[:, 2]) > .3) & (np.abs(n[:, 2]) < .95)); o.matrix_world = Matrix(((0, 0, sx, sx * 1.74), (sy, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))) if sx * sy < 0 else Matrix(((0, 0, sx, sx * 1.74), (sy, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))); return o
for sx in (1, -1):
    for sy in (1, -1): lug(sx, sy)
# the crown, at three
cr = solid(teeth(36, .46, .035, "train"), [(0, .05), (.04, .0), (.34, 0), (.40, .06)], steel, "crown"); cr.matrix_world = Matrix.Translation((RO + .06, 0, .02)) @ Matrix.Rotation(math.pi / 2, 4, "Y"); cs = T.lathe([(0, -.2), (.25, -.2), (.25, .1), (0, .1)], steel, bevel=.01, seg=96); cs.matrix_world = Matrix.Translation((RO, 0, .02)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
# ---- the strap: black calf, padded, pale stitches
hide = T.leather("strap", color=(.0075, .007, .010), scale=2.2, rough=.78); hb = next(n for n in hide.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); hb.inputs["Coat Weight"].default_value = .0; hb.inputs["Specular IOR Level"].default_value = .10; thread = T.Hand("thread", color=(.34, .33, .42), rough=.7, spec=.2).m
def strap(sy, end=12.0):
    ys = np.linspace(3.30, end, 160); base = np.interp(ys, [3.3, 3.9, 4.8, 6.0, 9.0], [-.42, -.62, -.77, -.80, -.80]); k = np.ones(9) / 9; base = np.convolve(np.pad(base, 4, "edge"), k, "valid"); W = np.interp(ys, [3.3, 9], [1.47, 1.30]); tk = np.interp(ys, [3.3, 3.5, 4.4, 6.2, 9], [.46, .56, .52, .30, .24])
    u = np.linspace(-1, 1, 61); prof = np.clip((1 - np.abs(u)) / .16, 0, 1); prof = .34 + .66 * (1 - (1 - prof) ** 2.4); dip = .10 * np.exp(-((np.abs(u) - .86) / .022) ** 2); V = []
    for y, b, w, t in zip(ys, base, W, tk): V += [(x * w, y, b + t * (q - dq)) for x, q, dq in zip(u, prof, dip)] + [(w * 1.0, y, b), (-w * 1.0, y, b)]
    n = 63; F = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(ys) - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple(range((len(ys) - 1) * n, len(ys) * n))]; o = T.mesh([(x, y, z) for x, y, z in V], F, hide, "strap", sharp=50); R = Matrix.Rotation(0 if sy > 0 else math.pi, 4, "Z"); o.matrix_world = R; rn = np.random.default_rng(3); st_ = []
    for s in (-1, 1):
        y = 3.5
        while y < min(end, 7.5):
            z = np.interp(y, ys, base) + np.interp(y, ys, tk) * .91; w = np.interp(y, ys, W) * .86 * s; z2 = np.interp(y + .17, ys, base) + np.interp(y + .17, ys, tk) * .91; e = rn.uniform(-.006, .006); q = T.tube([(w + e, y, z - .03), (w + e, y + .02, z + .012), (w - e, y + .15, z2 + .012), (w - e, y + .17, z2 - .03)], .017, thread, res=3); q.matrix_world = R; y += .225
for s in (1, -1): strap(s)
bar = T.lathe([(0, -1.6), (.10, -1.6), (.10, 1.6), (0, 1.6)], steel, bevel=0, seg=48)
for s in (1, -1): b = bar if s > 0 else bar.copy(); (None if s > 0 else bpy.context.collection.objects.link(b)); b.matrix_world = Matrix.Translation((0, 3.30 * s, -.18)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
# ---- main plate
a = np.arange(720) / 720 * tau; ring = lambda r: np.stack([np.cos(a) * r, np.sin(a) * r], 1)
plate = solid(ring(2.44), [(-.42, 0), (-.03, 0), (0, .03)], flank, "main plate"); T.paint(plate, bev, lambda c, n: (n[:, 2] > .3) & (n[:, 2] < .97)); T.paint(plate, pearl, lambda c, n: n[:, 2] >= .97)
pk = T.brushed_steel("well", grain="turned", color=(.30, .30, .35), rough=.24)
def sink(o, c, z, r, depth, mat=bev, ch=.018):
    t = T.lathe([(0, z - depth), (r, z - depth), (r, z - ch), (r + ch * 1.6, z + ch * .6), (r + ch * 1.6, z + .05), (0, z + .05)], mat, bevel=0, seg=128); t.matrix_world = at(*c); T.cut(o, t)
sink(plate, B, 0, .99, .12, pk, .022)
def jewel(c, z, r=.082, chaton=True):
    o = T.lathe([(.014, -.05), (r, -.05), (r, .004, .010), (r * .78, .012, .02), (r * .38, .004, .015), (.016, -.018)], ruby, bevel=0, seg=96, closed=True, name="ruby"); o.matrix_world = at(*c, z)
    if chaton: g = T.lathe([(r - .002, -.05), (r + .045, -.05), (r + .045, .006, .008), (r - .002, .010, .008)], gold2, bevel=0, seg=128, closed=True, name="chaton"); g.matrix_world = at(*c, z)
    q = T.lathe([(0, -.08), (.0145, -.08), (.0145, .0), (0, .006, .01)], arb, bevel=0, seg=32); q.matrix_world = at(*c, z)
rn = np.random.default_rng(4)
def bluescrew(o, c, z, r=.11, turn=None):
    sink(o, c, z, r + .014, .030); return T.screw(r, blue, "slot", turn=float(rn.uniform(0, 180)) if turn is None else turn, dome=.10, loc=(c[0], c[1], z - .022))
def wheel(c, z, R, N, h, spokes=5, th=.055, rim=.10, mat=wheelm, kind="train", ph=0, hub=.15, sw=.034, turn=0):
    P = teeth(N, R, h, kind, ph); r = R - h - rim; t = th / 2; o = solid(P, [(-t, .006), (-t + .006, 0), (t - .006, 0), (t, .006)], mat, "rim", inner=[(t, r + .010), (t - .010, r), (-t + .010, r), (-t, r + .010)], sharp=28); o.matrix_world = at(*c, z); T.paint(o, bev, lambda m, n: (np.abs(n[:, 2]) > .3) & (np.abs(n[:, 2]) < .95))
    f = smin(.085, disc((0, 0), hub), *[cap((0, 0), tuple(ang(turn + 360 / spokes * i) * (r + rim * .35)), sw * 1.35, sw) for i in range(spokes)]); s = r + rim; L = outline(f, (-s, -s, s, s), .008, .010); t *= .86
    k = solid(L, [(-t, .008), (-t + .008, 0), (t - .010, 0), (t, .010)], mat, "spokes"); k.matrix_world = at(*c, z); T.paint(k, bev, lambda m, n: (np.abs(n[:, 2]) > .3) & (np.abs(n[:, 2]) < .95)); return o
def arbor(c, z0, z1, r=.05): o = T.lathe([(0, z0), (r * .3, z0), (r * .3, z0 + .06), (r, z0 + .07), (r, z1 - .07), (r * .3, z1 - .06), (r * .3, z1), (0, z1)], arb, bevel=.004, seg=64, name="arbor"); o.matrix_world = at(*c)
wheel(Fr, .20, .74, 70, .060, turn=5); wheel(Th, .30, .80, 80, .062, turn=20); wheel(E, .30, .40, 15, .115, spokes=4, th=.040, rim=.045, mat=arb, kind="club", hub=.10, sw=.022, turn=20)
for c in (Fr, E, Th): arbor(c, 0, TOP - .03)
d = (B - E).normalized(); nrm = Vector((-d.y, d.x)); PV = E + d * .54; L = outline(smin(.05, cap(tuple(PV), tuple(PV + d * .30), .036, .026), cap(tuple(PV), tuple(PV - d * .10 + nrm * .26), .034, .030), cap(tuple(PV), tuple(PV - d * .10 - nrm * .26), .034, .030)), (-1.2, -2.2, 1.0, -.6), .006, .008); solid(L, [(.27, .006), (.276, 0), (.324, 0), (.334, .010)], arb, "fork"); arbor(PV, 0, .50, .035)
def finishbridge(o, top):
    T.paint(o, bev, lambda c, n: (n[:, 2] > .2) & (n[:, 2] < .97)); T.paint(o, top, lambda c, n: n[:, 2] >= .97); return o
inside = lambda x, y: 2.39 - np.hypot(x, y)
def finger(piv, foot, r0=.165, r1=.30, neck=.10, z=LEV, th=TH, k=.16, name="finger", jr=.082):
    f = minus(smin(k, disc(tuple(piv), r0), cap(tuple(piv), tuple(foot), neck, neck * 1.35), disc(tuple(foot), r1)), inside, .03); s = r1 + .5; c = [piv, foot]; bx = (min(q[0] for q in c) - s, min(q[1] for q in c) - s, max(q[0] for q in c) + s, max(q[1] for q in c) + s)
    o = finishbridge(solid(outline(f, bx, .010, .012), [(z, .0), (z + th - .034, 0), (z + th, .034)], flank, name), stripes); t = z + th
    solid(outline(minus(disc(tuple(foot), r1 - .02), lambda x, y: 2.38 - np.hypot(x, y), .03), bx, .012, .015), [(-.02, 0), (z + .01, 0)], flank, "foot"); sink(o, piv, t, jr + .049, .055, bev, .020); jewel(piv, t - .030, jr); bluescrew(o, foot, t); return o
finger(E, rim(-68, 2.02), r1=.27); finger(Fr, rim(-24, 2.02), r1=.27)
# ---- the three-quarter plate: one broad striped bridge with a drawn-in edge
f = smin(.25, lambda x, y: np.maximum(np.hypot(x, y) - 2.39, -(y - .02 - .22 * np.sin(x * 1.5 + .5)) * .9), disc((0, 0), .34), disc((1.75, .30), .50)); f = minus(minus(f, disc(tuple(B), 1.06), .05), inside, .03)
big = finishbridge(solid(outline(f, (-2.6, -1.2, 2.6, 2.6), .012, .014), [(0, .02), (.02, .0), (TOP - .036, 0), (TOP, .036)], flank, "three-quarter plate"), stripes)
for c, r in ((Ce, .105), (Th, .088)): sink(big, c, TOP, r + .049, .055, bev, .022); jewel(c, TOP - .030, r)
sink(big, Ba, TOP, .70, .06, pk, .020); sink(big, Cw, TOP, .47, .06, pk, .020)
for q in (rim(168, 2.12), rim(18, 2.10), Vector((-1.45, .62))): bluescrew(big, q, TOP)
black = T.ink("engraving")
def ringwords(s, r, a, cap_, tr): w = T.words(s, "inter-600", cap=cap_, depth=.014, chamfer=.004, align="center", track=tr, mat=black); return w
w2 = T.on_ring(ringwords("ADJUSTED TO 1,140 PAGES", 0, 0, .150, .07), 2.075, 101, TOP); T.cut(big, w2)
rt = solid(teeth(48, .66, .055, "ratchet"), [(.0, .006), (.006, 0), (.060, 0), (.070, .010)], dark, "ratchet wheel"); rt.matrix_world = at(*Ba, TOP - .055); rf = T.lathe([(0, 0), (.590, 0), (.590, .078, .010), (0, .078)], dark, bevel=.004, seg=256, name="ratchet face"); rf.matrix_world = at(*Ba, TOP - .055); T.screw(.20, blue, "slot", turn=35, dome=.12, loc=(*Ba, TOP + .02)); ct = solid(teeth(30, .44, .06, "train"), [(0, .006), (.006, 0), (.060, 0), (.070, .010)], dark, "crown wheel"); ct.matrix_world = at(*Cw, TOP - .055)
rg = T.lathe([(0, 0), (.17, 0), (.17, .035, .008), (0, .045)], arb, bevel=.004, seg=96); rg.matrix_world = at(*Cw, TOP + .01); T.screw(.10, blue, "slot", turn=80, dome=.12, loc=(*Cw, TOP + .05))
# ---- the balance
ZB = .43; R = .82; bal = []; gold = T.brass("balance gold", rough=.10)
g = T.lathe([(R - .115, -.06), (R, -.06), (R, .06), (R - .115, .06)], gold, bevel=.012, seg=256, closed=True, name="balance"); g.matrix_world = at(*B, ZB); bal.append(g)
f = smin(.08, disc((0, 0), .13), *[cap((0, 0), tuple(ang(22 + 120 * i) * (R - .06)), .046, .036) for i in range(3)]); g = solid(outline(f, (-.85, -.85, .85, .85), .008, .010), [(-.026, .008), (-.018, 0), (.016, 0), (.028, .012)], gold, "arms"); g.matrix_world = at(*B, ZB); bal.append(g)
sc = T.lathe([(0, 0), (.026, 0), (.026, .030), (.043, .030), (.043, .068), (0, .068)], gold, bevel=.007, seg=48, name="timing screw"); slot = S.rounded_slab(.011, .12, .03, r=.002, bevel=0, mat=black); T.shift(slot, 0, 0, .068); T.cut(sc, slot)
for i in range(24):
    if i % 8 == 4: continue
    o = sc if i == 0 else sc.copy(); bpy.context.collection.objects.link(o) if i else None; b = i / 24 * tau + math.radians(22); o.matrix_world = at(*B, ZB) @ Matrix.Rotation(b, 4, "Z") @ Matrix.Translation((R - .004, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Rotation(float(rn.uniform(0, 3)), 4, "Z"); bal.append(o)
arbor(B, -.1, .82, .045); rl = T.lathe([(0, .28), (.12, .28), (.12, .32), (0, .32)], arb, bevel=.006, seg=96); rl.matrix_world = at(*B)
n = 1500; u = np.linspace(0, 1, n); ha = u * 9.25 * tau; hr = .085 + u * .40; wd = .0045; V = []
for z, s in ((.525, -1), (.525, 1), (.568, 1), (.568, -1)): V.append(np.c_[(hr + s * wd) * np.cos(ha), (hr + s * wd) * np.sin(ha), np.full(n, z)])
V = np.concatenate(V); i = np.arange(n - 1); F = [q for a_ in range(4) for q in np.stack([a_ * n + i, ((a_ + 1) % 4) * n + i, ((a_ + 1) % 4) * n + i + 1, a_ * n + i + 1], 1).tolist()] + [[0, n, 2 * n, 3 * n], [4 * n - 1, 3 * n - 1, 2 * n - 1, n - 1]]; s_ = T.mesh(V, F, hs, "hairspring", sharp=40); s_.matrix_world = at(*B)
TC = .84; ft = rim(-162, 2.08); finger(B, ft, r0=.20, r1=.30, neck=.115, z=.65, th=.19, k=.20, name="cock", jr=.090)
reg = T.lathe([(.185, 0), (.235, 0), (.235, .035), (.185, .035)], arb, bevel=.006, seg=128, closed=True); reg.matrix_world = at(*B, TC); rg = solid(outline(cap(tuple(ang(-62) * .22), tuple(ang(-62) * .50), .030, .013), (-.1, -.7, .5, .1), .004, .006), [(.004, 0), (.022, 0), (.030, .008)], arb, "index"); rg.matrix_world = at(*B, TC)
# ---- lift the watch on the table, turn it
M = Matrix.Rotation(math.radians(p.yaw), 4, "Z") @ Matrix.Translation((0, 0, .80))
for o in set(bpy.data.objects) - old: o.matrix_world = M @ o.matrix_world
# ---- the new dial
RD = 2.40; white = T.porcelain("dial enamel", color=(.80, .80, .83), rough=.40, glaze=1.0, glaze_rough=.06, wobble=.004); jet = T.lacquer("printed black", (.004, .004, .006), .25)
dial = T.lathe([(.10, 0), (RD, 0), (RD, .075, .015), (RD - .05, .095, .02), (.10, .095, .008)], white, bevel=0, seg=360, closed=True, name="dial"); parts = [dial]
def rect(k, r0, r1, w, z, h, mat, ch=.0): o = S.rounded_slab(w, r1 - r0, h, r=min(w * .2, .008), bevel=ch, mat=mat); o.data.transform(Matrix.Rotation(-math.radians(k * 6), 4, "Z") @ Matrix.Translation((0, (r0 + r1) / 2, z))); parts.append(o)
for k in range(60):
    if k % 5: rect(k, 2.13, 2.24, .013, .099, .008, jet)
    else: rect(k, 2.10, 2.24, .022, .099, .008, jet)
baton = T.polished("applied index", color=(.02, .02, .028), rough=.10)
for k in range(0, 60, 5):
    if k == 0: [rect(k + s, 1.52, 2.00, .075, .125, .06, baton, .016) for s in (-.52, .52)]
    else: rect(k, 1.60 if k % 15 else 1.52, 2.00, .075, .125, .06, baton, .016)
name = T.words("Velloran", "news-500", cap=.25, depth=.006, align="center", mat=jet); T.shift(name, 0, .82, .101); parts.append(name)
da, dt = math.radians(p.da), math.radians(p.dt); zr = 2.0
if p.dt: c0 = RO + zr / math.tan(dt) - RD * math.cos(dt); cz = RD * math.sin(dt) + .01
else: c0, cz = p.dd, .012
D = Matrix.Translation((c0 * math.cos(da), c0 * math.sin(da), cz)) @ Matrix.Rotation(da, 4, "Z") @ Matrix.Rotation(dt, 4, "Y") @ Matrix.Rotation(-da + math.radians(p.dr), 4, "Z")
for o in parts: o.matrix_world = D @ o.matrix_world
# ---- light: a window behind, mirrored in the bridges; a peach lamp that only the balance sees
BW = M @ Vector((*B, ZB)); T.box(st, "panel", p.az + p.paz, p.pel, 2.3, 2.2, 1.3, T.LAVENDER, 1.35 * p.panel, hard="left", falloff=.95)
T.box(st, "slit", p.az - 75, 24, 2.2, .3, 1.6, T.LAVENDER, 2.6 * p.slit, hard="right", falloff=.7)
T.box(st, "front", p.az - 10, 20, 1.7, 3.0, .7, T.LAVENDER, .30 * p.fr, hard="left", falloff=.95)
T.lamp(st, "ember_l", p.az + p.ga, p.gel, .8, .4, .35, (255, 160, 118), 2.2 * p.gk, at=BW, fall=.5); T.box(st, "ember", p.az + 172, 40, .9, .4, .3, (255, 165, 125), 2.0 * p.gk, hard="right", falloff=.9, at=BW)
T.lamp(st, "face", p.fa_, p.fe, p.fd, .36, .36, (222, 222, 255), .42 * p.fk, at=D @ Vector((0, 0, 0)), fall=.9)
dc = bpy.data.collections.new("dial only"); [dc.objects.link(o) for o in parts]; st.face.light_linking.receiver_collection = dc
nd = bpy.data.collections.new("not the dial"); [nd.objects.link(o) for o in bpy.data.objects if o.type == "MESH" and o not in parts and o is not st.floor]
T.lamp(st, "warm", 84, 11, 1.8, .42, .9, T.PEACH, .34 * p.warm, mirror=False); st.warm.light_linking.receiver_collection = nd
col = bpy.data.collections.new("balance only"); [col.objects.link(o) for o in bal]
for l in (st.ember_l, st.ember): l.light_linking.receiver_collection = col
f = M @ Vector((p.fx, p.fy, p.fz)); T.cam(j.kind, (p.tx, p.ty, .8 + p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=f, blur=p.blur, roll=p.roll)
print("balance", T.where(BW), "dial", T.where(D @ Vector((0, 0, 0))), "leftmost", min(T.where((3.02 * math.cos(t), 3.02 * math.sin(t), z)) for t in np.linspace(0, tau, 90) for z in (.4, 1.4)))
T.finish(j.path, st)
