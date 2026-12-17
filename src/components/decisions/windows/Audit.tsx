import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { AppBar, Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./audit.module.css";

/*
 * A site audit as a crawler's report reads it: URL patterns (or pages) with
 * the problem found on each, and the fix landing on them one by one while
 * the health score climbs. Used wherever the work starts by reading a site
 * the way a search engine does.
 */

export interface AuditRow {
  path: string;
  /** What kind of page this is, e.g. "Collection". */
  kind?: string;
  issue: string;
  fix: string;
  /** When the fix lands, in ms; rows without one stay open. */
  at?: number;
  tone?: Tone;
  /** The words on the open status. */
  open?: string;
  /** The state once handled (default: the audit's `done`). */
  done?: string;
}

export function Audit({
  scene,
  app,
  title,
  meta,
  score,
  rows,
  side,
  plain,
  done = "Fixed",
}: {
  scene: string;
  app: { name: string; mark: ReactNode; nav?: string[] };
  title: string;
  meta: string;
  score: { from: number; to: number; label: string; max?: number };
  rows: AuditRow[];
  side: { title: string; items: { k: string; v: ReactNode }[] };
  /** Rows name things rather than URLs: set in the interface face. */
  plain?: boolean;
  /** What a handled row is called: "Fixed" unless the work is mapping, deciding or answering. */
  done?: string;
}) {
  const fixed = rows.filter((r) => r.at).length;
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{meta}</span>} />
      <div className={s.body}>
        <div className={`${w.card} ${s.main}`}>
          <div className={w.cardHead}>
            {title}
            <small>
              {fixed} of {rows.length} {done.toLowerCase()}
            </small>
          </div>
          <ul className={s.rows} role="list">
            {rows.map((r, i) => (
              <li key={r.path} className={`${s.row} ${m.rise}`} style={at(80 + i * 50, 360)}>
                <span className={s.path}>
                  {plain ? <b className={s.name}>{r.path}</b> : <code>{r.path}</code>}
                  {r.kind && <span className={s.kind}>{r.kind}</span>}
                </span>
                <span className={s.what}>
                  {r.at ? (
                    <>
                      <span className={`${s.issue} ${m.out}`} style={at(r.at, 200)}>
                        {r.issue}
                      </span>
                      <span className={`${s.fix} ${m.swap}`} style={at(r.at + 120)}>
                        {r.fix}
                      </span>
                    </>
                  ) : (
                    <span className={s.issueOpen}>{r.issue}</span>
                  )}
                </span>
                <span className={s.state} {...(r.at ? cue(r.at - 60) : {})}>
                  {r.at ? (
                    <>
                      <Status tone={r.tone ?? "bad"} className={m.out} style={at(r.at, 200)}>
                        {r.open ?? "Problem"}
                      </Status>
                      <Status tone="good" className={`${s.done} ${m.pop}`} style={at(r.at + 80, 300)}>
                        <Icon name="check" size={11} stroke={2.2} />
                        {r.done ?? done}
                      </Status>
                    </>
                  ) : (
                    <Status tone={r.tone ?? "warn"}>{r.open ?? "Next"}</Status>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.side}>
          <div className={`${w.card} ${s.score}`}>
            <p className={s.scoreLabel}>{score.label}</p>
            <p className={s.scoreValue}>
              <Tally scene={scene} value={score.to} from={score.from} at={Math.min(...rows.filter((r) => r.at).map((r) => r.at!))} length={Math.max(900, (rows.filter((r) => r.at).length - 1) * 420)} />
            </p>
            <span className={s.scoreTrack} aria-hidden="true">
              <span className={m.grow} style={{ ...at(rows.find((r) => r.at)?.at ?? 400, 1400), width: `${(score.to / (score.max ?? 100)) * 100}%` }} />
            </span>
          </div>
          <div className={`${w.card} ${s.facts}`}>
            <p className={s.factsTitle}>{side.title}</p>
            <dl>
              {side.items.map((it) => (
                <div key={it.k}>
                  <dt>{it.k}</dt>
                  <dd>{it.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
