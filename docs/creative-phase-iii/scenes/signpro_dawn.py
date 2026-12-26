# The same phone on the same agreement, the next morning. The camera has come down until the far edge of the desk is the horizon;
# the light is behind it. The sky itself is the page's own: the film is transparent, and the sky here is only light and reflection.
# Light groups: sky, sun, key, screen. They are mixed after the render (signpro_dawn_mix.py), so the balance costs nothing to change.
# args: out w h spp [layout=wide|tall] [key=value …]
import sys, math, json, os, numpy as np; from lib import sky as S; import bpy
from mathutils import Vector, Matrix
a = sys.argv[1:]; out, W, H, spp = a[0], int(a[1]), int(a[2]), int(a[3]); layout = a[4] if len(a) > 4 else "wide"
if layout == "tall": spp = min(spp, 48)  # denoised, and seen at a third of its size
P = dict(camx=.05, camy=-2.8, camz=1.68, tx=-.02, ty=.40, tz=0, lens=50, f=1.1, fu=520, fv=980, cx=.58, cy=-.12, phi=12, px=.66, py=-.42, pr=4, ey=1.60, K=2.4,
         sky=1.0, sunaz=11, sunw=40, sunx=2.0, suny=4.6, sunz=1.05, suns=.5, sun=70, keyx=-3.4, keyy=1.2, keyz=2.8, keys=1.1, key=9, lift=.045, rough=.17, wood=.45, strip=5, top=.5)
if layout == "tall": P.update(camx=.42, camy=-3.0, camz=2.0, tx=.46, ty=.02, lens=88, ey=1.25, top=1200 / 1170)
for kv in a[5:]: k, v = kv.split("="); assert k in P, k; P[k] = float(v)
T = "/work/ascervon/render/tex/signpro/"
s = S.reset(w=W, h=H, samples=spp, threads=4, transparent=True)

# ---- The sky before sunrise, as the desk and the glass see it: peach on the horizon ahead, lavender over it, indigo above.
def dawn(w=1024, h=512, gain=1.0):
    y, x = np.mgrid[0:h, 0:w]; az = (x / w - .25) * 2 * np.pi; az = (az + np.pi) % (2 * np.pi) - np.pi  # 0 ahead (+y), positive to the right (+x)
    el = np.degrees((.5 - (y + .5) / h) * np.pi); L = lambda r, g, b: np.array(S.rgb((r, g, b)))
    stops = [(0, L(252, 218, 182) * 3.2), (3.5, L(246, 184, 152) * 2.3), (9, L(206, 166, 200) * 1.25), (17, L(120, 126, 220) * .62), (30, L(52, 62, 156) * .30), (48, L(24, 26, 64) * .34), (90, L(12, 12, 26) * .3)]
    es = [e for e, _ in stops]; col = np.stack([np.interp(np.clip(el, 0, 90), es, [c[i] for _, c in stops]) for i in range(3)], -1)
    side = np.exp(-(np.degrees(az) - P["sunaz"]) ** 2 / (2 * P["sunw"] ** 2)); warm = np.clip(1 - el / 22, 0, 1)
    k = (.10 + .90 * side) * warm + (.42 + .58 * np.exp(-(np.degrees(az)) ** 2 / (2 * 80 ** 2))) * (1 - warm)
    out = col * k[..., None] * gain; below = el < 0; out[below] = np.array(S.rgb((14, 14, 28))) * .06
    im = bpy.data.images.new("dawn", w, h, float_buffer=True); px = np.ones((h, w, 4), dtype=np.float32); px[..., :3] = out[::-1]; im.pixels.foreach_set(px.ravel()); return im
wd = bpy.data.worlds.new("w"); s.world = wd; wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links; n.clear()
o_ = n.new("ShaderNodeOutputWorld"); bg = n.new("ShaderNodeBackground"); ev = n.new("ShaderNodeTexEnvironment"); ev.image = dawn(gain=P["sky"]); l.new(ev.outputs[0], bg.inputs[0]); l.new(bg.outputs[0], o_.inputs[0]); S.world_group("sky")

