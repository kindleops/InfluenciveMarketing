"""A lamp workshop: eight setups at one bench in one day. python lamps.py lamps <outdir> [samples] [width] [setup ...]"""
from kit import *


def opal(c, k=0.75, rough=0.18):
    """Glass or cloth that light comes through: half translucent, a thin coat over it."""
    m, nt, b = base("opal")
    b.inputs["Base Color"].default_value = (*lin(c), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = 0.5 if rough < 0.5 else 0
    t = nt.nodes.new("ShaderNodeBsdfTranslucent")
    t.inputs[0].default_value = (*lin(c), 1)
    x = nt.nodes.new("ShaderNodeMixShader")
    x.inputs[0].default_value = k
    nt.links.new(b.outputs[0], x.inputs[1])
    nt.links.new(t.outputs[0], x.inputs[2])
    nt.links.new(x.outputs[0], nt.nodes["Material Output"].inputs[0])
    return m


dusk = sky("#20284a", "#c99a90", 0.5, mid="#5d6390")
walnut = wood("#4a3222", "#74513a", "x", 0.38, 3.2, 0.25)
wall = mat("#343c56", 0.95, c2="#3d4562", scale=1.6, bump=0.25, bscale=26)
brass = mat("#c9a052", 0.2, 1.0, c2="#d6b066", scale=14)
brass2 = mat("#a9813f", 0.34, 1.0, c2="#c39a50", scale=20)
steel = mat("#b9bdc4", 0.25, 1.0)
black = mat("#17181c", 0.4)
felt = mat("#8d8fa6", 1.0, c2="#989ab0", scale=60, bump=0.35, bscale=320, sheen=0.5)
paper = mat("#f1ece2", 0.9)
porcelain = mat("#f4f1ea", 0.2, coat=0.6)
linen = opal("#efe0c6", 0.6, 0.95)

box(-3, -1.6, -0.08, 3, 0.8, 0, walnut, 0.01)
box(-4, 0.8, -1, 4, 0.9, 3.2, wall)

# ---- a row of shades on the bench, coming on one after another
SHADES = [
    ("globe", opal("#fff3e0"), [(0.045, 0.0), (0.085, 0.018), (0.112, 0.06), (0.118, 0.1), (0.106, 0.146), (0.078, 0.178), (0.05, 0.19), (0.05, 0.194), (0.046, 0.194)], "#ffc88c"),
    ("bell", opal("#e59a4c", 0.7), [(0.15, 0.0), (0.146, 0.012), (0.12, 0.05), (0.098, 0.096), (0.07, 0.14), (0.045, 0.158), (0.04, 0.17)], "#ffae5e"),
    ("cone", opal("#2f7a62", 0.55), [(0.19, 0.0), (0.186, 0.01), (0.12, 0.062), (0.07, 0.092), (0.042, 0.104), (0.04, 0.12)], "#ffd29a"),
    ("scallop", opal("#f0b3a0", 0.75), [(0.142, 0.0), (0.138, 0.02), (0.128, 0.07), (0.1, 0.12), (0.06, 0.15), (0.04, 0.156)], "#ffb489"),
    ("drum", linen, [(0.15, 0.0), (0.15, 0.002), (0.115, 0.19), (0.114, 0.192)], "#ffc68c"),
]
rowobjs = []
with set_("row"):
    for i, (n, m, prof, c) in enumerate(SHADES):
        x = -0.76 + i * 0.38
        h = (0.2, 0.26, 0.23, 0.29, 0.22)[i]
        rowobjs.append(lathe([(0.001, 0), (0.075, 0), (0.078, 0.008), (0.06, 0.02), (0.02, 0.034), (0.013, 0.05), (0.013, h * 0.5), (0.024, h * 0.56), (0.013, h * 0.62), (0.012, h + 0.03), (0.001, h + 0.03)], [brass, brass2, black, brass, brass2][i], (x, 0.12, 0)))
        if n == "scallop":
            bm = bmesh.new()
            seg, rings = 96, []
            for r, z in prof:
                rings.append([bm.verts.new(((r + (0.012 * abs(math.sin(k / seg * math.tau * 5)) if z < 0.1 else 0.004)) * math.cos(k / seg * math.tau), (r + 0.01 * abs(math.sin(k / seg * math.tau * 5))) * math.sin(k / seg * math.tau), z - (0.012 * abs(math.sin(k / seg * math.tau * 5)) if z == 0 else 0))) for k in range(seg)])
            for a, b in zip(rings, rings[1:]):
                for k in range(seg):
                    bm.faces.new([a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]])
            o = put(bm, m, True)
        elif n == "drum":
            bm = bmesh.new()
            seg, rings = 180, []
            for r, z in ((0.15, 0), (0.1325, 0.095), (0.115, 0.19)):
                rings.append([bm.verts.new(((r + 0.0028 * (k % 2)) * math.cos(k / seg * math.tau), (r + 0.0028 * (k % 2)) * math.sin(k / seg * math.tau), z)) for k in range(seg)])
            for a, b in zip(rings, rings[1:]):
                for k in range(seg):
                    bm.faces.new([a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]])
            o = put(bm, m)
        else:
            bm = bmesh.new()
            seg = 64
            rings = [[bm.verts.new((r * math.cos(k / seg * math.tau), r * math.sin(k / seg * math.tau), z)) for k in range(seg)] for r, z in prof]
            for a, b in zip(rings, rings[1:]):
                for k in range(seg):
                    bm.faces.new([a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]])
            o = put(bm, m, True)
        o.location = (x, 0.12, h)
        o.modifiers.new("t", "SOLIDIFY").thickness = 0.003
        o.modifiers.new("s", "SUBSURF").render_levels = 2 if n != "drum" else 0
        rowobjs.append(o)
        lathe([(0.03, 0), (0.03, 0.02), (0.02, 0.03), (0.001, 0.03)], brass, (x, 0.12, h + prof[-1][1] - 0.012))
        with set_(["l2", "l1", "l0", "l1", "l2"][i]):
            ball((x, 0.12, h + 0.075), 0.03, glow(c, 14), sub=3)
            lamp((x, 0.12, h + 0.075), [2.6, 3.0, 5, 2.8, 3.0][i], c, 0.03)
    # a tool roll and a coil, out of focus in front
    for k in range(5):
        cyl((0.42 + k * 0.045, -0.42, 0.012), (0.46 + k * 0.045, -0.2, 0.012), 0.009, [walnut, black, brass2, walnut, black][k], 0.007)

