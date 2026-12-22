"""A dog gear maker's day: eight setups, no dog. python dogs.py dogs <outdir> [samples] [width] [setup ...]"""
from kit import *

noon = sky("#b7c8de", "#f0e2d0", 0.8)
woodsky = sky("#a9c3cf", "#e9d9b4", 0.9)
oak = wood("#b48a5a", "#d0a877", "x", 0.45, 3.4, 0.15)
floor = wood("#a57b50", "#c79d70", "y", 0.42, 3.6, 0.2)
plaster = mat("#dcd6cc", 0.95, c2="#e4dfd6", scale=2, bump=0.15, bscale=24)
canvas = weave("#cdbd9f", "#ded1b6")
steel = mat("#c2c6cb", 0.2, 1.0)
gun = mat("#5b5f66", 0.3, 1.0)
black = mat("#17181c", 0.4)
paper = mat("#f3efe6", 0.9)


def webbing(c, c2):
    """Woven strap: fine ribs across, a stitched feel."""
    m = mat(c, 0.82, c2=c2, scale=40, sheen=0.4)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    w = nt.nodes.new("ShaderNodeTexNoise")
    w.inputs["Scale"].default_value = 420
    nt.links.new(coords(nt), w.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    bp.inputs["Distance"].default_value = 0.001
    nt.links.new(w.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


rust = webbing("#b4502a", "#c25f36")
navy = webbing("#26304e", "#303c60")
sand = webbing("#c8a97a", "#d8bb8e")
with set_("studio"):
    box(-3, -2.2, -0.05, 3, 0.9, 0, oak, 0.004)
    box(-4, 0.9, -1, 4, 1.0, 3, plaster)

# ---------- the form: a sewn torso on a stand, so a harness can be shown on something
ST = [(-0.36, 0.52, 0.045, 0.05), (-0.335, 0.52, 0.088, 0.1), (-0.25, 0.515, 0.104, 0.122), (-0.12, 0.515, 0.1, 0.112), (0.02, 0.495, 0.122, 0.148), (0.14, 0.48, 0.14, 0.188), (0.235, 0.5, 0.132, 0.182), (0.305, 0.565, 0.1, 0.135), (0.35, 0.64, 0.08, 0.098), (0.385, 0.705, 0.075, 0.086)]


def station(t):
    """Along the body, 0 rump to 1 neck: centre, half width, half height, and the local axis."""
    f = t * (len(ST) - 1)
    i = min(len(ST) - 2, int(f))
    u = f - i
    def cr(k):
        a, b, c, d = (ST[max(0, i - 1)][k], ST[i][k], ST[i + 1][k], ST[min(len(ST) - 1, i + 2)][k])
        return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
    return cr(0), cr(1), cr(2), cr(3)


def skin(t, a, off=0.0):
    """A point on the form: t along it, a round it (0 = its left side, 90 = the back)."""
    x, z, ry, rz = station(t)
    x2, z2, _, _ = station(min(1, t + 0.02))
    x1, z1, _, _ = station(max(0, t - 0.02))
    d = Vector((x2 - x1, 0, z2 - z1)).normalized()
    up = Vector((-d.z, 0, d.x))
    c, s = math.cos(a), math.sin(a)
    n = Vector((0, -c / ry, 0)) + up * (s / rz)
    n.normalize()
    return Vector((x, 0, z)) + Vector((0, -c * ry, 0)) + up * (s * rz) + n * off, n


def strap(pts, w, m, thick=0.003):
    """A strap over the form through (t, angle) points; it lies flat on the surface."""
    P, U = [], []
    for i, (t, a) in enumerate(pts):
        p, n = skin(t, a, 0.004)
        q = pts[min(len(pts) - 1, i + 1)]
        r = pts[max(0, i - 1)]
        dq = skin(*q)[0] - skin(*r)[0]
        P.append(p)
        U.append(n.cross(dq).normalized())
    return ribbon(P, w, m, thick, U)


with set_("form"):
    bm = bmesh.new()
    rings = []
    for i in range(61):
        rings.append([bm.verts.new(skin(i / 60, k / 48 * math.tau)[0]) for k in range(48)])
    for a, b in zip(rings, rings[1:]):
        for k in range(48):
            bm.faces.new([a[k], a[(k + 1) % 48], b[(k + 1) % 48], b[k]])
    bm.faces.new(rings[0])
    form = put(bm, canvas, True)
    x, z, ry, rz = station(1.0)
    cap = cyl((x - 0.004, 0, z - 0.004), (x + 0.012, 0, z + 0.016), 0.081, oak, 0.074, bevel=0.004)
    # seams
    for a in (0.0, math.pi / 2, math.pi):
        tube([skin(i / 40, a, 0.0012)[0] for i in range(41)], 0.0012, mat("#9c8a68", 0.9), 1)
    for t in (0.45, 0.72):
        tube([skin(t, k / 40 * math.tau, 0.0012)[0] for k in range(40)], 0.0011, mat("#9c8a68", 0.9), 1, True)
    cyl((-0.02, 0, 0.02), (-0.02, 0, 0.36), 0.012, mat("#c39a4e", 0.24, 1.0))
    lathe([(0.001, 0), (0.12, 0), (0.122, 0.01), (0.115, 0.024), (0.03, 0.03), (0.001, 0.032)], wood("#4a3222", "#74513a", "x", 0.4), (-0.02, 0, 0))
harn = []
with set_("harness"):
    girth, chest = 0.42, 0.7
    harn.append(strap([(girth, k / 20 * math.tau) for k in range(21)], 0.034, rust))
    harn.append(strap([(0.8 - 0.05 * math.cos(k / 20 * math.tau - math.pi / 2) , k / 20 * math.tau) for k in range(21)], 0.03, rust))
    harn.append(strap([(girth + (0.76 - girth) * k / 6, math.pi / 2) for k in range(7)], 0.05, navy))
    harn.append(strap([(girth + (0.86 - girth) * k / 6, -math.pi / 2) for k in range(7)], 0.034, rust))
    for s in (0, 1):
        q = (lambda a: a) if s == 0 else (lambda a: math.pi - a)
        harn.append(strap([(girth + (0.74 - girth) * k / 6, q(0.1 - 0.3 * math.sin(k / 6 * math.pi) + 0.25 * k / 6)) for k in range(7)], 0.034, navy))
    # a padded panel on the back, a D ring, a handle
    for t, a, m in ((0.5, math.pi / 2, steel), (0.862, -math.pi / 2 + 0.18, steel)):
        p, n = skin(t, a, 0.012)
        r = tube([p + Vector((0.02 * math.cos(k / 10 * math.tau), 0.02 * math.sin(k / 10 * math.tau) if a > 0 else 0.02 * math.sin(k / 10 * math.tau), 0)) + n * 0.004 for k in range(10)], 0.0032, m, 2, True)
        harn.append(r)
    for t, a in ((girth, 0.35), (0.79, 0.5)):
        p, n = skin(t, a, 0.009)
        o = box(-0.017, -0.02, -0.005, 0.017, 0.02, 0.005, black, 0.004)
        o.location = p
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = n.to_track_quat("Z", "Y")
        harn.append(o)
with set_("lead"):
    p, n = skin(0.862, -math.pi / 2 + 0.18, 0.02)
    e = [p, p + Vector((0.06, -0.02, -0.05)), p + Vector((0.2, -0.1, -0.12)), p + Vector((0.42, -0.2, -0.05)), p + Vector((0.8, -0.3, 0.22))]
    ribbon(e, 0.02, navy, 0.003, [(0.2, -1, 0.4)] * 5)
tapeobjs = []
with set_("tape"):
    yel = mat("#e9c64a", 0.55, coat=0.15)
    tape = strap([(0.42, k / 24 * math.tau - 0.4) for k in range(25)], 0.02, yel, 0.0012)
    tapeobjs.append(tape)
    for k in range(96):
        a = k / 96 * math.tau
        p, n = skin(0.42, a, 0.0056)
        L = 0.007 if k % 4 else 0.012
        o = box(-L / 2, -0.0005, -0.0002, L / 2, 0.0005, 0.0002, black)
        o.location = p + Vector((-0.004 if k % 4 else -0.002, 0, 0))
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = n.to_track_quat("Z", "X")
    p, n = skin(0.42, -0.12, 0.008)
    ribbon([p, p + Vector((0.01, -0.01, -0.12)), p + Vector((0.03, -0.05, -0.25)), p + Vector((0.09, -0.1, -0.43)), p + Vector((0.22, -0.16, -0.47))], 0.02, yel, 0.0012, [(1, 0, 0), (1, 0, 0), (1, -0.2, 0), (0.9, -0.4, 0), (0.5, -1, 0)])

# ---------- hardware, close
clipobjs = []
with set_("clip"):
    box(-1, -0.7, -0.02, 1, 0.6, 0, mat("#39415c", 0.95, c2="#424b69", scale=3, bump=0.1), 0.001)
    clipobjs.append(ribbon([(-0.6, 0.02, 0.01), (-0.3, 0.05, 0.008), (-0.1, 0.02, 0.012), (-0.045, 0.012, 0.012)], 0.05, rust, 0.004, [(0, 1, 0)] * 4))
    clipobjs.append(ribbon([(-0.045, 0.012, 0.012), (-0.034, 0.011, 0.018), (-0.045, 0.012, 0.024), (-0.13, 0.024, 0.021)], 0.05, rust, 0.004, [(0, 1, 0)] * 4))
    thread = mat("#f2dfc0", 0.8)
    for i in range(12):
        for y in (-0.018, 0.018):
            tube([(-0.075 - i * 0.005, 0.014 + y, 0.0245), (-0.0772 - i * 0.005, 0.0145 + y, 0.0262), (-0.0795 - i * 0.005, 0.015 + y, 0.0245)], 0.0006, thread, 0)
    for i in range(8):
        tube([(-0.078 - i * 0.0075, 0.03 - (i % 2) * 0.034, 0.0246), (-0.081 - i * 0.0075, 0.013, 0.0264), (-0.085 - i * 0.0075, -0.004 + (i % 2) * 0.034, 0.0246)], 0.0006, thread, 0)
    d = [(-0.04, -0.03, 0.018), (-0.04, 0.054, 0.018), (-0.02, 0.054, 0.018), (0.016, 0.036, 0.016), (0.026, 0.012, 0.014), (0.016, -0.012, 0.016), (-0.02, -0.03, 0.018)]
    clipobjs.append(tube(d, 0.0042, steel, 3, True))
    # a trigger snap through the ring
    hook = [(0.075, 0.012, 0.02), (0.06, 0.03, 0.022), (0.03, 0.034, 0.026), (0.006, 0.02, 0.027), (0.004, 0.004, 0.026), (0.02, -0.01, 0.024), (0.04, -0.012, 0.022)]
    clipobjs.append(tube(hook, 0.0062, steel, 3))
    clipobjs.append(cyl((0.034, -0.012, 0.022), (0.078, -0.002, 0.02), 0.005, steel, bevel=0.001))
    clipobjs.append(ball((0.05, -0.017, 0.024), 0.005, gun, sub=3))
    clipobjs.append(lathe([(0.001, 0), (0.0115, 0), (0.0115, 0.02), (0.0085, 0.024), (0.0085, 0.032), (0.011, 0.035), (0.011, 0.042), (0.001, 0.042)], steel, (0.07, 0.008, 0.02)))
    clipobjs[-1].rotation_euler = (0, math.pi / 2, 0.1)
    clipobjs.append(tube([(0.125, -0.02, 0.02), (0.125, 0.044, 0.02), (0.112, 0.03, 0.02), (0.112, -0.004, 0.02)], 0.0045, steel, 2, True))
    ribbon([(0.12, 0.012, 0.02), (0.13, 0.012, 0.026), (0.2, 0.02, 0.02), (0.4, 0.06, 0.012), (0.75, -0.02, 0.01)], 0.05, navy, 0.004, [(0, 1, 0)] * 5)
    ribbon([(0.12, 0.012, 0.02), (0.13, 0.012, 0.012), (0.21, 0.02, 0.012)], 0.05, navy, 0.004, [(0, 1, 0)] * 3)

# ---------- three lengths
leadobjs = []


def coil(cx, cy, r0, turns, w, m, tail):
    pts, up = [], []
    n = int(turns * 14)
    for k in range(n + 1):
        a = k / 14 * math.tau
        r = r0 + 0.0045 * k / 14 * 1.0
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a), 0.016 + 0.0012 * math.sin(a * 1.7)))
        up.append((0.1 * math.cos(a), 0.1 * math.sin(a), 1))
    pts += [(cx + r0 + 0.02 + tail * 0.4, cy - 0.1, 0.014), (cx + r0 + tail * 0.8, cy - 0.17, 0.012)]
    up += [(0.2, 0.1, 1), (0, 1, 0.3)]
    return ribbon(pts, 0.024, m, 0.003, up)


