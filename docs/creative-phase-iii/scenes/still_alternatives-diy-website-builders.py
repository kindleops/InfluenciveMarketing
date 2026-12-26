"""A rotary selector from an old power station: glazed porcelain dial, engraved routes, brass studs, a heavy black pointer between two of them. One scene, four pages.
run.sh scenes/still_alternatives-diy-website-builders.py page=diy|free|team|agency [wide|tall] [sketch|proof|final] [key=value …]"""
import math, sys, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
PAGES = dict(
    diy=("alternatives-diy-website-builders", ["Stay", "Theme", "Custom CMS", "Headless", "Studio"]),
    free=("alternatives-freelance-marketplaces", ["Direct", "Network", "Specialist", "Studio", "Hire"]),
    team=("alternatives-in-house-marketing-team", ["Senior hire", "Fractional", "Freelancers", "Agency", "Do less"]),
    agency=("alternatives-traditional-marketing-agency", ["In-house", "Specialist", "Fractional", "Consultant", "Studio"]))
page = next((a[5:] for a in sys.argv if a.startswith("page=")), "team"); sys.argv = [a for a in sys.argv if not a.startswith("page=")]
ID, WORDS = PAGES[page]; tall = "tall" in sys.argv
BASE = dict(A=165, i=0, step=66, el=36, az=-14, h=1.75, cx=.93, cy=.60, roll=-6, lens=85, blur=8, fa=0, fr=1.15, cap=.14, pin=9, flip=1, por=.60, key=1.08, kaz=-118, kel=12, off=0, kd=1.15, kw=.75, kh=.6, kf=.95, boxes=1.0, back=1.0, warm=1.0, waz=60, wel=10, wk=.18, fill=1.0, paz=165, pel=0, pw=.7, ph=1.5, pk=3.2)
LOOK = dict(
    team=dict(A=188, off=6, el=32, az=-10, h=1.66, cx=.985, cy=.47, roll=-4, fr=1.0),
    agency=dict(A=111, i=1, el=62, az=0, h=2.55, cx=.765, cy=.565, warm=.5, roll=0, fr=1.0, fa=40),
    free=dict(A=204, i=1, el=24, az=-6, h=1.55, cx=1.02, cy=.44, roll=0, fr=1.05, blur=10, pin=-1, warm=.6),
    diy=dict(A=130, i=0, el=46, az=0, h=1.85, cx=.905, cy=.72, roll=0, fr=1.0))
TALL = dict(
    team=dict(A=200, el=40, h=2.4, cx=.89, cy=.585, roll=0), agency=dict(A=104, h=3.7, cx=.585, cy=.67), free=dict(h=2.2, cx=.96, cy=.56, back=.6), diy=dict(A=112, el=44, h=2.45, cx=.58, cy=.88, back=.7))
j = T.job(ID, **(BASE | LOOK[page] | (TALL[page] if tall else {}))); p = j.p
st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, back=p.back, warm=p.warm, boxes=p.boxes, fill=p.fill, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, p.kd, p.kw, p.kh, T.LAVENDER, 2.0 * p.key, fall=p.kf)
T.lamp(st, "warm", p.waz, p.wel, 1.8, .42, .9, T.PEACH, p.wk * p.warm)
T.box(st, "panel", p.paz, p.pel or p.el, 2.6, p.pw, p.ph, T.LAVENDER, p.pk * p.boxes, hard="left", falloff=.95)

