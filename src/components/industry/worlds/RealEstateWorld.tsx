"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSimulation, portion, type Sim, type Step } from "@/components/demo/sim";
import s from "./realestate.module.css";

/*
 * Real estate world: a calm geospatial instrument. A survey-plat map of a
 * fictional town (Fernhill), properties as nodes carrying four public-record
 * signals drawn as a "signal rose", one record resolved from many sources,
 * and a pipeline that always knows whose move it is. Everything here is
 * example data; no real parcel, person or company is depicted.
 */

/* ---- The town ----------------------------------------------------------- */

const VW = 480;
const VH = 420;
const BW = 120;
const BH = 110;
const COLS = [-40, 96, 232, 368];
const ROWS = [-30, 96, 222, 348];
/** Lots per row in each block [row][col]; 0 = open land. */
const LOTN = [
  [4, 5, 4, 0],
  [3, 4, 3, 4],
  [4, 5, 3, 4],
  [5, 4, 4, 3],
];

type Lot = { id: string; x: number; y: number; w: number; h: number; hx: number; hy: number; hw: number; hh: number };
const LOTS: Lot[] = [];
ROWS.forEach((y0, r) =>
  COLS.forEach((x0, c) => {
    const n = LOTN[r][c];
    if (!n) return;
    const w = (BW - 4) / n;
    const h = (BH - 4) / 2;
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < n; i++) {
        const x = x0 + 2 + i * w;
        const y = y0 + 2 + row * h;
        const k = (r * 7 + c * 5 + row * 3 + i * 11) % 5;
        const hw = w * (0.46 + k * 0.05);
        const hh = h * (0.4 + ((k + 2) % 4) * 0.06);
        // Houses sit toward the street their row faces.
        LOTS.push({ id: `${c}${r}-${row}${i}`, x, y, w, h, hx: x + (w - hw) / 2, hy: row === 0 ? y + 6 : y + h - hh - 6, hw, hh });
      }
  }),
);
const lotById = (id: string) => LOTS.find((l) => l.id === id)!;
const center = (id: string) => {
  const l = lotById(id);
  return { x: l.x + l.w / 2, y: l.y + l.h / 2 };
};

const STREETS: { d: string; name: string; tx: number; ty: number; rot?: number }[] = [
  { d: "M0 88H480", name: "Linden Ave", tx: 30, ty: 91 },
  { d: "M0 214H480", name: "Alder St", tx: 116, ty: 217 },
  { d: "M0 340H480", name: "Quarry Rd", tx: 380, ty: 343 },
  { d: "M88 0V420", name: "Birch Ln", tx: 91, ty: 170, rot: 90 },
  { d: "M224 0V420", name: "Wren St", tx: 227, ty: 18, rot: 90 },
  { d: "M360 0V420", name: "Hollow Rd", tx: 363, ty: 150, rot: 90 },
];

/* ---- Signal rose -------------------------------------------------------- */

const SIG = ["own", "tax", "permit", "listing"] as const;
type SigKey = (typeof SIG)[number];
const SIG_NAME: Record<SigKey, string> = { own: "Ownership", tax: "Tax status", permit: "Permit activity", listing: "Listing history" };

function arc(cx: number, cy: number, r: number, q: number) {
  const a0 = ((-90 + q * 90 + 12) * Math.PI) / 180;
  const a1 = ((-90 + (q + 1) * 90 - 12) * Math.PI) / 180;
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
}

function Rose({ x, y, p, r = 10, on = true }: { x: number; y: number; p: Prop; r?: number; on?: boolean }) {
  return (
    <g className={s.rose} data-on={on ? "" : undefined}>
      {SIG.map((k, q) => {
        const pts = p.sig[k][1];
        return <path key={k} d={arc(x, y, r, q)} data-zero={pts === 0 ? "" : undefined} style={{ strokeWidth: pts === 0 ? 1 : 1.4 + (pts / 25) * 3 }} />;
      })}
      <circle cx={x} cy={y} r={2.6} className={s.core} />
    </g>
  );
}

/* ---- The map ------------------------------------------------------------ */

