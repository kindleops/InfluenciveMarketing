"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MANAGED } from "@/content/offerings";
import { Segments } from "../controls";
import o from "../optic.module.css";
import { DISCIPLINES, EVENTS, NOW, PHASES, type DisciplineId, type Phase } from "./month";
import s from "./round.module.css";

/*
 * The month as a watchman's dial: four rings, one for each part of the work,
 * and everything that happened standing at its day. The hand comes round to
 * day 14 once, when the dial is seen. What is looked after is the list beside
 * it: choosing a line lights its days on the dial and opens what was found.
 * On a phone it opens in the list, under its own line.
 */

type Chosen = DisciplineId | "all";

/* A month takes 320 of the dial's 360 degrees; the names of the rings stand in the rest. */
const SPAN = 320;
const RING: Record<Phase, number> = {
  monitor: 200,
  maintain: 164,
  optimize: 128,
  evolve: 92,
};
const PHASE_OPTIONS = PHASES.map((p) => ({ key: p.id, label: p.label }));
const angle = (day: number) => ((day - 0.5) / 30) * SPAN - 90;
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)] as const;
};
const arc = (r: number, from: number, to: number) => `M${pt(r, from).join(" ")}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${pt(r, to).join(" ")}`;
const TODAY = angle(NOW + 0.4);
const LAST = angle(30.5);
const HAPPENED = EVENTS.filter((e) => e.day <= NOW);
const SERVICE = Object.fromEntries(MANAGED.map((m) => [m.slug, m.name]));
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const listed = (words: string[]) => words.map((w, i) => `${i === 0 ? "" : i === words.length - 1 ? " and " : ", "}${i ? lower(w) : w}`).join("");

function Dial({ phase, chosen }: { phase: Phase; chosen: Chosen }) {
  return (
    <svg
      className={s.face}
      viewBox="-240 -240 480 480"
      role="img"
      aria-label={`An example month on a dial with four rings: monitor, maintain, optimize and evolve. The hand stands at day ${NOW} of 30, with ${HAPPENED.length} events behind it and ${EVENTS.length - HAPPENED.length} planned.`}
    >
      {Array.from({ length: 30 }, (_, i) => {
        const [x1, y1] = pt(212, angle(i + 1));
        const [x2, y2] = pt(i % 7 === 0 ? 221 : 217, angle(i + 1));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={s.tick} data-past={i + 1 <= NOW || undefined} />;
      })}
      {[1, 7, 14, 21, 30].map((d) => {
        const [x, y] = pt(232, angle(d));
        return (
          <text key={d} x={x} y={y} className={s.day} data-now={d === NOW || undefined} textAnchor="middle" dominantBaseline="central">
            {d}
          </text>
        );
      })}
      {PHASES.map((p) => (
        <g key={p.id} className={s.ring} data-on={p.id === phase || undefined}>
          <path d={arc(RING[p.id], -90, LAST)} className={s.groove} />
          <path d={arc(RING[p.id], -90, TODAY)} className={s.past} pathLength={1} />
          <text x={-9} y={-RING[p.id]} textAnchor="end" dominantBaseline="central">
            {p.label}
          </text>
        </g>
      ))}
      {EVENTS.map((e, i) => {
        const [x, y] = pt(RING[e.phase], angle(e.day + (i % 2) * 0.35));
        const lit = chosen === "all" ? e.day <= NOW : e.d === chosen;
        return <circle key={e.text} cx={x} cy={y} r={lit ? 6.5 : 3.6} className={s.event} style={{ "--day": e.day } as CSSProperties} data-lit={lit || undefined} data-planned={e.day > NOW || undefined} />;
      })}
      <g className={s.hand}>
        <line x1={pt(68, TODAY)[0]} y1={pt(68, TODAY)[1]} x2={pt(219, TODAY)[0]} y2={pt(219, TODAY)[1]} />
        <circle cx={pt(219, TODAY)[0]} cy={pt(219, TODAY)[1]} r="4" />
      </g>
    </svg>
  );
}

