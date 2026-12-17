"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { heldStay, longDate, nightsLabel, weekday } from "./stay";
import s from "./record.module.css";

/*
 * The house's side of the same stay: Wrenmoor House's guest record (a
 * fictional hotel and guest), with the note before arrival drafted from it
 * lying across it for the front desk to approve. It reads the stay the
 * booking example above holds, so the dates agree.
 *
 * Staged: the record, then the note, rise into place once when they are
 * first seen. Without scripting, with reduced motion, or when the section is
 * already in view at load, both are simply there. The one control is the
 * visitor's.
 */

export function GuestRecord() {
  const stay = useSyncExternalStore(heldStay.subscribe, heldStay.get, heldStay.server);
  const [approved, setApproved] = useState(false);
  const [stage, setStage] = useState<"rest" | "armed" | "seen">("rest");
  const root = useRef<HTMLElement>(null);
  const day = weekday(stay.arrive);
  const sendOn = longDate(stay.arrive - 1);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only a record still (nearly all) below the fold waits to be seen; one already on screen stays put.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setStage("seen");
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    // Hide only once the observer is watching, so nothing can stay hidden.
    const frame = requestAnimationFrame(() => setStage((now) => (now === "rest" ? "armed" : now)));
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <article ref={root} className={s.stage} data-stage={stage} aria-label="Example: a guest record at Wrenmoor House">
      <div className={s.record}>
        <header className={s.bar}>
          <p className={s.mark}>Wrenmoor House</p>
          <p className={s.where}>Guests</p>
        </header>
        <div className={s.body}>
          <p className={s.name}>Mrs E. Hart</p>
          <p className={s.stay}>
            Third stay. Arriving {longDate(stay.arrive)}, about 9.30 pm, {nightsLabel(stay.nights)} in the Garden Room.
          </p>
          <dl className={s.prefs}>
            <div>
              <dt>Dining</dt>
              <dd>Late supper, no shellfish.</dd>
            </div>
            <div>
              <dt>Room</dt>
              <dd>Garden side, away from the lift.</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>Email only, about her stays.</dd>
            </div>
          </dl>
          <p className={s.kept}>Noted once, at the first enquiry. Carried to every stay.</p>
        </div>
      </div>

      <section className={s.note} data-approved={approved ? "" : undefined} aria-label="Message before arrival">
        <p className={s.when}>Before arrival, to send {sendOn} at 10 am</p>
        <div className={s.letter}>
          <p>Dear Mrs Hart,</p>
          <p>
            We look forward to welcoming you back on {day}. Your room is on the garden side, as before, and supper will keep until a quarter to ten, without shellfish. If your train changes, reply to this note and we will hold the table.
          </p>
        </div>
        {/* One button that changes its job, so focus stays on it. */}
        <div className={s.act}>
          <button type="button" className={approved ? s.quiet : s.primary} onClick={() => setApproved(!approved)}>
            {approved ? "Undo" : "Approve"}
          </button>
          {approved && <p className={s.by}>Approved. It goes on {sendOn}.</p>}
        </div>
        <p className="sr-only" role="status">
          {approved ? `Approved. The message goes on ${sendOn}.` : ""}
        </p>
      </section>
    </article>
  );
}
