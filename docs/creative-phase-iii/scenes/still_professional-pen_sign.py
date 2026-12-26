"""The signature "Mara Ellison" as strokes: (points (n,2), width (n,)). x-height 1, baseline 0. Run directly for a preview."""
import numpy as np, math
def curve(P, n=22):
    P = np.array(P, float); E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); out = []
    for i in range(1, len(P)):      # centripetal Catmull-Rom: no loops where points lie close
        a, b, c, d = E[i - 1], E[i], E[i + 1], E[i + 2]; k = lambda p, q: max(np.hypot(*(q - p)) ** .5, 1e-4); t0 = 0; t1 = k(a, b); t2 = t1 + k(b, c); t3 = t2 + k(c, d); t = np.linspace(t1, t2, n, endpoint=False)[:, None]
        A1 = (t1 - t) / t1 * a + t / t1 * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / t2 * A1 + t / t2 * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; out.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    return np.concatenate(out + [P[-1:]])
# M: a hook, up, down, up, down; then small letters that hurry
M = [(-.35, 1.55), (-.15, 1.95), (.12, 2.15), (.22, 1.75), (.10, .90), (-.05, .05), (.10, .55), (.55, 1.75), (.86, 2.30), (.90, 1.75), (.84, .95), (.88, .32), (1.10, .80), (1.48, 1.75), (1.80, 2.32), (1.86, 1.75), (1.76, .85), (1.84, .12), (2.12, .10), (2.42, .48)]
a1 = [(2.86, .92), (2.60, 1.00), (2.36, .62), (2.42, .12), (2.72, .10), (2.98, .60), (3.04, .92), (2.98, .40), (3.08, .06), (3.34, .30)]
r1 = [(3.60, .86), (3.68, 1.08), (3.80, .92), (3.98, .90), (3.92, .42), (4.00, .06), (4.26, .30)]
a2 = [(4.74, .84), (4.50, .92), (4.30, .56), (4.36, .10), (4.62, .10), (4.86, .56), (4.92, .84), (4.88, .36), (5.00, .05), (5.32, .16), (5.62, .34)]
one = M + a1 + r1 + a2
E = [(7.30, 2.05), (6.98, 2.38), (6.52, 2.18), (6.46, 1.66), (6.90, 1.36), (6.42, 1.16), (6.10, .62), (6.32, .08), (6.86, .04), (7.30, .40)]
l1 = [(7.62, 1.20), (7.86, 2.05), (7.78, 2.42), (7.60, 2.05), (7.52, 1.10), (7.56, .22), (7.76, .06), (8.00, .42)]
l2 = [(8.26, 1.22), (8.48, 2.00), (8.40, 2.36), (8.22, 2.00), (8.14, 1.05), (8.18, .20), (8.38, .06), (8.62, .42)]
i1 = [(8.76, .84), (8.72, .36), (8.84, .06), (9.08, .32)]
s1 = [(9.38, .98), (9.44, .62), (9.40, .16), (9.20, .06), (9.50, .10), (9.80, .40)]
o1 = [(10.12, .84), (9.90, .82), (9.78, .42), (9.92, .06), (10.18, .14), (10.30, .52), (10.16, .82), (10.40, .70)]
n1 = [(10.62, .80), (10.60, .40), (10.58, .06), (10.72, .52), (10.94, .82), (11.06, .60), (11.04, .20), (11.20, .02), (11.70, .16), (12.50, .52), (13.35, .80)]
two = E + l1 + l2 + i1 + s1 + o1 + n1; dot = [(8.94, 1.30), (9.02, 1.36)]
def strokes(slant=.30, nib=.115, scale=1.0):
    out = []; g = np.random.default_rng(3)
    for P in (one, two, dot):
        P = np.array(P, float); P = P + g.normal(0, .018, P.shape); c = curve(P); d = np.gradient(c, axis=0); s = np.hypot(*d.T); t = d / np.maximum(s, 1e-9)[:, None]; down = np.clip(-t[:, 1], 0, 1); w = nib * (.62 + .62 * down); k = np.ones(13) / 13; w = np.convolve(np.pad(w, 6, "edge"), k, "valid")
        L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))]); w = w * np.clip(.45 + L / .35, 0, 1); c[:, 0] += slant * c[:, 1]; out.append((c * scale, w * scale))
    return out
if __name__ == "__main__":
    from PIL import Image, ImageDraw
    im = Image.new("RGB", (1500, 420), (235, 233, 230)); d = ImageDraw.Draw(im)
    for c, w in strokes():
        for (x, y), q in zip(c, w): x, y, q = 80 + x * 98, 320 - y * 98, q * 49; d.ellipse((x - q, y - q, x + q, y + q), fill=(20, 24, 70))
    im.save("/work/ascervon/work/still/_pen_sign.png")
