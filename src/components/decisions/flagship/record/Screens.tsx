import type { Render } from "./House";
import { ALONE, COST, PRICE, clock, dollars, extra, gone, paidFrom, waiting, type Load, type LoadAct } from "./freight";
import { AMOUNT, need, ready, type Bill, type BillAct } from "./payables";
import s from "./screens.module.css";

/* What is on the four screens, for each business. Each is sent only what its person may see. */

const hours = (free: number) => (free === 1 ? "First hour free" : `First ${["", "", "two", "three", "four"][free]} hours free`);

export const freightScreens: Render<Load, LoadAct> = ({ s: r, rule, act }) => {
  const wait = waiting(rule);
  const over = wait > ALONE;
  const total = PRICE + extra(r, rule);
  return [
    <div key="driver" className={s.driver} data-on={r.stage === "door" ? "" : undefined}>
      <p className={s.small}>Memphis to St. Louis</p>
      <p className={s.huge}>{r.stage === "waiting" ? "Wait for a door." : r.stage === "door" ? "Door 3. Back in." : "Done. Safe trip home."}</p>
      <dl>
        <div>
          <dt>Here since</dt>
          <dd>7:50</dd>
        </div>
        <div>
          <dt>Paid wait from</dt>
          <dd>{paidFrom(rule)}</dd>
        </div>
      </dl>
      <button type="button" disabled={r.stage !== "door"} onClick={() => act("leave")}>
        {r.stage === "waiting" ? "The dock will call" : r.stage === "door" ? "Unloaded, I’m leaving" : "Left at 12:00"}
      </button>
    </div>,

    <div key="dock" className={s.dock}>
      <p className={s.bar}>
        St. Louis dock <span>{r.stage === "waiting" || r.stage === "door" ? "11:05" : "12:00"}</span>
      </p>
      <ol className={s.doors} role="list">
        {["Paper", "Flour", null, "Closed"].map((d, i) => (
          <li key={i} data-state={i === 3 ? "shut" : d ? "busy" : r.stage === "door" ? "ours" : "free"}>
            <b>{i + 1}</b>
            {d ?? (r.stage === "door" ? "HF-20967" : "Open")}
          </li>
        ))}
      </ol>
      <p className={s.next}>
        <b>HF-20967</b>
        {gone(r) ? "Nine pallets in, 12:00" : r.stage === "door" ? "Unloading nine pallets" : `Nine pallets. Waiting costs from ${paidFrom(rule)}`}
      </p>
      <button type="button" disabled={r.stage !== "waiting"} onClick={() => act("door")}>
        {r.stage === "waiting" ? "Give it door 3" : r.stage === "door" ? "At door 3" : "Door 3 is open"}
      </button>
    </div>,

    <div key="billing" className={s.billing}>
      <p className={s.bar}>
        Bill for HF-20967 <span>{r.stage === "waiting" || r.stage === "door" ? "Draft" : r.stage === "left" ? "Ready" : r.stage === "settled" ? "Settled" : "Sent"}</span>
      </p>
      <table>
        <tbody>
          <tr>
            <th scope="row">Freight, nine pallets</th>
            <td>{dollars(PRICE)}</td>
          </tr>
          <tr>
            <th scope="row">
              Waiting <small>{hours(rule)}</small>
            </th>
            <td>{r.waived ? "Taken off" : gone(r) ? dollars(wait) : `From ${paidFrom(rule)}`}</td>
          </tr>
          <tr className={s.total}>
            <th scope="row">Total</th>
            <td>{dollars(total)}</td>
          </tr>
          <tr className={s.inside}>
            <th scope="row">Our cost {dollars(COST)}</th>
            <td>{dollars(total - COST)} left</td>
          </tr>
        </tbody>
      </table>
      {r.stage === "asked" ? (
        <div className={s.pair}>
          <button type="button" onClick={() => act("waive")}>
            {over ? `Ask the manager to drop ${dollars(wait)}` : `Take ${dollars(wait)} off`}
          </button>
          <button type="button" data-quiet="" onClick={() => act("keep")}>
            Keep it
          </button>
        </div>
      ) : (
        <button type="button" disabled={r.stage !== "left"} onClick={() => act("bill")}>
          {r.stage === "left" ? "Send the bill" : r.stage === "waiting" || r.stage === "door" ? "Waiting for the truck to leave" : r.stage === "billed" ? "Sent to the customer" : r.waived ? "Settled, waiting taken off" : "Settled in full"}
        </button>
      )}
    </div>,

    <div key="shipper" className={s.portal}>
      <p className={s.bar}>
        Your shipment <span>HF-20967</span>
      </p>
      <ol className={s.path} role="list">
        <li data-done="">
          At the dock <span>7:50</span>
        </li>
        <li data-done={gone(r) ? "" : undefined}>
          Delivered <span>{gone(r) ? "12:00" : ""}</span>
        </li>
        <li data-done={r.stage === "settled" ? "" : undefined}>
          {r.stage === "settled" ? "Settled" : "Bill"} <span>{dollars(total)}</span>
        </li>
      </ol>
      <p className={s.fine}>{r.waived ? "Waiting taken off. Thank you for asking." : gone(r) && wait > 0 ? `Includes ${dollars(wait)} for waiting after ${paidFrom(rule)}` : `Waiting is free until ${clock(7 * 60 + 50 + rule * 60)}`}</p>
      {r.stage === "billed" ? (
        <div className={s.pair}>
          <button type="button" onClick={() => act("approve")}>
            Approve
          </button>
          <button type="button" data-quiet="" onClick={() => act("ask")}>
            Question the wait
          </button>
        </div>
      ) : (
        <button type="button" disabled>
          {r.stage === "asked" ? "Question sent" : r.stage === "settled" ? "Nothing to do" : "No bill yet"}
        </button>
      )}
    </div>,
  ];
};

