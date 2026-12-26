"""A night watchman's clock: steel in a leather case, the station key in its lock, the paper dial of one night behind glass. The last mark is peach.
run.sh scenes/still_managed-watchclock.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("managed-watchclock", el=42, az=-14, h=1.95, ax=.865, ay=.475, lens=85, blur=6, roll=-4, key=1, pool=1, back=.8, warm=.8, boxes=.30, rot=205, kang=197, glassk=1.0, gaz=158, gel=50, gw=.14, gh=2.6, gk=5.0, dial=1.0, strap=1, kturn=6)
if j.kind == "tall": vars(j.p).update(dict(h=2.95, ax=.765, ay=.585, kang=205) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
if p.gk: T.box(st, "streak", p.gaz, p.gel, 2.2, p.gw, p.gh, T.LAVENDER, p.gk, hard="left", falloff=.9)
rad = math.radians
def dirv(deg, r=1, z=0): return Vector((r * math.cos(rad(deg)), r * math.sin(rad(deg)), z))
def cowhide(name, scale):
    """Bridle leather, waxed and dull: the grain is seen, not the lamp."""
    m = T.leather(name, color=(.075, .024, .0095), scale=scale, rough=.60); b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .16; b.inputs["Coat Weight"].default_value = .02; return m
steel = T.brushed_steel("steel", bevel=.004); body = T.brushed_steel("body", color=(.30, .30, .335), rough=.27, lines=.6, bevel=.004); edge = T.brushed_steel("edge", rough=.15, lines=.3); mirror = T.polished("mirror", rough=.06)
dark = T.Hand("fill", color=(.0035, .0035, .0045), rough=.85, spec=.06).m; hide = cowhide("hide", 1.0); thread = S.principled("thread", (.34, .29, .25), .75); brass = T.brass("brass", age=.35, bevel=.004); peach = T.enamel("mark", glow=.10, rough=.55, gloss=.05)
# ---- the case: a leather bucket, a steel drum in it, a screwed bezel with a milled edge
RL, ZL = 1.50, .44
T.lathe([(0, 0), (RL - .02, 0, .05), (RL, .10), (RL, ZL - .02, .02), (RL - .012, ZL), (RL - .062, ZL), (RL - .07, ZL - .03), (RL - .07, .06), (0, .06)], hide, bevel=.012, seg=300, name="bucket")
n = 118
for i in range(n):      # the stitches near the rim, each a little off
    a, e = i / n * 360, .017 * math.sin(i * 7.3); z = ZL - .075 + .004 * math.sin(i * 2.9); T.tube([dirv(a + .35 + e, RL - .004, z), dirv(a + .7, RL + .009, z + .002), dirv(a + 2.1, RL + .009, z + .004), dirv(a + 2.45 + e, RL - .004, z + .003)], .0085, thread, res=2)
drum = T.lathe([(0, .1), (1.425, .1), (1.425, .635), (1.40, .66), (1.30, .66), (0, .66)], body, bevel=.006, seg=300, name="drum")
def milled(prof, N=150, seg=8, mat=steel, depth=.017):
    M = N * seg; th = np.arange(M) / M * math.tau; ph = (np.arange(M) % seg) / seg; g0 = np.sin(ph * math.pi) ** .8; V, F = [], []
    for r, z, g in prof: rr = r - depth * g * g0; V += list(zip(rr * np.cos(th), rr * np.sin(th), [z] * M))
    for a in range(len(prof) - 1):
        for i in range(M): k = (i + 1) % M; F.append((a * M + i, a * M + k, (a + 1) * M + k, (a + 1) * M + i))
    return T.mesh(V, F, mat, "milled", sharp=28)
milled([(1.33, .655, 0), (1.352, .668, 0), (1.360, .680, .6), (1.360, .692, 1), (1.360, .800, 1), (1.356, .812, .6), (1.345, .824, 0), (1.32, .826, 0)], mat=edge)
ZB = .850
bezel = T.lathe([(1.095, .66), (1.342, .66), (1.342, ZB - .018), (1.322, ZB), (1.120, ZB), (1.090, ZB - .030), (1.090, .70)], steel, bevel=.004, seg=360, closed=True, name="bezel")
T.paint(bezel, mirror, lambda c, n: (np.hypot(c[:, 0], c[:, 1]) < 1.121) & (n[:, 2] > .3) & (n[:, 2] < .95))
E = T.on_ring(T.words("EIGHT STATIONS", "inter-600", cap=.088, depth=.006, chamfer=.003, track=.18, align="center", mat=dark), 1.178, 158, ZB); T.cut(bezel, E)
# ---- the paper dial, punched by the keys
img = T.paper(T.TEX + "managed-watchclock/dial.png", "dial paper", tooth=.7, scale=1.4); nt = img.node_tree; tx = next(x for x in nt.nodes if x.type == "TEX_IMAGE"); co = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / 2.2,) * 3; mp.inputs["Location"].default_value = (.5, .5, 0); nt.links.new(co.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], tx.inputs[0])
ZP = .700; paper = T.lathe([(0, .665), (1.094, .665), (1.094, ZP), (0, ZP)], img, bevel=.001, seg=240, name="paper"); tools = []
for k, (d, last) in enumerate([(5.4, 0), (45 + 8.2, 0), (90 + 5.6, 0), (135 + 9, 1)]):
    c = dirv(90 - d, .7725, ZP); dim = T.lathe([(0, -.012), (.054, -.012), (.063, .01), (0, .01)], peach if last else dark, bevel=.001, seg=64, name="punch"); dim.data.transform(Matrix.Translation(c)); tools.append(dim)
T.cut(paper, tools)
for k, d in enumerate((5.4, 53.2, 95.6, 144)): b = T.lathe([(.062, -.002), (.080, -.002), (.080, .0006), (.066, .0075), (.062, .0065)], img, bevel=.001, seg=64, closed=True, name="burr"); b.matrix_world = Matrix.Rotation(rad(p.rot), 4, "Z") @ Matrix.Translation(dirv(90 - d, .7725, ZP))
paper.matrix_world = Matrix.Rotation(rad(p.rot), 4, "Z")
T.lathe([(0, .70), (.10, .70), (.10, .735), (.085, .745), (.05, .745), (.05, .775), (.035, .785), (0, .785)], edge, bevel=.004, seg=96, name="hub")
def hand(d, r1, w0, w1, z, mat):
    h = .012; P = [(-w0 * .8, -.24), (w0 * .8, -.24), (w0, 0), (w1, r1 - .07), (0, r1), (-w1, r1 - .07), (-w0, 0)]; V = [(x, y, z) for x, y in P] + [(0, -.24, z + h), (0, 0, z + h * 1.6), (0, r1 - .02, z + h * .7)]
    o = T.mesh(V, [(0, 1, 7), (1, 2, 8, 7), (2, 3, 9, 8), (3, 4, 9), (4, 5, 9), (5, 6, 8, 9), (6, 0, 7, 8)], mat, "hand", smooth=False); o.matrix_world = Matrix.Rotation(rad(p.rot - d), 4, "Z"); return o
hand(135 + 21 * .75, .70, .032, .012, .750, T.polished("blued", color=(.045, .05, .13), rough=.16))
glass = T.clear_glass("crystal", tint=(.94, .96, .98), density=.08)
if p.glassk: T.lathe([(0, .800), (1.092, .800), (1.092, .826), (.75, .836, .5), (0, .842)], glass, bevel=.004, seg=300, name="glass")
# ---- the station key in its lock, on its chain
K = Matrix.Rotation(rad(p.kang), 4, "Z") @ Matrix.Translation((1.42, 0, .555)) @ Matrix.Rotation(rad(90), 4, "Y")      # local z runs outwards
def put(o, M=Matrix()): o.matrix_world = K @ M; return o
put(T.lathe([(0, -.05), (.088, -.05), (.088, .045), (.074, .060), (.050, .060), (.045, .03), (0, .03)], edge, bevel=.004, seg=96, name="lock"))
put(T.lathe([(0, 0), (.036, 0), (.036, .16), (.058, .165), (.058, .195), (.044, .205), (.044, .235), (.058, .245), (.058, .275), (.034, .285), (.034, .30), (0, .30)], brass, bevel=.005, seg=72, name="shaft"))
bow = T.lathe([(0, -.036), (.205, -.036), (.225, -.018), (.225, .018), (.205, .036), (0, .036)], brass, bevel=.008, seg=180, name="bow"); bow["flat"] = True
T.cut(bow, [T.lathe([(0, -.2), (.034, -.2), (.034, .2), (0, .2)], brass, bevel=.001, seg=48, name="eye")] if False else [T.shift(T.shift(T.words("4", "inter-600", cap=.19, depth=.010, chamfer=.004, align="center", mat=dark), 0, -.095, 0), -.035, 0, .036, turn=-12 - p.kang)])
eye = Matrix.Translation((.165, 0, 0)); T.cut(bow, [T.shift(T.lathe([(0, -.2), (.030, -.2), (.030, .2), (0, .2)], brass, bevel=.001, seg=40, name="eye"), .165, 0, 0)])
B = Matrix.Rotation(rad(p.kang), 4, "Z") @ Matrix.Translation((1.42 + .30 + .20, 0, .555)) @ Matrix.Rotation(rad(-p.kturn), 4, "X"); bow.matrix_world = B @ Matrix.Rotation(0, 4, "Z")
e = B @ Vector((.165, 0, 0)); u = dirv(p.kang); q = dirv(p.kang + 90)
T.tube([B @ Vector((.165 + .062 * math.cos(t) + .035, 0, .075 * math.sin(t))) for t in np.linspace(0, math.tau, 13)[:-1]], .011, edge, "link", closed=True)
f = B @ Vector((.262, 0, 0)); T.chain([f, f + u * .07 + Vector((0, 0, -.16)), f + u * .15 + q * .03 + Vector((0, 0, -f.z + .10)), f + u * .30 + q * .12 + Vector((0, 0, -f.z + .024)), f + u * .42 + q * .40 + Vector((0, 0, -f.z + .024)), f + u * .30 + q * .85 + Vector((0, 0, -f.z + .024)), f + u * .55 + q * 1.5 + Vector((0, 0, -f.z + .024))], .022, edge)
# ---- the strap: a band riveted to the bucket, lying behind it
def band(pts, w, mat, thick=.045, n=120):
    """A strap on edge or flat: pts are (x, y, z, roll in degrees)."""
    P = np.array(pts, float); t = np.linspace(0, len(P) - 1, n); from numpy import interp
    E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); C = []
    for s in t: i = min(int(s), len(P) - 2); f = s - i; a, b, c, d = E[i:i + 4]; C.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    C = np.array(C); V, F = [], []; g = np.gradient(C[:, :3], axis=0); sec = [(-.5, .3), (-.47, .5), (.47, .5), (.5, .3), (.5, -.3), (.47, -.5), (-.47, -.5), (-.5, -.3)]; m = len(sec)
    for c, d in zip(C, g):
        d = Vector(d).normalized(); s = Vector((-d.y, d.x, 0)).normalized(); up = d.cross(s); up = up if up.z >= 0 else -up; R = Matrix.Rotation(rad(c[3]), 3, d); s, up = R @ s, R @ up
        for x, y in sec: V.append(Vector(c[:3]) + s * x * w + up * y * thick)
    for i in range(n - 1):
        for k in range(m): F.append((i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k))
    F += [tuple(range(m)), tuple(range((n - 1) * m, n * m))]; o = T.mesh(V, F, mat, "band", sharp=50); rows = []
    for c, d in zip(C, g):
        d = Vector(d).normalized(); s = Vector((-d.y, d.x, 0)).normalized(); up = d.cross(s); up = up if up.z >= 0 else -up; R = Matrix.Rotation(rad(c[3]), 3, d); rows.append((Vector(c[:3]), R @ s, R @ up))
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C[:, :3], axis=0), axis=1))]); hit = lambda q, x, y: sum(((rows[k][0] + rows[k][1] * x * w + rows[k][2] * y * thick) * f for k, f in ((min(int(q), n - 2), 1 - q + min(int(q), n - 2)), (min(int(q), n - 2) + 1, q - min(int(q), n - 2)))), Vector())
    for x in (-.40, .40):      # saddle stitch along both edges, on both faces
        for a in np.arange(.12, min(3.4, L[-1]), .074):
            q = [float(np.interp(a + e, L, np.arange(n))) for e in (0, .012, .038, .050)]
            for y in (1, -1): T.tube([hit(q[0], x, .44 * y), hit(q[1], x, .66 * y), hit(q[2], x, .66 * y), hit(q[3], x, .44 * y)], .0085, thread, res=2)
    return o
if p.strap:
    a = 150; h1 = cowhide("strap", 1.1)
    band([(*dirv(a + 16, 1.535)[:2], .24, 90), (*dirv(a, 1.535)[:2], .24, 90), (*dirv(a - 9, 1.56)[:2], .24, 88), (-1.36, 1.10, .22, 78), *([(-1.36, 1.50, .15, 45), (-1.38, 2.0, .05, 10), (-1.22, 2.7, .03, 2), (-.85, 3.5, .06, -4), (-.3, 4.6, .03, 0)] if j.kind == "wide" else [(-1.52, 1.42, .15, 45), (-1.82, 1.60, .06, 12), (-2.3, 1.62, .03, 2), (-3.0, 1.5, .03, 0), (-4.0, 1.3, .03, 0)])], .30, h1)
    for d in (12, 1): r = T.lathe([(0, 0), (.042, 0), (.040, .012), (.022, .026), (0, .030)], brass, bevel=.003, seg=48); r.matrix_world = Matrix.Rotation(rad(a + d), 4, "Z") @ Matrix.Translation((1.556, 0, .24)) @ Matrix.Rotation(rad(90), 4, "Y")
mk = Matrix.Rotation(rad(p.rot), 4, "Z") @ dirv(90 - 144, .7725, ZP); ax = Matrix.Rotation(rad(p.rot), 4, "Z") @ dirv(90 - 157, .88, ZP)
T.cam(j.kind, (0, 0, .5), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=ax, blur=p.blur, roll=p.roll)
print("mark", T.where(mk), "center", T.where((0, 0, .7)), "bow", T.where(B @ Vector((0, 0, 0))))
T.finish(j.path, st)
