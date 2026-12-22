"""Photographs for the example sites on /services/web-design (decisions/flagship/web), built and lit in Blender (Cycles).

One scene for each invented business, seen by a few cameras: a wide view, a
portrait taller than the slot it will be put in, and one or two details. No
people, no real brands, nothing traced from a photograph.

Run with Blender's Python module (pip install bpy, Python 3.13 for bpy 5.x):
  python scripts/render-sites.py <scene> <outdir> [samples] [camera …]
then encode to public/services/web/<scene>-<camera>.webp:
  python scripts/render-sites.py --encode <outdir> public/services/web
"""
import math
import os
import random
import sys

args = sys.argv[1:]
if args and args[0] == "--encode":
    from PIL import Image
    import numpy as np

    rng = np.random.default_rng(3)
    for f in sorted(os.listdir(args[1])):
        if not f.endswith(".png"):
            continue
        im = np.asarray(Image.open(os.path.join(args[1], f)).convert("RGB")).astype(np.float32)
        im += rng.normal(0, 1.3, im.shape[:2])[..., None]
        out = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))
        out.thumbnail((1200, 960), Image.LANCZOS)
        out.save(os.path.join(args[2], f[:-4] + ".webp"), "WEBP", quality=64, method=6)
    sys.exit(0)

import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector, noise  # noqa: E402

NAME, OUT = args[0], args[1]
SPP = int(args[2]) if len(args) > 2 else 80
ONLY = args[3:]
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = SPP
S.cycles.use_adaptive_sampling = True
S.cycles.use_denoising = True
S.cycles.max_bounces = 7
S.render.threads_mode = "FIXED"
S.render.threads = 2
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.render.image_settings.file_format = "PNG"


# ---------- materials ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def base(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]


def coords(nt, sc=(1, 1, 1)):
    t = nt.nodes.new("ShaderNodeTexCoord")
    p = nt.nodes.new("ShaderNodeMapping")
    p.inputs["Scale"].default_value = sc
    nt.links.new(t.outputs["Object"], p.inputs["Vector"])
    return p.outputs[0]


