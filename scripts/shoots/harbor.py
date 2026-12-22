"""An oyster bar's afternoon and evening: eight setups. python harbor.py harbor <outdir> [samples] [width] [setup ...]"""
from kit import *

eve = sky("#232c4e", "#d99a86", 0.45, mid="#6b6590")
dusk = sky("#2b3766", "#f0a988", 0.6, mid="#8d7ba6")
marble = mat("#e6e4e1", 0.18, c2="#c9c8c9", scale=2.2, coat=0.5, detail=12)
walnut = wood("#3e291b", "#65452f", "x", 0.32, 3.2, 0.4)
brass = mat("#c9a052", 0.2, 1.0)
steel = mat("#c4c8cd", 0.2, 1.0)
navy = mat("#1f2c44", 0.9, c2="#27365200"[:7], scale=2, bump=0.12)
linen = weave("#ece7dc", "#f6f2e9")
black = mat("#17181c", 0.4)
china = mat("#f3f1ec", 0.14, coat=0.7)
clear = glass("#ffffff", 0.0, False)
paper = mat("#f5f1e8", 0.9)

ice = mat("#eaf3f8", 0.12, sss=0.0)
ib = ice.node_tree.nodes["Principled BSDF"]
ib.inputs["Transmission Weight"].default_value = 0.82
ib.inputs["IOR"].default_value = 1.31
shell_out = mat("#6d6a63", 0.85, c2="#a39d90", scale=22, bump=1.0, bscale=70, detail=10)
pearl = mat("#e9e6e0", 0.16, c2="#c9c5c6", scale=9, coat=0.8)
meat = mat("#bfb29a", 0.12, c2="#8f8470", scale=26, sss=0.35, coat=1.0)
frill = mat("#57524a", 0.2, coat=0.9, sss=0.1)
lemon_r = mat("#e8c33a", 0.45, bump=0.25, bscale=220, coat=0.2)
lemon_f = mat("#f2dc79", 0.2, c2="#f7e9a6", scale=30, sss=0.4, coat=0.8)


def oyster(x, y, z, a, s=1.0, seed=0, full=True):
    """A shucked oyster on its cup shell: ragged, deep at the hinge, wet."""
    R = random.Random(seed)
    ph = [R.uniform(0, 6) for _ in range(4)]
    def rim(q):
        e = 0.036 + 0.006 * math.sin(3 * q + ph[0]) + 0.004 * math.sin(5 * q + ph[1]) + 0.0025 * math.sin(11 * q + ph[2])
        return Vector((math.cos(q) * e * 1.42 + 0.004, math.sin(q) * e, 0))
    seg, rings = 56, 9
    objs = []
    for part in ("out", "in"):
        bm = bmesh.new()
        rows = []
        for r in range(rings + 1):
            u = r / rings
            row = []
            for k in range(seg):
                q = k / seg * math.tau
                p = rim(q) * (u if part == "out" else u * 0.965)
                d = (1 - u ** 2.4) * 0.019
                zz = -d + 0.0035 * math.sin(7 * q + ph[3]) * u * u + 0.002 * math.sin(17 * q) * u ** 3
                if part == "in":
                    zz += 0.0028
                row.append(bm.verts.new((p.x, p.y, zz + (R.gauss(0, 0.0009) if part == "out" else 0))))
            rows.append(row)
        for a_, b_ in zip(rows, rows[1:]):
            for k in range(seg):
                if a_ is rows[0]:
                    pass
                bm.faces.new([a_[k], a_[(k + 1) % seg], b_[(k + 1) % seg], b_[k]])
        o = put(bm, shell_out if part == "out" else pearl, True)
        objs.append(o)
    # the lip that joins them
    if full:
        bm = bmesh.new()
        rows = []
        for r in range(10):
            u = r / 9
            row = []
            for k in range(44):
                q = k / 44 * math.tau
                p = rim(q) * u * 0.74
                h = 0.0065 * math.sqrt(max(0, 1 - u ** 3)) + 0.0014 * math.sin(6 * q + 9 * u + ph[0]) * u
                row.append(bm.verts.new((p.x + 0.003, p.y, -0.0085 + h + 0.005 * u ** 4)))
            rows.append(row)
        for a_, b_ in zip(rows, rows[1:]):
            for k in range(44):
                bm.faces.new([a_[k], a_[(k + 1) % 44], b_[(k + 1) % 44], b_[k]])
        objs.append(put(bm, meat, True))
        fr = []
        for k in range(64):
            q = k / 64 * math.tau
            p = rim(q) * (0.71 + 0.03 * math.sin(k * 2.3))
            fr.append((p.x + 0.003, p.y, -0.0025 + 0.0012 * math.sin(k * 1.7)))
        objs.append(tube(fr, 0.0014, frill, 1, True))
        liquor = cyl((0.003, 0, -0.0052), (0.003, 0, -0.0048), 0.027, glass("#eef2ee", 0.0), seg=40)
        liquor.scale = (1.3, 0.95, 1)
        objs.append(liquor)
    e = place(objs, (x, y, z), a, (R.gauss(0, 0.07), R.gauss(0, 0.07)))
    objs[0].parent.scale = (s, s, s)
    return objs


