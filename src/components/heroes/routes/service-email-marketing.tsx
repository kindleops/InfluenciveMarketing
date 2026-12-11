"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HeroCrumbs } from "@/components/landing/Landing";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { HeroData } from "../types";
import s from "./service-email-marketing.module.css";

/*
 * Email and lifecycle: one customer's fortnight on a horizontal time axis.
 * What they do arrives above the line; what the program sends, holds or
 * cancels hangs below it, each by a stated rule. A beam of light plays the
 * fortnight once; the visitor can pause, replay or step through it.
 */

const DAYS = 14;
const RUN_MS = 15000;

type State = "sent" | "waited" | "down" | "waiting";
type Msg = { t: number; row: 0 | 1; name: string; state: State; when: string; rule: string };

const EVENTS: { t: number; label: string }[] = [
  { t: 0.42, label: "Signs up" },
  { t: 2.65, label: "Uses reports" },
  { t: 6.6, label: "Leaves a cart" },
  { t: 7.38, label: "Buys" },
  { t: 11.2, label: "Goes quiet" },
];

const MSGS: Msg[] = [
  { t: 0.44, row: 0, name: "Welcome", state: "sent", when: "Day 0 · 10:13", rule: "Sent a minute after signup. Nothing else is queued against it." },
  { t: 4.33, row: 1, name: "Share your first report", state: "waited", when: "Day 3 → Day 4 · 08:00", rule: "Due at 23:10, inside quiet hours. It waited until 08:00 local time." },
  { t: 5.1, row: 0, name: "Spring offer newsletter", state: "down", when: "Day 5", rule: "Stood down: a customer mid-onboarding is left out of offers." },
  { t: 6.78, row: 1, name: "You left something", state: "sent", when: "Day 6 · 18:20", rule: "Sent four hours after the cart was left, outside quiet hours." },
  { t: 7.4, row: 0, name: "Still thinking?", state: "down", when: "Day 7", rule: "Stood down: they bought at 09:05. The second reminder is cancelled." },
  { t: 12.4, row: 1, name: "Check-in", state: "waiting", when: "Due day 15", rule: "Quiet for four days. The check-in waits, and sends only if they stay quiet." },
];

const STATE_LABEL: Record<State, string> = { sent: "Sent", waited: "Waited, then sent", down: "Stood down", waiting: "Waiting" };
const pct = (t: number) => `${(t / DAYS) * 100}%`;

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return v;
}

export default function Hero({ data }: { data: HeroData }) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const reduced = useReducedMotion();
  /* Server render and reduced motion: the whole fortnight, resolved. */
  const [t, setT] = useState(DAYS);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);

  /* Play once, the first time the hero is seen with motion allowed. */
  useEffect(() => {
    if (started.current || reduced || !inView) return;
    started.current = true;
    setT(0);
    setPlaying(true);
  }, [inView, reduced]);

  useEffect(() => {
    if (!playing || !inView) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      setT((v) => {
        const next = v + (dt / RUN_MS) * DAYS;
        if (next >= DAYS) {
          setPlaying(false);
          return DAYS;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView]);

  const current = [...MSGS].reverse().find((m) => m.t <= t + 0.001);
  const step = useCallback(
    (dir: 1 | -1) => {
      setPlaying(false);
      const idx = current ? MSGS.indexOf(current) : -1;
      const next = MSGS[Math.max(0, Math.min(MSGS.length - 1, idx + dir))];
      setT(next.t + 0.02);
    },
    [current],
  );
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (t >= DAYS) setT(0);
    setPlaying(true);
  };

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero}>
      <div className={s.wrap}>
        <HeroCrumbs crumbs={data.crumbs} />
        <h1 id="page-title" className={s.title}>
          <span className={s.l1}>{data.title[0]}</span> <span className={s.l2}>{data.title[1]}</span>
        </h1>
        <div className={s.under}>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.ctas}>
            <Button href={data.primary.href} arrow>
              {data.primary.label}
            </Button>
            {data.secondary && (
              <Button href={data.secondary.href} variant="secondary">
                {data.secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className={s.film}>
        <div className={s.reel}>
          <p className={s.who}>
            One customer · fourteen days · <span>simulation</span>
          </p>
          <div className={s.axisWrap}>
            <div className={s.nights} aria-hidden="true">
              {Array.from({ length: DAYS }, (_, d) => (
                <i key={d} style={{ left: pct(d + 22 / 24), width: pct(10 / 24) }} />
              ))}
            </div>
            <ul className={s.events} aria-label="What the customer does">
              {EVENTS.map((e) => (
                <li key={e.label} style={{ left: pct(e.t) }} data-past={t >= e.t ? "" : undefined}>
                  {e.label}
                </li>
              ))}
            </ul>
            <div className={s.axis} aria-hidden="true">
              {Array.from({ length: DAYS / 2 + 1 }, (_, i) => (
                <span key={i} style={{ left: pct(i * 2) }}>
                  {i === 0 ? "Day 0" : i * 2}
                </span>
              ))}
              <em className={s.quiet} style={{ left: pct(2 + 22 / 24) }}>
                quiet hours
              </em>
            </div>
            <ol className={s.msgs} aria-label="What the program does">
              {MSGS.map((m) => (
                <li
                  key={m.name}
                  className={s.msg}
                  data-row={m.row}
                  data-state={m.state}
                  data-past={t >= m.t ? "" : undefined}
                  data-end={m.t > 10 ? "" : undefined}
                  style={{ left: pct(m.t) }}
                >
                  <span className={s.glyph} aria-hidden="true" />
                  <span className={s.mname}>{m.name}</span>
                  <span className={s.mstate}>
                    {STATE_LABEL[m.state]} · {m.when}
                  </span>
                </li>
              ))}
            </ol>
            <div className={s.headTrack} aria-hidden="true" style={{ transform: `translateX(${(t / DAYS) * 100}%)` }}>
              <i className={s.beam} />
            </div>
          </div>

          <div className={s.foot}>
            <div className={s.ctrl}>
              <button type="button" onClick={toggle} aria-label={playing ? "Pause the fortnight" : t >= DAYS ? "Replay the fortnight" : "Play the fortnight"}>
                <span aria-hidden="true" className={playing ? s.icoPause : s.icoPlay} />
              </button>
              <button type="button" onClick={() => step(-1)} aria-label="Previous message">
                <span aria-hidden="true" className={s.icoPrev} />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next message">
                <span aria-hidden="true" className={s.icoNext} />
              </button>
            </div>
            <p className={s.sub}>
              {current ? (
                <>
                  <b>{current.name}</b>
                  <span className={s.subState} data-state={current.state}>
                    {STATE_LABEL[current.state]}
                  </span>
                  {current.rule}
                </>
              ) : (
                "Day 0. Nothing has happened yet, so nothing is sent."
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
