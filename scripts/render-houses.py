"""Listing photographs for the real-estate hub, built and lit in Blender (Cycles).

Run: python scripts/render-houses.py <house>-<hour> <out.png> [samples] [width]
Houses: bungalow, painted, tudor, modern. Hours: day, late, dusk. Needs the bpy
module (Blender as a Python package); renders with Cycles on the CPU. The site
uses 960px renders at 32 samples, resized to 800px webp.
Each house is modeled from boxes and prisms with procedural materials
(brick, stucco, lap siding, cedar, shingles), set on a lawn with a walk,
foundation planting and trees, under a physical sky at the stated hour.
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
NAME, OUT = args[0], args[1]
SPP = int(args[2]) if len(args) > 2 else 64
W = int(args[3]) if len(args) > 3 else 960
H = int(W * 2 / 3)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = SPP
S.cycles.use_adaptive_sampling = True
S.cycles.use_denoising = True
S.cycles.max_bounces = 6
S.render.resolution_x, S.render.resolution_y = W, H
try:
    S.view_settings.view_transform = "AgX"
    S.view_settings.look = "AgX - Punchy"
except Exception:
    S.view_settings.view_transform = "Filmic"

rnd = random.Random(7)


# ---------- materials -------------------------------------------------------
def nodes_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    return m, nt, b


def inp(b, *names):
    for n in names:
        if n in b.inputs:
            return b.inputs[n]
    raise KeyError(names)


def coord_xz(nt, scale=1.0):
    """Object coordinates folded so vertical faces in x and y both read (u = x + y, v = z)."""
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "ADD"
    com = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs[0], add.inputs[0]); nt.links.new(sep.outputs[1], add.inputs[1])
    nt.links.new(add.outputs[0], com.inputs[0]); nt.links.new(sep.outputs[2], com.inputs[1])
    if scale != 1.0:
        mul = nt.nodes.new("ShaderNodeVectorMath"); mul.operation = "SCALE"; mul.inputs[3].default_value = scale
        nt.links.new(com.outputs[0], mul.inputs[0]); return mul.outputs[0]
    return com.outputs[0]


def mat_plain(name, color, rough=0.6, metal=0.0, spec=0.5):
    m, nt, b = nodes_mat(name)
    inp(b, "Base Color").default_value = (*color, 1)
    inp(b, "Roughness").default_value = rough
    inp(b, "Metallic").default_value = metal
    return m


def mat_noisy(name, c1, c2, rough=0.8, scale=6.0, bump=0.15, detail=8.0):
    m, nt, b = nodes_mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = detail
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(nz.outputs["Fac"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], inp(b, "Base Color"))
    inp(b, "Roughness").default_value = rough
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
    nz2 = nt.nodes.new("ShaderNodeTexNoise"); nz2.inputs["Scale"].default_value = scale * 18
    nt.links.new(tc.outputs["Object"], nz2.inputs["Vector"])
    nt.links.new(nz2.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], inp(b, "Normal"))
    return m


def mat_brick(name, c1, c2, mortar=(0.62, 0.6, 0.56), scale=1.0):
    m, nt, b = nodes_mat(name)
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (*c1, 1); br.inputs["Color2"].default_value = (*c2, 1)
    br.inputs["Mortar"].default_value = (*mortar, 1)
    br.inputs["Scale"].default_value = 4.6 * scale
    br.inputs["Mortar Size"].default_value = 0.018
    br.inputs["Brick Width"].default_value = 0.5; br.inputs["Row Height"].default_value = 0.165
    br.inputs["Bias"].default_value = 0.0
    br.offset = 0.5
    nt.links.new(coord_xz(nt), br.inputs["Vector"])
    # variation inside each brick
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 40
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 0.35
    nt.links.new(br.outputs["Color"], mix.inputs[6]); nt.links.new(nz.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], inp(b, "Base Color"))
    inp(b, "Roughness").default_value = 0.88
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.35; bp.invert = True
    nt.links.new(br.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], inp(b, "Normal"))
    return m


def mat_bands(name, c1, c2, axis="z", freq=9.0, rough=0.55, bump=0.4):
    """Lap siding (horizontal bands) or board-and-batten / cedar (vertical)."""
    m, nt, b = nodes_mat(name)
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Y" if axis == "z" else "X"
    wv.inputs["Scale"].default_value = freq; wv.inputs["Distortion"].default_value = 0.0
    wv.wave_profile = "SAW"
    nt.links.new(coord_xz(nt), wv.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(nz.outputs["Fac"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], inp(b, "Base Color"))
    inp(b, "Roughness").default_value = rough
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
    nt.links.new(wv.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], inp(b, "Normal"))
    return m


def mat_glass(name, lit=0.0, tint=(1.0, 0.56, 0.26)):
    m, nt, b = nodes_mat(name)
    inp(b, "Base Color").default_value = (0.008, 0.01, 0.012, 1)
    inp(b, "Roughness").default_value = 0.04
    inp(b, "Specular IOR Level").default_value = 0.45
    inp(b, "Roughness").default_value = 0.08
    if lit > 0:
        # A lit room behind the glass: warm, uneven.
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.5
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (tint[0] * 0.35, tint[1] * 0.3, tint[2] * 0.25, 1)
        ramp.color_ramp.elements[1].color = (*tint, 1)
        nt.links.new(nz.outputs["Fac"], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], inp(b, "Emission Color"))
        inp(b, "Emission Strength").default_value = lit
    return m


def mat_leaf(name, c1, c2):
    m = mat_noisy(name, c1, c2, rough=0.75, scale=3.0, bump=0.6)
    b = m.node_tree.nodes["Principled BSDF"]
    try:
        inp(b, "Subsurface Weight").default_value = 0.15
    except KeyError:
        pass
    return m


# ---------- geometry ----------------------------------------------------------
def link(obj):
    S.collection.objects.link(obj)
    return obj


def box(name, x0, y0, z0, x1, y1, z1, mat):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new(v) for v in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
        bm.faces.new([vs[i] for i in f])
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.data.materials.append(mat)
    return o


def prism(name, pts, depth_axis, d0, d1, mat):
    """A prism from a 2D profile (in the plane across depth_axis) extruded from d0 to d1."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()

    def P(u, v, d):
        return (d, u, v) if depth_axis == "x" else (u, d, v)

    a = [bm.verts.new(P(u, v, d0)) for u, v in pts]
    c = [bm.verts.new(P(u, v, d1)) for u, v in pts]
    n = len(pts)
    bm.faces.new(a); bm.faces.new(list(reversed(c)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([a[i], a[j], c[j], c[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.data.materials.append(mat)
    return o


def gable_roof(name, cx, x0, x1, y0, y1, zb, pitch, mat, along="x", over=0.45, thick=0.12, fascia=None, wall=None):
    if wall is not None and fascia is None:
        fascia = (None, wall)
    """A gable roof whose ridge runs along `along`, with overhangs and a fascia board."""
    if along == "x":
        half = (y1 - y0) / 2 + over; mid = (y0 + y1) / 2; rise = half * math.tan(math.radians(pitch))
        prof = [(mid - half, zb), (mid + half, zb), (mid, zb + rise)]
        top = [(mid - half, zb), (mid, zb + rise), (mid + half, zb), (mid + half, zb + thick), (mid, zb + rise + thick * 1.3), (mid - half, zb + thick)]
        prism(name, top, "x", x0 - over, x1 + over, mat)
        if fascia:
            prism(name + "_gable", prof, "x", x0 + 0.01, x1 - 0.01, fascia[1])
    else:
        half = (x1 - x0) / 2 + over; mid = (x0 + x1) / 2; rise = half * math.tan(math.radians(pitch))
        prof = [(mid - half, zb), (mid + half, zb), (mid, zb + rise)]
        top = [(mid - half, zb), (mid, zb + rise), (mid + half, zb), (mid + half, zb + thick), (mid, zb + rise + thick * 1.3), (mid - half, zb + thick)]
        prism(name, top, "y", y0 - over, y1 + over, mat)
        if fascia:
            prism(name + "_gable", prof, "y", y0 + 0.01, y1 - 0.01, fascia[1])
    return rise


def window(name, x, z, w, h, face_y, glass, trim, mullions=(1, 1), depth=0.12, sill=True, frame=0.08, side=None):
    """A window on the front face (y = face_y) or a side face (x = face_y when side is set)."""
    t = frame
    if side is None:
        y = face_y
        # the glass sits just proud of the wall face, the frame and muntins proud of the glass
        box(name + "_glass", x - w / 2, y - 0.03, z - h / 2, x + w / 2, y - 0.005, z + h / 2, glass)
        for (a0, b0, a1, b1) in [(x - w / 2 - t, z - h / 2 - t, x + w / 2 + t, z - h / 2), (x - w / 2 - t, z + h / 2, x + w / 2 + t, z + h / 2 + t),
                                 (x - w / 2 - t, z - h / 2, x - w / 2, z + h / 2), (x + w / 2, z - h / 2, x + w / 2 + t, z + h / 2)]:
            box(name + "_tr", a0, y - 0.1, b0, a1, y - 0.005, b1, trim)
        cols, rows = mullions
        for i in range(1, cols):
            xx = x - w / 2 + w * i / cols
            box(name + "_mc", xx - 0.022, y - 0.06, z - h / 2, xx + 0.022, y - 0.02, z + h / 2, trim)
        for i in range(1, rows):
            zz = z - h / 2 + h * i / rows
            box(name + "_mr", x - w / 2, y - 0.06, zz - 0.022, x + w / 2, y - 0.02, zz + 0.022, trim)
        if sill:
            box(name + "_sill", x - w / 2 - t * 1.6, y - 0.1, z - h / 2 - t - 0.05, x + w / 2 + t * 1.6, y + 0.02, z - h / 2 - t, trim)
    else:
        xf = face_y
        sgn = 1 if side == "+" else -1
        if sgn > 0:
            box(name + "_glass", xf + 0.005, x - w / 2, z - h / 2, xf + 0.03, x + w / 2, z + h / 2, glass)
            lo, hi = xf + 0.005, xf + 0.1
        else:
            box(name + "_glass", xf - 0.03, x - w / 2, z - h / 2, xf - 0.005, x + w / 2, z + h / 2, glass)
            lo, hi = xf - 0.1, xf - 0.005
        for (a0, b0, a1, b1) in [(x - w / 2 - t, z - h / 2 - t, x + w / 2 + t, z - h / 2), (x - w / 2 - t, z + h / 2, x + w / 2 + t, z + h / 2 + t),
                                 (x - w / 2 - t, z - h / 2, x - w / 2, z + h / 2), (x + w / 2, z - h / 2, x + w / 2 + t, z + h / 2)]:
            box(name + "_tr", lo, a0, b0, hi, a1, b1, trim)


def blob(name, center, radii, n, r, mat, seed=1, cards=True):
    """Foliage: many small leaf cards (or pebbles) in an ellipsoid, denser toward the surface, joined into one mesh."""
    rr = random.Random(seed)
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for _ in range(n):
        while True:
            p = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-1, 1)))
            if 0.55 <= p.length <= 1:
                break
        # a lumpy crown: push points out by a low-frequency wobble
        wob = 1 + 0.18 * math.sin(p.x * 3.1 + seed) * math.cos(p.y * 2.7 - seed) + 0.12 * math.sin(p.z * 4.0)
        c = Vector(center) + Vector((p.x * radii[0], p.y * radii[1], p.z * radii[2])) * wob
        rad = r * rr.uniform(0.6, 1.3)
        if cards:
            # a leaf: a small quad facing a random direction
            nrm = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-0.3, 1))).normalized()
            t1 = nrm.cross(Vector((0, 0, 1)) if abs(nrm.z) < 0.9 else Vector((1, 0, 0))).normalized()
            t2 = nrm.cross(t1)
            vs = [bm.verts.new(c + (t1 * a + t2 * b) * rad) for a, b in ((-1, 0), (0, -0.42), (1, 0), (0, 0.42))]
            bm.faces.new(vs)
        else:
            ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rad)
            for v in ret["verts"]:
                v.co += c
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.data.materials.append(mat)
    return o


