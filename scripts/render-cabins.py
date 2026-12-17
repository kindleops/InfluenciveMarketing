"""Cabin listing photographs for the front-end page, rendered in code.

A small signed-distance ray marcher in numpy: terrain, a stand of pines,
a cabin (A-frame or gabled), warm windows, soft shadows, sky light and
atmospheric fog. Four scenes, one per listing variant.

    python3 scripts/render-cabins.py public/services/frontend
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

import os
W, H = int(os.environ.get("W", 720)), int(os.environ.get("H", 405))


def norm(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def hash2(ix, iz):
    n = np.sin(ix * 127.1 + iz * 311.7) * 43758.5453
    return n - np.floor(n)


def terrain_h(x, z, sc):
    h = 0.25 * np.sin(x * 0.18 + 1.3) * np.cos(z * 0.13) + 0.12 * np.sin(x * 0.55 + z * 0.4)
    h += sc["slope"] * np.maximum(z - 6, 0) * 0.08
    return h


def sd_box(p, b):
    q = np.abs(p) - b
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(np.max(q, axis=-1), 0)


def sd_aframe(p, w, h, d):
    # triangular prism, apex up, along z
    x = np.abs(p[..., 0])
    y = p[..., 1]
    z = np.abs(p[..., 2]) - d
    # 2D triangle: base half-width w at y=0, apex at y=h
    k = h / w
    nx, ny = k / np.sqrt(1 + k * k), 1 / np.sqrt(1 + k * k)
    d2 = np.maximum(nx * x + ny * y - ny * h, -y)
    return np.maximum(d2, z)


def sd_gable(p, w, h, d, roof):
    body = sd_box(p - np.array([0, h / 2, 0]), np.array([w, h / 2, d]))
    q = p - np.array([0, h, 0])
    r = sd_aframe(q, w * 1.12, roof, d * 1.06)
    return np.minimum(body, r)


def scene(p, sc, want_id=False):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    ground = y - terrain_h(x, z, sc)
    # pines: one per 2.6 m cell, jittered; skip cells near the cabin and the camera path
    cell = 2.6
    ix, iz = np.floor(x / cell), np.floor(z / cell)
    jx = hash2(ix, iz) - 0.5
    jz = hash2(iz + 7.3, ix - 2.1) - 0.5
    cx = (ix + 0.5 + jx * 0.7) * cell
    cz = (iz + 0.5 + jz * 0.7) * cell
    keep = (np.abs(cx - sc["cabin"][0]) > 4.2) | (np.abs(cz - sc["cabin"][2]) > 4.6)
    keep &= ~((np.abs(cx) < 3.2) & (cz < sc["cabin"][2] - 3))
    keep &= (cx - sc["cam"][0]) ** 2 + (cz - sc["cam"][2]) ** 2 > 16
    keep &= hash2(ix + 3.1, iz + 9.7) < sc["density"]
    th = 4.5 + 3.5 * hash2(ix - 5.5, iz + 1.1)
    base = terrain_h(cx, cz, sc)
    lx, lz = x - cx, z - cz
    ly = y - base
    rr = np.sqrt(lx * lx + lz * lz)
    # cone: radius shrinks with height; a few tiers via a ripple
    tier = np.mod(ly * 1.25, 1.0)
    rad = (1.0 - ly / th) * (1.15 + 0.45 * hash2(ix, iz + 4)) * (0.72 + 0.38 * (1 - tier))
    cone = np.where((ly > 0.9) & (ly < th), (rr - np.maximum(rad, 0)) * 0.6, 1e3)
    cone = np.maximum(cone, np.maximum(0.9 - ly, ly - th))
    trunk = np.maximum(rr - 0.12, np.maximum(-ly, ly - 1.2))
    tree = np.where(keep, np.minimum(cone, trunk), 1e3)
    # step cap so the march never jumps a neighbouring cell
    tree = np.minimum(tree, cell * 0.45)
    c = p - np.array(sc["cabin"])
    c = rot_y(c, sc["yaw"])
    if sc["kind"] == "aframe":
        cab = sd_aframe(c - np.array([0, 0.35, 0]), 2.6, 4.6, 2.8)
    else:
        cab = sd_gable(c - np.array([0, 0.35, 0]), 2.4, 2.4, 3.0, 1.7)
    deck = sd_box(c - np.array([0, 0.18, 3.6]), np.array([2.9, 0.18, 0.9]))
    base = sd_box(c - np.array([0, 0.17, 0]), np.array([2.5, 0.17, 2.9]))
    cab = np.minimum(cab, np.minimum(deck, base))
    d = np.minimum(np.minimum(ground, tree), cab)
    if not want_id:
        return d
    ids = np.where(d == ground, 0, np.where(d == cab, 2, 1))
    return d, ids


def rot_y(p, a):
    ca, sa = np.cos(a), np.sin(a)
    x = p[..., 0] * ca - p[..., 2] * sa
    z = p[..., 0] * sa + p[..., 2] * ca
    return np.stack([x, p[..., 1], z], -1)


def normal(p, sc):
    e = 0.01
    ex = np.array([e, 0, 0])
    ey = np.array([0, e, 0])
    ez = np.array([0, 0, e])
    n = np.stack(
        [scene(p + ex, sc) - scene(p - ex, sc), scene(p + ey, sc) - scene(p - ey, sc), scene(p + ez, sc) - scene(p - ez, sc)], -1
    )
    return norm(n)


def soft_shadow(p, ldir, sc, steps=40):
    res = np.ones(p.shape[:-1])
    t = np.full(p.shape[:-1], 0.05)
    for _ in range(steps):
        h = scene(p + ldir * t[..., None], sc)
        res = np.minimum(res, 10 * h / t)
        t += np.clip(h, 0.05, 0.6)
    return np.clip(res, 0, 1)


def ao(p, n, sc):
    occ = np.zeros(p.shape[:-1])
    w = 1.0
    for i in range(1, 6):
        h = 0.12 * i
        d = scene(p + n * h, sc)
        occ += (h - d) * w
        w *= 0.7
    return np.clip(1 - 1.6 * occ, 0, 1)


def sky(rd, sc):
    t = np.clip(rd[..., 1], -0.2, 1)
    top, hor = np.array(sc["sky_top"]), np.array(sc["sky_hor"])
    g = np.clip(t * 2.2, 0, 1)[..., None] ** 0.7
    col = hor * (1 - g) + top * g
    s = np.clip(np.sum(rd * sc["sun"], -1), 0, 1)
    col += np.array(sc["sun_col"]) * (s**60 * 0.6 + s**8 * 0.12)[..., None]
    # far ridgelines, painted into the sky
    az = np.arctan2(rd[..., 0], rd[..., 2])
    ridge = 0.035 + 0.025 * np.sin(az * 7 + 1) + 0.015 * np.sin(az * 17 + 2)
    r2 = 0.018 + 0.02 * np.sin(az * 5 + 4) + 0.01 * np.sin(az * 23)
    m1 = (rd[..., 1] < ridge)[..., None]
    m2 = (rd[..., 1] < r2)[..., None]
    col = np.where(m1, col * 0.78 + np.array(sc["fog"]) * 0.22, col)
    col = np.where(m2, col * 0.8 + np.array(sc["fog"]) * 0.12, col)
    return col


def render(sc, out):
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float64)
    u = (xs + 0.5 - W / 2) / H
    v = -(ys + 0.5 - H / 2) / H
    ro = np.array(sc["cam"], dtype=float)
    ta = np.array(sc["look"], dtype=float)
    fw = norm(ta - ro)
    rt = norm(np.cross(fw, np.array([0, 1.0, 0])))
    up = np.cross(rt, fw)
    fov = sc.get("fov", 1.35)
    rd = norm(u[..., None] * rt + v[..., None] * up + fov * fw)
    t = np.zeros((H, W))
    hit = np.zeros((H, W), bool)
    for _ in range(160):
        p = ro + rd * t[..., None]
        d = scene(p, sc)
        hit |= d < 0.002 * t + 0.001
        t = np.where(hit, t, t + d * 0.9)
        if np.all(hit | (t > 90)):
            break
    hit &= t < 90
    p = ro + rd * t[..., None]
    _, ids = scene(p, sc, True)
    n = normal(p, sc)
    sun = norm(np.array(sc["sun"], dtype=float))
    sc["sun"] = sun
    dif = np.clip(np.sum(n * sun, -1), 0, 1)
    sh = soft_shadow(p + n * 0.02, sun, sc)
    occ = ao(p, n, sc)
    skyamb = 0.5 + 0.5 * n[..., 1]
    # albedo by material
    alb = np.zeros((H, W, 3))
    gcol = np.array(sc["ground"])
    grain = 0.85 + 0.15 * np.sin(p[..., 0] * 9) * np.sin(p[..., 2] * 7)
    alb = np.where((ids == 0)[..., None], gcol * grain[..., None], alb)
    tcol = np.array(sc["pine"]) * (0.8 + 0.4 * np.clip(p[..., 1] / 8, 0, 1))[..., None]
    alb = np.where((ids == 1)[..., None], tcol, alb)
    # cabin: siding on walls, darker roof planes, warm glass on the gable face
    c = rot_y(p - np.array(sc["cabin"]), sc["yaw"])
    plank = 0.9 + 0.1 * np.sign(np.sin(c[..., 1] * 18))
    wall = np.array(sc["wall"]) * plank[..., None]
    roofish = np.abs(n[..., 1]) > 0.35
    cab = np.where(roofish[..., None], np.array(sc["roof"]), wall)
    alb = np.where((ids == 2)[..., None], cab, alb)
    lin = alb * (np.array(sc["sun_col"]) * (dif * sh)[..., None] * sc["sun_k"] + np.array(sc["amb"]) * (skyamb * occ)[..., None])
    # windows: emissive panes on the front face of the cabin
    c = c - np.array([0, 0.35, 0])
    front = (np.abs(c[..., 2]) > (2.75 if sc["kind"] == "aframe" else 2.95)) & (np.abs(c[..., 2]) < 3.3) & (c[..., 1] > 0.05) & (ids == 2)
    if sc["kind"] == "aframe":
        pane = front & (c[..., 1] > 0.3) & (c[..., 1] < 3.6) & (np.abs(c[..., 0]) < (2.6 - c[..., 1] * 0.565) - 0.35)
        mull = (np.abs(np.sin(c[..., 0] * 2.4)) < 0.1) | (np.abs(np.sin(c[..., 1] * 1.9)) < 0.08)
    else:
        pane = front & (c[..., 1] > 0.6) & (c[..., 1] < 2.0) & (((np.abs(c[..., 0] - 1.1) < 0.6)) | (np.abs(c[..., 0] + 1.1) < 0.6))
        mull = np.abs(np.sin(c[..., 1] * 4.5)) < 0.08
    glow = pane & ~mull
    warm = np.array(sc["window"])
    inner = 0.55 + 0.45 * np.clip(1.2 - c[..., 1] / 3.4, 0, 1) * (0.75 + 0.25 * np.cos(c[..., 0] * 1.7))
    lin = np.where(glow[..., None], warm * inner[..., None], lin)
    # a little warm spill on the ground in front of the glass
    spill = np.exp(-np.sum((p - (np.array(sc["cabin"]) + rot_y(np.array([[0, 0, 3.6]]), -sc["yaw"])[0])) ** 2, -1) / 3.0)
    lin += (ids == 0)[..., None] * warm * 0.25 * spill[..., None] * sc["spill"]
    bg = sky(rd, sc)
    fogk = 1 - np.exp(-np.maximum(t, 0) * sc["fog_k"])
    col = np.where(hit[..., None], lin * (1 - fogk[..., None]) + np.array(sc["fog"]) * fogk[..., None], bg)
    # filmic-ish tone curve, vignette
    col = col * sc.get("exposure", 1.0)
    col = col / (1 + col * 0.35)
    col = np.clip(col, 0, 1) ** (1 / 2.2)
    vig = 1 - 0.28 * ((u * 0.9) ** 2 + (v * 1.2) ** 2)
    col *= vig[..., None]
    rng = np.random.default_rng(7)
    col += (rng.random(col.shape) - 0.5) * 0.018
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8))
    img = img.filter(ImageFilter.GaussianBlur(0.4))
    img.save(out, "WEBP", quality=82, method=6)


SCENES = [
    # blue hour, A-frame, glass lit
    dict(kind="aframe", cabin=[0.6, 0, 9], yaw=0.55, cam=[-2.0, 1.5, -1.5], look=[0.4, 2.6, 9], sun=[-0.7, 0.1, 0.7],
         sun_col=[1.0, 0.55, 0.3], sun_k=0.7, amb=[0.16, 0.2, 0.34], sky_top=[0.08, 0.12, 0.3], sky_hor=[0.9, 0.55, 0.42],
         fog=[0.3, 0.32, 0.46], fog_k=0.014, ground=[0.26, 0.24, 0.15], pine=[0.05, 0.11, 0.08], wall=[0.42, 0.27, 0.17],
         roof=[0.1, 0.1, 0.11], window=[1.5, 0.82, 0.36], spill=1.0, density=0.75, slope=1.0, exposure=1.1),
    # morning, gabled cabin, sun through the trees
    dict(kind="gable", cabin=[-0.8, 0, 10], yaw=-0.35, cam=[1.8, 1.7, -1.5], look=[-0.6, 2.0, 10], sun=[0.75, 0.42, -0.5],
         sun_col=[1.0, 0.84, 0.6], sun_k=1.7, amb=[0.26, 0.31, 0.38], sky_top=[0.3, 0.5, 0.76], sky_hor=[0.82, 0.86, 0.86],
         fog=[0.64, 0.7, 0.72], fog_k=0.018, ground=[0.3, 0.34, 0.14], pine=[0.07, 0.16, 0.09], wall=[0.52, 0.3, 0.16],
         roof=[0.16, 0.17, 0.18], window=[0.55, 0.42, 0.28], spill=0.0, density=0.7, slope=0.8, exposure=0.95),
    # snow at dusk, A-frame from the side
    dict(kind="aframe", cabin=[-0.4, 0, 10], yaw=-0.6, cam=[2.2, 1.4, -0.5], look=[-0.6, 2.3, 10], sun=[-0.8, 0.12, 0.3],
         sun_col=[1.0, 0.62, 0.45], sun_k=0.7, amb=[0.4, 0.46, 0.62], sky_top=[0.2, 0.26, 0.45], sky_hor=[0.92, 0.72, 0.66],
         fog=[0.5, 0.53, 0.66], fog_k=0.02, ground=[0.82, 0.84, 0.9], pine=[0.07, 0.12, 0.1], wall=[0.5, 0.33, 0.22],
         roof=[0.78, 0.8, 0.86], window=[2.2, 1.35, 0.6], spill=0.8, density=0.7, slope=1.2, exposure=1.0),
    # overcast summer afternoon, gabled cottage, soft light
    dict(kind="gable", cabin=[0.9, 0, 9.5], yaw=0.5, cam=[-1.8, 1.6, -1.2], look=[0.8, 1.9, 9.5], sun=[-0.4, 0.75, -0.5],
         sun_col=[0.95, 0.95, 0.92], sun_k=0.85, amb=[0.44, 0.47, 0.5], sky_top=[0.6, 0.66, 0.74], sky_hor=[0.84, 0.86, 0.86],
         fog=[0.7, 0.73, 0.74], fog_k=0.02, ground=[0.25, 0.36, 0.14], pine=[0.08, 0.17, 0.1], wall=[0.82, 0.8, 0.74],
         roof=[0.26, 0.15, 0.12], window=[0.16, 0.18, 0.2], spill=0.0, density=0.65, slope=0.6, exposure=1.0),
]

if __name__ == "__main__":
    out = sys.argv[1]
    only = [int(a) for a in sys.argv[2:]] or range(len(SCENES))
    for i in only:
        render(dict(SCENES[i]), f"{out}/cabin-{i + 1}.webp")
        print("rendered", i + 1)
