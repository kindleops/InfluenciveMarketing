"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { WorkShot, WorkShowcase } from "@/content/work";
import { Lightbox } from "./Lightbox";
import { ShotImg, shotNamed } from "./Shot";
import s from "./ChapterReel.module.css";

type Chapters = Extract<WorkShowcase, { type: "chapters" }>;

/**
 * AGNTEI's walkthrough: a sideways reel of chapters that snaps one at a
 * time. Previous and next buttons, the arrow keys on the focused reel, and
 * an ordinary swipe or scroll all move it; the counter follows.
 */
export function ChapterReel({ showcase, shots }: { showcase: Chapters; shots: WorkShot[] }) {
  const reel = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<number | null>(null);
  const n = showcase.chapters.length;

  const all: WorkShot[] = [];
  for (const c of showcase.chapters) {
    for (const name of [c.shot, c.mobile]) {
      const x = shotNamed(shots, name);
      if (x && !all.includes(x)) all.push(x);
    }
  }

  const go = (k: number) => {
    const el = reel.current;
    if (!el) return;
    const next = Math.max(0, Math.min(n - 1, k));
    const kid = el.children[next] as HTMLElement | undefined;
    const first = el.children[0] as HTMLElement | undefined;
    if (kid && first) el.scrollTo({ left: kid.offsetLeft - first.offsetLeft });
    setI(next);
  };
  const onScroll = () => {
    const el = reel.current;
    if (!el) return;
    const first = (el.children[0] as HTMLElement | undefined)?.offsetLeft ?? 0;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((c, k) => {
      const d = Math.abs((c as HTMLElement).offsetLeft - first - el.scrollLeft);
      if (d < dist) {
        dist = d;
        best = k;
      }
    });
    if (best !== i) setI(best);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== reel.current) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(i + (e.key === "ArrowRight" ? 1 : -1));
    }
  };

  return (
    <div className={s.room}>
      <div className={s.head}>
        <p className={s.kicker}>
          {n} chapters · desktop and phone
        </p>
        <div className={s.ctl}>
          <span className={s.count} aria-live="polite">
            {i + 1} of {n}
          </span>
          <button type="button" className={s.nav} onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous chapter">
            ←
          </button>
          <button type="button" className={s.nav} onClick={() => go(i + 1)} disabled={i === n - 1} aria-label="Next chapter">
            →
          </button>
        </div>
      </div>

      <div
        ref={reel}
        className={s.reel}
        tabIndex={0}
        role="region"
        aria-label={`${showcase.title}: ${n} chapters. Use the left and right arrow keys.`}
        onScroll={onScroll}
        onKeyDown={onKey}
      >
        {showcase.chapters.map((c, k) => {
          const desk = shotNamed(shots, c.shot);
          const phone = shotNamed(shots, c.mobile);
          return (
            <article key={c.title} className={s.chapter} aria-labelledby={`ch-${k}`}>
              <figure className={s.planes} data-phone={phone ? "" : undefined}>
                {desk && (
                  <button type="button" className={s.desk} onClick={() => setBox(all.indexOf(desk))} aria-label={`Enlarge: ${desk.caption}`}>
                    <ShotImg shot={desk} sizes="(min-width: 1000px) 44rem, 80vw" eager={k === 0} />
                  </button>
                )}
                {phone && (
                  <button type="button" className={s.phone} onClick={() => setBox(all.indexOf(phone))} aria-label={`Enlarge: ${phone.caption}`}>
                    <ShotImg shot={phone} sizes="(min-width: 1000px) 168px, 22vw" eager={k === 0} />
                  </button>
                )}
              </figure>
              <div className={s.text}>
                <p className={s.no}>Chapter {String(k + 1).padStart(2, "0")}</p>
                <h3 id={`ch-${k}`} className={s.title}>
                  {c.title}
                </h3>
                <p className={s.caption}>{c.caption}</p>
              </div>
            </article>
          );
        })}
      </div>

      <Lightbox shots={all} index={box} onClose={() => setBox(null)} onIndex={setBox} />
    </div>
  );
}
