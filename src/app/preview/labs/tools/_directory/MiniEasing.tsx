"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   T3 in miniature: drag (or arrow-key) the two handles of a cubic-bezier();
   the dot runs the curve with the Web Animations API, and a strobe row of
   thirteen marks shows where it is at equal steps of time, which is also the
   designed still state under reduced motion. Maths from
   src/labs/tools/easing-editor. */

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { bezierAt, sampleBezier, toBezierCss, type Bezier } from "@/labs/tools/easing-editor/easing";
import { easeLink } from "@/labs/tools/easing-editor/handoff";
import { CopyValue } from "./CopyValue";
import d from "./directory.module.css";

const W = 240;
const PAD = 28;
const PW = W - PAD * 2;
const LO = -0.3;
const HI = 1.3;
const H = PAD * 2 + PW * (HI - LO) * 0.62;
const X = (x: number) => PAD + x * PW;
const Y = (y: number) => PAD + (HI - y) * PW * 0.62;
const r2 = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const DUR = 900;

export function MiniEasing() {
  const [bz, setBz] = useState<Bezier>([0.16, 1, 0.3, 1]);
  const reduced = usePrefersReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<1 | 2 | null>(null);
  const id = useId();
  const css = toBezierCss(bz);

  const play = useCallback(() => {
    const dot = dotRef.current;
    if (!dot || reduced || typeof dot.animate !== "function") return;
    dot.getAnimations().forEach((a) => a.cancel());
    dot.animate([{ left: "0px" }, { left: "calc(100% - 12px)" }], { duration: DUR, easing: css, fill: "forwards" });
  }, [css, reduced]);

  // Plays once when the curve settles after an edit (never on a loop).
  const settled = useRef(css);
  useEffect(() => {
    if (drag.current || settled.current === css) return;
    const t = window.setTimeout(() => {
      settled.current = css;
      play();
    }, 260);
    return () => window.clearTimeout(t);
  }, [css, play]);

  const setHandle = (i: 1 | 2, x: number, y: number) => {
    const nx = r2(clamp(x, 0, 1));
    const ny = r2(clamp(y, LO, HI));
    setBz((b) => (i === 1 ? [nx, ny, b[2], b[3]] : [b[0], b[1], nx, ny]));
  };
  const toUnit = (e: PointerEvent) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * W;
    const sy = ((e.clientY - r.top) / r.height) * H;
    return { x: (sx - PAD) / PW, y: HI - (sy - PAD) / (PW * 0.62) };
  };
  const down = (i: 1 | 2) => (e: PointerEvent<SVGElement>) => {
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = i;
    svgRef.current?.querySelector<SVGElement>(`[data-handle="${i}"]`)?.focus();
  };
  const move = (e: PointerEvent<SVGElement>) => {
    if (!drag.current) return;
    const p = toUnit(e);
    setHandle(drag.current, p.x, p.y);
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    play();
    settled.current = css;
  };
  const keys = (i: 1 | 2) => (e: KeyboardEvent<SVGElement>) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    let [x, y] = i === 1 ? [bz[0], bz[1]] : [bz[2], bz[3]];
    if (e.key === "ArrowLeft") x -= step;
    else if (e.key === "ArrowRight") x += step;
    else if (e.key === "ArrowUp") y += step;
    else if (e.key === "ArrowDown") y -= step;
    else return;
    e.preventDefault();
    setHandle(i, x, y);
  };

  const path = sampleBezier(bz, 80)
    .map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`)
    .join(" ");
  const strobe = Array.from({ length: 13 }, (_, i) => bezierAt(bz, i / 12));
  const link = easeLink(css);
  const editorHref = `/preview/labs/tools/easing-editor?x1=${bz[0]}&y1=${bz[1]}&x2=${bz[2]}&y2=${bz[3]}&name=custom`;

  return (
    <div className={d.mini}>
      <div className={d.easeGrid}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={d.easeGraph} role="group" aria-label="Cubic Bézier curve with two handles" aria-describedby={`${id}-keys`}>
          {[0, 1].map((g) => (
            <line key={g} x1={X(0)} x2={X(1)} y1={Y(g)} y2={Y(g)} className={d.gridMain} />
          ))}
          {[0, 0.5, 1].map((g) => (
            <line key={`v${g}`} x1={X(g)} x2={X(g)} y1={Y(HI)} y2={Y(LO)} className={d.gridLine} />
          ))}
          <text x={X(0) - 6} y={Y(0) + 4} className={d.axis} textAnchor="end">
            0
          </text>
          <text x={X(0) - 6} y={Y(1) + 4} className={d.axis} textAnchor="end">
            1
          </text>
          <text x={X(1)} y={Y(LO) - 6} className={d.axis} textAnchor="end">
            time
          </text>
          <line x1={X(0)} y1={Y(0)} x2={X(bz[0])} y2={Y(bz[1])} className={d.arm} />
          <line x1={X(1)} y1={Y(1)} x2={X(bz[2])} y2={Y(bz[3])} className={d.arm} />
          <path d={path} className={d.curve} />
          {([1, 2] as const).map((i) => {
            const hx = i === 1 ? bz[0] : bz[2];
            const hy = i === 1 ? bz[1] : bz[3];
            return (
              <g key={i}>
                <circle cx={X(hx)} cy={Y(hy)} r="20" className={d.hit} onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true" />
                <circle
                  data-handle={i}
                  cx={X(hx)}
                  cy={Y(hy)}
                  r="7"
                  className={d.handle}
                  tabIndex={0}
                  role="slider"
                  aria-roledescription="2D handle"
                  aria-label={`Handle ${i}`}
                  aria-valuemin={0}
                  aria-valuemax={1}
                  aria-valuenow={hx}
                  aria-valuetext={`time ${hx}, progress ${hy}`}
                  onKeyDown={keys(i)}
                  onPointerDown={down(i)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                />
                <circle cx={X(hx)} cy={Y(hy)} r="12" className={d.handleRing} aria-hidden="true" />
              </g>
            );
          })}
        </svg>
        <div className={d.easeSide}>
          <div className={d.track} aria-hidden="true">
            <span className={d.trackLine} />
            {strobe.map((p, i) => (
              <span key={i} className={d.tick} style={{ left: `calc((100% - 12px) * ${clamp(p, -0.1, 1.1).toFixed(4)} + 6px)` }} />
            ))}
            <span ref={dotRef} className={d.dot} />
          </div>
          <p className={d.trackNote}>
            {reduced
              ? "Your system asks for reduced motion, so the dot stays put. The marks show where it would be at each twelfth of the time."
              : "The marks show where the dot is at each twelfth of the time: bunched marks are slow, spread marks are fast."}
          </p>
          {reduced ? null : (
            <button type="button" className={d.btnQuiet} onClick={play}>
              Play the curve
            </button>
          )}
          <CopyValue value={css} label="the CSS easing" />
        </div>
      </div>
      <p id={`${id}-keys`} className={d.sr}>
        Focus a handle and use the arrow keys: left and right move it in time, up and down in progress. Hold Shift for steps of 0.1.
      </p>
      <div className={d.miniActions}>
        <a className={d.btn} href={editorHref}>
          Open the editor with this curve
        </a>
        <a className={d.btnQuiet} href={link.href}>
          Use in the width-axis headline
        </a>
      </div>
    </div>
  );
}
