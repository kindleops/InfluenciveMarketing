"use client";

import { useMemo, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LogoSlug } from "@/content/logos";
import { useLive, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { LiveCtx, SR, Stepper, useDemo } from "./kit";
import s from "./integrations.module.css";

/*
 * It works inside your stack: a live data exchange. Typed payloads move
 * between named systems through one integration layer, which validates
 * each against its contract, maps it and delivers it. "Relay", the sync
 * health monitor below it, tracks every route: its recent run history,
 * latency and state, and a live event log; one call fails, backs off and
 * succeeds on retry. Systems are the original homepage's common
 * integration targets (marks from src/content/logos where redistributable,
 * names otherwise). Synthetic.
 *
 * Geometry is CSS-driven: both the desktop and the phone wiring are
 * rendered, and a media query picks one, so the server HTML is already
 * right on a phone and hydration has nothing to correct.
 */

type Sys = { name: string; kind: string; logo: LogoSlug | null };
const SRC: Sys[] = [
  { name: "Shopify", kind: "Commerce", logo: "shopify" },
  { name: "Stripe", kind: "Billing", logo: "stripe" },
  { name: "Zendesk", kind: "Support", logo: "zendesk" },
  { name: "Gmail", kind: "Email", logo: "gmail" },
  { name: "Airtable", kind: "Tables", logo: "airtable" },
  { name: "PostgreSQL", kind: "Data", logo: "postgresql" },
];
const TGT: Sys[] = [
  { name: "QuickBooks", kind: "Accounting", logo: "quickbooks" },
  { name: "Salesforce", kind: "CRM", logo: null },
  { name: "HubSpot", kind: "CRM", logo: "hubspot" },
  { name: "Notion", kind: "Docs", logo: "notion" },
  { name: "Snowflake", kind: "Warehouse", logo: "snowflake" },
  { name: "Slack", kind: "Chat", logo: null },
];

type Sync = { from: number; to: number; ev: string; type: string; fields: [string, string][]; code: number; ms: number; at: string; retry?: boolean };
const SYNCS: Sync[] = [
  { from: 0, to: 0, ev: "order.created", type: "Invoice", fields: [["id", "\"o_48213\""], ["total", "1240.00"], ["currency", "\"USD\""]], code: 201, ms: 182, at: "14:02:07" },
  { from: 2, to: 2, ev: "ticket.solved", type: "ContactNote", fields: [["contact", "\"c_1093\""], ["note", "\"Refund issued\""]], code: 200, ms: 96, at: "14:02:09" },
  { from: 1, to: 1, ev: "charge.refunded", type: "Opportunity", fields: [["id", "\"op_771\""], ["stage", "\"Refunded\""], ["amount", "-42.00"]], code: 200, ms: 240, at: "14:02:12", retry: true },
  { from: 3, to: 3, ev: "message.received", type: "Page", fields: [["title", "\"PO · Varnholt\""], ["files", "1"]], code: 201, ms: 131, at: "14:02:16" },
  { from: 4, to: 4, ev: "records.batch", type: "Rows", fields: [["table", "\"jobs\""], ["rows", "1204"]], code: 200, ms: 860, at: "14:02:19" },
  { from: 5, to: 5, ev: "sync.summary", type: "Message", fields: [["channel", "\"#ops\""], ["synced", "5"], ["retried", "1"]], code: 200, ms: 74, at: "14:02:21" },
];
/* Earlier events in the monitor's window, so it opens on a working log. */
const EARLIER = [
  { from: 0, to: 0, ev: "order.created", code: 201, ms: 176, at: "14:01:58" },
  { from: 4, to: 4, ev: "records.batch", code: 200, ms: 842, at: "14:01:52" },
  { from: 2, to: 2, ev: "ticket.solved", code: 200, ms: 101, at: "14:01:47" },
  { from: 3, to: 3, ev: "message.received", code: 201, ms: 127, at: "14:01:41" },
  { from: 1, to: 1, ev: "charge.succeeded", code: 200, ms: 228, at: "14:01:36" },
];
/* The previous sync on each route (indexed by source), before this run's. */
const PREV_AT = ["14:01:58", "14:01:36", "14:01:47", "14:01:41", "14:01:52", "14:00:21"];
const P50 = [178, 231, 98, 129, 851, 76];
const STEPS = [
  "Shopify order → validated as an Invoice → written to QuickBooks.",
  "Zendesk ticket solved → a note on the HubSpot contact.",
  "Stripe refund → Salesforce returns 503. Backs off, retries, succeeds.",
  "Gmail purchase order → a Notion page with the file attached.",
  "Airtable batch of 1,204 rows → Snowflake.",
  "The day's sync summary posts to Slack. Every call is in the monitor.",
];
const BEATS = SYNCS.map((x, k) => ({ id: String(k), dur: x.retry ? 4.6 : 2.6 }));

/* Run history per route: 23 earlier runs as relative latency (0..1), one retry long ago on Stripe → Salesforce. */
const HIST = Array.from({ length: 6 }, (_, r) =>
  Array.from({ length: 23 }, (_, k) => {
    const v = 0.36 + 0.3 * Math.abs(Math.sin((k + 1) * (r + 2) * 0.77)) + 0.14 * Math.abs(Math.cos(k * 1.3 + r));
    return { v: Math.min(0.95, v), retry: r === 1 && k === 9 };
  }),
);

/* ---- Geometry: desktop columns, and stacked rows on phones (both rendered) */
type Pt = [number, number];
const geo = (narrow: boolean) => ({
  src: (k: number): Pt => (narrow ? [17 + (k % 3) * 33, 5 + Math.floor(k / 3) * 10.5 + 4.2] : [17, 8 + k * 16.8]),
  tgt: (k: number): Pt => (narrow ? [17 + (k % 3) * 33, 79 + Math.floor(k / 3) * 10.5 - 4.2] : [83, 8 + k * 16.8]),
  hin: (narrow ? [50, 27.5] : [34, 50]) as Pt,
  hout: (narrow ? [50, 70.5] : [66, 50]) as Pt,
});
const GD = geo(false);
const GN = geo(true);
const tilePos = (k: number, side: "src" | "tgt") => {
  const d = GD[side](k);
  const m = GN[side](k);
  return { "--dy": `${d[1]}%`, "--mx": `${m[0]}%`, "--my": `${side === "src" ? m[1] - 4.2 : m[1] + 4.2}%` } as CSSProperties;
};
/** A point on the cubic from a to b that leaves and arrives along the main axis. */
function curve(a: Pt, b: Pt, t: number, narrow: boolean): Pt {
  const [p1, p2]: Pt[] = narrow ? [[a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2]] : [[(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]]];
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * b[1]];
}
function pathD(a: Pt, b: Pt, narrow: boolean) {
  const m = narrow ? `C ${a[0]} ${(a[1] + b[1]) / 2}, ${b[0]} ${(a[1] + b[1]) / 2},` : `C ${(a[0] + b[0]) / 2} ${a[1]}, ${(a[0] + b[0]) / 2} ${b[1]},`;
  return `M ${a[0]} ${a[1]} ${m} ${b[0]} ${b[1]}`;
}

