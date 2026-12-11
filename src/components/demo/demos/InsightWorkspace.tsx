"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { CodeView, Terminal, type TermLine } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Inspector, Metric, Segmented, Status, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./analytics.module.css";

/*
 * Analytics & business intelligence: raw rows in, one decision out.
 *
 * One fictional B2B software company, twelve weeks of example data across
 * four channels and three regions. Every number on screen is computed from
 * the rows below by pure functions: the KPI tiles, the chart, the segment
 * table, the funnel, the anomaly check and the recommendation all read the
 * same filtered slice, so totals always equal the sum of the visible parts.
 */

type Ch = "search" | "social" | "email" | "events";
type Rg = "na" | "emea" | "apac";
type Period = "4" | "8" | "12";
type Metric3 = "revenue" | "leads" | "spend";
type Filter = { ch: Ch | "all"; rg: Rg | "all"; period: Period };

const CH: Ch[] = ["search", "social", "email", "events"];
const RG: Rg[] = ["na", "emea", "apac"];
const WEEKS = 12;
/* Colour follows the channel, never its rank (validated for CVD on the dark surface). */
const CH_META: Record<Ch, { label: string; sql: string; color: string }> = {
  search: { label: "Paid search", sql: "paid_search", color: "#7d89f5" },
  social: { label: "Paid social", sql: "paid_social", color: "#df7430" },
  email: { label: "Email", sql: "email", color: "#22a88f" },
  events: { label: "Events", sql: "events", color: "#c99416" },
};
const RG_META: Record<Rg, { label: string; sql: string }> = { na: { label: "North America", sql: "na" }, emea: { label: "EMEA", sql: "emea" }, apac: { label: "APAC", sql: "apac" } };

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const weekDate = (w: number) => new Date(Date.UTC(2026, 8, 14 + w * 7)); // W1 starts Mon 14 Sep 2026
const weekLabel = (w: number) => `${MON[weekDate(w).getUTCMonth()]} ${weekDate(w).getUTCDate()}`;
const weekIso = (w: number) => weekDate(w).toISOString().slice(0, 10);

/* ---- The example dataset: a fixed formula, no randomness ---------------- */

const BASE: Record<Ch, { sessions: number; lead: number; opp: number; win: number; acv: number; spend: number }> = {
  search: { sessions: 4600, lead: 0.034, opp: 0.28, win: 0.24, acv: 14000, spend: 24600 },
  social: { sessions: 3600, lead: 0.022, opp: 0.19, win: 0.21, acv: 9500, spend: 16800 },
  email: { sessions: 1500, lead: 0.05, opp: 0.24, win: 0.3, acv: 12000, spend: 4500 },
  events: { sessions: 600, lead: 0.12, opp: 0.35, win: 0.26, acv: 22000, spend: 9000 },
};
const RG_SHARE: Record<Rg, number> = { na: 0.5, emea: 0.32, apac: 0.18 };
const RG_PRICE: Record<Rg, number> = { na: 1, emea: 0.9, apac: 0.8 };

