"""The signature "Mara Ellison" as it leaves a steel nib: a hurried hand, hairlines on the way up, weight on the way down, flat ink that has gone into the paper.
strokes() gives (points (n,2), width (n,), load (n,)): x-height 1, baseline 0. ink() lays them on a sheet as a density map. Run directly for a preview."""
import numpy as np, math
def curve(P, n=26):
    P = np.array(P, float); E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); out = []
    for i in range(1, len(P)):      # centripetal Catmull-Rom: no loops where points lie close
        a, b, c, d = E[i - 1], E[i], E[i + 1], E[i + 2]; k = lambda p, q: max(np.hypot(*(q - p)) ** .5, 1e-4); t0 = 0; t1 = k(a, b); t2 = t1 + k(b, c); t3 = t2 + k(c, d); t = np.linspace(t1, t2, n, endpoint=False)[:, None]
        A1 = (t1 - t) / t1 * a + t / t1 * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / t2 * A1 + t / t2 * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; out.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
    return np.concatenate(out + [P[-1:]])
# M: a run-up from below, two narrow peaks, and the small letters are little more than a pulse that dies away
one = [(-1.10, -.30), (-.62, .30), (-.08, 1.42), (.30, 2.42), (.40, 2.62), (.38, 2.05), (.20, .95), (.06, -.02), (.10, .04), (.46, 1.02), (.98, 2.20), (1.20, 2.46), (1.18, 1.95), (1.04, .95), (1.02, .16), (1.16, .02), (1.52, .52),
       (2.02, .98), (1.86, 1.00), (1.60, .60), (1.66, .10), (1.92, .12), (2.16, .66), (2.22, .92), (2.14, .34), (2.26, .04), (2.52, .44), (2.72, .92), (2.84, .72), (3.02, .74), (2.94, .26), (3.06, .02), (3.30, .30),
       (3.72, .78), (3.54, .80), (3.34, .44), (3.42, .06), (3.66, .12), (3.86, .60), (3.84, .22), (3.98, .02), (4.34, .16), (4.92, .42)]
two = [(6.86, 2.10), (6.62, 2.52), (6.10, 2.42), (5.92, 1.88), (6.28, 1.46), (6.52, 1.42), (5.98, 1.22), (5.56, .66), (5.70, .06), (6.26, -.08), (6.86, .40),
       (7.42, 1.52), (7.66, 2.44), (7.56, 2.72), (7.34, 2.20), (7.18, 1.10), (7.18, .20), (7.36, .02), (7.70, .56), (8.06, 1.54), (8.22, 2.22), (8.12, 2.42), (7.94, 1.96), (7.82, 1.00), (7.84, .18), (8.02, .02), (8.30, .44),
       (8.44, .74), (8.40, .26), (8.54, .02), (8.82, .46), (8.98, .80), (9.06, .44), (8.98, .08), (8.78, .04), (9.12, .10), (9.46, .56), (9.70, .70), (9.52, .66), (9.40, .28), (9.58, .04), (9.86, .22), (9.92, .56), (9.80, .68), (10.10, .56),
       (10.32, .60), (10.28, .14), (10.44, .46), (10.66, .62), (10.74, .30), (10.82, .06), (11.20, .08), (11.90, .30), (12.72, .62), (13.35, .80)]
