"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, EventLog, Inspector, Segmented, Status, StepRail, Tabs, type LogItem, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./paid.module.css";

/*
 * Paid media: one fictional B2B account, Northgate Facilities, run as an
 * operating environment rather than a report. Tracking comes first (which
 * events count, how they reach the networks, what consent changes), then
 * the account is built, then the journeys are attributed, and only then
 * does a budget governor read the attributed conversions and propose
 * moves. Everything is computed from the constants at the bottom of the
 * file: credit always sums to the observed conversions, budgets always sum
 * to the daily budget, and nothing moves on less evidence than the rule.
 */

type Ch = "br" | "fm" | "hv" | "pn" | "vd";
type Model = "last" | "first" | "linear" | "position" | "dda";
type View = "tracking" | "account" | "attribution" | "governor" | "changes";
type Track = "events" | "forwarding" | "consent";
type AcctTab = "targeting" | "ads";
type Consent = "granted" | "denied";
type Rule = { target: number; min: number; max: number };

const STEPS: (Step & { detail: string; view: View; track?: Track; acct?: AcctTab })[] = [
  { id: "events", label: "Define the conversions", detail: "qualified lead, booked call", ms: 4200, view: "tracking", track: "events" },
  { id: "forward", label: "Forward server-side", detail: "Worker · dedup by event id", ms: 5200, view: "tracking", track: "forwarding" },
  { id: "consent", label: "Respect consent", detail: "denied → modelled, labelled", ms: 4000, view: "tracking", track: "consent" },
  { id: "structure", label: "Structure the account", detail: "5 campaigns · naming check", ms: 3800, view: "account", acct: "targeting" },
  { id: "keywords", label: "Target and exclude", detail: "match types · negatives", ms: 4000, view: "account", acct: "targeting" },
  { id: "ads", label: "Write the ads", detail: "variants within limits", ms: 4000, view: "account", acct: "ads" },
  { id: "journeys", label: "Read the journeys", detail: "10 paths · 134 leads", ms: 3600, view: "attribution" },
  { id: "models", label: "Compare models", detail: "credit moves, total holds", ms: 4200, view: "attribution" },
  { id: "rule", label: "Set the budget rule", detail: "target, evidence, step", ms: 3400, view: "governor" },
  { id: "propose", label: "Propose shifts", detail: "a reason per campaign", ms: 4400, view: "governor" },
  { id: "approve", label: "Route for approval", detail: "large moves wait", ms: 4000, view: "changes" },
];

const MODELS: { id: Model; label: string; short: string }[] = [
  { id: "last", label: "Last click", short: "Last" },
  { id: "first", label: "First click", short: "First" },
  { id: "linear", label: "Linear", short: "Linear" },
  { id: "position", label: "Position-based", short: "Position" },
  { id: "dda", label: "Data-driven", short: "Data-dr." },
];

/* ---- Pure functions ----------------------------------------------------- */

const usd = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
const signed = (n: number) => (n > 0 ? `+${usd(n)}` : n < 0 ? usd(n) : "±$0");
const tenth = (t: number) => (t / 10).toFixed(1);

/** Largest-remainder rounding: integers that sum exactly to `total`. */
function apportion(raw: number[], total: number): number[] {
  const fl = raw.map((v) => Math.floor(v + 1e-9));
  const rest = total - fl.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; k < rest; k++) fl[order[k % order.length][1]]++;
  return fl;
}

/** Share of one conversion each touch receives under a model. */
function shares(path: Ch[], m: Model): number[] {
  const n = path.length;
  if (m === "last") return path.map((_, i) => (i === n - 1 ? 1 : 0));
  if (m === "first") return path.map((_, i) => (i === 0 ? 1 : 0));
  if (m === "linear") return path.map(() => 1 / n);
  if (m === "position") return n === 1 ? [1] : n === 2 ? [0.5, 0.5] : path.map((_, i) => (i === 0 || i === n - 1 ? 0.4 : 0.2 / (n - 2)));
  const w = path.reduce((a, c) => a + DDA_W[c], 0);
  return path.map((c) => DDA_W[c] / w);
}

/** Credit per channel in tenths of a conversion; sums to TOTAL_QL × 10. */
function credit(m: Model): Record<Ch, number> {
  const raw: Record<Ch, number> = { br: 0, fm: 0, hv: 0, pn: 0, vd: 0 };
  for (const j of JOURNEYS) shares(j.path, m).forEach((x, i) => (raw[j.path[i]] += x * j.n * 10));
  const r = apportion(CHS.map((c) => raw[c]), TOTAL_QL * 10);
  return Object.fromEntries(CHS.map((c, i) => [c, r[i]])) as Record<Ch, number>;
}

type Line = { ch: Ch; conv: number; cpql: number | null; budget: number; delta: number; want: number; decision: "increase" | "decrease" | "hold"; reason: string };

