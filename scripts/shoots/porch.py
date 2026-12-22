"""One porch, one working day: a painting contractor's eight setups. python porch.py porch <outdir> [samples] [width] [setup ...]"""
from kit import *

morning = sky("#8fb0d8", "#f3dcc4", 0.72, mid="#cbd6e6")
afterglow = sky("#3a4a8a", "#ffb184", 1.0, mid="#d58f9c")
evening = sky("#46548c", "#f6b48c", 0.75, mid="#c39bb0")
bare = wood("#a8865c", "#c9a877", "x", 0.85, 6)
deck = wood("#6f7278", "#868a90", "y", 0.7, 5)
primer = mat("#e9e8e2", 0.95, c2="#dedcd4", scale=8, bump=0.25, bscale=60)
fresh = mat("#5f7b8a", 0.38, c2="#64818f", scale=3, coat=0.1)
cream = mat("#f3eee0", 0.42, coat=0.1)
iron = mat("#23262a", 0.45, 0.6, bump=0.1)
steel = mat("#b9bec4", 0.28, 1.0)
paperm = mat("#f1ece2", 0.9)
black = mat("#17181c", 0.4)


def peeling(c, under, amt=0.5, scale=7.0):
    """Old paint: flakes with a raised edge, bare wood where it has let go."""
    m, nt, b = base("peel")
    b.inputs["Roughness"].default_value = 0.8
    co = coords(nt, (1, 1, 1))
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 9
    n.inputs["Roughness"].default_value = 0.72
    nt.links.new(co, n.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = amt
    r.color_ramp.elements[1].position = amt + 0.012
    nt.links.new(n.outputs[0], r.inputs[0])
    g = nt.nodes.new("ShaderNodeTexNoise")
    g.inputs["Scale"].default_value = 5
    g.inputs["Detail"].default_value = 8
    nt.links.new(coords(nt, (0.3, 6, 6)), g.inputs["Vector"])
    w = nt.nodes.new("ShaderNodeValToRGB")
    w.color_ramp.elements[0].color = (*lin(under[0]), 1)
    w.color_ramp.elements[1].color = (*lin(under[1]), 1)
    nt.links.new(g.outputs[0], w.inputs[0])
    d = nt.nodes.new("ShaderNodeValToRGB")
    d.color_ramp.elements[0].color = (*lin(c[0]), 1)
    d.color_ramp.elements[1].color = (*lin(c[1]), 1)
    nt.links.new(g.outputs[0], d.inputs[0])
    x = nt.nodes.new("ShaderNodeMix")
    x.data_type = "RGBA"
    nt.links.new(r.outputs[0], x.inputs["Factor"])
    nt.links.new(d.outputs[0], x.inputs[6])
    nt.links.new(w.outputs[0], x.inputs[7])
    nt.links.new(x.outputs[2], b.inputs["Base Color"])
    v = nt.nodes.new("ShaderNodeMath")
    v.operation = "SUBTRACT"
    v.inputs[0].default_value = 1
    nt.links.new(r.outputs[0], v.inputs[1])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.9
    bp.inputs["Distance"].default_value = 0.004
    nt.links.new(v.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


oldgreen = peeling(("#8c927c", "#9aa089"), ("#6d5638", "#b08d5f"), 0.56)
oldcream = peeling(("#d8d0bc", "#e4ddcb"), ("#6d5638", "#b08d5f"), 0.565)
heavy = peeling(("#8c927c", "#9aa089"), ("#7d6442", "#c09c6c"), 0.44, 5)

# ---------- the house front, seen from the walk; built twice, as it was and as it is
WALLY = 0.0


def turned(x, y, z0, z1, m):
    """A turned porch post with square ends."""
    h = z1 - z0
    out = [box(x - 0.065, y - 0.065, z0, x + 0.065, y + 0.065, z0 + h * 0.28, m, 0.006), box(x - 0.065, y - 0.065, z1 - h * 0.14, x + 0.065, y + 0.065, z1, m, 0.006)]
    a, b = z0 + h * 0.28, z1 - h * 0.14
    L = b - a
    prof = [(0.001, 0), (0.05, 0), (0.063, 0.02), (0.063, 0.05), (0.045, 0.07), (0.04, 0.1), (0.058, 0.2 * L), (0.062, 0.34 * L), (0.054, 0.6 * L), (0.044, L - 0.12), (0.04, L - 0.09), (0.06, L - 0.06), (0.06, L - 0.03), (0.046, L), (0.001, L)]
    out.append(lathe(prof, m, (x, y, a)))
    return out


def front(clad, trim, floor, door, done):
    out = {}
    siding(-4.2, 4.2, WALLY, 0.62, 3.6, clad, 0.115, 0.018)
    box(-4.2, WALLY, 0.5, 4.2, 0.2, 3.7, clad)
    # deck, skirt, steps
    n = 48
    for i in range(n):
        x = -3.6 + i * 0.15
        box(x, -2.1, 0.56, x + 0.146, 0.0, 0.6, floor, 0.003)
    box(-3.6, -2.13, 0.36, 3.6, -2.08, 0.56, trim, 0.004)
    for i in range(3):
        box(-0.75, -2.4 - 0.29 * i, 0.0, 0.75, -2.12 - 0.29 * i + 0.02, 0.42 - i * 0.14, trim, 0.004)
        box(-0.8, -2.43 - 0.29 * i, 0.42 - i * 0.14, 0.8, -2.1 - 0.29 * i, 0.45 - i * 0.14, floor, 0.008)
    # posts, rails, balusters, brackets
    out["posts"] = []
    for x in (-3.45, -0.95, 0.95, 3.45):
        out["posts"] += turned(x, -2.0, 0.6, 3.0, trim)
        for s in (-1, 1):
            if abs(x + s * 0.3) < 3.6:
                prism([(x + s * 0.065, 3.0), (x + s * 0.065, 2.68), (x + s * 0.1, 2.7), (x + s * 0.16, 2.82), (x + s * 0.3, 2.9), (x + s * 0.34, 3.0)], -2.02, -1.98, trim, bevel=0.004)
    for a, b in ((-3.38, -1.02), (1.02, 3.38)):
        box(a, -2.045, 1.36, b, -1.955, 1.42, trim, 0.012)
        box(a, -2.03, 0.74, b, -1.97, 0.79, trim, 0.006)
        k = int((b - a) / 0.14)
        for i in range(k):
            x = a + (b - a) * (i + 0.5) / k
            lathe([(0.001, 0), (0.017, 0), (0.017, 0.06), (0.024, 0.09), (0.014, 0.12), (0.022, 0.26), (0.014, 0.44), (0.024, 0.47), (0.017, 0.5), (0.017, 0.58), (0.001, 0.58)], trim, (x, -2.0, 0.78), 20)
    box(-3.65, -2.1, 3.0, 3.65, -1.9, 3.26, trim, 0.008)
    box(-3.8, -2.2, 3.26, 3.8, 0.1, 3.34, trim, 0.008)
    # porch ceiling, haint blue once it is finished
    box(-3.6, -1.95, 3.18, 3.6, 0.0, 3.22, mat("#bcd4d8", 0.6) if done else mat("#a7a79a", 0.8))
    box(-4.3, -2.35, 3.34, 4.3, 0.3, 3.9, mat("#4b4a4f", 0.95, bump=0.5, bscale=60))
    # door and its frame, a window either side
    box(-0.62, -0.05, 0.6, 0.62, 0.0, 2.92, trim, 0.008)
    box(-0.47, -0.075, 0.62, 0.47, -0.03, 2.62, door, 0.006)
    box(-0.32, -0.085, 1.55, 0.32, -0.07, 2.5, trim, 0.004)
    box(-0.28, -0.09, 1.59, 0.28, -0.078, 2.46, glow("#ffcf96", 1.5) if done else mat("#46505c", 0.08, coat=1))
    for x in (-0.32, 0.04):
        box(x, -0.088, 0.78, x + 0.28, -0.07, 1.4, door, 0.012)
    ball((0.4, -0.115, 1.5), 0.028, mat("#c9a052", 0.2, 1.0), sub=3)
    for x in (-2.2, 2.2):
        window(x, trim, done)
    # the house number, on the post by the steps
    nums = [box(0.99 - 0.03, -2.072, 2.0, 0.99 - 0.03 + 0.001, -2.071, 2.001, trim)]
    m = mat("#c9a052", 0.25, 1.0) if done else iron
    nums = [text("214", 0.17, m, (-0.16 + 0.95 - 0.95, -0.062, 2.7), (math.pi / 2, 0, 0), "Geist", 0.004)]
    out["nums"] = nums
    return out


def window(x, trim, lit, y=-0.0):
    box(x - 0.62, y - 0.05, 1.12, x + 0.62, y + 0.02, 2.78, trim, 0.006)
    box(x - 0.7, y - 0.09, 1.06, x + 0.7, y + 0.02, 1.13, trim, 0.008)
    box(x - 0.68, y - 0.075, 2.78, x + 0.68, y + 0.02, 2.9, trim, 0.008)
    g = glow("#ffcf96", 1.2) if lit else mat("#3c4654", 0.05, coat=1)
    box(x - 0.5, y - 0.062, 1.2, x + 0.5, y - 0.045, 2.68, g)
    for zz in (1.2, 1.94, 2.66):
        box(x - 0.5, y - 0.075, zz - 0.022, x + 0.5, y - 0.05, zz + 0.022, trim, 0.004)
    for xx in (-0.5, 0, 0.5):
        box(x + xx - 0.02, y - 0.072, 1.2, x + xx + 0.02, y - 0.05, 2.68, trim, 0.004)


with set_("house0"):
    A = front(oldgreen, oldcream, peeling(("#7b7a74", "#8a8880"), ("#6d5a44", "#96805f"), 0.5), mat("#5b3b34", 0.7, c2="#6b463c"), False)
with set_("house1"):
    B = front(fresh, cream, deck, mat("#b4513a", 0.25, coat=0.5), True)
    lamp((0, -1.0, 2.9), 26, "#ffbe7d", 0.08)
    for x in (-2.7, 2.6):
        plant(x, -0.45, 0.75, mat("#b9694c", 0.8), mat("#3d5d3c", 0.5, c2="#5d8052"), 16, 0.6)
    # a chair by the door
    ch = []
    ash = wood("#c9a06a", "#dcb985", "z", 0.5)
    for dx in (-0.24, 0.24):
        ch += [cyl((dx, -0.22, 0), (dx, -0.24, 0.62), 0.016, ash), cyl((dx, 0.22, 0), (dx, 0.32, 1.02), 0.016, ash), cyl((dx, -0.24, 0.6), (dx, 0.28, 0.63), 0.014, ash)]
    ch += [box(-0.25, -0.23, 0.4, 0.25, 0.23, 0.43, ash, 0.01)]
    for i in range(5):
        ch.append(box(-0.2 + i * 0.1 - 0.02, 0.27, 0.45, -0.2 + i * 0.1 + 0.02, 0.285, 1.0, ash, 0.004))
    place(ch, (1.5, -0.62, 0.6), -0.35)

with set_("street"):
    lawn = mat("#6f8247", 0.95, c2="#88985a", scale=2.4, bump=0.8, bscale=90)
    box(-30, -16, -0.2, 30, 30, 0, lawn)
    walk = mat("#c4beb3", 0.9, c2="#d2cdc3", bump=0.2)
    for i in range(6):
        box(-0.7, -3.4 - i * 1.0, 0, 0.7, -3.4 - i * 1.0 + 0.95, 0.03, walk, 0.01)
    trunk = mat("#4c4036", 0.95, bump=0.6, bscale=14)
    leaf = mat("#5b7a40", 0.8, c2="#8ea257", scale=2)
    for x, y, h in ((-6.4, 1.2, 7), (6.8, 2.5, 8)):
        cyl((x, y, 0), (x, y, h * 0.55), 0.17, trunk)
        crown((x, y, h * 0.68), h * 0.31, leaf, 9000, h * 0.017, 1.0, 26)
    bush = mat("#5a7446", 0.9, c2="#86985f", scale=5)
    for i in range(16):
        x = random.choice((-1, 1)) * (1.35 + random.random() * 2.2)
        crown((x, -2.55 - random.random() * 0.35, 0.22), 0.26 + random.random() * 0.12, bush, 900, 0.03, 0.8, 9)

# ---------- close work happens on a stretch of the porch wall, at the origin of its own set
Z0 = 20.0  # far to the side, so nothing of the house is in the way


def wallset(m, w=1.8):
    siding(Z0 - w, Z0 + w, 0.0, 0.0, 2.0, m, 0.115, 0.018)
    box(Z0 - w, 0.0, -0.2, Z0 + w, 0.1, 2.2, m)


with set_("floor"):
    for i in range(30):
        x = Z0 - 2.2 + i * 0.15
        box(x, -2.6, -0.04, x + 0.146, 0.05, 0.0, mat("#8b8579", 0.8, c2="#a09a8d", scale=5, stretch=(2, 0.2, 1), bump=0.2), 0.003)
sheet = mat("#e9e6de", 0.55, sss=0.1)
plastic = mat("#cfd9e2", 0.22, c2="#dfe7ee", scale=5, coat=0.4)

scrobjs = []
with set_("scrape"):
    wallset(heavy)
    # plastic taped to the foot of the wall and spread over the boards
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=90, y_segments=60, size=0.5)
    for v in bm.verts:
        x, y = v.co.x * 3.0, v.co.y * 1.7
        w = noise.noise(Vector((x * 3, y * 3, 0))) * 0.025 + noise.noise(Vector((x * 11, y * 8, 2))) * 0.01
        zz = 0.018 + max(0, w)
        if y > 0.78:
            zz += (y - 0.78) * 2.0
        v.co = Vector((Z0 + x, y - 0.92, zz))
    put(bm, plastic, True)
    box(Z0 - 1.5, -0.03, 0.11, Z0 + 1.5, -0.02, 0.16, mat("#5078b4", 0.7), 0.002)
    # curls and flakes, wet
    fl = [mat("#8c927c", 0.35, coat=0.4), mat("#a3a892", 0.35, coat=0.4), mat("#d8d0bc", 0.4, coat=0.3)]
    for i in range(170):
        a, b_ = random.uniform(0.008, 0.03), random.uniform(0.006, 0.02)
        bm = bmesh.new()
        vs = [bm.verts.new((a * math.cos(k * 1.05) * random.uniform(0.6, 1.1), b_ * math.sin(k * 1.05) * random.uniform(0.6, 1.1), random.uniform(0, 0.006))) for k in range(6)]
        bm.faces.new(vs)
        o = put(bm, random.choice(fl))
        o.modifiers.new("t", "SOLIDIFY").thickness = 0.001
        o.location = (Z0 + 0.12 + random.gauss(0, 0.33), -0.3 + random.gauss(0, 0.13), 0.035 + random.random() * 0.012)
        o.rotation_euler = (random.gauss(0, 0.5), random.gauss(0, 0.5), random.random() * 6)
    # the scraper, mid-stroke, and the spray bottle that keeps it wet
    e = [box(-0.045, -0.002, -0.004, 0.045, 0.002, 0.05, steel, 0.001), box(-0.012, -0.004, 0.04, 0.012, 0.004, 0.09, steel, 0.002), prism([(-0.02, 0.08), (0.02, 0.08), (0.017, 0.14), (0.021, 0.2), (0.016, 0.235), (-0.016, 0.235), (-0.021, 0.2), (-0.017, 0.14)], -0.013, 0.013, mat("#d9662f", 0.35, coat=0.4), bevel=0.006)]
    place(e, (Z0 + 0.06, -0.03, 0.93), 0.35, (0.5, 0.2))
    scrobjs = e
with set_("spray"):
    bx, by = Z0 - 0.42, -0.42
    lathe([(0.001, 0), (0.046, 0), (0.05, 0.01), (0.05, 0.13), (0.03, 0.17), (0.016, 0.19), (0.016, 0.21), (0.001, 0.21)], mat("#e4edf2", 0.2, sss=0.3, coat=0.3), (bx, by, 0.03))
    box(bx - 0.075, by - 0.014, 0.235, bx + 0.035, by + 0.014, 0.275, mat("#2f57a5", 0.4), 0.008)
    prism([(bx - 0.05, 0.236), (bx - 0.038, 0.236), (bx - 0.05, 0.17), (bx - 0.062, 0.175)], by - 0.008, by + 0.008, mat("#2f57a5", 0.4), bevel=0.003)
    # the vacuum that takes the dust
    vx = Z0 + 0.95
    lathe([(0.001, 0), (0.17, 0), (0.18, 0.02), (0.18, 0.3), (0.19, 0.31), (0.19, 0.36), (0.15, 0.45), (0.001, 0.47)], mat("#d4a72f", 0.4, coat=0.2), (vx, -0.5, 0.05))
    lathe([(0.191, 0.0), (0.195, 0.01), (0.195, 0.04), (0.191, 0.05)], black, (vx, -0.5, 0.36))
    tube([(vx - 0.1, -0.68, 0.3), (vx - 0.35, -0.85, 0.25), (vx - 0.55, -0.6, 0.06), (vx - 0.4, -0.35, 0.07), (vx - 0.28, -0.18, 0.22)], 0.023, black)

# ---------- primer on bare wood
priobjs = []


def patch(cx, cz, rx, rz, m, seed=0, rag=0.07):
    """Paint brushed on board by board: every board starts and stops somewhere else, the ends feathered by the bristles."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    step = 0.115
    for i in range(round((cz - rz) / step), round((cz + rz) / step)):
        a0, b0 = cx - rx + rnd.gauss(0, rag), cx + rx + rnd.gauss(0, rag)
        n = 26
        da = db = 0.0
        for k in range(n):
            z0, z1 = i * step + k * step / n, i * step + (k + 1) * step / n
            da = da * 0.55 + rnd.gauss(0, 0.011)
            db = db * 0.55 + rnd.gauss(0, 0.011)
            a, b_ = a0 + da - (0.03 if rnd.random() < 0.12 else 0), b0 + db + (0.035 if rnd.random() < 0.12 else 0)

            def f(z):
                return -0.018 + (z - i * step) / (step + 0.02) * 0.012 - 0.0016
            v = [bm.verts.new((Z0 + a, f(z0), z0)), bm.verts.new((Z0 + b_, f(z0), z0)), bm.verts.new((Z0 + b_, f(z1), z1)), bm.verts.new((Z0 + a, f(z1), z1))]
            bm.faces.new(v)
    return put(bm, m)


def brush(col, w=0.032):
    """A sash brush lying along x."""
    e = [prism([(-w * 1.1, 0.0), (w * 1.1, 0.0), (w * 0.95, 0.055), (-w * 0.6, 0.075)], -0.009, 0.009, col, bevel=0.004)]
    e.append(box(-w * 1.12, -0.011, -0.03, w * 1.12, 0.011, 0.002, mat("#c08a4a", 0.25, 1.0), 0.002))
    e.append(prism([(-w * 0.9, -0.03), (w * 0.9, -0.03), (0.011, -0.075), (0.009, -0.12), (0.013, -0.17), (0.008, -0.2), (-0.008, -0.2), (-0.013, -0.17), (-0.009, -0.12), (-0.011, -0.075)], -0.008, 0.008, wood("#b98654", "#d7ab78", "z", 0.35, 9, 0.5), bevel=0.005))
    return e


def can(x, y, z, r, h, wall_, paint, label=None):
    o = [lathe([(0.001, 0), (r, 0), (r, h), (r * 1.03, h), (r * 1.03, h + 0.006), (r * 0.9, h + 0.006), (r * 0.9, h - 0.01), (r * 0.97, h - 0.012), (r * 0.97, h - 0.03), (0.001, h - 0.03)], steel, (x, y, z), 64)]
    o.append(cyl((x, y, z + h - 0.032), (x, y, z + h - 0.026), r * 0.965, paint, seg=64))
    if label:
        o.append(lathe([(r + 0.0006, h * 0.12), (r + 0.0006, h * 0.88)], label, (x, y, z), 64))
    # paint run over the lip
    for a, d in ((-1.2, 0.05), (-1.45, 0.09), (-1.0, 0.03)):
        o.append(tube([(x + r * 0.95 * math.cos(a), y + r * 0.95 * math.sin(a), z + h - 0.004), (x + r * 1.05 * math.cos(a), y + r * 1.05 * math.sin(a), z + h + 0.002), (x + r * 1.02 * math.cos(a), y + r * 1.02 * math.sin(a), z + h - d)], 0.005, paint))
    hp = [(x + r * 1.04 * math.cos(t), y - 0.02, z + h * 0.9 + 0) for t in (0,)]
    o.append(tube([(x - r * 1.03, y, z + h * 0.82), (x - r * 0.9, y + r * 0.9, z + h * 0.8), (x, y + r * 1.35, z + h * 0.72), (x + r * 0.9, y + r * 0.9, z + h * 0.8), (x + r * 1.03, y, z + h * 0.82)], 0.002, steel))
    return o


with set_("primer"):
    wallset(peeling(("#8c927c", "#9aa089"), ("#8a6d48", "#c7a475"), 0.36, 4))
    dropc = weave("#cfc6b2", "#e2dac8")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=80, y_segments=50, size=0.5)
    for v in bm.verts:
        x, y = v.co.x * 2.6, v.co.y * 1.3
        v.co = Vector((Z0 + x, y - 0.68, 0.012 + max(0, noise.noise(Vector((x * 2.4, y * 3.4, 5))) * 0.05)))
    put(bm, dropc, True)
with set_("p1"):
    priobjs.append(patch(0.1, 0.575, 0.2, 0.115, primer, seed=1))
with set_("p2"):
    priobjs.append(patch(0.1, 0.575, 0.36, 0.23, primer, seed=2))
with set_("p3"):
    priobjs.append(patch(0.1, 0.575, 0.58, 0.345, primer, seed=3))
with set_("primer"):
    pc = can(Z0 + 0.1, -0.42, 0.03, 0.085, 0.19, None, mat("#efeee8", 0.25, coat=0.5), mat("#e7e2d5", 0.7, c2="#dcd5c4"))
    place(brush(mat("#efeee8", 0.4)), (Z0 + 0.11, -0.44, 0.235), 0.2, (math.radians(94), 0.0))

# ---------- three grays
greyobjs = []
with set_("swatch"):
    wallset(primer)
    for i, (c, nme) in enumerate((("#8f8a86", "warm"), ("#66727f", "blue"), ("#7f8478", "green"))):
        o = patch(-0.42 + i * 0.42, 0.805, 0.14, 0.1725, mat(c, 0.42, coat=0.1), seed=20 + i, rag=0.018)
        greyobjs.append(o)
        text(str(i + 1), 0.05, mat("#3a3f55", 0.9), (Z0 - 0.44 + i * 0.42, -0.021, 0.5), (math.pi / 2, 0, 0), "reenie-beanie-latin-400-normal", 0.0003)
    # shadows of leaves come from a tree out of frame
    lf = mat("#4a6a50", 0.6)
with set_("leaves"):
    for i in range(60):
        o = ball((Z0 - 1.6 + random.gauss(0, 0.45), -2.0 + random.gauss(0, 0.4), 2.1 + random.gauss(0, 0.35)), 0.11, lf, (1, 0.36, 0.05), sub=2)
        o.rotation_euler = (random.random() * 2, random.random() * 2, random.random() * 6)

# ---------- the jar left behind
jarobjs = []
with set_("jar"):
    wallset(fresh)
    box(Z0 - 1.6, -0.36, -0.03, Z0 + 1.6, -0.02, 0.02, cream, 0.012)
    g = glass("#ffffff", 0.0, False)
    pm = mat("#5f7b8a", 0.3, coat=0.5)
    for k, (x, col) in enumerate(((0.0, pm), (0.17, mat("#efe9da", 0.3, coat=0.5)), (0.32, mat("#b4513a", 0.3, coat=0.5)))):
        lathe([(0.001, 0.004), (0.041, 0.004), (0.043, 0.01), (0.043, 0.07), (0.001, 0.07)], col, (Z0 + x, -0.18, 0.02))
        j = lathe([(0.001, 0), (0.044, 0), (0.047, 0.006), (0.047, 0.082), (0.04, 0.094), (0.04, 0.108), (0.0375, 0.108), (0.0375, 0.092), (0.0445, 0.08), (0.0445, 0.008), (0.001, 0.0035)], g, (Z0 + x, -0.18, 0.02))
        l = lathe([(0.001, 0.02), (0.041, 0.02), (0.043, 0.018), (0.043, 0.0), (0.041, 0.0), (0.041, 0.017), (0.001, 0.017)], mat("#d9dcdf", 0.3, 1.0), (Z0 + x, -0.18, 0.112))
        t = box(-0.027, 0, -0.02, 0.027, 0.0012, 0.02, paperm, 0.0004)
        t.location = (Z0 + x, -0.2292, 0.066)
        jarobjs += [j, l, t]
        for r_, s_ in enumerate((("Siding", "Trim", "Door")[k], "2026")):
            text(s_, 0.0155, mat("#24304f", 0.8), (Z0 + x, -0.2299, 0.069 - r_ * 0.0145), (math.pi / 2, 0, 0), "caveat-latin-600-normal", 0.0002, "CENTER")
    place(brush(mat("#5f7b8a", 0.4), 0.02), (Z0 - 0.2, -0.17, 0.034), 1.25, (math.radians(90), 0.0))

# ---------- the sash window, half taped
trimobjs = []
with set_("trim"):
    siding(Z0 - 1.8, Z0 + 1.8, 0.0, 0.62, 3.0, fresh, 0.115, 0.018)
    box(Z0 - 1.8, 0.0, 0.5, Z0 + 1.8, 0.1, 3.1, fresh)
    window(Z0, primer, False)
    tape = mat("#4f7fc4", 0.75, bump=0.1)
    for x in (-0.485, 0.012):
        for z0, z1 in ((1.215, 1.92), (1.955, 2.645)):
            box(Z0 + x, -0.0655, z0, Z0 + x + 0.473, -0.0625, z0 + 0.022, tape)
            box(Z0 + x, -0.0655, z1 - 0.022, Z0 + x + 0.473, -0.0625, z1, tape)
            box(Z0 + x, -0.0655, z0, Z0 + x + 0.022, -0.0625, z1, tape)
            box(Z0 + x + 0.451, -0.0655, z0, Z0 + x + 0.473, -0.0625, z1, tape)
    trimobjs = [box(Z0 - 0.62, -0.0525, 1.12, Z0 - 0.5, -0.05, 2.45, cream), box(Z0 - 0.7, -0.093, 1.06, Z0 + 0.1, -0.09, 1.13, cream)]
    with set_("cutting"):
        place(brush(cream, 0.03), (Z0 - 0.56, -0.075, 2.43), 0.0, (math.radians(24), math.pi + 0.35))
    can(Z0 + 0.4, -0.055, 1.13, 0.06, 0.12, None, cream)

# ---------- the view out from the steps, for nobody in particular
with set_("sky"):
    far = mat("#1d2238", 1.0)
    R = random.Random(6)
    for i in range(46):
        x = -34 + i * 1.5
        crown((x, -26 - R.random() * 6, R.uniform(0.6, 1.9)), R.uniform(1.4, 2.4), far, 700, 0.16, 1.0, 9)
    box(-40, -40, -0.3, 40, -24, 0.3, far)
    prism([(-9, -0.5), (-9, 2.0), (-6.4, 3.6), (-3.8, 2.0), (-3.8, -0.5)], -20, -18, far)
    box(-6.0, -17.99, 0.9, -5.5, -17.98, 1.6, glow("#ffc27a", 4))
    box(-7.6, -17.99, 0.9, -7.1, -17.98, 1.6, glow("#ffc27a", 4))

with set_("lateday"):
    sun(236, 15, 5.0, "#ffbe88", 0.8)
with set_("noon"):
    sun(222, 40, 4.4, "#ffeacf", 0.7)
with set_("workday"):
    sun(196, 30, 4.4, "#ffe0b8", 0.7)
    area((Z0 + 1.6, -2.4, 1.6), (Z0, 0, 0.5), 1.8, 1.4, 10, "#dfe8ff")
with set_("lowsun"):
    sun(-84, 5, 2.2, "#ff9a66", 1.5)

setup("before", ["house0", "street", "noon"], [
    T((-1.7, -8.6, 1.55), (0.0, -0.6, 1.75), 34, 0, 0.0),
    T((-3.9, -3.7, 1.75), (-0.6, -1.9, 1.5), 38, 0, 0.0),
    T((-2.2, -3.0, 1.8), (-0.95, -2.0, 1.7), 48, 5, 0.0),
], keep=A["posts"][3:6], out={"number": A["nums"]}, world=morning)
setup("scrape", ["scrape", "floor", "workday"], [
    T((Z0 - 0.42, -0.85, 1.12), (Z0 + 0.05, 0, 0.97), 52, 4, 0.0),
    T((Z0 - 0.6, -1.9, 1.2), (Z0 + 0.16, -0.15, 0.5), 32, 5, 0.0, add=("spray",)),
    T((Z0 + 0.05, -1.35, 0.5), (Z0 + 0.12, -0.25, 0.13), 40, 4, 0.0, add=("spray",)),
], keep=scrobjs, world=morning)
setup("primer", ["primer", "floor", "workday"], [
    T((Z0 - 0.4, -1.75, 0.72), (Z0 + 0.12, 0, 0.42), 40, 5, 0.0, add=("p1",)),
    T((Z0 - 0.4, -1.75, 0.72), (Z0 + 0.12, 0, 0.42), 40, 5, 0.0, add=("p2",)),
    T((Z0 - 0.4, -1.75, 0.72), (Z0 + 0.12, 0, 0.42), 40, 5, 0.0, add=("p3",)),
], keep=priobjs[1:2] + pc[:1], world=morning)
setup("swatch", ["swatch", "floor", "workday"], [
    T((Z0, -1.6, 0.82), (Z0, 0, 0.72), 44, 0, 0.1),
    T((Z0 - 0.5, -1.3, 0.9), (Z0 - 0.02, 0, 0.74), 44, 5, 0.1, add=("leaves",)),
    T((Z0 + 0.12, -1.0, 0.78), (Z0 + 0.02, 0, 0.72), 40, 5, 0.1, add=("leaves",)),
], keep=greyobjs[1:2], world=morning)
setup("trim", ["trim", "workday"], [
    T((Z0 - 0.2, -2.9, 1.9), (Z0, 0, 1.92), 40, 0, 0.0),
    T((Z0 - 1.05, -0.8, 2.36), (Z0 - 0.5, 0, 2.34), 48, 4, 0.0, add=("cutting",)),
    T((Z0 + 0.1, -1.3, 1.6), (Z0 + 0.12, 0, 1.42), 44, 4, 0.1),
], keep=trimobjs, world=morning)
setup("after", ["house1", "street", "lateday"], [
    T((-1.7, -8.6, 1.55), (0.0, -0.6, 1.75), 34, 0, 0.35),
    T((-3.9, -3.7, 1.75), (-0.6, -1.9, 1.5), 38, 0, 0.35),
    T((-2.6, -1.15, 1.75), (1.2, -0.75, 1.42), 30, 0, 0.5),
], keep=B["posts"][3:6], out={"number": B["nums"]}, world=evening)
setup("jar", ["jar", "workday"], [
    T((Z0 + 0.02, -0.95, 0.24), (Z0 + 0.06, -0.18, 0.075), 58, 4, 0.1),
    T((Z0 - 0.22, -0.66, 0.2), (Z0 + 0.0, -0.18, 0.08), 58, 3, 0.1),
    T((Z0 + 0.4, -0.75, 0.34), (Z0 + 0.1, -0.18, 0.06), 54, 3.6, 0.1),
], keep=jarobjs[:3], world=morning)
setup("evening", ["house1", "street", "sky", "lowsun"], [
    T((-1.9, -0.5, 1.5), (-1.2, -6, 1.75), 30, 0, 0.35),
    T((0.35, -0.7, 1.35), (0.75, -4, 1.62), 40, 3.2, 0.35),
    T((2.3, -0.9, 1.75), (1.4, -5, 1.62), 38, 3.2, 0.35),
], world=afterglow)
run()