/* Phases of one sync, from its beat progress. */
function phase(x: Sync, p: number) {
  if (!x.retry) {
    return { inT: ease(span(p, 0, 0.3)), val: span(p, 0.3, 0.5), outT: ease(span(p, 0.5, 0.8)), fail: false, back: 0, retrying: false, acked: p >= 0.82 };
  }
  const first = ease(span(p, 0.3, 0.44));
  const second = ease(span(p, 0.74, 0.9));
  const failing = p >= 0.44 && p < 0.74;
  return {
    inT: ease(span(p, 0, 0.18)),
    val: span(p, 0.18, 0.3),
    outT: p < 0.44 ? first : failing ? 1 - ease(span(p, 0.44, 0.54)) : second,
    fail: failing,
    back: failing ? span(p, 0.54, 0.74) : 0,
    retrying: failing,
    acked: p >= 0.92,
  };
}

export function Integrations() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1);
  const live = useMemo(() => ({ active, reduced }), [active, reduced]);
  return (
    <LiveCtx.Provider value={live}>
      <div ref={ref} className={s.root} data-active={active || undefined}>
        <Exchange />
      </div>
    </LiveCtx.Provider>
  );
}

function Wires({ narrow, from, to, inOn, outOn, fail }: { narrow: boolean; from: number; to: number; inOn: boolean; outOn: boolean; fail: boolean }) {
  const G = narrow ? GN : GD;
  return (
    <g className={narrow ? s.gN : s.gD}>
      {SRC.map((_, k) => (
        <path key={`s${k}`} d={pathD(G.src(k), G.hin, narrow)} data-on={(k === from && inOn) || undefined} vectorEffect="non-scaling-stroke" />
      ))}
      {TGT.map((_, k) => (
        <path key={`t${k}`} d={pathD(G.hout, G.tgt(k), narrow)} data-on={(k === to && outOn) || undefined} data-fail={(k === to && fail) || undefined} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
}

function Exchange() {
  const { ref, tl, on } = useDemo<HTMLElement>(BEATS, { hold: 3 });
  const { i, p } = tl;
  const x = SYNCS[i];
  const ph = phase(x, p);

  // Packet position, for both layouts; CSS picks one.
  let pkt: { d: Pt; n: Pt } | null = null;
  if (ph.inT > 0 && ph.inT < 1) pkt = { d: curve(GD.src(x.from), GD.hin, ph.inT, false), n: curve(GN.src(x.from), GN.hin, ph.inT, true) };
  else if (ph.outT > 0 && !ph.acked) pkt = { d: curve(GD.hout, GD.tgt(x.to), ph.outT, false), n: curve(GN.hout, GN.tgt(x.to), ph.outT, true) };
  const pktOut = ph.outT > 0;
  const inOn = ph.inT > 0 && ph.inT < 1;
  const outOn = pktOut && !ph.acked;

  // Event log: this run's finished syncs on top of the earlier window, newest first.
  const runRows = SYNCS.map((y, k) => {
    if (k < i) return { y, st: "ok" as const };
    if (k === i && ph.acked) return { y, st: "ok" as const };
    if (k === i && (ph.fail || (y.retry && p >= 0.44))) return { y, st: "fail" as const };
    return null;
  }).filter((r) => r !== null);
  const events = [
    ...runRows
      .slice()
      .reverse()
      .map(({ y, st }) => ({ key: `n-${y.ev}`, from: y.from, to: y.to, ev: y.ev, at: y.at, st, code: st === "fail" ? "503 · retrying" : `${y.code}${y.retry ? " · retried" : ""}`, ms: st === "fail" ? "—" : `${y.ms} ms`, fresh: true })),
    ...EARLIER.map((y) => ({ key: `e-${y.at}`, from: y.from, to: y.to, ev: y.ev, at: y.at, st: "ok" as const, code: `${y.code}`, ms: `${y.ms} ms`, fresh: false })),
  ].slice(0, 6);
  const syncedRun = runRows.filter((r) => r.st === "ok").length;
  const synced = 137 + syncedRun;
  const retried = 1 + (i > 2 || (i === 2 && p >= 0.44) ? 1 : 0);
  const stage = ph.inT < 1 ? -1 : ph.val < 1 ? 0 : ph.outT < 1 || ph.fail ? (ph.fail ? 3 : 2) : 4;
  const fieldsOk = Math.floor(ph.val * (x.fields.length + 0.99));

  // Route health: one route per sync; the current one is live.
  const routes = SYNCS.map((y, k) => {
    const done = k < i || (k === i && ph.acked);
    const cur = k === i && !ph.acked;
    const failing = cur && (ph.fail || (!!y.retry && p >= 0.44));
    const state = failing ? "retry" : cur && ph.inT > 0 ? "busy" : done && y.retry ? "warn" : "ok";
    const label = failing ? "Retrying" : cur && ph.inT > 0 ? "Syncing" : done && y.retry ? "Recovered" : "Healthy";
    const f = y.from;
    return { y, k, f, done, cur, failing, state, label, at: done ? y.at : PREV_AT[f], p50: done ? Math.round((P50[f] * 23 + y.ms) / 24) : P50[f] };
  });

  return (
    <figure ref={ref} className={s.fig} data-on={on || undefined} aria-label="Integration layer demo">
      <SR>
        Six synthetic syncs move typed payloads from systems such as Shopify, Stripe and Zendesk through one integration layer to QuickBooks, Salesforce, HubSpot, Notion, Snowflake and Slack. Each payload is validated against its type before delivery. One call to Salesforce fails with a 503, backs off and succeeds on retry. A sync health monitor shows every route&apos;s recent runs, latency and state, and logs every sync.
      </SR>
      <div className={s.exchange} aria-hidden="true">
        <svg className={s.wires} viewBox="0 0 100 100" preserveAspectRatio="none">
          <Wires narrow={false} from={x.from} to={x.to} inOn={inOn} outOn={outOn} fail={ph.fail} />
          <Wires narrow from={x.from} to={x.to} inOn={inOn} outOn={outOn} fail={ph.fail} />
        </svg>

        {SRC.map((y, k) => (
          <Tile key={y.name} sys={y} side="src" style={tilePos(k, "src")} state={k === x.from && ph.inT < 1 ? "send" : undefined} />
        ))}
        {TGT.map((y, k) => (
          <Tile key={y.name} sys={y} side="tgt" style={tilePos(k, "tgt")} state={k === x.to ? (ph.fail && p < 0.6 ? "fail" : ph.acked ? "ok" : undefined) : undefined} />
        ))}

        <div className={s.hub} data-s={ph.fail ? "retry" : stage >= 0 ? "busy" : undefined}>
          <div className={s.hubHead}>
            <span className={s.hubMark} />
            <b>Integration layer</b>
            <span className={s.mono}>typed · monitored</span>
          </div>
          <ol className={s.stages}>
            {["Receive", "Validate", "Map", "Deliver"].map((n, k) => (
              <li key={n} data-s={stage > k ? "done" : stage === k || (k === 0 && ph.inT > 0.85 && stage < 0) ? "now" : undefined}>
                {n}
              </li>
            ))}
          </ol>
          <div className={s.payload}>
            <span className={s.evName}>
              {SRC[x.from].name.toLowerCase()} · {x.ev}
            </span>
            <code>
              <span className={s.tName}>{x.type}</span> {"{"}
              {x.fields.map(([k, v], j) => (
                <span key={k} className={s.fld} data-ok={j < fieldsOk || stage >= 1 || undefined}>
                  <i>{k}:</i> {v}
                </span>
              ))}
              {"}"}
            </code>
          </div>
          <p className={s.hubFoot} data-s={ph.fail ? "retry" : ph.acked ? "ok" : undefined}>
            {ph.fail
              ? `503 from Salesforce · retry 1 in ${Math.max(0, 2 - ph.back * 2).toFixed(1)} s`
              : ph.acked
                ? `${x.code} · ${x.ms} ms${x.retry ? " · after 1 retry" : ""}`
                : stage >= 2
                  ? `→ ${TGT[x.to].name}`
                  : "validating against contract"}
          </p>
        </div>

        {pkt && (
          <span
            className={s.pkt}
            data-out={pktOut || undefined}
            data-fail={ph.fail || undefined}
            style={{ "--px": `${pkt.d[0]}%`, "--py": `${pkt.d[1]}%`, "--nx": `${pkt.n[0]}%`, "--ny": `${pkt.n[1]}%` } as CSSProperties}
          >
            {x.type}
          </span>
        )}
      </div>

      <div className={s.monitor}>
        <div className={s.monHead}>
          <span className={s.monName}>
            <span className={s.relay} />
            <b>Relay</b>
            <em>Sync health · last 15 min</em>
          </span>
          <dl className={s.kpis}>
            <div>
              <dt>Synced</dt>
              <dd>{synced}</dd>
            </div>
            <div data-s="retry">
              <dt>Retried</dt>
              <dd>{retried}</dd>
            </div>
            <div data-s="ok">
              <dt>Failing</dt>
              <dd>0</dd>
            </div>
            <div>
              <dt>p50</dt>
              <dd>
                142<small>ms</small>
              </dd>
            </div>
          </dl>
        </div>

        <div className={s.monBody}>
          <div className={s.routes}>
            <div className={s.rHead}>
              <span>Route</span>
              <span>Last 24 runs</span>
              <span>p50</span>
              <span>Last</span>
              <span>State</span>
            </div>
            {routes.map((r) => (
              <div key={r.k} className={s.route} data-s={r.state} data-cur={r.cur || undefined}>
                <span className={s.pair}>
                  <Logo sys={SRC[r.y.from]} />
                  <Logo sys={TGT[r.y.to]} />
                  <span className={s.pairName}>
                    <span>{SRC[r.y.from].name}</span>
                    <span>
                      <i>→</i> {TGT[r.y.to].name}
                    </span>
                  </span>
                </span>
                <span className={s.hist} aria-hidden="true">
                  {HIST[r.f].map((h, j) => (
                    <i key={j} data-retry={h.retry || undefined} style={{ "--v": h.v } as CSSProperties} />
                  ))}
                  <i data-new="" data-s={r.done ? (r.y.retry ? "retry" : "ok") : r.failing ? "fail" : "wait"} style={{ "--v": r.done ? Math.min(0.95, 0.3 + r.y.ms / 1200) : 0.5 } as CSSProperties} />
                </span>
                <span className={s.p50}>{r.p50} ms</span>
                <span className={s.last}>{r.at}</span>
                <span className={s.state}>{r.label}</span>
              </div>
            ))}
          </div>

          <div className={s.events}>
            <div className={s.evHead}>
              <span>Events</span>
              <span className={s.liveDot}>live</span>
            </div>
            <ol className={s.rows}>
              {events.map((e) => (
                <li key={e.key} data-s={e.st} data-fresh={e.fresh || undefined}>
                  <span className={s.at}>{e.at}</span>
                  <span className={s.flow}>
                    <span>
                      {SRC[e.from].name} <i>→</i> {TGT[e.to].name}
                    </span>
                    <small>{e.ev}</small>
                  </span>
                  <span className={s.code}>{e.code}</span>
                  <span className={s.ms}>{e.ms}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <div className={s.foot}>
        <Stepper label="Integration demo" steps={STEPS} tl={tl} />
        <Synthetic>Illustrative syncs · synthetic payloads · not connected to any real account</Synthetic>
      </div>
    </figure>
  );
}

function Logo({ sys }: { sys: Sys }) {
  return <span className={s.mini}>{sys.logo ? <BrandLogo slug={sys.logo} size={13} /> : <em>{sys.name.slice(0, 2)}</em>}</span>;
}

function Tile({ sys, side, style, state }: { sys: Sys; side: "src" | "tgt"; style: CSSProperties; state?: "send" | "ok" | "fail" }) {
  return (
    <span className={s.tile} data-side={side} data-s={state} style={style}>
      <span className={s.logo}>{sys.logo ? <BrandLogo slug={sys.logo} size={18} /> : <em>{sys.name.slice(0, 2)}</em>}</span>
      <span className={s.name}>
        {sys.name}
        <small>{sys.kind}</small>
      </span>
    </span>
  );
}
