# Harbeck Towage: the funnel of tug No. 4 at dusk, from the boat deck. The mark is 2.6 m tall, the wall cut from the studio.
# groups: env (the sky), flood (the deck light). args: out w h spp [layout=wide|tall] [key=value]
import sys, math, os, numpy as np
sys.path.insert(0, "/work/ascervon/render/scenes")
import bpy; from mathutils import Matrix, Vector
from lib import sky as S; import brand_lib as B
pos, kv = B.args(sys.argv[1:]); out, W, H, spp = pos[0], int(pos[1]), int(pos[2]), int(pos[3]); layout = kv.get("layout", "wide")
P = lambda k, d: kv.get(k, d)
s = S.reset(w=W, h=H, samples=spp, threads=4, transparent=True)
s.cycles.max_bounces = 6; s.cycles.glossy_bounces = 4; s.cycles.diffuse_bounces = 3; s.cycles.transmission_bounces = 2; s.cycles.caustics_refractive = False; s.cycles.blur_glossy = .6; s.cycles.adaptive_threshold = .015
SUN = P("sun", 58)

# ---- the light -------------------------------------------------------------
el_k = P("elk", 1.5)
def sky_at(az, el, low=1.0): return B.dusk(az, el * el_k, SUN, P("skyg", 1.0), low)
def env(w=1024, h=512):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); az = (0.5 - (x + .5) / w) * 360; el = 90 - (y + .5) / h * 180
    a = sky_at(az, el); water = np.array([.010, .011, .026], np.float32); u = B.smooth(0, 16, -el)[..., None]
    a = np.where((el < 0)[..., None], a * .5 * (1 - u) + water * u, a)
    # the sky behind the photographer is not empty: a long soft bank of cloud, still lavender, high on the left
    d = np.abs((az - P("bankaz", 215) + 180) % 360 - 180); bank = np.exp(-(d / 34) ** 2) * np.exp(-((el - P("bankel", 34)) / 15) ** 2)
    return a + bank[..., None] * np.array(S.rgb((150, 158, 236)), np.float32) * P("bank", 1.6)
B.set_world(env(), strength=P("world", 1.0)); S.world_group("env")

# ---- the funnel ------------------------------------------------------------
a, b, n = P("a", 1.70), P("b", 1.12), 2.35; TOP = 4.95; BAND = P("band", 4.02); RAKE = P("rake", .085)
MARK, ZC = 2.6, P("zc", 2.46)
t = np.linspace(-math.pi * .62, math.pi * .62, 6001)                       # 0 faces the camera (-Y)
cx = np.sign(np.sin(t)) * a * np.abs(np.sin(t)) ** (2 / n); cy = -np.sign(np.cos(t)) * b * np.abs(np.cos(t)) ** (2 / n)
arc = np.concatenate([[0], np.cumsum(np.hypot(np.diff(cx), np.diff(cy)))]); arc -= np.interp(0, t, arc)
hi = W > 900
NU, NV = (960, 660) if hi else (700, 480)
sv = np.linspace(arc[0], arc[-1], NU); zv = np.linspace(-.35, TOP, NV)
X0, Y0 = np.interp(sv, arc, cx), np.interp(sv, arc, cy)
def taper(z): return 1 - .022 * z / TOP
def wall(si, z, off=0.0):
    """a point on the wall at arc si, height z, off metres proud of it; and its outward normal"""
    x, y = np.interp(si, arc, cx), np.interp(si, arc, cy); e = .01; tx, ty = np.interp(si + e, arc, cx) - np.interp(si - e, arc, cx), np.interp(si + e, arc, cy) - np.interp(si - e, arc, cy)
    l = math.hypot(tx, ty); nx, ny = ty / l, -tx / l
    k = taper(z); return (x * k + nx * off + RAKE * z, y * k + ny * off, z), (nx, ny, 0.0)
