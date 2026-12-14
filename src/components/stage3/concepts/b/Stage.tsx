"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  CAMERAS,
  FLOOR,
  FLOOR_LIGHT,
  FLOOR_O,
  FLOOR_S,
  ORDER,
  PLACE,
  PORT,
  RECORD,
  STEPS,
  STOPS,
  WALL_LIGHT,
  WALL_O,
  WALL_S,
  WALL_Z,
  cameraTransform,
  footprint,
  lodFor,
  num,
  routeLegs,
  placeTransform,
  shadowFor,
  toFloor,
  type CamId,
  type Lens,
  type Lod,
  type Pillar,
  type ProductId,
  type View,
} from "./world";
import s from "./conceptB.module.css";

/* The room. One client island: it owns the camera, the story clock and the
   pillar controls. The five products are server-rendered children; they
   change state from the stage's data-b-step through CSS alone, so a step
   never re-renders them.

   First paint is the designed still (data-b-step="still"): every product in
   a meaningful state, the camera at its composed pose. That is also the
   reduced-motion view, where nothing advances on its own and the pillar
   controls cut, rather than fly, the camera.

   Nothing is dimmed to recede. Each product is drawn at a level of detail
   its size on screen can carry (text that would render under 12px becomes a
   quiet bar), and anything the camera would push under the copy, past the
   frame or behind itself is set aside. */

const CAPTION: Record<View, string> = {
  still: "One booking, followed through a hotel group’s system.",
  search: "Someone searches for a private dining room by the sea.",
  page: "The search lands on the hotel’s own page for the Long Room.",
  guest: "The guest sends an enquiry from the hotel’s app.",
  desk: "It lands on the events desk as a booking to qualify.",
  agents: "Agents check the room and draft the proposal. A person approves it.",
  system: "One record, handed from the first search to the approved proposal.",
};

const legs = routeLegs();

const NAME: Record<ProductId, string> = { search: "Search", page: "Page", guest: "App", desk: "Desk", agents: "Agents" };

const PILLARS: { id: Pillar; name: string; line: string; view: View; cam: CamId }[] = [
  { id: "build", name: "Build", line: "The guest app and the events desk behind it", view: "desk", cam: "build" },
  { id: "automate", name: "Automate", line: "Agents qualify and draft, a person approves", view: "agents", cam: "agents" },
  { id: "grow", name: "Grow", line: "The search and the page that bring the guest in", view: "page", cam: "grow" },
];

/* ---- Environment queries (server snapshot: the designed still) ------------ */
function useMedia(q: string, server: boolean) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(q).matches,
    () => server,
  );
}

/* The lens the space is seen through, read from the layout; the server
   assumes a 1440 x 900 window. */
type Frame = Lens & { x0: number; x1: number; y0: number; w: number };
const BASE: Frame = { ox: 0.65 * 1440, oy: 0.46 * 900, k: 1, P: 1500, x0: 580, x1: 1416, y0: 80, w: 1440 };

function arrange(cam: CamId, f: Frame, focus: ProductId[]) {
  const lod = {} as Record<ProductId, Lod>;
  const gone = {} as Record<ProductId, boolean>;
  const box = Object.fromEntries(ORDER.map((id) => [id, footprint(id, CAMERAS[cam], f)])) as Record<ProductId, ReturnType<typeof footprint>>;
  // How much of a focused product another one, nearer the camera, would cover.
  const covers = (a: ProductId) =>
    focus.some((id) => {
      const p = box[id];
      const q = box[a];
      if (id === a || q.s <= p.s) return false;
      const w = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0);
      const h = Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0);
      return w > 0 && h > 0 && (w * h) / ((p.x1 - p.x0) * (p.y1 - p.y0)) > 0.12;
    });
  for (const id of ORDER) {
    const b = box[id];
    const behind = !(b.s > 0 && b.s < 4);
    const crossesCopy = b.x0 < f.x0 - 8;
    const outside = b.y0 < f.y0 || b.x1 > f.x1 + 30;
    lod[id] = lodFor(b.s);
    gone[id] = behind || crossesCopy || (!focus.includes(id) && (outside || covers(id)));
  }
  return { lod, gone };
}

const px = (n: number) => `${num(n, 1)}px`;

