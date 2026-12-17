"use client";

import { useRef, type CSSProperties } from "react";
import { Cursor } from "../Cursor";
import { Count, useFilm } from "../film";
import { Browser, Mark, PlayButton, Tick } from "../Parts";
import s from "./watch.module.css";

/*
 * /managed-services: one night of a store's systems being looked after.
 * A release breaks checkout; Sentry groups the error as it climbs; the
 * deployment is rolled back on Vercel; the order syncs that failed while
 * QuickBooks was rate-limiting are retried in n8n; and the morning note in
 * Slack says what happened. Pellmarsh Outfitters is invented, as are its
 * numbers. The first frame is complete; the film plays once, then rests.
 */

// Beats: 0 calm · 1 error climbs, syncs fail · 2 rollback · 3 rolled back, retries running · 4 retried · 5 the note.
const DELAYS = [900, 1300, 1000, 1100, 1000] as const;

const DEPLOYS = [
  { sha: "9c41d2e", msg: "Add gift wrap to checkout", by: "jules-p", at: "1:52 AM" },
  { sha: "a8f3e1c", msg: "Update size guide for winter boots", by: "mo-t", at: "Yesterday" },
  { sha: "5d20b7f", msg: "Faster product image loading", by: "jules-p", at: "Dec 15" },
];

const RUNS = [
  { id: "#7731", order: "Order #20517", at: "2:03 AM" },
  { id: "#7732", order: "Order #20518", at: "2:06 AM" },
  { id: "#7734", order: "Order #20520", at: "2:09 AM" },
];