def tree(name, x, y, h, spread, leaf, bark, seed=1, n=9000):
    n = int(n * 2.2)
    me = bpy.data.meshes.new(name + "_t")
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=0.16 * h / 7, radius2=0.08 * h / 7, depth=h * 0.6)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, h * 0.3))
    bm.to_mesh(me); bm.free()
    t = link(bpy.data.objects.new(name + "_t", me)); t.data.materials.append(bark)
    blob(name, (x, y, h * 0.66), (spread, spread * 0.9, h * 0.32), n, 0.12, leaf, seed)


# ---------- the site ----------------------------------------------------------
def backdrop():
    far = mat_leaf("far", (0.02, 0.045, 0.015), (0.06, 0.1, 0.03))
    rr = random.Random(5)
    for i in range(15):
        x = -70 + i * 10 + rr.uniform(-3, 3)
        blob(f"far{i}", (x, 34 + rr.uniform(-4, 4), 6.5 + rr.uniform(-1, 2)), (5.5, 3.5, 4.5), 4000, 0.32, far, 60 + i)
    sid = mat_noisy("nsid", (0.28, 0.27, 0.24), (0.34, 0.33, 0.3), rough=0.8, scale=6, bump=0.05)
    rf = mat_noisy("nrf", (0.03, 0.03, 0.03), (0.06, 0.055, 0.05), rough=0.9, scale=14, bump=0.5)
    for x0 in (-22.0, 13.5):
        box("nb", x0, 2.0, 0, x0 + 8.5, 12.0, 3.2, sid)
        gable_roof("nbr", 0, x0, x0 + 8.5, 2.0, 12.0, 3.2, 30, rf, along="x", over=0.5, wall=sid)


