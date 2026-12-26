"""The light on the law firm's pages at night. Blank paper on a dark ground, seen square on: the page's own words are laid over it by the browser.
run.sh scenes/law_wall.py <out> <w> <spp> <ground wood|plaster> <geo wide|tall|phone> [passes]
Scene units: 100 page units = 1 blender unit, y down in the numbers, up in the scene."""
import sys, math, json
from lib import sky as S
import bpy, bmesh
import numpy as np
from mathutils import Vector, noise, Euler

out, W, spp, ground, geo = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
passes = len(sys.argv) > 6 and sys.argv[6] == "passes"
G = json.load(open("/work/ascervon/work/law-firms/geo.json"))[geo]
x0, y0, x1, y1 = G["frame"]; U = 100.0
H = round(W * (y1 - y0) / (x1 - x0))
s = S.reset(w=W, h=H, samples=spp, threads=4, exposure=G.get("exposure", 0.0), look=G.get("look", "AgX - Medium High Contrast"))
P = lambda x, y, z=0.0: Vector((x / U, -y / U, z))
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
S.camera(P(cx, cy, 60), P(cx, cy, 0), ortho=max(x1 - x0, y1 - y0) / U)
bpy.context.scene.camera.rotation_euler = (0, 0, 0)

# ---- the ground ------------------------------------------------------------
def wood():
    m, n, l = S._mat("wood"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.16, 1.0, 1.0); l.new(tc.outputs["Object"], mp.inputs["Vector"])
    warp = n.new("ShaderNodeTexNoise"); warp.inputs["Scale"].default_value = .5; warp.inputs["Detail"].default_value = 3; l.new(mp.outputs[0], warp.inputs["Vector"])
    mixv = n.new("ShaderNodeVectorMath"); mixv.operation = "MULTIPLY_ADD"; mixv.inputs[1].default_value = (.0, 1.3, .0); l.new(warp.outputs["Color"], mixv.inputs[0]); l.new(mp.outputs[0], mixv.inputs[2])
    g1 = n.new("ShaderNodeTexNoise"); g1.inputs["Scale"].default_value = 5.5; g1.inputs["Detail"].default_value = 9; g1.inputs["Roughness"].default_value = .62; l.new(mixv.outputs[0], g1.inputs["Vector"])
    st = n.new("ShaderNodeMapping"); st.inputs["Scale"].default_value = (.35, 9.0, 1.0); l.new(mixv.outputs[0], st.inputs["Vector"])
    g2 = n.new("ShaderNodeTexNoise"); g2.inputs["Scale"].default_value = 7.0; g2.inputs["Detail"].default_value = 5; g2.inputs["Roughness"].default_value = .7; l.new(st.outputs[0], g2.inputs["Vector"])
    r1 = n.new("ShaderNodeValToRGB"); r1.color_ramp.elements[0].position = .32; r1.color_ramp.elements[0].color = (.0085, .0075, .0095, 1); r1.color_ramp.elements[1].position = .72; r1.color_ramp.elements[1].color = (.032, .024, .026, 1); l.new(g1.outputs[0], r1.inputs[0])
    r2 = n.new("ShaderNodeValToRGB"); r2.color_ramp.elements[0].position = .36; r2.color_ramp.elements[0].color = (.32, .32, .32, 1); r2.color_ramp.elements[1].position = .58; r2.color_ramp.elements[1].color = (1, 1, 1, 1); l.new(g2.outputs[0], r2.inputs[0])
    mu = n.new("ShaderNodeMix"); mu.data_type = "RGBA"; mu.blend_type = "MULTIPLY"; mu.inputs["Factor"].default_value = 1; l.new(r1.outputs[0], mu.inputs[6]); l.new(r2.outputs[0], mu.inputs[7]); l.new(mu.outputs[2], p.inputs["Base Color"])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .55; b.inputs["Distance"].default_value = .02; l.new(r2.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = .46; p.inputs["Specular IOR Level"].default_value = .5; p.inputs["Coat Weight"].default_value = .25; p.inputs["Coat Roughness"].default_value = .3
    return m
def plaster():
    m, n, l = S._mat("plaster"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    tc = n.new("ShaderNodeTexCoord")
    a = n.new("ShaderNodeTexNoise"); a.inputs["Scale"].default_value = .55; a.inputs["Detail"].default_value = 6; a.inputs["Roughness"].default_value = .55; l.new(tc.outputs["Object"], a.inputs["Vector"])
    mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 2.4, 1); mp.inputs["Rotation"].default_value = (0, 0, .5); l.new(tc.outputs["Object"], mp.inputs["Vector"])
    c = n.new("ShaderNodeTexNoise"); c.inputs["Scale"].default_value = 3.2; c.inputs["Detail"].default_value = 10; c.inputs["Roughness"].default_value = .66; l.new(mp.outputs[0], c.inputs["Vector"])
    f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 34; f.inputs["Detail"].default_value = 6; l.new(tc.outputs["Object"], f.inputs["Vector"])
    r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[0].color = (.010, .0150, .0205, 1); r.color_ramp.elements[1].position = .75; r.color_ramp.elements[1].color = (.021, .030, .040, 1); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs["Base Color"])
    b1 = n.new("ShaderNodeBump"); b1.inputs["Strength"].default_value = .5; b1.inputs["Distance"].default_value = .09; l.new(c.outputs[0], b1.inputs["Height"])
    b2 = n.new("ShaderNodeBump"); b2.inputs["Strength"].default_value = .32; b2.inputs["Distance"].default_value = .012; l.new(f.outputs[0], b2.inputs["Height"]); l.new(b1.outputs[0], b2.inputs["Normal"]); l.new(b2.outputs[0], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = .62; p.inputs["Specular IOR Level"].default_value = .35; return m
base = S.plane(90, 90, wood() if ground == "wood" else plaster(), loc=P(cx, cy, 0), name="ground")

# ---- the paper -------------------------------------------------------------
paper = S.principled("paper", color=(.86, .86, .86), rough=.82, spec=.25, bump=(9.0, .05, .02))
def sheet(x, y, w, h, z, rot=0, lift=(.02, .02, .02, .02), belly=.0, seed=0, thick=.006, name="sheet"):
    """A sheet whose corners lift a little: tl, tr, br, bl. Its outline from above stays exact."""
    nx, ny = max(24, int(w / 18)), max(24, int(h / 18)); bm = bmesh.new(); vs = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            c = lift[0] * (1 - u) ** 3 * (1 - v) ** 3 + lift[1] * u ** 3 * (1 - v) ** 3 + lift[2] * u ** 3 * v ** 3 + lift[3] * (1 - u) ** 3 * v ** 3
            e = .006 * (noise.noise((u * 3 + seed, v * 4, 0)) + 1); b = belly * math.sin(math.pi * u) * math.sin(math.pi * v)
            vs.append(bm.verts.new(((u - 0) * w / U, -(v - 0) * h / U, c + e + b)))
    for j in range(ny):
        for i in range(nx):
            k = j * (nx + 1) + i; bm.faces.new((vs[k], vs[k + nx + 1], vs[k + nx + 2], vs[k + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if me.polygons[0].normal.z < 0: me.flip_normals()
    ob = S._link(me, name, paper); ob.location = P(x, y, z); ob.rotation_euler = (0, 0, -math.radians(rot))
    for p in me.polygons: p.use_smooth = True
    so = ob.modifiers.new("t", "SOLIDIFY"); so.thickness = thick; so.offset = -1
    return ob
for q in G["sheets"]:
    sheet(**q)

# ---- the window: panes, a plant, the night outside -------------------------
az, el = math.radians(G.get("az", 142)), math.radians(G.get("el", 40))
d = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))  # towards the light
def sun(name, col, k, ang):
    li = bpy.data.lights.new(name, "SUN"); li.energy = k; li.color = S.rgb(col); li.angle = math.radians(ang); ob = bpy.data.objects.new(name, li); bpy.context.collection.objects.link(ob); ob.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return ob
win = sun("window", (178, 176, 240), G.get("window", 3.4), G.get("soft", 2.6))
black = S.principled("black", color=(0, 0, 0), rough=1, spec=0)
fr = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
def bar(u, v, w, h, D):
    o = S.plane(w, h, black, name="bar"); o.matrix_world = __import__("mathutils").Matrix.Translation(P(*G["aim"]) + d * D) @ fr @ __import__("mathutils").Matrix.Translation(Vector((u, v, 0))); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False; return o
D = G.get("gobo", 16.0); pw, ph = G.get("pane", (4.3, 3.5)); cols, rows = G.get("panes", (3, 3)); t = G.get("bar", .42)
fw, fh = pw * cols, ph * rows; big = 90
bar(-fw / 2 - big / 2, 0, big, big * 2, D); bar(fw / 2 + big / 2, 0, big, big * 2, D); bar(0, fh / 2 + big / 2, fw + 1, big, D); bar(0, -fh / 2 - big / 2, fw + 1, big, D)
for i in range(1, cols): bar(-fw / 2 + pw * i, 0, t if i != cols // 2 or cols % 2 else t * 1.6, fh, D)
for j in range(1, rows): bar(0, -fh / 2 + ph * j, fw, t, D)
# leaves, close to the glass: ellipses on stalks
rng = np.random.default_rng(G.get("leafseed", 4))
def leaf(u, v, L, wd, a, D):
    bm = bmesh.new(); pts = []; N = 14
    for i in range(N + 1): t_ = i / N; pts.append((L * t_, wd * math.sin(math.pi * t_ ** .8) * .5))
    for i in range(N - 1, 0, -1): t_ = i / N; pts.append((L * t_, -wd * math.sin(math.pi * t_ ** .8) * .5))
    ca, sa = math.cos(a), math.sin(a); f = bm.faces.new([bm.verts.new((u + ca * x - sa * y, v + sa * x + ca * y, 0)) for x, y in pts]); me = bpy.data.meshes.new("leaf"); bm.to_mesh(me); bm.free()
    o = S._link(me, "leaf", black); M = __import__("mathutils").Matrix; o.matrix_world = M.Translation(P(*G["aim"]) + d * D) @ fr; o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
for (u, v, n_, L, a0) in G.get("plants", []):
    for i in range(n_):
        a = a0 + (i / max(1, n_ - 1) - .5) * 2.3 + rng.uniform(-.12, .12); leaf(u, v, L * rng.uniform(.75, 1.1), L * .2 * rng.uniform(.8, 1.2), a, D * .55)

# ---- the lamp, low at the right: peach ---------------------------------------
lx, ly, lz = G["lamp"]; tx, ty = G["lampat"]
lamp = S.area(P(lx, ly, lz), P(tx, ty, 0), G.get("lampsize", 2.2), (255, 196, 150), G.get("lampk", 900), name="lamp")
# the room: a little indigo from everywhere
S.world("nightfall", gain=G.get("world", .9), floor=.05)
fill = S.area(P(cx - 500, cy - 900, 26), P(cx, cy, 0), 22, (120, 124, 214), G.get("fill", 420), name="fill")
if passes:
    S.group(win, "window"); S.group(lamp, "lamp"); S.group(fill, "room"); S.world_group("room")
    r = S.render_groups(out); S.develop(r["room"] + r["window"] + r["lamp"], out + ".png")
    print("passes", {k: v.shape for k, v in r.items()})
else: S.render(out + ".png")