dot = [(8.80, 1.34), (8.98, 1.44)]
def strokes(slant=.34, nib=.115, scale=1.0, seed=8):
    out = []; g = np.random.default_rng(seed)
    for P in (one, two, dot):
        P = np.array(P, float); last = P[-1].copy(); P = P + g.normal(0, .016, P.shape); P[-1] = last; c = curve(P); d = np.gradient(c, axis=0); s = np.hypot(*d.T); t = d / np.maximum(s, 1e-9)[:, None]
        k = np.ones(25) / 25; sm = lambda v, k=k: np.convolve(np.pad(v, len(k) // 2, "edge"), k, "valid"); fast = np.clip(sm(s) / .045, 0, 1.6)      # points further apart: the hand was quicker there
        down = np.clip(-t[:, 1], 0, 1); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))]); slow = np.interp(L, np.arange(0, L[-1] + 1, .55), g.normal(0, 1, len(np.arange(0, L[-1] + 1, .55))))
        w = nib * (.44 + .86 * down ** 1.35) * (1.10 - .18 * fast) * (1 + .13 * slow); w = sm(w, np.ones(15) / 15); w = w * np.clip(.62 + L / .5, 0, 1) * (np.clip(.30 + (L[-1] - L) / 1.1, 0, 1) if len(P) == len(one) else 1)      # at the end of the name the pen has not left the paper
        load = np.clip(1.02 - .20 * fast + .10 * down + .05 * slow, .52, 1); c[:, 0] += slant * c[:, 1]; c[:, 1] += .022 * c[:, 0]; out.append((c * scale, np.maximum(w, nib * .15) * scale, load))
    return out
END0 = (13.35 + .34 * .80, .80 + .022 * (13.35 + .34 * .80))      # where the pen stops, before scaling
def ink(st, K, box, seed=5):
    """A density map, 0 to 1: st in units, K pixels per unit, box = (x0, y0, x1, y1), y up. Wet edges are a little darker, quick strokes thinner, and the paper's fibers fray the outline."""
    from PIL import Image, ImageDraw, ImageFilter
    x0, y0, x1, y1 = box; SS = 3; W, H = int((x1 - x0) * K), int((y1 - y0) * K); cov = Image.new("L", (W * SS, H * SS), 0); den = Image.new("L", (W * SS, H * SS), 0); dc, dd = ImageDraw.Draw(cov), ImageDraw.Draw(den)
    for c, w, load in st:
        X = (c[:, 0] - x0) * K * SS; Y = (y1 - c[:, 1]) * K * SS; R = w * K * SS / 2; n = np.maximum(1, (np.hypot(np.diff(X), np.diff(Y)) / np.maximum(R[1:] * .12, .8)).astype(int))
        for i in range(len(X) - 1):
            for q in np.arange(n[i]) / n[i]: x, y, r, v = [a[i] * (1 - q) + a[i + 1] * q for a in (X, Y, R, load)]; e = (x - r, y - r, x + r, y + r); dc.ellipse(e, fill=255); dd.ellipse(e, fill=int(255 * v))
    A = np.asarray(cov.filter(ImageFilter.GaussianBlur(SS * .55)).resize((W, H), Image.LANCZOS), np.float32) / 255; D = np.asarray(den.resize((W, H), Image.LANCZOS), np.float32) / 255; g = np.random.default_rng(seed)
    def noise(cell): return np.asarray(Image.fromarray(g.standard_normal((max(2, int(H / cell)), max(2, int(W / cell)))).astype(np.float32)).resize((W, H), Image.BICUBIC))
    fray = noise(2.2) * .10 + noise(5) * .10; soft = np.asarray(cov.filter(ImageFilter.GaussianBlur(SS * 1.5)).resize((W, H), Image.LANCZOS), np.float32) / 255; edge = np.clip((np.clip(soft + fray, 0, 1) - .40) / .22, 0, 1); deep = np.asarray(cov.filter(ImageFilter.GaussianBlur(SS * .0045 * K)).resize((W, H), Image.LANCZOS), np.float32) / 255
    pool = np.clip(1 - deep, 0, 1); body = np.where(D > 0, D, 0) / np.maximum(A, .2); return np.clip(edge * np.clip(body, 0, 1) * (.80 + .20 * np.clip(pool * 2.2, 0, 1) + .045 * noise(9) + .03 * noise(26)), 0, 1)
if __name__ == "__main__":
    from PIL import Image
    s = .053; S = strokes(nib=.165, scale=s); K = 2200; box = (-.10, -.06, .80, .20); D = ink(S, K, box); P = np.array((214, 212, 222.)); I = np.array((17, 19, 44.)); a = P[None, None] * (1 - D[..., None]) + I * D[..., None]; Image.fromarray(np.uint8(a)).save("/work/ascervon/work/r16/stills/sign.png"); print(a.shape)