with set_("lengths"):
    box(-3, -2.2, -0.05, 3, 0.9, 0.0005, mat("#e3ded4", 0.95, c2="#eae6dd", scale=2.5, bump=0.1), 0.002)
    for i, (x, t, m, s) in enumerate(((-0.5, 1.4, sand, "4 ft"), (0.0, 3.2, rust, "6 ft"), (0.55, 7.5, navy, "15 ft"))):
        leadobjs.append(coil(x, 0.0, (0.07, 0.085, 0.09)[i], t, 0.02, m, 0.09))
        tag = [box(-0.055, -0.03, 0.001, 0.055, 0.03, 0.0022, paper, 0.0004), text(s, 0.034, black, (0, -0.012, 0.0024), align="CENTER", font="Geist")]
        place(tag, (x, -0.27, 0), (-0.05, 0.04, -0.03)[i])

# ---------- mud: the way in from the garden
mudobjs = []
with set_("mud"):
    for i in range(34):
        x = -2.4 + i * 0.14
        box(x, -2.6, -0.04, x + 0.137, 1.4, 0.0, floor, 0.003)
    box(-3, 1.4, 0, 3, 1.5, 3, plaster)
    box(-3, 1.37, 0, 3, 1.4, 0.14, mat("#f2eee6", 0.5), 0.004)
    # the door, ajar, light across the boards
    box(0.35, 1.36, 0, 1.35, 1.39, 2.1, mat("#33505a", 0.5), 0.004)
    mudm = mat("#4a3524", 0.5, c2="#6a4c33", scale=60, coat=0.3, bump=0.5, bscale=200)

    def paw(x, y, a, s=1.0, wet=True):
        ps = [(0, 0, 0.021, 0.016)] + [(-0.024, 0.02, 0.0085, 0.011), (-0.0085, 0.032, 0.009, 0.012), (0.0085, 0.032, 0.009, 0.012), (0.024, 0.02, 0.0085, 0.011)]
        o = []
        for px, py, rx, ry in ps:
            bm = bmesh.new()
            k = 18
            vs = [bm.verts.new(((px + rx * math.cos(q / k * math.tau) * random.uniform(0.88, 1.1)) * s, (py + ry * math.sin(q / k * math.tau) * random.uniform(0.88, 1.1)) * s, 0.0012)) for q in range(k)]
            bm.faces.new(vs)
            o.append(put(bm, mudm))
        place(o, (x, y, 0), a)
        return o
    path = [(0.78, 1.1), (0.72, 0.86), (0.52, 0.66), (0.5, 0.42), (0.28, 0.24), (0.24, -0.02), (0.02, -0.2), (-0.02, -0.46), (-0.22, -0.62), (-0.26, -0.88), (-0.46, -1.02), (-0.5, -1.26), (-0.68, -1.42), (-0.74, -1.66)]
    for i, (x, y) in enumerate(path):
        q = path[min(len(path) - 1, i + 1)]
        a = math.atan2(q[1] - y, q[0] - x) - math.pi / 2 if i < len(path) - 1 else 2.8
        got = paw(x + random.gauss(0, 0.008), y, a + random.gauss(0, 0.1), 1.35)
        if 3 <= i <= 8:
            mudobjs += got[:1]
        paw(x + 0.1, y + 0.07, a + random.gauss(0, 0.12), 1.3) if i % 2 == 0 else None
    # boots on a mat
    box(-0.55, 0.92, 0, 0.12, 1.32, 0.016, weave("#6e5f49", "#85745a"), 0.004)
    boot = mat("#3b4a3c", 0.32, coat=0.35)
    for i, x in enumerate((-0.36, -0.12)):
        b = [prism([(-0.045, 0.0), (0.05, 0.0), (0.05, 0.02), (0.045, 0.1), (0.05, 0.3), (-0.055, 0.3), (-0.05, 0.1), (-0.052, 0.02)], -0.05, 0.05, boot, "x", 0.02, 5), prism([(-0.19, 0.0), (0.0, 0.0), (0.0, 0.085), (-0.06, 0.085), (-0.13, 0.066), (-0.19, 0.045)], -0.045, 0.045, boot, "x", 0.02, 5), box(-0.055, -0.2, 0.0, 0.055, 0.055, 0.018, black, 0.008)]
        place(b, (x, 1.16, 0.016), 0.08 - i * 0.2)
    # the harness on its hook
    for z0 in (1.55,):
        box(-0.75, 1.36, z0, 0.1, 1.4, z0 + 0.09, oak, 0.006)
    for x in (-0.6, -0.33, -0.06):
        tube([(x, 1.36, 1.6), (x, 1.32, 1.585), (x, 1.31, 1.61)], 0.006, black)
    ribbon([(-0.6, 1.32, 1.6), (-0.68, 1.33, 1.42), (-0.62, 1.34, 1.2), (-0.52, 1.33, 1.3), (-0.55, 1.32, 1.5), (-0.6, 1.315, 1.6)], 0.034, rust, 0.004, [(0, 0.2, 1), (1, 0.2, 0.2), (0.6, 0.2, 1), (1, 0, 0.3), (1, 0, 0.2), (0, 0.2, 1)])
    ribbon([(-0.33, 1.32, 1.6), (-0.38, 1.33, 1.3), (-0.33, 1.335, 1.02), (-0.27, 1.33, 1.3), (-0.33, 1.315, 1.6)], 0.022, navy, 0.003, [(1, 0, 0.1)] * 5)

