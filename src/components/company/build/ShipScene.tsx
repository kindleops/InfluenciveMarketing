"use client";

import { useRef } from "react";
import { Cursor } from "../Cursor";
import { useFilm } from "../film";
import { Browser, Mark, Phone, PlayButton, Tick } from "../Parts";
import s from "./ship.module.css";

/*
 * /build: one change to a freight company's customer portal, from pull
 * request to production. Three surfaces at once: the pull request on
 * GitHub with its checks, the portal itself on the preview and then the
 * live address, and the same portal on a phone. The checks pass one by
 * one, the preview comes up with the new approval panel, someone approves
 * a charge in it, and the pull request merges.
 *
 * Brakemoor Freight is invented (brakemoor.example). The first frame is
 * complete (the change open, its checks queued); the film plays once,
 * then rests on production.
 */

const CHECKS = [
  { name: "Typecheck", detail: "tsc --noEmit" },
  { name: "Unit tests", detail: "212 passed" },
  { name: "Portal end to end", detail: "Playwright · 38 passed" },
  { name: "Accessibility", detail: "axe · no violations" },
  { name: "Performance budget", detail: "LCP 1.4 s · JS 148 kB" },
];

// Beats: 0 queued · 1-5 checks pass · 6 preview with the panel · 7 approved · 8 merged and live.
const DELAYS = [800, 280, 300, 360, 280, 520, 900, 760] as const;

const LOADS = [
  { id: "BF-20418", lane: ["Columbus, OH", "Atlanta, GA"], when: "Today, 2:00 PM", status: "In transit" },
  { id: "BF-20411", lane: ["Dayton, OH", "Nashville, TN"], when: "Yesterday", status: "Delivered" },
  { id: "BF-20406", lane: ["Toledo, OH", "Louisville, KY"], when: "Dec 15", status: "Delivered" },
  { id: "BF-20433", lane: ["Columbus, OH", "Charlotte, NC"], when: "Dec 19", status: "Booked" },
];

