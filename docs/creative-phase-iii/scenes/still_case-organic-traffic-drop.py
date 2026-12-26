"""A river gauge in still black water: the page's 467,200 clicks a month have become 291,700, so the water stands at 2.92 and the peach band at 4.67.
run.sh scenes/still_case-organic-traffic-drop.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, os, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("case-organic-traffic-drop", h=3.0, el=11, az=18, lens=85, ax=.62, ay=.75, blur=4, key=1, kaz=-74, kel=26, panel=1, paz=150, back=1, warm=0, ior=2.4, stain=1.4, px=.09, pr=2.0, pglow=.22, strip=1, saz=-96, bg=1, sw=.11, gaz=-21, gloss=.35, gw=.09, raz=62, right=1, drop=1, rx=1.85, dry=1)
if j.kind == "tall": vars(j.p).update(dict(h=3.55, ax=.45, ay=.885, az=16) | j.given)
def ease(path, a, b):
    """The tall picture's upper fifth goes back to the page's ground, as if the light ended there."""
    from PIL import Image
    if not st.tall or st.crop: return
    im = np.asarray(Image.open(path).convert("RGB")).astype(float); y = (np.arange(len(im)) + .5) / len(im); t = np.clip((y - a) / (b - a), 0, 1); t = (t * t * (3 - 2 * t))[:, None, None]; g = np.array(T.GROUND[st.name]); Image.fromarray(np.uint8(np.clip(g + (im - g) * t + np.random.default_rng(1).uniform(-.5, .5, im.shape) + .5, 0, 255))).save(path)
def backdrop(st, cx, cy, rx, ry, peak, k=1.0, far=60):
    """The studio's far wall: a breath of indigo behind the object, the page's ground everywhere else. Seen by the camera only."""
    for o in bpy.data.objects:
        if o.name.split(".")[0] in ("panel", "strip", "front", "dusk", "wet"): o.visible_camera = False
    h = T.Hand("backdrop"); w = h.at(space="Window"); x, y = h.node("SeparateXYZ", Vector=w), h.node("SeparateXYZ", out=1, Vector=w); sq = lambda v, c, r: h.math("POWER", h.math("ABSOLUTE", h.math("DIVIDE", h.math("SUBTRACT", v, c), r)), 2.0)
    g = h.math("EXPONENT", h.math("MULTIPLY", h.math("ADD", sq(x, cx, rx), sq(y, 1 - cy, ry)), -1.0)); left = h.range(x, .05, .42, 0, 1) if not st.tall else h.range(y, .98, .72, 0, 1) if 0 else h.range(y, .72, .98, 1, 0)
    col = h.mix(h.math("MULTIPLY", g, h.math("MULTIPLY", left, k)), st.ground, T.unfilm(peak)); h.l.new(h.node("Emission", Color=col, Strength=1.0), h.out.inputs[0]); c = bpy.context.scene.camera; m = c.matrix_world; q = lambda x, y: m @ Vector((x * far, y * far, -far)); o = T.mesh([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], [(0, 1, 2, 3)], h.m, "backdrop", smooth=False)
    for v in ("diffuse", "glossy", "transmission", "shadow", "volume_scatter"): setattr(o, "visible_" + v, False)
    c.data.clip_end = 1000; return o
p = j.p; LOW, WAS = 2.92, 4.67; W, Z0, Z1 = 1.12, -.5, 2.75; at = lambda n: n - LOW
TX = T.TEX + "case-organic-traffic-drop/"
def blur(a, s):
    k = np.exp(-.5 * (np.arange(-int(3 * s) - 1, int(3 * s) + 2) / s) ** 2); k /= k.sum(); r = len(k) // 2
    a = np.pad(a, ((r, r), (0, 0)), "edge"); a = np.stack([np.convolve(a[:, i], k, "valid") for i in range(a.shape[1])], 1); a = np.pad(a, ((0, 0), (r, r)), "edge"); return np.stack([np.convolve(a[i], k, "valid") for i in range(a.shape[0])], 0)
def fbm(rng, H, Wd, cy, cx, octs=5):
    from PIL import Image
    o = np.zeros((H, Wd), np.float32); k = 1; s = 0
    for i in range(octs):
        g = rng.random((max(2, int(cy * 2 ** i)) + 1, max(2, int(cx * 2 ** i)) + 1)).astype(np.float32); o += k * np.asarray(Image.fromarray(g).resize((Wd, H), Image.BICUBIC)); s += k; k *= .55
    return o / s
def art(q=800):
    from PIL import Image, ImageDraw, ImageFont
    H, Wd = int((Z1 - Z0) * q), int(W * q); im = Image.new("L", (Wd, H), 0); d = ImageDraw.Draw(im); Y = lambda n: H - (at(n) - Z0) * q; X = lambda x: (x + W / 2) * q
    rect = lambda x0, x1, n0, n1: d.rectangle([X(x0), Y(n1), X(x1), Y(n0)], fill=255)
    m, st = .085, .085; e = W / 2 - m; g = .055     # margin, stem of the E, gap from the middle
    f = ImageFont.truetype(T.FONTS + "inter-600.ttf", int(.40 * q / .727))
    for n in (2, 3, 4, 5):
        rect(-e, -e + st, n, n + .5); rect(e - st, e, n + .5, n + 1)
        for k in (0, .2, .4): rect(-e, -g, n + k, n + k + .1); rect(g, e, n + k + .5, n + k + .6)
        d.text((X((g + e) / 2), Y(n + .05)), str(n), font=f, fill=255, anchor="ms")
    ink = np.asarray(im, np.float32) / 255; r = np.random.default_rng(7); y = np.arange(H)[:, None] / q; z = Z1 - y + 0 * ink; edge = .02 * (fbm(r, 4, Wd, 1, 9)[:1] - .5)
    low = lambda t, s: 1 / (1 + np.exp((z + edge - t) / s)); top = at(WAS)
    film = low(top, .006) * (.20 + .30 * np.clip((top - z) / top, 0, 1)); streak = fbm(r, H, Wd, 2, 60, 4); cloud = fbm(r, H, Wd, 9, 5, 6); lines = np.zeros_like(ink)
    for t, k in ((top, .75), (top - .055, .30), (1.36, .34), (1.30, .20), (.93, .30), (.70, .42), (.655, .2), (.40, .36), (.20, .5)): dz = z + edge * (1 + 1.5 * k) - t; lines = np.maximum(lines, k * np.where(dz > 0, np.exp(-(dz / .0035) ** 2), np.exp(dz / (.030 + .03 * k))) * (.55 + .9 * (cloud - .25)))
    drip = np.zeros_like(ink); xs = np.arange(Wd) / q - W / 2
    for i in range(26):
        x0, s0, L, w = r.uniform(-W / 2, W / 2), r.uniform(.25, top), r.uniform(.12, .55), r.uniform(.005, .014); wob = .006 * np.sin(z * r.uniform(5, 11) + r.uniform(0, 6)); drip = np.maximum(drip, np.exp(-((xs[None] - x0 - wob) / w) ** 2) * np.clip((s0 - z) / .02, 0, 1) * np.clip((z - s0 + L) / L, 0, 1))
    algae = low(.10, .03) * (.35 + .7 * cloud); dirt = np.clip((film * (.45 + 1.1 * cloud) + lines + film * .8 * np.clip(streak * 2 - .9, 0, 1) + .16 * drip) * p.stain, 0, .92)
    rust = np.zeros_like(ink)
    for sx, sz in SCREWS:
        a = np.hypot(xs[None] - sx, z - sz); rust += np.exp(-(a / .062) ** 4) * .5 + np.exp(-((xs[None] - sx - .008 * np.sin(z * 9)) / .020) ** 2) * np.clip((sz - z) / .03, 0, 1) * np.exp(-np.clip(sz - z, 0, 9) / .20) * .6
    chip = np.zeros_like(ink)      # enamel is brittle: a few chips on the rim, down to the iron
    for i in range(14):
        cx, cz, a = r.choice((-1, 1)) * W / 2, r.uniform(0, Z1), r.uniform(.010, .034); n = fbm(np.random.default_rng(50 + i), 40, 40, 4, 4, 3)
        i0, i1 = int(max(0, (Z1 - cz - .06) * q)), int(min(H, (Z1 - cz + .06) * q)); c0, c1 = (0, int(.06 * q)) if cx < 0 else (Wd - int(.06 * q), Wd); nn = np.asarray(Image.fromarray(n).resize((c1 - c0, max(1, i1 - i0)), Image.BICUBIC)); dd = np.hypot((xs[c0:c1][None] - cx), (z[i0:i1, c0:c1] - cz) * .7); chip[i0:i1, c0:c1] = np.maximum(chip[i0:i1, c0:c1], np.clip((a * (.4 + 1.3 * nn) - dd) / .0025, 0, 1))
    lin = lambda c: np.array(S.rgb(c)); white = lin((226, 226, 236)); black = np.array((.006, .006, .009)); C = white * (1 - ink[..., None]) + black * ink[..., None]
    mud, green, iron = lin((84, 74, 70)), lin((15, 20, 24)), lin((74, 38, 28)); C = C * (1 - dirt[..., None]) + mud * (.15 + .85 * (1 - ink[..., None] * .9)) * dirt[..., None]; k = np.clip(algae, 0, .93)[..., None]; C = C * (1 - k) + green * k; k = np.clip(rust, 0, .8)[..., None]; C = C * (1 - k) + iron * k; k = chip[..., None]; C = C * (1 - k) + np.array((.012, .010, .011)) * k
    hgt = blur(ink, 2.2) * .35 + dirt * .25 * cloud + drip * .16 - chip * 1.2; rough = np.clip(.07 + .10 * cloud + .45 * dirt - .10 * drip * low(top, .01) + .25 * (1 - low(top, .01)) * .6 + .3 * chip, .05, .8)
    def img(name, a, data):
        b = bpy.data.images.new(name, Wd, H, float_buffer=True, is_data=data, alpha=False); px = np.ones((H, Wd, 4), np.float32); px[..., :3] = (a if a.ndim == 3 else a[..., None])[::-1]
        if not data: b.colorspace_settings.name = "Linear Rec.709"
        b.pixels.foreach_set(px.ravel()); b.update(); return b
    return img("face", C, False), img("height", hgt, True), img("rough", rough, True)
SCREWS = [(0, at(4.5)), (0, at(3.5)), (0, at(5.5))]

st = T.night(j.w, j.h, j.spp, size=3.0, at=(0, 0, .9), key=p.key, back=p.back, warm=p.warm, surface=False, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, 2.4, 1.5, 1.9, T.LAVENDER, 2.3 * p.key, mirror=False); T.box(st, "panel", p.paz, 30, 2.8, 1.6, 2.6, T.LAVENDER, .45 * p.panel, falloff=.95); T.lamp(st, "warm", 70, 14, 1.8, .4, 1.0, T.PEACH, .22 * p.warm); T.bpy.data.objects.remove(st.back); st.back = None; T.box(st, "dusk", 168, 16, 3.0, 3.6, 1.5, T.INDIGO, .5 * p.back, hard="left", falloff=.95); T.box(st, "strip", p.saz, 12, 1.6, p.sw, 2.6, T.LAVENDER, 36 * p.strip, hard="right", falloff=.9); T.box(st, "wet", p.gaz, 6, 1.6, p.gw, 2.4, T.LAVENDER, 15 * p.gloss, hard="left", falloff=.9); T.box(st, "strip.right", p.raz, 12, 1.6, .16, 2.6, (140, 138, 236), 15 * p.right, hard="right", falloff=.9)
h = T.Hand("black water", color=(.0012, .0012, .0022), rough=.004, spec=.5, ior=p.ior); x, y = h.node("SeparateXYZ", Vector=h.at()), h.node("SeparateXYZ", out=1, Vector=h.at()); sq = lambda v: h.math("MULTIPLY", v, v)
rr = h.math("SQRT", h.math("ADD", sq(h.math("SUBTRACT", x, p.rx)), sq(h.math("ADD", y, .85)))); h.set(normal=h.bump(h.math("MULTIPLY", h.math("SINE", h.math("MULTIPLY", rr, 36.0)), h.math("EXPONENT", h.math("MULTIPLY", sq(h.math("DIVIDE", h.math("SUBTRACT", rr, .15), .52)), -1.0))), .0018 * p.drop, 1.0))      # one drop has just fallen beside the staff
T._rim(h, st.ground, None if st.tall else (.03, .40), None if st.tall else (0, .07), (.02, .3)); water = T.mesh([(-90, -30, 0), (90, -30, 0), (90, 200, 0), (-90, 200, 0)], [(0, 1, 2, 3)], h.m, "water", smooth=False)
# the staff: enamelled iron, on an iron channel, on a pile
face, hgt, rgh = art(420 if j.q == "sketch" else 800); h = T.Hand("enamelled iron", spec=.5, coat=1, coat_ior=1.5); co = h.at((1 / W, 1 / (Z1 - Z0), 1), shift=(.5, .5, 0))
def tex(i): n = h.n.new("ShaderNodeTexImage"); n.image = i; n.interpolation = "Cubic"; n.extension = "EXTEND"; h.l.new(co, n.inputs[0]); return n.outputs[0]
c, g, b = tex(face), tex(rgh), h.bump(tex(hgt), .006, .7, h.bump(h.noise(1.6, 2, .4), .012, 1.0)); h.set(color=c, rough=g, coat_rough=g, normal=b, coat_normal=b)
up = Matrix.Rotation(math.pi / 2, 4, "X")
staff = S.rounded_slab(W, Z1 - Z0, .055, r=.06, bevel=.014, mat=h.m, name="staff"); staff.matrix_world = Matrix.Translation((0, 0, (Z0 + Z1) / 2)) @ up
iron = T.satin_black("iron", color=(.020, .020, .026), rough=.30, tooth=.004)
back = S.rounded_slab(W - .16, Z1 - Z0 + 1, .16, r=.02, bevel=.012, mat=iron, name="channel"); back.matrix_world = Matrix.Translation((0, .10, (Z0 + Z1) / 2 + .3)) @ up
for sx, sz in SCREWS:
    s = T.screw(.052, T.brushed_steel("bolt", grain="blasted", color=(.50, .49, .52), rough=.3), turn=20 + 70 * sz, dome=.42); s.matrix_world = Matrix.Translation((sx, -.029, sz)) @ up @ s.matrix_world
h = T.Hand("pile", color=(.016, .016, .021), spec=.5); z = h.node("SeparateXYZ", out=2, Vector=h.at()); rag = h.math("ADD", z, h.math("MULTIPLY", h.noise(2.2, 6, .6), .10)); wet = h.range(rag, at(WAS) + .035, at(WAS) + .065, 1, 0); run = h.noise(1, 3, .5, 0, h.at((8, 8, .6)))
h.set(rough=h.mix(wet, h.range(run, .3, .7, .42, .55), h.range(run, .35, .65, .035, .10)), color=h.mix(wet, (.007, .007, .010), h.mix(h.range(run, .4, .7, 0, 1), (.0022, .0022, .0034), (.005, .0045, .006))), normal=h.bump(h.math("ADD", h.noise(9, 4, .5), h.math("MULTIPLY", run, .5)), .010, .5))
pile = T.lathe([(p.pr, -1), (p.pr, 5)], h.m, seg=360, name="pile"); C = Vector((p.px, .19 + p.pr, 0)); pile.location = C; g = np.random.default_rng(3); zz = at(3.98)
rv = T.lathe([(.042, -.012), (.042, .004), (.038, .015), (.027, .027), (0, .033)], h.m, bevel=.006, seg=28, name="rivet"); bpy.context.collection.objects.unlink(rv)
def rivet(a, z, out): d = Vector((math.sin(math.radians(a)), -math.cos(math.radians(a)), 0)); o = rv.copy(); bpy.context.collection.objects.link(o); o.matrix_world = Matrix.Translation(C + d * (p.pr + out) + Vector((0, 0, z + g.normal(0, .004)))) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(g.uniform(0, 6), 4, "Z")
strap = T.lathe([(p.pr, zz - .19), (p.pr + .035, zz - .19), (p.pr + .035, zz + .19), (p.pr, zz + .19)], h.m, bevel=.010, seg=360, closed=True, name="strap"); strap.location = C
for k in range(-22, 23):
    for q in (-.11, .11): rivet(k * 5.2 + (2.6 if q > 0 else 0), zz + q, .035)
# where the water stood: a peach band around the staff, with its day
pe = T.enamel("peach", color=(250, 191, 184), glow=p.pglow, rough=.45, gloss=.1); zz = at(WAS); bw = .17
band = S.rounded_slab(W + .05, bw, .03, r=.02, bevel=.007, mat=pe, name="band"); 
w = T.words("Oct 1", "inter-600", cap=.088, depth=.008, chamfer=.001, align="left", mat=T.ink())
bpy.context.view_layer.update()
T.shift(w, -W / 2 + .06, -.044, .0151); me = bpy.data.meshes.new_from_object(band.evaluated_get(bpy.context.evaluated_depsgraph_get())); band.modifiers.clear(); band.data = me; T.cut(band, w); band.matrix_world = Matrix.Translation((0, -.040, zz + bw / 2)) @ up
for sx in (-1, 1): c = S.rounded_slab(.10, bw, .025, r=.004, bevel=.006, mat=pe, name="clasp"); c.matrix_world = Matrix.Translation((sx * (W / 2 + .016), .01, zz + bw / 2)) @ Matrix.Rotation(math.pi / 2, 4, "Z") @ up
T.cam(j.kind, (0, 0, 0), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(-.1, -.05, .8), blur=p.blur)
print("staff left", T.where((-W / 2, 0, 0)), "right", T.where((W / 2, 0, 0)), "band", T.where((0, 0, zz)), "4", T.where((.27, 0, at(4.2))), "3", T.where((.27, 0, at(3.2))))
# the water climbs a hair's breadth up everything that stands in it: a thin line of light around the staff
men = T.Hand("meniscus", color=(.002, .002, .003), rough=.02, spec=.5, ior=1.8).m; q = [(-W / 2 - .004, .03), (-W / 2 - .004, -.034), (W / 2 + .004, -.034), (W / 2 + .004, .03)]; T.tube([(x, y, .0) for x, y in q], .011, men, "meniscus", smooth=False)
backdrop(st, .70, .22, .50, .5, (15, 19, 64), p.bg)
T.finish(j.path, st)
ease(j.path, .10, .37)
