"""The kit behind the example shoots on /services/social-media (decisions/flagship/social): materials, shapes, light,
and a shoot that takes three exposures of each setup in Blender (Cycles). No people, no real brands, nothing traced.

Besides the picture, every exposure writes down where things ended up in the frame: the box the subject fills and the
boxes that must never be published (a house number, a name on a screen). The page crops with those numbers, so a cut
that would hide the subject under an app's buttons, or show a client's name, is refused for a real reason.
"""
import json
import math
import os
import random
import sys

import bpy
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector, noise

NAME, OUT = sys.argv[1], sys.argv[2]
SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 64
WIDTH = int(sys.argv[4]) if len(sys.argv) > 4 else 1200
ONLY = sys.argv[5:]
FONTS = os.environ.get("SHOOT_FONTS", "")
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = SPP
S.cycles.use_adaptive_sampling = True
S.cycles.adaptive_threshold = 0.03
S.cycles.use_denoising = True
S.cycles.max_bounces = 7
S.cycles.sample_clamp_indirect = 6
S.render.use_persistent_data = True
S.render.threads_mode = "FIXED"
S.render.threads = int(os.environ.get("SHOOT_THREADS", "3"))
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.render.image_settings.file_format = "PNG"

# What is being built belongs to the open set; a setup lights up the sets it needs and leaves the rest dark.
_OPEN = [""]


class set_(object):
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        _OPEN.append(self.name)
        return self

    def __exit__(self, *a):
        _OPEN.pop()


def link(o):
    o["set"] = _OPEN[-1]
    S.collection.objects.link(o)
    return o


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
    link(o)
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
    link(q)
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
    link(ob)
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
    link(o)
    return o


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
    link(o)
    return o


def lamp(p, k, c="#ffc27a", r=0.05):
    d = bpy.data.lights.new("p", "POINT")
    d.energy = k
    d.color = lin(c)
    d.shadow_soft_size = r
    o = bpy.data.objects.new("p", d)
    o.location = p
    link(o)
    return o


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
    return w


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


def text(s, size, m, loc, rot=(0, 0, 0), font="", depth=0.0005, align="LEFT"):
    """Lettering on a thing in the picture: a label, a tag, a line of handwriting."""
    c = bpy.data.curves.new("t", "FONT")
    c.body = s
    c.size = size
    c.extrude = depth
    c.align_x = align
    if font:
        c.font = bpy.data.fonts.load(os.path.join(FONTS, font + ".ttf"))
    o = bpy.data.objects.new("t", c)
    c.materials.append(m)
    o.location = loc
    o.rotation_euler = rot
    return link(o)


def tube(pts, r, m, res=4, cyclic=False):
    """A cord, a strap's edge, a bent wire: a smooth line through the points."""
    c = bpy.data.curves.new("tube", "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = r
    c.bevel_resolution = 4
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(pts) - 1)
    for b, p in zip(s.bezier_points, pts):
        b.co = p
        b.handle_left_type = b.handle_right_type = "AUTO"
    s.resolution_u = 8 + res
    s.use_cyclic_u = cyclic
    c.materials.append(m)
    return link(bpy.data.objects.new("tube", c))


def ribbon(pts, w, m, thick=0.004, up=None):
    """A flat strap through the points; `up` gives the direction of its width at each point (default z)."""
    P = [Vector(p) for p in pts]
    # resample with Catmull-Rom
    Q, W = [], []
    n = len(P)
    ups = [Vector(u).normalized() for u in (up or [(0, 0, 1)] * n)]
    for i in range(n - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(n - 1, i + 2)]
        for k in range(12):
            t = k / 12
            Q.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            W.append((ups[i] * (1 - t) + ups[i + 1] * t).normalized())
    Q.append(P[-1])
    W.append(ups[-1])
    bm = bmesh.new()
    prev = None
    for q, u in zip(Q, W):
        r = [bm.verts.new(q + u * w * k) for k in (-0.5, -0.17, 0.17, 0.5)]
        if prev:
            for j in range(3):
                bm.faces.new([prev[j], prev[j + 1], r[j + 1], r[j]])
        prev = r
    o = put(bm, m, True)
    t = o.modifiers.new("t", "SOLIDIFY")
    t.thickness = thick
    t.offset = 0
    b = o.modifiers.new("b", "BEVEL")
    b.width = thick * 0.3
    b.segments = 2
    return o


