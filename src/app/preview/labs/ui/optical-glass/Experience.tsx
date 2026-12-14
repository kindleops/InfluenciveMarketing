"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import { glassSupport, resolveTier, type Support } from "@/labs/ui/optical-glass/glass-optics";
import { DuskImage, type DuskTone } from "./DuskImage";
import s from "./experience.module.css";

/* Experience mode: optical glass as a material, in three studies.
   Editorial: a caption column and a dome lens over a dusk skyline, the
   camera drifting so the bevels bend moving light. Interface: an app's bars
   and sheet over a feed that scrolls beneath them. Object: a glass loupe
   resting on a contact sheet. All imagery is drawn in SVG (./DuskImage) and
   captioned as drawn. Sizes to its container; `still` (or the visitor's
   reduced-motion setting) holds every scene on a designed frame. */

type Study = "editorial" | "interface" | "object";
const STUDIES: { v: Study; label: string }[] = [
  { v: "editorial", label: "Editorial" },
  { v: "interface", label: "Interface" },
  { v: "object", label: "Object" },
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function tierNote(sup: Support | null): string {
  if (!sup) return "Checking what this browser can draw";
  const tier = resolveTier("auto", sup);
  if (tier === "refract") return "Refract tier: the backdrop bends through the bevel, in Blink";
  if (tier === "frost") return `Frost tier in ${sup.engine}: blur, rim and lit bevel. Bending the backdrop needs a Blink browser`;
  return sup.forcedSolid ? `Solid tier: ${sup.forcedSolid} is on` : "Solid tier: this browser has no backdrop filter";
}

/** A glass object you can drag, or move with the arrow keys; it drifts on a slow path until taken. */
function Loose({
  label,
  start,
  size,
  calm,
  path = [0.12, 0.08],
  period = 26,
  children,
  className,
  shadow = true,
}: {
  label: string;
  start: [number, number];
  size: number;
  calm: boolean;
  path?: [number, number];
  period?: number;
  children: ReactNode;
  className?: string;
  shadow?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const at = useRef({ x: start[0], y: start[1] });
  const [taken, setTaken] = useState(false);
  const [said, setSaid] = useState("");
  const grab = useRef<{ dx: number; dy: number } | null>(null);

  const put = useCallback((x: number, y: number) => {
    at.current = { x: clamp(x, 0, 1), y: clamp(y, 0, 1) };
    box.current?.style.setProperty("--x", at.current.x.toFixed(4));
    box.current?.style.setProperty("--y", at.current.y.toFixed(4));
  }, []);

  useEffect(() => {
    put(start[0], start[1]);
  }, [put, start]);

  // Idle drift: a slow figure of eight around where it rests, at about 30 fps, only while on screen.
  useEffect(() => {
    if (calm || taken) return;
    const el = box.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(el);
    const t0 = performance.now();
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!onScreen || document.hidden || now - last < 32) return;
      last = now;
      const t = ((now - t0) / 1000 / period) * Math.PI * 2;
      put(start[0] + path[0] * Math.sin(t), start[1] + path[1] * Math.sin(t * 2) * 0.5);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [calm, taken, put, start, path, period]);

  const place = (e: PointerEvent<HTMLButtonElement>) => {
    const parent = box.current?.parentElement?.getBoundingClientRect();
    if (!parent || !grab.current) return;
    put((e.clientX - grab.current.dx - parent.left - size / 2) / Math.max(1, parent.width - size), (e.clientY - grab.current.dy - parent.top - size / 2) / Math.max(1, parent.height - size));
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    grab.current = { dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) };
    e.currentTarget.setPointerCapture(e.pointerId);
    setTaken(true);
  };
  const keys = (e: KeyboardEvent<HTMLButtonElement>) => {
    const k = e.shiftKey ? 0.08 : 0.02;
    const d = ({ ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setTaken(true);
    put(at.current.x + d[0], at.current.y + d[1]);
    setSaid(`${Math.round(at.current.x * 100)} across, ${Math.round(at.current.y * 100)} down, of 100`);
  };

  return (
    <div ref={box} className={[s.loose, className].filter(Boolean).join(" ")} style={{ "--size": `${size}px` } as CSSProperties} data-taken={taken ? "" : undefined}>
      {shadow ? <span className={s.cast} aria-hidden="true" /> : null}
      {children}
      <button
        type="button"
        className={s.handle}
        aria-label={`${label}. Drag it, or use the arrow keys; Shift moves further.`}
        onPointerDown={down}
        onPointerMove={(e) => grab.current && place(e)}
        onPointerUp={() => (grab.current = null)}
        onPointerCancel={() => (grab.current = null)}
        onKeyDown={keys}
      />
      <span className={s.sr} role="status">
        {said}
      </span>
    </div>
  );
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function Editorial({ calm }: { calm: boolean }) {
  const [ref, w] = useSize<HTMLDivElement>();
  const narrow = w > 0 && w < 720;
  const lens = narrow ? 132 : Math.round(clamp(w * 0.15, 150, 230));
  return (
    <div ref={ref} className={s.editorial}>
      <div className={s.pan} aria-hidden="true">
        <DuskImage tone="dusk" seed={4} className={s.photo} />
      </div>
      <p className={s.folio} aria-hidden="true">
        <span>Example editorial</span>
        <span>Drawn in SVG, not photographed</span>
      </p>
      <OpticalGlass
        as="article"
        aria-label="Example editorial caption"
        className={s.story}
        tint="#0d1222"
        opacity={0.3}
        sheen={0.75}
        dispersion={0.4}
        bezel={narrow ? 14 : 22}
        thickness={narrow ? 20 : 30}
        refraction={1.52}
        radius={narrow ? 14 : 4}
        blur={1.2}
        saturation={1.35}
        forceReducedMotion={calm}
      >
        <p className={s.kicker}>Architecture · fictional city · example data</p>
        <p className={s.headline}>The towers keep their lights on after six</p>
        <p className={s.stand}>
          At dusk the glass stops reflecting the sky and starts showing the rooms behind it. Move the lens across the lit floors: the edge of the glass gathers
          them, and the furthest windows split into a thin spectrum.
        </p>
        <p className={s.byline}>
          <span>Glass study 01</span>
          <span>Crown glass, n 1.52</span>
        </p>
      </OpticalGlass>
      {w ? (
        <Loose label="Dome lens over the skyline" start={narrow ? [0.6, 0.14] : [0.34, 0.3]} size={lens} calm={calm} path={narrow ? [0.22, 0.12] : [0.16, 0.22]} shadow={false}>
          <OpticalGlass
            className={s.dome}
            radius={999}
            bezel={lens / 2 - 1}
            thickness={lens * 0.36}
            refraction={1.52}
            dispersion={0.55}
            blur={0}
            sheen={0.9}
            tint="#ffffff"
            opacity={0.02}
            forceReducedMotion={calm}
          />
        </Loose>
      ) : null}
    </div>
  );
}

const FEED: { tone: DuskTone; seed: number; title: string; meta: string; tall?: boolean }[] = [
  { tone: "dusk", seed: 11, title: "West towers, 18:42", meta: "Frame 01", tall: true },
  { tone: "blue", seed: 3, title: "Blue hour from the bridge", meta: "Frame 02" },
  { tone: "night", seed: 21, title: "Night, the office floors", meta: "Frame 03" },
  { tone: "dusk", seed: 7, title: "Low sun across the water", meta: "Frame 04" },
  { tone: "blue", seed: 15, title: "Harbour, first lights", meta: "Frame 05" },
  { tone: "night", seed: 9, title: "Late, one floor lit", meta: "Frame 06" },
  { tone: "dusk", seed: 27, title: "Roofline, 19:05", meta: "Frame 07" },
];

function Interface({ calm, paused }: { calm: boolean; paused: boolean }) {
  const feed = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<"all" | DuskTone>("all");
  const [layout, setLayout] = useState<"grid" | "stack">("grid");
  const hold = useRef(0);
  const running = !calm && !paused;

  // The feed scrolls itself beneath the glass, slowly, and loops; any touch, wheel or key gives the visitor control for a few seconds.
  useEffect(() => {
    const el = feed.current;
    if (!el || !running) return;
    let raf = 0;
    let last = 0;
    let carry = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (document.hidden || now < hold.current) return;
      carry += dt * 26;
      const px = Math.floor(carry);
      if (!px) return;
      carry -= px;
      const half = el.scrollHeight / 2;
      el.scrollTop = el.scrollTop + px >= half ? el.scrollTop + px - half : el.scrollTop + px;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, filter, layout]);
  const takeOver = () => {
    hold.current = performance.now() + 5000;
  };

  const items = FEED.filter((f) => filter === "all" || f.tone === filter);
  const cards = (copy: number) =>
    items.map((f) => (
      <figure key={`${copy}-${f.seed}`} className={s.card} data-tall={f.tall && layout === "grid" ? "" : undefined} aria-hidden={copy ? true : undefined}>
        <DuskImage tone={f.tone} seed={f.seed} lite className={s.cardImg} />
        <figcaption>
          <span>{f.title}</span>
          <span className={s.cardMeta}>{f.meta}</span>
        </figcaption>
      </figure>
    ));

  return (
    <div className={s.app}>
      <div
        ref={feed}
        className={s.feed}
        data-layout={layout}
        tabIndex={0}
        role="region"
        aria-label="Example gallery feed, drawn frames. It scrolls beneath the glass bars; scroll it yourself at any time."
        onWheel={takeOver}
        onPointerDown={takeOver}
        onTouchStart={takeOver}
        onKeyDown={takeOver}
      >
        <div className={s.feedInner}>
          <p className={s.feedHead} aria-hidden="true">
            Frames
          </p>
          <div className={s.grid}>{cards(0)}</div>
          <p className={s.feedHead} aria-hidden="true">
            Frames
          </p>
          <div className={s.grid}>{cards(1)}</div>
        </div>
      </div>

      <OpticalGlass as="header" className={s.bar} tint="#0d0f14" opacity={0.3} sheen={0.6} dispersion={0.3} bezel={14} thickness={20} radius={18} blur={3} saturation={1.6} forceReducedMotion={calm}>
        <span className={s.barName}>Frames</span>
        <span className={s.barTabs} role="group" aria-label="Show">
          {(["all", "dusk", "blue", "night"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)}>
              {t === "all" ? "All" : t === "blue" ? "Blue hour" : t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </span>
        <span className={s.barNote}>Example interface</span>
      </OpticalGlass>

      <OpticalGlass as="aside" aria-label="Frame details, example data" className={s.side} tint="#0e1016" opacity={0.3} sheen={0.6} dispersion={0.3} bezel={16} thickness={22} radius={16} blur={4} forceReducedMotion={calm}>
        <p className={s.sideKicker}>Selected · example data</p>
        <p className={s.sideTitle}>West towers, 18:42</p>
        <span className={s.swatches} aria-hidden="true">
          {["#0d1531", "#28366b", "#b4614f", "#f3b168", "#ffcf86"].map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
        <dl className={s.sideSpec}>
          <dt>Glass over</dt>
          <dd>a live feed</dd>
          <dt>Tint</dt>
          <dd>smoke, floor held</dd>
          <dt>Bezel</dt>
          <dd>16 px convex</dd>
        </dl>
      </OpticalGlass>

      <OpticalGlass className={s.dock} tint="#f3f1ec" opacity={0.5} sheen={0.7} dispersion={0.35} bezel={14} thickness={22} radius={999} blur={4} forceReducedMotion={calm}>
        <span role="group" aria-label="Layout" className={s.dockGroup}>
          <button type="button" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")}>
            Grid
          </button>
          <button type="button" aria-pressed={layout === "stack"} onClick={() => setLayout("stack")}>
            Stack
          </button>
        </span>
      </OpticalGlass>
    </div>
  );
}

const STRIPS = [
  [5, 6, 7, 8, 9, 10],
  [11, 12, 13, 14, 15, 16],
  [17, 18, 19, 20, 21, 22],
  [23, 24, 25, 26, 27, 28],
];
const TONE_OF = (n: number): DuskTone => (["dusk", "blue", "night"] as const)[n % 3];

function ObjectStudy({ calm }: { calm: boolean }) {
  const [ref, w] = useSize<HTMLDivElement>();
  const narrow = w > 0 && w < 720;
  const lens = narrow ? 168 : Math.round(clamp(w * 0.2, 200, 300));
  return (
    <div ref={ref} className={s.table}>
      <div className={s.sheet} aria-hidden="true">
        {STRIPS.map((strip, k) => (
          <div key={k} className={s.strip}>
            {strip.map((n) => (
              <span key={n} className={s.frame}>
                <DuskImage tone={TONE_OF(n)} seed={n * 3} lite className={s.frameImg} />
                <b>{n}</b>
              </span>
            ))}
          </div>
        ))}
        <svg className={s.pencil} viewBox="0 0 600 400" preserveAspectRatio="none" focusable="false">
          <path d="M228 118c28-30 104-30 118 4 12 30-16 58-62 60-46 2-78-18-72-44 3-10 10-16 22-22" />
          <path d="M470 236l46 40M516 236l-46 40" />
        </svg>
      </div>
      <p className={s.tableNote} aria-hidden="true">
        <span>Contact sheet, 24 frames, drawn in SVG</span>
        <span>Glass dome paperweight, n 1.52</span>
      </p>
      {w ? (
        <Loose label="Glass dome on the contact sheet" start={narrow ? [0.4, 0.3] : [0.36, 0.26]} size={lens} calm={calm} path={[0.18, 0.22]} period={30} className={s.loupe}>
          <OpticalGlass
            className={s.dome}
            radius={999}
            bezel={lens / 2 - 1}
            thickness={lens * 0.42}
            refraction={1.52}
            dispersion={0.5}
            blur={0}
            sheen={1}
            tint="#ffffff"
            opacity={0.02}
            lightAngle={-40}
            forceReducedMotion={calm}
          />
        </Loose>
      ) : null}
    </div>
  );
}

export function Experience({ still = false }: { still?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [study, setStudy] = useState<Study>("editorial");
  const [paused, setPaused] = useState(false);
  const [sup, setSup] = useState<Support | null>(null);
  const calm = still || reduced || paused;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a browser capability, known only on the client
    setSup(glassSupport());
  }, []);

  return (
    <div className={s.root} data-study={study} data-calm={calm ? "" : undefined}>
      <div className={s.scene} key={study}>
        {study === "editorial" ? <Editorial calm={calm} /> : study === "interface" ? <Interface calm={calm} paused={paused} /> : <ObjectStudy calm={calm} />}
      </div>

      <div className={s.controls}>
        <OpticalGlass className={s.switcher} tint="#0c0d10" opacity={0.4} sheen={0.6} dispersion={0.2} bezel={10} thickness={14} radius={999} blur={6} forceReducedMotion={calm}>
          <span role="group" aria-label="Glass study" className={s.switch}>
            {STUDIES.map((t) => (
              <button key={t.v} type="button" aria-pressed={study === t.v} onClick={() => setStudy(t.v)}>
                {t.label}
              </button>
            ))}
          </span>
          {!still && !reduced ? (
            <button type="button" className={s.pause} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? "Play" : "Pause"}
            </button>
          ) : null}
        </OpticalGlass>
        <p className={s.tier}>{tierNote(sup)}</p>
      </div>
    </div>
  );
}