function hash(n: number) {
  n = (n ^ 0x9e3779b9) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const wobble = (k: number, amp: number) => 1 + amp * (hash(k * 31 + 145) + hash(k * 17 + 152) - 1);

type Agg = { sessions: number; leads: number; opps: number; customers: number; spend: number; pipeline: number; revenue: number };
type Row = Agg & { w: number; c: Ch; r: Rg; acv: number };
const KEYS: (keyof Agg)[] = ["sessions", "leads", "opps", "customers", "spend", "pipeline", "revenue"];
const ZERO: Agg = { sessions: 0, leads: 0, opps: 0, customers: 0, spend: 0, pipeline: 0, revenue: 0 };

const ROWS: Row[] = CH.flatMap((c, ci) =>
  RG.flatMap((r, ri) =>
    Array.from({ length: WEEKS }, (_, w) => {
      const k = (ci * 3 + ri) * 100 + w * 7;
      const b = BASE[c];
      const sessions = Math.round(b.sessions * RG_SHARE[r] * (1 + 0.012 * w) * wobble(k + 1, 0.06));
      let spend = Math.round((b.spend * RG_SHARE[r] * (1 + 0.012 * w) * wobble(k + 2, 0.08)) / 10) * 10;
      if (c === "social" && r === "emea" && w === 10) spend = Math.round((spend * 2.3) / 10) * 10; // the planted anomaly
      const leads = Math.round(sessions * b.lead * wobble(k + 3, 0.08));
      const opps = Math.round(leads * b.opp * wobble(k + 4, 0.1));
      const customers = Math.round(opps * b.win * wobble(k + 5, 0.12));
      const acv = Math.round((b.acv * RG_PRICE[r]) / 100) * 100;
      return { w, c, r, acv, sessions, leads, opps, customers, spend, pipeline: opps * acv, revenue: customers * acv };
    }),
  ),
);

/* ---- Pure functions: aggregation, KPIs, detection, recommendation ------- */

const sum = (rows: Agg[]): Agg => rows.reduce((a, x) => Object.fromEntries(KEYS.map((k) => [k, a[k] + x[k]])) as Agg, ZERO);
const median = (v: number[]) => {
  const a = [...v].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const money = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : v >= 1e4 ? `$${(v / 1e3).toFixed(v >= 1e5 || v % 1e3 === 0 ? 0 : 1)}K` : `$${group(v)}`);
const ratio = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");
const cac = (a: Agg) => (a.customers ? a.spend / a.customers : 0);

function sliceOf(f: Filter) {
  const chs = f.ch === "all" ? CH : [f.ch];
  const rgs = f.rg === "all" ? RG : [f.rg];
  const n = Number(f.period);
  const w0 = WEEKS - n;
  const rows = ROWS.filter((x) => chs.includes(x.c) && rgs.includes(x.r) && x.w >= w0);
  const weeks = Array.from({ length: n }, (_, i) => {
    const w = w0 + i;
    const inWeek = rows.filter((x) => x.w === w);
    return { w, all: sum(inWeek), byCh: Object.fromEntries(chs.map((c) => [c, sum(inWeek.filter((x) => x.c === c))])) as Partial<Record<Ch, Agg>> };
  });
  const byCh = chs.map((c) => ({ id: c as string, name: CH_META[c].label, color: CH_META[c].color, agg: sum(rows.filter((x) => x.c === c)) }));
  const byRg = rgs.map((r) => ({ id: r as string, name: RG_META[r].label, color: "", agg: sum(rows.filter((x) => x.r === r)) }));
  const portfolio = sum(ROWS.filter((x) => x.w >= w0));
  return { chs, rgs, n, w0, rows, weeks, byCh, byRg, t: sum(rows), portfolio };
}
type Slice = ReturnType<typeof sliceOf>;

type Finding = { c: Ch; r: Rg; w: number; cpl: number[]; med: number; mad: number; z: number; spend: number; leads: number; medSpend: number; medLeads: number };
const Z_LIMIT = 3.5;

/** Cost per lead of each visible segment-week against its own trailing 8 weeks (modified z-score). */
function detect(sl: Slice) {
  const all: Finding[] = [];
  for (const c of sl.chs)
    for (const r of sl.rgs) {
      const seg = ROWS.filter((x) => x.c === c && x.r === r);
      const cpl = seg.map((x) => x.spend / x.leads);
      for (let w = Math.max(8, sl.w0); w < WEEKS; w++) {
        const trail = cpl.slice(w - 8, w);
        const med = median(trail);
        const mad = median(trail.map((v) => Math.abs(v - med)));
        const prior = seg.slice(w - 8, w);
        all.push({ c, r, w, cpl, med, mad, z: (0.6745 * (cpl[w] - med)) / mad, spend: seg[w].spend, leads: seg[w].leads, medSpend: median(prior.map((x) => x.spend)), medLeads: median(prior.map((x) => x.leads)) });
      }
    }
  all.sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
  return { checked: all.length, flagged: all.filter((x) => Math.abs(x.z) > Z_LIMIT), top: all[0] };
}
type Detection = ReturnType<typeof detect>;
const segName = (f: Finding) => `${CH_META[f.c].label} · ${RG_META[f.r].label}`;

type Rec = { title: string; body: string; evidence: [string, string][]; math: string[]; assumptions: string[]; tone: Tone };
const usd = (v: number) => `$${group(v)}`;

function recommend(sl: Slice, det: Detection): Rec {
  const a = det.flagged[0];
  if (a) {
    const excess = a.spend - a.medSpend;
    return {
      tone: "warn",
      title: `Revert the ${segName(a)} budget change`,
      body: `Spend in the week of ${weekLabel(a.w)} was ${usd(a.spend)} against a trailing median of ${usd(a.medSpend)}, while leads stayed at ${a.leads} (median ${a.medLeads}). Return the budget to the trailing level and confirm with the channel owner whether the change was intended.`,
      evidence: [
        ["Excess spend", money(excess)],
        ["Extra leads", `${a.leads - a.medLeads}`],
        ["Cost per lead", `${money(a.cpl[a.w])} vs ${money(a.med)}`],
        ["Leads at median CPL", `≈ ${Math.round(excess / a.med)}`],
      ],
      math: [
        `cost per lead = ${usd(a.spend)} ÷ ${a.leads} = ${usd(a.cpl[a.w])}`,
        `excess spend  = ${usd(a.spend)} − ${usd(a.medSpend)} = ${usd(excess)}`,
        `extra leads   = ${a.leads} − ${a.medLeads} = ${a.leads - a.medLeads}`,
        `at median CPL = ${usd(excess)} ÷ ${usd(a.med)} ≈ ${Math.round(excess / a.med)} leads`,
      ],
      assumptions: ["The increase was not a planned test.", "Cost per lead returns to the trailing median at the trailing budget; carry-over effects are not modelled."],
    };
  }
  const segs = (sl.chs.length > 1 ? sl.byCh : sl.byRg).filter((x) => x.agg.customers > 0);
  if (segs.length > 1) {
    const sorted = [...segs].sort((x, y) => cac(x.agg) - cac(y.agg));
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    const shift = Math.max(1000, Math.round((worst.agg.spend / sl.n) * 0.2 / 1000) * 1000);
    const moved = shift * sl.n;
    const net = moved / cac(best.agg) - moved / cac(worst.agg);
    return {
      tone: "info",
      title: `Move budget from ${worst.name} to ${best.name}`,
      body: `Shift ${money(shift)} a week from ${worst.name} to ${best.name} for the next ${sl.n} weeks. At each segment's average CAC that buys ${net < 1 ? "less than one more new customer" : `about ${Math.round(net)} more new customer${Math.round(net) === 1 ? "" : "s"}`} for the same total spend.`,
      evidence: [
        [`${worst.name} CAC`, money(cac(worst.agg))],
        [`${best.name} CAC`, money(cac(best.agg))],
        ["Moved per week", money(shift)],
        ["Net customers", `+${net.toFixed(1)}`],
      ],
      math: [
        `moved  = ${usd(shift)} × ${sl.n} weeks = ${usd(moved)}`,
        `gained = ${usd(moved)} ÷ ${usd(cac(best.agg))} = ${(moved / cac(best.agg)).toFixed(1)}`,
        `lost   = ${usd(moved)} ÷ ${usd(cac(worst.agg))} = ${(moved / cac(worst.agg)).toFixed(1)}`,
        `net    = gained − lost = +${net.toFixed(1)} customers`,
      ],
      assumptions: ["Average CAC holds for the moved budget (linear response; diminishing returns are not modelled).", `${best.name} has enough demand to absorb ${money(shift)} more a week.`],
    };
  }
  const own = cac(sl.t);
  const port = cac(sl.portfolio);
  const name = `${sl.chs.length === 1 ? CH_META[sl.chs[0]].label : "All channels"} · ${sl.rgs.length === 1 ? RG_META[sl.rgs[0]].label : "all regions"}`;
  const better = own > 0 && own < port;
  return {
    tone: better ? "ok" : "warn",
    title: better ? `${name}: candidate for more budget` : `${name}: review efficiency`,
    body: `This segment acquired customers at ${money(own)} each over ${sl.n} weeks, against ${money(port)} for the whole portfolio. ${better ? "Test a modest increase and watch whether CAC holds." : "Hold the budget and check targeting before adding spend."}`,
    evidence: [
      ["Segment CAC", money(own)],
      ["Portfolio CAC", money(port)],
      ["Customers", `${sl.t.customers}`],
      ["Spend", money(sl.t.spend)],
    ],
    math: [`segment CAC   = ${usd(sl.t.spend)} ÷ ${sl.t.customers} = ${usd(own)}`, `portfolio CAC = ${usd(sl.portfolio.spend)} ÷ ${sl.portfolio.customers} = ${usd(port)}`],
    assumptions: ["The portfolio average is a fair benchmark for this segment.", "The period is long enough for CAC to be stable."],
  };
}

/* ---- Sources, validation and the model ------------------------------------ */

const TOTAL = sum(ROWS);
const REJECTED = [
  { src: "crm", key: "L-20931", value: "repeats L-20930 (email, created_at)", rule: "unique(email, created_at)", reason: "Duplicate" },
  { src: "crm", key: "L-21477", value: "repeats L-21476 (email, created_at)", rule: "unique(email, created_at)", reason: "Duplicate" },
  { src: "crm", key: "L-22018", value: "repeats L-22011 (email, created_at)", rule: "unique(email, created_at)", reason: "Duplicate" },
  { src: "billing", key: "INV-30412", value: "currency = null, amount 12,600", rule: "not_null(currency)", reason: "Missing currency" },
  { src: "billing", key: "INV-30588", value: "currency = null, amount 9,500", rule: "not_null(currency)", reason: "Missing currency" },
  { src: "ads", key: "paid_social/apac", value: "date 2026-12-14, load 2026-12-07", rule: "date <= load_date", reason: "Future-dated" },
  { src: "web", key: "2026-11-02/apac", value: "utm_source = newsletter_tst", rule: "accepted_values(channel)", reason: "Unmapped channel" },
  { src: "web", key: "2026-11-03/apac", value: "utm_source = newsletter_tst", rule: "accepted_values(channel)", reason: "Unmapped channel" },
  { src: "web", key: "2026-11-04/emea", value: "utm_source = (none), medium = cpc", rule: "accepted_values(channel)", reason: "Unmapped channel" },
];
const SOURCES = [
  { id: "crm", name: "CRM", table: "raw.crm_leads", how: "webhook → Queue", accepted: TOTAL.leads },
  { id: "ads", name: "Ad platforms & costs", table: "raw.ad_spend", how: "API pull · hourly", accepted: 84 * 2 * 3 + WEEKS * 2 * 3 },
  { id: "web", name: "Web analytics", table: "raw.web_sessions", how: "daily export → R2", accepted: 84 * 4 * 3 },
  { id: "billing", name: "Billing", table: "raw.billing_invoices", how: "webhook → Queue", accepted: TOTAL.customers },
].map((x) => ({ ...x, rejected: REJECTED.filter((r) => r.src === x.id).length }));
const RECEIVED = SOURCES.reduce((n, x) => n + x.accepted + x.rejected, 0);
const ACCEPTED = SOURCES.reduce((n, x) => n + x.accepted, 0);

const FEED: TermLine[] = [
  { text: "ingest --load 2026-12-07T06:00Z", tone: "cmd" },
  { text: "crm     L-23380 · paid_search · na · opp", tone: "dim" },
  { text: "ads     12-06 · paid_social · emea · $278.40", tone: "dim" },
  { text: "web     12-06 · newsletter · apac · 31 sess", tone: "dim" },
  { text: "billing INV-31022 · $12,600 USD · L-22987", tone: "dim" },
  { text: `landed  ${group(RECEIVED)} rows in raw.* · checksums ok`, tone: "ok" },
];

const MODEL = `-- models/marts/fct_growth_weekly.sql
{{ config(materialized='table') }}

with leads as (
  select date_trunc('week', created_at) as week, channel, region,
         count(*) as leads,
         count(opportunity_id) as opps,
         sum(case when stage = 'closed_won' then 1 else 0 end) as customers,
         sum(opportunity_amount) as pipeline
  from {{ ref('stg_crm__leads') }}
  group by 1, 2, 3
)
select s.week, s.channel, s.region, s.sessions,
       l.leads, l.opps, l.customers, l.pipeline,
       c.spend, i.revenue
from {{ ref('stg_web__sessions') }} s
left join leads l using (week, channel, region)
left join {{ ref('int_spend_weekly') }} c using (week, channel, region)
left join {{ ref('int_revenue_weekly') }} i using (week, channel, region)`;

const BUILD: TermLine[] = [
  { text: "dbt build --select +fct_growth_weekly", tone: "cmd" },
  { text: `OK  stg_crm__leads ............ view   ${group(TOTAL.leads)} rows`, tone: "ok" },
  { text: `OK  stg_ads__spend ............ view   ${SOURCES[1].accepted} rows`, tone: "ok" },
  { text: `OK  stg_web__sessions ......... view   ${group(SOURCES[2].accepted)} rows`, tone: "ok" },
  { text: `OK  stg_billing__invoices ..... view   ${TOTAL.customers} rows`, tone: "ok" },
  { text: `OK  fct_growth_weekly ......... table  ${ROWS.length} rows`, tone: "ok" },
  { text: "PASS unique(week, channel, region)", tone: "ok" },
  { text: "PASS customers <= opps <= leads", tone: "ok" },
  { text: `PASS invoices = closed_won (${TOTAL.customers} = ${TOTAL.customers})`, tone: "ok" },
];

/* ---- The sequence ------------------------------------------------------------ */

type Focus = "kpis" | "segments" | "chart" | "funnel" | "summary" | "rec" | null;
const STEPS: (Step & { short: string; lead: string; focus: Focus })[] = [
  { id: "ingest", label: "Ingest sources", short: "Ingest", ms: 4200, focus: null, lead: "Four sources land in raw tables, untouched." },
  { id: "validate", label: "Validate rows", short: "Validate", ms: 4600, focus: null, lead: "Rules run on every row. Failures are quarantined with a reason, never silently dropped." },
  { id: "transform", label: "Transform", short: "Transform", ms: 5200, focus: null, lead: "A dbt model joins the clean sources into one weekly fact table, tested on build." },
  { id: "aggregate", label: "Aggregate", short: "Aggregate", ms: 3800, focus: "chart", lead: "The filters above become this query. The dashboard reads its result." },
  { id: "kpis", label: "Calculate KPIs", short: "KPIs", ms: 4000, focus: "kpis", lead: "Each KPI is a ratio of sums, never an average of ratios." },
  { id: "segment", label: "Segment", short: "Segment", ms: 3800, focus: "segments", lead: "The same totals split by channel and region. Rows and columns add up." },
  { id: "report", label: "Report", short: "Report", ms: 3600, focus: "chart", lead: "A Cloudflare Worker serves the report the dashboard renders." },
  { id: "detect", label: "Detect anomalies", short: "Detect", ms: 4600, focus: "chart", lead: "Cost per lead of each segment-week, against its own trailing 8 weeks." },
  { id: "summary", label: "Executive summary", short: "Summary", ms: 3800, focus: "summary", lead: "The same numbers, in three sentences, for the Monday review." },
  { id: "recommend", label: "Recommend", short: "Recommend", ms: 4200, focus: "rec", lead: "One action, the numbers behind it, and what it assumes." },
];

const CH_OPTS = [{ id: "all" as const, label: "All" }, ...CH.map((c) => ({ id: c, label: CH_META[c].label.replace("Paid s", "S") }))];
const RG_OPTS = [{ id: "all" as const, label: "All" }, ...RG.map((r) => ({ id: r, label: r === "na" ? "NA" : RG_META[r].label }))];
const PERIOD_OPTS: { id: Period; label: string }[] = [
  { id: "4", label: "4 wks" },
  { id: "8", label: "8 wks" },
  { id: "12", label: "12 wks" },
];
const METRIC_OPTS: { id: Metric3; label: string }[] = [
  { id: "revenue", label: "Revenue" },
  { id: "leads", label: "Leads" },
  { id: "spend", label: "Spend" },
];
const fmtMetric = (m: Metric3, v: number, full = false) => (m === "leads" ? group(v) : full ? usd(v) : money(v));

/** Clean axis ticks: a 1/2/2.5/5 step giving about five intervals. */
function niceTicks(v: number) {
  if (v <= 0) return [0, 1];
  const raw = v / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= raw) ?? 10 * p;
  return Array.from({ length: Math.ceil(v / step) + 1 }, (_, k) => k * step);
}