# ---- one lamp taken apart and laid in order
partobjs = []
with set_("parts"):
    box(-0.62, -0.5, 0, 0.62, 0.36, 0.006, felt, 0.002)
    z = 0.006
    def P(o):
        partobjs.append(o)
        return o
    P(lathe([(0.001, 0), (0.1, 0), (0.102, 0.008), (0.09, 0.02), (0.05, 0.034), (0.03, 0.05), (0.024, 0.052), (0.001, 0.052)], brass, (-0.44, 0.17, z)))
    P(lathe([(0.001, 0), (0.072, 0), (0.073, 0.004), (0.001, 0.005)], mat("#4b5d44", 1.0, sheen=0.5, bump=0.2, bscale=300), (-0.44, -0.08, z)))
    P(lathe([(0.012, 0), (0.05, 0), (0.05, 0.006), (0.012, 0.006), (0.012, 0)], mat("#3f3b39", 0.7, 0.4), (-0.44, -0.3, z)))
    stem = [(0.001, 0), (0.012, 0), (0.012, 0.03), (0.022, 0.05), (0.034, 0.09), (0.026, 0.14), (0.013, 0.17), (0.013, 0.24), (0.02, 0.25), (0.02, 0.262), (0.012, 0.27), (0.001, 0.27)]
    o = P(lathe(stem, brass, (-0.23, 0.29, z + 0.034)))
    o.rotation_euler = (math.pi / 2, 0, 0)
    P(cyl((-0.23, -0.06, z + 0.006), (-0.23, -0.4, z + 0.006), 0.006, steel, seg=24))
    for k in range(22):
        tube([(-0.2365 + 0.013 * math.sin(a), -0.16 - k * 0.0035, z + 0.006 + 0.0075 * math.cos(a)) for a in (0, 1.6, 3.1, 4.7)], 0.0006, steel, 1, True) if False else None
    # socket: shell, sleeve, interior, cap
    P(lathe([(0.0195, 0), (0.0205, 0.002), (0.0205, 0.045), (0.0185, 0.052), (0.0195, 0.045), (0.0195, 0)], brass, (-0.06, 0.24, z)))
    P(lathe([(0.017, 0), (0.0175, 0), (0.0175, 0.046), (0.017, 0.046), (0.017, 0)], mat("#a58a63", 0.95), (-0.06, 0.13, z)))
    o = P(lathe([(0.001, 0), (0.016, 0), (0.0165, 0.012), (0.0145, 0.014), (0.0145, 0.036), (0.001, 0.036)], porcelain, (-0.06, 0.02, z)))
    for a, m in ((0.4, brass), (2.6, steel)):
        cyl((-0.06 + 0.014 * math.cos(a), 0.02 + 0.014 * math.sin(a) - 0.0, z + 0.008), (-0.06 + 0.021 * math.cos(a), 0.02 + 0.021 * math.sin(a), z + 0.008), 0.0035, m, seg=20)
    P(lathe([(0.001, 0.022), (0.006, 0.022), (0.008, 0.016), (0.02, 0.012), (0.0215, 0), (0.0205, 0), (0.019, 0.011), (0.001, 0.014)], brass, (-0.06, -0.09, z)))
    # harp, finial
    pts = [(-0.02 + 0.0, 0, 0), (-0.05, 0.05, 0), (-0.062, 0.12, 0), (-0.045, 0.19, 0), (0, 0.225, 0), (0.045, 0.19, 0), (0.062, 0.12, 0), (0.05, 0.05, 0), (0.02, 0, 0)]
    P(tube([(0.12 + x, 0.03 + y, z + 0.004) for x, y, _ in pts], 0.0026, brass2))
    P(lathe([(0.001, 0), (0.007, 0), (0.0075, 0.006), (0.0035, 0.01), (0.0085, 0.02), (0.006, 0.03), (0.001, 0.034)], brass, (0.12, -0.05, z)))
    for k in range(6):
        P(lathe([(0.001, 0), (0.006, 0), (0.0055, 0.0022), (0.001, 0.0026)], [brass, steel][k % 2], (0.06 + 0.032 * (k % 3), -0.14 - 0.032 * (k // 3), z)))
    # a new cord, coiled, with its plug
    cloth = weave("#7a2f2c", "#93403a")
    c = []
    for k in range(3 * 22 + 1):
        a = k / 22 * math.tau
        r = 0.088 + 0.011 * (k / 22)
        c.append((0.38 + r * math.cos(a), 0.12 + r * math.sin(a), z + 0.005 + 0.0015 * math.sin(a * 0.5)))
    c += [(0.47, 0.02, z + 0.005), (0.4, -0.1, z + 0.005), (0.32, -0.2, z + 0.005)]
    P(tube(c, 0.0042, cloth, 2))
    box(-0.016, -0.02, 0, 0.016, 0.02, 0.018, mat("#33261f", 0.35, coat=0.4), 0.005, 4).location = (0.305, -0.222, z)
    for s in (-0.007, 0.007):
        box(s - 0.0007, -0.034, 0.006, s + 0.0007, -0.018, 0.012, brass).location = (0.305, -0.222, z)
    P(cyl((0.44, -0.24, z + 0.03), (0.44, -0.24, z + 0.031), 0.002, steel))
    ball((0.45, -0.28, z + 0.032), 0.032, glass("#fff6ea", 0.0, False), (1, 1, 1.1))
    lathe([(0.0125, 0), (0.0135, 0.004), (0.0125, 0.008), (0.0135, 0.012), (0.0125, 0.016), (0.0135, 0.02), (0.012, 0.024), (0.001, 0.03)], brass, (0.45, -0.316, z + 0.032)).rotation_euler = (math.pi / 2, 0, 0)

# ---- the cord that came in, and the one that goes back
with set_("cord"):
    box(-1.0, -0.62, 0, 1.0, 0.45, 0.004, mat("#c9c3b6", 0.95, c2="#d3cec2", scale=3, bump=0.12, bscale=90), 0.001)
    old = mat("#4a3a2c", 0.8, c2="#2c221a", scale=30, bump=0.9, bscale=140)
    pathA = [(-0.95, 0.2, 0.012), (-0.55, 0.16, 0.012), (-0.3, 0.02, 0.012), (-0.06, 0.03, 0.013)]
    pathB = [(0.045, 0.045, 0.013), (0.3, 0.12, 0.012), (0.6, 0.02, 0.012), (0.98, 0.1, 0.012)]
    oldobjs = [tube(pathA, 0.008, old), tube(pathB, 0.008, old)]
    cu = mat("#c8794a", 0.3, 1.0)
    for k in range(26):
        a, r = random.random() * math.tau, 0.0045 * math.sqrt(random.random())
        y, zz = r * math.cos(a), r * math.sin(a)
        w = random.gauss(0, 0.006)
        gap = random.random() < 0.3
        e = (0.05 if not gap else random.uniform(-0.01, 0.025))
        oldobjs.append(tube([(-0.065, 0.03 + y, 0.013 + zz), (-0.01, 0.036 + y * 1.8 + w, 0.014 + abs(zz) * 2 + abs(w) * 0.6), (e, 0.044 + y + (w * 2 if gap else 0), 0.013 + zz + (abs(w) if gap else 0))], 0.00055, cu, 1))
    for k in range(16):
        t = random.random()
        ball((-0.05 + 0.12 * t + random.gauss(0, 0.02), 0.03 + random.gauss(0, 0.022), 0.0055), random.uniform(0.0015, 0.004), old, (1, 1, 0.6), 0.6, 2)
newobjs = []
with set_("newcord"):
    for s, m in ((0, weave("#8f3a2e", "#a84a3a")), (math.pi, weave("#8f3a2e", "#a84a3a"))):
        c = []
        for k in range(130):
            t = k / 129
            x = -1.0 + 2.0 * t
            y = -0.2 + 0.07 * math.sin(t * 5.0 + 0.4)
            a = t * math.tau * 15 + s
            c.append((x, y + 0.0062 * math.cos(a), 0.013 + 0.0062 * math.sin(a)))
        newobjs.append(tube(c, 0.0063, m, 0))

# ---- wiring the socket
sockobjs = []
with set_("socket"):
    box(-1, -0.6, 0, 1, 0.5, 0.004, felt, 0.001)
    e = []
    e.append(lathe([(0.001, 0), (0.3, 0), (0.31, 0.02), (0.31, 0.2), (0.27, 0.24), (0.27, 0.62), (0.001, 0.64)], porcelain, (0, 0, 0)))
    thread = [(0.272, 0.27)]
    for k in range(9):
        z0 = 0.28 + k * 0.036
        thread += [(0.272, z0), (0.292, z0 + 0.012), (0.292, z0 + 0.02), (0.272, z0 + 0.034)]
    e.append(lathe([(0.268, 0.27)] + thread + [(0.272, 0.62), (0.268, 0.62), (0.268, 0.27)], brass, (0, 0, 0), 96))
    for a, m in ((-1.95, brass), (-0.85, steel)):
        d = Vector((math.cos(a), math.sin(a), 0))
        e.append(cyl(d * 0.29 + Vector((0, 0, 0.11)), d * 0.335 + Vector((0, 0, 0.11)), 0.062, m, bevel=0.004))
        e.append(cyl(d * 0.335 + Vector((0, 0, 0.11)), d * 0.385 + Vector((0, 0, 0.11)), 0.056, m, 0.05, bevel=0.01))
        s_ = Vector((-d.y, d.x, 0))
        g = box(-0.05, -0.006, -0.006, 0.05, 0.006, 0.006, black)
        g.location = d * 0.384 + Vector((0, 0, 0.11))
        g.rotation_euler = (0.5, 0, a + math.pi / 2)
        e.append(g)
        # the conductor, taken clockwise round the screw
        loop = []
        for k in range(12):
            q = math.pi * 0.62 - k / 11 * math.pi * 1.5
            loop.append(d * 0.345 + s_ * (0.074 * math.cos(q)) + Vector((0, 0, 0.11 + 0.074 * math.sin(q))))
        lead = [d * 0.62 + s_ * (0.22 if a < -1.4 else -0.05) + Vector((0, 0, -0.22)), d * 0.5 + s_ * 0.05 + Vector((0, 0, -0.06)), d * 0.4 + s_ * -0.05 + Vector((0, 0, 0.12))]
        e.append(tube(lead[:2] + [lead[2]], 0.026, weave("#8f3a2e", "#a84a3a")))
        for w in (-0.008, 0.0, 0.008):
            e.append(tube([lead[2] + Vector((0, 0, w))] + [p + Vector((0, 0, w)) * 0.7 + d * w for p in loop], 0.0085, mat("#cf8455", 0.28, 1.0)))
    place(e, (0, 0.06, 0.098), 0.12, (0.0, 0.0))
    for o in e:
        o.parent.scale = (0.2, 0.2, 0.2)
    sockobjs = e
    # the brass shell and a small screwdriver beside it
    lathe([(0.05, 0), (0.054, 0.003), (0.054, 0.12), (0.048, 0.14), (0.05, 0.12), (0.05, 0)], brass, (0.17, 0.16, 0.004))
    cyl((-0.22, -0.02, 0.016), (-0.1, 0.012, 0.012), 0.0035, steel)
    cyl((-0.36, -0.058, 0.018), (-0.22, -0.02, 0.016), 0.013, mat("#d98a55", 0.25, coat=0.6), 0.01, bevel=0.003)

# ---- one side polished
def tarnish(edge):
    m, nt, b = base("tarnish")
    b.inputs["Metallic"].default_value = 1.0
    t = nt.nodes.new("ShaderNodeTexCoord")
    s = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(t.outputs["Object"], s.inputs[0])
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 26
    n.inputs["Detail"].default_value = 8
    nt.links.new(t.outputs["Object"], n.inputs["Vector"])
    a = nt.nodes.new("ShaderNodeMath")
    a.operation = "MULTIPLY_ADD"
    a.inputs[1].default_value = 0.03
    nt.links.new(n.outputs[0], a.inputs[0])
    nt.links.new(s.outputs["X"], a.inputs[2])
    r = nt.nodes.new("ShaderNodeMapRange")
    r.inputs["From Min"].default_value = edge + 0.009
    r.inputs["From Max"].default_value = edge + 0.021
    nt.links.new(a.outputs[0], r.inputs["Value"])
    old = nt.nodes.new("ShaderNodeValToRGB")
    old.color_ramp.elements[0].color = (*lin("#3b2a1c"), 1)
    old.color_ramp.elements[1].color = (*lin("#7d6238"), 1)
    old.color_ramp.elements[0].position = 0.35
    old.color_ramp.elements[1].position = 0.7
    nt.links.new(n.outputs[0], old.inputs[0])
    x = nt.nodes.new("ShaderNodeMix")
    x.data_type = "RGBA"
    nt.links.new(r.outputs[0], x.inputs["Factor"])
    nt.links.new(old.outputs[0], x.inputs[6])
    x.inputs[7].default_value = (*lin("#dcb35f"), 1)
    nt.links.new(x.outputs[2], b.inputs["Base Color"])
    q = nt.nodes.new("ShaderNodeMapRange")
    q.inputs["To Min"].default_value = 0.62
    q.inputs["To Max"].default_value = 0.13
    nt.links.new(r.outputs[0], q.inputs["Value"])
    nt.links.new(q.outputs[0], b.inputs["Roughness"])
    return m


BODY = [(0.001, 0), (0.135, 0), (0.138, 0.012), (0.125, 0.026), (0.09, 0.034), (0.086, 0.046), (0.05, 0.07), (0.028, 0.1), (0.024, 0.12), (0.04, 0.132), (0.024, 0.144), (0.03, 0.17), (0.062, 0.22), (0.072, 0.27), (0.058, 0.32), (0.028, 0.352), (0.022, 0.364), (0.036, 0.374), (0.022, 0.386), (0.018, 0.42), (0.03, 0.43), (0.03, 0.442), (0.001, 0.444)]
bodies = {}
for g, e in (("dull", 1.0), ("half", 0.0), ("clean", -1.0)):
    with set_(g):
        bodies[g] = lathe(BODY, tarnish(e), (0, 0.05, 0), 96)
with set_("brass"):
    rag = weave("#d9d2c4", "#ece6da")
    soft(0.26, -0.16, 0.0, 0.46, 0.02, 0.055, rag, 0.05, 3, 9)
    lathe([(0.001, 0), (0.042, 0), (0.043, 0.03), (0.043, 0.032), (0.001, 0.032)], mat("#20305c", 0.4, coat=0.3), (-0.28, 0.0, 0))
    lathe([(0.001, 0), (0.044, 0), (0.044, 0.007), (0.001, 0.008)], brass2, (-0.36, -0.1, 0))
    lathe([(0.001, 0.0), (0.039, 0), (0.036, 0.004), (0.001, 0.006)], mat("#cfa9a0", 0.5, sss=0.3), (-0.28, 0.0, 0.031))

# ---- three bulbs, three whites
bulbobjs = []
with set_("bulbs"):
    for i, c in enumerate(("#ff8a3a", "#ffbe7d", "#d9e6ff")):
        x = -0.36 + i * 0.36
        bulbobjs.append(cyl((x, 0.66, 0), (x, 0.66, 0.05), 0.055, walnut, bevel=0.004))
        lathe([(0.026, 0), (0.028, 0.002), (0.028, 0.036), (0.022, 0.044), (0.001, 0.044)], brass, (x, 0.66, 0.05))
        b = lathe([(0.013, 0.0), (0.0135, 0.02), (0.02, 0.036), (0.041, 0.066), (0.0475, 0.092), (0.041, 0.12), (0.022, 0.138), (0.001, 0.143)], opal("#fff8f0", 0.9, 0.1), (x, 0.66, 0.082))
        b.modifiers.new("s", "SUBSURF").render_levels = 2
        bulbobjs.append(b)
        ball((x, 0.66, 0.17), 0.018, glow(c, 40), sub=3)
        lamp((x, 0.66, 0.172), 3.4, c, 0.018)
        box(x - 0.075, 0.42, 0.0, x + 0.075, 0.51, 0.0015, paper)
        text(("2200 K", "2700 K", "4000 K")[i], 0.034, black, (x, 0.453, 0.0017), align="CENTER", font="Geist")

# ---- packed to travel
label = []
with set_("parcel"):
    card = mat("#b98f62", 0.92, c2="#c49a6c", scale=5, bump=0.08, bscale=160, stretch=(1, 8, 1))
    W, D, H = 0.26, 0.2, 0.26
    for x in (-W, W - 0.006):
        box(x, -D, 0, x + 0.006, D, H, card, 0.001)
    for y in (-D, D - 0.006):
        box(-W, y, 0, W, y + 0.006, H, card, 0.001)
    box(-W, -D, 0, W, D, 0.006, card)
    for s in (-1, 1):
        f = box(0, -D, -0.003, 0.24, D, 0.003, card, 0.001)
        f.location = (s * W, 0, H)
        f.rotation_euler = (0, 0.62 if s > 0 else math.pi - 0.75, 0)
    f = box(-W, 0, -0.003, W, 0.19, 0.003, card, 0.001)
    f.location = (0, D, H)
    f.rotation_euler = (0.95, 0, 0)
    tissue = mat("#f3efe9", 0.95, sss=0.2)
    for k in range(34):
        a = k * 2.4
        r = 0.12 + 0.05 * random.random()
        o = soft(-0.07, -0.055, -0.03, 0.07, 0.055, 0.03, tissue, 0.12, 2, 14)
        o.location = (r * 1.0 * math.cos(a), r * 0.62 * math.sin(a), 0.15 + 0.05 * random.random())
        o.rotation_euler = (random.random() * 3, random.random() * 3, random.random() * 3)
    bm = bmesh.new()
    seg = 64
    rings = [[bm.verts.new((r * math.cos(k / seg * math.tau), r * math.sin(k / seg * math.tau), zz)) for k in range(seg)] for r, zz in ((0.142, 0.0), (0.138, 0.02), (0.125, 0.07), (0.098, 0.12), (0.06, 0.15), (0.04, 0.158))]
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            bm.faces.new([a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]])
    sh = put(bm, opal("#e59a4c", 0.45), True)
    sh.modifiers.new("t", "SOLIDIFY").thickness = 0.004
    sh.location = (0, 0, 0.2)
    parcelobjs = [sh]
    lab = box(-0.075, 0, -0.05, 0.075, 0.001, 0.05, paper)
    lab.location = (0.09, -D - 0.0015, 0.12)
    label = [lab]
    for k, s in enumerate(("TO", "M. Harrow", "18 Fenner Street", "Apt 3")):
        label.append(text(s, 0.017 if k else 0.01, black, (0.026, -D - 0.0026, 0.15 - k * 0.022 + (0.004 if not k else 0)), (math.pi / 2, 0, 0), "Geist"))
    cyl((-0.42, -0.24, 0.03), (-0.42, -0.19, 0.03), 0.05, mat("#c8a878", 0.35, coat=0.3), bevel=0.002)
    cyl((-0.42, -0.241, 0.03), (-0.42, -0.189, 0.03), 0.03, black)

# ---- the window at the end of the day
winobjs = []
with set_("window"):
    # the wall behind the bench steps aside for a window
    frame = mat("#d9d3c8", 0.6)
    for x in (-1.0, -0.36, 0.28, 0.92):
        box(x - 0.025, 0.7, 0.1, x + 0.025, 0.76, 1.6, frame, 0.004)
    for zz in (0.1, 0.62, 1.12, 1.58):
        box(-1.0, 0.7, zz - 0.02, 0.92, 0.76, zz + 0.02, frame, 0.004)
    box(-1.1, 0.5, 0.06, 1.02, 0.8, 0.1, walnut, 0.006)
    box(-4, 0.72, -1, -1.02, 0.9, 3, wall)
    box(0.94, 0.72, -1, 4, 0.9, 3, wall)
    box(-1.1, 0.72, -1, 1.0, 0.9, 0.08, wall)
    box(-1.1, 0.72, 1.6, 1.0, 0.9, 3, wall)
    lathe([(0.001, 0), (0.038, 0), (0.042, 0.01), (0.043, 0.09), (0.04, 0.09), (0.038, 0.014), (0.001, 0.012)], mat("#e7d9c8", 0.35, c2="#c9b59d", scale=9, coat=0.4), (0.12, 0.6, 0.1))
    tube([(0.163, 0.6, 0.17), (0.19, 0.6, 0.165), (0.19, 0.6, 0.125), (0.161, 0.6, 0.12)], 0.006, mat("#e7d9c8", 0.35, coat=0.4))
    plant(-0.62, 0.62, 0.42, mat("#b9694c", 0.85), mat("#2d4a38", 0.5, c2="#3f6348"), 18, 0.1)
    winobjs = [box(-0.9, 0.6, 0.1, -0.899, 0.601, 0.101, frame), box(0.8, 0.6, 1.4, 0.801, 0.601, 1.401, frame)]
    bg = glow("#f0a27c", 1.0)
    nt = bg.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sx = nt.nodes.new("ShaderNodeSeparateXYZ")
    rp = nt.nodes.new("ShaderNodeValToRGB")
    cr = rp.color_ramp
    cr.elements[0].position = 0.5
    cr.elements[0].color, cr.elements[1].color = (*lin("#f7b489"), 1), (*lin("#2a3264"), 1)
    for p, col in ((0.3, "#e58f86"), (0.55, "#8d6d9c")):
        q = cr.elements.new(0.48 + p * 0.52)
        q.color = (*lin(col), 1)
    nt.links.new(tc.outputs["Generated"], sx.inputs[0])
    nt.links.new(sx.outputs["Z"], rp.inputs[0])
    nt.links.new(rp.outputs[0], nt.nodes["Principled BSDF"].inputs["Emission Color"])
    box(-14, 14, -6, 14, 14.1, 6.5, bg)
    # roofs across the street, a few lit panes
    dark = mat("#1b1f36", 0.95)
    box(-9, 12.6, -6, 9, 12.7, 0.75, mat("#2b2d4c", 0.95))
    for i, (x, w, h) in enumerate(((-5.2, 2.4, 1.2), (-2.6, 1.8, 1.9), (-0.7, 2.6, 1.35), (2.1, 2.2, 2.1), (4.5, 2.6, 1.3))):
        box(x, 11 + i * 0.2, -6, x + w, 12.5, h, dark)
        prism([(x - 0.1, h), (x + w / 2, h + 0.8), (x + w + 0.1, h)], 11 + i * 0.2, 12.5, dark)
        for k in range(3):
            if (i + k) % 2:
                box(x + 0.3 + k * 0.6, 10.98 + i * 0.2, h - 0.8, x + 0.55 + k * 0.6, 10.99 + i * 0.2, h - 0.4, glow("#ffc27a", 3))

# light, set by set
with set_("eve"):
    area((-1.8, -1.6, 1.6), (0, 0.1, 0.2), 1.4, 1.0, 26, "#a9b6ff")
with set_("day"):
    sun(222, 36, 5.4, "#ffe0bd", 1.2)
    area((1.6, -1.6, 1.6), (0, 0, 0.1), 1.6, 1.2, 34, "#cdd6ff")
with set_("soft"):
    area((-1.4, -0.7, 1.5), (0, 0, 0.0), 1.1, 1.1, 46, "#fff0dd")
    area((1.6, 0.3, 1.2), (0, 0, 0.1), 1.0, 1.0, 9, "#b9c4ff")
with set_("dim"):
    area((-1.2, -1.4, 1.5), (0, 0.2, 0.1), 1.0, 1.0, 5, "#a9b6ff")
with set_("sill"):
    area((0.8, -1.2, 1.4), (0, 0.6, 0.2), 1.0, 1.0, 3, "#c9b9ff")
    lamp((-0.4, -0.6, 0.6), 1.6, "#ffb070", 0.05)

setup("row", ["row", "eve"], [
    T((0.06, -2.1, 0.46), (0.0, 0.12, 0.2), 44, 4, 0.55, add=("l0",)),
    T((0.0, -2.1, 0.46), (0.0, 0.12, 0.2), 44, 4, 0.4, add=("l0", "l1")),
    T((0.0, -2.1, 0.46), (0.0, 0.12, 0.2), 44, 4, 0.3, add=("l0", "l1", "l2")),
], keep=rowobjs[4:6])
setup("parts", ["parts", "soft"], [
    T((0.0, -0.09, 1.32), (0.0, -0.06, 0), 36, 0, 0.1),
    T((-0.2, -0.72, 0.52), (-0.13, 0.06, 0.01), 50, 5, 0.1),
    T((0.02, -0.05, 0.8), (-0.04, 0.05, 0), 40, 0, 0.1),
], keep=partobjs[5:9])
setup("cord", ["cord", "soft"], [
    T((-0.02, -0.52, 0.3), (0.0, 0.0, 0.012), 56, 3.2, 0.1),
    T((0.03, -0.62, 0.46), (0.0, -0.06, 0.0), 48, 4, 0.1, add=("newcord",)),
    T((0.12, -0.58, 0.2), (0.02, -0.17, 0.012), 60, 2.8, 0.1, add=("newcord",)),
], keep=oldobjs[2:14])
setup("socket", ["socket", "soft"], [
    T((0.03, -0.62, 0.25), (0.02, 0.02, 0.105), 50, 4, 0.1),
    T((-0.06, -0.42, 0.18), (-0.005, 0.02, 0.12), 58, 3.4, 0.1),
    T((0.1, -0.42, 0.34), (0.01, 0.04, 0.11), 50, 3.6, 0.1),
], keep=sockobjs[:1])
setup("brass", ["brass", "day"], [
    T((0.0, -1.5, 0.42), (0.02, 0.05, 0.17), 52, 4, 0.1, add=("dull",)),
    T((0.0, -1.5, 0.42), (0.02, 0.05, 0.17), 52, 4, 0.1, add=("half",)),
    T((0.0, -1.5, 0.42), (0.02, 0.05, 0.17), 52, 4, 0.1, add=("clean",)),
], keep=[bodies["dull"], bodies["half"], bodies["clean"]])
setup("bulbs", ["bulbs", "dim"], [
    T((0.0, -0.8, 0.36), (0, 0.66, 0.13), 44, 5, 1.0),
    T((-0.16, -0.45, 0.34), (-0.12, 0.66, 0.12), 44, 4, 1.0),
    T((0.35, -0.75, 0.46), (0.03, 0.66, 0.11), 46, 4, 1.0),
], keep=bulbobjs)
setup("parcel", ["parcel", "day"], [
    T((0.1, -1.35, 0.72), (0, 0, 0.15), 44, 5, 0.0),
    T((-0.1, -0.7, 0.98), (0, 0.02, 0.2), 38, 5, 0.0),
    T((0.5, -1.2, 0.5), (0.03, 0, 0.15), 46, 5, 0.0),
], keep=parcelobjs, out={"address": label})
setup("window", ["window", "sill"], [
    T((-0.05, -1.75, 0.8), (-0.03, 0.7, 0.78), 34, 0, 0.8),
    T((-0.4, -1.2, 0.5), (-0.1, 0.7, 0.55), 38, 4, 0.8),
    T((0.3, -1.1, 0.46), (0.1, 0.7, 0.42), 42, 3.5, 0.8),
], keep=winobjs)

# the wall is not there when the window is
for o in list(S.objects):
    if o.get("set") == "" and o.type == "MESH" and o.dimensions.x > 7.5:
        o["set"] = "wall"
import kit
kit._SETUPS[:] = [(n, s if n == "window" else (*s, "wall"), t, k, o, dusk) for n, s, t, k, o, w in kit._SETUPS]
run()
