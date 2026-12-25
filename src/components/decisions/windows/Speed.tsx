import type { CSSProperties } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { AppBar, Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./speed.module.css";

/*
 * A page-speed report as a site owner runs it: the phone tab pressed, four
 * category gauges that fill to their scores, the field metrics, and the
 * list of opportunities, each marked with whether the platform lets you
 * act on it. The scores belong to the fictional site in the scene.
 */

export function Speed({
  scene,
  url,
  gauges,
  vitals,
  items,
  at: when = 500,
  listHead = ["Opportunities", "Can you change it here?"],
}: {
  scene: string;
  url: string;
  gauges: { label: string; value: number }[];
  vitals: { k: string; v: string; tone: Tone }[];
  items: { title: string; detail: string; who: string; tone: Tone; at: number }[];
  /** When the phone tab is pressed and the gauges start. */
  at?: number;
  /** The list's heading and its column note (default: opportunities, and whether the site's platform lets you change them). */
  listHead?: [string, string];
}) {
  return (
    <div className={w.app}>
      <AppBar mark={<Icon name="bolt" size={16} />} name="PageSpeed Insights" right={<span className={w.small}>{url}</span>} />
      <div className={s.body}>
        <div className={s.tabs} aria-hidden="true">
          <span className={`${s.tab} ${m.mark}`} data-on="" style={at(when, 260, { "--mark-from": "transparent", "--mark-line-from": "transparent" })} {...cue(when - 80)}>
            <Icon name="device" size={13} />
            Mobile
          </span>
          <span className={s.tab}>
            <Icon name="globe" size={13} />
            Desktop
          </span>
        </div>
        <div className={`${w.card} ${s.top}`}>
          <div className={s.gauges}>
            {gauges.map((g, i) => (
              <div key={g.label} className={s.gauge} data-band={band(g.value)}>
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <circle cx="24" cy="24" r="20" className={s.track} />
                  <circle cx="24" cy="24" r="20" pathLength={100} className={s.arc} style={at(when + 200 + i * 140, 900, { "--v": g.value } as Record<string, number>)} />
                </svg>
                <span className={s.score}>
                  <Tally scene={scene} value={g.value} at={when + 200 + i * 140} length={900} />
                </span>
                <span className={s.gLabel}>{g.label}</span>
              </div>
            ))}
          </div>
          <dl className={`${s.vitals} ${m.fade}`} style={at(when + 900)}>
            {vitals.map((v) => (
              <div key={v.k}>
                <dt>{v.k}</dt>
                <dd>
                  <Status tone={v.tone}>{v.v}</Status>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={`${w.card} ${s.list}`}>
          <p className={s.lHead}>
            {listHead[0]}
            <span>{listHead[1]}</span>
          </p>
          <ul role="list">
            {items.map((it) => (
              <li key={it.title} className={m.rise} style={at(it.at, 340) as CSSProperties}>
                <span className={s.lText}>
                  <b>{it.title}</b>
                  <span>{it.detail}</span>
                </span>
                <Status tone={it.tone}>{it.who}</Status>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const band = (v: number) => (v >= 90 ? "good" : v >= 50 ? "warn" : "bad");
