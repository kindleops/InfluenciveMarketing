"""An employment law office before the first call: eight setups, no lawyer in sight. python law.py law <outdir> [samples] [width] [setup ...]"""
from kit import *

day = sky("#a9bcd6", "#efe0cf", 0.85)
late = sky("#3b466f", "#eab08e", 0.6, mid="#9a88aa")
walnut = wood("#4a3020", "#6e4b33", "x", 0.36, 3.4, 0.3)
oak = wood("#a67c50", "#c69c6d", "x", 0.45, 3.6, 0.15)
wall = mat("#d9d6d0", 0.95, c2="#e2dfd9", scale=2, bump=0.08, bscale=26)
deep = mat("#39405e", 0.92, c2="#424a6a", scale=2, bump=0.08)
black = mat("#17181c", 0.4)
matte = mat("#22242a", 0.7, bump=0.06)
steel = mat("#c2c6cb", 0.22, 1.0)
brass = mat("#c9a052", 0.22, 1.0)
paper = mat("#f6f3ea", 0.9)
ink = mat("#20284a", 0.7)
HAND, SANS = "reenie-beanie-latin-400-normal", "Geist"


def rule(x0, x1, y, z, m, w=0.0006):
    return box(x0, y - w / 2, z, x1, y + w / 2, z + 0.0001, m)


# ---------- the room where it is filmed
with set_("office"):
    planks(-3.4, 3.4, -4.5, 3.4, "#8a6442", "#a97f58", 0.15, 0.4)
    room(6.8, 3.0, 3.0, wall, mat("#8a6442"), [(-1.6, -0.2, 0.7, 2.6), (0.6, 2.0, 0.7, 2.6)], mat("#f2efe8", 0.5), bars=(1, 2), back=deep)
    # shelves of plain volumes
    for z in (0.75, 1.17, 1.59, 2.01, 2.43):
        box(0.9, 2.66, z, 3.2, 2.98, z + 0.03, walnut)
        x = 0.95
        while x < 3.1:
            w = 0.03 + random.random() * 0.04
            if random.random() < 0.1:
                x += 0.1
            box(x, 2.7, z + 0.03, x + w, 2.92, z + 0.03 + 0.25 + random.random() * 0.1, mat(random.choice(("#6a2f2c", "#2a3f56", "#c2ae86", "#3f5145", "#80643c", "#d6d0c1", "#4b4f68")), 0.7), 0.004)
            x += w + 0.002
    for x in (0.87, 3.2):
        box(x, 2.66, 0.0, x + 0.03, 2.98, 2.75, walnut)
    box(0.87, 2.62, 0.0, 3.23, 2.98, 0.72, walnut, 0.006)
    plant(-2.5, 2.3, 1.7, mat("#cfc9bd", 0.7), mat("#33513a", 0.45, c2="#4a6d4c"), 24)
seatobjs = []


def armchair(x, y, a, m):
    p = [soft(-0.33, -0.3, 0.28, 0.33, 0.3, 0.46, m, 0.01), soft(-0.35, 0.2, 0.32, 0.35, 0.38, 0.94, m, 0.012), soft(-0.42, -0.3, 0.26, -0.31, 0.34, 0.66, m, 0.006), soft(0.31, -0.3, 0.26, 0.42, 0.34, 0.66, m, 0.006)]
    p += [cyl((dx, dy, 0), (dx * 0.92, dy * 0.92, 0.3), 0.017, walnut, 0.022, 14) for dx in (-0.34, 0.34) for dy in (-0.24, 0.3)]
    place(p, (x, y, 0), a)
    return p


with set_("seat"):
    lea = mat("#7c4a30", 0.42, c2="#8e593b", scale=12, bump=0.14, bscale=90)
    seatobjs = armchair(0.25, 1.5, -0.12, lea)
    # side table with water; a lavalier laid over the arm
    cyl((1.05, 1.5, 0.52), (1.05, 1.5, 0.545), 0.22, walnut, seg=48, bevel=0.004)
    cyl((1.05, 1.5, 0), (1.05, 1.5, 0.52), 0.016, brass)
    cyl((1.05, 1.5, 0), (1.05, 1.5, 0.014), 0.15, brass, seg=40)
    lathe([(0.001, 0), (0.03, 0), (0.034, 0.1), (0.0325, 0.1), (0.029, 0.006), (0.001, 0.006)], glass("#ffffff"), (1.02, 1.47, 0.545), 32)
    # the camera in the foreground and a soft light on a stand
