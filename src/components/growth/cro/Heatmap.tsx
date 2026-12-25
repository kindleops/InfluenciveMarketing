"use client";

import { useId } from "react";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { useFit } from "../useFit";
import { CLICKS, FINDINGS, HEAT, RAGE, SCROLL } from "./model";
import { Pdp } from "./Pdp";
import s from "./heatmap.module.css";

/*
 * Act one: research, in Hotjar. The product page as visitors saw it over
 * 30 days, with the click map laid over it: the hottest spot is a line of
 * text that is not a link, the shipping note. Rage clicks pile up on the
 * same words, and the scroll map shows the shipping table sits where fewer
 * than half of visitors reach. Each finding is written down as it is seen.
 */

export const HEAT_BEATS = [900, 1000, 1000];
export const HEAT_CUES = [null, "hm-click", "hm-rage", "hm-scroll"];

const MAPS = ["Click", "Move", "Scroll"] as const;

export function HeatmapAct({ beat }: Stage) {
  const id = useId().replace(/:/g, "");
  const fit = useFit<HTMLDivElement>(640, 480);
  const map = beat >= 3 ? "Scroll" : "Click";
  const clicks = beat >= 1 && beat < 3;
  const rage = beat === 2;
  const found = FINDINGS.filter((f) => beat >= f.at);
  return (
    <div className={s.app}>
      <div role="group" className={s.side} aria-label="Heatmap settings and findings" data-map={beat >= 1 ? map : undefined}>
        <header className={s.head}>
          <Mark name="hotjar" size={20} />
          <b>Heatmaps</b>
        </header>
        <p className={s.url}>quenby.example/shop/huila</p>
        <p className={s.meta}>
          {HEAT.device} · {HEAT.range}
        </p>
        <div className={s.maps} role="group" aria-label="Map type">
          {MAPS.map((m) => (
            <span key={m} className={s.mapTab} data-on={beat >= 1 && m === map ? "" : undefined} data-cue={m === "Click" ? "hm-click" : m === "Scroll" ? "hm-scroll" : undefined}>
              {m}
            </span>
          ))}
        </div>
        <dl className={s.stats}>
          <div>
            <dt>Page views</dt>
            <dd>{HEAT.views}</dd>
          </div>
          <div>
            <dt>Clicks</dt>
            <dd>{HEAT.clicks}</dd>
          </div>
        </dl>
        <span className={s.filter} data-on={beat >= 2 ? "" : undefined} data-cue="hm-rage">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5l1.6 4.1 4.4.3-3.4 2.8 1.1 4.3L8 10.6 4.3 13l1.1-4.3L2 5.9l4.4-.3z" fill="currentColor" />
          </svg>
          Rage clicks
          <b>{beat >= 2 ? RAGE.count : "–"}</b>
        </span>
        <p className={s.notesHead}>Findings</p>
        <ol className={s.notes}>
          {found.length === 0 && <li className={s.empty}>Nothing noted yet</li>}
          {found.map((f) => (
            <li key={f.at} data-fresh={f.at === beat ? "" : undefined}>
              {f.text}
            </li>
          ))}
        </ol>
      </div>
      <div className={s.stage}>
        <div className={s.box} ref={fit}>
        <div className={s.shot} aria-hidden="true" data-focus={beat >= 1 ? "" : undefined}>
          <Pdp shipping="Shipping calculated at checkout" />
          <svg className={s.heat} data-on={clicks ? "" : undefined} viewBox="0 0 640 480" preserveAspectRatio="none">
            <defs>
              <radialGradient id={`${id}h`}>
                <stop offset="0" stopColor="#d7191c" stopOpacity="0.95" />
                <stop offset="0.35" stopColor="#fdae61" stopOpacity="0.8" />
                <stop offset="0.65" stopColor="#a6d96a" stopOpacity="0.5" />
                <stop offset="1" stopColor="#2b83ba" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="640" height="480" fill="#000" opacity="0.38" />
            {CLICKS.map((c, i) => (
              <circle key={i} cx={(c.x / 100) * 640} cy={(c.y / 100) * 480} r={c.r * 4.4} fill={`url(#${id}h)`} opacity={c.w} />
            ))}
          </svg>
          {rage && (
            <span className={s.rage} style={{ left: `${RAGE.x}%`, top: `${RAGE.y}%` }}>
              <i />
              <b>{RAGE.count} rage clicks</b>
            </span>
          )}
          <div className={s.scroll} data-on={map === "Scroll" ? "" : undefined}>
            {SCROLL.map((b) => (
              <span key={b.from} className={s.band} data-reach={b.reach} style={{ top: `${b.from}%`, height: `${b.to - b.from}%` }}>
                {b.from > 0 && (
                  <b>
                    {b.reach.toLocaleString("en-US")}<span> reach here</span>
                  </b>
                )}
              </span>
            ))}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