def site(grass, concrete, asphalt):
    backdrop()
    box("ground", -400, -9, -0.2, 400, 400, 0, grass)
    box("walk", -60, -9.4, -0.2, 60, -7.6, 0.04, concrete)      # public sidewalk
    box("tree_lawn", -60, -11.0, -0.2, 60, -9.4, 0.01, grass)
    box("curb", -60, -11.2, -0.2, 60, -11.0, 0.14, concrete)
    box("street", -60, -40, -0.25, 60, -11.2, -0.02, asphalt)


def world(kind):
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    try:
        sky.sky_type = "MULTIPLE_SCATTERING"
    except Exception:
        sky.sky_type = "NISHITA"
    if kind == "day":
        sky.sun_elevation = math.radians(32); sky.sun_rotation = math.radians(215)
        strength = 0.11
    elif kind == "late":
        sky.sun_elevation = math.radians(11); sky.sun_rotation = math.radians(250)
        strength = 0.16
    else:  # dusk, blue hour
        sky.sun_elevation = math.radians(-1.5); sky.sun_rotation = math.radians(265)
        strength = 2.0
    try:
        sky.air_density = 1.2; sky.dust_density = 1.4
    except Exception:
        pass
    bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = strength
    nt.links.new(sky.outputs[0], bg.inputs[0])


