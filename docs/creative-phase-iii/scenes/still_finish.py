"""The last step after Blender, for the pictures that have one. python3 still_finish.py <name>-<wide|tall> …   out/still/<frame>.png is replaced by the finished master; the frame as it was rendered stays beside it as <frame>.raw.png. Run it once on each frame."""
import os, shutil, sys
import numpy as np
from PIL import Image, ImageFilter
O = os.environ.get("STILLS", "/work/ascervon/render/out/still/")
NIGHT, DAY, PEACH, LUM = np.array((8, 8, 11.)), np.array((242, 241, 246)) / 255, np.array((246, 178, 150)) / 255, np.array((.2126, .7152, .0722))
ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def morning(a, g, keep=False):
    """A print curve for daylight: the page's ground stays as it is, all that is darker gets deeper. keep: it leaves the peach alone and brings an over-saturated one back."""
    a = a / 255; b = np.clip(np.where(a < DAY, DAY * (a / DAY) ** g, a), 0, 1)
    if keep: s = (a[..., 0] - a[..., 2])[..., None]; w = np.clip((s - .07) / .12, 0, 1) * np.clip((a[..., :1] - .6) / .2, 0, 1); k = np.clip((s - .37) / .10, 0, 1); b = b * (1 - w) + (a * (1 - k * .75) + PEACH * k * .75) * w
    return (np.clip(b, 0, 1) * 255 + .5).astype(np.uint8)
def night(a, g):
    """Deeper shadows at night; the page's ground and white stay."""
    q = 255 * (a / 255) ** g; w = ss((a @ LUM - 9) / 16)[..., None]; return a + (q - a) * w
def lift(a):
    """An empty dark table may not be darker than the page it runs into."""
    b = np.asarray(Image.fromarray((a @ LUM).round().astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(float); w = (1 - ss((b - 13) / 16))[..., None]; return a + (np.maximum(a, NIGHT) - a) * w
def pool(a):
    """The light falls off to the left, so the keys beside the lit one go out before the words begin."""
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]] / np.array(a.shape[:2]).reshape(2, 1, 1); return NIGHT + (a - NIGHT) * ss((.72 - np.hypot(np.maximum(0, .66 - x) * 1.667, (y - .55) * .6)) / .22)[..., None]
for f in sys.argv[1:]:
    p, r, name = O + f + ".png", O + f + ".raw.png", f.rsplit("-", 1)[0]; shutil.copy(p, r); a = np.asarray(Image.open(r).convert("RGB")).astype(float); o = a
    if name.startswith(("dental-mirror", "healthcare-clipboard")): Image.fromarray(morning(a, 1.22, keep=True)).save(p); continue
    if name.startswith(("ecommerce-vase", "real-estate-house")): Image.fromarray(morning(a, 1.3)).save(p); continue
    if name == "web-design-caret": o = night(a, 1.15)
    if name == "professional-pen" or name.endswith("-near"): o = lift(a)
    if f == "saas-key-near-wide": o = pool(o)
    if o is not a: o = o + np.random.default_rng(1).uniform(-.5, .5, o.shape) * (np.abs(o - a).max(-1, keepdims=True) > .01); Image.fromarray(np.clip(np.round(o), 0, 255).astype(np.uint8)).save(p)      # half a step of noise, so a dark fall-off shows no bands