# ---------- rain beading on the shell
rainobjs = []
with set_("rain"):
    shell = mat("#c4622f", 0.5, c2="#cc6c38", scale=6, bump=0.12, bscale=500)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=140, y_segments=100, size=0.5)

    def cloth_z(x, y):
        return 0.028 * math.sin(x * 9 + 1.6 * math.sin(y * 5)) * (0.5 + y) + 0.018 * noise.noise(Vector((x * 5, y * 6, 1))) + 0.12 * y
    for v in bm.verts:
        x, y = v.co.x * 1.1, v.co.y * 0.8
        v.co = Vector((x, y, cloth_z(x, y)))
    put(bm, shell, True)
    water = glass("#ffffff", 0.0, False)
    water.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value = 1.33
    R = random.Random(4)
    placed = []
    for i in range(900):
        x, y = R.uniform(-0.45, 0.45), R.uniform(-0.36, 0.36)
        r = min(0.0115, 0.0016 + R.expovariate(420))
        if any((x - a) ** 2 + (y - b) ** 2 < (r + c + 0.0006) ** 2 for a, b, c in placed):
            continue
        placed.append((x, y, r))
        o = ball((x, y, cloth_z(x, y) + r * 0.42), r, water, (1, 1, 0.68), 0.0, 3 if r > 0.004 else 2)
    big = sorted(placed, key=lambda p: -p[2] if abs(p[0]) < 0.12 and abs(p[1]) < 0.1 else 0)[:5]
    rainobjs = [box(a - 0.01, b - 0.01, cloth_z(a, b), a + 0.01, b + 0.01, cloth_z(a, b) + 0.0005, shell) for a, b, _ in big]
    # a taped zip
    zp = [(0.3 + 0.02 * y, y, cloth_z(0.3 + 0.02 * y, y) + 0.004) for y in [k / 20 * 0.78 - 0.39 for k in range(21)]]
    ribbon(zp, 0.03, mat("#26304e", 0.6), 0.003, [(1, 0, 0)] * 21)
    for k in range(120):
        y = -0.39 + k * 0.0065
        x = 0.3 + 0.02 * y
        box(x - 0.004, y, cloth_z(x, y) + 0.006, x + 0.004, y + 0.0036, cloth_z(x, y) + 0.009, gun, 0.0006)

