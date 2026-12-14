"use client";

import type { CSSProperties, ReactNode } from "react";
import { ease, span } from "../live/hooks";
import { Mark, c01, typed } from "./kit";
import s from "./teams.module.css";

/*
 * Eighteen small agents, one per job on the original "Where it helps"
 * cards. Each shows that agent's actual work, drawn from progress p (0..1);
 * p = 1 is the designed still: the finished piece of work.
 */

type P = { p: number };
const w = (p: number, a: number, b: number) => ease(span(p, a, b));
const fade = (t: number): CSSProperties => ({ opacity: t, transform: `translateY(${(1 - t) * 5}px)` });

function Field({ k, v, t }: { k: string; v: string; t: number }) {
  return (
    <span className={s.field}>
      <em>{k}</em>
      <b>{typed(v, t) || " "}</b>
    </span>
  );
}

/* ---- Sales --------------------------------------------------------------- */

function Inbound({ p }: P) {
  const score = Math.round(82 * w(p, 0.45, 0.75));
  const booked = w(p, 0.8, 0.95);
  return (
    <div className={s.inbound}>
      <div className={s.form}>
        <span className={s.formH}>Inquiry · web form</span>
        <Field k="Company" v="Halden Logistics" t={span(p, 0, 0.12)} />
        <Field k="Team size" v="240" t={span(p, 0.1, 0.16)} />
        <Field k="Need" v="Dispatch portal" t={span(p, 0.16, 0.28)} />
      </div>
      <div className={s.scoreBox}>
        <svg viewBox="0 0 40 40" className={s.ring}>
          <circle cx="20" cy="20" r="16" />
          <circle cx="20" cy="20" r="16" pathLength={100} strokeDasharray={`${score} 100`} data-fill="" />
        </svg>
        <span className={s.scoreN}>{score}</span>
        <span className={s.scoreL}>{score > 70 ? "fit · high" : "scoring"}</span>
      </div>
      <div className={s.enrich}>
        {["logistics", "EU and UK", "CRM: none"].map((c, k) => (
          <span key={c} className={s.chip} style={fade(w(p, 0.28 + k * 0.06, 0.38 + k * 0.06))}>
            {c}
          </span>
        ))}
      </div>
      <div className={s.booked} style={fade(booked)}>
        <Mark state="ok" /> Booked with the enterprise rep · Thu 10:30
      </div>
    </div>
  );
}

function Research({ p }: P) {
  const src = ["halden.example", "annual filing", "news · 2 items"];
  const sections = [
    ["Company", 0.36, [86, 64]],
    ["Recent", 0.56, [92, 48]],
    ["Ask about", 0.74, [78, 58]],
  ] as const;
  return (
    <div className={s.research}>
      <ul className={s.sources}>
        {src.map((x, k) => {
          const t = w(p, k * 0.12, k * 0.12 + 0.14);
          return (
            <li key={x} data-on={t > 0.5 || undefined}>
              <sup>{k + 1}</sup>
              {x}
              <i style={{ transform: `scaleX(${t})` }} />
            </li>
          );
        })}
      </ul>
      <div className={s.page}>
        <span className={s.pageH}>Brief · Halden Logistics</span>
        {sections.map(([h, a, lines], k) => (
          <div key={h} className={s.sect} style={{ opacity: c01((p - a) * 8) }}>
            <em>
              {h}
              <sup>{k + 1}</sup>
            </em>
            {lines.map((len, j) => (
              <i key={j} style={{ width: `${len}%`, transform: `scaleX(${w(p, a + j * 0.05, a + 0.1 + j * 0.05)})` }} />
            ))}
          </div>
        ))}
        <span className={s.draft} style={fade(w(p, 0.9, 1))}>
          Draft · the rep edits it
        </span>
      </div>
    </div>
  );
}

