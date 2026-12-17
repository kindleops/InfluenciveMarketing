import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Braiser, DutchOven } from "../Art";
import s from "./search.module.css";

/*
 * Search & shopping: the query a cook types before buying, with the AI
 * answer citing Hartwold's own size guide, Hartwold's product in the shopping
 * results with its price, rating and stock, and its Brooklyn studio showing
 * the colorway in stock for pickup today. Hartwold is fictional; the other
 * listings are unnamed.
 */

export function Search() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={k.top}>
        <span className={s.query}>
          <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11.4 11.4 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          enameled dutch oven 5.5 qt
        </span>
        <span className={s.tabs}>
          <span data-on="">All</span>
          <span>Shopping</span>
          <span>Images</span>
          <span>Videos</span>
        </span>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <div className={s.answer}>
            <p className={s.answerLabel}>AI answer</p>
            <p className={`${s.answerText} ${m.rise}`} style={at(180)}>
              A 5.5 quart Dutch oven fits a whole chicken or a 2 lb loaf and suits most households of two to four.<span className={s.more}> Wider, shallower pots brown more at once; taller ones hold more liquid.</span>
              <span className={`${s.cite} ${m.mark}`} style={at(1100, 300, { "--mark-from": "#eceae6", "--mark-ink-from": "#47433d" })} {...cue(1100)}>
                Hartwold size guide
              </span>
            </p>
          </div>

          <p className={s.sectionHead}>Products</p>
          <ul className={s.products} role="list">
            <li className={`${s.product} ${m.rise}`} data-on="" style={at(520)}>
              <span className={s.pImg}>
                <DutchOven id="qse-a" enamel="juniper" />
              </span>
              <b>The Dutch Oven, 5.5 qt</b>
              <span className={s.pPrice}>$245</span>
              <span className={s.pStore}>Hartwold · ★ 4.8 (1,214)</span>
              <span className={s.pStock}>In stock · Free returns</span>
            </li>
            <li className={`${s.product} ${m.rise}`} style={at(600)}>
              <span className={s.pImg}>
                <DutchOven id="qse-b" enamel="ink" />
              </span>
              <b>Enameled cast iron, 6 qt</b>
              <span className={s.pPrice}>$189</span>
              <span className={s.pStore}>Home goods retailer</span>
              <span className={s.pStock}>Backordered to Jun 1</span>
            </li>
            <li className={`${s.product} ${m.rise}`} style={at(680)}>
              <span className={s.pImg}>
                <Braiser id="qse-c" enamel="oat" />
              </span>
              <b>Round braiser, 3.5 qt</b>
              <span className={s.pPrice}>$160</span>
              <span className={s.pStore}>Marketplace seller</span>
              <span className={s.pStock}>In stock</span>
            </li>
          </ul>

          <div className={`${s.result} ${m.rise}`} style={at(820)}>
            <p className={s.url}>hartwold.example › journal › dutch-oven-sizes</p>
            <p className={s.title}>Which size Dutch oven? A guide by quart, with what fits</p>
          </div>
        </div>

        <div className={s.side}>
          <p className={s.sectionHead}>In stock nearby</p>
          <div className={s.map} aria-hidden="true">
            <svg viewBox="0 0 260 120" preserveAspectRatio="xMidYMid slice">
              <rect width="260" height="120" fill="#eceee9" />
              <path d="M0 96c40-4 80 4 130-2s90-12 130-6v32H0z" fill="#d3e0e6" />
              <g stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round">
                <path d="M0 30h260M0 66l260-10M60 0v96M150 0l-8 100M214 0l6 92" />
              </g>
              <path d="M0 48h260" stroke="#f3dc9a" strokeWidth="6" />
            </svg>
            <span className={`${s.pin} ${m.drop}`} style={{ ...at(1500), left: "56%", top: "34%" }} />
          </div>
          <div className={`${s.place} ${m.rise}`} style={at(1600)}>
            <b>Hartwold Studio</b>
            <span>Atlantic Ave, Brooklyn · Open until 7 pm</span>
            <span className={s.inStock}>Juniper and Clay in stock</span>
            <span className={k.btn} {...cue(2400)}>
              <span className={m.press} style={at(2400)}>
                <span className={m.out} style={at(2520, 140)}>Pick up today</span>
                <span className={m.swap} style={at(2580)}>Held for pickup</span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