with set_("rig"):
    cx, cy, cz = -0.52, -0.92, 1.2
    c = [box(-0.065, -0.05, -0.045, 0.065, 0.04, 0.045, matte, 0.01), box(-0.03, -0.04, 0.04, 0.03, 0.03, 0.068, matte, 0.008), cyl((0, 0.04, 0), (0, 0.17, 0), 0.036, matte, 0.041, bevel=0.003), cyl((0, 0.168, 0), (0, 0.172, 0), 0.034, mat("#0c1026", 0.05, coat=1), seg=40)]
    # the flip screen shows the empty chair, framed high
    c += [box(-0.12, -0.054, -0.035, -0.004, -0.05, 0.035, black, 0.003), box(-0.114, -0.056, -0.03, -0.01, -0.0535, 0.03, glow("#c9b9a6", 0.7)), box(-0.082, -0.0565, -0.03, -0.044, -0.0555, 0.006, glow("#7c4a30", 0.6), 0.004)]
    place(c, (cx, cy, cz), -0.3)
    for a in (0.4, 2.5, 4.6):
        cyl((cx, cy, cz - 0.05), (cx + 0.42 * math.cos(a), cy + 0.42 * math.sin(a), 0), 0.013, matte)
    lx, ly = 1.75, -0.35
    s = [box(-0.42, -0.02, -0.3, 0.42, 0.1, 0.3, matte, 0.02), box(-0.4, 0.1, -0.28, 0.4, 0.105, 0.28, glow("#ffeeda", 3.2))]
    place(s, (lx, ly, 1.95), 0.72, (-0.25, 0))
    cyl((lx, ly, 0), (lx, ly, 1.95), 0.014, matte)
    for a in (0.2, 2.3, 4.4):
        cyl((lx, ly, 0.3), (lx + 0.36 * math.cos(a), ly + 0.36 * math.sin(a), 0), 0.01, matte)
with set_("mic"):
    # a small microphone clipped where the lapel would be
    p = [cyl((0, 0, 0), (0, 0, 0.018), 0.005, matte, bevel=0.001), ball((0, 0, 0.02), 0.0065, mat("#2b2d33", 0.9, bump=0.8, bscale=500), sub=3)]
    place(p, (0.0, 1.13, 0.69), 0, (0.3, 0))
    tube([(0.0, 1.13, 0.69), (-0.03, 1.1, 0.6), (-0.1, 1.08, 0.5), (-0.16, 1.02, 0.36), (-0.1, 0.9, 0.1), (0.1, 0.8, 0.01)], 0.0018, matte)

# ---------- the desk
with set_("desk"):
    box(-1.4, -0.9, -0.05, 1.4, 0.7, 0, walnut, 0.006)
    box(-3, 1.6, -1, 3, 1.7, 2.4, deep)
quobjs = []
with set_("pad"):
    yellow = mat("#f1e2a4", 0.9)
    box(-0.108, -0.14, 0, 0.108, 0.14, 0.012, yellow, 0.001)
    box(-0.108, 0.128, 0.0005, 0.108, 0.1445, 0.0135, mat("#7a2f34", 0.6), 0.001)
    for i in range(17):
        rule(-0.107, 0.107, 0.108 - i * 0.0145, 0.0121, mat("#9fb6d6", 0.9), 0.0004)
    rule(-0.0785, -0.0779, 0.0, 0.0121, mat("#d88a8a", 0.9), 0.256)
    for i, s in enumerate(("Can they cut", "my hours after", "I complained?")):
        quobjs.append(text(s, 0.0385, ink, (-0.07, 0.068 - i * 0.0435, 0.0123), (0, 0, 0.015), HAND, 0.0001))