# ---- The desk: the same black-stained oak, and this time its far edge.
def desk_mat():
    m, n, l = S._mat("desk"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.55, 9, 1); mp.inputs["Rotation"].default_value[2] = math.radians(2); l.new(tc.outputs["Object"], mp.inputs[0])
    g = n.new("ShaderNodeTexNoise"); g.inputs["Scale"].default_value = 3.2; g.inputs["Detail"].default_value = 12; g.inputs["Roughness"].default_value = .68; g.inputs["Distortion"].default_value = .5; l.new(mp.outputs[0], g.inputs["Vector"])
    f = n.new("ShaderNodeTexNoise"); mf = n.new("ShaderNodeMapping"); mf.inputs["Scale"].default_value = (4, 90, 1); mf.inputs["Rotation"].default_value[2] = math.radians(2); l.new(tc.outputs["Object"], mf.inputs[0]); f.inputs["Scale"].default_value = 2.4; f.inputs["Detail"].default_value = 6; l.new(mf.outputs[0], f.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .72; w_ = P["wood"]; cr.color_ramp.elements[0].color = (.0022 * w_, .0018 * w_, .0020 * w_, 1); cr.color_ramp.elements[1].color = (.0100 * w_, .0078 * w_, .0076 * w_, 1); l.new(g.outputs[0], cr.inputs[0]); l.new(cr.outputs[0], p.inputs["Base Color"])
    mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = .3; mr.inputs["From Max"].default_value = .75; mr.inputs["To Min"].default_value = P["rough"] + .16; mr.inputs["To Max"].default_value = P["rough"]; l.new(g.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], p.inputs["Roughness"])
    mx = n.new("ShaderNodeMath"); mx.operation = "ADD"; mm = n.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.inputs[1].default_value = .6; l.new(f.outputs[0], mm.inputs[0]); l.new(g.outputs[0], mx.inputs[0]); l.new(mm.outputs[0], mx.inputs[1])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .20; b.inputs["Distance"].default_value = .010; l.new(mx.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"]); p.inputs["Specular IOR Level"].default_value = .42
    return m
# Its far edge lies square to the line of sight, so the horizon is level.
DD = 12; HD = math.atan2(P["tx"] - P["camx"], P["ty"] - P["camy"]); D_ = Vector((math.sin(HD), math.cos(HD), 0)); E_ = Vector((P["cx"], P["ey"], 0)).dot(D_)
top_ = S.rounded_slab(60, DD, .32, r=.02, bevel=.035, seg=4, mat=desk_mat(), name="desk", loc=(0, 0, 0)); top_.rotation_euler[2] = -HD; top_.location = D_ * (E_ - DD / 2) + Vector((0, 0, -.16))

# ---- The four sheets, stapled.
PW, PH, TH = 2.159, 2.794, .0014
def sheet(z, mat, lift, wave, seed, nx=72, ny=92):
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 4); vs, fs, uv = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny; x, y = (u - .5) * PW, (v - .5) * PH
            c = lift * math.exp(-(((u) ** 2) * 5.2 + ((1 - v) ** 2) * 7.5)); c += lift * .62 * max(0, u - .74) ** 2 * 9.0 * (0.4 + v)
            c += wave * (math.sin(u * 7.1 + ph[0]) * math.cos(v * 5.3 + ph[1]) + .5 * math.sin(v * 11 + ph[2] + u * 3)) * .5
            vs.append((x, y, z + max(0, c + wave * .6))); uv.append((u, v))
    for j in range(ny):
        for i in range(nx): q = j * (nx + 1) + i; fs.append((q, q + 1, q + nx + 2, q + nx + 1))
    me = bpy.data.meshes.new("sheet"); me.from_pydata(vs, [], fs); L = me.uv_layers.new(name="UV")
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices: L.data[li].uv = uv[me.loops[li].vertex_index]
    o = S._link(me, "sheet", mat); k = o.modifiers.new("k", "SOLIDIFY"); k.thickness = TH; k.offset = -1; return o
printed = S.image_mat("printed", T + "page.png", rough=.78, spec=.26, paper=True); blank = S.principled("blank", color=(.80, .795, .78), rough=.8, spec=.25)
PR, PC = math.radians(P["pr"]), Vector((P["px"], P["py"], 0))
for k, (dx, dy, dr) in enumerate([(.012, -.010, .35), (-.008, .006, -.22), (.006, .004, .12)]):
    o = sheet(.0022 + k * .0026, blank, .012, .0016, 40 + k, 24, 30); o.location = PC + Vector((dx, dy, 0)); o.rotation_euler[2] = PR + math.radians(dr)