def wedge(x, y, z, a, s=1.0):
    """A lemon wedge on its rind."""
    bm = bmesh.new()
    pts = [Vector((0.031 * math.cos(t), 0, 0.031 * math.sin(t))) for t in [math.pi * k / 16 for k in range(17)]]
    seg = 9
    rows = []
    for k in range(seg + 1):
        q = (k / seg - 0.5) * 1.05
        rows.append([bm.verts.new((p.x * 1.0 * (1.35 if True else 1), -p.z * math.cos(q), p.z * math.sin(q))) for p in pts])
    for a_, b_ in zip(rows, rows[1:]):
        for i in range(16):
            bm.faces.new([a_[i], a_[i + 1], b_[i + 1], b_[i]])
    rind = put(bm, lemon_r, True)
    rind.modifiers.new("t", "SOLIDIFY").thickness = 0.0025
    out = [rind]
    for k in (0, seg):
        q = (k / seg - 0.5) * 1.05
        bm = bmesh.new()
        vs = [bm.verts.new((p.x * 1.3, -p.z * 0.95 * math.cos(q), p.z * 0.95 * math.sin(q))) for p in pts]
        bm.faces.new(vs)
        out.append(put(bm, lemon_f))
    place(out, (x, y, z), a, (-0.5, 0))
    out[0].parent.scale = (s, s, s)
    return out


# ---------- the marble bar, afternoon
with set_("bar"):
    box(-3, -1.4, -0.05, 3, 0.7, 0, marble, 0.004)
    box(-4, 2.0, -1, 4, 2.1, 3, navy)
    # shelves far behind, bottles without labels
    for z in (0.35, 0.8):
        box(-2.2, 1.75, z, 2.2, 1.98, z + 0.03, walnut)
        for i in range(17):
            x = -2.0 + i * 0.25 + random.gauss(0, 0.03)
            c = random.choice(("#7b4a1d", "#2f5a3f", "#d6c7a2", "#a3401f", "#c9d3d8", "#8a6a2f"))
            h = random.uniform(0.2, 0.3)
            lathe([(0.001, 0), (0.036, 0), (0.038, 0.01), (0.038, h * 0.62), (0.014, h * 0.76), (0.013, h), (0.001, h)], mat(c, 0.08, coat=1), (x, 1.86, z + 0.03), 24)
oyobjs = []
with set_("oysters"):
    # a zinc tray of crushed ice
    lathe([(0.001, 0), (0.24, 0), (0.262, 0.035), (0.27, 0.036), (0.27, 0.04), (0.258, 0.04), (0.236, 0.005), (0.001, 0.005)], mat("#8e9298", 0.32, 1.0, c2="#a7abb0", scale=12), (0, 0, 0.0), 96)
    R = random.Random(8)
    for i in range(820):
        r, a = 0.238 * math.sqrt(R.random()), R.random() * math.tau
        x, y = r * math.cos(a), r * math.sin(a)
        s = R.uniform(0.006, 0.0145)
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=s)
        for v in bm.verts:
            v.co *= R.uniform(0.6, 1.25)
        o = put(bm, ice)
        o.location = (x, y, 0.022 + R.random() * 0.02 + 0.012 * (1 - r / 0.24))
        o.rotation_euler = (R.random() * 6, R.random() * 6, 0)
    for i in range(9):
        a = i / 9 * math.tau + 0.2
        oyobjs.append(oyster(0.165 * math.cos(a), 0.165 * math.sin(a), 0.062, a + math.pi, 1.15, i))
    for i in range(3):
        a = i / 3 * math.tau + 0.9
        oyobjs.append(oyster(0.066 * math.cos(a), 0.066 * math.sin(a), 0.068, a + math.pi, 1.1, 20 + i))
    lathe([(0.001, 0), (0.022, 0), (0.026, 0.026), (0.028, 0.027), (0.026, 0.028), (0.021, 0.004), (0.001, 0.004)], china, (0, 0, 0.055))
    cyl((0, 0, 0.074), (0, 0, 0.075), 0.0235, mat("#8c2f3a", 0.05, c2="#b04a52", scale=60, coat=1), seg=40)
    wedge(0.31, -0.13, 0.012, 0.6, 1.1)
    wedge(0.35, -0.05, 0.012, -0.4, 1.1)