with set_("pad2"):
    for i, s in enumerate(("asked 3 times this week", "one minute. plain words.")):
        text(s, 0.021, mat("#a03c32", 0.7), (-0.066, -0.068 - i * 0.024, 0.0123), (0, 0, 0.02), HAND, 0.0001)
with set_("pad"):
    pen = [cyl((0, 0, 0), (0.105, 0, 0), 0.0047, mat("#1e2947", 0.25, coat=0.6), bevel=0.001), cyl((0.105, 0, 0), (0.118, 0, 0), 0.0045, steel, 0.0014), cyl((-0.004, 0, 0), (0, 0, 0), 0.0045, brass), box(0.0, -0.001, 0.004, 0.034, 0.001, 0.0062, brass, 0.0005)]
    place(pen, (0.03, -0.115, 0.0175), 0.5)
    lathe([(0.001, 0), (0.034, 0), (0.038, 0.01), (0.04, 0.088), (0.0375, 0.088), (0.0355, 0.012), (0.001, 0.01)], mat("#e9e4da", 0.3, coat=0.4), (-0.24, 0.12, 0), 48)
    cyl((-0.24, 0.12, 0.072), (-0.24, 0.12, 0.074), 0.036, mat("#2a1a12", 0.08, coat=1), seg=40)
    o = box(-0.09, -0.15, 0, 0.09, 0.15, 0.012, deep, 0.003)
    o.location, o.rotation_euler = (0.29, 0.06, 0), (0, 0, -0.16)

# ---------- a pay stub, a specimen
stobjs = []
with set_("stub"):
    p = [box(-0.13, -0.09, 0, 0.13, 0.09, 0.0006, paper)]
    ln = mat("#c9ccd8", 0.9)
    head = mat("#e3e6f1", 0.9)
    p.append(box(-0.122, 0.06, 0.0006, 0.122, 0.082, 0.0008, head))
    p.append(text("EARNINGS STATEMENT", 0.0085, ink, (-0.117, 0.0675, 0.0009), font=SANS, depth=0.0001))
    p.append(text("SPECIMEN", 0.0085, mat("#a03c32", 0.8), (0.117, 0.0675, 0.0009), font=SANS, depth=0.0001, align="RIGHT"))
    rows = (("", "HOURS", "RATE", "AMOUNT"), ("Regular", "40.00", "22.00", "880.00"), ("Overtime", "9.50", "22.00", "209.00"), ("Gross", "49.50", "", "1,089.00"))
    for i, r in enumerate(rows):
        y = 0.043 - i * 0.021
        p.append(rule(-0.122, 0.122, y - 0.0075, 0.0007, ln))
        for j, c in enumerate(r):
            if c:
                p.append(text(c, 0.0068 if i == 0 else 0.0112, ink, ((-0.117, 0.018, 0.066, 0.117)[j], y - 0.003, 0.0009), font=SANS, depth=0.0001, align="LEFT" if j == 0 else "RIGHT"))
                if i == 2 and j == 2:
                    stobjs.append(p[-1])
    for k in range(3):
        p.append(rule(-0.117, -0.03 + 0.02 * k, -0.052 - k * 0.011, 0.0007, ln, 0.0032))
    place(p, (0, 0, 0.0004), 0.05)
with set_("ring"):
    pts = [(0.0545 + 0.021 * math.cos(q) * (1 + 0.05 * math.sin(2 * q)), 0.008 + 0.0105 * math.sin(q + 0.2), 0.0014) for q in [k / 22 * math.tau * 1.08 + 0.5 for k in range(23)]]
    r = tube(pts, 0.0008, mat("#b23a2e", 0.6), 0)
    r.rotation_euler = (0, 0, 0.05)