export function ShipScene() {
  const film = useFilm(DELAYS);
  const scene = useRef<HTMLDivElement>(null);
  const b = film.beat;
  const passed = Math.min(CHECKS.length, b);
  const preview = b >= 6;
  const approved = b >= 7;
  const merged = b >= 8;
  const url = merged ? "portal.brakemoor.example/shipments" : preview ? "brakemoor-portal-git-shipment-approvals.vercel.app/shipments" : "portal.brakemoor.example/shipments";
  const cursor = b === 6 ? "approve" : b === 7 ? "merge" : null;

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
        aria-label="A pull request on a freight company's customer portal: five checks pass, a preview deploys with a new approval panel, a charge is approved in it, and the change merges to production."
      >
        {/* ---- GitHub: the pull request -------------------------------- */}
        <Browser className={s.pr} url="github.com/brakemoor/portal/pull/214" mark="github">
          <div className={s.gh}>
            <h3 className={s.ghTitle}>
              Add shipment approvals to the customer portal <span>#214</span>
            </h3>
            <p className={s.ghMeta}>
              <span className={s.ghState} data-merged={merged || undefined}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  {merged ? (
                    <path fill="currentColor" d="M5 3.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm0 2.122a2.25 2.25 0 1 0-1.5 0v5.256a2.25 2.25 0 1 0 1.5 0V9.1c.627.47 1.406.75 2.25.75h2.128a2.251 2.251 0 1 0 0-1.5H7.25A2.25 2.25 0 0 1 5 6.1V5.372ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm7.5-3.75a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Z" />
                  ) : (
                    <path fill="currentColor" d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z" />
                  )}
                </svg>
                {merged ? "Merged" : "Open"}
              </span>
              <span>
                <b>dana-k</b> {merged ? "merged" : "wants to merge"} 6 commits<span className={s.ghInto}> into <code>main</code> from <code>shipment-approvals</code></span>
              </span>
            </p>
            <div className={s.ghBody}>
              <div className={s.diff}>
                <p className={s.diffFile}>
                  app/(portal)/shipments/approval-panel.tsx <span>+64 −3</span>
                </p>
                <pre className={s.code}>
                  <code>
                    <span data-add="">{`+ export function ApprovalPanel({ charge }: Props) {`}</span>
                    <span data-add="">{`+   const approve = useApprove(charge.id);`}</span>
                    <span data-add="">{`+     <Panel title="Awaiting your approval">`}</span>
                  </code>
                </pre>
              </div>
              <div className={s.checks} data-done={passed === CHECKS.length || undefined}>
                <p className={s.checksHead}>
                  <Tick done={passed === CHECKS.length} />
                  {passed === CHECKS.length ? "All checks have passed" : "Some checks haven’t completed yet"}
                  <span>
                    {passed} of {CHECKS.length}
                  </span>
                </p>
                <ul role="list">
                  {CHECKS.map((c, i) => (
                    <li key={c.name} data-done={i < passed || undefined}>
                      <Tick done={i < passed} />
                      <b>{c.name}</b>
                      <span>{i < passed ? c.detail : "In progress"}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={s.bot} data-on={preview || undefined}>
                <Mark slug="vercel" size={13} />
                <p>
                  <b>Preview ready</b>
                  <span>brakemoor-portal-git-shipment-approvals.vercel.app</span>
                </p>
              </div>
              <div className={s.merge}>
                <span className={s.mergeBtn} data-at="merge" data-merged={merged || undefined} data-ready={passed === CHECKS.length || undefined}>
                  {merged ? "Merged into main" : "Merge pull request"}
                </span>
                <span className={s.mergeNote}>{merged ? "Deployed to production" : passed === CHECKS.length ? "Approved by 1 reviewer" : "Waiting on checks"}</span>
              </div>
            </div>
          </div>
        </Browser>

        {/* ---- The portal, on the preview and then live ------------------ */}
        <Browser className={s.portal} url={url} mono="B">
          <div className={s.app}>
            <aside className={s.side}>
              <p className={s.logo}>
                <span aria-hidden="true">B</span> Brakemoor
              </p>
              <ul role="list">
                <li data-on="">Shipments</li>
                <li>Quotes</li>
                <li>Invoices</li>
                <li>Documents</li>
              </ul>
              <p className={s.account}>
                Hollisford Paper Co.
                <span>Shipper account</span>
              </p>
            </aside>
            <div className={s.main}>
              <div className={s.mainHead}>
                <h3>Shipments</h3>
                <span className={s.env} data-live={merged || undefined}>
                  {merged ? "Live" : preview ? "Preview" : "Live"}
                </span>
              </div>
              <div className={s.panel} data-on={preview || undefined} data-approved={approved || undefined}>
                <div className={s.panelText}>
                  <p className={s.panelTitle}>{approved ? "Approved" : "Awaiting your approval"}</p>
                  <p>
                    Detention at pickup, 2 hours, on BF-20418: <b>$150.00</b>
                  </p>
                </div>
                <div className={s.panelActions}>
                  {approved ? (
                    <span className={s.done}>
                      <Tick done /> Approved by you, 10:42 AM
                    </span>
                  ) : (
                    <>
                      <span className={s.ghost}>Ask a question</span>
                      <span className={s.approve} data-at="approve">
                        Approve
                      </span>
                    </>
                  )}
                </div>
              </div>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Load</th>
                    <th>Lane</th>
                    <th>Status</th>
                    <th>Pickup</th>
                  </tr>
                </thead>
                <tbody>
                  {LOADS.map((l) => (
                    <tr key={l.id}>
                      <td>{l.id}</td>
                      <td>
                        {l.lane[0]} <span aria-hidden="true">→</span> {l.lane[1]}
                      </td>
                      <td>
                        <span className={s.status} data-s={l.status}>
                          {l.status}
                        </span>
                      </td>
                      <td>{l.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Browser>

        {/* ---- The same portal on a phone -------------------------------- */}
        <Phone className={s.phone}>
          <div className={s.mob}>
            <p className={s.mobBar}>
              <span aria-hidden="true">B</span> Shipments
            </p>
            <div className={s.mobPanel} data-on={preview || undefined} data-approved={approved || undefined}>
              <p className={s.panelTitle}>{approved ? "Approved" : "Awaiting your approval"}</p>
              <p>Detention, 2 hours · $150.00</p>
              {approved ? (
                <span className={s.done}>
                  <Tick done /> Approved, 10:42 AM
                </span>
              ) : (
                <span className={s.mobBtn}>Approve</span>
              )}
            </div>
            <ul role="list" className={s.mobList}>
              {LOADS.slice(0, 3).map((l) => (
                <li key={l.id}>
                  <b>
                    {l.lane[0].split(",")[0]} → {l.lane[1].split(",")[0]}
                  </b>
                  <span>
                    {l.id} · {l.when}
                  </span>
                  <span className={s.status} data-s={l.status}>
                    {l.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Phone>

        <Cursor scene={scene} at={film.still ? null : cursor} click={cursor !== null} />
      </div>
      <figcaption className={s.caption}>
        <span>One change to a freight company’s customer portal: checked, previewed, approved and shipped.</span>
        {!film.still && <PlayButton playing={film.playing} ended={film.ended} onClick={film.toggle} />}
      </figcaption>
    </figure>
  );
}
