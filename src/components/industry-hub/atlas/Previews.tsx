import { Done, Ic } from "../shared-b/atoms";
import u from "../shared-b/ui.module.css";
import { at, cue } from "../cue";
import m from "../motion.module.css";
import { House } from "../real-estate/House";
import s from "./atlas.module.css";

/*
 * The industries index's previews: for each industry, the one product
 * moment that says most about how the work changes there, drawn small and
 * without a business name. Each industry's own page tells the full story.
 */

export function Ecommerce() {
  return (
    <div className={`${u.app} ${s.ecom}`}>
      <section className={s.pdp}>
        <div className={s.product} aria-hidden="true">
          <span className={s.mug} />
        </div>
        <div className={s.pInfo}>
          <p className={s.pName}>Stoneware mug, 12 oz</p>
          <p className={s.pPrice}>$34</p>
          <p className={s.pSoft}>Glaze: Oat · In stock, ships tomorrow</p>
          <span className={`${u.btn} ${s.add}`} {...cue(700)}>
            <span className={m.press} style={at(700)}>
              Add to cart
            </span>
          </span>
        </div>
      </section>
      <aside className={`${s.cart} ${m.sheet}`} style={at(950)}>
        <p className={s.cH}>Your cart · 2 items</p>
        <p className={s.cRow}>
          <span>Stoneware mug × 2</span>
          <b>$68</b>
        </p>
        <span className={s.ship}>
          <span className={`${s.shipFill} ${m.grow}`} style={at(1300, 700)} />
        </span>
        <p className={s.cSoft}>$7 more for free shipping</p>
        <p className={`${s.up} ${m.rise}`} style={at(1900)}>
          Add the matching saucer, $9
        </p>
      </aside>
    </div>
  );
}

export function Saas() {
  return (
    <div className={`${u.app} ${s.saas}`}>
      <section className={s.form}>
        <p className={s.fH}>Book a demo</p>
        {[
          ["Work email", "dana@company.example"],
          ["Team size", "51 to 200"],
          ["Using now", "Spreadsheets"],
        ].map(([l, v]) => (
          <span key={l} className={s.field}>
            <small>{l}</small>
            {v}
          </span>
        ))}
        <span className={`${u.btn} ${s.fBtn}`} {...cue(800)}>
          <span className={m.press} style={at(800)}>
            Pick a time
          </span>
        </span>
      </section>
      <section className={s.route}>
        <p className={`${s.rStep} ${m.rise}`} style={at(1100)}>
          <Done /> Company matched · 140 employees, logistics
        </p>
        <p className={`${s.rStep} ${m.rise}`} style={at(1450)}>
          <Done /> Routed to the mid-market team
        </p>
        <p className={`${s.rCard} ${m.rise}`} style={at(1800)}>
          <b>Thu, 2:00 pm · 30 min</b>
          Demo with an account executive, calendar invite sent
        </p>
      </section>
    </div>
  );
}

export function Healthcare() {
  return (
    <div className={`${u.app} ${s.health}`}>
      <header className={s.hHead}>
        <span>
          <Ic n="search" size={13} /> Primary care · near 60614
        </span>
        <span className={s.hChip}>Takes my insurance</span>
      </header>
      <ul className={s.docs}>
        {[
          ["Family medicine", "Lincoln Park clinic · 0.6 mi", "Tue 9:20 am"],
          ["Internal medicine", "Lakeview clinic · 1.4 mi", "Wed 4:00 pm"],
          ["Family medicine", "Old Town clinic · 2.1 mi", "Fri 8:40 am"],
        ].map(([a, b, c], i) => (
          <li key={b} className={m.rise} style={at(200 + i * 160)}>
            <span className={s.avatar} aria-hidden="true">
              <Ic n="user" size={16} />
            </span>
            <span>
              <b>{a}</b>
              <small>{b}</small>
            </span>
            <span className={`${s.slot} ${i === 0 ? m.mark : ""}`} data-on={i === 0 ? "" : undefined} style={i === 0 ? at(1300, 300, { "--mark-from": "#fff", "--mark-ink-from": "#173a5e" }) : undefined} {...(i === 0 ? cue(1250) : {})}>
              {c}
            </span>
          </li>
        ))}
      </ul>
      <p className={`${s.hOk} ${m.rise}`} style={at(1800)}>
        <Done /> Booked. Forms arrive by text, to fill in before the visit.
      </p>
    </div>
  );
}

export function Professional() {
  return (
    <div className={`${u.app} ${s.pro}`}>
      <section className={s.doc}>
        <p className={s.dK}>Proposal · Finance team advisory</p>
        <p className={s.dT}>Close the books in five days, not twelve</p>
        <p className={s.dL}>Scope, people and fees, on one page.</p>
        <div className={s.sig}>
          <span className={s.sigLine}>
            <span className={`${s.sigInk} ${m.grow}`} style={at(1400, 700)} />
          </span>
          <span className={s.sigName}>Signed by the client&rsquo;s CFO</span>
        </div>
      </section>
      <aside className={s.trail}>
        <p className={s.tH}>Activity</p>
        {["Read the case study twice", "Opened the proposal, 3 views", "Forwarded to the CFO", "Signed"].map((x, i) => (
          <p key={x} className={`${s.tRow} ${m.rise}`} style={at(200 + i * 450)}>
            <span className={s.tDot} data-last={i === 3 ? "" : undefined} />
            {x}
          </p>
        ))}
      </aside>
    </div>
  );
}