/* ---- What was found: one reading for each thing that is looked after -------- */

function Lines({ rows, label }: { rows: [string, ReactNode, "person"?][]; label?: string }) {
  return (
    <ul className={s.lines} role="list" aria-label={label}>
      {rows.map(([a, b, who]) => (
        <li key={a} data-person={who ? "" : undefined}>
          <span>{a}</span>
          <b>{b}</b>
        </li>
      ))}
    </ul>
  );
}

function Amount({ label, value, max, at, note }: { label: string; value: number; max: number; at?: number; note: ReactNode }) {
  return (
    <div className={s.amount}>
      <p>
        <span>{label}</span>
        <b>{note}</b>
      </p>
      <div aria-hidden="true">
        <i style={{ width: `${(value / max) * 100}%` }} />
        {at && <em style={{ left: `${(at / max) * 100}%` }} />}
      </div>
    </div>
  );
}

/** Fourteen days: a quiet stroke for a clean one, a taller one for what needed a second go. */
function Days({ name, note, days }: { name: string; note: string; days: string }) {
  return (
    <div className={s.days}>
      <p>
        <b>{name}</b>
        <span>{note}</span>
      </p>
      <div aria-hidden="true">
        {days.split("").map((x, i) => (
          <i key={i} data-x={x === "o" ? undefined : x} />
        ))}
      </div>
    </div>
  );
}

function Reading({ id }: { id: DisciplineId }) {
  switch (id) {
    case "infra":
      return (
        <>
          <Lines
            label="Releases this month"
            rows={[
              ["Release v42.1", "Live"],
              ["Release v42", "Rolled back"],
              ["Release v41", "Superseded"],
              ["Release v40", "Superseded"],
            ]}
          />
          <Days name="Health checks" note="one alert in 14 days" days="ooooooooaooooo" />
        </>
      );
    case "errors":
      return (
        <Lines
          rows={[
            ["Quote form fails on older Safari", "Closed day 8"],
            ["Slow gallery page", "Fixed day 12"],
            ["Timeout on a partner API", "Watching"],
            ["Dependencies behind latest", "1 held for review"],
          ]}
        />
      );
    case "security":
      return (
        <Lines
          rows={[
            ["Dependency advisories", "1 patched, 1 unreachable"],
            ["Secrets in code", "None exposed"],
            ["Access review", "1 unused key revoked"],
            ["Backup restore test", "Planned day 18"],
          ]}
        />
      );
    case "automation":
      return (
        <>
          <Days name="Invoice sync" note="412 runs, 3 retried" days="oooroooooooooo" />
          <Days name="Order to fulfillment" note="1,208 runs, all clean" days="oooooooooooooo" />
          <Days name="New client onboarding" note="96 runs, 1 replayed" days="ooooooodoooooo" />
        </>
      );
    case "ai":
      return (
        <>
          <Amount label="Golden set, release gate at 45" value={47} max={50} at={45} note="47 of 50 pass" />
          <Amount label="Model spend, on course for 88" value={41} max={100} at={88} note="41 of 100 units" />
          <Lines rows={[["Actions waiting for a person", "3", "person"]]} />
        </>
      );
    case "search":
      return (
        <Lines
          rows={[
            ["Indexed pages", "212 of 218"],
            ["Largest paint, location pages", "1.9 s"],
            ["Cited in assistant answers", "7 of 24 prompts"],
            ["Listing mismatches", "2 open"],
          ]}
        />
      );
    case "growth":
      return (
        <>
          <Amount label="Experiment 07, shorter quote form" value={9} max={21} note="Day 9 of 21" />
          <Lines
            rows={[
              ["Paid campaigns, spend pacing", "On plan"],
              ["Email deliverability", "Passed"],
              ["Content calendar", "6 of 8 approved"],
            ]}
          />
        </>
      );
    case "report":
      return (
        <Lines
          rows={[
            ["Release v42.1 to production", "Approved by you, day 10"],
            ["Budget move between campaigns", "Within agreed rules, day 7"],
            ["Saved filters for the staff list", "Awaiting your approval", "person"],
            ["Monthly report", "Draft due day 26"],
          ]}
        />
      );
  }
}