def mat(c, rough=0.5, metal=0.0, c2=None, scale=4.0, bump=0.0, bscale=60.0, stretch=(1, 1, 1), sheen=0.0, sss=0.0, coat=0.0, detail=6.0):
    """A surface: one colour or two mottled by noise, with fine relief."""
    m, nt, b = base(c)
    b.inputs["Base Color"].default_value = (*lin(c), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Coat Weight"].default_value = coat
    if c2:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        nt.links.new(coords(nt, stretch), n.inputs["Vector"])
        r = nt.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].color = (*lin(c), 1)
        r.color_ramp.elements[1].color = (*lin(c2), 1)
        r.color_ramp.elements[0].position = 0.36
        r.color_ramp.elements[1].position = 0.66
        nt.links.new(n.outputs[0], r.inputs[0])
        nt.links.new(r.outputs[0], b.inputs["Base Color"])
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = bscale
        nt.links.new(coords(nt, stretch), n.inputs["Vector"])
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.02
        nt.links.new(n.outputs[0], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def wood(c, c2, axis="x", rough=0.5, scale=5.0, coat=0.0):
    st = {"x": (0.12, 1.6, 1.6), "y": (1.6, 0.12, 1.6), "z": (1.6, 1.6, 0.12)}[axis]
    return mat(c, rough, c2=c2, scale=scale, bump=0.12, bscale=scale * 9, stretch=st, coat=coat, detail=9)


def weave(c, c2):
    m, nt, b = base("weave")
    b.inputs["Roughness"].default_value = 0.92
    b.inputs["Sheen Weight"].default_value = 0.35
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 7
    nt.links.new(coords(nt), n.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = (*lin(c), 1)
    r.color_ramp.elements[1].color = (*lin(c2), 1)
    nt.links.new(n.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs["Base Color"])
    h = None
    for d in ("X", "Y"):
        w = nt.nodes.new("ShaderNodeTexWave")
        w.bands_direction = d
        w.inputs["Scale"].default_value = 26
        w.inputs["Distortion"].default_value = 1.5
        nt.links.new(coords(nt), w.inputs["Vector"])
        if h is None:
            h = w
        else:
            a = nt.nodes.new("ShaderNodeMath")
            a.operation = "MAXIMUM"
            nt.links.new(h.outputs[1], a.inputs[0])
            nt.links.new(w.outputs[1], a.inputs[1])
            bp = nt.nodes.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = 0.35
            bp.inputs["Distance"].default_value = 0.004
            nt.links.new(a.outputs[0], bp.inputs["Height"])
            nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def glow(c, k):
    m, nt, b = base("glow")
    b.inputs["Base Color"].default_value = (*lin(c), 1)
    b.inputs["Emission Color"].default_value = (*lin(c), 1)
    b.inputs["Emission Strength"].default_value = k
    return m


def glass(c="#ffffff", rough=0.0, thin=True):
    """Window glass that lets the light through: mostly clear, a little mirror."""
    m = bpy.data.materials.new("glass")
    m.use_nodes = True
    nt = m.node_tree
    o = nt.nodes["Material Output"]
    if not thin:
        b = nt.nodes["Principled BSDF"]
        b.inputs["Transmission Weight"].default_value = 1
        b.inputs["Base Color"].default_value = (*lin(c), 1)
        b.inputs["Roughness"].default_value = rough
        return m
    t = nt.nodes.new("ShaderNodeBsdfTransparent")
    t.inputs[0].default_value = (*lin(c), 1)
    g = nt.nodes.new("ShaderNodeBsdfGlossy")
    g.inputs["Roughness"].default_value = 0.02
    f = nt.nodes.new("ShaderNodeFresnel")
    x = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(f.outputs[0], x.inputs[0])
    nt.links.new(t.outputs[0], x.inputs[1])
    nt.links.new(g.outputs[0], x.inputs[2])
    nt.links.new(x.outputs[0], o.inputs[0])
    return m


# ---------- shapes ----------
def put(bm, m, smooth=False, bevel=0.0, seg=3, name="o"):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    S.collection.objects.link(o)
    me.materials.append(m)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if bevel:
        d = o.modifiers.new("b", "BEVEL")
        d.width = bevel
        d.segments = seg
        d.limit_method = "ANGLE"
    return o


def box(x0, y0, z0, x1, y1, z1, m, bevel=0.0, seg=3):
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
        bm.faces.new([v[i] for i in f])
    return put(bm, m, bevel > 0, bevel, seg)


def cyl(p0, p1, r, m, r2=None, seg=32, bevel=0.0):
    p0, p1 = Vector(p0), Vector(p1)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=(p1 - p0).length)
    o = put(bm, m, True, bevel or 0.0001, 2)
    o.location = (p0 + p1) / 2
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (p1 - p0).to_track_quat("Z", "Y")
    return o


def ball(p, r, m, sc=(1, 1, 1), lump=0.0, sub=4):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if lump:
        for v in bm.verts:
            v.co += v.co.normalized() * noise.noise(v.co * (2.2 / r) + Vector(p)) * lump * r
    o = put(bm, m, True)
    o.location = p
    o.scale = sc
    return o


def lathe(pts, m, at=(0, 0, 0), seg=48):
    """(radius, height) pairs turned about z."""
    bm = bmesh.new()
    rings = [[bm.verts.new((r * math.cos(a * math.tau / seg), r * math.sin(a * math.tau / seg), z)) for a in range(seg)] for r, z in pts]
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new([a[i], a[j], b[j], b[i]])
    bm.faces.new(rings[0])
    bm.faces.new(rings[-1])
    o = put(bm, m, True, 0.0001)
    o.location = at
    return o


def prism(pts, d0, d1, m, axis="y", bevel=0.0, seg=3):
    def P(u, v, d):
        return (u, d, v) if axis == "y" else (d, u, v)
    bm = bmesh.new()
    a = [bm.verts.new(P(u, v, d0)) for u, v in pts]
    c = [bm.verts.new(P(u, v, d1)) for u, v in pts]
    bm.faces.new(a)
    bm.faces.new(list(reversed(c)))
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new([a[i], a[j], c[j], c[i]])
    return put(bm, m, bevel > 0, bevel, seg)


def soft(x0, y0, z0, x1, y1, z1, m, wob=0.02, sub=3, n=2.0, crease=0.0):
    """A cushion: a rounded box, gently uneven."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=7, use_grid_fill=True)
    sx, sy, sz = x1 - x0, y1 - y0, z1 - z0
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    lo = min(sx, sy, sz)
    for v in bm.verts:
        p = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        # round the edges toward the core
        core = Vector((max(-sx / 2 + lo / 2, min(sx / 2 - lo / 2, p.x)), max(-sy / 2 + lo / 2, min(sy / 2 - lo / 2, p.y)), max(-sz / 2 + lo / 2, min(sz / 2 - lo / 2, p.z))))
        d = p - core
        k = max(abs(d.x), abs(d.y), abs(d.z)) / max(1e-6, d.length)
        p = core + d * (0.45 + 0.55 * k)
        p += Vector((0, 0, noise.noise((p + c) * n) * wob + noise.noise((p + c) * n * 3) * wob * 0.4))
        v.co = p + c
    o = put(bm, m, True)
    d = o.modifiers.new("s", "SUBSURF")
    d.levels = d.render_levels = sub
    return o


def drape(over, size, res, at, m, frames=70, thick=0.006):
    """A cloth let fall over `over`."""
    for o in over:
        o.modifiers.new("c", "COLLISION")
        o.collision.thickness_outer = 0.01
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=int(res * size[1] / size[0]), size=0.5)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], noise.noise(v.co * 5) * 0.02))
    o = put(bm, m, True)
    o.location = at
    d = o.modifiers.new("cl", "CLOTH")
    d.settings.quality = 5
    d.settings.mass = 0.35
    d.settings.bending_stiffness = 0.6
    d.collision_settings.use_self_collision = False
    for f in range(1, frames):
        S.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    q = bpy.data.objects.new("cloth", me)
    S.collection.objects.link(q)
    q.matrix_world = o.matrix_world
    bpy.data.objects.remove(o)
    for p in me.polygons:
        p.use_smooth = True
    t = q.modifiers.new("t", "SOLIDIFY")
    t.thickness = thick
    s = q.modifiers.new("s", "SUBSURF")
    s.levels = s.render_levels = 1
    return q


def crown(p, r, m, n=2600, leaf=0.09, squash=0.8, clumps=14):
    """Foliage: a few thousand small leaves, gathered in clumps so light falls between them."""
    bm = bmesh.new()
    cs = []
    for _ in range(clumps):
        a, q, z = random.random() * math.tau, math.sqrt(random.random()), random.uniform(-1, 1)
        k = math.sqrt(max(0.05, 1 - z * z))
        cs.append((Vector((math.cos(a) * q * k * r * 0.8, math.sin(a) * q * k * r * 0.8, z * r * squash * 0.8)), r * random.uniform(0.28, 0.46)))
    for i in range(n):
        c, cr = cs[i % clumps]
        d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
        o = c + d * cr * random.random() ** 0.35
        u = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 0.6))).normalized()
        v = u.cross(d + Vector((0.01, 0.02, 0.03))).normalized()
        s = leaf * random.uniform(0.6, 1.3)
        vs = [bm.verts.new(o + u * s), bm.verts.new(o + v * s * 0.45), bm.verts.new(o - u * s), bm.verts.new(o - v * s * 0.45)]
        bm.faces.new(vs)
    me = bpy.data.meshes.new("crown")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("crown", me)
    S.collection.objects.link(ob)
    me.materials.append(m)
    ob.location = p
    return ob


# ---------- light and camera ----------
def sun(az, el, k, c="#ffe2c0", size=0.7):
    d = bpy.data.lights.new("sun", "SUN")
    d.energy = k
    d.color = lin(c)
    d.angle = math.radians(size)
    o = bpy.data.objects.new("sun", d)
    a, e = math.radians(az), math.radians(el)
    v = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = v.to_track_quat("Z", "Y")
    S.collection.objects.link(o)


def area(p, to, w, h, k, c="#ffffff"):
    d = bpy.data.lights.new("a", "AREA")
    d.shape = "RECTANGLE"
    d.size, d.size_y = w, h
    d.energy = k
    d.color = lin(c)
    o = bpy.data.objects.new("a", d)
    o.location = p
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(p) - Vector(to)).to_track_quat("Z", "Y")
    o.visible_camera = False
    S.collection.objects.link(o)


def lamp(p, k, c="#ffc27a", r=0.05):
    d = bpy.data.lights.new("p", "POINT")
    d.energy = k
    d.color = lin(c)
    d.shadow_soft_size = r
    o = bpy.data.objects.new("p", d)
    o.location = p
    S.collection.objects.link(o)


def sky(top, low, k=1.0, turn=0.0, mid=None):
    """A graded sky, drawn by height; its colours light the scene."""
    w = bpy.data.worlds.new("w")
    S.world = w
    w.use_nodes = True
    nt = w.node_tree
    t = nt.nodes.new("ShaderNodeTexCoord")
    s = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(t.outputs["Generated"], s.inputs[0])
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = (*lin(low), 1)
    r.color_ramp.elements[1].color = (*lin(top), 1)
    r.color_ramp.elements[1].position = 0.55
    if mid:
        e = r.color_ramp.elements.new(0.16)
        e.color = (*lin(mid), 1)
    nt.links.new(s.outputs["Z"], r.inputs[0])
    bg = nt.nodes["Background"]
    nt.links.new(r.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = k


def shoot(name, loc, to, lens=35, size=(1200, 750), f=0.0, exp=0.0):
    if ONLY and name not in ONLY:
        return
    c = bpy.data.cameras.new(name)
    c.lens = lens
    c.sensor_fit = "HORIZONTAL" if size[0] >= size[1] else "VERTICAL"
    o = bpy.data.objects.new(name, c)
    o.location = loc
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(loc) - Vector(to)).to_track_quat("Z", "Y")
    if f:
        c.dof.use_dof = True
        c.dof.focus_distance = (Vector(loc) - Vector(to)).length
        c.dof.aperture_fstop = f
    S.collection.objects.link(o)
    S.camera = o
    S.view_settings.exposure = exp
    S.render.resolution_x, S.render.resolution_y = size
    S.render.resolution_percentage = int(os.environ.get("SCALE", 100))
    S.render.filepath = os.path.join(OUT, f"{NAME}-{name}.png")
    bpy.ops.render.render(write_still=True)


WIDE, TALL, HALF = (1200, 750), (720, 960), (880, 660)


def want(*names):
    """Props that only some views need are built for those views."""
    return not ONLY or any(n in ONLY for n in names)


def torus(p, r, tube, m, a0=0.0, a1=math.tau, axis="y", seg=48):
    """A ring, or an arc of one, standing in the plane across `axis`."""
    pts = []
    for i in range(seg + 1):
        a = a0 + (a1 - a0) * i / seg
        u, v = r * math.cos(a), r * math.sin(a)
        pts.append(Vector(p) + (Vector((u, 0, v)) if axis == "y" else Vector((u, v, 0))))
    for a, b in zip(pts, pts[1:]):
        cyl(a, b, tube, m, seg=14)


def ribbon(line, w, m, thick=0.0015):
    """A strip of paper `w` deep in y, following (x, z) points."""
    bm = bmesh.new()
    v = [(bm.verts.new((x, 0, z)), bm.verts.new((x, w, z))) for x, z in line]
    for a, b in zip(v, v[1:]):
        bm.faces.new([a[0], b[0], b[1], a[1]])
    o = put(bm, m, True)
    o.modifiers.new("t", "SOLIDIFY").thickness = thick
    return o


# ---------- scenes ----------
def room(w, d, h, wall, floor, win, trim, ceil=None, frame=0.05, bars=(1, 1), back=None):
    """A room open toward the camera (-y): windows in the left wall, given as (y0, y1, z0, z1)."""
    ceil = ceil or wall
    box(-w / 2, -d * 0.9, -0.1, w / 2, d, 0, floor)
    box(-w / 2, -d * 0.9, h, w / 2, d, h + 0.1, ceil)
    box(-w / 2, d, 0, w / 2, d + 0.15, h, back or wall)
    box(w / 2, -d * 0.9, 0, w / 2 + 0.15, d, h, wall)
    x0, x1 = -w / 2 - 0.22, -w / 2
    ys = -d * 0.9
    for y0, y1, z0, z1 in win:
        box(x0, ys, 0, x1, y0, h, wall)
        box(x0, y0, 0, x1, y1, z0, wall)
        box(x0, y0, z1, x1, y1, h, wall)
        for i in range(bars[0] + 2):
            y = y0 + (y1 - y0) * i / (bars[0] + 1)
            box(x0 + 0.04, y - frame / 2, z0, x0 + 0.1, y + frame / 2, z1, trim, 0.004)
        for i in range(bars[1] + 2):
            z = z0 + (z1 - z0) * i / (bars[1] + 1)
            box(x0 + 0.04, y0, z - frame / 2, x0 + 0.1, y1, z + frame / 2, trim, 0.004)
        box(x0, y0 - 0.05, z0 - 0.04, x1 + 0.06, y1 + 0.05, z0, trim, 0.006)
        ys = y1
    box(x0, ys, 0, x1, d, h, wall)
    box(-w / 2, d - 0.02, 0, w / 2, d, 0.12, trim, 0.004)
    box(w / 2 - 0.02, -d * 0.9, 0, w / 2, d, 0.12, trim, 0.004)


def planks(x0, x1, y0, y1, c, c2, w=0.16, rough=0.4):
    n = int((x1 - x0) / w)
    ms = [wood(c, c2, "y", rough, 4 + i) for i in range(4)]
    for i in range(n):
        box(x0 + i * w, y0, -0.05, x0 + (i + 1) * w - 0.003, y1, random.random() * 0.002, ms[i % 4], 0.002)


def plant(x, y, h, pot, leaf, n=16, z=0.0):
    lathe([(0.001, 0), (h * 0.13, 0), (h * 0.17, h * 0.28), (h * 0.15, h * 0.28), (h * 0.14, h * 0.22), (0.001, h * 0.22)], pot, (x, y, z))
    for i in range(n):
        a = i * 2.4
        r = h * (0.12 + 0.3 * random.random())
        t = h * (0.55 + 0.45 * random.random())
        bm = bmesh.new()
        pts = []
        for k in range(9):
            q = k / 8
            wd = math.sin(math.pi * min(1, q * 0.94 + 0.04)) ** 0.8 * h * 0.055
            rr, zz = r * q ** 1.7 * 1.6, h * 0.22 + (t - h * 0.22) * (q - 0.32 * q ** 3)
            c, s_ = math.cos(a), math.sin(a)
            pts.append((bm.verts.new((rr * c - wd * s_, rr * s_ + wd * c, zz + wd * 0.4)), bm.verts.new((rr * c, rr * s_, zz)), bm.verts.new((rr * c + wd * s_, rr * s_ - wd * c, zz + wd * 0.4))))
        for p, q in zip(pts, pts[1:]):
            bm.faces.new([p[0], p[1], q[1], q[0]])
            bm.faces.new([p[1], p[2], q[2], q[1]])
        o = put(bm, leaf, True)
        o.location = (x, y, z)


def tools():
    sky("#aebfd2", "#cfd2d4", 0.32)
    top = wood("#7a5230", "#a87a4a", "x", 0.42, 3.4)
    box(-2.2, -1.0, -0.12, 2.2, 0.62, 0, top, 0.01)
    box(-3, 1.5, -1, 3, 1.6, 2.4, mat("#39463c", 0.9, c2="#42513f", scale=2, bump=0.3))
    steel = mat("#8d9196", 0.24, 1.0, c2="#a9adb1", scale=30, stretch=(0.2, 3, 3))
    iron = mat("#23262a", 0.46, 0.6, bump=0.1)
    rose = wood("#5a2417", "#86402a", "x", 0.28, 7, 0.6)
    brass = mat("#c39a4e", 0.24, 1.0)
    # the plane: a cast body with low cheeks, a cutter and its cap, a tote and a knob
    box(-0.34, -0.075, 0.0, 0.36, 0.075, 0.02, steel, 0.003)
    for y0, y1 in ((-0.075, -0.066), (0.066, 0.075)):
        prism([(-0.34, 0.01), (0.36, 0.01), (0.36, 0.028), (0.24, 0.034), (0.16, 0.072), (-0.02, 0.078), (-0.13, 0.05), (-0.22, 0.03), (-0.34, 0.026)], y0, y1, steel, bevel=0.002)
    prism([(-0.12, 0.02), (0.02, 0.02), (0.02, 0.05), (-0.06, 0.06)], -0.06, 0.06, iron, bevel=0.003)
    for t, m, w in ((0.0, steel, 0.058), (0.012, iron, 0.052)):
        a = prism([(0.03, 0.02), (0.045, 0.02), (-0.088, 0.17), (-0.103, 0.17)], -w, w, m, bevel=0.002)
        a.location = (t, 0, t * 0.6)
    prism([(0.03, 0.055), (0.05, 0.06), (-0.045, 0.165), (-0.065, 0.155)], -0.034, 0.034, brass, bevel=0.005)
    prism([(-0.3, 0.02), (-0.16, 0.02), (-0.175, 0.05), (-0.2, 0.09), (-0.205, 0.13), (-0.185, 0.165), (-0.2, 0.185), (-0.245, 0.18), (-0.262, 0.15), (-0.245, 0.1), (-0.255, 0.06), (-0.3, 0.04)], -0.017, 0.017, rose, bevel=0.012, seg=5)
    lathe([(0.001, 0), (0.026, 0), (0.028, 0.012), (0.016, 0.03), (0.018, 0.045), (0.032, 0.066), (0.03, 0.088), (0.014, 0.1), (0.001, 0.102)], rose, (0.24, 0, 0.02))
    # chisels laid in a row
    ash = wood("#c79a63", "#e0bd86", "x", 0.36, 9, 0.4)
    for i, w in enumerate((0.034, 0.026, 0.019, 0.013, 0.008)):
        y = -0.34 - i * 0.085
        o = lathe([(0.001, 0), (0.014, 0), (0.0165, 0.02), (0.019, 0.07), (0.016, 0.12), (0.0125, 0.135), (0.001, 0.136)], ash, (0.72, y, 0.02))
        o.rotation_euler = (0, -math.pi / 2, 0)
        cyl((0.583, y, 0.02), (0.57, y, 0.02), 0.013, brass)
        cyl((0.572, y, 0.02), (0.52, y, 0.016), 0.006, steel)
        prism([(0.53, 0.003), (0.53, 0.013), (0.34, 0.011), (0.318, 0.003)], y - w / 2, y + w / 2, steel, bevel=0.0012)
    # a mallet, standing on its head
    beech = wood("#b98654", "#d7ab78", "z", 0.5, 6)
    prism([(-0.115, 0.0), (0.115, 0.0), (0.1, 0.14), (-0.1, 0.14)], 0.26, 0.36, beech, bevel=0.008).location = (-0.72, -0.1, 0)
    cyl((-0.72, 0.21, 0.1), (-0.72, 0.21, 0.42), 0.017, ash, 0.021, bevel=0.004)
    # shavings
    shave = mat("#e2bf8c", 0.6, c2="#f0d8ae", scale=9, sss=0.25)
    for i in range(17):
        bm = bmesh.new()
        r, w, n = 0.016 + random.random() * 0.026, 0.024 + random.random() * 0.024, 46
        turns = 1.2 + random.random() * 1.7
        prev = None
        for k in range(n):
            a = k / n * turns * math.tau
            rr = r * (0.55 + 0.6 * k / n)
            p = (rr * math.cos(a), k / n * 0.03, r * 1.1 + rr * math.sin(a))
            q = (bm.verts.new(p), bm.verts.new((p[0], p[1] + w, p[2])))
            if prev:
                bm.faces.new([prev[0], q[0], q[1], prev[1]])
            prev = q
        o = put(bm, shave, True)
        o.modifiers.new("t", "SOLIDIFY").thickness = 0.0009
        o.location = (0.52 + random.gauss(0, 0.16), 0.06 + random.gauss(0, 0.13), 0.0)
        o.rotation_euler = (0, 0, random.random() * 6.3)
    leather = mat("#6b3f26", 0.6, c2="#7d4d30", scale=14, bump=0.25, bscale=70)
    if want("knife"):
        # a marking knife on a board of pale wood, a line cut beside it, its sheath above
        pale = wood("#d9b98a", "#e8cfa6", "x", 0.55, 4)
        box(-1.75, -0.86, 0, -0.75, -0.34, 0.035, pale, 0.004)
        dark = mat("#5b4028", 0.9)
        box(-1.6, -0.715, 0.0351, -0.95, -0.713, 0.0356, dark)
        for i in range(3):
            box(-1.5 + i * 0.18, -0.86, 0.0351, -1.498 + i * 0.18, -0.713, 0.0356, dark)
        prism([(-1.42, -0.62), (-1.16, -0.62), (-1.155, -0.605), (-1.16, -0.578), (-1.36, -0.578)], 0.038, 0.047, steel, bevel=0.0015).rotation_euler = (0, 0, 0)
        k = bpy.context.scene.collection.objects[-1]
        me = k.data
        for v in me.vertices:
            v.co = Vector((v.co.x, v.co.z, v.co.y))
        cyl((-1.17, -0.599, 0.052), (-0.86, -0.599, 0.052), 0.021, rose, 0.024, bevel=0.006)
        cyl((-1.185, -0.599, 0.05), (-1.165, -0.599, 0.052), 0.0225, brass)
        prism([(-1.5, 0.0), (-1.2, 0.0), (-1.2, 0.012), (-1.5, 0.012)], -0.49, -0.4, leather, bevel=0.004).location = (0.06, 0, 0.037)
        for i in range(13):
            cyl((-1.42 + i * 0.021, -0.482, 0.05), (-1.41 + i * 0.021, -0.482, 0.05), 0.0018, pale, seg=6)
    if want("rule"):
        # a folding rule, half open: four boxwood legs, brass at the joints
        boxwd = wood("#d8ab52", "#e6c274", "x", 0.4, 6, 0.3)
        ink = mat("#2a2118", 0.8)
        L, wd = 0.62, 0.062
        x, y, a = 1.02, -0.74, math.radians(16)
        for i in range(4):
            o = box(0, -wd / 2, 0, L, wd / 2, 0.014, boxwd, 0.002)
            z = 0.002 + 0.0145 * (i % 2)
            c, s_ = math.cos(a), math.sin(a)
            parts = [o, box(-0.012, -wd / 2 - 0.001, -0.0005, 0.05, wd / 2 + 0.001, 0.0148, brass, 0.002), box(L - 0.05, -wd / 2 - 0.001, -0.0005, L + 0.012, wd / 2 + 0.001, 0.0148, brass, 0.002)]
            for k in range(35):
                h = 0.03 if k % 4 == 0 else 0.018 if k % 2 == 0 else 0.011
                parts.append(box(0.055 + k * 0.0148, -wd / 2 + 0.002, 0.0142, 0.0565 + k * 0.0148, -wd / 2 + 0.002 + h, 0.0145, ink))
            for p in parts:
                p.location, p.rotation_euler = (x, y, z), (0, 0, a)
            x, y = x + L * c, y + L * s_
            cyl((x, y, 0), (x, y, 0.034), 0.02, brass, bevel=0.003)
            a += math.pi - math.radians(33) if i % 2 == 0 else -(math.pi - math.radians(33))
    if want("handles"):
        # turned handles, drying on their pegs
        box(1.1, 0.1, 0.0, 2.15, 0.5, 0.05, top, 0.006)
        woods = [ash, rose, wood("#b98654", "#d7ab78", "z", 0.45, 6)]
        for r in range(3):
            for i in range(9):
                h = random.uniform(0.92, 1.08)
                lathe([(0.001, 0), (0.017, 0), (0.021, 0.02 * h), (0.0275, 0.09 * h), (0.024, 0.16 * h), (0.017, 0.19 * h), (0.02, 0.205 * h), (0.012, 0.225 * h), (0.001, 0.227 * h)], woods[(i * 2 + r) % 3 if (i + r) % 4 else 0], (1.17 + i * 0.112, 0.17 + r * 0.125, 0.05))
    # planes on the shelf behind, out of focus
    box(-2.2, 1.2, 0.62, 2.2, 1.5, 0.66, top, 0.004)
    for i in range(7):
        box(-1.6 + i * 0.5, 1.26, 0.66, -1.36 + i * 0.5, 1.4, 0.8 + 0.08 * (i % 3), [rose, ash, iron][i % 3], 0.02)
    # a window's light, with its bars
    for z in (1.0, 1.9, 2.8):
        box(-4.1, -3, z, -4.0, 3, z + 0.09, iron)
    for y in (-2.4, -1.5, -0.6, 0.3, 1.2):
        box(-4.1, y, 0.2, -4.0, y + 0.09, 3.6, iron)
    sun(180 + 8, 24, 5.4, "#ffd9a8", 0.5)
    area((0, -2.4, 2.2), (0, 0, 0), 2.4, 1.2, 26, "#dfe8ff")
    shoot("wide", (0.3, -1.42, 0.52), (0.1, -0.1, 0.07), 52, WIDE, 4.0, 0.35)
    shoot("tall", (-0.62, -1.3, 0.86), (0.06, -0.1, -0.02), 50, TALL, 5.0, 0.35)
    shoot("one", (0.12, -1.35, 0.42), (0.55, -0.5, 0.0), 70, HALF, 3.6, 0.3)
    shoot("two", (-1.25, -0.8, 0.36), (-0.6, 0.2, 0.14), 58, HALF, 3.2, 0.3)
    shoot("knife", (-1.02, -1.42, 0.62), (-1.2, -0.6, 0.02), 62, HALF, 5, 0.4)
    shoot("rule", (1.0, -1.5, 0.75), (1.32, -0.62, 0.0), 58, HALF, 6, 0.4)
    shoot("handles", (1.1, -0.62, 0.42), (1.62, 0.3, 0.14), 58, HALF, 3.2, 0.3)
    shoot("near", (0.95, -0.95, 0.42), (0.03, 0.0, 0.07), 56, HALF, 4, 0.35)
    shoot("bench", (2.05, -0.75, 0.5), (0.0, 0.0, 0.1), 40, HALF, 4, 0.35)


def adobe():
    sky("#4a6aa6", "#f3c3a0", 1.15, mid="#b9b4d4")
    wall = mat("#c2977a", 0.95, c2="#d0a88a", scale=1.4, bump=0.35, bscale=22)
    ground = mat("#a98a6e", 0.98, c2="#bfa286", scale=9, bump=0.5, bscale=40)
    beam = wood("#4d3423", "#76543a", "y", 0.8)
    door = wood("#2f5f66", "#3f7a80", "z", 0.65)
    box(-14, -14, -0.2, 14, 12, 0, ground)

    def mass(x0, y0, z0, x1, y1, z1, b=0.16):
        return box(x0, y0, z0, x1, y1, z1, wall, b, 6)
    # the back wing, with a portal of posts before it
    mass(-7, 5, 0, 8, 9, 3.7)
    mass(-7, 6, 3.4, 1, 9, 6.2, 0.2)
    mass(-8.6, -5, 0, -5.4, 9, 4.4, 0.2)
    mass(6.4, 0, 0, 9, 9, 5.0, 0.2)
    for i in range(13):
        cyl((-6.4 + i, 4.3, 2.96), (-6.4 + i, 6, 2.96), 0.095, beam, seg=16)
    for i in range(6):
        x = -4.6 + i * 2.1
        cyl((x, 3.3, 0), (x, 3.3, 2.62), 0.14, beam, seg=20)
        box(x - 0.42, 3.16, 2.55, x + 0.42, 3.44, 2.78, beam, 0.04)
    box(-5.4, 3.12, 2.78, 6.4, 3.48, 3.06, beam, 0.03)
    for i in range(24):
        cyl((-5.2 + i * 0.5, 2.9, 3.14), (-5.2 + i * 0.5, 5.1, 3.2), 0.075, beam, seg=12)
    box(-5.4, 2.95, 3.2, 6.4, 5.1, 3.44, wall, 0.08, 4)
    # doors and windows, lit
    lit = glow("#ffbd78", 2.4)
    for x in (-3.5, 0.7, 4.0):
        box(x - 0.62, 4.93, 0, x + 0.62, 5.02, 2.2, beam, 0.02)
        box(x - 0.52, 4.88, 0, x + 0.52, 4.98, 2.1, door, 0.01)
        for k in range(4):
            box(x - 0.51 + k * 0.26, 4.86, 0.02, x - 0.265 + k * 0.26, 4.9, 2.08, door, 0.006)
    for x in (-1.5, 2.4, 5.4):
        box(x - 0.55, 4.94, 0.95, x + 0.55, 5.0, 2.05, lit)
        for k in (-0.55, 0, 0.55):
            box(x + k - 0.035, 4.9, 0.95, x + k + 0.035, 4.97, 2.05, door)
        for k in (0.95, 1.5, 2.05):
            box(x - 0.55, 4.9, k - 0.035, x + 0.55, 4.97, k + 0.035, door)
    for x, z in ((-5.6, 4.6), (-3.4, 4.6), (-1.2, 4.6)):
        box(x - 0.35, 5.95, z - 0.1, x + 0.35, 6.02, z + 0.8, lit)
        box(x - 0.03, 5.9, z - 0.1, x + 0.03, 5.99, z + 0.8, beam)
    for i in range(9):
        cyl((-6.4 + i * 0.9, 5.5, 5.4), (-6.4 + i * 0.9, 6.4, 5.4), 0.1, beam, seg=14)
    # lanterns under the portal
    for x in (-2.5, 1.6, 5.0):
        lamp((x, 4.0, 2.3), 34, "#ffb873", 0.06)
        cyl((x, 4.0, 2.2), (x, 4.0, 2.42), 0.09, glow("#ffc88a", 9), 0.06, 12)
    # a courtyard: a low round pool, paving, pots, cottonwoods
    stone = mat("#9b8470", 0.9, c2="#b59d86", scale=5, bump=0.4)
    for i in range(9):
        for j in range(11):
            if random.random() > 0.1:
                box(-1.7 + i * 0.52, -5.4 + j * 0.8, 0, -1.7 + i * 0.52 + 0.49, -5.4 + j * 0.8 + 0.76, 0.03 + random.random() * 0.02, stone, 0.02)
    pot = mat("#8c4a30", 0.85, c2="#a15c3d", bump=0.2)
    sage = mat("#6f7f63", 0.9, c2="#8d9b7c", scale=6)
    for x, y, r in ((-2.6, 2.7, 0.34), (2.7, 2.8, 0.4), (4.2, 1.6, 0.52), (-4.2, 1.8, 0.46)):
        lathe([(0.001, 0), (r * 0.6, 0), (r, r * 0.9), (r * 0.85, r * 1.5), (r * 0.95, r * 1.6), (r * 0.8, r * 1.6), (0.001, r * 1.4)], pot, (x, y, 0))
        crown((x, y, r * 2.15), r * 1.05, sage, 1800, r * 0.09, 0.75, 12)
    trunk = mat("#5a4636", 0.95, c2="#7a6450", bump=0.7, bscale=16)
    leaf = mat("#8a8a3e", 0.8, c2="#c2a24a", scale=3)
    for x, y, h in ((-4.4, -1.4, 6.8), (4.9, -0.8, 5.6)):
        cyl((x, y, 0), (x + 0.2, y, h * 0.5), 0.2, trunk, 0.13)
        crown((x, y, h * 0.68), h * 0.31, leaf, 9000, h * 0.017, 1.0, 26)
    sun(222, 17, 2.6, "#ffb48a", 1.5)
    shoot("wide", (1.6, -8.4, 1.75), (0.1, 3.2, 2.35), 31, WIDE, 0, 0.75)
    shoot("tall", (2.2, -3.2, 1.5), (0.95, 5, 1.72), 36, TALL, 0, 0.85)
    shoot("one", (6.0, 2.3, 1.6), (-2.6, 4.3, 1.6), 30, HALF, 0, 0.85)
    shoot("near", (4.0, -4.4, 1.6), (0.5, 5, 1.75), 38, HALF, 0, 0.85)
    shoot("roofs", (11.5, -9.5, 8.6), (-1.2, 4.6, 2.6), 40, HALF, 0, 0.75)
    shoot("door", (-3.4, 0.7, 1.45), (-3.15, 5, 1.32), 34, HALF, 0, 1.75)


def suite():
    """The hotel's room: a bed under a niche, a corner fireplace, light from a deep window."""
    sky("#dfe6f2", "#f2dcc4", 1.1)
    wall = mat("#e9dfd0", 0.95, c2="#efe7da", scale=2, bump=0.25, bscale=18)
    room(6.2, 4.4, 3.0, wall, mat("#8d5a3f", 0.6, c2="#a06a4b", scale=3, bump=0.15), [(-0.4, 1.3, 0.8, 2.3)], wood("#4d3423", "#6e4c33", "z"), bars=(1, 2))
    beam = wood("#4d3423", "#76543a", "y", 0.8)
    for i in range(7):
        cyl((-2.7 + i * 0.9, -4, 2.9), (-2.7 + i * 0.9, 4.4, 2.9), 0.1, beam, seg=18)
    linen = mat("#f2ece1", 0.95, c2="#fbf7ef", sheen=0.3, bump=0.1, bscale=90)
    clay = weave("#a4553a", "#bb6a4a")
    dark = wood("#3c281b", "#5b3f2b", "x", 0.45)
    box(-0.7, 4.24, 0, 1.7, 4.4, 1.25, dark, 0.02)
    box(-0.55, 2.0, 0.12, 1.55, 4.26, 0.36, dark, 0.02)
    soft(-0.55, 2.0, 0.34, 1.55, 4.24, 0.66, linen, 0.015)
    soft(-0.63, 1.92, 0.42, 1.63, 3.5, 0.76, linen, 0.06, n=2.6)
    soft(-0.66, 1.9, 0.44, 1.66, 2.6, 0.8, clay, 0.05, n=3)
    for x in (-0.45, 0.55):
        soft(x, 3.72, 0.66, x + 0.92, 4.16, 1.14, linen, 0.05, n=3)
    soft(0.18, 3.5, 0.7, 0.84, 3.8, 1.06, clay, 0.03, n=4)
    # corner fireplace
    white = mat("#efe8dc", 0.95, bump=0.2, bscale=18)
    lathe([(0.001, 0), (0.85, 0), (0.85, 0.35), (0.78, 0.95), (0.56, 1.4), (0.4, 2.2), (0.36, 3.0), (0.001, 3.0)], white, (2.9, 4.2, 0))
    ball((2.36, 3.62, 0.62), 0.3, mat("#1b1310", 0.95), (1, 1, 1.15))
    lamp((2.34, 3.55, 0.6), 16, "#ff8a3c", 0.08)
    box(-1.5, 3.7, 0, -0.98, 4.25, 0.5, dark, 0.02)
    lathe([(0.001, 0), (0.1, 0), (0.13, 0.12), (0.06, 0.26), (0.001, 0.27)], mat("#7d8f86", 0.4, coat=0.5), (-1.24, 4.0, 0.5))
    lathe([(0.17, 0.3), (0.12, 0.52), (0.115, 0.52), (0.165, 0.3)], glow("#ffdcae", 2.4), (-1.24, 4.0, 0.5))
    lamp((-1.24, 4.0, 0.92), 9)
    rug = weave("#8a3f2b", "#c08a5a")
    box(-1.2, 0.2, 0.0, 2.2, 2.3, 0.014, rug, 0.004)
    for k in range(5):
        box(-1.2, 0.36 + k * 0.42, 0.012, 2.2, 0.44 + k * 0.42, 0.018, mat(["#2f5f66", "#e6d3b4"][k % 2], 0.95))
    sun(196, 26, 6.5, "#ffdcb2", 0.8)
    area((-2.9, 0.4, 1.6), (1, 2.6, 0.6), 1.5, 1.5, 70, "#e6eeff")
    shoot("room", (-1.0, -2.9, 1.35), (0.65, 3.6, 0.95), 28, WIDE, 0, 0.45)
    shoot("bed", (-1.9, 1.0, 1.25), (0.5, 3.5, 0.72), 34, HALF, 0, 0.45)
    shoot("hearth", (-0.5, 0.6, 1.2), (1.9, 3.6, 0.95), 34, HALF, 0, 0.45)


def plaza():
    """Another of the hotel's rooms: evening, indigo blankets, a carved headboard and a lamp each side."""
    sky("#31487a", "#d99a7a", 0.55)
    wall = mat("#b9674a", 0.95, c2="#c37253", scale=2, bump=0.25, bscale=18)
    room(5.2, 3.9, 2.9, mat("#e6d8c5", 0.95, c2="#ecdfce", scale=2, bump=0.25, bscale=18), mat("#5d3a28", 0.5), [(0.6, 2.5, 0.35, 2.4)], wood("#33241a", "#4d3727", "z"), bars=(1, 2), back=wall)
    dark = wood("#33211a", "#50362a", "z", 0.45)
    linen = mat("#f4eee2", 0.95, c2="#fbf7ef", sheen=0.3, bump=0.1, bscale=90)
    indigo = weave("#26345e", "#34467a")
    ochre = weave("#c98f3c", "#d8a552")
    for i in range(9):
        lathe([(0.001, 0), (0.03, 0), (0.045, 0.12), (0.025, 0.24), (0.045, 0.4), (0.025, 0.52), (0.04, 0.62), (0.001, 0.63)], dark, (-0.8 + i * 0.2, 3.8, 0.72), 20)
    box(-0.92, 3.74, 0.6, 0.92, 3.86, 0.74, dark, 0.01)
    box(-0.92, 3.74, 1.33, 0.92, 3.86, 1.45, dark, 0.02)
    box(-0.85, 1.7, 0.14, 0.85, 3.76, 0.36, dark, 0.02)
    soft(-0.85, 1.7, 0.34, 0.85, 3.74, 0.66, linen, 0.015)
    soft(-0.92, 1.64, 0.4, 0.92, 3.1, 0.75, indigo, 0.05, n=2.6)
    soft(-0.93, 2.72, 0.5, 0.93, 3.12, 0.79, linen, 0.03, n=3)
    soft(-0.95, 1.62, 0.44, 0.95, 2.1, 0.8, ochre, 0.04, n=3)
    for x in (-0.82, 0.02):
        soft(x, 3.26, 0.66, x + 0.8, 3.7, 1.1, linen, 0.05, n=3)
    for x in (-1.38, 1.38):
        box(x - 0.24, 3.36, 0, x + 0.24, 3.8, 0.54, dark, 0.02)
        lathe([(0.001, 0), (0.08, 0), (0.12, 0.12), (0.05, 0.28), (0.001, 0.29)], mat("#2f5f66", 0.35, coat=0.6), (x, 3.58, 0.54))
        lathe([(0.17, 0.32), (0.11, 0.54), (0.105, 0.54), (0.165, 0.32)], glow("#ffd59a", 3.4), (x, 3.58, 0.54))
        lamp((x, 3.55, 1.0), 16, "#ffb86e")
    rug = weave("#7a2f24", "#93402f")
    box(-1.7, 0.3, 0.0, 1.7, 1.9, 0.014, rug, 0.004)
    for k in range(4):
        box(-1.7, 0.45 + k * 0.4, 0.012, 1.7, 0.52 + k * 0.4, 0.018, mat(["#e6d3b4", "#26345e"][k % 2], 0.95))
    area((-2.5, 1.5, 1.5), (0.6, 2.4, 0.6), 1.8, 1.8, 26, "#9fb6ff")
    shoot("one", (1.75, -0.9, 1.3), (-0.35, 3.2, 0.85), 32, HALF, 0, 0.75)


def shower():
    """The accessible room's bath: level floor, bench, bars, a shower that comes to the hand."""
    sky("#dfe9f2", "#f4ebdd", 1.2)
    tile = mat("#dfe6df", 0.25, c2="#e8eee6", scale=1.2, coat=0.3)
    grout = mat("#b9c2b8", 0.9)
    room(3.6, 2.6, 2.7, mat("#f0e9dc", 0.95), mat("#a98a72", 0.7), [(0.3, 1.2, 1.35, 2.3)], wood("#7a5a40", "#94714f", "z"), bars=(0, 1), back=grout)
    sage = [mat(c, 0.22, coat=0.4) for c in ("#6f8f7f", "#7a9a89", "#658574", "#83a291")]
    for i in range(24):
        for j in range(18):
            x, z = -1.8 + i * 0.152, 0.0 + j * 0.152
            box(x, 2.565, z, x + 0.146, 2.6, z + 0.146, tile if z > 1.36 else sage[random.randrange(4)], 0.002)
    for i in range(9):
        for j in range(11):
            box(-1.8 + i * 0.402, -1.8 + j * 0.402, 0, -1.8 + i * 0.402 + 0.396, -1.8 + j * 0.402 + 0.396, 0.006, mat("#b99a80", 0.6, c2="#c4a78d", scale=6), 0.002)
    brass = mat("#b98c46", 0.24, 1.0)
    teak = wood("#8a5c36", "#a87547", "x", 0.45)
    for x0, x1, z in ((-1.35, -0.25, 0.88),):
        cyl((x0, 2.47, z), (x1, 2.47, z), 0.02, brass)
        for x in (x0, x1):
            cyl((x, 2.47, z), (x, 2.57, z), 0.02, brass)
            cyl((x, 2.555, z), (x, 2.567, z), 0.042, brass)
    cyl((0.12, 2.47, 0.8), (0.12, 2.47, 1.9), 0.018, brass)
    for z in (0.8, 1.9):
        cyl((0.12, 2.47, z), (0.12, 2.57, z), 0.018, brass)
    cyl((0.12, 2.45, 1.38), (0.12, 2.34, 1.44), 0.016, brass)
    cyl((0.12, 2.36, 1.44), (0.12, 2.32, 1.4), 0.055, brass)
    pts = [Vector((0.12 + 0.17 * math.sin(k / 24 * math.pi), 2.44, 1.36 - 0.52 * math.sin(k / 24 * math.pi) ** 0.7 + 0.0 * k)) for k in range(25)]
    for a, b in zip(pts, pts[1:]):
        cyl(a, b, 0.009, brass, seg=10)
    cyl((0.12, 2.45, 1.08), (0.12, 2.57, 1.08), 0.05, brass)
    for i in range(6):
        box(-1.2, 2.06 + i * 0.075, 0.45, -0.4, 2.125 + i * 0.075, 0.48, teak, 0.004)
    for x in (-1.12, -0.5):
        cyl((x, 2.52, 0.2), (x, 2.12, 0.44), 0.013, brass)
    towel = weave("#efe6d6", "#f8f2e6")
    for i in range(3):
        soft(-0.98, 2.14, 0.48 + i * 0.075, -0.62, 2.42, 0.56 + i * 0.075, [towel, weave("#a4553a", "#bb6a4a"), towel][i], 0.006, 2, 5)
    box(0.85, 2.05, 0.8, 1.75, 2.56, 0.86, mat("#f4efe6", 0.25, coat=0.5), 0.02)
    lathe([(0.001, 0), (0.12, 0), (0.2, 0.1), (0.19, 0.1), (0.11, 0.015), (0.001, 0.015)], mat("#e9e1d3", 0.3, coat=0.6), (1.3, 2.3, 0.86))
    cyl((1.3, 2.565, 1.55), (1.3, 2.54, 1.55), 0.34, mat("#e6ecee", 0.03, 1.0), seg=64)
    torus((1.3, 2.54, 1.55), 0.345, 0.018, teak)
    lamp((0.2, 1.2, 2.3), 26, "#ffe0b8", 0.2)
    sun(188, 40, 4.0, "#ffe6c4", 0.9)
    area((0.4, -1.4, 2.3), (-0.2, 2.4, 0.9), 2, 1.4, 50, "#f2f5ff")
    shoot("one", (0.75, -0.75, 1.35), (-0.2, 2.5, 0.98), 32, HALF, 0, 0.35)


def office():
    sky("#b9c9dd", "#e9dccb", 1.3)
    wall = mat("#e4e2dc", 0.95, bump=0.05)
    planks(-3.6, 3.6, -4.5, 5, "#7c5a3e", "#9c7550")
    room(7, 4.6, 3.3, wall, mat("#7c5a3e"), [(-1.0, 0.7, 0.7, 2.9), (1.3, 3.0, 0.7, 2.9)], mat("#f3f1ec", 0.5), bars=(1, 2), back=mat("#2f4a56", 0.9))
    walnut = wood("#4a2f1f", "#6d4a31", "x", 0.36, 4, 0.3)
    leather = mat("#8a5a3a", 0.42, c2="#9c6a46", scale=12, bump=0.14, bscale=80)
    black = mat("#1c1d1f", 0.4, 0.6)
    # shelves of bound volumes on the far wall
    for z in (0.5, 0.98, 1.46, 1.94, 2.42):
        box(0.5, 4.2, z, 3.3, 4.6, z + 0.035, walnut)
        x = 0.58
        while x < 3.18:
            w = 0.03 + random.random() * 0.045
            if random.random() < 0.09:
                x += 0.12
            h = 0.27 + random.random() * 0.12
            box(x, 4.26, z + 0.035, x + w, 4.5, z + 0.035 + h, mat(random.choice(["#7a2e2a", "#23404c", "#c9b48a", "#3c5243", "#8b6b3f", "#d9d3c4", "#55422f"]), 0.7), 0.004)
            x += w + 0.002
    for x in (0.5, 1.9, 3.27):
        box(x, 4.2, 0, x + 0.035, 4.6, 2.9, walnut)
    # a desk, two chairs before it, a lamp
    box(-0.9, 1.9, 0.72, 1.5, 2.85, 0.765, walnut, 0.008)
    for x in (-0.8, 1.32):
        box(x, 2.0, 0, x + 0.08, 2.08, 0.72, walnut, 0.006)
        box(x, 2.66, 0, x + 0.08, 2.74, 0.72, walnut, 0.006)
    for cx, a in ((-0.55, 0.22), (1.05, -0.3)):
        parts = [soft(-0.32, -0.32, 0.36, 0.32, 0.32, 0.5, leather, 0.01), soft(-0.32, -0.42, 0.44, 0.32, -0.28, 0.98, leather, 0.01)]
        parts += [cyl((x, y, 0), (x * 0.9, y * 0.9, 0.4), 0.016, black) for x in (-0.28, 0.28) for y in (-0.28, 0.28)]
        for p in parts:
            p.location = Vector((cx, 1.05, 0)) + Vector((p.location.x * math.cos(a) - p.location.y * math.sin(a), p.location.x * math.sin(a) + p.location.y * math.cos(a), p.location.z))
            if p.rotation_mode == "QUATERNION":
                p.rotation_quaternion = Vector((0, 0, 1)).to_track_quat("Z", "Y") @ p.rotation_quaternion
            else:
                p.rotation_euler.z += a
    paper = mat("#f5f3ec", 0.8)
    for i in range(3):
        o = box(-0.15, -0.105, 0, 0.15, 0.105, 0.012, [mat("#c9a35e", 0.8), paper, mat("#2f4a56", 0.7)][i], 0.002)
        o.location = (0.0 + i * 0.03, 2.3, 0.765 + i * 0.013)
        o.rotation_euler.z = 0.2 + i * 0.12
    cyl((0.18, 2.12, 0.812), (0.05, 2.18, 0.812), 0.005, black)
    lathe([(0.001, 0), (0.1, 0), (0.1, 0.015), (0.012, 0.025), (0.01, 0.34), (0.001, 0.34)], mat("#b68b45", 0.25, 1.0), (1.1, 2.5, 0.765))
    prism([(-0.2, 0.0), (-0.16, 0.1), (0.16, 0.1), (0.2, 0.0)], -0.07, 0.07, mat("#1f5a45", 0.15, coat=1), bevel=0.01).location = (1.1, 2.5, 1.08)
    lamp((1.1, 2.5, 1.1), 10)
    plant(-2.7, 3.6, 1.7, mat("#d9d5ca", 0.7), mat("#33513a", 0.45, c2="#47694a"), 26)
    sun(192, 22, 6.0, "#ffdfb8", 0.7)
    area((-3.3, 1.0, 1.8), (0, 2, 0.8), 3, 2, 90, "#e6eeff")
    shoot("wide", (-1.4, -2.9, 1.5), (0.6, 3.0, 1.12), 27, WIDE, 0, 0.35)
    shoot("tall", (1.6, -1.9, 1.4), (-1.35, 2.6, 1.15), 27, TALL, 0, 0.35)
    shoot("one", (-0.75, 1.3, 1.3), (0.55, 2.5, 0.84), 40, HALF, 4, 0.35)
    shoot("two", (0.9, -1.3, 1.3), (-1.7, 1.7, 0.85), 32, HALF, 0, 0.35)
    shoot("three", (-0.3, 0.7, 1.5), (1.5, 3.3, 1.45), 38, HALF, 0, 0.35)
    shoot("four", (-0.5, 1.75, 1.42), (0.12, 2.36, 0.77), 46, HALF, 4, 0.4)
    shoot("five", (0.7, 0.7, 1.35), (-3.2, 3.2, 1.3), 34, HALF, 0, 0.3)
    shoot("near", (-1.7, 0.5, 1.35), (0.75, 2.6, 0.95), 36, HALF, 0, 0.35)
    shoot("six", (2.9, -0.4, 1.15), (-0.5, 1.6, 0.68), 40, HALF, 4, 0.35)


def dental():
    sky("#cfe0ee", "#f3efe6", 1.4)
    wall = mat("#f0efe9", 0.95)
    planks(-3.6, 3.6, -4.5, 5, "#c9ad87", "#dcc3a0", 0.2, 0.5)
    room(7, 4.4, 3.0, wall, mat("#c9ad87"), [(-0.6, 3.6, 0.35, 2.7)], mat("#ffffff", 0.4), bars=(3, 0), back=mat("#7fa595", 0.92))
    pad = mat("#2f6d5a", 0.42, c2="#357a65", scale=10, bump=0.05, bscale=90)
    shell = mat("#fbfaf7", 0.25, coat=0.6)
    metal = mat("#c8ccd0", 0.25, 1.0)
    # the chair: seat, back and leg rest on one long curve
    prof = [(-1.05, 0.62), (-0.6, 0.72), (-0.1, 0.62), (0.3, 0.6), (0.62, 0.78), (0.98, 1.06), (1.22, 1.24)]
    for (x0, z0), (x1, z1) in zip(prof, prof[1:]):
        L = math.hypot(x1 - x0, z1 - z0)
        o = soft(-L / 2 - 0.03, -0.3, -0.07, L / 2 + 0.03, 0.3, 0.07, pad, 0.006)
        o.location = ((x0 + x1) / 2, 2.1, (z0 + z1) / 2 + 0.05)
        o.rotation_euler = (0, -math.atan2(z1 - z0, x1 - x0), 0)
        o2 = box(-L / 2 - 0.02, -0.27, -0.13, L / 2 + 0.02, 0.27, -0.05, shell, 0.03)
        o2.location, o2.rotation_euler = o.location, o.rotation_euler
    soft(1.2, 1.96, 1.26, 1.44, 2.24, 1.42, pad, 0.004)
    for y in (1.72, 2.48):
        soft(0.12, y - 0.045, 0.86, 0.62, y + 0.045, 0.94, pad, 0.002)
        cyl((0.3, y, 0.6), (0.3, y, 0.88), 0.02, metal)
    box(-0.2, 1.85, 0.05, 0.55, 2.35, 0.55, shell, 0.12, 6)
    box(-0.6, 1.75, 0, 0.8, 2.45, 0.05, shell, 0.02)
    # light on its arm, a tray, a stool, cabinets
    cyl((1.3, 3.1, 0), (1.3, 3.1, 2.1), 0.028, metal)
    cyl((1.3, 3.1, 2.08), (0.8, 2.2, 1.98), 0.02, metal)
    o = box(-0.2, -0.09, -0.04, 0.2, 0.09, 0.04, shell, 0.035, 6)
    o.location = (0.72, 2.08, 1.93)
    o.rotation_euler = (0, 0.35, 0.2)
    cyl((0.72, 2.08, 1.9), (0.735, 2.08, 1.885), 0.06, glow("#fff4dc", 5))
    box(-0.55, 2.7, 0.95, 0.0, 3.05, 0.975, metal, 0.008)
    cyl((-0.28, 2.9, 0), (-0.28, 2.9, 0.95), 0.02, metal)
    lathe([(0.001, 0.44), (0.2, 0.44), (0.21, 0.5), (0.19, 0.54), (0.001, 0.55)], pad, (1.7, 1.2, 0))
    cyl((1.7, 1.2, 0.05), (1.7, 1.2, 0.45), 0.022, metal)
    for i in range(5):
        cyl((1.7, 1.2, 0.07), (1.7 + 0.24 * math.cos(i * 1.257), 1.2 + 0.24 * math.sin(i * 1.257), 0.04), 0.012, metal)
    oak = wood("#c39a68", "#d9b583", "x", 0.5)
    box(0.3, 3.95, 0.12, 3.4, 4.4, 0.86, oak, 0.004)
    for i in range(5):
        box(0.92 + i * 0.62, 3.94, 0.14, 0.926 + i * 0.62, 3.96, 0.84, mat("#6e5638"))
    box(0.26, 3.9, 0.86, 3.42, 4.4, 0.9, shell, 0.006)
    box(0.9, 4.36, 1.35, 2.9, 4.4, 1.39, oak)
    for i, c in enumerate(("#ffffff", "#dfe9e4", "#2f6d5a", "#ffffff", "#c9ad87")):
        lathe([(0.001, 0), (0.06, 0), (0.065, 0.14 + 0.04 * (i % 2)), (0.001, 0.15 + 0.04 * (i % 2))], mat(c, 0.4), (1.15 + i * 0.36, 4.25, 0.9))
    plant(-2.7, 3.75, 1.5, mat("#ffffff", 0.5), mat("#3d6b46", 0.45, c2="#588a5b"), 24)
    if want("four"):
        # on the tray: a milled crown on its block, a mirror, a probe
        for i, y in enumerate((2.76, 2.82, 2.88)):
            cyl((-0.5, y, 0.985), (-0.24, y + 0.01, 0.985), 0.005, metal, seg=12)
            cyl((-0.24, y + 0.01, 0.985), (-0.2, y + 0.01, 0.995), 0.0025, metal, seg=8)
        cyl((-0.2, 2.77, 0.994), (-0.198, 2.77, 0.999), 0.016, metal)
        box(-0.14, 2.86, 0.975, -0.05, 2.95, 1.0, mat("#d9dfe6", 0.5), 0.004)
        cream = mat("#f3ead8", 0.2, coat=0.7, sss=0.2)
        for dx in (-0.012, 0.012):
            for dy in (-0.011, 0.011):
                ball((-0.095 + dx, 2.905 + dy, 1.024), 0.017, cream, (1, 1, 1.05), 0.1)
        lathe([(0.001, 0), (0.017, 0), (0.025, 0.012), (0.026, 0.024), (0.001, 0.026)], cream, (-0.095, 2.905, 1.0))
    sun(196, 30, 4.6, "#ffeacb", 0.9)
    area((-3.3, 1.5, 1.6), (1, 2, 0.8), 3.6, 2.2, 120, "#eef4ff")
    shoot("wide", (-0.9, -2.7, 1.45), (0.4, 2.7, 1.0), 28, WIDE, 0, 0.15)
    shoot("tall", (2.5, -0.4, 1.5), (-0.5, 2.6, 0.95), 32, TALL, 0, 0.15)
    shoot("one", (-1.4, 1.1, 1.3), (0.9, 2.6, 1.05), 40, HALF, 4, 0.15)
    shoot("two", (-0.9, 1.3, 1.4), (0.15, 3.4, 1.05), 44, HALF, 0, 0.15)
    shoot("three", (1.2, 0.4, 1.4), (-2.4, 2.9, 0.85), 34, HALF, 0, 0.15)
    shoot("four", (-0.05, 2.44, 1.2), (-0.17, 2.87, 0.99), 46, HALF, 6, 0.2)
    shoot("five", (2.9, 0.1, 1.3), (1.15, 2.9, 0.72), 34, HALF, 0, 0.15)
    shoot("near", (-2.2, 0.0, 1.5), (0.2, 2.3, 0.85), 38, HALF, 0, 0.15)
    shoot("six", (-0.35, 0.9, 1.5), (0.95, 2.7, 1.88), 40, HALF, 0, 0.1)


def siding(x0, x1, y, z0, z1, m, step=0.16, thick=0.03):
    n = int((z1 - z0) / step)
    for i in range(n):
        z = z0 + i * step
        prism([(y, z), (y - thick, z), (y - 0.006, z + step + 0.02), (y, z + step + 0.02)], x0, x1, m, "x")


def shingles(o0, ux, uy, n, m, cols, rows, w, h, tones):
    """Rows of overlapping shingles on a slope: origin, unit along the eave, unit up the slope, normal."""
    o0, ux, uy, n = map(Vector, (o0, ux, uy, n))
    bms = [bmesh.new() for _ in tones]
    for r in range(rows):
        off = (r % 2) * w * 0.5 + random.random() * w * 0.1
        for c in range(-1, cols + 1):
            a = max(0, c * w + off)
            b = min(cols * w, (c + 1) * w + off - 0.012)
            if b - a < 0.04:
                continue
            drop = random.choice((0, 0, 0.018, 0.034))
            bm = random.choice(bms)
            p = o0 + uy * (r * h - drop)
            vs = []
            for lift, up in ((0.03, 0), (0.008, h * 1.25)):
                for x in (a, b):
                    vs.append(p + ux * x + uy * up + n * lift)
            lo = [p + ux * a + n * 0.0, p + ux * b + n * 0.0]
            v = [bm.verts.new(q) for q in vs + lo]
            bm.faces.new([v[0], v[1], v[3], v[2]])
            bm.faces.new([v[4], v[5], v[1], v[0]])
    for bm, t in zip(bms, tones):
        put(bm, t)


# The other homes on the same books: siding, roofs, door, whether there is a dormer, and where the camera stands.
HOMES = {
    "house": (("#4f6152", "#566957"), ("#4a4542", "#57514c", "#3f3b39"), "#9a4b2f", True, None),
    "alder": (("#cfcbbf", "#d8d5ca"), ("#7a7672", "#85817c", "#6d6965"), "#33536f", False, ((5.8, -12.4, 1.7), (-0.2, 0.8, 2.0), 40)),
    "river": (("#51687a", "#5a7284"), ("#3a3d44", "#454950", "#32353b"), "#c79a3c", True, ((-2.6, -13.8, 1.8), (0.0, 0.8, 2.4), 42)),
    "springs": (("#8d4a38", "#9a5443"), ("#5a4a40", "#66554a", "#4e4038"), "#2f5a46", True, ((8.4, -10.6, 2.0), (0.3, 0.8, 2.3), 40)),
    "overland": (("#3f434a", "#484c54"), ("#2f3033", "#38393d", "#28292c"), "#b9bfc4", False, ((-8.2, -8.8, 1.6), (0.4, 0.4, 1.8), 40)),
}


def house():
    """A bungalow on a street with foothills behind."""
    clad, tiles, door, dormer, view = HOMES[NAME]
    sky("#8fb2dc", "#f4dcc0", 1.0, mid="#c9d3e4")
    lawn = mat("#6d7f45", 0.95, c2="#87965a", scale=2.4, bump=0.8, bscale=90)
    box(-40, -14, -0.2, 40, 60, 0, lawn)
    walk = mat("#c9c3b8", 0.9, c2="#d6d1c7", bump=0.2)
    box(-40, -9.2, 0, 40, -7.6, 0.05, walk)
    box(-40, -30, -0.1, 40, -10.4, 0.02, mat("#5d5e62", 0.95, c2="#6a6b6f", bump=0.4))
    for i in range(7):
        box(-0.75, -7.6 + i * 0.98, 0, 0.75, -7.6 + i * 0.98 + 0.92, 0.055, walk, 0.01)
    for i in range(16):
        ball((-60 + i * 8 + random.random() * 3, 62 + random.random() * 12, -3), 9 + random.random() * 5, mat("#9c9268", 1, c2="#b0a47a", scale=0.3), (1.7, 1, 0.85), 0.5, 5)
    green = mat(clad[0], 0.8, c2=clad[1], scale=6)
    cream = mat("#efe9db", 0.7)
    stone = mat("#7d756c", 0.95, c2="#9a9086", scale=6, bump=0.9, bscale=9)
    roof = [mat(c, 0.95, bump=0.6, bscale=70) for c in tiles]
    box(-4.6, 0, 0, 4.6, 8, 0.6, stone, 0.02)
    box(-4.5, 0.1, 0.6, 4.5, 8, 3.3, green)
    siding(-4.5, 4.5, 0.1, 0.6, 3.3, green)
    # main roof: ridge along x
    pk, ov = 5.9, 0.7
    for s in (1, -1):
        y0 = -2.75 if s == 1 else 8.7
        ln = math.hypot(3.95 - (-2.75), pk - 2.95) if s == 1 else math.hypot(4.75, pk - 2.95)
        uy = Vector((0, (3.95 - y0) / ln, (pk - 2.95) / ln))
        nrm = Vector((0, -uy.z * s, abs(uy.y)))
        bm = bmesh.new()
        a, b = Vector((-4.5 - ov, y0, 2.95)), Vector((4.5 + ov, y0, 2.95))
        v = [bm.verts.new(p) for p in (a, b, b + uy * ln, a + uy * ln)]
        bm.faces.new(v)
        put(bm, roof[2]).modifiers.new("t", "SOLIDIFY").thickness = 0.1
        shingles(a, (1, 0, 0), uy, nrm, None, 26, int(ln / 0.24), 10.4 / 26, 0.24, roof)
    for x in (-4.5, 4.5):
        prism([(0.1, 3.3), (8, 3.3), (3.95, pk - 0.15)], x - 0.02, x + 0.02, green, "x")
    # porch: posts on stone, beam, rail, lit door and windows
    box(-4.5, -2.4, 0, 4.5, 0.1, 0.5, stone, 0.02)
    box(-4.6, -2.5, 0.5, 4.6, 0.1, 0.58, wood("#8a7a68", "#a39380", "x", 0.8), 0.01)
    for i in range(4):
        box(-0.95, -2.5 - 0.3 * (i + 1), 0, 0.95, -2.5 - 0.3 * i, 0.5 - i * 0.125, stone, 0.01)
    for x in (-4.1, -1.35, 1.35, 4.1):
        box(x - 0.3, -2.36, 0.58, x + 0.3, -1.76, 1.45, stone, 0.02)
        prism([(x - 0.2, 1.45), (x + 0.2, 1.45), (x + 0.13, 2.95), (x - 0.13, 2.95)], -2.24, -1.88, cream, bevel=0.01)
    box(-4.6, -2.34, 2.8, 4.6, -1.78, 3.05, cream, 0.01)
    for a, b in ((-3.8, -1.65), (1.65, 3.8)):
        box(a, -2.1, 1.35, b, -2.02, 1.42, cream)
        box(a, -2.1, 0.68, b, -2.02, 0.74, cream)
        for i in range(12):
            x = a + (b - a) * (i + 0.5) / 12
            box(x - 0.02, -2.08, 0.7, x + 0.02, -2.04, 1.38, cream)
    lit = glow("#ffc27a", 3.6)
    box(-0.62, 0.0, 0.58, 0.62, 0.08, 2.75, cream, 0.01)
    box(-0.48, -0.04, 0.6, 0.48, 0.04, 2.62, mat(door, 0.4, coat=0.4), 0.01)
    for i in range(3):
        box(-0.36 + i * 0.26, -0.06, 2.0, -0.16 + i * 0.26, -0.03, 2.42, lit)
    for x in (-2.9, 2.9):
        box(x - 1.1, 0.0, 1.15, x + 1.1, 0.07, 2.7, cream, 0.01)
        box(x - 1.0, -0.03, 1.25, x + 1.0, 0.03, 2.6, lit)
        for k in (-1.0, -0.36, 0.36, 1.0):
            box(x + k - 0.035, -0.06, 1.25, x + k + 0.035, 0.0, 2.6, cream)
        box(x - 1.0, -0.06, 2.2, x + 1.0, 0.0, 2.26, cream)
    lamp((0, -1.1, 2.6), 55, "#ffb469", 0.1)
    # dormer
    if dormer:
        box(-1.5, 1.0, 3.9, 1.5, 3.4, 5.0, green)
        siding(-1.5, 1.5, 1.0, 4.0, 5.0, green)
        prism([(-1.95, 4.9), (0, 5.75), (1.95, 4.9), (1.95, 5.02), (0, 5.9), (-1.95, 5.02)], 0.6, 4.0, roof[0])
        prism([(-1.5, 5.0), (0, 5.66), (1.5, 5.0)], 0.96, 1.0, green)
        for x in (-0.72, 0, 0.72):
            box(x - 0.31, 0.93, 4.22, x + 0.31, 0.98, 4.88, cream)
            box(x - 0.25, 0.9, 4.28, x + 0.25, 0.95, 4.82, lit)
    trunk = mat("#4c4036", 0.95, bump=0.6, bscale=14)
    leaf = mat("#566c3a", 0.85, c2="#7f8f4e", scale=2)
    for x, y, h in ((-8.4, 1.5, 7.5), (8.9, 3, 8.5), (-13, 9, 9), (14, 9, 9.5), (6.6, 12, 9)):
        cyl((x, y, 0), (x, y, h * 0.55), 0.17, trunk)
        crown((x, y, h * 0.68), h * 0.31, leaf, 9000, h * 0.017, 1.0, 26)
    bush = mat("#5f7348", 0.9, c2="#8c9a68", scale=5)
    for i in range(26):
        x = random.choice((-1, 1)) * (1.3 + random.random() * 3.3)
        crown((x, -2.8 - random.random() * 0.5, 0.26), 0.36 + random.random() * 0.2, bush if i % 3 else mat("#b48a9c", 0.9, c2="#7f8f62", scale=14), 900, 0.035, 0.8, 9)
    sun(228, 17, 4.6, "#ffcf9c", 0.8)
    if view:
        shoot("one", view[0], view[1], view[2], HALF, 0, 0.15)
        return
    shoot("wide", (-5.4, -13.6, 1.75), (0.2, 0.8, 2.3), 34, WIDE, 0, 0.1)
    shoot("tall", (2.4, -7.4, 1.6), (0.1, 0.3, 1.95), 36, TALL, 0, 0.15)
    shoot("one", (-7.2, -4.6, 1.5), (0.6, -0.9, 1.7), 40, HALF, 0, 0.2)
    shoot("near", (5.4, -9.6, 1.7), (0.1, 0.5, 2.2), 36, HALF, 0, 0.12)
    shoot("two", (1.1, -5.4, 1.5), (-0.15, 0, 1.75), 42, HALF, 0, 0.25)


def rehab():
    sky("#c6d9ea", "#f1ede4", 1.4)
    wall = mat("#eef0ee", 0.95)
    planks(-4, 4, -4.8, 5.4, "#b98f63", "#cfa97c", 0.14, 0.34)
    room(7.6, 5.0, 3.4, wall, mat("#b98f63"), [(-2.4, 4.4, 0.25, 3.0)], mat("#38474f", 0.4), bars=(4, 1), back=mat("#24566b", 0.92))
    maple = wood("#cfa06a", "#e2bd8b", "x", 0.36, 4, 0.4)
    steel = mat("#c9cdd0", 0.22, 1.0)
    # parallel bars
    for y in (1.7, 2.45):
        cyl((-1.7, y, 0.92), (2.2, y, 0.92), 0.026, maple, bevel=0.004)
        for x in (-1.5, 0.25, 2.0):
            cyl((x, y, 0.02), (x, y, 0.9), 0.02, steel)
    box(-1.9, 1.45, 0.0, 2.4, 2.7, 0.045, mat("#2b3034", 0.85), 0.01)
    # wall bars at the back
    for x in (0.9, 1.85, 2.8):
        box(x - 0.03, 4.82, 0, x + 0.03, 4.98, 2.7, maple, 0.004)
    for i in range(13):
        cyl((0.9, 4.86, 0.3 + i * 0.19), (2.8, 4.86, 0.3 + i * 0.19), 0.018, maple)
    # balls, a treatment table, steps, bands
    rubber = lambda c: mat(c, 0.42, sss=0.1, coat=0.15)
    ball((-1.9, 3.7, 0.36), 0.36, rubber("#e08a5a"))
    ball((-2.55, 4.3, 0.28), 0.28, rubber("#6fa3b5"))
    ball((-1.35, 4.35, 0.23), 0.23, rubber("#e6cf8a"))
    pad = mat("#2c6076", 0.45, bump=0.05)
    soft(1.6, -0.6, 0.62, 3.2, 0.2, 0.76, pad, 0.003)
    box(1.62, -0.56, 0.54, 3.18, 0.16, 0.63, maple, 0.01)
    for x in (1.72, 3.08):
        for y in (-0.48, 0.08):
            box(x - 0.03, y - 0.03, 0, x + 0.03, y + 0.03, 0.55, maple, 0.006)
    o = lathe([(0.001, 0), (0.09, 0), (0.09, 0.5), (0.001, 0.5)], mat("#f6f4ee", 0.9, sheen=0.4), (2.95, -0.45, 0.85))
    o.rotation_euler = (-math.pi / 2, 0, 0)
    for i in range(3):
        box(-3.1 + i * 0.3, 0.4, 0, -2.8 + i * 0.3, 1.1, 0.16 * (3 - i), maple, 0.01)
    plant(3.3, 4.4, 1.6, mat("#e9e7e0", 0.6), mat("#3f6a4c", 0.45, c2="#5a8a62"), 24)
    sun(190, 28, 5.0, "#ffe4c0", 0.8)
    area((-3.6, 1.2, 1.7), (1, 2, 0.8), 5.5, 2.4, 150, "#eaf2ff")
    shoot("wide", (1.6, -3.4, 1.5), (-0.2, 3.2, 1.05), 27, WIDE, 0, 0.1)
    shoot("tall", (-2.9, -0.7, 1.3), (1.2, 3.8, 1.0), 34, TALL, 0, 0.15)
    shoot("one", (-0.1, 2.0, 0.8), (-2.0, 4.0, 0.3), 42, HALF, 3.2, 0.15)
    shoot("two", (-2.7, 0.2, 1.15), (1.4, 2.7, 0.8), 34, HALF, 0, 0.1)
    shoot("three", (-0.8, -2.8, 1.45), (1.9, 0.7, 0.6), 32, HALF, 0, 0.1)
    shoot("four", (3.0, 1.0, 1.25), (-1.8, 2.5, 0.85), 34, HALF, 0, 0.1)
    shoot("five", (0.3, 2.9, 1.5), (2.4, 4.9, 1.3), 34, HALF, 0, 0.1)
    shoot("near", (-3.0, 1.9, 1.35), (1.8, 2.3, 0.8), 32, HALF, 0, 0.1)
    shoot("six", (-0.9, -0.9, 1.2), (-2.9, 0.9, 0.3), 40, HALF, 4, 0.1)


def roof():
    sky("#7fa6d6", "#f6dcb8", 1.0, mid="#c3d2e6")
    tones = [mat(c, 0.95, c2=d, scale=18, bump=0.9, bscale=120) for c, d in (("#54575c", "#62656a"), ("#474a4f", "#54585d"), ("#61605f", "#6f6d6a"), ("#4c5058", "#5a5f68"))]
    white = mat("#f1efe9", 0.6)
    brick = mat("#8d5140", 0.95, c2="#a5644f", scale=9, bump=0.6)
    copper = mat("#b06f45", 0.35, 1.0, c2="#8d5a3c", scale=5)
    wall = mat("#d9d5c9", 0.85)
    ang = math.radians(33)
    uy = Vector((0, math.cos(ang), math.sin(ang)))
    n = Vector((0, -math.sin(ang), math.cos(ang)))
    a = Vector((-6.2, 0, 3.0))
    ln = 5.4
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in (a, a + Vector((12.4, 0, 0)), a + Vector((12.4, 0, 0)) + uy * ln, a + uy * ln)]
    bm.faces.new(v)
    put(bm, tones[1])
    shingles(a, (1, 0, 0), uy, n, None, 38, 33, 12.4 / 38, 0.165, tones)
    top = a + uy * ln
    # the far slope, the ridge cap
    prism([(0, 3.0), (top.y, top.z), (2 * top.y, 3.0)], -6.1, 6.1, wall, "x")
    for i in range(46):
        x = -6.2 + i * 0.27
        o = prism([(-0.17, -0.1), (0, 0.022), (0.17, -0.1), (0.17, -0.085), (0, 0.045), (-0.17, -0.085)], x, x + 0.3, random.choice(tones), "x")
        o.location = (0, top.y, top.z + 0.02 + (i % 2) * 0.004)
    # chimney with its flashing
    box(2.1, 2.6, 4.2, 3.2, 3.4, 7.6, brick)
    for k in range(20):
        z = 4.6 + k * 0.15
        box(2.09, 2.59, z, 3.21, 3.41, z + 0.012, mat("#c9bfae", 0.95))
    box(2.0, 2.5, 7.45, 3.3, 3.5, 7.62, mat("#b7afa2", 0.9), 0.02)
    for k in range(5):
        y = 2.6 + k * 0.16
        z = 3.0 + (y) * math.tan(ang)
        box(2.075, y, z, 2.095, y + 0.18, z + 0.2, copper)
        box(3.205, y, z, 3.225, y + 0.18, z + 0.2, copper)
    box(2.05, 2.57, 3.0 + 2.6 * math.tan(ang) - 0.02, 3.25, 2.6, 3.0 + 2.6 * math.tan(ang) + 0.2, copper)
    # walls below, gutter, window
    box(-6, 0.45, 0, 6, 0.6, 3.1, wall)
    siding(-6, 6, 0.45, 0.2, 3.1, wall, 0.18)
    box(-6.3, -0.06, 2.88, 6.3, 0.02, 3.04, white, 0.01)
    prism([(-0.2, 2.9), (-0.08, 2.86), (-0.02, 2.9), (-0.02, 3.0), (-0.06, 3.0), (-0.06, 2.93), (-0.17, 2.94), (-0.18, 3.02), (-0.22, 3.02)], -6.3, 6.3, white, "x")
    for x in (-3.4, 0.6, 4.2):
        box(x - 0.75, 0.38, 0.9, x + 0.75, 0.46, 2.4, white, 0.01)
        box(x - 0.65, 0.36, 1.0, x + 0.65, 0.4, 2.3, glow("#ffcf96", 1.6))
        box(x - 0.025, 0.33, 1.0, x + 0.025, 0.37, 2.3, white)
        box(x - 0.65, 0.33, 1.62, x + 0.65, 0.37, 1.67, white)
    box(-20, -14, -0.1, 20, 20, 0, mat("#6d7f45", 0.95, c2="#8a975c", scale=2, bump=0.7, bscale=90))
    # a ladder at the eave, bundles waiting on the slope
    alu = mat("#c4c8cc", 0.3, 1.0)
    for x in (-2.0, -1.55):
        cyl((x, -1.35, 0), (x, -0.02, 4.1), 0.025, alu)
    for i in range(12):
        t = 0.06 + i * 0.077
        cyl((-2.0, -1.35 + 1.33 * t, 4.1 * t), (-1.55, -1.35 + 1.33 * t, 4.1 * t), 0.015, alu)
    for i, s in enumerate((0.9, 1.02, 1.14)):
        o = box(-0.5, -0.17, 0, 0.5, 0.17, 0.09, tones[i], 0.01)
        p = a + uy * 2.3 + Vector((3.6 + 0.05 * i, 0, 0)) + n * (0.05 + i * 0.095)
        o.location = p
        o.rotation_euler = (ang, 0, 0.03 * i)
    if want("skylight"):
        # two skylights set into the slope, lit from the rooms under them
        dk = mat("#33363b", 0.4, 0.7)
        pane = glow("#7f97ad", 0.16)
        pane.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.04
        pane.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 1
        for x in (-0.9, 0.75):
            o = [box(-0.55, -0.8, 0.0, 0.55, 0.8, 0.13, dk, 0.012), box(-0.47, -0.72, 0.125, 0.47, 0.72, 0.136, pane)]
            for p in o:
                p.location, p.rotation_euler = a + uy * 2.7 + Vector((6.2 + x, 0, 0)), (ang, 0, 0)
    if want("gutter"):
        # the outlet, its bend and the pipe down the wall
        cyl((1.9, -0.12, 2.9), (1.9, -0.12, 2.66), 0.05, white)
        cyl((1.9, -0.12, 2.68), (1.9, 0.1, 2.42), 0.05, white)
        cyl((1.9, 0.1, 2.44), (1.9, 0.1, 0), 0.05, white)
        for z in (2.2, 1.2):
            box(1.83, 0.04, z, 1.97, 0.2, z + 0.05, white, 0.004)
    trunk = mat("#4c4036", 0.95)
    leaf = mat("#5b7040", 0.85, c2="#86934f", scale=2)
    for x, y, h in ((-9.5, 6, 9), (9.5, 8, 10.5), (-15, 12, 10)):
        cyl((x, y, 0), (x, y, h * 0.5), 0.2, trunk)
        crown((x, y, h * 0.68), h * 0.31, leaf, 9000, h * 0.017, 1.0, 26)
    sun(208, 21, 5.0, "#ffd3a2", 0.6)
    shoot("wide", (-6.9, -6.6, 5.2), (0.7, 2.2, 4.2), 33, WIDE, 0, 0.05)
    shoot("tall", (-3.4, -5.2, 2.3), (-1.0, 1.4, 3.75), 34, TALL, 0, 0.1)
    shoot("one", (0.2, 0.4, 5.3), (2.7, 2.9, 5.0), 40, HALF, 6, 0.05)
    shoot("two", (-4.6, -1.0, 4.3), (-2.4, 1.3, 3.8), 52, HALF, 4, 0.05)
    shoot("near", (-2.0, -4.2, 6.6), (1.5, 2.3, 4.7), 36, HALF, 0, 0.05)
    shoot("skylight", (-3.3, -1.5, 5.9), (0.15, 2.4, 4.7), 40, HALF, 0, 0.05)
    shoot("gutter", (-0.3, -2.7, 1.95), (1.95, 0.05, 2.85), 46, HALF, 0, 0.15)
    shoot("street", (7.5, -11.5, 1.7), (-0.6, 1.2, 3.5), 36, HALF, 0, 0.1)
    shoot("ladder", (-0.2, -3.4, 1.5), (-1.95, -0.3, 3.3), 38, HALF, 0, 0.15)


