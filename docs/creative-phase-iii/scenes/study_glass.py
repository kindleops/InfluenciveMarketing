# Material study: five plates of optical glass, one above another, under the signature sky. The request's path passes through all five.
import sys, math; from lib import sky as S; import bpy
W = int(sys.argv[1]) if len(sys.argv) > 1 else 800; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 48; out = sys.argv[3] if len(sys.argv) > 3 else "/work/ascervon/render/out/study.png"
S.reset(w=W, h=int(W * .625), samples=spp, threads=3)
S.world("dusk", gain=1.3)
g = S.optical_glass(density=.25, tint=(.80, .84, 1.0))
frost = S.optical_glass(name="frost", density=.25, tint=(.80, .84, 1.0), rough=.22)
for i in range(5):
    S.rounded_slab(3.4, 2.2, .16, r=.22, bevel=.045, mat=g, loc=(0, 0, i * .62))
floor = S.principled("floor", color=(.006, .006, .010), rough=.28, spec=.6)
S.plane(40, 40, floor, loc=(0, 0, -.9))
S.area((-4.5, 2.5, 5), (0, 0, 1.2), 2.2, (150, 158, 236), 380, size_y=5, name="lav")
S.area((4.2, 3.2, .2), (0, 0, 1.2), 1.2, (244, 176, 148), 260, size_y=4, name="peach")
S.area((0, 5, 6), (0, 0, 1), 5, (222, 212, 252), 120, name="top")
beam = S.principled("beam", color=(1, 1, 1), emission=S.rgb((252, 218, 182)), emission_k=26)
bpy.ops.mesh.primitive_cylinder_add(radius=.012, depth=5.2, location=(.35, -.1, 1.3)); bpy.context.object.data.materials.append(beam)
S.camera((5.6, -7.2, 4.6), (0, 0, 1.15), lens=62, fstop=4.0)
S.render(out); print("saved", out)
