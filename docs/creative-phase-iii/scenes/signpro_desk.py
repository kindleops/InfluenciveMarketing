# A phone on a printed Master Services Agreement, on a near-black desk, at dusk. One unit is ten centimeters.
# Two light groups: the room (env) and the phone's own screen, so the page can wake the screen over the same photograph.
# args: out w h spp [layout=wide|tall]
import sys, math, json, numpy as np; from lib import sky as S; import bpy
from mathutils import Vector, Matrix
a = sys.argv[1:]; out, W, H, spp = a[0], int(a[1]), int(a[2]), int(a[3]); layout = a[4] if len(a) > 4 else "wide"
# Every number a photographer would change on the day. key=value on the command line overrides one.
P = dict(world=.05, key=8, keyx=-2.5, keyy=3.0, keyz=1.75, keys=.55, keyl=1.7, back=2.2, warm=7, strip=6, wstrip=7, K=2.1, phi=-24, cx=.34, cy=-.10, pr=-10, px=.78, py=.16, exp=0.0,
         camx=-.62, camy=-2.45, camz=1.98, tx=-.13, ty=-.02, lens=70, f=3.0, fz=1.0, lift=.050, lz=1.15, rz=.70, wx=1.05, wz=2.35, wh=1.5, win=.5, panes=1, gx=.10, gy=.10, gd=.36, groll=0, pw=.42, ph=.95, bar=.07)
if layout == "tall": P.update(camx=-.18, camy=-2.9, camz=2.75, tx=.20, ty=.10)
for kv in a[5:]: k, v = kv.split("="); assert k in P, k; P[k] = float(v)
T = "/work/ascervon/render/tex/signpro/"
s = S.reset(w=W, h=H, samples=spp, threads=4, exposure=P["exp"])
S.world("dusk", gain=P["world"], camera_color=(.0009, .0009, .0014), floor=.012); S.world_group("env")

# ---- The desk: black-stained oak. Long grain, a half-gloss that breaks up where the grain opens.
def desk_mat():
    m, n, l = S._mat("desk"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.55, 9, 1); mp.inputs["Rotation"].default_value[2] = math.radians(-7); l.new(tc.outputs["Object"], mp.inputs[0])
    g = n.new("ShaderNodeTexNoise"); g.inputs["Scale"].default_value = 3.2; g.inputs["Detail"].default_value = 12; g.inputs["Roughness"].default_value = .68; g.inputs["Distortion"].default_value = .5; l.new(mp.outputs[0], g.inputs["Vector"])
    f = n.new("ShaderNodeTexNoise"); mf = n.new("ShaderNodeMapping"); mf.inputs["Scale"].default_value = (4, 90, 1); mf.inputs["Rotation"].default_value[2] = math.radians(-7); l.new(tc.outputs["Object"], mf.inputs[0]); f.inputs["Scale"].default_value = 2.4; f.inputs["Detail"].default_value = 6; l.new(mf.outputs[0], f.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .72; cr.color_ramp.elements[0].color = (.0011, .0010, .0012, 1); cr.color_ramp.elements[1].color = (.0046, .0042, .0046, 1); l.new(g.outputs[0], cr.inputs[0]); l.new(cr.outputs[0], p.inputs["Base Color"])
    mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = .3; mr.inputs["From Max"].default_value = .75; mr.inputs["To Min"].default_value = .56; mr.inputs["To Max"].default_value = .36; l.new(g.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], p.inputs["Roughness"])
    mx = n.new("ShaderNodeMath"); mx.operation = "ADD"; mm = n.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.inputs[1].default_value = .6; l.new(f.outputs[0], mm.inputs[0]); l.new(g.outputs[0], mx.inputs[0]); l.new(mm.outputs[0], mx.inputs[1])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .22; b.inputs["Distance"].default_value = .012; l.new(mx.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"]); p.inputs["Specular IOR Level"].default_value = .30
    return m
S.plane(40, 40, desk_mat(), name="desk")

# ---- Four printed sheets, stapled. The top one has been turned and put back: it does not lie flat.
PW, PH, TH = 2.159, 2.794, .0014
def sheet(z, mat, lift, wave, seed, nx=72, ny=92):
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 4)
    vs, fs, uv = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny; x, y = (u - .5) * PW, (v - .5) * PH
            c = lift * math.exp(-(((u) ** 2) * 5.2 + ((1 - v) ** 2) * 7.5)) * 1.0           # by the staple
            c += lift * .62 * max(0, u - .74) ** 2 * 9.0 * (0.4 + v)                         # the right edge, picked up once
            c += wave * (math.sin(u * 7.1 + ph[0]) * math.cos(v * 5.3 + ph[1]) + .5 * math.sin(v * 11 + ph[2] + u * 3)) * .5
            vs.append((x, y, z + max(0, c + wave * .6))); uv.append((u, v))
    for j in range(ny):
        for i in range(nx):
            q = j * (nx + 1) + i; fs.append((q, q + 1, q + nx + 2, q + nx + 1))
    me = bpy.data.meshes.new("sheet"); me.from_pydata(vs, [], fs); L = me.uv_layers.new(name="UV")
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices: L.data[li].uv = uv[me.loops[li].vertex_index]
    o = S._link(me, "sheet", mat); k = o.modifiers.new("k", "SOLIDIFY"); k.thickness = TH; k.offset = -1; return o
