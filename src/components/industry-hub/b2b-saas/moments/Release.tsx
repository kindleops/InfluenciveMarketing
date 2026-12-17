import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./release.module.css";

/*
 * Web apps & backend for software: the product itself. A store manager's
 * tablet runs an inspection in a walk-in with no signal; the checks save
 * on the device and sync when it is back. Beside it, the release that made
 * offline mode is rolled out behind a flag, ten stores first, then fifty,
 * with errors watched before anyone widens it. Trellicor and its stores are
 * fictional.
 */

const CHECKS = [
  { what: "Door gasket sealed, no frost", done: true },
  { what: "Evaporator fans running", done: true },
  { what: "Temperature", value: "36°F", done: true },
  { what: "Floor drain clear", done: false },
];

export function Release() {
  return (
    <div className={s.desk}>
      <div className={s.tablet}>
        <div className={s.screen}>
          <p className={s.tabTop}>
            <b>Walk-in cooler 2</b>
            <span className={s.offline}>
              <span className={k.stack}>
                <span className={m.out} style={at(2600, 160)}>Offline · 3 saved on this tablet</span>
                <span className={m.swap} style={at(2660)}>Back online · synced</span>
              </span>
            </span>
          </p>
          <p className={s.where}>Store 14 · Dayton · Weekly check</p>
          <ul className={s.checks} role="list">
            {CHECKS.map((c, i) => (
              <li key={c.what} className={m.rise} style={at(150 + i * 120)}>
                <span className={s.box} data-done={c.done ? "" : undefined} aria-hidden="true">
                  {!c.done && <span className={`${s.boxFill} ${m.pop}`} style={at(1050, 240)} />}
                </span>
                <span>{c.what}</span>
                {c.value && <span className={s.value}>{c.value}</span>}
              </li>
            ))}
          </ul>
          <span className={`${s.photo} ${m.rise}`} style={at(700)} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className={`${k.btn} ${s.done}`} {...cue(900)}>
            <span className={m.press} style={at(900)}>
              Mark drain clear
            </span>
          </span>
        </div>
      </div>

      <div className={`${s.rollout} ${m.rise}`} style={at(400)}>
        <p className={s.rHead}>
          <b>offline-inspections</b>
          <span className={s.ver}>v4.12</span>
        </p>
        <div className={s.stages}>
          <span className={s.stage} data-on="">
            10 stores
          </span>
          <span className={s.stage}>
            <i className={m.fade} style={at(2150, 260)} aria-hidden="true" />
            <span className={k.stack}>
              <span className={m.out} style={at(2150, 200)}>50 stores</span>
              <span className={`${s.lit} ${m.swap}`} style={at(2180)}>50 stores</span>
            </span>
          </span>
          <span className={s.stage}>All stores</span>
        </div>
        <dl className={s.health}>
          <div>
            <dt>Sync errors, 7 days</dt>
            <dd>0</dd>
          </div>
          <div>
            <dt>Checks saved offline</dt>
            <dd>1,204</dd>
          </div>
        </dl>
        <span className={`${k.btn} ${s.widen}`} {...cue(1900)}>
          <span className={m.press} style={at(1900)}>
            <span className={m.out} style={at(2050, 140)}>Widen to 50 stores</span>
            <span className={m.swap} style={at(2120)}>On for 50 stores</span>
          </span>
        </span>
        <p className={s.log}>POST /v1/inspections/sync · queue drained in 1.8 s</p>
      </div>
    </div>
  );
}
