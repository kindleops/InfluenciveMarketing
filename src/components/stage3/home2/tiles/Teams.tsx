"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useLive } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { LiveCtx, useDemo } from "./kit";
import { AGENTS } from "./agents";
import s from "./teams.module.css";

/*
 * Where it helps: the original departments and their three agents each
 * (from src/components/home/TeamAgents.tsx, content kept), presented as
 * "Roster", an org chart of agent roles. The company's departments are the
 * top row; the chosen one's line runs down to the person who leads it, and
 * from them to three agent roles, each with a role ID, a live screen of
 * its own job, who it answers to and what it may touch. These are kinds of
 * work we build for, not past projects.
 */

type Job = { title: string; does: string; person: string; systems: string };

const TEAMS: { id: string; label: string; code: string; lead: string; jobs: Job[] }[] = [
  {
    id: "sales",
    code: "SAL",
    lead: "Sales lead",
    label: "Sales",
    jobs: [
      { title: "Inbound qualification", does: "Reads each inquiry, enriches the company, scores fit and books the right rep.", person: "Reps approve anything outside the rules.", systems: "Forms · CRM · Calendar" },
      { title: "Research briefs", does: "Pulls a prospect's site, filings and news into a one-page brief before the call.", person: "The rep edits and owns the brief.", systems: "Web · CRM · Docs" },
      { title: "Follow-up drafting", does: "Drafts the recap and next steps from call notes, in your tone, with sources.", person: "Nothing sends without the rep.", systems: "Call notes · Email · CRM" },
    ],
  },
  {
    id: "support",
    code: "SUP",
    lead: "Support lead",
    label: "Support",
    jobs: [
      { title: "Triage and routing", does: "Classifies every ticket by intent and urgency and sends it to the right queue.", person: "Agents see why it was routed.", systems: "Help desk · Slack" },
      { title: "Grounded answers", does: "Drafts replies from your policies and docs, citing the passage it used.", person: "Refunds and exceptions wait for approval.", systems: "Help desk · Knowledge base" },
      { title: "Account context", does: "Puts orders, plan and history next to the ticket before anyone opens it.", person: "Read-only until a person acts.", systems: "Billing · Orders · CRM" },
    ],
  },
  {
    id: "ops",
    code: "OPS",
    lead: "Operations manager",
    label: "Operations",
    jobs: [
      { title: "Document intake", does: "Extracts fields from forms, PDFs and email into your systems, schema-checked.", person: "Low-confidence fields go to review.", systems: "Email · Storage · ERP" },
      { title: "Scheduling and dispatch", does: "Matches jobs to people by skill, location and availability, and confirms them.", person: "Dispatch can override any match.", systems: "Calendar · Field service · SMS" },
      { title: "Reconciliation", does: "Compares records across two systems nightly and flags every mismatch.", person: "Owners resolve; nothing is auto-corrected.", systems: "Database · Spreadsheets · ERP" },
    ],
  },
  {
    id: "finance",
    code: "FIN",
    lead: "Financial controller",
    label: "Finance",
    jobs: [
      { title: "Invoice matching", does: "Matches invoices to purchase orders and receipts, and explains each exception.", person: "Payment runs need sign-off.", systems: "Accounting · Email" },
      { title: "Collections nudges", does: "Drafts reminders by account status and history, on the schedule you set.", person: "Sensitive accounts stay manual.", systems: "Accounting · CRM · Email" },
      { title: "Close prep", does: "Assembles the month-end checklist, pulls balances and lists what's missing.", person: "The controller closes the books.", systems: "Accounting · Bank feeds" },
    ],
  },
  {
    id: "legal",
    code: "LEG",
    lead: "General counsel",
    label: "Legal & compliance",
    jobs: [
      { title: "Contract review", does: "Compares a draft against your playbook and lists deviations, with clause references.", person: "Counsel decides every change.", systems: "Document storage · Email" },
      { title: "Policy questions", does: "Answers staff questions from your own policies, citing the section, or declines.", person: "Escalates anything not covered.", systems: "Intranet · Chat" },
      { title: "Evidence collection", does: "Gathers logs and records for audits into one folder, with a manifest.", person: "Compliance reviews before sharing.", systems: "Cloud · Ticketing · Storage" },
    ],
  },
  {
    id: "eng",
    code: "ENG",
    lead: "Engineering lead",
    label: "Engineering",
    jobs: [
      { title: "Internal tools", does: "Admin panels and portals that replace spreadsheets and ad-hoc scripts.", person: "Your team owns the code.", systems: "Postgres · APIs · Auth" },
      { title: "AI features in your product", does: "Search, summaries and assistants built on your data, with evals in CI.", person: "Releases ship behind flags.", systems: "Your app · Model APIs" },
      { title: "Integration layer", does: "Typed, monitored connections between the systems that run the business.", person: "Alerts go to a named owner.", systems: "Webhooks · Queues · APIs" },
    ],
  },
];

const RUN = [{ id: "run", dur: 7 }];

/*
 * Three card forms, so the three roles in a department never share a
 * template: a console (screen first, a spec table), a paper file (serif
 * dossier, the screen mounted as a plate with margin notes) and a thread
 * (an agent's message: who it is, its live work, what it waits for).
 */
type Form = "console" | "paper" | "thread";
const FORMS: Form[] = ["console", "paper", "thread"];

