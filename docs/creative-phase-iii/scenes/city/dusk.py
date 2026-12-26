"""The night flight, for any city: Austin's camera, air, film, lamps and water, unchanged.
dusk.py <slug> wide|tall <W> <out.png> [cam=lat,lon,alt,az,pitch,vfov] [win=x,y] [key=value ...]
win: only a piece of 800 x 450 pixels of that size, from x, y: how the final will look close up, without the lock.
Only what the table may set per city: lamp (exposure of the lights; a dense city needs a shorter one), sun (where on the horizon the glow stands)."""
import time, numba as nb
from city import *
from terrain import march, sample, sample_long, slope
from scipy import ndimage as ndi
from PIL import Image
F32 = np.float32
SRGB = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 1e-9, None) ** (1 / 2.4) - .055)
def lin(*c): c = np.array(c, np.float64) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F32)
P = dict(ss=1, expo=1.0, lamp=6.6e-4, fall=1.45, fall35=1.0, beta=.034, hs=1.9, amb=.060, spill=.026, psf=.78, sun=.80, sunw=.21, peach=1.0, i35=1.0, bloom=1.0, ex=1.0, hue=.50, relief=4.2, water=1.0, far0=135., far1=215., swell=.75, edge=1.0)

@nb.njit(fastmath=True, cache=True)
def splat(buf, X, Y, F, col, lay, T, dist, tol, w, h):
    n = 0
    for i in range(X.shape[0]):
        x = X[i] - .5; y = Y[i] - .5; ix = int(math.floor(x)); iy = int(math.floor(y))
        if ix < -1 or iy < -1 or ix >= w or iy >= h: continue
        t = T[min(h - 1, iy + 1), min(w - 1, max(ix, 0))]
        if t > 0 and dist[i] > t + tol + .012 * t: continue
        fx = x - ix; fy = y - iy; L = lay[i]; n += 1
        for j in range(2):
            yy = iy + j
            if yy < 0 or yy >= h: continue
            for q in range(2):
                xx = ix + q
                if xx < 0 or xx >= w: continue
                m = F[i] * (fx if q else 1 - fx) * (fy if j else 1 - fy)
                for c in range(3): buf[L, c, yy, xx] += m * col[i, c]
    return n
@nb.njit(fastmath=True, cache=True)
def pour(e, x, y, f):
    h, w = e.shape
    for i in range(x.shape[0]):
        if 1 < x[i] < w - 2 and 1 < y[i] < h - 2: e[int(y[i]), int(x[i])] += f[i]

