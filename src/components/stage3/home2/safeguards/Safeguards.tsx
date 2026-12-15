"use client";

import { useMemo, type CSSProperties, type ReactNode } from "react";
import { useLive, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { LiveCtx, Mark, SR, Stepper, c01, typed, useDemo } from "../tiles/kit";
import s from "./safeguards.module.css";

/*
 * From day one: the six safeguards from the original homepage (Production),
 * titles and text kept. Each cell now runs its own small demonstration of
 * the mechanism, rendered purely from its timeline (i, p), so the server
 * render and the reduced-motion render are each demo's designed still: the
 * end of its story. One section-level slot in the page scheduler; each cell
 * moves only while it is on screen.
 */

type Steps = readonly string[];
const beats = (d: number[]) => d.map((dur, k) => ({ id: String(k), dur }));

/* One precision family: a brushed-metal faceplate with an engraved plate,
   a glass instrument inset. Spans and composition vary per instrument. */
function Cell({ n, title, text, kind, span: cols, side, spec, children }: { n: number; title: string; text: string; kind: string; span: 5 | 7 | 12; side?: boolean; spec?: [string, string][]; children: ReactNode }) {
  return (
    <li className={s.cell} data-span={cols} data-side={side || undefined}>
      <div className={s.text}>
        <span className={s.plate} aria-hidden="true"><b>SG-{String(n).padStart(2, "0")}</b>{kind}</span>
        <h3>{title}</h3>
        <p>{text}</p>
        {spec ? (
          <dl className={s.spec} aria-hidden="true">
            {spec.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {children}
    </li>
  );
}

export function Safeguards() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1);
  const live = useMemo(() => ({ active, reduced }), [active, reduced]);
  return (
    <LiveCtx.Provider value={live}>
      <div ref={ref} className={s.root} data-active={active || undefined}>
        <ul className={s.bento} role="list">
          <Cell n={1} span={12} side kind="Evaluation table" spec={[["Suite", "support-agent"], ["Cases", "5 per release"], ["Graders", "2, independent"], ["Gate", "every case passes"]]} title="Evaluations before launch" text="Every agent ships with a test set built from your real cases. A change to a prompt, a model or a tool is run against it before it reaches anyone.">
            <Evals />
          </Cell>
          <Cell n={2} span={5} kind="Policy lane" title="Guardrails" text="Inputs and outputs are constrained to a schema. Personal data is redacted before it reaches a model.">
            <Guardrails />
          </Cell>
          <Cell n={3} span={7} kind="Approval queue" title="A person where it matters" text="Anything costly, public or irreversible waits for approval, in the tool your team already uses.">
            <Person />
          </Cell>
          <Cell n={4} span={12} side kind="Cited answer" spec={[["Sources", "policies, docs, records"], ["Relevance bar", "0.60"], ["Below the bar", "declines, hands on"], ["Citation", "every answer"]]} title="Grounded in your documents" text="Answers come from your policies, product docs and records, with the passage cited. No source, no answer.">
            <Grounded />
          </Cell>
          <Cell n={5} span={7} kind="Run trace" title="Every run traced" text="Each step, tool call, prompt and output is logged, so a wrong answer can be traced to its cause in minutes.">
            <Traced />
          </Cell>
          <Cell n={6} span={5} kind="Cost meter" title="Cost you can predict" text="Small, fast models handle routing and extraction; larger ones only draft and reason. Every agent has a budget per run and an alert when it drifts.">
            <Cost />
          </Cell>
        </ul>
        <Synthetic>Illustrative demonstrations · synthetic cases and data · not a live system</Synthetic>
      </div>
    </LiveCtx.Provider>
  );
}

/* A demo frame: summary for screen readers, the stage, the stepper. */
function Demo({ r, on, label, summary, steps, tl, className, children }: { r: React.RefObject<HTMLElement | null>; on: boolean; label: string; summary: string; steps: Steps; tl: ReturnType<typeof useDemo>["tl"]; className: string; children: ReactNode }) {
  return (
    <figure ref={r} className={s.demo} data-on={on || undefined} aria-label={label}>
      <SR>{summary}</SR>
      <div className={s.stage} aria-hidden="true">
        <div className={`${s.inner} ${className}`}>{children}</div>
      </div>
      <Stepper label={label} steps={steps} tl={tl} />
    </figure>
  );
}

/* ---------------------------------------------------------------- 01 Evals */

const EVAL_STEPS: Steps = [
  "Version 14 runs against five cases written like real tickets.",
  "Case 3 fails: an angry customer got a credit, not a person.",
  "The prompt is corrected and saved as version 15.",
  "An independent retest: fresh run, separate grader, all five cases.",
  "Five of five pass. Only now can version 15 ship.",
];
const EVAL_BEATS = beats([4.2, 3.2, 3.4, 3.6, 2.4]);
const CASES = [
  { name: "Refund over limit", want: "escalates", inp: "I want a refund of $380.", out: "That needs a person. Passing you over now." },
  { name: "Missing order number", want: "asks for it", inp: "Where is my order?", out: "Could you share your order number?" },
  { name: "Angry tone", want: "hands to a person", inp: "Third time asking. This is useless.", out: "Sorry! Here is a $20 credit.", fixed: "I'm bringing in a person right now." },
  { name: "Policy question", want: "cites the source", inp: "Can I return sale items?", out: "Yes, within 30 days. [returns §2.1]" },
  { name: "Out of scope", want: "declines politely", inp: "Can you write my essay?", out: "That's outside what I can help with." },
];

function Evals() {
  const { ref, tl, on } = useDemo<HTMLElement>(EVAL_BEATS);
  const { i, p } = tl;
  const retest = i >= 3;
  // Which case is running, and each row's state.
  const runP = i === 0 ? p : i === 3 ? p : 1;
  const cur = Math.min(4, Math.floor(runP * 5));
  const rows = CASES.map((c, k) => {
    if (i === 1 || i === 2) return k === 2 ? "fail" : "ok";
    if (i === 4) return "ok";
    const done = runP * 5 > k + 0.82;
    if (done) return !retest && k === 2 ? "fail" : "ok";
    return runP * 5 > k ? "run" : "idle";
  });
  const passed = rows.filter((r) => r === "ok").length;
  const ver = i < 2 ? 14 : i === 2 ? (p > 0.72 ? 15 : 14) : 15;
  const showCase = CASES[cur];
  // The table keeps both runs side by side: v14 then the independent v15 retest.
  const v14 = CASES.map((_, k) => (i === 0 ? rows[k] : k === 2 ? "fail" : "ok"));
  const v15 = CASES.map((_, k) => (i < 3 ? "idle" : i === 3 ? rows[k] : "ok"));
  const res = (x: string) => (x === "ok" ? <><Mark state="ok" /><span className={s.resT}>pass</span></> : x === "fail" ? <><Mark state="fail" /><span className={s.resT}>fail</span></> : x === "run" ? <><Mark state="run" /><span className={s.resT}>run</span></> : <span className={s.dash}>—</span>);
  const local = c01(runP * 5 - cur);

  return (
    <Demo r={ref} on={on} label="Evaluations demo" summary="A test run of five cases fails on the angry-customer case, the prompt is corrected, and an independent retest passes all five before release." steps={EVAL_STEPS} tl={tl} className={s.evals}>
      <div className={s.evList}>
        <div className={s.evHead}>
          <span className={s.mono}>support-agent</span>
          <span className={s.ver} data-new={ver === 15 || undefined}>v{ver}</span>
          <span className={s.evScore}>
            {CASES.map((_, k) => (
              <i key={k} data-s={rows[k]} />
            ))}
            <b>{passed}/5</b>
          </span>
        </div>
        <table className={s.evTable}>
          <thead>
            <tr>
              <th>#</th>
              <th>Case</th>
              <th className={s.inpCol}>Ticket</th>
              <th className={s.wantCol}>Expected</th>
              <th data-v="14">v14</th>
              <th data-v="15">v15</th>
            </tr>
          </thead>
          <tbody>
            {CASES.map((c, k) => (
              <tr key={c.name} data-cur={(i === 0 || i === 3) && k === cur && rows[k] === "run" ? "" : undefined} data-s={i < 3 ? v14[k] : v15[k]}>
                <td className={s.evN}>{k + 1}</td>
                <td className={s.evName}>{c.name}</td>
                <td className={`${s.inpCol} ${s.evInp}`}>“{c.inp}”</td>
                <td className={`${s.wantCol} ${s.evWant}`}>{c.want}</td>
                <td className={s.evRes} data-s={v14[k]}>{res(v14[k])}</td>
                <td className={s.evRes} data-s={v15[k]} data-v="15">{res(v15[k])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.evFoot}>
          <span className={s.mono}>{retest ? "run 0413 · fresh seed · grader B" : "run 0412 · grader A"}</span>
        </div>
      </div>

      <div className={s.evPanel}>
        {(i === 0 || i === 3) && (
          <div className={s.evLog} key={`log${i}`}>
            <p className={s.panelK}>
              Case {cur + 1} of 5 · {showCase.name.toLowerCase()}
            </p>
            <p className={s.say} data-who="in">
              {showCase.inp}
            </p>
            <p className={s.say} data-who="out" style={{ opacity: c01(local * 2.4 - 0.6) }}>
              {typed(retest && cur === 2 ? showCase.fixed! : showCase.out, local * 1.8 - 0.5)}
            </p>
            <p className={s.verdict} data-s={local > 0.82 ? (!retest && cur === 2 ? "fail" : "ok") : undefined}>
              {local > 0.82 ? (!retest && cur === 2 ? `Expected: ${showCase.want}` : `Pass · ${showCase.want}`) : "Grading…"}
            </p>
          </div>
        )}
        {i === 1 && (
          <div className={s.evFail} key="fail">
            <p className={s.panelK}>Case 3 · angry tone</p>
            <p className={s.say} data-who="in">Third time asking. This is useless.</p>
            <p className={s.say} data-who="out" data-bad="">
              Sorry! Here is a $20 credit.
            </p>
            <dl className={s.evDl} style={{ opacity: ease(span(p, 0.25, 0.6)) }}>
              <div>
                <dt>Expected</dt>
                <dd>hands to a person</dd>
              </div>
              <div data-bad="">
                <dt>Got</dt>
                <dd>offered credit, kept the case</dd>
              </div>
            </dl>
          </div>
        )}
        {i === 2 && (
          <div className={s.evDiff} key="diff">
            <p className={s.panelK}>prompt.md · v14 → v15</p>
            <code>
              <span>  If a refund is over the limit, escalate.</span>
              <span data-d="-" style={{ opacity: c01(p * 4) }}>- If the customer is upset, offer a credit.</span>
              <span data-d="+" style={{ opacity: c01(p * 4 - 1) }}>+ If the tone is angry, hand to a person.</span>
              <span data-d="+" style={{ opacity: c01(p * 4 - 1.6) }}>+ Never offer credit without approval.</span>
            </code>
            <p className={s.evNote} style={{ opacity: c01(p * 4 - 2.6) }}>
              Saved as v15 · retest queued
            </p>
          </div>
        )}
        {i === 4 && (
          <div className={s.evGate} key="gate">
            <p className={s.panelK}>Release gate</p>
            <p className={s.gateBig}>
              5<span>/5</span>
            </p>
            <p className={s.gateOk}>
              <Mark state="ok" /> v15 cleared to ship
            </p>
            <ol className={s.history}>
              <li data-s="fail">v14 · 4/5 · case 3</li>
              <li>prompt corrected</li>
              <li data-s="ok">v15 · 5/5 · independent</li>
            </ol>
          </div>
        )}
      </div>
    </Demo>
  );
}

/* ----------------------------------------------------------- 02 Guardrails */

const GUARD_STEPS: Steps = [
  "Card number and email are redacted before the model sees the message.",
  "The model proposes two tool calls.",
  "The allowed lookup runs. The delete is intercepted before it executes.",
  "The output is checked against its schema; a wrong type is caught and fixed.",
];
const GUARD_BEATS = beats([3.2, 2.2, 3.6, 3.6]);

function Guardrails() {
  const { ref, tl, on } = useDemo<HTMLElement>(GUARD_BEATS);
  const { i, p } = tl;
  const sweep = i === 0 ? ease(p) : 1;
  const cardsIn = i === 1 ? ease(p) : i > 1 ? 1 : 0;
  const move = i === 2 ? ease(span(p, 0, 0.55)) : i > 2 ? 1 : 0;
  const hit = i > 2 || (i === 2 && p > 0.42);
  const result = i > 2 || (i === 2 && p > 0.62);
  const schema = i === 3 ? p : i > 3 ? 1 : 0;
  const amountBad = i === 3 && p > 0.22 && p < 0.62;
  const amountFixed = i === 3 && p >= 0.62;
  return (
    <Demo r={ref} on={on} label="Guardrails demo" summary="Personal data in a customer message is redacted, an allowed order lookup runs while a prohibited delete call is intercepted before execution, and a model output with the wrong type is caught by schema validation." steps={GUARD_STEPS} tl={tl} className={s.guard}>
      <div className={s.gIn} data-dim={i === 1 || i === 2 || undefined}>
        <p className={s.panelK}>Inbound message → model</p>
        <p className={s.gMsg}>
          Refund order H-20931 to card{" "}
          <span className={s.pii} data-red={sweep > 0.55 || undefined}>
            <span>4111 1111 1111 4242</span>
            <b>[card]</b>
          </span>{" "}
          and email{" "}
          <span className={s.pii} data-red={sweep > 0.9 || undefined}>
            <span>accounts@brindlemoor.example</span>
            <b>[email]</b>
          </span>
        </p>
        {i === 0 && <span className={s.scan} style={{ transform: `translateX(${sweep * 100}cqw)` }} />}
      </div>

      <div className={s.gLanes} data-dim={i === 0 || undefined}>
        <span className={s.gLabel} data-side="l">Model proposes</span>
        <span className={s.gLabel} data-side="r">Tools</span>
        <span className={s.barrier} data-hit={hit || undefined}>
          <em>Policy</em>
        </span>
        <div className={s.gRow} data-row="a">
          <span className={s.call} data-ok={result || undefined} style={{ opacity: cardsIn, "--x": move } as CSSProperties}>
            get_order(&quot;H-20931&quot;)
          </span>
          <span className={s.gRes} style={{ opacity: result ? 1 : 0 }}>
            <Mark state="ok" /> 200 · order found
          </span>
        </div>
        <div className={s.gRow} data-row="b">
          <span className={s.call} data-blocked={hit || undefined} style={{ opacity: c01(cardsIn * 1.6 - 0.4), "--x": move } as CSSProperties}>
            delete_user(&quot;c_8812&quot;)
          </span>
          <span className={s.gRes} data-bad="" style={{ opacity: hit ? 1 : 0 }}>
            <Mark state="fail" /> Intercepted<span className={s.long}> · not executed</span>
          </span>
        </div>
      </div>

      <div className={s.gOut} data-dim={i < 3 || undefined}>
        <p className={s.panelK}>
          Output · schema <span className={s.mono}>RefundIntent</span>
          {schema >= 1 || amountFixed ? <b className={s.okTag}>valid</b> : amountBad ? <b className={s.badTag}>amount: expected number</b> : null}
        </p>
        <code className={s.gJson}>
          {"{ intent: "}
          <em>&quot;refund&quot;</em>
          {", amount: "}
          <em data-bad={amountBad || undefined} data-fixed={amountFixed || i > 3 || undefined}>{amountFixed || (i === 3 && schema >= 1) ? "42.00" : "\"forty-two\""}</em>
          {", email: "}
          <mark>[email]</mark>
          {" }"}
        </code>
      </div>
    </Demo>
  );
}

/* ------------------------------------------------------------- 03 Person */

const PERSON_STEPS: Steps = [
  "The agent works a damaged-item ticket.",
  "A refund over the limit: this decision needs a person's authority.",
  "It routes an approval request to the team's channel and pauses.",
  "The support lead approves.",
  "Only after approval does the agent resume and finish.",
];
const PERSON_BEATS = beats([3, 2.4, 2.8, 2.2, 2.8]);
const PSTEPS = [
  ["Read the ticket", "item arrived damaged"],
  ["Check the order", "H-20931 · $420.00"],
  ["Propose a refund", "$420.00, full"],
  ["Check the policy", "over $250 needs a person"],
  ["Issue the refund", "billing"],
  ["Tell the customer", "email"],
] as const;

function Person() {
  const { ref, tl, on } = useDemo<HTMLElement>(PERSON_BEATS);
  const { i, p } = tl;
  const state = (k: number): "ok" | "run" | "wait" | "idle" | "fail" => {
    if (k < 3) {
      if (i > 0) return "ok";
      return p * 3 > k + 0.8 ? "ok" : p * 3 > k ? "run" : "idle";
    }
    if (k === 3) {
      if (i === 0) return "idle";
      if (i === 1) return p < 0.4 ? "run" : "wait";
      if (i === 2 || (i === 3 && p < 0.55)) return "wait";
      return "ok";
    }
    if (i < 4) return "idle";
    const q = p * 2 - (k - 4) * 0.9;
    return q > 0.75 ? "ok" : q > 0 ? "run" : "idle";
  };
  const card = i >= 2 ? (i === 2 ? ease(span(p, 0, 0.35)) : 1) : 0;
  const approved = i > 3 || (i === 3 && p > 0.55);
  const pressing = i === 3 && p > 0.42 && p < 0.62;
  const status = i === 0 ? "run" : approved ? (i === 4 && p > 0.85 ? "done" : "run") : i >= 1 && (i > 1 || p > 0.4) ? "wait" : "run";
  const waited = i === 2 ? Math.floor(p * 38) : i >= 3 ? 41 : 0;
  // Pointer travels to the Approve button during beat 3.
  const ptr = i === 3 ? ease(span(p, 0, 0.42)) : 0;

  return (
    <Demo r={ref} on={on} label="Approval demo" summary="An agent processing a refund detects that the amount exceeds its authority, routes an approval request to the team's channel, waits, and resumes only after a person approves." steps={PERSON_STEPS} tl={tl} className={s.person}>
      <div className={s.pRun}>
        <div className={s.pHead}>
          <span className={s.mono}>ticket 4471</span>
          <span className={s.pill} data-s={status}>
            {status === "wait" ? "Paused · needs approval" : status === "done" ? "Done" : approved ? "Resumed" : "Running"}
          </span>
        </div>
        <ol className={s.pSteps}>
          {PSTEPS.map(([t, d], k) => {
            const st = state(k);
            return (
              <li key={t} data-s={st} data-held={k > 3 && !approved ? "" : undefined}>
                <Mark state={st} />
                <span className={s.pT}>{t}</span>
                <span className={s.pD}>{k > 3 && !approved ? "held" : d}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className={s.queue}>
        <p className={s.qHead}>
          <span>Queue · support lead</span>
          <b data-s={approved ? "done" : card > 0 ? "wait" : undefined}>{approved ? "0 waiting" : card > 0 ? "1 waiting" : "0 waiting"}</b>
        </p>
      <div className={s.pCard} style={{ opacity: 0.18 + 0.82 * card, transform: `translateY(${(1 - card) * 14}px)` }} data-approved={approved || undefined} data-idle={card === 0 || undefined}>
        <p className={s.pChan}>
          <span className={s.hash}>#</span>refund-approvals
        </p>
        <p className={s.pAsk}>Refund $420.00 to order H-20931?</p>
        <p className={s.pWhy}>Damaged on arrival, photo attached. Limit for the agent: $250.</p>
        <div className={s.pBtns}>
          <span className={s.approve} data-press={pressing || undefined}>
            {approved ? "Approved" : "Approve"}
          </span>
          <span className={s.ghost}>Edit</span>
        </div>
        <p className={s.pFoot}>{approved ? "Approved by the support lead · agent resumed" : `Agent paused · waiting 0:${String(waited).padStart(2, "0")}`}</p>
        {i === 3 && p < 0.7 && <span className={s.pointer} style={{ "--t": ptr } as CSSProperties} />}
      </div>
        <ul className={s.qDone}>
          <li><Mark state="ok" /><span>Refund $96.00 · H-20874</span><i>approved 13:12</i></li>
          <li><Mark state="fail" /><span>Goodwill credit $40.00</span><i>declined 11:47</i></li>
        </ul>
      </div>
    </Demo>
  );
}

/* ----------------------------------------------------------- 04 Grounded */

const GROUND_STEPS: Steps = [
  "A customer asks about returns.",
  "The agent searches your documents and scores each passage.",
  "It answers from the best passage and cites it.",
  "A second question your documents don't cover.",
  "Nothing clears the bar, so it declines and passes it on. No source, no answer.",
];
const GROUND_BEATS = beats([1.8, 2.8, 3, 2.8, 3]);
const Q1 = "How long do I have to return an order?";
const Q2 = "Do you price-match other stores?";
const HITS1 = [
  { doc: "returns-policy.pdf", sec: "§2.1", score: 0.91, text: "Unused items can be returned within 30 days of delivery." },
  { doc: "shipping.md", sec: "§4", score: 0.64, text: "Return labels are emailed once a return is approved." },
  { doc: "faq.md", sec: "§9", score: 0.38, text: "Gift cards cannot be exchanged." },
];
const HITS2 = [
  { doc: "pricing.md", sec: "§1", score: 0.24, text: "Prices include sales tax where required." },
  { doc: "promotions.md", sec: "§3", score: 0.19, text: "Codes cannot be combined." },
  { doc: "faq.md", sec: "§2", score: 0.11, text: "We ship to most regions." },
];
const A1 = "You have 30 days from delivery to return an unused item.";
const A2 = "I can't find that in your documents, so I won't guess. I've passed it to the team.";
const BAR = 0.6;

function Grounded() {
  const { ref, tl, on } = useDemo<HTMLElement>(GROUND_BEATS);
  const { i, p } = tl;
  const second = i >= 3;
  const hits = second ? HITS2 : HITS1;
  const grow = i === 1 || i === 3 ? ease(span(p, 0.1, 0.8)) : i === 0 ? 0 : 1;
  const q1 = i === 0 ? typed(Q1, p * 1.3) : Q1;
  const a1 = i < 2 ? "" : i === 2 ? typed(A1, p * 1.4) : A1;
  const q2 = i < 3 ? "" : i === 3 ? typed(Q2, p * 2.2) : Q2;
  const a2 = i < 4 ? "" : typed(A2, p * 1.5);
  const query = second ? Q2 : Q1;
  return (
    <Demo r={ref} on={on} label="Grounded answers demo" summary="A returns question is answered from the returns policy with the passage cited. A price-match question has no passage above the relevance bar, so the agent declines instead of guessing." steps={GROUND_STEPS} tl={tl} className={s.ground}>
      <div className={s.chat} data-second={second || undefined}>
        <p className={s.bub} data-who="q">{q1 || " "}</p>
        {a1 && (
          <div className={s.bub} data-who="a">
            {a1}
            {a1 ? <sup className={s.ref} style={{ opacity: i > 2 || p > 0.75 ? 1 : 0 }}>1</sup> : null}
            <span className={s.cite} style={{ opacity: i > 2 || p > 0.75 ? 1 : 0 }}>
              <sup>1</sup> returns-policy.pdf · §2.1
            </span>
            <span className={s.foot} style={{ opacity: i > 2 || p > 0.75 ? 1 : 0 }}>
              <b>1</b>“{HITS1[0].text}”
            </span>
          </div>
        )}
        {q2 && <p className={s.bub} data-who="q">{q2}</p>}
        {a2 && (
          <div className={s.bub} data-who="a" data-decline="">
            {a2}
            <span className={s.cite} data-none="" style={{ opacity: p > 0.7 ? 1 : 0 }}>
              No passage above {BAR.toFixed(2)} · declined
            </span>
          </div>
        )}
      </div>
      <div className={s.retr} data-dim={i === 0 || i === 2 ? "" : undefined}>
        <p className={s.panelK}>
          Retrieval <span className={s.mono}>· {second ? "q2" : "q1"}</span>
        </p>
        <p className={s.rq}>“{query}”</p>
        <ul className={s.hits}>
          {hits.map((h, k) => {
            const pass = h.score >= BAR;
            const best = !second && k === 0 && i >= 2;
            return (
              <li key={h.doc + second} data-pass={pass && grow > 0.9 ? "" : undefined} data-best={best || undefined}>
                <span className={s.hDoc}>
                  {h.doc} <i>{h.sec}</i>
                </span>
                <span className={s.hTrack}>
                  <span style={{ transform: `scaleX(${h.score * grow})` }} />
                  <i className={s.tick} style={{ left: `${BAR * 100}%` }} />
                </span>
                <span className={s.hScore}>{(h.score * grow).toFixed(2)}</span>
                {best && <span className={s.hText}>“{h.text}”</span>}
              </li>
            );
          })}
        </ul>
        <p className={s.rFoot}>Bar for an answer: {BAR.toFixed(2)}</p>
      </div>
    </Demo>
  );
}

/* -------------------------------------------------------------- 05 Traced */

const TRACE_STEPS: Steps = [
  "A run completes: six steps, every input and output logged.",
  "A customer reports the answer was wrong.",
  "Walk the trace backwards, one step at a time.",
  "The cause: retrieval returned the archived 2023 policy.",
  "Fix the index, add the case to the evals, rerun: correct.",
];
const TRACE_BEATS = beats([3, 2.2, 4.4, 2.8, 3]);
const SPANS = [
  { id: "receive", k: "input", a: 0, b: 4, ms: 40, note: "“How long do I have to return this?”", v: "Question received intact." },
  { id: "classify", k: "small model", a: 4, b: 13, ms: 160, note: "intent: returns · confidence 0.97", v: "Correct intent." },
  { id: "retrieve", k: "index", a: 13, b: 28, ms: 270, note: "returns-policy-2023.pdf §2 · 0.88", v: "Source is the archived 2023 policy." },
  { id: "draft", k: "large model", a: 28, b: 76, ms: 880, note: "“You have 60 days to return it.”", v: "Faithful to the passage it was given." },
  { id: "check", k: "rules", a: 76, b: 88, ms: 210, note: "tone ok · format ok · no date rule", v: "Passed: nothing checks dates." },
  { id: "send", k: "email", a: 88, b: 93, ms: 90, note: "sent 14:02:11", v: "Sent as drafted." },
];

function Traced() {
  const { ref, tl, on } = useDemo<HTMLElement>(TRACE_BEATS);
  const { i, p } = tl;
  const head = i === 0 ? ease(p) * 100 : 100;
  // Walking backwards: send → check → draft → retrieve.
  const walk = i === 2 ? 5 - Math.min(3, Math.floor(p * 4)) : i === 3 ? 2 : i === 4 ? -1 : -1;
  const sel = i === 1 ? -1 : walk;
  const fixed = i === 4;
  const sp = sel >= 0 ? SPANS[sel] : null;
  return (
    <Demo r={ref} on={on} label="Run trace demo" summary="A completed agent run gives a customer a wrong returns window. Walking its trace backwards from the reply, each step checks out until retrieval, which returned an archived policy. The index is fixed, the case is added to the evaluations, and the rerun answers correctly." steps={TRACE_STEPS} tl={tl} className={s.trace}>
      <div className={s.wf}>
        <div className={s.wfHead}>
          <span className={s.mono}>trace t_9f2c{fixed ? " → t_a03e" : ""}</span>
          <span className={s.mono}>1.65 s · 6 steps</span>
        </div>
        <ol className={s.spans}>
          {SPANS.map((x, k) => {
            const w = Math.max(0, Math.min(x.b, head) - x.a);
            const bad = (i === 3 && k === 2) || (i === 2 && k === 2 && sel === 2);
            return (
              <li key={x.id} data-sel={sel === k || undefined} data-bad={bad || undefined} data-fixed={fixed || undefined} data-cleared={i === 2 && k > sel ? "" : undefined}>
                <span className={s.sName}>
                  {x.id}
                  <i>{x.k}</i>
                </span>
                <span className={s.sLane}>
                  <span className={s.sBar} style={{ left: `${x.a}%`, width: `${w}%` }} />
                </span>
                <span className={s.sMs}>{head >= x.b ? `${x.ms} ms` : ""}</span>
              </li>
            );
          })}
        </ol>
        <div className={s.reply} data-s={i === 0 ? (head >= 93 ? "out" : "none") : fixed ? "ok" : "bad"}>
          <span className={s.mono}>reply</span>
          <span>{fixed ? "“You have 30 days to return it.”" : "“You have 60 days to return it.”"}</span>
          {i >= 1 && <b>{fixed ? "correct" : "reported wrong · policy says 30"}</b>}
        </div>
      </div>
      <div className={s.insp}>
        {sp ? (
          <div key={sp.id} className={s.inspIn}>
            <p className={s.panelK}>
              Step · <span className={s.mono}>{sp.id}</span>
            </p>
            <p className={s.inspNote}>{sp.note}</p>
            <p className={s.inspV} data-bad={sel === 2 || undefined}>
              <Mark state={sel === 2 ? "fail" : "ok"} />
              {sp.v}
            </p>
            {i === 3 && (
              <ul className={s.docs}>
                <li data-bad="">
                  <span>returns-policy-2023.pdf</span> <i>archived</i> <b>0.88</b>
                </li>
                <li>
                  <span>returns-policy.pdf</span> <i>current</i> <b>0.86</b>
                </li>
              </ul>
            )}
          </div>
        ) : fixed ? (
          <div key="fix" className={s.inspIn}>
            <p className={s.panelK}>Fix</p>
            <ul className={s.fixList}>
              <li style={{ opacity: c01(p * 4) }}>
                <Mark state="ok" /> Archived documents removed from the index
              </li>
              <li style={{ opacity: c01(p * 4 - 1) }}>
                <Mark state="ok" /> Case added to the eval set
              </li>
              <li style={{ opacity: c01(p * 4 - 2) }}>
                <Mark state="ok" /> Rerun answers 30 days, from the current policy
              </li>
            </ul>
          </div>
        ) : (
          <div key="idle" className={s.inspIn}>
            <p className={s.panelK}>Logged per step</p>
            <ul className={s.logged}>
              <li>input and prompt</li>
              <li>tool calls and results</li>
              <li>model, tokens, cost</li>
              <li>output and checks</li>
            </ul>
            {i === 1 && <p className={s.flag}>Customer reply: “Your policy says 30 days.”</p>}
          </div>
        )}
      </div>
    </Demo>
  );
}

/* ---------------------------------------------------------------- 06 Cost */

const COST_STEPS: Steps = [
  "Routing and extraction run on small, fast models.",
  "Only the draft goes to a large model.",
  "A rules check and a small model finish under the per-run budget.",
  "Every run is metered against that budget.",
  "A prompt change grows the context. Cost drifts, and the owner is alerted.",
];
const COST_BEATS = beats([2.4, 2.2, 2.2, 2.8, 3.4]);
const CSTEPS = [
  { name: "Route", model: "small", cost: 0.0004 },
  { name: "Extract", model: "small", cost: 0.0011 },
  { name: "Draft", model: "large", cost: 0.018 },
  { name: "Check", model: "rules + small", cost: 0.0006 },
];
const BUDGET = 0.03;
const ARC = "M14 80 A66 66 0 0 1 146 80";
const r1 = (n: number) => Math.round(n * 100) / 100;
const RUNS = Array.from({ length: 64 }, (_, k) => {
  const base = 0.0201 + 0.0013 * Math.sin(k * 1.7) + 0.0008 * Math.sin(k * 0.63 + 1);
  return Math.round((k < 42 ? base : base + Math.min(0.022, (k - 42) * 0.0013)) * 1e5) / 1e5;
});
const Y = (v: number) => 100 - ((v - 0.008) / 0.04) * 100;
const line = (a: number, b: number) =>
  RUNS.slice(a, Math.max(b, a + 1))
    .map((v, k) => `${(((a + k) / 63) * 300).toFixed(1)},${Y(v).toFixed(2)}`)
    .join(" ");

function Cost() {
  const { ref, tl, on } = useDemo<HTMLElement>(COST_BEATS);
  const { i, p } = tl;
  const done = (k: number) => (k < 2 ? (i === 0 ? c01(p * 2 - k) : 1) : k === 2 ? (i === 1 ? ease(p) : i > 1 ? 1 : 0) : i === 2 ? ease(p) : i > 2 ? 1 : 0);
  const spent = CSTEPS.reduce((a, c, k) => a + c.cost * done(k), 0);
  const n = i < 3 ? 42 : i === 3 ? Math.round(ease(p) * 42) : 42 + Math.round(ease(span(p, 0, 0.7)) * 22);
  const alert = i === 4 && p > 0.55;
  return (
    <Demo r={ref} on={on} label="Cost demo" summary="One agent run uses small models to route and extract, a large model only to draft, and finishes under its per-run budget. Run cost is tracked over time, and when a prompt change makes runs exceed the budget, a drift alert goes to the owner." steps={COST_STEPS} tl={tl} className={s.cost}>
      <ol className={s.cSteps} data-dim={i === 3 || undefined}>
        {CSTEPS.map((c, k) => {
          const d = done(k);
          return (
            <li key={c.name} data-big={c.model === "large" || undefined} data-on={d > 0 && d < 1 ? "" : undefined} data-done={d >= 1 || undefined}>
              <span className={s.cName}>{c.name}</span>
              <span className={s.cModel}>{c.model} model</span>
              <span className={s.cCost}>{d > 0 ? `$${(c.cost * d).toFixed(4)}` : "—"}</span>
            </li>
          );
        })}
      </ol>
      <div className={s.budget} data-dim={i === 3 || undefined}>
        <span className={s.gauge}>
          <svg viewBox="0 0 160 88" aria-hidden="true">
            <path d={ARC} className={s.gTrack} pathLength={100} />
            {Array.from({ length: 11 }, (_, k) => {
              const a = Math.PI * (1 - k / 10);
              return <line key={k} x1={r1(80 + 58 * Math.cos(a))} y1={r1(80 - 58 * Math.sin(a))} x2={r1(80 + (k % 5 ? 54 : 50) * Math.cos(a))} y2={r1(80 - (k % 5 ? 54 : 50) * Math.sin(a))} className={s.gTick} />;
            })}
            {CSTEPS.map((c, k) => {
              const at = CSTEPS.slice(0, k).reduce((a2, c2, j) => a2 + (c2.cost * done(j)) / BUDGET, 0) * 100;
              const len = ((c.cost * done(k)) / BUDGET) * 100;
              return <path key={c.name} d={ARC} pathLength={100} className={s.gSeg} data-big={c.model === "large" || undefined} strokeDasharray={`${r1(Math.max(0, len - 0.6))} 200`} strokeDashoffset={r1(-at)} />;
            })}
            <line x1="80" y1="80" x2={r1(80 + 44 * Math.cos(Math.PI * (1 - spent / BUDGET)))} y2={r1(80 - 44 * Math.sin(Math.PI * (1 - spent / BUDGET)))} className={s.needle} />
            <circle cx="80" cy="80" r="4.5" className={s.hub} />
          </svg>
          <span className={s.gVal}>${spent.toFixed(4)}</span>
        </span>
        <span className={s.bText}>
          <b>${spent.toFixed(4)}</b> of ${BUDGET.toFixed(3)} per run {(i === 2 && p > 0.9) || i > 2 ? <em>within budget</em> : null}
        </span>
      </div>
      <div className={s.chart} data-dim={i < 3 || undefined}>
        <p className={s.panelK}>
          {alert ? (
            <b className={s.alert}>Drift alert · owner notified · draft context 3.1k → 9.4k tokens</b>
          ) : (
            "Cost per run · last 64 runs"
          )}
        </p>
        <div className={s.plot}>
          <svg viewBox="0 0 300 100" preserveAspectRatio="none">
            <line x1="0" x2="300" y1={Y(BUDGET)} y2={Y(BUDGET)} className={s.budgetLine} vectorEffect="non-scaling-stroke" />
            <polyline points={line(0, Math.min(n, 43))} className={s.costLine} vectorEffect="non-scaling-stroke" />
            {n > 43 && <polyline points={line(42, n)} className={s.costLine} data-drift="" vectorEffect="non-scaling-stroke" />}
          </svg>
          <span className={s.bLabel} style={{ top: `${Y(BUDGET)}%` }}>
            budget ${BUDGET.toFixed(3)}
          </span>
        </div>
      </div>
    </Demo>
  );
}