with set_("shuck"):
    tw = weave("#e9e5dc", "#f4f1ea")
    soft(-0.17, -0.1, 0.0, 0.17, 0.12, 0.032, tw, 0.03, 3, 7)
    for y in (-0.06, -0.045, 0.07, 0.085):
        box(-0.171, y, 0.0, 0.171, y + 0.006, 0.0395, mat("#2f4f86", 0.9)) if False else None
    R = random.Random(5)
    for i in range(13):
        a = R.random() * 6
        o = oyster(-0.29 + R.gauss(0, 0.075), 0.17 + R.gauss(0, 0.05), 0.02 + 0.016 * (i % 3), a, 1.2, 40 + i, False)
shobjs = []
with set_("shuck"):
    # one unopened, on the towel, and the knife at its hinge
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
    for v in bm.verts:
        n_ = noise.noise(v.co * 2.2) * 0.16 + noise.noise(v.co * 7) * 0.06
        ridge = 0.05 * math.sin(v.co.x * 22 + 5 * noise.noise(v.co * 3))
        v.co = Vector((v.co.x * 0.062, v.co.y * 0.043, v.co.z * (0.02 if v.co.z > 0 else 0.026))) * (1 + n_ + ridge * (1 - abs(v.co.z)))
    o = put(bm, shell_out, True)
    o.location = (0.02, 0.0, 0.06)
    o.rotation_euler = (0.08, 0.05, 0.3)
    shobjs = [o]
    k = [prism([(0, -0.0085), (0.052, -0.0065), (0.064, 0.0), (0.052, 0.0065), (0, 0.0085)], -0.0014, 0.0014, steel, "y", 0.001), lathe([(0.001, 0), (0.0095, 0), (0.0115, 0.006), (0.0165, 0.03), (0.0175, 0.055), (0.013, 0.085), (0.001, 0.092)], wood("#9a6a3c", "#c08c58", "z", 0.35, 9, 0.5), (0, 0, 0), 40)]
    k[1].rotation_euler = (0, -math.pi / 2, 0)
    place(k, (0.074, 0.02, 0.064), 0.36, (0, -0.1))
    k[0].parent.rotation_euler = (math.pi / 2, 0.12, 0.36 + math.pi)
    for i, (x, y) in enumerate(((0.25, 0.1), (0.27, -0.045), (0.37, 0.04))):
        oyster(x, y, 0.026, 0.8 + i, 1.2, 60 + i)

# ---------- a plate at the pass
cruobjs = []
with set_("crudo"):
    lathe([(0.001, 0.004), (0.075, 0.004), (0.085, 0.0), (0.09, 0.004), (0.14, 0.017), (0.143, 0.019), (0.14, 0.021), (0.088, 0.0085), (0.001, 0.0085)], mat("#2d3340", 0.35, c2="#3a4150", scale=40, coat=0.3), (0, 0, 0), 96)
    fish = mat("#f0d9cf", 0.16, c2="#e3a497", scale=10, sss=0.5, coat=0.9, stretch=(3, 0.6, 1))
    for i in range(7):
        a = -0.9 + i * 0.3
        o = soft(-0.03, -0.016, 0, 0.03, 0.016, 0.0055, fish, 0.004, 2, 30)
        o.location = (0.012 + 0.052 * math.sin(a) * 1.15, -0.004 + 0.036 * math.cos(a * 1.4) - 0.015, 0.0095 + 0.0022 * i)
        o.rotation_euler = (0.16, 0.05, -a * 0.8 + 1.2)
        cruobjs.append(o)
    rad = mat("#fbf6f4", 0.2, sss=0.4, coat=0.6)
    pink = mat("#d2476a", 0.35, coat=0.4)
    R = random.Random(2)
    for i in range(8):
        x, y = 0.055 * math.sin(i * 0.9), 0.03 * math.cos(i * 1.7)
        e = [cyl((0, 0, 0), (0, 0, 0.0008), 0.0125, rad, seg=32), tube([(0.0127 * math.cos(k / 16 * math.tau), 0.0127 * math.sin(k / 16 * math.tau), 0.0004) for k in range(16)], 0.0007, pink, 0, True)]
        place(e, (x, y, 0.027 + R.random() * 0.004), 0, (R.gauss(0, 0.6), R.gauss(0, 0.5)))
    herb = mat("#4f7d33", 0.5, c2="#79a44a", scale=30, sss=0.2)
    for i in range(16):
        crown((0.06 * math.sin(i * 1.3), 0.034 * math.cos(i * 2.1), 0.03), 0.009, herb, 16, 0.0045, 0.5, 4)
    oil = mat("#7f9a22", 0.03, coat=1, sss=0.2)
    for i in range(26):
        a, r = R.random() * math.tau, R.uniform(0.07, 0.1)
        ball((r * math.cos(a), r * math.sin(a), 0.0085), R.uniform(0.0015, 0.0055), oil, (1, 1, 0.22), sub=3)
    for i in range(60):
        ball((R.gauss(0, 0.04), R.gauss(0, 0.026), 0.028), 0.0007, china, sub=1)
    # the pass: a rail of blank tickets behind
    box(-0.8, 0.5, 0.28, 0.8, 0.52, 0.31, steel, 0.003)
    for i in range(5):
        box(-0.5 + i * 0.22, 0.49, 0.1, -0.38 + i * 0.22, 0.492, 0.29, paper, 0.0003)

