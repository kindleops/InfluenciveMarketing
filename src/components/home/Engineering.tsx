import type { CSSProperties } from "react";
import s from "./engineering.module.css";

/*
 * Front end and back end, drawn as the work product: a component in a
 * browser frame with the budgets it ships against, an API route as code,
 * the services behind it, and the pipeline every change goes through.
 * The budgets are targets we set, not measurements.
 */

/** The queue on the front-end screen. Example rows from the page's own examples. */
const REQUESTS: [what: string, who: string, status: string][] = [
  ["Refund, order #1042", "Avery Lin", "Handled by agent"],
  ["Where is my order?", "Sam Patel", "Reply sent"],
  ["Demo request", "Dana Ortiz", "Booked Thu 10:30"],
];

export function FrontEndPanel() {
  return (
    <div className={s.panel} aria-hidden="true">
      <div className={s.browser}>
        <div className={s.bar}>
          <span className={s.url}>app.yourcompany.com/requests</span>
        </div>
        <div className={s.app}>
          <div className={s.appSide}>
            {["Overview", "Requests", "Customers", "Reports"].map((x, i) => (
              <span key={x} data-on={i === 1 || undefined}>
                {x}
              </span>
            ))}
          </div>
          <div className={s.appMain}>
            <div className={s.appHead}>
              <b>Requests</b>
              <span className={s.seg}>
                <i data-on="">Open</i>
                <i>All</i>
              </span>
            </div>
            {/* One real screen state: a queue of requests, the last one
                changing as a reviewer signs it off. */}
            <div className={s.reqs}>
              {REQUESTS.map(([what, who, status], i) => (
                <div key={what} className={s.req} style={{ "--i": i } as CSSProperties}>
                  <span className={s.reqWhat}>{what}</span>
                  <span className={s.reqWho}>{who}</span>
                  <span className={s.reqStatus}>{status}</span>
                </div>
              ))}
              <div className={s.req} data-live="" style={{ "--i": REQUESTS.length } as CSSProperties}>
                <span className={s.reqWhat}>Invoice INV-7710</span>
                <span className={s.reqWho}>Acme Supply</span>
                <span className={s.reqStatus}>
                  <span className={s.before}>Waiting on review</span>
                  <span className={s.after}>Approved</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ul className={s.budgets}>
        {[
          ["Largest paint", "under 2.5 s"],
          ["Layout shift", "under 0.1"],
          ["Interaction", "under 200 ms"],
          ["Accessibility", "WCAG 2.2 AA"],
        ].map(([k, v]) => (
          <li key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BackEndPanel() {
  return (
    <div className={s.panel} aria-hidden="true">
      <div className={s.code}>
        <div className={s.tabs}>
          <span data-on="">route.ts</span>
          <span>qualify.worker.ts</span>
          <span>schema.sql</span>
        </div>
        {/* One block per source line: on a phone a long line wraps under
            its own indent instead of running off the panel. */}
        <pre>
          <code>
            <span className={s.ln}>
              <span className={s.c}>{"// POST /api/requests"}</span>
            </span>
            <span className={s.ln}>
              <span className={s.k}>export async function</span> <span className={s.f}>POST</span>(req: <span className={s.t}>Request</span>) {"{"}
            </span>
            <span className={s.ln} data-in="">
              <span className={s.k}>const</span> input = <span className={s.t}>RequestInput</span>.<span className={s.f}>parse</span>(<span className={s.k}>await</span> req.<span className={s.f}>json</span>());
            </span>
            <span className={s.ln} data-in="">
              <span className={s.k}>const</span> row = <span className={s.k}>await</span> db.requests.<span className={s.f}>insert</span>(input);
            </span>
            <span className={s.ln} data-in="">
              <span className={s.k}>await</span> queue.<span className={s.f}>enqueue</span>(<span className={s.s}>&quot;qualify&quot;</span>, {"{"} id: row.id {"}"});
            </span>
            <span className={s.ln} data-in="">
              <span className={s.k}>return</span> <span className={s.t}>Response</span>.<span className={s.f}>json</span>({"{"} id: row.id {"}"}, {"{"} status: <span className={s.n}>202</span> {"}"});
            </span>
            <span className={s.ln}>{"}"}</span>
          </code>
        </pre>
      </div>
      <div className={s.arch}>
        {["API", "Queue", "Workers", "Postgres", "Models", "CRM"].map((x, i) => (
          <span key={x} style={{ "--i": i } as CSSProperties}>
            {x}
          </span>
        ))}
      </div>
    </div>
  );
}

const STAGES = ["Commit", "Lint", "Types", "Tests", "Preview", "Production"];

/** One line, read left to right; only the release carries the tick. */
export function Pipeline() {
  return (
    <ol className={s.pipe} data-reveal="fade" aria-label="Every change goes through: commit, lint, type checks, tests, a preview deploy, then production">
      {STAGES.map((x, i) => (
        <li key={x} style={{ "--i": i } as CSSProperties}>
          {i === STAGES.length - 1 && <span className={s.tick} aria-hidden="true" />}
          {x}
        </li>
      ))}
    </ol>
  );
}
