"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./guestfile.module.css";

/*
 * How the services connect, shown as the one thing they share: a guest's
 * record. Each line was written by a different service, in the order a
 * real guest meets them, and the record's header fills in as the lines
 * that captured each preference arrive. The visitor can pick a part of the
 * guest's year to see which services act there.
 *
 * It waits below the fold and plays once when seen (about two seconds);
 * with reduced motion everything is simply there. Vellamy Hotels, its
 * hotels and Eleanor Hart are fictional.
 */

type Stage = "find" | "book" | "stay" | "return";
const STAGES: { id: Stage | "all"; label: string }[] = [
  { id: "all", label: "Whole year" },
  { id: "find", label: "Finding the hotel" },
  { id: "book", label: "Booking" },
  { id: "stay", label: "The stay" },
  { id: "return", label: "Coming back" },
];

const LINES: { date: string; stage: Stage; text: string; by: string[]; fills?: string }[] = [
  { date: "Tue, Mar 2", stage: "find", text: "Asked an AI assistant for a quiet Charleston hotel; it cited Wrenmoor House\u2019s own page.", by: ["SEO"] },
  { date: "Thu, Mar 4", stage: "find", text: "Saw the spring weekends ad in her feed and came back to the group\u2019s site.", by: ["Paid media"] },
  { date: "Tue, Mar 9", stage: "book", text: "Searched every Coastal South hotel and booked Wrenmoor House direct, $868 all in.", by: ["Website"] },
  { date: "Tue, Mar 9", stage: "book", text: "Asked for her arrival time in the confirmation; answered about 9:30 pm.", by: ["Automation"], fills: "arrive" },
  { date: "Fri, Apr 16", stage: "stay", text: "Arrived at Wrenmoor House and texted for a late supper without shellfish; the agent held a table at 9:45 pm.", by: ["AI agent"], fills: "dining" },
  { date: "Mon, Apr 19", stage: "return", text: "Thank-you sent. The quiet side saved as her room preference, at every hotel.", by: ["Email", "CRM"], fills: "room" },
  { date: "Fri, Oct 8", stage: "stay", text: "Second stay: checked in at The Vellamy Savannah. The front desk app showed her notes.", by: ["Apps"] },
  { date: "Tue, Feb 8, 2028", stage: "return", text: "Invited to Sea Myrtle Hall for spring. Booked direct again.", by: ["Lifecycle", "Analytics"] },
];

export function GuestFile() {
  const root = useRef<HTMLElement>(null);
  const [state, setState] = useState<"rest" | "armed" | "seen">("rest");
  const [stage, setStage] = useState<Stage | "all">("all");

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen at load (a deep link, a short window): it is simply there.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.85) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState("seen");
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article ref={root} className={s.file} data-stage={state} aria-label="A guest's record across Vellamy Hotels">
      <header className={s.head}>
        <div className={s.who}>
          <p className={s.house}>Vellamy Hotels · Guest</p>
          <p className={s.name}>Eleanor Hart</p>
          <p className={s.meta}>Atlanta, Georgia · Vellamy Circle since March 2027</p>
        </div>
        <dl className={s.fields}>
          <div data-fill="arrive" style={{ "--i": 3 } as CSSProperties}>
            <dt>Arrives</dt>
            <dd>Late, about 9:30 pm</dd>
          </div>
          <div data-fill="dining" style={{ "--i": 4 } as CSSProperties}>
            <dt>Dining</dt>
            <dd>Late supper, no shellfish</dd>
          </div>
          <div data-fill="room" style={{ "--i": 5 } as CSSProperties}>
            <dt>Room</dt>
            <dd>Quiet side</dd>
          </div>
        </dl>
      </header>

      <div className={s.filters} role="group" aria-label="Part of the guest's year">
        {STAGES.map((st) => (
          <button key={st.id} type="button" className={s.filter} aria-pressed={stage === st.id} onClick={() => setStage(st.id)}>
            {st.label}
          </button>
        ))}
      </div>

      <ol className={s.lines}>
        {LINES.map((l, i) => (
          <li key={l.text} className={s.line} style={{ "--i": i } as CSSProperties} data-dim={stage !== "all" && stage !== l.stage ? "" : undefined}>
            <span className={s.date}>{l.date}</span>
            <span className={s.text}>{l.text}</span>
            <span className={s.by}>
              {l.by.map((b) => (
                <span key={b}>{b}</span>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <p className={s.foot}>Noted once. Carried to every hotel.</p>
    </article>
  );
}
