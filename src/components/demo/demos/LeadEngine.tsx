"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, Status, StepRail, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./leadengine.module.css";

/*
 * Marketing automation: one inbound lead, followed over fourteen days.
 *
 * Everything on screen is derived from one deterministic engine, `build()`:
 * the lead's behaviour (page views, clicks, a webinar), the scoring model
 * (fit points plus intent points that decay by 0.9 a day), the lifecycle
 * rules, routing, the SLA and the follow-up sequence. The visitor's inputs
 * (marketing consent, the enrichment outcome, every weight and the threshold,
 * a reply or a booking at the current moment) change the configuration, and
 * the score history, lifecycle, routing, sequence, CRM diff and log all
 * follow from it. Steps are milestones on a clock measured in days; playing
 * a step moves the clock from the previous milestone to this one.
 */

type Kind = "page" | "pricing" | "webinar" | "click";
type FitKey = "size" | "role" | "industry";
type WKey = FitKey | Kind;
type Weights = Record<WKey, number> & { threshold: number };
type Exit = { kind: "reply" | "book"; at: number };
type Cfg = { consent: boolean; enrichOk: boolean; w: Weights; exit: Exit };
type Side = "life" | "seq" | "crm" | "log";
type Center = "model" | "leads";
type Focus = "capture" | "enrich" | "score" | "chart" | "side";

const DAY = 86400;
const at = (dd: number, h: number, m: number, sec = 0) => dd * DAY + h * 3600 + m * 60 + sec;
const CAPTURE = at(0, 9, 14);
const START = at(0, 9, 6);
const ENROL = at(0, 9, 15);
const DECAY = 0.9;
const SLA = 2 * 3600;
const RESPONSE = 47 * 60;
const SPAN = 14 * DAY;
const DEFAULT_EXIT: Exit = { kind: "reply", at: at(10, 15, 10) };
const DEFAULT_W: Weights = { size: 15, role: 15, industry: 10, page: 2, pricing: 10, webinar: 20, click: 5, threshold: 65 };

const STEPS: (Step & { side: Side; focus: Focus })[] = [
  { id: "capture", label: "Capture the lead", ms: 3400, side: "log", focus: "capture" },
  { id: "enrich", label: "Enrich the company", ms: 3000, side: "log", focus: "enrich" },
  { id: "score", label: "Score fit and intent", ms: 3000, side: "life", focus: "score" },
  { id: "enrol", label: "Reply and enrol", ms: 2800, side: "seq", focus: "side" },
  { id: "nurture", label: "Nurture over days", ms: 4400, side: "seq", focus: "chart" },
  { id: "decay", label: "Intent decays", ms: 4400, side: "log", focus: "chart" },
  { id: "mql", label: "Marketing-qualified", ms: 3200, side: "life", focus: "chart" },
  { id: "route", label: "Route to an owner", ms: 3200, side: "life", focus: "side" },
  { id: "sla", label: "Respond within SLA", ms: 3800, side: "life", focus: "side" },
  { id: "exit", label: "Reply stops the sequence", ms: 4400, side: "seq", focus: "side" },
  { id: "sync", label: "Sync the CRM record", ms: 3600, side: "crm", focus: "side" },
];

/* ---- Formatting (deterministic: a fixed calendar, no clock reads) ---------- */

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const pad = (n: number) => String(n).padStart(2, "0");
const dayOf = (t: number) => Math.floor(t / DAY);
const hm = (t: number) => {
  const r = Math.floor(t) % DAY;
  return `${pad(Math.floor(r / 3600))}:${pad(Math.floor((r % 3600) / 60))}`;
};
const secs = (t: number) => Math.floor(t) % 60;
const stamp = (t: number) => `D${dayOf(t)} ${hm(t)}${dayOf(t) === 0 && secs(t) ? `:${pad(secs(t))}` : ""}`;
const dateOf = (dd: number) => new Date(Date.UTC(2026, 10, 23 + dd));
const clock = (t: number) => {
  const dt = dateOf(dayOf(t));
  return `Day ${dayOf(t)} · ${WD[dayOf(t) % 7]} ${dt.getUTCDate()} ${dt.getUTCMonth() === 10 ? "Nov" : "Dec"} · ${hm(t)} UTC`;
};
const iso = (t: number) => `${dateOf(dayOf(t)).toISOString().slice(0, 10)}T${hm(t)}:${pad(secs(t))}Z`;
const span = (sec: number) => (sec >= 3600 ? `${Math.floor(sec / 3600)}h ${pad(Math.floor((sec % 3600) / 60))}m` : `${Math.floor(sec / 60)}m`);

/* ---- The scoring model ------------------------------------------------------ */

type Ev = { t: number; kind: Kind; n: number };
type FitEv = { t: number; key: FitKey };
type Part = { n: number; raw: number; pts: number };
type Score = { fit: number; intent: number; total: number; parts: Record<WKey, Part> };

function scoreOf(fit: FitEv[], ev: Ev[], w: Weights, t: number): Score {
  const parts = Object.fromEntries(RULES.map((r) => [r.key, { n: 0, raw: 0, pts: 0 }])) as Record<WKey, Part>;
  for (const f of fit) if (f.t <= t) parts[f.key] = { n: 1, raw: w[f.key], pts: w[f.key] };
  for (const e of ev) {
    if (e.t > t) continue;
    const p = parts[e.kind];
    p.n += e.n;
    p.raw += w[e.kind] * e.n;
    p.pts += Math.round(w[e.kind] * e.n * DECAY ** (dayOf(t) - dayOf(e.t)));
  }
  const fitPts = parts.size.pts + parts.role.pts + parts.industry.pts;
  const intent = parts.page.pts + parts.pricing.pts + parts.webinar.pts + parts.click.pts;
  return { fit: fitPts, intent, total: fitPts + intent, parts };
}

/* ---- The engine --------------------------------------------------------------- */

type Item = { t: number; text: string; tone: Tone; meta?: string };
type RowSt = "planned" | "scheduled" | "sent" | "suppressed" | "cancelled" | "waiting" | "skipped";

