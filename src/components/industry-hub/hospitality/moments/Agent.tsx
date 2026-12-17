import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./agent.module.css";

/*
 * AI agents, across a portfolio: one guest-messaging inbox for every
 * property in the group. A guest texts two requests; the agent finds her
 * reservation, checks what that hotel can do, holds a table and drafts the
 * reply, and a person at that hotel's front desk approves it before it
 * goes, because it commits the restaurant. Vellamy and its guests are
 * fictional.
 */

const CHECKS = [
  { what: "Found the reservation", detail: "Courtyard King · Apr 16 to 18" },
  { what: "Crib available for the room", detail: "Housekeeping task drafted for Friday, 3 pm" },
  { what: "Held a table for four", detail: "Saturday, 7:30 pm · The Magnolia Room" },
];

export function Agent() {
  return (
    <div className={s.app}>
      <div className={s.rail}>
        <p className={s.railHead}>Guest messages · 18 properties</p>
        <ul role="list" className={s.threads}>
          <li data-on="">
            <b>Dana Whitfield</b>
            <span>The Vellamy Savannah · Text</span>
          </li>
          <li>
            <b>Marcus Lee</b>
            <span>Sea Myrtle Hall · Email</span>
          </li>
          <li>
            <b>Sofia Grant</b>
            <span>Hemlock Rise Lodge · Answered</span>
          </li>
          <li>
            <b>Hollis &amp; Reed wedding</b>
            <span>The Vellamy Austin · Email</span>
          </li>
        </ul>
      </div>

      <div className={s.thread}>
        <header className={s.head}>
          <span>
            <b>Dana Whitfield</b>
            <small>
              The Vellamy Savannah · Fri, Apr 16 to Sun, Apr 18<span className={s.party}> · 2 adults, 1 infant</span>
            </small>
          </span>
          <span className={s.channel}>Text</span>
        </header>

        <div className={s.messages}>
          <p className={`${s.guest} ${m.rise}`} style={at(150)}>
            Hi! We get in Friday around 9. Could we have a crib in the room, and is there any chance of dinner for four on Saturday at 7:30?
          </p>

          <div className={s.work}>
            {CHECKS.map((c, i) => (
              <p key={c.what} className={`${s.check} ${m.rise}`} style={at(700 + i * 380)}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <circle cx="7" cy="7" r="6.3" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M4.2 7.2 6.2 9l3.6-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>
                  {c.what}
                  <small>{c.detail}</small>
                </span>
              </p>
            ))}
          </div>

          <div className={`${s.reply} ${m.rise}`} style={at(1900)}>
            <span className={`${s.replyEdge} ${m.out}`} style={at(3150, 240)} aria-hidden="true" />
            <p>Welcome in advance, Dana. A crib will be set up in your room before you arrive, and we&rsquo;ve held a table for four at 7:30 on Saturday. Late arrival is no trouble; the front desk is open all night.</p>
            <p className={s.replyMeta}>
              <span className={m.out} style={at(3150, 200)}>Draft by the agent</span>
              <span className={m.swap} style={at(3220)}>Sent 4:12 pm · approved by Anna</span>
            </p>
          </div>
        </div>

        <div className={`${s.approve} ${m.rise}`} style={at(2250)}>
          <p className={s.why}>
            <span className={m.out} style={at(3150, 200)}>Holds a dinner table, so a person approves it.</span>
            <span className={m.swap} style={at(3220)}>Table and crib added to the stay.</span>
          </p>
          <span className={`${s.btnQuiet} ${m.out}`} style={at(3150, 200)}>
            Edit
          </span>
          <span className={`${s.btn} ${m.out}`} style={at(3150, 200)} {...cue(3000)}>
            <span className={m.press} style={at(3000)}>Approve and send</span>
          </span>
        </div>
      </div>
    </div>
  );
}
