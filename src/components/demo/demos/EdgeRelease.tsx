"use client";

import { useState, type CSSProperties } from "react";
import { CodeView, Terminal, type TermLine } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, EventLog, Inspector, Metric, Segmented, Status, Tabs, type LogItem, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./cloud.module.css";

/*
 * Cloud infrastructure: one release of a Next.js app to Cloudflare's edge.
 *
 * The app is built with the OpenNext adapter and runs as a Worker with
 * static assets; Postgres is reached through a Hyperdrive binding. Every
 * panel reads from the same small model: a fixed (example) request mix per
 * edge location, the cache rule state, and the traffic split between the
 * previous and the new Worker version at the current step. Toggling the
 * cache rule or the scenario recomputes HIT ratio, origin requests, error
 * rates and the guard verdict from that model, so the numbers always agree.
 */

type Scenario = "healthy" | "failing";
type Tab = "build" | "rollout" | "edge" | "config" | "cache" | "monitor";
type RStep = Step & { detail: string; tab: Tab; secs: number };

const COMMON: RStep[] = [
  { id: "push", label: "Push to main", detail: "Workers Builds", secs: 6, ms: 2400, tab: "build" },
  { id: "install", label: "Install", detail: "npm ci", secs: 24, ms: 2200, tab: "build" },
  { id: "checks", label: "Checks", detail: "tsc · 148 tests", secs: 52, ms: 2800, tab: "build" },
  { id: "build", label: "Build", detail: "OpenNext", secs: 78, ms: 3000, tab: "build" },
  { id: "upload", label: "Upload", detail: "new version", secs: 9, ms: 2800, tab: "build" },
  { id: "preview", label: "Preview", detail: "behind Access", secs: 21, ms: 3200, tab: "rollout" },
  { id: "edge", label: "Edge checks", detail: "DNS · TLS", secs: 4, ms: 3200, tab: "edge" },
  { id: "canary", label: "Canary", detail: "split 90 / 10", secs: 12, ms: 3000, tab: "rollout" },
];
const STEPS: Record<Scenario, RStep[]> = {
  healthy: [
    ...COMMON,
    { id: "health", label: "Health checks", detail: "10 windows ok", secs: 300, ms: 3800, tab: "monitor" },
    { id: "ramp", label: "Ramp", detail: "split 50 / 50", secs: 600, ms: 3000, tab: "rollout" },
    { id: "full", label: "Full traffic", detail: "split 0 / 100", secs: 10, ms: 2600, tab: "rollout" },
    { id: "watch", label: "Watch", detail: "all green", secs: 900, ms: 3400, tab: "monitor" },
  ],
  failing: [
    ...COMMON,
    { id: "guard", label: "Guard trips", detail: "5xx · 503", secs: 60, ms: 3800, tab: "monitor" },
    { id: "rollback", label: "Rollback", detail: "automatic", secs: 6, ms: 3000, tab: "rollout" },
    { id: "alert", label: "Alert raised", detail: "ops notified", secs: 2, ms: 2600, tab: "monitor" },
    { id: "restored", label: "Restored", detail: "health 200", secs: 120, ms: 3400, tab: "rollout" },
  ],
};
const CANARY = 7;
const GUARD = 8;

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "healthy", label: "Healthy release" },
  { id: "failing", label: "Failing health check" },
];

const PREV = { version: "3f9a2c1e", commit: "c2d4e81" };
const RELEASE: Record<Scenario, { version: string; commit: string; message: string; file: string; diff: string; mark: number[] }> = {
  healthy: {
    version: "8b71d0e4",
    commit: "a41c9e2",
    message: "feat: show quote totals in the visitor's currency",
    file: "summary.tsx",
    diff: `// src/app/(site)/quote/summary.tsx
- const total = formatMoney(quote.total, "USD");
+ const total = formatMoney(quote.total, quote.currency ?? "USD");
`,
    mark: [3],
  },
  failing: {
    version: "5c2e9a07",
    commit: "e5b07f3",
    message: "perf: direct database connection for report queries",
    file: "postgres.ts",
    diff: `// src/server/db/postgres.ts
- const url = env.HYPERDRIVE.connectionString; // pooled by Hyperdrive
+ const url = env.DATABASE_URL; // direct: one new connection per request
  const sql = postgres(url, { max: 1, fetch_types: false });
`,
    mark: [3],
  },
};

/* ---- Time ----------------------------------------------------------------- */

const startOf = (steps: RStep[], i: number) => steps.slice(0, i).reduce((n, st) => n + st.secs, 0);
const mmss = (t: number) => {
  const v = Math.max(0, Math.floor(t));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
};

/* ---- Traffic model (example numbers, per minute) --------------------------- */