function build(c: Cfg) {
  const { consent, enrichOk, w, exit } = c;
  const row = (id: string) => SEQ.find((r) => r.id === id)!;
  const sent = (id: string) => row(id).kind === "op" || (consent && row(id).kind === "email" && row(id).at < exit.at);
  const acts = ACTS.filter((a) => !a.via || sent(a.via));
  const enrichAt = enrichOk ? CAPTURE + 2 : at(1, 2, 0);
  const enrichDone = enrichOk ? CAPTURE + 2 : CAPTURE + 11;
  const scoredAt = enrichDone + 1;
  const fit: FitEv[] = [{ t: CAPTURE, key: "role" }, { t: enrichAt, key: "size" }, { t: enrichAt, key: "industry" }];
  const ev: Ev[] = acts.map((a) => ({ t: Math.max(a.at, CAPTURE), kind: a.kind, n: a.n }));
  const score = (t: number) => scoreOf(fit, ev, w, t);
  const project = (now: number, t: number) => scoreOf(fit.filter((f) => f.t <= now), ev.filter((e) => e.t <= now), w, t).total;
  const nights = Array.from({ length: 14 }, (_, k) => (k + 1) * DAY);
  const changes = [...new Set([...fit.map((f) => f.t), ...ev.map((e) => e.t), ...nights])].sort((a, b) => a - b);

  // Lifecycle: a score crossing or a hand-raise qualifies; contact permission gates the handoff.
  const crossed = changes.find((x) => x <= exit.at && score(x).total >= w.threshold);
  const mqlBy: "score" | "hand-raise" = crossed != null ? "score" : "hand-raise";
  const mqlAt = crossed ?? exit.at;
  const handoff = consent ? mqlAt : exit.at;
  const routeAt = handoff + 2;
  const known = enrichAt <= handoff;
  const owner = known ? OWNERS[1] : OWNERS[2];
  const sqlAt = routeAt + RESPONSE;
  const taskMade = routeAt < exit.at;
  const crmAt = scoredAt + 1;
  const ms = [CAPTURE, enrichDone, scoredAt, ENROL, at(3, 23, 59), at(8, 16, 39), mqlAt, routeAt, sqlAt, exit.at];
  const T = ms.reduce<number[]>((a, m, k) => [...a, k ? Math.max(a[k - 1], m) : m], []);
  T.push(T[9] + 5);
  const why = exit.kind === "reply" ? "lead replied" : "meeting booked";

  const rowState = (r: Row, t: number): [RowSt, string] => {
    if (t < ENROL) return ["planned", "starts at capture"];
    if (r.kind === "op") return t >= r.at ? ["sent", "transactional · sent with or without consent"] : ["scheduled", ""];
    const exited = t >= exit.at;
    if (r.kind === "task") {
      if (!taskMade) return exited ? ["skipped", `not created · ${why} first`] : ["waiting", "created at handoff"];
      if (t < routeAt) return ["waiting", "created at handoff"];
      return exited ? ["cancelled", `${why} · ${stamp(exit.at)}`] : ["scheduled", `for ${owner.first}`];
    }
    if (!consent) return ["suppressed", "no marketing consent"];
    if (r.at > exit.at) return exited ? ["cancelled", `${why} · ${stamp(exit.at)}`] : ["scheduled", ""];
    if (t < r.at) return ["scheduled", ""];
    const from = routeAt <= r.at ? ` · from ${owner.first}` : "";
    if (r.click && t >= r.click) return ["sent", `clicked ${stamp(r.click)}${from}`];
    if (r.open && t >= r.open) return ["sent", `opened ${stamp(r.open)}${from}`];
    return ["sent", `delivered${from}`];
  };

  const stageAt = (t: number) => (t >= sqlAt ? "sales_qualified" : t >= mqlAt ? "marketing_qualified" : t >= CAPTURE ? "lead" : "—");
  const record = (t: number): [string, string][] => {
    const seen = [...acts.filter((a) => a.at <= t).map((a) => ({ at: a.at, k: a.kind as string })), ...(t >= exit.at ? [{ at: exit.at, k: exit.kind as string }] : [])];
    const last = seen.sort((a, b) => a.at - b.at).at(-1);
    return [
      ["lifecycle_stage", stageAt(t)],
      ["lead_score", t >= CAPTURE ? String(score(t).total) : "—"],
      ["owner", t >= routeAt ? owner.name : "—"],
      ["marketing_consent", String(consent)],
      ["original_source", "paid_social / fm-guide-q4"],
      ["employees", t >= enrichAt ? String(FIRMO.employees) : "—"],
      ["industry", t >= enrichAt ? FIRMO.industry : "—"],
      ["territory", t >= enrichAt ? FIRMO.territory : "—"],
      ["mql_at", t >= mqlAt ? stamp(mqlAt) : "—"],
      ["sql_at", t >= sqlAt ? stamp(sqlAt) : "—"],
      ["sequence", !consent ? "not_enrolled" : t >= exit.at ? `exited_${exit.kind === "reply" ? "replied" : "booked"}` : "active"],
      ["last_engagement", last ? `${last.k} ${stamp(last.at)}` : "—"],
    ];
  };
  const before = record(crmAt);
  const changedAt = (t: number) => record(t).filter(([, v], k) => v !== before[k][1]).length;

  // The run log: every line is a consequence of the configuration above.
  const L: Item[] = [];
  const add = (t: number, text: string, tone: Tone = "ok", meta?: string) => L.push({ t, text, tone, meta });
  add(at(0, 9, 12), "Anonymous visitor: 3 page views (landing, services, about)", "idle", "cookie");
  add(CAPTURE, `Form submitted on /guides/work-order-intake · marketing email: ${consent ? "yes" : "no"}`, "info", "capture");
  add(CAPTURE, "Source recorded: first touch organic search (D−3) · conversion paid_social / fm-guide-q4", "idle", "utm");
  add(CAPTURE, "Earlier page views stitched to the lead", "ok", `+${w.page * 3}`);
  if (enrichOk) add(CAPTURE + 2, `Enriched: ${FIRMO.employees} employees · ${FIRMO.industry} · ${FIRMO.hq}`, "ok", "184 ms");
  else {
    add(CAPTURE + 4, "Enrichment attempt 1 timed out after 2 s", "err", "retry 1 s");
    add(CAPTURE + 7, "Enrichment attempt 2 timed out after 2 s", "err", "retry 2 s");
    add(CAPTURE + 11, "Attempt 3 timed out: firmographic fields left empty, never guessed", "warn", "queued");
    add(enrichAt, `Nightly retry succeeded: ${FIRMO.employees} employees · ${FIRMO.industry}`, "ok", `fit +${w.size + w.industry}`);
  }
  const s0 = score(scoredAt);
  add(scoredAt, `Scored ${s0.total} = fit ${s0.fit} + intent ${s0.intent} · stage: lead`, "info", "model v4");
  add(crmAt, `CRM contact ${LEAD.crm} created`, "ok", "POST 201");
  add(ENROL, "Operational email sent: “Your guide: Work-order intake playbook”", "ok", "transactional");
  add(ENROL + 1, consent ? "Enrolled in “Guide follow-up” · 8 steps over 16 days" : "Not enrolled in marketing steps: no marketing consent", consent ? "info" : "warn", consent ? "sequence" : "consent");
  for (const r of SEQ) if (r.kind === "email" && sent(r.id)) add(r.at, `Sent “${r.title}”${routeAt <= r.at ? ` as ${owner.first}` : ""}`, "ok", "email");
  const open = row("s4").open!;
  if (sent("s4")) add(open, "Opened “Checklist: scoping an intake workflow”", "idle", "+0");
  for (const a of acts.slice(1)) add(a.at, a.what, "ok", `+${w[a.kind] * a.n}`);
  for (const n of nights) {
    const a = score(n - 1).total;
    const b = scoreOf(fit, ev.filter((e) => e.t < n), w, n).total;
    if (n <= SPAN && n > CAPTURE && b < a) add(n, `Nightly decay: ${a} → ${b}`, "idle", `−${a - b}`);
  }
  add(exit.at, exit.kind === "reply" ? `${LEAD.first} replied: “Thanks, could we talk next week about our six sites?”` : `${LEAD.first} booked a call for D${dayOf(exit.at) + 1} 10:00 from the email link`, "info", exit.kind);
  const pending = SEQ.filter((r) => rowState(r, exit.at)[0] === "cancelled");
  add(exit.at, pending.length ? `Exit rule matched: ${pending.length} pending step${pending.length > 1 ? "s" : ""} stand down` : "Exit rule matched: nothing pending to cancel", "warn", "exit");
  for (const r of pending) add(exit.at, `Cancelled “${r.title}” (was ${stamp(r.at)})`, "warn", "cancelled");
  add(mqlAt, mqlBy === "score" ? `Score ${score(mqlAt).total} ≥ ${w.threshold}: marketing-qualified` : `Hand-raise (${exit.kind === "reply" ? "reply" : "booking"}): marketing-qualified`, "info", "MQL");
  if (!consent && mqlBy === "score" && mqlAt < exit.at) add(mqlAt + 1, "Handoff held: no contact permission until a hand-raise", "warn", "held");
  add(routeAt, `Routed to ${owner.name} · ${known ? "territory Northeast, Owen Park at capacity" : "territory unknown, inbound pool"}`, "info", "route");
  add(routeAt, `SLA started: first response within ${span(SLA)}`, "idle", "SLA");
  if (taskMade) add(routeAt + 1, `Owner task created for ${owner.first}: “${row("s6").title}”`, "idle", "task");
  add(sqlAt, `${owner.first} accepted the lead after ${span(RESPONSE)}: sales-qualified`, "ok", "SQL");
  add(T[10], `CRM record synced: ${changedAt(T[10])} fields changed`, "ok", "PATCH 200");
  const log = L.map((x, k) => ({ ...x, k })).sort((a, b) => a.t - b.t || a.k - b.k);

  const peak = Math.max(...changes.map((x) => score(x).total), w.threshold);
  const yMax = Math.max(100, Math.ceil((peak + 10) / 20) * 20);
  return { c, ms, fit, ev, acts, score, project, changes, enrichAt, enrichDone, scoredAt, mqlAt, mqlBy, handoff, routeAt, sqlAt, owner, known, taskMade, T, rowState, record, before, log, yMax, crmAt };
}
type Run = ReturnType<typeof build>;

