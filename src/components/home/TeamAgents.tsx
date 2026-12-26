"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import s from "./teams.module.css";
import c from "./calendar.module.css";
import { useScrollEdges } from "./useScrollEdges";
import { DESKS, type Desk } from "@/content/team-desks";
import { ScreenWindow } from "@/components/flows/Screens";
import { Director, scriptMs, type Act } from "@/components/flows/Director";
import type { Screen } from "@/content/flow-screens";
import { SlackMark } from "@/components/flows/SlackMark";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS } from "@/content/logos";
import { prefersReducedMotion } from "@/lib/motion";

/*
 * Where agents and automations earn their keep, team by team. Each job
 * opens a live workspace: on one side the agent's queue, where example
 * items arrive, are read and enriched, decided and routed, and anything
 * outside the rules waits for a person, whose Approve button the visitor
 * can press; on the other, the team's own tools as the agent works in them,
 * one app window at a time with the rest of its stack in tabs, each saying
 * what it is doing. These are kinds of work we build for, shown on example
 * items, not past projects.
 */

/** One piece of work on the surface. `hold` marks the ones a person signs off. */
type Item = { who: string; what: string; facts: string; out: string; to: string; hold?: string };
type Job = { title: string; does: string; person: string; items: Item[] };

const TEAMS: { id: string; label: string; jobs: Job[] }[] = [
  {
    id: "sales",
    label: "Sales",
    jobs: [
      {
        title: "Inbound qualification",
        does: "Reads each inquiry, enriches the company, scores fit and books the right rep.",
        person: "Reps approve anything outside the rules.",
        items: [
          { who: "Bellweir Logistics", what: "Demo request · website form", facts: "Logistics · 50–200 staff · Columbus, OH", out: "Fit: strong", to: "Booked with Jonah Pryce · Fri 10:30" },
          { who: "Dellwyn Dental Group", what: "Pricing question · chat", facts: "Healthcare · 14 clinics · Phoenix, AZ", out: "Fit: strong · asks for a discount", to: "Offer sent · booked with Jonah Pryce", hold: "Discount outside the rules" },
          { who: "Sallowmere Studio", what: "Contact form", facts: "Design studio · 6 staff · Portland, OR", out: "Fit: low · under size", to: "Sent the self-serve guide" },
        ],
      },
      {
        title: "Research briefs",
        does: "Pulls a prospect’s site, filings and news into a one-page brief before the call.",
        person: "The rep edits and owns the brief.",
        items: [
          { who: "Brindlecove Health", what: "Call tomorrow 9:00", facts: "3 clinics opened in 2026 · new COO", out: "Brief: 1 page, 6 sources", to: "Saved to the deal in the CRM" },
          { who: "Brennick Supply Co.", what: "Call today 2:30", facts: "10-K: margin pressure · ERP migration", out: "Brief: 1 page, 4 sources", to: "Saved to the deal in the CRM", hold: "Rep checks the talking points" },
          { who: "Fennimore Labs", what: "Call Friday 11:00", facts: "Series B · hiring 12 in ops", out: "Brief: 1 page, 5 sources", to: "Saved to the deal in the CRM" },
        ],
      },
      {
        title: "Follow-up drafting",
        does: "Drafts the recap and next steps from call notes, in your tone, with sources.",
        person: "Nothing sends without the rep.",
        items: [
          { who: "Tolliver Cafe Group", what: "Discovery call · 32 min", facts: "3 next steps · pilot in Q1", out: "Recap drafted in your tone", to: "Sent by the rep · CRM updated", hold: "Rep reviews and sends" },
          { who: "Dellwyn Dental Group", what: "Demo · 45 min", facts: "2 objections · security review", out: "Recap + security pack", to: "Sent by the rep · CRM updated", hold: "Rep reviews and sends" },
          { who: "Kilbride Builders", what: "Check-in · 15 min", facts: "Decision next week", out: "Short note drafted", to: "Task set for Monday" },
        ],
      },
    ],
  },
  {
    id: "support",
    label: "Support",
    jobs: [
      {
        title: "Triage and routing",
        does: "Classifies every ticket by intent and urgency and sends it to the right queue.",
        person: "Agents see why it was routed.",
        items: [
          { who: "Ticket #5521", what: "Where is my order?", facts: "Order #1042 · tracking stale 3 days", out: "Shipping · medium", to: "Tier 1 queue, with reason" },
          { who: "Ticket #5522", what: "Charged twice", facts: "2 charges · same card · 4 min apart", out: "Billing · high", to: "Billing queue, flagged urgent" },
          { who: "Ticket #5523", what: "Can’t log in", facts: "SSO user · Okta error 400", out: "Access · high", to: "Tier 2, posted in #support" },
        ],
      },
      {
        title: "Grounded answers",
        does: "Drafts replies from your policies and docs, citing the passage it used.",
        person: "Refunds and exceptions wait for approval.",
        items: [
          { who: "Ticket #5521", what: "Where is my order?", facts: "Shipping policy §2 · 72-hour rule", out: "Reship offered · 1 citation", to: "Reship created · customer told", hold: "Reship needs a lead" },
          { who: "Ticket #5524", what: "Return window?", facts: "Returns policy §1", out: "30-day window · 1 citation", to: "Reply sent, logged" },
          { who: "Ticket #5525", what: "Refund $240", facts: "Refunds over $200 need a lead", out: "Refund drafted · 2 citations", to: "Refund issued · logged", hold: "Refund needs a lead" },
        ],
      },
      {
        title: "Account context",
        does: "Puts orders, plan and history next to the ticket before anyone opens it.",
        person: "Read-only until a person acts.",
        items: [
          { who: "Ticket #5526", what: "Upgrade question", facts: "Pro plan · 3 seats · since 2024", out: "Context card added", to: "Ready for the agent" },
          { who: "Ticket #5527", what: "Damaged item", facts: "2 prior orders · VIP tier", out: "Context card added", to: "Ready for the agent" },
          { who: "Ticket #5528", what: "Invoice copy", facts: "Net 30 · 1 open invoice", out: "Invoice attached", to: "Ready for the agent" },
        ],
      },
    ],
  },
  {
    id: "ops",
    label: "Operations",
    jobs: [
      {
        title: "Document intake",
        does: "Extracts fields from forms, PDFs and email into your systems, schema-checked.",
        person: "Low-confidence fields go to review.",
        items: [
          { who: "W-9 · Torvelle Works LLC", what: "PDF · 4 pages", facts: "EIN, address, tax class", out: "All fields high confidence", to: "Vendor record created" },
          { who: "Bill of lading #88213", what: "Scanned PDF", facts: "Carrier, weight, 2 handwritten fields", out: "1 field low confidence", to: "Shipment record created", hold: "Ops checks one field" },
          { who: "Change order #17", what: "Email attachment", facts: "Job #4410 · +$1,850", out: "Fields matched to job", to: "Job updated in ERP" },
        ],
      },
      {
        title: "Scheduling and dispatch",
        does: "Matches jobs to people by skill, location and availability, and confirms them.",
        person: "Dispatch can override any match.",
        items: [
          { who: "HVAC repair · Austin, TX", what: "Today, any time", facts: "Needs EPA cert · 3 techs nearby", out: "Matched: Luis R., 12 min away", to: "Customer confirmed by text" },
          { who: "Install · Round Rock, TX", what: "Thu morning", facts: "2-person job · truck 4", out: "Matched: Dee + Sam", to: "Crew booked · customer confirmed", hold: "Overtime needs dispatch" },
          { who: "Inspection · Cedar Park, TX", what: "Next week", facts: "Any certified tech", out: "Matched: Ana P., Tue 9:00", to: "Customer confirmed by text" },
        ],
      },
      {
        title: "Reconciliation",
        does: "Compares records across two systems nightly and flags every mismatch.",
        person: "Owners resolve; nothing is auto-corrected.",
        items: [
          { who: "Orders vs payouts", what: "Nightly · 1,873 rows", facts: "1,871 matched · 2 open", out: "2 partial refunds after cutoff", to: "Explained, no action" },
          { who: "Inventory vs ERP", what: "Nightly · 642 SKUs", facts: "1 SKU short by 4 units", out: "Count mismatch at Dallas DC", to: "Owner recounted · ERP updated", hold: "Owner confirms the count" },
          { who: "Payroll vs HRIS", what: "Biweekly · 88 staff", facts: "All matched", out: "No exceptions", to: "Report filed" },
        ],
      },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    jobs: [
      {
        title: "Invoice matching",
        does: "Matches invoices to purchase orders and receipts, and explains each exception.",
        person: "Payment runs need sign-off.",
        items: [
          { who: "INV-7710 · Kettleby Supply", what: "$3,180.00 · PO-4417", facts: "4 of 4 lines match", out: "Matched", to: "Bill booked, due in 30 days" },
          { who: "INV-2209 · Mallowpine Co.", what: "$1,960.00 · PO-4415", facts: "Freight $40 over the PO", out: "1 exception, explained", to: "Bill booked, variance noted", hold: "AP approves the variance" },
          { who: "INV-551 · Corvanne", what: "$640.00 · PO-4416", facts: "Receipt on file", out: "Matched", to: "Bill booked, due in 15 days" },
        ],
      },
      {
        title: "Collections nudges",
        does: "Drafts reminders by account status and history, on the schedule you set.",
        person: "Sensitive accounts stay manual.",
        items: [
          { who: "Mallowpine Co.", what: "INV-3311 · $2,400 · 5 days late", facts: "Usually pays within a week", out: "Friendly reminder drafted", to: "Queued for tomorrow 9:00" },
          { who: "Corvanne", what: "INV-3302 · $11,200 · 41 days late", facts: "Open billing question", out: "Escalate, no reminder", to: "Call set with the account owner", hold: "Finance lead decides" },
          { who: "Torvelle Works", what: "INV-3307 · $4,800 · 12 days late", facts: "Paid on time 9 of last 10", out: "Firmer reminder drafted", to: "Reminder sent, logged" },
        ],
      },
      {
        title: "Close prep",
        does: "Assembles the month-end checklist, pulls balances and lists what’s missing.",
        person: "The controller closes the books.",
        items: [
          { who: "Bank reconciliation", what: "3 accounts", facts: "2 reconciled · 1 off by $112.40", out: "Missing card fee found", to: "Entry posted · account reconciled", hold: "Controller posts the entry" },
          { who: "Accruals", what: "Payroll, rent, utilities", facts: "Balances pulled", out: "Checklist 9 of 11", to: "2 owners nudged" },
          { who: "Prepaids", what: "Insurance, software", facts: "Schedules up to date", out: "Ready for review", to: "Added to the close pack" },
        ],
      },
    ],
  },
  {
    id: "legal",
    label: "Legal & compliance",
    jobs: [
      {
        title: "Contract review",
        does: "Compares a draft against your playbook and lists deviations, with clause references.",
        person: "Counsel decides every change.",
        items: [
          { who: "MSA · Bellweir Logistics", what: "Their paper · 18 pages", facts: "Liability cap, auto-renewal, venue", out: "3 deviations, clause refs", to: "Redline sent to their counsel", hold: "Counsel decides the changes" },
          { who: "NDA · Brindlecove Health", what: "Mutual · 3 pages", facts: "Matches the playbook", out: "No deviations", to: "Ready to sign" },
          { who: "DPA · Dellwyn Dental", what: "Their template", facts: "Sub-processor terms differ", out: "1 deviation", to: "Redline sent to their counsel", hold: "Counsel decides the change" },
        ],
      },
      {
        title: "Policy questions",
        does: "Answers staff questions from your own policies, citing the section, or declines.",
        person: "Escalates anything not covered.",
        items: [
          { who: "From Jordan · #ask-hr", what: "Can I expense a laptop stand?", facts: "Expense policy §4.2", out: "Yes, up to $150 · cited", to: "Answered in thread" },
          { who: "From Ana · #ask-legal", what: "Can we use this logo in a deck?", facts: "Not covered by policy", out: "Declined to guess", to: "Counsel answered in thread", hold: "Escalated to counsel" },
          { who: "From Sam · #ask-hr", what: "Remote work from another state?", facts: "Remote policy §2", out: "Needs approval · cited", to: "Answered with the form" },
        ],
      },
      {
        title: "Evidence collection",
        does: "Gathers logs and records for audits into one folder, with a manifest.",
        person: "Compliance reviews before sharing.",
        items: [
          { who: "SOC 2 · CC6.1", what: "Access reviews, Q4", facts: "3 exports · 2 tickets", out: "Folder + manifest built", to: "Shared with the auditor", hold: "Compliance approves sharing" },
          { who: "SOC 2 · CC7.2", what: "Incident log", facts: "4 incidents · all closed", out: "Folder + manifest built", to: "Ready for the auditor" },
          { who: "HIPAA · backups", what: "Restore tests", facts: "2 tests, both passed", out: "Evidence attached", to: "Ready for the auditor" },
        ],
      },
    ],
  },
  {
    id: "eng",
    label: "Engineering",
    jobs: [
      {
        title: "Internal tools",
        does: "Admin panels and portals that replace spreadsheets and ad-hoc scripts.",
        person: "Your team owns the code.",
        items: [
          { who: "Refund request #318", what: "From the support portal", facts: "Order, payment, history loaded", out: "Within policy", to: "Refunded, logged" },
          { who: "Refund request #319", what: "From the support portal", facts: "$620 · over the $500 limit", out: "Over limit", to: "Refunded, approver logged", hold: "Manager approves the refund" },
          { who: "Account merge #77", what: "Duplicate customer", facts: "Same email, 2 records", out: "Safe to merge", to: "Merged, audit entry written" },
        ],
      },
      {
        title: "AI features in your product",
        does: "Search, summaries and assistants built on your data, with evals in CI.",
        person: "Releases ship behind flags.",
        items: [
          { who: "PR #412 · summaries v2", what: "Prompt change", facts: "Eval set: 240 cases", out: "Passes 236 · 4 to review", to: "Flag widened to the team", hold: "Lead approves the rollout" },
          { who: "PR #415 · search", what: "New retriever", facts: "Eval set: 180 queries", out: "Passes all", to: "Shipped to the flag group" },
          { who: "PR #417 · assistant", what: "Tool added", facts: "Eval set: 96 cases", out: "Passes all", to: "Shipped to the flag group" },
        ],
      },
      {
        title: "Integration layer",
        does: "Typed, monitored connections between the systems that run the business.",
        person: "Alerts go to a named owner.",
        items: [
          { who: "orders/create", what: "Webhook · Shopify", facts: "Schema valid · idempotent", out: "Delivered to 3 systems", to: "Logged, 180 ms" },
          { who: "invoice.paid", what: "Webhook · Stripe", facts: "Retry 2 of 5 · ERP timeout", out: "Delivered on retry", to: "Logged, owner told" },
          { who: "contact.update", what: "Webhook · HubSpot", facts: "Field removed upstream", out: "Schema mismatch", to: "Field mapped · events replayed", hold: "Paused · owner maps the field" },
        ],
      },
    ],
  },
];

/* Stages: 0 arrived, 1 reading, 2 enriched, 3 decided (or held), 4 routed. */
const TICK_MS = 820;
const TICK_MAX = 1700;

/* The tools pane: each app plays its screen at this pace, then holds. */
const DESK_PACE = 0.8;
const DESK_HOLD = 1800;
/** The queue's beat for a job: its items and the tools beside them finish at about the same time. */
const beatOf = (items: Item[], desk: Desk[]) => {
  const tools = desk.slice(1).reduce((ms, d) => ms + scriptMs(d.screen, DESK_PACE) + DESK_HOLD, DESK_HOLD);
  return Math.round(Math.min(TICK_MAX, Math.max(TICK_MS, tools / (items.length * 3 + 2))));
};
/** A row the agent can still take further: not routed yet, and not waiting for a person. */
const moving = (r: Row) => r.stage < 4 && !(r.stage === 3 && r.item.hold && !r.approved);
const NO_DESK: Desk[] = [];
/* A Slack approval that waits on a held row: posted, then it waits; once the
   visitor approves the row, it shows their approval. */
const WAITING: Act[] = [["wait", 400], ["fire", "post"], ["wait", 500]];
const MINE: Act[] = [["wait", 150], ["fire", "post"], ["fire", "approve"]];
const isAsk = (x: Screen) => x.t === "chat" && !!x.actions;
/** A held row is the one a Slack request is about when the request names it. */
const linked = (x: Screen, item: Item) => x.t === "chat" && item.who.split(" · ").some((w) => w.trim().length > 3 && x.text.includes(w.trim()));

function DeskMark({ d }: { d: Desk }) {
  const { name, logo, mono } = d.sys;
  return (
    <span className={s.dMark} style={logo ? { color: `#${LOGOS[logo].hex}` } : undefined}>
      {name === "Slack" ? <SlackMark size={13} /> : logo ? <BrandLogo slug={logo} size={13} /> : <b>{mono}</b>}
    </span>
  );
}

type Row = { key: string; item: Item; stage: number; approved: boolean };

/* The CRM window shows the company the queue is enriching, as a HubSpot
   company record (one stable object per company: Director deps). */
const ENRICHED = new Map<string, Screen>();
const enriched = (it: Item): Screen => {
  let sc = ENRICHED.get(it.who);
  if (!sc) {
    sc = {
      t: "crm",
      kind: "Company",
      name: it.who,
      sub: it.what,
      props: [
        ["Profile", it.facts],
        ["Fit", it.out.replace(/^Fit: /, "")],
        ["Owner", /low/.test(it.out) ? "Self-serve" : "Jonah Pryce"],
      ],
      toast: "Company enriched",
      when: "Today 9:24 AM",
    };
    ENRICHED.set(it.who, sc);
  }
  return sc;
};

/* The item a CRM step shows as a company record: any but the one its own
   contact screen already tells. */
const enrichedNow = (d: Desk, it: Item | undefined) => (d.sys.name === "HubSpot" && d.doing === "Enriching contact" && it && it.who !== "Bellweir Logistics" ? it : undefined);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Every example item, finished: the first frame, and all reduced motion shows.
   The newest is on top, so the next to arrive again is the one at the bottom,
   which leaves as it comes back in: no company is ever on screen twice. */
function finished(items: Item[], job: string): Row[] {
  return items.map((item, i) => ({ key: `${job}-${i}`, item, stage: 4, approved: false }));
}
/** Items already handled in the finished frame: everything not held for a person. */
const doneCount = (items: Item[]) => items.filter((i) => !i.hold).length;

export function TeamAgents({ children }: { children: ReactNode }) {
  // It opens on Finance: the run at the top of the page has already told a sales story, and here one invoice waits for a person.
  const [active, setActive] = useState(3);
  const [jobIdx, setJobIdx] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tablist = useRef<HTMLDivElement>(null);
  useScrollEdges(tablist);
  /* On a phone the names run off the side: the chosen one stands in the middle, clear of the fade. */
  const placed = useRef(false);
  useEffect(() => {
    const rail = tablist.current!;
    const a = rail.getBoundingClientRect();
    const b = tabs.current[active]!.getBoundingClientRect();
    rail.scrollTo({ left: rail.scrollLeft + b.left - a.left - (a.width - b.width) / 2, behavior: placed.current && !prefersReducedMotion() ? "smooth" : "instant" });
    placed.current = true;
  }, [active]);
  const surface = useRef<HTMLDivElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const team = TEAMS[active];
  const job = team.jobs[jobIdx];

  // SSR, reduced motion and the first live frame: every example item, finished.
  const [rows, setRows] = useState<Row[]>(() => finished(job.items, job.title));
  const [still, setStill] = useState(true);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(true);
  // Items still to arrive: every one comes in once, then the surface rests.
  const [left, setLeft] = useState(job.items.length);
  const next = useRef(job.items.length - 1);
  const handled = useRef(doneCount(job.items));
  const [count, setCount] = useState(() => doneCount(job.items));
  const feed = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  // The tools pane: which app is up (counting up across loops) and the one
  // leaving, kept for its exit.
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  // The step whose window has finished its work (its tab then reads done).
  const [settled, setSettled] = useState<number | null>(null);
  // Which company each step's CRM window shows, picked as the step comes up.
  const [subjects, setSubjects] = useState<Record<number, Item>>({});
  const rowsNow = useRef<Row[]>([]);
  const desk = DESKS[job.title] ?? NO_DESK;
  // The Slack request in this job's tools, if any, and the same request as
  // the visitor's approval leaves it (stable objects: Director deps).
  const askAt = desk.findIndex((d) => isAsk(d.screen));
  const mine = useMemo(() => (askAt >= 0 && desk[askAt].screen.t === "chat" ? ({ ...desk[askAt].screen, approved: "Approved by you" } as Screen) : null), [desk, askAt]);
  const ask = askAt >= 0 ? desk[askAt].screen : null;
  const askHeld = !!ask && rows.some((r) => r.item.hold && !r.approved && r.stage >= 3 && linked(ask, r.item));
  const askYou = !!ask && rows.some((r) => r.item.hold && r.approved && linked(ask, r.item));

  // A new job starts from its own finished frame, counts from there, and plays.
  const reset = (t: number, j: number) => {
    const { items, title } = TEAMS[t].jobs[j];
    next.current = items.length - 1;
    handled.current = doneCount(items);
    setCount(handled.current);
    setRows(finished(items, title));
    setLeft(items.length);
    setPlaying(true);
    setStep(0);
    setLeaving(null);
    setSettled(null);
    setSubjects({});
  };

  // Rows that move down when an item arrives glide there (transform only, so
  // nothing around the surface shifts).
  useLayoutEffect(() => {
    const ol = feed.current;
    if (!ol) return;
    const seen = new Map<string, number>();
    for (const li of Array.from(ol.children) as HTMLElement[]) {
      const k = li.dataset.k ?? "";
      const y = li.offsetTop;
      const was = tops.current.get(k);
      if (was !== undefined && Math.abs(was - y) > 1 && !reduced()) {
        li.animate([{ transform: `translateY(${was - y}px)` }, { transform: "none" }], { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      }
      seen.set(k, y);
    }
    tops.current = seen;
  }, [rows]);

  useEffect(() => {
    if (reduced()) return;
    // Watched as a whole, queue and tools together: on a phone the tools sit
    // below the queue and keep playing while either is on screen.
    const el = space.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        // The first time it is seen, the finished example starts to play.
        if (e.isIntersecting && !started) {
          started = true;
          setStill(false);
        }
        setVisible(e.isIntersecting);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The clock: each row moves one stage; a new item arrives when the newest
  // has been decided; the oldest row leaves at the bottom as it does. When
  // every item has come in and been dealt with, it stops.
  const queueDone = left === 0 && !rows.some(moving);
  const beat = useMemo(() => beatOf(job.items, desk), [job, desk]);
  useEffect(() => {
    if (still || !visible || !playing || queueDone) return;
    const t = setTimeout(() => {
      // Worked out from this render's rows (any change to them restarts the
      // clock), so one tick is one step however often React runs an updater.
      let out = rows.map((r) => (moving(r) ? { ...r, stage: r.stage + 1 } : r));
      out.forEach((r, i) => {
        if (r.stage === 4 && rows[i].stage === 3) handled.current += 1;
      });
      const newest = out[0];
      if (left > 0 && (!newest || newest.stage >= 3)) {
        const items = job.items;
        const item = items[next.current];
        next.current = (next.current - 1 + items.length) % items.length;
        out = [{ key: `${job.title}-${Date.now()}`, item, stage: 0, approved: false }, ...out].slice(0, items.length);
        setLeft(left - 1);
      }
      setRows(out);
      setCount(handled.current);
    }, beat);
    return () => clearTimeout(t);
  }, [rows, left, still, visible, playing, queueDone, beat, job]);

  // The tools pane's clock: the first app holds finished; each next one
  // plays its screen, holds, and gives way to the next. The last one stays.
  // The window reports when its work has landed; the step then holds and
  // gives way (the script's length is the fallback). Only the approval's
  // state for the app that is up can restart the clock.
  const upNow = desk.length ? step % desk.length : 0;
  const askNow = upNow === askAt ? (askYou ? 2 : askHeld ? 1 : 0) : 0;
  const deskDone = desk.length < 2 || (upNow === desk.length - 1 && settled === step);
  useEffect(() => {
    if (still || !visible || !playing || deskDone) return;
    const i = step % desk.length;
    const acts = askNow ? (askNow === 2 ? MINE : WAITING) : undefined;
    const ready = step === 0 || settled === step;
    const t = setTimeout(() => {
      const rs = rowsNow.current;
      const subject = rs.find((r) => r.stage === 2) ?? rs.find((r) => r.stage >= 1 && r.stage < 4);
      if (subject) setSubjects((m) => ({ [step + 1]: subject.item, [step]: m[step] }));
      setLeaving(step);
      setStep(step + 1);
    }, (ready ? 0 : scriptMs(desk[i].screen, DESK_PACE, acts)) + DESK_HOLD);
    return () => clearTimeout(t);
  }, [step, settled, still, visible, playing, desk, deskDone, askNow]);
  useEffect(() => {
    rowsNow.current = rows;
  }, [rows]);
  useEffect(() => {
    if (leaving === null) return;
    const t = setTimeout(() => setLeaving(null), 700);
    return () => clearTimeout(t);
  }, [leaving]);

  /** What a screen reader is told once an approval has gone through. */
  const [said, setSaid] = useState("");
  // Approved by keyboard, the button goes and must not take the focus with it: it passes to the control that stops
  // the work now under way, and waits in its row while nothing moves yet.
  const handOn = useRef<string | null>(null);
  useEffect(() => {
    if (!handOn.current) return;
    const row = feed.current?.querySelector<HTMLElement>(`[data-k="${CSS.escape(handOn.current)}"]`);
    const at = document.activeElement;
    if (at && at !== document.body && at !== row) {
      handOn.current = null;
      return;
    }
    const pause = surface.current?.querySelector<HTMLElement>("[data-pause]");
    if (pause) handOn.current = null;
    (pause ?? row)?.focus({ preventScroll: true });
  }, [rows, still]);
  const approve = (key: string, button?: HTMLElement) => {
    const done = rows.find((r) => r.key === key)?.item;
    if (done) setSaid(`Approved. ${done.who}: ${done.to.replace(/ · /g, ", ")}.`);
    if (button?.matches(":focus-visible")) handOn.current = key;
    // An approval sets the work going again, whether it was held or had ended.
    setPlaying(true);
    // A held row already at the end of the line counts as handled once approved.
    if (rows.some((r) => r.key === key && r.stage >= 4)) {
      handled.current += 1;
      setCount(handled.current);
    }
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, approved: true, stage: still ? r.stage : Math.max(r.stage, 3) } : r)));
    // The approval lands in Slack: its window comes up showing it.
    const row = rows.find((r) => r.key === key);
    if (row && askAt >= 0 && linked(desk[askAt].screen, row.item) && desk.length) {
      const d = (askAt - (step % desk.length) + desk.length) % desk.length;
      if (d) {
        setLeaving(step);
        setStep(step + d);
      }
    }
  };

  const pickTeam = (i: number) => {
    setActive(i);
    setJobIdx(0);
    reset(i, 0);
  };
  const pickJob = (j: number) => {
    setJobIdx(j);
    reset(active, j);
  };

  const onKey = (e: KeyboardEvent) => {
    const n = TEAMS.length;
    const nx = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (nx < 0) return;
    e.preventDefault();
    pickTeam(nx);
    tabs.current[nx]?.focus();
  };

  // The foot names the tools in the pane beside the queue.
  const systems = [...new Set(desk.map((d) => (d.sys.name === "Terminal" ? "your CI" : d.sys.name)))];
  const up = upNow;
  const ended = queueDone && deskDone;
  const waiting = rows.filter((r) => r.item.hold && !r.approved && r.stage >= 3).length;
  // Approve in the Slack window does what Approve in the queue does.
  const onDesk = (e: MouseEvent) => {
    if (!ask || !(e.target as HTMLElement).closest("[data-cue='approve']")) return;
    const r = rows.find((x) => x.item.hold && !x.approved && x.stage >= 3 && linked(ask, x.item));
    if (r) approve(r.key);
  };

  return (
    <div className={s.wrap}>
      <div className={s.words}>{children}</div>
      <div ref={tablist} className={s.tabs} role="tablist" aria-label="Teams" onKeyDown={onKey}>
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
            onClick={() => pickTeam(i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="team-panel" className={s.panel} role="tabpanel" aria-labelledby={`team-tab-${team.id}`}>
        <ul className={s.jobs} role="list" key={team.id}>
          {team.jobs.map((j, i) => (
            <li key={j.title}>
              <button type="button" className={s.job} aria-pressed={i === jobIdx} onClick={() => pickJob(i)}>
                <span className={s.jobTitle}>{j.title}</span>{" "}
                <span className={s.jobText}>
                  <span>{j.does}</span> <span>{j.person}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div ref={space} className={s.workspace}>
          <div ref={surface} className={s.surface} data-still={still || undefined} aria-label={`Example work: ${job.title}`} role="region">
            <div className={s.sHead}>
              <span className={s.sStats} aria-hidden="true">
                <span>
                  <b>{count}</b> handled
                </span>
                <span data-warn={waiting > 0 || undefined}>
                  <b>{waiting}</b> waiting for a person
                </span>
              </span>
              {!still && (
                <button
                  type="button"
                  data-pause=""
                  className={s.pause}
                  onClick={() => (ended ? reset(active, jobIdx) : setPlaying((p) => !p))}
                  aria-label={ended ? "Replay the example" : playing ? "Pause the example" : "Play the example"}
                >
                  {ended ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <path d="M2.6 7a4.4 4.4 0 1 0 1.4-3.2M3.4 1.6v2.6H6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : playing ? (
                    <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                      <rect x="2" y="1.5" width="3" height="9" rx="1" fill="currentColor" />
                      <rect x="7" y="1.5" width="3" height="9" rx="1" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.6-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
                    </svg>
                  )}
                </button>
              )}
            </div>

            <ol ref={feed} className={s.feed} role="list">
              {rows.map((r) => {
                const holding = !!r.item.hold && !r.approved && r.stage >= 3;
                const status = r.stage < 1 ? "Arrived" : r.stage < 2 ? "Reading" : r.stage < 3 ? "Enriching" : holding ? "Waiting for a person" : r.stage < 4 ? "Routing" : r.approved ? "Approved" : "Done";
                return (
                  <li key={r.key} tabIndex={r.approved ? -1 : undefined} data-k={r.key} className={s.row} data-stage={r.stage} data-hold={holding || undefined} data-approved={r.approved || undefined}>
                    <div className={s.rowMain}>
                      <span className={s.who}>{r.item.who}</span>
                      <span className={s.what}>{r.item.what}</span>
                    </div>
                    <div className={s.rowWork} aria-hidden={r.stage < 2 || undefined}>
                      <span className={s.chip} data-k="facts" data-on={r.stage >= 2 || undefined}>
                        {r.item.facts}
                      </span>
                      <span className={s.chip} data-k="out" data-on={r.stage >= 3 || undefined}>
                        {r.item.out}
                      </span>
                    </div>
                    <div className={s.rowEnd}>
                      {holding ? (
                        <>
                          <span className={s.holdNote}>{r.item.hold}</span>
                          <button type="button" className={s.approve} onClick={(e) => approve(r.key, e.currentTarget)}>
                            Approve
                          </button>
                        </>
                      ) : (
                        <span className={s.status}>
                          {r.approved && <svg className={s.tick} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                          {r.stage >= 4 ? r.item.to : status}
                        </span>
                      )}
                    </div>
                    <span className={s.bar} aria-hidden="true">
                      <i style={{ "--p": r.stage / 4 } as CSSProperties} />
                    </span>
                  </li>
                );
              })}
            </ol>
            {/* The desk beside the list shows these tools, and is hidden from assistive technology. */}
            <p className="sr-only">
              <span>Touches {systems.join(", ")}.</span>
            </p>
            <p className="sr-only" role="status">
              <span>{said}</span>
            </p>
          </div>

          <div className={s.desk} aria-hidden="true">
            <div className={s.dTabs} style={{ "--n": desk.length } as CSSProperties}>
              {desk.map((d, i) => {
                const live = i === up && step > 0 && playing && !still && settled !== step;
                // The CRM window on a company record reads as one.
                const co = i === up && enrichedNow(d, subjects[step]);
                return (
                  <span key={i} className={s.dTab} data-up={i === up || undefined}>
                    <DeskMark d={d} />
                    <span>
                      <b>{d.sys.name}</b>
                      <small data-live={live || undefined}>
                        {i === askAt && askYou ? "Approved by you" : i === askAt && askHeld ? "Waiting for approval" : live ? (co ? "Enriching the company" : d.doing) : co ? "Company enriched" : d.done}
                      </small>
                    </span>
                  </span>
                );
              })}
            </div>
            <div className={`${s.stage} ${c.hours}`} onClick={onDesk}>
              {[leaving, step].map((n, i) => {
                if (n === null || !desk.length) return null;
                const k = n % desk.length;
                const d = desk[k];
                const out = i === 0;
                const isAskUp = k === askAt && (askHeld || askYou);
                const who = enrichedNow(d, subjects[n]);
                const screen = isAskUp && askYou && mine ? mine : who ? enriched(who) : d.screen;
                const acts = isAskUp ? (askYou ? MINE : WAITING) : undefined;
                return (
                  <div key={`${job.title}-${n}`} className={s.layer} data-role={out ? "out" : n === 0 ? "rest" : "in"} data-ask={(isAskUp && askHeld) || undefined}>
                    <Director screen={screen} still={out || still || !playing || (n === 0 && !isAskUp)} pace={DESK_PACE} acts={acts} onDone={out ? undefined : () => setSettled(n)}>
                      <ScreenWindow bare sys={d.sys} screen={screen} />
                    </Director>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
