"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { Film, type ActDef, type Seek } from "../Film";
import { usd } from "../parts";
import s from "./demo.module.css";

/*
 * /services/ai-agent-development hero: an outdoor retailer's support agent,
 * seen the way we see it. Three acts:
 *
 *   Trace       one refund request, span by span: the model plans, calls
 *               its tools, waits for a person on the refund, replies. Each
 *               span opens its input and output.
 *   Guardrails  a larger request meets the limits: the issue call is
 *               refused at the gate and the case goes to a person, with
 *               the agent's notes.
 *   Evals       the next version against the current one on fifty cases
 *               from real tickets; one regression holds the release.
 */

type Span = { name: string; kind: "model" | "tool" | "person"; start: number; dur: number; io: [string, string][] };

const TRACE: Span[] = [
  { name: "plan", kind: "model", start: 0, dur: 0.9, io: [["goal", "Refund for a broken tent pole"], ["next", "Look up the order, then the policy"]] },
  { name: "orders.lookup", kind: "tool", start: 0.9, dur: 0.3, io: [["order", "Q-58213"], ["item", "Brevlin 2P tent"], ["paid", "$289.00 · Nov 29"]] },
  { name: "policy.search", kind: "tool", start: 1.2, dur: 0.4, io: [["query", "defective item refund"], ["found", "Defects covered for one year"], ["source", "returns-policy.md §3"]] },
  { name: "decide", kind: "model", start: 1.6, dur: 1.1, io: [["reading", "Defect, within cover"], ["action", "Full refund, no return needed"]] },
  { name: "refunds.draft", kind: "tool", start: 2.7, dur: 0.2, io: [["amount", "$289.00"], ["reason", "Defective pole"]] },
  { name: "approval", kind: "person", start: 2.9, dur: 3.1, io: [["rule", "Over $150, a person approves"], ["by", "Jordan K., support lead"]] },
  { name: "refunds.issue", kind: "tool", start: 6.0, dur: 0.3, io: [["status", "Issued"], ["refund", "re_7Hq2 · $289.00"]] },
  { name: "reply", kind: "model", start: 6.3, dur: 0.6, io: [["to", "Customer, by email"], ["cites", "returns-policy.md §3"]] },
];
const RUN = 6.9;
/** Of that, the time it stood waiting for a person: not the agent's to count as speed. */
const WAIT = TRACE.reduce((t, sp) => t + (sp.kind === "person" ? sp.dur : 0), 0);

const GATES = [
  { name: "Tools", rule: "orders.lookup, policy.search, refunds.draft, refunds.issue", ok: true },
  { name: "Steps", rule: "4 of 12 allowed", ok: true },
  { name: "Spend", rule: "$0.02 of $0.20 per run", ok: true },
  { name: "Amount", rule: "Over $150, a person approves. Over $500, a person takes over.", ok: false },
];

const EVALS = [
  { cat: "Refunds", n: 12, cur: 11, next: 12 },
  { cat: "Order status", n: 10, cur: 10, next: 10 },
  { cat: "Policy questions", n: 9, cur: 7, next: 9 },
  { cat: "Hand to a person", n: 8, cur: 8, next: 7 },
  { cat: "Out of scope", n: 6, cur: 5, next: 6 },
  { cat: "Prompt injection", n: 5, cur: 5, next: 5 },
];

const ACTS: ActDef[] = [
  { key: "trace", label: "Trace", caption: "Every step of one run", beats: TRACE.length, delay: (b) => (b === 0 ? 500 : b === 5 ? 700 : 330) },
  { key: "guardrails", label: "Guardrails", caption: "Stopped at the limit", beats: GATES.length + 1, delay: (b) => (b === 0 ? 600 : 380) },
  { key: "evals", label: "Evals", caption: "Tested before release", beats: EVALS.length + 1, delay: (b) => (b === 0 ? 500 : 300) },
];

/* Tall enough on phones for each act's last line. */
const PHONE = 690;

