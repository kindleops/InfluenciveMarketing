"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSimulation, type Step } from "@/components/demo/sim";
import s from "./homeservices.module.css";

/*
 * Home services world: a night-shift dispatch board for a fictional heating
 * and plumbing company. Every time, drive minute and dollar on screen comes
 * from one schedule model below (plan → stops → lanes), so the board, the
 * map, the capacity bars and the summaries always agree.
 */

/* ---- The model ----------------------------------------------------------- */

type TechId = "dana" | "marco" | "priya";
type Pt = [number, number]; // grid column, row (stops sit at intersections)
type Skill = "HVAC" | "Plumbing";
type Job = { id: string; name: string; work: string; at: Pt; dur: number; win: [number, number]; skill: Skill; price: number };
type Plan = Record<TechId, string[]>;
type Stop = { id: string; from: Pt; drive: number; depart: number; arrive: number; start: number; end: number };
type Lane = { tech: TechId; stops: Stop[]; back: number; work: number; drive: number };
type Scenario = "heat" | "pipe";

const DAY = 480; // 8:00 to 4:00, minutes
const TECHS: { id: TechId; name: string; skills: Skill[]; truck: string }[] = [
  { id: "dana", name: "Dana R.", skills: ["HVAC"], truck: "T-01" },
  { id: "marco", name: "Marco L.", skills: ["Plumbing"], truck: "T-02" },
  { id: "priya", name: "Priya S.", skills: ["HVAC", "Plumbing"], truck: "T-03" },
];
const AVE = ["Mill Ln", "Ash St", "Birch St", "Cedar St", "Dove St", "Elm St"];
const STR = ["Harbor Rd", "Kiln Ave", "Orchard Ave", "Station Rd"];
const DEPOT: Pt = [0, 3];
const X = (c: number) => 30 + 70 * c;
const Y = (r: number) => 30 + 60 * r;
/** Drive minutes along the street grid: 7 min a block east–west, 6 north–south. */
const mins = (a: Pt, b: Pt) => (Math.abs(a[0] - b[0]) * 70 + Math.abs(a[1] - b[1]) * 60) / 10;
const addr = ([c, r]: Pt) => `${AVE[c]} & ${STR[r]}`;
/** The board's clock: one working day, 8 to 4, so no am or pm. */
const hour = (m: number) => ((7 + Math.floor(m / 60)) % 12) + 1;
const hhmm = (m: number) => `${hour(m)}:${String(Math.floor(m) % 60).padStart(2, "0")}`;
const win = (j: Job) => `${hhmm(j.win[0])}–${hhmm(j.win[1])}`;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const num = (n: number) => n.toLocaleString("en-US");

function plan(p: Plan): Record<TechId, Lane> {
  const out = {} as Record<TechId, Lane>;
  for (const t of TECHS) {
    let at: Pt = DEPOT;
    let clock = 0;
    const stops: Stop[] = [];
    for (const id of p[t.id]) {
      const j = JOBS[id];
      const drive = mins(at, j.at);
      const arrive = clock + drive;
      const start = Math.max(arrive, j.win[0]);
      stops.push({ id, from: at, drive, depart: clock, arrive, start, end: start + j.dur });
      clock = start + j.dur;
      at = j.at;
    }
    const back = mins(at, DEPOT);
    out[t.id] = { tech: t.id, stops, back, work: stops.reduce((a, x) => a + JOBS[x.id].dur, 0), drive: stops.reduce((a, x) => a + x.drive, 0) + back };
  }
  return out;
}
const used = (l: Record<TechId, Lane>) => TECHS.reduce((a, t) => a + l[t.id].work + l[t.id].drive, 0);
const driveOf = (l: Record<TechId, Lane>) => TECHS.reduce((a, t) => a + l[t.id].drive, 0);
const findStop = (l: Record<TechId, Lane>, id: string) => {
  for (const t of TECHS) {
    const st = l[t.id].stops.find((x) => x.id === id);
    if (st) return { tech: t.id, st };
  }
  return null;
};

/** Where a truck is at minute `t`: on site, waiting, driving (along the streets) or at the depot. */
function truckAt(lane: Lane, t: number): { x: number; y: number; state: "depot" | "drive" | "site" } {
  const leg = (a: Pt, b: Pt, f: number) => {
    const dx = Math.abs(X(b[0]) - X(a[0]));
    const dy = Math.abs(Y(b[1]) - Y(a[1]));
    const d = (dx + dy) * f;
    if (d <= dx) return { x: X(a[0]) + Math.sign(X(b[0]) - X(a[0])) * d, y: Y(a[1]) };
    return { x: X(b[0]), y: Y(a[1]) + Math.sign(Y(b[1]) - Y(a[1])) * (d - dx) };
  };
  for (const st of lane.stops) {
    const to = JOBS[st.id].at;
    if (t < st.depart) break;
    if (t < st.arrive) return { ...leg(st.from, to, (t - st.depart) / Math.max(1, st.drive)), state: "drive" };
    if (t < st.end) return { x: X(to[0]), y: Y(to[1]), state: "site" };
  }
  const last = lane.stops[lane.stops.length - 1];
  if (last && t < last.end + lane.back) return { ...leg(JOBS[last.id].at, DEPOT, (t - last.end) / lane.back), state: "drive" };
  if (last && t >= last.end) return { x: X(DEPOT[0]), y: Y(DEPOT[1]), state: "depot" };
  return { x: X(DEPOT[0]), y: Y(DEPOT[1]), state: "depot" };
}

/** The street path a lane drives: depot → each stop → depot, east–west first. */
function routePath(lane: Lane, off: number) {
  const pts: Pt[] = [DEPOT, ...lane.stops.map((x) => JOBS[x.id].at), DEPOT];
  let d = `M${X(pts[0][0]) + off} ${Y(pts[0][1]) + off}`;
  for (let i = 1; i < pts.length; i++) d += ` H${X(pts[i][0]) + off} V${Y(pts[i][1]) + off}`;
  return d;
}
const OFF: Record<TechId, number> = { dana: -3, marco: 0, priya: 3 };

