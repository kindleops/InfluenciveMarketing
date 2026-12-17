import { Done, Ic } from "../shared-b/atoms";
import u from "../shared-b/ui.module.css";
import { at, cue } from "../cue";
import m from "../motion.module.css";
import s from "./atlas.module.css";

/*
 * The index's own previews, for the industries whose hub is not on this
 * branch yet (see ./registry.ts): one finished product window each, drawn
 * at the hubs' size and complete from its first frame, with one change
 * played on top. They name no business, so nothing here depends on the
 * story another hub tells; once an industry's hub is registered, its own
 * first moment takes this one's place.
 */

/** A 12 oz stoneware mug on linen, lit from a window at the left. */
function Mug({ glaze = "#d8ccb6", shade = "#b9ab93", className }: { glaze?: string; shade?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 200" aria-hidden="true">
      <defs>
        <linearGradient id={`mb-${glaze.slice(1)}`} x1="0" x2="1">
          <stop offset="0" stopColor={glaze} />
          <stop offset="0.55" stopColor={glaze} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <radialGradient id="mug-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgb(60 48 34 / 0.32)" />
          <stop offset="1" stopColor="rgb(60 48 34 / 0)" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="170" rx="86" ry="12" fill="url(#mug-floor)" />
      <path d="M162 74c26 0 34 14 34 30s-10 32-36 32" fill="none" stroke={shade} strokeWidth="11" strokeLinecap="round" />
      <path d="M162 74c26 0 34 14 34 30s-10 32-36 32" fill="none" stroke={glaze} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      <path d="M64 52h104v94c0 14-12 24-26 24H90c-14 0-26-10-26-24Z" fill={`url(#mb-${glaze.slice(1)})`} />
      {/* The glaze stops short of the foot, where the clay shows. */}
      <path d="M64 140c0 16 12 30 26 30h52c14 0 26-14 26-30v-6c-8 6-22 8-30 4-10-4-20 4-30 2-12-2-22-8-30-4-6 2-10 4-14 4Z" fill="#c4a98a" />
      <path d="M64 134c4 0 8-2 14-4 8-4 18 2 30 4 10 2 20-6 30-2 8 4 22 2 30-4" fill="none" stroke={shade} strokeWidth="1.5" opacity="0.7" />
      <ellipse cx="116" cy="52" rx="52" ry="8" fill={shade} />
      <ellipse cx="116" cy="52.5" rx="47" ry="6" fill="#3b3128" opacity="0.55" />
      <path d="M78 60v70" stroke="#fff" strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function Ecommerce() {
  return (
    <div className={`${u.app} ${s.ecom}`}>
      <header className={u.bar}>
        <span className={s.eLogo}>Stoneware & linen</span>
        <span className={`${u.nav} ${s.eNav}`}>
          <span data-on="">Mugs</span>
          <span>Bowls</span>
          <span>Table linen</span>
        </span>
        <span className={`${u.push} ${s.eBag}`}>
          <Ic n="grid" size={14} /> Bag
        </span>
      </header>
      <div className={s.eBody}>
        <div className={s.eGallery}>
          <div className={s.ePhoto}>
            <Mug className={s.eMug} />
          </div>
          <div className={s.eThumbs} aria-hidden="true">
            <span data-on="">
              <Mug />
            </span>
            <span>
              <Mug glaze="#7f8d77" shade="#626f5b" />
            </span>
            <span>
              <Mug glaze="#5f6b78" shade="#48525d" />
            </span>
          </div>
        </div>
        <div className={s.eInfo}>
          <p className={s.eCrumb}>Mugs · Everyday</p>
          <p className={s.eName}>Stoneware mug, 12 oz</p>
          <p className={s.eStars}>
            <span aria-hidden="true">★★★★★</span> 4.8 · 212 reviews
          </p>
          <p className={s.ePrice}>$34</p>
          <div className={s.eGlaze}>
            <span className={s.eSoft}>Glaze: Oat</span>
            <span className={s.eSw}>
              <i data-on="" style={{ background: "#d8ccb6" }} />
              <i style={{ background: "#7f8d77" }} />
              <i style={{ background: "#5f6b78" }} />
            </span>
          </div>
          <p className={s.eSoft}>In stock · ships tomorrow from Ohio</p>
          <span className={`${u.btn} ${s.eAdd}`} {...cue(700)}>
            <span className={m.press} style={at(700)}>
              Add to bag
            </span>
          </span>
          <p className={s.eNote}>Dishwasher and microwave safe. Each glaze runs a little differently.</p>
        </div>
        <div className={`${s.eCart} ${m.sheet}`} style={at(950)}>
          <p className={s.eCartH}>
            Your bag <span>2 items</span>
          </p>
          <p className={s.eRow}>
            <span>Stoneware mug, Oat × 2</span>
            <b>$68</b>
          </p>
          <span className={s.eShip}>
            <span className={m.grow} style={at(1300, 700)} />
          </span>
          <p className={s.eSoft}>$7 more for free shipping</p>
          <p className={s.eUp}>
            <span>
              <b>Matching saucer</b>
              <small>Oat glaze · $9</small>
            </span>
            <span className={`${u.ghost} ${s.eUpBtn} ${m.mark}`} style={at(2300, 300, { "--mark-from": "#fff", "--mark-ink-from": "#17191d" })} {...cue(2250)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2350, 160)}>
                  Add
                </span>
                <span className={m.swap} style={at(2400)}>
                  Added
                </span>
              </span>
            </span>
          </p>
          <p className={s.eTotal}>
            <span>Subtotal</span>
            <b className={u.stack}>
              <span className={m.out} style={at(2400, 160)}>
                $68
              </span>
              <span className={m.swap} style={at(2450)}>
                $77 · ships free
              </span>
            </b>
          </p>
        </div>
      </div>
    </div>
  );
}

const SLOTS = [
  ["Wed", ["10:00", "1:30"]],
  ["Thu", ["9:30", "2:00", "4:00"]],
  ["Fri", ["11:00", "3:30"]],
] as const;

export function Saas() {
  return (
    <div className={`${u.app} ${s.saas}`}>
      <section className={s.sForm}>
        <p className={s.sH}>Book a demo</p>
        <p className={s.sSoft}>Thirty minutes with someone who knows freight.</p>
        <div className={s.sFields}>
          <span className={u.field}>
            <span className={u.label}>Work email</span>
            <span className={u.input}>dana@company.example</span>
          </span>
          <span className={u.field}>
            <span className={u.label}>Company size</span>
            <span className={u.input}>51 to 200</span>
          </span>
          <span className={u.field}>
            <span className={u.label}>Using now</span>
            <span className={u.input}>Spreadsheets and email</span>
          </span>
          <span className={`${u.field} ${s.sWide}`}>
            <span className={u.label}>What should the demo cover?</span>
            <span className={`${u.input} ${s.sArea}`}>Carrier quotes in one place, and fewer hand-typed loads.</span>
          </span>
        </div>
        <span className={`${u.btn} ${s.sBtn}`} {...cue(600)}>
          <span className={m.press} style={at(600)}>
            Request a demo
          </span>
        </span>
      </section>
      <section className={s.sSide}>
        <p className={s.sK}>Matched in the CRM</p>
        <dl className={s.sFacts}>
          <div>
            <dt>Company</dt>
            <dd>Freight brokerage · 140 people</dd>
          </div>
          <div>
            <dt>Headquarters</dt>
            <dd>Chicago, IL</dd>
          </div>
          <div>
            <dt>Routed to</dt>
            <dd className={m.mark} style={at(1100, 320, { "--mark-from": "#fff" })}>
              Mid-market team, Central
            </dd>
          </div>
        </dl>
        <p className={s.sK}>Pick a time · week of Mar 16</p>
        <div className={s.sCal}>
          {SLOTS.map(([d, times]) => (
            <div key={d}>
              <b>{d}</b>
              {times.map((t) => {
                const pick = d === "Thu" && t === "2:00";
                return (
                  <span
                    key={t}
                    className={`${s.sSlot} ${pick ? m.mark : ""}`}
                    data-on={pick ? "" : undefined}
                    style={pick ? at(1900, 300, { "--mark-from": "#fff", "--mark-ink-from": "#3b3fc4" }) : undefined}
                    {...(pick ? cue(1850) : {})}
                  >
                    {t}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <p className={s.sDone}>
          <Done />
          <span className={u.stack}>
            <span className={m.out} style={at(2300, 160)}>
              Holding Thu 2:00 pm
            </span>
            <span className={m.swap} style={at(2350)}>
              Invite sent for Thu, Mar 19, 2:00 pm
            </span>
          </span>
        </p>
      </section>
    </div>
  );
}

const CLINICIANS = [
  { who: "Family medicine", place: "Lincoln Park clinic · 0.6 mi", init: "FM", times: ["Tue 9:20", "Tue 3:40", "Wed 8:00"] },
  { who: "Internal medicine", place: "Lakeview clinic · 1.4 mi", init: "IM", times: ["Wed 4:00", "Thu 10:10"] },
  { who: "Family medicine", place: "Old Town clinic · 2.1 mi", init: "FM", times: ["Fri 8:40", "Fri 1:20"] },
];

export function Healthcare() {
  return (
    <div className={`${u.app} ${s.health}`}>
      <header className={s.hBar}>
        <span className={s.hSearch}>
          <Ic n="search" size={14} /> Primary care near 60614
        </span>
        <span className={s.hChip}>
          <Ic n="shield" size={13} /> BlueCross PPO · in network
        </span>
        <span className={s.hChip2}>New patients</span>
      </header>
      <div className={s.hBody}>
        <ul className={s.hList}>
          {CLINICIANS.map((c, i) => (
            <li key={c.place}>
              <span className={s.hAv}>{c.init}</span>
              <span className={s.hWho}>
                <b>{c.who}</b>
                <small>{c.place}</small>
              </span>
              <span className={s.hTimes}>
                {c.times.map((t, k) => {
                  const pick = i === 0 && k === 0;
                  return (
                    <span
                      key={t}
                      className={`${s.hSlot} ${pick ? m.mark : ""}`}
                      data-on={pick ? "" : undefined}
                      style={pick ? at(900, 300, { "--mark-from": "#fff", "--mark-ink-from": "#173a5e" }) : undefined}
                      {...(pick ? cue(850) : {})}
                    >
                      {t}
                    </span>
                  );
                })}
              </span>
            </li>
          ))}
        </ul>
        <div className={s.hMap} aria-hidden="true">
          <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">
            <rect width="200" height="300" fill="#e9eef1" />
            <path d="M160 0C150 60 170 120 158 180S170 260 162 300H200V0Z" fill="#cfe0ea" />
            {[40, 90, 140, 190, 240].map((y) => (
              <path key={y} d={`M0 ${y}H${160 - (y % 3) * 4}`} stroke="#fff" strokeWidth="5" />
            ))}
            {[30, 75, 120].map((x) => (
              <path key={x} d={`M${x} 0V300`} stroke="#fff" strokeWidth="5" />
            ))}
            <path d="M0 270L150 60" stroke="#f3dfae" strokeWidth="7" />
            <rect x="84" y="150" width="30" height="40" rx="3" fill="#d6e6d4" />
          </svg>
          <span className={s.hPin} style={{ left: "38%", top: "26%" }} data-on="">
            <Ic n="pin" size={12} />
          </span>
          <span className={s.hPin} style={{ left: "62%", top: "52%" }}>
            <Ic n="pin" size={12} />
          </span>
          <span className={s.hPin} style={{ left: "22%", top: "74%" }}>
            <Ic n="pin" size={12} />
          </span>
        </div>
      </div>
      <p className={s.hOk}>
        <Done />
        <span className={u.stack}>
          <span className={m.out} style={at(1500, 160)}>
            Choose a time to book
          </span>
          <span className={m.swap} style={at(1550)}>
            Booked Tue 9:20 am. Forms arrive by text, to fill in before the visit.
          </span>
        </span>
      </p>
    </div>
  );
}

const SCOPE = [
  ["Month-end close review", "Weeks 1 to 2", "$14,000"],
  ["Close calendar and checklists", "Weeks 3 to 5", "$18,500"],
  ["Reconciliation automation", "Weeks 6 to 9", "$26,000"],
];
const TRAIL = [
  { what: "Opened by the controller", when: "Mon 9:12 am" },
  { what: "Read the case study twice", when: "Mon 9:40 am" },
  { what: "Forwarded to the CFO", when: "Tue 8:05 am" },
  { what: "Comment on the timeline", when: "Tue 8:31 am" },
];

export function Professional() {
  return (
    <div className={`${u.app} ${s.pro}`}>
      <section className={s.pDoc}>
        <p className={s.pK}>Proposal · finance team advisory</p>
        <p className={s.pT}>Close the books in five days, not twelve</p>
        <p className={s.pL}>Scope, people and fees, on one page.</p>
        <table className={s.pTable}>
          <tbody>
            {SCOPE.map(([a, b, c]) => (
              <tr key={a}>
                <td>{a}</td>
                <td>{b}</td>
                <td>{c}</td>
              </tr>
            ))}
            <tr className={s.pSum}>
              <td>Total, three phases</td>
              <td />
              <td>$58,500</td>
            </tr>
          </tbody>
        </table>
        <div className={s.pSig}>
          <span className={s.pSigLine}>
            <svg viewBox="0 0 160 30" aria-hidden="true">
              <path className={m.draw} style={at(1700, 900)} pathLength={1} d="M4 22c10-14 16-16 18-6s6 8 12-4 10-10 12 0 8 8 16-2 12-6 18 0 20-6 28-4" fill="none" stroke="#25324a" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <small>Signed by the client&rsquo;s CFO</small>
        </div>
      </section>
      <section className={s.pSide}>
        <p className={s.pK}>Activity</p>
        <ol className={s.pTrail}>
          {TRAIL.map((t) => (
            <li key={t.what}>
              <span className={s.pDot} />
              <span>
                {t.what}
                <small>{t.when}</small>
              </span>
            </li>
          ))}
          <li className={m.mark} style={at(2700, 320, { "--mark-from": "#fff" })} data-on="">
            <span className={s.pDot} />
            <span>
              Signed, and the kickoff is on the calendar
              <small>Tue 10:18 am</small>
            </span>
          </li>
        </ol>
        <p className={s.pNote}>The partner who scoped it is told the moment it is signed.</p>
      </section>
    </div>
  );
}

const JOBS = [
  { what: "No hot water", detail: "Water heater · booked online 7:12 am", tag: "Tech arriving 2:40 pm", hot: true },
  { what: "AC tune-up", detail: "Maintenance plan · 4:00 pm", tag: "Scheduled" },
  { what: "Drain backing up", detail: "Called in 9:48 am · 11:30 am", tag: "In progress" },
];

export function HomeServices() {
  return (
    <div className={`${u.app} ${s.home}`}>
      <div className={s.hsMap} aria-hidden="true">
        <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="420" fill="#ece9e2" />
          <path d="M0 300c60-20 120 10 180-10s130-40 220-20v150H0Z" fill="#d5e3e6" />
          {[60, 130, 200, 250].map((y) => (
            <path key={y} d={`M0 ${y}H400`} stroke="#fff" strokeWidth="7" />
          ))}
          {[70, 160, 250, 330].map((x) => (
            <path key={x} d={`M${x} 0V${x % 3 ? 290 : 310}`} stroke="#fff" strokeWidth="7" />
          ))}
          <path d="M0 20L400 230" stroke="#f1dca8" strokeWidth="10" />
          {[
            [100, 90],
            [205, 160],
            [290, 100],
            [120, 225],
            [300, 215],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="26" height="20" rx="3" fill="#dcd6cb" />
          ))}
          <path d="M70 60V130H160V200H250" fill="none" stroke="#c2532b" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 9" />
        </svg>
        <span className={s.hsHouse} style={{ left: "62%", top: "46%" }}>
          <Ic n="home" size={13} />
        </span>
        <span className={s.hsTruck} style={at(400, 2600)}>
          <Ic n="bolt" size={12} /> Van 3
        </span>
      </div>
      <section className={s.hsJobs}>
        <p className={s.hsH}>
          Today <span>3 of 9 jobs</span>
        </p>
        {JOBS.map((j) => (
          <div key={j.what} className={s.hsJob} data-hot={j.hot ? "" : undefined}>
            <b>{j.what}</b>
            <small>{j.detail}</small>
            <span className={s.hsTag}>{j.tag}</span>
          </div>
        ))}
        <p className={s.hsText}>
          <Ic n="phone" size={13} />
          <span className={u.stack}>
            <span className={m.out} style={at(2200, 160)}>
              Text to the homeowner, queued
            </span>
            <span className={m.swap} style={at(2250)}>
              Sent: your tech is on the way, with a photo and the van number.
            </span>
          </span>
        </p>
      </section>
    </div>
  );
}
