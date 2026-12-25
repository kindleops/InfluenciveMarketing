import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { Icon, Status } from "./ui";
import s from "./serp.module.css";

/*
 * A search results page for the query the page's business wants, with the
 * rank tracker's card laid over it. The tracked page climbs from where it
 * was into its new place (the results between give way), and where there is
 * an AI answer, it cites the page. Optional paid results sit on top; with
 * `adsOut` they leave mid-scene, as they do when a campaign is paused.
 * Where nothing climbs, the pointer visits the results that matter (`lit`).
 */

export interface SerpResult {
  site: string;
  crumb: string;
  title: string;
  snippet: string;
  mark?: string;
  markColor?: string;
  /** The tracked page. */
  target?: boolean;
  /** Rating shown under the title, e.g. "4.8 (212)". */
  rating?: string;
  /** When the pointer reaches it and it lights up, in ms. */
  lit?: number;
}

export function Serp({
  scene,
  query,
  answer,
  ads,
  adsOut,
  results,
  climb,
  tracker,
  tabs = ["All", "Images", "Shopping", "News", "Maps"],
}: {
  scene: string;
  query: string;
  answer?: { lines: ReactNode[]; cite: string; at?: number };
  ads?: SerpResult[];
  /** When the paid results leave, in ms. */
  adsOut?: number;
  results: SerpResult[];
  /** The target's climb: from position (1-based) to its index in `results`, at a time. */
  climb?: { from: number; at: number };
  tracker?: { label: string; page: string; from: number; to: number; note?: string; at?: number };
  tabs?: string[];
}) {
  const ti = results.findIndex((r) => r.target);
  const shift = climb && ti >= 0 ? Math.min(5, climb.from - 1 - ti) : 0;
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.query}>
          <Icon name="search" size={15} />
          <span className={s.q}>{query}</span>
        </span>
        <span className={s.tabs}>
          {tabs.map((t, i) => (
            <span key={t} data-on={i === 0 ? "" : undefined}>
              {t}
            </span>
          ))}
        </span>
      </div>
      <div className={s.body}>
        <div className={s.main}>
          {answer && (
            <div className={`${s.answer} ${m.rise}`} style={at(answer.at ?? 200, 420)}>
              <p className={s.answerLabel}>
                <Icon name="spark" size={13} />
                AI answer
              </p>
              {answer.lines.map((l, i) => (
                <p key={i} className={s.answerText}>
                  {l}
                  {i === 0 && (
                    <span className={`${s.cite} ${m.mark}`} style={at((climb?.at ?? 900) + 900, 320, { "--mark-from": "#eef0f3", "--mark-ink-from": "#3d434c", "--mark-line-from": "#e3e5e9" })} {...cue((climb?.at ?? 900) + 900)}>
                      {answer.cite}
                    </span>
                  )}
                </p>
              ))}
            </div>
          )}
          {ads && (
            <div className={adsOut ? `${s.ads} ${s.adsGo}` : s.ads} style={adsOut ? at(adsOut, 420) : undefined}>
              {ads.map((r) => (
                <Result key={r.title} r={r} sponsored />
              ))}
            </div>
          )}
          <ol className={s.results} style={{ "--shift": shift } as CSSProperties}>
            {results.map((r, i) => {
              const moving = climb && shift > 0 ? (r.target ? "up" : i > ti && i <= ti + shift ? "down" : null) : null;
              return (
                <li
                  key={r.title}
                  className={moving === "up" ? s.up : moving === "down" ? s.down : undefined}
                  style={moving ? at(climb!.at, 900) : undefined}
                  data-target={r.target ? "" : undefined}
                >
                  <Result r={r} />
                </li>
              );
            })}
          </ol>
        </div>
        {tracker && (
          <div className={`${s.tracker} ${m.rise}`} style={at(tracker.at ?? 300, 420)}>
            <p className={s.trLabel}>{tracker.label}</p>
            <p className={s.trQuery}>{query}</p>
            <div className={s.trPos}>
              <span className={s.trNum}>
                <Tally scene={scene} value={tracker.to} from={tracker.from} at={climb?.at ?? 600} length={900} />
              </span>
              <span className={s.trText}>
                Position
                <b>{tracker.note ?? `up from ${tracker.from}`}</b>
              </span>
            </div>
            <svg className={s.trLine} viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true">
              <path className={m.draw} style={at(climb?.at ?? 600, 1200)} pathLength={1} d="M0 40 C 30 40, 45 38, 70 35 S 110 30, 130 22 S 170 10, 200 6" fill="none" stroke="#2459d1" strokeWidth="2" />
            </svg>
            <dl className={s.trFacts}>
              <div>
                <dt>Page</dt>
                <dd>
                  <code>{tracker.page}</code>
                </dd>
              </div>
              {answer && (
                <div>
                  <dt>AI answer</dt>
                  <dd>
                    <Status tone="plain" className={m.out} style={at((climb?.at ?? 900) + 900, 200)}>
                      Not cited
                    </Status>
                    <Status tone="good" className={m.swap} style={at((climb?.at ?? 900) + 980)}>
                      Cited
                    </Status>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

function Result({ r, sponsored }: { r: SerpResult; sponsored?: boolean }) {
  return (
    <div className={r.lit !== undefined ? `${s.result} ${m.mark}` : s.result} data-lit={r.lit !== undefined ? "" : undefined} style={r.lit !== undefined ? at(r.lit, 420, { "--mark-from": "transparent" }) : undefined}>
      <p className={s.site}>
        <span className={s.fav} style={{ background: r.markColor ?? "#e7e5df", color: r.markColor ? "#fff" : "#3b3f47" }} aria-hidden="true">
          {r.mark ?? r.site[0]}
        </span>
        <span className={s.siteText}>
          <span className={s.siteName}>{sponsored ? <b>Sponsored</b> : r.site}</span>
          <span className={s.crumb}>{sponsored ? r.site : r.crumb}</span>
        </span>
      </p>
      <p className={s.title}>
        <span {...(r.lit !== undefined ? cue(r.lit - 120) : {})}>{r.title}</span>
      </p>
      <p className={s.snippet}>
        {r.rating && <span className={s.rating}>★ {r.rating} · </span>}
        {r.snippet}
      </p>
    </div>
  );
}