function FollowUp({ p }: P) {
  const notes = ["wants a pilot in Q2", "needs single sign-on", "ops owns the budget"];
  const mail = "Thanks for today. As agreed: a Q2 pilot, single sign-on confirmed first, and a budget review with ops next week.";
  return (
    <div className={s.follow}>
      <div className={s.notes}>
        <span className={s.formH}>Call notes</span>
        {notes.map((n, k) => (
          <span key={n} data-hl={p > 0.3 + k * 0.18 && p < 0.48 + k * 0.18 ? "" : undefined}>
            – {n}
          </span>
        ))}
      </div>
      <div className={s.mail}>
        <span className={s.formH}>Recap draft · your tone</span>
        <p>
          {typed(mail, span(p, 0.25, 0.85))}
          {p < 0.86 && p > 0.2 ? <span className={s.caret} /> : null}
        </p>
        <span className={s.sendRow} style={{ opacity: c01((p - 0.86) * 8) }}>
          <span className={s.sendBtn}>Send</span>
          <span className={s.waitTag}>waits for the rep</span>
        </span>
      </div>
    </div>
  );
}

/* ---- Support ------------------------------------------------------------- */

const TICKETS = [
  { t: "Charged twice for March", tag: "billing · normal", q: 0 },
  { t: "App crashes at login", tag: "technical · high", q: 1 },
  { t: "Checkout down for everyone", tag: "outage · urgent", q: 2 },
];
function Triage({ p }: P) {
  const queues = ["Billing", "Technical", "Urgent"];
  const landed = TICKETS.map((_, k) => span(p, k * 0.28, k * 0.28 + 0.3) >= 1);
  return (
    <div className={s.triage}>
      <div className={s.inbox}>Inbox · {TICKETS.length - landed.filter(Boolean).length} waiting</div>
      {TICKETS.map((x, k) => {
        const t = span(p, k * 0.28, k * 0.28 + 0.3);
        if (t <= 0 || t >= 1) return null;
        const drop = ease(span(t, 0.55, 1));
        const qx = 16.6 + x.q * 33.3;
        return (
          <span key={x.t} className={s.ticket} style={{ left: `${50 + (qx - 50) * drop}%`, top: `${14 + drop * 46}%`, opacity: c01(t * 6) * (1 - span(t, 0.9, 1)) }}>
            <b>{x.t}</b>
            <em style={{ opacity: c01((t - 0.25) * 6) }}>{x.tag}</em>
          </span>
        );
      })}
      <div className={s.queues}>
        {queues.map((q, k) => {
          const hits = TICKETS.filter((x, j) => x.q === k && landed[j]);
          return (
            <span key={q} data-q={k} data-hit={hits.length > 0 || undefined}>
              <em>{q}</em>
              <b>{(k === 2 ? 0 : 3 + k) + hits.length}</b>
              <i>{hits.length ? hits[hits.length - 1].t : "\u00a0"}</i>
            </span>
          );
        })}
      </div>
      <span className={s.why} style={{ opacity: landed[2] ? 1 : 0 }}>
        Why urgent: “for everyone” + checkout errors spiking
      </span>
    </div>
  );
}

function Grounded({ p }: P) {
  const hl = w(p, 0.18, 0.42);
  return (
    <div className={s.grounded}>
      <span className={s.ask}>Can I still get a refund after 40 days?</span>
      <div className={s.kb}>
        <span className={s.formH}>refunds.md · §2</span>
        <p>
          <mark style={{ backgroundSize: `${hl * 100}% 100%` }}>Refunds are available within 30 days of purchase.</mark> Exceptions need a team lead.
        </p>
      </div>
      <div className={s.reply} style={fade(w(p, 0.45, 0.6))}>
        {typed("Our policy allows refunds within 30 days [1]. I've asked a team lead about an exception for you.", span(p, 0.48, 0.82))}
      </div>
      <span className={s.waitTag} style={{ opacity: c01((p - 0.84) * 8) }}>
        Exception · awaiting approval
      </span>
    </div>
  );
}

