"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { useSimulation, portion, type Sim, type Step } from "@/components/demo/sim";
import s from "./professional.module.css";

/*
 * Professional services: quiet authority. Ink and paper with one oxblood
 * accent, editorial serif type, fine rules. The hero is an enquiry becoming
 * a matter; the system chapter is a practice's matter desk, from enquiry to
 * the partner's dashboard. Every name, number and firm here is fictional.
 */

/* ---- Hero ----------------------------------------------------------------- */

type Layer = "intake" | "checks" | "workspace";
const LAYERS: { id: Layer; n: string; label: string; note: string }[] = [
  { id: "intake", n: "I", label: "Intake", note: "Five questions score fit before anyone spends an hour on a call." },
  { id: "checks", n: "II", label: "Checks", note: "Every party searched against the conflict register; the scope confirmed against what the practice offers." },
  { id: "workspace", n: "III", label: "Workspace", note: "A private space for each client: documents, approvals, invoices and messages — their own and nothing else." },
];

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const [focus, setFocus] = useState<Layer | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const active = LAYERS.find((l) => l.id === focus);
  return (
    <div ref={ref} className={`${s.vars} ${s.hero}`} data-run={run ? "" : undefined} data-focus={focus ?? undefined} role="group" aria-label="An enquiry becoming a matter — illustration with example data">
      <div className={s.hCard} data-layer="intake" aria-hidden="true">
        <div className={s.hCardHead}>
          <span>Enquiry · No. 0417</span>
          <span>09:14</span>
        </div>
        <p className={s.hCardTitle}>Minority stake sale — valuation and process</p>
        <dl className={s.hFields}>
          <div>
            <dt>From</dt>
            <dd>Mara Ellison, Finch Row Bakeries</dd>
          </div>
          <div>
            <dt>Fit</dt>
            <dd>
              88 / 100 <i className={s.hFit} />
            </dd>
          </div>
          <div className={s.hOptional}>
            <dt>Route</dt>
            <dd>Partner · Imogen Hart</dd>
          </div>
        </dl>
      </div>

      <div className={s.hStamp} data-layer="checks" aria-hidden="true">
        <Seal top="CONFLICT CHECK" bottom="SCOPE CONFIRMED" mid="CLEARED" sub="11 · XII · 26" id="pw-hero-seal" />
      </div>

      <svg className={s.hLink} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M10 0 V10 H90 V20" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={s.hLinkLabel} aria-hidden="true">
        Matter 2026-031 opened
      </span>

      <div className={s.hSpace} data-layer="workspace" aria-hidden="true">
        <div className={s.hSpaceHead}>
          <span className={s.hLock}>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <rect x="2.5" y="5.5" width="7" height="5" rx="1" />
              <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
            </svg>
            Private workspace
          </span>
          <b>Finch Row Bakeries</b>
        </div>
        <ul className={s.hRows}>
          {[
            ["Documents", "3 files"],
            ["Approvals", "Letter · awaiting you"],
            ["Invoices", "INV-0912 · draft"],
            ["Messages", "2 from Imogen Hart"],
          ].map(([k, v], i) => (
            <li key={k} style={{ "--i": i } as CSSProperties} data-hot={k === "Approvals" ? "" : undefined}>
              <span>{k}</span>
              <span>{v}</span>
            </li>
          ))}
        </ul>
        <p className={s.hSpaceFoot}>Visible to Mara Ellison · this client only</p>
      </div>

      <div className={s.hBar}>
        <div className={s.hBtns}>
          {LAYERS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={focus === l.id}
              onMouseEnter={() => setFocus(l.id)}
              onMouseLeave={() => setFocus(null)}
              onFocus={() => setFocus(l.id)}
              onBlur={() => setFocus(null)}
              onClick={() => setFocus((f) => (f === l.id ? null : l.id))}
            >
              <i>{l.n}</i>
              {l.label}
            </button>
          ))}
        </div>
        <p className={s.hNote} aria-live="polite">
          {active ? active.note : "An example enquiry becoming a matter — fictional practice, example data."}
        </p>
      </div>
    </div>
  );
}