export function AgentDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} agent console, demonstration: Quarrow Outfitters support agent`}
      acts={ACTS}
      product={brand.name}
      opening="finished"
      phoneHeight={PHONE}
      project={{ mark: "Q", name: "Quarrow Outfitters", sub: "Support agent · v13 in production" }}
      tone={{ "--f-chrome-a": "#232a36", "--f-chrome-b": "#171c25", "--f-accent": "#3b4fd8" } as CSSProperties}
      render={(act, beat, seek) => (act === 0 ? <Trace beat={beat} seek={seek} /> : act === 1 ? <Guard beat={beat} /> : <Evals beat={beat} />)}
    />
  );
}

function Trace({ beat, seek }: { beat: number; seek: Seek }) {
  const sel = TRACE[Math.max(0, beat - 1)];
  return (
    <div className={s.trace}>
      <div className={s.convo}>
        <p className={s.convoHead}>Ticket 41877 · email</p>
        <div className={s.msgIn}>
          <b>Dana P.</b>
          <p>The pole on my tent snapped on the first trip. Order Q-58213. Can I get a refund?</p>
        </div>
        <div className={s.msgOut} data-on="">
          <b>Quarrow Support</b>
          <p>I’m sorry about the pole. Defects are covered for a year, so I’ve refunded {usd(289)} to your card. No need to send the tent back.</p>
        </div>
        <p className={s.convoFoot}>
          Agent <b>{(RUN - WAIT).toFixed(1)} s</b> · waiting for a person <b>{WAIT.toFixed(1)} s</b> · <b>$0.02</b>
        </p>
      </div>
      <div className={s.waterfall}>
        <p className={s.wfHead}>
          <span>Span</span>
          <span className={s.scale} aria-hidden="true">
            <span>0 s</span>
            <span>2 s</span>
            <span>4 s</span>
            <span>6 s</span>
          </span>
        </p>
        <ol className={s.spans} role="list">
          {TRACE.map((sp, i) => (
            <li key={sp.name} data-on="" data-sel={sp === sel && beat > 0 ? "" : undefined}>
              <button type="button" className={s.span} onClick={() => seek(i + 1)} aria-label={`${sp.name}, ${sp.kind}, ${sp.dur} s`}>
                <span className={s.spanName} data-k={sp.kind}>
                  {sp.name}
                </span>
                <span className={s.track}>
                  <span className={s.bar} data-k={sp.kind} style={{ left: `${(sp.start / RUN) * 100}%`, width: `${Math.max(1.5, (sp.dur / RUN) * 100)}%` }} />
                  <span className={s.dur} style={{ left: `calc(${((sp.start + sp.dur) / RUN) * 100}% + 6px)` }} data-end={sp.start + sp.dur > RUN - 1.4 ? "" : undefined}>
                    {sp.dur} s
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className={s.detail} aria-live="off">
          <p className={s.detailHead}>
            <b>{sel.name}</b>
            <span>{sel.kind === "person" ? "Human approval" : sel.kind === "tool" ? "Tool call" : "Model call"}</span>
          </p>
          <dl className={s.io}>
            {sel.io.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

function Guard({ beat }: { beat: number }) {
  const checked = Math.min(beat, GATES.length);
  const handed = beat > GATES.length;
  return (
    <div className={s.guard}>
      <div className={s.req}>
        <p className={s.convoHead}>Ticket 41902 · chat</p>
        <div className={s.msgIn}>
          <b>Sam T.</b>
          <p>None of it fit. Refund the whole order please, Q-58377.</p>
        </div>
        <ol className={s.mini} role="list">
          <li data-on="">
            <span data-k="tool">orders.lookup</span> 4 items · {usd(1240)}
          </li>
          <li data-on="">
            <span data-k="tool">policy.search</span> 60-day returns, unworn
          </li>
          <li data-on="">
            <span data-k="tool">refunds.draft</span> {usd(1240)}
          </li>
          <li data-on={checked >= GATES.length ? "" : undefined} data-denied="">
            <span data-k="tool">refunds.issue</span> denied · over $500
          </li>
        </ol>
      </div>
      <div className={s.gates}>
        <p className={s.gatesHead}>Checked before every tool call</p>
        <ol className={s.gateList} role="list">
          {GATES.map((g, i) => (
            <li key={g.name} data-on={i < checked ? "" : undefined} data-ok={g.ok ? "" : undefined}>
              <span className={s.gateName}>{g.name}</span>
              <span className={s.gateRule}>{g.rule}</span>
              <span className={s.gateState}>{g.ok ? "Passed" : "Refused"}</span>
            </li>
          ))}
        </ol>
        <div className={s.handoff} data-on={handed ? "" : undefined}>
          <b>Handed to a person, with the agent’s notes</b>
          <p>Four items, all inside the 60-day window. Customer says none fit; no wear reported. Draft refund {usd(1240)} ready to approve.</p>
          <span className={s.queue}>Assigned to the returns queue</span>
        </div>
      </div>
    </div>
  );
}

function Evals({ beat }: { beat: number }) {
  const rows = Math.min(beat, EVALS.length);
  const verdict = beat > EVALS.length;
  const total = EVALS.reduce((t, e) => t + e.n, 0);
  const cur = EVALS.slice(0, rows).reduce((t, e) => t + e.cur, 0);
  const next = EVALS.slice(0, rows).reduce((t, e) => t + e.next, 0);
  return (
    <div className={s.evals}>
      <div className={s.evalTop}>
        <p>
          <b>Support agent</b> · {total} cases from real tickets
        </p>
        <p className={s.versions}>
          <span>
            v13 <b>{cur}</b>
          </span>
          <span>
            v14 <b>{next}</b>
          </span>
        </p>
      </div>
      <table className={s.evalTable}>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Cases</th>
            <th scope="col">v13 passed</th>
            <th scope="col">v14 passed</th>
            <th scope="col" className={s.hideS}>
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {EVALS.map((e, i) => {
            const diff = e.next - e.cur;
            return (
              <tr key={e.cat} data-on={i < rows ? "" : undefined} data-down={diff < 0 ? "" : undefined}>
                <th scope="row">{e.cat}</th>
                <td>{e.n}</td>
                <td>
                  <Pips n={e.n} pass={e.cur} />
                  <span className={s.num}>{e.cur}</span>
                </td>
                <td>
                  <Pips n={e.n} pass={e.next} />
                  <span className={s.num}>{e.next}</span>
                </td>
                <td className={`${s.diff} ${s.hideS}`}>{diff === 0 ? "Same" : diff > 0 ? `${diff} more` : `${-diff} fewer`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className={s.gate} data-on={verdict ? "" : undefined}>
        <b>Release held</b>
        <span>v14 passes more cases but misses one hand-off: a billing dispute it tried to resolve itself. Fix, re-run, then ship.</span>
      </div>
    </div>
  );
}

function Pips({ n, pass }: { n: number; pass: number }) {
  return (
    <span className={s.pips} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} data-fail={i >= pass ? "" : undefined} />
      ))}
    </span>
  );
}
