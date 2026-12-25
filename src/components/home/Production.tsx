import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Record } from "./TheRest";
import s from "./record.module.css";

/* The record's own cut of Newsreader, one weight at one optical size: the page does not fetch the whole family for three lines. */
const serif = localFont({
  src: "../../fonts/newsreader-latin-record.woff2",
  variable: "--font-record",
  weight: "440",
  style: "normal",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

/*
 * One refund on an ordinary Tuesday, as the system wrote it down, with the
 * six safeguards in the margin beside the lines they explain. The record is
 * one coherent run: the amount is the same everywhere, the times add up
 * (7.9 seconds of work, 7 minutes 26 seconds waiting for a person), and
 * every sentence of the reply is in the policy it cites. Halden Light Co. is
 * the example company of the section above.
 *
 * Pointing at a note marks its lines, in CSS.
 */

const NOTES = {
  guard: ["Guardrails", "Inputs and outputs are constrained to a schema. Personal data the model does not need is taken out before it reaches one."],
  source: ["Grounded in your documents", "Answers come from your policies, product docs and records, with the passage cited. No source, no answer."],
  person: ["A person where it matters", "Anything costly, public or irreversible waits for approval, in the tool your team already uses."],
  trace: ["Every run traced", "Each step, tool call, prompt and output is logged, so a wrong answer can be traced to its cause in minutes."],
  cost: ["Cost you can predict", "Small, fast models handle routing and extraction; larger ones only draft and reason. Every agent has a budget per run and an alert when it drifts."],
  tests: ["Evaluations before launch", "Every agent ships with a test set built from your real cases. A change to a prompt, a model or a tool is run against it before it reaches anyone."],
} as const;
type Key = keyof typeof NOTES;

/** The words a note is about, under the marker. */
const Mark = ({ of, children }: { of: Key; children: ReactNode }) => (
  <mark className={s.mark} data-of={of}>
    {children}
  </mark>
);

/** `later`: on a phone this part waits behind the button at the end. */
function Part({ time, title, notes, later, children }: { time?: string; title: string; notes: Key[]; later?: boolean; children: ReactNode }) {
  return (
    <>
      <div className={s.part} data-later={later || undefined}>
        <div className={s.when}>
          <h3>{title}</h3>
          {time && <time>{time}</time>}
        </div>
        <div className={s.what}>{children}</div>
      </div>
      <div className={s.margin} data-later={later || undefined}>
        {notes.map((k) => (
          <div key={k} className={s.note} data-note={k}>
            <h3>{NOTES[k][0]}</h3>
            <p>{NOTES[k][1]}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/* Step, who did it, how long it took, and where it sits on the first eight seconds. */
const TRACE: [string, string, string, number, number][] = [
  ["Route", "small model", "0.4 s", 0, 0.4],
  ["Extract", "small model", "0.7 s", 0.4, 1.1],
  ["Find the rule", "search", "1.2 s", 1.1, 2.3],
  ["Draft", "large model", "3.1 s", 2.3, 5.4],
  ["Check", "rules, small model", "0.6 s", 5.4, 6.0],
  ["Approval", "a person", "7 min 26 s", 6.0, 6.0],
  ["Refund, reply", "Shopify, Gmail", "1.9 s", 6.6, 8.5],
];

const CASES = [
  ["A refund, any amount", "waits for a person"],
  ["No order number", "asks for it"],
  ["An angry customer", "goes to a person"],
  ["A question about policy", "answered with its source"],
  ["Something it isn\u2019t for", "says so, politely"],
];

export function Production() {
  return (
    <Record label="Example record of one run" font={serif.variable}>
      <header className={s.head}>
        <p className={s.title}>One refund, start to finish</p>
        <p className={s.meta}>Example run at Halden Light Co. Tuesday, December 15, 9:14 AM</p>
      </header>

      <Part title="The request" time="9:14:02" notes={["guard"]}>
        <p className={s.said}>&ldquo;One of the two shades arrived cracked. Can I get my money back for that one?&rdquo;</p>
        <dl className={s.fields}>
          <div>
            <dt>intent</dt>
            <dd>refund</dd>
          </div>
          <div>
            <dt>order</dt>
            <dd>HL-5530</dd>
          </div>
          <div>
            <dt>amount</dt>
            <dd>42.00</dd>
          </div>
          <div>
            <dt>email</dt>
            <dd>
              <Mark of="guard">redacted</Mark>
            </dd>
          </div>
        </dl>
      </Part>

      <Part title="The draft" time="9:14:07" notes={["source"]} later>
        <p className={s.said}>
          &ldquo;I&rsquo;m sorry the shade arrived cracked. We have refunded $42.00 to the card you paid with, and{" "}
          <Mark of="source">there&rsquo;s no need to send it back.</Mark>&rdquo;
        </p>
        <p className={s.source}>
          <Mark of="source">returns-policy.pdf, section 3</Mark> Anything that arrives damaged is refunded in full within 30 days of delivery. It does not need to come back.
        </p>
      </Part>

      <Part title="The decision" time="9:14:08" notes={["person"]}>
        <p className={s.held}>
          <Mark of="person">Send refund of $42.00?</Mark>
          <span>Asked in Slack, in #refunds</span>
        </p>
        <p className={s.signed}>
          Approved by Morgan <time>9:21:34</time>
        </p>
      </Part>

      <Part title="The trace" time="7 min 34 s" notes={["trace", "cost"]}>
        <table className={s.trace}>
          <caption className="sr-only">Each step of the run, what did it and how long it took</caption>
          <tbody>
            {TRACE.map(([step, by, took, a, b]) => (
              <tr key={step} data-wait={a === b || undefined}>
                <th scope="row">{step}</th>
                <td>{/model/.test(by) ? <Mark of="cost">{by}</Mark> : by}</td>
                <td aria-hidden="true">
                  <i style={{ left: `${(a / 8.5) * 100}%`, width: `${((b - a) / 8.5) * 100}%` }} />
                </td>
                <td>{took}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={s.sum}>
          <Mark of="trace">7.9 seconds of work,</Mark> and 7 minutes 26 seconds waiting for a person.
        </p>
      </Part>

      <Part title="Before launch" notes={["tests"]} later>
        <p className={s.lead}>This version was switched on after it answered these the way the team would.</p>
        <ul className={s.cases} role="list">
          {CASES.map(([c, r], i) => (
            <li key={c}>
              <span>{c}</span>
              <span>{r}</span>
              {i === 2 && (
                <span>
                  <Mark of="tests">fixed, then run again</Mark>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Part>
    </Record>
  );
}
