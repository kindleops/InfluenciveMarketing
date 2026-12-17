import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Status } from "./ui";
import w from "./win.module.css";
import s from "./brand.module.css";

/*
 * A brand system in its design file: the wordmark, the palette and the
 * type, and the places the identity has to land (site header, app icon,
 * card, social profile). The old identity gives way to the new one, then
 * each touchpoint takes it on in turn.
 */

interface Identity {
  name: string;
  /** Main color and the ink on it. */
  color: string;
  ink?: string;
  /** Set the wordmark in the serif face. */
  serif?: boolean;
  palette: string[];
  type: string;
}

export function Brand({
  app,
  before,
  after,
  line,
  at: when,
  touch,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  before: Identity;
  after: Identity;
  /** The line the new identity speaks first. */
  line: string;
  at: number;
  /** Four touchpoints, in rollout order. */
  touch: [string, string, string, string];
}) {
  const vars = (x: Identity) => ({ "--bc": x.color, "--bi": x.ink ?? "#fff", "--bf": x.serif ? "var(--font-serif)" : "var(--font-sans)" }) as CSSProperties;
  const layer = (x: Identity, cls: string, style: CSSProperties, kind: number) => (
    <span className={`${s.mock} ${cls}`} style={{ ...vars(x), ...style }} data-k={kind}>
      {kind === 1 ? <b className={s.icon}>{x.name[0]}</b> : <b className={s.word}>{x.name}</b>}
      {kind === 0 && <i className={s.navs} />}
    </span>
  );
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={
        <span className={s.state}>
          <Status tone="warn" className={m.out} style={at(when + 2600, 200)}>
            In review
          </Status>
          <Status tone="good" className={m.pop} style={at(when + 2700, 300)}>
            Approved
          </Status>
        </span>
      } />
      <div className={s.body}>
        <div className={`${w.card} ${s.system}`}>
          <p className={s.head}>Wordmark</p>
          <div className={s.mark}>
            <span className={`${s.markIn} ${m.out}`} style={{ ...vars(before), ...at(when, 260) }}>
              {before.name}
            </span>
            <span className={`${s.markIn} ${m.swap}`} style={{ ...vars(after), ...at(when + 120, 480) }} {...cue(when)}>
              {after.name}
            </span>
          </div>
          <p className={`${s.line} ${m.rise}`} style={at(when + 500, 400)}>
            {line}
          </p>
          <p className={s.head}>Color</p>
          <div className={s.swatches}>
            {after.palette.map((c, i) => (
              <span key={c} className={s.swatch}>
                <i style={{ background: before.palette[i] ?? before.color }} />
                <i className={m.fade} style={{ background: c, ...at(when + 300 + i * 90, 320) }} />
              </span>
            ))}
          </div>
          <p className={s.head}>Type</p>
          <p className={s.type}>
            <span className={m.out} style={at(when + 200, 200)}>
              {before.type}
            </span>
            <span className={m.swap} style={at(when + 320, 360)}>
              {after.type}
            </span>
          </p>
        </div>
        <div className={s.touch}>
          {touch.map((t, i) => (
            <div key={t} className={`${w.card} ${s.point}`}>
              <p className={s.pLabel}>{t}</p>
              <div className={s.stack}>
                {layer(before, m.out, at(when + 900 + i * 380, 220), i)}
                {layer(after, m.swap, at(when + 1000 + i * 380, 420), i)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
