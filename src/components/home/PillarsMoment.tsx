"use client";

import Link from "next/link";
import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Ascent } from "@/components/brand/Ascent";
import { Arrow } from "@/components/ui/Button";
import { PILLARS } from "@/content/pillars";
import s from "./pillars.module.css";

/*
 * Signature moment two: the commercial architecture. Three planes of the
 * Ascent, one per pillar. Choosing a pillar lights its plane and changes
 * the room: Build is structural (cobalt, blueprint), Automate is kinetic
 * (violet, signals in motion), Grow is compounding (cyan, a rising curve).
 */

export function PillarsMoment() {
  const [active, setActive] = useState<0 | 1 | 2>(1);
  const p = PILLARS[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = ((active + d + 3) % 3) as 0 | 1 | 2;
    setActive(n);
    document.getElementById(`pillar-tab-${PILLARS[n].id}`)?.focus();
  };

  return (
    <div className={s.moment} data-pillar={p.id}>
      <div className={s.index}>
        <div className={s.art} aria-hidden="true">
          <Ascent variant="pillar" active={active} />
        </div>
        <div className={s.tabs} role="tablist" aria-label="Pillars" aria-orientation="vertical" onKeyDown={onKey}>
          {PILLARS.map((x, i) => (
            <button
              key={x.id}
              id={`pillar-tab-${x.id}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls="pillar-panel"
              tabIndex={i === active ? 0 : -1}
              className={s.tab}
              data-tone={x.light}
              onClick={() => setActive(i as 0 | 1 | 2)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i as 0 | 1 | 2)}
            >
              <span className={s.tabNum}>{String(i + 1).padStart(2, "0")}</span>
              <span className={s.tabWord}>{x.name}.</span>
              <span className={s.tabPromise}>{x.promise}</span>
            </button>
          ))}
        </div>
      </div>

      <div id="pillar-panel" role="tabpanel" aria-labelledby={`pillar-tab-${p.id}`} className={s.panel} key={p.id}>
        <div className={s.scene} aria-hidden="true">
          <Scene id={p.id} />
        </div>
        <p className={s.plain}>{p.plain}</p>
        <ul className={s.caps} role="list">
          {p.capabilities.map((c, i) => (
            <li key={c.name} style={{ "--i": i } as CSSProperties}>
              <b>{c.name}</b>
              <span>{c.detail}</span>
            </li>
          ))}
        </ul>
        <div className={s.foot}>
          <ul className={s.services} role="list" aria-label={`${p.name} services`}>
            {p.services.map((sv) => (
              <li key={sv.href}>
                <Link href={sv.href}>{sv.label}</Link>
              </li>
            ))}
          </ul>
          <Link href={`/${p.id}`} className={s.explore}>
            Explore {p.name} <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Each pillar's room, drawn small. */
function Scene({ id }: { id: string }) {
  if (id === "build")
    return (
      <div className={s.build}>
        <div className={s.blueprint}>
          <span style={{ "--x": "8%", "--y": "18%", "--w": "36%", "--h": "52%" } as CSSProperties}>
            <em>portal / app</em>
          </span>
          <span style={{ "--x": "52%", "--y": "18%", "--w": "40%", "--h": "22%" } as CSSProperties}>
            <em>api / typed</em>
          </span>
          <span style={{ "--x": "52%", "--y": "48%", "--w": "40%", "--h": "22%" } as CSSProperties}>
            <em>jobs / queue</em>
          </span>
          <span style={{ "--x": "8%", "--y": "78%", "--w": "84%", "--h": "12%" } as CSSProperties}>
            <em>postgres</em>
          </span>
        </div>
        <code className={s.code}>
          <b>export async function</b> approve(id: <i>RequestId</i>) {"{ … }"}
        </code>
      </div>
    );
  if (id === "automate")
    return (
      <div className={s.automate}>
        {["Trigger", "Model", "Person", "Action"].map((k, i) => (
          <span key={k} data-k={k} style={{ "--i": i } as CSSProperties}>
            {k}
          </span>
        ))}
        <svg viewBox="0 0 400 40" preserveAspectRatio="none">
          <path d="M0 20 H400" />
          <circle r="3" className={s.signal} />
        </svg>
      </div>
    );
  return (
    <div className={s.grow}>
      <svg viewBox="0 0 400 120" preserveAspectRatio="none">
        <path className={s.curveFill} d="M0 112 C120 108 200 92 260 66 S360 14 400 6 V120 H0 Z" />
        <path className={s.curve} d="M0 112 C120 108 200 92 260 66 S360 14 400 6" pathLength={100} />
        {[60, 140, 220, 300].map((x) => (
          <line key={x} x1={x} x2={x} y1="0" y2="120" />
        ))}
      </svg>
      <span className={s.growNote}>Illustrative curve · no data</span>
    </div>
  );
}
