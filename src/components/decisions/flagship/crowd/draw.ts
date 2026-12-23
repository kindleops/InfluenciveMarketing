/*
 * The crowd on a canvas. Every visitor the plan calls for has a place in one
 * disc, set out from the middle the way a sunflower sets its seeds, so any
 * ring of it is one day of the test and any slice of it is one version of the
 * page. Buyers are lit. The disc is painted once when the test changes and
 * then only uncovered, ring by ring, so playing it costs two image draws a
 * frame.
 *
 * From far away a whole test is one mark: its outline is the crowd that was
 * planned, its fill the crowd that had arrived when someone called it.
 */

import { TESTS, buyers, mulberry, type End, type Run, type Size } from "./model";

const TURN = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const NICE = [1, 2, 5, 10, 20, 50, 100, 200, 500];

/** Visitors to a mark: one each, until there are more than the screen can hold apart. */
export const perMark = (total: number, cap = 72000) => NICE.find((k) => total / k <= cap) ?? 1000;

/** How wide the disc stands for a crowd this size, 0..1: its area follows the crowd, within what fits. */
export const spread = (total: number, ref: number) => Math.min(1, Math.max(0.44, 0.92 * Math.sqrt(total / ref)));

export type Disc = { lit: HTMLCanvasElement; dim: HTMLCanvasElement; r: number; unit: number };

const sprite = (px: number, core: string, halo: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(px * 2);
  const g = c.getContext("2d")!;
  const f = g.createRadialGradient(px, px, 0, px, px, px);
  f.addColorStop(0, core);
  f.addColorStop(0.3, core);
  f.addColorStop(0.36, halo);
  f.addColorStop(1, "rgb(255 170 120 / 0)");
  g.fillStyle = f;
  g.fillRect(0, 0, c.width, c.height);
  return c;
};

/** A square `d` px wide centred on (x, y), its edges softened by how much of each pixel it covers, laid over what is there. */
function stamp(im: ImageData, x: number, y: number, d: number, r: number, g: number, b: number, alpha: number) {
  const { data, width } = im;
  const x0 = x - d / 2;
  const y0 = y - d / 2;
  const x1 = x0 + d;
  const y1 = y0 + d;
  for (let py = Math.max(0, Math.floor(y0)); py < Math.min(im.height, y1); py++) {
    const tall = Math.min(py + 1, y1) - Math.max(py, y0);
    for (let px = Math.max(0, Math.floor(x0)); px < Math.min(width, x1); px++) {
      const sa = alpha * tall * (Math.min(px + 1, x1) - Math.max(px, x0));
      const k = (py * width + px) * 4;
      const under = (data[k + 3] / 255) * (1 - sa);
      const oa = sa + under;
      if (oa <= 0) continue;
      data[k] = (r * sa + data[k] * under) / oa;
      data[k + 1] = (g * sa + data[k + 1] * under) / oa;
      data[k + 2] = (b * sa + data[k + 2] * under) / oa;
      data[k + 3] = oa * 255;
    }
  }
}

