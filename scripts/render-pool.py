"""An indoor teaching pool for the multi-location hub, built and lit in Blender (Cycles).

Run: python scripts/render-pool.py <view> <out.png> [samples] [width]
Views: deck (down the lanes from the shallow end), side (across the lanes),
lane (at water level along one lane).
Reuses the material and geometry helpers from render-houses.py. Needs the bpy
module (Blender as a Python package); renders with Cycles on the CPU.
"""
import sys, math
src = open(__file__.replace("render-pool.py", "render-houses.py")).read()
exec(src.split("# ---------- the houses")[0])

VIEW = NAME


def mat_tile(name, c1, c2, grout, size=0.12, rough=0.25):
    m, nt, b = nodes_mat(name)
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Color1"].default_value = (*c1, 1); br.inputs["Color2"].default_value = (*c2, 1)
    br.inputs["Mortar"].default_value = (*grout, 1)
    br.inputs["Scale"].default_value = 1.0 / size
    br.inputs["Mortar Size"].default_value = 0.04
    br.inputs["Brick Width"].default_value = 1.0; br.inputs["Row Height"].default_value = 1.0
    br.offset = 0.0
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], inp(b, "Base Color"))
    inp(b, "Roughness").default_value = rough
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.3; bp.invert = True
    nt.links.new(br.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], inp(b, "Normal"))
    return m


