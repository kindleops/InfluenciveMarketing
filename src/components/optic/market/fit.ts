import type { Side, Spots, View } from "./cities";

/*
 * Which names a picture can carry, and where each stands, worked out from
 * the positions alone. A dusk picture names its towns in the last of the sky,
 * each on a hairline that comes down to its lights; a town close to the
 * camera is named beside its lights. The day sheet names its places at their
 * dots. A name that would touch another, or be crossed by a line, is left out.
 */

/* ---- Dusk ------------------------------------------------------------------ */
export type Lead = { name: string; x: number; y: number; /** Row in the sky, 0 nearest the horizon. */ row?: number; back?: boolean; beside?: "left" | "right" };
type Frame = { w: number; h: number; from: number; to: number; rows: number; most: number; /** From here down a town is named beside its lights. */ low: number; foot: number };

/** The smallest frames the names are read in: 13px letters in a picture this many pixels wide. */
const FRAMES: Record<"wide" | "tall", Frame> = {
  wide: { w: 1240, h: 698, from: 47.5, to: 98, rows: 4, most: 7, low: 80, foot: 95 },
  tall: { w: 430, h: 625, from: 15, to: 84, rows: 3, most: 4, low: 80, foot: 85 },
};
const LETTER = 6.9;
const wide = (t: string, size = 13) => t.length * LETTER * (size / 13);
const GAP = 7;

type Rect = [left: number, top: number, right: number, bottom: number];
const touch = (a: Rect, b: Rect, air = 0) => a[0] < b[2] + air && b[0] < a[2] + air && a[1] < b[3] + air && b[1] < a[3] + air;

export function leads(view: View, kind: "wide" | "tall", city: string, roadName: string): Lead[] {
  const f = { ...FRAMES[kind], ...(view.from !== undefined && { from: view.from }) };
  const px = (x: number) => (x / 100) * f.w;
  const py = (y: number) => (y / 100) * f.h;
  const all = Object.entries(view.towns)
    .filter(([name, [x, y]]) => x >= (name === city ? f.from - 3.5 : f.from) && x <= (name === city ? f.to + 0.6 : f.to) && y < f.foot)
    .sort((a, b) => Number(b[0] === city) - Number(a[0] === city))
    .slice(0, 10);
const label = wide(roadName, 14.5) + 16;
  const [rx, ry, rs] = view.road ? [px(view.road[0]), py(view.road[1]), view.road[2]] : [0, 0, "right"];
  const road: Rect | null = view.road ? [rs === "right" ? rx - 4 : rx - label, ry - 24, rs === "left" ? rx + 4 : rx + label, ry + 24] : null;

  const span = (n: Lead): [number, number] => {
    const x = px(n.x), w = wide(n.name);
    const left = n.beside ? n.beside === "left" : n.back;
    const off = n.beside ? 26 : GAP;
    return left ? [x - off - w, x - off] : [x + off, x + off + w];
  };
  const fits = (n: Lead, set: Lead[]) => {
    const [l, r] = span(n), x = px(n.x), y = py(n.y);
    if (l < px(n.name === city ? f.from - 3.5 : f.from) || r > px(kind === "tall" ? f.to + 1 : 99.4)) return false;
    const mine: Rect = [l, y - 9, r, y + 9];
    if (n.beside && road && touch(mine, road)) return false;
    if (!n.beside && road && x > road[0] && x < road[2] && y > road[1]) return false;
    return set.every((m) => {
      const [ml, mr] = span(m), mx = px(m.x), my = py(m.y);
      if (n.beside && m.beside) return !touch(mine, [ml, my - 9, mr, my + 9], 8);
      if (n.beside || m.beside) {
        const [side, up] = n.beside ? [n, m] : [m, n];
        const [sl, sr] = span(side), ux = px(up.x);
        return !(ux > sl - 6 && ux < sr + 6 && py(up.y) > py(side.y) - 9);
      }
      if (Math.abs(x - mx) < 13) return false;
      if (n.row === m.row) return r + 12 < ml || mr + 12 < l;
      const [low, high] = n.row! < m.row! ? [n, m] : [m, n];
      const [a, b] = span(low), hx = px(high.x);
      return hx < a - 5 || hx > b + 5;
    });
  };

  let best: Lead[] = [], top = -1, steps = 0;
  const go = (i: number, set: Lead[], score: number) => {
    if (score > top) [best, top] = [set, score];
    if (i === all.length || set.length === f.most || steps++ > 60000) return;
    if (score + (Math.min(all.length - i, f.most - set.length)) * 100 + (i ? 0 : 60) <= top) return;
    const [name, [x, y]] = all[i];
    const base = 100 - i * 2 + (name === city ? 60 : 0);
    const ways: Lead[] = [];
    if (y > f.low) ways.push({ name, x, y, beside: "right" }, { name, x, y, beside: "left" });
    else for (let row = 0; row < f.rows; row++) ways.push({ name, x, y, row }, { name, x, y, row, back: true });
    for (const n of ways) if (fits(n, set)) go(i + 1, [...set, n], score + base - (n.row ?? 0) * 0.6 - (n.back || n.beside === "left" ? 0.4 : 0));
    go(i + 1, set, score);
  };
  go(0, [], 0);
  return best.sort((a, b) => a.x - b.x);
}

