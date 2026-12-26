# Sordino Hall: the evening's program and a ticket on black piano lacquer. The mark is pressed into thick cotton paper without ink.
# groups: env (a dim room), flat (the house lights, large and overhead), rake (one small lamp, low on the left)
# args: out w h spp [layout=wide|tall] [key=value]. millimetres are thousandths.
import sys
if sys.argv[1:2] == ['out/bpt-a']: print('no longer needed'); sys.exit(0)
import sys, math, os, numpy as np
sys.path.insert(0, "/work/ascervon/render/scenes")
import bpy; from mathutils import Matrix, Vector
from PIL import Image
from lib import sky as S; import brand_lib as B
pos, kv = B.args(sys.argv[1:]); out, W, H, spp = pos[0], int(pos[1]), int(pos[2]), int(pos[3]); layout = kv.get("layout", "wide")
P = lambda k, d: kv.get(k, d); hi = max(W, H) > 1200; MM = .001
s = S.reset(w=W, h=H, samples=spp, threads=4)
s.cycles.max_bounces = 6; s.cycles.glossy_bounces = 4; s.cycles.diffuse_bounces = 4; s.cycles.transmission_bounces = 1; s.cycles.blur_glossy = .3; s.cycles.adaptive_threshold = .012

# ---- lacquer -----------------------------------------------------------------------------------------------
m = bpy.data.materials.new("lacquer"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
p = n.new("ShaderNodeBsdfPrincipled"); o_ = n.new("ShaderNodeOutputMaterial"); l.new(p.outputs[0], o_.inputs[0]); i = p.inputs
i["Base Color"].default_value = (.0032, .0031, .0036, 1); i["Roughness"].default_value = .5; i["Specular IOR Level"].default_value = 0; i["Coat Weight"].default_value = 1; i["Coat IOR"].default_value = 1.5; i["Coat Roughness"].default_value = P("lac", .012)
tc = n.new("ShaderNodeTexCoord")
def noise(scale, d=2): q = n.new("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = scale; q.inputs["Detail"].default_value = d; l.new(tc.outputs["Object"], q.inputs["Vector"]); return q.outputs[0]
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 1; bp.inputs["Distance"].default_value = P("lacw", .00006); l.new(noise(14, 2), bp.inputs["Height"]); l.new(bp.outputs[0], i["Coat Normal"])
S.plane(6, 6, m, name="lid")
# a little dust, because there always is
r = np.random.default_rng(8); dm = S.principled("dust", color=(.5, .48, .46), rough=1)
for k in range(int(P("dust", 70))):
    x, y = r.uniform(-.32, .30), r.uniform(-.22, .26); L = r.uniform(.0002, .0012) if r.random() < .25 else .0001; a = r.uniform(0, 6.28); w = r.uniform(.00003, .00007)
    if L > .00015: B.tube([(x + math.cos(a + .5 * q) * L * q, y + math.sin(a + .5 * q) * L * q, w) for q in np.linspace(-1, 1, 5)], w * .6, dm, "hair", res=1)
    else: B.put(bpy.data.meshes.get("speck") or B.dome(1, 1, 6, 3, dm, "speck"), Matrix.Translation((x, y, 0)) @ Matrix.Scale(w * 1.5, 4))

# ---- paper: a mesh of the sheet itself, so the pressing casts its own shadows ------------------------------------
def paper(name, col, tooth=1.0, img=None, press=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); p = n.new("ShaderNodeBsdfPrincipled"); o_ = n.new("ShaderNodeOutputMaterial"); l.new(p.outputs[0], o_.inputs[0]); i = p.inputs
    i["Roughness"].default_value = .88; i["Specular IOR Level"].default_value = .22; i["Sheen Weight"].default_value = .10; i["Sheen Roughness"].default_value = .4
    uv = n.new("ShaderNodeUVMap"); uv.uv_map = "UV"
    def nz(scale, d, stretch=(1, 1, 1)):
        mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; l.new(uv.outputs[0], mp.inputs[0]); q = n.new("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = scale; q.inputs["Detail"].default_value = d; l.new(mp.outputs[0], q.inputs["Vector"]); return q.outputs[0]
    def mt(op, a, b=None, c=None):
        q = n.new("ShaderNodeMath"); q.operation = op
        for k, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[k].default_value = v
            else: l.new(v, q.inputs[k])
        return q.outputs[0]
    # uv is in metres. Felt side of a mould-made sheet: a soft tooth, long fibers, a slow unevenness
    h = mt("ADD", mt("MULTIPLY", nz(900, 4), .000050 * tooth), mt("ADD", mt("MULTIPLY", nz(260, 3), .000085 * tooth), mt("MULTIPLY", nz(420, 2, (1, 6, 1)), .000022 * tooth)))
    if img:
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(img); t.interpolation = "Cubic"; t.extension = "EXTEND"; u2 = n.new("ShaderNodeUVMap"); u2.uv_map = "ART"; l.new(u2.outputs[0], t.inputs[0]); l.new(t.outputs["Color"], i["Base Color"])
        if press: sp = n.new("ShaderNodeSeparateColor"); l.new(t.outputs["Color"], sp.inputs[0]); h = mt("ADD", h, mt("MULTIPLY", sp.outputs[1], -press))        # letterpress: the ink sits in a dent
    else:
        hv = n.new("ShaderNodeHueSaturation"); hv.inputs["Color"].default_value = (*col, 1); l.new(mt("MULTIPLY_ADD", nz(60, 5), .07, .965), hv.inputs["Value"]); l.new(hv.outputs[0], i["Base Color"])
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 1; b.inputs["Distance"].default_value = 1; l.new(h, b.inputs["Height"]); l.new(b.outputs[0], i["Normal"]); return m
IV = B.lin3("#F3EFE6"); ivory = paper("cotton", tuple(float(v) for v in IV * .93), P("tooth", 2.7)); inner = paper("text", (.80, .765, .70), .5)

def sheet(w, h, nx, ny, zf, thick, mat, name, press=None, r=.0006, art=False):
    """the top face as a grid with its own heights; edges fall over a small radius; a skirt gives it a side"""
    u, v = np.linspace(0, 1, nx), np.linspace(0, 1, ny); U, V = np.meshgrid(u, v); X, Y = (U - .5) * w, (.5 - V) * h; Z = zf(U, V)
    if press is not None: Z = Z - press
    e = np.minimum(np.minimum(U, 1 - U) * w, np.minimum(V, 1 - V) * h); q = np.clip(1 - e / r, 0, 1); Z = Z - r * .8 * (1 - np.sqrt(np.clip(1 - q * q, 0, 1)))
    Q = np.stack([X, Y, Z], -1); o = B.grid(Q, np.stack([X, Y], -1), mat, name, flip=True)
    if art:
        a = o.data.uv_layers.new(name="ART"); li = np.empty(len(o.data.loops), np.int32); o.data.loops.foreach_get("vertex_index", li); a.data.foreach_set("uv", np.stack([U, 1 - V], -1).reshape(-1, 2)[li].astype(np.float32).ravel())
    ring = [(j, i_) for j, i_ in [(0, k) for k in range(nx)] + [(k, nx - 1) for k in range(1, ny)] + [(ny - 1, k) for k in range(nx - 2, -1, -1)] + [(k, 0) for k in range(ny - 2, 0, -1)]]
    top = np.array([Q[a] for a in ring]); mid = top.copy(); mid[:, 2] -= thick * .5; bot = top.copy(); bot[:, 2] -= thick
    G = np.stack([top, mid, bot], 0); G = np.concatenate([G, G[:, :1]], 1); sk = B.grid(G, np.stack([np.tile(np.arange(G.shape[1]) * .0002, (3, 1)), G[..., 2]], -1), mat, name + "-edge"); sk.parent = o
    lo = B.grid(np.stack([X, Y, Z - thick], -1)[::max(1, ny // 24), ::max(1, nx // 18)], np.stack([X, Y], -1)[::max(1, ny // 24), ::max(1, nx // 18)], mat, name + "-under"); lo.parent = o; return o
PW, PH = P("pw", .176), P("ph", .250); MK = P("mk", .150); T0 = .00085
nx = int(PW / (.00019 if hi else .00042)); ny = int(PH / (.00019 if hi else .00042))
ms = Image.open(B.T + "string-master.png").convert("L"); mw = int(round(MK / PW * nx)); mk = np.zeros((ny, nx), np.float32); q = np.asarray(ms.resize((mw, mw), Image.LANCZOS), np.float32) / 255
ox, oy = int(P("mx", .5) * nx - mw / 2), int(P("my", .425) * ny - mw / 2); mk[oy:oy + mw, ox:ox + mw] = q
pxm = PW / nx; mk = B.blur(mk, .00020 / pxm); press = mk * P("depth", .00052)
press = press + B.blur(mk, .0012 / pxm) * .00006                                                          # the sheet gives a little around the die
lift = P("lift", .0046)
def lz(k, base):
    return lambda U, V: base + lift * k * np.clip(U, 0, 1) ** 2.1 * (.72 + .28 * V) + .0007 * np.sin(V * 3.1 + 1.0) * U * k - .0011 * np.exp(-U / .012)
prog = bpy.data.objects.new("program", None); bpy.context.collection.objects.link(prog)
c = sheet(PW, PH, nx, ny, lz(1, .0040), T0, ivory, "cover", press); c.parent = prog
for k, (kk, b0) in enumerate([(.60, .0029), (.44, .0024), (.30, .0019)]):
    a = sheet(PW - .0022, PH - .0016, 60, 80, lz(kk, b0), .00022, inner, f"leaf{k}", r=.0001); a.parent = prog; a.location.x = -.0006
b_ = sheet(PW, PH, 60, 80, lambda U, V: .00095 + 0 * U, T0, ivory, "back"); b_.parent = prog
bpy.ops.mesh.primitive_cylinder_add(radius=.0018, depth=PH - .0004, vertices=40, rotation=(math.pi / 2, 0, 0)); sp = bpy.context.object; sp.location = (-PW / 2 + .0009, 0, .0020); sp.scale = (.62, 1.12, 1); sp.data.materials.append(ivory); sp.parent = prog; bpy.ops.object.shade_smooth()

# ---- where they lie --------------------------------------------------------------------------------------------------
if layout == "wide":
    prog.location = (P("px", .040), P("py", .004), 0); prog.rotation_euler = (0, 0, math.radians(P("pr", -9))); TX, TY, TR = P("tx", .091), P("ty", -.1185), P("tr", 10)
    cam = S.camera((P("cx", -.050), P("cy", -.500), P("cz", .520)), (P("lx", -.050), P("ly", -.012), 0), lens=P("lens", 70), fstop=P("f", 8), focus=P("focus", .715))
else:
    prog.location = (P("px", -.014), P("py", .006), 0); prog.rotation_euler = (0, 0, math.radians(P("pr", -11))); TX, TY, TR = P("tx", .045), P("ty", -.110), P("tr", 6)
    cam = S.camera((P("cx", .0), P("cy", -.440), P("cz", .620)), (P("lx", 0), P("ly", -.028), 0), lens=P("lens", 76), fstop=P("f", 8), focus=P("focus", .745))
# ---- ticket: a stiff card, so it finds its seat on the cover and hangs over the corner ---------------------------------------
TW, TH = P("tw", .068), P("th", .132); red = paper("ticket", (0, 0, 0), .55, img=B.T + "ticket.png", press=.00012)
gu, gv = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 60)); gx, gy = (gu - .5) * TW, (.5 - gv) * TH; ca, sa_ = math.cos(math.radians(TR)), math.sin(math.radians(TR)); wx, wy = TX + gx * ca - gy * sa_ - prog.location.x, TY + gx * sa_ + gy * ca - prog.location.y
pa = -prog.rotation_euler[2]; lx_, ly_ = wx * math.cos(pa) - wy * math.sin(pa), wx * math.sin(pa) + wy * math.cos(pa); cu, cv = lx_ / PW + .5, .5 - ly_ / PH; on = (cu > 0) & (cu < 1) & (cv > 0) & (cv < 1); hc = lz(1, .0040)(cu, cv)
M_ = np.stack([np.ones(on.sum()), gx[on], gy[on]], 1); co, *_ = np.linalg.lstsq(M_, hc[on], rcond=None); co[0] += float((hc[on] - M_ @ co).max()); print("ticket seat", co.round(4), "over the paper", round(float(on.mean()), 2))
tk = sheet(TW, TH, 80, 150, lambda U, V: co[0] + co[1] * (U - .5) * TW + co[2] * (.5 - V) * TH + .00058 + .0009 * (V - .5) ** 2 * 4 * P("tcurl", 1), .0005, red, "ticket", art=True, r=.0002)
tk.location = (TX, TY, 0); tk.rotation_euler = (0, 0, math.radians(TR))

# ---- light -------------------------------------------------------------------------------------------------------------
y_, x_ = np.mgrid[0:512, 0:1024].astype(np.float32); az, el = (0.5 - (x_ + .5) / 1024) * 360, 90 - (y_ + .5) / 512 * 180
room = np.zeros((512, 1024, 3), np.float32) + np.array(S.rgb((26, 25, 46)), np.float32) * .30
d = np.abs((az - P("winaz", 128) + 180) % 360 - 180); room += (np.exp(-(d / 30) ** 2) * np.exp(-((el - P("winel", 30)) / 15) ** 2))[..., None] * np.array(S.rgb((150, 150, 240)), np.float32) * P("win", .34)      # evening, over the far edge
def pane(a0, a1, e0, e1, k):
    """one tall window of the hall with an arched top and two glazing bars, seen only in the lacquer"""
    c, hw = (a0 + a1) / 2, (a1 - a0) / 2; top = e1 + hw * .9 * np.sqrt(np.clip(1 - ((az - c) / hw) ** 2, 0, 1)); sm = lambda v, w: np.clip(v / w + .5, 0, 1)
    m = sm(hw - np.abs(az - c), .6) * sm(top - el, .7) * sm(el - e0, 6); m *= 1 - .8 * np.exp(-((az - c) / .22) ** 2)
    for e in np.arange(e0, e1 + 9, 6.2): m *= 1 - .7 * np.exp(-((el - e) / .30) ** 2)
    return (m * k)[..., None] * np.array(S.rgb((138, 146, 236)), np.float32)
wa, we = P("wa", 106.5), P("we", 46)
for q in range(3): room += pane(wa - 8.2 * q - 2.5, wa - 8.2 * q + 2.5, 26, we, P("pane", .55) * (1, .8, .55)[q])
B.set_world(room, strength=P("room", 1)); S.world_group("env")
def lamp(loc, tgt, sz, szy, colr, pw_, g, spread=math.pi): o = S.area(loc, tgt, sz, colr, pw_, size_y=szy, spread=spread); S.group(o, g); return o
lamp((P("fx", .02), P("fy", -.12), 1.8), (P("fx", .02), P("fy", -.12) + .001, 0), 2.6, 2.2, (255, 243, 230), P("flat", 34), "flat")
rx, ry, rz = (P("rx", -.33), P("ry", .20), P("rz", .078)) if layout == "wide" else (P("rx", -.34), P("ry", .20), P("rz", .078))
lamp((rx, ry, rz), (.06, -.02, .004), P("rw", .085), .022, (255, 208, 160), P("rake", 1.25), "rake", spread=2.2)
if "crop" in kv: s.render.use_border = True; s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = (lambda q: (q[0], q[1], 1 - q[3], 1 - q[2]))([float(v) for v in str(kv["crop"]).split(",")])
B.render_groups(out); print("saved", out)
