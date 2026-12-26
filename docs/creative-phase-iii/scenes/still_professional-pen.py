"""A black fountain pen laid down on an engagement letter, its steel nib at the end of the signature. One lamp stands behind the desk to the left; its light runs out along the sheet, whose edges are in the picture. The line that was signed is printed in peach.
run.sh scenes/still_professional-pen.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, os, bpy, numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont
from lib import sky as S, still as T
j = T.job("professional-pen", el=38, az=0, h=1.94, ax=.765, ay=.515, lens=90, blur=8, roll=0, turn=13, pa=41, nroll=-14, key=1, back=.6, warm=.8, fill=1, xh=.053, bk=3.2, baz=0, bel=36, bw=.26, bh=3.2, nk=1.1, nel=45, naz=0, nw=1.2, nh=1.0, tone=.62, fx=.06, fy=0, kaz=-138, kel=30, spot=.95, sa=29, dist=6.2, sx=.40, sy=.38, mx=-.70, ind=.12, kk=.05, nib=.16, left=.35, foot=.96, head=2.2, desk=.3, lift=.05, soft=.42)
if j.kind == "tall": vars(j.p).update(dict(h=2.42, ax=.575, ay=.66, head=.30) | j.given)
if j.near: vars(j.p).update(dict(az=80, pa=70, el=28, h=1.15, foot=.5, ax=.76, ay=.62, sa=17, sx=-.1, sy=0, spot=1.1) | (dict(el=26, h=1.5, ax=.58, ay=.52, sa=20) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; j.spp = min(j.spp, 30); r = math.radians; I = lambda x, y, z=0: Matrix.Translation((x, y, z)); RX = lambda a: Matrix.Rotation(r(a), 4, "X"); RY = lambda a: Matrix.Rotation(r(a), 4, "Y"); RZ = lambda a: Matrix.Rotation(r(a), 4, "Z")
D = D_ = T.TEX + "professional-pen/"; exec(open(T.ROOT + "scenes/still_professional-pen_sign.py").read().split("if __name__")[0])
# ---- the letter: a whole sheet around the end of the signature, which is the origin
PW, PH, X0 = 4.4, 1.72 + p.head + p.foot, p.mx; XL, YL = X0 - p.left, -p.foot; PX = (1700 if j.near else 1150) if j.q == "final" else 620; SHEET = "letter-%s-%s%s.png" % (j.kind, j.q, "-near" * j.near)
def letter():
    """Printed words and, in the same skin of the paper, the signature: ink that has gone in, without any height."""
    SS = 2; K = PX * SS; W, H = int(PW * K), int(PH * K); im = Image.new("RGB", (W, H), (255, 255, 255)); d = ImageDraw.Draw(im); at = lambda x, y: ((x - XL) * K, (YL + PH - y) * K); F = lambda n, cap: ImageFont.truetype(T.FONTS + n + ".ttf", int(cap / .66 * K))
    body = F("news-text-400", .058)
    for y, s, dx in ((1.72, "Dear Mara,", 0), (1.50, "This letter sets out the work we have agreed.", 0), (1.28, "An independent valuation of the business", p.ind), (1.12, "Running the investor process", p.ind), (.90, "Legal documents stay with your counsel.", 0), (.68, "We’ll begin on the day this letter is signed.", 0)): d.text(at(X0 + dx, y), s, font=body, fill=(14, 14, 20), anchor="ls")
    d.text(at(X0, -.262), "Mara Ellison", font=F("news-text-500", .052), fill=(14, 14, 20), anchor="ls"); d.text(at(X0, -.372), "Finch Row Bakeries", font=F("news-text-400", .047), fill=(60, 60, 74), anchor="ls")
    a, b = at(X0, RULE + .0035), at(1.55, RULE - .0035); d.rectangle((a[0], a[1], b[0], b[1]), fill=(255, 176, 138)); im = im.resize((W // SS, H // SS), Image.LANCZOS); K = PX
    box = (-1.0, -.16, .06, .16); D = ink([(c - END, w, l) for c, w, l in strokes(nib=p.nib, scale=p.xh)], K, box)[..., None]; x, y = int((box[0] - XL) * K), int((YL + PH - box[3]) * K); a = np.asarray(im).astype(np.float32).copy(); q = a[y:y + D.shape[0], x:x + D.shape[1]]; a[y:y + D.shape[0], x:x + D.shape[1]] = q * (1 - D) + np.array((13, 15, 44)) * D; Image.fromarray(np.uint8(np.clip(a + .5, 0, 255))).save(D_ + SHEET)
END = np.array(END0) * p.xh; RULE = -END[1] - .040
letter()
st = T.night(j.w, j.h, j.spp, size=2.6, key=0, pool=0, back=p.back, warm=p.warm, boxes=0, fill=p.fill, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, 2.4, 2.0, 1.4, T.LAVENDER, 2.0 * p.key * p.kk)
d = bpy.data.lights.new("spot", "SPOT"); d.color = S.rgb(T.LAVENDER); d.spot_size = r(p.sa); d.spot_blend = 1.0; d.shadow_soft_size = p.soft; sp = bpy.data.objects.new("spot", d); bpy.context.collection.objects.link(sp); at_ = Vector((p.sx, p.sy, 0)); sp.location = at_ + T._dir(p.kaz, p.kel) * p.dist; S.look_at(sp, at_); d.energy = 3.4 * p.spot * 4 * math.pi ** 2 * p.dist ** 2      # the one lamp of the desk
q = next(n for n in st.floor.data.materials[0].node_tree.nodes if n.type == "BSDF_PRINCIPLED"); q.inputs["Base Color"].default_value = (.0085 * p.desk, .0085 * p.desk, .0115 * p.desk, 1); q.inputs["Specular IOR Level"].default_value = .40 * p.desk      # the desk drinks the light: only the sheet is lit
m = T.paper(D + SHEET, "letter", tooth=1.1, scale=1.4); b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .08; b.inputs["Sheen Weight"].default_value = 0
for n in list(m.node_tree.nodes):
    if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0
g = next(n for n in m.node_tree.nodes if n.type == "MIX" and n.blend_type == "MULTIPLY"); q = m.node_tree.nodes.new("ShaderNodeMix"); q.data_type = "RGBA"; q.blend_type = "MULTIPLY"; q.inputs[0].default_value = 1; q.inputs[7].default_value = (p.tone, p.tone * .97, p.tone * .93, 1); to = [l.to_socket for l in g.outputs[2].links]; m.node_tree.links.new(g.outputs[2], q.inputs[6]); [m.node_tree.links.new(q.outputs[2], t) for t in to]
ZP = .010; page = T.sheet(PW, PH, m, thick=ZP, wave=.006, lift={"bl": p.lift}, n=140, name="letter"); PG = RZ(p.turn); page.matrix_world = PG @ I(XL + PW / 2, YL + PH / 2)
def low(q):      # flat where the pen lies: the paper is only free at its margins
    x, y = q[:, 0] + XL + PW / 2, q[:, 1] + YL + PH / 2; f = np.clip(np.maximum(np.abs(x) - .8, np.abs(y - .1) - .55) / .5, 0, 1); q = q.copy(); q[:, 2] = ZP + (q[:, 2] - ZP) * f; return q
T.bend(page, low)
# ---- the pen, along +x from its tip
LN, RHO = .68, .150; ub = [0, .1, .25, .40, .55, .66, .72, .78, .85, 1]; hb = [.013, .028, .054, .088, .126, .147, .146, .131, .120, .118]
half = lambda u: np.interp(u, np.linspace(0, 1, 200), np.convolve(np.pad(np.interp(np.linspace(0, 1, 200), ub, hb), 9, "edge"), np.ones(19) / 19, "valid")); top = lambda u: -.018 + .118 * (1 - (1 - np.clip(u / .95, 0, 1)) ** 1.55)
def engraving():
    W, H, k = 2720, 1280, 4000; im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im); X = lambda u, s: (u * LN * k, H / 2 - s * k); us = np.linspace(.20, .90, 200)
    for off, wd in ((.020, 13), (.029, 6)):
        for sg in (-1, 1): d.line([X(u, sg * max(half(u) - off, .004)) for u in us if half(u) - off > .010], fill=255, width=wd, joint="curve")
    f = ImageFont.truetype(T.FONTS + "news-500.ttf", 210); t = Image.new("L", (300, 300), 0); ImageDraw.Draw(t).text((150, 150), "M", font=f, fill=255, anchor="mm"); t = t.rotate(-90); im.paste(t, (int(.755 * LN * k) - 150, H // 2 - 150), t)
    for u in (.655, .672): d.line([X(u + .03 * (abs(s) / .1) ** 1.5, s) for s in np.linspace(-.085, .085, 60)], fill=255, width=6)
    im.save(D + "nib.png")
if not os.path.exists(D + "nib.png") or j.q == "sketch": engraving()
nu, nv = 150, 41; u = np.linspace(0, 1, nu); v = np.linspace(-1, 1, nv); hw = half(u); th = hw[:, None] * v[None] / RHO; P = np.stack([np.broadcast_to(u[:, None] * LN, th.shape), RHO * np.sin(th), top(u)[:, None] - RHO * (1 - np.cos(th))], -1); i = np.arange((nu - 1) * nv).reshape(nu - 1, nv)[:, :-1].ravel(); fc = np.stack([i, i + nv, i + nv + 1, i + 1], 1)
h = T.Hand("nib steel", metal=1.0, color=(.66, .67, .70)); sc = h.scratches(5); uv = h.node("TexCoord", out=2); t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(D + "nib.png"); t.image.colorspace_settings.name = "Non-Color"; t.extension = "EXTEND"; h.l.new(uv, t.inputs[0]); e = h.node("SeparateColor", Color=t.outputs[0])
h.set(rough=h.math("ADD", h.math("ADD", .13, h.math("MULTIPLY", sc, .05)), h.math("MULTIPLY", e, .3)), color=h.mix(e, (.66, .67, .70), (.10, .10, .13)), normal=h.bump(h.math("SUBTRACT", 1.0, e), .0022, .8))
x = h.node("SeparateXYZ", Vector=h.at()); y = h.node("SeparateXYZ", out=1, Vector=h.at()); XH, RH = .575 * LN, .021; slit = h.math("MULTIPLY", h.math("LESS_THAN", h.math("ABSOLUTE", y), .0030), h.math("LESS_THAN", x, XH)); dx = h.math("SUBTRACT", x, XH); hole = h.math("LESS_THAN", h.math("ADD", h.math("MULTIPLY", dx, dx), h.math("MULTIPLY", y, y)), RH ** 2); gone = h.math("MAXIMUM", slit, hole)
tr = h.node("BsdfTransparent"); mx = h.n.new("ShaderNodeMixShader"); h.l.new(gone, mx.inputs[0]); h.l.new(h.p.outputs[0], mx.inputs[1]); h.l.new(tr, mx.inputs[2]); h.l.new(mx.outputs[0], h.out.inputs[0])
me = bpy.data.meshes.new("nib"); me.from_pydata(P.reshape(-1, 3).tolist(), [], fc[:, ::-1].tolist() if False else fc.tolist()); U = np.stack([np.broadcast_to(u[:, None], th.shape), .5 + th * RHO * 4000 / 1280], -1).reshape(-1, 2); me.uv_layers.new(name="UV").data.foreach_set("uv", U[fc.ravel()].astype(np.float32).ravel()); me.polygons.foreach_set("use_smooth", np.ones(len(fc), bool)); nib = S._link(me, "nib", h.m); so = nib.modifiers.new("t", "SOLIDIFY"); so.thickness = .013; so.offset = -1; bv = nib.modifiers.new("b", "BEVEL"); bv.width = .003; bv.segments = 2; bv.limit_method = "ANGLE"; bv.angle_limit = r(50)
steel = T.polished("trim", color=(.66, .67, .71), rough=.06); ball = T.lathe([(.0175 * math.sin(a), -.0175 * math.cos(a)) for a in np.linspace(0, math.pi, 24)], steel, bevel=0, seg=48, name="ball")
ebon = T.Hand("ebonite", color=(.004, .004, .005), rough=.34, spec=.4).m; res = T.Hand("resin", color=(.0016, .0016, .0024), rough=.4, spec=.2, coat=1.0, coat_rough=.018, coat_ior=1.55); sc = res.scratches(1.3); res.set(coat_rough=res.math("ADD", .018, res.math("MULTIPLY", sc, .035))); res = res.m
xs = np.unique(np.concatenate([np.linspace(.07, LN + .02, 60), np.arange(.33, .60, .0055)])); fr = np.interp(xs, [.07, .12, .30, .45, .70], [.010, .018, .058, .090, .100]) - np.where((xs > .33) & (np.round((xs - .33) / .0055).astype(int) % 4 < 2) & (xs < .58), .011, 0); a = np.arange(40) / 40 * math.tau; cz = top(xs / LN) - .016 - fr * .80
P = np.stack([np.broadcast_to(xs[:, None], (len(xs), 40)), fr[:, None] * np.cos(a), cz[:, None] + fr[:, None] * np.sin(a) * .8], -1); i = np.arange((len(xs) - 1) * 40).reshape(-1, 40); k = np.roll(i, -1, 1); feed = T.mesh(P.reshape(-1, 3).tolist(), np.stack([i, i + 40, k + 40, k], -1).reshape(-1, 4)[:, ::-1].tolist(), ebon, "feed", sharp=40)
AX = RY(90)      # lathes stand along z: lay them along +x
grip = T.lathe([(0, .600), (.128, .600), (.139, .606, .006), (.141, .630, .02), (.127, .70, .06), (.122, .86, .1), (.130, 1.05, .08), (.146, 1.165, .01), (.146, 1.20), (0, 1.20)], res, bevel=.004, seg=256, name="grip"); ring = T.lathe([(.10, 1.170), (.153, 1.170, .005), (.153, 1.212, .005), (.10, 1.212)], steel, bevel=.004, seg=256, closed=True, name="ring")
th_ = [(0, 1.20), (.143, 1.20)] + [q for k in range(4) for q in ((.143, 1.216 + k * .016, .002), (.150, 1.222 + k * .016, .002), (.150, 1.226 + k * .016, .002), (.143, 1.232 + k * .016, .002))] + [(.143, 1.29), (0, 1.29)]; thread = T.lathe(th_, res, bevel=.002, seg=256, name="thread")
barrel = T.lathe([(0, 1.285), (.160, 1.285, .006), (.171, 1.292, .01), (.178, 1.60, .3), (.184, 2.3, .6), (.180, 3.6, .6), (.150, 4.7, .3), (0, 4.9)], res, bevel=.01, seg=300, name="barrel"); band = T.lathe([(.15, 1.330), (.1745, 1.330, .003), (.1755, 1.352, .003), (.15, 1.352)], steel, bevel=.003, seg=256, closed=True, name="band")
tilt = math.degrees(math.asin((.184 - .0175 - .018) / 2.3)); PEN = I(0, 0, ZP) @ RZ(p.pa) @ I(0, 0, .0175 + .018) @ RY(-tilt) @ RX(p.nroll)
for o_, M in ((nib, I(0, 0)), (feed, I(0, 0)), (ball, I(.006, 0, -.018)), (grip, AX), (ring, AX), (thread, AX), (barrel, AX), (band, AX)): o_.matrix_world = PEN @ M
T.box(st, 'nibbox', 180 + p.az + p.naz, p.nel, 2.2, p.nw, p.nh, T.LAVENDER, p.nk, hard='right', falloff=.8)
# ---- light: one long strip that runs down the barrel
T.box(st, "panel", 180 + p.az + p.baz, p.el + p.bel, 2.4, p.bh, p.bw, T.LAVENDER, p.bk, hard="left", falloff=.7)
T.cam(j.kind, (0, 0, ZP), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=PEN @ Vector((p.fx, p.fy, .03)), blur=p.blur, roll=p.roll)
print("index sheet left low top", *[T.where(PG @ Vector(q)) for q in ((XL, YL, 0), (XL, YL + PH, 0), (XL, .9, 0))], "tip", T.where((0, 0, ZP)), "band", T.where(PEN @ Vector((1.06, 0, 0))), "barrel 2.3", T.where(PEN @ Vector((2.3, 0, 0))), "name", T.where(PG @ Vector((X0, -.262, 0))), "text", T.where(PG @ Vector((X0, .68, 0))))
T.finish(j.path, st)
