import { Ic } from "../../shared-b/atoms";
import { AnswerLabel, Serp, serp as q } from "../../shared-b/Serp";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { House } from "../House";
import s from "./search.module.css";

/*
 * Neighborhood search for a brokerage: someone months from moving asks
 * what Park Hill is like. The AI answer cites the brokerage's own guide,
 * and the office sits in the map results below. Beside it, the guide
 * itself, written about streets, homes and parks (never about who lives
 * there), with the saved searches it has started. Brackwater Realty is
 * fictional.
 */

export function Search() {
  return (
    <div className={`${u.app} ${s.wrap}`}>
      <article className={`${s.guide} ${m.rise}`} style={at(100, 460)}>
        <House className={s.photo} siding="#a8644a" trim="#2f2a27" roof="gable" light="dusk" door="#24493f" />
        <div className={s.gBody}>
          <p className={s.kicker}>Brackwater · Neighborhood guides</p>
          <p className={s.gTitle}>Living in Park Hill</p>
          <ul role="list" className={s.facts}>
            <li>
              <span>Typical home</span>
              <b>1920s brick, 3 bd</b>
            </li>
            <li>
              <span>Sold last quarter</span>
              <b>41 homes</b>
            </li>
            <li>
              <span>To City Park</span>
              <b>6 min by bike</b>
            </li>
          </ul>
          <div className={`${s.started} ${m.mark}`} style={at(1500, 360, { "--mark-from": "#fff" })}>
            <span>Saved searches started on this guide</span>
            <b>
              <Tally moment="search" value={31} from={30} at={1500} length={360} />
            </b>
          </div>
        </div>
      </article>

      <Serp query="what is it like to live in park hill denver" tabs={["All", "Maps", "Images", "News"]} className={s.serp}>
        <div className={q.answer}>
          <AnswerLabel />
          <p className={`${q.answerText} ${m.rise}`} style={at(300)}>
            Park Hill is an older East Denver neighborhood of wide parkways and 1920s brick homes, with City Park to the west and quick routes downtown.
            <span className={`${q.cite} ${m.mark}`} data-own="" style={at(1100, 320)} {...cue(1100)}>
              Brackwater Realty
            </span>
          </p>
        </div>
        <div className={`${s.pack} ${m.rise}`} style={at(650)}>
          <p className={s.packH}>Real estate agencies near Park Hill</p>
          <div className={s.place} data-own="">
            <span>
              <b>Brackwater Realty</b>
              <small>
                4.8 <Ic n="star" size={11} /> (212) · Colorado Blvd · Open until 6 pm
              </small>
            </span>
            <span className={s.dir}>
              <Ic n="pin" size={13} />
            </span>
          </div>
          <div className={s.place}>
            <span>
              <b>Real estate agency</b>
              <small>4.6 (89) · E Colfax Ave</small>
            </span>
          </div>
        </div>
      </Serp>
    </div>
  );
}
