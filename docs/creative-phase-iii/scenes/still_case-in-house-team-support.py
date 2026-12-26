"""A long oak table pulled open, an extra leaf with a peach edge half pushed into the gap, four different chairs on this side.
run.sh scenes/still_case-in-house-team-support.py [wide|tall] [sketch|proof|final] [key=value …]   Units are meters; the table lies along x, the chairs stand at -y."""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
exec(open(T.ROOT + "scenes/still_case-website-migration_kit.py").read())
j = T.job("case-in-house-team-support", h=2.28, el=32, az=-52, tx=0, ty=-.3, ax=.765, ay=.445, lens=80, blur=5, shade=.055, sel=32, saz=-160, soft=1.6, cool=1.15, warm=.25, blush=.7, room=.7, sun=1, roll=0, out=.40, gap=.44, half=1.02, glow=.72, dark=.74, low=.20)
if j.kind == "tall": vars(j.p).update(dict(h=2.75, ax=.50, ay=.56, el=32, az=-52) | j.given)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, sun_el=p.sel, sun_az=p.saz, soft=p.soft, shade=p.shade, warm=p.warm, cool=p.cool, crop=j.crop, blush=p.blush, boxes=p.room, low=p.low)
def walnut(name="walnut"):
    """Straight grown walnut, oiled: long quiet streaks along x, fine pores, a slow change of tone."""
    h = T.Hand(name, spec=.32, coat=.10, coat_rough=.28); warp = h.noise(.9, 2, .5, 0, h.at((.5, 1.4, 1.4))); st_ = h.noise(1.0, 5, .62, .25, h.at((.42, 19, 19))); fib = h.noise(1.0, 4, .6, 0, h.at((3.2, 210, 210))); pore = h.range(h.noise(1.0, 2, .5, 0, h.at((9, 260, 260))), .60, .70, 0, 1); tone = h.noise(1.0, 2, .5, .4, h.at((.35, 3.4, 3.4), shift=(2, 1, 0)))
    c = h.mix(h.range(st_, .32, .68, 0, 1), (.235, .125, .062), (.105, .051, .025)); c = h.mix(h.range(tone, .35, .70, 0, .55), c, (.085, .042, .023)); c = h.mix(h.math("MULTIPLY", fib, .35), c, (.15, .080, .042)); c = h.mix(h.math("MULTIPLY", pore, .55), c, (.030, .014, .008))
    h.set(color=c, rough=h.range(fib, .3, .7, .40, .52), normal=h.bump(h.math("SUBTRACT", h.math("MULTIPLY", fib, .4), pore), .0008, .6)); return h.m
oak = walnut(); smoked = T.oak("pale oak", dark=.05, scale=2.4, varnish=.5); peach = T.Hand("edge", color=(.30, .16, .11), rough=.5, spec=.3, emit=tuple(float(v) for v in T.unfilm((250, 198, 172))), emit_k=p.glow).m; steel = T.polished("steel", rough=.10); brass = T.brass("brass", age=.1, bevel=.001)
black = T.Hand("black", color=(.009, .009, .012), rough=.40, spec=.45, coat=.45, coat_rough=.16).m
h = T.Hand("shell", color=(.60, .59, .62), rough=.36, spec=.4, coat=.35, coat_rough=.14); h.set(normal=h.bump(h.noise(60, 3, .5), .0004, .5)); shell_m = h.m
cloth = T.weave("cloth", color=(.055, .050, .20), thread=.0032, sheen=.35); cane = T.weave("cane", color=(.46, .32, .16), thread=.010, twill=False, sheen=0)

# ---- the table ----
WD, TT, ZT, g, L = .86, .036, .745, p.gap, p.half
def board(x0, x1, y0, y1, mat, z=ZT, t=TT, bev=.004, off=0.0, edge=None, name="top"):
    """Glued up from staves, so that the grain changes a little from one to the next."""
    n = 6; out = []
    for i in range(n):
        a, b = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n; o = block(-(x1 - x0) / 2, (x1 - x0) / 2, a - .00001, b + .00001, z - t, z, mat, name); sh = Vector((off + i * 2.7 % 4.1, i * .43 % .9, i * .07)); o.data.transform(Matrix.Translation(sh)); o.location = Vector(((x0 + x1) / 2, 0, 0)) - sh; out.append(o)
    return out
