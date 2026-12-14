"use client";
/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * "From the drawing to the street": the south elevation of Four Yards, first
 * as issued (the line drawing), then given its materials, its light and its
 * place, as the section scrolls past. The render is computed from the same
 * building model as the drawing: every face comes from a solid, every
 * shadow from a reveal or an overhang, so it can never disagree with the
 * drawing under it. Nothing plays by itself; the page scrolls normally and
 * the steps follow it. Under reduced motion (and before script runs on a
 * reduced-motion device) the finished render is shown with the drawing over
 * it and all four steps listed. Example project: unbuilt. */

import { useEffect, useMemo, useRef, useState } from "react";
import { DrawingMarks } from "../drawing/svg";
import { BUILDINGS } from "../drawing/examples";
import { footprint, height } from "../drawing/measure";
import { S, elevation } from "../drawing/views";
import h from "../home.module.css";
import site from "../site.module.css";

const STEPS = [
  { title: "Drawn", text: "The south elevation as issued: every course of brick and every opening, projected from the one model." },
  { title: "Made of something", text: "Stock brick for the walls and the gables, painted timber doors, glass set back in deep reveals." },
  { title: "In light", text: "Low winter sun from the south-west. The reveals throw their shadow onto the glass: the depth the drawing promised." },
  { title: "On the street", text: "The terrace at dusk among its trees, lit from inside. An example project: it has not been built." },
];

