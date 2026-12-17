"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ARRIVAL_DAYS, DEFAULT_STAY, MAX_NIGHTS, RATE, heldStay, longDate, money, nightsLabel, reference, shortDate } from "./stay";
import s from "./booking.module.css";

/*
 * The hotel's own booking experience, as Wrenmoor House (fictional) would
 * have it: choose the room and dates, a calm confirmation, then what the
 * guest sees on the day. Three states in one fixed frame, so stepping never
 * moves the page. Nothing plays on its own: the frame rests on the booking
 * and every change is the visitor's, made with the product's own buttons.
 *
 * The frame sets its layout by its own width (a container query), not the
 * window's: under 620px it is the hotel's mobile booking flow.
 */

type Step = "choose" | "reserve" | "arrive";

const P = "/stage3/hospitality/";
const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The figure on show runs to a new value in about a quarter of a second
 * rather than jumping, so the visitor sees the total change. It starts at the
 * value the server rendered and never animates at load.
 */
function useRolled(target: number) {
  const [shown, setShown] = useState(target);
  const now = useRef(target);
  useEffect(() => {
    const from = now.current;
    if (from === target) return;
    // With reduced motion the figure changes in one frame.
    const length = still() ? 0 : 240;
    const start = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const k = length ? Math.min(1, Math.max(0, (t - start) / length)) : 1;
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      now.current = v;
      setShown(v);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}
const SIZES = "(max-width: 700px) 100vw, 660px";

export function Booking() {
  const [step, setStep] = useState<Step>("choose");
  const [arrive, setArrive] = useState<number>(DEFAULT_STAY.arrive);
  const [nights, setNights] = useState<number>(DEFAULT_STAY.nights);
  const [guests, setGuests] = useState<number>(DEFAULT_STAY.guests);
  const [said, setSaid] = useState("");
  // Set by the visitor's first change of state: from then on states arrive with their staged motion.
  // (Not by a change of dates: that would restage the booking the visitor is using.)
  const [moved, setMoved] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const cell = useRef<HTMLDivElement>(null);
  // The states' cell height before a change; on a phone each state is its own height (booking.module.css).
  const before = useRef<number | null>(null);
  const id = useId();

  const depart = arrive + nights;
  const total = money(RATE * nights);
  const rolled = money(useRolled(RATE * nights));
  const guestsLabel = guests === 1 ? "1 guest" : "2 guests";

  // A later visit to the page starts from the default stay again.
  useEffect(() => () => heldStay.set(DEFAULT_STAY), []);

  // On a phone the cell takes the new state's height and the photograph the rest: eased, not snapped.
  useLayoutEffect(() => {
    const el = cell.current;
    const from = before.current;
    before.current = null;
    if (!el || from === null || still()) return;
    const to = el.offsetHeight;
    if (Math.abs(to - from) < 1) return;
    el.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 280, easing: EASE });
  }, [step]);

  /** A click with no pointer behind it (detail 0) came from the keyboard. */
  const go = (next: Step, e: MouseEvent) => {
    setMoved(true);
    before.current = cell.current?.offsetHeight ?? null;
    setStep(next);
    if (next === "reserve") heldStay.set({ arrive, nights, guests });
    setSaid(next === "choose" ? "Choose your stay." : next === "reserve" ? `Reserved: the Garden Room, ${shortDate(arrive)} to ${shortDate(depart)}.` : `Arrival day: room 304, ${longDate(arrive)}.`);
    // The pressed button is leaving; a keyboard user's focus moves to the state that arrives.
    if (e.detail === 0) requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-panel="${next}"]`)?.focus({ preventScroll: true }));
  };
  const panel = (name: Step) => ({
    "data-panel": name,
    role: "group" as const,
    tabIndex: -1,
    "data-on": step === name ? "" : undefined,
    inert: step !== name,
  });

  return (
    <div className={s.frame}>
      <div ref={root} className={s.product} data-demo="" data-step={step} data-moved={moved ? "" : undefined}>
        <p className={s.mark}>Wrenmoor House</p>

        <div className={s.photo}>
          <picture>
            <source type="image/avif" srcSet={`${P}room-304-1200.avif 1200w, ${P}room-304-2400.avif 2400w`} sizes={SIZES} />
            <img
              className={s.shot}
              src={`${P}room-304.jpg`}
              alt="The Garden Room at Wrenmoor House: a wide bed with a green headboard, a fireplace and a sash window onto the garden in evening light."
              width={1600}
              height={900}
              fetchPriority="high"
              decoding="async"
              aria-hidden={step === "arrive" ? true : undefined}
            />
          </picture>
          <picture>
            <source type="image/avif" srcSet={`${P}key-304-close-960.avif 960w, ${P}key-304-close-1650.avif 1650w`} sizes={SIZES} />
            <img
              className={`${s.shot} ${s.key}`}
              src={`${P}key-304-close.jpg`}
              alt="A brass key with a fob engraved 304, lying on green baize across a welcome note from the front desk."
              width={1320}
              height={600}
              loading="lazy"
              decoding="async"
              aria-hidden={step === "arrive" ? undefined : true}
            />
          </picture>
        </div>

        <div ref={cell} className={s.panels}>
          {/* Choose */}
          <div {...panel("choose")} className={`${s.panel} ${s.choose}`} aria-label="Choose your stay">
            <p className={s.title}>The Garden Room</p>
            <p className={s.rate}>
              <span className={s.figure}>{money(RATE)}</span> a night
            </p>
            <p className={s.sub}>A wide bed, a fireplace and sash windows over the walled garden. Breakfast is included.</p>
            <div className={s.book}>
              <div className={s.fields}>
                <div className={s.field}>
                  <label htmlFor={`${id}-arrive`}>Arrive</label>
                  <select id={`${id}-arrive`} value={arrive} onChange={(e) => setArrive(Number(e.target.value))}>
                    {Array.from({ length: ARRIVAL_DAYS }, (_, d) => (
                      <option key={d} value={d}>
                        {shortDate(d)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={s.field}>
                  <label htmlFor={`${id}-depart`}>Depart</label>
                  <select id={`${id}-depart`} value={depart} onChange={(e) => setNights(Number(e.target.value) - arrive)}>
                    {Array.from({ length: MAX_NIGHTS }, (_, n) => (
                      <option key={n} value={arrive + n + 1}>
                        {shortDate(arrive + n + 1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={s.field}>
                  <label htmlFor={`${id}-guests`}>Guests</label>
                  <select id={`${id}-guests`} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                    <option value={1}>1 guest</option>
                    <option value={2}>2 guests</option>
                  </select>
                </div>
              </div>
              <button type="button" className={s.primary} onClick={(e) => go("reserve", e)}>
                Reserve
              </button>
            </div>
            <p className={s.total}>
              <span className={s.tick}>
                {rolled} for {nightsLabel(nights)}
              </span>
              . Pay at the house.
            </p>
          </div>

          {/* Reserve */}
          <div {...panel("reserve")} className={`${s.panel} ${s.reserve}`} aria-label="Your reservation">
            <p className={s.title}>Your room is reserved.</p>
            <p className={s.sub}>
              {nightsLabel(nights)} with breakfast, {total}. Pay at the house.
            </p>
            <dl className={s.facts}>
              <div>
                <dt>Arrive, from 3 pm</dt>
                <dd>{shortDate(arrive)}</dd>
              </div>
              <div>
                <dt>Depart, by 11 am</dt>
                <dd>{shortDate(depart)}</dd>
              </div>
              <div>
                <dt>Room, {guestsLabel}</dt>
                <dd>Garden Room</dd>
              </div>
              <div>
                <dt>Reference</dt>
                <dd>{reference(arrive, nights)}</dd>
              </div>
            </dl>
            <div className={s.actions}>
              <button type="button" className={s.primary} onClick={(e) => go("arrive", e)}>
                See the day you arrive
              </button>
              <button type="button" className={s.quiet} onClick={(e) => go("choose", e)}>
                Change dates
              </button>
            </div>
          </div>

          {/* Arrive */}
          <div {...panel("arrive")} className={`${s.panel} ${s.arrive}`} aria-label="The day you arrive">
            <div className={s.door}>
              <p className={s.day}>{longDate(arrive)}</p>
              <p className={s.room}>Room 304</p>
              <p className={s.sub}>Third floor, on the garden side. Your key is at the front desk.</p>
            </div>
            <blockquote className={s.note}>
              <p>Welcome back. Your room is ready, on the garden side as before, and the fire is lit. Supper will keep until a quarter to ten.</p>
              <footer>The front desk</footer>
            </blockquote>
            <button type="button" className={`${s.quiet} ${s.again}`} onClick={(e) => go("choose", e)}>
              Book another stay
            </button>
          </div>
        </div>

        <p className="sr-only" role="status">
          {said}
        </p>
      </div>
    </div>
  );
}
