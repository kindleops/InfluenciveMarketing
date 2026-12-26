"""The photograph on the poster of still_paid-lightbox: Kestova's five quart stockpot, teal enamel over steel, on a warm set.
run.sh scenes/still_paid-lightbox_pot.py wide [sketch|proof|final]"""
import math, bpy, numpy as np
from mathutils import Vector
from lib import sky as S, still as T
j = T.job("paid-lightbox_pot", h=2.95, el=9, az=0, ax=.765, ay=.60)
p = j.p; st = T._stage("morning", 1536 if j.q == "final" else j.w, 960 if j.q == "final" else j.h, j.spp, 2.6, (0, 0, .7), "AgX - Medium High Contrast", 0.0, j.crop); st.floor = None
S.world("dusk", gain=.10, floor=.6)
# set: a seamless sweep in warm plaster
h = T.Hand("sweep", color=(.72, .42, .28), rough=.85, spec=.15); h.set(normal=h.bump(h.noise(60, 5), .002, .4))
n = 40; prof = [(-9, 0)] + [(2.6 + 1.6 * math.sin(a), 1.6 - 1.6 * math.cos(a)) for a in np.linspace(0, math.pi / 2, n)] + [(4.2, 9)]
T.mesh([(x, y, z) for x in (-14, 14) for y, z in prof], [(i, i + 1, i + 1 + len(prof), i + len(prof)) for i in range(len(prof) - 1)], h.m, "sweep")
e = T.Hand("teal enamel", rough=.35, spec=.25, coat=.55, coat_rough=.045, coat_ior=1.52); v = e.node("TexVoronoi", Vector=e.at(), Scale=15); big = e.node("TexVoronoi", Vector=e.at(shift=(3, 1, 2)), Scale=9)
t = e.math("MAXIMUM", e.range(v, .055, .10, .8, 0), e.range(big, .06, .085, .8, 0)); e.set(color=e.mix(t, (.007, .062, .054), (.55, .60, .56)), coat_normal=e.bump(e.noise(2.1, 2, .4), .008))
steel = T.polished("rim", rough=.10); knobm = T.lacquer("knob", (.008, .008, .009), .3)
R, H = 1.0, 1.28
T.lathe([(0, 0), (R - .10, 0, .02), (R - .015, .09, .12), (R, H, .01), (R - .02, H + .005), (R - .025, .2), (0, .16)], e.m, bevel=.01, seg=256, name="body")
T.lathe([(R - .02, H - .012), (R + .030, H - .012), (R + .030, H + .030), (R - .02, H + .030)], steel, bevel=.018, seg=256, closed=True, name="rim")
T.lathe([(0, H + .02), (R + .022, H + .034), (R + .024, H + .062)] + [(r, H + .062 + .30 * (1 - (r / .985) ** 2.6), .001) for r in np.linspace(.975, .12, 34)] + [(0, H + .364)], e.m, bevel=.012, seg=256, name="lid")
T.lathe([(R + .002, H + .034), (R + .034, H + .034), (R + .034, H + .064), (R + .002, H + .064)], steel, bevel=.012, seg=256, closed=True, name="lidrim")
T.lathe([(0, H + .35), (.10, H + .35), (.085, H + .43, .03), (.17, H + .50, .04), (.165, H + .56, .04), (0, H + .575)], knobm, bevel=.02, seg=128, name="knob")
for s in (-1, 1):
    z = H - .24; T.tube([(s * (R - .02), -.27, z), (s * (R + .06), -.27, z + .005), (s * (R + .24), -.23, z + .03), (s * (R + .285), 0, z + .04), (s * (R + .24), .23, z + .03), (s * (R + .06), .27, z + .005), (s * (R - .02), .27, z)], .052, e.m, "handle", res=12)
    for y in (-.27, .27): T.lathe([(0, 0), (.095, 0), (.085, .022), (0, .026)], e.m, bevel=.01, seg=48, name="boss").matrix_world = __import__("mathutils").Matrix.Translation((s * (math.sqrt(R * R - .27 ** 2) - .012), y, z)) @ Vector((s * math.sqrt(1 - .27 ** 2), y, 0)).to_track_quat("Z", "Y").to_matrix().to_4x4()
S.area((-5.5, -4, 5), (-3, 3.5, 2.2), 4, (255, 226, 206), 520, 3, "wash"); T.lamp(st, "key", -70, 38, 2.0, 1.0, 1.3, (255, 246, 236), 2.1, edge=.06, fall=.35); T.lamp(st, "warm", 85, 16, 2.0, .5, 1.2, (255, 214, 186), .8); T.lamp(st, "top", 170, 70, 2.0, 1.4, .8, (255, 236, 220), .9)
T.cam(j.kind, (0, 0, .8), p.h, az=p.az, el=p.el, lens=85, at=(p.ax, p.ay), blur=3)
T.finish(j.path, st)