def down(a, n):
    c, h, w = a.shape; H, W = -(-h // n) * n, -(-w // n) * n; q = np.pad(a, ((0, 0), (0, H - h), (0, W - w)), mode='edge'); return q.reshape(c, H // n, n, W // n, n).mean((2, 4))
def upto(a, n, h, w):
    c, H, W = a.shape; y = np.clip((np.arange(h) + .5) / n - .5, 0, H - 1.001); x = np.clip((np.arange(w) + .5) / n - .5, 0, W - 1.001); yi, xi = y.astype(int), x.astype(int); fy, fx = (y - yi)[None, :, None].astype(F32), (x - xi)[None, None, :].astype(F32)
    r = a[:, yi] * (1 - fy) + a[:, np.minimum(yi + 1, H - 1)] * fy; return r[:, :, xi] * (1 - fx) + r[:, :, np.minimum(xi + 1, W - 1)] * fx
def bloom(a, s, k):
    """The lens: a tight core, and light scattered ever wider and fainter."""
    c, h, w = a.shape; on = a.sum(0); ys, xs = np.nonzero(on.max(1) > 0)[0], np.nonzero(on.max(0) > 0)[0]
    if not len(ys): return np.zeros_like(a)
    m = int(14 * s) + 2; y0, y1, x0, x1 = max(0, ys[0] - m), min(h, ys[-1] + m), max(0, xs[0] - m), min(w, xs[-1] + m); q = a[:, y0:y1, x0:x1]
    out = np.zeros_like(a); out[:, y0:y1, x0:x1] = ndi.gaussian_filter(q, (0, P["psf"] * s, P["psf"] * s), truncate=3.5) * .80 + ndi.gaussian_filter(q, (0, 2.6 * s, 2.6 * s), truncate=3) * .085 * k
    n1 = max(1, int(round(4 * s))); d1 = down(a, n1); g = ndi.gaussian_filter(d1, (0, 7 * s / n1, 7 * s / n1)) * .045 + ndi.gaussian_filter(d1, (0, 20 * s / n1, 20 * s / n1)) * .030; out += upto(g, n1, h, w) * k
    n2 = max(1, int(round(16 * s))); d2 = down(a, n2); g = ndi.gaussian_filter(d2, (0, 58 * s / n2, 58 * s / n2)) * .020 + ndi.gaussian_filter(d2, (0, 150 * s / n2, 150 * s / n2)) * .012; out += upto(g, n2, h, w) * k
    return out.astype(F32)
def film(x):
    """Linear light to display values: a soft shoulder, and colour giving way only part of the way to white where it burns."""
    x = x * P["expo"] * 1.15; m = x.mean(0, keepdims=True); x = x * .94 + m * .06; M = np.maximum(x.max(0, keepdims=True), 1e-6); hue = x * ((1 - np.exp(-M)) / M); chan = 1 - np.exp(-x); return SRGB(np.clip(hue * P["hue"] + chan * (1 - P["hue"]), 0, 1))

def main():
    slug, kind, W, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; ct = city(slug); d_ = ct["dir"]; v = ct[kind]; P.update(ct.get("light", {})); P.update(ct.get("light_" + kind, {}))
    win = None
    for a in sys.argv[5:]:
        k, x = a.split("=")
        if k == "win": win = [int(q) for q in x.split(",")]; continue
        if k == "cam": v = list(map(float, x.split(",")))
        else: assert k in P, k; P[k] = type(P[k])(float(x))
    H = W * SIZE[kind][1] // SIZE[kind][0]; t0 = time.time(); ss = P["ss"]; s = H / 1350.0; w, h = W * ss, H * ss; c = camera(v, w, h); FW, FH = W, H
    if win: W, H = 800, 450; w, h = W * ss, H * ss; c.w, c.h = w, h; c.cx -= win[0] * ss; c.cy -= win[1] * ss
    def grid(name, z, dt=F32): a = np.load(f"{d_}/{name}{z}.npz"); return a["A"].astype(dt), np.array([float(a["x0"]), float(a["y0"]), 256. * 2 ** z])
    H1, a1 = grid("dem", 10); H2, a2 = grid("dem", 12); H1 /= 1000; H2 /= 1000
    T, U, V = march(w, h, c.p, c.f, c.r, c.u, c.k, c.cx, c.cy, H1, a1, H2, a2, max(.8, float(H1.max()) + .05), 460., .5, .5, P["ex"]); E, N = slope(U, V, T, H1, a1, H2, a2, P["ex"], 1 / c.k); shp = H2.shape, H1.shape; del H1, H2
    G = None
    for z in (10, 12, 13):
        L, a = grid("lum", z); q = sample_long(U, V, T, L, a, 24); q = np.where(q < 0, -9, q); G = q if G is None else np.where(q > -8, q, G); del L
    G = np.where(G > -8, G, .06).astype(F32)
    def wet(z, m): L, a = grid("water", z); L /= 255; return sample_long(U, V, T, L, a, m)
    w12 = wet(12, 40); w10 = wet(10, 40); WT = np.where(w12 > -8, w12, np.where(w10 > -8, w10, ct.get("beyond", 0.))).astype(F32); del w12, w10; say("geometry", round(time.time() - t0, 1))
    # ---- the air -------------------------------------------------------------
    jj, ii = np.mgrid[0:h, 0:w].astype(F32); sx = (ii + .5 - F32(c.cx)) / F32(c.k); sy = (F32(c.cy) - jj - .5) / F32(c.k); xn = (ii + .5 + (win[0] * ss if win else 0)) / F32(FW * ss); del ii
    d = np.stack([F32(c.f[q]) + sx * F32(c.r[q]) + sy * F32(c.u[q]) for q in range(3)]); d /= np.sqrt((d ** 2).sum(0)); sn = np.clip(F32(c.upv[0]) * d[0] + F32(c.upv[1]) * d[1] + F32(c.upv[2]) * d[2], -1, 1); dip = math.degrees(math.acos(R / (R + c.alt))); up = np.degrees(np.arcsin(sn)) + F32(dip); del sx, sy; fov = c.vfov
    def sky(a, xx):
        """Radiance of the dusk sky a degrees above the horizon, at screen x 0..1."""
        a = np.maximum(a, 0) / F32(fov / 28.0); glow = np.exp(-((xx - P["sun"]) / (P["sunw"] * 2.2)) ** 2); core = np.exp(-((xx - P["sun"]) / P["sunw"]) ** 2)
        dust = .20 + .80 * (1 - np.exp(-(a / .42) ** 1.5))
        pe = np.exp(-((a - .50) / np.where(a < .5, F32(.42), F32(.62))) ** 2) * (.03 + .66 * core + .10 * glow) * P["peach"]; ro = np.exp(-(a / 1.35) ** 1.5) * (.07 + .13 * glow) * dust
        la = np.exp(-(a / 2.3) ** 1.35) * (.22 + .20 * glow) * (.45 + .55 * dust); id_ = np.exp(-(a / 4.4) ** 1.35) * (.34 + .16 * glow) * (.6 + .4 * dust)
        A = [lin(255, 176, 138), lin(214, 142, 178), lin(124, 124, 230), lin(48, 54, 152), lin(13, 13, 28) * .70]; return np.stack([pe * A[0][q] + ro * A[1][q] + la * A[2][q] + id_ * A[3][q] + A[4][q] for q in range(3)]).astype(F32)
    land = T > 0; Tp = np.maximum(T, 0); p = c.p
    hz = np.sqrt((p[0] + d[0].astype(np.float64) * Tp) ** 2 + (p[1] + d[1].astype(np.float64) * Tp) ** 2 + (p[2] + d[2].astype(np.float64) * Tp) ** 2) - R; del d
    mu = np.clip((c.alt - hz) / np.maximum(Tp, 1e-3) - Tp / (2 * R), .006, 1).astype(F32); del hz; tr = np.exp(-P["beta"] * P["hs"] / mu * (1 - math.exp(-c.alt / P["hs"]))).astype(F32)
    cold = lin(40, 42, 116)[:, None, None] * F32(.17); f = np.clip(1 - tr, 0, 1); f7 = f ** 7; haze = sky(np.zeros_like(up), xn) * f7 + cold * f ** 1.5 * (1 - f7)
    # ---- the land --------------------------------------------------------------
    Gm = ndi.uniform_filter(G, 41 * ss); al = np.clip(.055 * (np.maximum(G, 0) / np.maximum(Gm, .02)) ** .95 * (np.maximum(Gm, 0) / .10) ** .45, .006, .30); del G, Gm
    az = math.radians(c.az - 62); lx, ly = math.sin(az), math.cos(az); q = P["relief"]; nz = 1 / np.sqrt(1 + (E * q) ** 2 + (N * q) ** 2); amb = .20 * nz + 1.15 * np.clip((-E * q * lx - N * q * ly + .30) * nz, 0, 2.2); del E, N, nz
    ground_c = lin(92, 100, 196)[:, None, None] * F32(P["amb"]) * (al / .055) * amb; del amb
    # Water gives the sky back: more of it the lower the eye.
    fres = .02 + .98 * (1 - mu) ** 5; rough = 1.0
    if P["swell"] > 0:  # open water is never a flat tint: cat's paws of wind, kilometres long, and a fine swell where it is near
        rough = swell(U, V, T, c, P["swell"])
    refl = sky(np.degrees(np.arcsin(mu)) * .22 + .8, xn) * (np.clip(fres * 3.4 + .16, 0, 1.0) * F32(P['water']) * rough); wmix = np.clip(WT * 1.15 - .08, 0, 1); surf = ground_c * (1 - wmix) + refl * wmix; del ground_c, refl, fres
    base = np.where(land, surf * tr + haze, sky(up, xn)).astype(F32); del surf, haze; say("land", round(time.time() - t0, 1))
    # ---- the lamps -------------------------------------------------------------
    L = np.load(d_ + "/lights.npz"); la, lo, lh, fxa, spa, laa = (L[q] for q in ("lat", "lon", "h", "fx", "sp", "lay")); COL = np.stack([lin(190, 198, 255), lin(222, 218, 252), lin(246, 226, 224), lin(255, 196, 168), lin(255, 148, 104), lin(255, 196, 160)]); COL = COL / COL.mean(1, keepdims=True)
    buf = np.zeros((2, 3, h, w), F32); n = 0; rng = np.random.default_rng(5); ref = 60.0
    for i in range(0, len(la), 1500000):
        j = np.s_[i:i + 1500000]; X, Y, z, dist, vis = c.project(la[j], lo[j], lh[j] * P["ex"]); ok = vis & (X > -1) & (X < w + 1) & (Y > -1) & (Y < h + 1); X, Y, dist = X[ok], Y[ok], dist[ok]; lay = laa[j][ok].astype(np.int64); cidx = np.where(lay == 1, np.where(rng.random(len(lay)) < .42, 5, 4), spa[j][ok])
        mu_l = np.clip(c.alt / dist - dist / (2 * R), .012, 1); tl = np.exp(-P["beta"] * P["hs"] / mu_l); red = np.exp(-(1 - tl)[:, None] * np.array([0, .10, .34]))
        F = fxa[j][ok] * tl * (c.k / ref) ** 2 * (ref / dist) ** np.where(lay == 1, P["fall35"], P["fall"]) * np.where(lay == 1, 6.6e-4 * P["i35"] * (1 - np.clip((dist - P['far0']) / (P['far1'] - P['far0']), 0, 1) ** .8), P["lamp"]); n += splat(buf, X, Y, F, COL[cidx] * red, lay, T, dist, .35, w, h)
    say("lamps in the picture", n, round(time.time() - t0, 1))
    # Lit ground: the flux that lands around each lamp, seen by the colour of what it lands on; finely near, coarsely far.
    lit = np.zeros((3, h, w), F32); f_ = al / .055 * tr * P["spill"] * (1 - wmix * .85)
    for k in (0, 1):
        m = laa == k; cm = COL[np.where(k == 1, 4, spa[m])].mean(0) if m.any() else np.ones(3); S_ = np.zeros((h, w), F32) - 9
        for (gh, gw), a, zz in ((shp[1], a1, 10), (shp[0], a2, 12)):
            fe = f"{d_}/lit{k}-{zz}.npy"
            if os.path.exists(fe) and os.path.getmtime(fe) > os.path.getmtime(d_ + "/lights.npz"): e = np.load(fe).astype(F32)
            else:
                e = np.zeros((gh, gw), F32); lon = lo[m].astype(np.float64); pour(e, mx(lon) * a[2] - a[0], my(la[m].astype(np.float64)) * a[2] - a[1], fxa[m]); g = 4 ** (12 - zz); q = 2. ** (12 - zz); e = (ndi.gaussian_filter(e, max(1.5 / q, .5)) * .6 + ndi.gaussian_filter(e, 5.5 / q) * .55) / g; np.save(fe, e.astype(np.float16))
            q = sample(U, V, T, e, a); S_ = np.where(q > -8, q, S_); del e
        lit += np.maximum(S_, 0) * f_ * F32(P["i35"] if k else P["lamp"] / 6.6e-4) * cm.astype(F32)[:, None, None]
    del U, V, al, f_, T, WT, wmix, la, lo, lh, fxa; say("lit ground", round(time.time() - t0, 1))
    full = base + lit + bloom(buf[0], s * ss, P["bloom"]) + bloom(buf[1], s * ss, P["bloom"]); del base, lit, buf
    if ss > 1: full = full.reshape(3, H, ss, W, ss).mean((2, 4))
    a = film(full); del full
    # The picture's dark edges end in the page's own ground, #08080b: the top of the sky, and the corner under the headline.
    if P["edge"] > 0:
        y, x = np.mgrid[0:H, 0:W].astype(F32); ox, oy = win or (0, 0); y = (y + oy) / FH; x = (x + ox) / FW; st = lambda q: np.clip(q, 0, 1) ** 2 * (3 - 2 * np.clip(q, 0, 1)); hy = (c.horizon_y() / ss + oy) / FH
        m = np.maximum(st(1 - y / (hy * .62)), st(1 - np.hypot(x / .62, (1 - y) / .52)) * (1.0 if kind == "wide" else 1.0)) * P["edge"]; a = a * (1 - m) + (np.array([8, 8, 11], F32) / 255)[:, None, None] * m
    # half a step of noise, so that the long gradients of sky and water do not band
    g = np.random.default_rng(11).normal(size=(H, W)).astype(F32) * .55
    Image.fromarray((np.clip(a * 255 + g, 0, 255) + .5).astype(np.uint8).transpose(1, 2, 0)).save(out); say(out, "horizon", round(c.horizon_y() / h, 3), round(time.time() - t0, 1))

def swell(U, V, T, c, k):
    rng = np.random.default_rng(17); n = 1024; o = np.zeros(T.shape, F32); circ = 40030. * math.cos(math.radians(c.lat))
    for km, amp, sq in ((14., .085, 3.0), (3.6, .085, 2.6), (.9, .10, 2.2)):  # size, depth, how much longer than wide
        z = ndi.gaussian_filter(rng.normal(size=(n, n)), (5, 5 * sq), mode="wrap"); z = (z / z.std()).astype(F32); u = U * circ / km * 14; v_ = V * circ / km * 14; r = math.radians(24); uu = (u * math.cos(r) + v_ * math.sin(r)) % n; vv = (-u * math.sin(r) + v_ * math.cos(r)) % n
        q = ndi.map_coordinates(z, [vv.astype(F32), uu.astype(F32)], order=1, mode="wrap"); foot = np.maximum(T, .1) ** 2 / (c.alt * c.k); o += amp * q * np.exp(-(foot / (km * .35)) ** 2)
    return np.clip(1 + k * o, .4, 1.8).astype(F32)
if __name__ == "__main__": main()