def lip(x0, x1, y0, y1, mat, w=.004, t=TT + .0008, z=ZT + .0004):
    """The solid edge around a top."""
    o = block(x0, x1, y0, y1, z - t, z, mat, "lip"); return soft(o, min(.0035, w * .45), 3)
for s in (-1, 1):
    a, b = (s * (g / 2 + L), s * g / 2) if s < 0 else (g / 2, g / 2 + L); board(a, b, -WD / 2 + .02, WD / 2 - .02, oak, off=1.0 + s)
    lip(a - .0004, b + .0004, -WD / 2, -WD / 2 + .021, oak); lip(a - .0004, b + .0004, WD / 2 - .021, WD / 2, oak); xe = s * (g / 2 + L); e = block(-WD / 2 - .0006, WD / 2 + .0006, -.010, .010, ZT - TT - .0006, ZT + .0010, oak, "end"); soft(e, .004, 3); e.matrix_world = Matrix.Translation((xe, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
    # apron and legs
    x_out, x_in = s * (g / 2 + L - .10), s * (g / 2 + .03)
    for y in (-WD / 2 + .085, WD / 2 - .085): soft(block(min(x_out, x_in), max(x_out, x_in), y - .011, y + .011, ZT - TT - .085, ZT - TT - .001, oak, "apron"), .002, 2)
    e = block(-WD / 2 + .085, WD / 2 - .085, -.011, .011, ZT - TT - .085, ZT - TT - .001, oak); soft(e, .002, 2); e.matrix_world = Matrix.Translation((x_out, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
    for y in (-1, 1):
        lx, ly = s * (g / 2 + L - .125), y * (WD / 2 - .11); q = lambda w, z, sx=0: [(lx + a * w + sx * s, ly + b * w, z) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; o = boxes([q(.017, 0) + q(.031, ZT - TT - .09), ], oak, "leg", .005, 3); o2 = boxes([q(.031, ZT - TT - .0902) + q(.031, ZT - TT - .002)], oak, "leg", .003, 2)
        o.data.transform(Matrix.Translation((0, 0, 0)))
# runners across the gap: two oak slides on each side, a steel bar in the middle
for y in (-.27, .27):
    soft(block(-g / 2 - .5, g / 2 + .5, y - .019, y + .019, ZT - TT - .050, ZT - TT - .0015, oak, "slide"), .002, 2); soft(block(-g / 2 - .5, g / 2 + .12, y + .020, y + .052, ZT - TT - .050, ZT - TT - .004, oak, "slide"), .002, 2)
# locating pins and their holes along the edge of the near half
for y in (-.30, 0, .30): c = T.lathe([(0, 0), (.0055, 0), (.0055, .012, .003), (0, .014)], brass, bevel=.001, seg=40); c.matrix_world = Matrix.Translation((g / 2, y, ZT - TT / 2)) @ Matrix.Rotation(-math.pi / 2, 4, "Y")

# ---- the leaf, lying on the slides, still to be pushed in ----
G0 = .0035; a, b = -g / 2 + G0, g / 2 - G0 - .004; dy = -p.out; zl = ZT + .0004
board(a + .006, b - .006, -WD / 2 + .006 + dy, WD / 2 - .006 + dy, oak, z=zl, off=2.3, name="leaf")
for q in ((a, b, -WD / 2 + dy, -WD / 2 + .0065 + dy), (a, b, WD / 2 - .0065 + dy, WD / 2 + dy), (a, a + .0065, -WD / 2 + .002 + dy, WD / 2 - .002 + dy), (b - .0065, b, -WD / 2 + .002 + dy, WD / 2 - .002 + dy)): lip(*q, peach, .0065, TT + .001, zl + .0006)

# ---- four chairs; each is built facing the table (+y), its seat's middle at x = y = 0 ----
def place(objs0, x, y, turn):
    m = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z"); bpy.context.view_layer.update()
    for o in [o for o in bpy.context.scene.objects if o.name not in objs0 and o.type in ("MESH", "CURVE")]: o.matrix_world = m @ o.matrix_world
def ribbon(P, up, t, mat, w0=1.0, name="rail"):
    """A flat bent rail: along the points P, up[i] high, t thick, ends rounded in height."""
    P = np.array(P, float); d = np.gradient(P, axis=0); n = np.stack([-d[:, 1], d[:, 0], 0 * d[:, 0]], 1); n /= np.linalg.norm(n, axis=1)[:, None]; V, F = [], []; N = len(P)
    for i in range(N): V += [tuple(P[i] + n[i] * a * t / 2 + np.array((0, 0, b * up[i] / 2))) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for i in range(N - 1): F += [(4 * i + k, 4 * i + (k + 1) % 4, 4 * i + 4 + (k + 1) % 4, 4 * i + 4 + k) for k in range(4)]
    F += [(3, 2, 1, 0), tuple(4 * N - 4 + k for k in range(4))]; return soft(recalc(T.mesh(V, F, mat, name, smooth=False)), t * .32, 3, 40)
def windsor():
    s = S.rounded_slab(.455, .425, .036, r=.17, bevel=.014, seg=14, mat=black, name="seat"); s.location = (0, .0, .440)
    for x, y in ((-.15, .14), (.15, .14), (-.13, -.14), (.13, -.14)): rod((x * 1.38, y * (1.32 if y > 0 else 1.55), 0), (x, y, .432), .0095, .0135, black, .0045)
    for x in (-1, 1): rod((x * .183, .165, .20), (x * .163, -.178, .20), .007, .007, black, .003)
    rod((-.170, 0, .20), (.170, 0, .20), .007, .007, black, .003)
    top = lambda u: Vector((u * .215, -.262 + .055 * u * u, .825 + .008 * (1 - u * u)))
    for u in np.linspace(-.90, .90, 8): rod((u * .185, -.172 + .035 * u * u, .452), top(u), .0065, .0052, black, .0012)
    P = [top(u) + Vector((0, 0, .012)) for u in np.linspace(-1.12, 1.12, 33)]; ribbon(P, [.060 * (1 - .55 * max(0, abs(u) - .8) / .32) for u in np.linspace(-1.12, 1.12, 33)], .019, black)
def bentwood():
    m = smoked; ring = T.lathe([(.172, .438), (.206, .438), (.206, .472), (.172, .472)], m, bevel=.010, closed=True, seg=160, name="ring"); c = T.lathe([(0, .452), (.176, .452), (.176, .461), (0, .461)], cane, bevel=.002, seg=120, name="cane")
    arc = [(.196 * math.sin(a) , -.215 - .045 * max(0, math.cos(a)) , .665 + .235 * math.cos(a)) for a in np.linspace(-1.55, 1.55, 17)]
    T.tube([(-.215, -.245, 0), (-.208, -.225, .16), (-.192, -.185, .40), (-.193, -.190, .52)] + arc + [(.193, -.190, .52), (.192, -.185, .40), (.208, -.225, .16), (.215, -.245, 0)], .0145, m, "hoop", res=8)
    arc = [(.112 * math.sin(a), -.212 - .036 * max(0, math.cos(a)), .650 + .150 * math.cos(a)) for a in np.linspace(-1.7, 1.7, 15)]; T.tube([(-.085, -.165, .455), (-.092, -.185, .52)] + arc + [(.092, -.185, .52), (.085, -.165, .455)], .0105, m, "inner", res=8)
    for s in (-1, 1): rod((s * .205, .195, 0), (s * .152, .128, .440), .0115, .0165, m, .001)
    T.tube([(.172 * math.cos(a), .172 * math.sin(a), .245) for a in np.linspace(0, 2 * math.pi, 25)[:-1]], .0095, m, "footring", closed=True)
def shell():
    kn = np.array([(.225, .428), (.205, .447), (.15, .452), (.05, .440), (-.06, .436), (-.145, .448), (-.200, .490), (-.228, .560), (-.250, .650), (-.268, .745), (-.276, .800), (-.278, .818)]); wd = np.array([.150, .195, .220, .228, .226, .216, .208, .206, .206, .206, .204, .200]); t = np.linspace(0, 1, 72); s = np.r_[0, np.cumsum(np.hypot(*np.diff(kn, axis=0).T))]; s /= s[-1]
    def sp(v):      # a smooth curve through the knots
        o = np.interp(t, s, v)
        for _ in range(26): o[1:-1] = .25 * o[:-2] + .5 * o[1:-1] + .25 * o[2:]
        return o
    y, z, w = sp(kn[:, 0]), sp(kn[:, 1]), sp(wd); dy, dz = np.gradient(y), np.gradient(z); q = np.hypot(dy, dz); ny, nz = dz / q * -1, dy / q      # normal of the profile
    ny, nz = -ny, -nz; nu = 49; U = np.linspace(-1, 1, nu); V = []; w = w * np.clip(1 - np.clip((t - .84) / .165, 0, 1) ** 2.6, 0, 1) ** .42 * np.clip(1 - np.clip((.10 - t) / .105, 0, 1) ** 2.6, 0, 1) ** .42
    back = np.clip((z - .46) / .12, 0, 1) * np.clip((1.04 - t) / .35, 0, 1)
    for i in range(72):
        for u in U: k = (abs(u) * w[i] / .205) ** 2.6; V.append((u * w[i], y[i] + ny[i] * k * (.018 + .050 * back[i]), z[i] + nz[i] * k * (.018 + .050 * back[i])))
    F = [(i * nu + k, i * nu + k + 1, (i + 1) * nu + k + 1, (i + 1) * nu + k) for i in range(71) for k in range(nu - 1)]; o = T.mesh(V, F, shell_m, "shell"); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = .011; m.offset = 0; b = o.modifiers.new("b", "BEVEL"); b.width = .0035; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = math.radians(50)
    for s in (-1, 1): T.tube([(s * .215, .215, 0), (s * .175, .150, .39), (s * .168, .135, .425), (s * .150, .08, .430), (s * .150, -.08, .428), (s * .165, -.120, .415), (s * .172, -.135, .385), (s * .210, -.235, 0)], .0085, steel, "leg")
    for y in (.08, -.08): T.tube([(-.15, y, .427), (.15, y, .427)], .0075, steel, "bar")
def upholstered():
    s = S.rounded_slab(.475, .455, .080, r=.055, bevel=.026, seg=8, mat=cloth, name="cushion"); s.location = (0, .005, .432); f = S.rounded_slab(.43, .41, .045, r=.03, bevel=.004, seg=6, mat=oak, name="frame"); f.location = (0, 0, .375)
    k = S.rounded_slab(.455, .330, .062, r=.050, bevel=.027, seg=8, mat=cloth, name="back"); bm = bmesh.new(); bm.from_mesh(k.data); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > .2], cuts=14, use_grid_fill=True); bm.to_mesh(k.data); bm.free(); T.bend(k, lambda a: np.stack([a[:, 0], a[:, 1], a[:, 2] + 1.05 * a[:, 0] ** 2], 1)); k.matrix_world = Matrix.Translation((0, -.268, .705)) @ Matrix.Rotation(math.radians(80), 4, "X") @ Matrix.Rotation(0, 4, "Z"); 
    for x in (-1, 1): rod((x * .205, .195, 0), (x * .192, .175, .40), .011, .016, oak); rod((x * .205, -.235, 0), (x * .190, -.200, .38), .011, .016, oak); rod((x * .190, -.200, .37), (x * .165, -.262, .63), .016, .010, oak)
R = np.random.default_rng(3)
names = lambda: {o.name for o in bpy.context.scene.objects}
for f, x, y, t in ((bentwood, -.95, -.50, 5), (shell, -.47, -.57, -8), (windsor, .48, -.49, 7), (upholstered, .96, -.53, -3)): n = names(); f(); place(n, x, y, t)
T.cam(j.kind, (p.tx, p.ty, ZT), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(-.1, -.8, .74), blur=p.blur, roll=p.roll)
print("left end", T.where((-g / 2 - L, WD / 2, ZT)), T.where((-g / 2 - L, -WD / 2, ZT)), T.where((-g / 2 - L, -WD / 2, 0)), "leaf", T.where((a, -WD / 2 - p.out, ZT)), T.where((b, -WD / 2 - p.out, ZT)), "right", T.where((g / 2 + L, 0, ZT)))
T.finish(j.path, st)
