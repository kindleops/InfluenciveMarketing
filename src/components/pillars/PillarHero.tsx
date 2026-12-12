import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { SERIFS } from "@/components/pages/fonts";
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
  eyebrow: string;
  facts: { label: string; value: string }[];
  primary: Link2;
  secondary: Link2;
};

const v = (o: Record<string, string | number>) => o as CSSProperties;

function Top({ d }: { d: PillarHeroData }) {
  return (
    <div className={s.top}>
      <HeroCrumbs crumbs={[{ name: d.name, path: d.path }]} className={s.crumbs} />
      <span className={s.mark} aria-hidden="true">
        {d.eyebrow}
      </span>
    </div>
  );
}
function Title({ d }: { d: PillarHeroData }) {
  return (
    <h1 id="page-title" className={s.title}>
      <span>{d.name}.</span> <span>{d.promise}</span>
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
function Facts({ d }: { d: PillarHeroData }) {
  return (
    <dl className={s.facts}>
      {d.facts.map((f) => (
        <div key={f.label}>
          <dt className="sr-only">{f.label}</dt>
          <dd>
            {f.label} · <b>{f.value}</b>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---- Build: an elevation, raised from the ground up -------------------- */
const FLOORS = [
  { x: 340, y: 46, w: 520, label: "INTERFACE", sub: "UI · a11y · perf budget", note: "Web applications · front end" },
  { x: 280, y: 118, w: 640, label: "API", sub: "typed contracts · queues", note: "Back end and APIs" },
  { x: 220, y: 190, w: 760, label: "DATA", sub: "schema · source of truth", note: "Data foundations" },
];
const hatch = Array.from({ length: 46 }, (_, i) => `M${70 + i * 24} 252l-12 14`).join("");

function Elevation() {
  return (
    <>
      <svg className={s.elev} viewBox="0 0 1200 280" aria-hidden="true">
        <path d="M40 252H1160" pathLength={1} style={v({ "--d": 0 })} />
        <path className={s.faint} d={hatch} pathLength={1} style={v({ "--d": 0 })} />
        {[...FLOORS].reverse().map((f, i) => {
          const d = i + 1;
          const below = f.y + 52;
          return (
            <g key={f.label} style={v({ "--d": d })}>
              <path className={s.slab} d={`M${f.x} ${f.y}h${f.w}v52H${f.x}Z`} pathLength={1} />
              {[0.1, 0.5, 0.9].map((k) => (
                <path key={k} className={s.faint} d={`M${f.x + f.w * k} ${below}V${below + 20}`} pathLength={1} />
              ))}
              <path className={s.faint} d={`M${f.x}  ${f.y + 26}H${f.x - 60 - i * 0}`} pathLength={1} />
              <text className={s.lbl} x={f.x + 18} y={f.y + 24}>
                {f.label}
              </text>
              <text className={s.sub} x={f.x + 18} y={f.y + 41}>
                {f.sub}
              </text>
              <text className={s.sub} x={f.x - 72} y={f.y + 30} textAnchor="end">
                {f.note}
              </text>
            </g>
          );
        })}
        <g style={v({ "--d": 4 })}>
          <path className={s.faint} d="M1040 46V242M1032 46h16M1032 242h16" pathLength={1} />
          <text className={s.sub} x="1060" y="148">
            one system
          </text>
          <text className={s.sub} x="600" y="30" textAnchor="middle">
            Operate · monitoring · releases · a named team
          </text>
        </g>
      </svg>
      <svg className={s.elevM} viewBox="0 0 360 250" aria-hidden="true">
        <path d="M10 232H350" pathLength={1} style={v({ "--d": 0 })} />
        {[...FLOORS].reverse().map((f, i) => {
          const y = 168 - i * 66;
          const x = 40 + (2 - i) * 0 + i * 20;
          const w = 280 - i * 40;
          return (
            <g key={f.label} style={v({ "--d": i + 1 })}>
              <path className={s.slab} d={`M${x} ${y}h${w}v48H${x}Z`} pathLength={1} />
              <path className={s.faint} d={`M${x + w * 0.15} ${y + 48}V${y + 64}M${x + w * 0.85} ${y + 48}V${y + 64}`} pathLength={1} />
              <text className={s.lbl} x={x + 14} y={y + 22}>
                {f.label}
              </text>
              <text className={s.sub} x={x + 14} y={y + 38}>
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
        <Facts d={d} />
      </div>
      <Elevation />
    </div>
  );
}

/* ---- Automate: the run passes through the tools ------------------------ */
const STEPS = [
  { b: "Inbox", small: "trigger" },
  { b: "Agent", small: "reads · drafts", ai: true },
  { b: "Check", small: "rules · evals" },
  { b: "Approve", small: "a person decides", human: true },
  { b: "CRM", small: "updated" },
  { b: "Reply", small: "sent" },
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
            <Facts d={d} />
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
      <p className={s.runlog}>
        <span>Illustrative run · three requests</span>
        <span>Each one waits for a person at Approve · every step logged</span>
      </p>
    </div>
  );
}

/* ---- Grow: one compounding curve across the screen --------------------- */
const f = (t: number) => (Math.exp(3 * t) - 1) / (Math.exp(3) - 1);
const Y = (t: number) => 960 - f(t) * 880;
const CURVE = Array.from({ length: 41 }, (_, i) => i / 40)
  .map((t, i) => `${i ? "L" : "M"}${(t * 1000).toFixed(1)} ${Y(t).toFixed(1)}`)
  .join("");
const BARS = Array.from({ length: 20 }, (_, i) => (i + 0.5) / 20);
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
          <Facts d={d} />
        </div>
      </div>
      <div className={s.chart} aria-hidden="true">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <defs>
            <linearGradient id="grow-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(134 227 210)" stopOpacity="0.14" />
              <stop offset="1" stopColor="rgb(134 227 210)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {BARS.map((t, i) => {
            const top = 960 - (960 - Y(t)) * 0.82;
            return <rect key={t} className={s.bar} x={t * 1000 - 14} y={top} width={28} height={1000 - top} style={v({ "--b": i })} />;
          })}
          <path className={s.area} d={`${CURVE}L1000 1000L0 1000Z`} />
          <path className={s.curve} d={CURVE} pathLength={1} />
        </svg>
        {STAGES.map((st) => (
          <span key={st.label} className={s.stage} data-now={st.now || undefined} style={v({ "--x": `${st.t * 100}%`, "--y": `${Y(st.t) / 10}%`, "--t": st.t })}>
            <i />
            <span>{st.label}</span>
          </span>
        ))}
        <span className={s.chartNote}>Illustrative shape · not a result</span>
      </div>
    </div>
  );
}

/** The first screen of /build, /automate and /grow, composed per pillar. */
export function PillarHero({ data }: { data: PillarHeroData }) {
  return (
    <section aria-labelledby="page-title" className={s.hero} data-p={data.id} style={SERIFS}>
      {data.id === "build" ? <Build d={data} /> : data.id === "automate" ? <Automate d={data} /> : <Grow d={data} />}
    </section>
  );
}