# ---------- the drink
drinkobjs = []
with set_("drink"):
    g = lathe([(0.001, 0), (0.036, 0), (0.0365, 0.0015), (0.012, 0.005), (0.0045, 0.012), (0.0038, 0.03), (0.0038, 0.088), (0.006, 0.096), (0.03, 0.118), (0.047, 0.137), (0.0515, 0.152), (0.0508, 0.152), (0.0462, 0.138), (0.029, 0.1198), (0.004, 0.099), (0.001, 0.0985)], clear, (0, 0, 0), 96)
    lq = lathe([(0.001, 0.099), (0.004, 0.0993), (0.0288, 0.12), (0.0445, 0.1365), (0.0452, 0.139), (0.001, 0.139)], glass("#fdf8ea", 0.0, False), (0, 0, 0), 96)
    twist = [(0.03 * math.cos(t) * (0.6 + t * 0.06) - 0.012, 0.012 * math.sin(t), 0.139 + 0.004 * t) for t in [k * 0.45 for k in range(12)]]
    tw = ribbon(twist, 0.008, lemon_r, 0.0012)
    drinkobjs = [g, tw]
    # a jigger, a bowl of lemons, a folded cloth
    lathe([(0.001, 0.034), (0.006, 0.034), (0.021, 0.0), (0.022, 0.0), (0.008, 0.036), (0.0185, 0.082), (0.0175, 0.082), (0.006, 0.038), (0.001, 0.038)], brass, (0.17, 0.09, 0), 48)
    lathe([(0.001, 0), (0.05, 0), (0.085, 0.05), (0.09, 0.052), (0.082, 0.052), (0.048, 0.006), (0.001, 0.006)], china, (-0.26, 0.18, 0), 64)
    for i, (x, y, z) in enumerate(((-0.29, 0.17, 0.045), (-0.23, 0.2, 0.045), (-0.26, 0.15, 0.052), (-0.255, 0.18, 0.086))):
        o = ball((x, y, z), 0.029, lemon_r, (1.25, 1, 1), 0.05, 4)
        o.rotation_euler = (0.3 * i, 0.4 * i, i)

# ---------- the room, and the long table
def chair(x, y, a, m):
    p = []
    for dx in (-0.19, 0.19):
        for dy, h in ((-0.19, 0.44), (0.19, 0.84)):
            p.append(cyl((dx, dy, 0), (dx * 0.94, dy * (1.05 if dy > 0 else 0.95), h), 0.014, m, seg=14))
    p.append(soft(-0.22, -0.21, 0.43, 0.22, 0.21, 0.49, mat("#7a3b2e", 0.5, coat=0.15), 0.004))
    p.append(box(-0.2, 0.185, 0.62, 0.2, 0.21, 0.84, m, 0.012))
    place(p, (x, y, 0), a)


def candle(x, y, z, k=1.0):
    lathe([(0.001, 0), (0.028, 0), (0.032, 0.005), (0.034, 0.07), (0.0325, 0.07), (0.0305, 0.007), (0.001, 0.007)], glass("#ffd9b0", 0.05), (x, y, z), 32)
    cyl((x, y, z + 0.006), (x, y, z + 0.034), 0.027, mat("#fbeedb", 0.5, sss=0.6), seg=32)
    ball((x, y, z + 0.052), 0.0065, glow("#ffb45e", 60), (1, 1, 2.2), sub=3)
    lamp((x, y, z + 0.075), 1.5 * k, "#ffab5c", 0.02)


