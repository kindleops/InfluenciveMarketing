"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { useFrame, useLive } from "@/components/stage3/home2/live/hooks";
import { draw, LABEL_X, LABEL_Y, POSES, VIEW, type Drawing, type PracticeId } from "./section";
import s from "./conceptC.module.css";

/* Fig. 2, the installation: the object of Fig. 1 drawn in section, live.
   A fine line drawing in an orthographic view with a quarter cut away. The
   index beside it is a building directory, top floor first: pointing at or
   focusing a practice draws its stratum out along the core and the other two
   recede. At rest the object rocks slowly so the cut and the knurl read as
   solid; a mouse turns it.

   Poster first: the server renders the still from the same geometry, so the
   first paint is the finished drawing. Motion starts only while the figure
   is on screen, never under reduced motion (focus still reorganises the
   drawing, instantly), and costs one path recompute per frame at 24 fps.
   The focused practice is mirrored onto the section as data-tier, which
   lights that tier in Fig. 1. */

const PRACTICES: { id: PracticeId; n: string; name: string; line: string }[] = [
  { id: "grow", n: "03", name: "Grow", line: "Search, paid media and the conversion work that brings demand in." },
  { id: "automate", n: "02", name: "Automate", line: "AI agents and workflow automation, evaluated, monitored, with a person signing off." },
  { id: "build", n: "01", name: "Build", line: "Web apps, portals and software, front end to back end." },
];

const STILL = draw(POSES.rest);
const PARTS = ["side", "top", "cut", "fine", "edge"] as const;

