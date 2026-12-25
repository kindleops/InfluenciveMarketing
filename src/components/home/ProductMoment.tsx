"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import o from "@/components/optic/optic.module.css";
import { prefersReducedMotion as still } from "@/lib/motion";
import s from "./product.module.css";

/*
 * Five scattered things (a mail thread, a tracker, a chat message, a zip, a
 * status meeting) leave the pile one at a time and land in the one place
 * people log into. Each brings the fact that was missing there: a date, an
 * owner, the current file, the real progress. The portal is drawn after the
 * client portal in this codebase; Halden Light Co. is not a client.
 *
 * It plays once and rests on the decision that is waiting, which can be
 * approved. Pressing any slip sends it across, or shows where it lives now.
 */

type Zone = "time" | "work" | "ask" | "files" | "status";
/** 0: still in the pile. 1: on its way. 2: home. */
type At = 0 | 1 | 2;

const SLIPS: { kind: string; title: string; note: string; zone: Zone; now: string }[] = [
  { kind: "Email", title: "Re: re: re: launch dates?", note: "14 replies, 5 people", zone: "time", now: "A launch date on the timeline" },
  { kind: "Sheet", title: "Q4 tracker (FINAL v3)", note: "Last edited by someone", zone: "work", now: "Live progress on every workstream" },
  { kind: "Chat", title: "can someone approve the ads", note: "Unanswered for 2 days", zone: "ask", now: "A decision with an owner and a due\u00a0date" },
  { kind: "Drive", title: "Creative_round2_new.zip", note: "Which one is current?", zone: "files", now: "One current version, attached to it" },
  { kind: "Meeting", title: "Weekly status", note: "60 minutes to learn what changed", zone: "status", now: "Status that updates from the work" },
];
const NONE: At[] = SLIPS.map(() => 0);
const ALL: At[] = SLIPS.map(() => 2);

const DAYS = ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18", "Sat 19", "Sun 20", "Mon 21", "Tue 22", "Wed 23", "Thu 24", "Fri 25", "Sat 26", "Sun 27"];

const FLIGHT = 900;
const LANDS = 600;

