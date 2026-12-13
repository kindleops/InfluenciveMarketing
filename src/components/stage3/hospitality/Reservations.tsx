"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { check, DAYS, dateNum, dow, free, KINDS, longDate, monthOf, MONTHS, reference, rules, shortDate, type RoomKind } from "./reservations-engine";
import { radioKeys } from "./radio-keys";
import s from "./reservations.module.css";

const WORDS = ["None", "One", "Two", "Three", "Four", "Five", "Six"];
const NIGHTS = ["", "one night", "two nights", "three nights", "four nights", "five nights", "six nights", "seven nights"];
const nightsText = (n: number) => NIGHTS[n] ?? `${n} nights`;

export function Reservations() {
  const [a, setA] = useState(11); // Friday 12 March
  const [d, setD] = useState<number | null>(13); // Sunday 14 March
  const [guests, setGuests] = useState(2);
  const [kind, setKind] = useState<RoomKind>("upper");
  const [hover, setHover] = useState<number | null>(null);
  const [focusDay, setFocusDay] = useState(11);
  const [month, setMonth] = useState(0); // phone: one month at a time
  const [held, setHeld] = useState<{ ref: string; kind: RoomKind; a: number; d: number; guests: number } | null>(null);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);

  const end = d ?? (hover !== null && hover > a ? hover : null);
  const verdicts = useMemo(() => (d !== null ? check(a, d, guests) : null), [a, d, guests]);
  const ruleList = rules(a, d ?? a + 1);
  const chosen = verdicts?.find((v) => v.kind === kind);

  const pick = (day: number) => {
    setHeld(null);
    if (d === null && day > a) setD(day);
    else {
      setA(day);
      setD(null);
    }
    setFocusDay(day);
    setMonth(monthOf(day));
  };
  // Phone: one month is shown at a time. The calendar's single tab stop must
  // always be a day in the visible month, so move it along with the month.
  const showMonth = (mi: number) => {
    setMonth(mi);
    if (monthOf(focusDay) !== mi) setFocusDay(monthOf(a) === mi ? a : MONTHS[mi].start);
  };
  const changeGuests = (by: number) => {
    setHeld(null);
    setGuests((g) => Math.max(1, Math.min(4, g + by)));
  };
  const applyAlt = (k: RoomKind, alt: { a: number; d: number }) => {
    setHeld(null);
    setA(alt.a);
    setD(alt.d);
    setKind(k);
    setFocusDay(alt.a);
    setMonth(monthOf(alt.a));
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, day: number) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let to = -1;
    if (e.key in map) to = day + map[e.key];
    else if (e.key === "Home") to = day - dow(day);
    else if (e.key === "End") to = day + (6 - dow(day));
    if (to < 0 || to >= DAYS) return;
    e.preventDefault();
    setFocusDay(to);
    setMonth(monthOf(to));
    if (d === null) setHover(to);
    requestAnimationFrame(() => cells.current[to]?.focus());
  };

  const kindInfo = KINDS.find((k) => k.id === kind)!;

  return (
    <div className={s.root} data-demo="">
      <div className={s.ledger}>
        <div className={s.calHead}>
          <p className={s.calTitle}>
            <span>Wrenmoor House</span> Reservations
          </p>
          <div className={s.monthNav} role="group" aria-label="Month">
            <button type="button" onClick={() => showMonth(0)} aria-pressed={month === 0}>
              March
            </button>
            <button type="button" onClick={() => showMonth(1)} aria-pressed={month === 1}>
              April
            </button>
          </div>
          <p className={s.legend}>
            <span className={s.legendDots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {kindInfo.name}s free that night
            <span className={s.easterKey} aria-hidden="true" />
            Easter, three nights or more
          </p>
        </div>

        <div className={s.months} data-month={month} onMouseLeave={() => setHover(null)}>
          {MONTHS.map((m, mi) => (
            <div key={m.name} className={s.month} data-m={mi}>
              <p className={s.monthName}>
                {m.name} <span>2027</span>
              </p>
              <div className={s.dows} aria-hidden="true">
                {["M", "T", "W", "T", "F", "S", "S"].map((x, i) => (
                  <span key={i}>{x}</span>
                ))}
              </div>
              <div className={s.grid} role="group" aria-label={`${m.name} 2027`}>
                {Array.from({ length: dow(m.start) }, (_, i) => (
                  <span key={`e${i}`} className={s.empty} aria-hidden="true" />
                ))}
                {Array.from({ length: m.len }, (_, i) => {
                  const day = m.start + i;
                  const f = free(kind, day);
                  const closed = KINDS.every((k) => free(k.id, day) === 0) && day === 19;
                  const isA = day === a;
                  const isD = d !== null && day === d;
                  const inRange = end !== null && day > a && day < end;
                  const preview = d === null && end !== null && day <= end && day > a;
                  const easter = day >= 24 && day <= 28;
                  const state = isA ? "arrive" : isD ? "depart" : inRange ? "night" : undefined;
                  const label = `${longDate(day)}${closed ? ", house closed" : `, ${WORDS[Math.min(f, 6)].toLowerCase()} ${kindInfo.name}${f === 1 ? "" : "s"} free`}${isA ? ", arrival" : ""}${isD ? ", departure" : ""}`;
                  return (
                    <button
                      key={day}
                      ref={(el) => {
                        cells.current[day] = el;
                      }}
                      type="button"
                      className={s.day}
                      data-state={state}
                      data-preview={preview ? "" : undefined}
                      data-closed={closed ? "" : undefined}
                      data-easter={easter ? "" : undefined}
                      data-sat={dow(day) === 5 ? "" : undefined}
                      tabIndex={day === focusDay ? 0 : -1}
                      aria-label={label}
                      aria-pressed={isA || isD}
                      onClick={() => pick(day)}
                      onMouseEnter={() => d === null && setHover(day)}
                      onKeyDown={(e) => onKey(e, day)}
                    >
                      <span className={s.num}>{dateNum(day)}</span>
                      <span className={s.pips} aria-hidden="true">
                        {closed ? <em>Closed</em> : f === 0 ? <em data-full="">Full</em> : Array.from({ length: Math.min(f, 6) }, (_, k) => <i key={k} />)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div
          className={s.kinds}
          role="radiogroup"
          aria-label="Kind of room"
          onKeyDown={(e) =>
            radioKeys(e, (n) => {
              setKind(KINDS[n].id);
              setHeld(null);
            })
          }
        >
          {KINDS.map((k) => {
            const v = verdicts?.find((x) => x.kind === k.id);
            const status = !v ? "pending" : v.ok ? (v.left === 1 ? "last" : "free") : "no";
            return (
              <div key={k.id} className={s.kind} data-status={status} data-on={kind === k.id ? "" : undefined}>
                <button type="button" role="radio" aria-checked={kind === k.id} tabIndex={kind === k.id ? 0 : -1} className={s.kindMain} onClick={() => { setKind(k.id); setHeld(null); }}>
                  <span className={s.kindName}>{k.name}</span>
                  <span className={s.kindNote}>{k.note}</span>
                  <span className={s.kindStatus}>
                    {!v && "Choose a departure day"}
                    {v && v.ok && (v.left === 1 ? "The last one free for these nights" : `${WORDS[Math.min(v.left, 6)]} free for these nights`)}
                    {v && !v.ok && v.reasons[0]}
                  </span>
                </button>
                {v && !v.ok && v.alt && (
                  <button type="button" className={s.alt} onClick={() => applyAlt(k.id, v.alt!)}>
                    Free {shortDate(v.alt.a)} to {shortDate(v.alt.d)}
                  </button>
                )}
              </div>
            );
          })}
        </div>


        <ul className={s.rules} aria-label="House rules for these dates">
          {ruleList.map((r) => (
            <li key={r.id} data-applies={r.applies ? "" : undefined}>
              <span className={s.ruleMark} aria-hidden="true" />
              {r.text}
              {r.applies && <b> · applies to your dates</b>}
            </li>
          ))}
        </ul>
      </div>

      <aside className={s.stay} aria-label="Your stay">
        <div className={s.dates}>
          <div>
            <p className={s.lab}>Arrive</p>
            <p className={s.big}>{shortDate(a)}</p>
          </div>
          <span className={s.arrow} aria-hidden="true" />
          <div>
            <p className={s.lab}>Leave</p>
            <p className={s.big}>{d !== null ? shortDate(d) : <span className={s.choose}>Choose a day</span>}</p>
          </div>
        </div>
        <div className={s.guestRow}>
          <p className={s.lab}>Guests</p>
          <div className={s.stepper}>
            <button type="button" onClick={() => changeGuests(-1)} disabled={guests <= 1} aria-label="One guest fewer">
              −
            </button>
            <output aria-live="polite">{guests}</output>
            <button type="button" onClick={() => changeGuests(1)} disabled={guests >= 4} aria-label="One guest more">
              +
            </button>
          </div>
          <p className={s.nights}>{d !== null ? nightsText(d - a) : "Choose your last morning"}</p>
        </div>

        <div className={s.chosen}>
          <p className={s.lab}>Your room</p>
          <p className={s.chosenName}>{kindInfo.name}</p>
          <p className={s.chosenNote}>{kindInfo.note}. Sleeps {kindInfo.sleeps === 2 ? "two" : "three"}.</p>
          <p className={s.chosenStatus} data-ok={chosen?.ok ? "" : undefined}>
            {!chosen && "Choose the morning you leave."}
            {chosen && chosen.ok && (chosen.left === 1 ? "The last one free for these nights." : `${WORDS[Math.min(chosen.left, 6)]} free for these nights.`)}
            {chosen && !chosen.ok && `Not for these nights. ${chosen.reasons[0]}.`}
          </p>
        </div>

        {!held && (
          <ol className={s.how} aria-label="How a hold works">
            <li>The room is held for twenty minutes while you decide.</li>
            <li>A person at reservations writes to confirm, usually within the hour.</li>
            <li>Nothing is taken to hold. Card details are asked for only when the stay is confirmed.</li>
          </ol>
        )}

        <div className={s.holdBox} aria-live="polite">
          {held ? (
            <div className={s.held}>
              <p className={s.heldTitle}>
                Held · <span className={s.mono}>{held.ref}</span>
              </p>
              <p>
                {KINDS.find((k) => k.id === held.kind)!.name}, {shortDate(held.a)} to {shortDate(held.d)}, for {held.guests === 1 ? "one guest" : `${WORDS[held.guests].toLowerCase()} guests`}. Held for twenty minutes, until <span className={s.mono}>10:36</span>.
              </p>
              <p className={s.heldNext}>A reservations person confirms by email within the hour and asks the one question the house does not yet know: what time you expect to arrive.</p>
              <button type="button" className={s.release} onClick={() => setHeld(null)}>
                Release the hold
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={s.hold}
              disabled={!chosen?.ok || d === null}
              onClick={() => d !== null && setHeld({ ref: reference(kind, a, d), kind, a, d, guests })}
            >
              {chosen?.ok ? `Hold the ${kindInfo.name}` : d === null ? "Choose a departure day" : "Not open for these nights"}
            </button>
          )}
          <p className={s.fine}>Example interface with synthetic availability. No rates are shown and nothing is charged.</p>
        </div>
      </aside>
    </div>
  );
}