export function Stage({ copy, products }: { copy: ReactNode; products: Record<ProductId, ReactNode> }) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)", true);
  const wide = useMedia("(min-width: 1000px)", true);
  const heroRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("still");
  const [cam, setCam] = useState<CamId>("still");
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const [frame, setFrame] = useState<Frame>(BASE);

  // Steps the deck walks through on narrower screens (no "system" overview).
  const steps = useMemo(() => (wide ? STEPS : STEPS.filter((x) => x.id !== "system")), [wide]);

  // Measure the lens: where the rig sits, its scale, and the safe frame beside the copy.
  useEffect(() => {
    const vp = viewRef.current;
    const rig = rigRef.current;
    const cp = copyRef.current;
    if (!vp || !rig || !cp) return;
    const ro = new ResizeObserver(() => {
      const v = vp.getBoundingClientRect();
      const r = rig.getBoundingClientRect();
      const k = parseFloat(getComputedStyle(rig).scale) || 1;
      const c = cp.getBoundingClientRect();
      setFrame({ ox: r.left - v.left, oy: r.top - v.top, k, P: 1500, x0: c.right - v.left, x1: v.width - 24, y0: 80, w: v.width });
    });
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  // Visibility: nothing advances while the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    let inView = false;
    const sync = () => setVisible(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting && e.intersectionRatio > 0.25;
        sync();
      },
      { threshold: [0, 0.25, 0.5] },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Review aid: ?bstep=<view or camera> holds one pose, for stills.
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("bstep");
    if (!q) return;
    const st = STEPS.find((x) => x.id === q);
    if (!st && q !== "build" && q !== "still") return;
    const t = window.setTimeout(() => {
      setAuto(false);
      setView(q === "build" ? "desk" : (q as View));
      setCam(st ? st.cam : (q as CamId));
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const playing = auto && visible && !reduced;

  // The story clock: hold the still, then walk the steps and loop.
  useEffect(() => {
    if (!playing) return;
    const idx = steps.findIndex((x) => x.id === view);
    const wait = idx < 0 ? 2600 : steps[idx].dur * 1000;
    const t = window.setTimeout(() => {
      const next = steps[(idx + 1) % steps.length];
      setView(next.id);
      setCam(next.cam);
    }, wait);
    return () => window.clearTimeout(t);
  }, [playing, view, steps]);

  const go = useCallback(
    (v: View, c?: CamId) => {
      setAuto(false);
      setView(v);
      setCam(wide && c ? c : (STEPS.find((x) => x.id === v)?.cam ?? "still"));
    },
    [wide],
  );

  // Pointer parallax on the whole room: fine pointers, motion allowed, wide layout.
  useEffect(() => {
    const el = heroRef.current;
    const rig = rigRef.current;
    if (!el || !rig || reduced || !wide || !matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      rig.style.setProperty("--px", x.toFixed(3));
      rig.style.setProperty("--py", y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      x = 0;
      y = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
      rig.style.removeProperty("--px");
      rig.style.removeProperty("--py");
    };
  }, [reduced, wide]);

  // The record's place on the route: which product holds it.
  const at = view === "still" || view === "system" ? ORDER.length - 1 : ORDER.indexOf(view);
  const deckAt = view === "still" ? ORDER.indexOf("guest") : view === "system" ? ORDER.length - 1 : at;

  // Swipe through the deck on touch screens.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const step = (d: number) => go(ORDER[(deckAt + d + ORDER.length) % ORDER.length]);

  const focus = useMemo<ProductId[]>(
    () => (view === "still" || view === "system" ? ORDER : cam === "grow" ? ["search", "page"] : cam === "build" ? ["guest", "desk"] : [view]),
    [view, cam],
  );
  const pillar = STEPS.find((x) => x.id === view)?.pillar ?? null;
  const { lod, gone } = useMemo(() => arrange(cam, frame, focus), [cam, frame, focus]);
  const c = CAMERAS[cam];
  const stop = STOPS[view];
  const rec = RECORD[view];

  // The floor: its surface, the shadows, the daylight and the inlaid route.
  const floorH = (1400 - FLOOR_O[1]) / FLOOR_S;
  const wallTop = (WALL_Z - FLOOR_O[1]) / FLOOR_S;

  return (
    <section
      ref={heroRef}
      className={s.hero}
      aria-labelledby="hero-title"
      data-b-step={view}
      data-b-wide={wide || undefined}
      data-b-paused={!visible || undefined}
    >
      <div
        ref={viewRef}
        className={s.viewport}
        onPointerDown={(e) => {
          if (!wide) swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const st = swipe.current;
          swipe.current = null;
          if (!st || wide) return;
          const dx = e.clientX - st.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - st.y)) step(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (swipe.current = null)}
      >
        <div ref={rigRef} className={s.rig} aria-hidden="true">
          <div className={s.world} style={{ ["--cam" as string]: cameraTransform(c) }}>
            <div className={s.wall} style={{ transform: `translate3d(${WALL_O[0]}px, ${WALL_O[1]}px, ${WALL_Z}px) scale(${WALL_S})` }}>
              {WALL_LIGHT.map((m, i) => (
                <i key={i} className={s.wallLight} style={{ transform: m }} />
              ))}
            </div>
            <div className={s.floor} style={{ height: px(floorH), transform: `translate3d(${FLOOR_O[0]}px, ${FLOOR}px, ${FLOOR_O[1]}px) rotateX(90deg) scale(${FLOOR_S})` }}>
              <div className={s.ground} style={{ top: px(wallTop), height: px(floorH - wallTop) }} />
              {FLOOR_LIGHT.map((m, i) => (
                <i key={i} className={s.floorLight} style={{ transform: m }} />
              ))}
              {(["search", "guest", "agents"] as const).map((id) => (
                <i key={id} className={s.shadow} data-id={id} data-gone={gone[id] || undefined} style={{ transform: shadowFor(id) }} />
              ))}
              {ORDER.map((id) => {
                const [u, v] = toFloor(PORT[id][0], PORT[id][2]);
                return <i key={id} className={s.pool} data-id={id} data-on={(focus.includes(id) && view !== "still") || undefined} style={{ left: px(u), top: px(v) }} />;
              })}
              <svg className={s.route} width="2600" height={num(floorH, 1)} viewBox={`0 0 2600 ${num(floorH, 1)}`}>
                {legs.map((d, i) => (
                  <g key={i} data-lit={i < at || undefined} data-run={(i === at - 1 && view !== "still" && view !== "system") || undefined}>
                    <path d={d} pathLength={1} />
                    <path d={d} pathLength={1} />
                  </g>
                ))}
              </svg>
              {ORDER.map((id, i) => {
                const [u, v] = toFloor(PORT[id][0], PORT[id][2]);
                return <i key={id} className={s.station} data-lit={i <= at || undefined} style={{ left: px(u), top: px(v) }} />;
              })}
            </div>
            {ORDER.map((id, k) => {
              const p = PLACE[id];
              const o = (k - deckAt + ORDER.length) % ORDER.length;
              const deckO = o === ORDER.length - 1 ? -1 : o;
              return (
                <div
                  key={id}
                  className={s.product}
                  data-id={id}
                  data-hung={p.at[2] <= WALL_Z + 20 || undefined}
                  data-focus={focus.includes(id) || undefined}
                  data-gone={gone[id] || undefined}
                  data-lod={wide ? lod[id] : deckO === 0 ? "near" : deckO === 1 ? "mid" : "far"}
                  data-o={deckO}
                  style={{ width: `${p.w}px`, height: `${p.h}px`, ["--place" as string]: placeTransform(p) } as CSSProperties}
                >
                  <div className={s.face}>{products[id]}</div>
                  <i className={s.edge} data-e="l" />
                  <i className={s.edge} data-e="r" />
                  <i className={s.edge} data-e="t" />
                  <i className={s.edge} data-e="b" />
                </div>
              );
            })}
            <div
              className={s.token}
              style={{ ["--at" as string]: `translate3d(${stop[0]}px, ${stop[1]}px, ${stop[2]}px)`, ["--face" as string]: `rotateY(${-c.ry}deg) rotateX(${-c.rx}deg)` }}
            >
              <span key={view} className={s.tokIn}>
                <span className={s.tokK}>{rec[0]}</span>
                <span className={s.tokV}>{rec[1]}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* The hand-off, on the deck: where the record is, and where it came from. */}
      <div className={s.track} aria-hidden="true" style={{ ["--at" as string]: deckAt } as CSSProperties}>
        <span className={s.trackLine} />
        {ORDER.map((id, i) => (
          <span key={id} className={s.trackStop} data-state={i < deckAt ? "past" : i === deckAt ? "now" : undefined}>
            {NAME[id]}
          </span>
        ))}
        <span className={s.trackDot} />
      </div>

      <div ref={copyRef} className={s.copy}>
        {copy}
        <div className={s.pillars} role="group" aria-label="Explore the system">
          {PILLARS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={s.pillar}
              aria-pressed={pillar === p.id}
              data-run={(pillar === p.id && playing) || undefined}
              onClick={() => go(p.view, p.cam)}
            >
              <span className={s.pName}>{p.name}.</span>
              <span className={s.pLine}>{p.line}</span>
              <span
                className={s.pBar}
                aria-hidden="true"
                style={{ ["--dur" as string]: `${STEPS.filter((x) => x.pillar === p.id).reduce((a, x) => a + x.dur, 0)}s` } as CSSProperties}
              />
            </button>
          ))}
        </div>
        <p className={s.caption} aria-live={auto ? "off" : "polite"}>
          {CAPTION[view]}
        </p>
      </div>
      <p className={s.fine}>Saltmarsh is a fictional hotel group. Products and data are illustrative.</p>
      <div className="sr-only">
        <p>An illustration of one business system built from five products for a fictional hotel group:</p>
        <ol>
          <li>A search result for a private dining room by the sea.</li>
          <li>The hotel’s own page for its private dining room, the Long Room.</li>
          <li>The hotel’s guest app, where the guest sends an enquiry for forty people.</li>
          <li>An events desk, where the enquiry arrives as a booking with its date and party size.</li>
          <li>An operations screen, where three agents read the enquiry, check availability and draft a proposal, and a person approves it before it reaches the guest.</li>
        </ol>
      </div>
    </section>
  );
}