def camera(loc, target, lens=30):
    cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
    cam.data.lens = lens
    cam.data.sensor_width = 36
    cam.location = loc
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    S.camera = cam


def warm_light(loc, power=60, color=(1.0, 0.72, 0.42), size=0.15):
    L = bpy.data.lights.new("l", "POINT"); L.energy = power; L.color = color; L.shadow_soft_size = size
    o = link(bpy.data.objects.new("l", L)); o.location = loc


# ---------- the houses --------------------------------------------------------
GRASS = mat_noisy("grass", (0.03, 0.07, 0.015), (0.08, 0.13, 0.03), rough=0.95, scale=2.0, bump=0.5)
CONCRETE = mat_noisy("concrete", (0.42, 0.41, 0.39), (0.56, 0.55, 0.52), rough=0.9, scale=4, bump=0.1)
ASPHALT = mat_noisy("asphalt", (0.035, 0.035, 0.04), (0.07, 0.07, 0.075), rough=0.85, scale=20, bump=0.2)
WHITE = mat_noisy("trim", (0.78, 0.77, 0.74), (0.84, 0.83, 0.8), rough=0.5, scale=8, bump=0.02)
BARK = mat_noisy("bark", (0.06, 0.045, 0.035), (0.12, 0.09, 0.07), rough=0.9, scale=12, bump=0.6)
LEAF = mat_leaf("leaf", (0.02, 0.05, 0.012), (0.08, 0.13, 0.03))
LEAF2 = mat_leaf("leaf2", (0.03, 0.06, 0.015), (0.12, 0.14, 0.04))
SHRUB = mat_leaf("shrub", (0.015, 0.04, 0.015), (0.05, 0.09, 0.03))
MULCH = mat_noisy("mulch", (0.05, 0.03, 0.02), (0.1, 0.06, 0.035), rough=0.95, scale=30, bump=0.5)