export const payablesScreens: Render<Bill, BillAct> = ({ s: r, rule, act }) => {
  const n = need(rule);
  const ok = ready(r, rule);
  const signs = Math.min(r.signs, n);
  return [
    <div key="approver" className={s.driver} data-on={!r.held && !r.paid && !ok ? "" : undefined}>
      <p className={s.small}>Delmar Tile, floors 2 and 3</p>
      <p className={s.huge}>{r.held ? "On hold. New bank account." : r.paid ? "Paid." : dollars(AMOUNT)}</p>
      <dl>
        <div>
          <dt>Account</dt>
          <dd>{r.held ? "Unchecked" : r.checked ? "Checked" : "Known"}</dd>
        </div>
        <div>
          <dt>Signed</dt>
          <dd>
            {signs} of {n}
          </dd>
        </div>
      </dl>
      <button type="button" disabled={r.held || r.paid || ok} onClick={() => act("sign")}>
        {r.held ? "Nothing to sign yet" : r.paid ? "Sent" : ok ? "Signed" : r.signs ? "Sign as the owner" : "Sign it"}
      </button>
    </div>,

    <div key="auditor" className={s.dock}>
      <p className={s.bar}>
        Every step <span>Read only</span>
      </p>
      <ol className={s.log} role="list">
        {r.log.slice(-5).map((l, i) => (
          <li key={`${r.log.length}-${i}`}>
            <b>{l.who}</b>
            {l.what}
          </li>
        ))}
      </ol>
    </div>,

    <div key="clerk" className={s.billing}>
      <p className={s.bar}>
        Bill DT-1182 <span>{r.paid ? "Paid" : r.held ? "On hold" : ok ? "Ready" : "To be signed"}</span>
      </p>
      <table>
        <tbody>
          <tr>
            <th scope="row">Delmar Tile, floors 2 and 3</th>
            <td>{dollars(AMOUNT)}</td>
          </tr>
          <tr>
            <th scope="row">
              Account <small>{r.held ? "changed today" : r.checked ? "checked by phone" : "on file"}</small>
            </th>
            <td>Ends {r.held || r.checked ? "7750" : "4471"}</td>
          </tr>
          <tr className={s.total}>
            <th scope="row">Signatures</th>
            <td>
              {signs} of {n}
            </td>
          </tr>
          <tr className={s.inside}>
            <th scope="row">You entered this bill</th>
            <td>You can’t sign it</td>
          </tr>
        </tbody>
      </table>
      {r.held ? (
        <button type="button" onClick={() => act("call")}>
          Call the number on file
        </button>
      ) : (
        <button type="button" disabled={!ok || r.paid} onClick={() => act("pay")}>
          {r.paid ? "Sent once. It can’t go twice" : ok ? "Send the payment" : `Waiting for ${n - signs === 1 ? "a signature" : "two signatures"}`}
        </button>
      )}
    </div>,

    <div key="contractor" className={s.portal}>
      <p className={s.bar}>
        Delmar Tile <span>DT-1182</span>
      </p>
      <ol className={s.path} role="list">
        <li data-done="">
          Bill received <span>{dollars(AMOUNT)}</span>
        </li>
        <li data-done={ok || r.paid ? "" : undefined}>
          {r.held ? "On hold" : "Approved"} <span />
        </li>
        <li data-done={r.paid ? "" : undefined}>
          Paid <span>Ends {r.held || r.checked ? "7750" : "4471"}</span>
        </li>
      </ol>
      <p className={s.fine}>{r.held ? "We’ll call the number you gave us last year." : r.paid ? "On its way to your account." : "We pay the account we hold for you."}</p>
      {r.paid ? (
        <button type="button" disabled={r.got} onClick={() => act("got")}>
          {r.got ? "Received" : "The money is here"}
        </button>
      ) : (
        <button type="button" data-quiet="" disabled={r.held} onClick={() => act("bank")}>
          {r.held ? "Change sent" : "Change my bank account"}
        </button>
      )}
    </div>,
  ];
};