def linen_table(oak, fab):
    """A round-legged table under a long cloth, laid for two."""
    top = box(-0.95, 0.0, 0.7, 0.95, 0.9, 0.74, oak, 0.01)
    for x in (-0.85, 0.85):
        for y in (0.1, 0.8):
            cyl((x, y, 0), (x, y, 0.7), 0.03, oak)
    drape([top], (2.75, 1.8), 84, (0, 0.45, 0.8), fab[1], 60)
    ware = mat("#e9e4da", 0.3, coat=0.5)
    blue = mat("#6e7d8a", 0.35, coat=0.5)
    for x in (-0.45, 0.42):
        lathe([(0.001, 0), (0.1, 0), (0.165, 0.018), (0.165, 0.022), (0.1, 0.007), (0.001, 0.006)], ware, (x, 0.3, 0.757))
        lathe([(0.001, 0), (0.05, 0), (0.085, 0.045), (0.082, 0.047), (0.046, 0.006), (0.001, 0.006)], blue, (x, 0.3, 0.766))
        soft(x + 0.2, 0.18, 0.757, x + 0.32, 0.42, 0.775, fab[2], 0.004, 2, 5)
    lathe([(0.001, 0), (0.07, 0), (0.1, 0.09), (0.045, 0.22), (0.05, 0.25), (0.04, 0.25), (0.001, 0.05)], ware, (0.02, 0.62, 0.757))
    twig = mat("#6f6a4a", 0.9)
    sage = mat("#7c8a63", 0.9, c2="#9aa57c", scale=6)
    for i in range(8):
        q = (random.gauss(0, 0.13), random.gauss(0, 0.08))
        cyl((0.02, 0.62, 0.98), (0.02 + q[0], 0.62 + q[1], 1.2 + random.random() * 0.18), 0.003, twig, seg=6)
        crown((0.02 + q[0], 0.62 + q[1], 1.22 + random.random() * 0.12), 0.06, sage, 90, 0.018, 1.4, 5)


