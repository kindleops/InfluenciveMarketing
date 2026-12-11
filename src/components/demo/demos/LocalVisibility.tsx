"use client";

import { useState, type CSSProperties } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./localseo.module.css";

/*
 * Local search for a fictional multi-location business, Northgate Home
 * Services, with four branches in fictional towns. Every panel reads the
 * same tables at the bottom of this file: the listing audit counts the
 * same 20 fields the consistency score divides by, the review table is
 * computed from star counts, and the visibility grid comes from one small,
 * openly illustrative model whose inputs are the listing and page fixes the
 * visitor applies. Search engines decide rankings; nothing here is search
 * data or a forecast.
 */

type LocId = "lark" | "corr" | "brin" | "fenn";
type TermId = "emergency" | "boiler" | "drain";
type Tab = "grid" | "listings" | "reviews" | "page" | "summary";
type Field = "name" | "address" | "phone" | "hours";
type CheckId = "schema" | "content" | "links" | "speed";
type View = "before" | "after";

const STEPS: (Step & { detail: string; tab: Tab })[] = [
  { id: "scan", label: "Scan the visibility grid", detail: "49 points, 0.5 mi apart", ms: 4600, tab: "grid" },
  { id: "read", label: "Read the pattern", detail: "sectors and competitors", ms: 3600, tab: "grid" },
  { id: "audit", label: "Collect the listings", detail: "5 directories × 4 fields", ms: 3400, tab: "listings" },
  { id: "flag", label: "Flag mismatches", detail: "normalise, then compare", ms: 3400, tab: "listings" },
  { id: "correct", label: "Correct the entries", detail: "from the location record", ms: 4200, tab: "listings" },
  { id: "reviews", label: "Read review signals", detail: "rating, volume, replies", ms: 3400, tab: "reviews" },
  { id: "draft", label: "Draft a reply", detail: "held for approval", ms: 5200, tab: "reviews" },
  { id: "pages", label: "Check location pages", detail: "4 technical checks", ms: 3600, tab: "page" },
  { id: "apply", label: "Apply page fixes", detail: "the after grid updates", ms: 4600, tab: "page" },
  { id: "compare", label: "Compare before and after", detail: "same example model", ms: 4000, tab: "grid" },
  { id: "summary", label: "Summarise honestly", detail: "what the work controls", ms: 4200, tab: "summary" },
];
const S = { scan: 0, read: 1, audit: 2, flag: 3, correct: 4, reviews: 5, draft: 6, pages: 7, apply: 8, compare: 9, summary: 10 } as const;

const LOC_IDS: LocId[] = ["lark", "corr", "brin", "fenn"];
const TERM_IDS: TermId[] = ["emergency", "boiler", "drain"];
const DIRS = ["Maps directory", "Review site", "Local directory", "Industry directory", "Data aggregator"];
const DIR_PATH = [
  "Edit in the owner dashboard; changes are reviewed by the directory before they show.",
  "Edit in the business profile; the review site may ask for verification.",
  "Submit a correction form; the directory updates on its own schedule.",
  "Edit the member listing; the industry body checks trading names.",
  "Submit to the aggregator; downstream copies refresh over several weeks.",
];
const FIELDS: Field[] = ["name", "address", "phone", "hours"];
const FIELD_LABEL: Record<Field, string> = { name: "Name", address: "Address", phone: "Phone", hours: "Hours" };
const CHECK_IDS: CheckId[] = ["schema", "content", "links", "speed"];
const TOTAL_FIELDS = DIRS.length * FIELDS.length;
const BRAND = "Northgate Home Services";
const HOST = "northgate.example.com";

/* ---- The illustrative model --------------------------------------------- */

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const GRID = [-3, -2, -1, 0, 1, 2, 3];
const POINTS = GRID.flatMap((y) => GRID.map((x) => [x, y] as const));
// Scan order: from the office outwards, the way a grid check fans out.
const SCAN_POS = (() => {
  const order = POINTS.map((_, k) => k).sort((a, b) => Math.hypot(...POINTS[a]) - Math.hypot(...POINTS[b]) || a - b);
  const pos: number[] = [];
  order.forEach((k, n) => (pos[k] = n));
  return pos;
})();

function exampleRank(x: number, y: number, l: LocId, t: TermId, checks: number, matched: number) {
  const L = LOCS[l];
  const dist = Math.hypot(x, y);
  const lift = 0.06 * checks + 0.15 * (matched / TOTAL_FIELDS);
  const pull = 2.3 * L.decay * TERMS[t].decay * (1 - lift);
  const rival = Math.max(0, 1 - Math.hypot(x - L.rival[0], y - L.rival[1]) / 2.5) * L.rivalWeight;
  const jitter = (((x + 3) * 7 + (y + 3) * 13 + LOC_IDS.indexOf(l) * 5 + TERM_IDS.indexOf(t) * 3) % 3) - 1;
  return clamp(Math.round(1 + dist ** 1.5 * pull + rival * (1 - lift) + jitter), 1, 21);
}
const gridFor = (l: LocId, t: TermId, checks: number, matched: number) => POINTS.map(([x, y]) => exampleRank(x, y, l, t, checks, matched));
const bucket = (r: number): Tone => (r <= 3 ? "ok" : r <= 10 ? "warn" : r <= 20 ? "err" : "idle");
const stats = (g: number[]) => ({
  avg: (g.reduce((a, b) => a + b, 0) / g.length).toFixed(1),
  top3: g.filter((r) => r <= 3).length,
  top10: g.filter((r) => r <= 10).length,
  out: g.filter((r) => r > 20).length,
});
const BUCKETS: [string, Tone, (r: number) => boolean][] = [
  ["1–3", "ok", (r) => r <= 3],
  ["4–10", "warn", (r) => r > 3 && r <= 10],
  ["11–20", "err", (r) => r > 10 && r <= 20],
  ["20+", "idle", (r) => r > 20],
];
const SECTORS = ["Centre", "North", "East", "South", "West"] as const;
const sectorOf = (x: number, y: number) => (Math.hypot(x, y) <= 1 ? "Centre" : Math.abs(y) >= Math.abs(x) ? (y < 0 ? "North" : "South") : x > 0 ? "East" : "West");
const sectorAvg = (g: number[], sec: string) => {
  const v = g.filter((_, k) => sectorOf(...POINTS[k]) === sec);
  return v.reduce((a, b) => a + b, 0) / v.length;
};