/* ---- Component ------------------------------------------------------------- */

export default function InsightWorkspace() {
  const sim = useSimulation(STEPS);
  const [f, setF] = useState<Filter>({ ch: "all", rg: "all", period: "12" });
  const [metric, setMetric] = useState<Metric3>("revenue");
  const [view, setView] = useState<"chart" | "table">("chart");
  const [segBy, setSegBy] = useState<"channel" | "region">("channel");
  const [hover, setHover] = useState<number | null>(null);

  const sl = useMemo(() => sliceOf(f), [f]);
  const det = useMemo(() => detect(sl), [sl]);
  const rec = useMemo(() => recommend(sl, det), [sl, det]);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const hasData = i >= 3;
  const anomaly = i >= 7 ? det.flagged[0] : undefined;
  const focus = step.focus;
  const setFilter = (patch: Partial<Filter>) => {
    setF((x) => ({ ...x, ...patch }));
    setHover(null);
    if (sim.index < 3) sim.go(3);
  };

  const fDesc = `${f.ch === "all" ? "all channels" : CH_META[f.ch].label} · ${f.rg === "all" ? "all regions" : RG_META[f.rg].label} · last ${sl.n} weeks`;
  const segs = segBy === "channel" ? sl.byCh : sl.byRg;
  const segMax = Math.max(1, ...segs.map((x) => x.agg.revenue));
  const ticks = niceTicks(Math.max(...sl.weeks.map((w) => w.all[metric])));
  const yMax = ticks[ticks.length - 1];
  const t = sl.t;

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? (det.flagged.length ? `Report ready · ${det.flagged.length} anomaly` : "Report ready · no anomalies") : `Paused · step ${i + 1}`;
  const statusTone: Tone = sim.playing ? "run" : sim.done ? (det.flagged.length ? "warn" : "ok") : "idle";

  const stageMeta = [
    `${group(i === 0 ? portion(RECEIVED, p) : RECEIVED)} rows`,
    `${REJECTED.length} rejected`,
    `${ROWS.length} rows`,
    `${sl.rows.length} → ${sl.n} wks`,
    "6 metrics",
    `${sl.chs.length * sl.rgs.length} segments`,
    "GET /reports",
    `${det.flagged.length} of ${det.checked}`,
    "3 lines",
    "1 action",
  ];

  const execLines = (() => {
    const pool = sl.chs.length > 1 ? sl.byCh : sl.byRg;
    const ranked = [...pool].sort((a, b) => b.agg.revenue - a.agg.revenue);
    return [
      `${money(t.revenue)} in new revenue from ${t.customers} customers over ${sl.n} weeks, at a CAC of ${money(cac(t))}.`,
      ranked.length > 1 ? `${ranked[0].name} brought the most revenue (${money(ranked[0].agg.revenue)}); ${ranked[ranked.length - 1].name} the least (${money(ranked[ranked.length - 1].agg.revenue)}).` : `Pipeline created was ${money(t.pipeline)} against ${money(t.spend)} of spend.`,
      det.flagged[0] ? `One anomaly: ${segName(det.flagged[0])} cost per lead in the week of ${weekLabel(det.flagged[0].w)} (modified z ${det.flagged[0].z.toFixed(1)}).` : `No anomalies across ${det.checked} segment-weeks checked.`,
    ];
  })();

  const kpis: [string, string, string][] = [
    ["Revenue", money(t.revenue), `Σ ${t.customers} won deals`],
    ["Pipeline", money(t.pipeline), `Σ ${group(t.opps)} opps`],
    ["New customers", group(t.customers), `${sl.rows.length} segment-weeks`],
    ["CAC", money(cac(t)), `${money(t.spend)} ÷ ${t.customers}`],
    ["Lead → opp", ratio(t.opps, t.leads), `${group(t.opps)} ÷ ${group(t.leads)}`],
    ["Win rate", ratio(t.customers, t.opps), `${t.customers} ÷ ${group(t.opps)}`],
  ];

  const sqlWhere = [
    `where week >= date '${weekIso(sl.w0)}'`,
    f.ch !== "all" ? `  and channel = '${CH_META[f.ch].sql}'` : null,
    f.rg !== "all" ? `  and region = '${RG_META[f.rg].sql}'` : null,
  ].filter(Boolean);
  const aggSql = `select week,\n  sum(leads)     as leads,\n  sum(customers) as customers,\n  sum(spend)     as spend,\n  sum(revenue)   as revenue\nfrom fct_growth_weekly\n${sqlWhere.join("\n")}\ngroup by week order by week;`;

  return (
    <DemoFrame
      label="Analytics and business intelligence demonstration: example data from sources to a recommendation"
      title="insight-workspace"
      path={["growth_mart", "fct_growth_weekly"]}
      status={status}
      tone={statusTone}
      sim={sim}
      toolbar={
        <div className={s.filters}>
          <div className={s.filter}>
            <span className={s.tbLabel}>Channel</span>
            <Segmented label="Channel filter" options={CH_OPTS} value={f.ch} onChange={(v) => setFilter({ ch: v })} />
          </div>
          <div className={s.filter}>
            <span className={s.tbLabel}>Region</span>
            <Segmented label="Region filter" options={RG_OPTS} value={f.rg} onChange={(v) => setFilter({ rg: v })} />
          </div>
          <div className={s.filter}>
            <span className={s.tbLabel}>Period</span>
            <Segmented label="Period filter" options={PERIOD_OPTS} value={f.period} onChange={(v) => setFilter({ period: v })} />
          </div>
        </div>
      }
    >
      <ol className={s.strip} aria-label="Pipeline stages">
        {STEPS.map((st, k) => {
          const state = k < i ? "done" : k === i ? (sim.playing ? "now" : "done") : "next";
          return (
            <li key={st.id} data-state={state}>
              <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined}>
                <span className={s.stN}>{String(k + 1).padStart(2, "0")}</span>
                <span className={s.stT}>{st.short}</span>
                <span className={s.stM}>{stageMeta[k]}</span>
                {k === i && sim.playing && <i className={s.stBar} style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ol>

      <div className={s.main}>
        {/* ---- Stage inspector ---- */}
        <section className={s.insp} aria-label={`Stage ${i + 1}: ${step.label}`}>
          <header className={s.inspHead}>
            <span className={s.eyebrow}>Stage {String(i + 1).padStart(2, "0")} · {step.label}</span>
            <p>{step.lead}</p>
          </header>
          <div className={s.inspBody} tabIndex={0} role="region" aria-label="Inspector details (scrollable)">
            {i === 0 && (
              <>
                <ul className={s.sources}>
                  {SOURCES.map((x) => (
                    <li key={x.id}>
                      <b>{x.name}</b>
                      <code>{x.table}</code>
                      <span>{x.how}</span>
                      <em>{group(sim.playing ? portion(x.accepted + x.rejected, p) : x.accepted + x.rejected)} rows</em>
                    </li>
                  ))}
                </ul>
                <div className={s.feed}>
                  <Terminal label="Raw rows arriving" lines={FEED} shown={sim.playing ? portion(FEED.length, p * 1.2) : FEED.length} />
                </div>
              </>
            )}

            {i === 1 && (
              <>
                <div className={s.tally}>
                  <span><b>{group(RECEIVED)}</b> received</span>
                  <span data-tone="err"><b>{REJECTED.length}</b> rejected</span>
                  <span data-tone="ok"><b>{group(ACCEPTED)}</b> accepted</span>
                </div>
                <table className={s.tbl}>
                  <caption>quarantine.rejected_rows</caption>
                  <thead>
                    <tr><th>Source · row</th><th>Reason · rule</th></tr>
                  </thead>
                  <tbody>
                    {REJECTED.map((r, k) => (
                      <tr key={r.key + k} data-hidden={sim.playing && k >= portion(REJECTED.length, p * 1.3) ? "" : undefined}>
                        <td><code>{r.src} · {r.key}</code><small>{r.value}</small></td>
                        <td><span className={s.reason}>{r.reason}</span><small>{r.rule}</small></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className={s.note}>Reconciled after validation: {TOTAL.customers} invoices = {TOTAL.customers} closed-won deals; invoice total {money(TOTAL.revenue)} = won deal value.</p>
              </>
            )}

            {i === 2 && (
              <>
                <ol className={s.lineage} aria-label="Lineage">
                  <li>raw.* (4)</li>
                  <li>stg_* (4)</li>
                  <li>int_spend · int_revenue</li>
                  <li data-on="">fct_growth_weekly</li>
                </ol>
                <div className={s.code}>
                  <CodeView code={MODEL} lang="sql" wrap reveal={sim.playing ? Math.min(1, p * 1.4) : 1} label="fct_growth_weekly.sql" />
                </div>
                <div className={s.build}>
                  <Terminal label="dbt build" lines={BUILD} shown={sim.playing ? portion(BUILD.length, Math.max(0, p * 2 - 0.9)) : BUILD.length} />
                </div>
              </>
            )}

            {i === 3 && (
              <>
                <div className={s.codeSm}>
                  <CodeView code={aggSql} lang="sql" label="Aggregation query" />
                </div>
                <table className={s.tbl} data-num="">
                  <caption>{sl.rows.length} fact rows → {sl.n} weeks · {fDesc}</caption>
                  <thead>
                    <tr><th>Week</th><th>Leads</th><th>Cust.</th><th>Spend</th><th>Revenue</th></tr>
                  </thead>
                  <tbody>
                    {sl.weeks.map((w) => (
                      <tr key={w.w}>
                        <td>{weekLabel(w.w)}</td><td>{group(w.all.leads)}</td><td>{w.all.customers}</td><td>{money(w.all.spend)}</td><td>{money(w.all.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><td>Total</td><td>{group(t.leads)}</td><td>{t.customers}</td><td>{money(t.spend)}</td><td>{money(t.revenue)}</td></tr>
                  </tfoot>
                </table>
              </>
            )}

            {i === 4 && (
              <dl className={s.defs}>
                {[
                  ["Revenue", "Σ won deals × deal value", money(t.revenue)],
                  ["Pipeline", "Σ opportunities × deal value", money(t.pipeline)],
                  ["New customers", "Σ closed-won", group(t.customers)],
                  ["CAC", `spend ÷ customers = ${money(t.spend)} ÷ ${t.customers}`, money(cac(t))],
                  ["Visit → lead", `leads ÷ sessions = ${group(t.leads)} ÷ ${group(t.sessions)}`, ratio(t.leads, t.sessions)],
                  ["Lead → opp", `opps ÷ leads = ${group(t.opps)} ÷ ${group(t.leads)}`, ratio(t.opps, t.leads)],
                  ["Win rate", `customers ÷ opps = ${t.customers} ÷ ${group(t.opps)}`, ratio(t.customers, t.opps)],
                ].map(([k, formula, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd><code>{formula}</code><b>{v}</b></dd>
                  </div>
                ))}
              </dl>
            )}

            {i === 5 && (
              <table className={s.tbl} data-num="">
                <caption>Revenue · channel × region · {fDesc}</caption>
                <thead>
                  <tr><th>Channel</th>{sl.rgs.map((r) => <th key={r}>{r === "na" ? "NA" : RG_META[r].label}</th>)}<th>Total</th></tr>
                </thead>
                <tbody>
                  {sl.chs.map((c) => (
                    <tr key={c}>
                      <td><i className={s.sw} style={{ background: CH_META[c].color }} aria-hidden="true" />{CH_META[c].label}</td>
                      {sl.rgs.map((r) => <td key={r}>{money(sum(sl.rows.filter((x) => x.c === c && x.r === r)).revenue)}</td>)}
                      <td>{money(sl.byCh.find((x) => x.id === c)!.agg.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><td>Total</td>{sl.byRg.map((x) => <td key={x.id}>{money(x.agg.revenue)}</td>)}<td>{money(t.revenue)}</td></tr>
                </tfoot>
              </table>
            )}

            {i === 6 && (
              <Inspector
                label="Report endpoint"
                head={`GET /api/reports/weekly?channel=${f.ch}&region=${f.rg}&weeks=${sl.n}`}
                status="200"
                tone="ok"
                headers={[["content-type", "application/json"], ["cache-control", "private, max-age=300"], ["x-model", "fct_growth_weekly@2026-12-07"]]}
                body={JSON.stringify(
                  {
                    filter: { channel: f.ch, region: f.rg, from: weekIso(sl.w0) },
                    totals: { revenue: t.revenue, pipeline: t.pipeline, customers: t.customers, spend: t.spend, cac: Math.round(cac(t)) },
                    weeks: sl.weeks.slice(-2).map((w) => ({ week: weekIso(w.w), revenue: w.all.revenue, leads: w.all.leads, spend: w.all.spend })),
                    anomalies: det.flagged.map((x) => ({ segment: `${x.c}/${x.r}`, week: weekIso(x.w), z: Number(x.z.toFixed(1)) })),
                  },
                  null,
                  2,
                )}
              />
            )}

            {i === 7 && <Detect det={det} />}

            {i === 8 && (
              <>
                <ol className={s.exec}>
                  {execLines.map((l) => <li key={l}>{l}</li>)}
                </ol>
                <p className={s.note}>Sent Mondays 08:00 UTC by a scheduled Worker (<code>cron: 0 8 * * 1</code>) to the leadership channel. Same filter, same numbers as the dashboard.</p>
              </>
            )}

            {i === 9 && (
              <>
                <p className={s.detHead} data-tone={rec.tone}>
                  <b>{rec.title}</b>
                </p>
                <pre className={s.rule}>{rec.math.join("\n")}</pre>
                <dl className={s.kv}>
                  {rec.evidence.map(([k, v]) => (
                    <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                <ul className={s.assume} aria-label="Assumptions">
                  {rec.assumptions.map((a) => <li key={a}>{a}</li>)}
                </ul>
                <p className={s.note}>Recomputed on every filter change. Remove Paid social or EMEA from the filter and the anomaly leaves the view, so the recommendation falls back to comparing CAC across the visible segments.</p>
              </>
            )}
          </div>
        </section>

        {/* ---- Executive dashboard ---- */}
        <section className={s.dash} aria-label="Executive dashboard">
          <div className={s.summary} data-focus={focus === "summary" ? "" : undefined}>
            <span className={s.eyebrow}>Executive view · {fDesc}</span>
            <p>{i >= 8 ? execLines[0] : hasData ? "Summary is written after anomaly detection." : "Waiting for aggregated data."}</p>
            {anomaly ? (
              <button type="button" className={s.alert} onClick={() => sim.go(7)}>
                <Status tone="warn">1 anomaly · {segName(anomaly)}</Status>
              </button>
            ) : (
              i >= 7 && <Status tone="ok">No anomalies</Status>
            )}
          </div>

          <div className={s.kpis} data-focus={focus === "kpis" ? "" : undefined}>
            {kpis.map(([k, v, sub]) => (
              <Metric key={k} label={k} value={hasData ? v : "—"} delta={hasData ? sub : "awaiting data"} />
            ))}
          </div>

          <div className={s.mid}>
            <div className={s.card} data-focus={focus === "chart" ? "" : undefined}>
              <div className={s.cardHead}>
                <h4>Weekly {metric} by channel</h4>
                <Segmented label="Chart metric" options={METRIC_OPTS} value={metric} onChange={setMetric} />
                <Segmented label="Chart or table" options={[{ id: "chart", label: "Chart" }, { id: "table", label: "Table" }]} value={view} onChange={setView} />
              </div>
              <ul className={s.legend} aria-label="Legend">
                {sl.chs.map((c) => (
                  <li key={c}><i style={{ background: CH_META[c].color }} aria-hidden="true" />{CH_META[c].label}</li>
                ))}
              </ul>
              {view === "chart" ? (
                <div className={s.plot} data-empty={hasData ? undefined : ""}>
                  <div className={s.grid} aria-hidden="true">
                    {ticks.map((v) => (
                      <span key={v} style={{ bottom: `${(v / yMax) * 100}%` }}><em>{fmtMetric(metric, v)}</em></span>
                    ))}
                  </div>
                  <div className={s.cols} style={{ gridTemplateColumns: `repeat(${sl.n}, minmax(0, 1fr))` }}>
                    {sl.weeks.map((w, k) => {
                      const flagged = anomaly && anomaly.w === w.w;
                      return (
                        <button
                          key={w.w}
                          type="button"
                          className={s.col}
                          data-anom={flagged ? "" : undefined}
                          onMouseEnter={() => setHover(k)}
                          onMouseLeave={() => setHover(null)}
                          onFocus={() => setHover(k)}
                          onBlur={() => setHover(null)}
                          aria-label={`Week of ${weekLabel(w.w)}: ${fmtMetric(metric, w.all[metric])} total; ${sl.chs.map((c) => `${CH_META[c].label} ${fmtMetric(metric, w.byCh[c]![metric])}`).join(", ")}`}
                        >
                          <span className={s.stack} style={{ height: hasData ? `${(w.all[metric] / yMax) * 100}%` : "0%" }}>
                            {sl.chs.filter((c) => w.byCh[c]![metric] > 0).map((c) => (
                              <i key={c} style={{ flexGrow: w.byCh[c]![metric], background: CH_META[c].color }} />
                            ))}
                          </span>
                          <small>W{w.w + 1}</small>
                        </button>
                      );
                    })}
                  </div>
                  {anomaly && anomaly.w >= sl.w0 && (
                    <button type="button" className={s.pin} style={{ left: `calc(46px + (100% - 46px) * ${(anomaly.w - sl.w0 + 0.5) / sl.n})` }} data-edge={(anomaly.w - sl.w0 + 0.5) / sl.n > 0.8 ? "" : undefined} onClick={() => sim.go(7)} aria-label={`Anomaly in the week of ${weekLabel(anomaly.w)}: ${segName(anomaly)}. Show how it was detected.`}>
                      Anomaly
                    </button>
                  )}
                  {hover != null && hasData && (
                    <div className={s.tip} style={hover < sl.n / 2 ? { left: `calc(50px + (100% - 46px) * ${(hover + 1) / sl.n})` } : { right: `calc(4px + (100% - 46px) * ${(sl.n - hover) / sl.n})` }} aria-hidden="true">
                      <b>Week of {weekLabel(sl.weeks[hover].w)}</b>
                      {[...sl.chs].reverse().map((c) => (
                        <span key={c}><i style={{ background: CH_META[c].color }} />{CH_META[c].label}<em>{fmtMetric(metric, sl.weeks[hover].byCh[c]![metric])}</em></span>
                      ))}
                      <span data-total=""><i />Total<em>{fmtMetric(metric, sl.weeks[hover].all[metric])}</em></span>
                    </div>
                  )}
                  {!hasData && <p className={s.empty}>No aggregated data yet. The chart reads fct_growth_weekly.</p>}
                </div>
              ) : (
                <div className={s.tableWrap}>
                  <table className={s.tbl} data-num="">
                    <caption className={d.sr}>Weekly {metric} by channel, {fDesc}</caption>
                    <thead>
                      <tr><th>Week</th>{sl.chs.map((c) => <th key={c}>{CH_META[c].label}</th>)}<th>Total</th></tr>
                    </thead>
                    <tbody>
                      {sl.weeks.map((w) => (
                        <tr key={w.w} data-anom={anomaly?.w === w.w ? "" : undefined}>
                          <td>{weekLabel(w.w)}</td>
                          {sl.chs.map((c) => <td key={c}>{hasData ? fmtMetric(metric, w.byCh[c]![metric], true) : "—"}</td>)}
                          <td>{hasData ? fmtMetric(metric, w.all[metric], true) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className={s.card} data-focus={focus === "segments" ? "" : undefined}>
              <div className={s.cardHead}>
                <h4>Revenue by segment</h4>
                <Segmented label="Segment by" options={[{ id: "channel", label: "Channel" }, { id: "region", label: "Region" }]} value={segBy} onChange={setSegBy} />
              </div>
              <table className={s.segs}>
                <thead>
                  <tr><th>{segBy === "channel" ? "Channel" : "Region"}</th><th><span className={d.sr}>Revenue bar</span></th><th>Revenue</th><th>CAC</th></tr>
                </thead>
                <tbody>
                  {segs.map((x) => (
                    <tr key={x.id}>
                      <td><i className={s.sw} style={{ background: x.color || "rgb(244 245 247 / 0.5)" }} aria-hidden="true" />{x.name}</td>
                      <td>
                        <span className={s.bar}><i style={{ width: hasData ? `${(x.agg.revenue / segMax) * 100}%` : "0%", background: x.color || "rgb(244 245 247 / 0.42)" }} /></span>
                      </td>
                      <td>{hasData ? money(x.agg.revenue) : "—"}</td>
                      <td>{hasData ? money(cac(x.agg)) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><td>Total</td><td /><td>{hasData ? money(t.revenue) : "—"}</td><td>{hasData ? money(cac(t)) : "—"}</td></tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className={s.bot}>
            <div className={s.card} data-focus={focus === "kpis" ? "" : undefined}>
              <div className={s.cardHead}><h4>Funnel · step conversion</h4></div>
              <ol className={s.funnel}>
                {([["Sessions", t.sessions, 0], ["Leads", t.leads, t.sessions], ["Opportunities", t.opps, t.leads], ["Customers", t.customers, t.opps]] as const).map(([k, v, prev]) => (
                  <li key={k}>
                    <span>{k}</span>
                    <b>{hasData ? group(v) : "—"}</b>
                    <span className={s.bar}><i style={{ width: hasData && prev ? `${(v / prev) * 100}%` : "0%" }} /></span>
                    <em>{!hasData ? "" : prev ? ratio(v, prev) : "base"}</em>
                  </li>
                ))}
              </ol>
            </div>
            <div className={s.card} data-focus={focus === "rec" ? "" : undefined}>
              <div className={s.cardHead}><h4>Recommendation</h4></div>
              {i >= 9 ? <RecView rec={rec} compact /> : <p className={s.empty} data-inline="">Written in step 10, after anomaly detection and the summary.</p>}
            </div>
          </div>
        </section>
      </div>
      <p className={d.sr}>Every panel recalculates from the same filtered example dataset. Select a pipeline stage to inspect it.</p>
    </DemoFrame>
  );
}

function RecView({ rec, compact }: { rec: Rec; compact?: boolean }) {
  return (
    <div className={s.rec} data-compact={compact ? "" : undefined} data-tone={rec.tone}>
      <b>{rec.title}</b>
      <p>{rec.body}</p>
      <dl>
        {rec.evidence.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <ul aria-label="Assumptions">
        {rec.assumptions.map((a) => <li key={a}>{a}</li>)}
      </ul>
    </div>
  );
}

function Detect({ det }: { det: Detection }) {
  const x = det.flagged[0] ?? det.top;
  if (!x) return <p className={s.note}>No segment-week in view has 8 weeks of history.</p>;
  const lo = Math.min(...x.cpl, x.med - (Z_LIMIT * x.mad) / 0.6745);
  const hi = Math.max(...x.cpl, x.med + (Z_LIMIT * x.mad) / 0.6745);
  const W = 340, H = 110, pad = 8;
  const px = (w: number) => pad + (w / (WEEKS - 1)) * (W - pad * 2);
  const py = (v: number) => H - pad - ((v - lo) / (hi - lo || 1)) * (H - pad * 2);
  const band = (Z_LIMIT * x.mad) / 0.6745;
  const flagged = Math.abs(x.z) > Z_LIMIT;
  return (
    <>
      <pre className={s.rule}>
        {`for each segment-week with 8 prior weeks:\n  cpl    = spend / leads\n  median = median(cpl, trailing 8)\n  MAD    = median(|cpl − median|)\n  z      = 0.6745 × (cpl − median) / MAD\n  flag if |z| > ${Z_LIMIT}`}
      </pre>
      <div className={s.tally}>
        <span><b>{det.checked}</b> checked</span>
        <span data-tone={det.flagged.length ? "warn" : "ok"}><b>{det.flagged.length}</b> flagged</span>
      </div>
      <p className={s.detHead}>
        {flagged ? "Flagged" : "Largest deviation, within limit"}: <b>{segName(x)}</b>, week of {weekLabel(x.w)}
      </p>
      <svg className={s.mini} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cost per lead for ${segName(x)} over 12 weeks; week of ${weekLabel(x.w)} is ${money(x.cpl[x.w])} against a band of ${money(x.med - band)} to ${money(x.med + band)}.`}>
        <rect x={px(x.w - 8)} width={px(x.w - 1) - px(x.w - 8)} y={py(x.med + band)} height={Math.max(1, py(x.med - band) - py(x.med + band))} className={s.miniBand} />
        <line x1={px(x.w - 8)} x2={px(x.w)} y1={py(x.med)} y2={py(x.med)} className={s.miniMed} />
        <polyline points={x.cpl.map((v, w) => `${px(w)},${py(v)}`).join(" ")} className={s.miniLine} />
        <circle cx={px(x.w)} cy={py(x.cpl[x.w])} r={5} className={s.miniDot} data-flag={flagged ? "" : undefined} />
      </svg>
      <dl className={s.kv}>
        <div><dt>Cost per lead</dt><dd>{usd(x.cpl[x.w])} ({usd(x.spend)} ÷ {x.leads})</dd></div>
        <div><dt>Trailing median</dt><dd>{money(x.med)}</dd></div>
        <div><dt>MAD</dt><dd>${x.mad.toFixed(2)}</dd></div>
        <div><dt>Band (|z| ≤ {Z_LIMIT})</dt><dd>{money(x.med - band)} – {money(x.med + band)}</dd></div>
        <div><dt>Modified z</dt><dd>{x.z.toFixed(1)}</dd></div>
      </dl>
    </>
  );
}
