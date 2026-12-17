import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./portal.module.css";

/*
 * Web apps & backend for a firm: the client portal, and the service that
 * files what arrives. A client drops the missing 1099s on the request; the
 * file is checked, named, and put in the year's workpapers in the practice
 * system, and the request closes itself. Wexcombe is fictional; the
 * client is shown by trade and town.
 */

const REQS = [
  { what: "Sign engagement letter", done: "Signed Jan 12" },
  { what: "Year-end trial balance", done: "Uploaded Feb 3" },
  { what: "1099s issued to contractors", done: null },
];

export function Portal() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={s.word}>Wexcombe</span>
        <span className={k.soft}>Client portal · Tool and die shop, Blaine</span>
        <span className={`${k.chip} ${k.push}`}>2026 return</span>
      </div>
      <div className={s.body}>
        <div className={s.reqs}>
          <p className={k.label}>What we need from you</p>
          {REQS.map((r) => (
            <div key={r.what} className={s.req} data-open={r.done ? undefined : ""}>
              <span className={s.what}>{r.what}</span>
              {r.done ? (
                <span className={s.done}>{r.done}</span>
              ) : (
                <span className={k.stack}>
                  <span className={`${s.drop} ${m.out}`} style={at(1500, 200)} {...cue(1200)}>
                    <span className={m.press} style={at(1200)}>
                      Drop files or browse
                    </span>
                  </span>
                  <span className={`${s.file} ${m.swap}`} style={at(1560)}>
                    1099-NEC_2026.pdf · 3 forms
                    <span className={s.bar}>
                      <span className={m.grow} style={at(1600, 700)} />
                    </span>
                  </span>
                </span>
              )}
            </div>
          ))}
          <p className={`${s.closed} ${m.rise}`} style={at(2500)}>
            All requests complete. Your return is now with the team.
          </p>
        </div>
        <div className={`${s.log} ${m.rise}`} style={at(400)}>
          <p className={s.logHead}>files service</p>
          <p>09:41 request.opened 1099s</p>
          <p className={m.fade} style={at(1700)}>
            10:02 upload.received 3 pages
          </p>
          <p className={m.fade} style={at(1950)}>
            10:02 check: 3 forms, 2026, payer matches
          </p>
          <p className={m.fade} style={at(2150)}>
            10:02 filed: 2026 / Workpapers / 1099
          </p>
          <p className={m.fade} style={at(2350)}>
            10:02 request.closed · team notified
          </p>
        </div>
      </div>
    </div>
  );
}