/* ---- Component ---------------------------------------------------------------- */

export default function LeadEngine() {
  const sim = useSimulation(STEPS);
  const [consent, setConsent] = useState(true);
  const [enrichOk, setEnrichOk] = useState(true);
  const [w, setW] = useState<Weights>(DEFAULT_W);
  const [exit, setExit] = useState<Exit>(DEFAULT_EXIT);
  const [center, setCenter] = useState<Center>("model");
  const [picked, setPicked] = useState<{ tab: Side; at: number } | null>(null);
  const [pin, setPin] = useState<{ i: number; t: number } | null>(null);
  const run = useMemo(() => build({ consent, enrichOk, w, exit }), [consent, enrichOk, w, exit]);

  const i = sim.index;
  const from = i === 0 ? START : run.T[i - 1];
  const pinned = pin && pin.i === i && !sim.playing;
  const t = pinned ? pin.t : from + (run.T[i] - from) * sim.progress;
  useEffect(() => {
    if (pin && (sim.playing || sim.index !== pin.i)) setPin(null);
  }, [pin, sim.playing, sim.index]);

  const side: Side = picked && picked.at === i ? picked.tab : STEPS[i].side;
  const focus = STEPS[i].focus;
  const live = t >= CAPTURE;
  const sc = run.score(t);
  const stage = run.record(t)[0][1];
  const canAct = t >= ENROL + 60 && t < exit.at;
  const act = (kind: Exit["kind"]) => {
    const tt = Math.round(t);
    sim.pause();
    setExit({ kind, at: tt });
    setPin({ i, t: tt });
    setPicked({ tab: "seq", at: i });
  };
  const submit = () => {
    setExit(DEFAULT_EXIT);
    setPin(null);
    setPicked(null);
    sim.replay();
  };

  const stepsView = STEPS.map((st, k) => ({ id: st.id, label: st.label, detail: stamp(k < 10 ? run.ms[k] : run.T[k]) }));
  const status = sim.playing ? `${stamp(t)} · ${STEPS[i].label}` : sim.done && !pinned ? `Sales-qualified · sequence stopped (${exit.kind === "reply" ? "replied" : "booked"})` : `Paused · ${stamp(t)}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? "ok" : "idle";
  const sideTabs: { id: Side; label: string; badge?: string }[] = [
    { id: "life", label: "Lifecycle" },
    { id: "seq", label: "Sequence" },
    { id: "crm", label: "CRM sync" },
    { id: "log", label: "Log", badge: String(run.log.filter((x) => x.t <= t).length) },
  ];

  return (
    <DemoFrame
      label="Marketing automation demonstration: one inbound lead captured, scored, routed and followed up over fourteen days"
      title="lead-engine"
      path={["inbound", LEAD.id]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Enrichment</span>
          <Segmented
            label="Enrichment provider outcome"
            options={[
              { id: "ok", label: "Provider responds" },
              { id: "fail", label: "Provider times out" },
            ]}
            value={enrichOk ? "ok" : "fail"}
            onChange={(v) => setEnrichOk(v === "ok")}
          />
          <span className={s.clock} aria-label={`Simulated time: ${clock(t)}`}>
            {clock(t)}
          </span>
        </>
      }
    >
      <div className={s.strip}>
        <StepRail sim={sim} steps={stepsView} label="Lead timeline milestones" />
      </div>
      <div className={s.grid}>
        <div className={s.colA}>
          <section className={s.card} data-focus={focus === "capture" ? "" : undefined} aria-label="Capture form">
            <header className={s.cardHead}>
              <h4>Capture · guide form</h4>
              <time>{live ? stamp(CAPTURE) : "waiting"}</time>
            </header>
            <dl className={s.form}>
              {[["Name", LEAD.name], ["Work email", LEAD.email], ["Company", LEAD.company], ["Job title", LEAD.title]].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <label className={s.consent}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>
                Email me related guides and event invites <small>optional · unticked by default · wording v3</small>
              </span>
            </label>
            <p className={s.opNote}>The guide itself is an operational email: it is sent either way.</p>
            <ul className={s.source} aria-label="Source attribution">
              <li>
                <b>First touch</b> organic search · D−3 · /blog/work-order-backlog
              </li>
              <li>
                <b>Conversion</b> paid_social · utm_campaign=fm-guide-q4
              </li>
            </ul>
            <button type="button" className={`${d.btn} ${s.submit}`} data-primary="" onClick={submit}>
              Submit the lead
            </button>
          </section>
          <section className={s.card} data-focus={focus === "enrich" ? "" : undefined} aria-label="Enrichment">
            <header className={s.cardHead}>
              <h4>Enrichment</h4>
              <Status tone={!live || t < CAPTURE + 1 ? "idle" : t >= run.enrichAt ? "ok" : t >= run.enrichDone ? "warn" : "run"}>
                {!live ? "waiting" : t >= run.enrichAt ? (enrichOk ? "200 · 184 ms" : "retry ok") : t >= run.enrichDone ? "failed" : "calling"}
              </Status>
            </header>
            <p className={s.provider}>Firmographics API (example provider) · GET /v2/company?domain={FIRMO.domain}</p>
            <dl className={s.firmo}>
              {[["Employees", String(FIRMO.employees)], ["Industry", FIRMO.industry], ["Headquarters", FIRMO.hq], ["Revenue band", FIRMO.revenue], ["Territory (derived)", FIRMO.territory]].map(([k, v]) => (
                <div key={k} data-empty={t < run.enrichAt ? "" : undefined}>
                  <dt>{k}</dt>
                  <dd>{t >= run.enrichAt ? v : live && t >= run.enrichDone ? "unknown" : "—"}</dd>
                </div>
              ))}
            </dl>
            <p className={s.enrichNote} data-tone={!enrichOk && live && t >= CAPTURE + 4 ? (t >= run.enrichAt ? "ok" : "warn") : "idle"}>
              {enrichOk
                ? "Fields carry their source and fetch time. Missing fields score zero; nothing is inferred."
                : !live || t < CAPTURE + 4
                  ? "Timeout 2 s per attempt, 3 attempts, backoff 1 s then 2 s."
                  : t < run.enrichAt
                    ? `3 timeouts. Size and industry score 0 until the nightly retry (D1 02:00); role still scores from the form.`
                    : "Nightly retry filled the fields at D1 02:00; fit points were added then, not back-dated."}
            </p>
          </section>
        </div>

        <div className={s.colB}>
          <div className={s.scoreHead} data-focus={focus === "score" ? "" : undefined}>
            <div className={s.big}>
              <span>Score</span>
              <b>{live ? sc.total : "—"}</b>
            </div>
            <div className={s.split}>
              <span>
                fit <b>{live ? sc.fit : "—"}</b>
              </span>
              <span>
                intent <b>{live ? sc.intent : "—"}</b>
              </span>
              <span>
                threshold <b>{w.threshold}</b>
              </span>
            </div>
            <span className={s.stage} data-tone={stage === "sales_qualified" ? "ok" : stage === "marketing_qualified" ? "info" : "idle"}>
              {stage === "—" ? "anonymous" : stage.replace("_", "-")}
            </span>
          </div>
          <Chart run={run} t={t} focus={focus === "chart"} />
          <Tabs<Center>
            size="sm"
            label="Scoring views"
            tabs={[
              { id: "model", label: "Scoring model" },
              { id: "leads", label: "Leads under this model" },
            ]}
            value={center}
            onChange={setCenter}
          />
          <div className={s.centerBody} role="tabpanel" aria-label={center === "model" ? "Scoring model" : "Leads under this model"}>
            {center === "model" ? <Model run={run} t={t} w={w} setW={setW} /> : <Leads run={run} t={t} w={w} />}
          </div>
        </div>

        <div className={s.colC} data-focus={focus === "side" ? "" : undefined}>
          <Tabs<Side> size="sm" label="Lead record views" tabs={sideTabs} value={side} onChange={(v) => setPicked({ tab: v, at: i })} />
          <div className={s.sideBody} role="tabpanel" aria-label={sideTabs.find((x) => x.id === side)?.label}>
            {side === "life" && <Lifecycle run={run} t={t} />}
            {side === "seq" && <Sequence run={run} t={t} canAct={canAct} act={act} restore={exit !== DEFAULT_EXIT ? () => setExit(DEFAULT_EXIT) : undefined} />}
            {side === "crm" && <Crm run={run} t={t} />}
            {side === "log" && <Log run={run} t={t} />}
          </div>
        </div>
      </div>
      <p className={d.sr}>The clock runs in simulated days. Change the consent box, the enrichment outcome or any scoring weight and every panel recalculates from the same model.</p>
    </DemoFrame>
  );
}

/* ---- Score history ------------------------------------------------------------ */

function Chart({ run, t, focus }: { run: Run; t: number; focus: boolean }) {
  const X = (x: number) => (Math.max(0, Math.min(SPAN, x)) / SPAN) * 1000;
  const Y = (v: number) => 196 - (Math.min(v, run.yMax) / run.yMax) * 186;
  const live = t >= CAPTURE;
  const pts = live ? [...run.changes.filter((c) => c <= t), Math.min(t, SPAN)] : [];
  let tot = "";
  let fit = "";
  pts.forEach((c, k) => {
    const v = run.score(c);
    const x = X(c).toFixed(1);
    tot += k ? ` H${x} V${Y(v.total).toFixed(1)}` : `M${x} ${Y(v.total).toFixed(1)}`;
    fit += k ? ` H${x} V${Y(v.fit).toFixed(1)}` : `M${x} ${Y(v.fit).toFixed(1)}`;
  });
  const close = live ? ` V196 H${X(CAPTURE).toFixed(1)} Z` : "";
  let proj = "";
  if (live && t < SPAN) {
    proj = `M${X(t).toFixed(1)} ${Y(run.score(t).total).toFixed(1)}`;
    for (let n = (dayOf(t) + 1) * DAY; n <= SPAN; n += DAY) proj += ` H${X(n).toFixed(1)} V${Y(run.project(t, n)).toFixed(1)}`;
  }
  const thr = run.c.w.threshold;
  const ticks = [0, run.yMax / 2, run.yMax];
  const mqlOn = t >= run.mqlAt;
  const exitOn = t >= run.c.exit.at;
  const pos = (x: number, v?: number): CSSProperties => ({ left: `${X(x) / 10}%`, ...(v != null && { top: `${Y(v) / 2}%` }) });
  const lanes: { k: Kind; label: string }[] = [
    { k: "page", label: "Pages" },
    { k: "pricing", label: "Pricing" },
    { k: "webinar", label: "Webinar" },
    { k: "click", label: "Clicks" },
  ];
  const summary = live
    ? `Score history: ${run.score(CAPTURE + 3).total} at capture, ${mqlOn ? `marketing-qualified ${stamp(run.mqlAt)} (${run.mqlBy})` : `below ${thr} so far`}, ${run.score(t).total} at ${stamp(t)}.`
    : "Score history: no lead captured yet.";
  return (
    <div className={s.chart} data-focus={focus ? "" : undefined} role="img" aria-label={summary}>
      <div className={s.yAxis} aria-hidden="true">
        {ticks.map((v) => (
          <span key={v} style={{ top: `${Y(v) / 2}%` }}>
            {v}
          </span>
        ))}
      </div>
      <div className={s.plot} aria-hidden="true">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
          {ticks.map((v) => (
            <line key={v} className={s.gridLine} x1="0" x2="1000" y1={Y(v)} y2={Y(v)} />
          ))}
          {Array.from({ length: 13 }, (_, k) => (
            <line key={k} className={s.dayLine} x1={X((k + 1) * DAY)} x2={X((k + 1) * DAY)} y1="0" y2="200" />
          ))}
          {live && <path className={s.aTotal} d={tot + close} />}
          {live && <path className={s.aFit} d={fit + close} />}
          {live && <path className={s.lTotal} d={tot} />}
          {proj && <path className={s.proj} d={proj} />}
          <line className={s.thr} x1="0" x2="1000" y1={Y(thr)} y2={Y(thr)} />
          {exitOn && <line className={s.exitLine} x1={X(run.c.exit.at)} x2={X(run.c.exit.at)} y1="0" y2="200" />}
          {live && <line className={s.now} x1={X(t)} x2={X(t)} y1="0" y2="200" />}
        </svg>
        <span className={s.thrLab} style={{ top: `${Y(thr) / 2}%` }}>
          threshold {thr}
        </span>
        {mqlOn && (
          <span className={s.dot} style={pos(run.mqlAt, run.score(run.mqlAt).total)}>
            <i>MQL</i>
          </span>
        )}
        {exitOn && (
          <span className={s.exitLab} style={pos(run.c.exit.at)}>
            {run.c.exit.kind === "reply" ? "replied" : "booked"}
          </span>
        )}
        <span className={s.legend}>
          <i data-k="fit" /> fit <i data-k="intent" /> intent <i data-k="proj" /> <span>if nothing else happens</span>
        </span>
      </div>
      {lanes.map((l) => (
        <div key={l.k} className={s.lane} aria-hidden="true">
          <span>{l.label}</span>
          <div>
            {run.ev
              .filter((e) => e.kind === l.k)
              .map((e, k) => (
                <i key={k} data-k={l.k} data-on={e.t <= t ? "" : undefined} style={pos(e.t)} />
              ))}
          </div>
        </div>
      ))}
      <div className={s.xAxis} aria-hidden="true">
        <span />
        <div>
          {[0, 2, 4, 6, 8, 10, 12, 14].map((n) => (
            <span key={n} style={pos(n * DAY)}>
              D{n}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---- Scoring model and the other leads --------------------------------------- */

function Model({ run, t, w, setW }: { run: Run; t: number; w: Weights; setW: (w: Weights) => void }) {
  const sc = run.score(t);
  const live = t >= CAPTURE;
  const evidence = (k: WKey) => {
    const p = sc.parts[k];
    if (!live) return "no lead yet";
    if (k === "role") return `${LEAD.title} · form`;
    if (k === "size" || k === "industry") return p.n ? `${k === "size" ? `${FIRMO.employees} employees` : FIRMO.industry} · enriched` : t >= run.enrichDone ? "unknown · scores 0" : "enriching…";
    if (!p.n) return k === "webinar" ? "not attended" : "none yet";
    return `${p.n} × ${w[k]} = ${p.raw} → ${p.pts} after decay`;
  };
  const slider = (key: WKey | "threshold", label: string, min: number, max: number, step: number) => (
    <input
      type="range"
      className={s.range}
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={w[key]}
      style={{ "--fill": `${((w[key] - min) / (max - min)) * 100}%` } as CSSProperties}
      onChange={(e) => setW({ ...w, [key]: Number(e.target.value) })}
    />
  );
  return (
    <div className={s.model} tabIndex={0} role="region" aria-label="Scoring rules and weights (scrollable)">
      {(["fit", "intent"] as const).map((g) => (
        <div key={g} className={s.group}>
          <h5>
            {g === "fit" ? "Fit · who they are" : `Intent · what they do · × ${DECAY} per day`}
            <b>{live ? (g === "fit" ? sc.fit : sc.intent) : "—"}</b>
          </h5>
          {RULES.filter((r) => r.group === g).map((r) => (
            <div key={r.key} className={s.rule} data-zero={live && !sc.parts[r.key].pts ? "" : undefined}>
              <span className={s.ruleName}>
                <span>{r.label}</span>
                <small>{evidence(r.key)}</small>
              </span>
              {slider(r.key, `${r.label} weight`, 0, r.max, r.step)}
              <span className={s.weight}>
                {w[r.key]}
                <small>{r.unit}</small>
              </span>
              <b className={s.pts}>{live ? `+${sc.parts[r.key].pts}` : "—"}</b>
            </div>
          ))}
        </div>
      ))}
      <div className={s.rule} data-thr="">
        <span className={s.ruleName}>
          <span>Qualification threshold</span>
          <small>{live ? `${sc.total} ${sc.total >= w.threshold ? "≥" : "<"} ${w.threshold} now` : "score needed for MQL"}</small>
        </span>
        {slider("threshold", "Qualification threshold", 30, 120, 5)}
        <span className={s.weight}>
          {w.threshold}
          <small>pts</small>
        </span>
        <b className={s.pts}>{live ? sc.total : "—"}</b>
      </div>
    </div>
  );
}

function Leads({ run, t, w }: { run: Run; t: number; w: Weights }) {
  const rows = [
    { name: LEAD.name, co: LEAD.company, sc: run.score(t), you: true },
    ...OTHERS.map((o) => ({
      name: o.name,
      co: o.co,
      you: false,
      sc: scoreOf(
        o.fit.map((key) => ({ t: 0, key })),
        o.ev.map(([dd, kind, n]) => ({ t: at(dd, 11, 0), kind, n })),
        w,
        t,
      ),
    })),
  ];
  const ready = rows.filter((r) => r.sc.total >= w.threshold).length;
  return (
    <div className={s.leads} tabIndex={0} role="region" aria-label="Leads scored by this model (scrollable)">
      <table>
        <caption>
          {ready} of {rows.length} at or above {w.threshold} on {stamp(t)}
        </caption>
        <thead>
          <tr>
            <th>Lead</th>
            <th>Fit</th>
            <th>Intent</th>
            <th>Score</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} data-you={r.you ? "" : undefined}>
              <td>
                {r.name}
                <small>{r.co}</small>
              </td>
              <td>{r.sc.fit}</td>
              <td>{r.sc.intent}</td>
              <td>
                <b>{r.sc.total}</b>
              </td>
              <td>
                <span className={s.chip} data-tone={r.sc.total >= w.threshold ? "info" : "idle"}>
                  {r.sc.total >= w.threshold ? "sales-ready" : "nurture"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.hint}>Same weights, same decay, same clock. Raise intent weights and high-activity, poor-fit leads climb; raise fit weights and the reverse.</p>
    </div>
  );
}

/* ---- Lifecycle, routing and SLA ----------------------------------------------- */

function Lifecycle({ run, t }: { run: Run; t: number }) {
  const { consent, w, exit } = run.c;
  const held = !consent && run.mqlBy === "score" && t >= run.mqlAt && t < exit.at;
  const stages: [string, string, string | null, string][] = [
    ["Subscriber", "opted in to marketing email", consent ? stamp(CAPTURE) : null, consent ? "" : "skipped · no consent"],
    ["Lead", "identified by a form", stamp(CAPTURE), ""],
    ["Marketing-qualified", `score ≥ ${w.threshold} or a hand-raise`, stamp(run.mqlAt), run.mqlBy],
    ["Sales-qualified", "owner accepts within SLA", stamp(run.sqlAt), "accepted"],
  ];
  const reached = [consent && t >= CAPTURE, t >= CAPTURE, t >= run.mqlAt, t >= run.sqlAt];
  const routed = t >= run.routeAt;
  const left = Math.max(0, SLA - Math.max(0, Math.min(t, run.sqlAt) - run.routeAt));
  return (
    <div className={s.life}>
      <ol className={s.stages} aria-label="Lifecycle stages">
        {stages.map(([name, rule, when, note], k) => (
          <li key={name} data-on={reached[k] ? "" : undefined} data-skip={k === 0 && !consent ? "" : undefined}>
            <b>{name}</b>
            <span>{rule}</span>
            <time>{reached[k] ? `${when}${note ? ` · ${note}` : ""}` : k === 0 && !consent && t >= CAPTURE ? note : held && k === 3 ? "held · no permission" : "—"}</time>
          </li>
        ))}
      </ol>
      <pre className={s.rule2} aria-label="Handoff rule">
        {`mql   = score >= ${w.threshold} || handRaise  // reply, booking\nroute = mql && (consent || handRaise)\nsql   = owner accepts within 2h`}
      </pre>
      <div className={s.route} data-on={routed ? "" : undefined} aria-label="Routing decision" role="group">
        <h5>Routing · territory, round-robin, capacity</h5>
        {OWNERS.map((o, k) => {
          const relevant = run.known ? k < 2 : k === 2;
          const chosen = routed && o === run.owner;
          const open = o.open + (chosen ? 1 : 0);
          return (
            <div key={o.name} className={s.owner} data-chosen={chosen ? "" : undefined} data-out={routed && !relevant ? "" : undefined}>
              <span>
                {o.name}
                <small>{o.team}</small>
              </span>
              <i style={{ "--w": `${(open / o.cap) * 100}%` } as CSSProperties} aria-hidden="true" />
              <em>
                {open}/{o.cap}
              </em>
            </div>
          );
        })}
        <p className={s.reason} data-tone={routed ? "info" : "idle"}>
          {!routed
            ? held
              ? "Handoff held: marketing-qualified, but no contact permission until the lead replies or books."
              : "Waiting for a handoff."
            : run.known
              ? `${run.owner.name}: territory Northeast (HQ ${FIRMO.hq}, enriched); Owen Park is at capacity 8/8.`
              : `${run.owner.name}: territory unknown (enrichment pending), so the inbound pool's next in rotation.`}
        </p>
      </div>
      <div className={s.sla} data-tone={!routed ? "idle" : t >= run.sqlAt ? "ok" : "warn"}>
        <span>SLA · first response within {span(SLA)}</span>
        <i style={{ "--w": `${routed ? (left / SLA) * 100 : 100}%` } as CSSProperties} aria-hidden="true" />
        <b>{!routed ? "starts at handoff" : t >= run.sqlAt ? `answered in ${span(RESPONSE)} · ${span(SLA - RESPONSE)} to spare` : `${span(left)} left for ${run.owner.first}`}</b>
      </div>
    </div>
  );
}