export function HomeServices() {
  return (
    <div className={`${u.app} ${s.home}`}>
      <section className={s.mapPane} aria-hidden="true">
        <svg viewBox="0 0 200 140" preserveAspectRatio="none">
          <rect width="200" height="140" fill="#e9ece6" />
          <path d="M0 40 H200 M0 96 H200 M52 0 V140 M128 0 V140" stroke="#fff" strokeWidth="6" />
          <path d="M0 130 L200 20" stroke="#f1dfb2" strokeWidth="7" />
        </svg>
        <span className={s.van} style={{ left: "30%", top: "60%" }} />
        <span className={s.job} style={{ left: "64%", top: "28%" }} />
      </section>
      <section className={s.board}>
        <p className={s.bH}>Today · 6 jobs</p>
        <div className={s.jobCard} data-on="">
          <b>No hot water</b>
          <small>Water heater · booked online 7:12 am</small>
          <span className={u.stack}>
            <span className={`${u.tag} ${m.out}`} data-t="warn" style={at(1100, 160)}>
              Unassigned
            </span>
            <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(1150)} {...cue(1000)}>
              Tech arriving 2:40 pm
            </span>
          </span>
        </div>
        <div className={s.jobCard}>
          <b>AC tune-up</b>
          <small>Maintenance plan · 4:00 pm</small>
        </div>
        <p className={`${s.text} ${m.rise}`} style={at(1700)}>
          Text sent: &ldquo;Your tech is on the way, with a photo and the truck number.&rdquo;
        </p>
      </section>
    </div>
  );
}

export function Fintech() {
  return (
    <div className={`${u.app} ${s.fin}`}>
      <section className={s.sign}>
        <p className={s.sK}>Open a business account · step 2 of 3</p>
        <p className={s.sT}>Verify who you are</p>
        <span className={s.field}>
          <small>Legal business name</small>
          Design studio LLC
        </span>
        <span className={`${s.verify} ${m.mark}`} style={at(1200, 300, { "--mark-from": "#fff" })} {...cue(1150)}>
          <Ic n="lock" size={13} /> Continue on your phone with your ID
        </span>
      </section>
      <aside className={s.fees}>
        <p className={s.sK}>Every fee</p>
        {[
          ["Monthly fee", "$0"],
          ["ACH, sent or received", "$0"],
          ["Wire out", "$15"],
          ["Card abroad", "None"],
        ].map(([a, b], i) => (
          <p key={a} className={`${s.fee} ${m.rise}`} style={at(200 + i * 140)}>
            <span>{a}</span>
            <b>{b}</b>
          </p>
        ))}
      </aside>
    </div>
  );
}

export function Law() {
  return (
    <div className={`${u.app} ${s.law}`}>
      <section className={s.lPage}>
        <p className={s.lK}>Injury · Columbus</p>
        <p className={s.lT}>Hurt in a car accident?</p>
        <dl className={s.lFacts}>
          <div>
            <dt>What it costs</dt>
            <dd>A contingency fee, in writing before you sign</dd>
          </div>
          <div>
            <dt>Who calls you</dt>
            <dd>An attorney, with a case manager</dd>
          </div>
        </dl>
      </section>
      <section className={s.lForm}>
        <p className={s.lH}>Pick a time for a call</p>
        {["Today, 6:30 pm", "Tomorrow, 8:00 am"].map((t, i) => (
          <span key={t} className={`${s.lSlot} ${i === 0 ? m.mark : ""}`} data-on={i === 0 ? "" : undefined} style={i === 0 ? at(1000, 300, { "--mark-from": "#fff", "--mark-ink-from": "#1f1a17" }) : undefined} {...(i === 0 ? cue(950) : {})}>
            {t}
          </span>
        ))}
        <p className={`${s.lOk} ${m.rise}`} style={at(1600)}>
          <Done /> Booked. A text names who will call.
        </p>
        <p className={s.lFine}>Sending this doesn&rsquo;t make us your lawyers.</p>
      </section>
    </div>
  );
}

export function RealEstate() {
  return (
    <div className={`${u.app} ${s.re}`}>
      <section className={s.reList}>
        {[
          { p: "$829,000", f: "4 bd · 2 ba", siding: "#c9b79c", roof: "gable" as const },
          { p: "$765,000", f: "3 bd · 2 ba", siding: "#8d9aa3", roof: "hip" as const },
        ].map((h, i) => (
          <div key={h.p} className={`${s.reCard} ${m.rise}`} style={at(150 + i * 150)}>
            <House className={s.reImg} siding={h.siding} roof={h.roof} />
            <b>{h.p}</b>
            <small>{h.f} · Park Hill, Denver</small>
          </div>
        ))}
      </section>
      <aside className={`${s.reAlert} ${m.sheet}`} style={at(900)}>
        <p className={s.reK}>
          <Ic n="mail" size={13} /> New listing alert · 7:00 am
        </p>
        <House className={s.reBig} siding="#e6e1d8" trim="#1f2326" roof="flat" />
        <p className={s.reP}>$849,000 · listed this morning</p>
        <p className={s.reWhy}>Matches your saved search: Park Hill, 3+ beds.</p>
        <span className={s.reCta} {...cue(1700)}>
          <span className={m.press} style={at(1700)}>
            Book a tour
          </span>
        </span>
      </aside>
    </div>
  );
}