def wineglass(x, y, z, s=1.0):
    lathe([(r * s, h * s) for r, h in ((0.001, 0), (0.034, 0), (0.034, 0.0015), (0.006, 0.005), (0.0038, 0.02), (0.0038, 0.085), (0.012, 0.095), (0.036, 0.125), (0.04, 0.15), (0.034, 0.2), (0.0333, 0.2), (0.039, 0.15), (0.035, 0.1265), (0.001, 0.0985))], glass("#ffffff"), (x, y, z), 32)


def cover(x, y, z, a, name=None):
    """One place at the table; the card has a guest's name on it."""
    p = [lathe([(0.001, 0), (0.085, 0), (0.13, 0.013), (0.132, 0.015), (0.128, 0.0155), (0.084, 0.004), (0.001, 0.004)], china, (0, 0, 0), 48)]
    p.append(soft(-0.035, -0.09, 0.012, 0.035, 0.09, 0.022, linen, 0.003, 2))
    for dx in (-0.165, 0.165, 0.185):
        p.append(box(dx - 0.004, -0.1, 0, dx + 0.004, 0.06, 0.002, steel, 0.001))
        p.append(box(dx - 0.009, 0.05, 0, dx + 0.009, 0.1, 0.002, steel, 0.004))
    c = []
    if name:
        q = box(-0.045, 0, 0, 0.045, 0.0008, 0.042, paper)
        q.location = (0, 0.165, 0.001)
        q.rotation_euler = (-0.35, 0, 0)
        t = text(name, 0.024, black, (0, 0.1605, 0.013), (math.pi / 2 - 0.35, 0, 0), "caveat-latin-600-normal", 0.0001, "CENTER")
        c = [q, t]
        p += c
    place(p, (x, y, z), a)
    return c


ROOMZ = 0.0
with set_("room"):
    for i in range(44):
        x = -4.4 + i * 0.2
        box(x, -4, -0.05, x + 0.197, 7, 0.0, wood("#4b3423", "#6e4e36", "y", 0.4, 4), 0.002) if i < 0 else None
    box(-4.5, -4, -0.05, 4.5, 7, 0, wood("#4b3423", "#6e4e36", "y", 0.36, 3, 0.2))
    box(-4.5, 6, 0, 4.5, 6.1, 3.4, mat("#22304a", 0.9, c2="#2a3a57", bump=0.1))
    box(-4.5, 5.96, 0, 4.5, 6, 1.1, walnut, 0.004)
    for i in range(12):
        box(-4.4 + i * 0.75, 5.93, 0.12, -3.75 + i * 0.75, 5.97, 1.0, walnut, 0.02)
    box(4.5, -4, 0, 4.6, 7, 3.4, mat("#22304a", 0.9))
    # windows to the harbor on the left
    for y in (-0.6, 1.4, 3.4, 5.4):
        box(-4.56, y - 0.12, 0, -4.4, y + 0.12, 3.4, walnut)
    box(-4.56, -4, 0, -4.4, 7, 0.75, walnut)
    box(-4.56, -4, 2.7, -4.4, 7, 3.4, walnut)
    box(-4.5, -4, 3.4, 4.5, 7, 3.5, mat("#2b2f3b", 0.9))
    box(-30, -20, -0.6, -4.8, 60, -0.55, mat("#31406a", 0.12, bump=0.25, bscale=3))
    for i in range(40):
        ball((-26 - random.random() * 3, random.uniform(-6, 40), random.uniform(0.1, 1.8)), 0.05, glow("#ffc07a", 30), sub=1)
    # banquette, mirror, lamps
    soft(-3.9, 5.2, 0.12, 3.9, 5.9, 0.46, mat("#7a3b2e", 0.42, coat=0.2, bump=0.05), 0.01)
    for i in range(13):
        soft(-3.9 + i * 0.6, 5.68, 0.46, -3.32 + i * 0.6, 5.94, 1.02, mat("#7a3b2e", 0.42, coat=0.2, bump=0.05), 0.006, 2)
    for x in (-2.4, 0, 2.4):
        cyl((x, 5.9, 1.9), (x, 5.75, 1.9), 0.012, brass)
        ball((x, 5.72, 1.92), 0.075, glow("#ffd2a0", 6), sub=3)
        lamp((x, 5.6, 1.92), 14, "#ffbd80", 0.08)
    for x, y in ((-2.6, 4.7), (-0.9, 4.7), (0.9, 4.7), (2.6, 4.7), (-2.9, 2.4), (-0.6, 2.2), (1.9, 2.5), (-1.7, 0.2), (1.0, 0.1)):
        rnd = y < 4
        if rnd:
            cyl((x, y, 0.71), (x, y, 0.75), 0.42, linen, seg=64, bevel=0.006)
            lathe([(0.42, 0.75), (0.43, 0.7), (0.445, 0.5), (0.45, 0.46)], linen, (x, y, 0), 64)
            for a in (0.5, 0.5 + math.pi):
                chair(x + 0.62 * math.cos(a), y + 0.62 * math.sin(a), a - math.pi / 2, walnut)
        else:
            box(x - 0.36, y - 0.34, 0.71, x + 0.36, y + 0.34, 0.75, linen, 0.006)
            chair(x, y - 0.62, math.pi, walnut)
        cyl((x, y, 0), (x, y, 0.71), 0.03, black)
        candle(x, y, 0.75, 1.6)
        for a in (0.5, 0.5 + math.pi):
            dx, dy = (0.24 * math.cos(a), 0.24 * math.sin(a)) if rnd else (0, 0.2 * (1 if a < 1 else -1))
            lathe([(0.001, 0), (0.075, 0), (0.11, 0.01), (0.075, 0.004), (0.001, 0.004)], china, (x + dx, y + dy, 0.751), 32)
            wineglass(x + dx * 0.6 + 0.12, y + dy * 0.7 + 0.08, 0.751)
