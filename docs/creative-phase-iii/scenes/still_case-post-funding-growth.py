"""A cylinder seal of lavender stone, just rolled along a strip of white clay; behind it the same relief again and again.
run.sh scenes/still_case-post-funding-growth.py [wide|tall] [sketch|proof|final] [key=value …]   The strip lies along x, the seal stands at x = 0 and has come from the right."""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
exec(open(T.ROOT + "scenes/still_case-website-migration_kit.py").read())
j = T.job("case-post-funding-growth", h=2.3, el=36, az=-47, tx=.0, ax=.592, ay=.63, lens=85, blur=3.6, shade=.06, sel=19, saz=160, soft=1.3, cool=1.15, warm=.12, blush=.7, room=.6, sun=1, roll=0, deep=.040, phase=.62, sss=.14, cord=1, turn=0, rest=.72, gl=9, gaz=187, gel=57, gw=.34, gh=2.3, low=.20)
if j.kind == "tall": vars(j.p).update(dict(h=2.75, ax=.40, ay=.66, el=38, az=-38) | j.given)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, sun_el=p.sel, sun_az=p.saz, soft=p.soft, shade=p.shade, warm=p.warm, cool=p.cool, crop=j.crop, blush=p.blush, boxes=p.room, low=p.low)
T.box(st, "strip", p.gaz, p.gel, 2.8, p.gw, p.gh, (244, 244, 255), p.gl, hard="left", falloff=.7)
M = np.load(T.TEX + "case-post-funding-growth/motif.npy"); MH, MW = M.shape; PER, BND = 1.95, .84; R = PER / (2 * math.pi); LEN = .90; TH = .150
def motif(s, y):
    """Height of the picture: s along the strip, y from the middle of the band."""
    a = (s / PER * MW) % MW - .5; b = (y + BND / 2) / BND * MH - .5; i0 = np.floor(a).astype(int); j0 = np.floor(b).astype(int); fa, fb = a - i0, b - j0; ok = (np.abs(y) < BND / 2 - .002); g = lambda i, k: M[np.clip(k, 0, MH - 1), i % MW]
    return ok * ((g(i0, j0) * (1 - fa) + g(i0 + 1, j0) * fa) * (1 - fb) + (g(i0, j0 + 1) * (1 - fa) + g(i0 + 1, j0 + 1) * fa) * fb)
def grid(P, mat, name, wrap=False):
    ny, nx = P.shape[:2]; i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([i, i + 1, i + nx + 1, i + nx], 1).astype(np.int32); me = bpy.data.meshes.new(name); me.vertices.add(ny * nx); me.vertices.foreach_set("co", P.reshape(-1).astype(np.float32)); me.loops.add(len(q) * 4); me.loops.foreach_set("vertex_index", q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, len(q) * 4, 4, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); me.update(calc_edges=True); me.validate(); return S._link(me, name, mat)
f = .45 if j.q == "sketch" else 1.0
rng = np.random.default_rng(12)
def wav(x, seed, scales=(.7, 1.6, 3.7), amp=(.5, .3, .2)): r = np.random.default_rng(seed); return sum(a * np.sin(x * s * 2.1 + r.uniform(0, 6)) for s, a in zip(scales, amp))