with set_("stub"):
    # a calculator's corner, a red pencil
    calc = [box(-0.045, -0.075, 0, 0.045, 0.075, 0.013, matte, 0.005), box(-0.036, 0.04, 0.013, 0.036, 0.064, 0.0135, mat("#a9b59f", 0.25))]
    for i in range(4):
        for j in range(4):
            calc.append(box(-0.036 + i * 0.0188, -0.066 + j * 0.0245, 0.012, -0.0216 + i * 0.0188, -0.049 + j * 0.0245, 0.0158, mat("#e8e5de" if i < 3 else "#c98a5a", 0.6), 0.002))
    place(calc, (-0.225, 0.05, 0), 0.2)
    pc = [cyl((0, 0, 0), (0.13, 0, 0), 0.0037, mat("#b23a2e", 0.4, coat=0.4), seg=6), cyl((0.13, 0, 0), (0.144, 0, 0), 0.0036, mat("#d9b487", 0.8), 0.0008, 12)]
    place(pc, (0.11, -0.115, 0.004), 0.42)

# ---------- time cards in a rack
ckobjs = []
with set_("clock"):
    box(-1.6, 0.5, -0.4, 1.6, 0.6, 1.8, mat("#8b93a3", 0.9, c2="#969eae", bump=0.15, bscale=22))
    body = mat("#3d4a55", 0.5, bump=0.05)
    box(-0.5, 0.36, 0.42, -0.12, 0.5, 0.94, body, 0.02, 5)
    cyl((-0.31, 0.352, 0.76), (-0.31, 0.36, 0.76), 0.115, paper, seg=64, bevel=0.002)
    lathe([(0.115, 0), (0.127, 0.0), (0.128, 0.012), (0.115, 0.014), (0.115, 0)], steel, (-0.31, 0.352, 0.76), 64).rotation_euler = (math.pi / 2, 0, 0)
    for k in range(60):
        a = k / 60 * math.tau
        L = 0.012 if k % 5 == 0 else 0.005
        q = box(-0.0012 if k % 5 == 0 else -0.0006, -0.0006, -L, 0.0012 if k % 5 == 0 else 0.0006, 0, 0, black)
        q.location = (-0.31 + 0.107 * math.sin(a), 0.352, 0.76 + 0.107 * math.cos(a))
        q.rotation_euler = (0, a, 0)
    def hand(a, L, w):
        q = box(-w, -0.002, -0.014, w, -0.0008, L, black, 0.0006)
        q.location = (-0.31, 0.351, 0.76)
        q.rotation_euler = (0, a, 0)
        return q
    ckobjs.append(cyl((-0.31, 0.3515, 0.76), (-0.31, 0.3525, 0.76), 0.114, paper, seg=64))
    box(-0.43, 0.33, 0.47, -0.19, 0.37, 0.5, black, 0.004)
    cd = mat("#ead9b4", 0.85)
    box(-0.36, 0.34, 0.39, -0.27, 0.341, 0.49, cd)
    # the rack: twelve cards, one out of line
    box(0.02, 0.44, 0.3, 0.72, 0.5, 1.1, mat("#4c5a66", 0.5), 0.008)
    for i in range(3):
        for j in range(5):
            x, z = 0.05 + i * 0.225, 0.95 - j * 0.15
            box(x, 0.425, z - 0.1, x + 0.2, 0.445, z - 0.01, mat("#566572", 0.5), 0.004)
            up = 0.045 if (i, j) == (1, 1) else 0
            c = box(x + 0.012, 0.4345, z - 0.05 + up, x + 0.188, 0.4358, z + 0.08 + up, cd)
            if (i, j) == (1, 1):
                ckobjs.append(c)
            for k in range(3):
                box(x + 0.03, 0.4338, z + 0.045 + up - k * 0.013, x + 0.12 - 0.02 * k, 0.4344, z + 0.0475 + up - k * 0.013, mat("#7c6a4a", 0.9))
            if up:
                text("5:58", 0.02, mat("#a03c32", 0.8), (x + 0.125, 0.4336, z + 0.04 + up), (math.pi / 2, 0, 0), SANS, 0.0001)
with set_("t1"):
    hand(math.tau * (5.02 / 12), 0.066, 0.0032), hand(math.tau * (1 / 60), 0.094, 0.0022)
with set_("t2"):
    hand(math.tau * (6.5 / 12), 0.066, 0.0032), hand(math.tau * (30 / 60), 0.094, 0.0022)