rmobjs = []
with set_("room"):
    rmobjs = [box(0.9, 0.0, 0.752, 1.1, 0.2, 0.86, glass("#ffffff"))]
cards, twobjs = [], []
with set_("twelve"):
    box(-3, -6, -0.05, 3, 8, 0, wood("#4b3423", "#6e4e36", "y", 0.36, 3, 0.2))
    grn = mat("#2c3f45", 0.9, c2="#344a51", bump=0.1)
    box(-2.6, 5.0, 0, 2.6, 5.1, 3.2, grn)
    for x in (-2.6, 2.6):
        box(x - 0.05, -6, 0, x + 0.05, 5, 3.2, grn)
    for x in (-1.5, 0.2):
        box(x, 4.95, 1.0, x + 1.3, 4.99, 2.4, walnut, 0.01)
        box(x + 0.06, 4.93, 1.06, x + 1.24, 4.96, 2.34, glow("#30406e", 0.9))
        box(x + 0.63, 4.9, 1.0, x + 0.67, 4.95, 2.4, walnut)
    box(-0.55, -1.9, 0.7, 0.55, 3.3, 0.745, linen, 0.008)
    for x in (-0.56, 0.548):
        box(x, -1.9, 0.44, x + 0.012, 3.3, 0.74, linen, 0.004)
    box(-0.55, -1.915, 0.44, 0.55, -1.9, 0.74, linen, 0.004)
    names = ["Anna", "Ravi", "Gus", "Lena", "Theo", "Mum", "Joan", "Priya", "Cal", "Noor", "Dad", "Ines"]
    for i in range(6):
        y = -1.5 + i * 0.86
        for s_ in (-1, 1):
            cards.append(cover(s_ * 0.37, y, 0.746, -s_ * math.pi / 2 * -1 if False else (math.pi / 2 if s_ > 0 else -math.pi / 2), names[i * 2 + (s_ > 0)]))
            chair(s_ * 0.92, y, -s_ * math.pi / 2, walnut)
            wineglass(s_ * 0.24, y + 0.2, 0.746)
    herb2 = mat("#5b6f45", 0.7, c2="#86975f", scale=8)
    flow = mat("#e9c9b8", 0.6, c2="#f4e6da", scale=20, sss=0.4)
    for i in range(6):
        y = -1.1 + i * 0.86
        lathe([(0.001, 0), (0.03, 0), (0.036, 0.05), (0.022, 0.085), (0.02, 0.085), (0.03, 0.05), (0.001, 0.01)], mat("#c9b59d", 0.4, coat=0.4), (0, y, 0.746), 32)
        crown((0, y, 0.88), 0.085, herb2, 260, 0.02, 0.7, 8)
        crown((0, y, 0.9), 0.08, flow, 130, 0.017, 0.7, 6)
        candle(0.0, y - 0.42, 0.746, 1.7)
        twobjs.append(box(-0.1, y - 0.1, 0.75, 0.1, y + 0.1, 0.76, linen))
    for y in (-0.6, 1.0, 2.6):
        cyl((0, y, 1.85), (0, y, 3.2), 0.006, black)
        lathe([(0.17, 0), (0.05, 0.12), (0.001, 0.13)], brass, (0, y, 1.75), 48)
        lamp((0, y, 1.74), 20, "#ffc48a", 0.05)