# ---- the clay ----
h = T.Hand("clay", color=(.60, .585, .60), rough=.80, spec=.22, sheen=.05); fine = h.noise(46, 5, .62); pits = h.range(h.noise(17, 3, .6, .3), .66, .74, 0, 1); h.set(normal=h.bump(h.math("SUBTRACT", fine, h.math("MULTIPLY", pits, 1.6)), .0042, .6), sss=.10, sss_r=(1.0, .82, .72), sss_k=.05); clay = h.m
XL, XR = -.62, 7.5; nx, ny = int(3600 * f), int(560 * f); X = XL + (XR - XL) * np.linspace(0, 1, nx) ** 1.35; v = np.linspace(-1, 1, ny); x, vv = np.meshgrid(X, v)
rolled = np.clip((x + .02) / .06, 0, 1); near = np.clip((x - XL) / .16, 0, 1); endk = np.sqrt(np.clip(1 - (1 - near) ** 2, 0, 1))      # the free end is round
half = lambda s, side: .555 + .016 * wav(s, 5 + side) + .012 * rolled      # half the strip's width, uneven, a little wider where the seal pressed
hw = np.where(vv > 0, half(x, 1), half(x, 0)) * (.80 + .20 * np.clip((x - XL) / .30, 0, 1) ** .5)
y = np.sign(vv) * hw * np.sin(np.abs(vv) ** .92 * math.pi / 2) ** .96 ; e = np.clip(1 - np.abs(y) / hw, 0, 1); q = .115; round_ = np.sqrt(np.clip(1 - (1 - np.clip(e * hw / q, 0, 1)) ** 2.4, 0, 1))
lip = np.exp(-((np.abs(y) - LEN / 2 - .035) / .030) ** 2)      # clay squeezed up beside the seal
z = (TH + .020 * (1 - rolled) + .006 * wav(x * 1.3, 3) * (1 - rolled) + .024 * lip * rolled * (1 + .5 * wav(x * 2.2 + np.sign(y) * 4, 9)) + .024 * np.exp(-((x + .15) / .055) ** 2) * (np.abs(y) < .47) * (1 - .5 * np.abs(y))) * round_ * (.35 + .65 * endk) * (endk > 0)
for tx, ty, a, d in ((-.47, .22, 20, .055), (-.50, -.03, -8, .062), (-.46, -.27, 12, .052)):      # three thumbs
    c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)); u_, w_ = (x - tx) * c + (y - ty) * s_, -(x - tx) * s_ + (y - ty) * c; r2 = (u_ / .105) ** 2 + (w_ / .085) ** 2; z += -d * np.exp(-r2 ** 1.5) + .014 * np.exp(-((np.sqrt(r2) - 1.25) / .22) ** 2)
z += p.deep * motif(x + p.phase, y) * np.clip((x + .01) / .05, 0, 1) * (np.abs(y) < BND / 2)
z = np.where((np.abs(vv) > .999) | (x <= XL + 1e-6), -.004, np.maximum(z, -.004)); grid(np.stack([x, y, z], -1), clay, "clay")

# ---- the seal: the same picture, hollow and mirrored ----
h = T.Hand("stone", rough=.32, spec=.45, coat=.9, coat_ior=1.55, coat_rough=.05); w = h.noise(2.1, 5, .58, .7, h.at((1.0, 1.0, 1.3), 24)); lay = h.noise(1.5, 3, .5, 1.1, h.at((1.0, 1.6, 1.0), -18, shift=(3, 1, 0))); vein = h.range(h.math("ABSOLUTE", h.math("SUBTRACT", lay, .5)), .0, .030, 1, 0); vein2 = h.range(h.math("ABSOLUTE", h.math("SUBTRACT", w, .56)), .0, .012, 1, 0)
col = h.mix(h.range(w, .30, .70, 0, 1), (.105, .082, .290), (.265, .220, .545)); col = h.mix(h.math("MULTIPLY", vein, .42), col, (.56, .52, .78)); col = h.mix(h.math("MULTIPLY", vein2, .30), col, (.62, .58, .80))
# clay stays in the cuts: whatever lies deeper than the polished skin is whitish
xx, zz = h.node("SeparateXYZ", out=0, Vector=h.at()), h.math("SUBTRACT", h.node("SeparateXYZ", out=2, Vector=h.at()), TH + R); depth = h.math("SUBTRACT", R, h.math("SQRT", h.math("ADD", h.math("MULTIPLY", xx, xx), h.math("MULTIPLY", zz, zz)))); yy = h.math("ABSOLUTE", h.node("SeparateXYZ", out=1, Vector=h.at()))
left = h.math("MULTIPLY", h.math("MULTIPLY", h.range(depth, .004, p.deep * .8, 0, 1), h.range(yy, BND / 2 - .004, BND / 2, 1, 0)), h.range(h.noise(7, 3, .6), .30, .62, .45, 1)); col = h.mix(h.math("MULTIPLY", left, p.rest), col, (.66, .64, .68))
h.set(color=col, coat=h.range(left, 0, .5, .9, .05), rough=h.range(left, 0, .5, .32, .75), sss=p.sss, sss_r=(.75, .62, 1.0), sss_k=.12); stone = h.m
na, nl = int(1900 * f), int(620 * f); a = np.linspace(0, 2 * math.pi, na); l = np.linspace(-LEN / 2, LEN / 2, nl); aa, ll = np.meshgrid(a, l); er = np.clip((LEN / 2 - np.abs(ll)) / .016, 0, 1); rr = R - .018 * (1 - np.sqrt(np.clip(1 - (1 - er) ** 2, 0, 1)))
# angle aa: from the foot, positive on the side that has already rolled (x > 0); the picture there is the one that lies at the arc's length behind the foot
rr = rr - p.deep * motif(aa * R + p.phase, ll); sc = TH + R
seal = grid(np.stack([rr * np.sin(aa), ll, sc - rr * np.cos(aa)], -1), stone, "seal"); bk = T.Hand("cap metal", color=(.012, .012, .017), rough=.26, spec=.5, coat=.8, coat_rough=.08).m; brass = T.brass("brass", age=.08, bevel=.003); peach = T.weave("cord", color=(1, 1, 1), thread=.012); peach = T.Hand("cord", color=(.86, .47, .30), rough=.75, spec=.25, sheen=.3).m
for s in (-1, 1):
    m = Matrix.Translation((0, s * LEN / 2, sc)) @ Matrix.Rotation(-s * math.pi / 2, 4, "X")
    c = T.lathe([(.050, -.03), (R - .012, -.03), (R - .0165, -.002, .003), (R - .024, .0015), (.05, .0015)], stone, bevel=.002, closed=True, name="end"); c.matrix_world = m
    q = R * .66; c = T.lathe([(.050, -.01), (q, -.01), (q, .016, .008), (q - .012, .022, .006), (.115, .026), (.104, .040), (.075, .044), (.050, .040)], bk, bevel=.004, closed=True, name="cap"); c.matrix_world = m
    c = T.lathe([(q - .005, -.01), (q + .0085, -.01), (q + .0085, .010), (q - .005, .010)], brass, bevel=.003, closed=True, name="line"); c.matrix_world = m
    c = T.lathe([(.049, .0), (.072, .0), (.072, .052, .006), (.049, .052, .006)], brass, bevel=.003, closed=True, name="eye"); c.matrix_world = m
