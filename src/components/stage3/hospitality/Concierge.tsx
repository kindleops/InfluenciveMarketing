"use client";

import { useRef, useState, type FormEvent } from "react";
import { draft, GUEST, OPENING, type Arrangement, type Message } from "./concierge-engine";
import s from "./concierge.module.css";

const SUGGEST = [
  "Could we have a picnic on Saturday?",
  "Flowers in the room when we arrive, peonies if possible",
  "Is a late checkout on Sunday possible?",
  "Two massages on Saturday afternoon?",
  "A car to the station on Sunday at eleven",
];

const COUNT = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Many"];
const KIND_LABEL: Record<Arrangement["kind"], string> = {
  table: "Dining",
  car: "Transport",
  flowers: "Housekeeping",
  picnic: "Kitchen",
  late: "Front desk",
  spa: "Spa",
  unknown: "For a person",
};

const clock = (n: number) => {
  const m = 8 * 60 + 40 + n * 3;
  return `Fri ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

function opening() {
  const last = OPENING.messages[OPENING.messages.length - 1];
  return { messages: OPENING.messages, arrangements: [draft(last.text, "Fri 08:41"), ...OPENING.arrangements] };
}

/* The thread and the desk scroll on their own: data-lenis-prevent lets the
   wheel reach them under the site's smooth scrolling. */
export function Concierge() {
  const [state, setState] = useState(opening);
  const [tick, setTick] = useState(1);
  const [text, setText] = useState("");
  const [announce, setAnnounce] = useState("");
  const threadRef = useRef<HTMLOListElement>(null);

  const scrollThread = () =>
    requestAnimationFrame(() => {
      const el = threadRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });

  const send = (msg: string) => {
    const body = msg.trim();
    if (!body) return;
    const at = clock(tick);
    const a = draft(body, clock(tick + 1));
    setState((st) => ({ messages: [...st.messages, { from: "guest", text: body, at }], arrangements: [a, ...st.arrangements] }));
    setTick((t) => t + 2);
    setText("");
    setAnnounce(a.kind === "unknown" ? "Not recognised: passed to the concierge with no draft." : `Drafted: ${a.title}, ${a.when}. Awaiting the ${a.confirmer.toLowerCase()}.`);
    scrollThread();
  };
  const decide = (id: string, status: "confirmed" | "declined") => {
    const at = clock(tick);
    setState((st) => {
      const a = st.arrangements.find((x) => x.id === id)!;
      const reply: Message = { from: "house", text: status === "confirmed" ? a.reply : "We could not arrange this one, I'm afraid; the concierge will call your room with another idea.", at };
      return { messages: [...st.messages, reply], arrangements: st.arrangements.map((x) => (x.id === id ? { ...x, status, at } : x)) };
    });
    setTick((t) => t + 1);
    setAnnounce(status === "confirmed" ? "Confirmed. The reply has gone to the guest." : "Declined. The guest is told a person will call.");
    scrollThread();
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const waiting = state.arrangements.filter((a) => a.status === "awaiting").length;

  return (
    <div className={s.root} data-demo="">
      <section className={s.thread} aria-label={`Messages with ${GUEST.name}`}>
        <header className={s.threadHead}>
          <p className={s.guest}>{GUEST.name}</p>
          <p className={s.guestMeta}>
            Room {GUEST.room} · {GUEST.stay}
          </p>
          <ul className={s.card} aria-label="From her guest card">
            <li>{GUEST.diet}</li>
            <li>{GUEST.occasion}</li>
            <li>quiet room, high floor</li>
          </ul>
        </header>
        <ol className={s.messages} ref={threadRef} tabIndex={0} aria-label="Conversation" data-lenis-prevent="">
          {state.messages.map((m, i) => (
            <li key={i} className={s.msg} data-from={m.from}>
              <p>{m.text}</p>
              <span className={s.msgAt}>
                {m.from === "house" ? "The house · sent after a person confirmed · " : ""}
                <span className={s.mono}>{m.at}</span>
              </span>
            </li>
          ))}
        </ol>
        <form className={s.compose} onSubmit={onSubmit}>
          <label htmlFor="concierge-input" className={s.composeLab}>
            Write as the guest
          </label>
          <div className={s.composeRow}>
            <input id="concierge-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask the house for anything" autoComplete="off" />
            <button type="submit" disabled={!text.trim()}>
              Send
            </button>
          </div>
          <div className={s.suggest} role="group" aria-label="Or try one of these">
            {SUGGEST.map((q) => (
              <button key={q} type="button" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        </form>
      </section>

      <section className={s.desk} aria-label="Arrangements at the concierge desk">
        <header className={s.deskHead}>
          <p className={s.deskTitle}>Arrangements</p>
          <p className={s.deskMeta} aria-live="polite">
            {waiting === 0 ? "Nothing waiting for a person" : `${COUNT[Math.min(waiting, COUNT.length - 1)]} waiting for a person`}
          </p>
        </header>
        <p className={s.sr} aria-live="polite">
          {announce}
        </p>
        <ol className={s.list} data-lenis-prevent="">
          {state.arrangements.map((a) => (
            <li key={a.id} className={s.arr} data-status={a.status} data-kind={a.kind}>
              <div className={s.arrTop}>
                <span className={s.kind}>{KIND_LABEL[a.kind]}</span>
                <span className={s.when}>{a.when}</span>
                <span className={s.status}>
                  {a.status === "awaiting"
                    ? `Awaiting the ${a.confirmer.toLowerCase()}`
                    : a.status === "confirmed"
                      ? a.kind === "unknown"
                        ? "Taken by the concierge"
                        : `Confirmed by the ${a.confirmer.toLowerCase()}`
                      : "Declined"}
                </span>
              </div>
              <h4 className={s.arrTitle}>{a.title}</h4>
              <ul className={s.prepared} aria-label="Prepared by the system">
                {a.prepared.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {a.status === "awaiting" && a.question && <p className={s.question}>{a.question}</p>}
              {a.status === "awaiting" ? (
                <div className={s.actions}>
                  <button type="button" className={s.confirm} onClick={() => decide(a.id, "confirmed")}>
                    {a.kind === "unknown" ? "Take it and send a holding reply" : `Confirm as ${a.confirmer.toLowerCase()}`}
                  </button>
                  {a.kind !== "unknown" && (
                    <button type="button" className={s.decline} onClick={() => decide(a.id, "declined")}>
                      Decline
                    </button>
                  )}
                </div>
              ) : (
                <p className={s.stamp}>
                  <span className={s.mono}>{a.at}</span> · {a.status === "confirmed" ? (a.kind === "unknown" ? "holding reply sent; the concierge answers in person" : "reply sent to the guest") : "the guest is told a person will call"}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
