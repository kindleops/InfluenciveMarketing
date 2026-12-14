import { memo, type CSSProperties, type ReactNode } from "react";
import s from "./transform.module.css";

/*
 * The "before": four artefacts where the Halden launch actually lives today.
 * Deliberately dated interfaces (light, crowded, default type), each holding
 * a fact the portal will own: an approval, a date, an owner, a deliverable.
 * Static trees; highlight and extraction are driven by CSS variables set on
 * the stage (--h-<id>, --x-<id>), so these never re-render while playing.
 */

export type Kind = "approval" | "date" | "owner" | "deliverable";

function Fact({ id, kind, children }: { id: string; kind: Kind; children: ReactNode }) {
  return (
    <mark className={s.fact} data-f={id} style={{ "--h": `var(--h-${id}, 0)`, "--x": `var(--x-${id}, 0)` } as CSSProperties}>
      <span className={s.factTag}>{kind}</span>
      {children}
    </mark>
  );
}

export const Email = memo(function Email() {
  return (
    <div className={s.email}>
      <div className={s.emBar}>
        <span>Inbox (214)</span>
        <span className={s.emBtns}><i>Reply all</i><i>Forward</i><i>Flag</i></span>
      </div>
      <p className={s.emSubj}>RE: RE: Fwd: Winter Light dates??</p>
      <p className={s.emMeta}><span className={s.emCount}><b className={s.emOld}>13</b><b className={s.emNew}>14</b></span> messages · 5 people</p>
      <div className={s.emMsg} data-dsk="">
        <p className={s.emFrom}>Dana Ruiz <span>Mon 4:12 PM</span></p>
        <p>Early access on a Friday is tough for our support team.</p>
      </div>
      <div className={s.emMsg}>
        <p className={s.emFrom}>Avery Chen <span>Tue 9:40 AM</span></p>
        <p>
          Moved early access to Thursday. Can you <Fact id="c1" kind="approval">confirm the dates</Fact> <Fact id="c2" kind="date">by tomorrow</Fact>? Emails, audiences and the warehouse all hang off them.
        </p>
      </div>
      <div className={`${s.emMsg} ${s.emArrive}`}>
        <p className={s.emFrom}>Morgan Hale <span>just now</span></p>
        <p>+1. Who is actually approving this?</p>
      </div>
    </div>
  );
});

const ROWS: [string, string, ReactNode, string][] = [
  ["Website redesign", "Jules", <Fact key="c4" id="c4" kind="deliverable">14/18 templates</Fact>, "hp review Sat?"],
  ["Winter Light", "Avery", <Fact key="c5" id="c5" kind="owner">BLOCKED</Fact>, "see email"],
  ["Brand film", "Noor", <Fact key="c6" id="c6" kind="deliverable">rough cut v2</Fact>, "needs sign off"],
  ["Lifecycle email", "Iris", "3/5 flows", ""],
  ["Paid acq.", "Theo", "live", "budget??"],
];

export const Sheet = memo(function Sheet() {
  return (
    <div className={s.sheet}>
      <div className={s.shBar}>
        <span className={s.shFile}>Q4 tracker (FINAL v3).xlsx</span>
        <span className={s.shEdit}>Last edited by someone</span>
      </div>
      <div className={s.shFx}><span>fx</span><span>=IF(C3=&quot;BLOCKED&quot;,&quot;chase&quot;,&quot;&quot;)</span></div>
      <table className={s.shGrid}>
        <thead>
          <tr><th /><th>A</th><th>B</th><th>C</th><th data-dsk="">D</th></tr>
        </thead>
        <tbody>
          <tr className={s.shHead}><td>1</td><td>Workstream</td><td>Owner</td><td>Status</td><td data-dsk="">Next</td></tr>
          {ROWS.map((r, k) => (
            <tr key={r[0]}>
              <td>{k + 2}</td>
              <td>{r[0]}</td>
              <td>{r[1]}</td>
              <td className={k === 1 ? s.shCur : undefined}>{r[2]}</td>
              <td data-dsk="">{r[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

export const Chat = memo(function Chat() {
  return (
    <div className={s.chat}>
      <div className={s.chBar}># halden-launch <span>12 members</span></div>
      <div className={s.chMsg}>
        <i className={s.chAv}>CA</i>
        <div>
          <p className={s.chWho}>Chris Adler <span>10:42</span></p>
          <p>can someone <Fact id="c3" kind="approval">approve the ads?</Fact></p>
          <p>which one is current, v2 or v3??</p>
        </div>
      </div>
      <p className={s.chStale}>Unanswered · 2 days</p>
      <div className={`${s.chMsg} ${s.chArrive}`}>
        <i className={s.chAv}>CA</i>
        <div>
          <p className={s.chWho}>Chris Adler <span>just now</span></p>
          <p>anyone?</p>
        </div>
      </div>
      <p className={s.chTyping}><i /><i /><i /></p>
    </div>
  );
});

export const Note = memo(function Note() {
  return (
    <div className={s.note}>
      <p className={s.ntFile}>Weekly status, notes.docx</p>
      <p className={s.ntH}>Weekly status</p>
      <p className={s.ntMeta}>7 people · 60 min</p>
      <ul className={s.ntList}>
        <li>Theo: <Fact id="c7" kind="approval">non-brand search $9k → $13k?</Fact> decide next wk</li>
        <li><Fact id="c8" kind="date">Homepage review, end of week</Fact></li>
        <li data-dsk="">Alpine restock photos, who is sending?</li>
        <li>Brand film: <Fact id="c9" kind="date">picture lock Mon 14</Fact></li>
      </ul>
    </div>
  );
});