def foundation_beds(x0, x1, y, seed=3, n=6):
    box("bed", x0, y - 1.3, -0.1, x1, y, 0.06, MULCH)
    rr = random.Random(seed)
    for i in range(n):
        x = x0 + 0.5 + (x1 - x0 - 1) * i / max(1, n - 1)
        blob(f"shrub{i}{seed}", (x, y - 0.6, 0.42), (0.55, 0.45, 0.4), 1400, 0.07, SHRUB, seed + i)


def bungalow(kind, painted=False):
    """A Park Hill brick bungalow: low side gable, a gabled front porch on brick piers, a front dormer.
    The painted variant is the same plan in limewashed brick, seen from the other corner."""
    lit = kind == "dusk"
    brick = mat_brick("brick", (0.1, 0.028, 0.015), (0.17, 0.05, 0.025), (0.42, 0.4, 0.36))
    if painted:
        brick = mat_brick("brick", (0.58, 0.57, 0.54), (0.64, 0.63, 0.6), (0.48, 0.47, 0.44))
    roof = mat_noisy("shingle", (0.02, 0.02, 0.022), (0.05, 0.045, 0.045), rough=0.9, scale=18, bump=0.8)
    glass = mat_glass("glass", lit=1.6 if lit else 0.0)
    door = mat_plain("door", (0.25, 0.04, 0.03) if painted else (0.05, 0.12, 0.09), 0.35)
    stucco_gable = mat_noisy("gable", (0.62, 0.55, 0.42), (0.68, 0.61, 0.48), rough=0.8, scale=10, bump=0.05)
    site(GRASS, CONCRETE, ASPHALT)
    X0, X1, Y0, Y1 = -5.2, 5.2, 0.0, 9.0
    box("body", X0, Y0, 0, X1, Y1, 3.3, brick)
    box("water_table", X0 - 0.06, Y0 - 0.06, 0, X1 + 0.06, Y1 + 0.06, 0.55, mat_brick("brick2", (0.12, 0.035, 0.02), (0.17, 0.05, 0.03)))
    gable_roof("roof", 0, X0, X1, Y0, Y1, 3.3, 30, roof, along="x", over=0.6, wall=brick)
    # dormer
    box("dormer", -1.4, 1.0, 3.4, 1.4, 4.0, 5.2, stucco_gable)
    gable_roof("droof", 0, -1.4, 1.4, 0.6, 4.0, 5.2, 34, roof, along="y", over=0.3, wall=stucco_gable)
    window("dw", 0, 4.4, 1.6, 0.7, 1.0, glass, WHITE, (3, 1), sill=False)
    # porch: slab, brick piers with tapered posts, gabled roof
    box("porch_slab", -3.6, -2.6, 0, 2.2, 0.0, 0.5, CONCRETE)
    for px in (-3.4, 2.0):
        box("pier", px - 0.25, -2.55, 0.5, px + 0.25, -2.05, 1.5, brick)
        box("post", px - 0.13, -2.43, 1.5, px + 0.13, -2.17, 2.75, WHITE)
    box("beam", -3.7, -2.6, 2.75, 2.3, -2.0, 3.0, WHITE)
    gable_roof("proof", 0, -3.7, 2.3, -2.9, 0.2, 3.0, 26, roof, along="y", over=0.25, fascia=(None, stucco_gable))
    box("steps1", -1.0, -3.2, 0, 0.0, -2.6, 0.33, CONCRETE)
    box("steps2", -1.0, -3.6, 0, 0.0, -3.2, 0.17, CONCRETE)
    box("walk_in", -1.0, -7.6, -0.1, 0.0, -3.6, 0.03, CONCRETE)
    box("door", -1.0, -0.06, 0.5, 0.0, 0.02, 2.6, door)
    for (a0, b0, a1, b1) in [(-1.12, 0.5, -1.0, 2.72), (0.0, 0.5, 0.12, 2.72), (-1.12, 2.6, 0.12, 2.72)]:
        box("door_trim", a0, -0.1, b0, a1, -0.04, b1, WHITE)
    window("w1", 1.2, 1.9, 1.5, 1.3, 0.0, glass, WHITE, (3, 2))
    window("w2", -2.6, 1.9, 0.9, 1.3, 0.0, glass, WHITE, (1, 2))
    window("w3", 3.8, 1.9, 1.2, 1.3, 0.0, glass, WHITE, (2, 2))
    window("ws1", 2.5, 1.9, 1.0, 1.2, X0, glass, WHITE, side="-")
    window("ws2", 6.0, 1.9, 1.0, 1.2, X0, glass, WHITE, side="-")
    box("chimney", 3.6, 5.5, 3.0, 4.4, 6.3, 6.6, brick)
    foundation_beds(0.4, 5.0, -0.05, seed=4, n=4)
    foundation_beds(-5.0, -3.8, -0.05, seed=9, n=2)
    tree("t1", -9.5, 6, 9.0, 3.0, LEAF, BARK, 11)
    tree("t2", 9.0, 9, 10.0, 3.4, LEAF2, BARK, 12)
    tree("t3", 7.5, -10.2, 7.5, 2.4, LEAF, BARK, 13, n=7000)
    if lit:
        warm_light((-1.5, -1.0, 2.6), 70)
        warm_light((0.5, 3.0, 2.0), 250, size=1.0)
    camera((6.8, -14.0, 1.6) if painted else (-6.6, -14.2, 1.6), (0.0, 0, 2.6), lens=28)


