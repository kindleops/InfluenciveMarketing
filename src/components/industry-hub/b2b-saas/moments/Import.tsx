import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./import.module.css";

/*
 * AI agents inside the product: a new customer's first day is a
 * spreadsheet of every asset in every store. The assistant built into
 * Trellicor reads it, maps the columns to Trellicor's fields, matches rows that
 * have no store number by address, and holds back what it cannot place.
 * A person reviews the plan and imports; nothing is written before that.
 * Trellicor and Pemberline Foods are fictional.
 */

const MAP = [
  ["Unit", "Asset type"],
  ["Model #", "Model"],
  ["Loc", "Store"],
  ["Last PM", "Last service"],
];

const ROWS = [
  { store: "Store 14 · Dayton", asset: "Walk-in cooler", model: "WC-810", last: "Apr 2" },
  { store: "Store 14 · Dayton", asset: "Rooftop unit", model: "RTU-25", last: "Mar 18" },
  { store: "Store 22 · Muncie", asset: "Freezer case", model: "FC-12D", last: "Apr 9" },
  { store: "Store 31 · Lima", asset: "Ice machine", model: "IM-500", last: "Feb 27" },
  { store: "Store 31 · Lima", asset: "Walk-in freezer", model: "WF-640", last: "Apr 4" },
  { store: "Store 38 · Findlay", asset: "Rooftop unit", model: "RTU-30", last: "Mar 22" },
  { store: "Store 38 · Findlay", asset: "Dairy case", model: "DC-8", last: "Apr 6" },
  { store: "Store 41 · Kokomo", asset: "Walk-in cooler", model: "WC-810", last: "Mar 30" },
];
const HELD = [
  { line: "Row 412", what: "Walk-in cooler · WC-610", why: "\u201cOld Main St\u201d matches two stores" },
  { line: "Row 877", what: "Ice machine · IM-300", why: "No store number or address" },
  { line: "Row 1,204", what: "Rooftop unit · RTU-20", why: "Address outside your 40 stores" },
];

export function Import() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>
          <span className={k.mark}>T</span>
          Pemberline Foods
        </span>
        <span className={k.soft}>Assets · Import</span>
        <span className={`${k.chip} ${k.push}`}>pemberline_assets.csv</span>
      </div>
      <div className={s.body}>
        <div className={s.table}>
          <div className={s.head}>
            <span>Store</span>
            <span>Asset</span>
            <span>Model</span>
            <span>Last service</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={i} className={s.row}>
              <span>{r.store}</span>
              <span>{r.asset}</span>
              <span>{r.model}</span>
              <span>{r.last}</span>
            </div>
          ))}
          <div className={s.held}>
            <p className={s.heldHead}>Held for review · 3</p>
            {HELD.map((h) => (
              <p key={h.line} className={s.heldRow}>
                <span className={s.heldLine}>{h.line}</span>
                <span>{h.what}</span>
                <span className={s.why}>{h.why}</span>
              </p>
            ))}
          </div>
          <div className={s.progress}>
            <span className={s.track}>
              <span className={`${s.fill} ${m.grow}`} style={at(2500, 1100)} />
            </span>
            <span className={k.stack}>
              <span className={m.out} style={at(2500, 160)}>1,312 rows read · nothing written yet</span>
              <span className={m.swap} style={at(3650)}>1,309 assets imported · 3 held for review</span>
            </span>
          </div>
        </div>

        <div className={s.agent}>
          <p className={s.agentHead}>Assistant</p>
          <p className={`${s.msg} ${m.rise}`} style={at(500)}>
            I read 1,312 rows across 40 stores and mapped your columns:
          </p>
          <ul className={`${s.map} ${m.rise}`} style={at(800)} role="list">
            {MAP.map(([from, to]) => (
              <li key={from}>
                <span className={s.from}>{from}</span>
                <span aria-hidden="true">&rarr;</span>
                <span>{to}</span>
              </li>
            ))}
          </ul>
          <p className={`${s.msg} ${m.rise}`} style={at(1150)}>
            18 rows had no store number. I matched 15 by address; <b>3 I couldn&rsquo;t place</b>, so I&rsquo;ve held them for you.
          </p>
          <div className={`${s.actions} ${m.rise}`} style={at(1400)}>
            <span className={k.ghost}>
              <span>Review 3</span>
            </span>
            <span className={k.btn} {...cue(2300)}>
              <span className={m.press} style={at(2300)}>
                Import 1,309
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