with set_("t3"):
    hand(math.tau * (7.75 / 12), 0.066, 0.0032), hand(math.tau * (45 / 60), 0.094, 0.0022)

# ---------- an agreement with flags where to look twice; the file behind it has a name on it
ltobjs, fname = [], []
with set_("letter"):
    pg = []
    for k in range(4):
        o = box(-0.105, -0.14, 0, 0.105, 0.14, 0.0005, paper)
        o.location, o.rotation_euler = (0.002 * k, -0.001 * k, 0.0006 + 0.0007 * k), (0, 0, 0.05 + 0.012 * k)
    p = [text("Severance agreement", 0.0135, ink, (-0.088, 0.108, 0), font=SANS, depth=0.0001)]
    R = random.Random(5)
    g = mat("#a9adbd", 0.9)
    for i in range(24):
        if i in (6, 13, 19):
            continue
        p.append(rule(-0.088, 0.088 - (0.06 * R.random() if i in (5, 12, 18, 23) else R.random() * 0.006), 0.092 - i * 0.0092, 0, g, 0.0027))
    e = place(p, (0.008, -0.004, 0.0035), 0.088)
    for i, (y, c, s) in enumerate(((0.052, "#e8a05a", "21 days"), (-0.012, "#c9b9f0", "release"), (-0.075, "#9fc3d8", "pay"))):
        f = [box(0.0, -0.007, 0, 0.052, 0.007, 0.0003, mat(c, 0.6, sss=0.1)), text(s, 0.0082, ink, (0.0265, -0.0028, 0.0004), font=SANS, depth=0.0001, align="CENTER")]
        place(f, (0.085, y, 0.0042), 0.088)
        ltobjs.append(f[0])
    fold = mat("#d8bd8a", 0.85, c2="#e0c795", scale=8)
    o = box(-0.12, -0.155, 0, 0.12, 0.155, 0.004, fold, 0.001)
    o.location, o.rotation_euler = (-0.27, 0.13, 0), (0, 0, 0.3)
    fl = [box(-0.05, -0.012, 0, 0.05, 0.012, 0.0005, paper), text("Harlan, D.", 0.0145, ink, (-0.043, -0.0045, 0.0006), font=SANS, depth=0.0001)]
    place(fl, (-0.285, 0.225, 0.0045), 0.3)
    fname = fl
    lathe([(0.001, 0), (0.05, 0), (0.05, 0.004), (0.036, 0.008), (0.03, 0.03), (0.036, 0.05), (0.03, 0.055), (0.001, 0.055)], brass, (0.3, 0.2, 0), 48) if False else None
    sp = [cyl((0.07 * math.cos(q), 0.07 * math.sin(q), 0), (0.07 * math.cos(q), 0.07 * math.sin(q), 0), 0.001, black) for q in ()]
    # reading glasses
    for s in (-1, 1):
        tube([(0.24 + s * 0.034 + 0.026 * math.cos(q), -0.09 + 0.021 * math.sin(q), 0.02) for q in [k / 14 * math.tau for k in range(14)]], 0.0022, mat("#3b2418", 0.25, coat=0.6), 1, True)
        tube([(0.24 + s * 0.06, -0.09, 0.02), (0.24 + s * 0.064, -0.02, 0.018), (0.24 + s * 0.058, 0.045, 0.004)], 0.0019, mat("#3b2418", 0.25, coat=0.6))
    tube([(0.232, -0.088, 0.021), (0.24, -0.083, 0.023), (0.248, -0.088, 0.021)], 0.0019, mat("#3b2418", 0.25, coat=0.6))