/** The disc for one test, `r` css px in radius. */
export function disc(run: Run, z: Size, r: number, dpr: number): Disc {
  const unit = perMark(z.total);
  const px = Math.min(dpr, 2.5);
  const R = r * px;
  const side = Math.ceil(R * 2 + 24 * px);
  const make = () => {
    const c = document.createElement("canvas");
    c.width = c.height = side;
    return c;
  };
  const lit = make();
  const dim = make();
  const a = lit.getContext("2d")!;
  const b = dim.getContext("2d")!;
  const v = run.versions;
  const each = Math.round(z.arm / unit);
  const N = each * v;
  const pitch = Math.sqrt((Math.PI * R * R) / N);
  const dot = Math.max(0.8, pitch * 0.52);
  const gap = Math.max(3 * px, R * 0.018);
  const mid = side / 2;
  const rnd = mulberry(run.no * 104729 + 7);

  // Which marks of each version bought, day by day, in the numbers the model drew.
  const bought: Uint8Array[] = [];
  for (let arm = 0; arm < v; arm++) {
    const on = new Uint8Array(each);
    let at = 0;
    let had = 0;
    for (let day = 1; day <= run.days; day++) {
      const to = Math.round((each * day) / run.days);
      const want = Math.round(buyers(run, day, arm) / unit);
      let left = Math.min(want - had, to - at);
      for (let i = at; i < to; i++) {
        if (rnd() * (to - i) < left) {
          on[i] = 1;
          left--;
          had++;
        }
      }
      at = to;
    }
    bought.push(on);
  }

  // People in seven shades: lit from the upper left like everything in the room, with the peach light under them.
  const shades: [number, number, number, number][] = [
    [178, 128, 158, 0.74],
    [126, 112, 196, 0.72],
    [104, 108, 214, 0.76],
    [124, 128, 232, 0.8],
    [154, 154, 246, 0.86],
    [190, 184, 255, 0.92],
    [230, 222, 255, 0.98],
  ];
  const bins: number[][] = shades.map(() => []);
  const buys: number[] = [];
  const slice = TURN / v;
  // The original takes the left; the changes follow round, so two versions meet along an upright seam.
  const from = TURN / 4;
  const count = new Array(v).fill(0);
  for (let i = 0, placed = 0; placed < N && i < N * 1.2; i++) {
    const t = (i * GOLDEN) % TURN;
    const arm = Math.floor((((t - from) % TURN) + TURN) % TURN / slice) % v;
    if (count[arm] >= each) continue;
    const k = count[arm]++;
    placed++;
    const rad = R * Math.sqrt((i + 0.5) / N);
    const way = from + slice * (arm + 0.5);
    const x = mid + Math.cos(t) * rad + Math.cos(way) * gap;
    const y = mid + Math.sin(t) * rad + Math.sin(way) * gap;
    if (bought[arm][k]) buys.push(x, y);
    else {
      const light = 0.44 - 0.27 * ((x - mid) / R) - 0.37 * ((y - mid) / R) + (rnd() - 0.5) * 0.26;
      bins[Math.max(0, Math.min(6, Math.floor(light * 7)))].push(x, y);
    }
  }
  // Written as pixels, not as a hundred thousand fillRects: Safari keeps every call and replays them all each time the disc is drawn.
  const full = a.createImageData(side, side);
  const faint = b.createImageData(side, side);
  bins.forEach((pts, i) => {
    const [cr, cg, cb, ca] = shades[i];
    for (let j = 0; j < pts.length; j += 2) {
      stamp(full, pts[j], pts[j + 1], dot, cr, cg, cb, ca);
      stamp(faint, pts[j], pts[j + 1], dot, cr, cg, cb, 0.2);
    }
  });
  for (let j = 0; j < buys.length; j += 2) stamp(faint, buys[j], buys[j + 1], dot, 150, 150, 230, 0.2);
  a.putImageData(full, 0, 0);
  b.putImageData(faint, 0, 0);
  const glow = Math.max(2.6 * px, Math.min(5.5 * px, pitch * 1.7));
  const spr = sprite(glow, "rgb(255 236 214)", "rgb(255 176 128 / 0.5)");
  for (let j = 0; j < buys.length; j += 2) a.drawImage(spr, buys[j] - spr.width / 2, buys[j + 1] - spr.height / 2);
  return { lit, dim, r, unit };
}

/* ---- A thousand of them -------------------------------------------------- */

export type Mark = { no: number; x: number; y: number; fill: number; tx: number; ty: number; tf: number; call: End["call"] };

/** Places for a thousand tests in a disc of radius r: winners in the middle, then losers, then the rest. */
export function places(ends: End[], days: number, r: number, was?: Mark[]): Mark[] {
  const order = (e: End) => (e.call === "win" ? 0 : e.call === "loss" ? 1 : 2);
  const sorted = [...ends].sort((p, q) => order(p) - order(q) || p.day - q.day || p.no - q.no);
  const old = new Map(was?.map((m) => [m.no, m]));
  return sorted.map((e, i) => {
    const t = i * GOLDEN;
    const rad = r * Math.sqrt((i + 0.5) / TESTS);
    const tx = Math.cos(t) * rad;
    const ty = Math.sin(t) * rad;
    const tf = Math.sqrt(e.day / days);
    const o = old.get(e.no);
    return { no: e.no, tx, ty, tf, x: o?.x ?? tx, y: o?.y ?? ty, fill: o?.fill ?? tf, call: e.call };
  });
}
/** A mark's own radius when the thousand fill a disc of radius r. */
export const markR = (r: number) => 0.42 * Math.sqrt((Math.PI * r * r) / TESTS);

export type Frame = {
  w: number;
  h: number;
  dpr: number;
  /** The full disc's radius, for the thousand. */
  R: number;
  disc: Disc;
  /** Days arrived, fractional while it plays. */
  day: number;
  days: number;
  /** The day it was shipped on, if it was: everyone after that arrived for nothing. */
  shipped: number | null;
  /** 0 the crowd, 1 the thousand. */
  far: number;
  marks: Mark[];
  no: number;
  hover: number | null;
  /** Letters round the rim, once there are more than two slices to tell apart. */
  letters: string[];
  font: string;
};

const ring = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, TURN);
};

