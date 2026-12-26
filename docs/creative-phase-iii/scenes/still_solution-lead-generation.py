"""A brass letter plate on a black lacquered door; an envelope from Haldmoor Freight is halfway through, and the light of the room behind comes out over it.
The door lies flat (its face is z = 0, up on the door is +y, out of it is +z); the camera is set by yaw and pitch against the door and keeps it upright.
run.sh scenes/still_solution-lead-generation.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from lib import sky as S, still as T
j = T.job("solution-lead-generation", yaw=-32, pitch=9, h=2.75, tx=-2.2, ty=0, ax=.42, ay=.47, lens=62, blur=7, roll=0, key=1, warm=1, room=1, bk=1, bw=1.5, bh=1.3, byaw=0, bpit=0, fill=1, rim0=.10, rim1=.46, skew=9, sag=1, slope=30, flap=80, xe=.12, out=1.28, fx=-.7, fy=-.2, fz=.35, cap=.33, side=1, door=1, age=.12, envk=1, lx=2.4, lip=6, bc=.35, dbox=1)
if j.kind == "tall": vars(j.p).update(dict(h=4.35, ax=.115, ay=.60, tx=-2.2, ty=0) | j.given)
p = j.p; j.spp = min(j.spp, 32); st = T.night(j.w, j.h, j.spp, size=3.0, at=(-.4, 0, 0), surface=False, key=.001, back=.001, warm=.001, boxes=0, fill=.45 * p.fill, crop=j.crop)
r = math.radians; I = lambda x, y, z=0: Matrix.Translation((x, y, z))
def way(x, y, z): d = Vector((x, y, z)).normalized(); return math.degrees(math.atan2(d.x, -d.y)), math.degrees(math.asin(d.z))      # a direction seen from the door, as the studio's az and el
def polar(yaw, pitch): return Vector((math.sin(r(yaw)) * math.cos(r(pitch)), math.sin(r(pitch)), math.cos(r(yaw)) * math.cos(r(pitch))))
def rect(w, h, rad, seg=14):
    P, N = [], []
    for cx, cy, a0 in ((w / 2 - rad, h / 2 - rad, 0), (-w / 2 + rad, h / 2 - rad, 90), (-w / 2 + rad, -h / 2 + rad, 180), (w / 2 - rad, -h / 2 + rad, 270)):
        for k in range(seg + 1): a = r(a0 + 90 * k / seg); P.append((cx + rad * math.cos(a), cy + rad * math.sin(a))); N.append((math.cos(a), math.sin(a)))
    return np.array(P), np.array(N)
def solid(PN, levels, mat, name, ring=False, sharp=32):
    P, N = PN; n = len(P); V = np.concatenate([np.c_[P - N * q, np.full(n, z)] for z, q in levels]); m = len(levels); i = np.arange(n); k = (i + 1) % n; F = []
    for a in range(m if ring else m - 1): b = (a + 1) % m; F += np.stack([a * n + i, a * n + k, b * n + k, b * n + i], 1).tolist()
    if not ring: F += [list(range(n))[::-1], list(range((m - 1) * n, m * n))]
    return T.mesh(V, F, mat, name, sharp=sharp)
# ---- the door: many coats of black, moldings around the panels above and below the plate
h = T.Hand("door lacquer", color=(.0040 * p.door, .0040 * p.door, .0062 * p.door), rough=.42, spec=.26, coat=1.0, coat_ior=1.5); sm = h.smudge(.7); sc = h.scratches(.8)
h.set(coat_rough=h.math("ADD", h.range(sm, 0, 1, .06, .13), h.math("MULTIPLY", sc, .05)), coat_normal=h.bump(h.noise(7, 2, .4), .0006, .8)); T._rim(h, st.ground, None if st.tall else (p.rim0, p.rim1), None if st.tall else (.0, .10), (.14, .34) if st.tall else None); lac = h.m
SX, SY, SW, SH = 0, -.20, 3.2, .50      # the slot
door = T.mesh([(-30, -30, -.5), (30, -30, -.5), (30, 30, -.5), (-30, 30, -.5), (-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], lac, "door", smooth="flat")
wood = T.Hand("inside of the door", color=(.030, .017, .010), rough=.6, spec=.3).m
hole = solid(rect(SW + .10, SH + .12, .03), [(-.6, 0), (.05, 0)], wood, "hole"); T.shift(hole, SX, SY, 0); T.cut(door, hole)
prof = [(-.02, 0), (.030, 0), (.045, .012), (.050, .030), (.050, .045), (.085, .055), (.120, .085), (.132, .120), (.125, .155), (.095, .185), (.050, .200), (.028, .215), (.028, .25), (-.02, .25)]
for y in (1.62 + 2.2, -1.72 - 2.2): m = solid(rect(8.6, 4.4, .02, 3), prof, lac, "molding", ring=True, sharp=40); T.shift(m, 1.0, y, 0)
# ---- the plate
ink = T.ink(); brass = T.brass("plate", age=p.age, rough=.15); pol = T.brass("bright brass", rough=.08); PW, PH, PY = 4.7, 1.78, .06
plate = solid(rect(PW, PH, .07), [(-.004, 0), (.040, 0), (.052, .010), (.060, .026), (.084, .040), (.098, .062), (.098, .078), (.084, .096), (.066, .104), (.060, .112)], brass, "plate"); T.shift(plate, 0, PY, 0); Z = .060
f = 0.0; tool = solid(rect(SW, SH, .045), [(-.1, 0), (Z - .034, 0), (Z - .020, -.004), (Z, -.030), (Z + .05, -.030)], pol, "slot"); T.shift(tool, SX, SY, 0)
XL = -SW / 2 - .02; name = T.words("Inquiries", "news-500", cap=p.cap, depth=.016, chamfer=.0045, track=.018, mat=ink); print("word", name["width"]); T.shift(name, XL, .275, Z)
T.cut(plate, [tool, name])
seat = T.lathe([(.108, 0), (.108, .012), (.098, .020, .006), (.088, .012), (.088, 0)], pol, bevel=0, seg=96, closed=True) if False else None
for x, t in ((-PW / 2 + .36, 12), (PW / 2 - .36, 4)):
    b = T.lathe([(0, 0), (.115, 0), (.115, .012, .006), (.100, .024, .01), (.055, .046, .03), (0, .052)], pol, bevel=0, seg=128, name="bolt"); b.matrix_world = I(x, SY, Z - .001)
    s = T.screw(.052, pol, "slot", turn=t, dome=.18, loc=(x, SY, Z + .040))
# ---- the flap, swung into the door
fl = solid(rect(SW - .05, SH + .02, .03), [(-.040, .006), (-.034, 0), (-.008, 0), (0, .010)], brass, "flap"); T.shift(fl, 0, -(SH + .02) / 2, 0); fl.matrix_world = I(SX, SY + SH / 2 - .004, .012) @ Matrix.Rotation(r(p.flap), 4, "X")
# ---- the envelope: drawing first (color and height), then the paper
EW, EH = 2.52, 1.80; Q = 1000; W, H = int(EW * Q), int(EH * Q); rng = np.random.default_rng(5); X = lambda v: int(round(v * Q))
art = Image.new("RGB", (W, H), (237, 234, 228)); relief = Image.new("L", (W, H), 0); fnt = lambda n, px: ImageFont.truetype(T.FONTS + n + ".ttf", px)
def typed(x, y, s, px, font="mono-500", ink=(26, 25, 34)):
    """A typewriter: every letter struck on its own, a little high or low, a little strong or weak."""
    f = fnt(font, px * 2); adv = f.getlength("M") / 2 * .98
    for c in s:
        if c != " ":
            g = Image.new("L", (px * 2, px * 4), 0); ImageDraw.Draw(g).text((px // 2, px * 3), c, font=f, fill=255, anchor="ls"); g = g.rotate(float(rng.normal(0, .5)), Image.BICUBIC).resize((px, px * 2), Image.LANCZOS)
            n = Image.fromarray((np.clip(rng.normal(.93, .10, (px // 2, px // 4)), .55, 1) * 255 * rng.uniform(.88, 1)).astype(np.uint8)).resize((px, px * 2), Image.BICUBIC); g = ImageChops.multiply(g, n); pos = (int(x - px // 4), int(y - px * 1.5 + rng.normal(0, px * .012)))
            art.paste(ink, pos, g); relief.paste(0, pos, g.point(lambda v: 0))
        x += adv
TX = .17; typed(X(TX), X(.985), "From Haldmoor Freight", X(.156)); typed(X(TX), X(1.215), "Head of People", X(.156)); typed(X(TX), X(1.445), "To Cindral", X(.156))
# the stamp: peach, a sun over a horizon in engraved lines, perforated; then the postmark over it
sw, sh = .46, .56; sx, sy = EW - .17 - sw, .17; q = 4; s = Image.new("RGB", (X(sw) * q, X(sh) * q), (240, 160, 122)); d = ImageDraw.Draw(s); w, hh = s.size; b = int(.035 * Q * q); d.rectangle((0, 0, w, hh), fill=(243, 226, 212)); d.rectangle((b, b, w - b, hh - b), fill=(240, 160, 122)); hz = int(hh * .62); cx = w // 2
for k in range(9): rr = int((.055 + k * .026) * Q * q); d.arc((cx - rr, hz - rr, cx + rr, hz + rr), 180, 360, fill=(250, 214, 190) if k else (250, 214, 190), width=int((.011 - k * .0009) * Q * q))
rr = int(.045 * Q * q); d.pieslice((cx - rr, hz - rr, cx + rr, hz + rr), 180, 360, fill=(252, 226, 206))
for k in range(8): y = hz + int((.012 + .004 * k * k * .6 + k * .012) * Q * q); d.line((b, y, w - b, y), fill=(206, 112, 82), width=int(.0045 * Q * q)) if y < hh - b else None
d.rectangle((0, 0, w, b), fill=(243, 226, 212)); d.rectangle((0, hh - b, w, hh), fill=(243, 226, 212)); d.rectangle((0, 0, b, hh), fill=(243, 226, 212)); d.rectangle((w - b, 0, w, hh), fill=(243, 226, 212)); mk = Image.new("L", s.size, 255); d = ImageDraw.Draw(mk); g = .0105 * Q * q
for along, across in ((w, hh), (hh, w)):
    n = round(along / (.040 * Q * q))
    for k in range(n + 1):
        c = along * k / n
        for e in (0, across): a, b2 = (c, e) if along is w else (e, c); d.ellipse((a - g, b2 - g, a + g, b2 + g), fill=0)
s = s.resize((X(sw), X(sh)), Image.LANCZOS); mk = mk.resize(s.size, Image.LANCZOS); sha = Image.new("L", (W, H), 0); sha.paste(mk, (X(sx) + 3, X(sy) + 4)); sha = sha.filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * .30)); art.paste((60, 50, 60), (0, 0), sha); art.paste(s, (X(sx), X(sy)), mk); relief.paste(255, (X(sx), X(sy)), mk)
pm = Image.new("L", (W, H), 0); d = ImageDraw.Draw(pm); cx, cy, R = X(sx - .10), X(sy + .43), X(.215)
for rr, w2 in ((R, 7), (int(R * .66), 4)): d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), outline=255, width=w2)
d.text((cx, cy), "9:10", font=fnt("inter-text-600", X(.095)), fill=255, anchor="mm")
for k in range(5):
    pts = [(cx + R + 6 + t, cy - R * .62 + k * R * .31 + 10 * math.sin(t / 34 + .3)) for t in range(0, X(.62), 3)]; d.line(pts, fill=255, width=6, joint="curve")
for i, c in enumerate("OHIO"): a = r(-27 + 18 * i); g = Image.new("L", (120, 120), 0); ImageDraw.Draw(g).text((60, 60), c, font=fnt("inter-text-600", X(.058)), fill=255, anchor="mm"); g = g.rotate(-math.degrees(a), Image.BICUBIC); k = .83 * R; pm.paste(255, (int(cx + k * math.sin(a)) - 60, int(cy - k * math.cos(a)) - 60), g)
wear = Image.fromarray((np.clip(np.random.default_rng(2).normal(.62, .32, (H // 9, W // 9)), .12, 1) * 235).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2)); pm = ImageChops.multiply(pm.filter(ImageFilter.GaussianBlur(1.1)), wear); art.paste((38, 34, 62), (0, 0), pm)
TEX = T.TEX + "solution-lead-generation/"; tag = j.kind + j.q + j.tag; art.save(TEX + f"art-{tag}.png"); relief.filter(ImageFilter.GaussianBlur(1.6)).save(TEX + f"relief-{tag}.png")
h = T.Hand("envelope", rough=.90, spec=.16); t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TEX + f"art-{tag}.png"); t.interpolation = "Cubic"; t.extension = "EXTEND"; t2 = h.n.new("ShaderNodeTexImage"); t2.image = bpy.data.images.load(TEX + f"relief-{tag}.png"); t2.image.colorspace_settings.name = "Non-Color"; t2.interpolation = "Cubic"; t2.extension = "EXTEND"
b = h.n.new("ShaderNodeBump"); h.l.new(t2.outputs[0], b.inputs["Height"]); b.inputs["Distance"].default_value = .006; b.inputs["Strength"].default_value = .8
fib = h.noise(1.0, 3, .6, .8, h.at((26, 190, 26), 24)); fine = h.noise(150, 4, .7); k = p.envk; lay = h.noise(1.0, 2, .5, 0, h.at((1, 1, 400)))
h.set(color=h.node("Mix", {"data_type": "RGBA", "blend_type": "MULTIPLY"}, out=2, i_0=1.0, i_6=t.outputs[0], i_7=h.mix(h.range(h.noise(4, 5, .6), .3, .7, 0, 1), (.90 * k, .895 * k, .885 * k), (.97 * k, .97 * k, .97 * k))), normal=h.bump(h.math("ADD", h.math("MULTIPLY", fine, .7), h.math("MULTIPLY", fib, .5)), .0030, .5, b.outputs[0])); paper = h.m
OUT, IN = p.out, EH - p.out; Ln = 400; S0 = np.linspace(-1.6, 2.2, Ln); slope = np.radians(p.slope + p.sag * (np.clip(S0, 0, 2) * 13 + np.clip(S0, -2, 0) * 4)); ds = S0[1] - S0[0]; cz = np.cumsum(np.cos(slope)) * ds; cy_ = -np.cumsum(np.sin(slope)) * ds; o0 = np.interp(0, S0, cz), np.interp(0, S0, cy_); cz -= o0[0]; cy_ -= o0[1]
LIP = (SY - SH / 2 - .012, Z - .004); nu, nv = 150, 110; g1 = lambda n: .5 - .5 * np.cos(np.linspace(0, math.pi, n)); U, Vv = np.meshgrid(g1(nu), g1(nv)); ue, ve = np.minimum(U, 1 - U) * EW, np.minimum(Vv, 1 - Vv) * EH; e = np.minimum(ue, ve); q0 = np.clip(e / .45, 0, 1); fat = .0060 + .026 * q0 * q0 * (3 - 2 * q0)      # the folded letter inside
a, c = (U - .5) * EW, -IN + (1 - Vv) * EH; ph = r(p.skew); x = a * math.cos(ph) - c * math.sin(ph); ss = a * math.sin(ph) + c * math.cos(ph) + .012 * np.sin(a * 2.1 + .4) * 0; z0, y0, sl = np.interp(ss, S0, cz), np.interp(ss, S0, cy_), np.interp(ss, S0, slope); wv = .010 * np.sin(a * 1.7 + 1.1) * np.clip(ss, 0, 1)      # Vv 0: the outer edge (bottom of the writing)
def lay_(t): d = t + .026 + wv; return np.stack([p.xe + x, LIP[0] + y0 + d * np.cos(sl), LIP[1] + z0 + d * np.sin(sl)], -1).reshape(-1, 3)
Vt = np.concatenate([lay_(fat), lay_(-fat * .3)]); n = nu * nv; idx = np.arange(n).reshape(nv, nu); q = lambda I_: np.stack([I_[:-1, :-1], I_[:-1, 1:], I_[1:, 1:], I_[1:, :-1]], -1).reshape(-1, 4); F = q(idx).tolist() + (q(idx)[:, ::-1] + n).tolist(); bd = np.r_[idx[0, :], idx[1:, -1], idx[-1, -2::-1], idx[-2:0:-1, 0]]; bk = np.roll(bd, -1); F += np.stack([bk, bd, bd + n, bk + n], 1).tolist()
env = T.mesh(Vt, F, paper, "envelope", sharp=50); uv = env.data.uv_layers.new(name="UVMap"); li = np.empty(len(env.data.loops), np.int32); env.data.loops.foreach_get("vertex_index", li); uvs = np.stack([U.ravel(), Vv.ravel()], 1); uvs = np.concatenate([uvs, uvs * 0 + (.5, .02)]); uv.data.foreach_set("uv", uvs[li].astype(np.float32).ravel())
nf = np.empty(len(env.data.polygons) * 3, np.float32); env.data.polygons.foreach_get("normal", nf); up = nf.reshape(-1, 3)[len(q(idx)) // 2]; print("face up", up)
# ---- the room behind: a warm hall, and its lamp
hh = T.Hand("hall", color=(0, 0, 0)); co = hh.at(); hx = hh.node("SeparateXYZ", Vector=co); hy = hh.node("SeparateXYZ", out=1, Vector=co)
lampg = hh.math("MULTIPLY", hh.range(hh.math("ABSOLUTE", hh.math("SUBTRACT", hx, p.lx)), 0, 1.5, 1, .10), hh.range(hy, -2.2, .4, .12, 1.0))      # a lamp somewhere down the hall, a dark floor
hall = hh.set(emit=hh.mix(lampg, S.rgb((214, 98, 50)), S.rgb((255, 186, 132))), emit_k=hh.math("MULTIPLY", lampg, 1.5 * p.room)).m; T.mesh([(-8, -5, -3.5), (8, -5, -3.5), (8, 5, -3.5), (-8, 5, -3.5)], [(0, 1, 2, 3)], hall, "hall")
l = S.area((.2, .16, -1.25), (.2, -.42, .5), 3.4, (255, 170, 118), 60 * p.warm, size_y=.5, name="hall lamp"); l = S.area((1.75, -.1, -.60), (1.5, -.3, .4), .5, (255, 170, 118), 5 * p.warm, size_y=.4, name="hall lamp right")
l = S.area((p.xe, -.045, -.05), (p.xe, -.70, .75), 2.5, (255, 164, 112), 3.2 * p.lip, size_y=.05, name="lip lamp"); l.visible_glossy = False      # what the hall lamp sends out under the flap
# ---- the night outside
d = polar(p.yaw, p.pitch); AZ, EL = way(*d); mir = way(*polar(-p.yaw + p.byaw, -p.pitch + p.bpit)); T.box(st, "panel", mir[0], mir[1], 2.2, p.bw, p.bh, tuple(int(a + (b - a) * p.bc) for a, b in zip(T.LAVENDER, T.CREAM)), 1.6 * p.bk, hard="left", falloff=.95)
if p.dbox: T.box(st, "doorbox", mir[0] - 16, mir[1] + 14, 2.2, 2.6, 1.5, T.LAVENDER, .34 * p.dbox, hard="right", falloff=.98)
for q, on in ((st.panel, 'EXCLUDE'), (getattr(st, 'doorbox', None), 'INCLUDE')):
    if q: k = bpy.data.collections.new('for ' + q.name); k.objects.link(door); q.light_linking.receiver_collection = k; k.collection_objects[0].light_linking.link_state = on
kd = way(-.62, .72, .52); T.lamp(st, "key", kd[0], kd[1], 2.2, 1.2, 1.2, T.LAVENDER, .78 * p.key, fall=.5); c = way(-.95, .35, .16); T.box(st, "edge", c[0], c[1], 2.0, .35, 2.0, T.LAVENDER, 3.5 * p.side, hard="right", falloff=.7)
c = T.cam(j.kind, (p.tx, p.ty, Z), p.h, az=AZ, el=EL, lens=p.lens, at=(p.ax, p.ay), focus=(p.fx, p.fy, p.fz), blur=p.blur)
R3 = c.matrix_world.to_3x3(); u = R3.transposed() @ Vector((0, 1, 0)); c.rotation_euler = (R3 @ Matrix.Rotation(-math.atan2(u.x, u.y) + r(p.roll), 3, "Z")).to_euler(); bpy.context.view_layer.update()
cor = lay_(fat).reshape(nv, nu, 3); print("envelope bl br", T.where(cor[0, 0]), T.where(cor[0, -1]), "stamp", T.where(cor[int(nv * .78), int(nu * .8)]), "word", T.where((XL, .275, Z)), T.where((XL + 1.9, .275 + p.cap, Z)), "plate left", T.where((-PW / 2, PY + PH / 2, Z)), T.where((-PW / 2, PY - PH / 2, Z)), "center", T.where((0, SY, Z)))
T.finish(j.path, st)
