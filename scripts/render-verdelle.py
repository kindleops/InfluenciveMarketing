"""Render the Verdelle plant photographs used on /services/social-media.

Every plant, pot, wall and table is modelled here in code and lit like a
shop photo: low winter sun through a window, falling across a painted wall.
Run with Blender's Python module (pip install bpy):

    python scripts/render-verdelle.py public/images/growth-b/verdelle [size] [name ...]

Writes <kind>-<wall>.webp for each shot listed in SHOTS.
"""

import math
import os
import random
import sys

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/images/growth-b/verdelle"
SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 560
ONLY = set(sys.argv[3:])

SHOTS = [
    ("monstera", "sage"),
    ("monstera", "ink"),
    ("fiddle", "sand"),
    ("snake", "blush"),
    ("repot", "clay"),
    ("pothos", "mist"),
    ("shelf", "mist"),
    ("fern", "ink"),
    ("fern", "sage"),
    ("pilea", "sand"),
    ("cactus", "blush"),
    ("cactus", "sand"),
]

WALLS = {
    "sage": "#bcc8b0",
    "blush": "#e3c6b7",
    "sand": "#e2d4b8",
    "mist": "#c4d0d0",
    "clay": "#d2ae93",
    "ink": "#34433b",
}
# What each wall stands on: (kind, color a, color b).
SURFACES = {
    "sage": ("wood", "#b48f63", "#8f6a43"),
    "blush": ("stone", "#ece7e0", "#d5cdc2"),
    "sand": ("wood", "#6c4a30", "#4f3420"),
    "mist": ("stone", "#c3c1bb", "#a9a69f"),
    "clay": ("wood", "#d0b285", "#b39364"),
    "ink": ("wood", "#4a3a2e", "#33271e"),
}


def lin(h):
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


# ---- materials ---------------------------------------------------------------


def node_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    return m, nt, bsdf