/* ---- The story ----------------------------------------------------------- */

const STEPS: Step[] = [
  { id: "board", label: "The day’s board at 8:40", ms: 3200 },
  { id: "call", label: "A call is captured and classified", ms: 3400 },
  { id: "web", label: "A web booking picks an open window", ms: 3200 },
  { id: "missed", label: "A missed call: text-back held for approval", ms: 3600 },
  { id: "approve", label: "A person approves; the customer replies", ms: 3400 },
  { id: "book", label: "Three jobs booked into real capacity", ms: 3800 },
  { id: "route", label: "Technicians routed; the morning runs", ms: 5200 },
  { id: "emergency", label: "Emergency call at 10:12", ms: 3600 },
  { id: "replan", label: "The route re-plans; knock-on effects shown", ms: 4600 },
  { id: "close", label: "The emergency job is closed on site", ms: 4400 },
  { id: "invoice", label: "Invoice sent; review template held for approval", ms: 3600 },
  { id: "follow", label: "Review request approved; follow-up scheduled", ms: 3600 },
];
const NEW_JOBS = ["ferreira", "alvarez", "duarte"];
const CALL = 132; // 10:12

export function Experience() {
  const sim = useSimulation(STEPS);
  const [sc, setSc] = useState<Scenario>("heat");
  const [mine, setMine] = useState({ text: false, review: false });
  const i = sim.index;
  const p = sim.progress;
  useEffect(() => {
    if (i < 4 && mine.text) setMine((m) => ({ ...m, text: false }));
    if (i < 11 && mine.review) setMine((m) => ({ ...m, review: false }));
  }, [i, mine]);

  const S = SCEN[sc];
  const lanes = i < 5 ? L_PRE : i < 8 ? L_BASE : S.lanes;
  const em = JOBS[S.job];
  const emStop = findStop(S.lanes, S.job)!;
  const clock = [40, 41, 44, 47, 49 + 4 * p, 55, 58 + (CALL - 1 - 58) * p, CALL, CALL + 1, CALL + 1 + (emStop.st.end - CALL - 1) * p, emStop.st.end + 2, emStop.st.end + 17][i];
  const step = STEPS[i];
  const approver = (k: "text" | "review") => (mine[k] ? "you" : k === "text" ? "J. Ortiz, dispatcher" : "R. Hale, office");

  return (
    <section ref={sim.ref} className={`${s.world} ${s.exp}`} aria-label="Dispatch board simulation: Alder & Pike Heating and Plumbing, a fictional company" data-demo="">
      <header className={s.xHead}>
        <Mark />
        <div className={s.xBrand}>
          <b>Alder &amp; Pike Heating · Plumbing</b>
          <span>Dispatch board · fictional company · example data</span>
        </div>
        <div className={s.xClock} aria-label={`Simulated time ${hhmm(clock)}`}>
          <span>Thu</span>
          <b>{hhmm(clock)}</b>
        </div>
      </header>

      <div className={s.xRibbon}>
        <p className={s.xNow}>
          <span className={s.xStepN}>{String(i + 1).padStart(2, "0")}/12</span>
          <span className={s.xStepT}>{step.label}</span>
        </p>
        <div className={s.xScen} role="radiogroup" aria-label="Emergency call to add">
          <span aria-hidden="true">Emergency</span>
          {(["heat", "pipe"] as Scenario[]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={sc === k} onClick={() => setSc(k)}>
              {SCEN[k].tag}
            </button>
          ))}
        </div>
      </div>

      <div className={s.xMain}>
        <Queue i={i} sc={sc} lanes={lanes} />
        <div className={s.xMap}>
          <MapView lanes={lanes} clock={clock} routes={i >= 6} ghost={i >= 8 ? L_BASE : undefined} pending={pendingPins(i)} emergency={i >= 7 ? { at: em.at, live: i === 7 } : undefined} showJobs={jobsOn(i, sc)} label={`Neighborhood map at ${hhmm(clock)}: depot, job stops${i >= 6 ? " and technician routes" : ""}.`} keyed={i >= 8 ? sc : "base"} />
        </div>
        <div className={s.xDetail} tabIndex={0} role="region" aria-label="Step detail (scrollable)" key={`${i}-${sc}`}>
          <Detail i={i} sc={sc} clock={clock} approver={approver} go={sim.go} approve={(k) => setMine((m) => ({ ...m, [k]: true }))} />
        </div>
      </div>

      <Board lanes={lanes} clock={clock} sc={sc} i={i} />

      <footer className={s.xFoot}>
        <ol className={s.xRail} aria-label="Steps">
          {STEPS.map((st, n) => (
            <li key={st.id}>
              <button type="button" onClick={() => sim.go(n)} aria-current={n === i ? "step" : undefined} aria-label={`Step ${n + 1}: ${st.label}`} data-state={n < i ? "done" : n === i ? "now" : "next"}>
                {String(n + 1).padStart(2, "0")}
                {n === i && sim.playing && <i style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
        <div className={s.xCtl}>
          <span className={s.sr} aria-live="polite" data-demo-step="">
            {sim.playing ? "" : `Step ${i + 1}: ${step.label}`}
          </span>
          <button type="button" onClick={sim.prev} disabled={i === 0} aria-label="Previous step">
            <Ico d="M10 3 5 8l5 5" />
          </button>
          {!sim.reduced && (
            <button type="button" data-primary="" onClick={sim.toggle} aria-label={sim.playing ? "Pause" : sim.done ? "Play again" : "Play"}>
              {sim.playing ? <Ico d="M5 3v10M11 3v10" /> : <Ico d="M5 3l8 5-8 5z" fill />}
            </button>
          )}
          <button type="button" onClick={sim.next} disabled={i >= STEPS.length - 1} aria-label="Next step">
            <Ico d="m6 3 5 5-5 5" />
          </button>
          <button type="button" onClick={sim.replay} aria-label="Replay from the start">
            <Ico d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
          </button>
        </div>
        <p className={s.xNote}>Simulation · fictional company · example data · nothing here is live</p>
      </footer>
    </section>
  );
}

const pendingPins = (i: number): Pt[] => (i < 1 || i >= 5 ? [] : [JOBS.ferreira.at, ...(i >= 2 ? [JOBS.alvarez.at] : []), ...(i >= 4 ? [JOBS.duarte.at] : [])]);
const jobsOn = (i: number, sc: Scenario) => (i < 5 ? Object.keys(JOBS).filter((k) => !NEW_JOBS.includes(k) && !EMERGENCIES.includes(k)) : i < 8 ? BASE_IDS : [...BASE_IDS, SCEN[sc].job]);

/* ---- Demand queue ----------------------------------------------------------- */

function Queue({ i, sc, lanes }: { i: number; sc: Scenario; lanes: Record<TechId, Lane> }) {
  const where = (id: string) => {
    const f = findStop(lanes, id);
    return f ? `${TECHS.find((t) => t.id === f.tech)!.name} · ${hhmm(f.st.start)}` : "";
  };
  const em = SCEN[sc];
  const items: { k: string; show: boolean; ico: ReactNode; t: string; who: string; need: string; pill: string; tone: string }[] = [
    { k: "call", show: i >= 1, ico: <IcoPhone />, t: "8:41", who: "R. Ferreira · call", need: "Water heater leaking at the base", pill: i >= 5 ? `Booked → ${where("ferreira")}` : "Captured · classified", tone: i >= 5 ? "ok" : "info" },
    { k: "web", show: i >= 2, ico: <IcoWeb />, t: "8:44", who: "L. Alvarez · website", need: "Furnace tune-up, picked 10–12", pill: i >= 5 ? `Booked → ${where("alvarez")}` : "Window held", tone: i >= 5 ? (i >= 8 && sc === "heat" ? "moved" : "ok") : "info" },
    { k: "missed", show: i >= 3, ico: <IcoMissed />, t: "8:47", who: "T. Duarte · missed call", need: i >= 4 ? "Replied: low water pressure" : "Text-back drafted", pill: i >= 5 ? `Booked → ${where("duarte")}` : i >= 4 ? "Text sent · replied 8:53" : "Held for approval", tone: i >= 5 ? "ok" : i >= 4 ? "info" : "held" },
    { k: "em", show: i >= 7, ico: <IcoSiren />, t: "10:12", who: `${JOBS[em.job].name} · emergency`, need: em.need, pill: i >= 8 ? `Dispatched → ${where(em.job)}` : "P1 · finding a technician", tone: "em" },
  ];
  return (
    <div className={s.xQueue}>
      <h3 className={s.xLabel} id="hs-queue">Incoming demand</h3>
      <div className={s.qList} role="list" aria-labelledby="hs-queue">
      {items.map((it) =>
        it.show ? (
          <div key={it.k} role="listitem" className={s.qCard} data-tone={it.tone}>
            <span className={s.qIco} aria-hidden="true">
              {it.ico}
            </span>
            <span className={s.qWho}>
              <time>{it.t}</time> {it.who}
            </span>
            <span className={s.qNeed}>{it.need}</span>
            <span className={s.qPill}>{it.pill}</span>
          </div>
        ) : (
          <div key={it.k} role="listitem" className={s.qCard} data-empty="">
            <span className={s.qEmpty}>{it.k === "em" ? "Emergency line · quiet" : "Line open"}</span>
          </div>
        ),
      )}
      </div>
    </div>
  );
}

/* ---- Map ------------------------------------------------------------------ */

function MapView({
  lanes,
  clock,
  routes,
  ghost,
  pending = [],
  emergency,
  showJobs,
  label,
  only,
  keyed,
  comet,
}: {
  lanes: Record<TechId, Lane>;
  clock: number;
  routes: boolean;
  ghost?: Record<TechId, Lane>;
  pending?: Pt[];
  emergency?: { at: Pt; live: boolean };
  showJobs: string[];
  label: string;
  only?: TechId;
  keyed?: string;
  comet?: boolean;
}) {
  const owner = (id: string) => findStop(lanes, id);
  return (
    <svg className={s.map} viewBox="0 0 410 240" role="img" aria-label={label}>
      <rect width="410" height="240" className={s.mGround} />
      {BLOCKS.map(([c, r, kind], n) => (
        <g key={n}>
          <rect x={X(c) + 7} y={Y(r) + 7} width="56" height="46" rx="5" className={kind === "park" ? s.mPark : kind === "school" ? s.mSchool : s.mBlock} />
          {kind === "homes" && [0, 1, 2, 3, 4, 5].map((h) => <rect key={h} x={X(c) + 12 + (h % 3) * 17} y={Y(r) + 12 + Math.floor(h / 3) * 20} width="12" height="14" rx="2" className={s.mHome} />)}
        </g>
      ))}
      {AVE.map((_, c) => (
        <line key={`a${c}`} x1={X(c)} x2={X(c)} y1="0" y2="240" className={s.mStreet} />
      ))}
      {STR.map((_, r) => (
        <line key={`s${r}`} x1="0" x2="410" y1={Y(r)} y2={Y(r)} className={s.mStreet} />
      ))}
      {STR.map((n, r) => (
        <text key={n} x="404" y={Y(r) + 12} className={s.mName} textAnchor="end">
          {n}
        </text>
      ))}
      <g className={s.mDepot}>
        <rect x={X(DEPOT[0]) - 9} y={Y(DEPOT[1]) - 9} width="18" height="18" rx="4" />
        <text x={X(DEPOT[0]) + 13} y={Y(DEPOT[1]) + 20}>
          Depot
        </text>
      </g>
      {routes && ghost && TECHS.map((t) => (routePath(ghost[t.id], OFF[t.id]) !== routePath(lanes[t.id], OFF[t.id]) ? <path key={`g${t.id}`} d={routePath(ghost[t.id], OFF[t.id])} className={s.mGhost} data-tech={t.id} /> : null))}
      {routes &&
        TECHS.map((t) => (
          <path key={`${t.id}-${keyed}-${only ?? ""}`} d={routePath(lanes[t.id], OFF[t.id])} className={s.mRoute} data-tech={t.id} data-dim={only && only !== t.id ? "" : undefined} pathLength={1} />
        ))}
      {comet && only && <path d={routePath(lanes[only], OFF[only])} className={s.mComet} data-tech={only} pathLength={100} key={`c${only}`} />}
      {pending.map((at, n) => (
        <g key={`p${n}`} className={s.mPending}>
          <circle cx={X(at[0]) + 9} cy={Y(at[1]) - 9} r="7" />
          <text x={X(at[0]) + 9} y={Y(at[1]) - 6} textAnchor="middle">
            ?
          </text>
        </g>
      ))}
      {showJobs.map((id) => {
        const j = JOBS[id];
        const o = owner(id);
        if (!o) return null;
        const done = clock >= o.st.end;
        return <circle key={id} cx={X(j.at[0]) + 9} cy={Y(j.at[1]) - 9} r="5.5" className={s.mPin} data-tech={o.tech} data-done={done ? "" : undefined} data-dim={only && only !== o.tech ? "" : undefined} />;
      })}
      {emergency && (
        <g className={s.mEm} data-live={emergency.live ? "" : undefined}>
          <circle cx={X(emergency.at[0]) + 9} cy={Y(emergency.at[1]) - 9} r="12" className={s.mEmRing} />
          <circle cx={X(emergency.at[0]) + 9} cy={Y(emergency.at[1]) - 9} r="6.5" />
        </g>
      )}
      {TECHS.filter((t) => !only || only === t.id).map((t) => {
        const pos = truckAt(lanes[t.id], clock);
        return (
          <g key={`t${t.id}`} className={s.mTruck} data-tech={t.id} data-state={pos.state} transform={`translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)})`}>
            <rect x="-8" y="-5.5" width="16" height="11" rx="3" />
            <text y="2.6" textAnchor="middle">
              {t.truck.slice(-1)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---- Board ------------------------------------------------------------------ */

function Board({ lanes, clock, sc, i }: { lanes: Record<TechId, Lane>; clock: number; sc: Scenario; i: number }) {
  const S = SCEN[sc];
  const highlight = i === 5 ? NEW_JOBS : i === 8 || i === 9 ? [S.job, ...S.changed] : [];
  const pct = (m: number) => `${(m / DAY) * 100}%`;
  const wrap = useRef<HTMLDivElement>(null);
  const at = useRef(clock);
  at.current = clock;
  // On a narrow screen the board scrolls: bring "now" into view at each step.
  useEffect(() => {
    const el = wrap.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const plate = 142;
    const x = plate + (el.scrollWidth - plate - 14) * (at.current / DAY);
    el.scrollLeft = Math.max(0, x - el.clientWidth * 0.55);
  }, [i]);
  return (
    <div ref={wrap} className={s.xBoardWrap} tabIndex={0} role="region" aria-label="Day schedule by technician (scrollable)">
      <div className={s.xBoard}>
        <div className={s.bAxis} aria-hidden="true">
          <span />
          <div>
            {[0, 60, 120, 180, 240, 300, 360, 420, 480].map((m) => (
              <i key={m} style={{ left: pct(m) }}>
                {hour(m)}
              </i>
            ))}
          </div>
        </div>
        {TECHS.map((t) => {
          const l = lanes[t.id];
          const u = l.work + l.drive;
          return (
            <div key={t.id} className={s.bLane} data-tech={t.id}>
              <div className={s.bPlate}>
                <b>{t.name}</b>
                <span>
                  {t.truck} · {t.skills.join(" + ")}
                </span>
                <span className={s.bCap} role="img" aria-label={`${u} of ${DAY} minutes used`}>
                  <i style={{ width: pct(u) }} />
                </span>
                <small>
                  {u}/{DAY} min
                </small>
              </div>
              <ol className={s.bTrack} aria-label={`${t.name} schedule`}>
                {l.stops.map((st) => (
                  <li key={`d-${st.id}`} className={s.bDrive} style={{ left: pct(st.depart), width: pct(st.drive) }} aria-hidden="true" />
                ))}
                {l.stops.map((st) => {
                  const j = JOBS[st.id];
                  const state = clock >= st.end ? "done" : clock >= st.start ? "live" : "plan";
                  const hl = highlight.includes(st.id);
                  return (
                    <li key={st.id} className={s.bJob} data-state={state} data-hl={hl ? "" : undefined} data-em={EMERGENCIES.includes(st.id) ? "" : undefined} style={{ left: pct(st.start), width: pct(j.dur) }}>
                      {hl && <span className={s.bWin} style={{ left: `${((j.win[0] - st.start) / j.dur) * 100}%`, width: `${((j.win[1] - j.win[0]) / j.dur) * 100}%` }} aria-hidden="true" />}
                      <b>{j.name}</b>
                      <span>
                        {hhmm(st.start)} · {j.work}
                      </span>
                    </li>
                  );
                })}
                <li className={s.bBack} style={{ left: pct(l.stops[l.stops.length - 1].end), width: pct(l.back) }} aria-label={`Back to depot, ${l.back} min drive`} />
              </ol>
            </div>
          );
        })}
        <span className={s.bNowLine} style={{ "--x": clock / DAY } as CSSProperties} aria-hidden="true">
          <em>{hhmm(clock)}</em>
        </span>
      </div>
    </div>
  );
}

/* ---- Step detail ------------------------------------------------------------ */

/** A step's action button: optionally records the visitor's approval, then moves the run. Module-level so it keeps its identity (and focus) across renders. */
function Act({ to, children, k, go, approve }: { to: number; children: ReactNode; k?: "text" | "review"; go: (n: number) => void; approve: (k: "text" | "review") => void }) {
  return (
    <button
      type="button"
      className={s.dAct}
      onClick={() => {
        if (k) approve(k);
        go(to);
      }}
    >
      {children}
    </button>
  );
}

function Detail({ i, sc, clock, approver, go, approve }: { i: number; sc: Scenario; clock: number; approver: (k: "text" | "review") => string; go: (n: number) => void; approve: (k: "text" | "review") => void }) {
  const S = SCEN[sc];
  const em = JOBS[S.job];
  const emAt = findStop(S.lanes, S.job)!;
  const emTech = TECHS.find((t) => t.id === emAt.tech)!;
  const invTotal = S.invoice.reduce((a, [, v]) => a + v, 0);

  if (i === 0) {
    return (
      <Panel kicker="Capacity · 8:40" title="8 jobs on the board">
        <CapRows lanes={L_PRE} />
        <Sum rows={[["Work", `${num(sum(L_PRE, "work"))} min`], ["Drive", `${driveOf(L_PRE)} min`], ["Used", `${num(used(L_PRE))} of ${num(DAY * 3)} min`]]} />
      </Panel>
    );
  }
  if (i === 1) {
    const j = JOBS.ferreira;
    return (
      <Panel kicker="Call captured · 8:41" title="R. Ferreira · 3 min 12 s">
        <Facts rows={[["Source", "Local listing → tracked number"], ["Said", "“Water heater is leaking at the base. It’s 12 years old.”"], ["Classified", `${j.work} · ${j.skill}`], ["Estimate", `${j.dur} min on site · ${usd(j.price)}`], ["Window asked", `Morning · ${win(j)}`], ["Address", addr(j.at)]]} />
      </Panel>
    );
  }
  if (i === 2) {
    const j = JOBS.alvarez;
    return (
      <Panel kicker="Web booking · 8:44" title={`L. Alvarez · ${j.work}`}>
        <p className={s.dP}>Only windows with real capacity are offered, based on skill, drive time and the jobs already booked.</p>
        <ul className={s.dSlots}>
          {[["8:00–10:00", "full"], ["10:00–12:00", "picked"], ["12:00–2:00", "open"], ["2:00–4:00", "open"]].map(([w, st]) => (
            <li key={w} data-st={st}>
              {w}
              <span>{st}</span>
            </li>
          ))}
        </ul>
        <Facts rows={[["Price", `${usd(j.price)} fixed`], ["Address", addr(j.at)], ["Confirmation", "Email + text, 8:44"]]} />
      </Panel>
    );
  }
  if (i === 3) {
    return (
      <Panel kicker="Missed call · 8:47" title="T. Duarte · both lines busy">
        <div className={s.dSms} data-held="">
          <small>Draft text-back · to (555) 010-0187</small>
          Hi, it’s Alder &amp; Pike. We’re sorry we missed you. Reply with what’s going on and we’ll find you a time today, or book at alderpike.example.com/book
        </div>
        <p className={s.dHold}>Held for approval · nothing is sent until a person approves it</p>
        <Act go={go} approve={approve} to={4} k="text">
          Approve and send
        </Act>
      </Panel>
    );
  }
  if (i === 4) {
    const j = JOBS.duarte;
    return (
      <Panel kicker="Text-back · 8:49" title="Approved, sent, answered">
        <div className={s.dSms}>
          <small>Sent 8:49 · approved by {approver("text")}</small>
          Hi, it’s Alder &amp; Pike. We’re sorry we missed you…
        </div>
        <div className={s.dSms} data-in="">
          <small>Reply · 8:53</small>
          Low water pressure upstairs since yesterday. Any time after 9.
        </div>
        <Facts rows={[["Classified", `${j.work} · ${j.skill} · ${j.dur} min`], ["Window", `${win(j)} · ${usd(j.price)}`]]} />
        <Act go={go} approve={approve} to={5}>Book all three</Act>
      </Panel>
    );
  }
  if (i === 5) {
    return (
      <Panel kicker="Booked · 8:55" title="Three jobs, real capacity">
        <ul className={s.dChecks}>
          {NEW_JOBS.map((id) => {
            const f = findStop(L_BASE, id)!;
            const j = JOBS[id];
            const t = TECHS.find((x) => x.id === f.tech)!;
            return (
              <li key={id} data-tech={f.tech}>
                <b>
                  {j.name} → {t.name} {hhmm(f.st.start)}
                </b>
                <span>
                  ✓ {j.skill} · ✓ inside {win(j)} · {f.st.drive} min drive
                </span>
              </li>
            );
          })}
        </ul>
        <Sum rows={[["Capacity used", `${num(used(L_PRE))} → ${num(used(L_BASE))} min`], ["Free", `${num(DAY * 3 - used(L_BASE))} min`], ["Booked today", usd(BASE_IDS.reduce((a, k) => a + JOBS[k].price, 0))]]} />
      </Panel>
    );
  }
  if (i === 6) {
    return (
      <Panel kicker={`Routes published · 8:58 → ${hhmm(clock)}`} title="Every truck has its day">
        <ul className={s.dRoutes}>
          {TECHS.map((t) => {
            const l = L_BASE[t.id];
            return (
              <li key={t.id} data-tech={t.id}>
                <b>{t.name}</b>
                <span>
                  {l.stops.length} stops · {l.drive} min drive · depot {hhmm(l.stops[l.stops.length - 1].end + l.back)}
                </span>
              </li>
            );
          })}
        </ul>
        <Sum rows={[["Drive, all trucks", `${driveOf(L_BASE)} min`], ["Drive model", "7 min a block E–W, 6 N–S"]]} />
        <Act go={go} approve={approve} to={7}>Add the emergency call</Act>
      </Panel>
    );
  }
  if (i === 7) {
    return (
      <Panel kicker="Emergency · 10:12" title={`${em.name} · ${S.tag}`} em>
        <Facts rows={S.triage} />
        <ul className={s.dCands}>
          {S.cands.map((c) => (
            <li key={c.tech} data-ok={c.eta != null ? "" : undefined} data-pick={c.tech === emAt.tech ? "" : undefined}>
              <b>{TECHS.find((t) => t.id === c.tech)!.name}</b>
              <span>{c.eta != null ? `free ${hhmm(c.free!)} · ETA ${hhmm(c.eta)}` : `not qualified · ${em.skill}`}</span>
            </li>
          ))}
        </ul>
      </Panel>
    );
  }
  if (i === 8) {
    return (
      <Panel kicker="Re-planned · 10:13" title={`${emTech.name} takes it · ETA ${hhmm(emAt.st.start)}`}>
        <ul className={s.dDiff}>
          {S.diff.map((d) => (
            <li key={d.id} data-kind={d.kind}>
              <b>{d.kind === "new" ? "+" : d.kind === "moved" ? "⇄" : "→"}</b>
              <span>{d.text}</span>
            </li>
          ))}
        </ul>
        <p className={s.dP}>Considered and rejected: {S.rejected}</p>
        <Sum rows={[["Windows missed", "0"], ["Drive", `${driveOf(L_BASE)} → ${driveOf(S.lanes)} min`], ["Capacity used", `${num(used(L_BASE))} → ${num(used(S.lanes))} min`]]} />
        <Act go={go} approve={approve} to={9}>Run to the job close</Act>
      </Panel>
    );
  }
  if (i === 9) {
    return (
      <Panel kicker={`On site ${hhmm(emAt.st.start)}–${hhmm(emAt.st.end)}`} title={`${emTech.name} closes the job`}>
        <Facts rows={[["Work done", S.done], ["Parts", `${S.invoice[2][0]} · from truck stock`], ["Photos", "3 attached"], ["Signature", "Customer signed on the phone"], ["Status", clock >= emAt.st.end ? "Closed" : "In progress"]]} />
      </Panel>
    );
  }
  if (i === 10) {
    return (
      <Panel kicker={`Invoice #1042 · ${hhmm(emAt.st.end + 2)}`} title={`${em.name} · ${usd(invTotal)}`}>
        <table className={s.dInv}>
          <tbody>
            {S.invoice.map(([k, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td>{usd(v)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Total · pay link sent by text</th>
              <td>{usd(invTotal)}</td>
            </tr>
          </tbody>
        </table>
        <div className={s.dSms} data-held="">
          <small>Review request template</small>
          Thanks for having {emTech.name.split(" ")[0]} out today. If we did right by you, would you leave a short review? alderpike.example.com/r
        </div>
        <Act go={go} approve={approve} to={11} k="review">
          Approve template
        </Act>
      </Panel>
    );
  }
  return (
    <Panel kicker={`After the job · ${hhmm(emAt.st.end + 17)}`} title="Closed loop, nothing forgotten">
      <ul className={s.dChecks}>
        <li data-tech="ok">
          <b>Review request · approved by {approver("review")}</b>
          <span>Sends at 5:30 pm by text, once</span>
        </li>
        <li data-tech="ok">
          <b>Invoice #1042 · {usd(invTotal)}</b>
          <span>Pay link sent {hhmm(emAt.st.end + 2)} · awaiting payment</span>
        </li>
        <li data-tech="ok">
          <b>Seasonal follow-up · {S.follow[0]}</b>
          <span>{S.follow[1]}</span>
        </li>
      </ul>
      <Sum rows={[["Jobs today", `${BASE_IDS.length + 1}`], ["Booked today", usd(BASE_IDS.reduce((a, k) => a + JOBS[k].price, 0) + invTotal)], ["Capacity used", `${num(used(S.lanes))} of ${num(DAY * 3)} min`]]} />
    </Panel>
  );
}

const sum = (l: Record<TechId, Lane>, k: "work" | "drive") => TECHS.reduce((a, t) => a + l[t.id][k], 0);

function Panel({ kicker, title, children, em }: { kicker: string; title: string; children: ReactNode; em?: boolean }) {
  return (
    <div className={s.dPanel} data-em={em ? "" : undefined}>
      <p className={s.dKick}>{kicker}</p>
      <h3 className={s.dTitle}>{title}</h3>
      {children}
    </div>
  );
}
function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className={s.dFacts}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
function Sum({ rows }: { rows: [string, string][] }) {
  return (
    <dl className={s.dSum}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
function CapRows({ lanes }: { lanes: Record<TechId, Lane> }) {
  return (
    <ul className={s.dCap}>
      {TECHS.map((t) => {
        const l = lanes[t.id];
        return (
          <li key={t.id} data-tech={t.id}>
            <b>{t.name}</b>
            <span>
              {l.stops.length} jobs · {l.work} work + {l.drive} drive
            </span>
            <i style={{ "--w": `${((l.work + l.drive) / DAY) * 100}%` } as CSSProperties} aria-hidden="true" />
          </li>
        );
      })}
    </ul>
  );
}

/* ---- Hero ----------------------------------------------------------------- */

export function Hero() {
  const [tech, setTech] = useState<TechId>("dana");
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const now = 112; // 9:52
  const pct = (m: number) => `${(m / DAY) * 100}%`;
  const t = TECHS.find((x) => x.id === tech)!;
  const l = L_BASE[tech];
  return (
    <div ref={ref} className={`${s.world} ${s.hero}`} data-run={run ? "" : undefined}>
      <div className={s.hHead}>
        <span className={s.hLive} aria-hidden="true" />
        <span>Dispatch · Thursday</span>
        <b>{hhmm(now)}</b>
      </div>
      <div className={s.hMap}>
        <MapView lanes={L_BASE} clock={now} routes showJobs={BASE_IDS} only={tech} comet label={`Example neighborhood map: ${t.name}'s route, ${l.stops.length} stops and ${l.drive} minutes of driving.`} />
        <span className={s.hTag}>Example data</span>
      </div>
      <div className={s.hBoard}>
        <div className={s.hAxis} aria-hidden="true">
          {[0, 120, 240, 360, 480].map((m) => (
            <i key={m} style={{ left: pct(m) }}>
              {hour(m)}
            </i>
          ))}
        </div>
        {TECHS.map((x, n) => (
          <div key={x.id} className={s.hLane} data-tech={x.id} data-on={x.id === tech ? "" : undefined}>
            <button type="button" aria-pressed={x.id === tech} onClick={() => setTech(x.id)} aria-label={`Show ${x.name}'s route`}>
              <b>{x.name}</b>
              <span>{x.skills.map((k) => (k === "Plumbing" ? "PLB" : k)).join("+")}</span>
            </button>
            <div className={s.hTrack} aria-hidden="true">
              {L_BASE[x.id].stops.map((st, k) => (
                <i key={st.id} data-done={now >= st.end ? "" : undefined} style={{ left: pct(st.start), width: pct(JOBS[st.id].dur), animationDelay: `${300 + n * 120 + k * 90}ms` } as CSSProperties}>
                  <em>{JOBS[st.id].name}</em>
                </i>
              ))}
              <span className={s.hNow} style={{ left: pct(now) }} />
            </div>
          </div>
        ))}
      </div>
      <p className={s.hFoot}>
        <span>{BASE_IDS.length} jobs</span>
        <span>
          {num(used(L_BASE))}/{num(DAY * 3)} min booked
        </span>
        <span>{driveOf(L_BASE)} drive min</span>
      </p>
    </div>
  );
}

/* ---- Icons ------------------------------------------------------------------ */

function Ico({ d, fill }: { d: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" data-fill={fill ? "" : undefined}>
      <path d={d} />
    </svg>
  );
}
const IcoPhone = () => <Ico d="M4 2h2.5l1 3-1.5 1a7 7 0 0 0 4 4l1-1.5 3 1V12a2 2 0 0 1-2 2A11 11 0 0 1 2 4a2 2 0 0 1 2-2z" />;
const IcoWeb = () => <Ico d="M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12" />;
const IcoMissed = () => <Ico d="M4 2h2.5l1 3-1.5 1a7 7 0 0 0 4 4l1-1.5 3 1V12a2 2 0 0 1-2 2A11 11 0 0 1 2 4a2 2 0 0 1 2-2zM10 2l4 4M14 2l-4 4" />;
const IcoSiren = () => <Ico d="M4 12V8a4 4 0 0 1 8 0v4M2.5 12h11v2h-11zM8 1v1.5M2.5 4l1 1M13.5 4l-1 1" />;
function Mark() {
  return (
    <svg className={s.xMark} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="7" />
      <path d="M7 18h10v-6h3l2 3v3h-2M7 18v-7h10M9.5 20.5a1.5 1.5 0 1 0 0-.1M19.5 20.5a1.5 1.5 0 1 0 0-.1" />
    </svg>
  );
}

/* ---- Example data (fictional) ---------------------------------------------- */

const JOBS: Record<string, Job> = {
  okafor: { id: "okafor", name: "Okafor", work: "Furnace tune-up", at: [2, 3], dur: 60, win: [0, 120], skill: "HVAC", price: 129 },
  brandt: { id: "brandt", name: "Brandt", work: "Heat pump repair", at: [3, 2], dur: 60, win: [60, 180], skill: "HVAC", price: 285 },
  alvarez: { id: "alvarez", name: "Alvarez", work: "Furnace tune-up", at: [5, 1], dur: 60, win: [120, 240], skill: "HVAC", price: 129 },
  nguyen: { id: "nguyen", name: "Nguyen", work: "Thermostat install", at: [4, 3], dur: 45, win: [300, 420], skill: "HVAC", price: 245 },
  hollis: { id: "hollis", name: "Hollis", work: "Drain clearing", at: [1, 1], dur: 60, win: [0, 120], skill: "Plumbing", price: 189 },
  ferreira: { id: "ferreira", name: "Ferreira", work: "Water heater replacement", at: [2, 0], dur: 150, win: [60, 180], skill: "Plumbing", price: 1840 },
  kowalski: { id: "kowalski", name: "Kowalski", work: "Leak repair", at: [4, 0], dur: 60, win: [300, 420], skill: "Plumbing", price: 165 },
  mensah: { id: "mensah", name: "Mensah", work: "Boiler service", at: [1, 2], dur: 75, win: [0, 120], skill: "HVAC", price: 175 },
  duarte: { id: "duarte", name: "Duarte", work: "Low pressure diagnosis", at: [3, 1], dur: 45, win: [60, 180], skill: "Plumbing", price: 145 },
  haddad: { id: "haddad", name: "Haddad", work: "Tankless heater flush", at: [4, 2], dur: 60, win: [180, 300], skill: "Plumbing", price: 160 },
  lindgren: { id: "lindgren", name: "Lindgren", work: "Heat pump service", at: [5, 2], dur: 60, win: [240, 360], skill: "HVAC", price: 195 },
  esposito: { id: "esposito", name: "Esposito", work: "No heat · furnace", at: [3, 3], dur: 90, win: [CALL, CALL + 120], skill: "HVAC", price: 412 },
  quinn: { id: "quinn", name: "Quinn", work: "Burst pipe", at: [3, 0], dur: 90, win: [CALL, CALL + 120], skill: "Plumbing", price: 390 },
};
const EMERGENCIES = ["esposito", "quinn"];

const PRE: Plan = { dana: ["okafor", "brandt", "nguyen"], marco: ["hollis", "kowalski"], priya: ["mensah", "haddad", "lindgren"] };
const BASE: Plan = { dana: ["okafor", "brandt", "alvarez", "nguyen"], marco: ["hollis", "ferreira", "kowalski"], priya: ["mensah", "duarte", "haddad", "lindgren"] };
const L_PRE = plan(PRE);
const L_BASE = plan(BASE);
const BASE_IDS = Object.values(BASE).flat();

/** Candidates for the emergency: when each qualified technician is free at or after 10:12, and their ETA. */
function candidates(job: string) {
  const j = JOBS[job];
  return TECHS.map((t) => {
    if (!t.skills.includes(j.skill)) return { tech: t.id, free: null, eta: null };
    const cur = L_BASE[t.id].stops.find((x) => x.start <= CALL && CALL < x.end) ?? L_BASE[t.id].stops.find((x) => x.start > CALL);
    const free = cur ? Math.max(CALL, cur.end) : CALL;
    const from = cur ? JOBS[cur.id].at : DEPOT;
    return { tech: t.id, free, eta: free + mins(from, j.at) };
  });
}

function diffOf(next: Record<TechId, Lane>, job: string) {
  const out: { id: string; kind: "new" | "moved" | "pushed"; text: string }[] = [];
  const nm = (id: TechId) => TECHS.find((t) => t.id === id)!.name;
  const n = findStop(next, job)!;
  out.push({ id: job, kind: "new", text: `${JOBS[job].name} → ${nm(n.tech)} ${hhmm(n.st.start)}–${hhmm(n.st.end)}` });
  for (const id of BASE_IDS) {
    const a = findStop(L_BASE, id)!;
    const b = findStop(next, id)!;
    if (a.tech !== b.tech) out.push({ id, kind: "moved", text: `${JOBS[id].name} moves ${nm(a.tech)} → ${nm(b.tech)}, ${hhmm(b.st.start)} · inside ${win(JOBS[id])}` });
    else if (a.st.start !== b.st.start) out.push({ id, kind: "pushed", text: `${JOBS[id].name} ${hhmm(a.st.start)} → ${hhmm(b.st.start)} · inside ${win(JOBS[id])} · new ETA texted` });
  }
  return out;
}

function scenario(cfg: { job: string; tag: string; need: string; plan: Plan; alt: Plan; triage: [string, string][]; done: string; part: [string, number]; follow: [string, string] }) {
  const lanes = plan(cfg.plan);
  const alt = plan(cfg.alt);
  const diff = diffOf(lanes, cfg.job);
  const late = TECHS.flatMap((t) => alt[t.id].stops.filter((x) => x.start > JOBS[x.id].win[1]).map((x) => ({ ...x, tech: t.id })))[0];
  const rejected = late
    ? `${JOBS[late.id].name} stays with ${TECHS.find((t) => t.id === late.tech)!.name} → arrives ${hhmm(late.start)}, after the ${win(JOBS[late.id])} window.`
    : (() => {
        const moved = BASE_IDS.find((id) => findStop(alt, id)!.tech !== findStop(lanes, id)!.tech)!;
        const to = TECHS.find((t) => t.id === findStop(alt, moved)!.tech)!.name;
        return `${JOBS[moved].name} moves to ${to} → ${driveOf(alt)} min of driving (+${driveOf(alt) - driveOf(lanes)}) for the same windows.`;
      })();
  const em = findStop(lanes, cfg.job)!;
  const labor = Math.round((JOBS[cfg.job].dur / 60) * 118);
  const invoice: [string, number][] = [["Emergency service call", 149], [`Labor · ${JOBS[cfg.job].dur / 60} h at $118`, labor], cfg.part];
  if (invoice.reduce((a, [, v]) => a + v, 0) !== JOBS[cfg.job].price) throw new Error("invoice ≠ price");
  return { ...cfg, lanes, diff, rejected, changed: diff.filter((d) => d.kind !== "new").map((d) => d.id), cands: candidates(cfg.job), invoice, em };
}

const SCEN: Record<Scenario, ReturnType<typeof scenario>> = {
  heat: scenario({
    job: "esposito",
    tag: "No heat",
    need: "No heat since 6 am · furnace",
    plan: { dana: ["okafor", "brandt", "esposito", "nguyen"], marco: ["hollis", "ferreira", "kowalski"], priya: ["mensah", "duarte", "alvarez", "haddad", "lindgren"] },
    alt: { dana: ["okafor", "brandt", "esposito", "alvarez", "nguyen"], marco: ["hollis", "ferreira", "kowalski"], priya: ["mensah", "duarte", "haddad", "lindgren"] },
    triage: [["Heat", "None since 6 am · indoor 56°F"], ["Gas smell", "No (asked first)"], ["Priority", "P1 · same morning · HVAC"], ["Address", addr([3, 3])]],
    done: "Failed hot-surface igniter replaced; heat restored",
    part: ["Hot-surface igniter", 86],
    follow: ["Spring cooling check", "Reminder week of April 12, 2027 · text, then email"],
  }),
  pipe: scenario({
    job: "quinn",
    tag: "Burst pipe",
    need: "Burst pipe under the kitchen sink",
    plan: { dana: ["okafor", "brandt", "alvarez", "nguyen"], marco: ["hollis", "ferreira", "kowalski"], priya: ["mensah", "duarte", "quinn", "haddad", "lindgren"] },
    alt: { dana: ["okafor", "brandt", "alvarez", "nguyen"], marco: ["hollis", "ferreira", "haddad", "kowalski"], priya: ["mensah", "duarte", "quinn", "lindgren"] },
    triage: [["Water", "Shut off at the main, guided on the call"], ["Damage", "Kitchen floor wet · no ceiling below"], ["Priority", "P1 · same morning · Plumbing"], ["Address", addr([3, 0])]],
    done: "Split supply line cut out and re-joined; pressure tested",
    part: ["PEX repair kit + fittings", 64],
    follow: ["Pre-freeze pipe check", "Reminder week of October 18, 2027 · text, then email"],
  }),
};

/** Map blocks between the streets: [column, row, kind]. */
const BLOCKS: [number, number, "homes" | "park" | "school" | "plain"][] = [
  [0, 0, "homes"], [1, 0, "homes"], [2, 0, "park"], [3, 0, "homes"], [4, 0, "homes"],
  [0, 1, "homes"], [1, 1, "school"], [2, 1, "homes"], [3, 1, "homes"], [4, 1, "plain"],
  [0, 2, "plain"], [1, 2, "homes"], [2, 2, "homes"], [3, 2, "park"], [4, 2, "homes"],
];
