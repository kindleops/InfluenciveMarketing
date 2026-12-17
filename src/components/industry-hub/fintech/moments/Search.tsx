import { Done, Ic } from "../../shared-b/atoms";
import { AnswerLabel, Serp, serp as q } from "../../shared-b/Serp";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./search.module.css";

/*
 * Search & content: a contractor asks a search engine which business
 * account suits a crew in Texas; the AI answer cites the bank's own guide.
 * Beside it, that guide in the bank's content system, with the reviews it
 * passed before it went out (the company's own compliance team signs off)
 * and the answers citing it. Ledgerwick is fictional.
 */

export function Search() {
  return (
    <div className={`${u.app} ${s.wrap}`}>
      <Serp query="business bank account for contractors in texas" tabs={["All", "News", "Videos", "Forums"]} className={s.serp}>
        <div className={q.answer}>
          <AnswerLabel />
          <p className={`${q.answerText} ${m.rise}`} style={at(150)}>
            Look for no monthly fee, free ACH for paying subcontractors, and payments you can tag for 1099s. <b>Ledgerwick</b> lists every fee on one page and tags contractor payments as you send them.
            <span className={`${q.cite} ${m.mark}`} data-own="" style={at(1100, 320)} {...cue(1100)}>
              Ledgerwick Guides
            </span>
          </p>
          <p className={`${q.answerText} ${m.rise} ${s.second}`} style={at(420)}>
            Keep a W-9 on file for each subcontractor before the first payment.
            <span className={q.cite}>IRS.gov</span>
          </p>
        </div>
        <div className={`${q.result} ${s.organic} ${m.rise}`} style={at(650)}>
          <p className={q.url}>ledgerwick.example › guides › paying-subcontractors</p>
          <p className={q.title}>Paying subcontractors: a guide for Texas contractors</p>
          <p className={q.snippet}>How to pay a crew by ACH, what to collect before the first payment, and how to have your 1099s ready in January.</p>
        </div>
      </Serp>

      <section className={`${s.cms} ${m.rise}`} style={at(300, 460)}>
        <header className={s.cmsHead}>
          <span className={s.cmsApp}>
            <Ic n="doc" size={14} /> Guides
          </span>
          <span className={u.tag} data-t="ok">
            Live
          </span>
        </header>
        <p className={s.cmsTitle}>Paying subcontractors: a guide for Texas contractors</p>
        <ul className={s.checks} role="list">
          <li>
            <Done />
            <span>Written</span>
            <span className={s.who}>Content team</span>
          </li>
          <li>
            <Done />
            <span>Checked for accuracy</span>
            <span className={s.who}>Finance lead</span>
          </li>
          <li>
            <Done />
            <span>Compliance review</span>
            <span className={s.who}>Approved Tue, Apr 6</span>
          </li>
        </ul>
        <div className={`${s.cited} ${m.mark}`} style={at(1350, 360, { "--mark-from": "#fff" })}>
          <span>Cited in AI answers this week</span>
          <b>
            <Tally moment="search" value={14} from={13} at={1350} length={400} />
          </b>
        </div>
        <div className={s.cmsFoot}>
          <span className={s.date}>Last updated Mon, Apr 12</span>
          <span className={`${u.ghost} ${s.update}`} {...cue(2300)}>
            <span className={m.press} style={at(2300)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2450, 160)}>
                  Request a refresh
                </span>
                <span className={m.swap} style={at(2500)}>
                  Refresh scheduled
                </span>
              </span>
            </span>
          </span>
        </div>
      </section>
    </div>
  );
}
