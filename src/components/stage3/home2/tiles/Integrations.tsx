"use client";

import { useMemo, useSyncExternalStore, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LogoSlug } from "@/content/logos";
import { useLive, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { LiveCtx, Mark, SR, Stepper, useDemo } from "./kit";
import s from "./integrations.module.css";

/*
 * It works inside your stack: a live data exchange. Typed payloads move
 * between named systems through one integration layer, which validates
 * each against its contract, maps it and delivers it. A monitor records
 * every sync; one call fails, backs off and succeeds on retry. Systems are
 * the original homepage's common integration targets (marks from
 * src/content/logos where redistributable, names otherwise). Synthetic.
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
const STEPS = [
  "Shopify order → validated as an Invoice → written to QuickBooks.",
  "Zendesk ticket solved → a note on the HubSpot contact.",
  "Stripe refund → Salesforce returns 503. Backs off, retries, succeeds.",
  "Gmail purchase order → a Notion page with the file attached.",
  "Airtable batch of 1,204 rows → Snowflake.",
  "The day's sync summary posts to Slack. Every call is in the monitor.",
];
const BEATS = SYNCS.map((x, k) => ({ id: String(k), dur: x.retry ? 4.6 : 2.6 }));

/* ---- Geometry: desktop columns, or stacked rows on phones ---------------- */
const MQ = "(max-width: 760px)";
function subMQ(cb: () => void) {
  const m = matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
type Pt = [number, number];
const geo = (narrow: boolean) => ({
  src: (k: number): Pt => (narrow ? [17 + (k % 3) * 33, 5 + Math.floor(k / 3) * 10.5 + 4.2] : [17, 8 + k * 16.8]),
  tgt: (k: number): Pt => (narrow ? [17 + (k % 3) * 33, 79 + Math.floor(k / 3) * 10.5 - 4.2] : [83, 8 + k * 16.8]),
  hin: (narrow ? [50, 27.5] : [34, 50]) as Pt,
  hout: (narrow ? [50, 70.5] : [66, 50]) as Pt,
  narrow,
});
const tilePos = (k: number, side: "src" | "tgt") => {
  const d = geo(false)[side](k);
  const m = geo(true)[side](k);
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

function Exchange() {
  const narrow = useSyncExternalStore(subMQ, () => matchMedia(MQ).matches, () => false);
  const G = geo(narrow);
  const { ref, tl, on } = useDemo<HTMLElement>(BEATS, { hold: 3 });
  const { i, p } = tl;
  const x = SYNCS[i];
  const ph = phase(x, p);

  // Packet position.
  let pkt: Pt | null = null;
  if (ph.inT > 0 && ph.inT < 1) pkt = curve(G.src(x.from), G.hin, ph.inT, narrow);
  else if (ph.outT > 0 && !ph.acked) pkt = curve(G.hout, G.tgt(x.to), ph.outT, narrow);
  const pktOut = ph.outT > 0;

  // Monitor rows: every finished sync, plus the current one once acknowledged or failing.
  const rows = SYNCS.map((y, k) => {
    if (k < i) return { y, st: "ok" as const };
    if (k === i && ph.acked) return { y, st: "ok" as const };
    if (k === i && (ph.fail || (y.retry && p >= 0.44))) return { y, st: "fail" as const };
    return null;
  }).filter((r) => r !== null);
  const synced = rows.filter((r) => r.st === "ok").length;
  const retried = i > 2 || (i === 2 && p >= 0.44) ? 1 : 0;
  const stage = ph.inT < 1 ? -1 : ph.val < 1 ? 0 : ph.outT < 1 || ph.fail ? (ph.fail ? 3 : 2) : 4;
  const fieldsOk = Math.floor(ph.val * (x.fields.length + 0.99));

  return (
    <figure ref={ref} className={s.fig} data-on={on || undefined} aria-label="Integration layer demo">
      <SR>
        Six synthetic syncs move typed payloads from systems such as Shopify, Stripe and Zendesk through one integration layer to QuickBooks, Salesforce, HubSpot, Notion, Snowflake and Slack. Each payload is validated against its type before delivery. One call to Salesforce fails with a 503, backs off and succeeds on retry. A monitor lists every sync.
      </SR>
      <div className={s.exchange} aria-hidden="true">
        <svg className={s.wires} viewBox="0 0 100 100" preserveAspectRatio="none">
          {SRC.map((_, k) => (
            <path key={`s${k}`} d={pathD(G.src(k), G.hin, narrow)} data-on={(k === x.from && ph.inT > 0 && ph.inT < 1) || undefined} vectorEffect="non-scaling-stroke" />
          ))}
          {TGT.map((_, k) => (
            <path key={`t${k}`} d={pathD(G.hout, G.tgt(k), narrow)} data-on={(k === x.to && pktOut && !ph.acked) || undefined} data-fail={(k === x.to && ph.fail) || undefined} vectorEffect="non-scaling-stroke" />
          ))}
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
          <span className={s.pkt} data-out={pktOut || undefined} data-fail={ph.fail || undefined} style={{ left: `${pkt[0]}%`, top: `${pkt[1]}%` }}>
            {x.type}
          </span>
        )}
      </div>

      <div className={s.monitor}>
        <div className={s.monHead}>
          <b>Sync monitor</b>
          <span className={s.stat}>
            <Mark state="ok" /> {synced} synced
          </span>
          <span className={s.stat} data-s={retried ? "retry" : undefined}>
            {retried} retried
          </span>
          <span className={s.stat}>0 failing</span>
        </div>
        <ol className={s.rows}>
          {rows
            .slice()
            .reverse()
            .map(({ y, st }) => (
              <li key={y.ev} data-s={st}>
                <span className={s.mono}>{y.at}</span>
                <span className={s.flow}>
                  {SRC[y.from].name} <i>→</i> {TGT[y.to].name}
                </span>
                <span className={s.ev}>{y.ev}</span>
                <span className={s.code}>{st === "fail" ? "503 · retrying" : `${y.code}${y.retry ? " · retried" : ""}`}</span>
                <span className={s.ms}>{st === "fail" ? "—" : `${y.ms} ms`}</span>
              </li>
            ))}
          {rows.length === 0 && <li className={s.empty}>Waiting for the first event…</li>}
        </ol>
      </div>
      <div className={s.foot}>
        <Stepper label="Integration demo" steps={STEPS} tl={tl} />
        <Synthetic>Illustrative syncs · synthetic payloads · not connected to any real account</Synthetic>
      </div>
    </figure>
  );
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