def tudor(kind):
    """A 1920s Tudor: steep front-facing gable in cream stucco with half-timbering, brick below, arched door, big chimney."""
    lit = kind == "dusk"
    brick = mat_brick("brick", (0.14, 0.06, 0.035), (0.2, 0.09, 0.05), (0.38, 0.36, 0.32))
    stucco = mat_noisy("stucco", (0.7, 0.64, 0.52), (0.77, 0.71, 0.59), rough=0.85, scale=9, bump=0.08)
    timber = mat_plain("timber", (0.07, 0.045, 0.03), 0.6)
    roof = mat_noisy("slate", (0.025, 0.027, 0.03), (0.06, 0.06, 0.065), rough=0.8, scale=16, bump=0.9)
    glass = mat_glass("glass", lit=1.6 if lit else 0.0)
    door = mat_plain("door", (0.045, 0.022, 0.01), 0.4)
    site(GRASS, CONCRETE, ASPHALT)
    X0, X1, Y0, Y1 = -5.6, 5.0, 0.0, 9.5
    box("body", X0, Y0, 0, X1, Y1, 3.0, brick)
    gable_roof("roof", 0, X0, X1, Y0, Y1, 3.0, 42, roof, along="x", over=0.35, wall=stucco)
    # front gable wing, steep
    box("wing", -0.4, -1.6, 0, 4.4, 0.5, 3.0, brick)
    box("wing_up", -0.4, -1.6, 3.0, 4.4, -1.4, 3.05, timber)
    r = gable_roof("wroof", 0, -0.4, 4.4, -1.9, 4.0, 3.0, 52, roof, along="y", over=0.3, fascia=(None, stucco))
    # half-timbers on the gable face
    for xx in (0.6, 2.0, 3.4):
        hh = 3.0 + (2.4 - abs(xx - 2.0)) * math.tan(math.radians(52)) - 0.4
        box("tim", xx - 0.07, -1.98, 3.0, xx + 0.07, -1.92, hh, timber)
    box("timh", -0.3, -1.98, 3.0, 4.3, -1.92, 3.12, timber)
    window("gw", 2.0, 4.0, 1.2, 0.9, -1.95, glass, timber, (2, 2), sill=False, frame=0.06)
    window("w1", 2.0, 1.6, 2.2, 1.3, -1.6, glass, WHITE, (4, 2))
    # arched entry: a door under a round-headed surround
    box("door", -2.0, -0.06, 0.1, -1.0, 0.02, 2.2, door)
    prism("arch", [(-2.1 + 0.05 * math.cos(a) * 0 + 0.55 + 0.55 * math.cos(a), 2.2 + 0.4 * math.sin(a)) for a in [i * math.pi / 10 for i in range(11)]] + [(-2.1, 2.2)], "y", -0.08, 0.02, door)
    for (a0, b0, a1, b1) in [(-2.3, 0.1, -2.0, 2.3), (-1.0, 0.1, -0.7, 2.3)]:
        box("surround", a0, -0.12, b0, a1, -0.02, b1, CONCRETE)
    box("stoop", -2.6, -1.4, 0, -0.4, 0.0, 0.32, CONCRETE)
    box("walk_in", -2.0, -7.6, -0.1, -1.0, -1.4, 0.03, CONCRETE)
    window("w2", -4.0, 1.7, 1.3, 1.3, 0.0, glass, WHITE, (2, 2))
    window("ws", 3.0, 1.7, 1.1, 1.2, X0, glass, WHITE, side="-")
    box("chimney", -6.3, 3.0, 0, -5.5, 4.2, 8.2, brick)
    box("chimcap", -6.4, 2.9, 8.2, -5.4, 4.3, 8.35, CONCRETE)
    foundation_beds(-5.4, -2.8, -0.05, seed=5, n=3)
    foundation_beds(0.0, 4.2, -1.65, seed=6, n=3)
    tree("t1", 8.5, 7, 11.0, 3.6, LEAF2, BARK, 21)
    tree("t2", -10.5, 9, 9.5, 3.2, LEAF, BARK, 22)
    tree("t3", -6.5, -10.2, 7.0, 2.3, LEAF2, BARK, 23, n=7000)
    if lit:
        warm_light((-1.5, -0.8, 2.6), 60)
        warm_light((2.0, 2.0, 1.8), 260, size=1.0)
    camera((6.4, -14.0, 1.6), (-0.4, 0, 3.0), lens=28)


