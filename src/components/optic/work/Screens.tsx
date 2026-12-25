"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type SyntheticEvent } from "react";
import { getLenis } from "@/components/system/SmoothScroll";
import { prefersReducedMotion } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import o from "../optic.module.css";
import s from "./screens.module.css";
import type { Picture } from "./shots";

/*
 * All ten screens, one at a time, as wide as the page. The rail is the order
 * an agreement and its tools follow. The frame never changes size, so moving
 * along the rail moves nothing else, and a new picture dissolves over the
 * last: what two steps share stands still. On a phone the screen that has a phone
 * capture shows it at life size, and the others show the part that matters,
 * also at life size. Links elsewhere on the page can open a screen by name:
 * #screen-read, #screen-executed and so on.
 */

export type Step = {
  station: string;
  title: string;
  caption: string;
  shot: Picture;
  mobile?: Picture;
  /** The top left corner of the part a phone shows at life size, in capture pixels; then the same for a tablet, or its right side. */
  hand: [number, number];
  lap: [number | "right", number];
  /** Keep the bottom of the capture in view rather than its top. */
  foot?: boolean;
  /** The same for the phone's own capture: what the step is about stands in its lower half. */
  low?: boolean;
};

const HAND = "(max-width: 37.4375em)";
const slug = (t: string) => t.toLowerCase();
const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 14 14" aria-hidden="true">
    <path d={back ? "M9 2.5 4.5 7 9 11.5" : "M5 2.5 9.5 7 5 11.5"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

type Layer = { n: number; id: number };
const FIRST: { top: Layer; under: Layer | null; here: boolean } = { top: { n: 0, id: 0 }, under: null, here: true };

/** One picture on its own layer. A new one waits unseen until it has arrived. */
function Shot({ step, hand, first, state, onHere }: { step: Step; hand: boolean; first: boolean; state?: "wait" | "in" | "under"; onHere: () => void }) {
  const [x, y] = step.lap;
  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => void e.currentTarget.decode().then(onHere, onHere);
  return (
    <div
      className={s.shot}
      data-state={state}
      data-hand={step.mobile ? "whole" : "part"}
      data-low={step.low ? "" : undefined}
      data-foot={step.foot ? "" : undefined}
      data-mid={y >= 400 ? "" : undefined}
      style={{ "--hx": `${-step.hand[0]}px`, "--hy": `${-step.hand[1]}px`, "--lx": x === "right" ? "100%" : `${-x}px`, "--ly": `${-y}px` } as CSSProperties}
      aria-hidden={state === "under" || undefined}
    >
      <picture>
        {step.mobile && <source media={HAND} srcSet={step.mobile.src} />}
        {/* A plain img: the capture is placed by hand, at its own pixels. */}
        <img src={step.shot.src} alt={(hand && step.mobile ? step.mobile : step.shot).alt} loading={first ? "lazy" : "eager"} decoding="async" draggable={false} onLoad={onLoad} onError={onHere} />
      </picture>
    </div>
  );
}

export function Screens({ steps }: { steps: Step[] }) {
  const [view, setView] = useState(FIRST);
  const at = view.top.n;
  const last = steps.length - 1;
  const rail = useRef<HTMLOListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const from = useRef<[number, number] | null>(null);
  const seen = useRef(false);
  const hand = useMediaQuery(HAND);

  const go = useCallback(
    (to: number) =>
      setView((v) => {
        const n = Math.max(0, Math.min(last, to));
        return n === v.top.n ? v : { top: { n, id: v.top.id + 1 }, under: v.here ? v.top : v.under, here: false };
      }),
    [last],
  );
  const arrive = (id: number) => setView((v) => (v.top.id === id && !v.here ? { ...v, here: true } : v));

  /* The neighbors are fetched before they are asked for, once the rail is near. */
  const fetchNear = useCallback(
    (n: number) => {
      for (const k of [n + 1, n - 1]) {
        const p = steps[k];
        if (p) new Image().src = (hand && p.mobile ? p.mobile : p.shot).src;
      }
    },
    [steps, hand],
  );
  useEffect(() => {
    if (seen.current) return fetchNear(at);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.current = true;
        fetchNear(at);
        io.disconnect();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [at, fetchNear]);

  /*
   * A link that names a screen opens it. A click lands where the address
   * would: the smooth scrolling takes 88px off every jump inside a page, so
   * this page's own links are sent to the exact place a frame later.
   */
  useEffect(() => {
    const open = (hash: string) => {
      const n = steps.findIndex((p) => hash === `#screen-${slug(p.station)}`);
      if (n >= 0) go(n);
    };
    const onClick = (e: MouseEvent) => {
      const hash = (e.target as Element | null)?.closest?.('main a[href^="#"]')?.getAttribute("href");
      const target = hash && document.getElementById(hash.slice(1));
      if (!target) return;
      open(hash);
      requestAnimationFrame(() => getLenis()?.scrollTo(target, { offset: 0 }));
    };
    const raf = requestAnimationFrame(() => open(window.location.hash));
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
    };
  }, [steps, go]);

  /* On a phone the rail is longer than the screen: keep the current name in view, without moving the page. */
  useEffect(() => {
    const el = rail.current;
    const li = el?.children[at] as HTMLElement | undefined;
    if (!el || !li || el.scrollWidth <= el.clientWidth) return;
    const calm = prefersReducedMotion();
    el.scrollTo({ left: li.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: calm ? "auto" : "smooth" });
  }, [at]);

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const n = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
    if (n === undefined || n < 0 || n > last) return;
    e.preventDefault();
    go(n);
    rail.current?.querySelectorAll("button")[n]?.focus({ preventScroll: true });
  };
  const down = (e: PointerEvent) => {
    from.current = e.pointerType === "mouse" ? null : [e.clientX, e.clientY];
  };
  const up = (e: PointerEvent) => {
    const a = from.current;
    from.current = null;
    if (!a) return;
    const dx = e.clientX - a[0];
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - a[1]) * 1.4) go(at + (dx < 0 ? 1 : -1));
  };

  const step = steps[at];
  return (
    <div ref={root} className={s.root}>
      <div className={o.wrap}>
        <ol ref={rail} role="list" aria-label="Agreement lifecycle" className={s.rail} style={{ "--at": at } as CSSProperties} onKeyDown={onKey}>
          {steps.map((p, i) => (
            <li key={p.station} id={`screen-${slug(p.station)}`}>
              <button type="button" aria-current={i === at ? "step" : undefined} onClick={() => go(i)}>
                {p.station}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className={`${o.wrap} ${s.caption}`}>
        <div aria-live="polite">
          <h3 className={o.title}>{step.title}</h3>
          <p className={o.body}>{step.caption}</p>
        </div>
        <div className={s.turn}>
          <button type="button" className={o.transport} aria-label="Previous step" disabled={at === 0} onClick={() => go(at - 1)}>
            <Arrow back />
          </button>
          <button type="button" className={o.transport} aria-label="Next step" disabled={at === last} onClick={() => go(at + 1)}>
            <Arrow />
          </button>
        </div>
      </div>
      <div className={s.frame} onPointerDown={down} onPointerUp={up} onPointerCancel={() => (from.current = null)}>
        {[view.top, view.under].map(
          (l, i) => l && <Shot key={l.id} step={steps[l.n]} hand={hand} first={!l.id} state={i ? "under" : !l.id ? undefined : view.here ? "in" : "wait"} onHere={() => arrive(l.id)} />,
        )}
      </div>
    </div>
  );
}