function ParcelMap({ sel, step = 99, ruler = false, pulse = false }: { sel: PropId; step?: number; ruler?: boolean; pulse?: boolean }) {
  const c = center(PROPS[sel].lot);
  const watch = LOTS.filter((l, i) => i % 9 === 4 && !PROP_LIST.some((p) => p.lot === l.id));
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className={s.map} aria-hidden="true" focusable="false">
      <rect width={VW} height={VH} className={s.ground} />
      {STREETS.map((st) => (
        <path key={st.name} d={st.d} className={s.street} />
      ))}
      {/* Fern Creek runs through the open block. */}
      <rect x={370} y={-30} width={116} height={108} className={s.park} />
      <path d="M372 70 C 395 52, 404 30, 430 26 S 470 6, 486 -4" className={s.creek} />
      <text x={392} y={64} className={s.parkName}>
        Fern Creek
      </text>
      {LOTS.map((l) => (
        <g key={l.id}>
          <rect x={l.x} y={l.y} width={l.w} height={l.h} className={s.lot} data-sel={PROPS[sel].lot === l.id ? "" : undefined} />
          <rect x={l.hx} y={l.hy} width={l.hw} height={l.hh} className={s.house} />
        </g>
      ))}
      {STREETS.map((st) => (
        <text key={st.name} x={st.tx} y={st.ty} className={s.streetName} transform={st.rot ? `rotate(${st.rot} ${st.tx} ${st.ty})` : undefined}>
          {st.name}
        </text>
      ))}
      {watch.map((l) => (
        <circle key={l.id} cx={l.x + l.w / 2} cy={l.y + l.h / 2} r={3} className={s.watch} />
      ))}
      {/* Survey crosshair on the selected parcel. */}
      <g className={s.cross}>
        <path d={`M${c.x} 0V${c.y - 18}M${c.x} ${c.y + 18}V${VH}M0 ${c.y}H${c.x - 18}M${c.x + 18} ${c.y}H${VW}`} />
      </g>
      {pulse && <circle cx={c.x} cy={c.y} r={16} className={s.pulse} />}
      {step >= 2 && <circle cx={c.x} cy={c.y} r={18} className={s.resolved} />}
      {PROP_LIST.map((p) => {
        const pc = center(p.lot);
        return <Rose key={p.id} x={pc.x} y={pc.y} p={p} on={p.id === sel} />;
      })}
      {ruler && (
        <g className={s.ruler}>
          {Array.from({ length: 13 }, (_, i) => (
            <path key={`x${i}`} d={`M${i * 40} 0v${i % 2 ? 4 : 8}`} />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <path key={`y${i}`} d={`M0 ${i * 40}h${i % 2 ? 4 : 8}`} />
          ))}
          <path d="M22 404h80M22 400v8M62 401v6M102 400v8" />
          <text x={108} y={407} className={s.scaleText}>
            200 ft
          </text>
          <path d="M456 400 461 384 466 400 461 396Z" className={s.north} />
          <text x={457.5} y={378} className={s.scaleText}>
            N
          </text>
        </g>
      )}
    </svg>
  );
}

/** Real buttons laid over the map's property nodes. */
function MapPins({ sel, onPick, label }: { sel: PropId; onPick: (id: PropId) => void; label: (p: Prop) => string }) {
  return (
    <>
      {PROP_LIST.map((p) => {
        const c = center(p.lot);
        return (
          <button
            key={p.id}
            type="button"
            className={s.pin}
            style={{ left: `${(c.x / VW) * 100}%`, top: `${(c.y / VH) * 100}%` }}
            aria-pressed={p.id === sel}
            aria-label={label(p)}
            onClick={() => onPick(p.id)}
          >
            <span className={s.pinTag}>{p.short}</span>
          </button>
        );
      })}
    </>
  );
}

const score = (p: Prop) => SIG.reduce((t, k) => t + p.sig[k][1], 0);
const THRESHOLD = 55;

/* ---- Hero --------------------------------------------------------------- */

