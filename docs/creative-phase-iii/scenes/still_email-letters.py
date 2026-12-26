"""A tall uneven stack of sealed white envelopes; in front of it one that was opened, its liner peach, the first line of the letter showing.
run.sh scenes/still_email-letters.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("email-letters", el=31, az=0, h=2.62, ax=.59, ay=.785, lens=80, blur=6, roll=0, sun=1, shade=.082, sel=22, saz=-128, soft=2.0, warm=.5, blush=1, cool=1.4, boxes=1, turn=14, sx=1.36, sy=1.38, sturn=-9, n=40, out=.56, flap=42, tone=.86, seed=5)
if j.kind == "tall": vars(j.p).update(dict(h=3.45, ax=.455, ay=.80, sx=1.15, sy=1.47, n=43) | j.given)
p = j.p; j.spp = min(j.spp, 26); st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool)
W, H, FH = 2.0, 1.42, 1.10; rng = np.random.default_rng(int(p.seed))
white = T.paper(color=(.80 * p.tone, .795 * p.tone, .81 * p.tone), name="envelope", tooth=.8); inside = T.paper(color=(.70, .69, .71), name="inside"); letterm = T.paper(T.TEX + "email-letters/letter.png", "letter", tooth=.8)
lit = T.STUDIO["lit"]; pc = tuple(float(v) for v in np.clip(np.array(T.unfilm((252, 212, 200))) / lit, 0, .92)); peach = T.paper(color=pc, name="liner", tooth=.7)
for m in (white, inside, letterm, peach):      # ink stays black: no sheen over it
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .06; b.inputs["Sheen Weight"].default_value = 0
    for n in list(m.node_tree.nodes):      # pale fibers over black ink make it grey: they stay in the relief only
        if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0

b = next(n for n in peach.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value = (*pc, 1); b.inputs["Emission Strength"].default_value = .17 * float(np.mean(lit))      # the sun stands behind the flap: a little of it comes through the paper
def leaf(rows, place, mat, nx=40, thick=.007, name="leaf"):
    """A piece of paper from rows (y, half width, middle); place(x, y) -> (x, y, z)."""
    V, F, U = [], [], []; u = np.linspace(-1, 1, nx)
    for y, hw, c in rows: V.append(place(c + u * hw, np.full(nx, y)))
    V = np.concatenate(V); n = len(rows)
    for a in range(n - 1):
        for i in range(nx - 1): q = a * nx + i; F.append((q, q + 1, q + nx + 1, q + nx))
    o = T.mesh(V, F, mat, name, sharp=0); m = o.modifiers.new("s", "SOLIDIFY"); m.thickness = thick; m.offset = -1; m.use_rim = True; return o
def triangle(base, height, r, y0=0.0, inset=0.0, n=44):
    """A flap: base wide at y0, its tip rounded off with radius r. Rows of (y, half width, 0)."""
    b = base / 2 - inset; h = height - inset; L = math.hypot(b, h); yc = h - r * L / b; yt = yc + r * b / L * 0 + r * (b / L); yt = yc + r * math.sin(math.atan2(b, h)); out = []
    top = yc + r
    for t in np.sin(np.linspace(0, math.pi / 2, n)): 
        y = t * top * .9995; line = b * (1 - y / h); hw = line if y < yt else math.sqrt(max(r * r - (y - yc) ** 2, 1e-8)); out.append((y0 + y, max(hw, 1e-3), 0.0))
    return out
def puff(x, y): return .012 + .055 * np.clip(1 - np.abs(x / (W / 2)) ** 3.2, 0, 1) * np.clip(1 - np.abs(1 - y / (H * .52)) ** 3.4, 0, 1) ** .8
def arc(d, a0, a1, L):
    """A bend that opens from angle a0 to a1 over the length L: distance -> (forward, up)."""
    s = np.linspace(0, 2.2, 400); a = np.radians(a0 + (a1 - a0) * np.clip(s / L, 0, 1) ** .8); f = np.concatenate([[0], np.cumsum(np.cos(a[:-1]) * np.diff(s))]); u = np.concatenate([[0], np.cumsum(np.sin(a[:-1]) * np.diff(s))]); return np.interp(d, s, f), np.interp(d, s, u)
P = lambda x, y, z: np.stack([x, y, z], 1)

# ---- the open one, face down, flap away from the camera
M = Matrix.Translation((0, 0, 0)) @ Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation((0, -H, 0)); mine = []
mine.append(leaf([(y, W / 2, 0) for y in np.linspace(0, H, 30)], lambda x, y: P(x, y, .009 + 0 * x), white, name="front"))
mine.append(leaf([(y, W / 2 - .03, 0) for y in np.linspace(.03, H, 30)], lambda x, y: P(x, y, .013 + 0 * x), peach, thick=.003, name="lining"))
notch = .60 * H
def side(s):
    rows = [(y, 0, 0) for y in ()]
    for y in np.linspace(0, H - .012, 50):
        t = y / H; reach = 1.02 * (1 - abs(t - .5) / .5 * .93) if t > .5 else 1.02 - .04 * (1 - t / .5); reach = max(.05, reach); hw = reach / 2; rows.append((y, hw, s * (W / 2 - hw)))
    return rows
for s, up in ((-1, .000), (1, .004)): mine.append(leaf(side(s), lambda x, y, up=up: P(x, y, puff(x, y) + .010 + up), white, name="side"))
mine.append(leaf(triangle(W, .98, .10), lambda x, y: P(x, y, puff(x, y) + .021 + .010 * np.clip((y - .5) / .4, 0, 1)), white, name="bottom flap"))
def raised(x, y, lift=0.0, L=.30, a1=None): f, u = arc(np.maximum(y - H, 0), 6, a1 or p.flap, L); return P(x, H + f - lift * math.sin(math.radians(p.flap)) * np.clip((y - H) / .3, 0, 1), .009 + u + lift + .018 * np.abs(x) ** 2 * np.clip((y - H) / .4, 0, 1))
mine.append(leaf([(y, a, 0) for y, a, _ in triangle(W, FH, .13, H)], lambda x, y: raised(x, y), white, name="flap", nx=50))
mine.append(leaf([(y, a, 0) for y, a, _ in triangle(W - .02, FH, .13, H, inset=.075)], lambda x, y: raised(x, y, .005), peach, thick=.003, name="flap lining", nx=50))
# the letter, pulled out by p.out
LW, LH = 1.80, 1.80 * 2200 / 1720; q = T.sheet(LW, LH, letterm, thick=.007, wave=.0, n=110, name="letter"); ytop = H + p.out
def lay(a):
    x, y = a[:, 0] + .015, a[:, 1] - LH / 2 + ytop; yin = np.minimum(y, H - .10); f, u = arc(np.maximum(y - (H - .10), 0), 5, p.flap + 4, .34); lift = np.clip((y - .5) / .8, 0, 1) * .012
    return np.stack([x, yin + f, .020 + lift + a[:, 2] + u + .010 * np.sin(x * 2.1 + .6) * np.clip((y - H) / .4, 0, 1)], 1)
# what lies below the pocket's floor is folded away: the letter is folded once there
T.bend(q, lay); import bmesh
bm = bmesh.new(); bm.from_mesh(q.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, .06, 0), plane_no=(0, 1, 0), clear_inner=True); bm.to_mesh(q.data); bm.free(); mine.append(q)
for o in mine: o.matrix_world = M

# ---- the stack: sealed, every one a little different
def sealed(z, k, top=False):
    t = float(rng.uniform(.030, .046)); n, m = 46, 34; ux, uy = np.meshgrid(np.sin(np.linspace(-math.pi / 2, math.pi / 2, n)), np.sin(np.linspace(-math.pi / 2, math.pi / 2, m))); x, y = ux * W / 2, uy * H / 2; e = np.clip((1 - np.abs(ux) ** 9) * (1 - np.abs(uy) ** 9), 0, 1) ** .5
    body = t * (.60 + .40 * np.clip((1 - np.abs(ux) ** 3) * (1 - np.abs(uy) ** 3), 0, 1)); ph = rng.uniform(0, 6.28, 3); warp = .010 * np.sin(x * 2.2 + ph[0]) + .008 * np.sin(y * 2.9 + ph[1]) + .006 * np.sin((x + y) * 4 + ph[2])
    tilt = rng.normal(0, .004, 2); mid = z + t / 2 + warp * (0.5 if k < 3 else 1) + tilt[0] * x + tilt[1] * y; V = np.concatenate([np.stack([x, y, mid + body * e / 2], -1).reshape(-1, 3), np.stack([x, y, mid - body * e / 2], -1).reshape(-1, 3)]); F = []; N = n * m
    for a in range(m - 1):
        for b in range(n - 1): c = a * n + b; F += [(c, c + 1, c + n + 1, c + n), (N + c, N + c + n, N + c + n + 1, N + c + 1)]
    o = T.mesh(V, F, white, "sealed", sharp=0); parts = [o]
    if top: 
        zt = lambda x, y: np.interp(x, x[:1], x[:1]) * 0
        def on(x, y): u, v = x / (W / 2), y / (H / 2); return P(x, y, z + t / 2 + (.010 * np.sin(x * 2.2 + ph[0]) + .008 * np.sin(y * 2.9 + ph[1]) + .006 * np.sin((x + y) * 4 + ph[2])) + tilt[0] * x + tilt[1] * y + t / 2 * (.60 + .40 * np.clip((1 - np.abs(u) ** 3) * (1 - np.abs(v) ** 3), 0, 1)) + .009)
        parts.append(leaf([(H / 2 - .006 - y, a, 0) for y, a, _ in triangle(W - .03, 1.0, .12)][::-1], on, white, name="sealed flap", thick=.008))
    return parts, t
z = 0.0; drift = np.zeros(2); base = Matrix.Translation((p.sx, p.sy, 0)) @ Matrix.Rotation(math.radians(p.sturn), 4, "Z")
for k in range(int(p.n)):
    parts, t = sealed(z, k, k >= p.n - 2); drift = drift * .86 + rng.normal(0, .014, 2); d = drift + rng.normal(0, .012, 2); a = float(rng.normal(0, 1.1))
    if k in (int(p.n * .36), int(p.n * .71)): d = d + np.array((-.09, -.05)); a += 3.4
    for o in parts: o.matrix_world = base @ Matrix.Translation((d[0], d[1], 0)) @ Matrix.Rotation(math.radians(a), 4, "Z")
    z += t * .93
print("stack height", round(z, 2))
foc = M @ Vector((0, H + .35, .25)); T.cam(j.kind, (0, 0, .1), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
w = lambda *a: T.where(M @ Vector(a)); print("envelope corners", w(-W / 2, 0, 0), w(W / 2, 0, 0), w(-W / 2, H, 0), w(W / 2, H, 0), "tip", w(0, H + .85, .7), "center", w(0, H, .1), "stack", T.where((p.sx, p.sy, z / 2)))
T.finish(j.path, st)
