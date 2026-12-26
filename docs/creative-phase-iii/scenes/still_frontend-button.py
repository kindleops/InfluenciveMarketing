"""One button the size of a table: a satin black pill in a porcelain slab, "Check dates" inlaid in white, a groove for a ring of light around it (dark=0 gives the first, white one).
run.sh scenes/still_frontend-button.py [wide|tall] [sketch|proof|final] [state=rest|pressed|focus] [key=value …]
"wide final" or "tall final" gives all states in one go: at rest, then pressed; each is rendered once, with the ring's light apart from all other light, and written twice, without the light (….png) and with it (….focus.png).
The pressed picture is rendered only where something changes (part=x0,y0,x1,y1). work/still/deliver_button.sh does the darkroom work (retouch.py), converts and checks."""
import math, sys, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
wide = "tall" not in sys.argv
j = T.job("frontend-button", state="rest", el=37 if wide else 38, az=0, h=2.28 if wide else 2.95, ax=.763 if wide else .655, ay=.465 if wide else .55, turn=50 if wide else 55, lens=75, blur=4.6, up=.27, L=3.25, cap=.252,
          sun=1, shade=.115, sel=25, saz=-104, soft=2.2, boxes=1, warm=.5, blush=1, glaze=.46, k=60, baz=150, bel=36, bw=.5, bh=1.6, ring=.135, lit=2.0, spill=6, cool=1.55, low=.08, warmth=.68, wave=.011, hair=.006, collar=.024, sss=.18, part="", split=1, dark=.75, blue=1.42, cr=.10, ct=.24, sp=.03, ro=.55, dep=.0022, cha=.0010)
if j.q == "final": j.spp = min(j.spp, 24)      # smooth surfaces: more only costs time
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool, low=p.low)
R, D, G = .5, p.L - 1.0, p.hair + p.collar + .0015; down = p.up / 3 if p.state == "pressed" else 0.0; top = p.up; turn = Matrix.Rotation(math.radians(p.turn), 4, "Z")

# glaze: thin and light on the edges, deeper where it has run together at the foot
h = T.Hand("glaze", rough=p.ro, spec=p.sp, coat=p.ct, coat_ior=1.52); z = h.node("SeparateXYZ", out=2, Vector=h.at()); g = p.glaze; body = (g * 1.0, g * .985, g * 1.02); pool = (g * .66, g * .66, g * .84)
if p.dark: p.sss = 0; body = tuple(p.dark * v for v in (.0100, .0098, .0100 * p.blue)); pool = tuple(.55 * v for v in body)      # black glaze, a breath of blue in it
h.set(color=h.mix(h.range(z, -.02, .13, 1, 0), h.mix(h.noise(.9, 3, .5), body, tuple(c * .955 for c in body)), pool), coat_rough=h.range(h.smudge(.8), 0, 1, p.cr, p.cr + .04), coat_normal=h.bump(h.noise(1.4, 2, .4), p.wave, 1.0)); glaze = h.m
if p.sss: h.set(sss=p.sss, sss_r=(1.0, .92, .84), sss_k=.05)      # light goes a little way into porcelain
ink = T.Hand("ink", color=(.78, .775, .80) if p.dark else (.0024, .0024, .0034), rough=.6, spec=.06).m
h = T.Hand("collar", color=(.20, .10, .06), rough=.36, spec=.35); h.set(emit=tuple(p.warmth * v for v in T.unfilm((250, 200, 170))), emit_k=h.range(h.node("LightPath"), 0, 1, .3, 1, soft=False)); peach = h.m      # enamel; it lies in the pill's shadow for most of its way and carries a little light of its own, or it would turn brown

pill = T.lathe([(0, -.60), (R, -.60), (R, top, .075), (R - .17, top - .010, .5), (R - .36, top - .024, .5), (0, top - .028)], glaze, seg=240, stretch=D, name="pill")
def dish(a): a[:, 2] += top - np.interp(np.abs(a[:, 1]), [0, R - .36, R - .17], [.028, .024, .010]); return a
W = T.words("Check dates", "inter-500", cap=p.cap, depth=p.dep, chamfer=p.cha, track=-.012, align="center", mat=ink); T.shift(W, .02, -p.cap / 2); T.bend(W, dish); T.cut(pill, W)

