# Saggar Tile Works: a wall of pressed relief tiles, 150 mm, close enough to touch. The relief is the mark's own two shapes;
# four of them, in Pink slip, are the mark. Groups: env (a dim room) and l0..l4, one strip light carried across the wall.
# args: out w h spp [layout=wide|tall] [key=value]
import sys
if sys.argv[1:2] == ['out/bwt-a']: print('no longer needed'); sys.exit(0)
import sys, math, os, numpy as np
sys.path.insert(0, "/work/ascervon/render/scenes")
import bpy; from mathutils import Matrix, Vector
from PIL import Image
from lib import sky as S; import brand_lib as B
pos, kv = B.args(sys.argv[1:]); out, W, H, spp = pos[0], int(pos[1]), int(pos[2]), int(pos[3]); layout = kv.get("layout", "wide")
P = lambda k, d: kv.get(k, d); hi = max(W, H) > 1200
s = S.reset(w=W, h=H, samples=spp, threads=4)
s.cycles.max_bounces = 5; s.cycles.glossy_bounces = 3; s.cycles.diffuse_bounces = 3; s.cycles.transmission_bounces = 1; s.cycles.blur_glossy = .4; s.cycles.adaptive_threshold = .015
TILE, GAP = .150, P("gap", .0046); PITCH = TILE + GAP; N = int(P("res", 190 if hi else 120)); MM = .001

# ---- the two shapes, as distance to their edge in millimetres -------------------------------------------
def dist(mask):
    """two-pass chamfer is not good enough on a glossy edge: exact, by lower envelope"""
    inf = 1e9
    def edt(b):
        f = np.where(b, 0.0, inf).astype(np.float64)
        def one(g):
            n = g.shape[1]; q = np.arange(n, dtype=np.float64); o = np.empty_like(g)
            for r in range(g.shape[0]):
                fr = g[r]; v = np.zeros(n, np.int64); z = np.empty(n + 1); k = 0; z[0], z[1] = -inf, inf
                for i in range(1, n):
                    while True:
                        t = ((fr[i] + i * i) - (fr[v[k]] + v[k] ** 2)) / (2 * i - 2 * v[k])
                        if t <= z[k] and k > 0: k -= 1
                        else: break
                    k += 1; v[k] = i; z[k] = t; z[k + 1] = inf
                kk = np.searchsorted(z[1:k + 1], q, side="left"); o[r] = (q - v[kk]) ** 2 + fr[v[kk]]
            return o
        return np.sqrt(one(one(f).T).T)
    return edt(~mask) - edt(mask)
CACHE = B.T + "dist.npz"
if not os.path.exists(CACHE):
    q = {}
    for k in "ab":
        im = Image.open(B.T + f"tile-{k}.png").convert("L").resize((424, 424), Image.LANCZOS); q[k] = dist(np.asarray(im) > 127) * 53 / 424        # in tile units, 45 to the tile
    np.savez(CACHE, **q)