const f = (v: number) => (Math.round(v * 100) / 100).toString();
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Built({ building = "four-yards" }: { building?: string }) {
  const b = BUILDINGS[building];
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (reduce.matches) {
        for (const k of ["--b1", "--b2", "--b3"]) el.style.removeProperty(k);
        return;
      }
      const stage = el.querySelector<HTMLElement>("[data-stage]");
      if (!stage) return;
      const r = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const p = clamp((top - r.top) / Math.max(1, r.height - stage.offsetHeight));
      const x = p * 4;
      el.style.setProperty("--b1", clamp(x - 0.7).toFixed(3));
      el.style.setProperty("--b2", clamp(x - 1.7).toFixed(3));
      el.style.setProperty("--b3", clamp(x - 2.7).toFixed(3));
      setStep(Math.min(3, Math.floor(x)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, []);

  const r = useMemo(() => {
    const view = elevation(b, { annotate: false });
    const [bx, by, bw, bh] = view.box;
    const fp = footprint(b);
    const H = height(b);
    const X = (x: number) => x * S;
    const Z = (z: number) => -z * S;
    const solids = b.solids.filter((e) => e.layer > 0 && e.z[1] > 0.01 && e.kind !== "fit" && e.kind !== "stair").sort((m, n) => n.y[0] - m.y[0] || m.z[0] - n.z[0]);
    const faces: { d: string; kind: string; mat?: string }[] = [];
    const glass: { x0: number; x1: number; z0: number; z1: number }[] = [];
    const eaves: string[] = [];
    for (const e of solids) {
      if (e.kind === "roof" && e.roof?.axis === "y") {
        const ax = e.x[0] + (e.x[1] - e.x[0]) * e.roof.apex;
        faces.push({ d: `M${f(X(e.x[0]))} ${f(Z(e.z[0]))}L${f(X(ax))} ${f(Z(e.z[1]))}L${f(X(e.x[1]))} ${f(Z(e.z[0]))}Z`, kind: "gable", mat: e.mat });
        // the verge oversails the wall: a band of shadow under it
        eaves.push(`M${f(X(e.x[0]))} ${f(Z(e.z[0]))}h${f(X(e.x[1] - e.x[0]))}v${f(0.32 * S)}h${f(-X(e.x[1] - e.x[0]))}Z`);
        continue;
      }
      const d = `M${f(X(e.x[0]))} ${f(Z(e.z[1]))}H${f(X(e.x[1]))}V${f(Z(e.z[0]))}H${f(X(e.x[0]))}Z`;
      faces.push({ d, kind: e.kind, mat: e.mat });
      if (e.kind === "glass" && e.y[0] < fp.y[0] + 0.5) glass.push({ x0: e.x[0], x1: e.x[1], z0: e.z[0], z1: e.z[1] });
    }
    // reveals: the glass sits 150 mm back, so the head and the left jamb shade it
    const reveal = glass.map((g) => `M${f(X(g.x0))} ${f(Z(g.z1))}H${f(X(g.x1))}v${f(0.16 * S)}H${f(X(g.x0) + 0.15 * S)}V${f(Z(g.z0))}H${f(X(g.x0))}Z`).join("");
    const lit = glass.map((g) => `M${f(X(g.x0) + 0.15 * S)} ${f(Z(g.z1) + 0.16 * S)}H${f(X(g.x1))}V${f(Z(g.z0))}H${f(X(g.x0) + 0.15 * S)}Z`).join("");
    const yard = b.solids
      .filter((e) => e.layer === 0 && e.kind === "wall" && e.y[0] < fp.y[0] - 1 && e.x[1] - e.x[0] > 0.5)
      .map((e) => `M${f(X(e.x[0]))} ${f(Z(e.z[1]))}H${f(X(e.x[1]))}V${f(Z(e.z[0]))}H${f(X(e.x[0]))}Z`)
      .join("");
    const facesD = faces.filter((fc) => fc.kind !== "glass").map((fc) => fc.d).join("");
    const pad = { x: 24, top: 44, bottom: 40 };
    const box = [bx - pad.x, by - pad.top, bw + pad.x * 2, bh + pad.top + pad.bottom];
    const trees = b.trees.filter((t) => t.y < fp.y[0] + 2);
    return { view, box, faces, facesD, yard, reveal, lit, eaves: eaves.join(""), trees, X, Z, H, bx, bw, by, bh, fp };
  }, [b]);

  const [vx, vy, vw, vh] = r.box;
  const ground = 0;
  const brick = "color-mix(in srgb, var(--fw-concrete) 30%, #9b5536)";
  const fill = (kind: string, mat?: string) => {
    if (kind === "glass") return "url(#fw-built-glass)";
    if (kind === "door") return "color-mix(in srgb, var(--fw-ink) 78%, #3b5a52)";
    if (kind === "slab") return "color-mix(in srgb, var(--fw-concrete) 80%, #ffffff)";
    if (mat === "brick" || kind === "gable") return brick;
    return "color-mix(in srgb, var(--fw-concrete) 70%, #ffffff)";
  };

  return (
    <section ref={ref} className={h.built} aria-labelledby="fw-built-title">
      <div className={h.builtStage} data-stage>
        <div className={`${site.wrap} ${h.builtInner}`}>
          <div className={h.builtHead}>
            <p className={site.label}>Four Yards · south elevation · example project</p>
            <h2 id="fw-built-title" className={site.h2}>
              From the drawing to the street
            </h2>
          </div>
          <figure className={h.builtFigure}>
            <svg viewBox={`${f(vx)} ${f(vy)} ${f(vw)} ${f(vh)}`} className={h.builtSvg} role="img" aria-label="The south elevation of Four Yards, four gabled brick houses: the line drawing, then the same elevation rendered with brick, timber and glass, its shadows and its street. Example project.">
              <defs>
                <linearGradient id="fw-built-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="color-mix(in srgb, var(--fw-ink) 70%, #33466a)" />
                  <stop offset="0.75" stopColor="color-mix(in srgb, #d79d78 55%, var(--fw-paper))" />
                </linearGradient>
                <linearGradient id="fw-built-glass" x1="0" y1="0" x2="0.3" y2="1">
                  <stop offset="0" stopColor="color-mix(in srgb, var(--fw-ink) 55%, #7d95ab)" />
                  <stop offset="0.5" stopColor="color-mix(in srgb, var(--fw-ink) 82%, #3f5368)" />
                  <stop offset="1" stopColor="var(--fw-ink)" />
                </linearGradient>
                <linearGradient id="fw-built-sun" x1="0" y1="0" x2="1" y2="0.4">
                  <stop offset="0" stopColor="#ffd9a6" stopOpacity="0.34" />
                  <stop offset="0.6" stopColor="#ffd9a6" stopOpacity="0" />
                  <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
                </linearGradient>
                <pattern id="fw-built-bond" patternUnits="userSpaceOnUse" width="4.5" height="2">
                  <path d="M0 0.05H4.5M0 1.05H4.5M0 0V1M2.25 1V2" stroke="#f3e6d6" strokeOpacity="0.4" strokeWidth="0.14" />
                </pattern>
                <filter id="fw-built-soft" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.4" />
                </filter>
              </defs>

              {/* 4 · the street: sky, neighbours, pavement */}
              <g className={h.builtPlace}>
                <rect x={vx} y={vy} width={vw} height={-vy + ground} fill="url(#fw-built-sky)" />
                <path d={`M${vx} ${ground}V${r.Z(6.2)}L${r.X(r.fp.x[0] - 5)} ${r.Z(8.6)}L${r.X(r.fp.x[0] - 1.2)} ${r.Z(6.2)}V${ground}Z M${r.X(r.fp.x[1] + 1.2)} ${ground}V${r.Z(7.4)}L${r.X(r.fp.x[1] + 4)} ${r.Z(9.4)}L${vx + vw} ${r.Z(7.6)}V${ground}Z`} fill="color-mix(in srgb, var(--fw-ink) 78%, #2a3346)" />
                {[r.X(r.fp.x[0] - 4.2), r.X(r.fp.x[0] - 2.4), r.X(r.fp.x[1] + 2.2), r.X(r.fp.x[1] + 4.4)].map((x, i) => (
                  <rect key={i} x={x} y={r.Z(i % 2 ? 2.4 : 5.1)} width="8" height="12" fill="#f1c47e" opacity={i === 1 ? 0.25 : 0.8} />
                ))}
                <rect x={vx} y={ground} width={vw} height={vh + vy - ground} fill="color-mix(in srgb, var(--fw-ink) 74%, var(--fw-concrete))" />
                <path d={`M${vx} ${ground + 9}H${vx + vw}`} stroke="color-mix(in srgb, var(--fw-concrete) 70%, #ffffff)" strokeOpacity="0.7" strokeWidth="1.4" />
                <path d={`M${vx} ${ground + 10.4}H${vx + vw}`} stroke="#000000" strokeOpacity="0.4" strokeWidth="0.8" />
              </g>

              {/* 2 · materials */}
              <g className={h.builtTone}>
                {r.faces.map((fc, i) => (
                  <path key={i} d={fc.d} fill={fill(fc.kind, fc.mat)} />
                ))}
                {r.faces
                  .filter((fc) => fc.mat === "brick" && fc.kind !== "glass")
                  .map((fc, i) => (
                    <path key={`b${i}`} d={fc.d} fill="url(#fw-built-bond)" />
                  ))}
                <path d={r.lit} fill="#ffd9a0" className={h.builtWindowsLit} />
              </g>

              {/* 3 · light: reveals, verges, the sun across the front */}
              <g className={h.builtLight}>
                <path d={r.reveal} fill="#000000" fillOpacity="0.45" />
                <path d={r.eaves} fill="#000000" fillOpacity="0.28" filter="url(#fw-built-soft)" />
                <path d={r.facesD} fill="url(#fw-built-sun)" />
              </g>

              {/* 4 · the yard walls and trees in front */}
              <g className={h.builtPlace}>
                <path d={r.yard} fill={brick} />
                <path d={r.yard} fill="url(#fw-built-bond)" />
                <path d={r.yard} fill="#000000" fillOpacity="0.18" />
                {r.trees.map((t, i) => {
                  const cx = r.X(t.x);
                  const cy = r.Z(2.4 + t.r);
                  const R = t.r * S * 0.9;
                  return (
                    <g key={i} opacity="0.94">
                      <path d={`M${cx} ${ground}V${cy}M${cx} ${cy + R * 0.4}l${-R * 0.4} ${-R * 0.5}M${cx} ${cy + R * 0.2}l${R * 0.45} ${-R * 0.55}`} stroke="color-mix(in srgb, var(--fw-ink) 75%, #4a3a2c)" strokeWidth="1.2" fill="none" />
                      {[
                        [-0.45, 0.1, 0.62],
                        [0.4, 0.15, 0.6],
                        [0, -0.35, 0.66],
                        [-0.15, 0.35, 0.5],
                        [0.3, -0.1, 0.5],
                      ].map(([dx, dy, k], j) => (
                        <circle key={j} cx={cx + dx * R} cy={cy + dy * R} r={k * R} fill={j % 2 ? "color-mix(in srgb, var(--fw-ink) 55%, #5f7a55)" : "color-mix(in srgb, var(--fw-ink) 66%, #435a40)"} opacity="0.88" />
                      ))}
                      <circle cx={cx - R * 0.35} cy={cy - R * 0.3} r={R * 0.32} fill="#c7d39a" opacity="0.18" />
                    </g>
                  );
                })}
              </g>

              {/* 1 · the drawing, always there; it steps back as the render arrives */}
              <g className={h.builtLines}>
                <DrawingMarks view={r.view} id="fw-built-lines" x={r.bx} y={r.by} width={r.bw} height={r.bh} />
              </g>
            </svg>
            <figcaption className={h.builtCaption}>
              <span>
                <strong>Four Yards</strong> · rendered from the drawing model
              </span>
              <span>Not to scale · Example project</span>
            </figcaption>
          </figure>
          <ol className={h.builtSteps}>
            {STEPS.map((s, i) => (
              <li key={s.title} data-on={i === step || undefined} aria-current={i === step ? "step" : undefined}>
                <span className={h.builtNo} aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className={h.builtTitle}>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