export function MultiLocation() {
  return (
    <div className={`${u.app} ${s.multi}`}>
      <section className={s.mMap} aria-hidden="true">
        <svg viewBox="0 0 200 120" preserveAspectRatio="none">
          <rect width="200" height="120" fill="#e8eef0" />
          <path d="M20 30 Q60 10 100 34 T190 40 M10 90 Q70 70 120 94 T200 84" stroke="#fff" strokeWidth="5" fill="none" />
        </svg>
        {[
          [18, 30],
          [34, 64],
          [52, 40],
          [66, 72],
          [80, 34],
          [44, 84],
          [74, 52],
        ].map(([x, y], i) => (
          <span key={i} className={`${s.mPin} ${m.pop}`} style={{ left: `${x}%`, top: `${y}%`, ...at(150 + i * 90, 360) }} />
        ))}
      </section>
      <section className={s.mRec}>
        <p className={s.mH}>One record, every location</p>
        <p className={s.mRow}>
          <span>Holiday hours, Mon, May 31</span>
          <b>Closed</b>
        </p>
        {["62 location pages", "62 Business Profiles", "Local ads, paused for the day"].map((x, i) => (
          <p key={x} className={`${s.mSync} ${m.rise}`} style={at(1100 + i * 260)} {...(i === 0 ? cue(1050) : {})}>
            <Done /> {x}
          </p>
        ))}
      </section>
    </div>
  );
}

export function Dental() {
  const days = [
    ["Mon", ["Aligners", "New patient"]],
    ["Tue", ["Implants", "New patient", "Cleaning"]],
    ["Wed", ["Aligners"]],
    ["Thu", ["Implants", "Cleaning"]],
    ["Fri", ["New patient", "Cleaning"]],
    ["Sat", ["Implants", "New patient"]],
  ] as const;
  return (
    <div className={`${u.app} ${s.dent}`}>
      <p className={s.dH}>Consults this week, by procedure</p>
      <div className={s.dWeek}>
        {days.map(([d, list], i) => (
          <div key={d} className={s.dDay}>
            <span className={s.dName}>{d}</span>
            {list.map((p, k) => (
              <span key={k} className={`${s.dChip} ${m.rise}`} data-p={p} style={at(150 + i * 110 + k * 60)}>
                {p}
              </span>
            ))}
            {d === "Sat" ? (
              <span className={`${s.dChip} ${s.dNew} ${m.drop}`} data-p="Implants" style={at(1500, 420)} {...cue(1500)}>
                Implants · by text
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <p className={`${s.dFoot} ${m.rise}`} style={at(2000)}>
        Implants: 4 consults, 2 plans accepted so far
      </p>
    </div>
  );
}

export function Hospitality() {
  return (
    <div className={`${u.app} ${s.hosp}`}>
      <header className={s.hoBar}>
        <span>
          <small>Destination</small>Coastal South
        </span>
        <span>
          <small>Dates</small>Fri, Apr 16 to Sun, Apr 18
        </span>
        <span className={s.hoBtn}>Search 6 hotels</span>
      </header>
      <div className={s.hoGrid}>
        {[
          ["Charleston, South Carolina", "$868", "#3b3a33"],
          ["Savannah, Georgia", "$778", "#2c3a36"],
          ["Kiawah Island, South Carolina", "$1,224", "#4a4a3f"],
        ].map(([c, p, bg], i) => (
          <div key={c} className={`${s.hoCard} ${m.rise}`} style={at(200 + i * 150)}>
            <svg className={s.hoImg} viewBox="0 0 120 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="120" height="60" fill={bg} />
              <rect x="22" y="14" width="76" height="46" fill="#e9e2d2" opacity="0.16" />
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <rect key={k} x={28 + k * 11} y="22" width="6" height="9" fill="#f0c987" opacity={k % 3 === 1 ? 0.45 : 0.9} />
              ))}
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <rect key={k} x={28 + k * 11} y="38" width="6" height="9" fill="#f0c987" opacity={k % 2 ? 0.9 : 0.5} />
              ))}
              <rect y="54" width="120" height="6" fill="#1f2a26" />
            </svg>
            <small>{c}</small>
            <b>{p}</b>
            {i === 0 ? (
              <span className={`${s.hoSel} ${m.mark}`} style={at(1300, 300, { "--mark-from": "#fff", "--mark-ink-from": "#1f2a26" })} {...cue(1250)}>
                Select
              </span>
            ) : (
              <span className={s.hoSel2}>Select</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