# ---------- a customer's photo from the trail
trailobjs = []
with set_("trail"):
    ground = mat("#6d5a42", 0.98, c2="#8a744f", scale=6, bump=1.0, bscale=50)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=120, y_segments=120, size=0.5)
    for v in bm.verts:
        x, y = v.co.x * 16, v.co.y * 18 + 6
        v.co = Vector((x, y, noise.noise(Vector((x * 0.5, y * 0.5, 0))) * 0.25 + noise.noise(Vector((x * 2.5, y * 2.5, 3))) * 0.05 - 0.05 + max(0, abs(x) - 1.6) * 0.16))
    put(bm, ground, True)
    rock = mat("#77736c", 0.92, c2="#98938a", scale=4, bump=1.0, bscale=18)
    ball((0.15, 0.2, 0.12), 0.6, rock, (1.25, 0.85, 0.62), 0.5, 6)
    ball((-1.6, 1.6, 0.0), 0.5, rock, (1.1, 0.9, 0.6), 0.6, 5)
    ball((1.9, 2.6, 0.05), 0.7, rock, (1.1, 0.9, 0.7), 0.6, 5)
    moss = mat("#5c6f34", 0.95, c2="#7f9147", scale=12, bump=0.9, bscale=90)
    ball((-0.42, 0.28, 0.27), 0.2, moss, (1.3, 0.9, 0.35), 0.6, 5)
    bark = mat("#4a3b30", 0.95, c2="#6b5847", scale=3, bump=1.0, bscale=14, stretch=(3, 3, 0.4))
    R = random.Random(3)
    for i in range(26):
        x = R.choice((-1, 1)) * R.uniform(1.7, 7)
        y = R.uniform(2.6, 15)
        r = R.uniform(0.09, 0.22)
        cyl((x, y, -0.3), (x + R.gauss(0, 0.2), y, 8), r, bark, r * 0.7)
    lf = mat("#7f9a3e", 0.7, c2="#c7b54e", scale=2, sss=0.4)
    lf2 = mat("#5f7f38", 0.7, c2="#90a34a", scale=2, sss=0.4)
    for i in range(22):
        crown((R.uniform(-6.5, 6.5), R.uniform(6, 15), R.uniform(2.6, 6.2)), R.uniform(0.9, 1.7), R.choice((lf, lf2)), 2600, 0.07, 0.8, 16)
    for i in range(14):
        x = R.choice((-1, 1)) * R.uniform(1.0, 2.6)
        crown((x, R.uniform(0.8, 4), 0.18 + abs(x) * 0.08), 0.32, lf2, 420, 0.055, 0.6, 8)
    # leaves on the ground
    for i in range(90):
        o = ball((R.uniform(-1.6, 1.6), R.uniform(-1.4, 3), 0.03), 0.035, R.choice((mat("#b5793a", 0.8), mat("#8f5f33", 0.8))), (1, 0.6, 0.08), 0.3, 2) if i % 2 else None
    # the harness laid on the rock, a folding bowl of water, the lead
    top = 0.5
    trailobjs.append(ribbon([(-0.12, -0.02, top + 0.02), (0.06, -0.16, top - 0.01), (0.3, -0.12, top + 0.005), (0.36, 0.06, top + 0.0), (0.18, 0.16, top + 0.03), (-0.04, 0.12, top + 0.04), (-0.12, -0.02, top + 0.025)], 0.045, rust, 0.005, [(0.3, 0.3, 1), (0.1, 0.7, 0.8), (-0.3, 0.5, 1), (-0.5, 0, 1), (0, -0.5, 1), (0.4, -0.3, 1), (0.3, 0.3, 1)]))
    trailobjs.append(ribbon([(0.02, -0.12, top + 0.02), (0.1, 0.02, top + 0.055), (0.16, 0.15, top + 0.035)], 0.06, navy, 0.007, [(1, 0, 0.1)] * 3))
    ribbon([(0.36, 0.0, top + 0.01), (0.5, -0.2, top - 0.06), (0.62, -0.4, top - 0.24), (0.66, -0.5, 0.14), (0.5, -0.8, 0.02), (0.1, -0.9, 0.02), (-0.3, -0.8, 0.02)], 0.024, navy, 0.004, [(0.4, 0.6, 1), (0.6, 0.4, 0.6), (0.8, 0.2, 0.4), (1, 0, 0.1), (0.3, 1, 0.4), (0, 1, 0.3), (0, 1, 0.3)])
    bw = lathe([(0.001, 0), (0.08, 0), (0.1, 0.055), (0.106, 0.058), (0.104, 0.06), (0.095, 0.055), (0.078, 0.006), (0.001, 0.006)], mat("#26304e", 0.5), (-0.32, -0.12, 0.38))
    bw.rotation_euler = (0.06, -0.08, 0)
    o = cyl((-0.32, -0.12, 0.42), (-0.32, -0.12, 0.422), 0.088, glass("#dfeef2", 0.0), seg=48)

