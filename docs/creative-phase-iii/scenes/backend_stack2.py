# One order through five layers: plates of optical glass, each lit by what is etched into it, joined by the order itself, a thread of warm light.
# Each layer is its own light group, so the page can send the light down through the glass.
# args: out w h spp [layout=wide|tall]
import sys, math, numpy as np; from lib import sky as S; import bpy
a = sys.argv[1:]; out, W, H, spp = a[0], int(a[1]), int(a[2]), int(a[3]); layout = a[4] if len(a) > 4 else "wide"
T = "/work/ascervon/render/tex/backend2/"
s = S.reset(w=W, h=H, samples=spp, threads=4)
S.world("dusk", gain=.5, camera_color=(.0022, .0022, .0031), floor=.010); S.world_group("env")
glass = S.optical_glass(density=.60, tint=(.77, .745, 1.0))
import os
w, h, d, gap = 3.3, 2.05, .12, float(os.environ.get("GAP", ".78"))
names = ["edge", "api", "queue", "workers", "db"]
bx, by = .78, -.10
warm = S.rgb((255, 206, 168))
top = 4 * gap + 1.25
for i, nm in enumerate(names):
    z = (4 - i) * gap; g = f"l{i}"
    S.rounded_slab(w, h, d, r=.16, bevel=.028, mat=glass, loc=(0, 0, z), name=nm)
    S.group(S.plane(w, h, S.glow_mat("frost", T + nm + ".png", S.rgb((150, 156, 232)), .22), loc=(0, 0, z + d / 2 + .0012), name="frost-" + nm), "env")
    S.group(S.plane(w, h, S.glow_mat("etch", T + nm + ".png", S.rgb((222, 218, 255)), 1.9), loc=(0, 0, z + d / 2 + .0022), name="etch-" + nm), g)
    # The thread: from just above this layer down to it. The first length comes in from outside the picture.
    z0, z1 = z + d / 2, (z + gap + d / 2 if i else top + 2.2)
    bpy.ops.mesh.primitive_cylinder_add(radius=.0036, depth=z1 - z0, location=(bx, by, (z0 + z1) / 2)); o = bpy.context.object; o.data.materials.append(S.principled("beam", color=(0, 0, 0), emission=warm, emission_k=11)); S.group(o, g)
    bpy.ops.mesh.primitive_cylinder_add(radius=.021, depth=.002, location=(bx, by, z + d / 2 + .003)); o = bpy.context.object; o.data.materials.append(S.principled("pool", color=(0, 0, 0), emission=warm, emission_k=9)); S.group(o, g)
    p = bpy.data.lights.new("p", "POINT"); p.energy = 7; p.color = warm; p.shadow_soft_size = .02; o = bpy.data.objects.new("p", p); bpy.context.collection.objects.link(o); o.location = (bx, by, z + .12); S.group(o, g)
floor = S.principled("floor", color=(.0016, .0016, .0026), rough=.62, spec=.22); S.plane(400, 400, floor, loc=(0, 0, -.74))
for o in (S.area((-5.4, 1.4, 5.2), (0, 0, 1.9), .8, (176, 180, 250), 260, size_y=6, name="lavender", spread=1.6),
          S.area((-.6, 6.4, 3.0), (.3, .6, 1.9), 4.6, (104, 98, 214), 88, size_y=1.8, name="indigo", spread=1.7),
          S.area((6.2, 2.6, 1.75), (0, 0, 1.7), .8, (250, 180, 148), 330, size_y=3.6, name="peach", spread=1.5)): S.group(o, "env")
V = eval(os.environ.get("CAM", "((-4.5, -9.0, 6.4), (-1.9, -.1, 1.62), 47)"))
if layout == "wide": S.camera(V[0], V[1], lens=V[2], fstop=9, focus=10.4)
else: S.camera(V[0], V[1], lens=V[2], fstop=9, focus=10.6)
S.group(S.softbox((3.7, 8.9, 6.9), (0, 0, 1.75), 2.5, 6.4, (196, 198, 252), 1.3), "env")
res = S.render_groups(out); S.light_passes(res, ["env"], [f"l{i}" for i in range(5)], out)
S.develop(sum(res.values()), out + ".all.png"); print("saved", out)
