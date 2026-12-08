import type { CSSProperties } from "react";
import type { PillarId } from "@/content/pillars";
import s from "./PillarVisual.module.css";

/*
 * Each pillar's hero object, drawn in its own character with nothing but
 * lines on glass:
 *
 *   build     a blueprint: three structural layers, dimension lines and
 *             registration marks, drawn once and then still.
 *   automate  signals moving between tools, waiting at a person's approval
 *             before they go on.
 *   grow      a curve that compounds over a stepped base.
 *
 * Decorative (the hero hides it from assistive tech); every idea in it is
 * also on the page in words. Motion is CSS only, pauses off screen through
 * the section's [data-offscreen], and stops under reduced motion.
 */
export function PillarVisual({ id }: { id: PillarId }) {
  return (
    <div className={`glass ${s.frame}`} data-level="3" data-liquid="deep" data-pillar={id}>
      <span className={s.sheen} aria-hidden="true" />
      {id === "build" && <Blueprint />}
      {id === "automate" && <Signals />}
      {id === "grow" && <Compound />}
    </div>
  );
}

const d = (i: number) => ({ "--d": `${i * 140}ms` }) as CSSProperties;

function Grid({ id }: { id: string }) {
  return (
    <>
      <defs>
        <pattern id={`${id}-minor`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" className={s.gridMinor} />
        </pattern>
        <pattern id={`${id}-major`} width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill={`url(#${id}-minor)`} />
          <path d="M80 0H0V80" className={s.gridMajor} />
        </pattern>
      </defs>
      <rect width="400" height="320" fill={`url(#${id}-major)`} />
    </>
  );
}

/* ---- Build: the blueprint ------------------------------------------------ */
function Blueprint() {
  const layers = [
    { y: 64, label: "Interface", note: "UI · a11y · perf budget" },
    { y: 140, label: "API", note: "typed contracts · queues" },
    { y: 216, label: "Data", note: "schema · source of truth" },
  ];
  return (
    <svg className={s.svg} viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet">
      <Grid id="pv-build" />
      {/* Registration marks */}
      {[
        [28, 28],
        [372, 28],
        [28, 292],
        [372, 292],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} className={s.mark} d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} />
      ))}
      {/* Layers, each offset a step to the right as it rises */}
      {layers.map((l, i) => {
        const x = 96 - i * 18;
        return (
          <g key={l.label} className={s.draw} style={d(i)}>
            <rect pathLength={1} className={s.slab} x={x} y={l.y} width="200" height="52" />
            <path pathLength={1} className={s.slabEdge} d={`M${x} ${l.y + 52}l10 8h200l-10 -8`} />
            <text className={s.label} x={x + 14} y={l.y + 22}>
              {l.label}
            </text>
            <text className={s.note} x={x + 14} y={l.y + 38}>
              {l.note}
            </text>
          </g>
        );
      })}
      {/* Load path: what the top stands on */}
      <path pathLength={1} className={`${s.draw} ${s.construct}`} style={d(3)} d="M186 116v24M186 192v24" />
      {/* Dimension line */}
      <g className={s.draw} style={d(4)}>
        <path pathLength={1} className={s.dim} d="M336 64v204M330 64h12M330 268h12" />
        <text className={s.note} x="346" y="170" transform="rotate(90 346 170)">
          one system
        </text>
      </g>
      <text className={s.caption} x="28" y="312">
        BUILD · 01
      </text>
    </svg>
  );
}

/* ---- Automate: signals between tools ------------------------------------- */
function Signals() {
  const nodes = [
    { x: 24, y: 58, w: 92, label: "Inbox", note: "trigger" },
    { x: 154, y: 58, w: 92, label: "Agent", note: "reads · drafts", ai: true },
    { x: 284, y: 58, w: 92, label: "Check", note: "rules · evals" },
    { x: 154, y: 168, w: 92, label: "Approve", note: "a person", human: true },
    { x: 24, y: 252, w: 92, label: "CRM", note: "updated" },
    { x: 284, y: 252, w: 92, label: "Reply", note: "sent" },
  ];
  const wires = ["M116 80H154", "M246 80H284", "M330 102V136Q330 190 246 190", "M154 190Q70 190 70 252", "M246 190Q330 190 330 252"];
  return (
    <svg className={s.svg} viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet">
      <Grid id="pv-automate" />
      {wires.map((w, i) => (
        <g key={w}>
          <path className={s.wire} d={w} />
          <path pathLength={1} className={s.signal} d={w} style={{ "--d": `${i * 520}ms`, "--hold": i >= 3 ? "1" : "0" } as CSSProperties} />
        </g>
      ))}
      {nodes.map((n) => (
        <g key={n.label} data-ai={n.ai || undefined} data-human={n.human || undefined} className={s.node}>
          <rect x={n.x} y={n.y} width={n.w} height="44" rx="6" />
          <text className={s.label} x={n.x + 12} y={n.y + 19}>
            {n.label}
          </text>
          <text className={s.note} x={n.x + 12} y={n.y + 33}>
            {n.note}
          </text>
        </g>
      ))}
      <path className={s.pulse} d="M150 164h100v52H150z" />
      <text className={s.caption} x="24" y="312">
        AUTOMATE · 02 · every step logged
      </text>
    </svg>
  );
}

/* ---- Grow: compounding ---------------------------------------------------- */
function Compound() {
  const bars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const marks = [
    { x: 117, y: 246, label: "found" },
    { x: 191, y: 216, label: "chose" },
    { x: 289, y: 142, label: "stayed" },
    { x: 361, y: 55, label: "returned" },
  ];
  return (
    <svg className={s.svg} viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet">
      <Grid id="pv-grow" />
      <path className={s.axis} d="M36 276H372M36 276V40" />
      {bars.map((i) => {
        const h = 8 + Math.round(1.9 * i * i);
        return <rect key={i} className={s.bar} x={52 + i * 31} y={276 - h} width="18" height={h} style={d(i)} />;
      })}
      <path pathLength={1} className={`${s.draw} ${s.curve}`} style={d(2)} d="M40 262C120 250 180 228 232 192S322 104 368 46" />
      {marks.map((m, i) => (
        <g key={m.label} className={s.fadeIn} style={d(i + 5)}>
          <rect className={s.tick} x={m.x - 4} y={m.y - 4} width="8" height="8" transform={`rotate(45 ${m.x} ${m.y})`} />
          <text className={s.note} x={m.x - 10} y={m.y - 12} textAnchor="end">
            {m.label}
          </text>
        </g>
      ))}
      <text className={s.caption} x="36" y="304">
        GROW · 03
      </text>
    </svg>
  );
}
