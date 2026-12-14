"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import s from "./experience.module.css";

/* Experience mode: a design-space poster. The line names the two axes it
   moves along, and you move it: drag anywhere on the poster (or use the two
   sliders) and every letter re-sets to the new width and weight, a few
   milliseconds behind its neighbour, so each change runs through the line
   like a wave. Left alone, the poster walks the design space by itself,
   one setting every few seconds. A specimen line below swells on its own
   (the component's wave trigger). `still`, or the visitor's reduced-motion
   setting, holds the final setting and stops every walk. */

// The same sentence, broken for a wide poster and for a phone. The middle clause is set in the accent.
const WIDE = [
  { t: "Narrow to wide,", accent: false },
  { t: "light to heavy,", accent: true },
  { t: "letter by letter.", accent: false },
];
const TALL = [
  { t: "Narrow", accent: false },
  { t: "to wide,", accent: false },
  { t: "light to", accent: true },
  { t: "heavy,", accent: true },
  { t: "letter by", accent: false },
  { t: "letter.", accent: false },
];
const WALK: [number, number][] = [
  [112, 760],
  [62, 860],
  [125, 300],
  [80, 160],
  [100, 900],
  [70, 420],
];
const W = [62, 125] as const;
const G = [100, 900] as const;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Font size at which the widest line, at the widest and heaviest setting, still fits. */
function useFit(box: RefObject<HTMLHeadingElement | null>, probe: RefObject<HTMLSpanElement | null>) {
  const [fit, setFit] = useState({ size: 96, lines: WIDE });
  useEffect(() => {
    const el = box.current;
    const p = probe.current;
    if (!el || !p) return;
    const fit = () => {
      const lines = el.clientWidth < 560 ? TALL : WIDE;
      const widths = lines.map((l) => {
        p.textContent = l.t;
        return p.getBoundingClientRect().width;
      });
      const widest = Math.max(...widths, 1);
      const byWidth = ((el.clientWidth * 0.97) / widest) * 100;
      const byHeight = el.clientHeight / (lines.length * 0.98);
      setFit({ size: Math.max(28, Math.floor(Math.min(byWidth, byHeight, 240))), lines });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [box, probe]);
  return fit;
}

export function Experience({ still = false }: { still?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const calm = still || reduced;
  const [at, setAt] = useState<[number, number]>([112, 760]);
  const [driving, setDriving] = useState(false);
  const [walking, setWalking] = useState(true);
  const [replay, setReplay] = useState(0);
  const box = useRef<HTMLHeadingElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const { size, lines } = useFit(box, probe);
  const wId = useId();
  const gId = useId();
  const dragging = useRef(false);
  const last = useRef(0);

  // Play the entry once, on arrival.
  useEffect(() => {
    if (calm) return;
    const t = window.setTimeout(() => setReplay(1), 300);
    return () => window.clearTimeout(t);
  }, [calm]);

  // Walk the design space while nobody is driving.
  useEffect(() => {
    if (calm || !walking) return;
    let k = 0;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      k = (k + 1) % WALK.length;
      setAt(WALK[k]);
    }, 3600);
    return () => window.clearInterval(t);
  }, [calm, walking]);

  const take = () => {
    setWalking(false);
  };

  const fromPoint = useCallback((e: PointerEvent<HTMLElement>, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1);
    const y = clamp((e.clientY - r.top) / r.height, 0, 1);
    setAt([Math.round(W[0] + x * (W[1] - W[0])), Math.round((G[1] - y * (G[1] - G[0])) / 10) * 10]);
  }, []);

  const down = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    take();
    dragging.current = true;
    setDriving(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    fromPoint(e, e.currentTarget);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (!dragging.current) return;
    const now = performance.now();
    if (now - last.current < 70) return;
    last.current = now;
    fromPoint(e, e.currentTarget);
  };
  const up = () => {
    dragging.current = false;
    setDriving(false);
  };

  const [w, g] = at;
  // Driving: quick and close together, so the line keeps up with the hand. Walking: slow, a wave through the line.
  const motion = driving ? { stagger: 6, duration: 360 } : { stagger: 34, duration: 1100 };
  const dot = { "--px": (w - W[0]) / (W[1] - W[0]), "--py": 1 - (g - G[0]) / (G[1] - G[0]) } as CSSProperties;

  return (
    <div className={s.root} data-calm={calm ? "" : undefined}>
      <header className={s.strip}>
        <span>Design space study</span>
        <span className={s.stripMid}>Archivo variable · width 62 to 125 · weight 100 to 900</span>
        <span>Set live in this browser</span>
      </header>

      <div className={s.poster} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-driving={driving ? "" : undefined}>
        <h2 ref={box} className={s.lines} style={{ fontSize: `${size}px` } as CSSProperties}>
          <span ref={probe} className={s.probe} aria-hidden="true" />
          {lines.map((l) => (
            <WidthAxisHeadline
              key={l.t}
              as="span"
              text={l.t}
              className={l.accent ? `${s.line} ${s.accent}` : s.line}
              from={{ width: 62, weight: 120 }}
              to={{ width: w, weight: g }}
              stagger={motion.stagger}
              duration={motion.duration}
              replayKey={replay}
              trigger="none"
              forceReducedMotion={calm}
            />
          ))}
        </h2>
        <p className={s.hint} aria-hidden="true">
          {calm ? "The final setting, held still" : walking ? "Walking the design space. Drag anywhere to take it" : "Drag anywhere: across for width, up for weight"}
        </p>
      </div>

      <aside className={s.instrument} aria-label="Axis settings">
        <div className={s.pad} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={dot}>
          <span className={s.padDot} />
          <span className={s.padAxisX}>width</span>
          <span className={s.padAxisY}>weight</span>
        </div>
        <div className={s.readout}>
          <label htmlFor={wId}>
            Width <b>{w}</b>
          </label>
          <input
            id={wId}
            type="range"
            min={W[0]}
            max={W[1]}
            value={w}
            onChange={(e) => {
              take();
              setAt([Number(e.target.value), g]);
            }}
          />
          <label htmlFor={gId}>
            Weight <b>{g}</b>
          </label>
          <input
            id={gId}
            type="range"
            min={G[0]}
            max={G[1]}
            step={10}
            value={g}
            onChange={(e) => {
              take();
              setAt([w, Number(e.target.value)]);
            }}
          />
          {!calm ? (
            <button type="button" className={s.walk} aria-pressed={walking} onClick={() => setWalking((v) => !v)}>
              {walking ? "Stop the walk" : "Walk the design space"}
            </button>
          ) : null}
        </div>
      </aside>

      <footer className={s.specimen} aria-hidden="true">
        <WidthAxisHeadline
          as="p"
          text="Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm 0123456789"
          className={s.wave}
          from={{ width: 74, weight: 220 }}
          to={{ width: 106, weight: 640 }}
          trigger={calm || !walking ? "none" : "wave"}
          waveRepeat="infinite"
          stagger={22}
          wavePeriod={3400}
          waveDepth={0.6}
          forceReducedMotion={calm}
        />
      </footer>
    </div>
  );
}