/* ---- Follow-up sequence ------------------------------------------------------- */

function Sequence({ run, t, canAct, act, restore }: { run: Run; t: number; canAct: boolean; act: (k: Exit["kind"]) => void; restore?: () => void }) {
  const { exit, consent } = run.c;
  const done = t >= exit.at;
  return (
    <div className={s.seq}>
      <p className={s.seqHead}>
        <b>Guide follow-up</b> · exits on reply, booking or unsubscribe{consent ? "" : " · marketing steps suppressed"}
      </p>
      <ol className={s.rows} aria-label="Sequence steps">
        {SEQ.map((r) => {
          const [st, note] = run.rowState(r, t);
          return (
            <li key={r.id} data-st={st}>
              <time>{stamp(r.at)}</time>
              <span className={s.kind}>{r.kind === "op" ? "Ops" : r.kind === "task" ? "Task" : "Email"}</span>
              <span className={s.title}>
                <span>{r.title}</span>
                <small>{note || " "}</small>
              </span>
              <span className={s.st}>{st}</span>
            </li>
          );
        })}
      </ol>
      <div className={s.acts}>
        <button type="button" className={d.btn} data-primary="" disabled={!canAct} onClick={() => act("reply")}>
          Reply as the lead
        </button>
        <button type="button" className={d.btn} disabled={!canAct} onClick={() => act("book")}>
          Book a call as the lead
        </button>
        <p className={s.actNote}>
          {done ? `${exit.kind === "reply" ? "Replied" : "Booked"} ${stamp(exit.at)}. Step back to an earlier day to act sooner.` : canAct ? `Acts at ${stamp(t)}: every later step stands down.` : "Available once the first email is out."}
          {restore && (
            <button type="button" className={s.link} onClick={restore}>
              Restore Day 10 reply
            </button>
          )}
        </p>
      </div>
    </div>
  );
}

