"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { MANAGED, READINESS_LABEL } from "@/content/offerings";
import { DISCIPLINES, EVENTS, NOW, PHASES, type DisciplineId, type Phase } from "./ops-data";
import c from "./command.module.css";

type Link2 = { label: string; href: string };
type Sel = DisciplineId | "log";

/* ---- The month dial ------------------------------------------------------ */

const RING: Record<Phase, number> = { monitor: 196, maintain: 160, optimize: 124, evolve: 88 };
const angle = (day: number) => ((day - 0.5) / 30) * 360 - 90;
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)] as const;
};
function arc(r: number, from: number, to: number) {
  const [x1, y1] = pt(r, from);
  const [x2, y2] = pt(r, to);
  return `M${x1} ${y1}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

function Dial({ phase, sel }: { phase: Phase; sel: Sel }) {
  const now = angle(NOW + 0.4);
  return (
    <svg className={c.dialSvg} viewBox="-240 -240 480 480" role="img" aria-label={`Simulated month for an example business: ${EVENTS.length} example events on four rings (monitor, maintain, optimize, evolve), day ${NOW} of 30.`}>
      {Array.from({ length: 30 }, (_, i) => {
        const [x1, y1] = pt(210, angle(i + 1));
        const [x2, y2] = pt(i % 7 === 0 ? 222 : 216, angle(i + 1));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={c.tick} data-past={i + 1 <= NOW || undefined} />;
      })}
      {[1, 7, 14, 21, 28].map((d) => {
        const [x, y] = pt(232, angle(d));
        return (
          <text key={d} x={x} y={y} className={c.dayNum} textAnchor="middle" dominantBaseline="middle">
            {d}
          </text>
        );
      })}
      {PHASES.map((p) => (
        <g key={p.id} className={c.ring} data-on={p.id === phase || undefined}>
          <circle r={RING[p.id]} className={c.ringBase} />
          <path d={arc(RING[p.id], -90, now)} className={c.ringPast} />
          <text x={-8} y={-RING[p.id] + (p.id === "evolve" ? 4 : 5)} className={c.ringLabel} textAnchor="end" dominantBaseline="hanging">
            {p.label.toUpperCase()}
          </text>
        </g>
      ))}
      <g className={c.sweep}>
        <circle r="212" fill="none" stroke="none" />
        <path d={`${arc(204, -90, -50)}L${pt(188, -50).join(" ")}A188 188 0 0 0 ${pt(188, -90).join(" ")}Z`} className={c.sweepWedge} />
      </g>
      {EVENTS.map((e, i) => {
        const [x, y] = pt(RING[e.phase], angle(e.day + (i % 2) * 0.35));
        const hit = sel === "log" ? e.day <= NOW : e.d === sel;
        return <circle key={i} cx={x} cy={y} r={hit ? 6 : 3.6} className={c.ev} data-hit={hit || undefined} data-plan={e.day > NOW || undefined} data-phase={e.phase === phase || undefined} />;
      })}
      <line x1={pt(66, now)[0]} y1={pt(66, now)[1]} x2={pt(216, now)[0]} y2={pt(216, now)[1]} className={c.hand} />
      <circle cx={pt(216, now)[0]} cy={pt(216, now)[1]} r="4" className={c.handTip} />
    </svg>
  );
}

/* ---- Instruments: one small, readable picture per discipline ------------ */

function Meter({ label, value, max, mark, note }: { label: string; value: number; max: number; mark?: { at: number; label: string }; note: string }) {
  return (
    <div className={c.meter}>
      <div className={c.meterHead}>
        <span>{label}</span>
        <b>{note}</b>
      </div>
      <div className={c.meterBar}>
        <i style={{ width: `${(value / max) * 100}%` }} />
        {mark && <em style={{ left: `${(mark.at / max) * 100}%` }} title={mark.label} />}
      </div>
      {mark && <span className={c.meterMark}>{mark.label}</span>}
    </div>
  );
}

function Strip({ cells }: { cells: string }) {
  return (
    <span className={c.strip} aria-hidden="true">
      {cells.split("").map((x, i) => (
        <i key={i} data-s={x} />
      ))}
    </span>
  );
}

function Rows({ rows }: { rows: [string, ReactNode, string?][] }) {
  return (
    <ul className={c.rows}>
      {rows.map(([a, b, tone]) => (
        <li key={a} data-tone={tone}>
          <span>{a}</span>
          <b>{b}</b>
        </li>
      ))}
    </ul>
  );
}

function Instrument({ id }: { id: DisciplineId }) {
  switch (id) {
    case "infra":
      return (
        <>
          <ol className={c.deploys} aria-label="Releases this month">
            {[
              ["v40", "superseded"],
              ["v41", "superseded"],
              ["v42", "rolled back"],
              ["v42.1", "live"],
            ].map(([v, s]) => (
              <li key={v} data-s={s}>
                <b>{v}</b>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <div className={c.labelled}>
            <span>Health checks, days 1–14</span>
            <Strip cells="ooooooooaooooo" />
          </div>
        </>
      );
    case "errors":
      return (
        <Rows
          rows={[
            ["Quote form fails on older Safari", "Closed day 8", "ok"],
            ["Slow gallery page (performance budget)", "Fixed day 12", "ok"],
            ["Timeout on a partner API", "Watching", "watch"],
            ["Dependencies behind latest", "1 held for review", "watch"],
          ]}
        />
      );
    case "security":
      return (
        <Rows
          rows={[
            ["Dependency advisories", "2 found · 1 patched · 1 unreachable", "ok"],
            ["Secrets in code", "None exposed", "ok"],
            ["Access review", "1 unused key revoked", "ok"],
            ["Backup restore test", "Planned day 18", "plan"],
          ]}
        />
      );
    case "automation":
      return (
        <ul className={c.runs} aria-label="Workflow runs, days 1–14">
          {[
            ["Invoice sync", "412 runs · 3 retried", "ooorooooooooo o"],
            ["Order to fulfillment", "1,208 runs · all clean", "oooooooooooooo"],
            ["New client onboarding", "96 runs · 1 replayed", "ooooooodoooooo"],
          ].map(([n, s, cells]) => (
            <li key={n}>
              <span>
                <b>{n}</b> {s}
              </span>
              <Strip cells={cells.replace(/ /g, "")} />
            </li>
          ))}
          <li className={c.legend} aria-hidden="true">
            <i data-s="o" /> clean <i data-s="r" /> retried <i data-s="d" /> dead-letter, replayed
          </li>
        </ul>
      );
    case "ai":
      return (
        <>
          <Meter label="Golden set" value={47} max={50} mark={{ at: 45, label: "Release gate: 45" }} note="47 / 50 pass" />
          <Meter label="Model spend against the configured cap" value={41} max={100} mark={{ at: 88, label: "Month-end projection: 88 of 100" }} note="41 of 100 units" />
          <Rows rows={[["Agent actions waiting for approval", "3", "act"]]} />
        </>
      );
    case "search":
      return (
        <dl className={c.tiles}>
          {[
            ["Indexed pages", "212 / 218"],
            ["Largest paint, location pages", "1.9 s"],
            ["Cited in assistant answers", "7 / 24 prompts"],
            ["Listing mismatches", "2 open"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      );
    case "growth":
      return (
        <>
          <Meter label="Experiment 07: shorter quote form" value={9} max={21} note="Day 9 of 21" />
          <Rows
            rows={[
              ["Paid campaigns, spend pacing", "On plan", "ok"],
              ["Lifecycle email deliverability", "Passed", "ok"],
              ["Content calendar", "6 of 8 approved", "watch"],
            ]}
          />
        </>
      );
    case "report":
      return (
        <Rows
          rows={[
            ["Release v42.1 to production", "Approved by you, day 10", "ok"],
            ["Budget move between campaigns", "Within agreed rules, day 7", "ok"],
            ["Saved filters for the staff list", "Awaiting your approval", "act"],
            ["Monthly report", "Draft due day 26", "plan"],
          ]}
        />
      );
  }
}

/* ---- The hero ------------------------------------------------------------ */

const NAME = Object.fromEntries(MANAGED.map((m) => [m.slug, m]));
const DNAME = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));

export function CommandCenter({ crumbs, lead, primary, secondary }: { crumbs: { name: string; path: string }[]; lead: string; primary: Link2; secondary: Link2 }) {
  const [phase, setPhase] = useState<Phase>("monitor");
  const [sel, setSel] = useState<Sel>("automation");
  const [touched, setTouched] = useState(false);
  const [live, setLive] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting && !matchMedia("(prefers-reduced-motion: reduce)").matches), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!live || touched) return;
    const t = setInterval(() => setPhase((p) => PHASES[(PHASES.findIndex((x) => x.id === p) + 1) % PHASES.length].id), 5200);
    return () => clearInterval(t);
  }, [live, touched]);

  const p = PHASES.find((x) => x.id === phase)!;
  const d = sel === "log" ? null : DNAME[sel];
  const pickPhase = (id: Phase) => {
    setTouched(true);
    setPhase(id);
  };
  const pick = (id: Sel) => {
    setTouched(true);
    setSel(id);
  };

  return (
    <section ref={root} className={c.hero} aria-labelledby="page-title" data-live={live || undefined}>
      <div className={`container ${c.frame}`}>
        <div className={c.top}>
          <HeroCrumbs crumbs={crumbs} />
          <p className={c.sim}>
            <i aria-hidden="true" /> Simulation · one example month at example.com · not customer data
          </p>
        </div>

        <h1 id="page-title" className={c.title}>
          <span className={c.kicker}>Delivered is the start.</span> <span className={c.big}>Running well is the job.</span>
        </h1>

        <div className={c.side}>
          <p className={c.lead}>{lead}</p>
          <div className={c.ctas}>
            <Button href={primary.href} arrow magnetic size="lg">
              {primary.label}
            </Button>
            <Button href={secondary.href} variant="secondary" size="lg">
              {secondary.label}
            </Button>
          </div>
        </div>

        <div className={c.console} id="console">
          <h2 className="sr-only">Operations console (simulation with example data)</h2>
          <div className={c.rail}>
            <div className={c.phases} role="group" aria-label="The monthly cycle">
              {PHASES.map((x, i) => (
                <button key={x.id} type="button" className={c.phase} aria-pressed={x.id === phase} onClick={() => pickPhase(x.id)}>
                  <b>{x.n}</b>
                  {x.label}
                  {i < PHASES.length - 1 && (
                    <span className={c.arrow} aria-hidden="true">
                      →
                    </span>
                  )}
                </button>
              ))}
            </div>
            <p className={c.phaseLine}>
              <strong>{p.line}</strong> <span>{p.why}</span>
            </p>
          </div>

          <div className={c.dial}>
            <Dial phase={phase} sel={sel} />
            <button type="button" className={c.hub} aria-pressed={sel === "log"} onClick={() => pick("log")}>
              <span>Day</span>
              <b>
                {NOW}
                <small>/30</small>
              </b>
              <span>Activity log</span>
            </button>
          </div>

          <ul className={c.stations} aria-label="Disciplines">
            {DISCIPLINES.map((x) => (
              <li key={x.id}>
                <button type="button" className={c.station} aria-pressed={sel === x.id} data-in={x.phases.includes(phase) || undefined} onClick={() => pick(x.id)}>
                  <span className={c.code}>{x.code}</span>
                  <span className={c.sName}>{x.name}</span>
                  <span className={c.state} data-tone={x.tone}>
                    {x.state}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className={c.readout} aria-live="polite">
            {d ? (
              <>
                <header className={c.rHead}>
                  <span className={c.code}>{d.code}</span>
                  <h3>{d.name}</h3>
                  <span className={c.tag}>Example data</span>
                </header>
                <div className={c.instrument}>
                  <Instrument id={d.id} />
                </div>
                <ol className={c.log}>
                  {EVENTS.filter((e) => e.d === d.id)
                    .slice(0, 3)
                    .map((e) => (
                      <li key={e.text} data-plan={e.day > NOW || undefined}>
                        <time>Day {e.day}</time>
                        {e.text}
                      </li>
                    ))}
                </ol>
                <p className={c.why}>{d.why}</p>
                <p className={c.goto}>
                  <span>Delivered by</span>
                  {d.services.map((slug) => (
                    <a key={slug} href={`#${slug}`}>
                      {NAME[slug]?.name}
                      <small>{READINESS_LABEL[NAME[slug]?.readiness ?? "available"]}</small>
                    </a>
                  ))}
                </p>
              </>
            ) : (
              <>
                <header className={c.rHead}>
                  <span className={c.code}>LOG</span>
                  <h3>Activity, days 1–{NOW}</h3>
                  <span className={c.tag}>Example data</span>
                </header>
                <ol className={c.timeline} tabIndex={0} aria-label="Activity log, most recent first">
                  {EVENTS.filter((e) => e.day <= NOW)
                    .slice()
                    .reverse()
                    .map((e) => (
                      <li key={e.text}>
                        <time>
                          D{String(e.day).padStart(2, "0")} {e.time}
                        </time>
                        <a href={`#${DNAME[e.d].services[0]}`} className={c.code}>
                          {DNAME[e.d].code}
                        </a>
                        <span>{e.text}</span>
                      </li>
                    ))}
                </ol>
              </>
            )}
          </div>
          <p className={c.terms}>Illustrative only. Response times, monitoring scope and terms are written into each agreement; nothing here is a service level.</p>
        </div>
      </div>
    </section>
  );
}
