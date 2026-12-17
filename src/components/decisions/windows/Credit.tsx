import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar } from "./ui";
import w from "./win.module.css";
import s from "./credit.module.css";

/*
 * An attribution view: revenue credited to each channel under one model,
 * then the model switched and the credit redrawn, beside the real
 * conversion paths the credit comes from.
 */

export function Credit({
  app,
  title,
  models,
  rows,
  paths,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  title: string;
  /** The model shown first, the one switched to, and when. */
  models: { from: string; to: string; at: number };
  /** Credit per channel under each model, in the same unit (shown as given in `label`). */
  rows: { channel: string; a: number; b: number; aLabel: string; bLabel: string }[];
  paths: { steps: string[]; outcome: string }[];
}) {
  const max = Math.max(...rows.flatMap((r) => [r.a, r.b]));
  const t = models.at;
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} />
      <div className={s.body}>
        <div className={`${w.card} ${s.main}`}>
          <div className={s.top}>
            <p className={s.title}>{title}</p>
            <span className={s.seg} aria-hidden="true">
              <span className={`${s.opt} ${m.mark}`} style={at(t, 260, { "--mark-from": "#fff", "--mark-ink-from": "#17191d" })}>
                {models.from}
              </span>
              <span className={`${s.opt} ${m.mark}`} style={at(t, 260, { "--mark-from": "transparent", "--mark-ink-from": "#5a5f69" })} {...cue(t - 60)}>
                {models.to}
              </span>
            </span>
          </div>
          <ul className={s.rows}>
            {rows.map((r, i) => (
              <li key={r.channel} className={s.row}>
                <span className={s.ch}>{r.channel}</span>
                <span className={s.track}>
                  <span className={`${s.bar} ${m.grow}`} data-k="a" style={{ ...at(200 + i * 80, 700), width: `${(r.a / max) * 100}%` }} />
                  <span className={`${s.bar} ${m.grow}`} data-k="b" style={{ ...at(t + 200 + i * 80, 700), width: `${(r.b / max) * 100}%` }} />
                </span>
                <span className={s.val}>
                  <span className={m.out} style={at(t + 100 + i * 80, 200)}>
                    {r.aLabel}
                  </span>
                  <span className={m.swap} style={at(t + 220 + i * 80, 320)}>
                    {r.bLabel}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className={s.keys}>
            <span data-k="a">{models.from}</span>
            <span data-k="b">{models.to}</span>
          </p>
        </div>
        <div className={`${w.card} ${s.paths}`}>
          <p className={s.pHead}>Conversion paths</p>
          <ol>
            {paths.map((p, i) => (
              <li key={i} className={m.rise} style={at(300 + i * 140, 360)}>
                <span className={s.steps}>
                  {p.steps.map((x, j) => (
                    <span key={j} className={s.step}>
                      {x}
                    </span>
                  ))}
                </span>
                <span className={s.outcome}>{p.outcome}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
