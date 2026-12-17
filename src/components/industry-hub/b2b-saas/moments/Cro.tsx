import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./cro.module.css";

/*
 * Conversion for software: a demo form test read on the number that pays,
 * not the one that flatters. Three fields beat seven on form fills by a
 * mile; switched to qualified demos per 1,000 visits, the lead nearly
 * disappears, so the test keeps running, with the show rate watched as a
 * guardrail. A fictional company's working data.
 */

const ROWS = [
  { name: "A · Seven fields", fills: 28, qualified: 8.4, fields: ["First name", "Last name", "Work email", "Company", "Job title", "Number of stores", "Phone"] },
  { name: "B · Three fields, the rest enriched", fills: 41, qualified: 9.1, fields: ["Work email", "Name", "Number of stores"] },
];

export function Cro() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Test · Demo form length</span>
        <span className={k.soft}>Day 12 · 18,400 visits</span>
      </div>
      <div className={s.body}>
        <div className={s.metric} role="group" aria-label="Read the test on">
          <span className={s.option}>
            <i className={m.out} style={at(1500, 200)} aria-hidden="true" />
            Form fills
          </span>
          <span className={s.option} {...cue(1350)}>
            <i className={m.fade} style={at(1520, 220)} aria-hidden="true" />
            <span className={m.press} style={at(1350)}>
              Qualified demos
            </span>
          </span>
          <span className={s.per}>per 1,000 visits</span>
        </div>

        <div className={s.rows}>
          {ROWS.map((r, i) => (
            <div key={r.name} className={`${s.row} ${m.rise}`} style={at(150 + i * 120)}>
              <span className={s.name}>{r.name}</span>
              <span className={s.plot}>
                <span
                  className={s.bar}
                  style={{ ...at(250 + i * 120, 600), "--w1": r.fills / 45, "--w2": r.qualified / 10, "--sw": "1600ms" } as CSSProperties}
                  data-b={i === 1 ? "" : undefined}
                />
              </span>
              <span className={`${s.value} ${k.stack}`}>
                <span className={m.out} style={at(1560, 160)}>{r.fills}</span>
                <span className={m.swap} style={at(1640)}>{r.qualified.toFixed(1)}</span>
              </span>
              <span className={s.fields}>
                {r.fields.map((f) => (
                  <span key={f}>{f}</span>
                ))}
                {i === 1 && <span className={s.auto}>Company, industry and region filled from the email</span>}
              </span>
            </div>
          ))}
        </div>

        <div className={s.read}>
          <p className={s.guard}>
            <span className={k.label}>Guardrail</span>
            <span>Demo show rate · A 71 of 100 · B 69 of 100</span>
          </p>
          <p className={s.verdict}>
            <span className={k.stack}>
              <span className={m.out} style={at(1560, 160)}>B leads on form fills</span>
              <span className={m.swap} style={at(1700)}>Too close on qualified demos: keep running to day 21</span>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