export function ProductMoment({ children }: { children: ReactNode }) {
  const [at, setAt] = useState<At[]>(NONE);
  const [focus, setFocus] = useState<Zone | null>(null);
  const [approved, setApproved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const papers = useRef<(HTMLSpanElement | null)[]>([]);
  const taken = useRef(false);
  // The slip in the air and the moment it lands, so a new start can call both off.
  const air = useRef(new Set<{ sheet: HTMLElement; lands: number }>());
  const clear = useCallback(() => {
    for (const { sheet, lands } of air.current) {
      window.clearTimeout(lands);
      sheet.remove();
    }
    air.current.clear();
  }, []);
  useEffect(() => clear, [clear]);

  const put = useCallback((i: number, x: At) => setAt((a) => a.map((v, k) => (k === i ? x : v))), []);

  /** A slip leaves the pile and lands where it belongs. */
  const send = useCallback(
    (i: number) => {
      const { zone } = SLIPS[i];
      const stage = root.current;
      const from = papers.current[i];
      const to = stage?.querySelector<HTMLElement>(`[data-land="${zone}"]`);
      const land = () => {
        put(i, 2);
        setFocus(zone);
      };
      if (!stage || !from || !to || still()) return land();
      const box = stage.getBoundingClientRect();
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const sheet = from.cloneNode(true) as HTMLElement;
      sheet.classList.add(s.flying);
      Object.assign(sheet.style, { left: `${a.left - box.left}px`, top: `${a.top - box.top}px`, width: `${from.offsetWidth}px`, height: `${from.offsetHeight}px` });
      stage.append(sheet);
      const x = b.left + Math.min(b.width, 240) / 2 - (a.left + a.width / 2);
      const y = b.top + b.height / 2 - (a.top + a.height / 2);
      const tilt = getComputedStyle(from).rotate;
      sheet.animate(
        [
          { transform: "none", rotate: tilt, opacity: 1, offset: 0 },
          { transform: "translateY(-14px) scale(1.03)", rotate: "0deg", opacity: 1, offset: 0.2 },
          // It is paper until it lands; only then does the place take it in.
          { transform: `translate(${x}px, ${y}px) scale(0.66)`, rotate: "0deg", opacity: 1, offset: 0.9 },
          { transform: `translate(${x}px, ${y}px) scale(0.62)`, rotate: "0deg", opacity: 0, offset: 1 },
        ],
        { duration: FLIGHT, easing: "cubic-bezier(0.5, 0, 0.15, 1)", fill: "forwards" },
      ).onfinish = () => {
        sheet.remove();
        air.current.delete(flight);
      };
      const flight = { sheet, lands: window.setTimeout(land, LANDS) };
      air.current.add(flight);
      put(i, 1);
    },
    [put],
  );

  /* Starts once, when most of it can be seen; holds while it is off screen. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (still()) {
      const raf = requestAnimationFrame(() => setAt(ALL));
      return () => cancelAnimationFrame(raf);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        const seen = e.intersectionRect.height / Math.min(e.boundingClientRect.height, window.innerHeight);
        if (seen < 0.6 || taken.current) return;
        taken.current = true;
        setPlaying(true);
      },
      { threshold: [0, 0.2, 0.35, 0.5, 0.6, 0.7, 0.85, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* One slip at a time, then rest with nothing marked but what is waiting. */
  useEffect(() => {
    if (!playing || !near || at.includes(1)) return;
    const next = at.indexOf(0);
    const t = window.setTimeout(
      () => {
        if (next >= 0) return send(next);
        setPlaying(false);
        setFocus(null);
      },
      next === 0 ? 1100 : next > 0 ? 720 : 1800,
    );
    return () => window.clearTimeout(t);
  }, [playing, near, at, send]);

  const pick = (i: number) => {
    taken.current = true;
    setPlaying(false);
    if (at[i] === 0) send(i);
    else setFocus(SLIPS[i].zone);
  };
  const foot = useRef<HTMLDivElement>(null);
  const approve = (e: MouseEvent<HTMLButtonElement>) => {
    // The button goes with the approval: a keyboard keeps its place, on the answer.
    if (e.currentTarget.matches(":focus-visible")) requestAnimationFrame(() => foot.current?.focus({ preventScroll: true }));
    taken.current = true;
    setPlaying(false);
    put(2, 2);
    setApproved(true);
    setFocus("ask");
  };
  const ended = !playing && !at.includes(0);
  const toggle = () => {
    taken.current = true;
    if (!ended) return setPlaying(!playing);
    clear();
    setAt(NONE);
    setApproved(false);
    setFocus(null);
    setPlaying(!still());
    if (still()) setAt(ALL);
  };

  const has = (z: Zone) => at[SLIPS.findIndex((b) => b.zone === z)] === 2;
  const mark = (z: Zone) => ({ "data-zone": z, "data-land": z, "data-in": has(z) || undefined, "data-lit": focus === z || undefined });
  const waiting = approved ? 5 : 6;

  const work: [string, number, number, number, string][] = [
    ["Website redesign", 12, 14, 18, "In progress"],
    ["Holiday launch", 3, approved ? 7 : 5, 9, approved ? "Unblocked" : "Waiting on you"],
    ["Order intake agent", 3, 4, 6, "In review"],
    ["Spring catalog", 0, 2, 11, "In progress"],
  ];

  return (
    <div className={s.moment} ref={root}>
      <div className={s.words}>{children}</div>

      <div className={s.from}>
        <ul className={s.pile} role="list" aria-label="Where the work was">
          {SLIPS.map((b, i) => (
            <li key={b.kind} data-at={at[i]} data-kind={b.kind} style={{ "--i": i } as CSSProperties}>
              <button type="button" data-moved={at[i] === 2 || undefined} onClick={() => pick(i)} onPointerEnter={() => !playing && at[i] === 2 && setFocus(b.zone)} aria-label={`${b.kind}, ${b.title}. Now: ${b.now}`}>
                <span
                  className={s.slip}
                  ref={(el) => {
                    papers.current[i] = el;
                  }}
                >
                  <span className={s.slipHead}>
                    <span>{b.kind}</span>
                    <span>{b.note}</span>
                  </span>
                  <b>{b.title}</b>
                </span>
                <span className={s.home}>
                  <s>{b.title}</s>
                  <b>{b.now}</b>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={`${o.transport} ${s.again}`} onClick={toggle} aria-label={playing ? "Pause the move" : ended ? "Play the move again" : "Play the move"}>
          <svg viewBox="0 0 14 14" aria-hidden="true">
            {ended ? (
              <path d="M2.2 7a4.8 4.8 0 1 0 1.6-3.6M4 1v2.7h2.7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d={playing ? "M3.4 2.4h2.4v9.2H3.4zM8.2 2.4h2.4v9.2H8.2z" : "M4.4 2.4 11 7l-6.6 4.6z"} fill="currentColor" />
            )}
          </svg>
        </button>
      </div>

      <figure className={s.stage}>
        <div className={`${o.slab} ${s.portal}`}>
          <div className={s.side} aria-hidden="true">
            <span className={s.org}>
              <i>HL</i>
              <span>
                Halden Light Co.
                <small>Client portal</small>
              </span>
            </span>
            <span data-on="">Command</span>
            <span>Workstreams</span>
            <span>
              Approvals <em>{waiting}</em>
            </span>
            <span>Deliverables</span>
            <span>
              Messages <em>2</em>
            </span>
            <span>Reports</span>
          </div>

          <div className={s.main}>
            <div className={s.top}>
              <p className={s.hello}>Good morning, Morgan</p>
              <p className={s.status} {...mark("status")}>
                <span className={s.swap}>
                  <span>Last status: Friday&rsquo;s meeting</span>
                  <span>
                    <i /> Updated from the work, 2 min ago
                  </span>
                </span>
              </p>
            </div>

            <div className={s.card} {...mark("time")} aria-hidden="true">
              <div className={s.cardHead}>
                <b>Next 14 days</b>
                <span>12 milestones</span>
              </div>
              <div className={s.days}>
                {DAYS.map((d, i) => (
                  <span key={d} data-today={i === 0 || undefined}>
                    {d.slice(0, 3)}
                    <b>{d.slice(4)}</b>
                  </span>
                ))}
              </div>
              <div className={s.track}>
                <span style={{ gridColumn: "2 / span 4" }} data-c={approved ? "done" : "need"}>
                  Ad set
                </span>
                <span style={{ gridColumn: "5 / span 4", gridRow: 2 }} data-c="need">
                  Photo selects
                </span>
                <span className={s.launch} style={{ gridColumn: "8 / span 4" }} data-c="launch">
                  Holiday launch
                </span>
                <span style={{ gridColumn: "11 / span 4", gridRow: 2 }} data-c="mile">
                  Results review
                </span>
              </div>
            </div>

            <div className={s.row}>
              <div className={s.card} {...mark("ask")}>
                <div className={s.cardHead}>
                  <b>Needs your decision</b>
                  <em>{waiting}</em>
                </div>
                <p className={s.askTitle}>Approve the holiday ad set</p>
                <p className={s.askText}>Paid audiences and the launch emails wait on this.</p>
                <p className={s.file} {...mark("files")}>
                  <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 1.5h4l2.5 2.5v6.5H3z" fill="none" stroke="currentColor" strokeWidth="1.1" />
                  </svg>
                  <span className={s.swap}>
                    <span>No file attached</span>
                    <span>
                      Creative, round 2 <em>current</em>
                    </span>
                  </span>
                </p>
                <div ref={foot} className={s.askFoot} role="status" tabIndex={approved ? -1 : undefined}>
                  {approved ? (
                    <span className={s.done}>
                      <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Approved by you, just now
                    </span>
                  ) : (
                    <>
                      <span className={`${s.swap} ${s.due}`}>
                        <span>No owner, no date</span>
                        <span>Avery Sato, due tomorrow</span>
                      </span>
                      <button type="button" onClick={approve}>
                        Approve
                      </button>
                    </>
                  )}
                </div>
                <ul className={s.nextUp} role="list" aria-hidden="true">
                  <li>
                    Confirm the promotion dates <span>Thursday</span>
                  </li>
                  <li>
                    Choose two of the five photos <span>Friday</span>
                  </li>
                </ul>
              </div>

              <div className={s.card} {...mark("work")} aria-hidden="true">
                <div className={s.cardHead}>
                  <b>Active work</b>
                  <span className={s.swap}>
                    <span>As of last week</span>
                    <span>Live</span>
                  </span>
                </div>
                {work.map(([name, was, is, of, state]) => (
                  <div key={name} className={s.work}>
                    <b>{name}</b>
                    <em data-st={state}>{state}</em>
                    <span className={s.bar}>
                      <i style={{ "--p": (has("work") ? is : was) / of } as CSSProperties} />
                    </span>
                    <small>
                      {has("work") ? is : was} of {of} done
                    </small>
                  </div>
                ))}
              </div>

              <div className={`${s.card} ${s.third}`} aria-hidden="true">
                <div className={s.cardHead}>
                  <b>Latest from the team</b>
                </div>
                <p>
                  <b>Avery Sato</b>
                  Round 2 is in. The type on the second frame is larger.
                </p>
                <p>
                  <b>Order intake agent</b>
                  Four of six test orders matched. Two are with the team.
                </p>
                <p>
                  <b>Website redesign</b>
                  The new product page is ready to look at.
                </p>
              </div>
            </div>
          </div>
        </div>
        <figcaption className="sr-only">
          An example client portal: a two-week timeline with the launch on it, the decision that is waiting with its file, owner and due date, and live progress on each workstream.
        </figcaption>
      </figure>
    </div>
  );
}