# ---------- a room with a door that closes
rmobjs = []
with set_("meet"):
    planks(-3.4, 3.4, -4.5, 3.4, "#8a6442", "#a97f58", 0.15, 0.4)
    room(5.4, 2.6, 2.8, wall, mat("#8a6442"), [(-0.6, 1.8, 0.6, 2.4)], mat("#f2efe8", 0.5), bars=(1, 0), back=deep)
    cyl((0.1, 0.9, 0.7), (0.1, 0.9, 0.735), 0.52, oak, seg=96, bevel=0.008)
    lathe([(0.001, 0), (0.3, 0), (0.3, 0.02), (0.05, 0.05), (0.04, 0.7), (0.001, 0.7)], matte, (0.1, 0.9, 0), 48)
    blu = mat("#56608c", 0.9, c2="#626d9b", sheen=0.4, bump=0.2, bscale=200)
    rmobjs = armchair(-0.75, 1.15, 1.25, blu)[:2] + armchair(0.98, 1.1, -1.2, blu)[:2]
    lathe([(0.001, 0), (0.045, 0), (0.055, 0.05), (0.05, 0.17), (0.022, 0.23), (0.024, 0.25), (0.02, 0.25), (0.018, 0.23), (0.046, 0.17), (0.001, 0.01)], glass("#ffffff"), (0.12, 1.08, 0.735), 40)
    for x, y in ((-0.12, 0.78), (0.34, 0.8)):
        lathe([(0.001, 0), (0.03, 0), (0.034, 0.1), (0.0325, 0.1), (0.029, 0.006), (0.001, 0.006)], glass("#ffffff"), (x, y, 0.735), 32)
    box(0.0, 0.62, 0.735, 0.2, 0.86, 0.745, paper, 0.001).rotation_euler = (0, 0, 0)
    tis = [box(-0.06, -0.06, 0, 0.06, 0.06, 0.08, mat("#c9b59d", 0.7), 0.004), soft(-0.03, -0.012, 0.07, 0.03, 0.012, 0.15, mat("#ffffff", 0.95, sss=0.3), 0.03, 2, 20)]
    place(tis, (0.42, 1.12, 0.735), 0.3)
    # the door frame we are looking through
    for x in (-1.5, 1.24):
        box(x, -1.7, 0, x + 0.16, -1.5, 2.5, walnut, 0.006)
    box(-1.5, -1.7, 2.3, 1.4, -1.5, 2.5, walnut, 0.006)
with set_("ajar"):
    d = [box(0, -0.02, 0.01, 1.2, 0.02, 2.28, walnut, 0.004), box(0.16, -0.026, 0.7, 1.04, 0.026, 2.1, mat("#dfe5ee", 0.45, sss=0.2)), cyl((1.12, -0.07, 1.05), (1.12, 0.07, 1.05), 0.012, brass)]
    place(d, (-1.34, -1.58, 0), 1.1)
    plant(1.9, 2.1, 1.3, mat("#cfc9bd", 0.7), mat("#33513a", 0.45, c2="#4a6d4c"), 18)

# ---------- the phone at intake
phobjs = []
with set_("phone"):
    b = [prism([(-0.1, 0.0), (0.1, 0.0), (0.1, 0.055), (-0.1, 0.022)], -0.09, 0.09, matte, "x", 0.008, 4)]
    for i in range(3):
        for j in range(4):
            y = -0.062 + j * 0.026
            b.append(box(0.0 + i * 0.026, y, 0.0285 + (y + 0.1) * 0.165, 0.02 + i * 0.026, y + 0.018, 0.0345 + (y + 0.1) * 0.165, mat("#e8e5de", 0.5), 0.002))
    b.append(box(-0.002, 0.052, 0.054, 0.078, 0.088, 0.058, mat("#9db39e", 0.2), 0.002))
    h = tube([(-0.055, -0.085, 0.052), (-0.057, -0.05, 0.075), (-0.058, 0.0, 0.086), (-0.057, 0.05, 0.09), (-0.055, 0.085, 0.072)], 0.013, matte, 4)
    b += [h, ball((-0.055, -0.088, 0.048), 0.024, matte, (1, 0.9, 0.7)), ball((-0.055, 0.088, 0.066), 0.024, matte, (1, 0.9, 0.7))]
    place(b, (0.0, 0.0, 0), 0.24)
    phobjs = b[:1] + [h]
    pts = [(-0.07 - 0.013 * k * 0.4 + 0.009 * math.cos(k * 1.5), -0.12 - 0.004 * k * 0.6, 0.012 + 0.009 * math.sin(k * 1.5)) for k in range(42)]
    tube(pts, 0.0022, matte, 1)
    n = [box(-0.075, -0.1, 0, 0.075, 0.1, 0.008, paper, 0.001)]
    for i, s in enumerate(("Listen first.", "No details until", "conflicts are clear.")):
        n.append(text(s, 0.0225, ink, (-0.066, 0.052 - i * 0.03, 0.0082), font=HAND, depth=0.0001))
    place(n, (0.24, -0.02, 0), -0.1)
    lit = [ball((0.062, 0.071, 0.064), 0.003, glow("#ff9a4a", 30), sub=2)]
    place(lit, (0, 0, 0), 0.24)