const MODEL_SRC = `// grid/model.ts · illustrative only: not search data, not a forecast
// Search engines decide rankings from far more than this.
export function exampleRank(pt: Point, loc: Location, term: Term, s: Signals) {
  const dist = Math.hypot(pt.x, pt.y);                 // grid steps from the branch
  const lift = 0.06 * s.pageChecks + 0.15 * (s.matchedFields / 20);
  const pull = 2.3 * loc.decay * term.decay * (1 - lift);
  const near = 1 - Math.hypot(pt.x - loc.rival.x, pt.y - loc.rival.y) / 2.5;
  const rival = Math.max(0, near) * loc.rivalWeight;  // competitor cluster
  const rank = Math.round(1 + dist ** 1.5 * pull + rival * (1 - lift) + pt.jitter);
  return Math.min(21, Math.max(1, rank));              // 21 is shown as "20+"
}`;

/* ---- Small helpers ------------------------------------------------------- */

const mismatches = (l: LocId) => DIRS.flatMap((_, di) => FIELDS.map((f) => `${di}:${f}`)).filter((k) => LOCS[l].found[k] && !LOCS[l].found[k].norm);
const failing = (l: LocId) => CHECK_IDS.filter((c) => !LOCS[l].checks[c].pass);
const recordValue = (l: LocId, f: Field) => (f === "name" ? BRAND : f === "address" ? `${LOCS[l].street}, ${LOCS[l].name}` : f === "phone" ? LOCS[l].phone : LOCS[l].hours);
const intlPhone = (ph: string) => `+44 ${ph.slice(1, 5)} ${ph.slice(6).replace(" ", "")}`;
const rating = (st: number[]) => {
  const n = st.reduce((a, b) => a + b, 0);
  return { n, avg: st.reduce((a, c, k) => a + c * (5 - k), 0) / n };
};
const reveal01 = (i: number, p: number, at: number) => (i > at ? 1 : i === at ? p : 0);

function jsonLd(l: LocId, phone: string) {
  const L = LOCS[l];
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "Plumber",
      "@id": `https://${HOST}/locations/${L.slug}/#business`,
      name: BRAND,
      url: `https://${HOST}/locations/${L.slug}/`,
      telephone: intlPhone(phone),
      address: { "@type": "PostalAddress", streetAddress: L.street, addressLocality: L.name },
      openingHours: L.oh,
      areaServed: L.name,
      parentOrganization: { "@id": `https://${HOST}/#org` },
    },
    null,
    2,
  );
}

/* ---- Component ----------------------------------------------------------- */

