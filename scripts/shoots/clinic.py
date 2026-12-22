"""A dental practice before the doors open: eight setups, no patients. python clinic.py clinic <outdir> [samples] [width] [setup ...]"""
from kit import *

morn = sky("#bcd3ea", "#f6e9d8", 1.0)
sunup = sky("#6f95d2", "#ffd2b0", 0.9, mid="#c3b6d6")
low = sky("#33406e", "#e9b49a", 0.5, mid="#8f86ab")
white = mat("#f3f1ec", 0.9, c2="#f7f5f1", scale=2, bump=0.05)
teal = mat("#6f9a99", 0.92, c2="#7ba6a4", scale=2, bump=0.05)
trim = mat("#ffffff", 0.4)
oak = wood("#bb9160", "#d8b382", "x", 0.45, 3.6, 0.15)
shell = mat("#fbfaf7", 0.22, coat=0.6)
metal = mat("#c8ccd0", 0.22, 1.0)
pad = mat("#2b6a6f", 0.42, c2="#31757a", scale=10, bump=0.05, bscale=90)
black = mat("#17181c", 0.4)
paper = mat("#f8f6f0", 0.9)
ink = mat("#1f3a40", 0.7)
enamel = mat("#f6f0e2", 0.14, c2="#efe6d2", scale=12, sss=0.35, coat=0.9)
gum = mat("#d98c8a", 0.25, c2="#cf7d7d", scale=14, sss=0.3, coat=0.7, bump=0.1, bscale=60)
stone = mat("#e7dfcf", 0.8, c2="#ded4c1", scale=10)

# ---------- the operatory
chobjs = []
with set_("op"):
    planks(-3.6, 3.6, -4.5, 3.6, "#c9ad87", "#dcc3a0", 0.2, 0.5)
    room(7, 3.4, 2.9, white, mat("#c9ad87"), [(-1.2, 2.6, 0.45, 2.55)], trim, bars=(3, 0), back=teal)
    prof = [(-1.05, 0.62), (-0.6, 0.72), (-0.1, 0.62), (0.3, 0.6), (0.62, 0.78), (0.98, 1.06), (1.22, 1.24)]
    for (x0, z0), (x1, z1) in zip(prof, prof[1:]):
        L = math.hypot(x1 - x0, z1 - z0)
        o = soft(-L / 2 - 0.03, -0.3, -0.07, L / 2 + 0.03, 0.3, 0.07, pad, 0.006)
        o.location, o.rotation_euler = ((x0 + x1) / 2, 1.4, (z0 + z1) / 2 + 0.05), (0, -math.atan2(z1 - z0, x1 - x0), 0)
        chobjs.append(o)
        o2 = box(-L / 2 - 0.02, -0.27, -0.13, L / 2 + 0.02, 0.27, -0.05, shell, 0.03)
        o2.location, o2.rotation_euler = o.location, o.rotation_euler
    soft(1.2, 1.26, 1.26, 1.44, 1.54, 1.42, pad, 0.004)
    for y in (1.02, 1.78):
        soft(0.12, y - 0.045, 0.86, 0.62, y + 0.045, 0.94, pad, 0.002)
        cyl((0.3, y, 0.6), (0.3, y, 0.88), 0.02, metal)
    box(-0.2, 1.15, 0.05, 0.55, 1.65, 0.55, shell, 0.12, 6)
    box(-0.6, 1.05, 0, 0.8, 1.75, 0.05, shell, 0.02)
    cyl((1.3, 2.4, 0), (1.3, 2.4, 2.1), 0.028, metal)
    cyl((1.3, 2.4, 2.08), (0.8, 1.5, 1.98), 0.02, metal)
    o = box(-0.2, -0.09, -0.04, 0.2, 0.09, 0.04, shell, 0.035, 6)
    o.location, o.rotation_euler = (0.72, 1.38, 1.93), (0, 0.35, 0.2)
    cyl((-0.28, 2.2, 0), (-0.28, 2.2, 0.95), 0.02, metal)
    box(-0.55, 2.0, 0.95, 0.0, 2.35, 0.975, metal, 0.008)
    lathe([(0.001, 0.44), (0.2, 0.44), (0.21, 0.5), (0.19, 0.54), (0.001, 0.55)], pad, (1.7, 0.5, 0))
    cyl((1.7, 0.5, 0.05), (1.7, 0.5, 0.45), 0.022, metal)
    for i in range(5):
        cyl((1.7, 0.5, 0.07), (1.7 + 0.24 * math.cos(i * 1.257), 0.5 + 0.24 * math.sin(i * 1.257), 0.04), 0.012, metal)
    box(0.3, 2.95, 0.12, 3.4, 3.4, 0.86, oak, 0.004)
    for i in range(5):
        box(0.92 + i * 0.62, 2.94, 0.14, 0.926 + i * 0.62, 2.96, 0.84, mat("#6e5638"))
    box(0.26, 2.9, 0.86, 3.42, 3.4, 0.9, shell, 0.006)
    box(0.9, 3.34, 1.35, 2.9, 3.4, 1.39, oak)
    for i, c in enumerate(("#ffffff", "#dfe9e8", "#2b6a6f", "#ffffff", "#c9ad87")):
        lathe([(0.001, 0), (0.06, 0), (0.065, 0.14 + 0.04 * (i % 2)), (0.001, 0.15 + 0.04 * (i % 2))], mat(c, 0.4), (1.15 + i * 0.36, 3.2, 0.9))
    plant(-2.6, 2.7, 1.5, mat("#ffffff", 0.5), mat("#3d6b46", 0.45, c2="#588a5b"), 24)