def glaze():
    """Old electrical porcelain: a white body, darker where the glaze gathers in a groove, a few hair-fine cracks in the glaze, a few specks from the kiln."""
    h = T.Hand("dial glaze", rough=.45, spec=.4, coat=1.0, coat_ior=1.52); c = p.por; body = (c, c * .985, c)
    warp = h.node("VectorMath", {"operation": "ADD"}, i_0=h.at(), i_1=h.node("VectorMath", {"operation": "SCALE"}, i_0=h.node("TexNoise", Vector=h.at(), Scale=3, Detail=3, out=1), Scale=.22))
    crack = h.math("MULTIPLY", h.range(h.node("TexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=warp, Scale=4.6), .0, .010, 1, 0), h.range(h.noise(1.1, 3, .5), .46, .62, 0, .34))
    speck = h.range(h.node("TexVoronoi", Vector=h.at(), Scale=6.5), .014, .026, .7, 0); pool = h.range(h.occlusion(.09), .45, .97, .60, 0)
    col = h.mix(pool, body, (.15, .15, .21)); col = h.mix(crack, col, (.10, .09, .10)); col = h.mix(speck, col, (.05, .04, .035)); sm = h.smudge(.9)
    return h.set(color=col, coat_rough=h.range(sm, 0, 1, .03, .075), coat_normal=h.bump(h.noise(1.7, 2, .4), .005, 1.0)).m
por = glaze(); wall = T.Hand("letter walls", color=(.055, .055, .075), rough=.4, spec=.4, coat=.8, coat_rough=.12).m
black = T.ink("engraving"); brass = T.brass("brass", age=.25, rough=.15, bevel=.004); brass0 = T.brass("studs", age=.10, rough=.12)
bake = T.lacquer("bakelite", (.0045, .0042, .0048), .32); white = T.Hand("line", color=(.88, .88, .90), rough=.6, spec=.2, emit=(.80, .82, 1.0), emit_k=.10).m; dark = T.brushed_steel("gunmetal", color=(.075, .075, .09), rough=.26, lines=.5, bevel=.006); peach = T.enamel("pin", glow=.12, rough=.5, gloss=.1); hole = T.ink("hole")

for m in (bake, white):      # what the glaze mirrors of the knob stays black: a pale streak on the dial looked like a scratch
    t = m.node_tree; b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED"); lp = t.nodes.new("ShaderNodeLightPath"); q = t.nodes.new("ShaderNodeMix"); q.data_type = "RGBA"; sh = t.nodes.new("ShaderNodeBsdfDiffuse"); sh.inputs[0].default_value = (.004, .004, .005, 1); mx = t.nodes.new("ShaderNodeMixShader")
    out = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL"); t.nodes.remove(q); t.links.new(lp.outputs["Is Glossy Ray"], mx.inputs[0]); t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(sh.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
ZD, RD = .30, 1.52
dial = T.lathe([(0, 0), (RD - .05, 0), (RD, .05, .03), (RD, ZD - .13, .10), (RD - .115, ZD - .012, .05), (RD - .150, ZD - .030, .02), (RD - .185, ZD, .03), (.70, ZD, .02), (.68, ZD - .02, .01), (0, ZD - .02)], por, bevel=.01, seg=360, name="dial")
foot = T.lathe([(RD - .1, 0), (RD + .075, 0), (RD + .075, .055, .02), (RD - .1, .055)], dark, bevel=.008, seg=360, closed=True, name="foot")
def at(r, deg, z): return Matrix.Translation((0, 0, z)) @ Matrix.Rotation(math.radians(deg - 90), 4, "Z") @ Matrix.Translation((0, r, 0))
ang = [p.A + (p.i + .5 - k) * p.step for k in range(5)]; RW = 1.075; tools = []
view = math.radians(-90 + p.az)
for w, a in zip(WORDS, ang):
    t = T.words(w, "inter-700", cap=p.cap, depth=.0045 if p.el < 40 else .009, chamfer=.003 if p.el < 40 else .004, align="center", mat=black, track=.004)
    T.paint(t, wall, lambda c, n: np.abs(n[:, 2]) < .95)      # matt black on the floor of the letters, a glazed dark wall that catches the light
    near = math.cos(math.radians(a) - view) > .25      # the side toward the reader: feet outward
    if p.flip and near: T.shift(t, 0, 0, 0, 180); T.shift(t, 0, p.cap, 0)
    tools.append(T.on_ring(t, RW, a, ZD))
tools.append(T.bars([(at(.955, a, ZD), .017, .075) for a in ang], .008, slope=.3, mat=black, name="ticks"))
T.cut(dial, tools)
RS = .875
for a in ang:
    s = T.lathe([(0, -.02), (.062, -.02), (.062, .010, .004)] + [(.056 * math.cos(t), .012 + .040 * math.sin(t)) for t in np.linspace(.12, math.pi / 2, 12)[:-1]] + [(0, .052)], brass0, bevel=.002, seg=96, name="stud"); s.matrix_world = at(RS, a, ZD)
# the stop: a pin that can be set into any of the small holes between the positions
holes = [p.A + (p.i + 1 - k) * p.step for k in range(6)]; pa = p.A + (p.i + 1 if p.pin == 9 else p.pin) * p.step
for a in holes + [pa]:
    if abs(a - p.A) < 1: continue
    ho = T.lathe([(.020, -.02), (.040, -.02), (.040, .006, .003), (.030, .008, .003), (.020, .002)], brass0, bevel=.003, seg=48, closed=True, name="eye"); ho.matrix_world = at(RS, a, ZD)
    pl = T.lathe([(0, -.02), (.022, -.02), (.022, .0005), (0, .0005)], hole, bevel=.001, seg=32, name="hole"); pl.matrix_world = at(RS, a, ZD)
pin = T.lathe([(0, 0), (.030, 0), (.030, .15, .012), (0, .155)], peach, bevel=.008, seg=64, name="pin"); pin.matrix_world = at(RS, pa, ZD)

# the knob: a brass washer, a turned skirt, a bar whose nose is the pointer
T.lathe([(.50, 0), (.66, 0), (.66, .022, .008), (.50, .022)], dark, bevel=.006, seg=200, closed=True, name="washer").location.z = ZD - .02
Z0 = ZD + .004
sk = T.lathe([(0, 0), (.575, 0), (.590, .02, .01), (.590, .085, .02), (.540, .135, .03), (.40, .165, .03), (0, .170)], bake, bevel=.01, seg=300, name="skirt"); sk.location.z = Z0
yb, rb, yf, rf, zb, zf = -.50, .185, .735, .062, .62, .30      # tail, nose, their radii and heights over the skirt's foot
def bar(R=.045, draft=.030, n=40):
    L = yf - yb; phi = math.asin((rb - rf) / L)
    def outline(d):
        a, b = rb - d, rf - d; q = []
        q += [(b * math.sin(t), yf + b * math.cos(t)) for t in np.linspace(math.pi / 2 - phi, -math.pi / 2 + phi, n)]
        q += [(-(1 - s) * b * math.cos(phi) - s * a * math.cos(phi), (yf + b * math.sin(phi)) * (1 - s) + (yb + a * math.sin(phi)) * s) for s in np.linspace(0, 1, 26)[1:-1]]
        q += [(a * math.sin(t), yb + a * math.cos(t)) for t in np.linspace(-math.pi / 2 + phi, -3 * math.pi / 2 - phi, n * 2)]
        q += [((1 - s) * a * math.cos(phi) + s * b * math.cos(phi), (yb + a * math.sin(phi)) * (1 - s) + (yf + b * math.sin(phi)) * s) for s in np.linspace(0, 1, 26)[1:-1]]
        return np.array(q)
    top = lambda y: zf + (zb - zf) * (yf - y) / L
    rows = []
    for f in np.linspace(0, 1, 5): o = outline(-draft * (1 - f)); rows.append(np.c_[o, .06 + (top(o[:, 1]) - R - .06) * f])
    for t in np.linspace(0, math.pi / 2, 9)[1:]: o = outline(R * (1 - math.cos(t))); rows.append(np.c_[o, top(o[:, 1]) - R + R * math.sin(t)])
    N = len(rows[0]); V = np.concatenate(rows); F = [tuple(range(N))[::1], tuple((len(rows) - 1) * N + k for k in range(N))[::-1]]
    for a in range(len(rows) - 1): F += [((a + 1) * N + k, (a + 1) * N + (k + 1) % N, a * N + (k + 1) % N, a * N + k) for k in range(N)]
    o = T.mesh(V, F, bake, "bar", sharp=40); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o, top
b, top = bar(); sl = math.atan2(zf - zb, yf - yb); wl = .044
T.cut(b, T.bars([(Matrix.Translation((0, .115, top(.115))) @ Matrix.Rotation(sl, 4, "X"), wl, (yf + rf - .115) / math.cos(sl) + .02)], .011, slope=.12, mat=white, name="line"))
T.cut(b, T.bars([(Matrix.Translation((0, yf + rf + .012, zf + .02)) @ Matrix.Rotation(math.radians(-90), 4, "X"), wl, zf - .02)], .026, slope=.05, mat=white, name="nose"))
T.dress(b, True, 40); b.matrix_world = at(0, p.A + p.off, Z0)
sc = T.screw(.075, brass0, "slot", 34); sc.matrix_world = at(0, p.A + p.off, Z0) @ Matrix.Translation((0, -.02, top(-.02) - .006)) @ Matrix.Rotation(sl, 4, "X") @ sc.matrix_world

foc = at(p.fr, p.A + p.fa, ZD).translation
T.cam(j.kind, (0, 0, ZD), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.cx, p.cy), focus=foc, blur=p.blur, roll=p.roll)
xs = [T.where(at(RD + .075, a, .1).translation) for a in range(0, 360, 4)]; print("index left %.1f  center" % min(x for x, _ in xs), T.where((0, 0, .5)), "pin", T.where(at(RS, pa, ZD + .1).translation), *[(w, T.where(at(1.15, a, ZD).translation)) for w, a in zip(WORDS, ang)])
T.finish(j.path, st)