printed = S.image_mat("printed", T + "page.png", rough=.78, spec=.26, paper=True)
blank = S.principled("blank", color=(.80, .795, .78), rough=.8, spec=.25)
PR, PC = math.radians(P["pr"]), Vector((P["px"], P["py"], 0))
for k, (dx, dy, dr) in enumerate([(.012, -.010, .35), (-.008, .006, -.22), (.006, .004, .12)]):
    o = sheet(.0022 + k * .0026, blank, .012, .0016, 40 + k, 24, 30); o.location = PC + Vector((dx, dy, 0)); o.rotation_euler[2] = PR + math.radians(dr)
top = sheet(.0106, printed, P["lift"], .0030, 7); top.location = PC; top.rotation_euler[2] = PR
# The staple.
cu = bpy.data.curves.new("staple", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0030; cu.bevel_resolution = 3; sp = cu.splines.new("POLY"); sp.points.add(3)
for p, c in zip(sp.points, [(-.055, 0, -.02), (-.055, 0, .0045), (.055, 0, .0045), (.055, 0, -.02)]): p.co = (*c, 1)
st = bpy.data.objects.new("staple", cu); bpy.context.collection.objects.link(st); cu.materials.append(S.principled("steel", color=(.62, .62, .66), rough=.22, metallic=1))
lx, ly = -PW / 2 + .135, PH / 2 - .125; st.location = PC + Matrix.Rotation(PR, 3, "Z") @ Vector((lx, ly, .0572)); st.rotation_euler = (0, .10, PR + math.radians(38))

# ---- The phone: a plain dark slab, a thin metal edge, no mark on it.
BW, BH, BD, R = .722, 1.392, .080, .108
PHI, PZ = math.radians(P["phi"]), .0185 + BD / 2
C = Vector((P["cx"], P["cy"], PZ)); M = Matrix.Translation(C) @ Matrix.Rotation(PHI, 4, "Z")
def put(o, loc=(0, 0, 0)): o.matrix_world = M @ Matrix.Translation(Vector(loc)) @ o.matrix_world.copy() if False else M @ Matrix.Translation(Vector(loc)); return o
def metal():
    m, n, l = S._mat("edge"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0]); p.inputs["Metallic"].default_value = 1; p.inputs["Base Color"].default_value = (.46, .455, .47, 1); p.inputs["Roughness"].default_value = .26
    t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 900; t.inputs["Detail"].default_value = 3; b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .05; b.inputs["Distance"].default_value = .001; l.new(t.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"]); return m
edge = metal()
put(S.rounded_slab(BW, BH, BD, r=R, bevel=.0165, seg=22, mat=edge, name="body"))
black = S.principled("glassblack", color=(.0012, .0012, .0015), rough=.035, spec=.5, ior=1.5)
put(S.rounded_slab(BW - .016, BH - .016, .010, r=R - .008, bevel=.0045, seg=22, mat=black, name="front"), (0, 0, BD / 2 + .0022))
# Side keys and the port, because a hand would know them.
for ky, kl in ((.30, .115), (.13, .115)): put(S.rounded_slab(.008, kl, .020, r=.0038, bevel=.002, seg=5, mat=edge, name="key"), (-BW / 2 - .0022, ky, .002))
put(S.rounded_slab(.008, .165, .020, r=.0038, bevel=.002, seg=5, mat=edge, name="power"), (BW / 2 + .0022, .20, .002))

# The display: the capture as light, under the same glass.
def screen_mat(k):
    m, n, l = S._mat("screen"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(T + "screen.png"); t.interpolation = "Cubic"; t.extension = "EXTEND"
    p.inputs["Base Color"].default_value = (.0010, .0010, .0013, 1); p.inputs["IOR"].default_value = 1.5
    l.new(t.outputs["Color"], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = k
    # A thumb has been here: the gloss is not even.
    sm = n.new("ShaderNodeTexNoise"); sm.inputs["Scale"].default_value = 5.5; sm.inputs["Detail"].default_value = 5; sm.inputs["Distortion"].default_value = 1.2; r = n.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = .42; r.inputs["From Max"].default_value = .72; r.inputs["To Min"].default_value = .030; r.inputs["To Max"].default_value = .15; l.new(sm.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs["Roughness"])
    return m
SW = .684; SH = SW * 2340 / 1170; SR = .086; assert SH < BH - .02, SH
def rounded_plane(w, h, r, mat, seg=20):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1): t = math.radians(a0 + 90 * k / seg); pts.append((cx + r * math.cos(t), cy + r * math.sin(t), 0))
    me = bpy.data.meshes.new("screen"); me.from_pydata(pts, [], [tuple(range(len(pts)))]); L = me.uv_layers.new(name="UV")
    for li, lp in enumerate(me.loops): x, y, _ = pts[lp.vertex_index]; L.data[li].uv = (x / w + .5, y / h + .5)
    return S._link(me, "screen", mat)
K = P["K"]; zs = BD / 2 + .0022 + .005 + .0004
S.group(put(rounded_plane(SW, SH, SR, screen_mat(K)), (0, 0, zs)), "screen")

# ---- Light: dusk through a window at the upper left, its warm end coming back low from the right.
key = S.area((P["keyx"], P["keyy"], P["keyz"]), (.25, .25, 0), P["keys"], (178, 180, 250), P["key"], size_y=P["keyl"], name="lavender", spread=1.1)
back = S.area((.2, 4.4, 1.3), (.35, .8, 0), 3.0, (104, 100, 216), P["back"], size_y=.7, name="indigo", spread=1.5)
warm = S.area((3.0, -1.5, .40), (.55, -.35, .05), .30, (250, 178, 142), P["warm"], size_y=1.7, name="peach", spread=1.0)
for o in (key, back, warm): S.group(o, "env")
# The window itself: two panes and a bar, close enough to the light to throw soft-edged shapes across the paper.
if P["panes"]:
    Lp, Tp = Vector((P["keyx"], P["keyy"], P["keyz"])), Vector((P["gx"], P["gy"], 0)); at0 = Lp.lerp(Tp, P["gd"]); q = (Tp - Lp).to_track_quat("Z", "Y").to_euler()
    card = S.principled("card", color=(0, 0, 0), rough=1, spec=0); rz = Matrix.Rotation(math.radians(P["groll"]), 4, "Z")
    pw, ph, bar = P["pw"], P["ph"], P["bar"]; big = 4
    for (cx, cy, w, h) in [(-(pw + bar / 2 + big / 2), 0, big, 9), (pw + bar / 2 + big / 2, 0, big, 9), (0, ph / 2 + big / 2, 9, big), (0, -(ph / 2 + big / 2), 9, big), (0, 0, bar, 9)]:
        c = S.plane(w, h, card, name="gobo"); c.matrix_world = Matrix.Translation(at0) @ q.to_matrix().to_4x4() @ rz @ Matrix.Translation((cx, cy, 0)); c.visible_camera = False; c.visible_glossy = False; c.visible_transmission = False
# Seen only in the metal and the glass: the window's long edge on the left, the warm sky low on the right, and the window itself in the dark glass.
S.group(S.softbox((-2.2, -1.9, P["lz"]), (.05, -.6, .06), .7, 2.4, (186, 188, 252), P["strip"], hard="right", falloff=.9, name="strip-l"), "env")
S.group(S.softbox((2.6, -2.1, P["rz"]), (.6, -.6, .06), .6, 2.0, (252, 182, 146), P["wstrip"], hard="left", falloff=.9, name="strip-r"), "env")
for k, (dx, w) in enumerate(((-.62, .95), (.52, .95))):
    S.group(S.softbox((P["wx"] + dx, 4.2, P["wz"]), (P["wx"] + dx * .92, .2, .06), w, P["wh"], (170, 172, 248), P["win"], hard="right" if k else "left", falloff=.35, name="pane%d" % k), "env")

cam = S.camera((P["camx"], P["camy"], P["camz"]), (P["tx"], P["ty"], 0), lens=P["lens"], fstop=P["f"], focus=None)
# Focus on the button.
def on(u, v): return M @ Vector(((u / 1170 - .5) * SW, (.5 - v / 2340) * SH, zs))
TOPPX = 168
bpy.context.view_layer.update()
btn = on(585, TOPPX + 1860); view = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1)); cam.data.dof.focus_distance = (btn - cam.location).dot(view) * P["fz"]

# Where the button falls in the picture, for the page: x and y from the top left, 0 to 1.
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
def at(u, v): q = wc(s, cam, on(u, TOPPX + v)); return [round(q.x, 5), round(1 - q.y, 5)]
def ring(x0, y0, x1, y1, r, n=7):
    pts = []
    for cx, cy, a0 in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
        for k in range(n + 1): q = math.radians(a0 + 90 * k / n); pts.append(at(cx + r * math.cos(q), cy + r * math.sin(q)))
    return pts
json.dump({"button": [at(99, 1788), at(1071, 1788), at(1071, 1932), at(99, 1932)], "screen": [at(0, 0), at(1170, 0), at(1170, 1992), at(0, 1992)], "ring": ring(99, 1788, 1071, 1932, 42)}, open(out + ".json", "w"))
print(open(out + ".json").read()[:260])
res = S.render_groups(out); S.light_passes(res, ["env"], ["screen"], out)
S.develop(sum(res.values()), out + ".all.png"); print("saved", out)
