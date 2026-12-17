"use client";

import type { CSSProperties, ReactNode } from "react";
import { SlackMark } from "@/components/flows/SlackMark";
import { brand } from "@/config/brand";
import type { LogoSlug } from "@/content/logos";
import { Film, type ActDef, type Seek } from "../Film";
import { Logo } from "../parts";
import s from "./demo.module.css";

/*
 * /services/workflow-automation hero: a heating and air company's service
 * request workflow, in the builder. Three acts:
 *
 *   Run         one request runs through it: form, customer record, a
 *               branch on urgency, the job on the calendar, the estimate in
 *               QuickBooks. Each step shows what it passed on.
 *   Retry       QuickBooks answers "too many requests"; the step backs off
 *               and tries again with the same key, so no second estimate.
 *   Executions  the week's runs on record; the one that failed for good
 *               waits with its context for a named owner.
 */

type Node = { id: string; app: string; logo?: LogoSlug; slack?: boolean; title: string; x: number; y: number; out: [string, string][]; branch?: boolean };

const NODES: Node[] = [
  { id: "form", app: "Website form", title: "New request", x: 0, y: 1, out: [["name", "Alex M."], ["issue", "No heat, upstairs"], ["zip", "27609"]] },
  { id: "crm", app: "HubSpot", logo: "hubspot", title: "Find contact", x: 1, y: 1, out: [["contact", "Existing · since 2023"], ["system", "Gas furnace, 2016"], ["plan", "Comfort plan"]] },
  { id: "if", app: "If", title: "Urgent?", x: 2, y: 1, branch: true, out: [["rule", "No heat and below 40°F"], ["result", "true"], ["tonight", "34°F in Raleigh"]] },
  { id: "page", app: "Slack", slack: true, title: "Page on-call", x: 3, y: 0, out: [["channel", "#on-call"], ["tech", "Luis R. accepted"], ["eta", "7:40 PM"]] },
  { id: "cal", app: "Google Calendar", logo: "googlecalendar", title: "Book visit", x: 3, y: 2, out: [["skipped", "Urgent path taken"]] },
  { id: "qb", app: "QuickBooks", logo: "quickbooks", title: "Draft estimate", x: 4, y: 0, out: [["estimate", "EST-3318"], ["line", "After-hours diagnostic"], ["amount", "$149.00"]] },
];
const ORDER = ["form", "crm", "if", "page", "qb"];
const EDGES: [string, string, string?][] = [
  ["form", "crm"],
  ["crm", "if"],
  ["if", "page", "true"],
  ["if", "cal", "false"],
  ["page", "qb"],
];

const ATTEMPTS = [
  { n: 1, at: "7:31:08 PM", res: "429 Too Many Requests", wait: "Waiting 2 s" },
  { n: 2, at: "7:31:10 PM", res: "429 Too Many Requests", wait: "Waiting 4 s" },
  { n: 3, at: "7:31:14 PM", res: "200 OK · EST-3318 created", wait: "" },
];

const RUNS = [
  { at: "7:31 PM", what: "Service request · Alex M.", state: "Succeeded after retry", k: "retry", dur: "6.2 s" },
  { at: "6:58 PM", what: "Service request · Liesl G.", state: "Succeeded", k: "ok", dur: "2.1 s" },
  { at: "5:12 PM", what: "Service request · Tom W.", state: "Failed · with owner", k: "fail", dur: "1.4 s" },
  { at: "4:47 PM", what: "Maintenance renewal · Grace L.", state: "Succeeded", k: "ok", dur: "1.8 s" },
  { at: "3:05 PM", what: "Service request · Ben H.", state: "Succeeded", k: "ok", dur: "2.4 s" },
  { at: "1:40 PM", what: "Service request · Nadia F.", state: "Succeeded", k: "ok", dur: "2.0 s" },
  { at: "11:22 AM", what: "Maintenance renewal · Carl D.", state: "Succeeded after retry", k: "retry", dur: "5.7 s" },
  { at: "9:03 AM", what: "Service request · June O.", state: "Succeeded", k: "ok", dur: "1.9 s" },
];