const LOCS = [
  { code: "LHR", rpm: 1800, warm: 0.97 },
  { code: "FRA", rpm: 1500, warm: 0.96 },
  { code: "AMS", rpm: 1100, warm: 0.95 },
  { code: "SIN", rpm: 1200, warm: 0.95 },
  { code: "NRT", rpm: 1000, warm: 0.93 },
  { code: "SYD", rpm: 800, warm: 0.9 },
  { code: "GRU", rpm: 700, warm: 0.88 },
  { code: "ORD", rpm: 1000, warm: 0.94 },
  { code: "IAD", rpm: 1700, warm: 0.97 },
  { code: "SJC", rpm: 1200, warm: 0.95 },
];

function traffic(cacheOn: boolean) {
  const rows = LOCS.map((l) => {
    const assets = (l.rpm * 60) / 100;
    const pages = (l.rpm * 35) / 100;
    const api = (l.rpm * 5) / 100;
    const pageHits = cacheOn ? Math.round(pages * l.warm) : 0;
    const hits = assets + pageHits;
    return { ...l, assets, pages, api, pageHits, hits, origin: pages - pageHits + api };
  });
  const sum = (k: "rpm" | "assets" | "pages" | "api" | "pageHits" | "hits" | "origin") => rows.reduce((n, r) => n + r[k], 0);
  const total = sum("rpm");
  const renders = sum("pages") - sum("pageHits");
  return { rows, total, assets: sum("assets"), pages: sum("pages"), api: sum("api"), pageHits: sum("pageHits"), hits: sum("hits"), origin: sum("origin"), renders, queries: renders * 3 + sum("api") * 2 };
}

