import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { PillarId } from "@/content/pillars";
import s from "./PillarHero.module.css";

type Link2 = { label: string; href: string };
export type PillarHeroData = {
  id: PillarId;
  path: string;
  name: string;
  promise: string;
  lead: string;
  primary: Link2;
  secondary: Link2;
};

const v = (o: Record<string, string | number>) => o as CSSProperties;

const Top = ({ d }: { d: PillarHeroData }) => <HeroCrumbs crumbs={[{ name: d.name, path: d.path }]} className={s.crumbs} />;
function Title({ d }: { d: PillarHeroData }) {
  return (
    <h1 id="page-title" className={s.title}>
      <span>{d.name}</span> <span>{d.promise.replace(/\.$/, "")}</span>
    </h1>
  );
}
function Ctas({ d }: { d: PillarHeroData }) {
  return (
    <div className={s.ctas}>
      <Button href={d.primary.href} arrow>
        {d.primary.label}
      </Button>
      <Button href={d.secondary.href} variant="secondary" className={s.ghost}>
        {d.secondary.label}
      </Button>
    </div>
  );
}
/* ---- Build: an elevation, raised from the ground up -------------------- */
const FLOORS = [
  { x: 300, y: 2, w: 600, label: "Interface", sub: "What people see and use" },
  { x: 200, y: 94, w: 800, label: "API", sub: "What can be asked, and what comes back" },
  { x: 100, y: 186, w: 1000, label: "Data", sub: "One record that everything else reads" },
];
const FLOOR_H = 72;
const hatch = Array.from({ length: 50 }, (_, i) => `M${20 + i * 24} 278l-12 14`).join("");

function Elevation() {
  return (
    <>
      <svg className={s.elev} viewBox="0 0 1200 294" aria-hidden="true">
        <path d="M0 278H1200" pathLength={1} style={v({ "--d": 0 })} />
        <path className={s.faint} d={hatch} pathLength={1} style={v({ "--d": 0 })} />
        {[...FLOORS].reverse().map((f, i) => {
          const d = i + 1;
          const below = f.y + FLOOR_H;
          return (
            <g key={f.label} style={v({ "--d": d })}>
              <path className={s.slab} d={`M${f.x} ${f.y}h${f.w}v${FLOOR_H}H${f.x}Z`} pathLength={1} />
              {[0.1, 0.5, 0.9].map((k) => (
                <path key={k} className={s.faint} d={`M${f.x + f.w * k} ${below}V${below + 20}`} pathLength={1} />
              ))}
              <text className={s.lbl} x={f.x + 24} y={f.y + FLOOR_H / 2 + 8}>
                {f.label}
              </text>
              <text className={s.sub} x={f.x + f.w - 24} y={f.y + FLOOR_H / 2 + 6} textAnchor="end">
                {f.sub}
              </text>
            </g>
          );
        })}
      </svg>
      <svg className={s.elevM} viewBox="0 0 360 246" aria-hidden="true">
        <path d="M0 244H360" pathLength={1} style={v({ "--d": 0 })} />
        {[...FLOORS].reverse().map((f, i) => {
          const y = 164 - i * 82;
          const x = 8 + i * 16;
          const w = 344 - i * 32;
          return (
            <g key={f.label} style={v({ "--d": i + 1 })}>
              <path className={s.slab} d={`M${x} ${y}h${w}v64H${x}Z`} pathLength={1} />
              <path className={s.faint} d={`M${x + w * 0.1} ${y + 64}V${y + 82}M${x + w * 0.9} ${y + 64}V${y + 82}`} pathLength={1} />
              <text className={s.lbl} x={x + 14} y={y + 27}>
                {f.label}
              </text>
              <text className={s.sub} x={x + 14} y={y + 48}>
                {f.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </>
  );
}

function Build({ d }: { d: PillarHeroData }) {
  return (
    <div className={`container ${s.build}`}>
      <Top d={d} />
      <div className={s.center}>
        <Title d={d} />
        <p className={s.lead}>{d.lead}</p>
        <Ctas d={d} />
      </div>
      <Elevation />
    </div>
  );
}

/* ---- Automate: the run passes through the tools ------------------------ */
const STEPS = [
  { b: "Inbox", small: "A request arrives" },
  { b: "Agent", small: "Reads it, drafts a reply", ai: true },
  { b: "Check", small: "Rules and tests" },
  { b: "Approve", small: "A person decides", human: true },
  { b: "CRM", small: "Record updated" },
  { b: "Reply", small: "Sent" },
];

function Automate({ d }: { d: PillarHeroData }) {
  return (
    <div className={s.automate}>
      <div className="container">
        <Top d={d} />
        <div className={s.head}>
          <Title d={d} />
          <div>
            <p className={s.lead}>{d.lead}</p>
            <Ctas d={d} />
          </div>
        </div>
      </div>
      <div className={s.flow} aria-hidden="true">
        <ol className={s.steps}>
          {STEPS.map((st) => (
            <li key={st.b}>
              <span className={s.node} data-ai={st.ai || undefined} data-human={st.human || undefined}>
                <b>{st.b}</b>
                <small>{st.small}</small>
              </span>
            </li>
          ))}
        </ol>
        <span className={s.packets}>
          {[0, 1, 2].map((k) => (
            <i key={k} style={v({ "--k": k })} />
          ))}
        </span>
      </div>
      <p className={s.runlog}>An example run: each request waits until a person approves it.</p>
    </div>
  );
}

/* ---- Grow: the journey a customer takes, drawn level -------------------
   Not a chart. An exponential curve here read as an invented result, so the
   line stays flat: four stages a customer passes through, and one arc from
   "returned" back to "found", which is where growth compounds. */
const LINE_Y = 760;
const Y = () => LINE_Y;
const LINE = `M0 ${LINE_Y}L1000 ${LINE_Y}`;
const RETURN_ARC = `M950 ${LINE_Y}C900 ${LINE_Y - 300} 350 ${LINE_Y - 300} 300 ${LINE_Y}`;
const STAGES = [
  { t: 0.3, label: "found" },
  { t: 0.52, label: "chose" },
  { t: 0.74, label: "stayed" },
  { t: 0.95, label: "returned", now: true },
];

function Grow({ d }: { d: PillarHeroData }) {
  return (
    <div className={s.grow}>
      <div className="container">
        <Top d={d} />
        <div className={s.growCopy}>
          <Title d={d} />
          <p className={s.lead}>{d.lead}</p>
          <Ctas d={d} />
        </div>
      </div>
      <div className={s.chart} aria-hidden="true">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <path className={s.journey} d={LINE} />
          <path className={s.journey} data-return="" d={RETURN_ARC} />
        </svg>
        {STAGES.map((st) => (
          <span key={st.label} className={s.stage} data-now={st.now || undefined} style={v({ "--x": `${st.t * 100}%`, "--y": `${Y() / 10}%`, "--t": st.t })}>
            <i />
            <span>{st.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The first screen of /build, /automate and /grow, composed per pillar. */
export function PillarHero({ data }: { data: PillarHeroData }) {
  return (
    <section aria-labelledby="page-title" className={s.hero} data-p={data.id}>
      {data.id === "build" ? <Build d={data} /> : data.id === "automate" ? <Automate d={data} /> : <Grow d={data} />}
    </section>
  );
}
