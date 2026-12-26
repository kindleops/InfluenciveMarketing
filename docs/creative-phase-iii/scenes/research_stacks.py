# What one customer costs, as the leads that were paid for: 50 thin cards (150 dollars each) and 8 thick ones (600 each).
# One unit of height is a thousand dollars, so the stacks stand 7.5 and 4.8 high and the thread is drawn at 5.4. The top card of each is the customer.
# args: out w h spp [layout=wide|tall] [seed]
import sys, math, random; from lib import sky as S; import bpy, bmesh
a = sys.argv[1:]; out, W, H, spp = a[0], int(a[1]), int(a[2]), int(a[3]); layout = a[4] if len(a) > 4 else "wide"; opt = dict(x.split("=") for x in a[5:]); K = lambda k, d: float(opt.get(k, d)); seed = int(K("seed", 4))
random.seed(seed)
s = S.reset(w=W, h=H, samples=spp, threads=4, look="AgX - Base Contrast", exposure=0.0)
s.cycles.caustics_refractive = False; s.cycles.max_bounces = 8

def paper(name, col, grain=1.0, edge=0.0):
    """Cotton stock: matte, a little tooth, and a fine horizontal lay in the cut edge."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    p.inputs["Roughness"].default_value = .86; p.inputs["Specular IOR Level"].default_value = .22; p.inputs["Sheen Weight"].default_value = .08
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.4, 1.4, 26); l.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5.5; nz.inputs["Detail"].default_value = 9; nz.inputs["Roughness"].default_value = .72; l.new(mp.outputs[0], nz.inputs["Vector"])
    rmp = n.new("ShaderNodeMapRange"); rmp.inputs[1].default_value = .3; rmp.inputs[2].default_value = .7; rmp.inputs[3].default_value = 1 - .085 * grain; rmp.inputs[4].default_value = 1.0; l.new(nz.outputs[0], rmp.inputs[0])
    mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0
    mx.inputs[6].default_value = (*col, 1); l.new(rmp.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], p.inputs["Base Color"])
    nf = n.new("ShaderNodeTexNoise"); nf.inputs["Scale"].default_value = 60; nf.inputs["Detail"].default_value = 8; l.new(mp.outputs[0], nf.inputs["Vector"])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .35 * grain; b.inputs["Distance"].default_value = .012; l.new(nf.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"])
    return m

whites = [paper(f"cotton{i}", c) for i, c in enumerate([S.rgb((243, 241, 240)), S.rgb((240, 239, 241)), S.rgb((245, 243, 240)), S.rgb((237, 236, 238)), S.rgb((242, 240, 243))])]
indigo = paper("indigo", S.rgb((50, 44, 122)), grain=.8)

def card(w, d, t, x, y, z, mat, jit, turn, face, r=.045, bevel=.012):
    o = S.rounded_slab(w, d, t, r=r, bevel=bevel, seg=4, mat=mat, loc=(x + random.uniform(-jit, jit), y + random.uniform(-jit, jit), z + t / 2), rot=(0, 0, math.radians(face + random.gauss(0, turn))))
    o.modifiers["b"].segments = 2; return o

if layout == "wide": w, d, xa, xb, fa, fb = 7.0, 5.0, K("xa", -6.2), K("xb", 6.16), 27, 20
else: w, d, xa, xb, fa, fb = 4.4, 3.6, K("xa", -3.1), K("xb", 3.1), 27, 20
def stack(x, n, t, jit, turn, gap, face):
    for i in range(n):
        top = i == n - 1
        card(w, d, t - gap, x, 0, i * t, indigo if top else whites[random.randrange(len(whites))], jit, turn, face, bevel=min(.02, t * .07))
stack(xa, 50, .15, K("ja", .09), K("ta", 1.1), .014, fa)
stack(xb, 8, .60, K("jb", .12), K("tb", 1.7), .016, fb)

# The allowance, a cotton thread pulled level across the picture at 5.4, touching the near corner of the tall stack.
front = -(w * math.sin(math.radians(fa)) + d * math.cos(math.radians(fa))) / 2 - .16
bpy.ops.mesh.primitive_cylinder_add(radius=.024, depth=90, location=(0, front, 5.4), rotation=(0, math.pi / 2, 0), vertices=24)
o = bpy.context.object; o.data.materials.append(S.principled("thread", color=(.006, .006, .010), rough=.8, spec=.2))
for p in o.data.polygons: p.use_smooth = True

# The table runs up into the wall: one sheet, porcelain.
def sweep_mat():
    """Porcelain with the evening on it: white at the table, blush at the foot of the wall, lavender above."""
    m = bpy.data.materials.new("sweep"); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0]); p.inputs["Roughness"].default_value = .92; p.inputs["Specular IOR Level"].default_value = .12
    g = n.new("ShaderNodeNewGeometry"); sx = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Position"], sx.inputs[0])
    mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 22; l.new(sx.outputs["Z"], mr.inputs[0])
    r = n.new("ShaderNodeValToRGB"); r.color_ramp.interpolation = "EASE"; l.new(mr.outputs[0], r.inputs[0])
    tone = opt.get("tone", "porcelain"); w0 = K("wall", 1.0)
    if tone == "seamless":
        c = tuple(int(x) for x in opt.get("hue", "172,170,222").split(","))
        nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = .35; nz.inputs["Detail"].default_value = 6
        rm = n.new("ShaderNodeMapRange"); rm.inputs[1].default_value = .3; rm.inputs[2].default_value = .7; rm.inputs[3].default_value = .965; rm.inputs[4].default_value = 1.0; l.new(nz.outputs[0], rm.inputs[0])
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; mx.inputs[6].default_value = (*S.rgb(c, w0), 1); l.new(rm.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], p.inputs["Base Color"])
        fz = n.new("ShaderNodeTexNoise"); fz.inputs["Scale"].default_value = 26; fz.inputs["Detail"].default_value = 8; b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .12; b.inputs["Distance"].default_value = .02; l.new(fz.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"])
        return m
    stops = {"plain": [(0, (236, 235, 241)), (1, (236, 235, 241))],
             "porcelain": [(0, (244, 242, 246)), (.06, (250, 232, 226)), (.24, (238, 214, 226)), (.55, (212, 206, 240)), (1, (198, 200, 238))],
             "dusk": [(0, (226, 220, 236)), (.05, (244, 190, 168)), (.20, (206, 168, 214)), (.48, (150, 152, 230)), (1, (92, 100, 200))]}[tone]
    e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for el, (at, c) in zip(e, stops): el.position = at; el.color = (*S.rgb(c, w0), 1)
    l.new(r.outputs[0], p.inputs["Base Color"]); return m
g = sweep_mat()
bm = bmesh.new(); prof = [(-60, 0), (20, 0)]; R = 16
for k in range(0, 33):
    an = math.pi / 2 * k / 32; prof.append((20 + R * math.sin(an), R - R * math.cos(an)))
prof.append((36, 90)); rows = []
for y, z in prof: rows.append([bm.verts.new((x, y, z)) for x in (-140, 140)])
for r0, r1 in zip(rows, rows[1:]): bm.faces.new((r0[0], r0[1], r1[1], r1[0]))
me = bpy.data.meshes.new("sweep"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("sweep", me); bpy.context.collection.objects.link(ob); ob.data.materials.append(g)
for p in me.polygons: p.use_smooth = True

# Daylight: a window at the upper left, the sky it lets in, and the warm wall opposite.
wd = bpy.data.worlds.new("w"); bpy.context.scene.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value = (*S.rgb((204, 206, 242)), 1); bg.inputs[1].default_value = K("sky", .34)
cx = (xa + xb) / 2
S.area((cx - K("kx", 40), -24, K("kz", 27)), (cx, 1, 2.5), K("ks", 4), (252, 246, 246), K("key", 26000), size_y=K("ks", 4) * 1.6, name="window", spread=2.0)
S.area((cx + 26, -16, 4), (cx, 0, 2.4), 9, (255, 196, 164), K("warm", 1300), size_y=8, name="warm", spread=2.2)
if K("gobo", 0):
    # The window itself: two bars across the light, far enough off that their shadows are soft.
    dk = S.principled("bar", color=(.02, .02, .02), rough=1)
    f = .34
    for off, horiz in ((0, False), (1.7, True), (-1.7, True)):
        b = S.plane(*( (.5, 16) if not horiz else (12, .42)), mat=dk, name="bar"); src = (cx - K("kx", 40), -24, K("kz", 27)); from mathutils import Vector
        a0, b0 = Vector(src), Vector((cx, 1, 2.5)); q = (b0 - a0).to_track_quat("-Z", "Y"); b.rotation_euler = q.to_euler(); b.location = a0.lerp(b0, f) + q @ Vector((0, off * 1.6, 0)); b.visible_camera = False
# Framed so the page can measure on it: UNIT pixels to a thousand dollars, the table line a fixed share of the width up.
D = 92.0; fw = K("fw", 22.5 if layout == "wide" else 12.6); up = K("up", 2.5 if layout == "wide" else 4.3)
fh = fw * H / W; zc = fh / 2 - up; camz = K("camz", 9.4)
c = S.camera((K("camx", 0), -D + front, camz), (K("camx", 0), front, zc), lens=36 * math.hypot(D, camz - zc) / (fw if W >= H else fh), fstop=K("fstop", 5.6), focus=math.hypot(D, camz - zc))
s.view_settings.exposure = K("ev", .35)
S.render(out + ".png"); print("saved", out)
