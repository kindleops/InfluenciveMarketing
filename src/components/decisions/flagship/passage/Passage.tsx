"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { BILL, CLEAN, pass, usd, type Answers, type Ask, type Fault, type StopId } from "./model";
import s from "./passage.module.css";

const TURNS: Fault[] = ["price", "down", "order", "total", "twice"];

/*
 * The passage, worked. The paper on the left is the only control for what is
 * wrong with it: the order number, a price and the total are pressed where
 * they are printed. The five sheets after it are the same bill at each stop;
 * the ones it never reached are outlines. Nothing moves by itself.
 */
export function Passage() {
  const [f, setF] = useState(CLEAN);
  const [answers, setAnswers] = useState<Answers>({});
  const [run, setRun] = useState(0);
  /** Clean copies taken so far: what is spoiled for the visitor comes in turn. */
  const [clean, setClean] = useState(0);
  const p = useMemo(() => pass(f, answers), [f, answers]);
  const spoiled = Object.values(f).some(Boolean);
  const reached = p.stops.filter((x) => x.state !== "ahead").length;

  const flip = (k: Fault) => {
    setF((x) => ({ ...x, [k]: !x[k] }));
    // A new fault is a new question; the answers to the others stand.
    setAnswers((x) => ({ ...x, [k]: undefined }));
    setRun((n) => n + 1);
  };
  const say = (id: Ask, v: "yes" | "no") => {
    setAnswers((x) => ({ ...x, [id]: v }));
    setRun((n) => n + 1);
  };
  const q = p.question;

  return (
    <div className={s.stage}>
      <div className={s.track} style={{ "--reach": reached / 5 } as CSSProperties}>
        <span className={s.trail} aria-hidden="true" />
        <div className={s.bill} data-testid="bill" data-twice={f.twice ? "" : undefined}>
          <div className={s.sheet}>
            <p className={s.from}>
              {BILL.from} <span>Bill {BILL.number}</span>
            </p>
            <p className={s.to}>For {BILL.to}</p>
            <button type="button" className={s.spot} aria-pressed={f.order} data-torn={f.order ? "" : undefined} onClick={() => flip("order")}>
              <span>Your order</span>
              <b>{f.order ? "torn off" : BILL.order}</b>
            </button>
            <p className={s.row}>
              <span>4 igniters</span>
              <b>{usd(BILL.igniters)}</b>
            </p>
            <button type="button" className={s.spot} aria-pressed={f.price} onClick={() => flip("price")}>
              <span>1 blower motor</span>
              <b>
                {f.price && <s>{usd(BILL.motor)}</s>} {usd(p.printed.motor)}
              </b>
            </button>
            <button type="button" className={`${s.spot} ${s.sum}`} aria-pressed={f.total} onClick={() => flip("total")}>
              <span>Total</span>
              <b>{usd(p.printed.total)}</b>
            </button>
          </div>
          <div className={s.more}>
            <button type="button" aria-pressed={f.twice} onClick={() => flip("twice")}>
              <i aria-hidden="true" />
              Send it twice
            </button>
            <button type="button" aria-pressed={f.down} onClick={() => flip("down")}>
              <i aria-hidden="true" />
              Accounting is down
            </button>
          </div>
        </div>

        <ol className={s.stops} role="list" aria-label="Where the bill has been" data-testid="stops">
          {p.stops.map((x, i) => (
            <li key={x.id} data-stop={x.id} data-state={x.state} data-down={x.id === "post" && f.down ? "" : undefined} style={{ "--i": i } as CSSProperties}>
              <span className={s.pane} aria-hidden="true" />
              <h3>{x.place}</h3>
              <div className={s.copy} key={`${run}-${x.state}`} data-run={run ? "" : undefined}>
                <Copy id={x.id} order={!f.order || answers.order === "yes"} />
                {x.mark && <p className={s.mark}>{x.mark}</p>}
              </div>
              <p className={s.says}>
                {x.state === "ahead" ? (
                  <span className={s.never}>{p.back ? "Never got here" : "Waiting"}</span>
                ) : (
                  <>
                    <span>{x.at}</span> {x.says}
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.ask} data-testid="ask" data-open={q ? "" : undefined}>
        <div role="status">
          {q ? (
            <>
              <p className={s.who}>{q.who} is asked</p>
              <p className={s.q}>{q.text}</p>
            </>
          ) : (
            <>
              <p className={s.who}>{p.back ? "It ends here" : p.asked === 0 ? "Nobody was asked" : p.asked === 1 ? "One person, one question" : `${["", "", "Two", "Three"][p.asked]} questions, one at a time`}</p>
              <p className={s.q}>{p.back ? "Nothing was posted. Nothing was paid." : `Posted once. Paid once: ${usd(p.amount)}.`}</p>
            </>
          )}
        </div>
        <div className={s.answers}>
          {q ? (
            <>
              <button type="button" onClick={() => say(q.id, "yes")}>
                {q.yes}
              </button>
              <button type="button" data-quiet="" onClick={() => say(q.id, "no")}>
                {q.no}
              </button>
            </>
          ) : (
            <button
              type="button"
              data-quiet=""
              onClick={() => {
                if (!spoiled) return flip(TURNS[clean % TURNS.length]);
                setF(CLEAN);
                setAnswers({});
                setClean((n) => n + 1);
                setRun((n) => n + 1);
              }}
            >
              {spoiled ? "Take a clean copy" : "Spoil it for me"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** The bill as it looks at a stop: the same lines, the ones that stop cares about lit. */
function Copy({ id, order }: { id: StopId; order: boolean }) {
  const lit: Record<StopId, number[]> = { mail: [0], read: [1, 2, 3, 4], orders: order ? [1, 3] : [3], post: [2, 3, 4], pay: [4] };
  return (
    <span className={s.lines} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((k) => (
        <i key={k} data-lit={lit[id].includes(k) ? "" : undefined} data-gone={k === 1 && !order ? "" : undefined} />
      ))}
    </span>
  );
}
