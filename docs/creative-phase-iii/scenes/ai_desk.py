"""The desk: black-stained oak at night, seen from straight above. A lamp off the upper left corner rakes the grain;
a little of the dusk sky lies on the lacquer; a low warm light comes back from the lower right.
run.sh scenes/ai_desk.py out.png w h spp [exposure]
"""
import sys, math, os
import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lib import sky as S

out, w, h, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
ev = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
T = "/work/ascervon/render/tex/ai/"
FW, FH = 16.0, 10.0      # inches of desk in frame, at 16:10
PX = 170                 # texture px to the inch

def wood():
    """Height and stain of one oak board, grain left to right."""
    rng = np.random.default_rng(11)
    tw, th = int((FW + 2) * PX), int((FH + 2) * PX)
    def smooth(shape, sx, sy):
        a = Image.fromarray(rng.normal(0, 1, (max(2, int(th / sy)), max(2, int(tw / sx)))).astype(np.float32))
        return np.asarray(a.resize((tw, th), Image.BICUBIC))
    yy = np.linspace(0, th / PX, th)[:, None] + 0.34 * smooth(None, 900, 380) + 0.09 * smooth(None, 420, 130)
    ring = 0.5 + 0.5 * np.sin(yy * 7.6 + 1.9 * np.sin(yy * 1.7 + 0.6) + 1.2 * np.sin(yy * 3.1)); early = np.clip((ring - 0.45) / 0.5, 0, 1) ** 1.4
    fine = smooth(None, 260, 2.2) * 0.5 + smooth(None, 120, 1.4) * 0.5
    im = Image.new("L", (tw * 2, th * 2), 0); d = ImageDraw.Draw(im)
    for _ in range(52000):
        x, y = rng.uniform(0, tw), rng.uniform(0, th); e = early[int(y), int(x)]
        if rng.uniform() > 0.16 + 0.84 * e: continue
        L = rng.gamma(2.2, 13) * (0.7 + e); dy = rng.normal(0, 0.012) * L
        v = rng.uniform(80, 255); wd = int(rng.choice([1, 2, 2, 3])); b = rng.uniform(-0.15, 0.15) * L
        for k, q in ((1.0, 1), (0.62, 1 + wd // 2), (0.36, 1 + wd)):   # a pore tapers to both ends
            d.line([(2 * (x + b * (1 - k) - k * L / 2), 2 * (y - dy * k)), (2 * (x + b * (1 - k) + k * L / 2), 2 * (y + dy * k))], fill=int(v * (0.55 + 0.45 * (1 - k))), width=q)
    pores = np.asarray(im.filter(ImageFilter.GaussianBlur(0.8)).resize((tw, th), Image.LANCZOS), float) / 255
    height = 0.62 + 0.10 * (ring - 0.5) + 0.05 * fine - 0.55 * pores
    stain = 1.0 + 0.22 * (0.5 - early) + 0.10 * fine - 0.55 * pores + 0.10 * smooth(None, 700, 500)
    Image.fromarray((np.clip(height, 0, 1) * 65535).astype(np.uint16)).save(T + "wood_h.png")
    Image.fromarray((np.clip(stain / 1.6, 0, 1) * 255).astype(np.uint8)).save(T + "wood_c.png")
if not os.path.exists(T + "wood_h.png") or "fresh" in sys.argv: wood()

s = S.reset(w=w, h=h, samples=spp, exposure=ev, look="AgX - Medium High Contrast")
s.render.image_settings.color_depth = "16"
m = S.principled("oak", rough=0.36, spec=0.42)
n, l = m.node_tree.nodes, m.node_tree.links; b = next(k for k in n if k.type == "BSDF_PRINCIPLED")
def tex(path, data):
    t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path); t.interpolation = "Cubic"
    if data: t.image.colorspace_settings.name = "Non-Color"
    return t
c, ht = tex(T + "wood_c.png", True), tex(T + "wood_h.png", True)
ramp = n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (0.0022, 0.0020, 0.0024, 1); ramp.color_ramp.elements[1].color = (0.040, 0.034, 0.038, 1)
ramp.color_ramp.elements[0].position = 0.12; ramp.color_ramp.elements[1].position = 0.95
l.new(c.outputs[0], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs["Base Color"])
rr = n.new("ShaderNodeMapRange"); rr.inputs[3].default_value = 0.62; rr.inputs[4].default_value = 0.30; l.new(ht.outputs[0], rr.inputs[0]); l.new(rr.outputs[0], b.inputs["Roughness"])
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.75; bp.inputs["Distance"].default_value = 0.030; l.new(ht.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
S.plane(FW + 2, FH + 2, m)

S.world("dusk", gain=0.10, floor=0.02)
S.area((-13.5, 9.5, 9.0), (-3.5, 2.0, 0), 4.2, (206, 208, 255), 5200, name="lamp")
S.area((15, -9.5, 2.6), (6, -4, 0), 3.0, S.SKIES["dusk"][3], 420, name="return")
S.camera((0, 0, 46), (0, 0, 0), lens=36 * 46 / FW)
bpy.context.scene.camera.rotation_euler = (0, 0, 0)
S.render(out)
print("done", out)
