"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type TouchEvent } from "react";
import { getLenis } from "@/components/system/SmoothScroll";
import type { Stage } from "@/content/process";
import { prefersReducedMotion } from "@/lib/motion";
import o from "../optic.module.css";
import { Drawing } from "./drawings";
import s from "./stages.module.css";

/*
 * The seven stages, one at a time. The list is a plain ordered list in the
 * HTML. Where there is script, room and no wish for less motion, the style
 * sheet holds it still on the screen while the page scrolls past, and the
 * place reached decides which stage is on show. Nothing else decides it: a
 * name, an arrow key and a swipe all scroll to where their stage is.
 */
const slug = (name: string) => `stage-${name.toLowerCase()}`;

export function Stages({ stages }: { stages: Pick<Stage, "name" | "line" | "detail" | "outputs">[] }) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const last = stages.length - 1;

  /** Page positions: where the first stage begins, and how far it is to the next. Nothing where the list lies open. */
  const measure = useCallback(() => {
    if (!root.current || !frame.current) return null;
    const run = root.current.offsetHeight - frame.current.offsetHeight;
    if (getComputedStyle(frame.current).position !== "sticky" || run < 100) return null;
    return { top: root.current.getBoundingClientRect().top + window.scrollY, step: run / (last + 0.4) };
  }, [last]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const m = measure();
      if (m) setAt(Math.max(0, Math.min(last, Math.round((window.scrollY - m.top) / m.step))));
    };
    const ask = () => {
      raf ||= requestAnimationFrame(read);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [last, measure]);

  const go = useCallback(
    (n: number, now = false) => {
      const m = measure();
      if (!m) return false;
      const top = Math.round(m.top + Math.max(0, Math.min(last, n)) * m.step);
      const lenis = getLenis();
      const still = now || prefersReducedMotion();
      if (lenis) lenis.scrollTo(top, { immediate: still });
      else window.scrollTo({ top, behavior: still ? "instant" : "smooth" });
      return true;
    },
    [last, measure],
  );

  /* A link to a stage, from this page or another. */
  useEffect(() => {
    const arrive = () => {
      const n = stages.findIndex((x) => `#${slug(x.name)}` === window.location.hash);
      if (n >= 0) go(n, true);
    };
    const t = window.setTimeout(arrive, 60);
    window.addEventListener("hashchange", arrive);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("hashchange", arrive);
    };
  }, [go, stages]);

  /* The arrow keys turn the stages whenever they fill the screen and nothing else holds the keyboard. */
  useEffect(() => {
    const keys = (e: globalThis.KeyboardEvent) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!by || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || document.activeElement !== document.body) return;
      const r = root.current?.getBoundingClientRect();
      if (!r || r.top > 120 || r.bottom < window.innerHeight - 120) return;
      if (go(at + by)) e.preventDefault();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [at, go]);

  /* On a phone the names are wider than the screen: the lit one is brought in. */
  useEffect(() => {
    const el = rail.current;
    const name = el?.children[at] as HTMLElement | undefined;
    if (el && name && el.scrollWidth > el.clientWidth) el.scrollTo({ left: name.offsetLeft - 20, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  }, [at]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined || to < 0 || to > last || !go(to)) return;
    e.preventDefault();
    rail.current?.children[to]?.querySelector("a")?.focus({ preventScroll: true });
  };
  const onClick = (e: MouseEvent, n: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (!go(n)) return;
    e.preventDefault();
    /* The smooth scroller answers every link to a part of the page, and would look for the stage where it hangs. */
    e.stopPropagation();
  };

  const from = useRef<[number, number] | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    from.current = [e.touches[0].clientX, e.touches[0].clientY];
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!from.current) return;
    const x = e.changedTouches[0].clientX - from.current[0];
    const y = e.changedTouches[0].clientY - from.current[1];
    if (Math.abs(x) > 48 && Math.abs(x) > 1.6 * Math.abs(y)) go(at + (x < 0 ? 1 : -1));
  };

  return (
    <div ref={root} className={s.track} style={{ "--n": stages.length, "--at": at } as CSSProperties}>
      <div ref={frame} className={s.frame}>
        <nav className={s.rail} aria-label="The stages" onKeyDown={onKeyDown}>
          <ol ref={rail} role="list">
            {stages.map((x, i) => (
              <li key={x.name}>
                <a href={`#${slug(x.name)}`} aria-current={i === at ? "step" : undefined} onClick={(e) => onClick(e, i)}>
                  {x.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <ol className={s.stages} role="list" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {stages.map((x, i) => (
            <li key={x.name} id={slug(x.name)} className={s.stage} data-place={i === at ? "here" : i < at ? "before" : "after"}>
              <h3 className={s.name}>
                <span>{x.name}</span>
              </h3>
              <div className={s.what}>
                <p className={o.title}>{x.line}</p>
                <p className={o.body}>{x.detail}</p>
              </div>
              <div className={s.hold}>
                <p className={o.sub}>You get</p>
                <ul role="list">
                  {x.outputs.map((out) => (
                    <li key={out}>
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
                <Drawing of={x.name} className={s.drawing} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
