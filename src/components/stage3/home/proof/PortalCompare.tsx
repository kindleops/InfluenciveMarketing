"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { brand } from "@/config/brand";
import s from "./compare.module.css";

/* The portal before/after, elevated into a wipe: drag (or use the arrow
   keys) to move from scattered threads to the one system people log into.
   The "after" is real: the client portal built in this codebase, captured
   from the running app on its demo data set. */

const SCATTER = [
  { k: "Email", t: "Re: re: re: launch dates?", d: "14 replies · 5 people", x: 6, y: 9, r: -2.5 },
  { k: "Sheet", t: "Q4 tracker (FINAL v3)", d: "Last edited by someone", x: 50, y: 6, r: 1.8, sheet: true },
  { k: "Chat", t: "can someone approve the ads", d: "Unanswered · 2 days", x: 12, y: 44, r: 1.2 },
  { k: "Drive", t: "Creative_round2_new.zip", d: "Which one is current?", x: 56, y: 47, r: -1.6 },
  { k: "Meeting", t: "Weekly status", d: "60 minutes to learn what changed", x: 30, y: 72, r: -0.8 },
];

export function PortalCompare() {
  const [pos, setPos] = useState(44);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromPointer = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <figure className={s.fig}>
      <div
        ref={box}
        className={s.box}
        style={{ "--pos": `${pos}%` } as CSSProperties}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <div className={s.after}>
          <Image
            src="/images/portal-command.webp"
            alt="The client portal's command view: a fourteen-day timeline of milestones, decisions waiting for the client, and active workstreams with progress."
            width={2880}
            height={1800}
            sizes="(max-width: 900px) 100vw, 1200px"
            className={s.img}
          />
          <span className={s.tagAfter}>After · one system</span>
        </div>
        <div className={s.before} aria-label="Before: work scattered across tools (typical example)" role="group">
          <ul role="list">
            {SCATTER.map((c) => (
              <li key={c.t} data-sheet={c.sheet || undefined} style={{ "--x": `${c.x}%`, "--y": `${c.y}%`, "--r": `${c.r}deg` } as CSSProperties}>
                <span className={s.k}>{c.k}</span>
                <b>{c.t}</b>
                <span className={s.d}>{c.d}</span>
                {c.sheet && (
                  <span className={s.cells} aria-hidden="true">
                    {Array.from({ length: 12 }, (_, i) => (
                      <i key={i} data-flag={i === 5 || i === 9 || undefined} />
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <span className={s.tagBefore}>Before · five tools, no owner</span>
        </div>
        <div className={s.handle} aria-hidden="true">
          <span />
        </div>
        <input
          className={s.range}
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-valuetext={pos < 15 ? "Portal, almost all" : pos > 85 ? "Scattered tools, almost all" : `Divider at ${Math.round(pos)} of 100`}
          aria-label="Compare before and after: move left for the portal, right for the scattered tools"
        />
      </div>
      <figcaption className={s.cap}>
        Built in this codebase: the {brand.name} client portal, captured from the running app on its demo data set. No client account is shown. The
        “before” is a typical example, not a client’s.
      </figcaption>
    </figure>
  );
}