/** One thing that is looked after: its line, and what was found when it is chosen. */
function Station({ id, name, state, inPhase, chosen, onChoose, children }: { id: Chosen; name: string; state: string; inPhase: boolean; chosen: boolean; onChoose: () => void; children: ReactNode }) {
  return (
    <li className={s.station} data-chosen={chosen || undefined} data-in={inPhase || undefined}>
      <button type="button" aria-expanded={chosen} aria-controls={`round-${id}`} onClick={onChoose}>
        <span>{name}</span>
        <span>{state}</span>
      </button>
      <div id={`round-${id}`} className={s.found}>
        <div>{children}</div>
      </div>
    </li>
  );
}

export function Round() {
  const [phase, setPhase] = useState<Phase>("monitor");
  const [chosen, setChosen] = useState<Chosen>("automation");
  const [seen, setSeen] = useState(false);
  const dial = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dial.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const now = PHASES.find((p) => p.id === phase)!;

  return (
    <div className={`${o.wrap} ${s.round}`} id="console">
      <h2 id="round-title" className={`${o.headline} ${s.head}`}>
        Day {NOW} of an example month
      </h2>

      <div className={s.cycle}>
        <Segments label="The monthly cycle" options={PHASE_OPTIONS} value={phase} onChange={setPhase} wide className={s.phases} />
        <p className={o.body} aria-live="polite">
          <span>{now.line}</span> {now.why}
        </p>
      </div>

      <div className={s.bench}>
        <div ref={dial} className={s.dial} data-seen={seen || undefined}>
          <Dial phase={phase} chosen={chosen} />
          <button type="button" className={s.hub} aria-pressed={chosen === "all"} aria-label={`Day ${NOW} of 30: everything so far`} onClick={() => setChosen("all")}>
            <b>{NOW}</b>
            <span>of 30 days</span>
          </button>
        </div>

        <ul className={s.stations} role="list" aria-label="What is looked after">
          {DISCIPLINES.map((d) => (
            <Station key={d.id} id={d.id} name={d.name} state={d.state} inPhase={d.phases.includes(phase)} chosen={chosen === d.id} onChoose={() => setChosen(d.id)}>
              <Reading id={d.id} />
              <ol className={s.log} role="list">
                {EVENTS.filter((e) => e.d === d.id)
                  .slice(0, 3)
                  .map((e) => (
                    <li key={e.text}>
                      <span>Day {e.day}</span>
                      {e.text}
                    </li>
                  ))}
              </ol>
              <p className={s.why}>{d.why}</p>
              <p className={s.by}>
                <span>{listed(PHASES.filter((p) => d.phases.includes(p.id)).map((p) => p.label))}, delivered by </span>
                {d.services.map((slug, i) => (
                  <span key={slug}>
                    {i > 0 && ", "}
                    <a href={`#${slug}`} className={o.link}>
                      {SERVICE[slug]}
                    </a>
                  </span>
                ))}
              </p>
            </Station>
          ))}
          <Station id="all" name="Everything so far" state={`${HAPPENED.length} events`} inPhase chosen={chosen === "all"} onChoose={() => setChosen("all")}>
            <ol className={`${s.log} ${s.whole}`} role="list" tabIndex={0} aria-label="Everything so far, most recent first">
              {[...HAPPENED].reverse().map((e) => (
                <li key={e.text}>
                  <span>
                    Day {e.day}, {e.time}
                  </span>
                  {e.text}
                </li>
              ))}
            </ol>
          </Station>
        </ul>
      </div>

      <p className={`${o.fine} ${s.terms}`}>An invented business at example.com, not customer data. Response times, monitoring scope and terms are written into each agreement; nothing here is a service level.</p>
    </div>
  );
}
