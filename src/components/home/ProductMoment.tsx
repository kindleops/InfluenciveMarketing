"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./product.module.css";

/*
 * Signature moment four: product transformation. Work that lives in inbox
 * threads, spreadsheets, chat and status meetings moves, one piece at a
 * time, into one system people log into. The portal is drawn after the
 * client portal built in this codebase, on example data (a fictional
 * company, not a client). Visitors can pick any scattered item to see where
 * it lives now, and approve the decision waiting in the portal.
 */

type Zone = "time" | "work" | "ask" | "files" | "status";

const BEFORE: { k: string; t: string; d: string; zone: Zone; now: string }[] = [
  { k: "Email", t: "Re: re: re: launch dates?", d: "14 replies · 5 people", zone: "time", now: "A dated milestone on the timeline" },
  { k: "Sheet", t: "Q4 tracker (FINAL v3)", d: "Last edited by someone", zone: "work", now: "Live progress on each workstream" },
  { k: "Chat", t: "can someone approve the ads", d: "Unanswered · 2 days", zone: "ask", now: "An approval with context and a due date" },
  { k: "Drive", t: "Creative_round2_new.zip", d: "Which one is current?", zone: "files", now: "One current version, attached to the decision" },
  { k: "Meeting", t: "Weekly status", d: "60 minutes to learn what changed", zone: "status", now: "Status that updates from the work itself" },
];

const AFTER = [
  ["One timeline", "Every milestone and decision for the next two weeks, in one row."],
  ["Approvals with context", "Each request says why it matters and what it unblocks."],
  ["Live workstreams", "Progress comes from the work itself, not a status meeting."],
];

const DAYS = [
  ["Today", 8],
  ["Wed", 9],
  ["Thu", 10],
  ["Fri", 11],
  ["Sat", 12],
  ["Sun", 13],
  ["Mon", 14],
  ["Tue", 15],
  ["Wed", 16],
  ["Thu", 17],
  ["Fri", 18],
  ["Sat", 19],
  ["Sun", 20],
  ["Mon", 21],
] as const;
/* Markers per day index: n = needs you, m = team milestone, l = launch. */
const MARKS: Record<number, string> = { 1: "n", 3: "nn", 5: "n", 6: "l", 8: "nm", 10: "m", 13: "l" };

const STEP_MS = 1500;
const HOLD_MS = 7000;

