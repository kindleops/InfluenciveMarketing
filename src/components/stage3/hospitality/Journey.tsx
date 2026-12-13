"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { radioKeys } from "./radio-keys";
import s from "./journey.module.css";

/*
 * One guest, seven moments, one card. The three things she mentions in her
 * first letter are the visitor's to change; every later page follows from
 * them. Wrenmoor House and its guest are fictional; all data is example data.
 */

type Arrival = "early" | "late" | "midnight";
type Diet = "shellfish" | "vegetarian" | "none";
type Pref = "quiet" | "garden" | "lift";

const ARRIVAL: Record<Arrival, { label: string; time: string; phrase: string; supper: string; desk: string }> = {
  early: { label: "17:30", time: "17:30", phrase: "on the Friday at about half past five", supper: "Dinner for two at 20:00, by the garden doors", desk: "17:34" },
  late: { label: "21:30", time: "21:30", phrase: "late on the Friday, around half past nine", supper: "Supper for two held until 22:15", desk: "21:34" },
  midnight: { label: "After midnight", time: "00:30", phrase: "after midnight, as our flight lands late", supper: "A cold plate for two, in the room at 00:45", desk: "00:36" },
};
const DIET: Record<Diet, { label: string; phrase: string; card: string; kitchen: string }> = {
  shellfish: { label: "No shellfish", phrase: "My husband doesn't eat shellfish.", card: "No shellfish (her husband)", kitchen: "without shellfish" },
  vegetarian: { label: "Vegetarian", phrase: "We are both vegetarian.", card: "Vegetarian, both guests", kitchen: "from the garden menu" },
  none: { label: "Nothing to note", phrase: "", card: "Nothing noted", kitchen: "as the kitchen recommends" },
};
const PREF: Record<Pref, { label: string; phrase: string; card: string; no: string; kind: string; reasons: string[] }> = {
  quiet: { label: "Quiet, high up", phrase: "Somewhere quiet, high up if possible.", card: "Quiet, high floor", no: "304", kind: "Upper Room", reasons: ["Third floor, the highest with rooms", "Garden side, away from the drive", "End of the corridor, far from the lift"] },
  garden: { label: "Over the garden", phrase: "A room over the garden would be lovely.", card: "A view of the garden", no: "205", kind: "Garden Room", reasons: ["Second floor, over the canal", "French windows and a balcony", "Morning light across the lawn"] },
  lift: { label: "Near the lift", phrase: "Could we be near the lift? My husband walks with a cane.", card: "Near the lift, step-free", no: "106", kind: "Accessible King", reasons: ["Beside the lift, step-free from the door", "Walk-in shower with rails", "A wider door and room to turn"] },
};

const MOMENTS = [
  { id: "enquiry", n: "I", title: "The enquiry", date: "Mon 8 Feb", at: "10:12", stage: "Enquiry" },
  { id: "booked", n: "II", title: "Booked direct", date: "Mon 8 Feb", at: "10:36", stage: "Reservation held" },
  { id: "before", n: "III", title: "Before arrival", date: "Fri 5 Mar", at: "09:00", stage: "Expected in a week" },
  { id: "arrival", n: "IV", title: "Arrival", date: "Fri 12 Mar", at: "", stage: "In house" },
  { id: "stay", n: "V", title: "The stay", date: "Sat 13 Mar", at: "08:40", stage: "In house" },
  { id: "departure", n: "VI", title: "Departure", date: "Sun 14 Mar", at: "11:40", stage: "Departed" },
  { id: "return", n: "VII", title: "The return", date: "Mon 10 Jan", at: "09:30", stage: "Returning guest" },
] as const;

type Field = { k: string; v: string; at: number; group: "who" | "prefs" | "stay" | "memory" };