export function WatchScene() {
  const film = useFilm(DELAYS);
  const scene = useRef<HTMLDivElement>(null);
  const b = film.beat;
  const current = b >= 3 ? "a8f3e1c" : "9c41d2e";
  const cursor = b === 2 ? "rollback" : null;

  return (
    <figure className={s.figure}>
      <div
        ref={(el) => {
          scene.current = el;
          film.ref(el);
        }}
        className={s.scene}
        data-beat={b}
        role="img"
        aria-label="A night of an online outdoor store's systems being looked after: a release breaks checkout and Sentry groups the error; the release is rolled back on Vercel; three order syncs that failed while QuickBooks was rate-limiting are retried in n8n; a note in Slack says what happened and that nothing was lost."
      >
        {/* ---- Sentry: the error, grouped ---------------------------------- */}
        <Browser className={s.sentry} url="pellmarsh.sentry.io/issues/?project=storefront" mark="sentry">
          <div className={s.se}>
            <p className={s.seHead}>
              <b>Issues</b>
              <span>storefront · production</span>
            </p>
            <div className={s.issue} data-hot={(b >= 1 && b < 3) || undefined}>
              <p className={s.issueTitle}>
                <b>TypeError</b> Cannot read properties of undefined (reading &lsquo;postalCode&rsquo;)
              </p>
              <p className={s.issueWhere}>checkout/ShippingForm.tsx in submitAddress</p>
              <dl className={s.issueNums}>
                <div>
                  <dt>Events</dt>
                  <dd>
                    <Count value={b === 0 ? 0 : b === 1 ? 148 : 212} ms={b === 1 ? 1200 : 600} />
                  </dd>
                </div>
                <div>
                  <dt>Users</dt>
                  <dd>
                    <Count value={b === 0 ? 0 : b === 1 ? 44 : 61} ms={b === 1 ? 1200 : 600} />
                  </dd>
                </div>
                <div>
                  <dt>Release</dt>
                  <dd>9c41d2e</dd>
                </div>
              </dl>
              <div className={s.spark} aria-hidden="true">
                {[0, 0, 0, 0, 0, 0, 2, 9, 18, 26, 31, 34, 6, 0, 0, 0].map((v, i) => (
                  <i key={i} style={{ "--v": b === 0 ? 0 : b < 3 && i > 11 ? 0 : v / 34 } as CSSProperties} />
                ))}
              </div>
              <p className={s.issueState} data-on={b >= 3 || undefined}>
                {b >= 3 ? "No new events since 2:14 AM · fix in review as PR #388" : b >= 1 ? "New in release 9c41d2e · escalating" : "No issues in the last hour"}
              </p>
            </div>
          </div>
        </Browser>

        {/* ---- Vercel: the rollback ---------------------------------------- */}
        <Browser className={s.vercel} url="vercel.com/pellmarsh/storefront/deployments" mark="vercel">
          <div className={s.ve}>
            <p className={s.veHead}>
              <b>Deployments</b>
              <span className={s.rollBtn} data-at="rollback" data-on={b >= 2 || undefined}>
                {b >= 3 ? "Rolled back" : "Instant Rollback"}
              </span>
            </p>
            <ul role="list" className={s.deploys}>
              {DEPLOYS.map((d) => (
                <li key={d.sha} data-current={d.sha === current || undefined} data-bad={(d.sha === "9c41d2e" && b >= 1) || undefined}>
                  <span className={s.dot} />
                  <p>
                    <b>{d.msg}</b>
                    <span>
                      {d.sha} · {d.by} · {d.at}
                    </span>
                  </p>
                  <em>{d.sha === current ? "Current" : d.sha === "9c41d2e" && b >= 3 ? "Rolled back" : "Ready"}</em>
                </li>
              ))}
            </ul>
          </div>
        </Browser>

        {/* ---- n8n: the failed syncs, retried -------------------------------- */}
        <Browser className={s.n8n} url="pellmarsh.app.n8n.cloud/workflow/orders-to-quickbooks" mark="n8n">
          <div className={s.ne}>
            <p className={s.veHead}>
              <b>Orders to QuickBooks</b>
              <span className={s.neSum}>{b >= 4 ? "3 retried · all succeeded" : b >= 1 ? "3 failed · QuickBooks 429" : "All runs succeeded"}</span>
            </p>
            <ul role="list" className={s.runs}>
              {RUNS.map((r) => {
                const state = b < 1 ? "wait" : b < 3 ? "fail" : b < 4 ? "retry" : "ok";
                return (
                  <li key={r.id} data-s={state}>
                    {state === "fail" ? <Tick done={false} fail /> : <Tick done={state === "ok"} />}
                    <p>
                      <b>{r.order}</b>
                      <span>
                        Execution {r.id} · {r.at}
                      </span>
                    </p>
                    <em>{state === "fail" ? "Error" : state === "retry" ? "Retrying" : state === "ok" ? "Success" : "Queued"}</em>
                  </li>
                );
              })}
            </ul>
          </div>
        </Browser>

        {/* ---- Slack: the morning note ------------------------------------- */}
        <div className={s.slack} data-on={b >= 5 || undefined}>
          <p className={s.slackHead}>
            <Mark slug="slack" size={14} /> <b># storefront-ops</b>
          </p>
          <div className={s.msg}>
            <span className={s.avatar} aria-hidden="true">
              P
            </span>
            <div>
              <p className={s.msgWho}>
                <b>Pellmarsh Ops</b> <span className={s.app}>APP</span> <span>7:30 AM</span>
              </p>
              <p className={s.msgText}>
                Overnight: release 9c41d2e broke the shipping form at checkout and was rolled back at 2:14 AM. The fix is in review as PR #388. Three order syncs to QuickBooks failed on a rate limit and were retried; none were lost.
              </p>
            </div>
          </div>
        </div>

        <Cursor scene={scene} at={film.still ? null : cursor} click={cursor !== null} />
      </div>
      <figcaption className={s.caption}>
        <span>One night of an online store&rsquo;s systems: an error caught, a release rolled back, failed syncs retried, and a note by morning.</span>
        {!film.still && <PlayButton playing={film.playing} ended={film.ended} onClick={film.toggle} />}
      </figcaption>
    </figure>
  );
}