export default function LocalVisibility() {
  const sim = useSimulation(STEPS);
  const [loc, setLoc] = useState<LocId>("fenn");
  const [term, setTerm] = useState<TermId>("emergency");
  const [picked, setPicked] = useState<{ tab: Tab; at: number } | null>(null);
  const [viewPick, setViewPick] = useState<{ v: View; at: number } | null>(null);
  const [listOv, setListOv] = useState<Record<string, boolean>>({});
  const [pageOv, setPageOv] = useState<Record<string, boolean>>({});
  const [approved, setApproved] = useState<Partial<Record<LocId, boolean>>>({});
  const [cellPick, setCellPick] = useState<{ loc: LocId; key: string } | null>(null);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const L = LOCS[loc];
  const tab: Tab = picked && picked.at === i ? picked.tab : step.tab;
  const view: View = viewPick && viewPick.at === i ? viewPick.v : i >= S.apply ? "after" : "before";

  // Fixes: the simulation applies them at their step; the visitor can apply or revert any.
  const cursor = (at: number, n: number) => (i > at ? n : i === at ? p * n * 1.15 : 0);
  const isFixed = (l: LocId, key: string) => {
    const m = mismatches(l);
    const k = m.indexOf(key);
    return k >= 0 && (listOv[`${l}:${key}`] ?? k + 1 <= cursor(S.correct, m.length));
  };
  const matched = (l: LocId, fixes: boolean) => TOTAL_FIELDS - mismatches(l).filter((k) => !(fixes && isFixed(l, k))).length;
  const pageFixed = (l: LocId, c: CheckId) => {
    const f = failing(l);
    const k = f.indexOf(c);
    return k >= 0 && (pageOv[`${l}:${c}`] ?? k + 1 <= cursor(S.apply, f.length));
  };
  const passes = (l: LocId, c: CheckId, fixes: boolean) => LOCS[l].checks[c].pass || (fixes && pageFixed(l, c));
  const passing = (l: LocId, fixes: boolean) => CHECK_IDS.filter((c) => passes(l, c, fixes)).length;
  const grids = (l: LocId) => ({ before: gridFor(l, term, passing(l, false), matched(l, false)), after: gridFor(l, term, passing(l, true), matched(l, true)) });
  const replied = (l: LocId) => LOCS[l].replied + (approved[l] ? 1 : 0);

  const g = grids(loc);
  const shown = view === "after" ? g.after : g.before;
  const st = stats(shown);
  const stB = stats(g.before);
  const sameAsBefore = g.after.every((r, k) => r === g.before[k]);
  const scanned = i > S.scan ? POINTS.length : portion(POINTS.length, p);
  const read = i >= S.read;

  // Listings
  const collected = i > S.audit ? DIRS.length : i === S.audit ? portion(DIRS.length, p) : 0;
  const flagged = i >= S.flag;
  const mm = mismatches(loc);
  const open = mm.filter((k) => !isFixed(loc, k));
  const nMatched = matched(loc, true);
  const selKey = cellPick && cellPick.loc === loc ? cellPick.key : (open[0] ?? mm[0] ?? "0:name");
  const [selDi, selF] = [Number(selKey.split(":")[0]), selKey.split(":")[1] as Field];
  const selFound = L.found[selKey];
  const setFix = (key: string, v: boolean) => setListOv({ ...listOv, [`${loc}:${key}`]: v });
  const setAll = (v: boolean) => setListOv({ ...listOv, ...Object.fromEntries(mm.map((k) => [`${loc}:${k}`, v])) });

  // Reviews
  const reviewRows = i > S.reviews ? 4 : i === S.reviews ? portion(4, p) : 0;
  const draftReveal = reveal01(i, p, S.draft);
  const drafted = draftReveal >= 1;

  // Location page
  const checked = i > S.pages ? 4 : i === S.pages ? portion(4, p) : 0;
  const schemaOk = passes(loc, "schema", true);
  const ldSrc = schemaOk ? jsonLd(loc, L.phone) : loc === "brin" ? jsonLd(loc, L.found["0:phone"]?.v ?? L.phone) : `<!-- GET /locations/${L.slug}/ · 200 -->\n<!-- no application/ld+json block on this page -->`;

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? "Audit complete · 4 locations" : `Paused · step ${i + 1}`;
  const tabs: { id: Tab; label: string; badge?: string }[] = [
    { id: "grid", label: "Grid" },
    // Badges are always present (a dash until known) so the tab row never reflows.
    { id: "listings", label: "Listings", badge: flagged ? `${open.length}` : "–" },
    { id: "reviews", label: "Reviews", badge: drafted && !approved[loc] ? "1" : "0" },
    { id: "page", label: "Location page", badge: checked >= 4 ? `${passing(loc, true)}/4` : "–/4" },
    { id: "summary", label: "Summary" },
  ];
  const goTab = (t: Tab) => setPicked({ tab: t, at: i });
  const pending = (text: string, at: number, cta: string) => (
    <div className={s.pending}>
      <p>{text}</p>
      <button type="button" className={d.btn} onClick={() => sim.go(at)}>
        {cta}
      </button>
    </div>
  );
  const mapLabel = `Illustrative visibility grid for ${L.name}, "${TERMS[term].label}", ${view} view: ${scanned < 49 ? `${scanned} of 49 points scanned` : `${st.top3} of 49 points in the top 3, ${st.top10} in the top 10, average example rank ${st.avg}`}.`;

  return (
    <DemoFrame
      label="Local search demonstration: visibility grids, listing consistency, reviews and location pages for a fictional four-location business"
      title="local-visibility"
      path={[BRAND, L.name]}
      status={status}
      tone={sim.playing ? "run" : sim.done ? "ok" : "idle"}
      sim={sim}
      note="Simulation · fictional business, example data · illustrative model, not search data"
      toolbar={
        <>
          <span className={s.tb}>
            <span className={s.tbLabel}>Location</span>
            <Segmented label="Location" options={LOC_IDS.map((id) => ({ id, label: LOCS[id].name }))} value={loc} onChange={setLoc} />
          </span>
          <span className={s.tb}>
            <span className={s.tbLabel}>Search term</span>
            <Segmented label="Search term" options={TERM_IDS.map((id) => ({ id, label: TERMS[id].label }))} value={term} onChange={setTerm} />
          </span>
        </>
      }
    >
      <div className={s.grid}>
        <section className={s.mapCol} aria-label="Visibility grid">
          <div className={s.mapHead}>
            <div className={s.mapTitle}>
              <span className={s.eyebrow}>Example model · not search data</span>
              <b>
                {L.name} · “{TERMS[term].label}”
              </b>
            </div>
            <Segmented label="Grid view" options={[{ id: "before", label: "Before" }, { id: "after", label: "After" }]} value={view} onChange={(v) => setViewPick({ v, at: i })} />
          </div>
          <div className={s.mapBox}>
            <svg className={s.map} viewBox="0 0 360 360" role="img" aria-label={mapLabel}>
              <rect className={s.land} x="0" y="0" width="360" height="360" rx="10" />
              <rect className={s.park} x={L.map.park[0]} y={L.map.park[1]} width={L.map.park[2]} height={L.map.park[3]} rx="14" />
              <path className={L.map.coast ? s.coast : s.river} d={L.map.water} />
              {L.map.roads.map((r) => (
                <path key={r} className={s.road} d={r} />
              ))}
              {L.map.rail && <path className={s.rail} d={L.map.rail} />}
              {L.map.labels.map(([x, y, t]) => (
                <text key={t} className={s.place} x={x} y={y}>
                  {t}
                </text>
              ))}
              <g className={s.rivalMark} data-on={read ? "" : undefined}>
                <circle cx={180 + L.rival[0] * 48} cy={180 + L.rival[1] * 48} r="44" />
                <text x={clamp(180 + L.rival[0] * 48, 56, 304)} y={180 + L.rival[1] * 48 - 21}>
                  COMPETITOR CLUSTER
                </text>
              </g>
              <circle className={s.office} cx="180" cy="180" r="22" />
              {POINTS.map(([x, y], k) => {
                const on = SCAN_POS[k] < scanned;
                const r = shown[k];
                const up = view === "after" && r < g.before[k];
                return (
                  <g key={k} className={s.pt} data-tone={on ? bucket(r) : undefined} data-on={on ? "" : undefined}>
                    {up && <circle className={s.up} cx={180 + x * 48} cy={180 + y * 48} r="18" />}
                    <circle className={s.dot} cx={180 + x * 48} cy={180 + y * 48} r={on ? 14 : 3} />
                    {on && (
                      <text x={180 + x * 48} y={180 + y * 48 + 4}>
                        {r > 20 ? "20+" : r}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          <dl className={s.stats}>
            {(
              [
                ["Avg rank", scanned < 49 ? "—" : st.avg, view === "after" ? `was ${stB.avg}` : "20+ as 21"],
                ["In top 3", scanned < 49 ? "—" : `${st.top3}/49`, view === "after" ? `was ${stB.top3}` : "of 49"],
                ["In top 10", scanned < 49 ? "—" : `${st.top10}/49`, view === "after" ? `was ${stB.top10}` : "of 49"],
              ] as const
            ).map(([k, v, sub]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  {v}
                  <small>{sub}</small>
                </dd>
              </div>
            ))}
          </dl>
          <div className={s.legend} aria-hidden="true">
            {BUCKETS.map(([lab, tone]) => (
              <span key={lab} data-tone={tone}>
                <i />
                {lab}
              </span>
            ))}
            <span className={s.legUp}>
              <i />
              improved
            </span>
          </div>
        </section>

        <div className={s.work}>
          <Tabs label="Workstreams" tabs={tabs} value={tab} onChange={goTab} />
          <div className={s.panel} role="tabpanel" aria-label={tabs.find((t) => t.id === tab)?.label}>
            {tab === "grid" && (
              <div className={s.gridTab}>
                <div className={s.dist}>
                  <h4 className={s.h}>Rank distribution · 49 points</h4>
                  {(["before", "after"] as const).map((v) => (
                    <div key={v} className={s.distRow} data-cur={v === view ? "" : undefined}>
                      <span className={s.distLab}>{v === "before" ? "Before" : "After"}</span>
                      <div className={s.bar} role="img" aria-label={`${v}: ${BUCKETS.map(([lab, , fn]) => `${g[v].filter(fn).length} points ranked ${lab}`).join(", ")}`}>
                        {BUCKETS.map(([lab, tone, fn]) => {
                          const n = scanned < 49 ? 0 : g[v].filter(fn).length;
                          return (
                            <span key={lab} data-tone={tone} style={{ flexGrow: n, flexBasis: 0 }}>
                              {n > 2 ? n : ""}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <p className={s.note} data-tone={sameAsBefore ? "idle" : "ok"}>
                    {sameAsBefore ? "No fixes applied yet for this location, so the after grid matches the before grid." : `After the fixes applied so far: ${stats(g.after).top3} points in the top 3, up from ${stB.top3}, in the example model.`}
                  </p>
                </div>
                <div className={s.sectors}>
                  <h4 className={s.h}>Average example rank by sector</h4>
                  <table className={s.tbl}>
                    <thead>
                      <tr>
                        <th>Sector</th>
                        <th className={s.num}>Before</th>
                        <th className={s.num}>After</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SECTORS.map((sec) => {
                        const b = sectorAvg(g.before, sec);
                        const weakest = read && SECTORS.every((o) => sectorAvg(g.before, o) <= b);
                        return (
                          <tr key={sec} data-tone={weakest ? "warn" : undefined}>
                            <td>
                              {sec}
                              {weakest && <span className={s.flag}>weakest</span>}
                            </td>
                            <td className={s.num}>{scanned < 49 ? "—" : b.toFixed(1)}</td>
                            <td className={s.num}>{scanned < 49 ? "—" : sectorAvg(g.after, sec).toFixed(1)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className={`${s.hint} ${s.pattern}`}>{read ? L.pattern : "The pattern is read at step 2: which sectors are weak, and why."}</p>
                </div>
                <div className={s.model}>
                  <CodeView code={MODEL_SRC} lang="ts" label="Example model source" mark={i === S.compare ? [5, 6] : i === S.read ? [7, 8] : []} />
                </div>
              </div>
            )}

            {tab === "listings" &&
              (collected === 0 ? (
                pending("The audit collects name, address, phone and hours from five directories.", S.audit, "Collect the listings")
              ) : (
                <div className={s.listTab}>
                  <div className={s.score}>
                    <div className={s.scoreNum}>
                      <span className={s.eyebrow}>Consistency</span>
                      <b>{flagged ? `${nMatched} / ${TOTAL_FIELDS}` : "—"}</b>
                      <small>{flagged ? `${Math.round((nMatched / TOTAL_FIELDS) * 100)}% · matched ÷ ${TOTAL_FIELDS} fields` : "compared at step 4"}</small>
                    </div>
                    <div className={s.scoreBar} aria-hidden="true">
                      <i style={{ "--w": flagged ? nMatched / TOTAL_FIELDS : 0 } as CSSProperties} />
                    </div>
                    <button type="button" className={d.btn} onClick={() => (flagged ? setAll(open.length > 0) : sim.go(S.flag))}>
                      {!flagged ? "Flag mismatches" : open.length ? `Fix all ${open.length}` : "Reset entries"}
                    </button>
                  </div>
                  <table className={s.matrix}>
                    <caption className={d.sr}>Listing fields by directory; select a cell to compare it with the location record</caption>
                    <thead>
                      <tr>
                        <th>Directory</th>
                        {FIELDS.map((f) => (
                          <th key={f}>{FIELD_LABEL[f]}</th>
                        ))}
                        <th className={s.num}>Match</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DIRS.map((dir, di) => {
                        const got = di < collected;
                        const rowOk = FIELDS.filter((f) => !mm.includes(`${di}:${f}`) || isFixed(loc, `${di}:${f}`)).length;
                        return (
                          <tr key={dir} data-hidden={got ? undefined : ""}>
                            <th scope="row">{dir}</th>
                            {FIELDS.map((f) => {
                              const key = `${di}:${f}`;
                              const fd = L.found[key];
                              const state = !flagged ? "seen" : !fd ? "ok" : fd.norm ? "norm" : isFixed(loc, key) ? "fixed" : "bad";
                              const word = { seen: "collected", ok: "matches", norm: "matches after normalising", fixed: "corrected", bad: "mismatch" }[state];
                              return (
                                <td key={f}>
                                  <button type="button" className={s.cell} data-state={state} aria-pressed={key === selKey} tabIndex={got ? 0 : -1} onClick={() => setCellPick({ loc, key })}>
                                    <span aria-hidden="true">{{ seen: "•", ok: "✓", norm: "≈", fixed: "✓", bad: "≠" }[state]}</span>
                                    <span className={d.sr}>{`${dir} ${FIELD_LABEL[f]}: ${word}`}</span>
                                  </button>
                                </td>
                              );
                            })}
                            <td className={s.num}>{flagged ? `${rowOk}/4` : "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className={s.detail} role="group" aria-label="Selected listing field">
                    <div className={s.detailHead}>
                      <b>
                        {DIRS[selDi]} · {FIELD_LABEL[selF]}
                      </b>
                      {flagged && (
                        <span className={s.chip} data-tone={!selFound || selFound.norm ? "ok" : isFixed(loc, selKey) ? "info" : "warn"}>
                          {!selFound ? "Match" : selFound.norm ? "Match · normalised" : isFixed(loc, selKey) ? "Corrected" : "Mismatch"}
                        </span>
                      )}
                    </div>
                    <dl className={s.cmp}>
                      <div>
                        <dt>Location record</dt>
                        <dd>{recordValue(loc, selF)}</dd>
                      </div>
                      <div>
                        <dt>Directory shows</dt>
                        <dd data-bad={flagged && selFound && !selFound.norm && !isFixed(loc, selKey) ? "" : undefined}>{selFound && !(selFound.norm ? false : isFixed(loc, selKey)) ? selFound.v : recordValue(loc, selF)}</dd>
                      </div>
                    </dl>
                    <p className={s.path}>
                      <span>How it is corrected</span>
                      {DIR_PATH[selDi]}
                    </p>
                    <div className={s.detailFoot}>
                      <span className={s.why}>{selFound ? selFound.note : "Identical to the location record."}</span>
                      {flagged && selFound && !selFound.norm && (
                        <button type="button" className={d.btn} data-primary={isFixed(loc, selKey) ? undefined : ""} onClick={() => setFix(selKey, !isFixed(loc, selKey))}>
                          {isFixed(loc, selKey) ? "Revert" : "Apply correction"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

            {tab === "reviews" && (
              <div className={s.revTab}>
                <div className={s.scrollX} tabIndex={0} role="region" aria-label="Review signals by location (scrollable)">
                  <table className={s.tbl}>
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th className={s.num}>Rating</th>
                        <th className={s.num}>Reviews</th>
                        <th className={s.num}>Last 90 days</th>
                        <th className={s.num}>Replied</th>
                        <th className={s.num}>Reply rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {LOC_IDS.map((id, k) => {
                        const R = rating(LOCS[id].stars);
                        const on = k < reviewRows;
                        const rate = replied(id) / LOCS[id].recent;
                        return (
                          <tr key={id} data-cur={id === loc ? "" : undefined}>
                            <td>{LOCS[id].name}</td>
                            <td className={s.num}>{on ? `★ ${R.avg.toFixed(1)}` : "—"}</td>
                            <td className={s.num}>{on ? R.n : "—"}</td>
                            <td className={s.num}>{on ? LOCS[id].recent : "—"}</td>
                            <td className={s.num}>{on ? replied(id) : "—"}</td>
                            <td className={s.num} data-tone={on ? (rate >= 0.8 ? "ok" : rate >= 0.5 ? "warn" : "err") : undefined}>
                              {on ? `${Math.round(rate * 100)}%` : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className={s.hint}>Reply rate = replied ÷ reviews in the last 90 days. Rating = mean of all star ratings.</p>
                <div className={s.thread}>
                  <article className={s.review} aria-label="Example review">
                    <header>
                      <span className={s.stars} aria-label={`${L.review.stars} out of 5 stars`}>
                        {"★".repeat(L.review.stars)}
                        <span className={s.starsOff}>{"★".repeat(5 - L.review.stars)}</span>
                      </span>
                      <b>{L.review.who}</b>
                      <span>{L.review.when} · Review site</span>
                    </header>
                    <p>{L.review.text}</p>
                  </article>
                  <div className={s.draft} data-state={approved[loc] ? "ok" : drafted ? "hold" : "none"}>
                    <div className={s.draftHead}>
                      <span className={s.eyebrow}>Draft reply · {L.name} team</span>
                      <span className={s.chip} data-tone={approved[loc] ? "ok" : drafted ? "warn" : "idle"}>
                        {approved[loc] ? "Approved · ready to post" : drafted ? "Held for approval" : draftReveal > 0 ? "Drafting…" : "No draft yet"}
                      </span>
                    </div>
                    <p className={s.draftText}>
                      {L.reply.slice(0, Math.round(L.reply.length * draftReveal))}
                      <span className={s.ghost} aria-hidden="true">
                        {L.reply.slice(Math.round(L.reply.length * draftReveal))}
                      </span>
                    </p>
                    <div className={s.draftFoot}>
                      <span className={s.why}>{approved[loc] ? "A person approved it; replies to the last 90 days update the table." : "Nothing posts on its own: a person approves every reply."}</span>
                      {drafted ? (
                        <button type="button" className={d.btn} data-primary={approved[loc] ? undefined : ""} onClick={() => setApproved({ ...approved, [loc]: !approved[loc] })}>
                          {approved[loc] ? "Withdraw approval" : "Approve reply"}
                        </button>
                      ) : (
                        <button type="button" className={d.btn} onClick={() => sim.go(S.draft)}>
                          Draft a reply
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "page" &&
              (checked === 0 ? (
                pending(`Four checks on /locations/${L.slug}/: structured data, unique content, internal links and page speed.`, S.pages, "Run the page checks")
              ) : (
                <div className={s.pageTab}>
                  <div className={s.url}>
                    <code>
                      https://{HOST}/locations/{L.slug}/
                    </code>
                    <span>{passing(loc, true)} of 4 checks pass</span>
                  </div>
                  <ul className={s.checks}>
                    {CHECK_IDS.map((c, k) => {
                      const C = L.checks[c];
                      const fixed = pageFixed(loc, c);
                      const ok = C.pass || fixed;
                      return (
                        <li key={c} data-hidden={k < checked ? undefined : ""} data-tone={ok ? "ok" : "warn"}>
                          <span className={s.ckDot} aria-hidden="true" />
                          <div className={s.ckMain}>
                            <b>{CHECK_META[c].label}</b>
                            <span>
                              {fixed ? C.after : C.before}
                              <i> · target {CHECK_META[c].rule}</i>
                            </span>
                          </div>
                          {C.pass ? (
                            <span className={s.chip} data-tone="ok">
                              Pass
                            </span>
                          ) : (
                            <button type="button" className={d.btn} data-primary={fixed ? undefined : ""} tabIndex={k < checked ? 0 : -1} onClick={() => setPageOv({ ...pageOv, [`${loc}:${c}`]: !fixed })} title={CHECK_META[c].fix}>
                              {fixed ? "Revert" : "Apply fix"}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className={s.ld}>
                    <div className={s.ldHead}>
                      <span className={s.eyebrow}>application/ld+json · generated from the location record</span>
                      <span className={s.chip} data-tone={schemaOk ? "ok" : "warn"}>
                        {schemaOk ? "Valid" : loc === "brin" ? "Telephone ≠ record" : "Missing"}
                      </span>
                    </div>
                    <div className={s.ldCode} key={`${loc}-${schemaOk}`}>
                      <CodeView code={ldSrc} lang={schemaOk || loc === "brin" ? "json" : "text"} label="Structured data" mark={!schemaOk && loc === "brin" ? [7] : []} />
                    </div>
                  </div>
                </div>
              ))}

            {tab === "summary" && (
              <div className={s.sumTab}>
                <div className={s.scrollX} tabIndex={0} role="region" aria-label="Summary by location (scrollable)">
                  <table className={s.tbl}>
                    <thead>
                      <tr>
                        <th>Location</th>
                        <th className={s.num}>Avg rank</th>
                        <th className={s.num}>Top 3</th>
                        <th className={s.num}>Listings</th>
                        <th className={s.num}>Checks</th>
                        <th className={s.num}>Replies</th>
                      </tr>
                    </thead>
                    <tbody>
                      {LOC_IDS.map((id) => {
                        const gg = grids(id);
                        const [b, a] = [stats(gg.before), stats(gg.after)];
                        return (
                          <tr key={id} data-cur={id === loc ? "" : undefined}>
                            <td>
                              <button type="button" className={s.linkBtn} onClick={() => setLoc(id)}>
                                {LOCS[id].name}
                              </button>
                            </td>
                            <td className={s.num}>
                              {b.avg} → <b>{a.avg}</b>
                            </td>
                            <td className={s.num}>
                              {b.top3} → <b>{a.top3}</b>
                            </td>
                            <td className={s.num}>
                              {matched(id, false)} → <b>{matched(id, true)}</b>/20
                            </td>
                            <td className={s.num}>
                              {passing(id, false)} → <b>{passing(id, true)}</b>/4
                            </td>
                            <td className={s.num}>
                              {replied(id)}/{LOCS[id].recent}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className={s.hint}>
                  Example model for “{TERMS[term].label}”. Before = as found; after = the fixes applied so far. Select a location to open its grid.
                </p>
                <ul className={s.honest}>
                  <li data-tone="warn">
                    <b>Search engines decide rankings.</b> The grids come from an example model with made-up inputs. They show direction under stated assumptions; they are not search data and not a forecast.
                  </li>
                  <li data-tone="ok">
                    <b>What the work controls:</b> accurate listings, sound location pages and timely replies that a person approves.
                  </li>
                  <li data-tone="info">
                    <b>A real grid</b> repeats searches at each point over several weeks, because results vary by device, history and day.
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={s.timeWrap} tabIndex={0} role="region" aria-label="Audit sequence (scrollable)">
        <ol className={s.timeline} aria-label="Audit sequence">
          {STEPS.map((x, k) => (
            <li key={x.id} data-state={k < i ? "done" : k === i ? (sim.playing ? "now" : "done") : "next"}>
              <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined} title={x.detail}>
                <span className={s.tN}>{String(k + 1).padStart(2, "0")}</span>
                <span className={s.tL}>{x.label}</span>
                {k === i && sim.playing && <i className={s.tBar} style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </DemoFrame>
  );
}

/* ---- Example data (fictional towns, fictional numbers) ------------------- */

type Check = { pass: boolean; before: string; after: string };
type Loc = {
  name: string;
  slug: string;
  street: string;
  phone: string;
  hours: string;
  oh: string;
  decay: number;
  rival: [number, number];
  rivalWeight: number;
  pattern: string;
  found: Record<string, { v: string; note: string; norm?: boolean }>;
  checks: Record<CheckId, Check>;
  stars: [number, number, number, number, number];
  recent: number;
  replied: number;
  review: { who: string; stars: number; when: string; text: string };
  reply: string;
  map: { water: string; coast?: boolean; roads: string[]; rail?: string; park: [number, number, number, number]; labels: [number, number, string][] };
};

const TERMS: Record<TermId, { label: string; decay: number }> = {
  emergency: { label: "emergency plumber", decay: 1.0 },
  boiler: { label: "boiler repair", decay: 0.85 },
  drain: { label: "drain cleaning", decay: 1.15 },
};

const CHECK_META: Record<CheckId, { label: string; rule: string; fix: string }> = {
  schema: { label: "LocalBusiness structured data", rule: "valid, matches the record", fix: "Generate JSON-LD from the location record" },
  content: { label: "Unique content", rule: "under 50% text shared", fix: "Write local copy: service area, team, recent jobs" },
  links: { label: "Internal links", rule: "4+ from service pages", fix: "Link from the service pages and the footer" },
  speed: { label: "Page speed", rule: "LCP ≤ 2.5 s, lab, mobile", fix: "Resize the hero image and preload the font" },
};

const pass = (v: string): Check => ({ pass: true, before: v, after: v });
const fail = (before: string, after: string): Check => ({ pass: false, before, after });
const VALID = "valid · 7 properties";

const LOCS: Record<LocId, Loc> = {
  lark: {
    name: "Larkhaven",
    slug: "larkhaven",
    street: "14 Mill Lane",
    phone: "01632 960 014",
    hours: "Mon–Sat 07:00–19:00",
    oh: "Mo-Sa 07:00-19:00",
    decay: 0.62,
    rival: [2, -2],
    rivalWeight: 6,
    pattern: "Strong around the branch. The weak corner is north-east, where a cluster of competing listings sits around the retail park.",
    found: {
      "1:hours": { v: "Mon–Fri 08:00–17:00", note: "Old opening hours, never updated after Saturday cover started." },
      "2:address": { v: "14 Mill Ln, Larkhaven", note: "“Ln” and “Lane” normalise to the same address.", norm: true },
      "4:phone": { v: "01632 960 781", note: "A retired call-tracking number, still syndicated by the aggregator." },
    },
    checks: { schema: pass(VALID), content: pass("28% text shared"), links: fail("2 links from service pages", "6 links from service pages"), speed: pass("LCP 2.1 s") },
    stars: [142, 31, 8, 4, 6],
    recent: 24,
    replied: 21,
    review: { who: "Ruth A.", stars: 4, when: "3 days ago", text: "Engineer arrived on time and sorted the boiler pressure fault quickly. The booking line kept me on hold for a while though." },
    reply: "Thanks, Ruth. Glad the boiler pressure fault was sorted on the first visit. Sorry about the wait on the phone; we've passed your note to the Larkhaven team so they can look at morning cover.",
    map: {
      water: "M0 268 C70 250 120 300 190 284 S300 236 360 256",
      roads: ["M0 176 C90 168 270 196 360 184", "M178 0 C170 120 196 240 182 360", "M20 360 L120 230 L170 190"],
      park: [222, 38, 92, 52],
      labels: [[22, 111, "OLD TOWN"], [232, 15, "RETAIL PARK"], [250, 303, "MILL RIVER"]],
    },
  },
  corr: {
    name: "Corrandale",
    slug: "corrandale",
    street: "2 Quayside Walk",
    phone: "01632 960 402",
    hours: "Mon–Sat 07:00–19:00",
    oh: "Mo-Sa 07:00-19:00",
    decay: 0.85,
    rival: [-2, 1],
    rivalWeight: 8,
    pattern: "The quayside to the west is weakest: three competing listings sit near the old ferry street, where two directories still place this branch.",
    found: {
      "0:hours": { v: "Mon–Fri 07:00–17:00", note: "Saturday hours missing on the maps listing." },
      "1:name": { v: "Northgate Plumbing & Heating", note: "The former trading name." },
      "2:address": { v: "9 Ferry Street, Corrandale", note: "The previous premises, vacated last year." },
      "3:address": { v: "9 Ferry Street, Corrandale", note: "The previous premises, copied from the local directory." },
      "4:phone": { v: "01632 960 119", note: "A disconnected number from the previous premises." },
    },
    checks: { schema: fail("none found", VALID), content: fail("88% shared with the Larkhaven page", "31% text shared"), links: fail("1 link from service pages", "6 links from service pages"), speed: pass("LCP 2.3 s") },
    stars: [61, 22, 9, 5, 9],
    recent: 11,
    replied: 4,
    review: { who: "Tom H.", stars: 2, when: "5 days ago", text: "Waited all morning for a drain visit. The engineer was helpful once he arrived, but nobody called to say he'd be late." },
    reply: "Hi Tom, sorry for the wait, and that nobody called ahead. That shouldn't happen. We've shared this with the Corrandale scheduling team. If you'd like to talk it through, call us on 01632 960 402.",
    map: {
      water: "M0 0 L64 0 C84 80 36 150 74 222 S52 320 84 360 L0 360 Z",
      coast: true,
      roads: ["M60 150 C150 160 250 140 360 170", "M190 0 C180 110 190 250 170 360", "M80 250 L360 300"],
      park: [250, 220, 84, 60],
      labels: [[8, 159, "QUAYSIDE"], [112, 303, "FERRY ST"], [262, 255, "THE GREEN"]],
    },
  },
  brin: {
    name: "Brindlemoor",
    slug: "brindlemoor",
    street: "Unit 5, Heathfield Yard",
    phone: "01632 960 337",
    hours: "Mon–Fri 07:30–18:00",
    oh: "Mo-Fr 07:30-18:00",
    decay: 0.78,
    rival: [3, 2],
    rivalWeight: 7,
    pattern: "Weakest to the south-east, by the industrial estate where competitors cluster. The moor to the north-west has few searches but little competition.",
    found: {
      "0:phone": { v: "01632 960 373", note: "Two digits transposed on the maps listing." },
      "1:address": { v: "Unit 5 Heathfield Yd, Brindlemoor", note: "“Yd” and “Yard” normalise to the same address.", norm: true },
      "3:name": { v: "Northgate Home Svcs Brindlemoor Plumbers", note: "Abbreviated and padded with keywords." },
      "4:hours": { v: "Open 24 hours", note: "The branch does not offer a 24-hour service." },
    },
    checks: { schema: fail("invalid · telephone ≠ record", VALID), content: pass("34% text shared"), links: pass("5 links from service pages"), speed: fail("LCP 4.1 s", "LCP 2.2 s") },
    stars: [88, 19, 6, 3, 5],
    recent: 15,
    replied: 9,
    review: { who: "Dana K.", stars: 5, when: "2 days ago", text: "Fixed a leaking stopcock the same day and explained what had failed. Tidy work, fair price." },
    reply: "Thank you, Dana. Glad the stopcock was fixed the same day and that the explanation helped. We'll pass your kind words on to the Brindlemoor team.",
    map: {
      water: "M0 300 C90 280 140 200 220 190 S320 120 360 90",
      roads: ["M0 120 C120 130 240 110 360 140", "M150 0 C160 120 140 240 160 360", "M200 360 L360 250"],
      park: [14, 14, 128, 74],
      labels: [[24, 59, "THE MOOR"], [250, 351, "INDUSTRIAL EST."], [60, 255, "HEATHFIELD"]],
    },
  },
  fenn: {
    name: "Fennick Cross",
    slug: "fennick-cross",
    street: "41 Station Approach",
    phone: "01632 960 552",
    hours: "Mon–Sat 08:00–18:00",
    oh: "Mo-Sa 08:00-18:00",
    decay: 1.0,
    rival: [1, 3],
    rivalWeight: 9,
    pattern: "Visible only close to the branch. The south, around the retail strip, is weakest: competitors are dense there and this listing's details disagree across directories.",
    found: {
      "0:name": { v: "Northgate Plumbing & Heating", note: "The former trading name on the maps listing." },
      "0:hours": { v: "Mon–Fri 09:00–17:00", note: "Weekday hours from an old template; Saturday missing." },
      "1:phone": { v: "01632 960 042", note: "An old number that now forwards to voicemail." },
      "2:address": { v: "41 Station Road, Fennick Cross", note: "Station Road is a different street from Station Approach." },
      "3:hours": { v: "Mon–Sun 08:00–18:00", note: "Lists Sunday opening; the branch is closed on Sundays." },
      "4:address": { v: "41 Station Road, Fennick Cross", note: "The wrong street, syndicated to downstream directories." },
    },
    checks: { schema: fail("none found", VALID), content: fail("92% shared with the Larkhaven page", "29% text shared"), links: fail("0 links from service pages", "5 links from service pages"), speed: fail("LCP 3.8 s", "LCP 2.4 s") },
    stars: [29, 14, 7, 6, 8],
    recent: 7,
    replied: 1,
    review: { who: "Marcus L.", stars: 3, when: "4 days ago", text: "Good repair on the radiator valve, but the listing said open Sundays and it wasn't." },
    reply: "Thanks, Marcus, and sorry for the confusion. Fennick Cross is open Monday to Saturday, 08:00 to 18:00. We're correcting the directory that showed Sunday hours.",
    map: {
      water: "M40 0 C60 60 20 120 50 180 S30 300 60 360",
      roads: ["M0 200 C120 190 240 210 360 196", "M220 0 C210 120 236 260 214 360", "M90 360 L180 180"],
      rail: "M0 90 L360 130",
      park: [262, 30, 80, 46],
      labels: [[94, 105, "STATION"], [236, 351, "RETAIL STRIP"], [270, 255, "CROSS LANE"]],
    },
  },
};
