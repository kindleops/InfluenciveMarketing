"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { WipeComparator } from "@/labs/ui/wipe-comparator/WipeComparator";
import { SUBJECTS } from "./scenes";
import x from "./experience.module.css";

/* Experience: the wipe comparator as an exhibition of three subjects, each
   one scene in two states drawn from the same geometry: a bath hall at noon
   and after dark, a library front as point cloud and as measured elevation,
   a valley as contours and as relief. When a subject arrives the divider
   sweeps across once to show what it does, then rests at the middle, where
   both halves are whole pictures of the same place. Reduced motion and
   posters (still) skip the sweep. Example artwork, drawn in code. */

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReduced = () => useSyncExternalStore(subscribe, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Experience({ still = false }: { still?: boolean }) {
  const reduced = useReduced();
  const calm = still || reduced;
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState(50);
  const raf = useRef(0);
  const seen = useRef(false);
  const subject = SUBJECTS[index];

  const sweep = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (calm) {
      setValue(50);
      return;
    }
    const t0 = performance.now();
    const from = 94;
    const dur = 1500;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0 - 250) / dur);
      setValue(t <= 0 ? from : from + (50 - from) * ease(t));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [calm]);

  // The first sweep waits until the piece is in view.
  useEffect(() => {
    const el = root.current;
    if (!el || calm) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !seen.current) {
          seen.current = true;
          sweep();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [calm, sweep]);

  const choose = (i: number) => {
    if (i === index) return;
    setIndex(i);
    seen.current = true;
    sweep();
  };

  const Before = subject.before;
  const After = subject.after;

  return (
    <div ref={root} className={x.root} data-still={calm ? "" : undefined} data-subject={subject.id}>
      <div className={x.stage}>
        <div key={subject.id} className={x.scene}>
          <WipeComparator
            fill
            className={x.wipe}
            before={<Before />}
            after={<After />}
            beforeLabel={subject.beforeLabel}
            afterLabel={subject.afterLabel}
            label={`${subject.place}: ${subject.beforeLabel} and ${subject.afterLabel} compared`}
            value={value}
            onValueChange={(v) => {
              cancelAnimationFrame(raf.current);
              setValue(v);
            }}
            forceReducedMotion={still}
          />
        </div>
        <div className={x.overlay}>
          <div className={x.legend} aria-live="polite">
            <p className={x.place}>
              <span className={x.num}>{subject.n}</span> {subject.place}
            </p>
            <p className={x.line}>{subject.line}</p>
          </div>
        </div>
      </div>
      <div className={x.chapters} role="group" aria-label="Subjects">
        {SUBJECTS.map((sj, i) => (
          <button key={sj.id} type="button" className={x.chapter} aria-pressed={i === index} onClick={() => choose(i)}>
            <span className={x.chNum} aria-hidden="true">
              {sj.n}
            </span>
            <span className={x.chTitle}>{sj.title}</span>
            <span className={x.chPair}>
              {sj.beforeLabel} and {sj.afterLabel.toLowerCase()}
            </span>
          </button>
        ))}
        <p className={x.note}>Drag the divider, or focus it and use the arrow keys. Drawn in code for this page: Saltglass Baths and the library are fictional.</p>
      </div>
    </div>
  );
}