/* ---- The day sheet ----------------------------------------------------------- */
export type Place = { name: string; x: number; y: number; as: "city" | "town" | "water" | "area" | "road"; wide?: Side | "on"; tall?: Side | "on" };

export function places(view: View, road: string, city: string, named: (name: string) => boolean): Place[] {
  const of = (spots: Spots | undefined, as: Place["as"]) => Object.entries(spots ?? {}).map(([name, [x, y]]): Place => ({ name, x, y, as: name === city ? "city" : as }));
  const rank = (p: Place) => (p.as === "city" ? 0 : p.as === "road" ? 1 : named(p.name) ? 2 : p.as === "water" ? 3 : p.as === "town" ? 4 : 5);
  const list = [...of(view.towns, "town"), ...of(view.waters, "water"), ...of(view.areas, "area")];
  if (view.road) list.push({ name: road, x: view.road[0], y: view.road[1], as: "road" });
  list.sort((a, b) => rank(a) - rank(b));
  for (const [kind, w, from, most] of [["wide", 700, 17, 16], ["tall", 390, 2, 10]] as const) {
    const h = w * 1.25;
    const taken: Rect[] = list.filter((p) => p.as === "city").map((p) => [(p.x / 100) * w - 6, (p.y / 100) * h - 6, (p.x / 100) * w + 6, (p.y / 100) * h + 6]);
    let n = 0;
    for (const p of list) {
      if (n >= most) break;
      const x = (p.x / 100) * w, y = (p.y / 100) * h, size = p.as === "city" ? 22 : 13;
      const l = wide(p.name, size), t = size * 0.65, dot = p.as === "water" || p.as === "area" ? 0 : kind === "wide" ? 14 : 10;
      const at: Record<Side | "on", Rect> = {
        right: [x + dot, y - t, x + dot + l, y + t],
        left: [x - dot - l, y - t, x - dot, y + t],
        above: [x - l / 2, y - dot - 2 * t, x + l / 2, y - dot],
        below: [x - l / 2, y + dot, x + l / 2, y + dot + 2 * t],
        on: [x - l / 2, y - t, x + l / 2, y + t],
      };
      const ways = p.as === "water" || p.as === "area" ? (["on"] as const) : p.as === "road" ? [...new Set<Side>([view.road![2], "right", "left"])] : (["right", "left", "above", "below"] as const);
      const spot: Rect = [x - 4, y - 4, x + 4, y + 4];
      if (p.as === "town" && taken.some((q) => touch(spot, q, 3))) continue;
      const free = ways.find((k) => {
        const r = at[k];
        return r[0] > (from / 100) * w && r[2] < w * 0.985 && r[1] > h * 0.035 && r[3] < h * 0.965 && taken.every((q) => !touch(r, q, 3) || (p.as === "city" && q === taken[0]));
      });
      if (!free) continue;
      p[kind] = free;
      n++;
      taken.push(at[free]);
      if (p.as === "town") taken.push(spot);
    }
  }
  return list.filter((p) => p.wide || p.tall);
}
