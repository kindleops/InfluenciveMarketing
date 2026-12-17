import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./report.module.css";

/*
 * Brand & content: Trellicor's annual field report, laid out in its brand
 * system (the face, the spruce and the safety amber, the chart style), and
 * the pieces cut from it. The pointer turns the spread to its chart, and
 * the chart is the one the posts and the sales deck reuse. The data is
 * Trellicor's own fictional working data.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CALLS = [22, 20, 24, 31, 44, 63, 78, 74, 52, 33, 24, 21];

export function Report() {
  const max = 80;
  return (
    <div className={s.desk}>
      <div className={s.spread}>
        <div className={s.left}>
          <p className={s.kicker}>Trellicor Field Report 2027</p>
          <p className={s.title}>When the coolers go down</p>
          <p className={s.dek}>Refrigeration service calls across 1,900 grocery stores on Trellicor, month by month, and what the stores with the fewest did first.</p>
          <p className={s.by}>Chapter 2 · Summer is the season</p>
        </div>
        <div className={s.right}>
          <p className={s.chartHead}>Emergency refrigeration calls per 100 stores</p>
          <svg className={s.chart} viewBox="0 0 240 120" role="img" aria-label="Calls rise from about 20 per 100 stores in winter to 78 in July, then fall back.">
            {CALLS.map((c, i) => (
              <rect key={MONTHS[i]} className={m.growY} style={at(200 + i * 40, 500)} x={6 + i * 19.5} y={108 - (c / max) * 96} width="13" height={(c / max) * 96} rx="2" fill={i >= 5 && i <= 7 ? "#d98f2b" : "#1f4d43"} />
            ))}
            <path d="M0 108.5h240" stroke="#14201d" strokeOpacity="0.3" />
          </svg>
          <p className={s.months} aria-hidden="true">
            <span>Jan</span>
            <span>Jul</span>
            <span>Dec</span>
          </p>
        </div>
      </div>

      <div className={s.cuts}>
        <p className={k.label}>Cut from the report</p>
        <ul className={s.pieces} role="list">
          <li className={m.rise} style={at(900)}>
            <b>Post</b> The July chart, with one line on what stores did first
          </li>
          <li className={m.rise} style={at(980)}>
            <b>Guide</b> Summer readiness: the 12 checks before June
          </li>
          <li className={m.rise} style={at(1060)}>
            <b>Deck</b> Two slides for the grocery sales pitch
          </li>
          <li className={`${s.newPiece} ${m.pop}`} style={at(1900, 320)}>
            <b>Webinar</b> A walk through the summer data, with a customer
          </li>
        </ul>
        <span className={`${k.ghost} ${s.addBtn}`} {...cue(1750)}>
          <span className={m.press} style={at(1750)}>
            Plan another piece
          </span>
        </span>
      </div>
    </div>
  );
}
