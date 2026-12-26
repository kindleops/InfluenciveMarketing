"""One pinhole camera over a round Earth, for every picture on the page."""
import numpy as np, math
R = 6371.0088  # km
def ecef(lat, lon, h=0.0):
    a, o = np.radians(lat), np.radians(lon); r = R + np.asarray(h); return np.stack([r * np.cos(a) * np.cos(o), r * np.cos(a) * np.sin(o), r * np.sin(a)], -1)
class Cam:
    def __init__(s, lat, lon, alt, az, pitch, vfov, w, h, shift=(0.0, 0.0)):
        s.lat, s.lon, s.alt, s.az, s.pitch, s.vfov, s.w, s.h = lat, lon, alt, az, pitch, vfov, w, h
        s.p = ecef(lat, lon, alt); a, o = math.radians(lat), math.radians(lon)
        up = np.array([math.cos(a) * math.cos(o), math.cos(a) * math.sin(o), math.sin(a)]); east = np.array([-math.sin(o), math.cos(o), 0]); north = np.cross(up, east)
        z, t = math.radians(az), math.radians(pitch); hz = math.sin(z) * east + math.cos(z) * north
        s.f = hz * math.cos(t) + up * math.sin(t); s.r = np.cross(hz, up); s.u = np.cross(s.r, s.f); s.upv = up; s.hz = hz
        s.k = (h / 2) / math.tan(math.radians(vfov) / 2); s.cx, s.cy = w * (0.5 + shift[0]), h * (0.5 + shift[1])
    def project(s, lat, lon, h=0.0):
        """x, y in pixels, depth along the axis (km), distance (km), and whether the round Earth hides it."""
        q = ecef(lat, lon, h); d = q - s.p; z = d @ s.f; x = d @ s.r; y = d @ s.u; dist = np.sqrt((d ** 2).sum(-1))
        with np.errstate(divide="ignore", invalid="ignore"): X = s.cx + s.k * x / z; Y = s.cy - s.k * y / z
        # hidden when the ray passes below the surface: beyond the tangent distance
        rc = R + s.alt; rq = R + np.asarray(h); tmax = math.sqrt(max(rc * rc - R * R, 0)) + np.sqrt(np.maximum(rq * rq - R * R, 0)); vis = (z > 0.05) & (dist < tmax)
        return X, Y, z, dist, vis
    def horizon_y(s):
        dip = math.acos(R / (R + s.alt)); return s.cy + s.k * math.tan(dip + math.radians(s.pitch)) if True else 0