def waffle(c, c2):
    """A cloth of small raised squares."""
    m, nt, b = base("waffle")
    b.inputs["Base Color"].default_value = (*lin(c), 1)
    b.inputs["Roughness"].default_value = 0.95
    b.inputs["Sheen Weight"].default_value = 0.4
    ks = nt.nodes.new("ShaderNodeMath")
    ks.operation = "MAXIMUM"
    for i, d in enumerate(("X", "Z")):
        w = nt.nodes.new("ShaderNodeTexWave")
        w.bands_direction = d
        w.inputs["Scale"].default_value = 11
        nt.links.new(coords(nt), w.inputs["Vector"])
        nt.links.new(w.outputs[1], ks.inputs[i])
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = (*lin(c2), 1)
    r.color_ramp.elements[1].color = (*lin(c), 1)
    nt.links.new(ks.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.8
    bp.inputs["Distance"].default_value = 0.012
    nt.links.new(ks.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def hung(x0, x1, y, z, long, back, m, sway=0.012):
    """A towel over a rail: two falls and the bend between them."""
    bm = bmesh.new()
    n, k = 40, 60
    path = [(-0.028, -long + long * i / 24) for i in range(25)] + [(0.028 * math.sin(a / 8 * math.pi - math.pi / 2), 0.028 * math.cos(a / 8 * math.pi - math.pi / 2)) for a in range(1, 8)] + [(0.028, -back * i / 24) for i in range(25)]
    rows = []
    for j, (dy, dz) in enumerate(path):
        row = []
        for i in range(n + 1):
            u = i / n
            f = min(1, -min(0, dz) / long)
            row.append(bm.verts.new((x0 + (x1 - x0) * u, y + dy + sway * f * math.sin(u * 13 + 1) * (1 if dy < 0 else -1) - (0.01 * f if dy < 0 else 0), z + dz + 0.004 * math.sin(u * 7))))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            bm.faces.new([a[i], a[i + 1], b[i + 1], b[i]])
    o = put(bm, m, True)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.012


def linen_towel(oak, fab):
    """Waffle towels on a rail, and a pair folded on a stool."""
    flax, sage = waffle("#e2d3b4", "#b8a47e"), waffle("#8a9a80", "#5f6f57")
    cyl((-0.75, 1.5, 1.5), (1.0, 1.5, 1.5), 0.02, oak)
    for x in (-0.6, 0.85):
        cyl((x, 1.5, 1.5), (x, 2.0, 1.5), 0.016, oak)
    hung(-0.5, 0.12, 1.5, 1.52, 0.95, 0.8, flax)
    hung(0.22, 0.74, 1.5, 1.52, 0.72, 0.6, sage)
    lathe([(0.001, 0), (0.22, 0), (0.22, 0.04), (0.001, 0.04)], oak, (0.62, 0.75, 0.46))
    for i in range(3):
        a = i * 2.1 + 0.4
        cyl((0.62 + 0.2 * math.cos(a), 0.75 + 0.2 * math.sin(a), 0), (0.62 + 0.13 * math.cos(a), 0.75 + 0.13 * math.sin(a), 0.47), 0.016, oak)
    for i, m in enumerate((sage, flax)):
        soft(0.44, 0.6, 0.5 + i * 0.075, 0.8, 0.9, 0.58 + i * 0.075, m, 0.006, 2, 5)


def linen_rolls(oak, fab):
    """The five colours, on the roll."""
    box(-1.6, 0.0, 0, 1.6, 1.4, 0.05, oak, 0.006)
    x = -0.62
    for i, k in enumerate((0, 4, 2, 3, 1)):
        o = cyl((x, 0.12, 0.19), (x, 1.28, 0.19), 0.135, fab[k], bevel=0.012, seg=64)
        cyl((x, 0.09, 0.19), (x, 1.31, 0.19), 0.03, mat("#b99f7c", 0.8))
        line = [(x + 0.135 * math.cos(t), 0.19 + 0.137 * math.sin(t)) for t in [math.pi * (0.5 - j / 24) for j in range(25)]]
        ribbon([(px, max(0.052, pz)) for px, pz in line], 1.12, fab[k], 0.004).location = (0, 0.14, 0)
        x += 0.285
    for i, k in enumerate((2, 0, 1, 4)):
        c = box(-0.16, -0.11, 0, 0.16, 0.11, 0.006, fab[k], 0.002)
        c.location, c.rotation_euler = (-0.15 + i * 0.1, -0.35 + 0.02 * i, 0.002 + i * 0.007), (0, 0, 0.5 - i * 0.24)


def linen_parcel(oak, fab):
    """A parcel in brown paper and string, on the packing bench."""
    box(-1.2, 0.2, 0.42, 1.2, 1.1, 0.47, oak, 0.01)
    paper = mat("#b08a5c", 0.8, c2="#ba9566", scale=5, bump=0.25, bscale=14)
    cord = mat("#efe6d2", 0.9)
    o = box(-0.3, -0.21, 0, 0.3, 0.21, 0.17, paper, 0.012)
    o.location, o.rotation_euler = (0.05, 0.62, 0.47), (0, 0, 0.22)
    parts = [box(-0.305, -0.005, -0.001, 0.305, 0.003, 0.176, cord, 0.002), box(-0.08, -0.215, -0.001, -0.072, 0.215, 0.176, cord, 0.002)]
    for s_ in (-1, 1):
        parts.append(ball((0, 0, 0), 0.034, cord, (1.5, 0.35, 0.16), sub=3))
        parts[-1].rotation_euler.z = s_ * 0.6
    c, s0 = math.cos(0.22), math.sin(0.22)
    for i, p in enumerate(parts):
        off = Vector((-0.076 + (0.035 if i == 3 else -0.035 if i == 2 else 0), 0, 0.18)) if i > 1 else Vector((0, 0, 0))
        p.location = (0.05 + off.x * c - off.y * s0, 0.62 + off.x * s0 + off.y * c, 0.47 + off.z)
        p.rotation_euler.z += 0.22
    tag = box(0.09, -0.16, 0.171, 0.25, -0.05, 0.174, mat("#f6f1e6", 0.8), 0.001)
    tag.location, tag.rotation_euler = (0.05, 0.62, 0.47), (0, 0, 0.22)
    for i, k in enumerate((1, 0, 2)):
        soft(0.55, 0.46, 0.47 + i * 0.06, 0.98, 0.86, 0.535 + i * 0.06, fab[k], 0.006, 2, 5)
    lathe([(0.001, 0), (0.05, 0), (0.05, 0.09), (0.001, 0.09)], cord, (-0.5, 0.72, 0.47))
    cyl((-0.5, 0.72, 0.44), (-0.5, 0.72, 0.59), 0.012, oak)


def linen():
    sky("#d7dfe6", "#efe6da", 0.8)
    plaster = mat("#dcd3c6", 0.95, c2="#e4dccf", scale=2, bump=0.2, bscale=20)
    box(-4, 2.0, -1, 4, 2.2, 4, plaster)
    box(-4, -3, -0.1, 4, 2.1, 0, mat("#cbbfae", 0.9, c2="#d5cabb", scale=3, bump=0.1))
    oak = wood("#a57a4c", "#c49a69", "x", 0.55)
    fab = [weave(a, b) for a, b in (("#6e7d66", "#7f8e76"), ("#e9e0d0", "#f4ede0"), ("#b4694a", "#c57c5b"), ("#8e99a0", "#a2acb1"), ("#d8c6a6", "#e4d5ba"))]
    if ONLY and want("table", "towel", "rolls", "parcel"):
        extras = {"table": linen_table, "towel": linen_towel, "rolls": linen_rolls, "parcel": linen_parcel}
        for k in ONLY:
            extras[k](oak, fab)
        for y in (-1.8, -0.7, 0.4):
            box(-5.1, y, 0, -5, y + 0.1, 4, oak)
        sun(196, 27, 4.4, "#ffdfba", 0.9)
        area((-3, -2.5, 2.6), (0.2, 0.8, 0.6), 2, 2, 90, "#e9f0ff")
        views = {"table": ((1.5, -2.1, 1.55), (-0.05, 0.35, 0.72), 40), "towel": ((0.75, -1.5, 1.2), (0.12, 1.05, 0.98), 46), "rolls": ((-0.9, -1.15, 0.95), (0.1, 0.55, 0.16), 46), "parcel": ((-0.75, -0.95, 1.05), (0.1, 0.62, 0.58), 50)}
        for k in ONLY:
            shoot(k, *views[k], HALF, 0, 0.1)
        return
    # a bench with folded linen
    box(-0.2, 0.7, 0.42, 1.9, 1.25, 0.47, oak, 0.01)
    for x in (-0.05, 1.7):
        for y in (0.78, 1.12):
            box(x, y, 0, x + 0.05, y + 0.05, 0.42, oak, 0.005)
    z = 0.47
    for i, k in enumerate((1, 0, 4, 2, 1, 3)):
        h = 0.075 + 0.02 * (i % 2)
        for j in range(3):
            soft(0.1 + 0.012 * (i % 3), 0.76, z + j * h / 3, 0.78 - 0.01 * (i % 2), 1.2, z + (j + 1) * h / 3 + 0.006, fab[k], 0.006, 2, 5)
        z += h
    lathe([(0.001, 0), (0.09, 0), (0.12, 0.1), (0.05, 0.24), (0.055, 0.28), (0.04, 0.28), (0.001, 0.05)], mat("#efe9df", 0.6, bump=0.2), (1.35, 0.98, 0.47))
    twig = mat("#6f6a4a", 0.9)
    for i in range(9):
        q = (random.gauss(0, 0.16), random.gauss(0, 0.1))
        cyl((1.35, 0.98, 0.7), (1.35 + q[0], 0.98 + q[1], 1.1 + random.random() * 0.25), 0.003, twig, seg=6)
        crown((1.35 + q[0], 0.98 + q[1], 1.14 + random.random() * 0.14), 0.05, fab[4], 70, 0.012, 1.6, 5)
    # cloth over a rail, and over a stool
    rail = cyl((-2.1, 1.1, 1.62), (-0.55, 1.1, 1.62), 0.022, oak)
    for x in (-2.05, -0.6):
        cyl((x, 1.1, 0), (x, 1.1, 1.62), 0.018, oak)
    drape([rail], (1.0, 2.3), 48, (-1.36, 1.02, 1.72), fab[0], 80)
    seat = lathe([(0.001, 0), (0.24, 0), (0.24, 0.42), (0.001, 0.42)], oak, (0.55, -0.35, 0))
    floor = box(-3, -2.4, -0.05, 3, 0.6, 0.001, mat("#cbbfae", 0.9))
    drape([seat, floor], (1.35, 1.35), 64, (0.55, -0.35, 0.55), fab[1], 70)
    for y in (-1.8, -0.7, 0.4):
        box(-5.1, y, 0, -5, y + 0.1, 4, oak)
    sun(196, 27, 4.4, "#ffdfba", 0.9)
    area((-3, -2.5, 2.6), (0.2, 0.8, 0.6), 2, 2, 90, "#e9f0ff")
    shoot("wide", (0.25, -3.6, 1.15), (-0.05, 0.9, 0.82), 36, WIDE, 0, 0.1)
    shoot("tall", (-1.1, -1.7, 1.2), (-1.3, 1.1, 0.98), 40, TALL, 0, 0.1)
    shoot("one", (0.95, -0.5, 0.95), (0.5, 1.0, 0.72), 46, HALF, 3.5, 0.1)
    shoot("near", (-0.35, -1.0, 1.3), (-1.3, 1.1, 1.15), 42, HALF, 0, 0.1)
    shoot("two", (-0.5, -2.0, 0.95), (0.55, -0.35, 0.32), 46, HALF, 4, 0.1)


def card():
    sky("#c9d3e8", "#e9e4ea", 0.55)
    conc = mat("#c6c7cf", 0.85, c2="#d3d4da", scale=3, bump=0.25, bscale=50)
    box(-4, -3, -0.1, 4, 1.4, 0, conc)
    box(-4, 1.3, -1, 4, 1.5, 4, mat("#b9c2d6", 0.95, c2="#c3cbdc", bump=0.1))
    block = mat("#2b4c7e", 0.35, coat=0.4)
    white = mat("#eceef4", 0.5, bump=0.05)
    box(0.15, 0.2, 0, 0.75, 0.75, 0.5, white, 0.012)
    box(0.55, -0.12, 0, 0.98, 0.3, 0.24, block, 0.012)
    cyl((-0.42, 0.42, 0), (-0.42, 0.42, 0.72), 0.2, mat("#e2b59a", 0.6, c2="#e9c2a9", bump=0.05), bevel=0.012, seg=64)

    def pay(loc, rot, body, ring, chip):
        parts = [box(-0.428, -0.27, -0.004, 0.428, 0.27, 0.004, body, 0.003)]
        # rounded corners come from a bevel on the upright edges
        parts.append(box(-0.34, 0.0, 0.004, -0.22, 0.09, 0.0062, chip, 0.006))
        for k in range(3):
            parts.append(box(-0.34, 0.02 + k * 0.026, 0.0062, -0.22, 0.022 + k * 0.026, 0.0068, mat("#7d6430", 0.4, 1.0)))
        for r in (0.055, 0.075, 0.095):
            bm = bmesh.new()
            seg = 40
            vs = [(bm.verts.new((r * math.cos(t / seg * math.tau), r * math.sin(t / seg * math.tau), 0)), bm.verts.new(((r + 0.005) * math.cos(t / seg * math.tau), (r + 0.005) * math.sin(t / seg * math.tau), 0))) for t in range(seg)]
            for t in range(seg):
                p, q = vs[t], vs[(t + 1) % seg]
                bm.faces.new([p[0], p[1], q[1], q[0]])
            o = put(bm, ring)
            o.location = (0.28, -0.13, 0.0045)
            parts.append(o)
        e = bpy.data.objects.new("e", None)
        S.collection.objects.link(e)
        for p in parts:
            p.parent = e
        e.location, e.rotation_euler = loc, rot
    gold = mat("#d8b56c", 0.25, 1.0)
    navy = mat("#24406c", 0.3, 0.55, coat=0.5)
    sand = mat("#d9cfc2", 0.85)
    if want("travel"):
        # a card and a few coins on a folded map, a notebook under them
        o = box(-0.55, -0.4, 0, 0.55, 0.4, 0.05, mat("#7a3a34", 0.6, c2="#86453d", bump=0.1), 0.012)
        o.location, o.rotation_euler = (-3.0, -1.4, 0), (0, 0, 0.3)
        for k in range(5):
            prism([(-0.62 + k * 0.28, 0.052 + 0.02 * (k % 2)), (-0.34 + k * 0.28, 0.052 + 0.02 * ((k + 1) % 2)), (-0.34 + k * 0.28, 0.055 + 0.02 * ((k + 1) % 2)), (-0.62 + k * 0.28, 0.055 + 0.02 * (k % 2))], -0.45, 0.35, [mat("#dfe5d6", 0.9), mat("#cfd9dc", 0.9)][k % 2]).location = (-2.72, -1.2, 0)
        road = mat("#c0785a", 0.9)
        for k in range(5):
            box(-0.6 + k * 0.28, -0.2 + 0.05 * (k % 3), 0.075, -0.36 + k * 0.28, -0.19 + 0.05 * (k % 3), 0.0765, road).location = (-2.72, -1.2, 0)
        pay((-2.86, -1.32, 0.088), (0, 0, math.radians(-16)), navy, mat("#dfe6f5", 0.3, 0.8), gold)
        for x, y, r, m in ((-2.3, -1.62, 0.075, gold), (-2.17, -1.5, 0.062, mat("#c9ccd2", 0.3, 1.0)), (-2.27, -1.45, 0.055, gold)):
            cyl((x, y, 0.0), (x, y, 0.014), r, m, bevel=0.003, seg=48)
    if want("phone"):
        # a phone leaning on a block, its balance page drawn plainly
        P = [box(-0.24, -0.5, -0.022, 0.24, 0.5, 0.0, mat("#23262e", 0.35, 0.7), 0.02), box(-0.222, -0.48, 0.0, 0.222, 0.48, 0.003, glow("#eef2fb", 0.9), 0.001)]
        ui = [(-0.17, 0.3, 0.05, 0.36, "#1d3a66"), (-0.17, 0.2, 0.17, 0.27, "#1d3a66"), (-0.18, 0.02, 0.18, 0.15, "#2b4c7e")] + [(-0.17, -0.08 - k * 0.09, -0.02 + 0.04 * (k % 3), -0.055 - k * 0.09, "#93a0b8") for k in range(4)] + [(0.09, -0.08 - k * 0.09, 0.17, -0.055 - k * 0.09, "#1d3a66") for k in range(4)]
        P += [box(x0, y0, 0.003, x1, y1, 0.0045, glow(c, 0.7)) for x0, y0, x1, y1, c in ui]
        e = bpy.data.objects.new("e", None)
        S.collection.objects.link(e)
        for p in P:
            p.parent = e
        e.location, e.rotation_euler = (2.6, 0.12, 0.5), (math.radians(74), 0, math.radians(-12))
        box(2.35, 0.32, 0, 2.95, 0.85, 0.72, white, 0.012)
        cyl((3.2, 0.3, 0), (3.2, 0.3, 0.3), 0.17, mat("#e2b59a", 0.6), bevel=0.012, seg=64)
    if want("lock"):
        steel = mat("#c4c9d2", 0.22, 1.0)
        box(-3.0, 0.1, 0, -2.5, 0.42, 0.42, mat("#2b4c7e", 0.3, coat=0.5), 0.06, 6)
        torus((-2.75, 0.26, 0.55), 0.15, 0.034, steel, 0, math.pi)
        for x in (-2.9, -2.6):
            cyl((x, 0.26, 0.4), (x, 0.26, 0.56), 0.034, steel)
        cyl((-2.75, 0.092, 0.24), (-2.75, 0.1, 0.24), 0.045, gold)
        box(-2.76, 0.088, 0.17, -2.74, 0.1, 0.24, gold, 0.002)
        pay((-2.28, -0.2, 0.006), (0, 0, math.radians(-24)), mat("#e8e9ee", 0.35, 0.3, coat=0.4), mat("#2b4c7e", 0.4), gold)
    if want("receipt"):
        slip = mat("#f7f5ef", 0.85, sss=0.1)
        pts = [(-0.75 + k * 0.03, 0.003 + 0.02 * max(0, 1 - k / 9) ** 2 * 6) for k in range(30)]
        pts += [(0.15 + 0.16 * math.sin(k / 30 * 4.6), 0.163 - 0.16 * math.cos(k / 30 * 4.6)) for k in range(31)]
        o = ribbon(pts, 0.42, slip, 0.002)
        o.location, o.rotation_euler = (2.5, -1.4, 0), (0, 0, 0.5)
        ink = mat("#3d4a63", 0.9)
        for k in range(7):
            for x0, w in ((0.05, 0.16 + 0.05 * (k % 3)), (0.31, 0.06)):
                b = box(-0.5 + k * 0.075, x0, 0.0052, -0.488 + k * 0.075, x0 + w, 0.006, ink)
                b.location, b.rotation_euler = (2.5, -1.4, 0), (0, 0, 0.5)
        cyl((2.55, -0.62, 0), (2.55, -0.62, 0.1), 0.13, block, bevel=0.012, seg=64)
        cyl((2.12, -1.72, 0), (2.12, -1.72, 0.014), 0.075, gold, bevel=0.003, seg=48)
    pay((0.02, -0.02, 0.268), (math.radians(76), math.radians(3), math.radians(-14)), mat("#24406c", 0.3, 0.55, coat=0.5), mat("#dfe6f5", 0.3, 0.8), gold)
    pay((-0.86, -0.36, 0.006), (0, 0, math.radians(22)), mat("#e8e9ee", 0.35, 0.3, coat=0.4), mat("#2b4c7e", 0.4), gold)
    # leaf shadow from a window plant
    leaf = mat("#4a6a50", 0.6)
    for i in range(26):
        o = ball((-2.4 + random.gauss(0, 0.5), -0.8 + random.gauss(0, 0.6), 1.3 + random.gauss(0, 0.35)), 0.16, leaf, (1, 0.34, 0.05), sub=3)
        o.rotation_euler = (random.random() * 2, random.random() * 2, random.random() * 6)
    sun(200, 33, 4.6, "#ffe0c2", 0.9)
    area((1.8, -2.4, 1.8), (0, 0, 0.3), 1.6, 1.6, 40, "#dce6ff")
    shoot("wide", (0.1, -2.35, 0.72), (0.06, 0.2, 0.3), 46, WIDE, 5, 0.1)
    shoot("tall", (-0.5, -2.2, 0.95), (0.05, 0.0, 0.33), 46, TALL, 5, 0.1)
    if want("travel"):
        shoot("travel", (-2.95, -2.75, 1.25), (-2.68, -1.35, 0.06), 48, HALF, 6, 0.15)
    if want("phone"):
        shoot("phone", (2.2, -1.75, 0.8), (2.68, 0.15, 0.46), 50, HALF, 5, 0.15)
    if want("lock"):
        shoot("lock", (-3.1, -1.6, 0.85), (-2.6, 0.1, 0.26), 52, HALF, 5, 0.15)
    if want("receipt"):
        shoot("receipt", (2.1, -2.75, 1.15), (2.42, -1.15, 0.06), 50, HALF, 6, 0.15)
    shoot("one", (-0.6, -1.5, 0.75), (-0.75, -0.2, 0.05), 56, HALF, 3, 0.15)
    shoot("near", (0.75, -1.5, 0.62), (0.05, 0.0, 0.27), 58, HALF, 4, 0.1)
    shoot("two", (1.3, -1.5, 0.5), (0.5, 0.1, 0.22), 56, HALF, 4, 0.1)


def library():
    """A town library: a timber roof over glass, and its reading room."""
    sky("#31456f", "#efb58f", 0.8, mid="#9c9cc2")
    grass = mat("#59683f", 0.95, c2="#6f7d4e", scale=2, bump=0.6, bscale=80)
    box(-50, -30, -0.2, 50, 60, 0, grass)
    pave = mat("#a8a39b", 0.7, c2="#b6b1a9", scale=2, bump=0.1)
    box(-9.5, -4.6, 0, 9.5, 11, 0.12, pave)
    box(-1.6, -30, 0, 1.6, -4.6, 0.06, pave)
    timber = wood("#b57c4a", "#cf9a66", "y", 0.55)
    tz = wood("#b57c4a", "#cf9a66", "z", 0.55)
    steel = mat("#23262b", 0.4, 0.7)
    zinc = mat("#6c7078", 0.45, 0.8)
    # a folded roof on slender posts
    zs = [5.4, 4.3, 5.9, 4.3, 5.4]
    xs = [-9.6, -4.8, 0, 4.8, 9.6]
    for i in range(4):
        prism([(xs[i], zs[i]), (xs[i + 1], zs[i + 1]), (xs[i + 1], zs[i + 1] + 0.3), (xs[i], zs[i] + 0.3)], -3.4, 10.6, zinc)
        prism([(xs[i], zs[i] - 0.04), (xs[i + 1], zs[i + 1] - 0.04), (xs[i + 1], zs[i + 1]), (xs[i], zs[i])], -3.38, 10.58, timber)
        for k in range(9):
            u = (k + 0.5) / 9
            x, z = xs[i] + (xs[i + 1] - xs[i]) * u, zs[i] + (zs[i + 1] - zs[i]) * u
            box(x - 0.045, -3.3, z - 0.34, x + 0.045, 10.4, z - 0.02, timber)
    for x in (-9.2, -4.8, 4.8, 9.2):
        cyl((x, -3.0, 0.1), (x, -3.0, 4.6), 0.075, steel)
    # glass wall and its mullions
    g = glass("#eef4f2")
    box(-8.6, 0.0, 0.12, 8.6, 0.02, 5.2, g)
    for i in range(15):
        x = -8.6 + i * 17.2 / 14
        z = next(zs[k] + (zs[k + 1] - zs[k]) * (x - xs[k]) / 4.8 for k in range(4) if xs[k] <= x <= xs[k + 1])
        box(x - 0.04, -0.06, 0.12, x + 0.04, 0.1, z, tz)
    box(-8.6, -0.05, 2.6, 8.6, 0.08, 2.7, tz)
    for x in (-8.7, 8.6):
        box(x, 0, 0.12, x + 0.1, 10, 5.4, mat("#5a4a42", 0.9, c2="#6d5a4f", bump=0.4))
    box(-8.7, 9.9, 0.12, 8.7, 10, 5.8, mat("#e7dfd3", 0.9))
    box(-8.6, 0.1, 0.12, 8.6, 9.9, 0.16, wood("#9a7448", "#b98f61", "x", 0.4))
    # shelves, tables, lamps
    cols = ["#7a2e2a", "#23404c", "#d3bd8f", "#3c5243", "#c7793f", "#e4ddcd", "#4c5a86", "#a34b3b"]
    mb = [mat(c, 0.75) for c in cols]
    for x0 in (-8.2, -5.0, -1.8, 1.4, 4.6):
        for z in (0.2, 0.62, 1.04, 1.46, 1.88):
            box(x0, 9.45, z, x0 + 3.0, 9.9, z + 0.03, tz)
            x = x0 + 0.05
            while x < x0 + 2.9:
                w = 0.05 + random.random() * 0.07
                box(x, 9.5, z + 0.03, x + w, 9.8, z + 0.24 + random.random() * 0.12, random.choice(mb))
                x += w + (0.15 if random.random() < 0.06 else 0.004)
    for x in (-5.4, -0.2, 5.0):
        for y in (3.0, 6.0):
            box(x - 1.5, y, 0.86, x + 1.5, y + 1.0, 0.92, tz, 0.01)
            for a in (-1.35, 1.35):
                box(x + a - 0.03, y + 0.1, 0.14, x + a + 0.03, y + 0.9, 0.86, steel)
            for a in (-0.9, 0, 0.9):
                for b in (-0.35, 1.35):
                    box(x + a - 0.2, y + b - 0.2, 0.56, x + a + 0.2, y + b + 0.2, 0.6, tz, 0.01)
                    box(x + a - 0.2, y + b + (0.17 if b > 0 else -0.2), 0.6, x + a + 0.2, y + b + (0.2 if b > 0 else -0.17), 1.0, tz, 0.01)
                    for c in (-0.17, 0.17):
                        cyl((x + a + c, y + b, 0.14), (x + a + c, y + b, 0.57), 0.012, steel, seg=8)
            for a in (-0.8, 0.8):
                cyl((x + a, y + 0.5, 1.95), (x + a, y + 0.5, 4.6), 0.006, steel, seg=6)
                lathe([(0.17, 0), (0.05, 0.14), (0.001, 0.15)], steel, (x + a, y + 0.5, 1.85))
                ball((x + a, y + 0.5, 1.87), 0.05, glow("#ffd9a0", 14), sub=2)
                lamp((x + a, y + 0.5, 1.8), 34, "#ffc07a", 0.06)
    for x in (-6, 0, 6):
        area((x, 5, 4.1), (x, 5, 0), 3, 6, 130, "#ffcf98")
    trunk = mat("#3c332c", 0.95)
    leaf = mat("#4a5a3a", 0.85, c2="#7a7a45", scale=2)
    for x, y, h in ((-14, 2, 8), (13.5, 6, 9.5), (-19, 14, 11), (20, 16, 12), (-8, 20, 11), (6, 24, 13)):
        cyl((x, y, 0), (x, y, h * 0.5), 0.17, trunk)
        crown((x, y, h * 0.68), h * 0.31, leaf, 9000, h * 0.017, 1.0, 26)
    sun(222, 6, 1.0, "#ff9f73", 2)
    shoot("wide", (-9.4, -15.5, 1.7), (0.4, 1.5, 2.9), 33, WIDE, 0, 0.55)
    shoot("tall", (-3.0, 0.9, 1.65), (1.4, 8.6, 2.35), 24, TALL, 0, 0.0)
    shoot("one", (-7.6, 1.6, 1.6), (2.4, 7.6, 1.5), 28, HALF, 0, 0.0)
    shoot("two", (5.4, -6.2, 1.5), (-1.4, 1.2, 3.6), 30, HALF, 0, 0.5)
    shoot("near", (-3.4, -10.5, 1.7), (1.0, 1, 3.3), 34, HALF, 0, 0.5)
    shoot("three", (9.6, -9.0, 1.6), (3.0, 1.2, 3.0), 34, HALF, 0, 0.55)


def boxes():
    """Shipping containers under a gantry, for a company that counts what moves."""
    sky("#5f7fb8", "#f3c9a6", 0.9, mid="#aeb6d6")
    box(-40, -30, -0.1, 40, 60, 0, mat("#8a8890", 0.85, c2="#97959c", scale=0.6, bump=0.2))
    cols = ["#4338ca", "#6d63e8", "#c9c6f2", "#e8a07a", "#2a2768", "#ece9f6", "#b8583c"]
    ms = [mat(c, 0.55, 0.1, c2=c, bump=0.04) for c in cols]

    def crate(x, y, z, m, L=6.0):
        # corrugated sides: a run of ribs
        n = 22
        pts = []
        for i in range(n):
            u = L * i / n
            s_ = L / n
            pts += [(u, 0), (u + s_ * 0.34, 0), (u + s_ * 0.5, 0.06), (u + s_ * 0.84, 0.06)]
        pts += [(L, 0)]
        bm = bmesh.new()
        lo = [bm.verts.new((x + u, y + d, z + 0.1)) for u, d in pts]
        hi = [bm.verts.new((x + u, y + d, z + 2.42)) for u, d in pts]
        for i in range(len(pts) - 1):
            bm.faces.new([lo[i], lo[i + 1], hi[i + 1], hi[i]])
        put(bm, m)
        box(x, y + 0.05, z + 0.06, x + L, y + 2.4, z + 2.45, m)
        box(x - 0.01, y - 0.03, z, x + L + 0.01, y + 2.43, z + 0.14, m, 0.01)
        box(x - 0.01, y - 0.03, z + 2.4, x + L + 0.01, y + 2.43, z + 2.54, m, 0.01)
        for a in (x - 0.03, x + L - 0.09):
            box(a, y - 0.05, z, a + 0.12, y + 0.07, z + 2.55, m, 0.01)
        for k in range(4):
            cyl((x - 0.03, y + 0.4 + k * 0.52, z + 0.2), (x - 0.03, y + 0.4 + k * 0.52, z + 2.35), 0.02, ms[5], seg=8)
    plan = [(-13, 0, 3), (-6.7, 0, 4), (-0.4, 0, 2), (5.9, 0, 3), (12.2, 0, 1), (-13, 6, 4), (-6.7, 6, 5), (-0.4, 6, 4), (5.9, 6, 5), (12.2, 6, 3)]
    for x, y, n in plan:
        for k in range(n):
            crate(x, y, k * 2.58, ms[random.randrange(7)])
    gan = mat("#e9e6f6", 0.45, 0.2)
    for x in (-15.5, 14.5):
        for y in (-3.4, 10.4):
            prism([(x - 0.35, 0), (x + 0.35, 0), (x + 0.25, 17), (x - 0.25, 17)], y - 0.3, y + 0.3, gan)
        box(x - 0.4, -3.8, 0.3, x + 0.4, 10.8, 1.0, gan)
    for y in (-3.4, 10.4):
        box(-17, y - 0.45, 17, 16, y + 0.45, 18.2, gan)
    box(1.4, -4, 18.2, 4.4, 11, 18.8, gan)
    for x in (0.2, 5.4):
        for y in (0.3, 2.1):
            cyl((x, y, 9.4), (x + (2.9 - x) * 0.3, y, 18.2), 0.03, mat("#2a2768", 0.4), seg=8)
    box(-0.3, 0.1, 8.9, 6.0, 2.3, 9.4, gan, 0.02)
    crate(-0.2, 0, 6.3, ms[3])
    sun(222, 19, 4.6, "#ffc79c", 0.6)
    shoot("wide", (-12, -21, 4.0), (0.6, 2, 6.4), 30, WIDE, 0, 0.05)
    shoot("tall", (9.5, -13, 1.7), (2.2, 2, 7.2), 30, TALL, 0, 0.05)
    shoot("one", (-3.2, -7.5, 2.4), (-6.2, 0, 4.4), 36, HALF, 0, 0.05)
    shoot("two", (-19, -8.5, 1.7), (-5.5, 1, 4.6), 32, HALF, 0, 0.05)
    shoot("three", (9.5, -12, 12.5), (0.6, 2, 5.2), 36, HALF, 0, 0.05)
    shoot("four", (-3.4, -8.5, 2.2), (2.8, 1.0, 9.6), 30, HALF, 0, 0.05)
    shoot("five", (-14.7, 4.25, 1.7), (4, 4.25, 3.9), 26, HALF, 0, 0.25)
    shoot("near", (6.5, -14, 3.0), (-0.5, 1, 5.4), 32, HALF, 0, 0.05)
    shoot("six", (-3, -13, 25), (0.8, 4.4, 2), 40, HALF, 0, 0.05)


def ferry():
    """A ferry landing: one long roof on two walls, a bench, and the water."""
    sky("#7f9cc4", "#f3cfae", 0.95, mid="#c3cbdd")
    m, nt, b = base("water")
    b.inputs["Base Color"].default_value = (*lin("#2c4656"), 1)
    b.inputs["Roughness"].default_value = 0.08
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 0.9
    n.inputs["Detail"].default_value = 5
    nt.links.new(coords(nt, (0.5, 1.6, 1)), n.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.5
    bp.inputs["Distance"].default_value = 0.12
    nt.links.new(n.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])
    box(-90, 1.6, -1.2, 90, 160, -0.9, m)
    conc = mat("#b8b1a6", 0.9, c2="#c4beb3", scale=1.5, bump=0.2, bscale=30)
    timber = wood("#a9764a", "#c69464", "x", 0.6)
    steel = mat("#2a2e33", 0.45, 0.7)
    for i in range(30):
        box(-9 + i * 0.6, -9, -0.12, -9 + i * 0.6 + 0.585, 1.5, 0, wood("#8d7a66", "#a59381", "y", 0.8, 5), 0.004)
    box(-9, 1.4, -1.3, 9, 1.6, 0.0, conc)
    box(-4.6, -1.9, 0, -4.2, 0.9, 2.7, conc, 0.01)
    box(3.0, -1.9, 0, 3.4, 0.9, 2.7, conc, 0.01)
    box(-6.6, -3.0, 2.7, 6.8, 1.4, 2.78, timber)
    box(-6.7, -3.1, 2.78, 6.9, 1.5, 2.92, mat("#3a3f45", 0.5, 0.6), 0.01)
    for i in range(23):
        box(-6.5 + i * 0.6, -2.95, 2.56, -6.44 + i * 0.6, 1.35, 2.7, timber)
    for i in range(5):
        box(-4.0, 0.12 + i * 0.1, 0.44, 2.9, 0.2 + i * 0.1, 0.49, timber, 0.004)
    for x in (-3.4, -0.6, 2.3):
        box(x, 0.14, 0, x + 0.12, 0.6, 0.44, steel)
    for i in range(4):
        area((-3.2 + i * 1.9, -0.4, 2.54), (-3.2 + i * 1.9, -0.4, 0), 0.9, 0.12, 22, "#ffcf98")
    for x in range(-9, 10, 3):
        cyl((x, 1.35, 0), (x, 1.35, 1.0), 0.025, steel)
    for z in (0.5, 1.0):
        cyl((-9, 1.35, z), (9, 1.35, z), 0.018, steel)
    # the far shore, and the boat coming
    for i in range(14):
        ball((-80 + i * 13, 120, -4), 11 + 4 * random.random(), mat("#6d7a86", 1), (1.9, 1, 0.7), 0.4)
    hull = mat("#f3f1ea", 0.5)
    prism([(-5.5, -0.9), (5.0, -0.9), (6.2, 0.7), (-6.0, 0.7)], 42, 46, hull, bevel=0.05).location = (3, 0, 0)
    box(-1.5, 42.6, 0.7, 6.0, 45.4, 2.5, hull, 0.05)
    box(-1.3, 42.55, 1.3, 5.8, 42.62, 2.0, mat("#2c4656", 0.2))
    box(2.6, 43, 2.5, 5.0, 45, 4.0, hull, 0.05)
    box(-3, 41.95, -0.5, 8, 42, -0.2, mat("#b8583c", 0.6))
    sun(150, 16, 3.6, "#ffc99a", 0.8)
    shoot("one", (-5.6, -7.6, 1.55), (0.4, 1.0, 1.55), 27, HALF, 0, 0.2)


def mill():
    """A thread mill turned to workrooms: brick, tall windows, a new timber door."""
    sky("#86a4cf", "#f1d6b6", 1.0, mid="#c7d1e2")
    brick = mat("#8f4a38", 0.95, c2="#a55c46", scale=14, bump=0.6, bscale=40, stretch=(1, 1, 3))
    stone = mat("#c9beac", 0.9, bump=0.2)
    frame = mat("#26302f", 0.45, 0.4)
    box(-30, -20, -0.1, 30, 8, 0, mat("#8b857c", 0.9, c2="#989188", scale=2, bump=0.4, bscale=40))
    W, H = 3.0, 3.6
    lit = [glow("#ffcb8a", 1.7), glow("#ffdcae", 1.1), mat("#3b4b58", 0.08, 0.2, coat=1)]
    for f in range(3):
        for c in range(8):
            x, z = -14 + c * W, f * H
            door = f == 0 and c == 5
            z0, z1 = (0.0 if door else 0.95), 3.05
            box(x, 0, z, x + 0.6, 0.5, z + H, brick)
            box(x + 2.4, 0, z, x + W, 0.5, z + H, brick)
            box(x + 0.6, 0, z + z1, x + 2.4, 0.5, z + H, brick)
            if not door:
                box(x + 0.6, 0, z, x + 2.4, 0.5, z + z0, brick)
                box(x + 0.5, -0.08, z + z0 - 0.12, x + 2.5, 0.3, z + z0, stone, 0.01)
            box(x + 0.5, -0.04, z + z1, x + 2.5, 0.1, z + z1 + 0.22, stone, 0.01)
            box(x + 0.6, 0.34, z + z0, x + 2.4, 0.36, z + z1, lit[random.choice((0, 1, 2, 2))])
            for k in range(5):
                box(x + 0.58 + k * 0.45, 0.24, z + z0, x + 0.62 + k * 0.45, 0.34, z + z1, frame)
            for k in range(6):
                zz = z + z0 + (z1 - z0) * k / 5
                box(x + 0.6, 0.24, zz - 0.02, x + 2.4, 0.34, zz + 0.02, frame)
        box(-14, -0.12, f * H + 3.45, 10, 0.1, f * H + 3.6, stone, 0.01)
    box(-14.2, -0.3, 3 * H, 10.2, 0.7, 3 * H + 0.4, stone, 0.03)
    box(-14, 0.5, 0, 10, 8, 3 * H, brick)
    # the new door and its canopy
    tim = wood("#b57c4a", "#cf9a66", "z", 0.5)
    box(1.55, -0.02, 0, 3.45, 0.2, 3.0, tim, 0.01)
    box(2.48, -0.05, 0, 2.52, 0.0, 2.9, frame)
    box(1.1, -1.7, 3.12, 3.9, 0, 3.24, frame, 0.01)
    lamp((2.5, -0.9, 2.9), 40, "#ffc07a", 0.1)
    lathe([(0.001, 0), (0.95, 0), (0.95, 5), (0.7, 12), (0.6, 19), (0.75, 19.4), (0.001, 19.4)], brick, (-9, 6, 0))
    trunk, leaf = mat("#4c4036", 0.95), mat("#6b7a42", 0.85, c2="#94994f", scale=2)
    for x, y, h in ((-8.5, -4.0, 6.0), (7.4, -3.4, 6.6)):
        cyl((x, y, 0), (x, y, h * 0.55), 0.1, trunk)
        crown((x, y, h * 0.7), h * 0.26, leaf, 7000, 0.1, 1.05, 22)
    for i in range(3):
        box(-3.4 + i * 1.9, -1.6, 0.42, -2.2 + i * 1.9, -1.15, 0.48, tim, 0.01)
        box(-3.3 + i * 1.9, -1.5, 0, -2.3 + i * 1.9, -1.25, 0.42, stone, 0.01)
    sun(212, 26, 4.4, "#ffd3a0", 0.6)
    shoot("one", (8.6, -13.5, 1.7), (-0.8, 0, 4.4), 30, HALF, 0, 0.1)


def school():
    """A single-storey school around a rain garden: a timber gallery, coloured doors, reeds."""
    sky("#7ea6d8", "#f3e2c6", 1.05, mid="#c6d5e8")
    pale = mat("#e9e4d8", 0.9, bump=0.1)
    tim = wood("#c08a56", "#d8a871", "z", 0.55)
    tx = wood("#c08a56", "#d8a871", "x", 0.55)
    box(-14, -12, -0.1, 14, 16, 0, mat("#a9a59b", 0.9, c2="#b5b1a7", scale=2, bump=0.2))
    # back wing and side wing under one eave
    box(-11, 6, 0, 11, 12, 3.2, pale)
    box(-11, -6, 0, -7, 6, 3.2, pale)
    box(-11.4, 3.9, 3.2, 11.4, 12.4, 3.42, mat("#5b6a6a", 0.5, 0.5), 0.02)
    box(-11.4, -6.4, 3.2, -4.9, 3.9, 3.42, mat("#5b6a6a", 0.5, 0.5), 0.02)
    for i in range(34):
        box(-6.6 + i * 0.52, 3.95, 3.02, -6.54 + i * 0.52, 6, 3.2, tx)
    for x in range(-5, 11, 2):
        box(x - 0.06, 4.1, 0, x + 0.06, 4.22, 3.05, tim)
    for y in (-5.6, -3.6, -1.6, 0.4, 2.4):
        box(-5.2, y - 0.06, 0, -5.08, y + 0.06, 3.2, tim)
    doors = ["#d07a3c", "#2f6d7a", "#d9ae3f", "#7a4d86", "#4d7d54"]
    glz = [glow("#ffe0b0", 1.3), mat("#6f8b99", 0.08, 0.2, coat=1)]
    for i in range(5):
        x = -6.0 + i * 3.4
        box(x, 5.94, 0, x + 0.95, 6.0, 2.3, mat(doors[i], 0.45), 0.01)
        box(x + 1.15, 5.95, 0.6, x + 3.0, 6.0, 2.5, glz[i % 2])
        for k in range(4):
            box(x + 1.13 + k * 0.6, 5.9, 0.6, x + 1.18 + k * 0.6, 5.98, 2.5, tim)
        box(x + 1.1, 5.88, 0.52, x + 3.05, 6.0, 0.6, tim)
    # the garden: a shallow basin, stones, reeds, one tree
    box(-3.6, -4.6, -0.06, 7.2, 2.6, 0.02, mat("#5c5a42", 0.95, c2="#6e6b4e", scale=4, bump=0.6))
    m, nt, b = base("pool")
    b.inputs["Base Color"].default_value = (*lin("#27404a"), 1)
    b.inputs["Roughness"].default_value = 0.04
    o = ball((2.0, -0.9, 0.0), 1, m, (3.3, 1.7, 0.035))
    rock = mat("#9a948a", 0.9, c2="#aca69b", bump=0.5)
    for i in range(46):
        a = random.random() * math.tau
        ball((2.0 + 3.5 * math.cos(a) + random.gauss(0, 0.15), -0.9 + 1.9 * math.sin(a) + random.gauss(0, 0.12), 0.04), 0.1 + random.random() * 0.17, rock, (1.2, 1, 0.65), 0.4, 3)
    reed = [mat(c, 0.8) for c in ("#7f8f4c", "#a39a54", "#647a42")]
    for g in range(3):
        bm = bmesh.new()
        for i in range(700):
            a = random.random() * math.tau
            q = 1.0 + random.random() * 0.36
            p = Vector((2.0 + 3.6 * q * math.cos(a), -0.9 + 2.0 * q * math.sin(a), 0))
            h, lean = 0.45 + random.random() * 0.75, Vector((random.gauss(0, 0.16), random.gauss(0, 0.16), 0))
            w = Vector((math.cos(a * 7), math.sin(a * 7), 0)) * 0.014
            v = [bm.verts.new(p - w), bm.verts.new(p + w), bm.verts.new(p + lean + Vector((0, 0, h)))]
            bm.faces.new(v)
        put(bm, reed[g])
    trunk, leaf = mat("#5a4b3e", 0.95), mat("#7d8f45", 0.85, c2="#b0a850", scale=2)
    cyl((5.4, 1.4, 0), (5.5, 1.4, 2.6), 0.09, trunk, 0.06)
    crown((5.5, 1.4, 3.5), 1.6, leaf, 7000, 0.085, 0.95, 22)
    sun(214, 30, 4.6, "#ffdcae", 0.6)
    shoot("one", (5.8, -9.6, 2.6), (0.3, 3.4, 1.0), 30, HALF, 0, 0.05)


def model():
    """Homes that were never built: the competition model, card and cork on a table."""
    sky("#cfd9e6", "#efe6da", 0.55)
    box(-4, -3, -0.9, 4, 3, 0, wood("#6f5038", "#8b684b", "x", 0.45, 2))
    box(-6, 3.4, -2, 6, 3.6, 4, mat("#48555c", 0.95))
    cork = mat("#b98d5e", 0.95, c2="#c79d6e", scale=40, bump=0.3, bscale=90)
    card_ = mat("#f3f0e8", 0.85)
    inner = mat("#e2dccf", 0.9)
    box(-1.5, -0.9, 0, 1.5, 0.95, 0.06, cork, 0.004)
    for r in range(2):
        for i in range(6):
            x, y = -1.32 + i * 0.439, -0.66 + r * 0.8
            h = 0.2 + 0.05 * ((i + r) % 2)
            t = 0.012
            box(x, y, 0.06, x + 0.44, y + t, 0.06 + h, card_)
            box(x, y + 0.5, 0.06, x + 0.44, y + 0.5 + t, 0.06 + h * 0.8, card_)
            box(x, y, 0.06, x + t, y + 0.51, 0.06 + h, card_)
            box(x + 0.43, y, 0.06, x + 0.44, y + 0.51, 0.06 + h, card_)
            # an L of rooms round a court
            box(x, y + 0.26, 0.06, x + 0.44, y + 0.26 + t, 0.06 + h, inner)
            box(x + 0.2, y + 0.26, 0.06, x + 0.2 + t, y + 0.5, 0.06 + h, inner)
            if (i + r) % 3:
                prism([(x - 0.01, 0.06 + h), (x + 0.45, 0.06 + h), (x + 0.45, 0.12 + h), (x - 0.01, 0.075 + h)], y - 0.01, y + 0.27, card_)
            if (i * 2 + r) % 2 == 0:
                cyl((x + 0.32, y + 0.39, 0.06), (x + 0.32, y + 0.39, 0.3), 0.004, cork, seg=8)
                crown((x + 0.32, y + 0.39, 0.35), 0.085, mat("#8f9c72", 0.95, c2="#a6b088", scale=20), 420, 0.012, 0.95, 9)
    # a scale figure or two, a knife's worth of offcuts, a pencil
    for x, y in ((-0.4, 0.05), (0.62, 0.02)):
        box(x, y, 0.06, x + 0.012, y + 0.004, 0.115, mat("#b8583c", 0.8))
    cyl((1.75, -0.95, 0.012), (2.4, -0.55, 0.012), 0.012, mat("#d9a53c", 0.4), seg=6)
    for i in range(3):
        o = box(-0.4, -0.28, 0, 0.4, 0.28, 0.003, mat("#fbf9f3", 0.8), 0.001)
        o.location, o.rotation_euler = (-2.1 + 0.05 * i, -0.5 + i * 0.03, 0.001 + i * 0.004), (0, 0, 0.3 - i * 0.12)
    for y in (-2.4, -1.2, 0.0, 1.2):
        box(-4.6, y, 0, -4.5, y + 0.1, 4, cork)
    sun(196, 27, 4.8, "#ffdcb0", 0.7)
    area((1.5, -3, 2.6), (0, 0, 0), 2, 2, 60, "#e4ecff")
    shoot("one", (1.9, -2.3, 1.45), (0.0, 0.02, 0.1), 42, HALF, 6, 0.1)


SCENES = {f.__name__: f for f in (tools, adobe, suite, office, dental, house, rehab, roof, linen, card, library, boxes, plaza, shower, ferry, mill, school, model)}
SCENES.update({k: house for k in HOMES})
SCENES[NAME]()
