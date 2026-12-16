"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ARRIVAL_DAYS, DEFAULT_STAY, MAX_NIGHTS, RATE, longDate, money, nightsLabel, reference, shortDate } from "./stay";
import s from "./booking.module.css";

/*
 * The hotel's own booking experience, as Wrenmoor House (fictional) would
 * have it: choose the room and dates, a calm confirmation, then what the
 * guest sees on the day. Three states in one fixed frame, so stepping never
 * moves the page. The first change plays once when the frame is seen; after
 * that every change is the visitor's. With reduced motion nothing plays.
 */

type Step = "choose" | "reserve" | "arrive";

const STEPS: { id: Step; label: string }[] = [
  { id: "choose", label: "Choose" },
  { id: "reserve", label: "Reserve" },
  { id: "arrive", label: "Arrive" },
];

const P = "/stage3/hospitality/";
const SIZES = "(max-width: 700px) 100vw, 660px";

export function Booking() {
  const [step, setStep] = useState<Step>("choose");
  const [arrive, setArrive] = useState<number>(DEFAULT_STAY.arrive);
  const [nights, setNights] = useState<number>(DEFAULT_STAY.nights);
  const [guests, setGuests] = useState<number>(DEFAULT_STAY.guests);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const id = useId();

  const depart = arrive + nights;
  const total = money(RATE * nights);
  const guestsLabel = guests === 1 ? "1 guest" : "2 guests";

  // The first change, once, when the frame is in view and still untouched.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) setStep("reserve");
        }, 1100);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const touch = () => {
    touched.current = true;
  };
  const go = (next: Step) => {
    touch();
    setStep(next);
    setSaid(next === "choose" ? "Choose your stay." : next === "reserve" ? `Reserved: the Garden Room, ${shortDate(arrive)} to ${shortDate(depart)}.` : `Arrival day: room 304, ${longDate(arrive)}.`);
  };

  return (
    <div ref={root} className={s.product} data-demo="" data-step={step} onPointerDown={touch} onKeyDown={touch} onChangeCapture={touch}>
      <p className={s.mark}>Wrenmoor House</p>

      <div className={s.steps} role="group" aria-label="Booking steps">
        {STEPS.map((x) => (
          <button key={x.id} type="button" className={s.step} aria-current={step === x.id ? "step" : undefined} onClick={() => go(x.id)}>
            {x.label}
          </button>
        ))}
      </div>

      <div className={s.photo}>
        <picture>
          <source type="image/avif" srcSet={`${P}room-304-1200.avif 1200w, ${P}room-304-2400.avif 2400w`} sizes={SIZES} />
          <img
            className={s.shot}
            src={`${P}room-304.jpg`}
            alt="The Garden Room at Wrenmoor House: a wide bed with a green headboard, an open fire and a sash window onto the garden in evening light."
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            aria-hidden={step === "arrive" ? true : undefined}
          />
        </picture>
        <picture>
          <source type="image/avif" srcSet={`${P}key-304-1200.avif 1200w, ${P}key-304-2400.avif 2400w`} sizes={SIZES} />
          <img
            className={`${s.shot} ${s.key}`}
            src={`${P}key-304.jpg`}
            alt="A brass key with a fob engraved 304, lying on green baize beside a welcome note from the front desk."
            width={1600}
            height={900}
            decoding="async"
            aria-hidden={step === "arrive" ? undefined : true}
          />
        </picture>
      </div>

      <div className={s.panels}>
        {/* Choose */}
        <div role="group" className={`${s.panel} ${s.choose}`} aria-label="Choose your stay" data-on={step === "choose" ? "" : undefined} inert={step !== "choose"}>
          <div className={s.head}>
            <div>
              <p className={s.title}>The Garden Room</p>
              <p className={s.sub}>A wide bed, an open fire and sash windows over the walled garden. Breakfast is included.</p>
            </div>
            <p className={s.rate}>
              <span className={s.figure}>{money(RATE)}</span> a night
              <span className={s.total}>
                {total} for {nightsLabel(nights)}
              </span>
            </p>
          </div>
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
            <button type="button" className={s.primary} onClick={() => go("reserve")}>
              Reserve
            </button>
          </div>
        </div>

        {/* Reserve */}
        <div role="group" className={`${s.panel} ${s.reserve}`} aria-label="Your reservation" data-on={step === "reserve" ? "" : undefined} inert={step !== "reserve"}>
          <div className={s.head}>
            <div>
              <p className={s.title}>Your room is reserved.</p>
              <p className={s.sub}>
                {nightsLabel(nights)} with breakfast, {total}. Pay at the house.
              </p>
            </div>
            <div className={s.actions}>
              <button type="button" className={s.primary} onClick={() => go("arrive")}>
                See the day you arrive
              </button>
              <button type="button" className={s.quiet} onClick={() => go("choose")}>
                Change dates
              </button>
            </div>
          </div>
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
        </div>

        {/* Arrive */}
        <div role="group" className={`${s.panel} ${s.arrive}`} aria-label="The day you arrive" data-on={step === "arrive" ? "" : undefined} inert={step !== "arrive"}>
          <div className={s.door}>
            <p className={s.day}>{longDate(arrive)}</p>
            <p className={s.room}>Room 304</p>
            <p className={s.sub}>Third floor, on the garden side. Your key is at the front desk.</p>
            <button type="button" className={s.quiet} onClick={() => go("choose")}>
              Book another stay
            </button>
          </div>
          <blockquote className={s.note}>
            <p>Welcome back. Your room is ready, on the garden side as before, and the fire is lit. Supper will keep until a quarter to ten.</p>
            <footer>The front desk</footer>
          </blockquote>
        </div>
      </div>

      <p className="sr-only" role="status">
        {said}
      </p>
    </div>
  );
}
