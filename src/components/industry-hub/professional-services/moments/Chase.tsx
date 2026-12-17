import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./chase.module.css";

/*
 * AI agents for a firm: tax season's slowest job is waiting for documents.
 * The agent reads what a client has uploaded against the year's request
 * list, ticks off what arrived, drafts the reminder for what hasn't, and
 * flags what a partner should ask about. The partner approves the
 * reminder before it goes. The client is shown by trade and town;
 * Wexcombe is fictional.
 */

const LIST = [
  { doc: "Year-end trial balance", state: "Received Feb 3", ok: true },
  { doc: "Fixed asset additions", state: "Received Feb 3", ok: true },
  { doc: "1099s issued to contractors", state: "Missing", ok: false },
  { doc: "Payroll summary, Q4", state: "Received Feb 9", ok: true },
];

export function Chase() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Tool and die shop, Blaine</span>
        <span className={k.soft}>2026 business return · S corporation</span>
        <span className={`${k.chip} ${k.push}`}>Due Mar 15</span>
      </div>
      <div className={s.body}>
        <div className={s.list}>
          <p className={k.label}>Requested documents</p>
          {LIST.map((d, i) => (
            <p key={d.doc} className={`${s.item} ${m.rise}`} style={at(150 + i * 120)} data-missing={d.ok ? undefined : ""}>
              <span className={s.tick} aria-hidden="true" />
              <span className={s.doc}>{d.doc}</span>
              <span className={s.state}>{d.state}</span>
            </p>
          ))}
          <p className={`${s.flag} ${m.rise}`} style={at(800)}>
            For the partner: a new equipment lease appears in the trial balance. Ask how it should be treated.
          </p>
        </div>
        <div className={`${s.draft} ${m.sheet}`} style={at(950)}>
          <p className={k.label}>Reminder drafted by the agent</p>
          <p className={s.subject}>One item left for your 2026 return</p>
          <p>Thanks for the trial balance and payroll summary. The last thing we need is the 1099s you issued to contractors in 2026. You can upload them to the portal; it takes a minute.</p>
          <div className={s.actions}>
            <span className={k.stack}>
              <span className={`${s.status} ${m.out}`} style={at(2400, 160)}>Waiting for partner approval</span>
              <span className={`${s.status} ${s.ok} ${m.swap}`} style={at(2460)}>Approved and sent</span>
            </span>
            <span className={`${k.btn} ${m.out}`} style={at(2400, 200)} {...cue(2250)}>
              <span className={m.press} style={at(2250)}>
                Approve and send
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
