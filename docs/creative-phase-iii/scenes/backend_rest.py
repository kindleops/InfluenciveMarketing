# The last plate of the back end, close: seven orders etched in the glass, and the one we followed, saved once, still warm.
# The film is transparent: the sky behind is the page's own. The glass bends a sky with the same colors.
# Light groups: env (sky and lamps), etch (the cold rows), order (the warm row, its lamp and the end of the thread).
# args: out w h spp [layout=wide|tall] [key=value …]
import sys, math, numpy as np; from lib import sky as S; import bpy
a = sys.argv[1:]; out, W, H, spp = a[0], int(a[1]), int(a[2]), int(a[3]); layout = a[4] if len(a) > 4 else "wide"
P = dict(cx=-3.05, cy=-4.7, cz=2.35, tx=.02, ty=.06, tz=.0, lens=50, f=5.6, w=3.6, h=2.25, d=.18, sky=1.0, etch=.42, warm=1.5, lamp=2.2, lav=60, ind=26, pea=80, box=.42, dens=1.7, tr=.74, rowk=.4, tilt=0.0, roll=0.0)
if layout == "tall": P.update(cx=-2.2, cy=-5.0, cz=3.0, tx=-.35, ty=-.02, lens=62)
for kv in a[5:]: k, v = kv.split("="); assert k in P, k; P[k] = float(v)
T = "/work/ascervon/render/tex/rest/"
s = S.reset(w=W, h=H, samples=spp, threads=4, transparent=True, look="None"); s.view_settings.view_transform = "Standard"
def env(w=1024, h=512):
    y, x = np.mgrid[0:h, 0:w]; az = (x / w - .25) * 2 * np.pi; az = np.degrees((az + np.pi) % (2 * np.pi) - np.pi); el = np.degrees((.5 - (y + .5) / h) * np.pi)
    c = lambda r, g, b, k=1: np.array(S.rgb((r, g, b))) * k
    st = [(-90, c(240, 178, 150, .55)), (-48, c(246, 184, 154, 1.0)), (-34, c(214, 166, 186, .95)), (-24, c(150, 158, 236, .85)), (-10, c(84, 98, 200, .7)), (4, c(46, 56, 140, .5)), (20, c(24, 26, 62, .4)), (50, c(12, 12, 26, .35)), (90, c(8, 8, 14, .3))]
    im = np.stack([np.interp(el, [e for e, _ in st], [q[i] for _, q in st]) for i in range(3)], -1) * P["sky"]
    img = bpy.data.images.new("env", w, h, float_buffer=True, is_data=True); px = np.ones((h, w, 4), dtype=np.float32); px[..., :3] = im[::-1]; img.pixels.foreach_set(px.ravel()); return img
wd = bpy.data.worlds.new("w"); s.world = wd; wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links; n.clear()
o_ = n.new("ShaderNodeOutputWorld"); bg = n.new("ShaderNodeBackground"); ev = n.new("ShaderNodeTexEnvironment"); ev.image = env(); l.new(ev.outputs[0], bg.inputs[0]); l.new(bg.outputs[0], o_.inputs[0]); S.world_group("env")
glass = S.optical_glass(density=P["dens"], tint=(P["tr"], P["tr"] - .02, .97))
w, h, d = P["w"], P["h"], P["d"]; warm = S.rgb((255, 206, 168))
S.rounded_slab(w, h, d, r=.17, bevel=.034, mat=glass, loc=(0, 0, 0), name="plate"); z = d / 2
S.group(S.plane(w, h, S.glow_mat("cold", T + "rest.png", S.rgb((206, 206, 255)), P["etch"]), loc=(0, 0, z + .0016), name="cold"), "etch")
S.group(S.plane(w, h, S.glow_mat("row", T + "row.png", warm, P["warm"]), loc=(0, 0, z + .0018), name="row"), "order")
S.group(S.plane(w, h, S.glow_mat("rowcold", T + "row.png", S.rgb((206, 206, 255)), P["etch"] * P["rowk"]), loc=(0, 0, z + .0014), name="rowcold"), "etch")
bx, by = (104 / 2400 - .5) * w, (.5 - (132 + 154 * 4 + 77) / 1500) * h
bpy.ops.mesh.primitive_cylinder_add(radius=.020, depth=.002, location=(bx, by, z + .003)); o = bpy.context.object; o.data.materials.append(S.principled("pool", color=(0, 0, 0), emission=warm, emission_k=9)); S.group(o, "order")
for x, e in ((bx, 1.0), (bx + .75, .5), (bx + 1.9, .45)):
    p = bpy.data.lights.new("p", "POINT"); p.energy = P["lamp"] * e; p.color = warm; p.shadow_soft_size = .02; o = bpy.data.objects.new("p", p); bpy.context.collection.objects.link(o); o.location = (x, by, z + .10); o.visible_glossy = False; o.visible_transmission = False; S.group(o, "order")