# plates pull in between the frames behind them: this is what makes painted steel look like steel
rng = np.random.default_rng(11)
SS, ZZ = np.meshgrid(sv, zv)
fr_s, fr_z = P("frs", .62), P("frz", .56)
cs, cz = np.floor(SS / fr_s).astype(int), np.floor(ZZ / fr_z).astype(int); amp = rng.uniform(.35, 1.25, (64, 64))[(cz + 8) % 64, (cs + 24) % 64]
dent = -np.abs(np.sin(np.pi * SS / fr_s)) ** .8 * np.abs(np.sin(np.pi * ZZ / fr_z)) ** .8 * amp * P("dent", .0042)
dent = B.blur(dent.astype(np.float32), max(1.0, .035 / (sv[1] - sv[0]))) + B.fbm(NV, NU, 5, 7, 3, 5) * P("wave", .0022)
tx, ty = np.gradient(X0), np.gradient(Y0); L = np.hypot(tx, ty); nx, ny = ty / L, -tx / L
K = taper(ZZ); Pt = np.stack([X0[None] * K + nx[None] * dent + RAKE * ZZ, Y0[None] * K + ny[None] * dent, ZZ], -1)
UV = np.stack([SS, ZZ], -1)                                                 # metres

# ---- what has happened to the paint (8 m x 6 m of wall) ---------------------
MW, MH, DW, DH = (4096, 3072, 8.0, 6.0) if W > 1500 else (2560, 1920, 8.0, 6.0) if hi else (1536, 1152, 8.0, 6.0)
xs = (np.arange(MW) + .5) / MW * DW - DW / 2; zs = DH - (np.arange(MH) + .5) / MH * DH - .5; XM, ZM = np.meshgrid(xs, zs)
def ridge(d, w): return np.exp(-(d / w) ** 2)
height = np.zeros((MH, MW), np.float32)
seams_h = [(1.02, -9, 9), (3.36, -9, 9)]; seams_v = [(-1.32, 1.02, 3.36), (.58, -1, 1.02), (1.72, 1.02, 3.36), (-.35, 3.36, 6)]
wob = B.fbm(MH, MW, 9, 14, 3, 21) * .0035
lump = B.fbm(MH, MW, 260, 340, 2, 71); bead = .82 + .10 * lump + .07 * np.sin((XM + wob * 2) * 2 * np.pi / .0135) * (MW > 3000)
beadv = .82 + .10 * lump + .07 * np.sin((ZM + wob * 2) * 2 * np.pi / .0135) * (MW > 3000)
for z, s0, s1 in seams_h: height = np.maximum(height, ridge(ZM - z + wob, .0080) * .0019 * bead)
for x, z0, z1 in seams_v: height = np.maximum(height, ridge(XM - x + wob, .0080) * .0019 * beadv * (ZM > z0) * (ZM < z1))
# streaks fall from the ring, from the bolts and from the seams
def streak(seed, gx, gy=3.0, oct=3): return B.fbm(MH, MW, gy, gx, oct, seed)
col = streak(31, 420, 1.6, 2); fine = streak(41, 900, 2.6, 2); broad = streak(51, 60, 1.3, 3)
under = np.clip(BAND - .05 - ZM, 0, 9)
soot = np.clip((B.smooth(.2, 2.0, col) * .8 + B.smooth(.5, 2.2, broad) * .5) * np.exp(-under / .55) * (ZM < BAND) + np.exp(-under / .05) * .55 * (ZM < BAND), 0, 1)
soot = np.maximum(soot, (ZM > BAND) * (.30 + .5 * B.smooth(TOP - 1.0, TOP, ZM) + .10 * broad))
salt = np.clip(B.smooth(.6, 2.4, fine) * .5 + B.smooth(.4, 2.2, col) * .45, 0, 1) * B.smooth(3.6, .2, ZM) * (.55 + .45 * B.smooth(-.6, 1.2, B.fbm(MH, MW, 6, 8, 3, 61)))
rust = np.zeros((MH, MW), np.float32)
r = np.random.default_rng(5)
for k in range(9):
    x0 = r.uniform(-2.6, 2.6); ln = r.uniform(.16, .62); w0 = r.uniform(.004, .010); z0 = BAND - .055
    d = z0 - ZM; m = (d > 0) & (d < ln); rust += m * np.exp(-((XM - x0 + wob * .4) / (w0 * (1 + 1.2 * np.clip(d, 0, 1)))) ** 2) * (1 - np.clip(d / ln, 0, 1)) ** 1.3 * r.uniform(.4, 1)
