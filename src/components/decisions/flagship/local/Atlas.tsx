"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { LiquidGlass } from "../../chapters/LiquidGlass";
import { Icon } from "../../chapters/icons";
import { DISTRICTS, type AtlasData } from "./data";
import { VIEW, inSea } from "./geo";
import { arcPath, ease, matrix, project, readGeo, ringPath, type Cam, type Geo } from "./flat";
import { band, dist, field, grid, hash, label, order, rankGrid, MILE, OUT, type Listing, type Pt } from "./model";
import { Roll } from "./Roll";
import s from "./local.module.css";

/*
 * The local intelligence instrument (client): an invented town on a tilted
 * ground plane, a geo-grid of simulated map positions standing on it, and
 * glass instruments over it. The visitor chooses the search, the catchment,
 * the office and whose positions to read; the grid is re-read in a sweep
 * from the office outward. A rail follows one searcher from the map to a
 * booked visit, the camera moving across the same ground.
 *
 * The server renders the opening state complete (map, grid, panels, every
 * word of every step), so the page reads finished without script. With
 * script, a slow tour plays while the instrument is on screen, until the
 * visitor touches a control; the play button takes it back up. With reduced
 * motion there is no tour and every change lands at once.
 */

type View = "own" | "a" | "b" | "lead";
const VIEWS: View[] = ["own", "a", "b", "lead"];
const STEPS = ["Coverage", "Search", "Profile", "Reviews", "Call", "Booked"] as const;

type State = {
  kw: number;
  place: number;
  view: View;
  step: number;
  radius: number;
};

/** One step of the tour: what changes, then how long to dwell; `district` reads the first district on the map. */
type Beat = { set: (s: State, d: AtlasData) => Partial<State>; ms: number; district?: boolean };
const TOUR: Beat[] = [
  { set: () => ({ step: 0, view: "own", place: 0, kw: 0 }), ms: 3600 },
  {
    set: (_, d) => ({
      kw: d.keywords.findIndex((k, i) => i > 0 && k.reach === Math.max(...d.keywords.map((x) => x.reach))),
    }),
    ms: 3600,
  },
  { set: () => ({ radius: -1 }), ms: 2600 },
  { set: () => ({ radius: -2 }), ms: 2800 },
  { set: () => ({ view: "a" }), ms: 3400 },
  { set: () => ({ view: "lead" }), ms: 3400 },
  { set: () => ({ view: "own" }), ms: 3800, district: true },
  { set: () => ({ place: 1 }), ms: 3800 },
  { set: () => ({ place: 0, kw: 0 }), ms: 3200 },
  { set: (_, d) => ({ step: 1, kw: d.journey.keyword, place: 0 }), ms: 3800 },
  { set: () => ({ step: 2 }), ms: 3800 },
  { set: () => ({ step: 3 }), ms: 4200 },
  { set: () => ({ step: 4 }), ms: 3800 },
  { set: () => ({ step: 5 }), ms: 4600 },
];

/** A gentle arc between two points on the ground. */
function arc(a: Pt, b: Pt) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const k = 0.22;
  return `M${a.x} ${a.y} Q${(mx - dy * k).toFixed(1)} ${(my + dx * k).toFixed(1)} ${b.x} ${b.y}`;
}

/**
 * The names on the map, set upright like a map app's labels once script runs
 * (the server draws them on the ground): town districts by rank, parks, water.
 */
type Box = { l: number; r: number; t: number; b: number };
/** Desktop: the glass panels and the rail over the map, relative to the overlay. */
const edgesOf = (ov: HTMLElement | null, st: HTMLElement | null): Box[] => {
  if (!ov || !st || !matchMedia("(min-width: 1100px)").matches) return [];
  const o = ov.getBoundingClientRect();
  return [...st.querySelectorAll<HTMLElement>("[data-edge]")].map((el) => {
    const r = el.getBoundingClientRect();
    return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top };
  });
};
/** A grid point fades before a panel's edge would slice it. */
const EDGE = 12;
const nearEdge = (b: Box, cuts: Box[], m = EDGE) => cuts.some((c) => b.r > c.l - m && b.l < c.r + m && b.b > c.t - m && b.t < c.b + m);
/** Where something of a known extent (per unit of scale) stands around its ground point. */
const boxAt = (p: { x: number; y: number }, sc: number, e: Box): Box => ({ l: p.x + e.l * sc, r: p.x + e.r * sc, t: p.y + e.t * sc, b: p.y + e.b * sc });

const MAJOR = new Set(["Larkfield", "Harbor Row", "Northgate", "Old Mill"]);
const NAMES: { name: string; at: Pt; kind: "district" | "park" | "water"; rank: 1 | 2 }[] = [
  ...DISTRICTS.map((d) => ({ name: d.name, at: d.at, kind: d.park ? ("park" as const) : ("district" as const), rank: MAJOR.has(d.name) ? (1 as const) : (2 as const) })),
  { name: "Mill River", at: { x: 640, y: 392 }, kind: "water", rank: 2 },
  { name: "The Bay", at: { x: 1500, y: 760 }, kind: "water", rank: 1 },
];
const nearest = (p: Pt, among = DISTRICTS) => {
  let best = among[0];
  for (const d of among) if (Math.hypot(d.at.x - p.x, d.at.y - p.y) < Math.hypot(best.at.x - p.x, best.at.y - p.y)) best = d;
  return best.name;
};
/** Districts a business can have an address in. */
const STREETS = DISTRICTS.filter((d) => !d.park);

const mi = (v: number) => `${v.toFixed(1).replace(/\.0$/, "")} mi`;