def modern(kind):
    """A modern infill: two offset volumes with flat roofs, white stucco and cedar, black-framed glass, a slatted fence."""
    lit = kind == "dusk"
    stucco = mat_noisy("stucco", (0.76, 0.76, 0.74), (0.82, 0.82, 0.8), rough=0.85, scale=9, bump=0.05)
    cedar = mat_bands("cedar", (0.09, 0.04, 0.015), (0.17, 0.08, 0.03), axis="x", freq=34, rough=0.55, bump=0.6)
    dark = mat_plain("dark", (0.02, 0.022, 0.025), 0.4)
    glass = mat_glass("glass", lit=1.8 if lit else 0.0)
    site(GRASS, CONCRETE, ASPHALT)
    box("lower", -5.0, 0.0, 0, 3.2, 10.0, 3.4, stucco)
    box("upper", -2.4, 1.0, 3.4, 5.0, 10.0, 6.6, cedar)
    box("upper_cap", -2.5, 0.9, 6.6, 5.1, 10.1, 6.75, dark)
    box("lower_cap", -5.1, -0.1, 3.4, 3.3, 10.1, 3.52, dark)
    box("cant", 3.2, 0.0, 0, 5.0, 10.0, 3.4, cedar)
    window("wl", -2.6, 1.65, 3.4, 2.2, 0.0, glass, dark, (3, 1), sill=False, frame=0.06)
    window("wu", 1.2, 5.0, 4.2, 1.7, 1.0, glass, dark, (2, 1), sill=False, frame=0.06)
    box("door", 3.6, -0.04, 0.12, 4.6, 0.02, 2.5, dark)
    box("canopy", 3.2, -1.3, 2.75, 5.2, 0.0, 2.9, dark)
    box("stoop", 3.3, -1.3, 0, 5.0, 0.0, 0.14, CONCRETE)
    for i in range(4):
        box(f"pav{i}", 3.6, -2.0 - i * 1.4, -0.1, 4.6, -1.0 - i * 1.4 - 0.4, 0.03, CONCRETE)
    # slatted fence along the lot line
    for i in range(22):
        z = 0.12 + i * 0.075
        box(f"slat{i}", -10.0, -4.2, z, -5.4, -4.15, z + 0.05, cedar)
    box("fpost", -5.5, -4.25, 0, -5.4, -4.1, 1.85, dark)
    # ornamental grasses, gravel bed
    box("gravel", -5.0, -1.6, -0.1, 3.2, 0.0, 0.05, mat_noisy("gravel", (0.3, 0.29, 0.27), (0.5, 0.49, 0.46), rough=0.95, scale=60, bump=0.6))
    grass2 = mat_leaf("orn", (0.25, 0.22, 0.1), (0.45, 0.4, 0.2))
    for i, x in enumerate((-4.4, -3.2, -1.9, -0.6, 0.8, 2.1)):
        blob(f"orn{i}", (x, -0.8, 0.4), (0.38, 0.32, 0.45), 900, 0.06, grass2, 40 + i)
    tree("t1", -9.0, 7, 8.5, 2.8, LEAF, BARK, 31)
    tree("t2", 9.5, 11, 10.0, 3.2, LEAF2, BARK, 32)
    if lit:
        warm_light((4.1, -0.7, 2.6), 50)
        warm_light((-2.6, 2.5, 1.8), 300, size=1.2)
        warm_light((1.2, 3.5, 5.0), 260, size=1.2)
    camera((-6.0, -14.0, 1.6), (0.2, 0, 3.4), lens=28)


KIND = NAME.split("-")[1] if "-" in NAME else "day"
{"bungalow": bungalow, "tudor": tudor, "modern": modern, "painted": lambda k: bungalow(k, painted=True)}[NAME.split("-")[0]](KIND)
world("dusk" if KIND == "dusk" else ("late" if KIND == "late" else "day"))
if KIND == "dusk":
    S.view_settings.exposure = 0.4
S.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("done", OUT)