# ---------- the patio
patobjs = []
with set_("patio"):
    box(-9, -8, -0.1, 9, 12, 0, mat("#6d5a50", 0.85, c2="#84705f", scale=5, bump=0.4))
    brick = mat("#7d4637", 0.95, c2="#955a48", scale=7, bump=0.7, bscale=24)
    box(-6, 5, 0, 6, 5.2, 3.6, brick)
    for z in range(24):
        box(-6, 4.985, z * 0.15, 6, 5.0, z * 0.15 + 0.012, mat("#a4968a", 0.95))
    for x in (-3.4, 0.0, 3.4):
        box(x - 0.8, 4.94, 0.4 if x else 0, x + 0.8, 5.0, 2.5, black, 0.01)
        box(x - 0.72, 4.92, 0.48 if x else 0.05, x + 0.72, 4.96, 2.42, glow("#ffb469", 0.7))
        for k in (-0.24, 0.24):
            box(x + k - 0.02, 4.9, 0.48 if x else 0.05, x + k + 0.02, 4.95, 2.42, black)
    box(-6, 4.2, 2.85, 6, 5.0, 2.92, mat("#1f2c44", 0.8))
    for i in range(3):
        y0 = 4.6 - i * 2.2
        a, b = Vector((-5, y0, 2.9)), Vector((5, y0 - 1.6, 3.0))
        pts = []
        for k in range(23):
            u = k / 22
            p = a.lerp(b, u) + Vector((0, 0, -0.55 * math.sin(u * math.pi) - 0.1 * math.sin(u * math.pi * 4) ** 2))
            pts.append(p)
            if k % 2:
                ball(p + Vector((0, 0, -0.06)), 0.032, glow("#ffc887", 28), (1, 1, 1.3), sub=2)
                if k % 4 == 1:
                    lamp(p + Vector((0, 0, -0.1)), 6, "#ffb870", 0.05)
        tube(pts, 0.005, black, 1)
    for x, y in ((-2.4, 2.9), (0.0, 2.2), (2.5, 3.0), (-1.3, 0.2), (1.5, 0.3)):
        cyl((x, y, 0.71), (x, y, 0.735), 0.34, marble, seg=64, bevel=0.004)
        lathe([(0.001, 0), (0.2, 0), (0.2, 0.015), (0.02, 0.05), (0.02, 0.71), (0.001, 0.71)], black, (x, y, 0), 32)
        candle(x + 0.05, y, 0.735, 1.3)
        for a in (0.3, 0.3 + math.pi):
            chair(x + 0.6 * math.cos(a), y + 0.6 * math.sin(a), a - math.pi / 2, black)
        wineglass(x - 0.13, y + 0.1, 0.735)
        patobjs.append(box(x - 0.2, y - 0.2, 0.7, x + 0.2, y + 0.2, 0.71, marble)) if (x, y) == (0.0, 2.2) else None
    gr = mat("#3f5c3a", 0.7, c2="#5f7f4c", scale=5)
    for x in (-4.6, -1.7, 1.7, 4.6):
        box(x - 0.45, 4.3, 0, x + 0.45, 4.7, 0.5, black, 0.02)
        crown((x, 4.5, 0.85), 0.52, gr, 2600, 0.05, 0.8, 14)

# ---------- one candle
with set_("candle"):
    box(-3, -1.4, -0.05, 3, 1.4, 0, walnut, 0.004)
    candle(0, 0, 0.0, 0.7)
    R = random.Random(9)
    for i in range(36):
        ball((R.uniform(-3.2, 3.2), R.uniform(3, 7), R.uniform(-0.3, 2.2)), R.uniform(0.02, 0.04), glow(R.choice(("#ffb45e", "#ff8f5a", "#ffd9a0", "#a9b6ff")), 22), sub=2)
    box(-9, 8, -2, 9, 8.1, 6, mat("#141a2e", 1.0))

