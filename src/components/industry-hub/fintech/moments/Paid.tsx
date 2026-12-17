import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./paid.module.css";

/*
 * Paid media for a fintech: a search campaign's settings in an ad
 * platform. The goal moves from sign-ups to funded accounts (an event the
 * product sends back), the bid follows it, and the ad beside it is built
 * only from claims the company's compliance team has approved. Nothing has
 * run yet: this is the setup, not a result. Ledgerwick is fictional.
 */

const GOALS = [
  { name: "Sign-ups", note: "Website form", from: true },
  { name: "Verified accounts", note: "Imported from the product" },
  { name: "Funded accounts", note: "Imported from the product · first deposit", to: true },
];

export function Paid() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={`${u.bar} ${s.bar}`}>
        <span className={s.acct}>
          <span className={s.dot} aria-hidden="true">L</span>
          Ledgerwick
        </span>
        <span className={s.crumb}>Campaigns › Search · Business checking · US</span>
        <span className={`${u.tag} ${u.push}`} data-t="ok">
          Advertiser verified
        </span>
      </header>
      <div className={s.body}>
        <nav className={s.nav} aria-hidden="true">
          <span>Overview</span>
          <span>Ads</span>
          <span>Keywords</span>
          <span data-on="">Settings</span>
          <span>Audiences</span>
        </nav>
        <div className={s.main}>
          <section className={s.box}>
            <p className={s.boxHead}>Goal: optimize for</p>
            <ul className={s.goals} role="list">
              {GOALS.map((g) => (
                <li key={g.name} {...(g.to ? cue(800) : {})}>
                  <span className={`${s.radio} ${g.from ? s.radioFrom : ""} ${g.to ? s.radioTo : ""}`} style={g.from || g.to ? at(900, 240) : undefined} aria-hidden="true" />
                  <span>
                    <b>{g.name}</b>
                    <small>{g.note}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className={s.box}>
            <p className={s.boxHead}>Bidding</p>
            <p className={s.bid}>
              <span className={u.stack}>
                <span className={m.out} style={at(1200, 160)}>
                  Target cost per sign-up
                </span>
                <span className={m.swap} style={at(1260)}>
                  Target cost per funded account
                </span>
              </span>
              <b className={`${s.money} ${m.mark}`} style={at(1300, 320, { "--mark-from": "transparent" })}>
                $<Tally moment="paid" value={142} from={38} at={1300} length={600} />
              </b>
            </p>
            <p className={s.note}>Set from what a funded account is worth in its first year, not from the cost of a form.</p>
          </section>
          <span className={`${u.btn} ${s.save}`} {...cue(2500)}>
            <span className={m.press} style={at(2500)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2650, 160)}>
                  Save campaign
                </span>
                <span className={m.swap} style={at(2700)}>
                  Saved
                </span>
              </span>
            </span>
          </span>
        </div>

        <aside className={s.side}>
          <p className={s.boxHead}>Ad preview</p>
          <div className={s.ad}>
            <p className={s.sponsored}>Sponsored</p>
            <p className={s.adUrl}>ledgerwick.example/business-checking</p>
            <p className={s.adTitle}>Business Checking With No Monthly Fee | Ledgerwick</p>
            <p className={s.adBody}>Pay your crew by ACH for free. Every fee is listed on one page. Open an account online.</p>
          </div>
          <p className={s.boxHead}>Built from approved claims</p>
          <ul className={s.claims} role="list">
            <li>
              <Ic n="check" size={13} />
              &ldquo;No monthly fee&rdquo;
              <span>Approved Apr 6</span>
            </li>
            <li>
              <Ic n="check" size={13} />
              &ldquo;Pay your crew by ACH for free&rdquo;
              <span>Approved Apr 6</span>
            </li>
            <li className={m.rise} style={at(1900)}>
              <Ic n="clock" size={13} />
              &ldquo;Open in ten minutes&rdquo;
              <span className={s.held}>Held for review</span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