/* ---- CRM diff and log --------------------------------------------------------- */

function Crm({ run, t }: { run: Run; t: number }) {
  const synced = t >= run.T[10];
  const now = run.record(t);
  const changed = now.filter(([, v], k) => v !== run.before[k][1]);
  const wire: Record<string, string | number> = { mql_at: iso(run.mqlAt), sql_at: iso(run.sqlAt), lead_score: run.score(t).total };
  const body = JSON.stringify({ properties: Object.fromEntries(changed.map(([k, v]) => [k, wire[k] ?? v])) }, null, 2);
  return (
    <div className={s.crm} tabIndex={0} role="region" aria-label="CRM record diff (scrollable)">
      <p className={s.crmHead} data-tone={synced ? "ok" : t >= run.crmAt ? "info" : "idle"}>
        {t < run.crmAt ? "No CRM record yet." : synced ? `Synced ${stamp(run.T[10])} · ${changed.length} changed, ${now.length - changed.length} unchanged` : `${changed.length} fields differ from the record created ${stamp(run.crmAt)}`}
      </p>
      <table className={s.diff}>
        <thead>
          <tr>
            <th>
              <span className={d.sr}>Change</span>
            </th>
            <th>Field</th>
            <th>Created</th>
            <th>Now</th>
          </tr>
        </thead>
        <tbody>
          {now.map(([k, v], n) => {
            const was = run.before[n][1];
            const ch = t >= run.crmAt && v !== was;
            return (
              <tr key={k} data-ch={ch ? (was === "—" ? "add" : "mod") : undefined}>
                <td aria-label={ch ? (was === "—" ? "added" : "changed") : "unchanged"}>{ch ? (was === "—" ? "+" : "~") : "="}</td>
                <td>{k}</td>
                <td>{t >= run.crmAt ? was : "—"}</td>
                <td>{v}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <pre className={s.patch} key={synced ? "sent" : "wait"}>
        {synced ? `PATCH https://crm.example.com/v1/contacts/${LEAD.crm}\nidempotency-key: ${LEAD.id}-sync-${changed.length}\n${body}\n→ 200 OK · crm-sync worker` : "// the crm-sync worker sends only the changed fields"}
      </pre>
    </div>
  );
}

function Log({ run, t }: { run: Run; t: number }) {
  const items = run.log.filter((x) => x.t <= t);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [items.length]);
  return (
    <div ref={box} className={s.log} tabIndex={0} role="region" aria-label="Activity log (scrollable)">
      <ol>
        {items.map((x, k) => (
          <li key={k} data-tone={x.tone}>
            <time>{stamp(x.t)}</time>
            <i aria-hidden="true" />
            <span>{x.text}</span>
            {x.meta && <em>{x.meta}</em>}
          </li>
        ))}
      </ol>
      {!items.length && <p className={s.hint}>Nothing yet: the visitor has not arrived.</p>}
    </div>
  );
}

/* ---- Example data (fictional) ------------------------------------------------- */

const LEAD = { id: "lc_4821", crm: "cnt_4821", name: "Jordan Ellis", first: "Jordan", email: "jordan.ellis@brightwater.example.com", company: "Brightwater Property Services", title: "Director of Operations" };
const FIRMO = { employees: 240, industry: "Facilities management", hq: "Hartford, CT", revenue: "$20M–50M", territory: "Northeast", domain: "brightwater.example.com" };

const RULES: { key: WKey; label: string; group: "fit" | "intent"; max: number; step: number; unit: string }[] = [
  { key: "size", label: "Company size 200–2,000", group: "fit", max: 30, step: 5, unit: "pts" },
  { key: "role", label: "Operations or facilities leader", group: "fit", max: 30, step: 5, unit: "pts" },
  { key: "industry", label: "Target industry", group: "fit", max: 30, step: 5, unit: "pts" },
  { key: "page", label: "Page view", group: "intent", max: 5, step: 1, unit: "each" },
  { key: "pricing", label: "Pricing page view", group: "intent", max: 20, step: 2, unit: "each" },
  { key: "webinar", label: "Webinar attended", group: "intent", max: 40, step: 5, unit: "pts" },
  { key: "click", label: "Email click", group: "intent", max: 10, step: 1, unit: "each" },
];

type Row = { id: string; at: number; kind: "op" | "email" | "task"; title: string; click?: number; open?: number };
const SEQ: Row[] = [
  { id: "s1", at: ENROL, kind: "op", title: "Your guide: Work-order intake playbook" },
  { id: "s2", at: at(1, 10, 0), kind: "email", title: "Three intake patterns from the guide", click: at(1, 12, 40) },
  { id: "s3", at: at(3, 10, 0), kind: "email", title: "Invitation: work-order intake webinar", click: at(3, 11, 5) },
  { id: "s4", at: at(7, 10, 0), kind: "email", title: "Checklist: scoping an intake workflow", open: at(7, 14, 12) },
  { id: "s5", at: at(10, 10, 0), kind: "email", title: "How pricing works", click: at(10, 13, 28) },
  { id: "s6", at: at(11, 9, 30), kind: "task", title: "Owner call: pricing questions" },
  { id: "s7", at: at(14, 10, 0), kind: "email", title: "Questions from the webinar" },
  { id: "s8", at: at(16, 10, 0), kind: "email", title: "Worth a 20-minute call?" },
];

// The lead's own behaviour. `via` = only happens if that email was sent.
const ACTS: { at: number; kind: Kind; n: number; what: string; via?: string }[] = [
  { at: at(0, 9, 12), kind: "page", n: 3, what: "3 page views before the form" },
  { at: at(1, 12, 40), kind: "click", n: 1, what: "Clicked “Three intake patterns from the guide”", via: "s2" },
  { at: at(2, 8, 30), kind: "page", n: 2, what: "2 page views (guides, integrations)" },
  { at: at(3, 11, 5), kind: "click", n: 1, what: "Clicked the webinar invitation and registered", via: "s3" },
  { at: at(8, 16, 40), kind: "webinar", n: 1, what: "Attended the webinar (40 min)", via: "s3" },
  { at: at(9, 9, 5), kind: "pricing", n: 1, what: "Viewed the pricing page" },
  { at: at(9, 9, 6), kind: "page", n: 2, what: "2 page views (integrations, security)" },
  { at: at(10, 13, 28), kind: "click", n: 1, what: "Clicked “How pricing works”", via: "s5" },
  { at: at(10, 13, 29), kind: "pricing", n: 1, what: "Viewed the pricing page from the email", via: "s5" },
];

const OWNERS = [
  { name: "Owen Park", first: "Owen", team: "Northeast", open: 8, cap: 8 },
  { name: "Noor Haddad", first: "Noor", team: "Northeast", open: 5, cap: 8 },
  { name: "Lena Fischer", first: "Lena", team: "Inbound pool", open: 3, cap: 8 },
];

const OTHERS: { name: string; co: string; fit: FitKey[]; ev: [number, Kind, number][] }[] = [
  { name: "Callum Whitlock", co: "Kestrel Freight · Head of Operations", fit: ["size", "role", "industry"], ev: [[1, "page", 4], [4, "click", 1], [6, "pricing", 1], [9, "pricing", 1], [9, "page", 2]] },
  { name: "Hana Moreau", co: "Glacier Point Storage · IT Manager", fit: ["size", "industry"], ev: [[2, "webinar", 1], [5, "page", 3], [8, "click", 1], [10, "pricing", 1]] },
  { name: "Tobi Boateng", co: "Marlow Street Clinics · Head of Facilities", fit: ["size", "role", "industry"], ev: [[0, "page", 2]] },
  { name: "Rowan Pike", co: "Pike Street Bakery · Owner", fit: [], ev: [[7, "pricing", 1], [8, "pricing", 1], [9, "pricing", 1], [9, "page", 6], [10, "click", 2]] },
  { name: "Mei Tan", co: "Quarry Lane Schools · Facilities Coordinator", fit: ["size"], ev: [[3, "webinar", 1], [4, "click", 2], [6, "page", 3]] },
];