export function Hero() {
  const [sel, setSel] = useState<PropId>("a");
  const [live, setLive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const p = PROPS[sel];
  const total = score(p);
  return (
    <div ref={ref} className={s.hero} data-live={live ? "" : undefined}>
      <p className={s.sr}>A parcel map of Fernhill, a fictional town. Four properties carry public-record signals; choose one to see its record resolved from five sources.</p>
      <div className={s.heroMap}>
        <ParcelMap sel={sel} pulse />
        <MapPins sel={sel} onPick={setSel} label={(x) => `Show the record for ${x.addr}`} />
        <span className={s.heroTag}>Fernhill · example town</span>
      </div>
      <div className={s.heroKey} aria-hidden="true">
        <svg viewBox="0 0 40 40" focusable="false">
          <Rose x={20} y={20} r={13} p={p} />
        </svg>
        <span data-k="n">Ownership</span>
        <span data-k="e">Tax</span>
        <span data-k="s">Permits</span>
        <span data-k="w">Listing</span>
        <small>Signal rose · {p.short}</small>
      </div>
      <div className={s.card} role="group" aria-label={`Property record: ${p.addr}`} aria-live="polite">
        <div className={s.cardHead}>
          <span>Record · resolved</span>
          <span className={s.merge}>
            5 sources <i aria-hidden="true">→</i> 1
          </span>
        </div>
        <div key={sel} className={s.cardBody}>
          <p className={s.addr}>{p.addr}</p>
          <p className={s.apn}>
            APN {p.apn} · owner since {p.since}
          </p>
          <ul className={s.cardSig}>
            {SIG.map((k, i) => (
              <li key={k} style={{ "--i": i } as CSSProperties} data-zero={p.sig[k][1] === 0 ? "" : undefined}>
                <span>{SIG_NAME[k]}</span>
                <b>{p.sig[k][0]}</b>
                <em>+{p.sig[k][1]}</em>
              </li>
            ))}
          </ul>
          <div className={s.cardFoot}>
            <span>
              Score <b>{total}</b>/100
            </span>
            <span className={s.cardMove}>
              <i aria-hidden="true" /> Next: automation drafts, a person approves
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Experience --------------------------------------------------------- */

type Role = "automation" | "operator" | "owner" | "external";
const ROLE_NAME: Record<Role, string> = { automation: "Automation", operator: "Operator", owner: "Owner", external: "External party" };
type View = "operator" | "owner" | "buyer";

const STEPS: Step[] = [
  { id: "pick", label: "Select a property on the map", ms: 2200 },
  { id: "sources", label: "Gather five public sources", ms: 2600 },
  { id: "resolve", label: "Resolve them to one record", ms: 2400 },
  { id: "score", label: "Score the four signals", ms: 2600 },
  { id: "enter", label: "Enter the pipeline: automation drafts", ms: 2200 },
  { id: "approve", label: "Wait for a person to approve", ms: 3000 },
  { id: "contact", label: "Letter sent, follow-ups scheduled", ms: 2400 },
  { id: "reply", label: "Owner replies, follow-ups stand down", ms: 3000 },
  { id: "visit", label: "Valuation visit booked", ms: 2400 },
  { id: "offer", label: "Buyer's offer goes to the owner", ms: 2400 },
  { id: "contract", label: "Under contract, title takes over", ms: 2600 },
];
const SHORT = ["Select", "Sources", "Resolve", "Score", "Enter", "Approve", "Contact", "Reply", "Visit", "Offer", "Contract"];
const STAGES: { name: string; role: Role }[] = [
  { name: "Researched", role: "automation" },
  { name: "Approval", role: "operator" },
  { name: "Contacted", role: "owner" },
  { name: "Conversation", role: "operator" },
  { name: "Appointment", role: "operator" },
  { name: "Offer", role: "owner" },
  { name: "Under contract", role: "external" },
];
const FIRST_STAGE_STEP = 4;
const stageOf = (step: number) => (step < FIRST_STAGE_STEP ? -1 : step - FIRST_STAGE_STEP);
const MOVE: Role[] = ["automation", "automation", "automation", "automation", "automation", "operator", "owner", "operator", "operator", "owner", "external"];

function moveText(step: number, p: Prop) {
  return [
    `Building the record for ${p.short}`,
    "Pulling five public sources",
    "Matching addresses and owner names",
    "Scoring four signals",
    "Drafting a letter from the record",
    "Approve or edit the draft. Nothing is sent until a person does.",
    "Letter delivered. Follow-up on day 7 unless they reply.",
    `Call ${p.salute} back within 2 business hours`,
    `Valuation visit, ${p.visit}`,
    `Review the buyer's offer of ${p.offer}`,
    "Granite Title (example): title search and inspection",
  ][step];
}

function ledger(step: number, p: Prop): [string, string] {
  return [
    ["Mon 07:58", `Selected ${p.addr} on the parcel map`],
    ["Mon 08:00", "Pulled assessor, recorder, tax, permit and listing records"],
    ["Mon 08:01", `3 address forms + 3 owner-name forms → APN ${p.apn}`],
    ["Mon 08:01", `Scored ${score(p)}/100 against a threshold of ${THRESHOLD}: qualifies`],
    ["Mon 08:02", "Stage → Researched. Automation drafts a letter"],
    ["Mon 08:03", "Draft held for approval. Nothing sent"],
    ["Tue 09:42", "J. Reyes (operator) approved. Letter 1 of 3 mailed"],
    ["Thu 18:20", "Owner replied on the reply page. Touches 2 and 3 stood down"],
    ["Fri 09:05", `Stage → Appointment. Visit ${p.visit}, valuation pack started`],
    ["Mon 16:10", `Buyer's offer of ${p.offer} sent to the owner`],
    ["Wed 11:30", "Owner signed. Title and inspection open with Granite Title (example)"],
  ][step] as [string, string];
}

type AState = "idle" | "run" | "wait" | "down" | "done";
const AUTOS: { name: string; at: (st: number) => [AState, string] }[] = [
  { name: "Record refresh", at: (st) => (st === 0 ? ["idle", "on select"] : st === 10 ? ["done", "handed over"] : ["run", "nightly"]) },
  { name: "Outreach draft", at: (st) => (st < 4 ? ["idle", "after score"] : st === 4 ? ["run", "drafting"] : st === 5 ? ["wait", "approve"] : ["done", "approved"]) },
  { name: "Follow-ups, day 7 and 14", at: (st) => (st < 6 ? ["idle", "locked"] : st === 6 ? ["run", "next: day 7"] : ["down", "owner replied"]) },
  { name: "Reply triage", at: (st) => (st < 6 ? ["idle", "after touch 1"] : st === 6 ? ["run", "listening"] : ["done", "callback set"]) },
  { name: "Visit reminders", at: (st) => (st < 8 ? ["idle", "at visit"] : st === 8 ? ["run", "24 h, 2 h"] : ["done", "visit held"]) },
  { name: "Valuation pack", at: (st) => (st < 8 ? ["idle", "at visit"] : st === 8 ? ["run", "comparables"] : ["done", "shared"]) },
  { name: "Offer e-sign tracking", at: (st) => (st < 9 ? ["idle", "at offer"] : st === 9 ? ["run", "owner's move"] : ["done", "signed"]) },
  { name: "Closing checklist", at: (st) => (st < 10 ? ["idle", "at contract"] : ["run", "with title co."]) },
];
const STATE_LABEL: Record<AState, string> = { idle: "Not started", run: "Running", wait: "Needs a person", down: "Stood down", done: "Done" };
const active = (a: AState) => a === "run" || a === "wait";

export function Experience() {
  const sim = useSimulation(STEPS);
  const [sel, setSel] = useState<PropId>("a");
  const [view, setView] = useState<View>("operator");
  const last = STEPS.length - 1;
  const [pair, setPair] = useState({ from: last - 1, to: last });
  useEffect(() => {
    setPair((x) => (x.to === sim.index ? x : { from: x.to, to: sim.index }));
  }, [sim.index]);
  const from = pair.to === sim.index ? pair.from : sim.index - 1;

  const p = PROPS[sel];
  const step = sim.index;
  const stage = stageOf(step);
  const role = MOVE[step];
  const pick = (id: PropId) => {
    setSel(id);
    sim.replay();
  };
  const [t, event] = ledger(step, p);
  const sent = step >= 6 ? 1 : 0;
  const stood = step >= 7 ? 2 : 0;

  return (
    <section ref={sim.ref} className={s.desk} data-demo="" aria-label="Property intelligence simulation with example data">
      <i className={s.reg} data-c="tl" aria-hidden="true" />
      <i className={s.reg} data-c="tr" aria-hidden="true" />
      <i className={s.reg} data-c="bl" aria-hidden="true" />
      <i className={s.reg} data-c="br" aria-hidden="true" />
      <header className={s.top}>
        <div className={s.brand}>
          <b>Fernhill parcel desk</b>
          <span>Fictional town · example records</span>
        </div>
        <div className={s.views} role="radiogroup" aria-label="Whose view of the property">
          {(["operator", "owner", "buyer"] as View[]).map((v) => (
            <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)}>
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
        <div className={s.whose} data-role={role}>
          <span>Whose move</span>
          <b>
            <i aria-hidden="true" />
            {ROLE_NAME[role]}
          </b>
        </div>
      </header>

      <div className={s.grid}>
        {/* Map */}
        <div className={s.pane} data-pane="map">
          <div className={s.paneHead}>
            <span>Parcel map</span>
            <span className={s.coord}>
              APN {p.apn} · {p.short}
            </span>
          </div>
          <div className={s.mapBox} role="group" aria-label="Parcel map of Fernhill (fictional). Choose a property.">
            <ParcelMap sel={sel} step={step} ruler />
            <MapPins sel={sel} onPick={pick} label={(x) => `Select ${x.addr}, score ${score(x)}`} />
          </div>
          <ul className={s.plist} aria-label="Properties carrying signals">
            {PROP_LIST.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === sel} onClick={() => pick(x.id)}>
                  <span>{x.addr}</span>
                  <small>{x.sig.own[0]} owned · {x.facts.built}</small>
                  <b>{score(x)}</b>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.legend} aria-label="Map legend">
            <svg viewBox="0 0 28 28" aria-hidden="true" focusable="false">
              <Rose x={14} y={14} r={10} p={LEGEND_PROP} />
            </svg>
            <span>
              Signal rose: <b>N</b> ownership · <b>E</b> tax · <b>S</b> permits · <b>W</b> listing. Thicker = stronger.
            </span>
            <span className={s.watchKey}>
              <i aria-hidden="true" /> Watch, score below {THRESHOLD}
            </span>
          </div>
        </div>

        {/* Record, per view */}
        <div className={s.pane} data-pane="record">
          {view === "operator" && <OperatorRecord p={p} sim={sim} />}
          {view === "owner" && <OwnerView p={p} step={step} />}
          {view === "buyer" && <BuyerView p={p} step={step} />}
        </div>

        {/* Pipeline */}
        <div className={s.pane} data-pane="pipe">
          <div className={s.paneHead}>
            <span>Pipeline</span>
            <span>{stage < 0 ? "Not entered yet" : `Stage ${stage + 1} of ${STAGES.length}`}</span>
          </div>
          <ol className={s.stages} aria-label="Deal stages: choose one to move the deal">
            {STAGES.map((g, i) => (
              <li key={g.name} data-state={i < stage ? "past" : i === stage ? "now" : "next"} data-role={g.role}>
                <button type="button" onClick={() => sim.go(i + FIRST_STAGE_STEP)} aria-current={i === stage ? "step" : undefined} aria-label={`Move the deal to ${g.name} (${ROLE_NAME[g.role]}'s move)`}>
                  <i aria-hidden="true" />
                  <span>{g.name}</span>
                  <small>{ROLE_NAME[g.role]}</small>
                </button>
              </li>
            ))}
          </ol>
          <div className={s.moveCard} data-role={role}>
            <span className={s.moveRole}>
              <i aria-hidden="true" />
              {ROLE_NAME[role]}
              {(role === "operator" || role === "owner") && <em>a person</em>}
            </span>
            <p>{moveText(step, p)}</p>
            {step === 5 && view === "operator" ? (
              <button type="button" className={s.approve} onClick={() => sim.go(6)}>
                Approve the draft
              </button>
            ) : (
              <span className={s.moveMeta}>{step >= 6 ? "Approved by J. Reyes · Tue 09:42" : step === 5 ? "Only the operator can approve" : "No message exists yet"}</span>
            )}
          </div>
          {view === "operator" ? <Automations step={step} from={from} /> : <Visibility view={view} step={step} />}
        </div>
      </div>

      <div className={s.ledger}>
        <time>{t}</time>
        <span key={`${step}-${sel}`}>{event}</span>
        <span className={s.counts}>
          Sent <b>{sent}</b> · stood down <b>{stood}</b> · without approval <b data-zero="">0</b>
        </span>
      </div>

      <div className={s.railWrap} tabIndex={0} role="region" aria-label="Simulation steps (scrollable)">
        <ol className={s.rail} aria-label="Steps">
          {STEPS.map((st, i) => (
            <li key={st.id} data-state={i < step ? "done" : i === step ? "now" : "next"}>
              <button type="button" onClick={() => sim.go(i)} aria-current={i === step ? "step" : undefined} aria-label={`Step ${i + 1}: ${st.label}`}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {SHORT[i]}
                {i === step && sim.playing && <i style={{ "--p": sim.progress } as CSSProperties} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <footer className={s.foot}>
        <span>Simulation · example data · Fernhill and everyone in it are fictional</span>
        <Controls sim={sim} />
      </footer>
    </section>
  );
}

function OperatorRecord({ p, sim }: { p: Prop; sim: Sim }) {
  const step = sim.index;
  const fetched = step > 1 ? 5 : step === 1 ? portion(5, sim.progress) : 0;
  const scored = step >= 3;
  const fill = step > 3 ? 1 : step === 3 ? sim.progress : 0;
  const total = score(p);
  const sources: [string, string][] = [
    ["Assessor roll", `${p.forms[0]} · ${p.facts.beds}`],
    ["Recorder", `Deed ${p.since} · ${p.names[0]}`],
    ["Tax collector", p.sig.tax[0]],
    ["Permit portal", p.sig.permit[0]],
    ["Listing feed", p.sig.listing[0]],
  ];
  return (
    <>
      <div className={s.paneHead}>
        <span>Property record · operator</span>
        <span>{step >= 2 ? "Resolved" : step === 1 ? "Gathering" : "Unresolved"}</span>
      </div>
      <div className={s.recHead}>
        <h3 className={s.recAddr}>{p.addr}</h3>
        <p>
          APN {p.apn} · {p.facts.beds} · built {p.facts.built} · owner {p.owner}
        </p>
      </div>
      <h4 className={s.sub}>Sources</h4>
      <ul className={s.sources}>
        {sources.map(([src, val], i) => (
          <li key={src} data-state={i < fetched ? (step >= 2 ? "merged" : "in") : "wait"}>
            <span>{src}</span>
            <span className={s.srcVal}>{i < fetched ? val : "waiting"}</span>
            <i>{i < fetched ? (step >= 2 ? "→ 1" : "in") : "·"}</i>
          </li>
        ))}
      </ul>
      <p className={s.resolve} data-on={step >= 2 ? "" : undefined}>
        {step >= 2 ? (
          <>
            <b>{p.forms.join(" / ")}</b> and <b>{p.names.join(" / ")}</b> → one parcel, one owner · match 0.97
          </>
        ) : (
          "Address and owner-name forms not matched yet"
        )}
      </p>
      <h4 className={s.sub}>Signals and where each came from</h4>
      <ul className={s.signals}>
        {SIG.map((k) => {
          const [val, pts, prov] = p.sig[k];
          return (
            <li key={k}>
              <span className={s.sigName}>{SIG_NAME[k]}</span>
              <span className={s.sigVal}>{scored ? val : "—"}</span>
              <span className={s.sigProv}>{prov}</span>
              <span className={s.bar}>
                <i style={{ width: `${(pts / 25) * 100 * fill}%` }} />
              </span>
              <b>{scored ? `+${pts}` : "·"}</b>
            </li>
          );
        })}
      </ul>
      <div className={s.total} data-on={scored ? "" : undefined}>
        <span>Score</span>
        <b>{scored ? Math.round(total * fill) : "—"}</b>
        <span>
          / 100 · threshold {THRESHOLD} · {scored ? (total >= THRESHOLD ? "qualifies" : "watch") : "not scored"}
        </span>
      </div>
      <p className={s.fine}>Signals are property facts from public records. No personal or demographic attributes are used.</p>
    </>
  );
}

function OwnerView({ p, step }: { p: Prop; step: number }) {
  const msgs: { at: number; who: "out" | "in" | "sys"; when: string; text: string }[] = [
    { at: 6, who: "out", when: "Letter · Thu", text: `Dear ${p.salute}, we work with buyers looking in Fernhill and noticed ${p.addr} in the public records. If you ever consider selling, the reply page takes a minute. If not, tick “no thanks” and we won't write again.` },
    { at: 7, who: "in", when: "Reply page · Thu 18:20", text: "Not ready to list. I would hear an offer before spring." },
    { at: 8, who: "sys", when: "Confirmed · Fri", text: `Valuation visit ${p.visit}. Range shared after: ${p.range}.` },
    { at: 9, who: "out", when: step >= 10 ? "Signed · Wed" : "Your move · Mon", text: step >= 10 ? `Offer of ${p.offer} signed. Granite Title (example) will contact you.` : `Offer to review: ${p.offer}, as-is, 30-day close.` },
  ];
  return (
    <>
      <div className={s.paneHead}>
        <span>Owner view · {p.owner}</span>
        <span>{step >= 6 ? `${msgs.filter((m) => m.at <= step).length} items` : "Empty"}</span>
      </div>
      {step < 6 ? (
        <div className={s.empty}>
          <svg viewBox="0 0 48 36" aria-hidden="true" focusable="false">
            <path d="M3 3h42v30H3zM3 3l21 16L45 3" />
          </svg>
          <b>Nothing has reached {p.salute}.</b>
          <p>{step === 5 ? "A draft is waiting for the operator's approval. Until a person approves it, the owner receives nothing." : "The record is internal. No message exists until one is drafted and a person approves it."}</p>
        </div>
      ) : (
        <ol className={s.thread}>
          {msgs.map((m, i) => (
            <li key={i} data-who={m.who} data-hidden={m.at > step ? "" : undefined} aria-hidden={m.at > step ? true : undefined}>
              <time>{m.when}</time>
              <p>{m.text}</p>
            </li>
          ))}
        </ol>
      )}
      <p className={s.fine}>Every letter names its source (public records) and carries a one-tick opt-out that is honoured everywhere.</p>
    </>
  );
}

function BuyerView({ p, step }: { p: Prop; step: number }) {
  const shared = step >= 8;
  return (
    <>
      <div className={s.paneHead}>
        <span>Buyer · Wexford Lane (example)</span>
        <span>{shared ? "Shared" : "Not shared"}</span>
      </div>
      {!shared ? (
        <div className={s.empty}>
          <svg viewBox="0 0 48 36" aria-hidden="true" focusable="false">
            <path d="M6 33V15L24 3l18 12v18zM18 33V22h12v11" />
          </svg>
          <b>Not shared with buyers.</b>
          <p>The owner hasn’t agreed to share this property. Buyers see nothing, not even that it exists.</p>
        </div>
      ) : (
        <>
          <div className={s.recHead}>
            <h3 className={s.recAddr}>{p.addr}</h3>
            <p>Shared Fri, after the valuation visit</p>
          </div>
          <dl className={s.facts}>
            <div>
              <dt>Layout</dt>
              <dd>{p.facts.beds}</dd>
            </div>
            <div>
              <dt>Interior</dt>
              <dd>{p.facts.sqft}</dd>
            </div>
            <div>
              <dt>Lot</dt>
              <dd>{p.facts.lot}</dd>
            </div>
            <div>
              <dt>Built</dt>
              <dd>{p.facts.built}</dd>
            </div>
            <div>
              <dt>Permits</dt>
              <dd>{p.sig.permit[0]}</dd>
            </div>
            <div>
              <dt>Listings</dt>
              <dd>{p.sig.listing[0]}</dd>
            </div>
            <div>
              <dt>Tax status</dt>
              <dd className={s.withheld}>Withheld in buyer view</dd>
            </div>
          </dl>
          <div className={s.offer} data-state={step >= 10 ? "won" : step >= 9 ? "out" : "none"}>
            <span>Your offer</span>
            <b>{step >= 9 ? p.offer : "Not made yet"}</b>
            <small>{step >= 10 ? "Accepted · under contract" : step >= 9 ? "Sent Mon · owner's move" : "Valuation range not shared with buyers"}</small>
          </div>
        </>
      )}
    </>
  );
}

function Automations({ step, from }: { step: number; from: number }) {
  const rows = AUTOS.map((a) => {
    const [now, note] = a.at(step);
    const [was] = a.at(Math.max(0, from));
    const change = from === step ? undefined : !active(was) && active(now) ? "start" : active(was) && !active(now) ? "down" : undefined;
    return { name: a.name, now, note, change };
  });
  const started = rows.filter((r) => r.change === "start").length;
  const down = rows.filter((r) => r.change === "down").length;
  return (
    <div className={s.autos}>
      <div className={s.sub}>
        <span>Automations</span>
        <span>{rows.filter((r) => active(r.now)).length} active</span>
      </div>
      <p className={s.diff}>
        {from === step || from < 0 ? (
          "No change since the last step"
        ) : (
          <>
            {SHORT[from]} → {SHORT[step]}: <b>{started} started</b> · <b data-down="">{down} stood down</b>
          </>
        )}
      </p>
      <ul>
        {rows.map((r) => (
          <li key={r.name} data-state={r.now} data-change={r.change}>
            <i aria-hidden="true" />
            <span>{r.name}</span>
            <small>
              {STATE_LABEL[r.now]} · {r.note}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Visibility({ view, step }: { view: "owner" | "buyer"; step: number }) {
  const rows: [string, boolean, string][] =
    view === "owner"
      ? [
          ["Their property facts", true, "their own record"],
          ["Why they were contacted", true, "named on the letter"],
          ["Messages", step >= 6, step >= 6 ? "both directions" : "none sent yet"],
          ["Offer terms", step >= 9, step >= 9 ? "to review and sign" : "from the offer stage"],
          ["Signal score", false, "internal only"],
          ["Automations and drafts", false, "internal only"],
          ["Opt-out", true, "one tick, honoured everywhere"],
        ]
      : [
          ["Property facts", step >= 8, step >= 8 ? "owner agreed to share" : "after the owner agrees"],
          ["Permit and listing history", step >= 8, step >= 8 ? "public record" : "after the owner agrees"],
          ["Their own offer", step >= 9, step >= 9 ? "status and terms" : "from the offer stage"],
          ["Tax status", false, "never shown to buyers"],
          ["Owner identity", false, "via title at contract"],
          ["Signal score", false, "internal only"],
          ["Owner messages", false, "the operator relays"],
        ];
  return (
    <div className={s.autos}>
      <div className={s.sub}>
        <span>What the {view} can see</span>
        <span>{rows.filter((r) => r[1]).length} of {rows.length}</span>
      </div>
      <p className={s.diff}>Same property, the {view}&apos;s own permissions</p>
      <ul>
        {rows.map(([name, on, note]) => (
          <li key={name} data-state={on ? "seen" : "hidden"}>
            <i aria-hidden="true" />
            <span>{name}</span>
            <small>
              {on ? "Visible" : "Hidden"} · {note}
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Play, pause, step and replay, with the shared live-region contract. */
function Controls({ sim }: { sim: Sim }) {
  return (
    <div className={s.controls}>
      <span className={s.sr} aria-live="polite" data-demo-step="">
        {sim.playing ? "" : `Step ${sim.index + 1}: ${sim.step.label}`}
      </span>
      <button type="button" onClick={sim.prev} disabled={sim.index === 0} aria-label="Previous step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" />
        </svg>
      </button>
      {!sim.reduced && (
        <button type="button" data-primary="" onClick={sim.toggle} aria-label={sim.playing ? "Pause" : sim.done ? "Play again" : "Play"}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={sim.playing ? "M5 3v10M11 3v10" : "M5 3l8 5-8 5z"} />
          </svg>
        </button>
      )}
      <button type="button" onClick={sim.next} disabled={sim.index >= sim.count - 1} aria-label="Next step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
      <button type="button" onClick={sim.replay} aria-label="Replay from the start">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
        </svg>
      </button>
    </div>
  );
}

/* ---- Example data (fictional) ------------------------------------------- */

type PropId = "a" | "b" | "c" | "d";
type Prop = {
  id: PropId;
  lot: string;
  addr: string;
  short: string;
  apn: string;
  owner: string;
  salute: string;
  since: number;
  /** Address forms found across sources. */
  forms: [string, string, string];
  /** Owner-name forms found across sources. */
  names: [string, string, string];
  facts: { beds: string; sqft: string; lot: string; built: number };
  /** [value, points out of 25, provenance] */
  sig: Record<SigKey, [string, number, string]>;
  range: string;
  offer: string;
  visit: string;
};

const PROPS: Record<PropId, Prop> = {
  a: {
    id: "a",
    lot: "11-02",
    addr: "214 Linden Avenue",
    short: "214 Linden",
    apn: "07-118-022",
    owner: "D. Marsh",
    salute: "Mr. Marsh",
    since: 2008,
    forms: ["214 LINDEN AV", "214 Linden Ave", "214 Linden Ave #0"],
    names: ["MARSH D R", "D. R. Marsh", "D R MARSH TR"],
    facts: { beds: "3 bd / 2 ba", sqft: "1,640 sq ft", lot: "6,900 sq ft", built: 1962 },
    sig: {
      own: ["18 yrs", 18, "Recorder · deed 2008"],
      tax: ["2 past due", 20, "Tax collector · 2026 roll"],
      permit: ["None since 2011", 8, "Permit portal · 1 record"],
      listing: ["Expired 2023, 96 days", 22, "Listing feed · 1 event"],
    },
    range: "$405k–$430k",
    offer: "$412,000",
    visit: "Thu 10:00",
  },
  b: {
    id: "b",
    lot: "21-10",
    addr: "7 Wren Street",
    short: "7 Wren",
    apn: "07-121-004",
    owner: "E. Hollis",
    salute: "Ms. Hollis",
    since: 1994,
    forms: ["7 WREN ST", "7 Wren Street", "0007 Wren St"],
    names: ["HOLLIS E & L", "E. Hollis", "HOLLIS FAMILY TR"],
    facts: { beds: "4 bd / 3 ba", sqft: "2,210 sq ft", lot: "9,400 sq ft", built: 1978 },
    sig: {
      own: ["32 yrs", 25, "Recorder · deed 1994"],
      tax: ["Current", 0, "Tax collector · 2026 roll"],
      permit: ["Bath and ramp, 2025", 12, "Permit portal · 2 records"],
      listing: ["Withdrawn 2025, 41 days", 24, "Listing feed · 2 events"],
    },
    range: "$525k–$560k",
    offer: "$538,000",
    visit: "Fri 14:00",
  },
  c: {
    id: "c",
    lot: "22-12",
    addr: "88 Quarry Road",
    short: "88 Quarry",
    apn: "07-130-017",
    owner: "R. Brennan",
    salute: "Ms. Brennan",
    since: 2001,
    forms: ["88 QUARRY RD", "88 Quarry Road", "88 Quarry Rd Lot A"],
    names: ["BRENNAN R A", "Ruth A. Brennan", "R A BRENNAN"],
    facts: { beds: "2 bd / 1 ba", sqft: "1,120 sq ft", lot: "12,000 sq ft", built: 1949 },
    sig: {
      own: ["25 yrs", 22, "Recorder · deed 2001"],
      tax: ["1 past due", 10, "Tax collector · 2026 roll"],
      permit: ["Lot-split pre-application", 25, "Permit portal · 1 record"],
      listing: ["Never listed", 0, "Listing feed · 0 events"],
    },
    range: "$350k–$380k",
    offer: "$365,000",
    visit: "Thu 15:30",
  },
  d: {
    id: "d",
    lot: "02-02",
    addr: "1503 Alder Street",
    short: "1503 Alder",
    apn: "07-112-031",
    owner: "O. Ivers",
    salute: "Mr. Ivers",
    since: 2005,
    forms: ["1503 ALDER ST", "1503 Alder Street", "1503-A Alder St"],
    names: ["IVERS O", "Owen Ivers", "O IVERS LLC"],
    facts: { beds: "Duplex, 4 bd / 2 ba", sqft: "1,980 sq ft", lot: "7,200 sq ft", built: 1991 },
    sig: {
      own: ["21 yrs", 20, "Recorder · deed 2005"],
      tax: ["Current", 0, "Tax collector · 2026 roll"],
      permit: ["Deck permit expired, 2024", 16, "Permit portal · 1 record"],
      listing: ["Withdrawn 2024, 2 price cuts", 23, "Listing feed · 3 events"],
    },
    range: "$455k–$485k",
    offer: "$468,000",
    visit: "Sat 11:00",
  },
};
const PROP_LIST = Object.values(PROPS);
/** The legend's rose shows every quadrant at a middle weight. */
const LEGEND_PROP: Prop = { ...PROPS.a, sig: { own: ["", 14, ""], tax: ["", 14, ""], permit: ["", 14, ""], listing: ["", 14, ""] } };