export function Journey() {
  const [i, setI] = useState(3);
  const [arrival, setArrival] = useState<Arrival>("late");
  const [diet, setDiet] = useState<Diet>("shellfish");
  const [pref, setPref] = useState<Pref>("quiet");
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spineList = useRef<HTMLOListElement | null>(null);
  const A = ARRIVAL[arrival];
  const D = DIET[diet];
  const P = PREF[pref];
  const m = MOMENTS[i];
  const arrDay = arrival === "midnight" ? "Sat 13 Mar" : "Fri 12 Mar";

  useEffect(() => {
    if (!playing) return;
    timer.current = setTimeout(() => {
      if (i >= MOMENTS.length - 1) setPlaying(false);
      else setI(i + 1);
    }, 4200);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [playing, i]);

  // On the phone the spine is a horizontal strip: keep the current moment in view without moving the page.
  useEffect(() => {
    const ol = spineList.current;
    const li = ol?.children[i] as HTMLElement | undefined;
    if (!ol || !li || ol.scrollWidth <= ol.clientWidth) return;
    const left = li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2;
    const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    ol.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  }, [i]);

  const go = (n: number) => {
    setPlaying(false);
    setI(Math.max(0, Math.min(MOMENTS.length - 1, n)));
  };
  const play = () => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return go(i + 1);
    if (i >= MOMENTS.length - 1) setI(0);
    setPlaying((p) => !p);
  };

  const fields: Field[] = [
    { k: "Guest", v: "Mrs Eleanor Hart and Mr Hart", at: 0, group: "who" },
    { k: "Visits", v: i >= 6 ? "One stay; second booked" : i >= 5 ? "One stay" : "First stay", at: i >= 6 ? 6 : i >= 5 ? 5 : 0, group: "who" },
    { k: "Room", v: P.card, at: 0, group: "prefs" },
    { k: "Diet", v: D.card, at: 0, group: "prefs" },
    { k: "Arriving", v: `${arrDay}, about ${A.time}`, at: 0, group: "prefs" },
    { k: "Contact", v: "Email about this stay only", at: 0, group: "who" },
    { k: "Reservation", v: `WH-27-4412 · ${P.kind} · two nights`, at: 1, group: "stay" },
    { k: "Booked", v: "Direct, on the house's own site", at: 1, group: "stay" },
    { k: "Occasion", v: "Wedding anniversary, Saturday", at: 2, group: "prefs" },
    { k: "Room assigned", v: `${P.no} · ${P.reasons[0].toLowerCase()}`, at: 3, group: "stay" },
    { k: "Kitchen", v: `${A.supper}, ${D.kitchen}`, at: 3, group: "stay" },
    { k: "Requests", v: "Car to the gallery; anniversary table; picnic", at: 4, group: "stay" },
    { k: "Remember", v: `Asked who painted the landscape in ${P.no}`, at: 5, group: "memory" },
    { k: "Contact", v: "A few letters a year (she agreed at departure)", at: 5, group: "who" },
    { k: "Next", v: `Invited back to ${P.no}; booked direct on 11 Jan`, at: 6, group: "memory" },
  ];
  // later values replace earlier ones with the same key
  const shown = new Map<string, Field>();
  for (const f of fields) if (f.at <= i) shown.set(f.k, f);
  const card = [...shown.values()];

  return (
    <div className={s.root} data-demo="">
      <div className={s.letterChoices} role="group" aria-label="What she wrote in her first letter">
        <p className={s.choicesLead}>In her first letter she wrote</p>
        <Choice label="Arrival" value={arrival} set={setArrival} opts={(Object.keys(ARRIVAL) as Arrival[]).map((k) => [k, ARRIVAL[k].label])} />
        <Choice label="Diet" value={diet} set={setDiet} opts={(Object.keys(DIET) as Diet[]).map((k) => [k, DIET[k].label])} />
        <Choice label="Room" value={pref} set={setPref} opts={(Object.keys(PREF) as Pref[]).map((k) => [k, PREF[k].label])} />
      </div>

      {/* One persistent live region with a one-line summary; the scene itself remounts (for its entrance) and is not live. */}
      <p className={s.sr} role="status">
        {`Moment ${i + 1} of ${MOMENTS.length}: ${m.title}. ${m.stage}.`}
      </p>
      <div className={s.body}>
        <nav className={s.spine} aria-label="Moments of the stay">
          <ol ref={spineList}>
            {MOMENTS.map((x, n) => (
              <li key={x.id} data-state={n < i ? "past" : n === i ? "now" : "next"}>
                <button type="button" onClick={() => go(n)} aria-current={n === i ? "step" : undefined}>
                  <span className={s.rn}>{x.n}</span>
                  <span className={s.mt}>{x.title}</span>
                  <span className={s.md}>{x.date.replace(/^\w{3} /, "")}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className={s.controls}>
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous moment">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            </button>
            <button type="button" onClick={play} className={s.play} aria-label={playing ? "Pause" : "Play the stay"}>
              {playing ? "Pause" : i >= MOMENTS.length - 1 ? "Play again" : "Play the stay"}
            </button>
            <button type="button" onClick={() => go(i + 1)} disabled={i === MOMENTS.length - 1} aria-label="Next moment">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
            </button>
          </div>
        </nav>

        <article className={s.scene} key={`${m.id}-${arrival}-${diet}-${pref}`}>
          <p className={s.kicker}>
            <span>Moment {m.n}</span>
            <span className={s.mono}>
              {m.id === "arrival" ? arrDay : m.date}
              {m.id === "arrival" ? ` · ${A.desk}` : m.at ? ` · ${m.at}` : ""}
              {m.id === "return" ? " · the next year" : ""}
            </span>
          </p>
          {m.id === "enquiry" && (
            <>
              <h3 className={s.h}>A letter, read once.</h3>
              <p className={s.lede}>She writes to reservations. What she mentions in passing becomes a preference on her card the moment the letter is read, so nobody asks her again.</p>
              <div className={s.letter}>
                <p>Dear Wrenmoor House,</p>
                <p>
                  We would like to stay for two nights from Friday 12 March, arriving <Hi>{A.phrase}</Hi>. {D.phrase && <Hi>{D.phrase}</Hi>} <Hi>{P.phrase}</Hi>
                </p>
                <p>With thanks, Eleanor Hart</p>
              </div>
            </>
          )}
          {m.id === "booked" && (
            <>
              <h3 className={s.h}>Booked on the house&apos;s own site.</h3>
              <p className={s.lede}>The reply links to a booking page that already knows her dates and her room. She books direct; a person in reservations confirms within the hour.</p>
              <div className={s.doc}>
                <p className={s.docHead}>
                  <span>Reservation</span>
                  <span className={s.mono}>WH-27-4412</span>
                </p>
                <dl className={s.dl}>
                  <dt>Stay</dt>
                  <dd>Fri 12 to Sun 14 March, two nights</dd>
                  <dt>Room</dt>
                  <dd>{P.kind}, chosen for &ldquo;{P.card.toLowerCase()}&rdquo;</dd>
                  <dt>Confirmed by</dt>
                  <dd>Reservations, at <span className={s.mono}>10:52</span></dd>
                  <dt>Channel</dt>
                  <dd>Direct. No agency between the house and its guest.</dd>
                </dl>
              </div>
            </>
          )}
          {m.id === "before" && (
            <>
              <h3 className={s.h}>One message, a week before.</h3>
              <p className={s.lede}>Not a newsletter: a short note that shows the house has listened, and asks the one thing it does not yet know.</p>
              <div className={s.letter} data-tone="house">
                <p>Dear Mrs Hart,</p>
                <p>
                  We have you arriving {arrival === "midnight" ? "after midnight" : `at about ${A.time}`} on the 12th. {A.supper.replace(/^./, (c) => c.toUpperCase())}, {D.kitchen}. Is there anything else we should know?
                </p>
              </div>
              <div className={s.letter} data-tone="reply">
                <p>
                  Thank you. <Hi>Saturday is our anniversary</Hi>, as it happens.
                </p>
              </div>
            </>
          )}
          {m.id === "arrival" && (
            <>
              <h3 className={s.h}>Expected, by name.</h3>
              <p className={s.lede}>The room was chosen from her letter two days ago. The night porter has a note, and the kitchen knows what to hold back.</p>
              <div className={s.doc}>
                <p className={s.docHead}>
                  <span>Front desk · arrivals</span>
                  <span className={s.mono}>{A.desk}</span>
                </p>
                <p className={s.room}>
                  Room <b>{P.no}</b> <span>{P.kind}</span>
                </p>
                <ul className={s.reasons}>
                  {P.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className={s.note}>
                  {A.supper}, {D.kitchen}. Fire lit in {P.no}. The porter meets the car.
                </p>
              </div>
            </>
          )}
          {m.id === "stay" && (
            <>
              <h3 className={s.h}>Requests become arrangements.</h3>
              <p className={s.lede}>She asks for three things over breakfast. Each is drafted from her card and confirmed by the person responsible before she hears back.</p>
              <ol className={s.arrs}>
                <li><span className={s.mono}>Sat 10:00</span> Car to the gallery <i>confirmed by the head porter</i></li>
                <li><span className={s.mono}>Sat 13:00</span> Picnic for two, {D.kitchen} <i>confirmed by the head chef</i></li>
                <li><span className={s.mono}>Sat 20:00</span> Anniversary table in town <i>confirmed by the concierge</i></li>
              </ol>
            </>
          )}
          {m.id === "departure" && (
            <>
              <h3 className={s.h}>A note, not a survey.</h3>
              <p className={s.lede}>At the desk she asks who painted the landscape above the bed. The answer is given; the question is kept. She agrees to hear from the house a few times a year.</p>
              <div className={s.doc}>
                <p className={s.docHead}>
                  <span>Departure</span>
                  <span className={s.mono}>Sun 11:40</span>
                </p>
                <dl className={s.dl}>
                  <dt>Folio</dt>
                  <dd>Settled at the desk; two requests added during the stay</dd>
                  <dt>Kept</dt>
                  <dd>The painting in {P.no}; the anniversary date</dd>
                  <dt>Not kept</dt>
                  <dd>Her husband&apos;s medical note, deleted after the stay</dd>
                </dl>
              </div>
            </>
          )}
          {m.id === "return" && (
            <>
              <h3 className={s.h}>Asked back, to her own room.</h3>
              <p className={s.lede}>Ten months later, one letter, sent because of what she said at the desk. No discount code. She books direct the next morning.</p>
              <div className={s.letter} data-tone="house">
                <p>Dear Mrs Hart,</p>
                <p>
                  The painter of the landscape in {P.no} has a show in town on the weekend of your anniversary. <Hi>Room {P.no} is yours for those nights</Hi> if you would like it.
                </p>
              </div>
            </>
          )}
        </article>

        <aside className={s.card} aria-label="Her guest card">
          <div className={s.cardHead}>
            <span>Wrenmoor House · guest card</span>
            <span className={s.stage} key={m.stage}>{m.id === "arrival" || m.id === "stay" ? `In house · Room ${P.no}` : m.stage}</span>
          </div>
          <p className={s.cardName}>Mrs E. Hart</p>
          <dl className={s.fields}>
            {card.map((f) => (
              <div key={f.k} className={s.field} data-new={f.at === i ? "" : undefined} data-group={f.group}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className={s.cardFoot}>
            {card.filter((f) => f.at === i).length > 0 ? `Marked: added at “${m.title.toLowerCase()}”.` : ""} Example data · a fictional guest.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Hi({ children }: { children: ReactNode }) {
  return <mark className={s.hi}>{children}</mark>;
}

function Choice<T extends string>({ label, value, set, opts }: { label: string; value: T; set: (v: T) => void; opts: [T, string][] }) {
  return (
    <div className={s.choice}>
      <span className={s.choiceLab} aria-hidden="true">{label}</span>
      <div role="radiogroup" aria-label={label} className={s.choiceOpts} onKeyDown={(e) => radioKeys(e, (n) => set(opts[n][0]))}>
        {opts.map(([id, l]) => (
          <button key={id} type="button" role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1} onClick={() => set(id)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