def place(objs, loc=(0, 0, 0), rot=0.0, tilt=(0, 0)):
    """Moves a handful of parts as one thing."""
    e = bpy.data.objects.new("e", None)
    link(e)
    for o in objs:
        if o.parent is None:
            o.parent = e
    e.location = loc
    e.rotation_euler = (tilt[0], tilt[1], rot)
    return objs


# ---------- the shoot ----------
_SETUPS = []


def T(loc, to, lens=50, f=0.0, exp=0.0, add=(), drop=(), roll=0.0):
    """One exposure: where the camera stands, what it looks at, and what is in or out of the set for this one."""
    return dict(loc=loc, to=to, lens=lens, f=f, exp=exp, add=add, drop=drop, roll=roll)


def setup(name, sets, takes, keep=(), out=None, world=None):
    _SETUPS.append((name, tuple(sets), takes, list(keep), out or {}, world))


def _rect(objs, cam):
    dg = bpy.context.evaluated_depsgraph_get()
    x0, y0, x1, y1 = 9.0, 9.0, -9.0, -9.0
    for o in objs:
        if isinstance(o, tuple):
            pts = [Vector(o)]
        else:
            if o.hide_render:
                continue
            e = o.evaluated_get(dg)
            me = e.to_mesh()
            pts = [e.matrix_world @ v.co for v in me.vertices]
            e.to_mesh_clear()
        for p in pts:
            v = world_to_camera_view(S, cam, p)
            if v.z <= 0:
                continue
            x0, x1 = min(x0, v.x), max(x1, v.x)
            y0, y1 = min(y0, 1 - v.y), max(y1, 1 - v.y)
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(1, x1), min(1, y1)
    if x1 <= x0 or y1 <= y0:
        return None
    return [round(v, 4) for v in (x0, y0, x1, y1)]


def _legible(objs, cam):
    """The box around the ones large enough in this exposure to be read. A card at the far end of a table is a white dot."""
    rs = [r for o in objs if (r := _rect([o], cam)) and (r[2] - r[0]) * (r[3] - r[1]) > 0.0012]
    return [min(r[0] for r in rs), min(r[1] for r in rs), max(r[2] for r in rs), max(r[3] for r in rs)] if rs else None


def run():
    path = os.path.join(OUT, NAME + ".json")
    book = json.load(open(path)) if os.path.exists(path) else {}
    for name, sets, takes, keep, out, world in _SETUPS:
        for i, t in enumerate(takes):
            key = name + "-" + "abc"[i]
            if ONLY and name not in ONLY and key not in ONLY:
                continue
            on = (set(sets) | {""} | set(t["add"])) - set(t["drop"])
            for o in S.objects:
                o.hide_render = o.get("set", "") not in on
                o.hide_viewport = o.hide_render
            if world:
                S.world = world
            c = bpy.data.cameras.new(key)
            c.lens = t["lens"]
            c.clip_start = 0.01
            c.clip_end = 400
            o = bpy.data.objects.new(key, c)
            o.location = t["loc"]
            o.rotation_mode = "QUATERNION"
            q = (Vector(t["loc"]) - Vector(t["to"])).to_track_quat("Z", "Y")
            if t["roll"]:
                from mathutils import Quaternion
                q = q @ Quaternion((0, 0, 1), t["roll"])
            o.rotation_quaternion = q
            if t["f"]:
                c.dof.use_dof = True
                c.dof.focus_distance = (Vector(t["loc"]) - Vector(t["to"])).length
                c.dof.aperture_fstop = t["f"]
            S.collection.objects.link(o)
            S.camera = o
            S.view_settings.exposure = t["exp"]
            S.render.resolution_x, S.render.resolution_y = WIDTH, round(WIDTH * 2 / 3)
            bpy.context.view_layer.update()
            book[key] = {"keep": _rect(keep, o) if keep else None, "out": {k: r for k, v in out.items() if (r := _legible(v, o))}}
            S.render.filepath = os.path.join(OUT, f"{NAME}-{key}.png")
            bpy.ops.render.render(write_still=True)
            json.dump(book, open(path, "w"), indent=1)
