"""One blank sheet of paper, 8.5 by 7 in, seen from straight above, with its own shadow, on nothing.
run.sh scenes/ai_sheet.py <invoice|order|slip> out.png pxPerInch spp
The print is laid over it in the page, so the words stay sharp at any size. 1 unit = 1 inch.
"""
import sys, math
import bpy
import numpy as np
from lib import sky as S

kind, out, ppi, spp = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
W, H, M = 8.5, 7.0, 0.6  # sheet, and the margin its shadow needs
s = S.reset(w=round((W + 2 * M) * ppi), h=round((H + 2 * M) * ppi), samples=spp, transparent=True, look="None")
s.view_settings.view_transform = "Standard"; s.view_settings.exposure = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
s.render.image_settings.color_depth = "16"
s.cycles.use_denoising = True

TINT = {"invoice": (0.845, 0.84, 0.835), "order": (0.80, 0.815, 0.84), "slip": (0.845, 0.755, 0.45)}[kind]
SEED = {"invoice": 3, "order": 8, "slip": 21}[kind]
rng = np.random.default_rng(SEED)

# The sheet: a grid, bent the way paper bends. x right, y up, origin at its center.
nx, ny = 260, 214
x, y = np.meshgrid(np.linspace(-W / 2, W / 2, nx), np.linspace(-H / 2, H / 2, ny))
z = np.full_like(x, 0.012)
def waves(amp, lo, hi, n=7):
    a = np.zeros_like(x)
    for _ in range(n):
        k = rng.uniform(lo, hi); t = rng.uniform(0, math.tau); p = rng.uniform(0, math.tau)
        a += np.sin((x * math.cos(t) + y * math.sin(t)) * k + p) / n
    return a * amp
if kind == "invoice":
    yc = H / 2 - 3.18                      # folded once to fit its envelope: the crease stays down, the ends stand up
    d = np.abs(y - yc); soft = 0.022
    ramp = np.sqrt(d ** 2 + soft ** 2) - soft
    z += 0.050 * ramp + 0.003 * ramp ** 2
    z += waves(0.055, 0.5, 1.6) * np.clip(ramp / 1.2, 0, 1)
    # the lower left corner has been picked up a few times
    u = ((-W / 2 + 2.15) - x + (-H / 2 + 1.55) - y) / math.sqrt(2) - 0.62
    c = np.clip(u, 0, None); R = 2.7
    z += np.where(c > 0, R * (1 - np.cos(c / R)), 0)
    sh = np.where(c > 0, c - R * np.sin(c / R), 0) / math.sqrt(2)
    x = x + sh; y = y + sh
else:
    z += waves(0.024, 0.45, 1.3) + 0.024
    z += 0.004 * np.clip((-y - 1.2), 0, None) ** 2 * (1.0 if kind == "order" else 1.6)
z = np.maximum(z, 0.008)

verts = np.stack([x, y, z], -1).reshape(-1, 3)
idx = np.arange(nx * ny).reshape(ny, nx)
faces = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
me = bpy.data.meshes.new("sheet"); me.from_pydata(verts.tolist(), [], faces.tolist())
for p in me.polygons: p.use_smooth = True
mat = S.principled("paper", color=TINT, rough=0.92, spec=0.16)
# Stock: a slow mottle, as when you tilt a sheet to the light.
n, l = mat.node_tree.nodes, mat.node_tree.links
bsdf = next(k for k in n if k.type == "BSDF_PRINCIPLED")
tc = n.new("ShaderNodeTexCoord"); nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 26; nz.inputs["Detail"].default_value = 9; nz.inputs["Roughness"].default_value = 0.72
b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.22; b.inputs["Distance"].default_value = 0.006
l.new(tc.outputs["Object"], nz.inputs["Vector"]); l.new(nz.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], bsdf.inputs["Normal"])
o = bpy.data.objects.new("sheet", me); bpy.context.collection.objects.link(o); me.materials.append(mat)
sol = o.modifiers.new("t", "SOLIDIFY"); sol.thickness = 0.007; sol.offset = -1

# What it lies on only catches its shadow.
g = S.plane(40, 40, S.principled("ground", color=(0.5, 0.5, 0.5), rough=1, spec=0)); g.is_shadow_catcher = True

# One lamp, upper left, 42 degrees up; the room's own dusk; a low warm return.
S.world("dusk", gain=0.62, floor=0.10)
el, az, D = math.radians(42), math.radians(135), 120
key = (D * math.cos(el) * math.cos(az), D * math.cos(el) * math.sin(az), D * math.sin(el))
S.area(key, (0, 0, 0), 20, (250, 249, 255), 176000, name="key")
S.area((60, -52, 16), (0, 0, 0), 30, S.SKIES["dusk"][3], 12000, name="return")
S.camera((0, 0, 20), (0, 0, 0), ortho=max(W + 2 * M, H + 2 * M))
bpy.context.scene.camera.rotation_euler = (0, 0, 0)
S.render(out)
print("done", out)
