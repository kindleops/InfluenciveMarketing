"""Every light in the picture, from the Census Bureau's road files: a lamp every so many metres along each road, more
of them and brighter where the streets are close together, almost none on a country lane. As for Austin; two layers:
0 the land, 1 the peach road.  lights.py <slug>  ->  lights.npz (lat, lon, h km, fx, sp, lay)"""
import time, numba as nb
from scipy import ndimage as ndi
from city import *
C = .0012
@nb.njit(fastmath=True, cache=True)
def density(seg, cls, w, h, LON0, LAT1):
    g = np.zeros((h, w), np.float32)
    for i in range(seg.shape[0]):
        if cls[i] not in (4, 7): continue
        a, b, c, d = float(seg[i, 0]), float(seg[i, 1]), float(seg[i, 2]), float(seg[i, 3]); k = math.cos(math.radians(b)) * 111.32; L = math.hypot((c - a) * k, (d - b) * 110.9); n = max(1, int(L / .06))
        for j in range(n):
            t = (j + .5) / n; x = int((a + (c - a) * t - LON0) / C); y = int((LAT1 - (b + (d - b) * t)) / C)
            if 0 <= x < w and 0 <= y < h: g[y, x] += L / n
    return g
@nb.njit(fastmath=True, cache=True)
def count(seg, cls, i35, dens, seed, out, LON0, LAT1, porch=1.0, even=1.0):
    """Two passes share this: with out empty it only counts."""
    np.random.seed(seed); n = 0; write = out.shape[0] > 0; carry = 0.0; last = -1
    #        -     inter  prim   sec    local  ramp   service private
    SP = np.array([1., .034, .036, .040, .052, .045, .048, .050]); FX = np.array([0., 2.2, 2.0, 2.6, .40, 1.3, 1.7, .42]); OFF = np.array([0., .012, .011, .010, .007, .006, .008, .010])
    h, w = dens.shape
    for i in range(seg.shape[0]):
        c = cls[i]; a, b, cc, d = float(seg[i, 0]), float(seg[i, 1]), float(seg[i, 2]), float(seg[i, 3]); k = math.cos(math.radians(b)) * 111.32; ex = (cc - a) * k; ey = (d - b) * 110.9; L = math.hypot(ex, ey)
        if L <= 0: continue
        gx = int(((a + cc) * .5 - LON0) / C); gy = int((LAT1 - (b + d) * .5) / C)
        if not (0 <= gx < w and 0 <= gy < h): continue
        q = dens[gy, gx]; nx = -ey / L; ny = ex / L
        u = (q - 2.2) / 9.0; u = 0.0 if u < 0 else (1.0 if u > 1 else u); u = u * u * (3 - 2 * u)
        if i35[i]:
            sp = .021; fx = 2.1 + 1.0 * u; p = .90; off = .0035; lay = 1
        else:
            sp = SP[c]; fx = FX[c]; off = OFF[c]; lay = 0
            if c == 4: p = .012 + .80 * u
            elif c == 7: p = .010 + .55 * u
            elif c == 3: p = .035 + .88 * u
            elif c == 6 or c == 5: p = .12 + .80 * u
            else: p = .10 + .84 * u
        if c != last: carry = np.random.random() * sp; last = c
        s = carry
        while s < L:
            r = np.random.random(); r1 = np.random.random(); r2 = np.random.random(); g1 = np.random.normal(); g2 = np.random.normal(); r3 = np.random.random()
            if r < p:
                if write:
                    t = min(1., max(0., (s + (r1 - .5) * sp * .55 * even) / L)); o = off * (1 if r2 < .5 else -1) * (.7 + .6 * r3)
                    out[n, 0] = a + (cc - a) * t + nx * o / k; out[n, 1] = b + (d - b) * t + ny * o / 110.9; out[n, 2] = fx * math.exp((.80 if lay == 1 else even) * g1 - (.32 if lay == 1 else .5 * even * even)) * (1.0 if lay == 1 else ((.46 + .72 * u * u) if c == 4 else (.60 + .95 * u * u))) * (11.0 if (lay != 1 and c != 4 and r3 < .016 * u) else 1.0); out[n, 3] = lay
                n += 1
            # What stands beside the street: porches and windows on a local road, signs and lots on a main one.
            if not i35[i]:
                if c == 4: m = u * 1.15; ff = .20; sd = .030
                elif c == 3 or c == 6: m = u * 2.4 + .05; ff = 1.70; sd = .080
                elif c == 7: m = u * 1.2; ff = .55; sd = .035
                else: m = 0.; ff = 0.; sd = 0.
                e = m * (porch if c == 4 or c == 7 else 1.0) - np.random.random()
                while e > 0:
                    x1 = np.random.normal(); x2 = np.random.normal(); x3 = np.random.normal()
                    if write:
                        t = s / L; out[n, 0] = a + (cc - a) * t + x1 * sd / k; out[n, 1] = b + (d - b) * t + x2 * sd / 110.9; out[n, 2] = ff * math.exp(1.25 * x3 - .78); out[n, 3] = lay
                    n += 1; e -= 1
            s += sp
        carry = s - L
    return n