# ---------- the bed, empty, in the sun
with set_("bed"):
    for i in range(34):
        x = -2.4 + i * 0.14
        box(x, -2.6, -0.04, x + 0.137, 1.4, 0.0, floor, 0.003)
    box(-3, 1.2, 0, 3, 1.3, 3, plaster)
    box(-3, 1.17, 0, 3, 1.2, 0.14, mat("#f2eee6", 0.5), 0.004)
    wool = weave("#cfc3ae", "#e0d6c4")
    pts = [(0.42 * math.cos(k / 14 * math.tau), 0.32 * math.sin(k / 14 * math.tau), 0.11) for k in range(14)]
    t = tube(pts, 0.088, wool, 3, True)
    soft(-0.4, -0.3, 0.0, 0.4, 0.3, 0.115, mat("#54607e", 0.95, sheen=0.6, bump=0.4, bscale=160), 0.05, 3, 7)
    ball((0.55, -0.42, 0.034), 0.034, mat("#c9cf4a", 0.95, sheen=0.5, bump=0.6, bscale=300), sub=4)
    ribbon([(-0.1, 0.02, 0.15), (0.04, -0.1, 0.145), (0.2, 0.0, 0.15), (0.1, 0.12, 0.155), (-0.1, 0.02, 0.152)], 0.022, rust, 0.004, [(0, 0.2, 1)] * 5)
    for y in (-1.9, -0.9, 0.1, 1.1):
        box(-5.1, y, 0, -5, y + 0.12, 4, oak)