# the slab: a soft lip, then a slim collar of peach enamel, then a hairline gap to the pill; further out the groove with the light guide
slab = st.floor.data.materials[0]; arc = lambda r, q, n=8: [(r + q - q * math.cos(a), -q + q * math.sin(a)) for a in np.linspace(0, math.radians(84), n)]
gap = T.lathe([(0, -.70), (R + G, -.70), (R + G, .2), (0, .2)], slab, bevel=0, seg=240, stretch=D, name="gap")
collar = T.lathe([(R + p.hair, -.12), (R + p.hair + p.collar, -.12), (R + p.hair + p.collar, .002), (R + p.hair, .002)], peach, bevel=.007, seg=240, stretch=D, closed=True, name="collar"); collar.matrix_world = turn
lip = T.lathe([(0, -.018)] + [(x, y, 0) for x, y in arc(R + G, .018)] + [(R + G + .019, .2), (0, .2)], slab, bevel=0, seg=240, stretch=D, name="lip")
a, b = R + p.ring, R + p.ring + .036; q = .009
groove = T.lathe([(a, -.055), (b, -.055)] + [(x, y, 0) for x, y in arc(b, q)] + [(b + q, .1), (a - q, .1)] + [(2 * a - x, y, 0) for x, y in arc(a, q)][::-1], slab, bevel=0, seg=240, stretch=D, closed=True, name="groove")
for t in (gap, lip, groove): t.matrix_world = turn
T.cut(st.floor, [gap, lip, groove])
# the light guide in the groove: smoked glass, dark at rest; in the focused state it lights up, and its light falls on what is near
h = T.Hand("guide", color=(.12, .12, .175), rough=.30, spec=.4)
split = p.state != "focus" and not j.crop and (j.q == "final" or p.split > 1)
if p.state == "focus" or split: h.set(emit=S.rgb((134, 78, 255)), emit_k=h.range(h.node("LightPath"), 0, 1, p.spill, p.lit, soft=False))
guide = T.lathe([(a + .006, -.056), (b - .006, -.056), (b - .006, -.034), (a + .006, -.034)], h.m, bevel=.004, seg=240, stretch=D, closed=True, name="guide"); guide.matrix_world = turn
pill.matrix_world = Matrix.Translation((0, 0, -down)) @ turn
if p.k: T.box(st, "window", p.baz, p.bel, 2.6, p.bw, p.bh, (240, 238, 255), p.k, hard="left", falloff=.6)

foc = turn @ Vector((-.12, 0, top)); T.cam(j.kind, (0, 0, 0), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur)
w = lambda x, y=0, z=top: T.where(turn @ Vector((x, y, z)))
print("left end", w(-D / 2, .7, 0), w(-D / 2 - .7, 0, 0), "text", w(-1.01), w(1.03), "right end", w(D / 2 + R), "center", w(0))
if p.part: r = st.s.render; x0, y0, x1, y1 = [float(v) for v in p.part.split(",")]; r.use_border, r.use_crop_to_border = True, False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0
if split:
    for o in bpy.context.scene.objects: S.group(o, "focus" if o == guide else "base")
    S.world_group("base"); res = S.render_groups(T.OUT + "_btn-" + j.kind + "-" + p.state + "-" + j.q); S.develop(res["base"], j.path); S.develop(res["base"] + res["focus"], j.path.replace(".png", ".focus.png")); T.finish(j.path, st, render=False)
else: T.finish(j.path, st)
if j.q == "final" and p.state == "rest" and not (j.crop or j.tag or p.part):      # the same place in the queue also gives the pressed state
    import runpy; sys.argv = [sys.argv[0], j.kind, "final", "state=pressed", "tag=pressed", "part=" + (".345,0,1,1" if wide else ".03,.2,1,1")]; runpy.run_path(__file__, run_name="__main__")