grime = np.stack([soot, salt, np.clip(rust, 0, 1)], -1).astype(np.float32); HK = max(float(height.max()), 1e-6); i_grime, i_height = B.to_file('grime', grime), B.to_file('height', height / HK); del grime, height, soot, salt, rust, XM, ZM, wob, col, fine, broad, under, bead, beadv, lump
# beads of spray, 1.1 m repeat
def beads(size=2048, d=1.1, count=2600, seed=3):
    r = np.random.default_rng(seed); h = np.zeros((size, size), np.float32); m = np.zeros((size, size), np.float32); px = d / size
    rad = np.clip(r.lognormal(math.log(.0019), .52, count), .0009, .0068)
    for rr in rad:
        cx0, cy0 = r.uniform(0, size, 2); R = rr / px; k = int(R * 1.5) + 2; yy, xx = np.mgrid[-k:k + 1, -k:k + 1]; sag = 1 + .18 * (rr > .0035)
        dd = np.sqrt((xx * r.uniform(.94, 1.06)) ** 2 + (yy / sag) ** 2) / R; c = np.sqrt(np.clip(1 - dd ** 2, 0, 1)) * rr * .62
        iy, ix = (int(cy0) + yy) % size, (int(cx0) + xx) % size; h[iy, ix] = np.maximum(h[iy, ix], c); m[iy, ix] = np.maximum(m[iy, ix], B.smooth(1.04, .92, dd))
    for k in range(16):                                                  # a few have run
        x0, y0, ln = r.uniform(0, size), r.uniform(0, size), int(r.uniform(120, 620)); wv = np.cumsum(r.normal(0, .10, ln)); R = r.uniform(.0011, .0019) / px
        for j in range(ln):
            yy = int(y0 + j) % size; xx = np.arange(int(-R * 2) - 1, int(R * 2) + 2); c = np.sqrt(np.clip(1 - ((xx - wv[j] % 1) / R) ** 2, 0, 1)) * R * px * .30 * (.35 + .65 * j / ln); ix = (int(x0 + wv[j]) + xx) % size
            h[yy, ix] = np.maximum(h[yy, ix], c); m[yy, ix] = np.maximum(m[yy, ix], (c > 0) * .8)
    return h, m
bh, bm_ = beads(2048 if hi else 1024); BK = float(bh.max()); i_bh, i_bm = B.to_file('beads', bh / BK), B.to_file('beadm', bm_); del bh, bm_
import gc; gc.collect()

# ---- paint -----------------------------------------------------------------
YEL, BLK = B.lin3("#F7B90C"), B.lin3("#14181B")
m = bpy.data.materials.new("paint"); m.use_nodes = True; N, Lk = m.node_tree.nodes, m.node_tree.links; N.clear()
def nd(t, **kw):
    x = N.new(t)
    for k, v in kw.items(): setattr(x, k, v)
    return x
def math_(op, x, y=None, z=None, clamp=False):
    q = nd("ShaderNodeMath", operation=op, use_clamp=clamp)
    for i, v in enumerate((x, y, z)):
        if v is None: continue
        if isinstance(v, (int, float)): q.inputs[i].default_value = v
        else: Lk.new(v, q.inputs[i])
    return q.outputs[0]
