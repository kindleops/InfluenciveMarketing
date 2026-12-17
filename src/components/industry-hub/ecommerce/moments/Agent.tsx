import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { DutchOven } from "../Art";
import s from "./agent.module.css";

/*
 * AI agents: the assistant on Hartwold's product page. A shopper asks two
 * practical questions; the agent answers from the store's own product data,
 * stock and care guide (each source shown as it is read), offers the pot in
 * the color that ships soonest and adds it to the cart. Warranty claims and
 * anything it cannot answer go to a person. Hartwold is fictional.
 */

const READS = [
  { what: "Size guide", detail: "10.2 in across, 4.6 in deep: room for a 2 lb loaf" },
  { what: "Care guide", detail: "Works on induction, gas, electric and in the oven to 500°F" },
  { what: "Stock", detail: "Juniper ships tomorrow; Clay on Friday" },
];

export function Agent() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={s.word}>Hartwold</span>
        <span className={k.soft}>The Dutch Oven, 5.5 qt</span>
      </div>
      <div className={s.body}>
        <div className={s.page} aria-hidden="true">
          <span className={s.pageImg}>
            <DutchOven id="qag-bg" enamel="clay" />
          </span>
          <span className={s.ghostLine} />
          <span className={s.ghostLine} data-short="" />
        </div>

        <section className={s.chat} aria-label="Shopping assistant">
          <p className={s.chatHead}>
            Ask about this pot <span>Answers from Hartwold&rsquo;s own guides</span>
          </p>
          <div className={s.thread}>
            <p className={`${s.me} ${m.rise}`} style={at(150)}>
              Will this fit a 2 lb sourdough? And does it work on induction?
            </p>
            <div className={s.reads}>
              {READS.map((r, i) => (
                <p key={r.what} className={`${s.read} ${m.rise}`} style={at(420 + i * 220)}>
                  <b>{r.what}</b>
                  <span>{r.detail}</span>
                </p>
              ))}
            </div>
            <div className={`${s.reply} ${m.rise}`} style={at(1180)}>
              <p>Yes to both. A 2 lb loaf fits with room to rise, and it works on induction. Juniper ships tomorrow if you&rsquo;d like it this week.</p>
              <div className={s.card}>
                <span className={s.cardImg}>
                  <DutchOven id="qag-c" enamel="juniper" />
                </span>
                <span className={s.cardText}>
                  <b>The Dutch Oven, 5.5 qt</b>
                  <span>Juniper · $245</span>
                </span>
                <span className={k.btn} {...cue(2200)}>
                  <span className={m.press} style={at(2200)}>
                    <span className={m.out} style={at(2320, 140)}>Add to cart</span>
                    <span className={m.swap} style={at(2380)}>In your cart</span>
                  </span>
                </span>
              </div>
            </div>
          </div>
          <p className={s.foot}>Warranty claims and anything unusual go to a person on the team.</p>
        </section>
      </div>
    </div>
  );
}