def mat_plain(name, color, rough=0.6, bump=0.0, bump_scale=80.0, vary=0.0, sss=0.0):
    m, nt, b = node_mat(name)
    b.inputs["Roughness"].default_value = rough
    if vary:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 6.0
        n.inputs["Detail"].default_value = 6.0
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        c = lin(color)
        ramp.color_ramp.elements[0].color = tuple(max(0, x * (1 - vary)) for x in c[:3]) + (1,)
        ramp.color_ramp.elements[1].color = tuple(min(1, x * (1 + vary)) for x in c[:3]) + (1,)
        nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = lin(color)
    if bump:
        n2 = nt.nodes.new("ShaderNodeTexNoise")
        n2.inputs["Scale"].default_value = bump_scale
        n2.inputs["Detail"].default_value = 8.0
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        nt.links.new(n2.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
    return m


def mat_wood(a, b_):
    m, nt, b = node_mat("wood")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.0, 14.0, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    w = nt.nodes.new("ShaderNodeTexWave")
    w.wave_type = "BANDS"
    w.bands_direction = "Y"
    w.inputs["Scale"].default_value = 2.2
    w.inputs["Distortion"].default_value = 9.0
    w.inputs["Detail"].default_value = 3.0
    nt.links.new(mp.outputs["Vector"], w.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = lin(b_)
    ramp.color_ramp.elements[1].color = lin(a)
    ramp.color_ramp.elements[1].position = 0.7
    nt.links.new(w.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.42
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.08
    nt.links.new(w.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def mat_leaf(color, edge=None, bands=None, vein=True, rough=0.38, slits=False):
    """A leaf: color across the blade, an optional margin, optional cross bands,
    a lighter midrib, and light coming through it from behind."""
    m, nt, b = node_mat("leaf")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["UV"], sep.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 9.0
    n.inputs["Detail"].default_value = 4.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    c = lin(color)
    ramp.color_ramp.elements[0].color = tuple(x * 0.78 for x in c[:3]) + (1,)
    ramp.color_ramp.elements[1].color = tuple(min(1, x * 1.18) for x in c[:3]) + (1,)
    nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
    col = ramp.outputs["Color"]
    if bands:
        w = nt.nodes.new("ShaderNodeTexWave")
        w.wave_type = "BANDS"
        w.bands_direction = "Y"
        w.inputs["Scale"].default_value = 7.0
        w.inputs["Distortion"].default_value = 5.0
        nt.links.new(tc.outputs["UV"], w.inputs["Vector"])
        r2 = nt.nodes.new("ShaderNodeValToRGB")
        r2.color_ramp.elements[0].position = 0.45
        r2.color_ramp.elements[1].position = 0.6
        nt.links.new(w.outputs["Fac"], r2.inputs["Fac"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        nt.links.new(r2.outputs["Color"], mix.inputs["Factor"])
        nt.links.new(col, mix.inputs[6])
        mix.inputs[7].default_value = lin(bands)
        col = mix.outputs[2]
    # |u| across the blade: 0 at the midrib, 1 at the margin.
    absu = nt.nodes.new("ShaderNodeMath")
    absu.operation = "ABSOLUTE"
    sub = nt.nodes.new("ShaderNodeMath")
    sub.operation = "SUBTRACT"
    sub.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs["X"], sub.inputs[0])
    nt.links.new(sub.outputs[0], absu.inputs[0])
    if edge:
        r3 = nt.nodes.new("ShaderNodeMapRange")
        r3.inputs["From Min"].default_value = 0.40
        r3.inputs["From Max"].default_value = 0.44
        nt.links.new(absu.outputs[0], r3.inputs["Value"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        nt.links.new(r3.outputs[0], mix.inputs["Factor"])
        nt.links.new(col, mix.inputs[6])
        mix.inputs[7].default_value = lin(edge)
        col = mix.outputs[2]
    if vein:
        r4 = nt.nodes.new("ShaderNodeMapRange")
        r4.inputs["From Min"].default_value = 0.012
        r4.inputs["From Max"].default_value = 0.0
        r4.inputs["To Max"].default_value = 0.35
        nt.links.new(absu.outputs[0], r4.inputs["Value"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        nt.links.new(r4.outputs[0], mix.inputs["Factor"])
        nt.links.new(col, mix.inputs[6])
        mix.inputs[7].default_value = (0.55, 0.62, 0.36, 1)
        col = mix.outputs[2]
    nt.links.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = 0.08
    b.inputs["Sheen Weight"].default_value = 0.15
    # Light through the blade, mixed in thinly.
    out = nt.nodes["Material Output"]
    tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
    tr.inputs["Color"].default_value = tuple(min(1, x * 1.4) for x in c[:3]) + (1,)
    mx = nt.nodes.new("ShaderNodeMixShader")
    mx.inputs["Fac"].default_value = 0.14
    nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    surface = mx.outputs[0]
    if slits:
        # Monstera slits, cut in from the margin and swept toward the tip,
        # drawn as a soft-edged cut-out so their edges stay clean.
        def math_node(op, a, b=None):
            n_ = nt.nodes.new("ShaderNodeMath")
            n_.operation = op
            for k, x in enumerate((a, b)):
                if x is None:
                    continue
                if isinstance(x, (int, float)):
                    n_.inputs[k].default_value = x
                else:
                    nt.links.new(x, n_.inputs[k])
            return n_.outputs[0]

        def ramp_node(x, lo, hi):
            r_ = nt.nodes.new("ShaderNodeMapRange")
            r_.inputs["From Min"].default_value = lo
            r_.inputs["From Max"].default_value = hi
            nt.links.new(x, r_.inputs["Value"])
            return r_.outputs[0]

        au = math_node("MULTIPLY", absu.outputs[0], 2.0)
        band = math_node("FRACT", math_node("ADD", math_node("MULTIPLY", sep.outputs["Y"], 7.0), math_node("MULTIPLY", au, 1.1)))
        across = ramp_node(math_node("ABSOLUTE", math_node("SUBTRACT", band, 0.1)), 0.1, 0.075)
        out_of_rib = ramp_node(au, 0.4, 0.47)
        along = math_node("MULTIPLY", ramp_node(sep.outputs["Y"], 0.06, 0.1), ramp_node(sep.outputs["Y"], 0.95, 0.9))
        cut = math_node("MULTIPLY", math_node("MULTIPLY", across, out_of_rib), along)
        hole = nt.nodes.new("ShaderNodeBsdfTransparent")
        mx2 = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(cut, mx2.inputs["Fac"])
        nt.links.new(surface, mx2.inputs[1])
        nt.links.new(hole.outputs[0], mx2.inputs[2])
        surface = mx2.outputs[0]
    nt.links.new(surface, out.inputs["Surface"])
    return m


# ---- geometry ----------------------------------------------------------------


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def mesh_obj(name, bm, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    if mat:
        o.data.materials.append(mat)
    return link(o)


def leaf(width_fn, length, mat, *, fold=0.25, curl=0.15, droop=0.0, hole=None, nu=14, nv=28, thick=0.0012):
    """A blade on a (u, v) grid: u across (-1..1), v along (0..1).
    width_fn(v) is the half-width as a fraction of length."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new()
    grid = []
    for j in range(nv + 1):
        v = j / nv
        w = width_fn(v) * length
        row = []
        for i in range(nu + 1):
            u = -1 + 2 * i / nu
            x = u * w
            y = v * length
            z = fold * abs(x) - curl * (v**2) * length - droop * (v**3) * length + 0.04 * length * (1 - u * u) * math.sin(v * math.pi)
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(nv):
        for i in range(nu):
            u = -1 + 2 * (i + 0.5) / nu
            v = (j + 0.5) / nv
            if hole and hole(u, v):
                continue
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            for loop in f.loops:
                p = loop.vert.co
                ww = max(width_fn(min(1.0, max(0.0, p.y / length))) * length, 1e-6)
                loop[uv_layer].uv = (0.5 + 0.5 * p.x / ww, p.y / length)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context="VERTS")
    o = mesh_obj("leaf", bm, mat)
    if thick:
        s = o.modifiers.new("t", "SOLIDIFY")
        s.thickness = thick
        s.offset = 0
    return o


def place(o, at, yaw=0.0, pitch=0.0, roll=0.0):
    """Leaf base at `at`; the blade points along +Y, turned by yaw (about Z),
    raised by pitch (about X)."""
    o.matrix_world = Matrix.Translation(at) @ Euler((0, 0, yaw)).to_matrix().to_4x4() @ Euler((pitch, 0, 0)).to_matrix().to_4x4() @ Euler((0, roll, 0)).to_matrix().to_4x4()
    return o


def tube(points, radius, mat, taper=0.5):
    cu = bpy.data.curves.new("stem", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for i, p in enumerate(points):
        bp = sp.bezier_points[i]
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
        bp.radius = 1 - taper * i / max(1, len(points) - 1)
    o = bpy.data.objects.new("stem", cu)
    o.data.materials.append(mat)
    return link(o)


def lathe(profile, mat, segs=64, at=(0, 0, 0), name="lathe"):
    """Revolve [(r, z), ...] about Z."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        ring = []
        for k in range(segs):
            a = 2 * math.pi * k / segs
            ring.append(bm.verts.new((at[0] + r * math.cos(a), at[1] + r * math.sin(a), at[2] + z)))
        rings.append(ring)
    for j in range(len(rings) - 1):
        for k in range(segs):
            bm.faces.new((rings[j][k], rings[j][(k + 1) % segs], rings[j + 1][(k + 1) % segs], rings[j + 1][k]))
    return mesh_obj(name, bm, mat)


def pot(at, h, r_top, r_bot, mat, soil=True, rim=0.012):
    x, y, z = at
    prof = [
        (0.0, 0.0),
        (r_bot * 0.96, 0.0),
        (r_bot, 0.006),
        (r_top, h - rim * 1.6),
        (r_top + 0.006, h - rim * 1.5),
        (r_top + 0.007, h - 0.002),
        (r_top + 0.004, h),
        (r_top - 0.006, h),
        (r_top - 0.008, h - 0.01),
        (r_top * 0.92 - 0.006, h - 0.03),
    ]
    o = lathe(prof, mat, at=at, name="pot")
    s = o.modifiers.new("sub", "SUBSURF")
    s.levels = 1
    s.render_levels = 2
    if soil:
        dirt = mat_plain("soil", "#3b2a1e", rough=0.95, bump=0.6, bump_scale=140, vary=0.3)
        lathe([(0, h - 0.022), (r_top * 0.92 - 0.004, h - 0.026)], dirt, at=at, name="soil")
    return o


def pot_terracotta():
    return mat_plain("terracotta", "#b9673a", rough=0.85, bump=0.15, bump_scale=60, vary=0.12)


def pot_cream():
    return mat_plain("cream", "#ece5da", rough=0.22, bump=0.02, bump_scale=30)


def pot_dark():
    return mat_plain("stoneware", "#2c3230", rough=0.55, bump=0.12, bump_scale=90, vary=0.15)


def pot_sand():
    return mat_plain("sand", "#d6c7b0", rough=0.7, bump=0.1, bump_scale=70, vary=0.06)


# ---- plants ------------------------------------------------------------------


def heart(v):
    return 0.62 * (max(0.0, math.sin(math.pi * min(1, v * 1.03))) ** 0.8) * (1 - 0.25 * v) + 0.08 * max(0, 0.18 - v) / 0.18


def monstera(rng, base):
    green = mat_leaf("#2f5d37", slits=True)
    stem = mat_plain("petiole", "#4f7a45", rough=0.45)

    # A leaf turned toward the wall shows its face to the camera; one turned
    # to the side shows it at an angle.
    specs = [
        (-1.45, 0.5, 0.2, 0.3),
        (-0.8, 0.8, 0.3, 0.34),
        (0.0, 1.0, 0.36, 0.36),
        (0.75, 0.85, 0.28, 0.35),
        (1.4, 0.55, 0.2, 0.31),
        (-0.35, 0.65, 0.16, 0.29),
        (0.4, 0.45, 0.14, 0.27),
        (2.4, 0.4, 0.18, 0.28),
    ]
    for yaw, pitch, sl, ll in specs:
        yaw += rng.uniform(-0.1, 0.1)
        d = Vector((-math.sin(yaw), math.cos(yaw), 0))
        tip = base + d * (sl * 0.3) + Vector((0, 0, sl))
        mid = base + d * (sl * 0.08) + Vector((0, 0, sl * 0.6))
        tube([base, mid, tip], 0.0045, stem, taper=0.4)
        lf = leaf(heart, ll, green, fold=0.1, curl=0.25, droop=0.45, nu=26, nv=40)
        place(lf, tip, yaw=yaw, pitch=pitch, roll=rng.uniform(-0.2, 0.2))


def fiddle(rng, base):
    green = mat_leaf("#264d2c", rough=0.25)
    bark = mat_plain("trunk", "#6b5a44", rough=0.8, bump=0.3, bump_scale=120)
    top = base + Vector((0.01, 0, 0.62))
    tube([base, base + Vector((-0.01, 0, 0.3)), top], 0.012, bark, taper=0.5)

    def violin(v):
        return 0.36 * (max(0.0, math.sin(math.pi * v)) ** 0.6) * (0.55 + 0.55 * v) * (1 - 0.18 * math.sin(math.pi * 2.2 * v) ** 2)

    n = 16
    for i in range(n):
        t = i / (n - 1)
        h = 0.26 + 0.38 * t
        at = base + Vector((0.01 * t, 0, h))
        yaw = i * 2.4 + rng.uniform(-0.2, 0.2)
        ll = 0.2 + 0.05 * math.sin(math.pi * t) - 0.06 * max(0, t - 0.85) * 4
        lf = leaf(violin, ll, green, fold=0.18, curl=0.18, droop=0.12, thick=0.0016)
        place(lf, at, yaw=yaw, pitch=0.55 + 0.5 * t + rng.uniform(-0.15, 0.15), roll=rng.uniform(-0.3, 0.3))


def snake(rng, base):
    green = mat_leaf("#2b4a30", edge="#c9b95a", bands="#5c7d4e", vein=False, rough=0.3)
    specs = [(0.0, 0.52), (1.2, 0.45), (2.4, 0.40), (3.5, 0.48), (4.6, 0.36), (5.5, 0.42), (0.6, 0.30), (3.0, 0.28)]
    for yaw, ll in specs:
        off = Vector((math.cos(yaw), math.sin(yaw), 0)) * 0.025
        lf = leaf(lambda v: 0.085 * (1 - v**4) ** 0.5 * (0.7 + 0.3 * math.sin(math.pi * v)), ll, green, fold=0.6, curl=-0.02, nu=8, nv=24, thick=0.002)
        place(lf, base + off + Vector((0, 0, -0.01)), yaw=yaw + math.pi / 2 + rng.uniform(-0.3, 0.3), pitch=math.pi / 2 - 0.1 - rng.uniform(0, 0.12), roll=rng.uniform(-0.4, 0.4))


def pilea(rng, base, scale=1.0):
    green = mat_leaf("#4f8a3c", rough=0.3)
    stem = mat_plain("petiole", "#7d9b5b", rough=0.5)
    trunk_top = base + Vector((0, 0, 0.1 * scale))
    tube([base, trunk_top], 0.006 * scale, stem, taper=0.2)
    rnd = lambda v: 0.5 * math.sqrt(max(0.0, v * (1 - v))) * 2
    n = 15
    for i in range(n):
        t = i / (n - 1)
        yaw = i * 2.4
        el = (0.25 + 0.95 * t) if i % 3 else 1.3
        d = Vector((-math.sin(yaw), math.cos(yaw), 0))
        L = (0.11 + 0.04 * rng.random()) * scale
        at = trunk_top + Vector((0, 0, -0.04 * t * scale))
        tip = at + d * L * math.cos(el * 0.6) + Vector((0, 0, L * math.sin(el * 0.6) * 0.9))
        tube([at, at + (tip - at) * 0.5 + Vector((0, 0, 0.02 * scale)), tip], 0.0016 * scale, stem, taper=0.2)
        lf = leaf(rnd, (0.07 + 0.02 * rng.random()) * scale, green, fold=-0.05, curl=-0.1, nu=12, nv=14)
        place(lf, tip - d * 0.03 * scale, yaw=yaw, pitch=0.25 + rng.uniform(0, 0.4), roll=rng.uniform(-0.3, 0.3))


def fern(rng, base):
    green = mat_leaf("#4a7f3a", vein=False, rough=0.5)
    pinna = lambda v: 0.22 * max(0.0, math.sin(math.pi * v)) ** 0.7
    stem = mat_plain("rachis", "#5d7d3e", rough=0.5)
    n = 15
    for i in range(n):
        yaw = i * 2.4 + rng.uniform(-0.2, 0.2)
        d = Vector((-math.sin(yaw), math.cos(yaw), 0))
        side = Vector((math.cos(yaw), math.sin(yaw), 0))
        L = rng.uniform(0.3, 0.42)
        rise = rng.uniform(0.5, 1.1)
        pts = []
        for k in range(7):
            s = k / 6
            pts.append(base + d * L * s + Vector((0, 0, L * (rise * s - (0.9 + 0.4 * rise) * s * s) * 0.9)))
        tube(pts, 0.002, stem, taper=0.6)
        m = 16
        for k in range(1, m):
            s = k / m
            seg = s * 6
            a = pts[int(seg)]
            b = pts[min(6, int(seg) + 1)]
            p = a.lerp(b, seg - int(seg))
            tangent = (b - a).normalized()
            pl = 0.075 * (1 - s) ** 0.6 * (0.4 + 0.6 * min(1, s * 4))
            for sgn in (-1, 1):
                lf = leaf(pinna, pl, green, fold=0.1, curl=0.2, nu=4, nv=8, thick=0)
                dirv = (side * sgn + tangent * 0.55).normalized()
                yaw2 = math.atan2(-dirv.x, dirv.y)
                pitch2 = math.asin(max(-1, min(1, tangent.z))) * 0.6 + 0.1
                place(lf, p, yaw=yaw2, pitch=pitch2, roll=sgn * 0.2)


def pothos(rng, base, mat_pot):
    green = mat_leaf("#3e6e35", bands="#b9b45e", vein=True, rough=0.28)
    vine = mat_plain("vine", "#6c8c4a", rough=0.5)
    hl = lambda v: 0.42 * max(0.0, math.sin(math.pi * min(1, v * 1.02))) ** 0.75 * (1 - 0.35 * v) + 0.05 * max(0, 0.2 - v) / 0.2
    # A crown of leaves over the pot, then vines out over the edge and down.
    for i in range(9):
        yaw = i * 2.4
        d = Vector((-math.sin(yaw), math.cos(yaw), 0))
        lf = leaf(hl, rng.uniform(0.075, 0.095), green, fold=0.15, curl=0.2, thick=0.001)
        place(lf, base + d * 0.03 + Vector((0, 0, 0.02)), yaw=yaw, pitch=rng.uniform(0.3, 0.9), roll=rng.uniform(-0.3, 0.3))
    for yaw, L in ((-0.5, 0.55), (0.3, 0.5), (1.0, 0.45), (-1.2, 0.4), (2.8, 0.38)):
        d = Vector((math.sin(yaw), -math.cos(yaw), 0))
        pts = []
        for k in range(9):
            s = k / 8
            out = min(1, s * 2.2) * 0.13
            down = max(0, s - 0.35) * L * 1.5
            pts.append(base + d * (0.06 + out + 0.02 * s) + Vector((0.02 * math.sin(s * 7 + yaw), 0, 0.02 - down)))
        tube(pts, 0.0018, vine, taper=0.3)
        for k in range(2, 17):
            s = k / 16
            seg = s * 8
            a = pts[int(seg)]
            b = pts[min(8, int(seg) + 1)]
            p = a.lerp(b, seg - int(seg))
            lf = leaf(hl, 0.05 + 0.025 * (1 - s), green, fold=0.15, curl=0.15, nu=10, nv=14, thick=0.0008)
            place(lf, p, yaw=yaw + math.pi + (1 if k % 2 else -1) * rng.uniform(0.6, 1.4), pitch=rng.uniform(-0.6, 0.2), roll=rng.uniform(-0.5, 0.5))


def cactus_body(at, h, r, ribs, mat, bend=0.0):
    bm = bmesh.new()
    segs = ribs * 6
    rings = []
    nz = 36
    for j in range(nz + 1):
        t = j / nz
        z = h * t
        rr = r * max(0.0, 1 - (max(0, t - 0.82) / 0.18) ** 2) ** 0.5 if t > 0.82 else r
        rr = max(rr, 0.0005)
        ring = []
        for k in range(segs):
            a = 2 * math.pi * k / segs
            rib = 1 + 0.09 * math.cos(ribs * a)
            ring.append(bm.verts.new((at[0] + rr * rib * math.cos(a) + bend * t * t, at[1] + rr * rib * math.sin(a), at[2] + z)))
        rings.append(ring)
    for j in range(nz):
        for k in range(segs):
            bm.faces.new((rings[j][k], rings[j][(k + 1) % segs], rings[j + 1][(k + 1) % segs], rings[j + 1][k]))
    top = bm.verts.new((at[0] + bend, at[1], at[2] + h + 0.001))
    for k in range(segs):
        bm.faces.new((rings[-1][k], rings[-1][(k + 1) % segs], top))
    return mesh_obj("cactus", bm, mat)


def mat_cactus():
    m, nt, b = node_mat("cactus")
    b.inputs["Base Color"].default_value = lin("#3f6d46")
    b.inputs["Roughness"].default_value = 0.5
    vo = nt.nodes.new("ShaderNodeTexVoronoi")
    vo.inputs["Scale"].default_value = 160.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.85, 0.82, 0.72, 1)
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[1].color = lin("#3f6d46")
    ramp.color_ramp.elements[1].position = 0.12
    nt.links.new(vo.outputs["Distance"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m


def cactus(rng, base):
    m = mat_cactus()
    cactus_body(base + Vector((0, 0, -0.03)), 0.42, 0.045, 9, m)
    cactus_body(base + Vector((0.05, 0.01, 0.12)), 0.16, 0.026, 8, m, bend=-0.012)
    cactus_body(base + Vector((-0.045, -0.01, 0.07)), 0.12, 0.024, 8, m, bend=0.01)
    # the arms' joints
    for x, z in ((0.035, 0.13), (-0.03, 0.08)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.024, location=base + Vector((x, 0.005, z)))
        bpy.context.object.data.materials.append(m)
        bpy.ops.object.shade_smooth()


# ---- the set -----------------------------------------------------------------


def stage(wall_name, shelf=False):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = int(os.environ.get("SAMPLES", "96"))
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except TypeError:
        pass
    sc.cycles.max_bounces = 6
    sc.render.resolution_x = SIZE
    sc.render.resolution_y = SIZE
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = "AgX - Base Contrast"
    except TypeError:
        pass

    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = lin("#d9dde3")
    bg.inputs["Strength"].default_value = 0.55
    sc.world = world

    # The wall, and the table in front of it.
    wall = mat_plain("wall", WALLS[wall_name], rough=0.92, bump=0.06, bump_scale=40, vary=0.03)
    bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0.6, 1.0), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(wall)
    kind, a, b = SURFACES[wall_name]
    top = mat_wood(a, b) if kind == "wood" else mat_plain("stone", a, rough=0.3, bump=0.04, bump_scale=8, vary=0.06)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.4, -0.02), scale=(3.0, 2.0, 0.04))
    bpy.context.object.data.materials.append(top)
    bev = bpy.context.object.modifiers.new("b", "BEVEL")
    bev.width = 0.006
    bev.segments = 3

    # Low sun from the upper right, through a window out of frame.
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.4 if wall_name != "ink" else 4.2
    sun.angle = math.radians(2.5)
    sun.color = (1.0, 0.93, 0.84)
    so = bpy.data.objects.new("sun", sun)
    direction = Vector((-0.55, 0.62, -0.56)).normalized()  # the way the light travels
    so.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    link(so)
    # Window: a dark wall with two panes, set back along the light.
    blocker = mat_plain("blind", "#000000", rough=1)
    win = bmesh.new()
    def box(x0, y0, x1, y1):
        vs = [win.verts.new((x, y, 0)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        win.faces.new(vs)
    W, H = 0.62, 0.9
    box(-4, -4, 4, -H)  # below
    box(-4, H, 4, 4)  # above
    box(-4, -H, -W, H)  # left
    box(W, -H, 4, H)  # right
    box(-0.02, -H, 0.02, H)  # mullion
    box(-W, 0.08, W, 0.12)  # transom
    wo = mesh_obj("window", win, blocker, smooth=False)
    wo.visible_camera = False
    centre = Vector((0.18, 0.4, 0.5))
    wo.location = centre - direction * 1.8
    wo.rotation_euler = (-direction).to_track_quat("Z", "Y").to_euler()

    # Soft fill from the room, camera left.
    fill = bpy.data.lights.new("fill", "AREA")
    fill.energy = 60 if wall_name != "ink" else 40
    fill.size = 2.0
    fo = bpy.data.objects.new("fill", fill)
    fo.location = (-1.6, -1.4, 0.9)
    fo.rotation_euler = (Vector((0, 0, 0.2)) - fo.location).to_track_quat("-Z", "Y").to_euler()
    link(fo)

    cam = bpy.data.cameras.new("cam")
    cam.lens = 58
    co = bpy.data.objects.new("cam", cam)
    link(co)
    sc.camera = co
    return co


def aim(cam, at, dist, height):
    cam.location = Vector((at[0] - 0.05, at[1] - dist, height))
    cam.rotation_euler = (Vector(at) - cam.location).to_track_quat("-Z", "Y").to_euler()


def shoot(kind, wall):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rng = random.Random(sum(map(ord, kind + wall)))
    cam = stage(wall)
    if kind == "monstera":
        pot((0, 0, 0), 0.17, 0.11, 0.085, pot_cream())
        monstera(rng, Vector((0, 0, 0.15)))
        aim(cam, (0, 0, 0.32), 1.12, 0.4)
    elif kind == "fiddle":
        pot((0, 0, 0), 0.2, 0.1, 0.08, pot_terracotta())
        fiddle(rng, Vector((0, 0, 0.18)))
        aim(cam, (0, 0, 0.42), 1.5, 0.5)
    elif kind == "snake":
        pot((0, 0, 0), 0.15, 0.085, 0.075, pot_dark())
        snake(rng, Vector((0, 0, 0.14)))
        aim(cam, (0, 0, 0.3), 1.0, 0.34)
    elif kind == "pilea":
        pot((0, 0, 0), 0.12, 0.08, 0.065, pot_cream())
        pilea(rng, Vector((0, 0, 0.1)))
        aim(cam, (0, 0, 0.16), 0.68, 0.3)
    elif kind == "fern":
        pot((0, 0, 0), 0.15, 0.1, 0.08, pot_terracotta())
        fern(rng, Vector((0, 0, 0.13)))
        aim(cam, (0, 0, 0.2), 0.92, 0.42)
    elif kind == "cactus":
        pot((0, 0, 0), 0.13, 0.075, 0.06, pot_terracotta())
        cactus(rng, Vector((0, 0, 0.12)))
        aim(cam, (0, 0, 0.29), 1.05, 0.34)
    elif kind == "pothos":
        pot((0, 0.02, 0), 0.13, 0.085, 0.07, pot_sand())
        pothos(rng, Vector((0, 0.02, 0.12)), None)
        aim(cam, (0, -0.06, 0.1), 0.78, 0.34)
    elif kind == "repot":
        # The plant out of its old pot, root ball and all, beside the new one.
        pot((0.1, 0.02, 0), 0.13, 0.085, 0.068, pot_terracotta())
        roots = mat_plain("rootball", "#46321f", rough=0.95, bump=0.9, bump_scale=60, vary=0.35)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(-0.08, -0.02, 0.045), scale=(1, 1, 0.82))
        bpy.context.object.data.materials.append(roots)
        bpy.ops.object.shade_smooth()
        d = bpy.context.object.modifiers.new("d", "DISPLACE")
        tex = bpy.data.textures.new("clod", "CLOUDS")
        tex.noise_scale = 0.02
        d.texture = tex
        d.strength = 0.012
        bpy.context.object.modifiers.new("s", "SUBSURF").render_levels = 2
        crumbs = mat_plain("crumb", "#3b2a1e", rough=1, vary=0.3)
        for _ in range(26):
            r = rng.uniform(0.004, 0.011)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(rng.uniform(-0.2, 0.08), rng.uniform(-0.14, 0.05), r * 0.6))
            bpy.context.object.data.materials.append(crumbs)
        pilea(rng, Vector((-0.08, -0.02, 0.09)), scale=0.9)
        aim(cam, (0.01, -0.02, 0.1), 0.78, 0.34)
    elif kind == "shelf":
        board = mat_wood("#b48f63", "#8f6a43")
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.49, 0.32), scale=(0.9, 0.22, 0.025))
        bpy.context.object.data.materials.append(board)
        m = mat_cactus()
        pot((-0.17, 0.46, 0.3325), 0.09, 0.055, 0.045, pot_terracotta())
        cactus_body(Vector((-0.17, 0.46, 0.405)), 0.2, 0.03, 8, m)
        pot((0.0, 0.46, 0.3325), 0.075, 0.06, 0.05, pot_cream())
        ball = cactus_body(Vector((0.0, 0.46, 0.392)), 0.075, 0.045, 12, m)
        pot((0.17, 0.46, 0.3325), 0.1, 0.05, 0.042, pot_dark())
        snake(rng, Vector((0.17, 0.46, 0.42)))
        for o in bpy.context.scene.objects:
            if o.name.startswith("leaf"):
                o.scale = (0.5, 0.5, 0.5)
        aim(cam, (0, 0.42, 0.42), 1.0, 0.48)
    os.makedirs(OUT, exist_ok=True)
    sc = bpy.context.scene
    sc.render.image_settings.file_format = "WEBP"
    sc.render.image_settings.quality = 82
    sc.render.filepath = os.path.join(OUT, f"{kind}-{wall}.webp")
    bpy.ops.render.render(write_still=True)


for kind, wall in SHOTS:
    if ONLY and f"{kind}-{wall}" not in ONLY and kind not in ONLY:
        continue
    shoot(kind, wall)
    print("rendered", kind, wall, flush=True)
