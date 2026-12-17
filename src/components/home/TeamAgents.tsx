"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useScrollEdges } from "./useScrollEdges";
import s from "./teams.module.css";

/*
 * Where agents and automations earn their keep, team by team. Each team
 * lists three jobs; choosing one brings its work item to the front of a
 * small stack on a lit stage: the lead, brief, ticket or check the system
 * produced, in the state a person meets it, with who stays in charge.
 * These are kinds of work we build for, not past projects; every value is
 * an example (the page's one disclosure covers them).
 */

/** A picture of the work item the job produces, in the state a person meets it. */
type Art = { kind: string; name: string; rows: [label: string, value: string, key?: boolean][] };
type Job = { title: string; does: string; person: string; systems: string; art: Art };

const TEAMS: { id: string; label: string; jobs: Job[] }[] = [
  {
    id: "sales",
    label: "Sales",
    jobs: [
      { title: "Inbound qualification", does: "Reads each inquiry, enriches the company, scores fit and books the right rep.", person: "Reps approve anything outside the rules.", systems: "Forms · CRM · Calendar", art: { kind: "Lead · website form", name: "Halden Freight", rows: [["Company", "Logistics, 120 staff, Leeds"], ["Fit", "Strong: size, region and need match", true], ["Owner", "Priya N., northern accounts"], ["Call", "Booked, Thursday 10:30"]] } },
      { title: "Research briefs", does: "Pulls a prospect's site, filings and news into a one-page brief before the call.", person: "The rep edits and owns the brief.", systems: "Web · CRM · Docs", art: { kind: "Brief · call at 14:00", name: "Corvel Studio", rows: [["What they do", "Design agency, three offices"], ["Recent", "Opened a Lisbon studio in May"], ["Likely need", "Two finance tools, no single view", true], ["Sources", "Website, filings, three articles"]] } },
      { title: "Follow-up drafting", does: "Drafts the recap and next steps from call notes, in your tone, with sources.", person: "Nothing sends without the rep.", systems: "Call notes · Email · CRM", art: { kind: "Email draft · call recap", name: "To Dana Ruiz", rows: [["Subject", "Thursday's call: next steps"], ["Opens", "Thanks for the time today. As agreed…"], ["Next steps", "Pilot scope by Friday; security review", true], ["Source", "Call notes, 12 March"]] } },
    ],
  },
  {
    id: "support",
    label: "Support",
    jobs: [
      { title: "Triage and routing", does: "Classifies every ticket by intent and urgency and sends it to the right queue.", person: "Agents see why it was routed.", systems: "Help desk · Slack", art: { kind: "Ticket · by email", name: "Charged twice for one order", rows: [["Intent", "Billing: duplicate charge"], ["Urgency", "High", true], ["Queue", "Billing, second line"], ["Why", "Two charges against one invoice"]] } },
      { title: "Grounded answers", does: "Drafts replies from your policies and docs, citing the passage it used.", person: "Refunds and exceptions wait for approval.", systems: "Help desk · Knowledge base", art: { kind: "Reply draft", name: "Can I return an opened item?", rows: [["Answer", "Yes, within 30 days if unused and boxed"], ["Cited", "Returns policy, section 2.1", true], ["Refund", "Not requested"], ["Voice", "Your support tone"]] } },
      { title: "Account context", does: "Puts orders, plan and history next to the ticket before anyone opens it.", person: "Read-only until a person acts.", systems: "Billing · Orders · CRM", art: { kind: "Ticket sidebar", name: "Mara Okafor · Team plan", rows: [["Plan", "Team, annual, renews in August"], ["Orders", "Three this quarter, last on 4 March"], ["Open issue", "One delayed delivery", true], ["Access", "Read-only"]] } },
    ],
  },
  {
    id: "ops",
    label: "Operations",
    jobs: [
      { title: "Document intake", does: "Extracts fields from forms, PDFs and email into your systems, schema-checked.", person: "Low-confidence fields go to review.", systems: "Email · Storage · ERP", art: { kind: "Supplier form · PDF", name: "Arden Packaging Ltd", rows: [["Fields read", "12 of 12"], ["Schema", "Passed"], ["Bank details", "Low confidence: sent to review", true], ["Goes to", "ERP supplier record"]] } },
      { title: "Scheduling and dispatch", does: "Matches jobs to people by skill, location and availability, and confirms them.", person: "Dispatch can override any match.", systems: "Calendar · Field service · SMS", art: { kind: "Job · boiler service", name: "14 Mill Lane, Harrogate", rows: [["Matched", "Sam K., certified, six miles away", true], ["Slot", "Tuesday, 09:00 to 11:00"], ["Parts", "In the van"], ["Customer", "Confirmed by text"]] } },
      { title: "Reconciliation", does: "Compares records across two systems nightly and flags every mismatch.", person: "Owners resolve; nothing is auto-corrected.", systems: "Database · Spreadsheets · ERP", art: { kind: "Nightly check · ERP and billing", name: "Run of 2 June", rows: [["Compared", "4,212 records"], ["Matched", "4,203"], ["Mismatches", "Nine, each sent to its owner", true], ["Auto-corrected", "None"]] } },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    jobs: [
      { title: "Invoice matching", does: "Matches invoices to purchase orders and receipts, and explains each exception.", person: "Payment runs need sign-off.", systems: "Accounting · Email", art: { kind: "Supplier invoice", name: "INV-0937 · Arden Packaging", rows: [["Purchase order", "PO-5512, matched"], ["Goods received", "2 June"], ["Exception", "Unit price 40p above the order", true], ["Likely cause", "Price list updated 1 June"]] } },
      { title: "Collections nudges", does: "Drafts reminders by account status and history, on the schedule you set.", person: "Sensitive accounts stay manual.", systems: "Accounting · CRM · Email", art: { kind: "Reminder draft", name: "Ashdown & Co", rows: [["Status", "34 days overdue"], ["History", "Usually pays within 45 days"], ["Tone", "Friendly, second reminder", true], ["Sends", "Monday 09:00, on your schedule"]] } },
      { title: "Close prep", does: "Assembles the month-end checklist, pulls balances and lists what's missing.", person: "The controller closes the books.", systems: "Accounting · Bank feeds", art: { kind: "Month-end checklist", name: "June close", rows: [["Done", "18 of 22 tasks"], ["Balances", "Pulled from three bank feeds"], ["Missing", "Two receipts, one accrual", true], ["Owner", "Financial controller"]] } },
    ],
  },
  {
    id: "legal",
    label: "Legal & compliance",
    jobs: [
      { title: "Contract review", does: "Compares a draft against your playbook and lists deviations, with clause references.", person: "Counsel decides every change.", systems: "Document storage · Email", art: { kind: "Playbook check", name: "Services agreement, draft 3", rows: [["Deviations", "Three"], ["Liability", "Cap removed, clause 9.2", true], ["Payment terms", "60 days against your 30, clause 5.1"], ["Governing law", "Matches"]] } },
      { title: "Policy questions", does: "Answers staff questions from your own policies, citing the section, or declines.", person: "Escalates anything not covered.", systems: "Intranet · Chat", art: { kind: "Staff question · chat", name: "Can I expense a client dinner?", rows: [["Answer", "Yes, within the travel policy limit"], ["Source", "Expenses policy, section 4", true], ["Covered", "Yes"], ["If not", "Sent to finance"]] } },
      { title: "Evidence collection", does: "Gathers logs and records for audits into one folder, with a manifest.", person: "Compliance reviews before sharing.", systems: "Cloud · Ticketing · Storage", art: { kind: "Audit folder", name: "Q2 access review", rows: [["Items", "46 records"], ["Sources", "Cloud logs, tickets, HR system"], ["Manifest", "Written, 46 entries", true], ["Shared", "Not yet"]] } },
    ],
  },
  {
    id: "eng",
    label: "Engineering",
    jobs: [
      { title: "Internal tools", does: "Admin panels and portals that replace spreadsheets and ad-hoc scripts.", person: "Your team owns the code.", systems: "Postgres · APIs · Auth", art: { kind: "Admin panel · orders", name: "Replaces two spreadsheets", rows: [["Users", "Operations edit, finance read"], ["Audit", "Every change logged", true], ["Data", "Postgres, behind your sign-in"], ["Code", "In your repository"]] } },
      { title: "AI features in your product", does: "Search, summaries and assistants built on your data, with evals in CI.", person: "Releases ship behind flags.", systems: "Your app · Model APIs", art: { kind: "Release · search summaries", name: "Staff only, behind a flag", rows: [["Eval set", "220 cases from your data"], ["Result", "Clears the bar you set", true], ["Runs", "On every change, in CI"], ["Rollout", "Staff first, then customers"]] } },
      { title: "Integration layer", does: "Typed, monitored connections between the systems that run the business.", person: "Alerts go to a named owner.", systems: "Webhooks · Queues · APIs", art: { kind: "Integration · CRM to ERP", name: "order.updated", rows: [["Delivery", "Webhook, signed"], ["Retries", "Three, with backoff"], ["Last failure", "Alerted J. Patel, resolved", true], ["Tracing", "On"]] } },
    ],
  },
];

export function TeamAgents() {
  const [active, setActive] = useState(0);
  const [pick, setPick] = useState(0);
  // The sheet that was in front, kept while it is taken off the stack.
  const [prev, setPrev] = useState<Job | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const strip = useRef<HTMLDivElement>(null);
  useScrollEdges(strip);
  const chooseTeam = (i: number) => {
    setActive(i);
    setPick(0);
    setPrev(null);
  };
  const onKey = (e: KeyboardEvent) => {
    const n = TEAMS.length;
    const next = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    chooseTeam(next);
    tabs.current[next]?.focus();
  };
  const team = TEAMS[active];
  const job = team.jobs[pick];
  const choose = (i: number) => {
    if (i === pick) return;
    setPrev(job);
    setPick(i);
  };
  return (
    <div className={s.wrap}>
      <div ref={strip} className={s.tabs} role="tablist" aria-label="Teams" onKeyDown={onKey}>
        {TEAMS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`team-tab-${t.id}`}
            aria-selected={i === active}
            aria-controls="team-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => chooseTeam(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="team-panel" className={s.panel} role="tabpanel" aria-labelledby={`team-tab-${team.id}`} key={team.id}>
        <ul className={s.jobs} role="list">
          {team.jobs.map((j, i) => (
            <li key={j.title} className={s.job} data-on={i === pick || undefined} style={{ "--i": i } as CSSProperties}>
              <h3>
                <button type="button" aria-pressed={i === pick} onClick={() => choose(i)}>
                  {j.title}
                </button>
              </h3>
              <p>{j.does}</p>
            </li>
          ))}
        </ul>
        <div className={s.stage} data-pointer-light="">
          <div className={s.deck} data-tilt="4">
            <span className={s.under} aria-hidden="true" />
            <span className={s.under} aria-hidden="true" />
            <Sheet job={job} key={job.title} />
            {prev && prev.title !== job.title && <Sheet job={prev} key={prev.title} leaving onDone={() => setPrev(null)} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The chosen job's work item: what it is, what the system filled in, and the person it waits on. */
function Sheet({ job, leaving = false, onDone }: { job: Job; leaving?: boolean; onDone?: () => void }) {
  const { art } = job;
  return (
    <article
      className={s.sheet}
      data-out={leaving || undefined}
      aria-hidden={leaving || undefined}
      aria-label={leaving ? undefined : `Example: ${job.title}`}
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) onDone?.();
      }}
    >
      <header className={s.sheetHead}>
        <p className={s.kind}>{art.kind}</p>
        <p className={s.name}>{art.name}</p>
        <p className={s.touches}>{job.systems}</p>
      </header>
      <span className={s.trace} aria-hidden="true" />
      <dl className={s.fields}>
        {art.rows.map(([label, value, key], i) => (
          <div key={label} data-key={key || undefined} style={{ "--f": i } as CSSProperties}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <footer className={s.person}>
        <span className={s.avatar} aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <circle cx="7" cy="4.6" r="2.6" fill="currentColor" />
            <path d="M1.8 12.6c.7-2.7 2.8-4.2 5.2-4.2s4.5 1.5 5.2 4.2" fill="currentColor" />
          </svg>
        </span>
        <p>
          <span>Person in the loop</span>
          {job.person}
        </p>
      </footer>
    </article>
  );
}
