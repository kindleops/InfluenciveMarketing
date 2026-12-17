import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./brand.module.css";

/*
 * Brand & social for a fintech: the company's identity laid out as a
 * system (the mark, the colors with their names, the type, the card), and
 * the week's social posts set in it. A color is chosen for Tuesday's post
 * and the post takes it on before it is scheduled. Ledgerwick is fictional.
 */

const COLORS = [
  { name: "Ink", hex: "#16181D", on: "#fff" },
  { name: "Vermilion", hex: "#C2461F", on: "#fff", pick: true },
  { name: "Bone", hex: "#EFE9DE", on: "#16181d" },
  { name: "Graphite", hex: "#5C6069", on: "#fff" },
];
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export function Brand() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.board}>
        <div className={s.mark}>
          <span className={s.glyph} aria-hidden="true" />
          Ledgerwick
        </div>
        <div className={s.colors}>
          {COLORS.map((c) => (
            <span key={c.name} className={s.swatch} style={{ background: c.hex, color: c.on }} data-pick={c.pick ? "" : undefined} {...(c.pick ? cue(900) : {})}>
              <b>{c.name}</b>
              <small>{c.hex}</small>
            </span>
          ))}
        </div>
        <div className={s.type}>
          <span className={s.aa}>Aa</span>
          <span>
            <b>One sans, two weights</b>
            <small>Numbers set in tabular figures, so amounts line up.</small>
          </span>
        </div>
        <div className={s.cardWrap} aria-hidden="true">
          <span className={s.card}>
            <span className={s.cardName}>Ledgerwick</span>
            <span className={s.chip} />
          </span>
        </div>
      </section>

      <section className={s.social}>
        <div className={s.week}>
          {WEEK.map((d) => (
            <span key={d} data-on={d === "Tue" ? "" : undefined}>
              {d}
            </span>
          ))}
        </div>
        <div className={s.post}>
          <p className={s.postHead}>
            <span className={s.avatar} aria-hidden="true" />
            <span>
              <b>Ledgerwick</b>
              <small>Business banking · 2,417 followers</small>
            </span>
          </p>
          <p className={s.postText}>Wires, ACH, cash deposits, card abroad. Every fee we charge is on one page, and most of them are $0.</p>
          <div className={s.graphic}>
            <span className={`${s.bg} ${m.fade}`} style={at(1050, 360)} aria-hidden="true" />
            <span className={s.headline}>Every fee, on one page.</span>
            <span className={s.fees}>
              <span>Monthly fee $0</span>
              <span>ACH $0</span>
              <span>Wires $8</span>
            </span>
          </div>
        </div>
        <span className={`${u.btn} ${s.schedule}`} {...cue(2100)}>
          <span className={m.press} style={at(2100)}>
            <span className={u.stack}>
              <span className={m.out} style={at(2250, 160)}>
                Schedule for Tuesday
              </span>
              <span className={m.swap} style={at(2300)}>
                Scheduled · Tue, Apr 20, 9:00 am
              </span>
            </span>
          </span>
        </span>
      </section>
    </div>
  );
}