top = sheet(.0106, printed, P["lift"], .0030, 7); top.location = PC; top.rotation_euler[2] = PR
cu = bpy.data.curves.new("staple", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0030; cu.bevel_resolution = 3; sp = cu.splines.new("POLY"); sp.points.add(3)
for p, c in zip(sp.points, [(-.055, 0, -.02), (-.055, 0, .0045), (.055, 0, .0045), (.055, 0, -.02)]): p.co = (*c, 1)
st = bpy.data.objects.new("staple", cu); bpy.context.collection.objects.link(st); cu.materials.append(S.principled("steel", color=(.62, .62, .66), rough=.22, metallic=1))
lx, ly = -PW / 2 + .135, PH / 2 - .125; st.location = PC + Matrix.Rotation(PR, 3, "Z") @ Vector((lx, ly, P["lift"] + .0072)); st.rotation_euler = (0, .10, PR + math.radians(38))

# ---- The phone, as it was.
BW, BH, BD, R = .722, 1.392, .080, .108; PHI, PZ = math.radians(P["phi"]), .0185 + BD / 2
C = Vector((P["cx"], P["cy"], PZ)); M = Matrix.Translation(C) @ Matrix.Rotation(PHI, 4, "Z")
def put(o, loc=(0, 0, 0)): o.matrix_world = M @ Matrix.Translation(Vector(loc)); return o
def metal():
    m, n, l = S._mat("edge"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0]); p.inputs["Metallic"].default_value = 1; p.inputs["Base Color"].default_value = (.46, .455, .47, 1); p.inputs["Roughness"].default_value = .26
    t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 900; t.inputs["Detail"].default_value = 3; b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .05; b.inputs["Distance"].default_value = .001; l.new(t.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"]); return m
edge = metal(); put(S.rounded_slab(BW, BH, BD, r=R, bevel=.0165, seg=22, mat=edge, name="body"))
black = S.principled("glassblack", color=(.0012, .0012, .0015), rough=.035, spec=.5, ior=1.5)
put(S.rounded_slab(BW - .016, BH - .016, .010, r=R - .008, bevel=.0045, seg=22, mat=black, name="front"), (0, 0, BD / 2 + .0022))
for ky, kl in ((.30, .115), (.13, .115)): put(S.rounded_slab(.008, kl, .020, r=.0038, bevel=.002, seg=5, mat=edge, name="key"), (-BW / 2 - .0022, ky, .002))
put(S.rounded_slab(.008, .165, .020, r=.0038, bevel=.002, seg=5, mat=edge, name="power"), (BW / 2 + .0022, .20, .002))
def screen_mat(k):
    m, n, l = S._mat("screen"); o = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], o.inputs[0])
    t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(T + "screen-executed.png"); t.interpolation = "Cubic"; t.extension = "EXTEND"
    p.inputs["Base Color"].default_value = (.0010, .0010, .0013, 1); p.inputs["IOR"].default_value = 1.5; l.new(t.outputs["Color"], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = k
    sm = n.new("ShaderNodeTexNoise"); sm.inputs["Scale"].default_value = 5.5; sm.inputs["Detail"].default_value = 5; sm.inputs["Distortion"].default_value = 1.2; r = n.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = .42; r.inputs["From Max"].default_value = .72; r.inputs["To Min"].default_value = .030; r.inputs["To Max"].default_value = .15; l.new(sm.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs["Roughness"]); return m
SW = .684; SH = SW * 2340 / 1170; SR = .086
def rounded_plane(w, h, r, mat, seg=20):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1): t = math.radians(a0 + 90 * k / seg); pts.append((cx + r * math.cos(t), cy + r * math.sin(t), 0))
    me = bpy.data.meshes.new("screen"); me.from_pydata(pts, [], [tuple(range(len(pts)))]); L = me.uv_layers.new(name="UV")
    for li, lp in enumerate(me.loops): x, y, _ = pts[lp.vertex_index]; L.data[li].uv = (x / w + .5, y / h + .5)
    return S._link(me, "screen", mat)
zs = BD / 2 + .0022 + .005 + .0004; S.group(put(rounded_plane(SW, SH, SR, screen_mat(P["K"])), (0, 0, zs)), "screen")

# ---- Light. The first of the sun, low behind the desk; the lavender of the open sky from the upper left.
sun = S.area((P["sunx"], P["suny"], P["sunz"]), (P["cx"], P["cy"], 0), P["suns"], (255, 188, 146), P["sun"], size_y=P["suns"] * .7, name="sun", spread=1.2); sun.visible_glossy = False
S.group(sun, "sun")
key = S.area((P["keyx"], P["keyy"], P["keyz"]), (.2, -.2, 0), P["keys"], (178, 180, 250), P["key"], size_y=P["keys"] * 1.6, name="lavender", spread=1.4); S.group(key, "key")
# The window's long edge, seen only in the metal and the glass on the left.
S.group(S.softbox((-2.4, -1.5, .9), (.2, -.4, .06), .7, 2.4, (186, 188, 252), P["strip"], hard="right", falloff=.9, name="strip-l"), "key")

cam = S.camera((P["camx"], P["camy"], P["camz"]), (P["tx"], P["ty"], P["tz"]), lens=P["lens"], fstop=P["f"], focus=None)
cam.data.shift_y = P["top"] / 2 - H / W / 2  # the picture is cut from below: its top stays where a height of "top" widths would put it
def on(u, v): return M @ Vector(((u / 1170 - .5) * SW, (.5 - v / 2340) * SH, zs))
bpy.context.view_layer.update(); at_ = on(P["fu"], P["fv"]); view = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1)); cam.data.dof.focus_distance = (at_ - cam.location).dot(view)
from bpy_extras.object_utils import world_to_camera_view as wc
q = wc(s, cam, Vector((P["cx"], P["ey"], 0))); print("edge", round(1 - q.y, 4), [tuple(round(c, 3) for c in (wc(s, cam, on(u, v)).x, 1 - wc(s, cam, on(u, v)).y)) for u, v in ((0, 0), (1170, 0), (1170, 2340), (0, 2340))])
res = S.render_groups(out)
from PIL import Image
al = np.asarray(Image.open(out + ".beauty.png").convert("RGBA"))[..., 3].astype(np.float32) / 255; np.save(out + ".alpha.npy", al); json.dump(P, open(out + ".params.json", "w"))
print("saved", out, {k: float(v.mean()) for k, v in res.items()})