def mat_water(name):
    m, nt, b = nodes_mat(name)
    inp(b, "Base Color").default_value = (0.6, 0.9, 0.92, 1)
    inp(b, "Transmission Weight", "Transmission").default_value = 1.0
    inp(b, "IOR").default_value = 1.33
    inp(b, "Roughness").default_value = 0.02
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 6
    nz.inputs["Distortion"].default_value = 0.6
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.3
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], inp(b, "Normal"))
    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (0.22, 0.72, 0.8, 1); vol.inputs["Density"].default_value = 1.8
    nt.links.new(vol.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    return m


def cyl(name, x, y, z, r, length, axis, mat, verts=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=length, location=(x, y, z))
    o = bpy.context.active_object
    if axis == "y":
        o.rotation_euler = (math.radians(90), 0, 0)
    elif axis == "x":
        o.rotation_euler = (0, math.radians(90), 0)
    o.data.materials.append(mat)
    return o


S.cycles.max_bounces = 10
S.cycles.transmission_bounces = 8
L_LEN, LANES, LANE_W = 22.86, 6, 2.1     # a 25-yard pool, six lanes
PW = LANES * LANE_W
DEPTH = 1.2

wall_tile = mat_tile("walltile", (0.86, 0.88, 0.87), (0.82, 0.85, 0.85), (0.6, 0.62, 0.62), size=0.1)
basin = mat_tile("basin", (0.36, 0.66, 0.76), (0.32, 0.62, 0.73), (0.3, 0.46, 0.52), size=0.15)
deck = mat_tile("deck", (0.55, 0.55, 0.52), (0.5, 0.5, 0.48), (0.36, 0.36, 0.34), size=0.3, rough=0.55)
navy = mat_plain("navy", (0.02, 0.05, 0.12), rough=0.3)
water = mat_water("water")
red = mat_plain("red", (0.55, 0.03, 0.02), rough=0.35)
white = mat_plain("white", (0.8, 0.8, 0.78), rough=0.35)
blue = mat_plain("blue", (0.02, 0.12, 0.45), rough=0.35)
steel = mat_plain("steel", (0.7, 0.7, 0.72), rough=0.25, metal=1.0)
wood = mat_bands("wood", (0.62, 0.5, 0.36), (0.72, 0.6, 0.45), axis="x", freq=60, rough=0.6, bump=0.1)
ceil = mat_plain("ceiling", (0.72, 0.72, 0.7), rough=0.8)
glass = mat_glass("glass")
frame = mat_plain("frame", (0.05, 0.05, 0.055), rough=0.4)
wallpaint = mat_noisy("paint", (0.66, 0.65, 0.62), (0.7, 0.69, 0.66), rough=0.85, scale=3, bump=0.02)

# basin: floor, walls, water surface just below the deck
box("floor", 0, 0, -DEPTH - 0.1, PW, L_LEN, -DEPTH, basin)
box("wall_w", -0.2, 0, -DEPTH, 0, L_LEN, 0, basin)
box("wall_e", PW, 0, -DEPTH, PW + 0.2, L_LEN, 0, basin)
box("wall_s", 0, -0.2, -DEPTH, PW, 0, 0, basin)
box("wall_n", 0, L_LEN, -DEPTH, PW, L_LEN + 0.2, 0, basin)
box("water", 0, 0, -DEPTH, PW, L_LEN, -0.12, water)
# lane lines on the floor with their T at each end, and targets on the end walls
for i in range(LANES):
    cx = (i + 0.5) * LANE_W
    box(f"line{i}", cx - 0.13, 2.0, -DEPTH + 0.002, cx + 0.13, L_LEN - 2.0, -DEPTH + 0.004, navy)
    for y0 in (2.0, L_LEN - 2.0):
        box(f"t{i}{y0}", cx - 0.5, y0 - 0.13, -DEPTH + 0.002, cx + 0.5, y0 + 0.13, -DEPTH + 0.004, navy)
    box(f"tg{i}", cx - 0.13, L_LEN - 0.003, -DEPTH + 0.2, cx + 0.13, L_LEN, -0.35, navy)
    box(f"tgs{i}", cx - 0.13, 0, -DEPTH + 0.2, cx + 0.13, 0.003, -0.35, navy)
# gutter lip and deck
box("deck_s", -6, -5, -0.02, PW + 6, 0, 0, deck)
box("deck_n", -6, L_LEN, -0.02, PW + 6, L_LEN + 4, 0, deck)
box("deck_w", -6, 0, -0.02, 0, L_LEN, 0, deck)
box("deck_e", PW, 0, -0.02, PW + 6, L_LEN, 0, deck)
for (x0, y0, x1, y1) in [(-0.25, -0.25, PW + 0.25, 0), (-0.25, L_LEN, PW + 0.25, L_LEN + 0.25), (-0.25, 0, 0, L_LEN), (PW, 0, PW + 0.25, L_LEN)]:
    box("lip", x0, y0, 0, x1, y1, 0.03, white)
# lane ropes: discs, red at the ends, blue and white between
for i in range(1, LANES):
    x = i * LANE_W
    n = int(L_LEN / 0.16)
    for k in range(n):
        y = 0.1 + k * 0.16
        far = y < 4.6 or y > L_LEN - 4.6
        mat = red if far else (blue if (k // 3) % 2 else white)
        cyl(f"rope{i}_{k}", x, y, -0.1, 0.06, 0.1, "y", mat, verts=10)
# starting blocks on the near end
for i in range(LANES):
    cx = (i + 0.5) * LANE_W
    box(f"blk{i}", cx - 0.26, -0.75, 0, cx + 0.26, -0.05, 0.72, white)
    box(f"blkt{i}", cx - 0.28, -0.78, 0.72, cx + 0.28, 0.02, 0.76, navy)
# ladders on the side wall
for y in (1.4, L_LEN - 1.4):
    for dx in (-0.25, 0.25):
        cyl("lad", PW + 0.35, y + dx, 0.45, 0.025, 0.9, "z", steel)
# hall: tiled walls to a painted band, long window wall on the east, timber ceiling
H = 7.5
box("hall_w", -6.2, -5, 0, -6, L_LEN + 4, H, wallpaint)
box("hall_wt", -6.0, -5, 0, -5.98, L_LEN + 4, 1.4, wall_tile)
box("hall_n", -6, L_LEN + 4, 0, PW + 6, L_LEN + 4.2, H, wallpaint)
box("hall_nt", -6, L_LEN + 3.98, 0, PW + 6, L_LEN + 4, 1.4, wall_tile)
box("hall_s", -6, -5.2, 0, PW + 6, -5, H, wallpaint)
# east window wall: mullioned glazing over a tiled base
EX = PW + 6
box("e_base", EX, -5, 0, EX + 0.2, L_LEN + 4, 1.0, wall_tile)
box("e_head", EX, -5, 5.6, EX + 0.2, L_LEN + 4, H, wallpaint)
y = -5.0
while y <= L_LEN + 4:
    box("mull", EX - 0.05, y - 0.05, 1.0, EX + 0.12, y + 0.05, 5.6, frame)
    y += 2.3
box("transom", EX - 0.05, -5, 3.25, EX + 0.12, L_LEN + 4, 3.33, frame)
box("ceiling", -6, -5, H, EX, L_LEN + 4, H + 0.2, ceil)
yb = -4
while yb < L_LEN + 4:
    box("beam", -6, yb, H - 0.55, EX, yb + 0.22, H, wood)
    yb += 2.4
# pace clock and flags strung across the lanes at the backstroke marks
for yf in (4.57, L_LEN - 4.57):
    box("flagline", -6, yf - 0.006, 2.1, EX, yf + 0.006, 2.112, frame)
    x = -5.8
    k = 0
    while x < EX - 0.2:
        prism("flag", [(x, 2.1), (x + 0.3, 2.1), (x + 0.15, 1.82)], "y", yf - 0.003, yf + 0.003, [red, white, blue][k % 3])
        x += 0.34; k += 1
cyl("clock", -5.95, L_LEN * 0.45, 3.0, 0.45, 0.06, "x", white, verts=48)
cyl("clockrim", -5.97, L_LEN * 0.45, 3.0, 0.48, 0.04, "x", navy, verts=48)
# a few kickboards on the deck
for k, c in enumerate([blue, red, white, blue]):
    box("kb", -3.5 + k * 0.02, 2 + k * 0.05, 0.02 + k * 0.03, -2.9 + k * 0.02, 2.45 + k * 0.05, 0.045 + k * 0.03, c)

# outside the glazing: lawn and a tree line
box("lawn", EX + 0.2, -30, -0.05, EX + 60, L_LEN + 30, 0, mat_noisy("grass", (0.05, 0.1, 0.02), (0.1, 0.16, 0.04), rough=0.95, scale=2))
LEAFX = mat_leaf("leafx", (0.03, 0.07, 0.015), (0.09, 0.14, 0.035))
BARKX = mat_noisy("barkx", (0.06, 0.045, 0.035), (0.12, 0.09, 0.07), rough=0.9, scale=12)
for k, ty in enumerate([-2, 6, 13, 21, 28]):
    tree(f"tx{k}", EX + 14 + (k % 2) * 5, ty, 9, 3.8, LEAFX, BARKX, seed=k + 3, n=4000)
# daylight: sky through the glazing and a low sun raking across the water, plus soft ceiling fill
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True
sky = w.node_tree.nodes.new("ShaderNodeTexSky")
try:
    sky.sky_type = "MULTIPLE_SCATTERING"
except Exception:
    sky.sky_type = "NISHITA"
sky.sun_elevation = math.radians(28); sky.sun_rotation = math.radians(100)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
w.node_tree.links.new(sky.outputs[0], w.node_tree.nodes["Background"].inputs[0])
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 3.2; sun.angle = math.radians(1.5); sun.color = (1.0, 0.94, 0.86)
so = link(bpy.data.objects.new("sun", sun)); so.rotation_euler = (math.radians(62), 0, math.radians(-100))
yl = 0
while yl < L_LEN:
    for xl in (PW * 0.25, PW * 0.75):
        A = bpy.data.lights.new("a", "AREA"); A.energy = 180; A.size = 1.2; A.color = (1.0, 0.97, 0.92)
        o = link(bpy.data.objects.new("a", A)); o.location = (xl, yl + 1.2, H - 0.6)
    yl += 4.8

if VIEW == "lane":
    camera((LANE_W * 3.0 + 0.35, 0.25, 0.5), (LANE_W * 3.6, L_LEN * 0.95, -0.35), lens=28)
elif VIEW == "side":
    camera((-4.6, 9.0, 1.7), (PW * 0.75, L_LEN * 0.62, -0.7), lens=26)
else:
    camera((-2.5, -4.6, 3.1), (PW * 0.6, L_LEN * 0.7, -0.8), lens=25)
S.view_settings.exposure = -0.35
S.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("done", OUT)