export function ProductMoment() {
  // How many scattered items have moved in. SSR and reduced motion: all five.
  const [moved, setMoved] = useState(BEFORE.length);
  const [focus, setFocus] = useState<Zone | null>(null);
  const [approved, setApproved] = useState(false);
  const [auto, setAuto] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true;
          setMoved(0);
          setAuto(true);
        }
        setVisible(e.isIntersecting);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Autoplay: one item every STEP_MS, then hold the finished portal and replay.
  useEffect(() => {
    if (!auto || !visible) return;
    const done = moved >= BEFORE.length;
    const t = setTimeout(
      () => {
        if (done) {
          setMoved(0);
          setApproved(false);
          setFocus(null);
        } else {
          setMoved(moved + 1);
          setFocus(BEFORE[moved].zone);
        }
      },
      done ? HOLD_MS : moved === 0 ? 700 : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [auto, visible, moved]);

  const pick = (i: number) => {
    setAuto(false);
    setMoved(BEFORE.length);
    setFocus(BEFORE[i].zone);
  };
  const replay = () => {
    setMoved(0);
    setApproved(false);
    setFocus(null);
    setAuto(true);
  };
  const approve = () => {
    setAuto(false);
    setMoved(BEFORE.length);
    setApproved(true);
    setFocus("ask");
  };

  const has = (z: Zone) => BEFORE.findIndex((b) => b.zone === z) < moved;
  const waiting = approved ? 5 : 6;

  return (
    <div className={s.moment} ref={root}>
      <div className={s.before}>
        <div className={s.beforeHead}>
          <p className={s.tag}>Before</p>
          <button type="button" className={s.replay} onClick={replay}>
            Replay
          </button>
        </div>
        <ul role="list">
          {BEFORE.map((b, i) => (
            <li key={b.t} style={{ "--i": i } as CSSProperties}>
              <button type="button" className={s.item} onClick={() => pick(i)} data-moved={i < moved || undefined} data-focus={(i < moved && focus === b.zone) || undefined} aria-label={`${b.k}: ${b.t}. Now: ${b.now}`}>
                <span className={s.k}>{b.k}</span>
                <b>{b.t}</b>
                <span className={s.d}>{b.d}</span>
                <span className={s.now} aria-hidden="true">
                  Now: {b.now}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.arrow} aria-hidden="true">
        <svg viewBox="0 0 120 24">
          <path d="M0 12 H110 M102 5 L112 12 L102 19" />
        </svg>
      </div>

      <figure className={s.after}>
        <p className={s.tag}>After</p>
        <div className={s.portal} data-focus={focus ?? undefined}>
          <aside className={s.pSide} aria-hidden="true">
            <span className={s.pOrg}>
              <i>HL</i>
              <span>
                Halden Light Co.
                <small>Client portal</small>
              </span>
            </span>
            <span className={s.pNav} data-on="">
              Command <em>6 moving</em>
            </span>
            <span className={s.pNav}>Workstreams</span>
            <span className={s.pNav}>
              Approvals <em data-n="">{waiting}</em>
            </span>
            <span className={s.pNav}>Deliverables</span>
            <span className={s.pNav}>
              Messages <em data-n="">2</em>
            </span>
            <span className={s.pNav}>Reports</span>
          </aside>

          <div className={s.pMain}>
            <div className={s.pTop} aria-hidden="true">
              <span>
                Halden Light Co. <i>/</i> <b>Command</b>
              </span>
              <span className={s.pSearch}>Search or jump to…</span>
            </div>
            <p className={s.pHello} aria-hidden="true">
              Good morning, Morgan · Tuesday, December 8
            </p>
            <p className={s.pStats} data-zone="status" data-in={has("status") || undefined}>
              <span>
                <i data-c="m" /> <b>6</b> workstreams moving
              </span>
              <span>
                <i data-c="n" /> <b>{waiting}</b> decisions waiting on you
              </span>
              <span className={s.pUpd}>Updated from the work · 2 min ago</span>
            </p>

            <div className={s.pCard} data-zone="time" data-in={has("time") || undefined} aria-hidden="true">
              <div className={s.pCardHead}>
                <b>Next 14 days</b>
                <span>12 milestones</span>
              </div>
              <div className={s.pDays}>
                {DAYS.map(([d, n], i) => (
                  <span key={i} data-today={i === 0 || undefined}>
                    <span className={s.pDots}>
                      {(MARKS[i] ?? "").split("").map((c, j) => (
                        <i key={j} data-c={c === "n" && i === 1 && approved ? "done" : c} />
                      ))}
                    </span>
                    {d}
                    <small>{n}</small>
                  </span>
                ))}
              </div>
              <p className={s.pNext}>
                <i data-c={approved ? "done" : "n"} /> Tomorrow · {approved ? "Confirmed" : "Needs you"} <b>Confirm holiday promotion dates</b>
              </p>
            </div>

            <div className={s.pRow}>
              <div className={s.pCard} data-zone="ask" data-in={has("ask") || undefined}>
                <div className={s.pCardHead}>
                  <b>Needs your attention</b>
                  <span className={s.pCount}>{waiting}</span>
                </div>
                <div className={s.pAsk} data-approved={approved || undefined}>
                  <b>Approve the holiday ad set</b>
                  <span>Paid audiences and launch emails hang off this. Approving it unblocks the launch plan.</span>
                  <span className={s.pFile} data-zone="files" data-in={has("files") || undefined}>
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M3 1.5h4l2.5 2.5v6.5H3z" fill="none" stroke="currentColor" strokeWidth="1.1" />
                    </svg>
                    Creative · round 2 <em>current</em>
                  </span>
                  <span className={s.pAskFoot}>
                    {approved ? (
                      <span className={s.pDone}>
                        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                          <path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Approved by you · just now
                      </span>
                    ) : (
                      <>
                        <span className={s.pDue}>Due tomorrow · Avery Chen</span>
                        <button type="button" onClick={approve}>
                          Approve
                        </button>
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className={s.pCard} data-zone="work" data-in={has("work") || undefined} aria-hidden="true">
                <div className={s.pCardHead}>
                  <b>Active work</b>
                  <span>6 workstreams</span>
                </div>
                {[
                  ["Website redesign", 14, 18, "In progress"],
                  ["Holiday launch", approved ? 7 : 5, 9, approved ? "Unblocked" : "Waiting on you"],
                  ["Order intake agent", 4, 6, "In review"],
                ].map(([t, a, b, st]) => (
                  <div key={t as string} className={s.pWork}>
                    <span>
                      <b>{t}</b>
                      <em data-st={st}>{st}</em>
                    </span>
                    <span className={s.pBar}>
                      <i style={{ "--p": (a as number) / (b as number) } as CSSProperties} />
                    </span>
                    <small>
                      {a} / {b} done
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <figcaption className="sr-only">
          An example client portal for a fictional company: a two-week timeline, the decisions waiting on the client with an Approve button, and progress on each workstream.
        </figcaption>
        <ul className={s.points} role="list">
          {AFTER.map(([t, d]) => (
            <li key={t}>
              <b>{t}</b>
              {d}
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
}