# ---------- what every firm posts
gvobjs = []
with set_("gavel"):
    ros = wood("#5a2417", "#86402a", "x", 0.2, 7, 0.9)
    g_ = [lathe([(0.001, -0.075), (0.03, -0.075), (0.034, -0.07), (0.034, -0.058), (0.027, -0.05), (0.031, -0.036), (0.031, 0.036), (0.027, 0.05), (0.034, 0.058), (0.034, 0.07), (0.03, 0.075), (0.001, 0.075)], ros, (0, 0, 0), 64)]
    g_[0].rotation_euler = (math.pi / 2, 0, 0)
    g_.append(lathe([(0.0315, -0.012), (0.0325, -0.01), (0.0325, 0.01), (0.0315, 0.012)], brass, (0, 0, 0), 64))
    g_[1].rotation_euler = (math.pi / 2, 0, 0)
    hd = lathe([(0.001, 0), (0.009, 0), (0.0095, 0.09), (0.013, 0.13), (0.0125, 0.2), (0.016, 0.235), (0.012, 0.25), (0.001, 0.252)], ros, (0.02, 0, 0), 40)
    hd.rotation_euler = (0, math.pi / 2 + 0.03, 0)
    g_.append(hd)
    place(g_, (-0.06, 0.0, 0.056), 0.55, (0.0, 0.1))
    lathe([(0.001, 0), (0.068, 0), (0.07, 0.006), (0.064, 0.016), (0.06, 0.02), (0.001, 0.021)], ros, (-0.06, 0.0, 0), 64)
    gvobjs = g_[:1]
    for i, (c, h) in enumerate((("#6a2f2c", 0.05), ("#2a3f56", 0.045), ("#3f5145", 0.05))):
        z = sum((0.05, 0.045, 0.05)[:i])
        o = box(-0.12, -0.085, 0, 0.12, 0.085, h, mat(c, 0.6), 0.004)
        o.location, o.rotation_euler = (0.2, 0.3, z), (0, 0, 0.1 - 0.08 * i)
    # scales
    sx, sy = -0.27, 0.28
    lathe([(0.001, 0), (0.05, 0), (0.05, 0.008), (0.014, 0.016), (0.006, 0.03), (0.006, 0.27), (0.01, 0.28), (0.001, 0.29)], brass, (sx, sy, 0), 48)
    cyl((sx - 0.12, sy, 0.262), (sx + 0.12, sy, 0.272), 0.0035, brass)
    for s, z in ((-1, 0.262), (1, 0.272)):
        px = sx + s * 0.12
        lathe([(0.001, 0), (0.03, 0.004), (0.046, 0.016), (0.045, 0.017), (0.001, 0.003)], brass, (px, sy, z - 0.13), 40)
        for q in (0, 2.09, 4.19):
            cyl((px + 0.045 * math.cos(q), sy + 0.045 * math.sin(q), z - 0.114), (px, sy, z), 0.0007, brass, seg=6)

with set_("window"):
    sun(196, 26, 5.4, "#ffdcb0", 0.8)
    area((-3.1, 0.6, 1.7), (1, 1, 0.8), 2.6, 1.8, 70, "#e6eeff")
with set_("top"):
    area((-0.9, 0.7, 0.9), (0, 0, 0), 0.7, 0.6, 15, "#fff0dc")
    area((0.9, -0.5, 0.8), (0, 0, 0), 0.7, 0.7, 4, "#bfc9ff")