def main():
    t0 = time.time(); c = city(sys.argv[1]); far = json.load(open(c["dir"] + "/plan.json"))["far"]; LON0, LAT1 = far[0], far[3]; GW, GH = int((far[1] - far[0]) / C), int((far[3] - far[2]) / C); Z = np.load(c["dir"] + "/roads.npz"); seg, cls, hot = Z["seg"], Z["cls"], Z["hot"]
    g = density(seg, cls, GW, GH, LON0, LAT1); lat = np.radians((far[2] + far[3]) / 2); q = ndi.gaussian_filter(g / float((C * 111.32 * np.cos(lat)) * (C * 110.9)), 3.2).astype(np.float32); say("density", q.max(), np.percentile(q, [50, 90, 95, 99]).round(1), round(time.time() - t0, 1))
    PO, EV = float(c.get("porch", 1.0)), float(c.get("even", 1.0)); n = count(seg, cls, hot, q, 7, np.zeros((0, 4), np.float32), LON0, LAT1, PO, EV); out = np.zeros((n, 4), np.float32); count(seg, cls, hot, q, 7, out, LON0, LAT1, PO, EV); say(n, "lights", round(time.time() - t0, 1)); del seg, cls, hot, Z
    lon, lat = out[:, 0], out[:, 1]; gx = np.clip(((lon - LON0) / C).astype(np.int32), 0, GW - 1); gy = np.clip(((LAT1 - lat) / C).astype(np.int32), 0, GH - 1); lay = out[:, 3].astype(np.uint8)
    # Neighbourhoods were lit in different years: the lamp's colour runs in patches, with strays.
    rng = np.random.default_rng(3); nz = ndi.gaussian_filter(rng.normal(size=(GH // 6 + 2, GW // 6 + 2)), 2.2); nz = (nz - nz.mean()) / nz.std(); v = nz[gy // 6, gx // 6] + rng.normal(size=n).astype(np.float32) * .55
    sp = np.where(v < 1.05, 0, np.where(v < 2.1, 1, 2)).astype(np.uint8); sp[rng.random(n) < .012] = 3
    # Tree cover: some neighbourhoods are half hidden.
    tr = ndi.gaussian_filter(rng.normal(size=(GH // 4 + 2, GW // 4 + 2)), 2.6); tr = (tr - tr.mean()) / tr.std(); shade = np.clip(1.0 + .46 * tr[gy // 4, gx // 4], .35, 1.7)
    core = np.clip((q[gy, gx] - 9.0) / 9.0, 0, 1.2); fx = out[:, 2] * np.where(lay == 1, 1, shade * (1 + 1.7 * core)); sp[lay == 1] = 2
    # The middle of a city is lit more than its suburbs (offices, towers, signs), which road files cannot say: heart = [[lat, lon, km, gain], ...]
    for la0, lo0, km, gain in c.get("heart", []): r2 = ((lon - lo0) * 111.32 * math.cos(math.radians(la0))) ** 2 + ((lat - la0) * 110.9) ** 2; fx = fx * np.where(lay == 1, 1, 1 + gain * np.exp(-r2 / (2 * km * km)))
    a = np.load(c["dir"] + "/dem10.npz"); nn = 256. * 2 ** 10; hh = ndi.map_coordinates(a["A"], [my(lat.astype(np.float64)) * nn - float(a["y0"]) - .5, mx(lon.astype(np.float64)) * nn - float(a["x0"]) - .5], order=1, mode="nearest") / 1000. + .009
    np.savez(c["dir"] + "/lights.npz", lat=lat, lon=lon, h=hh.astype(np.float32), fx=fx.astype(np.float32), sp=sp, lay=lay); say("by layer", np.bincount(lay), "flux", [round(float(fx[lay == k].sum())) for k in (0, 1)], round(time.time() - t0, 1))
if __name__ == "__main__": main()
