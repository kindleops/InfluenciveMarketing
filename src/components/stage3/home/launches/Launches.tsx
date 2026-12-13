"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Launch } from "./data";
import s from "./launches.module.css";

/* Launches: our own products as a launch console. A product is chosen from
   the index; its capture is set into a machined frame with the same scan of
   light that builds the monolith. Statuses are stated as verified. */

export function Launches({ items }: { items: Launch[] }) {
  const [active, setActive] = useState(0);
  const [shot, setShot] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = items[active];

  const choose = (i: number) => {
    setActive(i);
    setShot(0);
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) return;
    e.preventDefault();
    const n = items.length;
    const next = k === "Home" ? 0 : k === "End" ? n - 1 : (active + (k === "ArrowDown" || k === "ArrowRight" ? 1 : -1) + n) % n;
    choose(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={s.console} style={{ "--tone": cur.tone } as CSSProperties}>
      <div className={s.index}>
        <div role="tablist" aria-label="Our products" aria-orientation="vertical" className={s.tabs} onKeyDown={onKey}>
          {items.map((it, i) => (
            <button
              key={it.slug}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`launch-tab-${it.slug}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls="launch-panel"
              tabIndex={i === active ? 0 : -1}
              className={s.tab}
              style={{ "--t": it.tone } as CSSProperties}
              onClick={() => choose(i)}
            >
              <span className={s.tabN}>{String(i + 1).padStart(2, "0")}</span>
              <span className={s.tabName}>{it.title}</span>
              <span className={s.tabStatus}>
                <i aria-hidden="true" />
                {it.status}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div id="launch-panel" role="tabpanel" aria-labelledby={`launch-tab-${cur.slug}`} className={s.panel}>
        <div className={s.frame}>
          <div className={s.screen}>
            {items.map((it, i) =>
              it.shots.map((sh, j) => (
                <div key={sh.src} className={s.shot} data-on={(i === active && j === shot) || undefined}>
                  <Image src={sh.src} alt={i === active && j === shot ? sh.alt : ""} width={1600} height={1000} sizes="(max-width: 1080px) 100vw, 60vw" className={s.img} loading={j === 0 ? "eager" : "lazy"} />
                </div>
              )),
            )}
            <span key={`${active}-${shot}`} className={s.scan} aria-hidden="true" />
          </div>
          <div className={s.frameBar}>
            <span className={s.frameName}>{cur.title}</span>
            <span className={s.views} role="group" aria-label="Views">
              {cur.shots.map((sh, j) => (
                <button key={sh.src} type="button" aria-pressed={j === shot} onClick={() => setShot(j)}>
                  View {j + 1}
                </button>
              ))}
            </span>
            <span className={s.frameNote}>Captured on synthetic data</span>
          </div>
        </div>

        <div className={s.spec}>
          <div className={s.specMain}>
            <p className={s.status}>
              <i aria-hidden="true" />
              {cur.status}
            </p>
            <p className={s.arch}>{cur.archetype}</p>
            <p className={s.stack}>{cur.stack}</p>
          </div>
          <div className={s.specSide}>
            <p className={s.specHead}>Verified</p>
            <ul role="list" className={s.signals}>
              {cur.signals.map((sg) => (
                <li key={sg}>{sg}</li>
              ))}
            </ul>
            <Link href={`/work/${cur.slug}`} className={s.more}>
              How {cur.title} was checked <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
