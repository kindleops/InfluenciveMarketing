"""The same country by day from straight above, printed on the page's paper: Austin's sheet for any city.
day.py <slug> <W> <out.png> [key=value ...]     4:5, north up; relief, water and roads as in the Austin sheet."""
import time, numba as nb
from city import *
from scipy import ndimage as ndi
from PIL import Image
nb.set_num_threads(3)
P = dict(ve=8.0, sun=315.0, high=38.0, wide=18.0, reach=10.0, dirs=20, soft=0.85, ss=2,
    s=1.8, ink=1.0, shade=0.95, light=1.0, warm=0.5, plain=0.42, r0=0.010, r1=0.040, water=0.75, pond=0.35, country=0.16, town=0.36, tint=0.10, d0=0.05, d1=0.26,
    small=0.10, second=0.42, main=0.62, i35=1.0, w35=1.75, wmain=0.85, wsecond=0.5)
lin = lambda c: np.where(np.asarray(c) <= 0.04045, np.asarray(c) / 12.92, ((np.asarray(c) + 0.055) / 1.055) ** 2.4)
srgb = lambda x: np.where(x <= 0.0031308, x * 12.92, 1.055 * np.clip(x, 1e-9, None) ** (1 / 2.4) - 0.055)
hexa = lambda h: lin(np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)]) / 255.0).astype(np.float32)
@nb.njit(parallel=True, fastmath=True, cache=True)
def horizons(H, cell, dx, dy, far):
    """The tangent of the horizon's height in one direction, for every cell. Steps grow with distance."""
    h, w = H.shape; out = np.zeros((h, w), np.float32)
    for j in nb.prange(h):
        for i in range(w):
            z = H[j, i]; best = 0.0; r = 1.0
            while r < far:
                x = i + dx * r; y = j + dy * r
                if x < 0 or y < 0 or x >= w - 1 or y >= h - 1: break
                a = int(x); b = int(y); fx = x - a; fy = y - b; q = (H[b, a] * (1 - fx) + H[b, a + 1] * fx) * (1 - fy) + (H[b + 1, a] * (1 - fx) + H[b + 1, a + 1] * fx) * fy; t = (q - z) / (r * cell)
                if t > best: best = t
                r += 1.0 + r * 0.09
            out[j, i] = best
    return out
@nb.njit(fastmath=True, cache=True)
def trace(buf, X0, Y0, X1, Y1, step):
    """Length of line per cell, spread to its four neighbours."""
    h, w = buf.shape
    for i in range(X0.shape[0]):
        dx = X1[i] - X0[i]; dy = Y1[i] - Y0[i]; L = math.hypot(dx, dy); n = max(1, int(math.ceil(L / step))); q = L / n
        for j in range(n):
            t = (j + 0.5) / n; x = X0[i] + dx * t - 0.5; y = Y0[i] + dy * t - 0.5; a = int(math.floor(x)); b = int(math.floor(y))
            if a < 0 or b < 0 or a >= w - 1 or b >= h - 1: continue
            fx = x - a; fy = y - b; buf[b, a] += q * (1 - fx) * (1 - fy); buf[b, a + 1] += q * fx * (1 - fy); buf[b + 1, a] += q * (1 - fx) * fy; buf[b + 1, a + 1] += q * fx * fy