export function Exhibit() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { ref, active, reduced } = useLive<HTMLDivElement>(1);
  const [hover, setHover] = useState<PracticeId | null>(null);
  const [chosen, setChosen] = useState<PracticeId | null>(null);
  const focus = hover ?? chosen;
  const focusRef = useRef(focus);
  const svgRef = useRef<SVGSVGElement>(null);
  const paths = useRef<Map<string, Element> | null>(null);
  const anim = useRef({ t: 0, spin: POSES.rest.spin, gaps: [...POSES.rest.gaps] as [number, number], pointer: null as number | null });

  useEffect(() => {
    focusRef.current = focus;
    // Fig. 1 listens through the section: the chosen tier's light layer sweeps in.
    const hero = ref.current?.closest<HTMLElement>("[data-concept-c]");
    if (!hero) return;
    if (focus) hero.dataset.tier = focus;
    else delete hero.dataset.tier;
  }, [focus, ref]);

  const apply = useCallback((d: Drawing) => {
    if (!paths.current && svgRef.current) paths.current = new Map([...svgRef.current.querySelectorAll("[data-k]")].map((el) => [el.getAttribute("data-k") ?? "", el]));
    const p = paths.current;
    if (!p) return;
    const set = (k: string, v: string) => p.get(k)?.setAttribute("d", v);
    for (const st of d.strata) for (const part of PARTS) set(`${st.id}:${part}`, st[part]);
    for (const part of ["cut", "side", "top", "edge"] as const) set(`core:${part}`, d.core[part]);
    set("axis", d.axis);
    for (const id of ["build", "automate", "grow"] as const) set(`lead:${id}`, d.leaders[id]);
  }, []);

  // Reduced motion: no loop; the drawing changes state at once.
  useEffect(() => {
    if (!reduced) return;
    const pose = POSES[focus ?? "rest"];
    anim.current.spin = pose.spin;
    anim.current.gaps = [...pose.gaps];
    apply(draw(pose));
  }, [reduced, focus, apply]);

  useFrame(active, (dt) => {
    const a = anim.current;
    a.t += dt;
    const target = POSES[focusRef.current ?? "rest"];
    const k = 1 - Math.exp(-dt * 4.5);
    a.gaps[0] += (target.gaps[0] - a.gaps[0]) * k;
    a.gaps[1] += (target.gaps[1] - a.gaps[1]) * k;
    const idle = target.spin + 14 * Math.sin(a.t * 0.3);
    const want = a.pointer ?? idle;
    a.spin += (want - a.spin) * (1 - Math.exp(-dt * (a.pointer === null ? 1.2 : 5)));
    apply(draw({ spin: a.spin, gaps: a.gaps }));
  }, 24);

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    anim.current.pointer = -28 + fx * 40;
  };
  const onLeave = () => {
    anim.current.pointer = null;
    setHover(null);
  };

  const hatchAlu = `c${uid}ha`;
  const hatchGlass = `c${uid}hg`;

  return (
    <figure className={s.exhibit} aria-labelledby={`c${uid}cap`}>
      <div ref={ref} className={s.plate} data-focus={focus ?? undefined} onPointerMove={onMove} onPointerLeave={onLeave}>
        <svg ref={svgRef} className={s.drawing} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
          <defs>
            <pattern id={hatchAlu} patternUnits="userSpaceOnUse" width="2.3" height="2.3" patternTransform="rotate(45)">
              <rect width="2.3" height="2.3" className={s.hatchGround} />
              <line x1="0" y1="0" x2="0" y2="2.3" className={s.hatchLine} />
            </pattern>
            <pattern id={hatchGlass} patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(-45)">
              <rect width="6" height="6" className={s.hatchGlassGround} />
              <line x1="0" y1="0" x2="0" y2="6" className={s.hatchLine} />
              <line x1="1.1" y1="0" x2="1.1" y2="6" className={s.hatchLine} />
            </pattern>
          </defs>
          {STILL.strata.map((st) => (
            <g key={st.id} className={s.stratum} data-id={st.id} data-kind={st.kind} onPointerEnter={() => setHover(st.id)} onPointerLeave={() => setHover(null)}>
              <path data-k={`${st.id}:side`} className={s.side} d={st.side} />
              <path data-k={`${st.id}:top`} className={s.top} d={st.top} />
              <path data-k={`${st.id}:cut`} d={st.cut} fill={`url(#${st.kind === "glass" ? hatchGlass : hatchAlu})`} />
              <path data-k={`${st.id}:fine`} className={s.fine} d={st.fine} />
              <path data-k={`${st.id}:edge`} className={s.edge} d={st.edge} />
            </g>
          ))}
          <g className={s.core}>
            <path data-k={"core:side"} className={s.coreSide} d={STILL.core.side} />
            <path data-k={"core:cut"} className={s.coreCut} d={STILL.core.cut} />
            <path data-k={"core:top"} className={s.coreTop} d={STILL.core.top} />
            <path data-k={"core:edge"} className={s.coreEdge} d={STILL.core.edge} />
          </g>
          <path data-k="axis" className={s.axis} d={STILL.axis} />
          {PRACTICES.map((p) => (
            <path key={p.id} data-k={`lead:${p.id}`} className={s.leader} data-id={p.id} d={STILL.leaders[p.id]} />
          ))}
          {PRACTICES.map((p) => (
            <text key={p.id} className={s.numeral} data-id={p.id} x={LABEL_X} y={LABEL_Y[p.id] + 1.9}>
              {p.n}
            </text>
          ))}
        </svg>
        <ol className={s.index}>
          {PRACTICES.map((p) => (
            <li key={p.id} className={s.entry} data-id={p.id} style={{ "--y": `${((LABEL_Y[p.id] - VIEW.y) / VIEW.h) * 100}%` } as CSSProperties}>
              <button
                type="button"
                className={s.entryBtn}
                aria-pressed={focus === p.id}
                onPointerEnter={() => setHover(p.id)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setChosen(p.id)}
                onBlur={() => setChosen(null)}
                onClick={() => setChosen(p.id)}
              >
                <span className={s.entryN}>{p.n}</span>
                <span className={s.entryName}>{p.name}</span>
                <span className={s.entryLine}>{p.line}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <figcaption id={`c${uid}cap`} className={s.caption}>
        <span className={s.capFig}>Fig. 2</span> The same object in section: three disciplines, one core.
      </figcaption>
    </figure>
  );
}
