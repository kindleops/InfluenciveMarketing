"""Cabin listing photographs for /services/frontend-development, built and lit in Blender (Cycles).

Four cabins at dusk, one per listing in the front-end demo:
  1  Laurel Ridge A-frame   cedar A-frame, glass gable, a lit room behind it
  2  Hollow Creek cabin     log cabin with a porch light, blue hour
  3  Spruce Knob loft       shed-roof cabin in snow, last light
  4  Blue Hollow cottage    board-and-batten cottage, lamps on, rhododendron

Run with Blender's Python module (pip install bpy, Python 3.13 for bpy 5.x):
  python scripts/render-cabins.py <n> <out.png> [samples] [width]
then encode to public/services/frontend/cabin-<n>.webp (a little grain is
added first so the sky does not band):
  python scripts/render-cabins.py --encode <in.png> <out.webp>
"""
import math
import random
import sys

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]

if args and args[0] == "--encode":
    from PIL import Image
    import numpy as np

    im = np.asarray(Image.open(args[1]).convert("RGB")).astype(np.float32)
    rng = np.random.default_rng(3)
    im += rng.normal(0, 1.1, im.shape[:2])[..., None]
    out = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).resize((720, 405), Image.LANCZOS)
    out.save(args[2], "WEBP", quality=66, method=6)
    sys.exit(0)

import bpy  # noqa: E402  (bpy first: it makes bmesh and mathutils importable)
import bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

N = int(args[0])
OUT = args[1]
SPP = int(args[2]) if len(args) > 2 else 96
W = int(args[3]) if len(args) > 3 else 1440
H = round(W * 9 / 16)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = SPP
S.cycles.use_adaptive_sampling = True
S.cycles.use_denoising = True
S.cycles.max_bounces = 8
S.cycles.transmission_bounces = 8
S.render.resolution_x, S.render.resolution_y = W, H
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.view_settings.exposure = 0.6
S.render.image_settings.file_format = "PNG"
S.render.image_settings.color_depth = "16"


# ---------- materials -----------------------------------------------------------
def nodes_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    return m, nt, nt.nodes["Principled BSDF"]


def ramp_from(nt, fac, c1, c2, mid=None):
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = (*c1, 1)
    r.color_ramp.elements[1].color = (*c2, 1)
    if mid:
        e = r.color_ramp.elements.new(mid[0])
        e.color = (*mid[1], 1)
    nt.links.new(fac, r.inputs[0])
    return r.outputs[0]


def obj_coords(nt, scale=(1, 1, 1)):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    return mp.outputs[0]


def bump(nt, b, height, strength):
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    nt.links.new(height, bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])