/** The governor: reallocates a fixed daily budget; never acts below the evidence threshold. */
function govern(cr: Record<Ch, number>, r: Rule) {
  const band = Math.round(r.target * 0.05);
  const lines: Line[] = CHS.map((ch) => {
    const c = CAMP[ch];
    const conv = cr[ch] / 10;
    const cpql = conv > 0 ? c.spend / conv : null;
    const step = Math.round(c.budget * r.max);
    const base = { ch, conv, cpql, budget: c.budget, delta: 0, want: 0, decision: "hold" as const };
    if (conv < r.min || cpql === null) return { ...base, reason: `${conv.toFixed(1)} of ${r.min} conversions: too little evidence to act` };
    if (cpql > r.target + band) return { ...base, want: -Math.min(step, Math.round((c.budget * (cpql - r.target)) / cpql)), reason: "" };
    if (cpql < r.target - band) {
      if (c.lost !== null && c.lost < IS_FLOOR) return { ...base, reason: "Under target, but budget is not limiting impressions: hold" };
      return { ...base, want: Math.min(step, Math.round((c.budget * (r.target - cpql)) / r.target)), reason: "" };
    }
    return { ...base, reason: `Within ${usd(band)} of the target: hold` };
  });
  const cuts = lines.filter((l) => l.want < 0);
  const incs = lines.filter((l) => l.want > 0);
  const sumCut = cuts.reduce((a, l) => a - l.want, 0);
  const sumInc = incs.reduce((a, l) => a + l.want, 0);
  const moved = Math.min(sumCut, sumInc);
  const giveC = moved ? apportion(cuts.map((l) => (-l.want * moved) / sumCut), moved) : cuts.map(() => 0);
  const giveI = moved ? apportion(incs.map((l) => (l.want * moved) / sumInc), moved) : incs.map(() => 0);
  cuts.forEach((l, k) => {
    l.delta = -giveC[k];
    l.decision = l.delta ? "decrease" : "hold";
    l.reason = l.delta
      ? `CPQL ${usd(l.cpql!)} is above the ${usd(r.target)} target: ${usd(l.delta)}/day${l.delta === l.want ? ` (step limit ${usd(-l.want)})` : ` of ${usd(l.want)}, scaled to what others can take`}`
      : "Above target, but no eligible campaign can take the budget: hold";
  });
  incs.forEach((l, k) => {
    l.delta = giveI[k];
    l.decision = l.delta ? "increase" : "hold";
    l.reason = l.delta
      ? `CPQL ${usd(l.cpql!)} is under target and budget limits it: +${usd(l.delta)}/day of +${usd(l.want)} wanted`
      : "Under target, but no campaign released budget (the daily total is fixed): hold";
  });
  const approval = lines.some((l) => Math.abs(l.delta) > APPROVAL_LIMIT);
  return { lines, moved, approval, band, key: `${r.target}-${r.min}-${r.max}` };
}
type Plan = ReturnType<typeof govern>;

/* ---- Component ---------------------------------------------------------- */