def mix(f, c1, c2):
    q = nd("ShaderNodeMix", data_type="RGBA"); 
    for sock, v in ((q.inputs[0], f), (q.inputs[6], c1), (q.inputs[7], c2)):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, (tuple, list, np.ndarray)): sock.default_value = (*[float(x) for x in v[:3]], 1)
        else: Lk.new(v, sock)
    return q.outputs[2]
uvn = nd("ShaderNodeUVMap"); uvn.uv_map = "UV"
def tex(img, loc, scale, ext="CLIP", interp="Cubic"):
    mp = nd("ShaderNodeMapping"); mp.inputs["Location"].default_value = (*loc, 0); mp.inputs["Scale"].default_value = (*scale, 1); Lk.new(uvn.outputs[0], mp.inputs[0])
    q = nd("ShaderNodeTexImage", extension=ext, interpolation=interp); q.image = img; Lk.new(mp.outputs[0], q.inputs[0]); return q
tm = tex(B.file_image(B.T + "hawser-large.png"), (.5, .5 - ZC / MARK), (1 / MARK, 1 / MARK))
sep = nd("ShaderNodeSeparateXYZ"); Lk.new(uvn.outputs[0], sep.inputs[0])
band = math_("GREATER_THAN", sep.outputs[1], BAND)
black = math_("MAXIMUM", tm.outputs[0], band)
tg = tex(i_grime, (.5, .5 / DH), (1 / DW, 1 / DH), ext="EXTEND"); sg = nd("ShaderNodeSeparateColor"); Lk.new(tg.outputs[0], sg.inputs[0])
th = tex(i_height, (.5, .5 / DH), (1 / DW, 1 / DH), ext="EXTEND")
tb = tex(i_bh, (0, 0), (1 / 1.1, 1 / 1.1), ext="REPEAT"); tbm = tex(i_bm, (0, 0), (1 / 1.1, 1 / 1.1), ext="REPEAT")
nz = nd("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.1; nz.inputs["Detail"].default_value = 5; Lk.new(uvn.outputs[0], nz.inputs["Vector"])
fade = nd("ShaderNodeHueSaturation"); Lk.new(math_("MULTIPLY_ADD", nz.outputs[0], .30, .86), fade.inputs["Value"]); fade.inputs["Color"].default_value = (*[float(x) for x in YEL], 1)
c = mix(black, fade.outputs[0], BLK * 1.15)
c = mix(math_("MULTIPLY", sg.outputs[1], P("salt", .30)), c, (.62, .62, .60)); c = mix(math_("MULTIPLY", sg.outputs[2], .8), c, (.16, .052, .016)); c = mix(math_("MULTIPLY", sg.outputs[0], P("soot", .88)), c, (.010, .0095, .009))
p = nd("ShaderNodeBsdfPrincipled"); o_ = nd("ShaderNodeOutputMaterial"); Lk.new(p.outputs[0], o_.inputs[0]); Lk.new(c, p.inputs["Base Color"])
dirt = math_("ADD", math_("MULTIPLY", sg.outputs[0], .55), math_("MULTIPLY", sg.outputs[1], .5), clamp=True)
rough = math_("MULTIPLY_ADD", nz.outputs[0], .10, .30)
p.inputs["Specular IOR Level"].default_value = .4; p.inputs["Coat Weight"].default_value = 1; p.inputs["Coat IOR"].default_value = 1.5
drop = tbm.outputs[0]
Lk.new(math_("MULTIPLY", math_("ADD", rough, math_("MULTIPLY", dirt, .3)), math_("SUBTRACT", 1, math_("MULTIPLY", drop, .7))), p.inputs["Roughness"])
Lk.new(math_("MULTIPLY", math_("MULTIPLY_ADD", dirt, P("coatdirt", .34), P("coatr", .075)), math_("SUBTRACT", 1, math_("MULTIPLY", drop, .85))), p.inputs["Coat Roughness"])
Lk.new(math_("SUBTRACT", 1, math_("MULTIPLY", dirt, .5)), p.inputs["Coat Weight"])
peel = nd("ShaderNodeTexNoise"); peel.inputs["Scale"].default_value = 130; peel.inputs["Detail"].default_value = 2.5; Lk.new(uvn.outputs[0], peel.inputs["Vector"])
# everything that has a height, in metres: seams, the edge of the black paint, orange peel, water
hh = math_("ADD", math_("MULTIPLY", th.outputs[0], HK), math_("MULTIPLY", tm.outputs[0], .00035))
b1 = nd("ShaderNodeBump"); b1.inputs["Strength"].default_value = 1; b1.inputs["Distance"].default_value = 1; Lk.new(hh, b1.inputs["Height"])
h2 = math_("ADD", math_("ADD", hh, math_("MULTIPLY", peel.outputs[0], P("peel", .00042))), math_("MULTIPLY", tb.outputs[0], P("wet", 1.0) * BK))
b2 = nd("ShaderNodeBump"); b2.inputs["Strength"].default_value = 1; b2.inputs["Distance"].default_value = 1; Lk.new(h2, b2.inputs["Height"])
Lk.new(b2.outputs[0], p.inputs["Normal"]); Lk.new(b2.outputs[0], p.inputs["Coat Normal"])
B.grid(Pt, UV, m, "funnel")
plain = lambda nm, c_, r_=.3: S.principled(nm, color=tuple(float(x) for x in c_), rough=r_, coat=1, coat_rough=.08, bump=(140, .25, .0004))
yellow, blackp = plain("y", YEL * .95), plain("k", BLK * 1.1)
# the ring where the cap begins, and its bolts
nr = 240 if hi else 160; ss = np.linspace(arc[0], arc[-1], nr); prof = [(0, -.052), (.030, -.052), (.038, -.044), (.038, .044), (.030, .052), (0, .052)]
RP = np.zeros((len(prof), nr, 3), np.float32)
for i, si in enumerate(ss):
    for j, (of, dz) in enumerate(prof): RP[j, i] = wall(si, BAND + dz, of)[0]
B.grid(RP, np.zeros((len(prof), nr, 2)), blackp, "ring")
bolt = B.dome(.0185, .013, 20, 6, blackp, "bolt")
for si in np.arange(arc[0] + .05, arc[-1], .145):
    q, nn = wall(si, BAND, .038); B.put(bolt, B.frame(q, nn))
# a doubler strip with two rows of rivets, low on the wall, painted over
riv = B.dome(.0135, .0085, 16, 5, yellow, "rivet")
if P("rivets", 1):
    for zr in (.36, .44):
        for si in np.arange(arc[0] + .03, arc[-1], .085):
            q, nn = wall(si, zr, 0); B.put(riv, B.frame(q, nn))
# rungs, for a person: 300 mm apart, 340 mm wide
if P("rungs", 1):
    sr = P("rungs_s", -1.52)
    for zr in np.arange(.02, BAND - .2, .30):
        pts = []
        for ds, of in [(-.17, -.01), (-.17, .10), (-.165, .122), (-.15, .13), (0, .13), (.15, .13), (.165, .122), (.17, .10), (.17, -.01)]:
            q, _ = wall(sr + ds, zr, of); pts.append(q)
        B.tube(pts, .0105, yellow, "rung", res=5)
# the lip: a rolled edge, and dark inside
lip = [wall(si, TOP, -.012)[0] for si in np.linspace(arc[0], arc[-1], 160)]; B.tube(lip, .034, blackp, "lip", res=8)

# ---- lamps -----------------------------------------------------------------
def lamp(loc, tgt, sz, szy, colr, pw, g, spread=math.pi):
    o = S.area(loc, tgt, sz, colr, pw, size_y=szy, spread=spread); S.group(o, g); return o
lamp((-5.2, -6.2, 6.4), (0, -1, 2.4), 3.4, 2.2, (170, 176, 250), P("key", 90), "key")
lamp((P("fx", 2.9), P("fy", -4.3), P("fz", -.25)), (P("tx", .1), -1.1, P("tz", 2.55)), .34, .24, (255, 226, 186), P("flood", 520), "flood", spread=P("fs", 2.0))

# ---- camera ----------------------------------------------------------------
if layout == "wide": cam = S.camera((P("cx", -1.79), P("cy", -6.72), P("cz", 1.12)), (P("lx", -1.79), 0, P("lz", 2.68)), lens=P("lens", 35), fstop=P("f", 2.8), focus=P("focus", 5.6))
else: cam = S.camera((P("cx", .02), P("cy", -8.1), P("cz", 1.0)), (P("lx", .02), 0, P("lz", 2.72)), lens=P("lens", 44 * 708 / 885.6), fstop=P("f", 2.8), focus=P("focus", 7.0))
cam.data.shift_x, cam.data.shift_y = P("shx", 0 if layout == "wide" else -.0783), P("shy", 0 if layout == "wide" else .356)
if "crop" in kv:
    q = [float(v) for v in str(kv["crop"]).split(",")]; s.render.use_border = True; s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = q[0], q[1], 1 - q[3], 1 - q[2]
s.render.film_transparent = True
res, al = B.render_groups(out)

# ---- the harbor behind it, a long way out of focus ---------------------------
def backdrop():
    k0 = 2 if W > 900 else 1; w, h = W // k0, H // k0                       # it is out of focus: half the pixels are plenty
    M = np.array(cam.matrix_world.to_3x3()); f = cam.data.lens / 36.0; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); D = max(w, h)
    ox, oy = cam.data.shift_x * D, cam.data.shift_y * D; k = 1 / (f * D)
    d = np.stack([(xx + .5 - w / 2 + ox) * k, -(yy + .5 - h / 2 - oy) * k, -np.ones_like(xx)], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True); d = d @ M.T
    az, el = np.degrees(np.arctan2(d[..., 1], d[..., 0])), np.degrees(np.arcsin(d[..., 2]))
    def proj(a_, e_):
        a_, e_ = np.radians(a_), np.radians(e_); v = np.array([math.cos(e_) * math.cos(a_), math.cos(e_) * math.sin(a_), math.sin(e_)]) @ M
        return w / 2 - ox + v[0] / -v[2] / k, h / 2 + oy - v[1] / -v[2] / k
    r = np.random.default_rng(int(P("hseed", 4))); sky = sky_at(az, np.maximum(el, 0)); A = np.linspace(40, 150, 900)
    hill = .42 + .16 * np.interp(A, np.linspace(40, 150, 16), r.uniform(-1, 1, 16)); shed = np.repeat(r.choice([0, .12, .24, .36, .6], 150, p=[.42, .24, .18, .11, .05]), 6)
    prof = np.interp(az, A, hill + shed); haze = sky_at(az, np.full_like(el, .8)); land = np.array(S.rgb((30, 27, 58)), np.float32) + haze * .10
    cover = np.clip((prof - el) / (k * 57.3) + .5, 0, 1) * (el > -.2)
    # container cranes: the only thing that says harbor from five miles
    def bar(a0, e0, a1, e1, t_):
        (x0, y0), (x1, y1) = proj(a0, e0), proj(a1, e1); vx, vy = x1 - x0, y1 - y0; l2 = vx * vx + vy * vy + 1e-6; q = np.clip(((xx - x0) * vx + (yy - y0) * vy) / l2, 0, 1)
        return np.clip(t_ / 2 / (k * 57.3) + .5 - np.hypot(xx - x0 - q * vx, yy - y0 - q * vy), 0, 1)
    tops = []
    for a0, z, up in [(118.6, 1.0, 0), (116.9, .96, 1), (112.4, .8, 0), (104.2, 1.06, 1), (102.4, 1.02, 0)][:int(P("cranes", 5))]:
        q = 1.15 * z; legs = [(a0, 0, a0, 2.3 * q, .10), (a0 - .62 * q, 0, a0 - .62 * q, 1.55 * q, .10), (a0 - .62 * q, 1.5 * q, a0 + .1, 1.5 * q, .09), (a0, 2.25 * q, a0 - 1.2 * q, 1.62 * q, .035)]
        legs += [(a0 + .5 * q, 1.55 * q, a0 - 1.0 * q, 1.55 * q, .09), (a0, 1.55 * q, a0 + 1.05 * q, 3.2 * q, .085)] if up else [(a0 - 1.0 * q, 1.55 * q, a0 + 1.9 * q, 1.55 * q, .085), (a0, 2.25 * q, a0 + 1.6 * q, 1.6 * q, .035)]
        for b_ in legs: cover = np.maximum(cover, bar(*b_) * .92)
        tops.append((a0, 2.42 * q))
    up_ = sky * (1 - cover[..., None]) + land * cover[..., None]
    water = sky_at(az, np.abs(el) * 1.25 + .5) * np.array([.42, .42, .50], np.float32) + np.array([.002, .002, .006], np.float32); shade = np.exp(-np.clip(-el, 0, 9) / .55)[..., None]; water = water * (1 - .72 * shade) + land * .72 * shade
    q = np.where((el < 0)[..., None], water, up_); R = P("bokeh", 11) * D / 2200 * (1 if W > H else 1.25)
    for c_ in range(3): q[..., c_] = B.blur(q[..., c_], max(.8, R * .42))
    # lights on the quay: discs, because the lens is focused on the paint
    pts = []
    for g0, cnt, sp in [(117.6, 13, 2.6), (103.4, 14, 2.4), (109.5, 7, 3.2), (96, 9, 3)]:
        for _ in range(cnt): pts.append((g0 + r.normal(0, sp * .6), r.choice([.14, .22, .34, .5], p=[.45, .3, .15, .1]), r.uniform(.12, 1) ** 1.8, 0))
    pts += [(a_, e_, .16, 1) for a_, e_ in tops]
    for a_, e_, br, red in pts:
        px_, py_ = proj(a_, e_); rr = R * r.uniform(.9, 1.04) * (.7 if red else 1); cc = np.array(S.rgb((255, 92, 70) if red else [(255, 200, 142), (255, 220, 180), (255, 186, 120), (226, 230, 255)][r.choice(4, p=[.42, .3, .2, .08])]), np.float32) * P("lightk", .62)
        sx = max(r.uniform(.8, 1.2) * R * .55, 1); y_h = proj(a_, 0)[1]
        x0, x1, y0, y1 = max(0, int(px_ - 3 * rr)), min(w, int(px_ + 3 * rr) + 1), max(0, int(py_ - rr - 2)), min(h, int(y_h + R * 9))
        if x1 <= x0 or y1 <= y0: continue
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32); dd = np.hypot(gx - px_, gy - py_); disc = np.clip(rr - dd + .5, 0, 1) * (.74 + .26 * B.smooth(rr * .72, rr, dd))
        path = np.exp(-((gx - px_) / (rr * .8)) ** 2) * (gy > y_h) * np.exp(-(gy - y_h) / (R * 3.2)) * B.smooth(0, R * .8, gy - y_h) * (0 if red else .30)      # and the long path each lays on the water
        q[y0:y1, x0:x1] += (disc + path)[..., None] * cc * br
    if k0 > 1: q = np.stack([np.asarray(B.Image.fromarray(q[..., i].astype(np.float32), "F").resize((W, H), B.Image.BICUBIC)) for i in range(3)], -1)
    return np.maximum(q, 0).astype(np.float32)
bd = backdrop()
if "crop" in kv: h_, w_ = al.shape; x_, y_ = int(round(q[0] * W)), int(round(q[2] * H)); bd = bd[y_:y_ + h_, x_:x_ + w_]
np.save(out + ".bd.npy", bd); print("saved", out)
