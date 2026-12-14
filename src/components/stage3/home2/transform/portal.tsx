import { memo, type CSSProperties, type ReactNode } from "react";
import s from "./transform.module.css";

/*
 * The "after": a faithful, simplified DOM recreation of the client portal in
 * this codebase (src/components/portal/*), on its fictional developer fixture
 * "Halden Light Co." (src/portal/source/fixture/halden.ts): the Command view
 * on a desk, Approvals on a phone. Static trees; every reveal, the refinement
 * of the visual system and the live approval are driven by CSS variables on
 * the stage, so nothing here re-renders while the sequence plays.
 */

const v = (o: Record<string, string | number>) => o as CSSProperties;

/** Two values in one place; --k (0..1) crossfades from a to b. */
function Swap({ k, a, b }: { k: string; a: ReactNode; b: ReactNode }) {
  return (
    <span className={s.swap} style={v({ "--k": `var(${k})` })}>
      <span className={s.swapA}>{a}</span>
      <span className={s.swapB} aria-hidden="true">{b}</span>
    </span>
  );
}

const ICONS = {
  home: "M3 8.5 8 4l5 4.5V13H3z",
  camp: "M3 6.5h3l5-3v9l-5-3H3z",
  appr: "M5.2 8.2 7.2 10.2 11 6.2M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12",
  msg: "M3 3.5h10v7H7l-3 2.5v-2.5H3z",
  box: "M2.8 5 8 2.5 13.2 5v6L8 13.5 2.8 11zM2.8 5 8 7.5 13.2 5M8 7.5v6",
};
function Ico({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const DAYS = [["Today", 8], ["Wed", 9], ["Thu", 10], ["Fri", 11], ["Sat", 12], ["Sun", 13], ["Mon", 14], ["Tue", 15], ["Wed", 16], ["Thu", 17], ["Fri", 18], ["Sat", 19], ["Sun", 20], ["Mon", 21]] as const;
/** Day column → dots: [tone, reveal variable, slot id]. Wed 9 is the dates decision. */
const DOTS: Record<number, [string, string, string?][]> = {
  1: [["att", "--d1", "d1"]],
  2: [["att", "--dots"]],
  3: [["att", "--dots"], ["att", "--dots"]],
  4: [["att", "--d2", "d2"]],
  6: [["prog", "--d3", "d3"]],
  8: [["att", "--dots"]],
  10: [["prog", "--dots"]],
};

export const Desk = memo(function Desk() {
  return (
    <div className={s.desk}>
      <div className={s.dkBar} style={v({ "--dx": -10, "--dy": 0 })}>
        <span className={s.dkCrumb}>Halden Light Co. <i>/</i> <b>Command</b></span>
        <span className={s.dkDemo}>Demo data</span>
        <span className={s.dkBell}><Ico d="M4.5 11V7.5a3.5 3.5 0 0 1 7 0V11l1 1h-9zM7 13.5h2" /><i /></span>
        <span className={s.dkAv}>MH</span>
      </div>
      <div className={s.dkBody}>
        <nav className={s.dkRail} aria-hidden="true">
          <span className={s.dkLogo}>
            <svg viewBox="0 0 16 16"><path d="M3 13 8 3l5 10M5.5 9h5" /></svg>
          </span>
          <span className={s.dkNav} data-on=""><Ico d={ICONS.home} /></span>
          <span className={s.dkNav}><Ico d={ICONS.camp} /></span>
          <span className={s.dkNav}><Ico d={ICONS.appr} /><b className={s.dkBadge}><Swap k="--sy" a="3" b="2" /></b></span>
          <span className={s.dkNav}><Ico d={ICONS.msg} /></span>
          <span className={s.dkNav}><Ico d={ICONS.box} /></span>
        </nav>
        <div className={s.dkMain}>
          <div className={s.blk} style={v({ "--dx": 14, "--dy": -8, "--rv": "var(--hd)" })}>
            <p className={s.dkGreet}>Good afternoon, Morgan · Tuesday, December 8</p>
            <p className={s.stmt}>
              <span className={s.stmtRaw}>Your growth system is active.</span>
              <span className={s.stmtFine}>Your growth system <em>is active.</em></span>
            </p>
            <ul className={s.dkSignals}>
              <li><i data-t="prog" /> <b>6</b> workstreams moving</li>
              <li><i data-t="att" /> <b><Swap k="--sy" a="3" b="2" /></b> decisions waiting on you</li>
              <li><i data-t="live" /> <b>8</b> campaigns live</li>
            </ul>
          </div>

          <section className={`${s.panel} ${s.dkTl}`} style={v({ "--dx": -12, "--dy": 10 })}>
            <header className={s.pHead}>
              <b>Next 14 days</b> <span>8 milestones</span>
              <span className={s.legend}><i data-t="att" />Needs you <i data-t="prog" />Studio</span>
            </header>
            <div className={s.days}>
              {DAYS.map(([d, n], k) => (
                <div key={k} className={s.day} data-today={k === 0 || undefined}>
                  <span className={s.dots}>
                    {(DOTS[k] ?? []).map(([t, rv, slot], j) => (
                      <i key={j} className={s.dot} data-t={t} data-slot={slot} data-sync={slot === "d1" || undefined} style={v({ "--rv": `var(${rv})` })} />
                    ))}
                  </span>
                  <span className={s.dayL}>{d}<br />{n}</span>
                </div>
              ))}
            </div>
          </section>

          <div className={s.dkCols}>
            <section className={`${s.panel} ${s.dkAtt}`} style={v({ "--dx": 10, "--dy": 14 })}>
              <header className={s.pHead}>
                <b>Needs your attention</b> <span className={s.count}><Swap k="--sy" a="3" b="2" /></span>
              </header>
              <div className={s.aRow} data-slot="a1" style={v({ "--rv": "var(--a1)" })}>
                <div className={s.aSwapA}>
                  <p className={s.aT}><i data-t="att" />Confirm Winter Light promotion dates</p>
                  <p className={s.aWhy}>Emails, audiences and warehouse staffing hang off these dates.</p>
                  <p className={s.aMeta}><span data-t="att">Due tomorrow</span> · Avery Chen</p>
                </div>
                <div className={s.aSwapB}>
                  <p className={s.aT}><i data-t="live" />Promotion dates approved</p>
                  <p className={s.aWhy}>Dana Ruiz, from her phone · just now</p>
                  <p className={s.aMeta}><span data-t="live">Early-access emails can be booked</span></p>
                </div>
                <span className={`${s.aBtn} ${s.aBtnSync}`}>Review</span>
              </div>
              <div className={s.aRow} data-slot="a2" style={v({ "--rv": "var(--a2)" })}>
                <p className={s.aT}><i data-t="att" />Approve Winter Light creative set</p>
                <p className={s.aWhy}>Creative needs about ten days for platform review.</p>
                <p className={s.aMeta}><span data-t="att">Due in 2 days</span> · Noor Haddad</p>
                <span className={s.aBtn}>Review</span>
              </div>
              <div className={s.aRow} data-slot="a3" style={v({ "--rv": "var(--a3)" })}>
                <p className={s.aT}><i data-t="att" />Raise non-brand search budget</p>
                <p className={s.aWhy}>$9,000 → $13,000 a month, from next week.</p>
                <p className={s.aMeta}><span data-t="att">Due in 3 days</span> · Theo Marsh</p>
                <span className={s.aBtn}>Review</span>
              </div>
            </section>

            <section className={`${s.panel} ${s.dkWork}`} style={v({ "--dx": -8, "--dy": 18 })}>
              <header className={s.pHead}><b>Active work</b> <span>6 workstreams</span></header>
              <div className={s.wRow} data-slot="w1" style={v({ "--rv": "var(--w1)" })}>
                <p className={s.wT}>Website redesign <span data-t="prog">In progress</span></p>
                <span className={s.seg}><i style={v({ "--f": 14 / 18 })} /></span>
                <p className={s.wN}>14 of 18 templates</p>
              </div>
              <div className={s.wRow} data-slot="w2" style={v({ "--rv": "var(--w2)" })}>
                <p className={s.wT}>Winter Light launch <span data-t="blk">Blocked</span></p>
                <p className={s.wN}><Swap k="--sy" a="Waiting on dates and creative" b="Dates confirmed · creative next" /></p>
              </div>
              <div className={s.wRow} data-slot="w3" style={v({ "--rv": "var(--w3)" })}>
                <p className={s.wT}>Brand film <span data-t="att">Needs approval</span></p>
                <p className={s.wN}>Rough cut v2 · picture lock Mon 14</p>
              </div>
            </section>
          </div>
        </div>
      </div>
      <div className={s.toast} data-slot="toast">
        <i data-t="live" />
        <span><b>Dana Ruiz approved</b> promotion dates</span>
        <span className={s.toastT}>just now</span>
      </div>
    </div>
  );
});

export const Phone = memo(function Phone() {
  return (
    <div className={s.phone}>
      <div className={s.phScreen}>
        <i className={s.sheen} />
        <div className={s.phStatus}><span>2:47</span><i className={s.phIsland} /><span className={s.phSig}><i /><i /><i /></span></div>
        <div className={s.blk} style={v({ "--dx": 8, "--dy": -6, "--rv": "var(--hd)" })}>
          <p className={s.phOrg}><span className={s.phMono}>HL</span>Halden Light Co.</p>
          <p className={s.phTitle}>Approvals</p>
          <p className={s.phSub}><i data-t="att" /><Swap k="--ok" a="3 waiting on you" b="2 waiting on you" /></p>
        </div>
        <div className={s.phList}>
          <div className={`${s.panel} ${s.phCard} ${s.phCard1}`} data-slot="p1" style={v({ "--rv": "var(--p1)", "--dx": -6, "--dy": 8 })}>
            <p className={s.phK} data-t="att">Campaign · due tomorrow</p>
            <p className={s.phT}>Confirm Winter Light promotion dates</p>
            <p className={s.phFig}><span>Early access</span><b>Thu, Jan 28</b></p>
            <div className={s.phBtns}>
              <span className={s.phOk} data-slot="approve">
                <Swap k="--ok" a="Approve" b="Approved" />
                <i className={s.ripple} />
                <i className={s.finger} />
              </span>
              <span className={s.phAsk}>Discuss</span>
            </div>
          </div>
          <div className={`${s.panel} ${s.phCard} ${s.phShift}`} data-slot="p2" style={v({ "--rv": "var(--p2)", "--dx": 8, "--dy": 10 })}>
            <p className={s.phK} data-t="att">Creative · due in 2 days</p>
            <p className={s.phT}>Approve Winter Light creative set</p>
          </div>
          <div className={`${s.panel} ${s.phCard} ${s.phShift}`} data-slot="p3" style={v({ "--rv": "var(--p3)", "--dx": -4, "--dy": 14 })}>
            <p className={s.phK} data-t="att">Budget · due in 3 days</p>
            <p className={s.phT}>Raise non-brand search budget</p>
          </div>
          <p className={`${s.phDone} ${s.phShift}`}><i />Approved · now on Morgan’s desk</p>
        </div>
        <nav className={s.phTabs} aria-hidden="true">
          <span><Ico d={ICONS.home} /></span>
          <span data-on=""><Ico d={ICONS.appr} /></span>
          <span><Ico d={ICONS.msg} /></span>
          <span><Ico d={ICONS.box} /></span>
        </nav>
      </div>
    </div>
  );
});