with set_("lampset"):
    lamp((-0.5, 0.35, 0.4), 5.0, "#ffbe7c", 0.05)
    area((0.9, -0.6, 0.9), (0, 0, 0), 0.8, 0.8, 5, "#aab6ff")
with set_("hall"):
    area((-1.0, -1.4, 1.8), (0.1, 0.5, 0.6), 1.2, 1.0, 26, "#fff0dc")
    area((1.4, -0.7, 1.2), (0, 0.5, 0.6), 0.8, 0.8, 8, "#c4ceff")

setup("seat", ["office", "seat", "window"], [
    T((-0.55, -2.5, 1.35), (0.25, 1.5, 0.92), 30, 0, 0.65, add=("rig",)),
    T((0.05, -1.3, 1.18), (0.27, 1.5, 0.86), 38, 4, 0.65),
    T((-0.35, 0.15, 0.95), (0.06, 1.3, 0.66), 44, 3.2, 0.65, add=("mic",)),
], keep=seatobjs[:2], world=day)
setup("question", ["desk", "pad", "top"], [
    T((0.0, -0.34, 0.42), (0.0, 0.004, 0.0), 50, 5, 0.55),
    T((-0.02, -0.18, 0.32), (0.0, 0.012, 0.01), 50, 4, 0.55),
    T((0.03, -0.36, 0.4), (0.02, 0.0, 0.0), 50, 5, 0.55, add=("pad2",)),
], keep=quobjs, world=day)
setup("stub", ["desk", "stub", "top"], [
    T((0.0, -0.3, 0.4), (0.0, 0.0, 0.0), 50, 5, 0.55),
    T((0.05, -0.16, 0.2), (0.042, 0.006, 0.0), 50, 4, 0.55),
    T((0.02, -0.24, 0.3), (0.03, 0.0, 0.0), 50, 5, 0.55, add=("ring",)),
], keep=stobjs, world=day)
setup("clock", ["clock", "hall"], [
    T((0.12, -1.0, 0.78), (0.06, 0.4, 0.72), 42, 5, 0.1, add=("t1",)),
    T((-0.4, -0.35, 0.8), (-0.3, 0.38, 0.73), 48, 4, 0.1, add=("t2",)),
    T((0.55, -0.35, 0.86), (0.22, 0.44, 0.82), 48, 4, 0.1, add=("t3",)),
], keep=ckobjs[:1], world=late)
setup("letter", ["desk", "letter", "top"], [
    T((-0.04, -0.4, 0.5), (-0.03, 0.02, 0.0), 46, 5, 0.55),
    T((0.12, -0.2, 0.24), (0.07, 0.0, 0.0), 50, 4, 0.55),
    T((0.1, -0.34, 0.34), (0.04, -0.02, 0.0), 46, 5, 0.55),
], keep=ltobjs[:2], out={"name": fname}, world=day)
setup("meet", ["meet", "window"], [
    T((-0.1, -3.7, 1.45), (0.08, 0.9, 0.95), 34, 0, 0.35, add=("ajar",)),
    T((-0.05, -1.6, 1.3), (0.1, 0.9, 0.78), 32, 0, 0.35),
    T((-0.6, -0.4, 1.15), (0.55, 1.1, 0.7), 36, 4, 0.35),
], keep=rmobjs[2:4], world=day)
setup("phone", ["desk", "phone", "lampset"], [
    T((0.08, -0.62, 0.42), (0.07, 0.0, 0.02), 48, 4, 0.3),
    T((-0.18, -0.36, 0.22), (0.01, 0.0, 0.04), 50, 3.4, 0.3),
    T((0.34, -0.42, 0.34), (0.14, 0.0, 0.02), 50, 4, 0.3),
], keep=phobjs, world=late)
setup("gavel", ["desk", "gavel", "lampset"], [
    T((0.0, -0.72, 0.26), (-0.02, 0.05, 0.09), 50, 3.6, 0.3),
    T((-0.25, -0.42, 0.18), (-0.04, 0.02, 0.05), 50, 3.2, 0.3),
    T((0.25, -0.6, 0.36), (-0.02, 0.05, 0.06), 48, 4, 0.3),
], keep=gvobjs, world=late)
run()