/** Share of requests (0..100) on the new version at step i. */
function splitAt(sc: Scenario, i: number) {
  if (i < CANARY) return 0;
  if (i <= GUARD) return 10;
  if (sc === "failing") return 0;
  return i === 9 ? 50 : 100;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (x: number, dp = 1) => `${(x * 100).toFixed(dp)}%`;

/* ---- Static configuration -------------------------------------------------- */

const DNS: { type: string; name: string; content: string; proxied: boolean; note?: string }[] = [
  { type: "Worker", name: "example.com", content: "studio-production", proxied: true, note: "custom domain" },
  { type: "CNAME", name: "www", content: "example.com", proxied: true, note: "301 to apex" },
  { type: "Worker", name: "preview", content: "studio-preview", proxied: true, note: "Access" },
  { type: "MX", name: "example.com", content: "mx1.mail.example.net", proxied: false },
  { type: "TXT", name: "_dmarc", content: "v=DMARC1; p=quarantine", proxied: false },
];

const SECURITY: [string, string][] = [
  ["WAF", "Managed ruleset · on"],
  ["Rate limit", "/api/inquiry · 20 req / 10 s per IP"],
  ["Access", "preview.example.com + preview URLs"],
  ["Outbound", "global_fetch_strictly_public"],
];

const ENV_ROWS: { key: string; kind: "var" | "binding" | "secret" | "setting"; preview: string; production: string }[] = [
  { key: "name", kind: "setting", preview: "studio-preview", production: "studio-production" },
  { key: "DEPLOY_ENV", kind: "var", preview: "preview", production: "production" },
  { key: "PORTAL_DATA", kind: "var", preview: "fixtures", production: "database" },
  { key: "MFA_ENFORCEMENT", kind: "var", preview: "off", production: "required" },
  { key: "HYPERDRIVE", kind: "binding", preview: "hd-preview", production: "hd-production" },
  { key: "ASSETS", kind: "binding", preview: ".open-next/assets", production: ".open-next/assets" },
  { key: "crons", kind: "setting", preview: "*/15 * * * *", production: "*/5 * * * *" },
  { key: "APP_ENCRYPTION_KEY", kind: "secret", preview: "set", production: "set" },
  { key: "CRON_SECRET", kind: "secret", preview: "set", production: "set" },
  { key: "DATABASE_URL", kind: "secret", preview: "set", production: "set · migrations only" },
  { key: "SEED_TOKEN", kind: "secret", preview: "set", production: "not set" },
];

const WRANGLER = `// wrangler.jsonc (excerpt)
"main": "cf-worker.mjs",
"compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
"assets": { "directory": ".open-next/assets", "binding": "ASSETS" },
"observability": { "enabled": true },
"env": {
  "production": {
    "name": "studio-production",
    "vars": { "DEPLOY_ENV": "production" },
    "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "hd-production" }],
    "triggers": { "crons": ["*/5 * * * *"] }
  }
}
// secrets: wrangler secret put <NAME> --env production
`;

const CACHE_RULES = [
  { path: "/_next/static/*", what: "Static assets · immutable · served without invoking the Worker", locked: "always" },
  { path: "/, /services/*, /work/*", what: "Rendered pages · ISR revalidate 300 s · incremental cache (R2) + regional cache", locked: null },
  { path: "/api/*", what: "no-store · always rendered (health, inquiry)", locked: "bypass" },
  { path: "/portal/*", what: "private, no-store · per signed-in user", locked: "bypass" },
];

/* ---- Edge map geometry ----------------------------------------------------- */

const CX = 200;
const CY = 160;
const RING = 120;
const r2 = (v: number) => Math.round(v * 100) / 100;
const NODES = LOCS.map((l, k) => {
  const a = ((-72 + k * 36) * Math.PI) / 180;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  return { ...l, x: r2(CX + RING * c), y: r2(CY + RING * sn), lx: r2(CX + (RING + 31) * c), ly: r2(CY + (RING + 31) * sn + 3), anchor: (Math.abs(c) < 0.35 ? "middle" : c > 0 ? "start" : "end") as "middle" | "start" | "end" };
});
const NODE_C = 2 * Math.PI * 19;
const CORE_C = 2 * Math.PI * 52;

/* ---- Component ------------------------------------------------------------- */

export default function EdgeRelease() {
  const [scenario, setScenario] = useState<Scenario>("healthy");
  const [cacheOn, setCacheOn] = useState(true);
  const steps = STEPS[scenario];
  const sim = useSimulation(steps);
  const [picked, setPicked] = useState<{ tab: Tab; at: number } | null>(null);

  const i = sim.index;
  const p = Math.max(0, Math.min(1, sim.progress)); // the clock's first frame can report a tiny negative value
  const step = steps[i];
  const tab: Tab = picked && picked.at === i ? picked.tab : step.tab;
  const rel = RELEASE[scenario];
  const failing = scenario === "failing";

  const t = traffic(cacheOn);
  const split = splitAt(scenario, i);
  const broken = failing && i === GUARD;
  const rolledBack = failing && i > GUARD;
  const newRpm = (t.total * split) / 100;
  const newOrigin = Math.round((t.origin * split) / 100);
  const tripRate = Math.round((t.origin * 10) / 100) / ((t.total * 10) / 100); // new-version 5xx rate while the pool is exhausted
  const newErr = broken ? newOrigin : 0;
  const errRate = newRpm ? newErr / newRpm : 0;
  const p95 = cacheOn ? 46 : 118;
  const cpu = cacheOn ? 7.9 : 23.6;
  const baseConn = cacheOn ? 22 : 38;
  const conn = failing && i === CANARY ? 64 : broken ? 100 : baseConn;
  const clock = startOf(steps, i) + step.secs * p;
  const reveal = (at: number, n: number) => (i > at ? n : i === at ? portion(n, p) : 0);

  // What the timeline adds up to.
  const buildSecs = startOf(steps, 5);
  const keyLabel = failing ? "Commit → rollback" : "Commit → full traffic";
  const keySecs = failing ? startOf(steps, 10) : startOf(steps, 11);
  const detectSecs = steps[CANARY].secs + steps[GUARD].secs;

  const live = split === 0 ? PREV.version : split === 100 ? rel.version : `${PREV.version} + ${rel.version}`;
  const status = sim.playing
    ? `T+${mmss(clock)} · ${step.label}`
    : sim.done
      ? failing
        ? `Rolled back · ${PREV.version} serving`
        : `Live · ${rel.version} at 100`
      : `Paused · step ${i + 1} of ${steps.length}`;
  const statusTone: Tone = sim.playing ? (broken ? "err" : "run") : sim.done ? (failing ? "warn" : "ok") : "idle";

  const chipTone = (k: number): Tone => {
    if (k > i) return "idle";
    if (failing && k === GUARD) return "err";
    if (failing && k > GUARD) return k === 11 ? "ok" : "warn";
    return k === i && sim.playing ? "run" : "ok";
  };

  const tabs: { id: Tab; label: string; badge?: string }[] = [
    { id: "build", label: "Build" },
    { id: "rollout", label: "Rollout", badge: split ? `${split}` : undefined },
    { id: "edge", label: "DNS & TLS" },
    { id: "config", label: "Config" },
    { id: "cache", label: "Cache" },
    { id: "monitor", label: "Monitor", badge: broken || (failing && i === 10) ? "!" : undefined },
  ];

  /* Build log */
  const buildLines: (TermLine & { at: number })[] = [
    { at: 0, text: `Workers Builds · studio-production · main @ ${rel.commit}`, tone: "dim" },
    { at: 0, text: rel.message, tone: "dim" },
    { at: 1, text: "npm ci", tone: "cmd" },
    { at: 1, text: "added 612 packages, audited 613 in 23s · 0 vulnerabilities", tone: "dim" },
    { at: 2, text: "npm run typecheck && npm test", tone: "cmd" },
    { at: 2, text: "tsc --noEmit · 0 errors", tone: "ok" },
    { at: 2, text: "Tests  148 passed (148) · 38.4 s", tone: "ok" },
    { at: 3, text: "npx opennextjs-cloudflare build", tone: "cmd" },
    { at: 3, text: "next build · 46 routes (31 static, 15 dynamic)", tone: "dim" },
    { at: 3, text: "Worker saved in .open-next/worker.js · 214 static assets", tone: "dim" },
    { at: 3, text: "Total upload 3.71 MiB · gzip 1.06 MiB", tone: "ok" },
    { at: 4, text: "npx wrangler versions upload --env production", tone: "cmd" },
    { at: 4, text: "Bindings: env.HYPERDRIVE · env.ASSETS · env.WORKER_SELF_REFERENCE · vars.DEPLOY_ENV", tone: "dim" },
    { at: 4, text: `Worker Version ID: ${rel.version} · receives no traffic until deployed`, tone: "ok" },
    { at: 4, text: `Preview URL: https://${rel.version}-studio-production.example.workers.dev`, tone: "ok" },
  ];
  const buildShown = buildLines.filter((l) => l.at < i).length + (i <= 4 ? portion(buildLines.filter((l) => l.at === i).length, p) : 0);

  /* Deployment command at this step */
  const cmd =
    i < 4
      ? `# production serves ${PREV.version} at 100%`
      : i < CANARY
        ? `npx wrangler versions upload --env production\n# ${rel.version} uploaded · 0% of traffic`
        : rolledBack
          ? `npx wrangler versions deploy ${PREV.version}@100% -y --env production\n# automatic rollback by release-guard`
          : `npx wrangler versions deploy ${PREV.version}@${100 - split}% ${rel.version}@${split}% -y --env production\n# gradual deployment`;

  /* Health checks and guard events */
  const T = (k: number, off: number) => `T+${mmss(startOf(steps, k) + off)}`;
  const winRate = [0, tripRate / 2, tripRate];
  const events: (LogItem & { at: number })[] = failing
    ? [
        { at: CANARY, t: T(CANARY, 12), text: `Canary live · ${rel.version} at 10`, tone: "info", meta: "split" },
        { at: GUARD, t: T(GUARD, 0), text: "GET /api/health → 200 · 41 ms", tone: "ok", meta: "check" },
        { at: GUARD, t: T(GUARD, 30), text: "GET /api/health → 503 · database unreachable", tone: "err", meta: "check" },
        { at: GUARD, t: T(GUARD, 30), text: `Window 1 · 5xx ${pct(winRate[1], 2)} on new version`, tone: "warn", meta: "> 1.00%" },
        { at: GUARD, t: T(GUARD, 60), text: `Window 2 · 5xx ${pct(winRate[2], 2)} · guard tripped`, tone: "err", meta: "2 of 2" },
        { at: 9, t: T(9, 6), text: `Rolled back · ${PREV.version} at 100 in ${mmss(steps[9].secs)}`, tone: "warn", meta: "auto" },
        { at: 10, t: T(10, 2), text: "Alert sent · ops@example.com", tone: "warn", meta: "notify" },
        { at: 11, t: T(11, 120), text: `Restored · health 200 · ${baseConn}/100 connections`, tone: "ok", meta: "verified" },
      ]
    : [
        { at: CANARY, t: T(CANARY, 12), text: `Canary live · ${rel.version} at 10`, tone: "info", meta: "split" },
        { at: GUARD, t: T(GUARD, 0), text: "GET /api/health → 200 · 38 ms · migrations 19", tone: "ok", meta: "check" },
        { at: GUARD, t: T(GUARD, 300), text: "10 of 10 windows clean · guard passed", tone: "ok", meta: "5xx 0.00%" },
        { at: 9, t: T(9, 0), text: "Split 50 / 50 · health 200", tone: "ok", meta: "ramp" },
        { at: 10, t: T(10, 10), text: `Split 0 / 100 · ${PREV.version} kept for rollback`, tone: "ok", meta: "full" },
        { at: 11, t: T(11, 900), text: "Watch complete · no alerts", tone: "ok", meta: "15:00" },
      ];
  const eventsShown = events.filter((e) => e.at < i).length + portion(events.filter((e) => e.at === i).length, p);

  /* Canary analysis chart: 30 s windows of new-version 5xx */
  const windows = failing ? winRate : Array.from({ length: 11 }, () => 0);
  const winShown = i < CANARY ? 0 : i === CANARY ? 1 : i === GUARD ? 1 + portion(windows.length - 1, p) : windows.length;
  const yMax = failing ? Math.max(4, Math.ceil(tripRate * 100 * 1.25)) : 2;
  const wx = (k: number) => r2(30 + (k * 256) / 10);
  const wy = (v: number) => r2(104 - (Math.min(v * 100, yMax) / yMax) * 88);

  const health =
    i < GUARD
      ? null
      : broken || (failing && i === 9)
        ? { head: "HTTP/2 503", tone: "err" as Tone, status: "Unhealthy", body: { ok: false, commit: rel.commit, environment: "production", database: { driver: "postgres", reachable: false, error: "sorry, too many clients already" } } }
        : { head: "HTTP/2 200", tone: "ok" as Tone, status: "Healthy", body: { ok: true, commit: rolledBack ? PREV.commit : rel.commit, environment: "production", database: { driver: "postgres", reachable: true, migrations: 19, latest: "0019_quote_currency" } } };
  const healthVersion = rolledBack && i >= 10 ? PREV.version : rel.version;

  const guardRows: [string, string, Tone][] = [
    ["GET /api/health = 200", i < GUARD ? (i === CANARY ? "watching" : "—") : broken || (failing && i > GUARD) ? "503 · tripped" : "pass", i < CANARY ? "idle" : i === CANARY ? "run" : failing ? "err" : "ok"],
    ["5xx on new version ≤ 1.00% (2 windows)", i < GUARD ? (i === CANARY ? "watching" : "—") : failing ? `${pct(tripRate, 2)} · tripped` : "0.00% · pass", i < CANARY ? "idle" : i === CANARY ? "run" : failing ? "err" : "ok"],
    ["CPU p95 ≤ 50 ms", i < CANARY ? "—" : `${cpu} ms · pass`, i < CANARY ? "idle" : "ok"],
  ];

  const verdict: [string, Tone] =
    i < 5
      ? [`Production keeps serving ${PREV.version} while ${rel.commit} builds.`, "idle"]
      : i < CANARY
        ? ["New version is uploaded and reachable on its preview URL only; it receives no production traffic.", "info"]
        : i === CANARY
          ? [`Canary: ${fmt(newRpm)} of ${fmt(t.total)} requests a minute reach ${rel.version}.`, "info"]
          : broken
            ? [`${fmt(newErr)} of ${fmt(newRpm)} requests a minute on ${rel.version} fail: every server render opens its own Postgres connection and the database runs out (100/100).`, "err"]
            : rolledBack
              ? [`Automatic rollback: ${PREV.version} took all traffic back ${mmss(steps[9].secs)} after the guard tripped. ${rel.version} stays uploaded for diagnosis.`, i === 11 ? "ok" : "warn"]
              : split === 100
                ? [`${rel.version} serves all traffic. ${PREV.version} remains one command away.`, "ok"]
                : [`Guard passing: ramping ${rel.version} to ${split} of every 100 requests.`, "ok"];

  return (
    <DemoFrame
      label="Cloud infrastructure demonstration: a release to Cloudflare's edge with gradual rollout, health checks and automatic rollback"
      title="studio-production"
      path={["Workers", `live: ${live}`]}
      status={status}
      tone={statusTone}
      sim={sim}
      toolbar={
        <>
          <Segmented
            label="Release scenario"
            options={SCENARIOS}
            value={scenario}
            onChange={(v) => {
              setScenario(v);
              if (sim.index > GUARD) sim.go(GUARD);
            }}
          />
          <button type="button" className={d.btn} data-primary="" onClick={sim.replay}>
            Start release
          </button>
          <span className={s.clock} aria-label="Simulated release clock">
            T+{mmss(clock)}
          </span>
        </>
      }
    >
      <ol className={s.pipe} aria-label="Release pipeline">
        {steps.map((st, k) => (
          <li key={st.id} data-tone={chipTone(k)} data-now={k === i ? "" : undefined}>
            <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined}>
              <span className={s.pipeTop}>
                <b>{String(k + 1).padStart(2, "0")}</b>
                <time>{k < i || (k === i && p >= 1) ? mmss(st.secs) : k === i ? mmss(st.secs * p) : "–:––"}</time>
              </span>
              <span className={s.pipeLabel}>{st.label}</span>
              <small>{st.detail}</small>
              {k === i && sim.playing && <i className={s.pipeBar} style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ol>
      <p className={s.summary}>
        <span>
          Build {mmss(buildSecs)} · {keyLabel} <b>{mmss(keySecs)}</b>
        </span>
        <span>{failing ? `Canary to rollback ${mmss(detectSecs + steps[9].secs)} · rollback ${mmss(steps[9].secs)}` : `Canary holds ${mmss(steps[GUARD].secs)} · ramp holds ${mmss(steps[9].secs)}`}</span>
      </p>

      <div className={s.grid}>
        <figure className={s.map} aria-label="Edge network">
          <figcaption className={s.mapHead}>
            <span>Edge locations · requests / min (example)</span>
            <span className={s.legend}>
              <i data-v="prev" /> {PREV.version} <i data-v="new" /> {rel.version}
            </span>
          </figcaption>
          <svg viewBox="0 0 400 372" role="img" aria-label={`Ten edge locations send ${fmt(t.total)} example requests a minute to the Worker. Cache HIT ratio ${pct(t.hits / t.total)}, ${fmt(t.origin)} origin requests a minute through Hyperdrive. Traffic split ${100 - split} previous, ${split} new.`}>
            {NODES.map((n) => (
              <line key={n.code} className={s.link} x1={n.x} y1={n.y} x2={CX} y2={CY} strokeWidth={r2(0.6 + n.rpm / 900)} data-err={broken ? "" : undefined} />
            ))}
            <line className={s.dbLink} x1={CX} y1={CY + 52} x2={CX} y2={318} strokeWidth={r2(1 + t.origin / 900)} data-err={broken ? "" : undefined} />
            {NODES.map((n, k) => {
              const r = t.rows[k];
              return (
                <g key={n.code} className={s.node} data-err={broken ? "" : undefined}>
                  <circle cx={n.x} cy={n.y} r={15} className={s.nodeDot} />
                  <circle cx={n.x} cy={n.y} r={19} className={s.nodeTrack} />
                  <circle cx={n.x} cy={n.y} r={19} className={s.nodeHit} strokeDasharray={`${r2((NODE_C * r.hits) / r.rpm)} ${r2(NODE_C)}`} transform={`rotate(-90 ${n.x} ${n.y})`} />
                  <text x={n.x} y={n.y + 3.5} textAnchor="middle" className={s.nodeCode}>
                    {n.code}
                  </text>
                  <text x={n.lx} y={n.ly - 4} textAnchor={n.anchor} className={s.nodeRpm}>
                    {(n.rpm / 1000).toFixed(1)}k
                  </text>
                  <text x={n.lx} y={n.ly + 8} textAnchor={n.anchor} className={s.nodeHitT}>
                    HIT {Math.round((r.hits / r.rpm) * 100)}
                  </text>
                </g>
              );
            })}
            <circle cx={CX} cy={CY} r={46} className={s.core} />
            <circle cx={CX} cy={CY} r={52} className={s.coreTrack} />
            <circle cx={CX} cy={CY} r={52} className={s.coreNew} strokeDasharray={`${r2((CORE_C * split) / 100)} ${r2(CORE_C)}`} transform={`rotate(-90 ${CX} ${CY})`} data-err={broken ? "" : undefined} />
            <text x={CX} y={CY - 14} textAnchor="middle" className={s.coreK}>
              WORKER
            </text>
            <text x={CX} y={CY + 2} textAnchor="middle" className={s.coreName}>
              studio-production
            </text>
            <text x={CX} y={CY + 20} textAnchor="middle" className={s.coreSplit}>
              {100 - split} / {split}
            </text>
            <rect x={CX - 78} y={318} width={156} height={44} rx={9} className={s.db} data-err={broken ? "" : undefined} />
            <text x={CX} y={336} textAnchor="middle" className={s.dbT}>
              Hyperdrive → Postgres
            </text>
            <text x={CX} y={352} textAnchor="middle" className={s.dbS}>
              {fmt(t.origin)} origin req/min · {conn}/100 conn
            </text>
          </svg>
          <dl className={s.mapStats}>
            <div>
              <dt>Requests</dt>
              <dd>{fmt(t.total)}/min</dd>
            </div>
            <div>
              <dt>Cache HIT</dt>
              <dd>{pct(t.hits / t.total)}</dd>
            </div>
            <div>
              <dt>Origin</dt>
              <dd>{fmt(t.origin)}/min</dd>
            </div>
            <div data-tone={broken ? "err" : "ok"}>
              <dt>5xx</dt>
              <dd>{fmt(newErr)}/min</dd>
            </div>
          </dl>
        </figure>

        <div className={s.console}>
          <Tabs label="Release console" tabs={tabs} value={tab} onChange={(v) => setPicked({ tab: v, at: i })} />
          <div className={s.panel} role="tabpanel" aria-label={tabs.find((x) => x.id === tab)?.label}>
            {tab === "build" && (
              <div className={s.build}>
                <div className={s.commit}>
                  <span className={s.kicker}>Commit {rel.commit} · {rel.file}</span>
                  <CodeView code={rel.diff} lang="ts" numbers={false} wrap mark={failing && i >= GUARD ? rel.mark : []} label="Change in this release" />
                </div>
                <div className={s.scroll}>
                  <Terminal label="Workers Builds log" lines={buildLines} shown={buildShown} />
                </div>
              </div>
            )}

            {tab === "rollout" && (
              <div className={s.rollout}>
                <div className={s.versions} aria-label="Traffic split">
                  {[
                    { v: PREV.version, c: PREV.commit, role: "previous", share: 100 - split, key: "prev" },
                    { v: rel.version, c: rel.commit, role: rolledBack ? "rolled back" : "new", share: split, key: "new" },
                  ].map((row) => (
                    <div key={row.key} className={s.vrow} data-v={row.key} data-err={row.key === "new" && broken ? "" : undefined}>
                      <code>{row.v}</code>
                      <span className={s.vMeta}>
                        {row.role} · {row.c}
                      </span>
                      <span className={s.vBar}>
                        <i style={{ width: `${row.share}%` }} />
                      </span>
                      <b>{row.share}%</b>
                    </div>
                  ))}
                </div>
                <div className={s.cmd}>
                  <CodeView code={cmd} lang="sh" numbers={false} wrap label="Deployment command" />
                </div>
                <div className={s.cards}>
                  <div className={s.card} data-tone={i >= 5 ? "ok" : "idle"}>
                    <h4>Preview URL</h4>
                    <p className={s.mono}>{i >= 4 ? `${rel.version}-studio-production.example.workers.dev` : "available after upload"}</p>
                    <p>Cloudflare Access: team login, or the CI service token (CF-Access-Client-Id / Secret).</p>
                    <p data-tone={i >= 5 ? "ok" : "idle"}>{i >= 5 ? "Smoke: 6 of 6 routes 200 · /api/health 200" : i === 4 ? "Waiting for smoke tests" : "—"}</p>
                  </div>
                  <div className={s.card} data-tone={guardRows.some((g) => g[2] === "err") ? "err" : i >= GUARD ? "ok" : "idle"}>
                    <h4>Rollback guard</h4>
                    <ul className={s.guard}>
                      {guardRows.map(([rule, val, tone]) => (
                        <li key={rule} data-tone={tone}>
                          <span>{rule}</span>
                          <b>{val}</b>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <p className={s.verdict} data-tone={verdict[1]}>
                  {verdict[0]}
                </p>
              </div>
            )}

            {tab === "edge" && (
              <div className={s.edge}>
                <table className={s.table}>
                  <caption>DNS · example.com</caption>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Name</th>
                      <th>Content</th>
                      <th>Proxy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DNS.map((r) => (
                      <tr key={r.type + r.name}>
                        <td>{r.type}</td>
                        <td>{r.name}</td>
                        <td>
                          {r.content}
                          {r.note && <small> · {r.note}</small>}
                        </td>
                        <td data-tone={r.proxied ? "info" : "idle"}>
                          <span className={s.pill}>{r.proxied ? "Proxied" : "DNS only"}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className={s.edgeSide}>
                  <div className={s.card} data-tone="ok">
                    <h4>Edge certificate</h4>
                    <p className={s.mono}>example.com, *.example.com</p>
                    <p>
                      <Status tone="ok">Active</Status> Universal SSL · auto-renews · TLS 1.3 · min TLS 1.2 · Always Use HTTPS · HSTS
                    </p>
                  </div>
                  <ul className={s.sec} aria-label="Edge security">
                    {SECURITY.map(([k, v]) => (
                      <li key={k}>
                        <span>{k}</span>
                        <b>{v}</b>
                      </li>
                    ))}
                  </ul>
                  <p className={s.verdict} data-tone={i >= 6 ? "ok" : "idle"}>
                    {i >= 6 ? "Checked: example.com/* routes to studio-production, certificate active, cache rules in place." : "Edge checks run after the preview passes."}
                  </p>
                </div>
              </div>
            )}

            {tab === "config" && (
              <div className={s.config}>
                <table className={s.table}>
                  <caption>Environments · secret values are never shown</caption>
                  <thead>
                    <tr>
                      <th>Key</th>
                      <th>preview</th>
                      <th>production</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ENV_ROWS.map((r) => (
                      <tr key={r.key} data-kind={r.kind} data-flag={failing && r.key === "DATABASE_URL" && i >= GUARD ? "" : undefined}>
                        <td>
                          {r.key}
                          <small> {r.kind}</small>
                        </td>
                        <td>{r.kind === "secret" ? (r.preview === "set" ? "•••• set" : r.preview) : r.preview}</td>
                        <td>{r.kind === "secret" ? (r.production.startsWith("set") ? `•••• ${r.production}` : r.production) : r.production}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className={s.scroll}>
                  <CodeView code={WRANGLER} lang="ts" wrap mark={failing && i >= GUARD ? [10] : []} label="wrangler.jsonc" />
                  {failing && i >= GUARD && <p className={s.note} data-tone="err">{rel.version} bypassed the HYPERDRIVE binding (line 10) and read DATABASE_URL, which exists for migrations only.</p>}
                </div>
              </div>
            )}

            {tab === "cache" && (
              <div className={s.cache}>
                <ul className={s.rules} aria-label="Cache rules">
                  {CACHE_RULES.map((r) => (
                    <li key={r.path}>
                      <code>{r.path}</code>
                      <span>{r.what}</span>
                      {r.locked ? (
                        <span className={s.lock}>{r.locked}</span>
                      ) : (
                        <button type="button" role="switch" aria-checked={cacheOn} className={s.switch} onClick={() => setCacheOn((v) => !v)} aria-label="Cache rendered pages">
                          <i aria-hidden="true" />
                          {cacheOn ? "On" : "Off"}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                <table className={s.table}>
                  <caption>Request mix · per minute (example)</caption>
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Requests</th>
                      <th>HIT</th>
                      <th>To origin</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Static assets</td>
                      <td>{fmt(t.assets)}</td>
                      <td>{fmt(t.assets)}</td>
                      <td>0</td>
                    </tr>
                    <tr data-flag={cacheOn ? undefined : ""}>
                      <td>Pages</td>
                      <td>{fmt(t.pages)}</td>
                      <td>{fmt(t.pageHits)}</td>
                      <td>{fmt(t.renders)}</td>
                    </tr>
                    <tr>
                      <td>API</td>
                      <td>{fmt(t.api)}</td>
                      <td>0</td>
                      <td>{fmt(t.api)}</td>
                    </tr>
                    <tr className={s.total}>
                      <td>Total</td>
                      <td>{fmt(t.total)}</td>
                      <td>{fmt(t.hits)}</td>
                      <td>{fmt(t.origin)}</td>
                    </tr>
                  </tbody>
                </table>
                <div className={s.tiles}>
                  <Metric label="HIT ratio" value={pct(t.hits / t.total)} delta={`${fmt(t.hits)} of ${fmt(t.total)}`} tone={cacheOn ? "ok" : "warn"} />
                  <Metric label="Origin req/min" value={fmt(t.origin)} delta="render + Hyperdrive" />
                  <Metric label="DB queries/min" value={fmt(t.queries)} delta="3 per render, 2 per API" />
                </div>
                <p className={s.mono + " " + s.hdr}>{cacheOn ? "x-nextjs-cache: HIT · cache-control: s-maxage=300, stale-while-revalidate" : "x-nextjs-cache: MISS · every page request renders and queries Postgres"}</p>
              </div>
            )}

            {tab === "monitor" && (
              <div className={s.monitor}>
                <div className={s.tiles5}>
                  <Metric label="Requests" value={`${fmt(t.total)}/min`} delta={`${fmt(newRpm)} on new`} />
                  <Metric label="p95 latency" value={`${p95} ms`} delta="budget 200 ms" tone="ok" />
                  <Metric label="5xx · new" value={pct(errRate, 2)} delta="guard at 1.00%" tone={broken ? "err" : "ok"} />
                  <Metric label="CPU / req p95" value={`${cpu} ms`} delta="alert 50 ms · limit 30 s" tone="ok" />
                  <Metric label="Postgres conn" value={`${conn}/100`} delta={conn >= 100 ? "exhausted" : "via Hyperdrive"} tone={conn >= 100 ? "err" : conn > 50 ? "warn" : "ok"} />
                </div>
                <div className={s.monGrid}>
                  <div className={s.chartBox}>
                    <span className={s.kicker}>Canary analysis · new-version 5xx per 30 s window</span>
                    <svg viewBox="0 0 300 120" className={s.chart} role="img" aria-label={winShown ? `${winShown} windows shown; highest ${pct(Math.max(...windows.slice(0, winShown)), 2)} against a 1.00% guard.` : "No canary windows yet."}>
                      <line x1={30} x2={290} y1={104} y2={104} className={s.axis} />
                      {Array.from({ length: 11 }, (_, k) => (
                        <line key={k} x1={wx(k)} x2={wx(k)} y1={104} y2={108} className={s.axis} />
                      ))}
                      <text x={wx(10)} y={116} textAnchor="end" className={s.axisT}>
                        10 windows = 5:00 hold
                      </text>
                      <line x1={30} x2={290} y1={wy(0.01)} y2={wy(0.01)} className={s.threshold} />
                      <text x={290} y={wy(0.01) - 4} textAnchor="end" className={s.axisT}>
                        guard 1.00%
                      </text>
                      <text x={26} y={20} textAnchor="end" className={s.axisT}>
                        {yMax}%
                      </text>
                      <text x={26} y={106} textAnchor="end" className={s.axisT}>
                        0
                      </text>
                      {winShown > 1 && <polyline className={s.series} data-err={failing ? "" : undefined} points={windows.slice(0, winShown).map((v, k) => `${wx(k)},${wy(v)}`).join(" ")} />}
                      {windows.slice(0, winShown).map((v, k) => (
                        <circle key={k} cx={wx(k)} cy={wy(v)} r={2.6} className={s.pt} data-err={v > 0.01 ? "" : undefined} />
                      ))}
                      {failing && i > GUARD && (
                        <g>
                          <line x1={wx(2) + 8} x2={wx(2) + 8} y1={14} y2={104} className={s.rbLine} />
                          <text x={wx(2) + 12} y={24} className={s.axisT}>
                            rolled back
                          </text>
                        </g>
                      )}
                    </svg>
                    <div className={s.scrollLog}>
                      <EventLog label="Release events" items={events} shown={eventsShown} />
                    </div>
                  </div>
                  {health ? (
                    <Inspector
                      label="Latest health check"
                      head={`GET /api/health · ${health.head}`}
                      status={health.status}
                      tone={health.tone}
                      headers={[
                        ["cloudflare-workers-version-overrides", `studio-production="${healthVersion}"`],
                        ["cache-control", "no-store"],
                      ]}
                      body={JSON.stringify(health.body, null, 2)}
                    />
                  ) : (
                    <div className={s.pending}>Health checks start with the canary.</div>
                  )}
                </div>
                {failing && i >= 10 && (
                  <p className={s.alert} data-tone="warn">
                    Alert · release {rel.commit} rolled back automatically after {mmss(detectSecs)} on canary · cause: Postgres connections exhausted · sent to ops@example.com
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr}>The console tab follows the current step; choose any tab to look around. The edge map and every panel share one traffic model.</p>
    </DemoFrame>
  );
}