/** A circular ink seal: the conflict and scope stamp. */
function Seal({ top, bottom, mid, sub, id, flag }: { top: string; bottom: string; mid: string; sub: string; id: string; flag?: boolean }) {
  return (
    <svg className={s.seal} data-flag={flag ? "" : undefined} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id={`${id}-t`} d="M18 60 A42 42 0 0 1 102 60" />
        <path id={`${id}-b`} d="M14 60 A46 46 0 0 0 106 60" />
        <filter id={`${id}-f`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.9" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${id}-f)`}>
        <circle cx="60" cy="60" r="56" className={s.sealRing} strokeWidth="2.4" />
        <circle cx="60" cy="60" r="34" className={s.sealRing} strokeWidth="1.2" />
        <text className={s.sealArc}>
          <textPath href={`#${id}-t`} startOffset="50%" textAnchor="middle">
            {top}
          </textPath>
        </text>
        <text className={s.sealArc}>
          <textPath href={`#${id}-b`} startOffset="50%" textAnchor="middle">
            {bottom}
          </textPath>
        </text>
        <text x="60" y="61" textAnchor="middle" className={s.sealMid}>
          {mid}
        </text>
        <text x="60" y="74" textAnchor="middle" className={s.sealSub}>
          {sub}
        </text>
      </g>
    </svg>
  );
}

/* ---- Experience: the matter desk ------------------------------------------ */

type Sc = "finch" | "calder" | "ostrander";
type Hours = [number, number, number, number];
type Scenario = {
  id: Sc;
  label: string;
  no: string;
  time: string;
  contact: string;
  role: string;
  company: string;
  email: string;
  revenue: string;
  sector: string;
  need: string;
  timing: string;
  budget: string;
  answers: { q: string; a: string; pts: number; max: number }[];
  parties: { name: string; kind: string; result: string; hit?: boolean }[];
  scope: { item: string; ok: boolean; note: string }[] | null;
  phases: { name: string; hours: Hours }[];
  next30: Hours;
  onSignature: { label: string; share: number };
  conflict: boolean;
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const usd = (n: number) => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const pct = (a: number, b: number) => `${((a / b) * 100).toFixed(1)}%`;
const routeFor = (score: number) => (score >= 75 ? { who: "Imogen Hart", why: "Partner call within one working day" } : score >= 60 ? { who: "Daniel Okafor", why: "Director review before any call" } : { who: "No one", why: "A courteous decline with resources" });

function stepsFor(sc: Scenario): Step[] {
  const c = sc.conflict;
  return [
    { id: "enquiry", label: "Enquiry submitted", ms: 3000 },
    { id: "qualify", label: "Qualification questions", ms: 3600 },
    { id: "score", label: "Fit score and routing", ms: 3000 },
    { id: "conflict", label: "Conflict check", ms: 3400 },
    { id: "scope", label: c ? "Scope check (not run)" : "Scope check", ms: 3000 },
    { id: "draft", label: c ? "Decline letter drafted" : "Engagement letter drafted", ms: 3800 },
    { id: "partner", label: c ? "Partner approves the decline" : "Partner approves and sends", ms: 3000 },
    { id: "workspace", label: c ? "No workspace opened" : "Private client workspace", ms: 3600 },
    { id: "client", label: c ? "Nothing for a client to approve" : "Client approval", ms: 5200 },
    { id: "dashboard", label: "Practice dashboard", ms: 4200 },
  ];
}

type Tab = "documents" | "approvals" | "invoices" | "messages";

export function Experience() {
  const [scId, setScId] = useState<Sc>("finch");
  const sc = SCENARIOS[scId];
  const steps = useMemo(() => stepsFor(sc), [sc]);
  const sim = useSimulation(steps);
  const [approved, setApproved] = useState(false);
  const [view, setView] = useState<"client" | "partner">("client");
  const [tab, setTab] = useState<Tab>("documents");
  const i = sim.index;

  // The workspace opens on its documents; the approval folio opens on approvals.
  useEffect(() => {
    if (i === 7) setTab("documents");
    if (i === 8) setTab("approvals");
    if (i === 7 || i === 8) setView(sc.conflict ? "partner" : "client");
  }, [i, sc.conflict]);

  const m = useMemo(() => model(sc, i, approved), [sc, i, approved]);

  // On a phone the folio index is a horizontal strip: keep the current folio in view.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    const now = el?.querySelector<HTMLElement>('[data-state="now"]');
    if (!el || !now || el.scrollWidth <= el.clientWidth + 1) return;
    el.scrollLeft = Math.max(0, now.offsetLeft - (el.clientWidth - now.offsetWidth) / 2);
  }, [i]);

  const choose = (id: Sc) => {
    setScId(id);
    setApproved(false);
    sim.go(0);
  };
  const replay = () => {
    setApproved(false);
    sim.replay();
  };
  const submit = () => {
    sim.go(1);
    sim.play();
  };

  const p = sim.progress;
  const reveal = (n: number, at: number) => (i > at ? n : i === at ? portion(n, Math.min(1, p * 1.3)) : 0);

  return (
    <section ref={sim.ref} className={`${s.vars} ${s.desk}`} aria-label="Matter desk simulation: an enquiry to a private client workspace, with example data" data-demo="">
      <header className={s.letterhead}>
        <div className={s.firm}>
          <b>Ashgrove Lyle Advisory</b>
          <span>Matter desk · a fictional practice</span>
        </div>
        <Radios label="Choose an enquiry to submit" value={scId} onChange={choose} options={(Object.keys(SCENARIOS) as Sc[]).map((k) => ({ id: k, label: SCENARIOS[k].label }))} />
      </header>

      <div className={s.deskBody}>
        <nav className={s.docket} aria-label="Folios">
          <div ref={strip} className={s.docketScroll} tabIndex={0} role="region" aria-label="Folio index (scrollable)">
            <ol>
              {steps.map((st, n) => (
                <li key={st.id} data-state={n < i ? "done" : n === i ? "now" : "next"}>
                  <button type="button" onClick={() => sim.go(n)} aria-current={n === i ? "step" : undefined}>
                    <i>{ROMAN[n]}</i>
                    <span>{st.label}</span>
                    {n === i && sim.playing && <em style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className={s.sheet} aria-label={`Folio ${ROMAN[i]}: ${sim.step.label}`}>
          <div className={s.sheetHead}>
            <span>Folio {ROMAN[i]}</span>
            <h3>{sim.step.label}</h3>
            <span>
              {sc.no} · {sc.company}
            </span>
          </div>
          <div key={`${scId}-${i}`} className={s.sheetBody} tabIndex={0} role="region" aria-label={`${sim.step.label} (scrollable)`}>
            {i === 0 && <FolioEnquiry sc={sc} shown={reveal(8, 0)} onSubmit={submit} />}
            {i === 1 && <FolioQualify sc={sc} shown={reveal(5, 1)} />}
            {i === 2 && <FolioScore sc={sc} score={m.score} />}
            {i === 3 && <FolioConflict sc={sc} shown={reveal(sc.parties.length + 1, 3)} />}
            {i === 4 && <FolioScope sc={sc} shown={reveal((sc.scope?.length ?? 0) + 1, 4)} />}
            {(i === 5 || i === 6) && <FolioLetter sc={sc} m={m} shown={i === 5 ? reveal(6, 5) : 6} signed={i === 6} />}
            {(i === 7 || i === 8) && (
              <FolioWorkspace sc={sc} m={m} view={view} setView={setView} tab={tab} setTab={setTab} approved={approved} setApproved={setApproved} asking={i === 8} />
            )}
            {i === 9 && <FolioDashboard sc={sc} m={m} goApprove={() => sim.go(8)} />}
          </div>
        </article>

        <aside className={s.record} aria-label="Matter record and practice figures">
          <h3>Matter record</h3>
          <dl className={s.recList}>
            {m.record.map(([k, v, on, tone]) => (
              <div key={k} data-on={on ? "" : undefined} data-tone={on ? tone : undefined}>
                <dt>{k}</dt>
                <dd>{on ? v : "pending"}</dd>
              </div>
            ))}
          </dl>
          <h3>Practice · this simulation</h3>
          <dl className={s.recFigs}>
            <div>
              <dt>Utilisation, next 30 days</dt>
              <dd>
                {pct(m.booked, m.cap)}
                {m.engaged && <small>+{(((m.booked - BASE_BOOKED) / m.cap) * 100).toFixed(1)} pts</small>}
              </dd>
            </div>
            <div>
              <dt>Open pipeline</dt>
              <dd>{usd(m.pipe.qualified.v + m.pipe.proposed.v)}</dd>
            </div>
            <div>
              <dt>Engaged, quarter to date</dt>
              <dd>
                {usd(m.pipe.engaged.v)}
                {m.engaged && <small>+{usd(m.fee)}</small>}
              </dd>
            </div>
            <div>
              <dt>Realisation, quarter to date</dt>
              <dd>{pct(REAL.billed, REAL.std)}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <footer className={s.deskFoot}>
        <span>Simulation · example data · fictional firm, people and clients</span>
        <Controls sim={sim} onReplay={replay} />
      </footer>
    </section>
  );
}

/* ---- The model: every figure on the desk comes from here ------------------- */

const BASE_BOOKED = 457;
type Bucket = { n: number; v: number };

function model(sc: Scenario, i: number, approved: boolean) {
  const score = sc.answers.reduce((a, x) => a + x.pts, 0);
  const route = routeFor(score);
  const lines = sc.phases.map((ph) => {
    const parts = ph.hours.map((h, k) => h * TEAM[k].rate);
    return { ...ph, parts, total: parts.reduce((a, b) => a + b, 0), hrs: ph.hours.reduce((a, b) => a + b, 0) };
  });
  const fee = lines.reduce((a, l) => a + l.total, 0);
  const invoice = Math.round(fee * sc.onSignature.share);
  const engaged = approved && i >= 7 && !sc.conflict;
  const stage = i < 2 ? "enquiry" : sc.conflict && i >= 3 ? "declined" : i < 6 ? "qualified" : engaged ? "engaged" : "proposed";
  const pipe: Record<"qualified" | "proposed" | "engaged", Bucket> = {
    qualified: { ...PIPE.qualified },
    proposed: { ...PIPE.proposed },
    engaged: { ...PIPE.engaged },
  };
  if (stage === "qualified" || stage === "proposed" || stage === "engaged") pipe[stage] = { n: pipe[stage].n + 1, v: pipe[stage].v + fee };
  const declined = PIPE.declined + (stage === "declined" ? 1 : 0);
  const people = TEAM.map((t, k) => ({ ...t, add: engaged ? sc.next30[k] : 0 }));
  const booked = people.reduce((a, t) => a + t.booked + t.add, 0);
  const cap = TEAM.reduce((a, t) => a + t.cap, 0);
  const letter = sc.conflict ? (i >= 6 ? "Decline approved · sent" : "Decline drafted") : engaged ? "Approved by the client" : i >= 6 ? "Partner approved · sent" : "Draft for partner";
  const scopeText = sc.conflict ? "Not run — conflict" : sc.scope!.every((x) => x.ok) ? "Confirmed" : `Confirmed · ${sc.scope!.filter((x) => !x.ok).length} exclusion`;
  type Row = [string, string, boolean, ("ok" | "flag" | undefined)?];
  const record: Row[] = [
    ["Enquiry", `${sc.no} · ${sc.time}`, true],
    ["Client", sc.company, true],
    ["Fit", `${score} / 100`, i >= 2],
    ["Routed to", route.who, i >= 2],
    ["Conflicts", sc.conflict ? "Conflict — cannot act" : "Clear", i >= 3, sc.conflict ? "flag" : "ok"],
    ["Scope", scopeText, i >= 4],
    ["Letter", letter, i >= 5, engaged ? "ok" : undefined],
    ["Matter", sc.conflict ? "Not opened" : `2026-031 · ${engaged ? "Engaged" : "Proposed"}`, i >= 6],
    ["Workspace", sc.conflict ? "None" : "Private · 1 client user", i >= 7],
  ];
  return { score, route, lines, fee, invoice, engaged, stage, pipe, declined, people, booked, cap, record };
}
type Model = ReturnType<typeof model>;

/* ---- Folios ----------------------------------------------------------------- */

function FolioEnquiry({ sc, shown, onSubmit }: { sc: Scenario; shown: number; onSubmit: () => void }) {
  const fields: [string, string][] = [
    ["Name", `${sc.contact}, ${sc.role}`],
    ["Organisation", sc.company],
    ["Email", sc.email],
    ["Annual revenue", sc.revenue],
    ["Sector", sc.sector],
    ["Timing", sc.timing],
    ["Budget", sc.budget],
  ];
  return (
    <div className={s.form}>
      <p className={s.kicker}>Website enquiry form · received {sc.time} · intake@example.com</p>
      <dl className={s.formGrid}>
        {fields.map(([k, v], n) => (
          <div key={k} data-hidden={n >= shown ? "" : undefined}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <blockquote className={s.need} data-hidden={shown < 8 ? "" : undefined}>
        <span>What do you need?</span>
        {sc.need}
      </blockquote>
      <button type="button" className={s.primary} onClick={onSubmit}>
        Submit this enquiry
      </button>
    </div>
  );
}

function FolioQualify({ sc, shown }: { sc: Scenario; shown: number }) {
  const sum = sc.answers.slice(0, shown).reduce((a, x) => a + x.pts, 0);
  return (
    <div>
      <p className={s.kicker}>Five weighted questions · answered from the form, two confirmed by a follow-up email</p>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col">Answer</th>
            <th scope="col" className={s.num}>
              Points
            </th>
          </tr>
        </thead>
        <tbody>
          {sc.answers.map((a, n) => (
            <tr key={a.q} data-hidden={n >= shown ? "" : undefined}>
              <td>{a.q}</td>
              <td>{a.a}</td>
              <td className={s.num}>
                {a.pts} <small>/ {a.max}</small>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Running total</td>
            <td className={s.num}>
              {sum} <small>/ 100</small>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function FolioScore({ sc, score }: { sc: Scenario; score: number }) {
  const route = routeFor(score);
  const bands = [
    { from: 75, label: "75 and above", text: "Partner call within one working day · Imogen Hart" },
    { from: 60, label: "60 to 74", text: "Director review before any call · Daniel Okafor" },
    { from: 0, label: "Below 60", text: "A courteous decline with useful resources" },
  ];
  const band = bands.find((b) => score >= b.from)!;
  return (
    <div className={s.score}>
      <div className={s.scoreFig}>
        <b>{score}</b>
        <span>/ 100 fit</span>
      </div>
      <div className={s.scale} role="img" aria-label={`Fit score ${score} of 100; routing thresholds at 60 and 75`}>
        <i style={{ left: "60%" }} data-tick="60" />
        <i style={{ left: "75%" }} data-tick="75" />
        <em style={{ left: `${score}%` }} />
      </div>
      <ol className={s.bands}>
        {bands.map((b) => (
          <li key={b.label} data-on={b === band ? "" : undefined}>
            <span>{b.label}</span>
            <span>{b.text}</span>
          </li>
        ))}
      </ol>
      <p className={s.verdict}>
        Routed to <b>{route.who}</b> — {route.why.toLowerCase()}. {sc.conflict ? "Checks run before anyone calls." : "Checks run while the call is booked."}
      </p>
    </div>
  );
}

function FolioConflict({ sc, shown }: { sc: Scenario; shown: number }) {
  return (
    <div className={s.checks}>
      <p className={s.kicker}>Every named party searched against 46 clients and 212 related parties (example register)</p>
      <ul className={s.parties}>
        {sc.parties.map((x, n) => (
          <li key={x.name} data-hidden={n >= shown ? "" : undefined} data-hit={x.hit ? "" : undefined}>
            <span>
              <b>{x.name}</b>
              <small>{x.kind}</small>
            </span>
            <span>{x.result}</span>
          </li>
        ))}
      </ul>
      <div className={s.checkSeal} data-hidden={shown <= sc.parties.length ? "" : undefined}>
        <Seal id="pw-desk-seal" top="CONFLICT CHECK" bottom={sc.conflict ? "REFER TO PARTNER" : "NO PARTY MATCH"} mid={sc.conflict ? "CONFLICT" : "CLEAR"} sub="11 · XII · 26" flag={sc.conflict} />
        <p>{sc.conflict ? "A named party is a current client. The practice cannot act; no detail of the other matter is shared with the enquirer." : "No party matches the register. The result and the search terms are kept on the matter record."}</p>
      </div>
    </div>
  );
}

function FolioScope({ sc, shown }: { sc: Scenario; shown: number }) {
  if (!sc.scope)
    return (
      <div className={s.empty}>
        <b>Not run.</b>
        <p>The conflict check stopped this intake at folio IV. Scope is only checked for work the practice is free to take on.</p>
      </div>
    );
  return (
    <div>
      <p className={s.kicker}>The work requested, set against the services the practice offers</p>
      <ul className={s.scopeList}>
        {sc.scope.map((x, n) => (
          <li key={x.item} data-hidden={n >= shown ? "" : undefined} data-ok={x.ok ? "" : undefined}>
            <span aria-hidden="true">{x.ok ? "✓" : "—"}</span>
            <b>{x.item}</b>
            <small>{x.ok ? "In scope" : "Excluded"}</small>
            <p>{x.note}</p>
          </li>
        ))}
      </ul>
      <p className={s.verdict} data-hidden={shown <= sc.scope.length ? "" : undefined}>
        Scope confirmed with {sc.scope.filter((x) => !x.ok).length} exclusion, written into the letter so nobody assumes it later.
      </p>
    </div>
  );
}

function FolioLetter({ sc, m, shown, signed }: { sc: Scenario; m: Model; shown: number; signed: boolean }) {
  const first = sc.contact.split(" ")[0];
  if (sc.conflict)
    return (
      <div className={s.letter}>
        <p className={s.letterMeta}>Ashgrove Lyle Advisory · {sc.no} · 11 December 2026</p>
        <p data-hidden={shown < 1 ? "" : undefined}>Dear {first},</p>
        <p data-hidden={shown < 2 ? "" : undefined}>Thank you for your enquiry about the earn-out dispute. Having completed our standard checks, we are not able to act for you on this matter.</p>
        <p data-hidden={shown < 3 ? "" : undefined}>For reasons of professional confidentiality we cannot say more. This is not a view on the merits of your position.</p>
        <p data-hidden={shown < 4 ? "" : undefined}>We would suggest an independent adviser with transaction dispute experience. We keep only the intake record and the result of our checks; nothing you sent has been shared.</p>
        <p data-hidden={shown < 5 ? "" : undefined}>With regret, and every good wish for a swift resolution.</p>
        <Approval signed={signed} what="decline" shown={shown >= 6} />
      </div>
    );
  return (
    <div className={s.letter}>
      <p className={s.letterMeta}>Ashgrove Lyle Advisory · Engagement letter · {sc.no} · 11 December 2026</p>
      <p data-hidden={shown < 1 ? "" : undefined}>
        Dear {first}, thank you for asking us to act for {sc.company}. This letter sets out what we will do, what we will not, and how we will charge for it.
      </p>
      <div data-hidden={shown < 2 ? "" : undefined}>
        <h4>Scope</h4>
        <p>{sc.scope!.filter((x) => x.ok).map((x) => x.item).join("; ")}.</p>
      </div>
      <div data-hidden={shown < 3 ? "" : undefined}>
        <h4>Excluded</h4>
        <p>{sc.scope!.filter((x) => !x.ok).map((x) => `${x.item} — ${x.note.toLowerCase()}`).join("; ")}.</p>
      </div>
      <div data-hidden={shown < 4 ? "" : undefined}>
        <h4>Fee estimate</h4>
        <table className={s.fees}>
          <thead>
            <tr>
              <th scope="col">Phase</th>
              {TEAM.map((t) => (
                <th key={t.id} scope="col" className={`${s.num} ${s.hrs}`} title={`${t.name}, ${usd(t.rate)}/h`}>
                  {t.initials}
                </th>
              ))}
              <th scope="col" className={s.num}>
                Fee
              </th>
            </tr>
          </thead>
          <tbody>
            {m.lines.map((l) => (
              <tr key={l.name}>
                <td>{l.name}</td>
                {l.hours.map((h, k) => (
                  <td key={k} className={`${s.num} ${s.hrs}`}>
                    {h ? `${h}h` : "—"}
                  </td>
                ))}
                <td className={s.num}>{usd(l.total)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Estimate</td>
              <td colSpan={4} className={`${s.hrs} ${s.rates}`}>
                {TEAM.map((t) => `${t.initials} ${usd(t.rate)}`).join(" · ")} /h
              </td>
              <td className={s.num}>{usd(m.fee)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p data-hidden={shown < 5 ? "" : undefined}>
        {sc.onSignature.label}: {usd(m.invoice)}, invoiced when you approve this letter in your private workspace. Anything beyond the estimate is agreed in writing first.
      </p>
      <Approval signed={signed} what="letter" shown={shown >= 6} />
    </div>
  );
}

function Approval({ signed, what, shown }: { signed: boolean; what: "letter" | "decline"; shown: boolean }) {
  return (
    <div className={s.approval} data-signed={signed ? "" : undefined} data-hidden={!shown ? "" : undefined}>
      <span className={s.approvalTag}>{signed ? "Approved" : "Draft"}</span>
      <p>{signed ? `Approved by Imogen Hart, Partner · 10:42 · ${what === "letter" ? "sent to the client's private workspace" : "sent by email; intake closed"}` : "Drafted from the intake record. Nothing is sent until a partner reads and approves it."}</p>
    </div>
  );
}

function FolioWorkspace(props: {
  sc: Scenario;
  m: Model;
  view: "client" | "partner";
  setView: (v: "client" | "partner") => void;
  tab: Tab;
  setTab: (t: Tab) => void;
  approved: boolean;
  setApproved: (b: boolean) => void;
  asking: boolean;
}) {
  const { sc, m, view, setView, tab, setTab, approved, setApproved, asking } = props;
  const lead = m.route.who;
  if (sc.conflict || view === "partner") {
    const rows = [...(sc.conflict ? [] : [{ client: sc.company, docs: 3, appr: approved ? 0 : 1, inv: approved ? `${usd(m.invoice)} issued` : "Draft", fresh: true }]), ...OTHER_SPACES];
    return (
      <div className={s.ws}>
        {!sc.conflict && <ViewSwitch view={view} setView={setView} sc={sc} />}
        <p className={s.kicker}>
          Signed in as Imogen Hart · partner view across {rows.length} client workspaces{sc.conflict ? " · no workspace was opened for this enquiry" : ""}
        </p>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">Client workspace</th>
              <th scope="col" className={s.num}>
                Docs
              </th>
              <th scope="col" className={s.num}>
                Approvals
              </th>
              <th scope="col">Invoices</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.client} data-fresh={"fresh" in r ? "" : undefined}>
                <td>{r.client}</td>
                <td className={s.num}>{r.docs}</td>
                <td className={s.num}>{r.appr}</td>
                <td>{r.inv}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={s.small}>{sc.conflict ? "The intake record, the check result and the decline letter are kept for six years under the example retention policy." : "Each client's records carry their client ID; a client's session can only read rows with its own ID."}</p>
      </div>
    );
  }
  const counts = { documents: 3, approvals: approved ? 0 : 1, invoices: 1, messages: approved ? 3 : 2 };
  return (
    <div className={s.ws}>
      <ViewSwitch view={view} setView={setView} sc={sc} />
      <p className={s.kicker}>
        Signed in as {sc.contact} ({sc.email}) · this workspace shows {sc.company} only
      </p>
      <Tablist
        label="Client workspace"
        value={tab}
        onChange={setTab}
        tabs={(["documents", "approvals", "invoices", "messages"] as Tab[]).map((t) => ({ id: t, label: `${t[0].toUpperCase()}${t.slice(1)}`, badge: counts[t] }))}
      />
      <div className={s.wsPane} role="tabpanel" aria-label={tab}>
        {tab === "documents" && (
          <ul className={s.docs}>
            <li>
              <b>Engagement letter</b>
              <span>{approved ? "Approved by you · 11:06" : "Awaiting your approval"}</span>
            </li>
            <li>
              <b>Information request list</b>
              <span>From {lead} · 14 items</span>
            </li>
            <li>
              <b>Mutual confidentiality agreement</b>
              <span>Signed · 10 Dec</span>
            </li>
          </ul>
        )}
        {tab === "approvals" && (
          <div className={s.approve} data-asking={asking && !approved ? "" : undefined}>
            <b>Engagement letter · {usd(m.fee)} estimate</b>
            <p>Approving confirms the scope, the exclusion and the fee estimate. The first invoice of {usd(m.invoice)} is then issued here.</p>
            {approved ? (
              <div className={s.approvedRow}>
                <span>Approved by {sc.contact} · 11:06</span>
                <button type="button" className={s.ghost} onClick={() => setApproved(false)}>
                  Undo (simulation only)
                </button>
              </div>
            ) : (
              <button type="button" className={s.primary} onClick={() => setApproved(true)}>
                Approve as {sc.contact}
              </button>
            )}
          </div>
        )}
        {tab === "invoices" && (
          <ul className={s.docs}>
            <li>
              <b>INV-0912 · {sc.onSignature.label}</b>
              <span>
                {usd(m.invoice)} · {approved ? "Issued 11 Dec · due 25 Dec" : "Draft — issued on approval"}
              </span>
            </li>
          </ul>
        )}
        {tab === "messages" && (
          <ul className={s.docs}>
            <li>
              <b>{lead}</b>
              <span>“The letter is in your workspace. Ask me anything before you approve.”</span>
            </li>
            <li>
              <b>Priya Raman</b>
              <span>“The information request list is up; no rush on the last four items.”</span>
            </li>
            <li data-hidden={!approved ? "" : undefined} aria-hidden={!approved || undefined}>
              <b>Workspace</b>
              <span>Letter approved. Work starts Monday 14 December.</span>
            </li>
          </ul>
        )}
      </div>
      <p className={s.small}>{approved ? "Approved. The matter record and the practice figures beside this folio have updated." : asking ? "Approve the letter as the client and watch the record and practice figures update." : "The client sees only their own documents, approvals, invoices and messages."}</p>
    </div>
  );
}

function ViewSwitch({ view, setView, sc }: { view: "client" | "partner"; setView: (v: "client" | "partner") => void; sc: Scenario }) {
  return (
    <Radios
      label="View the workspace as"
      value={view}
      onChange={setView}
      options={[
        { id: "client", label: `Client · ${sc.contact}` },
        { id: "partner", label: "Partner · Imogen Hart" },
      ]}
    />
  );
}

function FolioDashboard({ sc, m, goApprove }: { sc: Scenario; m: Model; goApprove: () => void }) {
  const stages = [
    { k: "qualified" as const, label: "Qualified" },
    { k: "proposed" as const, label: "Letter sent" },
    { k: "engaged" as const, label: "Engaged, QTD" },
  ];
  const max = Math.max(...stages.map((x) => m.pipe[x.k].v));
  return (
    <div className={s.dash}>
      <dl className={s.dashFigs}>
        <div>
          <dt>Utilisation · next 30 days</dt>
          <dd>
            {pct(m.booked, m.cap)}
            <small>
              {m.booked} of {m.cap} hours booked
            </small>
          </dd>
        </div>
        <div>
          <dt>Open pipeline</dt>
          <dd>
            {usd(m.pipe.qualified.v + m.pipe.proposed.v)}
            <small>
              {m.pipe.qualified.n + m.pipe.proposed.n} matters · {m.declined} declined QTD
            </small>
          </dd>
        </div>
        <div>
          <dt>Realisation · QTD</dt>
          <dd>
            {pct(REAL.billed, REAL.std)}
            <small>
              {usd(REAL.billed)} billed of {usd(REAL.std)}
            </small>
          </dd>
        </div>
      </dl>
      <div className={s.dashCols}>
        <figure className={s.util}>
          <figcaption>Booked hours against capacity · target 85%</figcaption>
          <ul>
            {m.people.map((t) => (
              <li key={t.id}>
                <span className={s.utilName}>
                  {t.name} <small>{t.role}</small>
                </span>
                <span className={s.utilBar} aria-hidden="true">
                  <i style={{ width: `${(t.booked / t.cap) * 100}%` }} />
                  <i data-add="" style={{ width: `${(t.add / t.cap) * 100}%`, left: `${(t.booked / t.cap) * 100}%` }} />
                  <b style={{ left: "85%" }} />
                </span>
                <span className={s.utilVal}>
                  {t.booked + t.add}/{t.cap}h · {pct(t.booked + t.add, t.cap)}
                </span>
              </li>
            ))}
          </ul>
        </figure>
        <figure className={s.pipe}>
          <figcaption>Pipeline by stage</figcaption>
          <ul>
            {stages.map((x) => (
              <li key={x.k} data-here={m.stage === x.k ? "" : undefined}>
                <span>
                  {x.label} <small>{m.pipe[x.k].n} matters</small>
                </span>
                <span className={s.pipeBar} aria-hidden="true">
                  <i style={{ width: `${(m.pipe[x.k].v / max) * 100}%` }} />
                </span>
                <b>{usd(m.pipe[x.k].v)}</b>
              </li>
            ))}
          </ul>
        </figure>
      </div>
      <div className={s.dashNote}>
        {sc.conflict ? (
          <p>The conflicted enquiry never entered the pipeline; it is counted once under declined. Nothing else moved.</p>
        ) : m.engaged ? (
          <p>
            {sc.company} moved from letter sent to engaged ({usd(m.fee)}) when the client approved; {m.people.reduce((a, t) => a + t.add, 0)} hours were booked into the next 30 days. Realisation is unchanged until time is recorded and billed against the matter.
          </p>
        ) : (
          <>
            <p>{sc.company} sits under letter sent ({usd(m.fee)}) until the client approves the letter in their workspace.</p>
            <button type="button" className={s.ghost} onClick={goApprove}>
              Open the client&apos;s workspace (folio IX)
            </button>
          </>
        )}
      </div>
      <table className={s.real}>
        <caption>Realisation by fee earner · quarter to date</caption>
        <thead>
          <tr>
            <th scope="col">Fee earner</th>
            <th scope="col" className={s.num}>
              Hours
            </th>
            <th scope="col" className={s.num}>
              At standard rate
            </th>
            <th scope="col" className={s.num}>
              Billed
            </th>
            <th scope="col" className={s.num}>
              Realised
            </th>
          </tr>
        </thead>
        <tbody>
          {TEAM.map((t) => (
            <tr key={t.id}>
              <td>{t.name}</td>
              <td className={s.num}>{t.qtdHours}</td>
              <td className={s.num}>{usd(t.qtdHours * t.rate)}</td>
              <td className={s.num}>{usd(t.billed)}</td>
              <td className={s.num}>{pct(t.billed, t.qtdHours * t.rate)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Practice</td>
            <td className={s.num}>{TEAM.reduce((a, t) => a + t.qtdHours, 0)}</td>
            <td className={s.num}>{usd(REAL.std)}</td>
            <td className={s.num}>{usd(REAL.billed)}</td>
            <td className={s.num}>{pct(REAL.billed, REAL.std)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/* ---- Local controls (the world's own type and composition) ----------------- */

function Controls({ sim, onReplay }: { sim: Sim; onReplay: () => void }) {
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
          {sim.playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3v10M11 3v10" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3l8 5-8 5z" />
            </svg>
          )}
        </button>
      )}
      <button type="button" onClick={sim.next} disabled={sim.index >= sim.count - 1} aria-label="Next step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
      <button type="button" onClick={onReplay} aria-label="Replay from the start">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
        </svg>
      </button>
    </div>
  );
}

function Radios<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div className={s.radios} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Tablist<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string; badge: ReactNode }[]; value: T; onChange: (id: T) => void; label: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, n: number) => {
    const c = tabs.length;
    const to = e.key === "ArrowRight" ? (n + 1) % c : e.key === "ArrowLeft" ? (n - 1 + c) % c : e.key === "Home" ? 0 : e.key === "End" ? c - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    onChange(tabs[to].id);
    refs.current[to]?.focus();
  };
  return (
    <div className={s.tabs} role="tablist" aria-label={label}>
      {tabs.map((t, n) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[n] = el;
          }}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => onKey(e, n)}
        >
          {t.label}
          <small>{t.badge}</small>
        </button>
      ))}
    </div>
  );
}

/* ---- Example data (fictional practice, people and clients) ----------------- */

const TEAM = [
  { id: "ih", initials: "IH", name: "Imogen Hart", role: "Partner", rate: 420, cap: 140, booked: 98, qtdHours: 260, billed: 98300 },
  { id: "do", initials: "DO", name: "Daniel Okafor", role: "Director", rate: 340, cap: 150, booked: 117, qtdHours: 330, billed: 97900 },
  { id: "pr", initials: "PR", name: "Priya Raman", role: "Manager", rate: 260, cap: 155, booked: 124, qtdHours: 350, billed: 80100 },
  { id: "ta", initials: "TA", name: "Tom Asher", role: "Analyst", rate: 160, cap: 160, booked: 118, qtdHours: 474, billed: 63300 },
];
const REAL = { std: TEAM.reduce((a, t) => a + t.qtdHours * t.rate, 0), billed: TEAM.reduce((a, t) => a + t.billed, 0) };
const PIPE = { qualified: { n: 3, v: 64000 }, proposed: { n: 2, v: 58500 }, engaged: { n: 9, v: 412300 }, declined: 4 };
const OTHER_SPACES = [
  { client: "Wexley Dental Group", docs: 6, appr: 0, inv: "$12,600 due 18 Dec" },
  { client: "Harrow & Pine Studio", docs: 4, appr: 1, inv: "None open" },
  { client: "Norland Freight", docs: 9, appr: 0, inv: "$8,240 paid" },
];

const SCENARIOS: Record<Sc, Scenario> = {
  finch: {
    id: "finch",
    label: "Finch Row · stake sale",
    no: "ENQ-0417",
    time: "09:14",
    contact: "Mara Ellison",
    role: "Founder and MD",
    company: "Finch Row Bakeries",
    email: "mara@finchrow.example.com",
    revenue: "$14M",
    sector: "Food manufacturing",
    need: "We're considering selling a minority stake to fund a second production site. We need a valuation and someone to run the investor process with us.",
    timing: "Start within three weeks",
    budget: "$40k–$60k",
    answers: [
      { q: "Is the work a service we offer?", a: "Valuation and investor process", pts: 30, max: 30 },
      { q: "Is the budget within our range?", a: "$40k–$60k", pts: 20, max: 20 },
      { q: "Can we staff the timing?", a: "Three weeks; team at 75.5% of capacity", pts: 14, max: 20 },
      { q: "Are we speaking with the decision-maker?", a: "Founder and MD", pts: 15, max: 15 },
      { q: "Do we know the sector?", a: "Adjacent: consumer goods", pts: 9, max: 15 },
    ],
    parties: [
      { name: "Finch Row Bakeries", kind: "Prospective client", result: "No match" },
      { name: "Mara Ellison", kind: "Director", result: "No match" },
      { name: "Brookmere Capital", kind: "Prospective investor", result: "No match · 1 similar name dismissed" },
    ],
    scope: [
      { item: "Independent valuation of the business", ok: true, note: "Core service" },
      { item: "Investor process management", ok: true, note: "Core service" },
      { item: "Data room preparation", ok: true, note: "Part of the process service" },
      { item: "Legal documentation", ok: false, note: "Handled by the client's own solicitors" },
    ],
    phases: [
      { name: "Phase 1 · Valuation", hours: [12, 24, 30, 40] },
      { name: "Phase 2 · Investor process", hours: [18, 20, 16, 10] },
    ],
    next30: [6, 12, 15, 20],
    onSignature: { label: "Phase 1 fee on signature", share: 27400 / 47520 },
    conflict: false,
  },
  calder: {
    id: "calder",
    label: "Calder Marine · interim CFO",
    no: "ENQ-0418",
    time: "10:02",
    contact: "Jonah Reyes",
    role: "CEO",
    company: "Calder Marine Supply",
    email: "jonah@caldermarine.example.com",
    revenue: "$6M",
    sector: "Marine distribution",
    need: "Our financial controller leaves at the end of the month. We need interim finance leadership, a 13-week cash forecast and someone to file this year's taxes.",
    timing: "Immediately",
    budget: "$15k–$25k",
    answers: [
      { q: "Is the work a service we offer?", a: "Two of three items", pts: 18, max: 30 },
      { q: "Is the budget within our range?", a: "$15k–$25k", pts: 12, max: 20 },
      { q: "Can we staff the timing?", a: "Immediately; one director free", pts: 10, max: 20 },
      { q: "Are we speaking with the decision-maker?", a: "CEO", pts: 15, max: 15 },
      { q: "Do we know the sector?", a: "Distribution", pts: 9, max: 15 },
    ],
    parties: [
      { name: "Calder Marine Supply", kind: "Prospective client", result: "No match" },
      { name: "Jonah Reyes", kind: "Director", result: "No match" },
      { name: "Harbour Line Credit", kind: "Lender", result: "No match" },
    ],
    scope: [
      { item: "Interim finance lead, ten weeks", ok: true, note: "Core service" },
      { item: "13-week cash forecast", ok: true, note: "Core service" },
      { item: "Annual tax filings", ok: false, note: "Not a service we offer; two independent tax firms suggested" },
    ],
    phases: [
      { name: "Interim finance lead", hours: [0, 52, 0, 8] },
      { name: "13-week cash forecast", hours: [0, 0, 12, 5] },
    ],
    next30: [0, 26, 12, 7],
    onSignature: { label: "First month on signature", share: 0.5 },
    conflict: false,
  },
  ostrander: {
    id: "ostrander",
    label: "Ostrander · earn-out dispute",
    no: "ENQ-0419",
    time: "11:20",
    contact: "Celia Ostrander",
    role: "Director",
    company: "Ostrander Group",
    email: "celia@ostrander.example.com",
    revenue: "$22M",
    sector: "Building products",
    need: "We sold a division two years ago and the buyer, Pellam Holdings, is disputing the earn-out. We need an independent view of the numbers.",
    timing: "Within a month",
    budget: "$30k–$40k",
    answers: [
      { q: "Is the work a service we offer?", a: "Earn-out and completion accounts", pts: 26, max: 30 },
      { q: "Is the budget within our range?", a: "$30k–$40k", pts: 16, max: 20 },
      { q: "Can we staff the timing?", a: "Within a month", pts: 16, max: 20 },
      { q: "Are we speaking with the decision-maker?", a: "Director", pts: 15, max: 15 },
      { q: "Do we know the sector?", a: "Building products", pts: 12, max: 15 },
    ],
    parties: [
      { name: "Ostrander Group", kind: "Prospective client", result: "No match" },
      { name: "Celia Ostrander", kind: "Director", result: "No match" },
      { name: "Pellam Holdings", kind: "Counterparty", result: "Match · current client", hit: true },
    ],
    scope: null,
    phases: [],
    next30: [0, 0, 0, 0],
    onSignature: { label: "", share: 0 },
    conflict: true,
  },
};