over = lambda base, ink, a: (base * (1 - a[..., None]) + ink * a[..., None]).astype(np.float32)
def down(a, n): h, w = a.shape; return a.reshape(h // n, n, w // n, n).mean((1, 3))
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def relief(c, W, H, k, u0, v0, cell):
    A = np.load(c["dir"] + "/dem12.npz"); n = 256. * 2 ** 12; src = A["A"].astype(np.float32) / 1000; st = n / k; mm = int(W * .03); src = ndi.gaussian_filter(src, .42 * st) if st > 1.05 else src
    xs = ((np.arange(-mm, W + mm) + .5) / k + u0) * n - float(A["x0"]) - .5; ys = ((np.arange(-mm, H + mm) + .5) / k + v0) * n - float(A["y0"]) - .5; yy, xx = np.meshgrid(ys, xs, indexing="ij")
    Z = ndi.gaussian_filter(ndi.map_coordinates(src, [yy, xx], order=1, mode="nearest").astype(np.float32), P["soft"]); del src; E = Z * F(P["ve"]); gx = ndi.sobel(E, 1) / F(8 * cell); gy = -ndi.sobel(E, 0) / F(8 * cell); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz; far = P["reach"] / cell; N = P["dirs"]; sky = np.zeros_like(E); norm = 0.
    for q in range(N):
        az = 2 * math.pi * q / N; ex, ey = math.sin(az), math.cos(az); t = horizons(E, cell, ex, -ey, far); wgt = 1 + .55 * math.cos(az - math.radians(P["sun"])); el = np.arctan(t); part = nz / (1 + t * t) + (nx * F(ex) + ny * F(ey)) * F(2 / math.pi) * ((F(math.pi / 2) - el) - np.sin(el) * np.cos(el)); sky += F(wgt) * np.maximum(part, 0); norm += wgt
    sky /= F(norm); sun = np.zeros_like(E); S_ = 5; e0 = math.radians(P["high"]); sp = math.radians(P["wide"])
    for q in range(S_):
        az = math.radians(P["sun"]) + sp * (q - 2) / 2; ex, ey = math.sin(az), math.cos(az); el = np.arctan(horizons(E, cell, ex, -ey, far)); see = np.clip((e0 + sp * .5 - el) / sp, 0, 1); see = see * see * (3 - 2 * see); sun += F(1 / S_) * see * np.maximum(nx * F(ex * math.cos(e0)) + ny * F(ey * math.cos(e0)) + nz * F(math.sin(e0)), 0) / F(math.sin(e0))
    b0 = math.radians(18); az = math.radians(P["sun"] - 180); back = np.maximum(nx * F(math.sin(az) * math.cos(b0)) + ny * F(math.cos(az) * math.cos(b0)) + nz * F(math.sin(b0)), 0) / F(math.sin(b0)); cut = np.s_[mm:mm + H, mm:mm + W]
    w = np.load(c["dir"] + "/water12.npz")["A"].astype(np.float32) / 255; w = ndi.gaussian_filter(w, .42 * st) if st > 1.05 else w; wa = ndi.map_coordinates(w, [yy[cut], xx[cut]], order=1, mode="constant").astype(np.float32); return sun[cut], sky[cut], back[cut], np.clip(wa, 0, 1), Z[cut]
F = np.float32
def main():
    c = city(sys.argv[1]); W, out = int(sys.argv[2]), sys.argv[3]; H = W * 5 // 4; P.update(c.get("print", {}))
    for a in sys.argv[4:]: k, v = a.split("="); assert k in P, k; P[k] = type(P[k])(float(v))
    t0 = time.time(); b = daybox(c); u0 = float(mx(b[0])); v0 = float(my(b[3])); k = W / (float(mx(b[1])) - u0); cell = 2 * math.pi * R * math.cos(math.radians((b[2] + b[3]) / 2)) / k; scale = W / 1600.; ss = P["ss"]; s = P["s"] * ss * scale
    sun, sky, back, water, z = relief(c, W, H, k, u0, v0, cell); say("relief", round(time.time() - t0, 1), "km per pixel", round(cell, 4))
    q = np.load(c["dir"] + "/roads.npz"); seg, cls, hot = q["seg"].astype(np.float64), q["cls"], q["hot"]; ks = k * ss; X0, X1, Y0, Y1 = (mx(seg[:, 0]) - u0) * ks, (mx(seg[:, 2]) - u0) * ks, (my(seg[:, 1]) - v0) * ks, (my(seg[:, 3]) - v0) * ks; del seg
    ok = (np.maximum(X0, X1) > -8) & (np.minimum(X0, X1) < W * ss + 8) & (np.maximum(Y0, Y1) > -8) & (np.minimum(Y0, Y1) < H * ss + 8); X0, X1, Y0, Y1, cls, hot = X0[ok], X1[ok], Y0[ok], Y1[ok], cls[ok], hot[ok]
    def L(m): B = np.zeros((H * ss, W * ss), F); trace(B, X0[m], Y0[m], X1[m], Y1[m], .35); return B
    if P["pond"] > 0:
        lab, n = ndi.label(water > .12, structure=np.ones((3, 3))); km2 = np.bincount(lab.ravel(), weights=water.ravel()) * cell * cell; keep = km2 >= P["pond"]; keep[0] = False; water = np.where(keep[lab], water, 0).astype(F); del lab
    paper, white, cool, deep, peach, ink = (hexa(x) for x in ("f2f1f6", "ffffff", "5b5f9e", "2c2d5c", "f4b094", "23244a")); q = 1.1 / cell; m1 = ndi.gaussian_filter(z, q); rough = np.sqrt(np.maximum(ndi.gaussian_filter(z * z, q) - m1 * m1, 0)); calm = P["plain"] + (1 - P["plain"]) * step(P["r0"], P["r1"], rough); light = 1 + (.62 * sun + .38 * sky - 1) * calm; d = np.clip(1 - light, 0, 1) * P["shade"]
    img = np.broadcast_to(paper, light.shape + (3,)).copy(); img = over(img, white, np.clip((light - 1) * 1.6 * P["light"], 0, .95)); img = over(img, cool, np.clip(d * 1.05, 0, .74)); img = over(img, deep, np.clip((d - .40) * .9, 0, .5)); img = over(img, peach, np.clip((back - 1) * .10 * P["warm"], 0, .22) * np.clip(d * 2.2, 0, 1)); del sun, sky, back, light, rough, calm, m1, d
    st = L(cls == 4); dens = down(ndi.gaussian_filter(st, 5. * s), ss) * F(cell / .0498); u = step(P["d0"], P["d1"], dens); img = over(img, cool, u * P["tint"])
    wetm = np.clip(water * 1.4 - .2, 0, 1) * P["water"]; inner = ndi.gaussian_filter(water, 1.1 * P["s"] * scale); pool = over(np.broadcast_to(hexa("bfc5ef"), img.shape).copy(), hexa("858cce"), np.clip((1 - inner) * 1.15, 0, .85)); img = over(img, pool, wetm); del pool; dry = 1 - wetm
    def line(m, width, k_): B = L(m); sg = width * s * .42; q = ndi.gaussian_filter(B, sg); return down(np.clip(q * (sg * 2.5066) * 1.05, 0, 1.), ss) * k_
    lace = down(1 - np.exp(-ndi.gaussian_filter(st, .22 * s) * 1.5), ss); del st; img = over(img, ink, np.clip(lace * (P["country"] + (P["town"] - P["country"]) * u) * P["ink"], 0, .85) * dry); del lace
    sm = down(1 - np.exp(-ndi.gaussian_filter(L((cls >= 5) & (cls <= 7)), .22 * s) * 1.5), ss); img = over(img, ink, np.clip(sm * P["small"] * P["ink"], 0, .6) * dry); del sm
    img = over(img, ink, line(cls == 3, P["wsecond"], P["second"] * P["ink"])); img = over(img, ink, line((hot != 1) & ((cls == 1) | (cls == 2)), P["wmain"], P["main"] * P["ink"])); img = over(img, paper, line(hot == 1, P["w35"] * 2., .8)); img = over(img, hexa("e0764b"), line(hot == 1, P["w35"], P["i35"]))
    Image.fromarray((np.clip(srgb(img), 0, 1) * 255 + .5).astype(np.uint8)).save(out); say(out, img.shape, "town share", round(float((u > .5).mean()), 3), round(time.time() - t0, 1))
if __name__ == "__main__": main()