for o in (S.area((-4.6, 1.6, 3.6), (0, 0, 0), .8, (176, 180, 250), P["lav"], size_y=5, name="lavender", spread=1.6),
          S.area((-.4, 5.2, 2.2), (.2, .5, 0), 4.2, (120, 116, 226), P["ind"], size_y=1.6, name="indigo", spread=1.7),
          S.area((4.8, 1.2, .6), (0, 0, 0), .8, (250, 184, 152), P["pea"], size_y=3.4, name="peach", spread=1.5)): S.group(o, "env")
S.camera((P["cx"], P["cy"], P["cz"]), (P["tx"], P["ty"], P["tz"]), lens=P["lens"], fstop=P["f"], focus=None)
from mathutils import Vector
cam = bpy.context.scene.camera; v = Vector((P["tx"], P["ty"], 0)) - cam.location; m = Vector((v.x, v.y, -v.z)).normalized()  # where a reflected ray goes
if P["box"]: S.group(S.softbox(tuple(Vector((P["tx"] - .55, P["ty"], 0)) + m * 6.5), (0, 0, 0), 2.0, 5.2, (196, 198, 252), P["box"]), "env")
res = S.render_groups(out)
from PIL import Image, ImageFilter
al = np.asarray(Image.open(out + ".beauty.png").convert("RGBA"))[..., 3].astype(np.float32) / 255
np.save(out + ".alpha.npy", np.asarray(al, dtype=np.float32)); print("alpha", al.min(), al.max(), al.mean())
# Straight alpha: the plate and its cold rows; then what the order adds, for plain addition.
A = np.clip(al, 0, 1)[..., None]; st = lambda x: np.where(A > .004, x / np.maximum(A, .004), 0).astype(np.float32)
from PIL import Image
base = res["env"] + res["etch"]; S.develop(st(base), out + ".b.png"); S.develop(st(base + res["order"]), out + ".o.png")
b = np.asarray(Image.open(out + ".b.png").convert("RGB")); o2 = np.asarray(Image.open(out + ".o.png").convert("RGB")); al8 = np.round(A[..., 0] * 255).astype(np.uint8)
Image.fromarray(np.dstack([b, al8]), "RGBA").save(out + ".plate.png")
od = np.clip((o2.astype(np.int16) - b) * A, 0, 255).astype(np.float32); k = W / 1000  # the lens spreads a bright thing a little
soft = lambda q: np.stack([np.asarray(Image.fromarray(np.clip(od[..., c], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q * k))).astype(np.float32) for c in range(3)], -1)
od = od + soft(3) * .55 + soft(11) * .75 + soft(34) * .9; Image.fromarray(np.clip(od, 0, 255).astype(np.uint8)).save(out + ".order.png")
# A look at both over the page's sky.
yy, xx = np.mgrid[0:H, 0:W]; t = yy / H; g = [np.array(c, float) for c in ((22, 24, 52), (62, 76, 176), (150, 158, 236), (244, 176, 148), (252, 218, 182))]
bgc = np.where((t < .5)[..., None], g[0] + (g[1] - g[0]) * (t / .5)[..., None], g[1] + (g[2] - g[1]) * ((t - .5) / .5)[..., None])
dd = np.hypot((xx / W - .64) / 1.2, (yy / H - 1.14) / .82); wm = np.clip(1 - dd / .62, 0, 1)[..., None]; bgc = bgc * (1 - wm) + g[3] * wm
over = b * A + bgc * (1 - A) + np.asarray(Image.open(out + ".order.png")).astype(float); Image.fromarray(np.clip(over, 0, 255).astype(np.uint8)).save(out + ".over.png"); print("done", out)