export function Atlas({
  data,
  industry,
  identity,
  uid,
  children,
}: {
  data: AtlasData;
  industry: string;
  identity?: { mark: string; name: string; color?: string };
  uid: string;
  /** The map, drawn on the server. */
  children: ReactNode;
}) {
  const seed = useMemo(() => hash(industry), [industry]);
  const others = useMemo(() => field(seed, data.keywords.length, (p) => !inSea(p)), [seed, data.keywords.length]);
  const [st, setSt] = useState<State>({
    kw: 0,
    place: 0,
    view: "own",
    step: 0,
    radius: data.radius.value,
  });
  const [n, setN] = useState(7);
  const [sweep, setSweep] = useState(0);
  const [stepped, setStepped] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Choosing what the tour has already chosen is still a choice: the tour stops there too. */
  const hold = () => setPlaying(false);
  const [mode, setMode] = useState<"rest" | "live" | "still">("rest");
  const [announce, setAnnounce] = useState("");
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  const kwsRef = useRef<HTMLDivElement>(null);
  const beat = useRef(0);
  const radiusAnim = useRef(0);

  const { kw, place, view, step, radius } = st;
  const here = data.places[place];
  const keyword = data.keywords[kw];
  const own: Listing = useMemo(() => ({ id: "own", at: here.at, p: data.own.p[place] }), [here, data.own.p, place]);
  const rivals: Listing[] = useMemo(() => data.rivals.map((r) => ({ id: r.id, at: r.at, p: r.p })), [data.rivals]);
  const journey = step > 0;
  const lattice = useMemo(() => grid(here.at, n), [here, n]);
  // The searcher, where the journey's search is made. A phone's sparser grid may have
  // no point there, so for the journey its nearest point moves to them: the number on
  // the map and the three results are then the same at every size.
  const searcher = data.journey.from.at;
  const jPoint = useMemo(() => {
    let best = 0;
    lattice.forEach((p, i) => {
      if (Math.hypot(p.x - searcher.x, p.y - searcher.y) < Math.hypot(lattice[best].x - searcher.x, lattice[best].y - searcher.y)) best = i;
    });
    return best;
  }, [lattice, searcher]);
  const points = useMemo(() => (journey ? lattice.map((p, i) => (i === jPoint ? searcher : p)) : lattice), [lattice, journey, jPoint, searcher]);
  const water = useMemo(() => points.map((p) => inSea(p)), [points]);
  const ranks = useMemo(() => rankGrid(points, [own, ...rivals], others, kw, keyword.reach, seed + kw), [points, own, rivals, others, kw, keyword.reach, seed]);

  /** The grid's centre is the office itself: its position shows on the office's pin. */
  const center = (n * n - 1) / 2;

  // What each point shows.
  const inR = points.map((p, i) => !water[i] && dist(p, here.at) <= radius + 1e-6);
  const shown = (i: number) => (view === "a" ? ranks.a[i] : view === "b" ? ranks.b[i] : ranks.own[i]);
  const leader = (i: number) => (ranks.own[i] === 1 ? "own" : ranks.a[i] === 1 ? "a" : ranks.b[i] === 1 ? "b" : "other");
  const count = (id: string) => points.filter((_, i) => inR[i] && ranks[id][i] <= 3).length;
  const inCount = inR.filter(Boolean).length;
  const firstAt = (id: string) => points.filter((_, i) => inR[i] && ranks[id][i] === 1).length;
  const lead = view === "lead";
  /** Each listing's segment counts its top-three points; "Who is first" counts the business's first places. */
  const top = { own: count("own"), a: count("a"), b: count("b"), lead: firstAt("own") };
  const avg = inCount ? points.reduce((t, _, i) => t + (inR[i] ? Math.min(ranks.own[i], OUT) : 0), 0) / inCount : 0;

  // Districts inside the catchment: each point goes to its nearest name.
  const distOf = useMemo(() => points.map((p) => nearest(p)), [points]);
  const districts = useMemo(() => {
    const by = new Map<string, number[]>();
    points.forEach((_, i) => {
      if (!inR[i]) return;
      by.set(distOf[i], [...(by.get(distOf[i]) ?? []), i]);
    });
    return [...by.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, distOf, radius, water]);
  const firstD = useRef<string | null>(null);
  useEffect(() => {
    firstD.current = districts[0]?.[0] ?? null;
  }, [districts]);
  // A district read from the panel: its points stay lit on the map, the rest step back.
  const [dPin, setDPin] = useState<string | null>(null);
  const [dHover, setDHover] = useState<string | null>(null);
  const shownD = districts.some(([d]) => d === (dHover ?? dPin)) ? (dHover ?? dPin) : null;
  const activeD = step === 0 ? shownD : null;

  // The map pack where the journey's search is made.
  const pack = useMemo(() => {
    const all = [own, ...rivals, ...others];
    return order(searcher, all, data.journey.keyword, data.keywords[data.journey.keyword].reach, seed + data.journey.keyword).slice(0, 3);
  }, [own, rivals, others, searcher, data.journey.keyword, data.keywords, seed]);
  const who = view === "a" ? data.rivals[0].short : view === "b" ? data.rivals[1].short : data.own.short;
  const nameOf = (id: string) => (id === "own" ? data.own.name : (data.rivals.find((r) => r.id === id)?.name ?? "Another listing"));
  /** In the map's results an unnamed listing is told apart by the district it is in. */
  const resultName = (l: Listing) => (l.id.startsWith("other") ? `Another listing in ${nearest(l.at, STREETS)}` : nameOf(l.id));

  // ---- Camera ---------------------------------------------------------------
  const cam = (() => {
    const mid = {
      x: (searcher.x + here.at.x) / 2,
      y: (searcher.y + here.at.y) / 2,
    };
    const shots: { f: Pt; z: number }[] = [
      { f: here.at, z: 1 },
      { f: searcher, z: 1.32 },
      { f: here.at, z: 1.5 },
      { f: here.at, z: 1.42 },
      { f: mid, z: 1.12 },
      { f: here.at, z: 1.26 },
    ];
    // A district pinned from the panel: the camera brings its points to the middle.
    const pinned = step === 0 && dPin ? districts.find(([d]) => d === dPin) : undefined;
    if (pinned) {
      const c = pinned[1].reduce((t, i) => ({ x: t.x + points[i].x / pinned[1].length, y: t.y + points[i].y / pinned[1].length }), { x: 0, y: 0 });
      // A phone's map window is small: frame the district's name with its points.
      const nm = NAMES.find((x) => x.name === pinned[0])?.at ?? c;
      if (n === 5) return { f: { x: (nm.x * 2 + c.x) / 3, y: (nm.y * 2 + c.y) / 3 }, z: 1.14 };
      return { f: { x: (c.x * 2 + here.at.x) / 3, y: (c.y * 2 + here.at.y) / 3 }, z: 1.14 };
    }
    return shots[step];
  })();
  const plane: CSSProperties = {
    transform: `rotateX(var(--tilt)) rotateZ(var(--yaw)) scale(calc(var(--z0) * ${cam.z})) translate3d(${(VIEW.x - cam.f.x).toFixed(1)}px, ${(VIEW.y - cam.f.y).toFixed(1)}px, 0)`,
  };
  const at = (p: Pt) =>
    ({
      "--px": `${(p.x - VIEW.x).toFixed(1)}px`,
      "--py": `${(p.y - VIEW.y).toFixed(1)}px`,
    }) as CSSProperties;

  // ---- Flat drawing ------------------------------------------------------------
  // With script, the grid, pins, catchment and route leave the 3D plane for one
  // flat overlay; the camera and every move are tweened here, frame by frame,
  // and the plane carries only the map. Before script (and on the server) they
  // stand in the plane, positioned by CSS.
  const [flat, setFlat] = useState(false);
  const worldRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGPathElement>(null);
  const ringEdgeRef = useRef<SVGPathElement>(null);
  const sweepRef = useRef<SVGPathElement>(null);
  const routeCaseRef = useRef<SVGPathElement>(null);
  const routeLineRef = useRef<SVGPathElement>(null);
  const routeEndRef = useRef<SVGCircleElement>(null);
  const flatRef = useRef<HTMLDivElement>(null);
  /** Everything standing on the ground in the flat overlay, by key. */
  const marks = () => [...(flatRef.current?.querySelectorAll<HTMLElement>("[data-k]") ?? [])].map((el) => [el.dataset.k ?? "", el] as const);
  const ground = (p: Pt) => (flat ? undefined : at(p));
  type Tw<T> = { from: T; to: T; t0: number; ms: number };
  type Ring = { x: number; y: number; r: number };
  const eng = useRef({
    geo: null as Geo | null,
    cam: null as Tw<Cam> | null,
    pts: new Map<string, Tw<Pt>>(),
    ring: null as Tw<Ring> | null,
    route: { a: { x: 0, y: 0 } as Pt, b: { x: 0, y: 0 } as Pt },
    sweep: null as { c: Pt; t0: number } | null,
    sweepN: 0,
    raf: 0,
    late: 0,
    /** A grid point's puck around its ground point, per unit of scale (read at rest). */
    pk: null as Box | null,
    /** The searcher's tag, the same way. */
    tag: null as Box | null,
    at: new Map<string, { x: number; y: number; s: number }>(),
  });

  const edges = () => edgesOf(flatRef.current, root.current);

  /**
   * Who gives way, once things are at rest: a grid point under a pin's label
   * hides for the label; a place name under a pin, or cut by a panel or the
   * section's words, hides rather than show half a word.
   */
  const occlude = useCallback(() => {
    const boxes: DOMRect[] = [];
    const all = marks();
    const over = (r: DOMRect, b: DOMRect, m: number) => r.right > b.left - m && r.left < b.right + m && r.bottom > b.top - m && r.top < b.bottom + m;
    const panes = [...(root.current?.querySelectorAll<HTMLElement>("[data-occ]") ?? [])].map((el) => el.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0);
    const world = worldRef.current?.getBoundingClientRect();
    const e = eng.current;
    const o = flatRef.current?.getBoundingClientRect();
    for (const [key, el] of all) {
      if (key[0] === "g" || key[0] === "n") continue;
      const chip = el.querySelector<HTMLElement>("[data-chip]");
      if (!chip) continue;
      if (key === "s") {
        // Learn the tag's extent around its ground point, for the frames in motion.
        const a = e.at.get(key);
        const t = chip.getBoundingClientRect();
        if (o && a && a.s > 0 && t.width > 0) e.tag = { l: (t.left - o.left - a.x) / a.s, r: (t.right - o.left - a.x) / a.s, t: (t.top - o.top - a.y) / a.s, b: (t.bottom - o.top - a.y) / a.s };
        if (!el.hasAttribute("data-on")) continue;
      }
      // A label a panel would cut folds to its mark; the searcher's tag steps out.
      el.removeAttribute("data-cut");
      const r = chip.getBoundingClientRect();
      // The map's own edge cuts a label as surely as a panel does.
      const cut = panes.some((b) => over(r, b, 4)) || (!!world && r.width > 0 && (r.left < world.left + 4 || r.right > world.right - 4));
      el.toggleAttribute("data-cut", cut);
      if (key === "s" && cut) continue;
      boxes.push(chip.getBoundingClientRect());
    }
    // Names stay out of the far mist, where they would read as smudges.
    const mist = world && root.current ? world.top + world.height * (parseFloat(getComputedStyle(root.current).getPropertyValue("--names-top")) || 0) : 0;
    const pucks: DOMRect[] = [];
    const cuts = edges();
    for (const [key, el] of all) {
      if (key[0] !== "g") continue;
      const puck = el.querySelector<HTMLElement>("[data-puck]");
      if (!puck) continue;
      const r = puck.getBoundingClientRect();
      const under = boxes.some((b) => over(r, b, 2));
      el.toggleAttribute("data-under", under);
      const rel = o ? { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top } : null;
      const edge = !!rel && nearEdge(rel, cuts);
      el.toggleAttribute("data-edge", edge);
      // Learn the puck's extent around its ground point, for the frames in motion.
      const a = e.at.get(key);
      if (rel && a && a.s > 0 && r.width > 0) {
        const pk = { l: (rel.l - a.x) / a.s, r: (rel.r - a.x) / a.s, t: (rel.t - a.y) / a.s, b: (rel.b - a.y) / a.s };
        e.pk = e.pk ? { l: Math.min(e.pk.l, pk.l), r: Math.max(e.pk.r, pk.r), t: Math.min(e.pk.t, pk.t), b: Math.max(e.pk.b, pk.b) } : pk;
      }
      if (!under && !edge && !el.hasAttribute("data-fade")) pucks.push(r);
    }
    // A name the panel is reading stands over the grid; the others give way to it.
    // The drive, while it is shown: names step off the line rather than sit on it.
    const line = routeLineRef.current;
    if (line && root.current && ["1", "4", "5"].includes(root.current.dataset.step ?? "")) {
      const len = line.getTotalLength();
      const m = line.getScreenCTM();
      for (let i = 0; m && len > 0 && i <= 40; i++) {
        const at = line.getPointAtLength((len * i) / 40);
        const q = new DOMPoint(at.x, at.y).matrixTransform(m);
        pucks.push(new DOMRect(q.x - 5, q.y - 5, 10, 10));
      }
    }
    // Each name tries its place, then just above or below it, as a cartographer would.
    const SPOTS = [0, -17, 17, -32, 32];
    for (const [key, el] of all) {
      if (key[0] !== "n") continue;
      const span = el.firstElementChild as HTMLElement | null;
      if (!span || !span.offsetWidth) continue;
      const r = span.getBoundingClientRect();
      const k = r.width / span.offsetWidth;
      const was = Number(span.dataset.dy ?? 0) * k;
      const lit = el.hasAttribute("data-focus");
      let pick: number | null = null;
      for (const dy of lit ? [0] : SPOTS) {
        const off = dy * k - was;
        const w = new DOMRect(r.left, r.top + off, r.width, r.height);
        const cut = !world || w.left < world.left + 4 || w.top < mist || w.right > world.right - 4 || w.bottom > world.bottom - 4;
        if (cut || panes.some((b) => over(w, b, 10))) continue;
        if (!lit && (boxes.some((b) => over(w, b, 4)) || pucks.some((b) => over(w, b, 1)))) continue;
        pick = dy;
        break;
      }
      if (pick !== null) {
        span.dataset.dy = String(pick);
        span.style.setProperty("--dy", `${pick}px`);
      }
      el.toggleAttribute("data-under", pick === null);
    }
  }, []);

  const draw = useCallback(() => {
    const frame = () => {
      const e = eng.current;
      const g = e.geo;
      const pl = planeRef.current;
      if (!g || !pl || !e.cam) return;
      const t = performance.now();
      let busy = false;
      const k = <T,>(tw: Tw<T>) => {
        const x = tw.ms > 0 ? (t - tw.t0) / tw.ms : 1;
        if (x < 1) busy = true;
        return ease(x);
      };
      const mix = (a: number, b: number, q: number) => a + (b - a) * q;
      const kc = k(e.cam);
      const c = {
        x: mix(e.cam.from.x, e.cam.to.x, kc),
        y: mix(e.cam.from.y, e.cam.to.y, kc),
        z: mix(e.cam.from.z, e.cam.to.z, kc),
      };
      const cuts = e.pk ? edges() : [];
      const m = matrix(g, c);
      const end = matrix(g, e.cam.to);
      pl.style.transform = m.toString();
      for (const [key, el] of marks()) {
        const tw = e.pts.get(key);
        if (!tw) continue;
        const q = k(tw);
        const p = project(g, m, {
          x: mix(tw.from.x, tw.to.x, q),
          y: mix(tw.from.y, tw.to.y, q),
        });
        // Names keep a reading size, as on a map app; things standing on the ground scale with it.
        const name = key[0] === "n";
        const sc = name ? Math.min(1.1, Math.max(0.84, p.k)) : g.z0 * c.z * p.k;
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
        if (key[0] === "g") {
          e.at.set(key, { x: p.x, y: p.y, s: sc });
          if (e.pk) {
            const edge = nearEdge(boxAt(p, sc, e.pk), cuts);
            if (edge !== el.hasAttribute("data-edge")) el.toggleAttribute("data-edge", edge);
          }
        }
        if (key === "s") {
          e.at.set(key, { x: p.x, y: p.y, s: sc });
          if (e.tag && cuts.length) {
            // The tag steps out as the camera sets off for a place where a panel would cover it, and back in once it is clear.
            const to = project(g, end, tw.to);
            const cut = nearEdge(boxAt(p, sc, e.tag), cuts, 4) || nearEdge(boxAt(to, g.z0 * e.cam.to.z * to.k, e.tag), cuts, 4);
            if (cut !== el.hasAttribute("data-cut")) el.toggleAttribute("data-cut", cut);
          }
        }
        el.style.zIndex = name ? "1" : String(Math.round(p.y) + (key[0] === "g" ? 2000 : 8000));
      }
      if (e.ring) {
        const q = k(e.ring);
        const r = e.ring;
        const d = ringPath(g, m, { x: mix(r.from.x, r.to.x, q), y: mix(r.from.y, r.to.y, q) }, mix(r.from.r, r.to.r, q));
        ringRef.current?.setAttribute("d", d);
        ringEdgeRef.current?.setAttribute("d", d);
      }
      const route = arcPath(g, m, e.route.a, e.route.b);
      routeCaseRef.current?.setAttribute("d", route);
      routeLineRef.current?.setAttribute("d", route);
      const a = project(g, m, e.route.a);
      routeEndRef.current?.setAttribute("cx", a.x.toFixed(1));
      routeEndRef.current?.setAttribute("cy", a.y.toFixed(1));
      const sw = sweepRef.current;
      if (sw) {
        const x = e.sweep ? (t - e.sweep.t0) / 1500 : 1;
        if (e.sweep && x < 1) {
          busy = true;
          const grow = 1 - Math.pow(1 - x, 2.2);
          sw.setAttribute("d", ringPath(g, m, e.sweep.c, 900 * Math.max(0.02, grow), 96));
          sw.style.opacity = String(x < 0.7 ? 0.9 - 0.4 * (x / 0.7) : 0.5 * (1 - (x - 0.7) / 0.3));
        } else {
          e.sweep = null;
          sw.setAttribute("d", "");
        }
      }
      if (busy) e.raf = requestAnimationFrame(frame);
      else {
        e.raf = 0;
        occlude();
        // Once more after the chips' and pucks' own scale transitions have settled.
        clearTimeout(e.late);
        e.late = window.setTimeout(occlude, 760);
      }
    };
    frame();
  }, [occlude]);

  // Read the page's geometry (tilt, zoom, perspective) now and whenever the world resizes.
  useLayoutEffect(() => {
    const st = root.current;
    const w = worldRef.current;
    const pl = planeRef.current;
    if (!flat || !st || !w || !pl) return;
    const e = eng.current;
    const read = () => {
      e.geo = readGeo(st, w, pl);
      cancelAnimationFrame(e.raf);
      e.raf = 0;
      draw();
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(w);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(e.raf);
      clearTimeout(e.late);
      e.raf = 0;
    };
  }, [flat, draw]);

  // Every render: new targets for the camera and everything on the ground.
  useLayoutEffect(() => {
    if (!flat) return;
    const e = eng.current;
    const t = performance.now();
    const calm = mode === "still";
    const at01 = <T,>(tw: Tw<T>) => ease(tw.ms > 0 ? (t - tw.t0) / tw.ms : 1);
    const mix = (a: number, b: number, q: number) => a + (b - a) * q;
    const to: Cam = { x: cam.f.x, y: cam.f.y, z: cam.z };
    if (!e.cam) e.cam = { from: to, to, t0: t, ms: 0 };
    else if (e.cam.to.x !== to.x || e.cam.to.y !== to.y || e.cam.to.z !== to.z) {
      const q = at01(e.cam);
      const now = {
        x: mix(e.cam.from.x, e.cam.to.x, q),
        y: mix(e.cam.from.y, e.cam.to.y, q),
        z: mix(e.cam.from.z, e.cam.to.z, q),
      };
      e.cam = { from: now, to, t0: t, ms: calm ? 0 : 1700 };
    }
    const want = new Map<string, Pt>();
    points.forEach((p, i) => i !== center && want.set(`g${i}`, p));
    data.rivals.forEach((r) => want.set(`r${r.id}`, r.at));
    data.places.forEach((p, i) => want.set(`o${i}`, p.at));
    want.set("s", searcher);
    NAMES.forEach((m, i) => want.set(`n${i}`, m.at));
    for (const [key, p] of want) {
      const tw = e.pts.get(key);
      if (!tw) e.pts.set(key, { from: p, to: p, t0: t, ms: 0 });
      else if (tw.to.x !== p.x || tw.to.y !== p.y) {
        const q = at01(tw);
        e.pts.set(key, {
          from: {
            x: mix(tw.from.x, tw.to.x, q),
            y: mix(tw.from.y, tw.to.y, q),
          },
          to: p,
          t0: t,
          ms: calm ? 0 : 1300,
        });
      }
    }
    for (const key of [...e.pts.keys()]) if (!want.has(key)) e.pts.delete(key);
    const ring: Ring = { x: here.at.x, y: here.at.y, r: radius * MILE };
    if (!e.ring) e.ring = { from: ring, to: ring, t0: t, ms: 0 };
    else if (e.ring.to.x !== ring.x || e.ring.to.y !== ring.y || e.ring.to.r !== ring.r) {
      const q = at01(e.ring);
      const f = e.ring;
      const moved = f.to.x !== ring.x || f.to.y !== ring.y;
      e.ring = {
        from: {
          x: mix(f.from.x, f.to.x, q),
          y: mix(f.from.y, f.to.y, q),
          r: mix(f.from.r, f.to.r, q),
        },
        to: ring,
        t0: t,
        ms: calm ? 0 : moved ? 1300 : 420,
      };
    }
    e.route = { a: searcher, b: here.at };
    if (sweep !== e.sweepN) {
      e.sweepN = sweep;
      if (mode === "live" && sweep > 0) e.sweep = { c: here.at, t0: t };
    }
    cancelAnimationFrame(e.raf);
    e.raf = 0;
    draw();
  });

  // ---- Changes --------------------------------------------------------------
  const now = useRef(st);
  useEffect(() => {
    now.current = st;
  }, [st]);

  const tweenRadius = useCallback((to: number) => {
    cancelAnimationFrame(radiusAnim.current);
    const t0 = performance.now();
    const from = now.current.radius;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      setSt((cur) => ({
        ...cur,
        radius: k >= 1 ? to : Math.round((from + (to - from) * e) * 100) / 100,
      }));
      if (k < 1) radiusAnim.current = requestAnimationFrame(tick);
    };
    radiusAnim.current = requestAnimationFrame(tick);
  }, []);

  /** Apply a change. The tour's radius beats are -1 (draw in) and -2 (back out). */
  const apply = useCallback(
    (next: Partial<State>, by: "tour" | "you") => {
      // The visitor's hand stops any slow change the tour has under way.
      if (by === "you") cancelAnimationFrame(radiusAnim.current);
      const cur = now.current;
      const tween = next.radius !== undefined && next.radius < 0 ? next.radius : 0;
      const out = {
        ...cur,
        ...next,
        radius: tween ? cur.radius : (next.radius ?? cur.radius),
      };
      if (out.kw !== cur.kw || out.place !== cur.place || out.view !== cur.view) setSweep((x) => x + 1);
      if (out.place !== cur.place) setDPin(null);
      if (out.step !== cur.step) setStepped(true);
      now.current = out;
      setSt(out);
      if (tween) tweenRadius(tween === -1 ? data.radius.min + 0.5 : data.radius.value);
      if (by === "you") setPlaying(false);
    },
    [data.radius, tweenRadius],
  );

  // ---- Mount: motion preference, density, visibility -------------------------
  const [inView, setInView] = useState(false);
  const [pageShown, setPageShown] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = matchMedia("(max-width: 759px)");
    const fit = () => setN(narrow.matches ? 5 : 7);
    narrow.addEventListener("change", fit);
    // After the first paint: the server's frame stays until then.
    const raf = requestAnimationFrame(() => {
      fit();
      setFlat(true);
      setMode(still ? "still" : "live");
      if (!still) setPlaying(true);
    });
    const el = root.current;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.35 });
    if (el) io.observe(el);
    const vis = () => setPageShown(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    const anim = radiusAnim;
    return () => {
      cancelAnimationFrame(raf);
      narrow.removeEventListener("change", fit);
      document.removeEventListener("visibilitychange", vis);
      io.disconnect();
      cancelAnimationFrame(anim.current);
    };
  }, []);

  // Keep the chosen step in view where the rail scrolls (phones).
  useEffect(() => {
    const rail = railRef.current;
    const tab = tabs.current[st.step];
    if (!rail || !tab || rail.scrollWidth <= rail.clientWidth) return;
    const r = rail.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    const left = rail.scrollLeft + (t.left - r.left) - (r.width - t.width) / 2;
    rail.scrollTo({ left, behavior: mode === "live" ? "smooth" : "auto" });
  }, [st.step, mode]);

  // The same for the chosen search, where the searches are a row of chips.
  useEffect(() => {
    const row = kwsRef.current;
    const chip = row?.children[st.kw] as HTMLElement | undefined;
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    const r = row.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    row.scrollTo({ left: row.scrollLeft + (c.left - r.left) - (r.width - c.width) / 2, behavior: mode === "live" ? "smooth" : "auto" });
  }, [st.kw, mode]);

  // ---- The tour --------------------------------------------------------------
  useEffect(() => {
    if (!playing || !inView || !pageShown || mode !== "live") return;
    const t = window.setTimeout(() => {
      beat.current = (beat.current + 1) % TOUR.length;
      const b = TOUR[beat.current];
      apply(b.set(now.current, data), "tour");
      setDPin(b.district ? (firstD.current ?? null) : null);
      setTick((x) => x + 1);
    }, TOUR[beat.current].ms);
    return () => window.clearTimeout(t);
  }, [playing, inView, pageShown, mode, tick, data, apply]);

  // Announce what a change found, politely, only when the visitor made it.
  const say = useRef(false);
  useEffect(() => {
    if (!say.current) return;
    say.current = false;
    setAnnounce(
      step === 0
        ? view === "lead"
          ? `${keyword.q}, ${here.name}: ${data.own.name} first at ${top.lead} of ${inCount} points within ${mi(radius)}. Simulated.`
          : `${keyword.q}, ${here.name}: ${view === "own" ? data.own.name : nameOf(view)} in the top three at ${top[view]} of ${inCount} points within ${mi(radius)}. Simulated.`
        : `${STEPS[step]}.`,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st]);
  const you = (next: Partial<State>) => {
    say.current = true;
    apply(next, "you");
  };
  /**
   * Phones: the map is pinned and the sheet slides over it. When a control in
   * the sheet is used while the sheet covers most of the map, the sheet eases
   * back down so the change is seen on the map.
   */
  const sheetRef = useRef<HTMLDivElement>(null);
  const reveal = () => {
    const sh = sheetRef.current;
    const w = worldRef.current;
    if (!sh || !w || !matchMedia("(max-width: 759px)").matches) return;
    // Scrolling back up brings the site's header back, and the map sits just below it.
    const head = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64) + 12;
    const want = head + w.offsetHeight - 40;
    const top = sh.getBoundingClientRect().top;
    if (top > want * 0.6) return;
    window.scrollBy({ top: top - want, behavior: mode === "live" ? "smooth" : "auto" });
  };

  // Desktop: the inspector is as tall as the step it shows, easing between steps.
  // (Tablet and phone stack the steps in one cell instead; see the stylesheet.)
  useEffect(() => {
    const box = root.current?.querySelector<HTMLElement>(`.${s.inspector}`);
    if (!box) return;
    const panels = [...box.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    const wide = matchMedia("(min-width: 1100px)");
    const fit = () => {
      const p = panels.find((x) => !x.hidden);
      if (!wide.matches || !p) {
        box.style.height = "";
        return;
      }
      box.style.height = `${p.offsetHeight}px`;
    };
    const ro = new ResizeObserver(fit);
    panels.forEach((p) => ro.observe(p));
    wide.addEventListener("change", fit);
    fit();
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", fit);
    };
  }, []);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const k = e.key;
    let j = -1;
    if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % STEPS.length;
    else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + STEPS.length) % STEPS.length;
    else if (k === "Home") j = 0;
    else if (k === "End") j = STEPS.length - 1;
    if (j < 0) return;
    e.preventDefault();
    goStep(j);
    tabs.current[j]?.focus();
  };
  const goStep = (j: number) => you(j > 0 ? { step: j, kw: data.journey.keyword, place: 0 } : { step: 0 });

  const ownColor = identity?.color ?? "#2c6e8f";

  // Everything that stands on the ground.
  const things = (
    <>
      {/* The grid. */}
      {points.map((p, i) => {
        if (i === center) return null;
        const r = shown(i);
        const lead = leader(i);
        const d = Math.round(dist(p, here.at) * 150);
        return (
          <div
            key={`${n}-${i}`}
            className={s.pt}
            data-k={`g${i}`}
            style={{ ...ground(p), "--d": `${d}ms` } as CSSProperties}
            data-water={water[i] ? "" : undefined}
            data-out={!inR[i] && !water[i] ? "" : undefined}
            data-dim={journey && i !== jPoint ? "" : undefined}
            data-here={journey && i === jPoint ? "" : undefined}
            data-fade={activeD && distOf[i] !== activeD ? "" : undefined}
          >
            <span className={s.shadow} />
            <span className={s.bb}>
              {water[i] ? (
                <span className={s.dot} />
              ) : view === "lead" ? (
                <span key={`${sweep}l`} className={s.puck} data-lead={lead} data-puck="">
                  <span className={s.num}>{lead === "own" ? data.own.mark : lead === "a" ? "A" : lead === "b" ? "B" : "·"}</span>
                </span>
              ) : (
                <span className={s.puck} data-band={band(r)} data-puck="">
                  <span key={`${sweep}-${r}`} className={s.num}>
                    {label(r)}
                  </span>
                </span>
              )}
            </span>
          </div>
        );
      })}
      {/* Rivals, then the business's own offices. */}
      {data.rivals.map((r) => (
        <div key={r.id} data-k={`r${r.id}`} className={s.pt} style={ground(r.at)} data-pin="rival" data-on={view === r.id ? "" : undefined}>
          <span className={s.pinShadow} />
          <span className={s.bb}>
            <span className={s.pin} data-chip="">
              <span className={s.pinMark} data-rival={r.id}>
                {r.id.toUpperCase()}
              </span>
              <span className={s.pinName}>{r.name}</span>
            </span>
            <span className={s.stem} />
          </span>
        </div>
      ))}
      {data.places.map((pl, i) => (
        <div
          key={pl.id}
          data-k={`o${i}`}
          className={s.pt}
          style={ground(pl.at)}
          data-pin="own"
          data-on={i === place ? "" : undefined}
          data-hidden={pl.hidden ? "" : undefined}
        >
          <span className={s.pinShadow} />
          <span className={s.bb}>
            <span className={s.pin} data-chip="">
              <span className={s.pinMark} data-own="">
                {data.own.mark}
              </span>
              <span className={s.pinName}>
                <span className={s.pinShort}>{data.own.short} · </span>
                {pl.name}
                {pl.hidden && <small> · address hidden</small>}
              </span>
              {i === place && (
                <span className={s.pinRank} data-band={view === "lead" ? undefined : band(shown(center))}>
                  {view === "lead"
                    ? leader(center) === "own"
                      ? data.own.mark
                      : leader(center) === "other"
                        ? "·"
                        : leader(center).toUpperCase()
                    : label(shown(center))}
                </span>
              )}
            </span>
            <span className={s.stem} />
          </span>
        </div>
      ))}
      {/* The searcher. */}
      <div data-k={"s"} className={s.pt} style={ground(searcher)} data-pin="searcher" data-on={journey ? "" : undefined}>
        <span className={s.bb}>
          <span className={s.who} data-chip="">
            <span className={s.whoDot} />
            <span>
              {data.journey.from.district} · {data.journey.from.when}
            </span>
          </span>
        </span>
      </div>
    </>
  );
  const rowsTo = (rows: { k: string; v: string }[]) =>
    rows.map((r) => (
      <div key={r.k} className={s.row}>
        <dt>{r.k}</dt>
        <dd>{r.v}</dd>
      </div>
    ));

  return (
    <section
      ref={root}
      className={s.stage}
      aria-labelledby={`${uid}-title`}
      data-mode={mode}
      data-step={step}
      data-view={view}
      data-swept={sweep > 0 ? "" : undefined}
      data-flat={flat ? "" : undefined}
      data-stepped={stepped ? "" : undefined}
      style={{ "--own": ownColor } as CSSProperties}
    >
      {/* The ground: the map on a tilted plane, the grid standing on it. Before
          script the grid stands in the plane itself; with script it is drawn
          flat over the plane, projected once per camera move (see flat.ts). */}
      <div className={s.world} aria-hidden="true" ref={worldRef}>
        <div className={s.sky} />
        <div className={s.plane} style={flat ? undefined : plane} ref={planeRef}>
          {children}
          {!flat && (
            <>
              {/* Catchment and the sweep, centred on the office. */}
              <div
                className={s.ring}
                style={
                  {
                    ...at(here.at),
                    "--r": `${(radius * MILE).toFixed(1)}px`,
                  } as CSSProperties
                }
              >
                <span className={s.ringEdge} />
              </div>
              <div key={`sw${sweep}`} className={s.sweep} style={at(here.at)} data-on={sweep > 0 ? "" : undefined} />
              {/* The drive from the search to the office: an arc over the streets. */}
              <svg className={s.route} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} width={VIEW.w} height={VIEW.h}>
                <g key={`rt${jPoint}-${place}-${n}`}>
                  <path className={s.routeCase} d={arc(searcher, here.at)} />
                  <path className={s.routeLine} d={arc(searcher, here.at)} pathLength={1} />
                  <circle className={s.routeEnd} cx={searcher.x} cy={searcher.y} r={9} />
                </g>
              </svg>
              {things}
            </>
          )}
        </div>
        {flat && (
          <div className={s.flat} ref={flatRef}>
            {NAMES.map((m, i) => (
              <div key={m.name} data-k={`n${i}`} className={s.name} data-kind={m.kind} data-rank={m.rank} data-focus={activeD === m.name ? "" : undefined}>
                <span>{m.name}</span>
              </div>
            ))}
            <svg className={`${s.route} ${s.flatSvg}`}>
              <path ref={ringRef} className={s.fRing} />
              <path ref={ringEdgeRef} className={s.fRingEdge} />
              <path ref={sweepRef} className={s.fSweep} />
              <g key={`rt${jPoint}-${place}-${n}`}>
                <path ref={routeCaseRef} className={s.routeCase} />
                <path ref={routeLineRef} className={s.routeLine} pathLength={1} />
                <circle ref={routeEndRef} className={s.routeEnd} r={6} />
              </g>
            </svg>
            {things}
          </div>
        )}
        <div className={s.haze} />
      </div>

      {/* The section's words, set in the sky. */}
      <header className={s.head}>
        <p className={s.kicker} data-occ="">
          {data.kicker}
        </p>
        <h2 id={`${uid}-title`} className={s.title} data-occ="">
          {data.title[0]} <em>{data.title[1]}</em>
        </h2>
        <div className={s.side} data-occ="">
          <p className={s.intro}>{data.intro}</p>
          <p className={s.honest}>
            <span className={s.honestDot} aria-hidden="true" />
            {data.label}
          </p>
        </div>
      </header>

      <div className={s.sheet} data-occ="" ref={sheetRef}>
        {/* Controls */}
        <LiquidGlass className={`${s.glass} ${s.console}`} contentClassName={s.consoleIn} bevel={12} scale={30} data-occ="" data-edge="">
          <fieldset className={s.group}>
            <legend className={s.legend}>Search</legend>
            <div className={s.kws} ref={kwsRef}>
              {data.keywords.map((k, i) => (
                <label key={k.q} className={s.kw} data-on={i === kw ? "" : undefined}>
                  <input type="radio" name={`${uid}-kw`} onClick={hold} value={i} checked={i === kw} onChange={() => {
                      you({ kw: i });
                      reveal();
                    }} />
                  <span className={s.kwQ}>
                    <Icon name="search" size={13} />
                    {k.q}
                  </span>
                  <span className={s.kwTag}>{k.tag}</span>
                </label>
              ))}
              <span className={s.kwThumb} style={{ "--i": kw } as CSSProperties} aria-hidden="true" />
            </div>
          </fieldset>

          <div className={s.group}>
            <div className={s.rangeHead}>
              <label className={s.legend} htmlFor={`${uid}-r`}>
                {data.radius.label}
              </label>
              <output className={s.rangeVal} htmlFor={`${uid}-r`}>
                {mi(radius)}
              </output>
            </div>
            <input
              id={`${uid}-r`}
              className={s.range}
              type="range"
              min={data.radius.min}
              max={data.radius.max}
              step={0.5}
              value={radius}
              aria-valuetext={mi(radius)}
              style={
                {
                  "--k": (radius - data.radius.min) / (data.radius.max - data.radius.min),
                } as CSSProperties
              }
              onChange={(e) => {
                cancelAnimationFrame(radiusAnim.current);
                you({ radius: Number(e.target.value) });
              }}
              onPointerDown={reveal}
            />
            <p className={s.note}>{data.radius.note}</p>
          </div>

          <fieldset className={s.group}>
            <legend className={s.legend}>{data.places.length > 2 ? "Shop" : "Office"}</legend>
            <div className={s.seg} style={{ "--n": data.places.length, "--i": place } as CSSProperties}>
              <span className={s.thumb} aria-hidden="true" />
              {data.places.map((pl, i) => (
                <label key={pl.id} className={s.segItem} data-on={i === place ? "" : undefined}>
                  <input type="radio" name={`${uid}-pl`} onClick={hold} value={pl.id} checked={i === place} onChange={() => {
                      you({ place: i, step: 0 });
                      reveal();
                    }} />
                  <span>{pl.name}</span>
                </label>
              ))}
            </div>
            <p className={s.note}>{here.line}</p>
          </fieldset>
        </LiquidGlass>

        {/* The journey rail and the tour control. */}
        <div className={s.rail} ref={railRef} data-occ="" data-edge="">
          <button
            type="button"
            className={s.play}
            aria-label={playing ? "Pause the tour" : "Play the tour"}
            onClick={() => {
              if (mode !== "live") return;
              setPlaying((p) => !p);
            }}
            disabled={mode === "still"}
            data-on={playing ? "" : undefined}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <rect x="4" y="3" width="2.6" height="10" rx="1" fill="currentColor" />
                <rect x="9.4" y="3" width="2.6" height="10" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.4-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z" fill="currentColor" />
              </svg>
            )}
          </button>
          <div className={s.tabs} role="tablist" aria-label="From the map to a booking">
            {STEPS.map((t, i) => (
              <button
                key={t}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-t${i}`}
                aria-controls={`${uid}-p${i}`}
                aria-selected={i === step}
                tabIndex={i === step ? 0 : -1}
                className={s.tab}
                onClick={() => goStep(i)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                <span className={s.tabNum} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {t}
              </button>
            ))}
            <span className={s.tabBar} style={{ "--i": step, "--n": STEPS.length } as CSSProperties} aria-hidden="true" />
          </div>
        </div>

        {/* What the step shows. */}
        <LiquidGlass className={`${s.glass} ${s.inspector}`} contentClassName={s.inspectorIn} bevel={12} scale={30} data-occ="" data-edge="">
          <div role="tabpanel" id={`${uid}-p0`} aria-labelledby={`${uid}-t0`} hidden={step !== 0} className={s.panel}>
            <p className={s.pHead}>
              <span>Simulated coverage</span>
              <span>
                {here.name} · {n}×{n} grid
              </span>
            </p>
            <p className={s.pQuery}>
              <Icon name="search" size={15} />“{keyword.q}”
            </p>
            <fieldset className={s.compare}>
              <legend className={s.sr}>Read the grid for</legend>
              <div className={s.views} style={{ "--i": VIEWS.indexOf(view) } as CSSProperties}>
                <span className={s.thumb} aria-hidden="true" />
                {VIEWS.map((v) => (
                  <label key={v} className={s.viewItem} data-on={v === view ? "" : undefined}>
                    <input type="radio" name={`${uid}-v`} onClick={hold} value={v} checked={v === view} onChange={() => you({ view: v, step: 0 })} />
                    <span className={s.viewName}>
                      <span className={s.swatch} data-v={v} aria-hidden="true" />
                      {v === "own" ? data.own.short : v === "a" ? data.rivals[0].short : v === "b" ? data.rivals[1].short : "Who is first"}
                    </span>
                    <Roll className={s.viewNum} v={top[v]} ms={700} />
                  </label>
                ))}
              </div>
              <p className={s.viewsKey}>Points in each one’s top three · {data.own.short} first</p>
            </fieldset>
            <div className={s.big}>
              <Roll className={s.bigNum} v={top[view]} />
              <span className={s.bigOf}>
                {lead
                  ? `of ${inCount} points within ${mi(radius)} have ${data.own.name} first on the map.`
                  : `of ${inCount} points within ${mi(radius)} put ${view === "a" || view === "b" ? nameOf(view) : data.own.name} in the map’s top three.`}
                <span className={s.avg}>
                  {data.own.short}&rsquo;s average position{" "}
                  <b>
                    <Roll v={avg} digits={1} ms={700} />
                  </b>
                </span>
              </span>
            </div>
            <div className={s.dWell}>
              <p className={s.wellHead}>
                <span>{lead ? "Who is first, by district" : `${who} by district`}</span>
                <span>{lead ? `${data.own.short} first` : "Top three"}</span>
              </p>
              <ul className={s.dList} role="list">
                {districts.map(([name, idx]) => {
                  const firsts: Record<string, number> = {};
                  idx.forEach((i) => (firsts[leader(i)] = (firsts[leader(i)] ?? 0) + 1));
                  const byLead = Object.entries(firsts).sort((a, b) => b[1] - a[1]);
                  const most = byLead.length > 1 && byLead[0][1] === byLead[1][1] ? null : byLead[0][0];
                  const hits = lead ? (firsts.own ?? 0) : idx.filter((i) => shown(i) <= 3).length;
                  const mean = idx.reduce((t, i) => t + Math.min(shown(i), OUT), 0) / idx.length;
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        className={s.dRow}
                        aria-pressed={dPin === name}
                        data-on={activeD === name ? "" : undefined}
                        onClick={() => {
                          setPlaying(false);
                          setDPin((d) => (d === name ? null : name));
                          if (dPin !== name) reveal();
                        }}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setDHover(name)}
                        onPointerLeave={() => setDHover(null)}
                      >
                        <span className={s.dName}>
                          {name}
                          <small>
                            {lead
                              ? most === null
                                ? "Shared lead"
                                : most === "other"
                                  ? "Mostly other listings"
                                  : `Mostly ${most === "own" ? data.own.short : data.rivals.find((r) => r.id === most)?.short}`
                              : `Average position ${mean >= 20.5 ? "20+" : mean.toFixed(1)}`}
                          </small>
                        </span>
                        <span className={s.dots} aria-hidden="true">
                          {idx.map((i) => (lead ? <i key={i} data-lead={leader(i)} /> : <i key={i} data-band={band(shown(i))} />))}
                        </span>
                        <span className={s.dCount}>
                          <b>{hits}</b> of {idx.length}
                        </span>
                        <span className={s.sr}>
                          {" "}
                          {lead
                            ? `points with ${data.own.short} first; first at each point: ${idx.map((i) => (leader(i) === "other" ? "another listing" : nameOf(leader(i)))).join(", ")}`
                            : `points in the top three; position at each point: ${idx.map((i) => label(shown(i))).join(", ")}`}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            {lead ? (
              <p className={s.key}>
                <span data-lead="own">{data.own.short}</span>
                <span data-lead="a">{data.rivals[0].short}</span>
                <span data-lead="b">{data.rivals[1].short}</span>
                <span data-lead="other">Other</span>
              </p>
            ) : (
              <p className={s.key}>
                <span data-band="top">1–3</span>
                <span data-band="mid">4–10</span>
                <span data-band="low">11–20</span>
                <span data-band="out">20+</span>
              </p>
            )}
          </div>

          <div role="tabpanel" id={`${uid}-p1`} aria-labelledby={`${uid}-t1`} hidden={step !== 1} className={s.panel}>
            <p className={s.pHead}>
              <span>Search · {data.journey.from.district}</span>
              <span>{data.journey.from.when}</span>
            </p>
            <p className={s.field}>
              <Icon name="search" size={14} />
              {data.keywords[data.journey.keyword].q}
            </p>
            <p className={s.lede}>{data.journey.from.line}</p>
            <ol className={s.pack} aria-label="The map results at this point, simulated">
              {pack.map((l, i) => (
                <li key={l.id} data-own={l.id === "own" ? "" : undefined}>
                  <span className={s.packPos}>{i + 1}</span>
                  <span className={s.packName}>{resultName(l)}</span>
                  <span className={s.packMeta}>{mi(dist(searcher, l.at))} away</span>
                  {l.id === "own" && <span className={s.chip}>Example</span>}
                </li>
              ))}
            </ol>
            <p className={s.note}>The three map results at this point, simulated. A step away, the order changes.</p>
          </div>

          <div role="tabpanel" id={`${uid}-p2`} aria-labelledby={`${uid}-t2`} hidden={step !== 2} className={s.panel}>
            <p className={s.pHead}>
              <span>Business Profile</span>
              <span className={s.chip}>Example</span>
            </p>
            <p className={s.bizName}>{data.journey.profile.name}</p>
            <p className={s.bizMeta}>
              <span className={s.star} aria-hidden="true">
                ★
              </span>
              {data.journey.profile.rating} · {data.journey.profile.reviews} reviews
            </p>
            <p className={s.actions}>
              {data.journey.profile.actions.map((a, i) => (
                <span key={a} className={s.action} data-next={i === 0 ? "" : undefined}>
                  {a}
                </span>
              ))}
            </p>
            <p className={s.cats}>
              <span className={s.cat} data-primary="">
                {data.journey.profile.primary}
                <small>Primary</small>
              </span>
              {data.journey.profile.categories.map((c) => (
                <span key={c} className={s.cat}>
                  {c}
                </span>
              ))}
            </p>
            <dl className={s.rows}>{rowsTo(data.journey.profile.rows)}</dl>
          </div>

          <div role="tabpanel" id={`${uid}-p3`} aria-labelledby={`${uid}-t3`} hidden={step !== 3} className={s.panel}>
            <p className={s.pHead}>
              <span>Reviews · reply</span>
              <span className={s.chip}>Example</span>
            </p>
            <blockquote className={s.review}>
              <p className={s.reviewWho}>
                {data.journey.review.who}
                <span className={s.star} aria-label="Five stars">
                  ★★★★★
                </span>
              </p>
              <p>{data.journey.review.text}</p>
            </blockquote>
            <div className={s.reply}>
              <p className={s.legend}>Reply, posted</p>
              <p>{data.journey.review.reply}</p>
            </div>
            <ul className={s.checks} role="list">
              {data.journey.review.checks.map((c) => (
                <li key={c}>
                  <Icon name="check" size={13} />
                  {c}
                </li>
              ))}
            </ul>
            <p className={s.note}>{data.journey.review.note}</p>
          </div>

          <div role="tabpanel" id={`${uid}-p4`} aria-labelledby={`${uid}-t4`} hidden={step !== 4} className={s.panel}>
            <p className={s.pHead}>
              <span>{data.journey.call.title}</span>
              <span className={s.chip}>Example</span>
            </p>
            <div className={s.callHead}>
              <span className={s.callIcon} aria-hidden="true">
                <Icon name="phone" size={15} />
              </span>
              <span className={s.wave} aria-hidden="true">
                {Array.from({ length: 28 }, (_, i) => (
                  <i
                    key={i}
                    style={
                      {
                        "--h": (0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))).toFixed(2),
                      } as CSSProperties
                    }
                  />
                ))}
              </span>
            </div>
            <ol className={s.flow} aria-label="Where the call goes">
              <li>{data.journey.call.route[0]}</li>
              <li>{data.journey.call.route[1]}</li>
            </ol>
            <dl className={s.rows}>{rowsTo(data.journey.call.rows)}</dl>
            <ul className={s.rules} role="list">
              {data.journey.call.rules.map((r) => (
                <li key={r}>
                  <Icon name="shield" size={13} />
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div role="tabpanel" id={`${uid}-p5`} aria-labelledby={`${uid}-t5`} hidden={step !== 5} className={s.panel}>
            <p className={s.pHead}>
              <span>{data.journey.booked.title}</span>
              <span className={s.chip}>Example</span>
            </p>
            <dl className={s.rows}>{rowsTo(data.journey.booked.rows)}</dl>
            <ol className={s.trail} aria-label="How this booking was found">
              <li>Search in {data.journey.from.district}</li>
              <li>Profile</li>
              <li>{data.journey.call.title.includes("Message") ? "Message and call" : "Call"}</li>
              <li>Booked</li>
            </ol>
            <div className={s.tally}>
              <p className={s.legend}>A simulated month at {here.name}</p>
              <dl>
                {data.journey.booked.tally.map((t) => (
                  <div key={t.k}>
                    <dt>{t.k}</dt>
                    <dd>{t.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </LiquidGlass>
      </div>
      <p className={s.sr} aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
