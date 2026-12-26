"""Where the pegs of cro-crowd stand: plain numpy, no Blender. Writes tex/still/cro-crowd/crowd-<seed>.npy (x, y, radius) in the wall's own axes."""
import numpy as np, sys
R, GAP, WT = .066, .20, .13; Y1 = WT / 2 + .43; SW = 1.02
def crowd(seed=4, n=560, bend=.062):
    r = np.random.default_rng(seed); s = np.sort(r.uniform(.2, 8.0, n)); w = .30 + .075 * s
    f = lambda y: bend * np.maximum(y - Y1 - .1, 0) ** 2; P = np.stack([f(Y1 + .1 + s) + r.normal(0, 1, n) * w * .62, Y1 + .1 + s], -1); room = r.gamma(2.2, .5, n); v = r.uniform(.8, 1.2, n)
    for it in range(400):
        y = np.maximum(P[:, 1] - .35, Y1 + R); t = np.stack([np.where(P[:, 1] > 1.3, f(y) + (P[:, 0] - f(P[:, 1])) * .97, 0), y], -1); d = t - P; L = np.hypot(*d.T)[:, None]; P += d / np.maximum(L, .12) * .0075 * v[:, None]
        far = np.clip((np.hypot(P[:, 0], P[:, 1] - Y1) - .35) / 3.2, 0, 1); rr = R * (1.03 + .06 * room + .55 * far * room)
        for _ in range(3):
            D = (P[:, None] - P[None]).astype(np.float32); q = np.sqrt((D ** 2).sum(-1)) + np.eye(n, dtype=np.float32) * 9; o = np.maximum(rr[:, None] + rr[None] - q, 0); P += np.einsum("ijk,ij->ik", D, o / q * .42); P[:, 1] = np.maximum(P[:, 1], np.maximum(Y1 - np.maximum(np.abs(P[:, 0]) - SW / 2 - R, 0) * 1.3, WT / 2) + rr)
    return np.c_[P, np.full(n, R)]
if __name__ == "__main__":
    s = int(sys.argv[1]); np.save("/work/ascervon/render/tex/still/cro-crowd/crowd-%d.npy" % s, crowd(s, 560, float(sys.argv[2]) if len(sys.argv) > 2 else .062))
