import { memo, type CSSProperties, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { Screen, Step, Sys, Tone } from "./data";
import a from "./apps.module.css";

/*
 * The applications a flow touches. Each one is a separate, fictional product
 * built for a client: an orders console, a payment till, a decision desk, a
 * daybook, a letters studio, a mailroom and so on. Each has its own type
 * pairing, ground, information architecture and controls. Real services
 * (Shopify, Stripe, Gmail, Slack…) appear only as the integration endpoint
 * a product talks to, shown as a connector capsule with their mark.
 *
 * Every renderer is a pure function of `lp`, the step's local progress
 * (0 = before the event arrives, 1 = landed), and `ar`, the arrival of the
 * hand-off from the previous product, so the still state is simply lp = 1.
 */

export const Mark = memo(function Mark({ sys, size = 16 }: { sys: Sys; size?: number }) {
  if (sys.logo) return <BrandLogo slug={sys.logo} size={size} className={a.logo} />;
  return (
    <span className={a.mono} data-ai={sys.mono === "AI" || undefined} style={{ "--s": `${size + 4}px` } as CSSProperties}>
      {sys.mono}
    </span>
  );
});

/* ---- Products --------------------------------------------------------------- */

export type Pid =
  | "packhouse" | "tillroll" | "casting" | "daybook" | "fairhand" | "pigeonhole" | "crier" | "countersign" | "frontdoor"
  | "accountbook" | "slotwise" | "casework" | "canon" | "matchline" | "register" | "seismo" | "shiplog" | "triage" | "ladder";

export const PRODUCTS: Record<Pid, { name: string; host: string; what: string; glyph: string }> = {
  packhouse: { name: "Packhouse", host: "packhouse.halden.example", what: "Orders console", glyph: "Ph" },
  tillroll: { name: "Tillroll", host: "till.halden.example", what: "Payments till", glyph: "T" },
  casting: { name: "Casting Vote", host: "decide.halden.example", what: "Decision desk", glyph: "CV" },
  daybook: { name: "Daybook", host: "books.halden.example", what: "Books", glyph: "D" },
  fairhand: { name: "Fairhand", host: "letters.halden.example", what: "Customer letters", glyph: "F" },
  pigeonhole: { name: "Pigeonhole", host: "ap-mail.halden.example", what: "AP mailroom", glyph: "P" },
  crier: { name: "Crier", host: "crier.halden.example", what: "Team bulletins", glyph: "C" },
  countersign: { name: "Countersign", host: "sign.halden.example", what: "Approvals", glyph: "Cs" },
  frontdoor: { name: "Front Door", host: "hello.orrin.example", what: "Lead intake", glyph: "FD" },
  accountbook: { name: "Accountbook", host: "accounts.orrin.example", what: "Relationships", glyph: "A" },
  slotwise: { name: "Slotwise", host: "book.orrin.example", what: "Booking", glyph: "S" },
  casework: { name: "Casework", host: "cases.halden.example", what: "Case desk", glyph: "Cw" },
  canon: { name: "Canon", host: "canon.halden.example", what: "Policy library", glyph: "§" },
  matchline: { name: "Matchline", host: "match.halden.example", what: "PO matching", glyph: "M" },
  register: { name: "Register", host: "register.halden.example", what: "AP register", glyph: "R" },
  seismo: { name: "Seismo", host: "seismo.halden.example", what: "Error monitor", glyph: "~" },
  shiplog: { name: "Shiplog", host: "ship.halden.example", what: "Deploy history", glyph: "Sl" },
  triage: { name: "Triage", host: "triage.halden.example", what: "Engineering issues", glyph: "Tr" },
  ladder: { name: "Ladder", host: "oncall.halden.example", what: "On-call escalation", glyph: "L" },
};

export function productOf(sc: Screen): Pid {
  switch (sc.t) {
    case "order": return "packhouse";
    case "payment": return "tillroll";
    case "agent": return "casting";
    case "ledger": return "daybook";
    case "email": return sc.folder === "Sent" ? "fairhand" : "pigeonhole";
    case "chat": return sc.approver ? "countersign" : "crier";
    case "form": return "frontdoor";
    case "crm": return "accountbook";
    case "calendar": return "slotwise";
    case "ticket": return "casework";
    case "doc": return "canon";
    case "table": return sc.app === "sheets" ? "register" : "matchline";
    case "chart": return "seismo";
    case "commits": return "shiplog";
    case "issue": return "triage";
    case "pager": return "ladder";
  }
}

/* ---- Small parts ------------------------------------------------------------- */

/*
 * Render tracking. A window's output changes with `lp` only where it compares
 * lp with a threshold (`on`) or inside a continuous range (`typed`, the retry
 * bar). While a window renders, the thresholds and ranges it actually
 * consulted are recorded; the memo then skips any lp tick that crosses none
 * of them, which yields exactly the same output without the render.
 */
type Marks = { t: number[]; r: [number, number][] };
const MARKS = new WeakMap<Step, Marks>();

/** Threshold helpers bound to one render's record. */
function tracker(m: Marks) {
  const on = (lp: number, x: number) => {
    m.t.push(x);
    return lp >= x;
  };
  /** A value that changes continuously while lp is in [x0, x1]. */
  const ranged = (x0: number, x1: number) => {
    m.r.push([x0, x1]);
  };
  /** Text that types itself between lp a and b. */
  const typed = (text: string, lp: number, x0: number, x1: number) => {
    ranged(x0, x1);
    if (lp >= x1) return text;
    if (lp <= x0) return "";
    return text.slice(0, Math.ceil(((lp - x0) / (x1 - x0)) * text.length));
  };
  /** lp is quantised to 1/40, so "started" is lp at or above a hair over zero. */
  const started = (lp: number) => on(lp, 1e-6);
  return { on, ranged, typed, started };
}
type Tracker = ReturnType<typeof tracker>;
function changed(m: Marks | undefined, a0: number, b0: number) {
  if (!m) return true;
  if (a0 === b0) return false;
  const lo = Math.min(a0, b0);
  const hi = Math.max(a0, b0);
  for (const x of m.t) if (lo < x !== hi < x) return true;
  for (const [x0, x1] of m.r) if (hi >= x0 && lo <= x1) return true;
  return false;
}
function Pill({ tone = "muted", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={a.pill} data-tone={tone}>
      {children}
    </span>
  );
}

export type WinState = "idle" | "live" | "error" | "person" | "done";

type Ctx = {
  sc: Screen;
  step: Step;
  pid: Pid;
  lp: number;
  state: WinState;
  status: string;
  /** The hand-off has docked (lp has started or the payload reached the port). */
  landed: boolean;
  /** A handled error's outcome is showing. */
  fixed: boolean;
  k: Tracker;
  echo?: string;
  from?: string;
  ar: number;
};

/** The product's own name plate. Placement and form differ per product (CSS). */
function Plate({ c, children }: { c: Ctx; children?: ReactNode }) {
  const p = PRODUCTS[c.pid];
  return (
    <div className={a.plate}>
      <span className={a.glyph} aria-hidden="true">
        {p.glyph}
      </span>
      <span className={a.pname}>
        <b>{p.name}</b>
        <small>
          <span className={a.role}>{c.step.sys.mono === "AI" ? `${p.what} for the agent` : `${p.what} on ${c.step.sys.name}`}</span>
          <span className={a.host}>{p.host}</span>
        </small>
      </span>
      {children}
      <span className={a.status} data-state={c.state}>
        <i />
        {c.status}
      </span>
    </div>
  );
}

/** The real service this product talks to: a connector capsule, never its UI. */
function Endpoint({ c }: { c: Ctx }) {
  return <EndpointPill step={c.step} />;
}
const EndpointPill = memo(function EndpointPill({ step }: { step: Step }) {
  return (
    <span className={a.endpoint}>
      <Mark sys={step.sys} size={13} />
      <b>{step.sys.name}</b>
      <code>{step.action}</code>
    </span>
  );
});

/** Where the hand-off lands: incoming while the event is on the rail, received once it docks. */
function Dock({ c }: { c: Ctx }) {
  const landed = c.landed;
  const incoming = !landed && c.ar > 0;
  const src = c.from ?? c.step.sys.name;
  return (
    <div className={a.dock} data-ar={landed ? "landed" : incoming ? "incoming" : undefined}>
      <span className={a.dockK}>{landed ? (c.from ? `From ${src}` : `Event · ${src}`) : incoming ? `Incoming · ${src}` : c.from ? `Awaiting ${src}` : "Listening"}</span>
      <code>{c.step.payload}</code>
    </div>
  );
}

/** The connector row: endpoint, a handled error's outcome, and any write-back from a later step. */
function Foot({ c }: { c: Ctx }) {
  const err = c.step.error;
  const fixed = !!err && c.fixed;
  return (
    <div className={a.footRow}>
      <Endpoint c={c} />
      {fixed && (
        <span className={a.fixed} data-routed={err.routed || undefined}>
          <i />
          {err.routed ? "Routed" : "Recovered"} · {err.fix}
        </span>
      )}
      {c.echo && (
        <span className={a.echo}>
          <i />
          {c.echo}
        </span>
      )}
    </div>
  );
}

/* ---- The products ------------------------------------------------------------ */

const QUEUE: Record<string, [string, string, string][]> = {
  "#1042": [["#1041", "Mara Holt", "Packed"], ["#1040", "Jun Okafor", "Shipped"]],
  "#1187": [["#1188", "Lea Brandt", "Unfulfilled"], ["#1186", "Tom Ruiz", "Delivered"]],
};

/** The product body. Called as a plain function so its lp thresholds are recorded by the window's render. */
function product(c: Ctx) {
  const { sc, lp } = c;
  const { on, typed, started } = c.k;
  switch (sc.t) {
    /* Packhouse: an orders console. Ivory, Schibsted + Plex Mono, queue rail beside the order. */
    case "order": {
      const queue = QUEUE[sc.ref] ?? [];
      const arrived = sc.toast ? on(lp, 0.08) : true;
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.ph}`}>
            <ol className={a.phQueue} aria-hidden="true">
              <li className={a.phQhead}>Today · 3 open</li>
              <li data-cur="" data-in={arrived || undefined}>
                <b>{sc.ref}</b>
                <span>{sc.customer.split(" · ")[0]}</span>
                <em>{sc.tracking ? "Shipped" : "New"}</em>
              </li>
              {queue.map(([r, who, st]) => (
                <li key={r}>
                  <b>{r}</b>
                  <span>{who}</span>
                  <em>{st}</em>
                </li>
              ))}
            </ol>
            <div className={a.phMain}>
              <div className={a.phHead}>
                <b>Order {sc.ref}</b>
                {on(lp, 0.3) && <Pill tone="ok">Paid</Pill>}
                <Pill tone={sc.tracking ? "info" : "warn"}>{sc.tracking ? "Shipped" : "Unfulfilled"}</Pill>
              </div>
              <p className={a.phSub}>{sc.customer}</p>
              {!sc.tracking && (
                <ul className={a.phLines}>
                  {sc.items.map(([name, price], i) => (
                    <li key={name} data-in={on(lp, 0.2 + i * 0.14) || undefined}>
                      <span className={a.phSku}>{`HH-${(i + 3) * 117}`}</span>
                      <span className={a.grow}>{name}</span>
                      <span className={a.num}>{price}</span>
                    </li>
                  ))}
                  <li className={a.phTotal} data-in={on(lp, 0.62) || undefined}>
                    <span className={a.grow}>Total</span>
                    <span className={a.num}>{sc.total}</span>
                  </li>
                </ul>
              )}
              {sc.tracking && (
                <ol className={a.phTrack}>
                  {sc.tracking.map(([when, what], i) => {
                    const last = i === sc.tracking!.length - 1;
                    return (
                      <li key={what} data-in={on(lp, 0.15 + i * 0.12) || last || undefined} data-tone={last ? (on(lp, 0.8) ? "warn" : "muted") : "ok"}>
                        <i />
                        <span className={a.grow}>{last && !on(lp, 0.8) ? "Fetching latest scan…" : what}</span>
                        <span className={a.num}>{last && !on(lp, 0.8) ? "" : when}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
              {sc.toast && (
                <span className={a.toast} data-in={(on(lp, 0.08) && !on(lp, 0.9)) || undefined}>
                  <i />
                  {sc.toast}
                </span>
              )}
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Tillroll: a payments till. Graphite, a printed receipt tape, Archivo expanded + Geist Mono. */
    case "payment":
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.tr}`}>
            <div className={a.trTape}>
              <p className={a.trHead}>Halden Home · card sale</p>
              <b className={a.trAmt}>{sc.amount}</b>
              <p className={a.trRow}>
                <span>Customer</span>
                <span>{sc.customer}</span>
              </p>
              <p className={a.trRow}>
                <span>Method</span>
                <span>{sc.method}</span>
              </p>
              <p className={a.trRow}>
                <span>Ref</span>
                <span>{sc.id}</span>
              </p>
              <span className={a.trStamp} data-in={on(lp, 0.4) || undefined}>
                Captured
              </span>
            </div>
            <div className={a.trSide}>
              <ol className={a.trTicks}>
                {(
                  [
                    ["Authorized", 0.15],
                    ["Captured", 0.4],
                    ["Payout scheduled", 0.65],
                  ] as const
                ).map(([t, x]) => (
                  <li key={t} data-in={on(lp, x) || undefined}>
                    <i />
                    {t}
                  </li>
                ))}
              </ol>
              <div className={a.trRisk}>
                <span>Risk</span>
                <span className={a.trGauge} data-in={on(lp, 0.55) || undefined}>
                  <i />
                </span>
                <b>{on(lp, 0.55) ? "Normal" : "Evaluating…"}</b>
              </div>
              <Pill tone={on(lp, 0.4) ? "ok" : "muted"}>{on(lp, 0.4) ? "Succeeded" : "Pending"}</Pill>
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );

    /* Casting Vote: the model's decision desk. Deep cobalt, Archivo condensed + Plex Mono, evidence against a balance. */
    case "agent": {
      const decided = on(lp, 0.72);
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.cv}`}>
            <p className={a.cvTask}>{sc.task}</p>
            <p className={a.cvInput}>
              <span className={a.caret} data-on={(started(lp) && !on(lp, 0.22)) || undefined}>
                {typed(sc.input, lp, 0.02, 0.2)}
              </span>
            </p>
            <div className={a.cvBody}>
              <ol className={a.cvEv}>
                {sc.reasons.map((r, i) => (
                  <li key={r} data-in={on(lp, 0.26 + i * 0.13) || undefined}>
                    <span className={a.cvN}>E{i + 1}</span>
                    <span className={a.cvT}>{r}</span>
                    <span className={a.cvW} style={{ "--w": [0.86, 0.64, 0.5][i] ?? 0.4 } as CSSProperties} />
                  </li>
                ))}
              </ol>
              <div className={a.cvScale} data-decided={decided || undefined}>
                {sc.options.map((o, i) => (
                  <span key={o} className={a.cvOpt} data-chosen={(decided && i === 0) || undefined} data-dropped={(decided && i === 1) || undefined}>
                    <small>{decided ? (i === 0 ? "Chosen" : "Not taken") : `Option ${i === 0 ? "A" : "B"}`}</small>
                    {o}
                  </span>
                ))}
                <p className={a.cvScore} data-in={decided || undefined}>
                  <span>{sc.score[0]}</span>
                  <b>{sc.score[1]}</b>
                </p>
              </div>
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Daybook: the books. Ruled ledger paper, Newsreader + Inter figures, a journal page. */
    case "ledger":
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.db}`}>
            <div className={a.dbHead}>
              <b>{sc.doc}</b>
              <span>{sc.party}</span>
            </div>
            <div className={a.dbCols} aria-hidden="true">
              <span>Particulars</span>
              <span>Amount</span>
            </div>
            <ul className={a.dbLines}>
              {sc.lines.map(([name, amt], i) => (
                <li key={name} data-in={on(lp, 0.06 + i * 0.06) || undefined}>
                  <span className={a.grow}>{name}</span>
                  <span className={a.num}>{amt}</span>
                </li>
              ))}
              <li className={a.dbTotal} data-in={on(lp, 0.3) || undefined}>
                <span className={a.grow}>Total</span>
                <span className={a.num}>{sc.total}</span>
              </li>
            </ul>
            <div className={a.dbFoot}>
              <span>{sc.terms}</span>
              <span className={a.btn} data-state={on(lp, 0.86) ? "done" : on(lp, 0.25) ? "busy" : undefined}>
                {on(lp, 0.86) ? "Posted" : on(lp, 0.25) ? "Posting…" : "Post entry"}
              </span>
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );

    /* Fairhand (letters out) and Pigeonhole (AP mail in): two different products over email. */
    case "email": {
      if (sc.folder === "Sent") {
        return (
          <>
            <Plate c={c} />
            <div className={`${a.body} ${a.fh}`}>
              <div className={a.fhSheet}>
                <p className={a.fhTo}>
                  <span>To</span> {sc.to}
                  <span className={a.fhFrom}>from {sc.from}</span>
                </p>
                <b className={a.fhSubj}>{sc.subject}</b>
                <div className={a.fhBody}>
                  {sc.body.map((line, i) => (
                    <p key={i}>{typed(line, lp, 0.05 + i * 0.2, 0.22 + i * 0.22)}</p>
                  ))}
                </div>
                <div className={a.fhActs}>
                  {sc.attach && (
                    <span className={a.file} data-in={on(lp, 0.5) || undefined}>
                      <i aria-hidden="true">PDF</i>
                      {sc.attach}
                      <small>generated</small>
                    </span>
                  )}
                  <span className={a.btn} data-state={on(lp, 0.8) ? "done" : undefined}>
                    {on(lp, 0.8) ? "Sent" : "Send letter"}
                  </span>
                </div>
              </div>
              <span className={a.fhPost} data-in={on(lp, 0.8) || undefined} aria-hidden="true">
                <b>Sent</b>
                <small>14:02</small>
              </span>
            </div>
            <Foot c={c} />
            <Dock c={c} />
          </>
        );
      }
      const picked = on(lp, 0.5);
      const holes: [string, string, number][] = [
        ["Attachment", sc.attach ?? "None", 0.2],
        ["Purchase order", sc.subject.match(/PO-\d+/)?.[0] ?? "None", 0.35],
        ["Terms", sc.body.find((b) => b.startsWith("Payment terms"))?.replace("Payment terms: ", "").replace(".", "") ?? "None", 0.5],
      ];
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.pg}`}>
            <div className={a.pgEnv}>
              <p>
                <span>From</span> {sc.from}
              </p>
              <p>
                <span>To</span> {sc.to}
              </p>
              <b>{sc.subject}</b>
              {sc.body.map((line, i) => (
                <p key={i} className={a.pgLine}>
                  {line}
                </p>
              ))}
            </div>
            <ol className={a.pgHoles}>
              {holes.map(([k, v, x]) => (
                <li key={k} data-in={on(lp, x) || undefined}>
                  <span>{k}</span>
                  <b>{v}</b>
                </li>
              ))}
              <li className={a.pgSort} data-in={picked || undefined}>
                <Pill tone={picked ? "info" : "muted"}>{picked ? "Picked up" : "Unsorted"}</Pill>
              </li>
            </ol>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Crier (team bulletins) and Countersign (approvals). Both post to Slack; neither looks like it. */
    case "chat": {
      if (!sc.approver) {
        return (
          <>
            <Plate c={c} />
            <div className={`${a.body} ${a.cr}`}>
              <div className={a.crCard} data-in={on(lp, 0.08) || undefined}>
                <span className={a.crKicker}>Bulletin · to #{sc.channel}</span>
                <p className={a.crText}>{sc.text}</p>
                {sc.fields && (
                  <dl className={a.crFields}>
                    {sc.fields.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              <ol className={a.crRoute}>
                <li data-in={on(lp, 0.08) || undefined}>Composed</li>
                <li data-in={on(lp, 0.4) || undefined}>Delivered · #{sc.channel}</li>
                <li data-in={on(lp, 0.6) || undefined}>{on(lp, 0.6) ? "Posted · 2 people reacted" : "Awaiting reads"}</li>
              </ol>
            </div>
            <Foot c={c} />
            <Dock c={c} />
          </>
        );
      }
      const wait = !on(lp, 0.78);
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.cs}`}>
            <div className={a.csSlip} data-in={on(lp, 0.08) || undefined}>
              <p className={a.csKicker}>Request · #{sc.channel}</p>
              <p className={a.csText}>{sc.text}</p>
              {sc.quote && <p className={a.csQuote}>“{sc.quote}”</p>}
              {sc.fields && (
                <dl className={a.csFields}>
                  {sc.fields.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className={a.csSign}>
                <svg viewBox="0 0 120 28" className={a.csInk} data-in={!wait || undefined} aria-hidden="true">
                  <path d="M3 20c9-14 14-15 12-4-2 9 6-10 13-9 5 1-2 12 4 11 6-1 8-9 14-9 4 0 1 8 6 8s10-12 17-12c5 0 0 9 6 9 7 0 14-7 22-7 6 0 11 2 20 1" />
                </svg>
                <span>{sc.approver}</span>
              </div>
            </div>
            <div className={a.csActs}>
              {wait ? (
                <>
                  <span className={a.btn} data-state={on(lp, 0.66) ? "press" : undefined}>
                    Approve
                  </span>
                  <span className={a.btn} data-ghost="">
                    Edit
                  </span>
                  <span className={a.waiting}>Waiting on {sc.approver}</span>
                </>
              ) : (
                <span className={a.approved}>Approved by {sc.approver}</span>
              )}
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Front Door: lead intake. Forest ground, Instrument Serif questions, Geist Mono numbering, one question at a time. */
    case "form": {
      const done = sc.answers.filter((_, i) => on(lp, 0.1 + i * 0.14)).length;
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.fd}`}>
            <div className={a.fdTop}>
              <b>{sc.title}</b>
              {on(lp, 0.7) ? <Pill tone="ok">Submitted</Pill> : <span className={a.fdCount}>{`${done} / ${sc.answers.length}`}</span>}
            </div>
            <span className={a.fdBar} style={{ "--p": done / sc.answers.length } as CSSProperties} />
            <ol className={a.fdQs}>
              {sc.answers.map(([q, ans], i) => (
                <li key={q} data-in={on(lp, 0.1 + i * 0.14) || undefined} data-cur={(done === i || (done === sc.answers.length && i === done - 1)) || undefined}>
                  <span className={a.fdN}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={a.fdQ}>{q}</span>
                  <b className={a.fdA}>{ans}</b>
                </li>
              ))}
            </ol>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Accountbook: relationships. Slate, Inter + Archivo condensed, record with tabs and a property sheet. */
    case "crm": {
      const merged = on(lp, 0.72);
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.ab}`}>
            <div className={a.abRec}>
              <span className={a.abAv} aria-hidden="true" data-dupe={(sc.dupe && on(lp, 0.2) && !merged) || undefined}>
                {sc.name
                  .split(" ")
                  .filter((w) => /[A-Za-z]/.test(w))
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")}
              </span>
              <div>
                <b>{sc.name}</b>
                <p>{sc.sub}</p>
              </div>
              <span className={a.abKind}>{sc.kind}</span>
            </div>
            <div className={a.abTabs} aria-hidden="true">
              <span data-on="">Overview</span>
              <span>Activity</span>
              <span>{sc.kind === "Deal" ? "Files" : "Deals"}</span>
            </div>
            {sc.dupe && (
              <p className={a.abBanner} data-tone={merged ? "ok" : "warn"} data-in={on(lp, 0.2) || undefined}>
                {merged ? "Merged into contact 88213 · 1 duplicate removed" : sc.dupe}
              </p>
            )}
            {sc.stages && (
              <ol className={a.abStages}>
                {sc.stages.map((st, i) => (
                  <li key={st} data-on={(i === 0 && on(lp, 0.55)) || undefined}>
                    {st}
                  </li>
                ))}
              </ol>
            )}
            <dl className={a.abProps}>
              {sc.props.map(([k, v], i) => (
                <div key={k} data-in={on(lp, 0.12 + i * 0.1) || undefined}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {sc.attach && (
              <span className={a.file} data-in={on(lp, 0.4) || undefined}>
                <i aria-hidden="true">PDF</i>
                {sc.attach}
                <small>generated</small>
              </span>
            )}
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Slotwise: booking. White with a cobalt grid, Archivo + Newsreader numerals, week strip beside a day track. */
    case "calendar": {
      const moved = on(lp, 0.55);
      const [dow, dnum] = sc.day.split(" ");
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.sw}`}>
            <ol className={a.swWeek} aria-hidden="true">
              {[["Mon", "11"], ["Tue", "12"], ["Wed", "13"], [dow, dnum], ["Fri", "15"]].map(([d, n]) => (
                <li key={d} data-on={d === dow || undefined}>
                  <small>{d}</small>
                  <b>{n}</b>
                </li>
              ))}
            </ol>
            <div className={a.swDay}>
              {["9:00", "9:30", "10:00", "10:30", "11:00", "11:30"].map((h) => (
                <span key={h} className={a.swHour}>
                  {h}
                </span>
              ))}
              <span className={a.swBusy}>{sc.busy}</span>
              <span
                className={a.swEvent}
                data-in={on(lp, 0.12) || undefined}
                data-state={moved ? (on(lp, 0.8) ? "set" : "moving") : on(lp, 0.28) ? "conflict" : "draft"}
                style={{ "--row": moved ? 3 : 2 } as CSSProperties}
              >
                <b>{sc.title}</b>
                <small>{moved ? `${sc.slot} – 11:00 · ${sc.who}` : on(lp, 0.28) ? "10:00 conflicts with Pipeline review" : "Finding a slot…"}</small>
              </span>
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Casework: a case desk. Linen, Schibsted + Inter, conversation beside a facts column. */
    case "ticket": {
      const solved = !!sc.solved && on(lp, 0.6);
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.cw}`}>
            <div className={a.cwThread}>
              <div className={a.cwHead}>
                <span className={a.cwId}>{sc.id}</span>
                <b>{sc.subject}</b>
              </div>
              <div className={a.cwMsg} data-in={on(lp, sc.reply ? 0 : 0.15) || undefined}>
                <b>{sc.requester}</b>
                <p>{sc.message}</p>
              </div>
              {sc.reply && (
                <div className={a.cwMsg} data-us="" data-in="">
                  <b>Public reply · approved</b>
                  <p>{sc.reply}</p>
                </div>
              )}
            </div>
            <dl className={a.cwFacts}>
              <div>
                <dt>Status</dt>
                <dd>
                  <Pill tone={solved ? "ok" : "warn"}>{solved ? "Solved" : "Open"}</Pill>
                </dd>
              </div>
              <div>
                <dt>Requester</dt>
                <dd>{sc.requester}</dd>
              </div>
              <div>
                <dt>Channel</dt>
                <dd>Email</dd>
              </div>
              <div className={a.cwTags} data-in={(sc.reply ? true : on(lp, 0.75)) || undefined}>
                <dt>Intent</dt>
                <dd>late_delivery · medium</dd>
              </div>
            </dl>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Canon: the policy library. Dark ink-brown reading page, Newsreader + Plex Mono, citations in the margin. */
    case "doc":
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.cn}`}>
            <p className={a.cnPath}>{sc.path}</p>
            <b className={a.cnTitle}>{sc.title}</b>
            <ol className={a.cnBlocks}>
              {sc.blocks.map((b, i) => {
                const k = sc.hl.indexOf(i);
                const hl = k >= 0 && on(lp, 0.35 + k * 0.2);
                return (
                  <li key={i} data-hl={hl || undefined}>
                    <span className={a.cnSec}>§{i + 1}</span>
                    <span>{b}</span>
                    <span className={a.cnCite}>{hl ? `cite ${k + 1}` : ""}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );

    /* Matchline (PO against invoice) and Register (the AP register): two different products over tables. */
    case "table": {
      if (sc.app !== "sheets") {
        return (
          <>
            <Plate c={c} />
            <div className={`${a.body} ${a.ml}`}>
              <div className={a.mlCols} aria-hidden="true">
                <span>{sc.cols[0]}</span>
                <span>{sc.cols[1]}</span>
                <span />
                <span>{sc.cols[2]}</span>
              </div>
              <ol className={a.mlRows}>
                {sc.rows.map((r, ri) => {
                  const shown = on(lp, 0.08 + ri * 0.08);
                  const ok = r[3] === "Yes" && on(lp, 0.3 + ri * 0.08);
                  const bad = !!sc.bad && sc.bad[0] === ri && on(lp, 0.6);
                  return (
                    <li key={ri} data-in={shown || undefined} data-hl={(ri === sc.hl && on(lp, 0.5)) || undefined} data-ok={ok || undefined} data-bad={bad || undefined}>
                      <span className={a.mlName}>{r[0]}</span>
                      <span className={a.num}>{r[1]}</span>
                      <span className={a.mlTie}>
                        <i />
                        <b>{bad ? r[3] : ok ? "=" : ""}</b>
                      </span>
                      <span className={a.num}>{r[2]}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
            <Foot c={c} />
            <Dock c={c} />
          </>
        );
      }
      const base = 212;
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.rg}`}>
            <div className={a.rgGrid} style={{ "--cols": sc.cols.length } as CSSProperties}>
              <span className={a.rgN} />
              {sc.cols.map((col) => (
                <span key={col} className={a.rgTh}>
                  {col}
                </span>
              ))}
              {sc.rows.map((r, ri) => {
                const shown = sc.append && ri === sc.rows.length - 1 ? on(lp, 0.45) : on(lp, 0.08 + ri * 0.08);
                const hl = ri === sc.hl && on(lp, sc.append ? 0.45 : 0.5);
                return [
                  <span key={`n${ri}`} className={a.rgN} data-in={shown || undefined}>
                    {base + ri}
                  </span>,
                  ...r.map((cell, ci) => (
                    <span key={`${ri}-${ci}`} className={a.rgTd} data-in={shown || undefined} data-hl={hl || undefined}>
                      {cell}
                    </span>
                  )),
                ];
              })}
            </div>
            <p className={a.rgSum}>
              <span>Rows {base}–{base + sc.rows.length - 1}</span>
              <span>Period · October</span>
            </p>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Seismo: error monitor. Charcoal with heat, Plex Mono + Inter, a seismograph with a threshold. */
    case "chart": {
      const max = Math.max(...sc.series);
      const alert = on(lp, 0.45);
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.se}`}>
            <p className={a.seIssue}>{sc.issue}</p>
            <p className={a.seWhere}>{sc.where}</p>
            <div className={a.seChart}>
              <span className={a.seLine} aria-hidden="true">
                <small>alert threshold</small>
              </span>
              {sc.series.map((v, i) => (
                <i key={i} data-hot={v > 20 || undefined} style={{ "--h": on(lp, (i / sc.series.length) * 0.7) ? v / max : 0.02 } as CSSProperties} />
              ))}
            </div>
            <div className={a.seFoot}>
              <span>Events, last 15 min</span>
              {alert ? (
                <b className={a.seCount}>
                  412 <small>events · 5 min · alert</small>
                </b>
              ) : (
                <span>Watching</span>
              )}
            </div>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }

    /* Shiplog: deploy history. Warm grey, Geist Mono + Archivo, a vertical deploy graph. */
    case "commits":
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.sl}`}>
            <p className={a.slRepo}>
              <b>{sc.repo}</b> <span>main · deploys since 14:00</span>
            </p>
            <ol className={a.slGraph}>
              {sc.items.map(([sha, msg, team], i) => {
                const sus = i === sc.suspect && on(lp, 0.6);
                return (
                  <li key={sha} data-in={on(lp, 0.1 + i * 0.12) || undefined} data-suspect={sus || undefined}>
                    <i className={a.slNode} />
                    <span className={a.slSha}>{sha}</span>
                    <span className={a.slMsg}>{msg}</span>
                    {sus ? <Pill tone="warn">Suspect</Pill> : <span className={a.slTeam}>{team}</span>}
                  </li>
                );
              })}
            </ol>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );

    /* Triage: engineering issues. Deep teal, Schibsted + Archivo condensed, body beside a property column. */
    case "issue":
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.tg}`}>
            <div className={a.tgMain}>
              <span className={a.tgKey}>{sc.key}</span>
              <b className={a.tgTitle}>{typed(sc.title, lp, 0.04, 0.3)}</b>
              <ul className={a.tgBody}>
                {sc.body.map((b, i) => (
                  <li key={i} data-in={on(lp, 0.35 + i * 0.12) || undefined}>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <dl className={a.tgProps}>
              <div>
                <dt>Priority</dt>
                <dd>
                  <Pill tone={on(lp, 0.5) ? "bad" : "muted"}>{on(lp, 0.5) ? "Urgent" : "No priority"}</Pill>
                </dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>{sc.team}</dd>
              </div>
              <div className={a.tgLabels} data-in={on(lp, 0.7) || undefined}>
                <dt>Labels</dt>
                <dd>{sc.labels.join(" · ")}</dd>
              </div>
            </dl>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );

    /* Ladder: on-call escalation. Black and signal orange, Archivo expanded + Schibsted, an escalation ladder. */
    case "pager": {
      const acked = on(lp, 0.85);
      const level = on(lp, 0.55) ? 2 : 1;
      return (
        <>
          <Plate c={c} />
          <div className={`${a.body} ${a.ld}`}>
            <div className={a.ldHead}>
              <b>{sc.title}</b>
              <Pill tone={acked ? "ok" : "bad"}>{acked ? "Acknowledged" : "Triggered"}</Pill>
            </div>
            <p className={a.ldSub}>Service · {sc.service} · high urgency</p>
            <div className={a.ldRungs} aria-hidden="true">
              <span data-on={level === 1 || undefined} data-past={level > 1 || undefined}>
                <small>Level 1</small>Primary
              </span>
              <span data-on={level === 2 || undefined} data-ack={acked || undefined}>
                <small>Level 2</small>Secondary
              </span>
              <span>
                <small>Level 3</small>Eng. manager
              </span>
            </div>
            <ol className={a.ldSteps}>
              {sc.steps.map(([when, what, tone], i) => (
                <li key={i} data-in={on(lp, [0.1, 0.42, 0.55, 0.85][i] ?? 0.9) || undefined} data-tone={tone}>
                  <span className={a.num}>{when}</span>
                  <i />
                  <span className={a.grow}>{what}</span>
                </li>
              ))}
            </ol>
          </div>
          <Foot c={c} />
          <Dock c={c} />
        </>
      );
    }
  }
}

type WinProps = {
  step: Step;
  lp: number;
  state: WinState;
  echo?: string;
  /** The product the hand-off comes from (undefined for the trigger). */
  from?: string;
  /** Arrival of the hand-off: 0 none, between 0 and 1 incoming, 1 docked. The continuous value is the slot's `--ar`. */
  ar?: number;
  /** This product is handing off to the next one right now. */
  out?: boolean;
};

/** Re-render only when a discrete prop changes or lp crosses a threshold this window consulted. */
function same(p: WinProps, n: WinProps) {
  return p.step === n.step && p.state === n.state && p.echo === n.echo && p.from === n.from && p.ar === n.ar && p.out === n.out && !changed(MARKS.get(n.step), p.lp, n.lp);
}

/** One application window. Memoised on its discrete state: the camera moves every frame, the window only when its own content does. */
export const AppWindow = memo(function AppWindow({
  step,
  lp,
  state,
  echo,
  from,
  ar = 0,
  out,
}: WinProps) {
  const sc = step.screen;
  const pid = productOf(sc);
  const err = step.error;
  const status =
    state === "idle" ? (ar > 0 ? "Incoming" : "Waiting") : state === "done" ? "Done" : state === "error" ? "Retrying" : state === "person" ? "Awaiting a person" : step.kind === "ai" ? "Deciding" : "Working";
  const marks: Marks = { t: [], r: [] };
  const k = tracker(marks);
  const { on, started, ranged } = k;
  const isOn = started(lp);
  const landing = isOn && !on(lp, 0.25);
  const errOn = !!err && on(lp, 0.26) && !on(lp, 0.58);
  const fixed = !!err && on(lp, 0.58);
  if (err) ranged(0.26, 0.58);
  const c: Ctx = { sc, step, pid, lp, state, status, echo, from, ar, landed: isOn || ar >= 1, fixed, k };
  const body = product(c);
  MARKS.set(step, marks);
  return (
    <div
      className={a.win}
      data-p={pid}
      data-state={state}
      data-kind={step.kind}
      data-ar={isOn ? (landing ? "landing" : undefined) : ar >= 1 ? "landing" : ar > 0 ? "incoming" : undefined}
      data-out={out || undefined}
    >
      <i className={a.inlet} aria-hidden="true" />
      <i className={a.outlet} aria-hidden="true" />
      {body}
      {err && (
        <div className={a.err} data-on={errOn || undefined}>
          <i data-tone="bad" />
          <b>{err.what}</b>
          <span className={a.errBar} style={{ "--p": Math.min(1, Math.max(0, (lp - 0.26) / 0.32)) } as CSSProperties} />
        </div>
      )}
    </div>
  );
}, same);