function AgentCard({ job, id, dept, form }: { job: Job; id: string; dept: string; form: Form }) {
  const { ref, tl, on } = useDemo<HTMLElement>(RUN, { hold: 3 });
  const Screen = AGENTS[job.title];
  // Off screen or paused by the page scheduler, a card shows its finished
  // work, never a half-started frame.
  const p = on ? tl.p : 1;
  const duty = (
    <span className={s.duty} data-on={on || undefined}>
      {on ? "Working" : "On duty"}
    </span>
  );
  const screen = (
    <div className={s.scr} aria-hidden="true">
      <Screen p={p} />
    </div>
  );
  const access = (
    <dd className={s.access}>
      {job.systems.split(" · ").map((x) => (
        <span key={x}>{x}</span>
      ))}
    </dd>
  );
  if (form === "paper") {
    return (
      <article ref={ref} className={s.job} data-form="paper" data-on={on || undefined}>
        <div className={s.file}>
          <span className={s.stamp}>{id}</span>
          {duty}
        </div>
        <div className={s.role}>
          <span className={s.kind}>Agent · {dept}</span>
          <h3>{job.title}</h3>
        </div>
        <p>{job.does}</p>
        <figure className={s.plate}>
          {screen}
          <figcaption>Fig. {id.slice(-1)} · the work, live</figcaption>
        </figure>
        <dl>
          <div>
            <dt>Person in the loop</dt>
            <dd>{job.person}</dd>
          </div>
          <div>
            <dt>Touches</dt>
            {access}
          </div>
        </dl>
      </article>
    );
  }
  if (form === "thread") {
    return (
      <article ref={ref} className={s.job} data-form="thread" data-on={on || undefined}>
        <div className={s.from}>
          <span className={s.glyph} aria-hidden="true" />
          <span className={s.fromName}>
            <b>{id}</b>
            <em>Agent · {dept}</em>
          </span>
          {duty}
        </div>
        <h3>{job.title}</h3>
        {screen}
        <p className={s.say}>{job.does}</p>
        <dl>
          <div className={s.waits}>
            <dt>Waits for</dt>
            <dd>{job.person}</dd>
          </div>
          <div>
            <dt>Touches</dt>
            {access}
          </div>
        </dl>
      </article>
    );
  }
  return (
    <article ref={ref} className={s.job} data-form="console" data-on={on || undefined}>
      <div className={s.badge}>
        <span className={s.rid}>{id}</span>
        {duty}
      </div>
      {screen}
      <div className={s.role}>
        <h3>{job.title}</h3>
        <span className={s.kind}>Agent · {dept}</span>
      </div>
      <p>{job.does}</p>
      <dl className={s.spec}>
        <div>
          <dt>Person in the loop</dt>
          <dd>{job.person}</dd>
        </div>
        <div>
          <dt>Touches</dt>
          {access}
        </div>
      </dl>
    </article>
  );
}

export function Teams() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1);
  const live = useMemo(() => ({ active, reduced }), [active, reduced]);
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const n = TEAMS.length;
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
    const back = e.key === "ArrowLeft" || e.key === "ArrowUp";
    const next = fwd ? (cur + 1) % n : back ? (cur - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setCur(next);
    tabs.current[next]?.focus();
  };
  const team = TEAMS[cur];
  const x = ((cur + 0.5) / TEAMS.length) * 100;
  const wire = { "--x": `${x}%`, "--l": `${Math.min(x, 50)}%`, "--w": `${Math.abs(x - 50)}%` } as CSSProperties;
  return (
    <LiveCtx.Provider value={live}>
      <div ref={ref} className={s.wrap} data-active={active || undefined}>
        <div className={s.org} style={wire}>
          <div className={s.orgBar} aria-hidden="true">
            <span className={s.orgName}>
              <i />
              Roster
            </span>
            <span className={s.orgMeta}>
              {TEAMS.length} departments · {TEAMS.length * 3} agent roles · every one answers to a person
            </span>
          </div>
          <div className={s.tabs} role="tablist" aria-label="Teams" onKeyDown={onKey}>
            {TEAMS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`h2-team-tab-${t.id}`}
                aria-selected={i === cur}
                aria-controls="h2-team-panel"
                tabIndex={i === cur ? 0 : -1}
                onClick={() => setCur(i)}
              >
                <b>{t.label}</b>
                <small>3 agents · {t.lead}</small>
              </button>
            ))}
          </div>
          <div className={s.wires} aria-hidden="true">
            <span className={s.bus} />
            <span className={s.busOn} />
            <span className={s.stubTab} />
            <span className={s.stubLead} />
          </div>
          <div id="h2-team-panel" className={s.panel} role="tabpanel" aria-labelledby={`h2-team-tab-${team.id}`} key={team.id}>
            <div className={s.lead}>
              <span className={s.face} aria-hidden="true">
                {team.lead
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <span>
                <b>{team.lead}</b>
                <em>Person in charge · signs off what matters</em>
              </span>
            </div>
            <div className={s.fan} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className={s.roster}>
              {team.jobs.map((j, k) => (
                <AgentCard key={j.title} job={j} dept={team.label} form={FORMS[k]} id={`AG-${team.code}-0${k + 1}`} />
              ))}
            </div>
          </div>
        </div>
        <Synthetic>Illustrative agents · invented companies and data · kinds of work we build for, not past projects</Synthetic>
      </div>
    </LiveCtx.Provider>
  );
}