const ACTS: ActDef[] = [
  { key: "run", label: "Run", caption: "One request, end to end", beats: ORDER.length + 1, delay: (b) => (b === 0 ? 500 : 420) },
  { key: "retry", label: "Retry", caption: "A failure, handled", beats: ATTEMPTS.length + 1, delay: (b) => (b === 0 ? 500 : 650) },
  { key: "executions", label: "Executions", caption: "Every run on record", beats: RUNS.length + 1, delay: (b) => (b === 0 ? 400 : 170) },
];

/* Tall enough on phones for the step list, its detail and "Run succeeded". */
const PHONE = 600;

export function WorkflowDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} workflow builder, demonstration: Thistlerock Heating & Air service requests`}
      acts={ACTS}
      product={brand.name}
      phoneHeight={PHONE}
      project={{ mark: "T", name: "Thistlerock Heating & Air", sub: "Service request · Raleigh, NC" }}
      tone={{ "--f-chrome-a": "#26302d", "--f-chrome-b": "#1a221f", "--f-accent": "#1f6f5c", "--f-focus": "#8fd3c0" } as CSSProperties}
      render={(act, beat, seek) => (act === 0 ? <Run beat={beat} seek={seek} /> : act === 1 ? <Retry beat={beat} /> : <Executions beat={beat} />)}
    />
  );
}

function Icon({ n }: { n: Node }) {
  if (n.slack) return <SlackMark size={16} />;
  if (n.logo) return <Logo slug={n.logo} size={16} />;
  if (n.id === "form")
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 2.5h9v11h-9zM6 6h4M6 8.5h4M6 11h2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3v4a3 3 0 0 0 3 3h7M10 7l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Node geometry on the canvas, in its own 0..1000 by 0..400 space; one unit
   down is one pixel, so H matches the card's CSS height. */
const X = (c: number) => 8 + c * 201;
const Y = (r: number) => 22 + r * 128;
const W = 185;
const H = 84;

function Canvas({ done, active, fail, seek, children }: { done: Set<string>; active?: string; fail?: string; seek?: Seek; children?: ReactNode }) {
  const at = (id: string) => NODES.find((n) => n.id === id)!;
  return (
    <div className={s.board}>
      <svg className={s.wires} viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
        {EDGES.map(([a, b]) => {
          const p = at(a);
          const q = at(b);
          const x1 = X(p.x) + W;
          const y1 = Y(p.y) + H / 2;
          const x2 = X(q.x);
          const y2 = Y(q.y) + H / 2;
          const mx = (x1 + x2) / 2;
          return <path key={a + b} d={`M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} data-on={done.has(b) ? "" : undefined} data-skip={b === "cal" ? "" : undefined} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <ol className={s.nodes} role="list">
        {NODES.map((n) => {
          const i = ORDER.indexOf(n.id);
          const state = fail === n.id ? "fail" : done.has(n.id) ? "done" : n.id === "cal" && done.has("page") ? "skip" : n.id === active ? "active" : "idle";
          const body = (
            <>
              <span className={s.nodeIcon} data-app={n.app}>
                <Icon n={n} />
              </span>
              <span className={s.nodeText}>
                <b>{n.title}</b>
                <span>{n.app}</span>
              </span>
              <span className={s.nodeState} aria-hidden="true" />
            </>
          );
          return (
            <li key={n.id} className={s.node} data-state={state} data-branch={n.branch ? "" : undefined} style={{ "--x": `${X(n.x) / 10}%`, "--y": `${(Y(n.y) / 400) * 100}%`, "--w": `${W / 10}%` } as CSSProperties}>
              {seek && i >= 0 ? (
                <button type="button" className={s.nodeBtn} onClick={() => seek(i + 1)} aria-label={`${n.title}, ${n.app}`}>
                  {body}
                </button>
              ) : (
                <span className={s.nodeBtn}>{body}</span>
              )}
              {n.id === "if" && (
                <span className={s.ports} aria-hidden="true">
                  <span>true</span>
                  <span>false</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {children}
    </div>
  );
}

function Toolbar() {
  return (
    <div className={s.toolbar} aria-hidden="true">
      <span className={s.active}>
        <i /> Active
      </span>
      <span>Saved 2 days ago · v7</span>
      <span className={s.tbBtn}>Test workflow</span>
    </div>
  );
}

function Run({ beat, seek }: { beat: number; seek: Seek }) {
  const done = new Set(ORDER.slice(0, Math.min(beat, ORDER.length)));
  const sel = NODES.find((n) => n.id === ORDER[Math.max(0, Math.min(beat, ORDER.length) - 1)])!;
  const finished = beat > ORDER.length;
  return (
    <div className={s.run}>
      <Canvas done={done} active={ORDER[beat]} seek={seek} />
      <Toolbar />
      <aside className={s.panel}>
        <p className={s.panelHead}>
          <span className={s.panelIcon}>
            <Icon n={sel} />
          </span>
          <b>{sel.title}</b>
          <span className={s.items}>{beat === 0 ? "Waiting" : "1 item"}</span>
        </p>
        <dl className={s.out}>
          {sel.out.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className={s.done} data-on={finished ? "" : undefined}>
          <b>Run succeeded</b> · 5 steps · 2.6 s
        </p>
      </aside>
    </div>
  );
}

function Retry({ beat }: { beat: number }) {
  const shown = Math.min(beat, ATTEMPTS.length);
  const ok = shown >= ATTEMPTS.length;
  const settled = beat > ATTEMPTS.length;
  return (
    <div className={s.run}>
      <Canvas done={new Set(ok ? ORDER : ORDER.slice(0, 4))} fail={ok ? undefined : "qb"} />
      <Toolbar />
      <aside className={s.panel}>
        <p className={s.panelHead}>
          <span className={s.panelIcon}>
            <Logo slug="quickbooks" size={16} />
          </span>
          <b>Draft estimate</b>
          <span className={s.items}>3 attempts</span>
        </p>
        <ol className={s.attempts} role="list">
          {ATTEMPTS.map((a, i) => (
            <li key={a.n} data-on={i < shown ? "" : undefined} data-ok={a.res.startsWith("200") ? "" : undefined}>
              <span className={s.attN}>Attempt {a.n}</span>
              <span className={s.attRes}>{a.res}</span>
              <span className={s.attWait}>{a.wait || a.at}</span>
            </li>
          ))}
        </ol>
        <div className={s.key} data-on={settled ? "" : undefined}>
          <span>Idempotency key</span>
          <code>req-88213-estimate</code>
          <p>Every attempt sent the same key, so QuickBooks kept one estimate, not three.</p>
        </div>
      </aside>
    </div>
  );
}

function Executions({ beat }: { beat: number }) {
  const rows = Math.min(beat, RUNS.length);
  const open = beat > RUNS.length;
  return (
    <div className={s.execs}>
      <div className={s.execTop}>
        <p>
          <b>Executions</b> · this week
        </p>
        <p className={s.counts}>
          <span>
            <b>412</b> runs
          </span>
          <span>
            <b>9</b> retried
          </span>
          <span>
            <b>3</b> failed, all with an owner
          </span>
        </p>
      </div>
      <div className={s.execBody}>
        <ol className={s.execList} role="list">
          {RUNS.map((r, i) => (
            <li key={r.at} data-on={i < rows ? "" : undefined} data-k={r.k} data-open={open && r.k === "fail" ? "" : undefined}>
              <span className={s.exAt}>{r.at}</span>
              <span className={s.exWhat}>{r.what}</span>
              <span className={s.exState}>{r.state}</span>
              <span className={s.exDur}>{r.dur}</span>
            </li>
          ))}
        </ol>
        <div className={s.fail} data-on={open ? "" : undefined}>
          <p className={s.failHead}>
            <b>5:12 PM · Service request · Tom W.</b>
          </p>
          <p className={s.failWhy}>HubSpot: two contacts share this phone number. The flow won’t guess which one.</p>
          <div className={s.failMsg}>
            <SlackMark size={14} />
            <span>
              Sent to <b>Erin B.</b>, office manager, with the form and both contacts. <b>Run again</b> once merged.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