with set_("afternoon"):
    area((-1.7, 0.9, 1.3), (0, 0, 0), 1.2, 0.9, 44, "#eef3ff")
    area((1.6, -1.2, 1.3), (0, 0, 0.05), 1.2, 1.2, 14, "#ffd9b0")
    lamp((0.6, 1.4, 1.2), 14, "#ffb870", 0.08)
with set_("barnight"):
    area((-1.1, 0.7, 0.9), (0, 0, 0.1), 0.6, 0.6, 9, "#ffd2a0")
    area((1.0, -0.5, 0.7), (0, 0, 0.1), 0.5, 0.9, 3.0, "#a9b6ff")
    for i in range(6):
        lamp((-1.7 + i * 0.7, 1.7, 0.72), 3.0, "#ffb060", 0.05)
with set_("houselights"):
    area((-6, 2, 2.4), (0, 2, 0.8), 6, 2.0, 120, "#8d9be0")
with set_("privlights"):
    area((0, -3.4, 2.7), (0, 1, 0.8), 2, 1.4, 34, "#8d9be0")

setup("oysters", ["bar", "oysters", "afternoon"], [
    T((0.02, -0.98, 0.72), (0.01, 0.0, 0.03), 52, 4.5, 0.55),
    T((-0.1, -0.52, 0.27), (0.0, -0.05, 0.06), 48, 3.2, 0.55),
    T((0.0, -0.12, 0.95), (0.0, 0.0, 0.0), 44, 0, 0.55),
], keep=[o for g in oyobjs[9:] for o in g[:1]], world=eve)
setup("shuck", ["bar", "shuck", "afternoon"], [
    T((0.1, -0.66, 0.4), (0.0, 0.02, 0.03), 46, 4, 0.60),
    T((0.0, -0.44, 0.2), (0.03, 0.0, 0.05), 48, 3.4, 0.60),
    T((0.32, -0.66, 0.42), (0.12, 0.0, 0.03), 46, 4, 0.60),
], keep=shobjs, world=eve)
setup("crudo", ["bar", "crudo", "afternoon"], [
    T((0.0, -0.62, 0.36), (0.0, 0.01, 0.012), 56, 4, 0.60),
    T((0.1, -0.3, 0.16), (0.005, -0.004, 0.02), 54, 3.4, 0.60),
    T((0.0, -0.06, 0.62), (0.0, 0.0, 0.0), 50, 0, 0.60),
], keep=cruobjs, world=eve)
setup("drink", ["bar", "drink", "barnight"], [
    T((0.0, -0.78, 0.2), (0.0, 0.0, 0.082), 60, 2.8, 1.50),
    T((-0.08, -0.46, 0.24), (0.0, 0.0, 0.115), 60, 2.8, 1.50),
    T((0.26, -0.72, 0.17), (0.02, 0.03, 0.08), 56, 2.8, 1.50),
], keep=drinkobjs, world=eve)
setup("room", ["room", "houselights"], [
    T((1.9, -2.6, 1.5), (-0.3, 3.4, 0.98), 28, 0, 1.45),
    T((0.1, -1.5, 1.15), (0.9, 0.3, 0.8), 36, 3.2, 1.45),
    T((3.2, 0.2, 1.4), (-2.6, 4.2, 0.95), 30, 0, 1.45),
], keep=rmobjs, world=dusk)
setup("twelve", ["twelve", "privlights"], [
    T((0.0, -3.5, 1.65), (0, 1.0, 0.88), 34, 0, 0.95),
    T((-0.95, -2.4, 1.25), (0.15, 0.2, 0.78), 36, 4, 0.95),
    T((0.52, -1.95, 1.05), (0.1, -0.3, 0.76), 40, 3.4, 0.95),
], keep=twobjs[1:3], out={"names": [o for c in cards for o in c[:1]]}, world=eve)
setup("patio", ["patio"], [
    T((-0.4, -3.6, 1.6), (0, 3.0, 1.5), 30, 0, 0.6),
    T((1.3, -1.6, 1.25), (-0.2, 3.0, 1.15), 36, 3.6, 0.6),
    T((-1.6, 0.9, 1.15), (0.3, 2.5, 0.85), 38, 3.2, 0.6),
], keep=patobjs, world=dusk)
setup("candle", ["candle"], [
    T((0.0, -0.75, 0.16), (0.02, 0, 0.06), 56, 1.6, 0.35),
    T((0.03, -0.42, 0.11), (0.0, 0, 0.045), 60, 1.8, 0.35),
    T((-0.1, -1.1, 0.24), (0.1, 0, 0.1), 50, 1.4, 0.35),
], world=eve)
run()
