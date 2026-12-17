"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { MeasureItem } from "./measures";
import s from "./lower.module.css";

/*
 * What gets measured, as the measure itself in the tool it is read in: pick
 * a measure and the window becomes that tool, with the account's trend for
 * it drawn against where it started. The line draws when the section comes
 * on screen and again on each pick. No figures: the shape and the
 * direction that counts as better are the point.
 */

export function Measure({
  account,
  items,
  label = "What we measure",
}: {
  account?: string;
  items: MeasureItem[];
  label?: string;
}) {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId().replace(/:/g, "");
  const it = items[on];
  const W = 320;
  const H = 120;
  const n = it.series.length;
  const pts = it.series.map((v, i) => [(i / (n - 1)) * W, H - v * H] as const);
  const line = pts
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const start = pts[0][1];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const go: Record<string, number> = {
      ArrowDown: on + 1,
      ArrowRight: on + 1,
      ArrowUp: on - 1,
      ArrowLeft: on - 1,
      Home: 0,
      End: items.length - 1,
    };
    if (!(e.key in go)) return;
    e.preventDefault();
    const next = (go[e.key] + items.length) % items.length;
    setOn(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={s.measure} data-spot="">
      <div className={s.mBar}>
        <span className={s.mTool} key={it.tool.name}>
          {it.tool.mark}
          {it.tool.name}
        </span>
        {account && <span className={s.mAccount}>{account}</span>}
      </div>
      <div
        className={s.mPanel}
        role="tabpanel"
        id={`${uid}-panel`}
        aria-labelledby={`${uid}-tab-${on}`}
      >
        <p className={s.mDir} data-better={it.better}>
          {it.better === "read"
            ? "Read by reason, not by direction"
            : it.better === "down"
              ? "Lower is better"
              : "Higher is better"}
        </p>
        <svg
          key={on}
          className={s.mChart}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1="0"
              x2={W}
              y1={H * f}
              y2={H * f}
              className={s.mGrid}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line
            x1="0"
            x2={W}
            y1={start}
            y2={start}
            className={s.mBase}
            vectorEffect="non-scaling-stroke"
          />
          <g className={s.mDraw}>
            <path d={area} className={s.mArea} />
            <path
              d={line}
              className={s.mLine}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>
        <p className={s.mAxis} aria-hidden="true">
          <span>Before the work</span>
          <span>Now</span>
        </p>
      </div>
      <div className={s.mList}>
        <p className={s.mHead} id={`${uid}-label`}>
          {label}
        </p>
        <div
          className={s.mTabs}
          role="tablist"
          aria-labelledby={`${uid}-label`}
          aria-orientation="vertical"
          onKeyDown={onKey}
        >
          {items.map((x, i) => (
            <button
              key={x.text}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-selected={i === on}
              aria-controls={`${uid}-panel`}
              tabIndex={i === on ? 0 : -1}
              className={s.mItem}
              onClick={() => setOn(i)}
            >
              <span>{x.text}</span>
              <span className={s.mWhere}>{x.tool.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