export function paint(c: CanvasRenderingContext2D, f: Frame) {
  c.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
  c.clearRect(0, 0, f.w, f.h);
  const cx = f.w / 2;
  const cy = f.h / 2;
  const rho = markR(f.R);
  const s0 = f.disc.r / rho;
  const zoom = Math.pow(s0, 1 - f.far);
  const me = f.marks.find((m) => m.no === f.no);
  // The camera pulls back from this test's place among the thousand.
  const px = cx + (me ? me.x * f.far : 0);
  const py = cy + (me ? me.y * f.far : 0);

  if (f.far > 0.002) {
    const near = Math.min(1, f.far * 3);
    for (const m of f.marks) {
      if (m.no === f.no && f.far < 0.985) continue;
      const x = px + (m.x - (me?.x ?? 0)) * zoom;
      const y = py + (m.y - (me?.y ?? 0)) * zoom;
      const r = rho * zoom;
      if (x + r < 0 || y + r < 0 || x - r > f.w || y - r > f.h) continue;
      const hot = m.no === f.hover;
      if (m.call) {
        ring(c, x, y, r);
        c.strokeStyle = m.call === "win" ? `rgb(255 206 172 / ${0.42 * near})` : `rgb(190 188 255 / ${0.42 * near})`;
        c.lineWidth = 1;
        c.stroke();
      }
      ring(c, x, y, Math.max(1.4, r * m.fill));
      c.fillStyle = m.call === "win" ? `rgb(255 208 172 / ${near})` : m.call === "loss" ? `rgb(168 170 255 / ${0.95 * near})` : `rgb(112 116 206 / ${0.4 * near})`;
      c.fill();
      if (hot || (m.no === f.no && f.far >= 0.985)) {
        ring(c, x, y, r + 3.5);
        c.strokeStyle = hot ? "rgb(255 255 255 / 0.95)" : "rgb(255 255 255 / 0.7)";
        c.lineWidth = 1.5;
        c.stroke();
      }
    }
  }

  if (f.far < 0.985) {
    const r = f.disc.r * (zoom / s0);
    const side = (f.disc.lit.width / f.disc.lit.height) * (r * 2 + (24 * r) / f.disc.r);
    const alpha = Math.min(1, (0.985 - f.far) * 9);
    const upto = (d: number) => r * Math.sqrt(Math.max(0, d) / f.days);
    const full = r + (r / f.disc.r) * 8;
    const at = f.day >= f.days ? full : upto(f.day);
    c.globalAlpha = alpha;
    c.drawImage(f.disc.dim, px - side / 2, py - side / 2, side, side);
    if (at > 0.5) {
      // The ground under those who have come is darker, so their light carries.
      const under = c.createRadialGradient(px, py, 0, px, py, at);
      under.addColorStop(0, "rgb(9 9 34 / 0.62)");
      under.addColorStop(0.86, "rgb(9 9 34 / 0.5)");
      under.addColorStop(1, "rgb(9 9 34 / 0.34)");
      ring(c, px, py, at);
      c.fillStyle = under;
      c.fill();
      c.save();
      ring(c, px, py, at);
      c.clip();
      c.globalAlpha = alpha * (f.shipped != null && f.shipped < f.day ? 0.5 : 1);
      c.drawImage(f.disc.lit, px - side / 2, py - side / 2, side, side);
      c.restore();
      if (f.shipped != null && f.shipped < f.day) {
        c.save();
        ring(c, px, py, upto(f.shipped));
        c.clip();
        c.drawImage(f.disc.lit, px - side / 2, py - side / 2, side, side);
        c.restore();
      }
    }
    // A week is a ring.
    c.lineWidth = 1;
    for (let d = 7; d < f.days; d += 7) {
      if (f.days > 84 && d % 28) continue;
      ring(c, px, py, upto(d));
      c.strokeStyle = d < f.day ? "rgb(10 10 34 / 0.7)" : "rgb(206 200 255 / 0.24)";
      c.stroke();
    }
    ring(c, px, py, full + 5);
    c.strokeStyle = "rgb(214 208 255 / 0.3)";
    c.stroke();
    if (f.letters.length > 2 && f.far < 0.05) {
      c.font = f.font;
      c.fillStyle = "rgb(246 244 250 / 0.92)";
      c.textAlign = "center";
      c.textBaseline = "middle";
      f.letters.forEach((l, i) => {
        const way = TURN / 4 + (TURN / f.letters.length) * (i + 0.5);
        c.fillText(l, px + Math.cos(way) * (full + 18), py + Math.sin(way) * (full + 18));
      });
    }
    // Where today stands.
    if (f.day > 0 && f.day < f.days) {
      const g = c.createRadialGradient(px, py, Math.max(0, at - 16), px, py, at + 1);
      g.addColorStop(0, "rgb(255 206 172 / 0)");
      g.addColorStop(1, "rgb(255 206 172 / 0.3)");
      ring(c, px, py, at);
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "rgb(255 226 204 / 0.95)";
      c.lineWidth = 1.5;
      c.stroke();
    }
    if (f.shipped != null) {
      ring(c, px, py, upto(f.shipped));
      c.strokeStyle = "#fff";
      c.lineWidth = 2;
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}