def mat_plain(name, color, rough=0.5, metal=0.0):
    m, nt, b = nodes_mat(name)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def mat_wood(name, c1, c2, boards="z", freq=6.0, rough=0.62, groove=0.5):
    """Boards with grain: bands along `boards` for the seams, stretched noise for the grain."""
    m, nt, b = nodes_mat(name)
    stretch = (1, 1, 14) if boards == "z" else (14, 14, 1)
    grain = nt.nodes.new("ShaderNodeTexWave")
    grain.wave_type = "BANDS"
    grain.inputs["Scale"].default_value = 9
    grain.inputs["Distortion"].default_value = 7
    grain.inputs["Detail"].default_value = 4
    nt.links.new(obj_coords(nt, stretch), grain.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 2.4
    nt.links.new(obj_coords(nt), nz.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMath")
    mix.operation = "MULTIPLY_ADD"
    mix.inputs[1].default_value = 0.45
    nt.links.new(grain.outputs["Fac"], mix.inputs[0])
    nt.links.new(nz.outputs["Fac"], mix.inputs[2])
    nt.links.new(ramp_from(nt, mix.outputs[0], c1, c2), b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    seams = nt.nodes.new("ShaderNodeTexWave")
    seams.wave_type = "BANDS"
    seams.bands_direction = "Z" if boards == "z" else "X"
    seams.wave_profile = "SAW"
    seams.inputs["Scale"].default_value = freq
    nt.links.new(obj_coords(nt), seams.inputs["Vector"])
    sharp = nt.nodes.new("ShaderNodeMath")
    sharp.operation = "POWER"
    sharp.inputs[1].default_value = 6
    nt.links.new(seams.outputs["Fac"], sharp.inputs[0])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = groove
    bp.invert = True
    nt.links.new(sharp.outputs[0], bp.inputs["Height"])
    bp2 = nt.nodes.new("ShaderNodeBump")
    bp2.inputs["Strength"].default_value = 0.08
    nt.links.new(grain.outputs["Fac"], bp2.inputs["Height"])
    nt.links.new(bp2.outputs[0], bp.inputs["Normal"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def mat_metal_roof(name, color, seam=7.0, axis="x"):
    m, nt, b = nodes_mat(name)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = 0.65
    b.inputs["Roughness"].default_value = 0.42
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"
    wv.bands_direction = axis.upper()
    wv.wave_profile = "SAW"
    wv.inputs["Scale"].default_value = seam
    nt.links.new(obj_coords(nt), wv.inputs["Vector"])
    p = nt.nodes.new("ShaderNodeMath")
    p.operation = "POWER"
    p.inputs[1].default_value = 10
    nt.links.new(wv.outputs["Fac"], p.inputs[0])
    bump(nt, b, p.outputs[0], 0.6)
    return m


def mat_noisy(name, c1, c2, rough=0.85, scale=6.0, bump_s=0.25, detail=8.0, sss=0.0, mid=None):
    m, nt, b = nodes_mat(name)
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = detail
    nt.links.new(obj_coords(nt), nz.inputs["Vector"])
    nt.links.new(ramp_from(nt, nz.outputs["Fac"], c1, c2, mid), b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss
    nz2 = nt.nodes.new("ShaderNodeTexNoise")
    nz2.inputs["Scale"].default_value = scale * 14
    nt.links.new(obj_coords(nt), nz2.inputs["Vector"])
    bump(nt, b, nz2.outputs["Fac"], bump_s)
    return m


def mat_foliage(name, c1, c2, snow=False):
    """Needles or leaves: noisy green, a little light through them, snow on upward faces."""
    m, nt, b = nodes_mat(name)
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nt.links.new(obj_coords(nt), nz.inputs["Vector"])
    col = ramp_from(nt, nz.outputs["Fac"], c1, c2)
    if snow:
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(geo.outputs["Normal"], sep.inputs[0])
        r = nt.nodes.new("ShaderNodeMapRange")
        r.inputs["From Min"].default_value = 0.45
        r.inputs["From Max"].default_value = 0.8
        nt.links.new(sep.outputs["Z"], r.inputs["Value"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        nt.links.new(r.outputs[0], mix.inputs["Factor"])
        nt.links.new(col, mix.inputs[6])
        mix.inputs[7].default_value = (0.82, 0.85, 0.9, 1)
        col = mix.outputs[2]
    nt.links.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.7
    b.inputs["Subsurface Weight"].default_value = 0.2
    b.inputs["Subsurface Radius"].default_value = (0.1, 0.2, 0.05)
    return m


def mat_glass_clear(name):
    m, nt, b = nodes_mat(name)
    b.inputs["Base Color"].default_value = (0.9, 0.95, 0.95, 1)
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.02
    b.inputs["IOR"].default_value = 1.5
    return m


def mat_window_lit(name, strength=6.0, warm=(1.0, 0.62, 0.3)):
    """An opaque window with a lit room behind it: reflection on top, warm uneven light below a darker band of furniture."""
    m, nt, b = nodes_mat(name)
    b.inputs["Base Color"].default_value = (0.01, 0.01, 0.012, 1)
    b.inputs["Roughness"].default_value = 0.05
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    # light falls off toward the floor, with a dark sill band where furniture sits
    grad = nt.nodes.new("ShaderNodeMapRange")
    grad.inputs["From Min"].default_value = 0.05
    grad.inputs["From Max"].default_value = 0.95
    grad.inputs["To Min"].default_value = 0.15
    grad.inputs["To Max"].default_value = 1.0
    nt.links.new(sep.outputs["Z"], grad.inputs["Value"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.6
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    nt.links.new(grad.outputs[0], mul.inputs[0])
    nt.links.new(nz.outputs["Fac"], mul.inputs[1])
    # curtains drawn back at either side
    cx = nt.nodes.new("ShaderNodeMath")
    cx.operation = "SUBTRACT"
    cx.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs["X"], cx.inputs[0])
    ab = nt.nodes.new("ShaderNodeMath")
    ab.operation = "ABSOLUTE"
    nt.links.new(cx.outputs[0], ab.inputs[0])
    cur = nt.nodes.new("ShaderNodeMapRange")
    cur.inputs["From Min"].default_value = 0.34
    cur.inputs["From Max"].default_value = 0.42
    cur.inputs["To Min"].default_value = 1.0
    cur.inputs["To Max"].default_value = 0.3
    nt.links.new(ab.outputs[0], cur.inputs["Value"])
    # a sofa back and a table along the sill
    sill = nt.nodes.new("ShaderNodeMapRange")
    sill.inputs["From Min"].default_value = 0.2
    sill.inputs["From Max"].default_value = 0.27
    sill.inputs["To Min"].default_value = 0.25
    sill.inputs["To Max"].default_value = 1.0
    nt.links.new(sep.outputs["Z"], sill.inputs["Value"])
    m2 = nt.nodes.new("ShaderNodeMath")
    m2.operation = "MULTIPLY"
    nt.links.new(mul.outputs[0], m2.inputs[0])
    nt.links.new(cur.outputs[0], m2.inputs[1])
    m3 = nt.nodes.new("ShaderNodeMath")
    m3.operation = "MULTIPLY"
    nt.links.new(m2.outputs[0], m3.inputs[0])
    nt.links.new(sill.outputs[0], m3.inputs[1])
    col = ramp_from(nt, m3.outputs[0], (warm[0] * 0.08, warm[1] * 0.05, warm[2] * 0.03), warm)
    nt.links.new(col, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength
    return m


def mat_snow(name):
    m = mat_noisy(name, (0.78, 0.8, 0.86), (0.9, 0.92, 0.96), rough=0.55, scale=3, bump_s=0.35)
    m.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = 0.3
    return m


# ---------- geometry ------------------------------------------------------------
def link(o):
    S.collection.objects.link(o)
    return o


def mesh_obj(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = link(bpy.data.objects.new(name, me))
    if mat:
        o.data.materials.append(mat)
    return o


def box(name, x0, y0, z0, x1, y1, z1, mat, bevel=0.0):
    bm = bmesh.new()
    vs = [bm.verts.new(v) for v in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, mat)
    if bevel:
        md = o.modifiers.new("b", "BEVEL")
        md.width = bevel
        md.segments = 2
    return o


def prism(name, pts, d0, d1, mat, axis="y"):
    """A 2D profile (u across, v up) extruded along `axis` from d0 to d1."""
    bm = bmesh.new()

    def P(u, v, d):
        return (u, d, v) if axis == "y" else (d, u, v)

    a = [bm.verts.new(P(u, v, d0)) for u, v in pts]
    c = [bm.verts.new(P(u, v, d1)) for u, v in pts]
    bm.faces.new(a)
    bm.faces.new(list(reversed(c)))
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new([a[i], a[j], c[j], c[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm, mat)


def cyl(name, p0, p1, r, mat, seg=16):
    p0, p1 = Vector(p0), Vector(p1)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=(p1 - p0).length)
    o = mesh_obj(name, bm, mat)
    o.location = (p0 + p1) / 2
    o.rotation_euler = (p1 - p0).to_track_quat("Z", "Y").to_euler()
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def cards(name, pts, mat):
    """Foliage cards: a list of (center, normal, size) joined into one mesh."""
    bm = bmesh.new()
    for c, nrm, s in pts:
        t1 = nrm.cross(Vector((0, 0, 1)) if abs(nrm.z) < 0.9 else Vector((1, 0, 0))).normalized()
        t2 = nrm.cross(t1)
        vs = [bm.verts.new(c + (t1 * a + t2 * b * 0.45) * s) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        bm.faces.new(vs)
    return mesh_obj(name, bm, mat)


def spruce(name, x, y, h, mat, bark, rnd, density=1.0, lean=0.0):
    """A conifer: a tapering trunk and whorls of drooping branches, each a spray of needle cards."""
    cyl(name + "_t", (x, y, -0.2), (x + lean, y, h * 0.96), 0.13 * h / 12, bark, 10)
    pts = []
    z = h * rnd.uniform(0.12, 0.2)
    base_r = h * rnd.uniform(0.2, 0.26)
    while z < h:
        t = (h - z) / h
        r = base_r * (t ** 0.9) * rnd.uniform(0.75, 1.15) + 0.15
        k = rnd.randint(5, 8)
        a0 = rnd.uniform(0, 6.28)
        for i in range(k):
            a = a0 + i * 6.283 / k + rnd.uniform(-0.3, 0.3)
            d = Vector((math.cos(a), math.sin(a), 0))
            root = Vector((x + lean * z / h, y, z))
            n = int(26 * r * density) + 4
            for j in range(n):
                s = rnd.uniform(0.15, 1.0)
                p = root + d * (r * s) + Vector((0, 0, -0.32 * r * s * s + rnd.uniform(-0.12, 0.12)))
                p += Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)) * 0.22 * s * r
                nrm = Vector((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), 1)).normalized()
                pts.append((p, nrm, rnd.uniform(0.12, 0.22) * (0.6 + 0.6 * s)))
        z += rnd.uniform(0.28, 0.42) * (h / 12) ** 0.5
    cards(name, pts, mat)


def broadleaf(name, center, radii, n, mat, rnd, size=0.12):
    """A shrub or crown: leaf cards in a lumpy ellipsoid shell."""
    pts = []
    for _ in range(n):
        while True:
            p = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
            if 0.5 <= p.length <= 1:
                break
        wob = 1 + 0.2 * math.sin(p.x * 3.3 + center[0]) * math.cos(p.y * 2.9) + 0.1 * math.sin(p.z * 5)
        c = Vector(center) + Vector((p.x * radii[0], p.y * radii[1], p.z * radii[2])) * wob
        nrm = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.2, 1))).normalized()
        pts.append((c, nrm, size * rnd.uniform(0.6, 1.3)))
    return cards(name, pts, mat)


def ground_cover(name, x0, x1, y0, y1, n, mat, rnd, h=0.25, size=0.1):
    """Ferns over a rectangle: each plant a few arching fronds of small leaflets."""
    pts = []
    for _ in range(n):
        c = Vector((rnd.uniform(x0, x1), rnd.uniform(y0, y1), 0))
        for _ in range(rnd.randint(4, 7)):
            a = rnd.uniform(0, 6.283)
            d = Vector((math.cos(a), math.sin(a), 0))
            ln = rnd.uniform(0.6, 1.0) * h * 1.6
            for k in range(9):
                t = (k + 1) / 9
                p = c + d * (t * ln) + Vector((0, 0, math.sin(t * 2.6) * h))
                nrm = (Vector((0, 0, 1)) - d * 0.4 + Vector((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), 0))).normalized()
                pts.append((p, nrm, size * (1.1 - 0.7 * t)))
    return cards(name, pts, mat)


def forest(rnd, needles, bark, x0, x1, y0, y1, n, hmin, hmax, keep_out=None, density=0.7):
    for i in range(n):
        for _ in range(30):
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            if not keep_out or not (keep_out[0] < x < keep_out[1] and keep_out[2] < y < keep_out[3]):
                break
        spruce(f"tr{i}_{int(x)}_{int(y)}", x, y, rnd.uniform(hmin, hmax), needles, bark, rnd, density)


# ---------- light, sky, camera ---------------------------------------------------
def sky(elev, rot, strength, air=1.0, dust=1.0, ozone=1.0):
    w = bpy.data.worlds.new("w")
    S.world = w
    w.use_nodes = True
    nt = w.node_tree
    sk = nt.nodes.new("ShaderNodeTexSky")
    try:
        sk.sky_type = "MULTIPLE_SCATTERING"
    except Exception:
        sk.sky_type = "NISHITA"
    sk.sun_elevation = math.radians(elev)
    sk.sun_rotation = math.radians(rot)
    sk.air_density, sk.aerosol_density, sk.ozone_density = air, dust, ozone
    bg = nt.nodes["Background"]
    bg.inputs["Strength"].default_value = strength
    nt.links.new(sk.outputs[0], bg.inputs[0])


def area(loc, target, size, energy, color, size_y=None, visible=False):
    l = link(bpy.data.objects.new("a", bpy.data.lights.new("a", "AREA")))
    l.data.energy = energy
    l.data.color = color
    l.data.shape = "RECTANGLE"
    l.data.size = size
    l.data.size_y = size_y or size
    l.location = loc
    l.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    l.visible_camera = visible
    return l


def point(loc, energy, color, radius=0.08):
    l = link(bpy.data.objects.new("p", bpy.data.lights.new("p", "POINT")))
    l.data.energy = energy
    l.data.color = color
    l.data.shadow_soft_size = radius
    l.location = loc
    return l


def camera(loc, target, lens=50, fstop=2.8, focus=None):
    cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
    cam.data.lens = lens
    cam.data.sensor_width = 36
    cam.location = loc
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    cam.data.dof.use_dof = True
    cam.data.dof.aperture_fstop = fstop
    cam.data.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    S.camera = cam


WARM = (1.0, 0.6, 0.3)
LAMP = (1.0, 0.68, 0.4)
rnd = random.Random(N * 17 + 3)

# Shared materials
BARK = mat_noisy("bark", (0.06, 0.045, 0.035), (0.14, 0.1, 0.075), rough=0.9, scale=4, bump_s=0.6)
NEEDLES = mat_foliage("needles", (0.012, 0.03, 0.018), (0.04, 0.07, 0.035), snow=(N == 3))
FLOOR = mat_noisy("floor", (0.05, 0.035, 0.022), (0.13, 0.09, 0.05), rough=0.95, scale=1.4, bump_s=0.4, mid=(0.55, (0.08, 0.075, 0.035)))
FERN = mat_foliage("fern", (0.03, 0.06, 0.02), (0.08, 0.12, 0.04))
LITTER = mat_foliage("litter", (0.09, 0.05, 0.02), (0.2, 0.12, 0.05))
STONE = mat_noisy("stone", (0.12, 0.115, 0.11), (0.26, 0.25, 0.23), rough=0.8, scale=5, bump_s=0.5)
DARK = mat_plain("darkwood", (0.04, 0.03, 0.025), 0.6)


def site(snow=False, keep=(-7, 7, -6, 9)):
    g = mat_snow("snowground") if snow else FLOOR
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=80, y_segments=80, size=60)
    for v in bm.verts:
        # gentle rolling ground that rises behind the cabin
        v.co.z = 0.25 * math.sin(v.co.x * 0.31) * math.cos(v.co.y * 0.27) + max(0, v.co.y - 8) * 0.12
    o = mesh_obj("ground", bm, g)
    for f in o.data.polygons:
        f.use_smooth = True
    if not snow:
        ground_cover("ferns", -16, 16, -10, 14, 240, FERN, rnd, h=0.3, size=0.07)
    forest(rnd, NEEDLES, BARK, -34, 34, 10, 44, 46, 13, 24, density=0.5)
    forest(rnd, NEEDLES, BARK, -26, -9, -4, 12, 7, 11, 19, density=0.75)
    forest(rnd, NEEDLES, BARK, 9, 26, -4, 12, 7, 11, 19, density=0.75)


# ---------- the four cabins -----------------------------------------------------------
def aframe():
    """Laurel Ridge A-frame: cedar, a standing-seam roof, a glass gable, a lit room and loft."""
    cedar = mat_wood("cedar", (0.22, 0.1, 0.045), (0.42, 0.22, 0.1), boards="x", freq=9)
    inner = mat_wood("pine", (0.4, 0.24, 0.12), (0.62, 0.4, 0.22), boards="x", freq=7, groove=0.3)
    roof = mat_metal_roof("roof", (0.03, 0.035, 0.035), seam=4.0, axis="y")
    glass = mat_glass_clear("glass")
    half, peak, d0, d1, t = 4.2, 7.6, 0.0, 9.0, 0.28
    slope = math.atan2(peak, half)
    # two roof slabs, metal outside and pine inside, each a thick parallelogram in x-z
    for sgn in (-1, 1):
        nx, nz = -sgn * math.sin(slope), math.cos(slope)
        a = (sgn * (half + 0.5), -0.5 * peak / half)
        b = (0, peak + 0.15)
        outer = [(a[0], a[1]), (b[0], b[1]), (b[0] - nx * t, b[1] + nz * t), (a[0] - nx * t, a[1] + nz * t)]
        o = prism("roof", [(u, v) for u, v in outer], d0 - 0.6, d1 + 0.4, roof)
        inner_p = [(a[0] * 0.98, a[1] - 0.02), (b[0], b[1] - 0.02), (b[0] + nx * 0.18, b[1] - nz * 0.18), (a[0] * 0.98 + nx * 0.18, a[1] - nz * 0.18)]
        prism("ceil", inner_p, d0 + 0.05, d1, inner)
    # back gable wall in cedar, floor, loft
    prism("back", [(-half, 0), (half, 0), (0, peak)], d1 - 0.2, d1, cedar)
    box("floor", -half, d0, -0.1, half, d1, 0.05, inner)
    box("loft", -half * 0.55, d0 + 3.2, 3.6, half * 0.55, d1, 3.78, inner)
    box("loftrail", -half * 0.46, d0 + 3.18, 3.78, half * 0.46, d0 + 3.24, 4.6, DARK)
    # front: a glass gable framed in timber, with a door
    prism("glass", [(-half + 0.35, 0.15), (half - 0.35, 0.15), (0, peak - 0.45)], d0 + 0.02, d0 + 0.06, glass)
    for x in (-2.4, -1.2, 0, 1.2, 2.4):
        top = peak * (1 - abs(x) / half) - 0.35
        box("mull", x - 0.06, d0 - 0.06, 0.1, x + 0.06, d0 + 0.08, max(0.4, top), DARK)
    for zz in (2.4, 3.9, 5.2):
        w = half * (1 - zz / peak) - 0.2
        box("tran", -w, d0 - 0.06, zz - 0.06, w, d0 + 0.08, zz + 0.06, DARK)
    for sgn in (-1, 1):
        cyl("rafter", (sgn * (half - 0.2), d0 - 0.1, 0.1), (0, d0 - 0.1, peak - 0.15), 0.1, DARK, 6)
    # inside: sofa, rug, a table lamp, a pendant, a stove; warm light fills the room
    sofa = mat_noisy("sofa", (0.18, 0.12, 0.08), (0.28, 0.2, 0.13), rough=0.95, scale=12, bump_s=0.2)
    box("sofa", -2.2, 3.0, 0.05, 1.6, 3.95, 0.82, sofa, bevel=0.08)
    box("sofaback", -2.2, 3.7, 0.05, 1.6, 4.05, 1.15, sofa, bevel=0.08)
    box("rug", -2.6, 1.0, 0.05, 2.2, 3.2, 0.07, mat_noisy("rug", (0.35, 0.16, 0.08), (0.6, 0.42, 0.25), scale=9, bump_s=0.3))
    box("table", -1.0, 1.5, 0.05, 0.6, 2.4, 0.45, DARK, bevel=0.03)
    cyl("stove", (2.4, 5.2, 0.05), (2.4, 5.2, 1.0), 0.35, mat_plain("iron", (0.02, 0.02, 0.02), 0.5, 0.6))
    cyl("flue", (2.4, 5.2, 1.0), (2.4, 5.2, 9.0), 0.09, mat_plain("iron2", (0.02, 0.02, 0.02), 0.45, 0.7))
    shade = mat_plain("shade", (0.9, 0.75, 0.5), 0.6)
    shade.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*LAMP, 1)
    shade.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 6
    cyl("pendant", (0, 3.4, 5.2), (0, 3.4, 5.5), 0.28, shade, 24)
    point((0, 3.4, 5.0), 260, LAMP, 0.25)
    point((-2.9, 3.4, 1.1), 120, LAMP, 0.15)
    area((0, 5.5, 3.5), (0, 3, 0), 3.0, 500, WARM, 2.0)
    area((0, 7.5, 5.0), (0, 7.5, 3.8), 2.0, 160, WARM)
    # deck on posts, rail, steps; the cabin sits a little up its slope
    deck = mat_wood("deck", (0.2, 0.12, 0.07), (0.34, 0.22, 0.13), boards="x", freq=10, groove=0.6)
    box("deck", -half - 0.6, -3.0, -0.12, half + 0.6, d0, 0.05, deck)
    for x in (-half - 0.5, -1.5, 1.5, half + 0.5):
        box("post", x - 0.07, -3.0, 0.05, x + 0.07, -2.86, 1.05, DARK)
    box("rail", -half - 0.6, -3.0, 1.0, half + 0.6, -2.86, 1.08, DARK)
    for x in [i * 0.18 - half - 0.5 for i in range(int((2 * half + 1) / 0.18))]:
        if abs(x) > 0.75:
            box("bal", x - 0.02, -2.97, 0.05, x + 0.02, -2.9, 1.0, DARK)
    for i in range(3):
        box("step", -0.7, -3.0 - 0.32 * (i + 1), -0.12 - 0.17 * (i + 1), 0.7, -3.0 - 0.32 * i, 0.05 - 0.17 * (i + 1), deck)
    # a porch lantern spilling onto the deck
    point((-1.0, d0 - 0.3, 2.3), 40, LAMP, 0.05)
    site(keep=(-7, 7, -6, 10))
    for i, (x, y) in enumerate([(-5.6, -3.6), (5.4, -3.2), (-6.4, 1.5), (6.0, 2.2)]):
        broadleaf(f"rhodo{i}", (x, y, 0.6), (0.9, 0.7, 0.6), 4200, mat_foliage("rh", (0.015, 0.04, 0.015), (0.05, 0.09, 0.03)), rnd, 0.055)
    sky(-2.0, 250, 4.0, air=1.0, dust=1.5)
    camera((-12.5, -17.0, 2.2), (0.6, 3.0, 3.2), lens=38, fstop=1.8)
    # a branch close to the lens on the right, out of focus
    spruce("near", 9.0, -12.5, 9.0, NEEDLES, BARK, rnd, 1.2)


def gable_cabin(kind):
    """Log cabin (2), shed-roof loft in snow (3) or board-and-batten cottage (4)."""
    if kind == 2:
        wall = mat_wood("logs", (0.17, 0.09, 0.045), (0.36, 0.2, 0.1), boards="x", freq=1.0, groove=0.0)
        roofm = mat_metal_roof("roof", (0.08, 0.05, 0.035), seam=4.0, axis="x")
    elif kind == 3:
        wall = mat_wood("cedar", (0.06, 0.035, 0.02), (0.15, 0.085, 0.045), boards="x", freq=5, groove=0.7)
        roofm = mat_snow("roofsnow")
    else:
        wall = mat_noisy("paint", (0.25, 0.3, 0.28), (0.3, 0.35, 0.33), rough=0.7, scale=3, bump_s=0.08)
        roofm = mat_metal_roof("roof", (0.03, 0.035, 0.04), seam=4.0, axis="x")
    trim = mat_plain("trim", (0.62, 0.58, 0.5) if kind == 4 else (0.05, 0.04, 0.03), 0.55)
    x0, x1, y0, y1 = -4.5, 4.5, 0.0, 6.5
    wh = 3.1
    if kind == 2:
        # stacked logs with notched corners, chinking between them
        box("walls", x0 + 0.06, y0 + 0.06, 0, x1 - 0.06, y1 - 0.06, wh, mat_noisy("chink", (0.42, 0.4, 0.36), (0.52, 0.5, 0.45), scale=8))
        z, i = 0.17, 0
        while z < wh:
            off = 0.0 if i % 2 == 0 else 0.15
            for yy in (y0, y1):
                cyl("log", (x0 - 0.35, yy, z + off), (x1 + 0.35, yy, z + off), 0.165, wall, 14)
            for xx in (x0, x1):
                cyl("log", (xx, y0 - 0.35, z + 0.15 - off), (xx, y1 + 0.35, z + 0.15 - off), 0.165, wall, 14)
            z += 0.3
            i += 1
    else:
        box("walls", x0, y0, 0, x1, y1, wh, wall)
    box("found", x0 - 0.1, y0 - 0.1, -0.6, x1 + 0.1, y1 + 0.1, 0.05, STONE)
    if kind == 3:
        # shed roof rising toward the view, deep overhang, snow on top
        hi = 5.6
        prism("upper", [(y0 - 0.01, wh), (y1, wh), (y1, wh + 0.01), (y0 - 0.01, hi)], x0 + 0.01, x1 - 0.01, wall, axis="x")
        prism("roof", [(y0 - 1.3, hi + 0.15), (y1 + 0.7, wh + 0.1), (y1 + 0.7, wh + 0.42), (y0 - 1.3, hi + 0.47)], x0 - 0.8, x1 + 0.8, roofm, axis="x")
        prism("fascia", [(y0 - 1.3, hi - 0.05), (y1 + 0.7, wh - 0.1), (y1 + 0.7, wh + 0.15), (y0 - 1.3, hi + 0.15)], x0 - 0.8, x1 + 0.8, DARK, axis="x")
        win = [(-2.6, 2.6, 0.5, wh + 1.9, -0.02)]
    else:
        pitch = 34 if kind == 2 else 42
        half = (y1 - y0) / 2 + 0.6
        rise = half * math.tan(math.radians(pitch))
        mid = (y0 + y1) / 2
        prism("gable", [(mid - (y1 - y0) / 2, wh), (mid + (y1 - y0) / 2, wh), (mid, wh + rise * (y1 - y0) / 2 / half)], x0, x1, wall, axis="x")
        th = 0.16
        prism("roof", [(mid - half, wh - 0.4), (mid, wh - 0.4 + rise), (mid + half, wh - 0.4), (mid + half, wh - 0.4 + th), (mid, wh - 0.4 + rise + th * 1.3), (mid - half, wh - 0.4 + th)], x0 - 0.7, x1 + 0.7, roofm, axis="x")
        cyl("chim", (3.2, 3.6, wh), (3.2, 3.6, wh + rise + 1.0), 0.45, STONE, 8)
        win = [(-3.2, -1.6, 0.9, 2.4, -0.02), (1.6, 3.2, 0.9, 2.4, -0.02), (-0.5, 0.5, 0.05, 2.3, -0.02)]
    lit = mat_window_lit("lit", strength=2.4 if kind != 3 else 2.8)
    if kind in (3, 4):
        # board and batten: a batten every 45 cm on the front and the right side, clear of the openings
        if kind == 4:
            bat = mat_noisy("batten", (0.27, 0.32, 0.3), (0.33, 0.38, 0.36), rough=0.65, scale=4, bump_s=0.1)
        else:
            bat = mat_wood("cedarbat", (0.07, 0.04, 0.022), (0.17, 0.1, 0.055), boards="x", freq=1, groove=0.0)
        top = wh if kind == 4 else 5.5
        xx = x0 + 0.1
        while xx < x1:
            if not any(a - 0.15 < xx < b + 0.15 for (a, b, z0, z1, dy) in win):
                box("bat", xx - 0.03, y0 - 0.05, 0.05, xx + 0.03, y0, top, bat)
            xx += 0.45
        yy = y0 + 0.1
        while yy < y1:
            if not 1.85 < yy < 3.75:
                box("bat", x1, yy - 0.03, 0.05, x1 + 0.05, yy + 0.03, wh, bat)
            yy += 0.45
    if kind == 2:
        win = [(a, b, z0, z1, -0.2) for (a, b, z0, z1, dy) in win]
    for i, (a, b, z0, z1, dy) in enumerate(win):
        box(f"win{i}", a, y0 + dy - 0.03, z0, b, y0 + dy + 0.01, z1, lit)
        for (p, q, r, s) in [(a - 0.1, z0 - 0.1, b + 0.1, z0), (a - 0.1, z1, b + 0.1, z1 + 0.1), (a - 0.1, z0, a, z1), (b, z0, b + 0.1, z1)]:
            box("tr", p, y0 + dy - 0.1, q, r, y0 + dy + 0.04, s, trim)
        if kind == 3:
            for k in range(1, 4):
                xx = a + (b - a) * k / 4
                box("m", xx - 0.04, y0 - 0.08, z0, xx + 0.04, y0 + 0.02, z1, trim)
            # a transom bar at ceiling height
            box("transom", a, y0 - 0.08, wh - 0.04, b, y0 + 0.02, wh + 0.04, trim)
        area(((a + b) / 2, y0 - 0.6, (z0 + z1) / 2), ((a + b) / 2, y0 - 4, 0), b - a, 70 * (b - a), WARM, z1 - z0)
    # side windows glow too
    box("sidewin", x1 - 0.01, 2.0, 1.0, x1 + 0.03, 3.6, 2.3, lit)
    if kind != 3:
        # a covered porch across the front with posts and a lantern
        deck = mat_wood("porch", (0.16, 0.1, 0.06), (0.3, 0.19, 0.11), boards="x", freq=10, groove=0.6)
        box("porch", x0, -2.4, -0.1, x1, y0, 0.3, deck)
        prism("porchroof", [(-2.6, 2.9), (y0 + 0.01, wh + 0.05), (y0 + 0.01, wh + 0.2), (-2.6, 3.05)], x0 - 0.2, x1 + 0.2, roofm, axis="x")
        for x in (x0 + 0.15, -1.6, 1.6, x1 - 0.15):
            box("post", x - 0.09, -2.35, 0.3, x + 0.09, -2.17, 2.95, trim if kind == 4 else DARK)
        point((-0.9, -0.3, 2.4), 35, LAMP, 0.05)
        if kind == 2:
            box("chair", 2.0, -1.4, 0.3, 2.7, -0.8, 0.9, DARK, bevel=0.04)
    if kind == 3:
        # snow on the ground, the trees and the roof; last light in the west
        site(snow=True, keep=(-7, 7, -6, 10))
        sky(-1.8, 235, 3.5, air=1.0, dust=2.0)
        camera((10.5, -19, 1.7), (-0.4, 2.0, 2.6), lens=40, fstop=1.8)
    else:
        site(keep=(-7, 7, -6, 10))
        rhodo = mat_foliage("rh", (0.015, 0.04, 0.015), (0.05, 0.09, 0.03))
        for i, (x, y) in enumerate([(-5.6, -2.8), (5.8, -2.0), (-6.4, 3.0)]):
            broadleaf(f"rh{i}", (x, y, 0.6), (1.0, 0.8, 0.7), 4500, rhodo, rnd, 0.055)
        sky(-2.0 if kind == 2 else -1.0, 255, 4.0, air=1.0, dust=1.3)
        if kind == 2:
            camera((-8.5, -15.5, 1.7), (0.0, 1.5, 2.3), lens=40, fstop=1.8)
        else:
            camera((8.0, -18.5, 1.8), (-0.3, 1.5, 2.6), lens=40, fstop=1.8)
    spruce("near", -9.5 if kind != 2 else 8.5, -11.0, 9.0, NEEDLES, BARK, rnd, 1.2)


if N == 1:
    aframe()
else:
    gable_cabin(N)

S.render.filepath = OUT
bpy.ops.render.render(write_still=True)
