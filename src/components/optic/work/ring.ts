/*
 * The outline of the button in the opening photograph, in hundredths of the
 * picture's width and height. It comes from the scene's own camera, so the
 * link on the page and the button in the picture are the same shape.
 * `touch` is the same place with room for a thumb.
 */
type Point = [number, number];
const wide: Point[] = [[105.49, 79.92], [106.18, 80.21], [106.78, 80.75], [107.2, 81.46], [107.36, 82.22], [107.48, 85.02], [107.37, 85.75], [107.0, 86.31], [106.42, 86.61], [105.72, 86.61], [68.08, 78.44], [67.44, 78.16], [66.92, 77.63], [66.62, 76.95], [66.57, 76.21], [66.88, 73.6], [67.09, 72.93], [67.52, 72.43], [68.11, 72.16], [68.77, 72.16]];
const tall: Point[] = [[90.02, 76.53], [90.86, 76.69], [91.53, 76.96], [91.94, 77.32], [92.02, 77.69], [91.67, 79.04], [91.41, 79.39], [90.83, 79.65], [90.03, 79.78], [89.13, 79.77], [42.52, 74.83], [41.76, 74.67], [41.2, 74.41], [40.93, 74.07], [41.0, 73.72], [41.84, 72.47], [42.22, 72.16], [42.86, 71.93], [43.66, 71.81], [44.49, 71.83]];
const touch: Point[] = [[93.61, 73.6], [94.78, 73.81], [95.74, 74.19], [96.33, 74.67], [96.46, 75.19], [94.79, 82.55], [94.41, 83.07], [93.57, 83.47], [92.4, 83.67], [91.08, 83.64], [37.68, 77.82], [36.57, 77.59], [35.77, 77.19], [35.41, 76.69], [35.53, 76.16], [40.25, 69.47], [40.78, 69.05], [41.67, 68.74], [42.78, 68.58], [43.94, 68.6]];

const clip = (p: Point[]) => `polygon(${p.map(([x, y]) => `${x}% ${y}%`).join(", ")})`;
/** The same outline `far` pixels further out, on a picture `w` by `h`: where the focus ring runs, clear of the button. */
const around = (p: Point[], w: number, h: number, far: number) =>
  p
    .map(([x, y], i) => {
      const [a, b] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]];
      const [dx, dy] = [(b[0] - a[0]) * w, (b[1] - a[1]) * h];
      const out = (100 * far) / Math.hypot(dx, dy);
      return `${(x + (dy * out) / w).toFixed(2)},${(y - (dx * out) / h).toFixed(2)}`;
    })
    .join(" ");

export const BUTTON = { wideClip: clip(wide), tallClip: clip(touch), wide: around(wide, 1600, 900, 6), tall: around(tall, 390, 532, 4) };