function Context({ p }: P) {
  const panels = [
    { h: "Orders", rows: ["#88412 · Pro upgrade · paid", "#87120 · Starter · paid"] },
    { h: "Plan", rows: ["Pro · annual · renews 2 Mar"] },
    { h: "History", rows: ["upgraded 2 days ago · 1 earlier ticket"] },
  ];
  return (
    <div className={s.context}>
      <div className={s.tk}>
        <span className={s.mono}>#5512</span>
        <b>Where is my upgrade?</b>
        <span className={s.lock}>read-only</span>
      </div>
      <div className={s.panels}>
        {panels.map((x, k) => {
          const t = w(p, 0.1 + k * 0.22, 0.32 + k * 0.22);
          return (
            <div key={x.h} className={s.pnl} style={{ opacity: t, transform: `translateX(${(1 - t) * 18}px)` }}>
              <em>{x.h}</em>
              {x.rows.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---- Operations ---------------------------------------------------------- */

const FIELDS = [
  ["Supplier", "Varnholt GmbH", 0.99],
  ["Invoice no.", "VH-7781", 0.98],
  ["Total", "4,120.00 EUR", 0.97],
  ["Due", "14 Jan", 0.95],
  ["VAT ID", "DE 81··· 042", 0.61],
] as const;
function Intake({ p }: P) {
  const scan = w(p, 0, 0.55);
  return (
    <div className={s.intake}>
      <div className={s.pdf}>
        <span className={s.pdfH}>invoice.pdf</span>
        {[70, 50, 84, 40, 62, 76, 30].map((l, k) => (
          <i key={k} style={{ width: `${l}%` }} data-hit={scan > (k + 1) / 8 || undefined} />
        ))}
        <span className={s.scanline} style={{ top: `${12 + scan * 80}%`, opacity: p < 0.58 ? 1 : 0 }} />
      </div>
      <ul className={s.fields}>
        {FIELDS.map(([k, v, conf], j) => {
          const t = w(p, 0.1 + j * 0.1, 0.2 + j * 0.1);
          const low = conf < 0.8;
          return (
            <li key={k} style={{ opacity: t }} data-low={low || undefined}>
              <em>{k}</em>
              <b>{v}</b>
              <i>{low ? "review" : conf.toFixed(2)}</i>
            </li>
          );
        })}
      </ul>
      <span className={s.schemaTag} style={{ opacity: c01((p - 0.78) * 6) }}>
        schema ✓ · 4 written to ERP · 1 to review
      </span>
    </div>
  );
}

function Dispatch({ p }: P) {
  const techs = [
    { id: "A", x: 13, y: 20, skill: true, near: false },
    { id: "B", x: 64, y: 70, skill: true, near: true },
    { id: "C", x: 86, y: 18, skill: false, near: true },
  ];
  const job = { x: 46, y: 46 };
  const pick = p > 0.62;
  const route = w(p, 0.62, 0.85);
  return (
    <div className={s.dispatch}>
      <div className={s.map}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0 40 H100 M0 78 H100 M30 0 V100 M72 0 V100" className={s.road} vectorEffect="non-scaling-stroke" />
          {techs.map((t, k) => {
            const on = p > 0.12 + k * 0.12;
            return <line key={t.id} x1={job.x} y1={job.y} x2={t.x} y2={t.y} className={s.cand} data-on={on || undefined} data-out={(pick && t.id !== "B") || undefined} vectorEffect="non-scaling-stroke" />;
          })}
          <path d={`M${job.x} ${job.y} H72 V70 H64`} className={s.route} pathLength={100} strokeDasharray={`${route * 100} 100`} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className={s.jobPin} style={{ left: `${job.x}%`, top: `${job.y}%` }}>
          Boiler repair
        </span>
        {techs.map((t, k) => (
          <span key={t.id} className={s.tech} data-pick={(pick && t.id === "B") || undefined} data-out={(pick && t.id !== "B") || undefined} style={{ left: `${t.x}%`, top: `${t.y}%` }}>
            {t.id}
            <em style={{ opacity: p > 0.2 + k * 0.12 ? 1 : 0 }}>
              {t.id === "A" ? "too far" : t.id === "C" ? "no skill" : "skilled · near"}
            </em>
          </span>
        ))}
      </div>
      <div className={s.confirm} style={fade(w(p, 0.82, 0.96))}>
        <Mark state="ok" /> Tech B confirmed by SMS · arrives 14:20
      </div>
    </div>
  );
}

const RECON = [
  ["INV-301", "980.00", "980.00"],
  ["INV-302", "2,315.50", "2,315.50"],
  ["INV-303", "1,240.00", "1,204.00"],
  ["INV-304", "610.00", "610.00"],
];
function Recon({ p }: P) {
  const scan = w(p, 0.05, 0.8);
  return (
    <div className={s.recon}>
      <div className={s.rHead}>
        <span>Record</span>
        <span>ERP</span>
        <span />
        <span>Sheet</span>
      </div>
      {RECON.map(([id, a, b], k) => {
        const done = scan * RECON.length > k + 0.6;
        const bad = a !== b;
        return (
          <div key={id} className={s.rRow} data-s={done ? (bad ? "bad" : "ok") : undefined} data-cur={!done && scan * RECON.length > k ? "" : undefined}>
            <span className={s.mono}>{id}</span>
            <b>{a}</b>
            <i>{done ? (bad ? "≠" : "=") : ""}</i>
            <b>{b}</b>
          </div>
        );
      })}
      <span className={s.flagTag} style={{ opacity: c01((p - 0.82) * 6) }}>
        1 mismatch flagged to its owner · nothing auto-corrected
      </span>
    </div>
  );
}

/* ---- Finance ------------------------------------------------------------- */

function Invoice({ p }: P) {
  const docs = [
    { h: "Invoice", qty: "42", amt: "8,400.00" },
    { h: "PO", qty: "42", amt: "8,400.00" },
    { h: "Receipt", qty: "40", amt: "—" },
  ];
  const m1 = w(p, 0.2, 0.42);
  const m2 = w(p, 0.42, 0.62);
  const ex = p > 0.62;
  return (
    <div className={s.invoice}>
      <div className={s.docs3}>
        {docs.map((d, k) => (
          <div key={d.h} className={s.doc3} style={fade(w(p, k * 0.07, 0.15 + k * 0.07))}>
            <em>{d.h}</em>
            <span data-row="amt" data-m={m1 > 0.9 && k < 2 ? "" : undefined}>
              {d.amt}
            </span>
            <span data-row="qty" data-m={m2 > 0.9 ? (ex && k !== 1 ? "bad" : "") : undefined}>
              {d.qty} units
            </span>
          </div>
        ))}
        <span className={s.link} data-row="amt" style={{ transform: `scaleX(${m1})` }} />
        <span className={s.link} data-row="qty" data-bad={ex || undefined} style={{ transform: `scaleX(${m2})` }} />
      </div>
      <p className={s.explain} style={fade(w(p, 0.64, 0.8))}>
        Exception: invoice bills 42 units, receipt shows 40.
      </p>
      <span className={s.waitTag} style={{ opacity: c01((p - 0.84) * 8) }}>
        Payment run · needs sign-off
      </span>
    </div>
  );
}

function Collections({ p }: P) {
  const accts = [
    { n: "Lumen Freight", late: "7 days late", tone: "friendly", day: 1 },
    { n: "Ostrava Tile", late: "21 days late", tone: "firm", day: 3 },
    { n: "Brindlemoor", late: "sensitive account", tone: "", day: -1 },
  ];
  return (
    <div className={s.collect}>
      <div className={s.days}>
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, k) => {
          const sched = accts.find((a) => a.day === k);
          const on = sched && p > 0.3 + accts.indexOf(sched) * 0.25;
          return (
            <span key={d} data-on={on || undefined}>
              {d}
              <i />
            </span>
          );
        })}
      </div>
      {accts.map((a, k) => {
        const t = span(p, 0.1 + k * 0.25, 0.3 + k * 0.25);
        return (
          <div key={a.n} className={s.acct} data-cur={t > 0 && t < 1 ? "" : undefined} data-manual={!a.tone || undefined}>
            <b>{a.n}</b>
            <em>{a.late}</em>
            <span style={{ opacity: c01(t * 3) }}>{a.tone ? `${a.tone} reminder drafted` : "kept manual"}</span>
          </div>
        );
      })}
    </div>
  );
}

function Close({ p }: P) {
  const items = [
    ["Bank balances", "3 of 3 pulled"],
    ["Receivables aging", "pulled"],
    ["Accruals", "12 listed"],
    ["Card statements", "pulled"],
    ["Varnholt bank statement", "missing"],
  ] as const;
  const ready = items.filter((_, k) => p > 0.12 + k * 0.15).length;
  return (
    <div className={s.close}>
      <ul className={s.checklist}>
        {items.map(([a, b], k) => {
          const done = p > 0.12 + k * 0.15;
          const miss = b === "missing";
          return (
            <li key={a} data-s={done ? (miss ? "miss" : "ok") : undefined}>
              <Mark state={done ? (miss ? "fail" : "ok") : "idle"} />
              <span>{a}</span>
              <em>{done ? b : ""}</em>
            </li>
          );
        })}
      </ul>
      <div className={s.closeFoot}>
        <span className={s.mono}>March close · {Math.min(ready, 4) + 9} of 14 ready</span>
        <span className={s.waitTag} style={{ opacity: c01((p - 0.86) * 8) }}>
          the controller closes
        </span>
      </div>
    </div>
  );
}

/* ---- Legal --------------------------------------------------------------- */

function Contract({ p }: P) {
  const clauses = [
    ["§3", "Term", false],
    ["§5", "Payment", false],
    ["§7.2", "Liability cap", true],
    ["§9", "Confidentiality", false],
    ["§11", "Renewal", true],
  ] as const;
  const scan = w(p, 0.05, 0.75);
  const devs = clauses.filter(([, , d], k) => d && scan * 5 > k + 0.6);
  return (
    <div className={s.contract}>
      <ol className={s.clauses}>
        {clauses.map(([n, t, d], k) => {
          const seen = scan * 5 > k + 0.6;
          return (
            <li key={n} data-dev={(d && seen) || undefined} data-cur={!seen && scan * 5 > k ? "" : undefined} data-seen={seen || undefined}>
              <span className={s.mono}>{n}</span>
              <b>{t}</b>
              <i />
            </li>
          );
        })}
      </ol>
      <div className={s.devs}>
        <span className={s.formH}>Against your playbook</span>
        {devs.map(([n]) => (
          <span key={n} className={s.dev}>
            {n === "§7.2" ? "§7.2 cap is uncapped for data claims; playbook caps at fees" : "§11 renews for 24 months; playbook allows 12"}
          </span>
        ))}
        <span className={s.waitTag} style={{ opacity: c01((p - 0.84) * 8) }}>
          counsel decides each change
        </span>
      </div>
    </div>
  );
}

function Policy({ p }: P) {
  return (
    <div className={s.policy}>
      <span className={s.ask} style={fade(w(p, 0, 0.08))}>
        Can I expense a desk chair for home?
      </span>
      <span className={s.ans} style={fade(w(p, 0.12, 0.22))}>
        {typed("Yes, once a year up to the home-office limit.", span(p, 0.14, 0.34))}
        <i style={{ opacity: c01((p - 0.34) * 8) }}>Expenses policy · §4.3</i>
      </span>
      <span className={s.ask} style={fade(w(p, 0.46, 0.54))}>
        Can I bring my dog to the office?
      </span>
      <span className={s.ans} data-decline="" style={fade(w(p, 0.6, 0.7))}>
        {typed("No policy covers this, so I won't guess.", span(p, 0.62, 0.8))}
        <i style={{ opacity: c01((p - 0.82) * 8) }}>escalated to the people team</i>
      </span>
    </div>
  );
}

function Evidence({ p }: P) {
  const srcs = ["Cloud logs", "Ticketing", "Storage"];
  const files = [
    ["access-logs-q3.json", "3f9a"],
    ["change-tickets.csv", "b21c"],
    ["backup-report.pdf", "7e04"],
    ["key-rotation.json", "c9d1"],
  ];
  return (
    <div className={s.evidence}>
      <div className={s.srcCol}>
        {srcs.map((x, k) => (
          <span key={x} data-on={p > 0.08 + k * 0.18 && p < 0.86 ? "" : undefined}>
            {x}
          </span>
        ))}
      </div>
      <div className={s.flight}>
        {files.map((f, k) => {
          const t = span(p, 0.1 + k * 0.16, 0.26 + k * 0.16);
          return t > 0 && t < 1 ? (
            <i key={f[0]} style={{ left: `${t * 100}%`, top: `${20 + (k % 3) * 30}%`, opacity: 1 - t * 0.4 }} />
          ) : null;
        })}
      </div>
      <div className={s.folder}>
        <span className={s.formH}>Q3 audit · manifest.json</span>
        {files.map(([n, h], k) => (
          <span key={n} className={s.mf} style={{ opacity: p > 0.26 + k * 0.16 ? 1 : 0.12 }}>
            <b>{n}</b>
            <i>sha {h}…</i>
          </span>
        ))}
        <span className={s.waitTag} style={{ opacity: c01((p - 0.88) * 8) }}>
          compliance reviews before sharing
        </span>
      </div>
    </div>
  );
}

/* ---- Engineering --------------------------------------------------------- */

function Tools({ p }: P) {
  const m = w(p, 0.25, 0.7);
  const rows = [
    ["RQ-88", "Brindlemoor", "Open"],
    ["RQ-87", "Varnholt", "Approved"],
    ["RQ-86", "Lumen", "Blocked"],
    ["RQ-85", "Ostrava", "Approved"],
  ];
  return (
    <div className={s.tools} style={{ "--m": m } as CSSProperties}>
      <div className={s.tBar}>
        <span className={s.tabSheet} style={{ opacity: 1 - m }}>requests_FINAL_v3.xlsx</span>
        <span className={s.tabApp} style={{ opacity: m }}>
          <b>Requests</b>
          <span className={s.searchMini}>Search…</span>
          <span className={s.filter}>Open</span>
          <span className={s.filter}>Mine</span>
        </span>
      </div>
      <div className={s.grid} data-app={m > 0.5 || undefined}>
        {rows.map((r) => (
          <div key={r[0]} className={s.gRow}>
            <span className={s.mono}>{r[0]}</span>
            <span>{r[1]}</span>
            <b data-s={m > 0.5 ? r[2] : undefined}>{r[2]}</b>
          </div>
        ))}
      </div>
      <span className={s.schemaTag} style={{ opacity: c01((p - 0.8) * 6) }}>
        Postgres · role-based access · your repo
      </span>
    </div>
  );
}

function Feature({ p }: P) {
  const q = "orders delayed this week";
  const flag = p > 0.86;
  return (
    <div className={s.feature}>
      <div className={s.searchBar}>
        <span className={s.spark2}>✦</span>
        {typed(q, span(p, 0, 0.22)) || " "}
      </div>
      <div className={s.sum} style={fade(w(p, 0.26, 0.4))}>
        <em>Summary from your data</em>
        <span>12 orders delayed, 9 from one carrier lane.</span>
        <span>3 have customer tickets open.</span>
      </div>
      <div className={s.ci}>
        <span className={s.mono}>evals in CI</span>
        <span className={s.ciBar}>
          <i style={{ transform: `scaleX(${w(p, 0.45, 0.8) * 0.96})` }} />
        </span>
        <span className={s.mono}>{Math.round(48 * w(p, 0.45, 0.8))}/50</span>
      </div>
      <div className={s.flagRow}>
        <span className={s.toggle} data-on={flag || undefined}>
          <i />
        </span>
        <span>{flag ? "ai-summary · on for staff" : "ai-summary · off"}</span>
      </div>
    </div>
  );
}

function Layer({ p }: P) {
  const fields = [
    ["id", "string", "\"o_48213\"", true],
    ["total", "number", "1240.00", true],
    ["currency", "\"EUR\" | \"USD\"", "\"EUR\"", true],
    ["customer", "string", "— missing", false],
  ] as const;
  const bad = p > 0.62;
  return (
    <div className={s.layer}>
      <div className={s.contractH}>
        <span className={s.mono}>POST /hooks/orders</span>
        <span className={s.status} data-s={p > 0.66 ? "bad" : p > 0.05 ? "run" : undefined}>
          {p > 0.66 ? "422 · held" : "validating"}
        </span>
      </div>
      <ul className={s.typeList}>
        {fields.map(([k, t, v, ok], j) => {
          const chk = p > 0.15 + j * 0.13;
          return (
            <li key={k} data-s={chk ? (ok ? "ok" : "bad") : undefined}>
              <span className={s.mono}>{k}:</span>
              <em>{t}</em>
              <b>{chk ? v : ""}</b>
            </li>
          );
        })}
      </ul>
      <div className={s.dlq} style={fade(w(p, 0.68, 0.82))}>
        <span>Held in dead-letter queue · nothing half-written</span>
        <span className={s.waitTag} style={{ opacity: bad && p > 0.84 ? 1 : 0 }}>
          alert to the integration owner
        </span>
      </div>
    </div>
  );
}

export const AGENTS: Record<string, (props: P) => ReactNode> = {
  "Inbound qualification": Inbound,
  "Research briefs": Research,
  "Follow-up drafting": FollowUp,
  "Triage and routing": Triage,
  "Grounded answers": Grounded,
  "Account context": Context,
  "Document intake": Intake,
  "Scheduling and dispatch": Dispatch,
  Reconciliation: Recon,
  "Invoice matching": Invoice,
  "Collections nudges": Collections,
  "Close prep": Close,
  "Contract review": Contract,
  "Policy questions": Policy,
  "Evidence collection": Evidence,
  "Internal tools": Tools,
  "AI features in your product": Feature,
  "Integration layer": Layer,
};