with set_("ceiling"):
    box(0.62, 1.32, 1.875, 0.82, 1.44, 1.885, glow("#fff4dc", 5))

# ---------- the bench: white stone under window light
with set_("bench"):
    box(-2, -1.0, -0.05, 2, 0.7, 0, mat("#eceae6", 0.22, c2="#e0ddd8", scale=1.8, coat=0.4, detail=12), 0.004)
    box(-3, 1.5, -1, 3, 1.6, 2.4, teal)


def tooth(w, d, h, m, kind="molar", seed=0):
    """One crown: a rounded block, with cusps if it chews."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=9, use_grid_fill=True)
    for v in bm.verts:
        p = v.co.copy()
        n = p.normalized()
        s = 0.55
        q = p * (1 - s) + n * s * 1.18
        z = q.z
        k = 1 - 0.12 * max(0, -z) - (0.1 if kind == "molar" else 0.42) * max(0, z) ** 2
        x, y = q.x * k, q.y * (k if kind == "molar" else (1 - 0.62 * max(0, z)))
        if kind == "molar" and z > 0.35:
            z += 0.1 * (math.cos(x * 4.2) * math.cos(y * 4.2)) * -1 * (z - 0.35) - 0.16 * math.exp(-(x * x * 6 + y * y * 2.2)) * 1.2
            z += 0.09 * (abs(x) * abs(y)) * 2
        v.co = Vector((x * w / 2, y * d / 2, z * h / 2))
    o = put(bm, m, True)
    s = o.modifiers.new("s", "SUBSURF")
    s.levels = s.render_levels = 1
    return o


# half an arch, large, the way a demonstration model is: three crowns joined, floss under the middle one
brobjs = []
with set_("model"):
    MZ = 0.075
    def arch(t):
        """0 is the front, 1 the back molar."""
        a = -0.25 + t * 1.42
        return Vector((-0.17 + 0.19 * math.sin(a) + 0.13 * t ** 2, -0.02 - 0.17 * math.cos(a) + 0.2, 0)), a + 0.35 * t * 0
    pts = [arch(i / 60)[0] for i in range(61)]
    # the gum: a swept ridge on a plinth
    bm = bmesh.new()
    prev = None
    for i, p in enumerate(pts):
        q = pts[min(60, i + 1)] - pts[max(0, i - 1)]
        q.normalize()
        n = Vector((-q.y, q.x, 0))
        r = []
        for u, z in ((-0.046, 0.0), (-0.046, 0.03), (-0.04, 0.052), (-0.024, 0.067), (0, 0.071 + 0.002 * math.sin(i * 1.05)), (0.024, 0.067), (0.04, 0.052), (0.046, 0.03), (0.046, 0.0)):
            r.append(bm.verts.new(p + n * u + Vector((0, 0, z))))
        if prev:
            for j in range(8):
                bm.faces.new([prev[j], prev[j + 1], r[j + 1], r[j]])
        else:
            bm.faces.new(r)
        prev = r
    bm.faces.new(prev)
    put(bm, gum, True)
    ts = [(0.03, 0.036, 0.024, 0.066, "front"), (0.15, 0.032, 0.026, 0.06, "front"), (0.275, 0.036, 0.034, 0.066, "front"), (0.4, 0.036, 0.042, 0.054, "molar"), (0.525, 0.037, 0.044, 0.052, "molar"), (0.675, 0.05, 0.05, 0.05, "molar"), (0.85, 0.052, 0.052, 0.048, "molar")]
    porc = mat("#fdfaf3", 0.08, sss=0.2, coat=1.0)
    for i, (t, w, d, h, k) in enumerate(ts):
        p, _ = arch(t)
        p2, _ = arch(min(1, t + 0.02))
        p1, _ = arch(max(0, t - 0.02))
        v = p2 - p1
        br = 3 <= i <= 5
        o = tooth(w * (1.2 if 3 <= i <= 5 else 1.08), d, h, porc if br else enamel, k)
        o.location = p + Vector((0, 0, MZ + (0.022 if i != 4 else 0.0255)))
        o.rotation_euler = (0, 0, math.atan2(v.y, v.x))
        if br:
            brobjs.append(o)
    # joined where they touch
    for a, b in ((0.4, 0.525), (0.525, 0.675)):
        m_ = (arch(a)[0] + arch(b)[0]) / 2
        ball(m_ + Vector((0, 0, MZ + 0.026)), 0.0125, porc, (1, 1, 0.8), sub=3)
with set_("floss"):
    # the threader has gone under; the floss hugs the underside of the false tooth
    c, _ = arch(0.525)
    c1, _ = arch(0.54)
    d = (c1 - arch(0.51)[0]).normalized()
    n = Vector((-d.y, d.x, 0))
    fl = mat("#69c0c4", 0.5, sss=0.2)
    g = d * 0.021
    path = [c - n * 0.2 + g + Vector((0, 0, 0.17)), c - n * 0.1 + g + Vector((0, 0, 0.115)), c - n * 0.036 + g * 1.0 + Vector((0, 0, 0.0755)), c + g * 0.6 + Vector((0, 0, 0.0735)), c + n * 0.036 + g * 0.8 + Vector((0, 0, 0.0755)), c + n * 0.1 + g + Vector((0, 0, 0.12)), c + n * 0.19 + g + Vector((0, 0, 0.2))]
    brobjs.append(tube(path, 0.0016, fl, 3))
with set_("floss2"):
    path = [c - n * 0.2 - d * 0.02 + Vector((0, 0, 0.13)), c - n * 0.08 - d * 0.02 + Vector((0, 0, 0.09)), c - n * 0.036 - d * 0.018 + Vector((0, 0, 0.0755)), c - d * 0.01 + Vector((0, 0, 0.0735)), c + n * 0.036 - d * 0.018 + Vector((0, 0, 0.0755)), c + n * 0.1 - d * 0.02 + Vector((0, 0, 0.1)), c + n * 0.19 - d * 0.02 + Vector((0, 0, 0.15))]
    brobjs.append(tube(path, 0.0016, mat("#69c0c4", 0.5, sss=0.2), 3))
with set_("model"):
    box(0.24, -0.14, 0, 0.33, -0.09, 0.022, mat("#dff0f0", 0.2, coat=0.6), 0.008, 5)
    cyl((0.24, -0.02, 0.012), (0.4, 0.03, 0.012), 0.0025, metal)

# ---------- sports guards, one for each team color
gdobjs = []


def guard(x, y, z, a, c, s=1.0):
    m = mat(c, 0.22, sss=0.35, coat=0.5)
    bm = bmesh.new()
    prev = None
    N = 44
    for i in range(N + 1):
        t = -1 + 2 * i / N
        ang = t * 1.42
        p = Vector((0.033 * math.sin(ang), 0.006 - 0.036 * math.cos(ang) + 0.012 * abs(t) ** 3, 0)) * 1.0
        nrm = Vector((math.sin(ang), -math.cos(ang), 0))
        w = 0.0065 + 0.0022 * abs(t)
        hO = 0.0165 - 0.004 * abs(t) + 0.0009 * math.cos(i * 1.57)
        hI = 0.0125 - 0.002 * abs(t)
        ring = [(w, 0.0), (w + 0.0012, hO * 0.5), (w * 0.86, hO), (w * 0.52, hO), (w * 0.36, 0.0034), (-w * 0.3, 0.003), (-w * 0.6, hI), (-w * 0.92, hI), (-w, 0.004), (-w * 0.8, 0.0)]
        r = [bm.verts.new(p + nrm * u + Vector((0, 0, zz))) for u, zz in ring]
        if prev:
            for j in range(len(r)):
                bm.faces.new([prev[j], prev[(j + 1) % len(r)], r[(j + 1) % len(r)], r[j]])
        else:
            bm.faces.new(r)
        prev = r
    bm.faces.new(list(reversed(prev)))
    o = put(bm, m, True)
    q = o.modifiers.new("s", "SUBSURF")
    q.levels = q.render_levels = 2
    o.location, o.rotation_euler, o.scale = (x, y, z), (0, 0, a), (s, s, s)
    return o


with set_("guards"):
    box(-0.5, -0.24, 0, 0.5, 0.24, 0.004, mat("#f2efe8", 0.9), 0.001)
    cols = ["#1f6fb8", "#d8462f", "#f0b429", "#2f9e6b", "#7a55c7", "#e8772e"]
    for i, c_ in enumerate(cols):
        gdobjs.append(guard(-0.225 + (i % 3) * 0.225, 0.095 - (i // 3) * 0.19, 0.005, 0.06 * (-1) ** i, c_, 1.75))
with set_("case"):
    lathe([(0.001, 0), (0.05, 0), (0.054, 0.006), (0.054, 0.02), (0.05, 0.02), (0.048, 0.004), (0.001, 0.004)], mat("#1f6fb8", 0.4, coat=0.4), (0.46, 0.05, 0.004), 48)
    tube([(0.44, -0.16, 0.012), (0.36, -0.2, 0.012), (0.44, -0.24, 0.02), (0.53, -0.2, 0.012), (0.5, -0.12, 0.012), (0.44, -0.16, 0.014)], 0.0035, mat("#d8462f", 0.8), 2)
    cyl((0.44, -0.155, 0.012), (0.47, -0.125, 0.012), 0.014, black, 0.012, bevel=0.003)

# ---------- the quiet room
qtobjs = []
with set_("quiet"):
    planks(-3.2, 3.2, -4.2, 3.0, "#b2946c", "#c9ab83", 0.2, 0.5)
    room(5.6, 2.8, 2.7, mat("#4f6f78", 0.92, c2="#577882", bump=0.05), mat("#b2946c"), [(0.1, 1.5, 0.9, 2.2)], mat("#5f7f88", 0.6), bars=(0, 0), back=mat("#3f5e68", 0.92))
    # the blind is down
    for i in range(26):
        box(-2.86, 0.06, 0.92 + i * 0.05, -2.8, 1.54, 0.922 + i * 0.05 + 0.034, mat("#e9dfcf", 0.8), 0.002).rotation_euler = (0, 0, 0)
    for (x0, z0), (x1, z1) in zip(prof, prof[1:]):
        L = math.hypot(x1 - x0, z1 - z0)
        o = soft(-L / 2 - 0.03, -0.3, -0.07, L / 2 + 0.03, 0.3, 0.07, pad, 0.006)
        o.location, o.rotation_euler = ((x0 + x1) / 2, 1.2, (z0 + z1) / 2 + 0.05), (0, -math.atan2(z1 - z0, x1 - x0), 0)
        o2 = box(-L / 2 - 0.02, -0.27, -0.13, L / 2 + 0.02, 0.27, -0.05, shell, 0.03)
        o2.location, o2.rotation_euler = o.location, o.rotation_euler
    box(-0.2, 0.95, 0.05, 0.55, 1.45, 0.55, shell, 0.12, 6)
    # a weighted blanket folded over the leg rest
    bl = mat("#8f86b8", 0.95, c2="#9d95c4", scale=6, sheen=0.5, bump=0.25, bscale=140)
    for i in range(9):
        for j in range(5):
            u = -0.92 + i * 0.105
            z = 0.79 + (0.1 - abs(u + 0.55) * 0.16) * 1.0 - 0.02
            o = soft(-0.056, -0.066, -0.022, 0.056, 0.066, 0.026, bl, 0.003, 2)
            y = 0.92 + j * 0.135
            z2 = z - (0.05 if j in (0, 4) else 0)
            o.location, o.rotation_euler = (u, y, z2), (0.5 * (1 if j == 0 else -1 if j == 4 else 0) * 1.0, 0.16 * (1 if u < -0.55 else -1), 0)
            qtobjs.append(o)
    # a small table: headphones, dark glasses, a lamp turned low
    box(-1.75, 1.7, 0.62, -1.05, 2.2, 0.65, oak, 0.008)
    for x in (-1.68, -1.12):
        for y in (1.77, 2.13):
            cyl((x, y, 0), (x, y, 0.62), 0.016, oak)
    lathe([(0.001, 0), (0.07, 0), (0.075, 0.03), (0.03, 0.06), (0.025, 0.2), (0.001, 0.2)], mat("#e9dfcf", 0.5, coat=0.3), (-1.55, 2.04, 0.65), 48)
    lathe([(0.13, 0), (0.09, 0.16), (0.086, 0.16), (0.126, 0)], mat("#ffe6c0", 0.9, sss=0.5), (-1.55, 2.04, 0.83), 48)
    ball((-1.55, 2.04, 0.89), 0.035, glow("#ffc07a", 14), sub=3)
    lamp((-1.55, 2.04, 0.9), 7, "#ffb870", 0.05)
    hp = [(-1.27 + 0.085 * math.cos(q), 1.95, 0.72 + 0.1 * math.sin(q)) for q in [k / 10 * math.pi for k in range(11)]]
    tube(hp, 0.011, mat("#d9dde3", 0.4, coat=0.3), 3)
    for s in (-1, 1):
        o = lathe([(0.001, 0), (0.04, 0), (0.046, 0.012), (0.046, 0.026), (0.03, 0.034), (0.001, 0.034)], mat("#2b6a6f", 0.6), (-1.27 + s * 0.085, 1.95, 0.705), 40)
        o.rotation_euler = (0, s * -math.pi / 2, 0)
    for s in (-1, 1):
        o = ball((-1.3 + s * 0.034, 1.79, 0.672), 0.028, mat("#1c1730", 0.06, coat=1), (1, 0.28, 0.8), sub=4)
    plant(2.2, 2.2, 1.2, mat("#d9d3c8", 0.5), mat("#3d6b46", 0.45, c2="#588a5b"), 18)

# ---------- instruments, sealed until they are needed
pcobjs = []
with set_("pouch"):
    box(-0.32, -0.2, 0, 0.32, 0.2, 0.006, metal, 0.003)
    box(-0.33, -0.21, 0, 0.33, -0.2, 0.014, metal, 0.003)
    box(-0.33, 0.2, 0, 0.33, 0.21, 0.014, metal, 0.003)
    box(-0.33, -0.2, 0, -0.32, 0.2, 0.014, metal, 0.003)
    box(0.32, -0.2, 0, 0.33, 0.2, 0.014, metal, 0.003)
    blue = mat("#c9dcec", 0.6, c2="#d6e5f1")

    def tool(k):
        p = [cyl((-0.05, 0, 0), (0.05, 0, 0), 0.0042, metal, bevel=0.001, seg=16)]
        for i in range(9):
            p.append(cyl((-0.034 + i * 0.008, 0, 0), (-0.032 + i * 0.008, 0, 0), 0.0047, metal, seg=16))
        for s in (-1, 1):
            if k == "mirror" and s > 0:
                p.append(tube([(0.05, 0, 0), (0.07, 0, 0), (0.084, 0.003, 0.0)], 0.0016, metal, 1))
                o = cyl((0.094, 0.006, -0.001), (0.094, 0.006, 0.001), 0.0115, metal, seg=40, bevel=0.0004)
                p.append(o)
            else:
                p.append(tube([(s * 0.05, 0, 0), (s * 0.063, 0, 0), (s * 0.072, 0.005, 0), (s * 0.08, -0.004 if k == "probe" else 0.004, 0), (s * 0.087, 0.0, 0)], 0.0013, metal, 1))
        return p
    for i, k in enumerate(("mirror", "probe", "scaler")):
        x = -0.2 + i * 0.2
        b_ = box(-0.068, -0.16, 0, 0.068, 0.16, 0.0012, blue, 0.0004)
        t_ = tool(k)
        q = place(t_, (0, 0.0, 0.008), math.pi / 2)
        film = box(-0.058, -0.128, 0.0012, 0.058, 0.128, 0.0016, mat("#a9c6de", 0.12, c2="#bdd4e6", scale=9, coat=1.0, bump=0.35, bscale=16))
        seal = [box(-0.068, s * 0.146 - 0.012, 0.0012, 0.068, s * 0.146 + 0.012, 0.0022, mat("#9fc0dc", 0.5), 0.0004) for s in (-1, 1)]
        dot = [box(-0.05, 0.139, 0.0022, -0.03, 0.152, 0.0026, mat("#4d3b63", 0.7)), text("STERILE", 0.0085, ink, (-0.02, 0.1425, 0.0024), font="Geist", depth=0.0001)]
        place([b_, film, *seal, *dot, t_[0].parent], (x, 0.0, 0.0065), 0.03 * (i - 1))
        if i == 1:
            pcobjs = [b_]

# ---------- the front desk, and the screen nobody should publish
dkobjs, names = [], []
with set_("desk"):
    planks(-3.2, 3.2, -4.2, 3.0, "#c9ad87", "#dcc3a0", 0.2, 0.5)
    room(6.4, 3.0, 2.8, white, mat("#c9ad87"), [(0.0, 2.2, 0.5, 2.4)], trim, bars=(1, 0), back=teal)
    box(-1.5, 0.55, 0, 1.7, 1.25, 0.74, oak, 0.01)
    for i in range(20):
        box(-1.48 + i * 0.16, 0.53, 0.04, -1.48 + i * 0.16 + 0.152, 0.552, 0.72, oak, 0.004)
    box(-1.6, 0.45, 0.74, 1.8, 1.35, 0.78, shell, 0.01)
    # a vase, a bell, a bowl of small brushes
    lathe([(0.001, 0), (0.05, 0), (0.07, 0.08), (0.04, 0.19), (0.045, 0.21), (0.04, 0.21), (0.036, 0.19), (0.001, 0.02)], mat("#2b6a6f", 0.3, coat=0.6), (-0.95, 0.85, 0.78), 48)
    for i in range(9):
        a = i * 0.7
        tip = (-0.95 + 0.2 * math.cos(a), 0.85 + 0.18 * math.sin(a), 1.22 + 0.12 * math.sin(i * 2.3))
        tube([(-0.95, 0.85, 0.96), (-0.95 + 0.07 * math.cos(a), 0.85 + 0.06 * math.sin(a), 1.1), tip], 0.0035, mat("#6d7a45", 0.9), 1)
        crown(tip, 0.06, mat(("#f3d3c4", "#f7ece0", "#e9b9a8")[i % 3], 0.6, sss=0.4), 70, 0.024, 0.8, 4)
    dkobjs = [lathe([(0.001, 0), (0.045, 0), (0.046, 0.006), (0.04, 0.03), (0.02, 0.045), (0.005, 0.05), (0.005, 0.06), (0.001, 0.061)], mat("#c9a052", 0.2, 1.0), (-0.3, 0.66, 0.78), 48)]
    lathe([(0.001, 0), (0.05, 0), (0.09, 0.05), (0.095, 0.055), (0.086, 0.055), (0.046, 0.008), (0.001, 0.008)], shell, (0.02, 0.72, 0.78), 48)
    for i in range(6):
        cyl((0.0 + 0.012 * i, 0.7 + 0.01 * i, 0.8 + 0.004 * i), (0.06 - 0.02 * i, 0.77, 0.9), 0.0045, mat(("#e8772e", "#1f6fb8", "#2f9e6b", "#7a55c7", "#d8462f", "#f0b429")[i], 0.4))
    # letters on the wall
    text("Welcome in", 0.24, mat("#f8f4ea", 0.6), (-0.66, 2.975, 1.72), (math.pi / 2, 0, 0), "caveat-latin-600-normal", 0.008)
with set_("screen"):
    m_ = [box(-0.29, -0.014, 0.0, 0.29, 0.014, 0.35, black, 0.008), box(-0.278, -0.0155, 0.012, 0.278, -0.0135, 0.338, glow("#f4f7fb", 1.1)), cyl((0, 0.03, -0.1), (0, 0.02, 0.1), 0.016, metal), box(-0.11, -0.07, -0.118, 0.11, 0.09, -0.108, metal, 0.004)]
    R = random.Random(3)
    lab = []
    for j in range(4):
        for i in range(5):
            if R.random() < 0.2:
                continue
            x, z = -0.262 + j * 0.135, 0.272 - i * 0.056
            m_.append(box(x, -0.0165, z - 0.044, x + 0.125, -0.0155, z, glow(("#bfe0de", "#d9d0f0", "#f4d8c4")[(i + j) % 3], 1.0), 0.003))
            nm = R.choice(("Okafor, J.", "Lind, S.", "Reyes, M.", "Tran, K.", "Bauer, P.", "Shah, A."))
            t_ = text(nm, 0.0155, mat("#1f3a40", 0.9), (x + 0.007, -0.0168, z - 0.018), (math.pi / 2, 0, 0), "Geist", 0.0001)
            m_.append(t_)
            m_.append(text(R.choice(("crown", "recall", "new", "filling")), 0.011, mat("#40605f", 0.9), (x + 0.007, -0.0168, z - 0.035), (math.pi / 2, 0, 0), "Geist", 0.0001))
    place(m_, (0.78, 0.95, 0.9), 0.1)
    names = [m_[1]]

# ---------- brushes in a glass by a window
brshobjs = []
with set_("brushes"):
    lathe([(0.001, 0), (0.036, 0), (0.04, 0.004), (0.042, 0.1), (0.0395, 0.1), (0.0375, 0.008), (0.001, 0.008)], glass("#f2fbfb", 0.0, False), (0, 0, 0), 64)
    for i, (c, a, l) in enumerate((("#2b6a6f", 0.2, 0.18), ("#e8a07a", 2.2, 0.178), ("#8f86b8", 4.1, 0.182), ("#f0b429", 5.2, 0.13))):
        m = mat(c, 0.3, coat=0.5)
        bs = Vector((-0.02 * math.cos(a), -0.02 * math.sin(a), 0.012))
        tp = Vector((0.036 * math.cos(a), 0.036 * math.sin(a), 0.1))
        d_ = (tp - bs).normalized()
        e = bs + d_ * l
        tube([bs, bs + d_ * l * 0.45, e - d_ * 0.03, e], 0.0046, m, 2)
        h = []
        h.append(box(-0.0062, -0.0035, -0.002, 0.0062, 0.0025, 0.03, m, 0.002))
        for u in range(5):
            for v_ in range(9):
                h.append(cyl(((-0.0044 + u * 0.0022), 0.002, 0.001 + v_ * 0.0033), ((-0.0044 + u * 0.0022), 0.0125 + 0.0012 * math.sin(v_), 0.001 + v_ * 0.0033), 0.0009, mat("#ffffff" if (v_ // 3) % 2 == 0 else "#9fd3d2", 0.7), seg=6))
        place(h, e, a + math.pi / 2)
        h[0].parent.rotation_mode = "QUATERNION"
        h[0].parent.rotation_quaternion = d_.to_track_quat("Z", "Y")
        brshobjs += h[:1]
    # a tube, squeezed from the middle, and its cap
    tb = [soft(-0.075, -0.022, 0, 0.055, 0.022, 0.026, mat("#f6f4ee", 0.35, coat=0.4), 0.006, 2, 14), cyl((0.055, 0, 0.012), (0.067, 0, 0.012), 0.008, shell), box(-0.02, -0.0225, 0.004, 0.03, 0.0225, 0.0264, mat("#2b6a6f", 0.35, coat=0.4), 0.01)]
    place(tb, (0.14, -0.06, 0), -0.35)

# ---------- the foothills from the waiting room
with set_("view"):
    box(-4, -4, -0.05, 4, 1.42, 0.0, mat("#c9ad87", 0.5, c2="#dcc3a0", scale=6))
    for x in (-1.5, 0.0, 1.5):
        box(x - 0.03, 1.4, 0.2, x + 0.03, 1.5, 2.6, trim, 0.004)
    box(-1.6, 1.38, 0.1, 1.6, 1.52, 0.2, trim, 0.004)
    box(-1.6, 1.38, 2.6, 1.6, 1.52, 2.7, trim, 0.004)
    box(-4, 1.42, 0.12, -1.52, 1.5, 3.4, white)
    box(1.52, 1.42, 0.12, 4, 1.5, 3.4, white)
    box(-1.52, 1.42, 2.68, 1.52, 1.5, 3.4, white)
    box(-4, 1.42, -1, 4, 1.5, 0.12, white)
    # a bench with a cushion, a plant
    box(-1.3, 0.75, 0.38, 1.3, 1.25, 0.43, oak, 0.01)
    soft(-1.25, 0.78, 0.42, 1.25, 1.22, 0.52, weave("#6f9a99", "#83adab"), 0.008)
    plant(1.15, 0.95, 0.55, mat("#e9dfcf", 0.6), mat("#3d6b46", 0.45, c2="#588a5b"), 16, 0.52)
    # ridges, one behind the other, paler with distance
    for i, (c_, y, h, f) in enumerate((("#5d6f5a", 60, 2.5, 0.05), ("#6f7f86", 110, 9, 0.03), ("#8b97b0", 170, 20, 0.02), ("#a9b3cd", 260, 36, 0.013))):
        bm = bmesh.new()
        lo, hi = [], []
        for k in range(220):
            x = -240 + k * 2.2 * 1.0
            z = h * (0.55 + 0.75 * (noise.noise(Vector((x * f, i * 9.1, 0))) + 0.45 * noise.noise(Vector((x * f * 3.1, i * 4.0, 2))) + 0.18 * noise.noise(Vector((x * f * 9, i * 4.0, 5)))))
            lo.append(bm.verts.new((x, y, -30)))
            hi.append(bm.verts.new((x, y, z)))
        for k in range(219):
            bm.faces.new([lo[k], lo[k + 1], hi[k + 1], hi[k]])
        put(bm, glow(c_, 0.75))
    box(-240, 20, -2.5, 240, 60, -2, mat("#7f8a55", 1.0, c2="#98a066", scale=0.6))

with set_("sunny"):
    sun(196, 28, 5.0, "#ffe7c4", 0.8)
    area((-3.3, 0.7, 1.6), (1, 1, 0.8), 3.4, 2.0, 110, "#eef4ff")
with set_("benchlight"):
    area((-0.9, 0.55, 0.75), (0, 0, 0.03), 0.8, 0.6, 15, "#fff4e4")
    area((0.9, -0.5, 0.7), (0, 0, 0.03), 0.7, 0.7, 4.5, "#c4d6ff")
with set_("benchsun"):
    sun(152, 26, 4.6, "#ffe0b4", 0.7)
    area((0.9, -0.7, 0.8), (0, 0, 0.05), 0.8, 0.8, 5, "#cfe0ff")
with set_("hush"):
    area((-2.7, 0.8, 1.6), (0, 1, 0.8), 1.2, 1.0, 10, "#ffd9a8")
    area((1.6, -2.2, 2.0), (0, 1, 0.8), 1.6, 1.4, 18, "#7f8fe0")

setup("chair", ["op", "sunny"], [
    T((-1.1, -2.9, 1.45), (0.35, 1.7, 0.98), 28, 0, 0.2),
    T((-1.35, 0.0, 1.35), (0.5, 1.6, 0.98), 32, 0, 0.2),
    T((1.0, -0.9, 1.5), (0.3, 1.6, 0.95), 32, 0, 0.2),
], keep=chobjs[2:], world=morn)
setup("bridge", ["bench", "model", "benchlight"], [
    T((0.1, -0.5, 0.4), (-0.02, 0.05, 0.06), 46, 5, 0.0),
    T((0.1, -0.36, 0.28), (-0.03, 0.05, 0.085), 52, 5, 0.0, add=("floss2",)),
    T((0.06, -0.3, 0.24), (-0.035, 0.05, 0.088), 54, 4, 0.0, add=("floss",)),
], keep=brobjs[:3], world=morn)
setup("guards", ["bench", "guards", "benchsun"], [
    T((0.0, -0.32, 0.82), (0.0, -0.01, 0), 42, 0, 0.0),
    T((-0.25, -0.52, 0.32), (-0.02, -0.01, 0.0), 46, 4, 0.0),
    T((0.18, -0.4, 0.26), (0.02, -0.05, 0.0), 48, 3.4, 0.0, add=("case",)),
], keep=gdobjs[4:5] + gdobjs[1:2], world=morn)
setup("quiet", ["quiet", "hush"], [
    T((0.4, -2.7, 1.4), (-0.3, 1.4, 0.9), 28, 0, 1.7),
    T((-1.7, -0.5, 1.35), (-0.5, 1.3, 0.8), 32, 0, 1.6),
    T((-1.05, 0.65, 1.05), (-1.42, 1.95, 0.76), 40, 3.2, 1.1),
], keep=qtobjs[10:35], world=low)
setup("pouch", ["bench", "pouch", "benchlight"], [
    T((0.0, -0.36, 0.6), (0.0, 0.0, 0.0), 48, 5, 0.1),
    T((-0.14, -0.34, 0.26), (0.0, 0.01, 0.0), 46, 4, 0.1),
    T((0.03, -0.14, 0.36), (0.02, 0.02, 0.0), 48, 5, 0.1),
], keep=pcobjs, world=morn)
setup("desk", ["desk", "screen", "sunny"], [
    T((-0.1, -2.5, 1.5), (0.05, 1.2, 1.12), 32, 0, 0.2),
    T((0.75, -0.9, 1.4), (0.25, 1.0, 0.98), 36, 5, 0.2),
    T((-0.75, -0.6, 1.1), (-0.42, 0.85, 0.92), 44, 4, 0.2),
], keep=dkobjs, out={"names": names}, world=morn)
setup("brushes", ["bench", "brushes", "benchsun"], [
    T((0.05, -0.62, 0.2), (0.015, 0, 0.09), 56, 4, 0.1),
    T((-0.14, -0.34, 0.24), (0.0, 0, 0.12), 56, 3.6, 0.1),
    T((0.3, -0.5, 0.16), (0.04, 0, 0.08), 54, 3.6, 0.1),
], keep=brshobjs, world=morn)
setup("view", ["view", "sunny"], [
    T((0.0, -2.3, 1.35), (0.0, 1.4, 1.25), 30, 0, 0.0),
    T((-0.9, -1.0, 1.3), (0.5, 1.4, 1.2), 32, 0, 0.0),
    T((0.75, -0.6, 1.0), (0.95, 1.2, 0.95), 36, 0, 0.0),
], world=sunup)
run()