if p.cord:
    r = .024; e = LEN / 2; path = [(0, e - .2, sc), (0, 0, sc), (0, -e, sc), (0, -e - .06, sc), (-.005, -e - .13, sc - .03), (-.02, -e - .19, sc - .16), (-.01, -e - .24, .10), (.05, -e - .29, r + .004), (.22, -e - .36, r), (.48, -e - .34, r), (.66, -e - .46, r), (.60, -e - .64, r), (.36, -e - .66, r), (.24, -e - .54, r + .03), (.40, -e - .42, r + .055), (.72, -e - .56, r + .01), (1.05, -e - .70, r), (1.5, -e - .66, r), (2.1, -e - .85, r)]
    # three strands, twisted
    c = bpy.data.curves.new("guide", "CURVE"); P = np.array(path); t = np.linspace(0, len(P) - 1, 900); ip = []
    for tt in t:
        i = min(int(tt), len(P) - 2); u_ = tt - i; p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]; ip.append(.5 * (2 * p1 + (p2 - p0) * u_ + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u_ ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * u_ ** 3))
    ip = np.array(ip); d = np.gradient(ip, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(ip, axis=0), axis=1))]); n1 = np.cross(d, (0.03, .02, 1.0)); n1 /= np.linalg.norm(n1, axis=1)[:, None]; n2 = np.cross(d, n1)
    for k in range(3): an = s_ / .085 * 2 * math.pi / 1.6 + k * 2 * math.pi / 3; T.tube([tuple(v) for v in ip + (n1 * np.cos(an)[:, None] + n2 * np.sin(an)[:, None]) * .0125], .0135, peach, "strand", res=4)
T.cam(j.kind, (p.tx, 0, .3), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(.45, -.1, .25), blur=p.blur, roll=p.roll)
print("free end", T.where((XL, 0, .1)), T.where((XL, .4, .1)), "seal", T.where((0, 0, sc)), "far cap", T.where((0, LEN / 2, sc + R)), "near", T.where((0, -LEN / 2, sc)))
T.finish(j.path, st)