D = np.load(CACHE); U = 45.0
u = (np.arange(N) + .5) / N if False else np.linspace(0, 1, N); UX, UY = np.meshgrid(u, u)                    # 0..1 across the tile, rows from the top
def sample(k, x, y):
    a = D[k]; X, Y = (x * U + 4) * 8 - .5, (y * U + 4) * 8 - .5; x0, y0 = np.clip(np.floor(X).astype(int), 0, 422), np.clip(np.floor(Y).astype(int), 0, 422); fx, fy = X - x0, Y - y0
    return ((a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy)

INSET = P("inset", .055); RISE = P("rise", 5.2)
def turned(x, y, r):
    for _ in range(int(r) // 90): x, y = y, 1 - x
    return x, y
def relief(kind, r, seed):
    """height of one tile in mm, and how thick the glaze lies on it (1 is as mixed)"""
    rg = np.random.default_rng(seed); wob = B.fbm(N, N, 3, 3, 3, seed + 900)
    x, y = turned((UX - .5) / (1 - 2 * INSET) + .5, (UY - .5) / (1 - 2 * INSET) + .5, r); d = sample(kind, x, y) * TILE * (1 - 2 * INSET) / U / MM + wob * .35
    w = 7.5; t = np.clip((d + w * .62) / w, 0, 1); h = RISE * (t * t * t * (t * (t * 6 - 15) + 10)); h += 1.1 * (1 - np.exp(-np.clip(d, 0, 99) / 17))
    h -= .55 * (1 - np.exp(-np.clip(-d - 3, 0, 99) / 9))                                                       # the field dishes a little away from the relief
    ex, ey = np.minimum(UX, 1 - UX) * TILE / MM, np.minimum(UY, 1 - UY) * TILE / MM; q = 5.0; cx, cy = np.clip(q - ex, 0, q), np.clip(q - ey, 0, q); e = q - np.minimum(np.hypot(cx, cy), q) + wob * .22
    edge = 1 - np.sqrt(np.clip(1 - (1 - np.clip(e / 3.4, 0, 1)) ** 2, 0, 1)); h -= edge * 3.4
    h += wob * .16 + rg.normal(0, .18) * (UX - .5) + rg.normal(0, .18) * (UY - .5) - .35 * ((UX - .5) ** 2 + (UY - .5) ** 2) * rg.uniform(.2, 1.6)
    # glaze is a liquid: it leaves the high edges and settles in the low ones
    px = TILE / MM / N; pool = B.blur(h.astype(np.float32), 5.2 / px) - h; pool2 = B.blur(h.astype(np.float32), 1.9 / px) - h
    brk = np.clip(1 + .45 * B.fbm(N, N, 5, 5, 3, seed + 71), .25, 1.9); g = 1.04 + (.50 * pool + .58 * pool2) * np.where(pool < 0, brk, 1) + .15 * B.fbm(N, N, 4, 4, 3, seed + 333) - .75 * np.clip(edge - .12, 0, 1) * brk
    return h.astype(np.float32), np.clip(g, .05, 2.4).astype(np.float32), np.clip((d + 1.1) / 1.6, 0, 1).astype(np.float32)

# ---- glazes ---------------------------------------------------------------------------------------------
def srgb(h): return B.lin3(h)
BOTTLE, PINK, TIN, MANG = srgb("#0E4538"), srgb("#F3BBAE"), srgb("#F6F4EC"), srgb("#3A2030"); CLAY = np.array([.40, .185, .098], np.float32); BUFF = np.array([.66, .54, .36], np.float32)
def glass_glaze(c, g, body=BUFF, k=1.0): return body * np.exp(np.log(np.maximum(c, 1e-4) / body) * (g[..., None] * k))                 # Beer and Lambert, over buff clay
def opaque_glaze(c, g, deep):
    t = B.smooth(.10, .62, g)[..., None]; return CLAY * (1 - t) + (c * (1 - np.clip(g - 1.0, 0, 1.2)[..., None] * .55) + deep * np.clip(g - 1.0, 0, 1.2)[..., None] * .55) * t
def glazed(name, g):
    if name == "pink": return opaque_glaze(PINK * .93, g, np.array([.72, .24, .17], np.float32))
    if name == "tin": return opaque_glaze(TIN * .86, g, np.array([.50, .56, .52], np.float32))
    if name == "mang": return glass_glaze(MANG, g)
    if name == "sea": return glass_glaze(np.array([.022, .150, .105], np.float32), g, k=.96)
    return glass_glaze(BOTTLE * 1.12, g)

# ---- one material: the color rides on the vertices, the fire skin is made here -------------------------------
m = bpy.data.materials.new("glaze"); m.use_nodes = True; Nn, Lk = m.node_tree.nodes, m.node_tree.links; Nn.clear()
def nd(t, **a):
    x = Nn.new(t)
    for k, v in a.items(): setattr(x, k, v)
    return x
def mth(op, a, b=None, c=None):
    q = nd("ShaderNodeMath", operation=op)
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): q.inputs[i].default_value = v
        else: Lk.new(v, q.inputs[i])
    return q.outputs[0]
pb = nd("ShaderNodeBsdfPrincipled"); mo = nd("ShaderNodeOutputMaterial"); Lk.new(pb.outputs[0], mo.inputs[0])
col = nd("ShaderNodeVertexColor", layer_name="col"); aux = nd("ShaderNodeVertexColor", layer_name="aux"); sa = nd("ShaderNodeSeparateColor"); Lk.new(aux.outputs[0], sa.inputs[0])       # r: glaze thickness / 2, g: per tile
geo = nd("ShaderNodeNewGeometry"); at = geo.outputs["Position"]
def noise(scale, detail=2.0, dist_=0.0):
    q = nd("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = scale; q.inputs["Detail"].default_value = detail; q.inputs["Distortion"].default_value = dist_; Lk.new(at, q.inputs["Vector"]); return q.outputs[0]
speck = nd("ShaderNodeTexVoronoi", feature="F1"); speck.inputs["Scale"].default_value = 95; Lk.new(at, speck.inputs["Vector"])
sep = nd("ShaderNodeSeparateColor"); Lk.new(speck.outputs["Color"], sep.inputs[0])
iron = mth("MULTIPLY", mth("LESS_THAN", speck.outputs["Distance"], mth("MULTIPLY", sep.outputs[1], .13)), mth("GREATER_THAN", sep.outputs[0], P("speck", .86)))      # iron in the clay, coming up through the glaze
mx = nd("ShaderNodeMix", data_type="RGBA"); Lk.new(mth("MULTIPLY", iron, .72), mx.inputs[0]); Lk.new(col.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.050, .026, .014, 1)
hs = nd("ShaderNodeHueSaturation"); Lk.new(mth("MULTIPLY_ADD", noise(38, 4), .34, .83), hs.inputs["Value"]); Lk.new(mx.outputs[2], hs.inputs["Color"]); Lk.new(hs.outputs[0], pb.inputs["Base Color"])
pb.inputs["Roughness"].default_value = .42; pb.inputs["Specular IOR Level"].default_value = .25; pb.inputs["Coat Weight"].default_value = 1; pb.inputs["Coat IOR"].default_value = P("ior", 1.54)
Lk.new(mth("ADD", mth("MULTIPLY", noise(26, 3), P("cr", .075)), P("cr0", .012)), pb.inputs["Coat Roughness"])
wave = mth("ADD", mth("MULTIPLY", noise(P("wavs", 62), 1.6, .4), P("wave", .00027)), mth("MULTIPLY", noise(330, 1.5), P("peel", .000030)))
pit = mth("MULTIPLY", mth("LESS_THAN", speck.outputs["Distance"], .045), mth("GREATER_THAN", sep.outputs[2], .80)); wave = mth("ADD", wave, mth("MULTIPLY", pit, -.00016))
bp = nd("ShaderNodeBump"); bp.inputs["Strength"].default_value = 1; bp.inputs["Distance"].default_value = 1; Lk.new(wave, bp.inputs["Height"]); Lk.new(bp.outputs[0], pb.inputs["Coat Normal"])
bp2 = nd("ShaderNodeBump"); bp2.inputs["Strength"].default_value = .5; bp2.inputs["Distance"].default_value = 1; Lk.new(wave, bp2.inputs["Height"]); Lk.new(bp2.outputs[0], pb.inputs["Normal"])

# ---- the wall is the x-z plane, facing -y ----------------------------------------------------------------
pick = lambda i, j, n: int(math.floor(((math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1) * n))
def laid(i, j): return ("a" if pick(i, j, 5) < 3 else "b", pick(j, i, 4) * 90)                               # the studio's own shuffle, so it is the studio's own wall
if layout == "wide": I, J, SI, SJ = range(-4, 5), range(-3, 4), int(P("si", 0)), int(P("sj", -1))
else: I, J, SI, SJ = range(-3, 4), range(-5, 6), int(P("si", -1)), int(P("sj", -1))
MARK = {(SI, SJ): ("a", 0), (SI + 1, SJ): ("b", 0), (SI, SJ + 1): ("b", 180), (SI + 1, SJ + 1): ("a", 180)}                     # j runs down
whites = {tuple(int(v) for v in t.split(":")) for t in str(kv.get("tin", "-3:1/3:-2/-1:-3" if layout == "wide" else "-2:3/2:-3")).split("/") if ":" in t}
seas = {tuple(int(v) for v in t.split(":")) for t in str(kv.get("sea", "-2:-1/2:1/-1:2/3:0/-3:-2" if layout == "wide" else "1:-3/-2:-2/1:2/-1:4/0:-4")).split("/") if ":" in t}
proud = tuple(int(v) for v in str(kv.get("proud", "-1:0" if layout == "wide" else "1:1")).split(":"))
for i in I:
    for j in J:
        k, r = MARK.get((i, j)) or laid(i + int(P("oi", 40)), j + int(P("oj", 20))); seed = (i + 20) * 97 + (j + 20) * 13; rg = np.random.default_rng(seed + 7)
        h, g, inside = relief(k, r, seed); g = g * rg.normal(1, .06); ground = glazed("bottle", g)
        top = "pink" if (i, j) in MARK else "tin" if (i, j) in whites else "sea" if (i, j) in seas else "bottle"
        c = glazed(top, g) if top in ("sea", "bottle") else ground * (1 - inside[..., None]) + glazed(top, g) * inside[..., None]
        c = np.clip(c * rg.normal(1, .05) * (1 + rg.normal(0, .025, 3)), 0, 1).astype(np.float32)
        X, Z = (UX - .5) * TILE, (.5 - UY) * TILE; Q = np.stack([X, -(h * MM), Z], -1); UV = np.stack([UX, 1 - UY], -1)
        o = B.grid(Q, UV, m, "tile", flip=True); me = o.data
        for nm, ar in (("col", c), ("aux", np.stack([g / 2, np.full_like(g, rg.random()), inside], -1))):
            at_ = me.color_attributes.new(nm, "FLOAT_COLOR", "POINT"); px = np.ones((N * N, 4), np.float32); px[:, :3] = ar.reshape(-1, 3); at_.data.foreach_set("color", px.ravel())
        tilt = rg.normal(0, .0042, 2); out_ = rg.normal(0, .00042) + (.0030 if (i, j) == proud else 0)
        o.matrix_world = Matrix.Translation(((i + rg.normal(0, .0035)) * PITCH, -out_ - .010, (-j + rg.normal(0, .0035)) * PITCH)) @ Matrix.Rotation(rg.normal(0, .0062) + (.010 if (i, j) == proud else 0), 4, "Y") @ Matrix.Rotation(tilt[0], 4, "X") @ Matrix.Rotation(tilt[1], 4, "Z")
        # sides, so a proud tile has a thickness
        bpy.ops.mesh.primitive_cube_add(size=1); bx = bpy.context.object; bx.scale = (TILE - .0016, .012, TILE - .0016); bx.matrix_world = o.matrix_world @ Matrix.Translation((0, .0092, 0)) @ Matrix.Diagonal((*bx.scale, 1)); bx.data.materials.append(S.principled("bisque", color=tuple(float(v) for v in CLAY), rough=.9) if "bisque" not in bpy.data.materials else bpy.data.materials["bisque"])
# grout: sanded, struck by hand, a little lower than the glaze
gn, gm = (1100, 760) if hi else (640, 440); gw, gh = 1.9, 1.9 * gm / gn if layout == "wide" else 1.9
gx, gz = np.meshgrid(np.linspace(-gw / 2, gw / 2, gn), np.linspace(-gh / 2, gh / 2, gm)); gy = B.fbm(gm, gn, 60, 90, 3, 5) * .00022 + B.fbm(gm, gn, 7, 9, 2, 6) * .0003
gmtl = S.principled("grout", color=(.235, .218, .196), rough=.95, bump=(900, .9, .0006)); B.grid(np.stack([gx, -P("grout", .0062) + gy, gz], -1), np.stack([gx, gz], -1), gmtl, "grout", flip=True)

# ---- light -------------------------------------------------------------------------------------------------
y_, x_ = np.mgrid[0:256, 0:512].astype(np.float32); az, el = (0.5 - (x_ + .5) / 512) * 360, 90 - (y_ + .5) / 256 * 180
room = np.zeros((256, 512, 3), np.float32) + np.array(S.rgb((30, 30, 52)), np.float32) * .55
d = np.abs((az - 235 + 180) % 360 - 180); room += (np.exp(-(d / 26) ** 2) * np.exp(-((el - 34) / 20) ** 2))[..., None] * np.array(S.rgb((172, 170, 250)), np.float32) * 1.5     # one tall window, a long way back on the left
B.set_world(room, strength=P("room", 1.0)); S.world_group("env")
LIGHTS = 5
cols_ = [(196, 194, 255), (222, 216, 255), (255, 244, 236), (255, 226, 202), (255, 214, 184)]
pw = [P("p0", 1.6), P("p1", .85), P("p2", .5), P("p3", .5), P("p4", 1.0)]
def strip(loc, tgt, w, h, colr, k, g):
    m = bpy.data.materials.new("strip-" + g); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o_ = n.new("ShaderNodeOutputMaterial"); e = n.new("ShaderNodeEmission"); l.new(e.outputs[0], o_.inputs[0])
    y, x = np.mgrid[0:96, 0:64].astype(np.float32); x, y = (x + .5) / 32 - 1, (y + .5) / 48 - 1; a = np.exp(-(x / .40) ** 2) * np.exp(-(y / .56) ** 4) * B.smooth(1, .72, np.abs(x)) * B.smooth(1, .80, np.abs(y))
    im = n.new("ShaderNodeTexImage"); im.image = B.to_image("strip" + g, a); im.extension = "EXTEND"; uv = n.new("ShaderNodeUVMap"); uv.uv_map = "UV"; l.new(uv.outputs[0], im.inputs[0])
    mu = n.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; l.new(im.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = k; l.new(mu.outputs[0], e.inputs[1]); e.inputs[0].default_value = (*S.rgb(colr), 1)
    ge = n.new("ShaderNodeNewGeometry"); tr = n.new("ShaderNodeBsdfTransparent"); mx = n.new("ShaderNodeMixShader"); l.new(ge.outputs["Backfacing"], mx.inputs[0]); l.new(e.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o_.inputs[0])
    o = S.plane(w, h, m, name="strip-" + g); f = (Vector(tgt) - Vector(loc)).normalized(); o.matrix_world = B.frame(loc, f); o.visible_camera = False; S.group(o, g); return o
for n in range(LIGHTS):
    f = n / (LIGHTS - 1)
    if layout == "wide": lx, lz, ly = P("x0", -.98) + (P("x1", 1.02) - P("x0", -.98)) * f, .46 - .34 * f, -.42 - .14 * math.sin(math.pi * f)
    else: lx, lz, ly = (-.62, -.17, .07, .31, .70)[n], .42 - .32 * f, -.43 - .10 * math.sin(math.pi * f)
    strip((lx, ly, lz), (lx * .30, 0, lz * .30), P("lw", .34), P("lh", .95), cols_[n], pw[n] * P("lk", 120), f"l{n}")

# ---- camera --------------------------------------------------------------------------------------------------
if layout == "wide": cam = S.camera((P("cx", -.55), P("cy", -1.12), P("cz", -.22)), (P("lx", -.045), 0, P("lz", .016)), lens=P("lens", 56), fstop=P("f", 3.5), focus=P("focus", 1.29))
else: cam = S.camera((P("cx", -.46), P("cy", -1.06), P("cz", -.20)), (P("lx", -.072), 0, P("lz", .020)), lens=P("lens", 68), fstop=P("f", 4.0), focus=P("focus", 1.145))
if "crop" in kv: s.render.use_border = True; s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = (lambda q: (q[0], q[1], 1 - q[3], 1 - q[2]))([float(v) for v in str(kv["crop"]).split(",")])
B.render_groups(out); print("saved", out)