export default function CampaignIntelligence() {
  const sim = useSimulation(STEPS);
  const [model, setModel] = useState<Model>("dda");
  const [rule, setRule] = useState<Rule>({ target: 250, min: 15, max: 0.15 });
  const [consent, setConsent] = useState<Consent>("granted");
  const [camp, setCamp] = useState<Ch>("fm");
  const [journey, setJourney] = useState(1);
  const [combo, setCombo] = useState(0);
  const [decision, setDecision] = useState<{ key: string; v: "approved" | "rejected" } | null>(null);
  const [pickView, setPickView] = useState<{ v: View; at: number } | null>(null);
  const [pickTrack, setPickTrack] = useState<{ v: Track; at: number } | null>(null);
  const [pickAcct, setPickAcct] = useState<{ v: AcctTab; at: number } | null>(null);

  const i = sim.index;
  const p = sim.progress;
  // Keep the current step visible in the horizontally scrolling strip (phones); never scrolls the page.
  const railRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = railRef.current;
    const cur = box?.querySelector<HTMLElement>('[aria-current="step"]');
    if (box && cur && box.scrollWidth > box.clientWidth + 4) box.scrollLeft = Math.max(0, cur.offsetLeft - 16);
  }, [i]);
  const step = STEPS[i];
  const view = pickView?.at === i ? pickView.v : step.view;
  const track: Track = pickTrack?.at === i ? pickTrack.v : (step.track ?? (i > 2 ? "consent" : "events"));
  const acct: AcctTab = pickAcct?.at === i ? pickAcct.v : (step.acct ?? (i > 5 ? "ads" : "targeting"));
  const reveal = (at: number) => (i > at ? 1 : i === at ? p : 0);
  const seen = (at: number, n: number) => (i > at ? n : i === at ? portion(n, Math.min(1, p * 1.4)) : 0);

  const allCredit = useMemo(() => Object.fromEntries(MODELS.map((m) => [m.id, credit(m.id)])) as Record<Model, Record<Ch, number>>, []);
  const cr = allCredit[model];
  const plan = useMemo(() => govern(cr, rule), [cr, rule]);
  const proposed = i >= 9;
  const dec = decision?.key === `${plan.key}-${model}` ? decision.v : null;
  const applied = proposed && i >= 10 && plan.moved > 0 && (!plan.approval || dec === "approved");
  const pending = proposed && i >= 10 && plan.moved > 0 && plan.approval && !dec;
  const live = (ch: Ch) => CAMP[ch].budget + (applied ? plan.lines.find((l) => l.ch === ch)!.delta : 0);

  const changeRule = (patch: Partial<Rule>) => {
    setRule((r) => ({ ...r, ...patch }));
    if (sim.index < 9) sim.go(9);
  };
  const decide = (v: "approved" | "rejected") => {
    setDecision({ key: `${plan.key}-${model}`, v });
    if (sim.index < 10) sim.go(10);
  };

  const modelLabel = MODELS.find((m) => m.id === model)!.label;
  const ruleText = `target ${usd(rule.target)} · min ${rule.min} conv · step ${Math.round(rule.max * 100)}%`;
  const doneStatus = plan.moved === 0 ? "No move: budgets unchanged" : pending ? "Change set waiting for approval" : dec === "rejected" ? "Change set rejected" : "Budgets applied · $1,200/day";
  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? doneStatus : `Paused · step ${i + 1}`;
  const statusTone: Tone = sim.playing ? "run" : sim.done ? (pending ? "warn" : dec === "rejected" ? "idle" : "ok") : "idle";

  const views: { id: View; label: string; badge?: string }[] = [
    { id: "tracking", label: "Tracking" },
    { id: "account", label: "Account" },
    { id: "attribution", label: "Attribution" },
    { id: "governor", label: "Budget governor" },
    { id: "changes", label: "Changes", badge: pending ? "1" : undefined },
  ];

  const log: LogItem[] = [
    { t: "09:02", text: <>Conversion <code>qualified_lead</code> set as primary for bidding</>, tone: "ok", meta: "j.okafor" },
    { t: "09:06", text: <>Server-side forwarding live · dedup on <code>event_id</code></>, tone: "ok", meta: "j.okafor" },
    { t: "09:09", text: "Consent defaults: denied until the visitor chooses", tone: "ok", meta: "j.okafor" },
    { t: "09:15", text: "5 campaigns created · naming check 5 of 5", tone: "ok", meta: "j.okafor" },
    { t: "09:21", text: <>Negative list <code>nf-neg-core</code> (14 terms) on 3 search campaigns</>, tone: "ok", meta: "j.okafor" },
    { t: "09:28", text: `${VARIANTS} ad variants saved · all within length limits`, tone: "ok", meta: "j.okafor" },
    { t: "09:40", text: `Attribution model for reporting and budgets: ${modelLabel}`, tone: "info", meta: "j.okafor" },
    { t: "09:44", text: <>Budget rule saved · <code>{ruleText}</code></>, tone: "info", meta: "j.okafor" },
    { t: "09:45", text: plan.moved ? `Governor proposal CS-1042: ${usd(plan.moved)}/day across ${plan.lines.filter((l) => l.delta).length} campaigns` : "Governor run CS-1042: no move proposed", tone: "info", meta: "governor" },
    {
      t: "09:45",
      text: plan.moved === 0 ? "Nothing to apply; budgets unchanged" : plan.approval ? `A move exceeds ${usd(APPROVAL_LIMIT)}/day: waiting for a person` : `Every move is within ${usd(APPROVAL_LIMIT)}/day: applied automatically`,
      tone: plan.moved && plan.approval ? "warn" : "ok",
      meta: "policy",
    },
    {
      t: "09:52",
      text: dec === "approved" ? "CS-1042 approved · budgets applied" : dec === "rejected" ? "CS-1042 rejected · budgets unchanged" : "Awaiting decision",
      tone: dec === "approved" ? "ok" : "err",
      meta: "reviewer (you)",
    },
  ];
  const logShown = LOG_AT.filter((at) => i >= at).length + (dec && i >= 10 ? 1 : 0);

  return (
    <DemoFrame
      className={s.root}
      label="Paid media demonstration: tracking, account structure, attribution and budget governance for one example account"
      title="campaign-ops"
      path={["northgate-facilities", "last 28 days"]}
      status={status}
      tone={statusTone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Attribution model</span>
          <Segmented
            label="Attribution model"
            options={MODELS.map((m) => ({ id: m.id, label: m.label }))}
            value={model}
            onChange={(v) => {
              setModel(v);
              if (sim.index < 7) sim.go(7);
            }}
          />
          <span className={s.tbNote}>Example account · Northgate Facilities</span>
        </>
      }
    >
      <div ref={railRef} className={s.railWrap} tabIndex={0} role="region" aria-label="Build sequence (scrollable)">
        <StepRail sim={sim} steps={STEPS} label="Build sequence" />
      </div>
      <div className={s.work}>
        <div className={s.main}>
          <Tabs label="Workspace views" tabs={views} value={view} onChange={(v) => setPickView({ v, at: i })} />
          <div className={s.panel} role="tabpanel" tabIndex={0} aria-label={`${views.find((v) => v.id === view)?.label} (scrollable)`}>
            {view === "tracking" && (
              <div className={s.stack}>
                <Tabs size="sm" label="Tracking views" tabs={[{ id: "events", label: "Conversion events" }, { id: "forwarding", label: "Server-side forwarding" }, { id: "consent", label: "Consent" }]} value={track} onChange={(v) => setPickTrack({ v: v as Track, at: i })} />
                {track === "events" && (
                  <div className={s.pad}>
                    <table className={s.table}>
                      <caption>Conversion actions · counts are example data, last 28 days</caption>
                      <thead>
                        <tr>
                          <th>Event</th>
                          <th>Source</th>
                          <th>Fires when</th>
                          <th>Role</th>
                          <th>Dedup id</th>
                          <th className={s.num}>Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {EVENTS.map((e, k) => (
                          <tr key={e.name} data-hidden={k >= seen(0, EVENTS.length) ? "" : undefined} data-role={e.tone}>
                            <td><code>{e.name}</code></td>
                            <td>{e.source}</td>
                            <td>{e.when}</td>
                            <td><span className={s.chip} data-tone={e.tone}>{e.role}</span></td>
                            <td><code>{e.dedup}</code></td>
                            <td className={s.num}>
                              <b className={s.cnt}>{e.count}</b>
                              {e.modelled > 0 && <small className={s.mod}> +{e.modelled} modelled</small>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <ol className={s.flow} aria-label="Where conversion events travel" data-hidden={i === 0 && p < 0.6 ? "" : undefined}>
                      <li>
                        <b>Sources</b>Browser tag · scheduler webhook · CRM webhook
                      </li>
                      <li data-core="">
                        <b>Worker</b>collect.northgate.example.com · dedup · consent
                      </li>
                      <li>
                        <b>Destinations</b>Search network API · Professional network API
                      </li>
                    </ol>
                    <p className={s.note} data-tone="info">
                      Bidding and the budget governor optimise on <b>qualified_lead</b> only: it is set in the CRM after a person qualifies the lead, so form spam and job seekers never count. <b>booked_call</b> is reported alongside it.
                    </p>
                  </div>
                )}
                {track === "forwarding" && (
                  <div className={s.fwd}>
                    <div className={s.codeBox}>
                      <CodeView key={i >= 2 ? "consent" : "dedup"} code={WORKER} lang="ts" reveal={reveal(1)} mark={i === 1 && p > 0.55 ? [13, 14, 15] : i >= 2 ? [19, 20, 21, 22, 23] : []} label="conversions.ts" />
                    </div>
                    <div className={s.fwdSide}>
                      <h4 className={s.h4}>Forwarding log · example events</h4>
                      <EventLog label="Forwarding log" items={FWD_LOG} shown={seen(1, FWD_LOG.length)} />
                      <p className={s.note} data-tone="ok">The browser tag and the scheduler both report booking <code>bc_B-7730</code>; the second arrival is dropped, so it is counted once.</p>
                    </div>
                  </div>
                )}
                {track === "consent" && (
                  <div className={s.consent}>
                    <div className={s.consentHead}>
                      <span className={s.tbLabel}>Visitor consent</span>
                      <Segmented label="Visitor consent" options={[{ id: "granted", label: "Granted" }, { id: "denied", label: "Denied" }]} value={consent} onChange={(v) => setConsent(v as Consent)} />
                    </div>
                    <Inspector key={`in-${consent}`} label="Event from the browser tag" head="POST /collect · collect.northgate.example.com" body={incoming(consent)} />
                    <Inspector key={`out-${consent}`} label="Event forwarded by the Worker" head="POST → Search network conversions API" status={consent === "granted" ? "Observed" : "Modelled"} tone={consent === "granted" ? "ok" : "warn"} body={outgoing(consent)} />
                    <ul className={s.outcome} data-tone={consent === "granted" ? "ok" : "warn"} aria-label="What happens to this click">
                      {(consent === "granted" ? GRANTED : DENIED).map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {view === "account" && (
              <div className={s.acct}>
                <div className={s.tree}>
                  <p className={s.pattern}>
                    <span>Naming</span> <code>{"{brand}-{network}-{objective}-{theme}-{geo}"}</code>
                  </p>
                  <ul className={s.camps} aria-label="Campaigns">
                    {CHS.map((ch, k) => {
                      const c = CAMP[ch];
                      return (
                        <li key={ch} data-hidden={k >= seen(3, CHS.length) ? "" : undefined}>
                          <button type="button" className={s.camp} aria-pressed={camp === ch} onClick={() => setCamp(ch)} style={{ "--c": COLOR[ch] } as CSSProperties}>
                            <span className={s.campTop}>
                              <span className={s.net}>{c.network}</span>
                              <span className={s.ok} aria-label={NAME_RE.test(c.name) ? "name matches the convention" : "name breaks the convention"}>{NAME_RE.test(c.name) ? "✓ name" : "✕ name"}</span>
                            </span>
                            <code className={s.campName}>{c.name}</code>
                            <span className={s.campMeta}>{c.objective} · {usd(live(ch))}/day</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className={s.detail}>
                  <Tabs size="sm" label="Campaign detail" tabs={[{ id: "targeting", label: CAMP[camp].kind === "search" ? "Ad groups · keywords" : "Audiences" }, { id: "ads", label: "Ads" }]} value={acct} onChange={(v) => setPickAcct({ v: v as AcctTab, at: i })} />
                  {acct === "targeting" ? (
                    <div className={s.pad}>
                      {CAMP[camp].groups.map((g) => (
                        <div key={g.name} className={s.group}>
                          <h4 className={s.h4}><code>{g.name}</code> · {g.items.length} {CAMP[camp].kind === "search" ? "keywords" : "segments"}</h4>
                          <ul className={s.kws}>
                            {g.items.map(([t, m], k) => (
                              <li key={t} data-hidden={i < 4 && k > 0 ? "" : undefined}>
                                <span className={s.match} data-m={m}>{m}</span>
                                <code>{m === "exact" ? `[${t}]` : m === "phrase" ? `"${t}"` : t}</code>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      <div className={s.group} data-neg="">
                        <h4 className={s.h4}>Negatives{CAMP[camp].kind === "search" ? <> · shared list <code>nf-neg-core</code> + campaign</> : " · exclusions above"}</h4>
                        <p className={s.negs} data-hidden={i < 4 ? "" : undefined}>
                          {(CAMP[camp].kind === "search" ? [...NEG_CORE, ...CAMP[camp].neg] : CAMP[camp].neg).map((n, k) => (
                            <span key={n} data-own={k >= NEG_CORE.length || CAMP[camp].kind !== "search" ? "" : undefined}>−{n}</span>
                          ))}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <AdView ch={camp} combo={i === 5 && sim.playing ? portion(CAMP[camp].ad.h.length - 1, p) : combo} onNext={() => setCombo((n) => n + 1)} />
                  )}
                </div>
              </div>
            )}

            {view === "attribution" && (
              <div className={s.attr}>
                <div className={s.journeys}>
                  <h4 className={s.h4}>Converting journeys · {TOTAL_QL} observed qualified leads (example)</h4>
                  <ol className={s.jList} aria-label="Customer journeys">
                    {JOURNEYS.map((j, k) => (
                      <li key={k} data-hidden={k >= seen(6, JOURNEYS.length) ? "" : undefined}>
                        <button type="button" className={s.jBtn} aria-pressed={journey === k} onClick={() => setJourney(k)}>
                          <span className={s.jId}>J{String(k + 1).padStart(2, "0")}</span>
                          <span className={s.jPath}>
                            {j.path.map((c, t) => (
                              <span key={t} className={s.touch} style={{ "--c": COLOR[c] } as CSSProperties}>{SHORT[c]}</span>
                            ))}
                          </span>
                          <span className={s.jN}>×{j.n}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  <Split j={journey} model={model} />
                </div>
                <div className={s.credit}>
                  <h4 className={s.h4}>Credit by campaign · {modelLabel}</h4>
                  <ul className={s.bars} aria-label={`Credit under ${modelLabel}`}>
                    {CHS.map((c) => (
                      <li key={c} style={{ "--c": COLOR[c], "--w": i >= 6 ? cr[c] / (TOTAL_QL * 10) / 0.65 : 0 } as CSSProperties}>
                        <span className={s.barName}>{LABEL[c]}</span>
                        <span className={s.barTrack}><i /></span>
                        <b>{tenth(cr[c])}</b>
                      </li>
                    ))}
                  </ul>
                  <p className={s.total}>
                    Total <b>{tenth(CHS.reduce((a, c) => a + cr[c], 0))}</b> = {TOTAL_QL} observed conversions · {MODELLED_QL} modelled (consent denied) reported apart
                  </p>
                  <table className={s.matrix} data-hidden={i < 7 ? "" : undefined}>
                    <caption>Same journeys, five models</caption>
                    <thead>
                      <tr>
                        <th>Campaign</th>
                        {MODELS.map((m) => (
                          <th key={m.id} data-on={m.id === model ? "" : undefined}>{m.short}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {CHS.map((c) => (
                        <tr key={c}>
                          <td>{SHORT[c]}</td>
                          {MODELS.map((m) => (
                            <td key={m.id} data-on={m.id === model ? "" : undefined}>{tenth(allCredit[m.id][c])}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className={s.weights}>
                    Data-driven weights (fixed example): {CHS.map((c) => `${SHORT[c]} ${DDA_W[c].toFixed(2)}`).join(" · ")} · each touch gets its weight ÷ the path&apos;s total weight
                  </p>
                </div>
              </div>
            )}

            {view === "governor" && (
              <div className={s.gov}>
                <div className={s.rule} role="group" aria-label="Budget rule">
                  <div className={s.ctl}>
                    <span>Target cost per qualified lead</span>
                    <Segmented label="Target cost per qualified lead" options={[200, 250, 300, 400].map((n) => ({ id: String(n), label: usd(n) }))} value={String(rule.target)} onChange={(v) => changeRule({ target: Number(v) })} />
                  </div>
                  <div className={s.ctl}>
                    <span>Minimum conversions before acting</span>
                    <Segmented label="Minimum conversions before acting" options={[10, 15, 30].map((n) => ({ id: String(n), label: String(n) }))} value={String(rule.min)} onChange={(v) => changeRule({ min: Number(v) })} />
                  </div>
                  <div className={s.ctl}>
                    <span>Maximum daily change</span>
                    <Segmented label="Maximum daily change" options={[0.1, 0.15, 0.25].map((n) => ({ id: String(n), label: `${Math.round(n * 100)}%` }))} value={String(rule.max)} onChange={(v) => changeRule({ max: Number(v) })} />
                  </div>
                </div>
                <p className={s.ruleCode}>
                  <code>
                    act if conv ≥ {rule.min} and |CPQL − {usd(rule.target)}| &gt; {usd(plan.band)} · move ≤ {Math.round(rule.max * 100)}% of budget/day · moves &gt; {usd(APPROVAL_LIMIT)} need approval · daily total fixed at {usd(DAILY)} · credit: {modelLabel}
                  </code>
                </p>
                <ul className={s.plan} aria-label="Proposal per campaign">
                  {plan.lines.map((l, k) => {
                    const shown = proposed && k < (i === 9 ? portion(plan.lines.length, Math.min(1, p * 1.5)) : 9);
                    return (
                      <li key={l.ch} style={{ "--c": COLOR[l.ch] } as CSSProperties} data-pending={shown ? undefined : ""}>
                        <span className={s.pName}>{LABEL[l.ch]}</span>
                        <span className={s.pStat}><small>conv</small>{l.conv.toFixed(1)}</span>
                        <span className={s.pStat}><small>28-day spend</small>{usd(CAMP[l.ch].spend)}</span>
                        <span className={s.pStat}><small>CPQL</small>{l.cpql === null ? "—" : usd(l.cpql)}</span>
                        <span className={s.pStat}><small>IS lost to budget</small>{CAMP[l.ch].lost === null ? "n/a" : `${CAMP[l.ch].lost}%`}</span>
                        <span className={s.pDec}>
                          {shown ? <span className={s.chip} data-tone={l.decision === "increase" ? "ok" : l.decision === "decrease" ? "warn" : "idle"}>{l.decision}</span> : <span className={s.chip} data-tone="idle">—</span>}
                        </span>
                        <span className={s.pBudget}>{usd(l.budget)} → {shown ? <b>{usd(l.budget + l.delta)}</b> : "…"}</span>
                        <span className={s.pReason}>{shown ? l.reason : "Waiting for the governor run"}</span>
                      </li>
                    );
                  })}
                </ul>
                <p className={s.note} data-tone={!proposed ? "idle" : plan.moved ? (plan.approval ? "warn" : "ok") : "idle"}>
                  {!proposed
                    ? "Set the rule; the governor runs at the next step."
                    : plan.moved
                      ? `${usd(plan.moved)}/day moves; ${plan.approval ? `a move above ${usd(APPROVAL_LIMIT)} sends the set for approval` : "every move is small enough to apply automatically"}. Total stays ${usd(DAILY)}.`
                      : `Nothing moves: no pair of eligible campaigns can trade budget under this rule. Total stays ${usd(DAILY)}.`}
                </p>
              </div>
            )}

            {view === "changes" && (
              <div className={s.changes}>
                <div>
                  <h4 className={s.h4}>Change log · account northgate-facilities</h4>
                  <EventLog label="Change log" items={log} shown={logShown} />
                </div>
                <div className={s.cs} data-tone={!proposed || i < 10 ? "idle" : plan.moved === 0 ? "idle" : pending ? "warn" : dec === "rejected" ? "err" : "ok"} role="group" aria-label="Change set CS-1042">
                  <div className={s.csHead}>
                    <code>CS-1042 · budget moves</code>
                    <Status tone={!proposed || i < 10 ? "idle" : plan.moved === 0 ? "idle" : pending ? "warn" : dec === "rejected" ? "err" : "ok"}>
                      {!proposed || i < 10 ? "Not routed yet" : plan.moved === 0 ? "No move" : pending ? "Waiting for approval" : dec === "rejected" ? "Rejected" : dec === "approved" ? "Approved" : "Auto-applied"}
                    </Status>
                  </div>
                  <ul className={s.csLines}>
                    {plan.lines.map((l) => (
                      <li key={l.ch} data-big={Math.abs(l.delta) > APPROVAL_LIMIT ? "" : undefined}>
                        <code>{CAMP[l.ch].name}</code>
                        <b>{proposed ? signed(l.delta) : "—"}</b>
                      </li>
                    ))}
                  </ul>
                  <dl className={s.csFacts}>
                    <div>
                      <dt>Requested by</dt>
                      <dd>governor · rule {ruleText}</dd>
                    </div>
                    <div>
                      <dt>Evidence</dt>
                      <dd>{modelLabel} credit · 28 days · observed conversions only</dd>
                    </div>
                    <div>
                      <dt>Daily total</dt>
                      <dd>{usd(DAILY)} before · {usd(plan.lines.reduce((a, l) => a + l.budget + l.delta, 0))} after</dd>
                    </div>
                  </dl>
                  <div className={s.csAct}>
                    <button type="button" className={d.btn} data-primary="" disabled={!pending} onClick={() => decide("approved")}>Approve</button>
                    <button type="button" className={d.btn} disabled={!pending} onClick={() => decide("rejected")}>Reject</button>
                    <span className={s.csNote}>Policy: any single move above {usd(APPROVAL_LIMIT)}/day waits for a person; smaller sets apply on their own.</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <section className={s.ledger} aria-label="Daily budget ledger">
          <div className={s.lHead}>
            <span>Daily budget · example</span>
            <b>{usd(DAILY)}</b>
          </div>
          <p className={s.lSub}>Credit: {modelLabel} · Rule: {ruleText}</p>
          {[
            { k: "Live", v: (ch: Ch) => live(ch), on: true },
            { k: "Proposed", v: (ch: Ch) => CAMP[ch].budget + plan.lines.find((l) => l.ch === ch)!.delta, on: proposed },
          ].map((row) => (
            <div key={row.k} className={s.stackBar} data-off={row.on ? undefined : ""} aria-hidden="true">
              <span>{row.k}</span>
              <div>
                {CHS.map((ch) => (
                  <i key={ch} style={{ "--c": COLOR[ch], flexGrow: row.on ? row.v(ch) : 1 } as CSSProperties} />
                ))}
              </div>
            </div>
          ))}
          <table className={s.lTable}>
            <thead>
              <tr>
                <th>Campaign</th>
                <th className={s.num}>Live</th>
                <th className={s.num}>Move</th>
              </tr>
            </thead>
            <tbody>
              {plan.lines.map((l) => (
                <tr key={l.ch} style={{ "--c": COLOR[l.ch] } as CSSProperties}>
                  <td><i className={s.dot} />{LABEL[l.ch]}</td>
                  <td className={s.num}>{usd(live(l.ch))}</td>
                  <td className={s.num} data-tone={!proposed || !l.delta ? "idle" : l.delta > 0 ? "ok" : "warn"}>{proposed ? signed(l.delta) : "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td className={s.num}>{usd(CHS.reduce((a, ch) => a + live(ch), 0))}</td>
                <td className={s.num}>{proposed ? signed(plan.lines.reduce((a, l) => a + l.delta, 0)) : "—"}</td>
              </tr>
            </tfoot>
          </table>
          <div className={s.lStatus} data-tone={pending ? "warn" : applied ? "ok" : "idle"}>
            <span>{!proposed ? "No proposal yet" : i < 10 ? "Proposal ready · not routed" : plan.moved === 0 ? "No move this run" : pending ? "Waiting for approval" : dec === "rejected" ? "Rejected · budgets unchanged" : "Applied"}</span>
            <button type="button" className={d.btn} onClick={() => setPickView({ v: "changes", at: i })}>Open changes</button>
          </div>
        </section>
      </div>
      <p className={d.sr}>Views follow the current step; choose a view, a campaign, a journey or a rule value to look around. All figures are example data.</p>
    </DemoFrame>
  );
}

function Split({ j, model }: { j: number; model: Model }) {
  const jr = JOURNEYS[j];
  const parts = apportion(shares(jr.path, model).map((x) => x * jr.n * 10), jr.n * 10);
  return (
    <div className={s.split}>
      <span className={s.h4}>J{String(j + 1).padStart(2, "0")} under {MODELS.find((m) => m.id === model)!.label}: {jr.n} conversions split</span>
      <div className={s.splitRow}>
        {jr.path.map((c, t) => (
          <span key={t} style={{ "--c": COLOR[c], flexGrow: Math.max(parts[t], 4) } as CSSProperties}>
            {SHORT[c]} <b>{tenth(parts[t])}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function AdView({ ch, combo, onNext }: { ch: Ch; combo: number; onNext: () => void }) {
  const c = CAMP[ch];
  const lim = LIMITS[c.kind];
  const n = c.ad.h.length;
  const k = combo % n;
  const hs = c.kind === "search" ? [0, 1, 2].map((o) => c.ad.h[(k + o) % n]) : [c.ad.h[k]];
  const desc = c.ad.d[k % c.ad.d.length];
  const all = [...c.ad.h.map((t) => ({ t, max: lim.h, kind: "Headline" })), ...c.ad.d.map((t) => ({ t, max: lim.d, kind: "Description" }))];
  return (
    <div className={s.ads}>
      <div className={s.preview} data-kind={c.kind} aria-label={`Ad preview, combination ${k + 1} of ${n}`} role="group">
        <span className={s.adTag}>{c.kind === "search" ? "Sponsored" : c.kind === "pro" ? "Promoted" : "Video ad · 15 s"} · northgate.example.com</span>
        {c.kind === "video" && <span className={s.thumb} aria-hidden="true">▶</span>}
        <b className={s.adH}>{hs.join(" | ")}</b>
        <span className={s.adD}>{desc}</span>
        <button type="button" className={d.btn} onClick={onNext}>Show next combination ({k + 1} of {n})</button>
      </div>
      <ul className={s.variants} aria-label="Ad variants and length limits">
        {all.map((v) => (
          <li key={v.t} data-over={v.t.length > v.max ? "" : undefined}>
            <span className={s.vKind}>{v.kind}</span>
            <span className={s.vText}>{v.t}</span>
            <span className={s.vLen}>{v.t.length}/{v.max}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function incoming(c: Consent) {
  const granted = c === "granted";
  return JSON.stringify(
    { name: "booked_call", eventId: "bc_B-7730", ...(granted ? { clickId: "ck_9QmT…r2" , email: "dana.w@example.com" } : {}), consent: { ad_storage: c, ad_user_data: c }, at: "2026-12-10T10:14:03Z" },
    null,
    2,
  );
}
function outgoing(c: Consent) {
  const base = { event_name: "booked_call", event_id: "bc_B-7730", event_time: 1796897643 };
  return JSON.stringify(c === "granted" ? { ...base, click_id: "ck_9QmT…r2", user: { email_sha256: "4b1c…e09a" } } : { ...base, consent: "denied" }, null, 2);
}

/* ---- Example data (fictional account; every figure is illustrative) ----- */

const DAILY = 1200;
const LOG_AT = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10]; // the step each change-log entry belongs to
const APPROVAL_LIMIT = 40;
const IS_FLOOR = 10; // search campaigns need at least this share of impressions lost to budget before more budget helps
const CHS: Ch[] = ["br", "fm", "hv", "pn", "vd"];
const COLOR: Record<Ch, string> = { br: "#8f9bff", fm: "#7fe0ff", hv: "#6fdcaa", pn: "#f1c37a", vd: "#f59ac0" };
const LABEL: Record<Ch, string> = { br: "Search · brand", fm: "Search · facilities", hv: "Search · HVAC", pn: "Professional · ops", vd: "Video · site tour" };
const SHORT: Record<Ch, string> = { br: "Brand", fm: "FM", hv: "HVAC", pn: "Pro", vd: "Video" };
const DDA_W: Record<Ch, number> = { br: 0.55, fm: 1, hv: 0.9, pn: 0.85, vd: 0.6 };
const NAME_RE = /^nf-(srch|pro|vid)-(lead|aware)-[a-z0-9-]+-(us|ca)$/;
const LIMITS = { search: { h: 30, d: 90 }, pro: { h: 70, d: 150 }, video: { h: 40, d: 90 } };
const NEG_CORE = ["jobs", "careers", "salary", "internship", "course", "training", "certification", "free", "diy", "template", "pdf", "definition", "software", "app"];

type Camp = {
  name: string;
  network: string;
  kind: "search" | "pro" | "video";
  objective: string;
  budget: number;
  spend: number;
  lost: number | null;
  groups: { name: string; items: [string, string][] }[];
  neg: string[];
  ad: { h: string[]; d: string[] };
};

const CAMP: Record<Ch, Camp> = {
  br: {
    name: "nf-srch-lead-brand-us",
    network: "Search network",
    kind: "search",
    objective: "Leads",
    budget: 100,
    spend: 2380,
    lost: 3,
    groups: [{ name: "ag-brand-core", items: [["northgate facilities", "exact"], ["northgate facilities services", "phrase"], ["northgate fm", "exact"]] }],
    neg: ["login", "invoice"],
    ad: { h: ["Northgate Facilities", "Facilities Management, US East", "Book a Site Walkthrough", "One Contract for Every Site"], d: ["Planned maintenance, cleaning and compliance for multi-site estates. Book a scoping call.", "One account team for HVAC, electrical and fabric repairs across your sites."] },
  },
  fm: {
    name: "nf-srch-lead-facilities-mgmt-us",
    network: "Search network",
    kind: "search",
    objective: "Leads",
    budget: 380,
    spend: 10640,
    lost: 22,
    groups: [
      { name: "ag-fm-services", items: [["facilities management company", "exact"], ["facilities management services", "phrase"], ["outsourced facilities management", "phrase"], ["integrated facilities management", "broad"]] },
      { name: "ag-fm-multisite", items: [["multi site facilities management", "phrase"], ["facility maintenance contract", "exact"], ["facilities management for offices", "phrase"]] },
    ],
    neg: ["cafm", "jobs near me", "degree"],
    ad: { h: ["Facilities Management Services", "Multi-Site Maintenance Partner", "Planned + Reactive Maintenance", "Book a 30-Minute Scoping Call", "SLA Reporting for Every Site"], d: ["One contract for planned and reactive maintenance across every site, with SLA reports.", "Tell us your sites and service levels; get a scoped proposal after a 30-minute call."] },
  },
  hv: {
    name: "nf-srch-lead-hvac-maintenance-us",
    network: "Search network",
    kind: "search",
    objective: "Leads",
    budget: 260,
    spend: 7280,
    lost: 18,
    groups: [{ name: "ag-hvac-contracts", items: [["commercial hvac maintenance", "phrase"], ["hvac maintenance contract", "exact"], ["planned preventive maintenance hvac", "broad"]] }],
    neg: ["residential", "home", "repair near me"],
    ad: { h: ["Commercial HVAC Maintenance", "Planned HVAC Service Contracts", "HVAC Visits Logged per Site"], d: ["Planned HVAC servicing for offices, clinics and warehouses, logged against your SLAs.", "Quarterly visits, filter changes and fault call-outs under one maintenance contract."] },
  },
  pn: {
    name: "nf-pro-lead-ops-directors-us",
    network: "Professional network",
    kind: "pro",
    objective: "Leads",
    budget: 300,
    spend: 8400,
    lost: null,
    groups: [{ name: "aud-ops-directors", items: [["Job function: Operations", "include"], ["Seniority: Director, VP", "include"], ["Company size: 200–5,000", "include"], ["Industry: healthcare, education, logistics", "include"], ["Current customers (CRM list)", "exclude"]] }],
    neg: ["current customers", "employees of the company", "students"],
    ad: { h: ["Fourteen sites, one maintenance contract?", "How multi-site teams report facilities SLAs"], d: ["Planned and reactive maintenance across every site, one account team and one monthly SLA report. Book a 30-minute scoping call.", "See what a single facilities contract covers for a multi-site estate, and what it does not. Book a 30-minute call."] },
  },
  vd: {
    name: "nf-vid-aware-site-tour-us",
    network: "Video network",
    kind: "video",
    objective: "Awareness",
    budget: 160,
    spend: 4480,
    lost: null,
    groups: [{ name: "aud-remarketing-30d", items: [["Site visitors, last 30 days", "include"], ["Similar to qualified leads", "include"], ["Converted (qualified_lead)", "exclude"]] }],
    neg: ["converted leads", "mobile app placements"],
    ad: { h: ["A day on a Northgate site", "Planned maintenance, start to sign-off"], d: ["A 15-second walk through one planned maintenance visit, from arrival to the SLA log.", "What a quarterly HVAC visit looks like on a multi-site contract, in 15 seconds."] },
  },
};

/* Observed (consented) converting paths; modelled conversions have no path. */
const JOURNEYS: { path: Ch[]; n: number }[] = [
  { path: ["fm", "br"], n: 34 },
  { path: ["pn", "fm", "br"], n: 18 },
  { path: ["vd", "pn", "fm"], n: 9 },
  { path: ["fm"], n: 27 },
  { path: ["hv", "br"], n: 8 },
  { path: ["pn", "br"], n: 11 },
  { path: ["vd", "pn", "br"], n: 6 },
  { path: ["hv"], n: 6 },
  { path: ["pn"], n: 7 },
  { path: ["vd", "fm", "br"], n: 8 },
];
const TOTAL_QL = JOURNEYS.reduce((a, j) => a + j.n, 0); // 134
const MODELLED_QL = 11;
const VARIANTS = CHS.reduce((a, c) => a + CAMP[c].ad.h.length + CAMP[c].ad.d.length, 0); // 26

const EVENTS = [
  { name: "qualified_lead", source: "CRM webhook", when: "Lead reaches stage Qualified", role: "Primary · bidding", tone: "ok", dedup: "ql_{leadId}", count: String(TOTAL_QL), modelled: MODELLED_QL },
  { name: "booked_call", source: "Scheduler + browser", when: "A call is booked", role: "Primary · reporting", tone: "info", dedup: "bc_{bookingId}", count: "47", modelled: 4 },
  { name: "form_submit", source: "Browser tag", when: "Contact form sent", role: "Secondary · observe", tone: "idle", dedup: "fs_{leadId}", count: "412", modelled: 0 },
  { name: "page_view", source: "Browser tag", when: "Every page", role: "Not a conversion", tone: "idle", dedup: "—", count: "—", modelled: 0 },
];

const WORKER = `// workers/conversions.ts · Cloudflare Worker
// route: collect.northgate.example.com/collect
type Conv = {
  name: "qualified_lead" | "booked_call";
  eventId: string; // ql_{leadId} | bc_{bookingId}, from every source
  clickId?: string; email?: string; at: string;
  consent: { ad_storage: Consent; ad_user_data: Consent };
};

export default {
  async fetch(req: Request, env: Env) {
    const ev = (await req.json()) as Conv;
    if (await env.DEDUP.get(ev.eventId))
      return Response.json({ dropped: "duplicate" });
    await env.DEDUP.put(ev.eventId, ev.at, { expirationTtl: 604800 });

    const base = { event_name: ev.name, event_id: ev.eventId,
      event_time: Math.floor(Date.parse(ev.at) / 1000) };
    const ok = ev.consent.ad_user_data === "granted" && ev.clickId;
    const body = ok
      ? { ...base, click_id: ev.clickId,
          user: { email_sha256: await sha256(normalise(ev.email!)) } }
      : { ...base, consent: "denied" }; // no ids: the network models it

    await Promise.all(env.DESTINATIONS.map((d) => send(d, body, env)));
    return Response.json({ forwarded: env.DESTINATIONS.length });
  },
};
`;

const FWD_LOG: LogItem[] = [
  { t: "10:14:02", text: <>Browser · <code>form_submit fs_L-2291</code> · click id kept on the lead</>, tone: "info", meta: "stored" },
  { t: "10:14:03", text: <>Browser · <code>booked_call bc_B-7730</code></>, tone: "ok", meta: "→ 2 networks" },
  { t: "10:14:04", text: <>Scheduler · <code>booked_call bc_B-7730</code></>, tone: "warn", meta: "duplicate" },
  { t: "11:02:40", text: <>CRM · stage Qualified · <code>qualified_lead ql_L-2291</code></>, tone: "ok", meta: "→ 2 networks" },
  { t: "11:02:41", text: <>CRM retry · <code>qualified_lead ql_L-2291</code></>, tone: "warn", meta: "duplicate" },
];

const GRANTED = [
  "Click id and a hashed email go to the network: an observed conversion.",
  "The lead joins a journey below and counts toward attribution and the governor.",
  "The raw email never leaves the Worker; only its SHA-256 hash is sent.",
];
const DENIED = [
  "No click id, no email hash, no advertising cookies: nothing identifies the visitor.",
  `The network may estimate it; reports label it "modelled" (${MODELLED_QL} qualified leads in this window).`,
  "Modelled conversions have no journey, so the governor never acts on them.",
];
