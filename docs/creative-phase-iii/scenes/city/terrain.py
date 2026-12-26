"""The land as the camera sees it: one ray per pixel into the elevation survey, over a round Earth. (From Austin; compiled once.)"""
import math, numpy as np, numba as nb
from cam import R
nb.set_num_threads(3)
P2 = 2 * math.pi
@nb.njit(fastmath=True, inline="always", cache=True)
def bil(A, x, y):
    h, w = A.shape
    if x < 0 or y < 0 or x >= w - 1 or y >= h - 1: return -9.0
    i = int(x); j = int(y); fx = x - i; fy = y - j
    return (A[j, i] * (1 - fx) + A[j, i + 1] * fx) * (1 - fy) + (A[j + 1, i] * (1 - fx) + A[j + 1, i + 1] * fx) * fy

@nb.njit(fastmath=True, inline="always", cache=True)
def hgt(H1, a1, H2, a2, u, v):
    """Elevation (km) at mercator u, v in 0..1: the finer survey where there is one."""
    x = u * a2[2] - a2[0] - .5; y = v * a2[2] - a2[1] - .5; h = bil(H2, x, y)
    if h > -8: return h
    h = bil(H1, u * a1[2] - a1[0] - .5, v * a1[2] - a1[1] - .5)
    return h if h > -8 else 0.0

@nb.njit(fastmath=True, inline="always", cache=True)
def merc(qx, qy, qz, r):
    s = qz / r; u = math.atan2(qy, qx) / P2 + .5; v = .5 - math.log((1 + s) / (1 - s)) / (4 * math.pi); return u, v

@nb.njit(parallel=True, fastmath=True, cache=True)
def march(w, h, p, f, r_, u_, k, cx, cy, H1, a1, H2, a2, hmax, tmax, jx, jy, ex):
    """t (km) to the ground, or -1 for sky; and mercator u, v there."""
    out = np.full((h, w), -1.0, np.float32); U = np.zeros((h, w)); V = np.zeros((h, w))
    c0 = p[0] ** 2 + p[1] ** 2 + p[2] ** 2
    for j in nb.prange(h):
        for i in range(w):
            sx = (i + jx - cx) / k; sy = (cy - j - jy) / k
            dx = f[0] + sx * r_[0] + sy * u_[0]; dy = f[1] + sx * r_[1] + sy * u_[1]; dz = f[2] + sx * r_[2] + sy * u_[2]
            n = 1 / math.sqrt(dx * dx + dy * dy + dz * dz); dx *= n; dy *= n; dz *= n
            b = p[0] * dx + p[1] * dy + p[2] * dz; rt = R + hmax; disc = b * b - (c0 - rt * rt)
            if disc <= 0 or b >= 0: continue
            sq = math.sqrt(disc); t = max(-b - sq, 0.0); t1 = -b + sq
            d0 = b * b - (c0 - R * R)
            if d0 > 0: t1 = min(t1, -b - math.sqrt(d0) + .5)
            t1 = min(t1, tmax); pt = t; hit = False
            for _ in range(900):
                qx = p[0] + dx * t; qy = p[1] + dy * t; qz = p[2] + dz * t; r = math.sqrt(qx * qx + qy * qy + qz * qz)
                uu, vv = merc(qx, qy, qz, r); g = (r - R) - hgt(H1, a1, H2, a2, uu, vv) * ex
                if g <= 0: hit = True; break
                if t >= t1: break
                pt = t; down = -(b + t) / r  # sine of the ray's fall here
                t += max(g / (down + .22), .012 + t * .00012)
            if not hit:
                if d0 <= 0: continue
                t = t1
            else:
                a_, b_ = pt, t
                for _ in range(9):
                    m = .5 * (a_ + b_); qx = p[0] + dx * m; qy = p[1] + dy * m; qz = p[2] + dz * m; r = math.sqrt(qx * qx + qy * qy + qz * qz); uu, vv = merc(qx, qy, qz, r)
                    if (r - R) - hgt(H1, a1, H2, a2, uu, vv) * ex <= 0: b_ = m
                    else: a_ = m
                t = b_
            qx = p[0] + dx * t; qy = p[1] + dy * t; qz = p[2] + dz * t; r = math.sqrt(qx * qx + qy * qy + qz * qz); uu, vv = merc(qx, qy, qz, r)
            out[j, i] = t; U[j, i] = uu; V[j, i] = vv
    return out, U, V

@nb.njit(parallel=True, fastmath=True, cache=True)
def sample(U, V, T, A, a):
    h, w = T.shape; o = np.full((h, w), -9.0, np.float32)
    for j in nb.prange(h):
        for i in range(w):
            if T[j, i] > 0: o[j, i] = bil(A, U[j, i] * a[2] - a[0] - .5, V[j, i] * a[2] - a[1] - .5)
    return o

@nb.njit(parallel=True, fastmath=True, cache=True)
def sample_long(U, V, T, A, a, most):
    """As sample, but averaged over the ground one pixel covers away from the eye: far fields and lakes stay calm."""
    h, w = T.shape; o = np.full((h, w), -9.0, np.float32)
    for j in nb.prange(h):
        for i in range(w):
            t = T[j, i]
            if t <= 0: continue
            u = U[j, i]; v = V[j, i]; up = j > 0 and T[j - 1, i] > 0 and abs(T[j - 1, i] - t) < .4 * t; dn = j < h - 1 and T[j + 1, i] > 0 and abs(T[j + 1, i] - t) < .4 * t
            if up and dn: du = (U[j - 1, i] - U[j + 1, i]) * .5; dv = (V[j - 1, i] - V[j + 1, i]) * .5
            elif dn: du = u - U[j + 1, i]; dv = v - V[j + 1, i]
            elif up: du = U[j - 1, i] - u; dv = V[j - 1, i] - v
            else: du = 0.; dv = 0.
            n = int(min(most, max(1, math.ceil(math.hypot(du, dv) * a[2] * 1.2)))); q = 0.; m = 0
            for k in range(n):
                f = (k + .5) / n - .5; f *= 1.25; z = bil(A, (u + du * f) * a[2] - a[0] - .5, (v + dv * f) * a[2] - a[1] - .5)
                if z > -8: q += z; m += 1
            if m: o[j, i] = q / m
    return o

@nb.njit(parallel=True, fastmath=True, cache=True)
def slope(U, V, T, H1, a1, H2, a2, ex, px):
    """East and north slope of the ground, measured over about a pixel's footprint."""
    h, w = T.shape; E = np.zeros((h, w), np.float32); N = np.zeros((h, w), np.float32)
    for j in nb.prange(h):
        for i in range(w):
            t = T[j, i]
            if t <= 0: continue
            v = V[j, i]; lat = math.atan(math.sinh(math.pi * (1 - 2 * v))); circ = P2 * R * math.cos(lat)
            s = max(.045, t * px * 1.6); d = s / circ
            E[j, i] = (hgt(H1, a1, H2, a2, U[j, i] + d, v) - hgt(H1, a1, H2, a2, U[j, i] - d, v)) * ex / (2 * s)
            N[j, i] = (hgt(H1, a1, H2, a2, U[j, i], v - d) - hgt(H1, a1, H2, a2, U[j, i], v + d)) * ex / (2 * s)
    return E, N

