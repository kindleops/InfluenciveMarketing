import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms for a dental practice: the front desk's schedule board
 * for Saturday, built on the practice management system. A consult booked
 * by text arrives in the requests tray and is placed in the doctor's
 * chair; the backend writes it back, holds the scan room and sets the
 * reminders. Marenhill Dental is fictional; first names and initials only.
 */

const TIMES = ["8:00", "9:00", "10:00", "10:30", "11:30"];
const OPS: { op: string; who: string; slots: (string | null)[] }[] = [
  { op: "Hygiene 1 · Kim", who: "kim", slots: ["Cleaning · Bo C.", "Cleaning · Ana B.", "Cleaning · Joe R.", null, "Cleaning · Mia F."] },
  { op: "Hygiene 2 · Rosa", who: "rosa", slots: ["New patient · Sam L.", null, "Cleaning · Dee H.", "Cleaning · Ty N.", null] },
  { op: "Doctor · Dr. Moravec", who: "doc", slots: ["Crown seat · Nina P.", "Implant consult · Lou G.", "Aligner start · Kai W.", "drop", "Emergency hold"] },
];

/** An appointment as the schedule sets it: the visit, then the patient on a line of their own. */
function Appt({ v }: { v: string }) {
  const [kind, who] = v.split(" · ");
  return (
    <>
      <span>{kind}</span>
      {who ? <span className={s.pt}>{who}</span> : null}
    </>
  );
}

export function Apps() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="cal" size={15} /> Schedule
        </span>
        <span className={s.day}>Saturday, May 2</span>
      </header>
      <div className={s.body}>
        <div className={s.board}>
          <span />
          {OPS.map((o) => (
            <span key={o.op} className={s.op}>
              {o.op}
            </span>
          ))}
          {TIMES.map((t, r) => (
            <div key={t} className={s.row}>
              <span className={s.time}>{t}</span>
              {OPS.map((o) => {
                const v = o.slots[r];
                if (v === "drop")
                  return (
                    <span key={o.op} className={s.slotWrap}>
                      <span className={`${s.appt} ${s.new} ${m.drop}`} style={at(1500, 420)} {...cue(1500, 300)}>
                        <Appt v="Implant consult · Carla M." />
                      </span>
                    </span>
                  );
                return (
                  <span key={o.op} className={s.slotWrap}>
                    {v ? (
                      <span className={s.appt} data-who={o.who}>
                        <Appt v={v} />
                      </span>
                    ) : (
                      <span className={s.empty}>Open</span>
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div className={s.side}>
          <p className={s.sh}>Requests</p>
          <span className={`${s.req} ${m.out}`} style={at(1450, 200)} {...cue(900, 500)}>
            <b>Implant consult · Carla M.</b>
            <small>Booked by text · wants Sat 10:30</small>
          </span>
          <ol className={s.log}>
            {["Written to the practice system", "Scan room held 10:30 to 11:00", "Reminders set for Fri and Sat"].map((x, i) => (
              <li key={x} className={m.rise} style={at(1900 + i * 260)}>
                <Done /> {x}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