with set_("key"):
    sun(215, 38, 3.6, "#ffe4c6", 0.8)
    area((1.8, -1.6, 1.8), (0, 0, 0.3), 1.6, 1.4, 30, "#dfe6ff")
with set_("flat"):
    area((-0.9, 0.5, 1.0), (0, 0, 0), 0.8, 0.5, 16, "#fff1de")
    area((1.0, -0.6, 0.9), (0, 0, 0), 0.8, 0.8, 5, "#c7d0ff")
with set_("door"):
    sun(152, 24, 6.0, "#ffd8a8", 0.8)
    area((-1.4, -2, 2.0), (0, 0, 0), 1.6, 1.6, 40, "#dfe6ff")
with set_("woods"):
    sun(128, 34, 6.5, "#ffe3a8", 1.6)
    area((-2.4, -2.4, 2.0), (0, 0, 0.4), 2.4, 2.0, 60, "#dfe9ff")
with set_("rainlight"):
    area((-0.5, 0.9, 0.7), (0, 0, 0), 0.7, 0.5, 12, "#eef3ff")
    area((0.9, 0.1, 0.5), (0, 0, 0), 0.4, 0.6, 3.5, "#ffd9b0")

setup("fit", ["studio", "form", "harness", "key"], [
    T((0.55, -1.9, 0.98), (0.03, 0, 0.44), 50, 5, 0.0),
    T((1.05, -1.6, 0.9), (0.08, 0, 0.46), 50, 5, 0.0, add=("lead",)),
    T((1.05, -0.98, 0.56), (0.24, -0.02, 0.5), 54, 4, 0.1, add=("lead",)),
], keep=harn[:3], world=noon)
setup("girth", ["studio", "form", "tape", "key"], [
    T((0.3, -1.95, 0.86), (0.02, 0, 0.44), 50, 5, 0.0),
    T((-0.4, -1.15, 0.62), (0.0, -0.05, 0.46), 52, 4, 0.1),
    T((0.3, -1.95, 0.86), (0.02, 0, 0.44), 50, 5, 0.0, add=("harness",)),
], keep=tapeobjs, world=noon)
setup("clip", ["clip", "flat"], [
    T((0.0, -0.42, 0.34), (0.015, 0.02, 0.01), 56, 5, 0.2),
    T((0.06, -0.25, 0.14), (0.02, 0.012, 0.018), 60, 5, 0.2),
    T((-0.16, -0.26, 0.24), (0.0, 0.014, 0.015), 58, 5, 0.2),
], keep=clipobjs[2:4], world=noon)
setup("lengths", ["lengths", "key"], [
    T((0.0, -0.75, 1.3), (0.03, -0.06, 0), 32, 0, -0.1),
    T((-0.55, -1.05, 0.55), (-0.02, -0.05, 0.0), 46, 5, 0.0),
    T((0.6, -0.8, 0.5), (0.4, -0.06, 0.0), 44, 5, 0.0),
], keep=leadobjs[1:2], world=noon)
setup("mud", ["mud", "door"], [
    T((-0.95, -2.5, 1.25), (0.05, 0.35, 0.25), 30, 0, 0.2),
    T((-0.5, -1.5, 0.42), (0.16, 0.2, 0.02), 36, 3.2, 0.2),
    T((-0.9, -0.35, 1.5), (0.1, 0.2, 0.0), 34, 0, 0.2),
], keep=mudobjs, world=noon)
setup("rain", ["rain", "rainlight"], [
    T((-0.1, -0.62, 0.42), (0.02, 0.0, 0.0), 60, 4, 0.2),
    T((0.0, -0.36, 0.2), (0.0, 0.02, 0.0), 60, 3.2, 0.2),
    T((0.32, -0.5, 0.36), (0.16, 0.0, 0.0), 60, 4, 0.2),
], keep=rainobjs, world=noon)
setup("trail", ["trail", "woods"], [
    T((-0.1, -2.7, 1.15), (0.08, 0.4, 0.6), 38, 3.6, 0.1),
    T((0.6, -1.6, 0.95), (0.1, 0.05, 0.44), 46, 4, 0.1),
    T((-1.2, -1.9, 0.85), (0.1, 0.2, 0.5), 38, 3.2, 0.1),
], keep=trailobjs, world=woodsky)
setup("bed", ["bed", "door"], [
    T((0.35, -2.3, 1.15), (0.03, 0.1, 0.18), 42, 5, 0.1),
    T((-0.7, -1.4, 0.55), (0.0, 0, 0.12), 42, 4, 0.1),
    T((0.95, -1.5, 0.3), (0.25, -0.1, 0.12), 44, 3.2, 0.1),
], world=noon)
run()
