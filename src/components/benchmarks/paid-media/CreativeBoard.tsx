"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FeedTrio, HesperDisc, StoryGolden, StoryStill } from "./artwork";
import s from "./board.module.css";

/*
 * The paid media page's demonstration: a creative review for a fictional
 * drinks brand. Three ads in their real formats, what each costs per
 * purchase, and how the daily budget is split between them. Three weeks of
 * the campaign show the work: equal budgets in week 1, the weak ad recut and
 * its money moved by week 3, the budget raised by week 6.
 *
 * `start` is the week the server HTML shows. The hero renders the board
 * twice (HeroBoard.tsx): from week 1 for visitors who see motion, and from
 * week 3 (the result, not the starting point) for reduced motion and no
 * scripting, so each first frame is already the right one.
 *
 * From week 1, when the board is first seen it moves once to week 3; after
 * that the visitor is in control. Reduced motion: nothing moves on its own
 * and changes are immediate.
 */

export type Stage = "launch" | "learn" | "scale";
type Slot = "story" | "feed" | "search";

type Line = { spend: number; cost: number | null; tag?: string };

const STAGES: { id: Stage; label: string; budget: number; cost: number; note: string; lines: Record<Slot, Line> }[] = [
  {
    id: "launch",
    label: "Week 1",
    budget: 1200,
    cost: 31.25,
    note: "Three ads, the same budget behind each.",
    lines: { story: { spend: 400, cost: 46.9 }, feed: { spend: 400, cost: 24.6 }, search: { spend: 400, cost: 29.5 } },
  },
  {
    id: "learn",
    label: "Week 3",
    budget: 1200,
    cost: 27.4,
    note: "The story cost nearly twice the feed post. Its budget moved, and a new cut went live.",
    lines: { story: { spend: 160, cost: null, tag: "New cut" }, feed: { spend: 640, cost: 25.1 }, search: { spend: 400, cost: 28.8 } },
  },
  {
    id: "scale",
    label: "Week 6",
    budget: 1800,
    cost: 26.5,
    note: "The new story holds its cost, so the daily budget goes up by half.",
    lines: { story: { spend: 520, cost: 26.3 }, feed: { spend: 860, cost: 25.9 }, search: { spend: 420, cost: 28.1, tag: "New headline" } },
  },
];

const SLOTS: { id: Slot; name: string }[] = [
  { id: "story", name: "Story" },
  { id: "feed", name: "Feed post" },
  { id: "search", name: "Search ad" },
];

const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const cents = (n: number) => `$${n.toFixed(2)}`;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A figure that settles on its new value. It waits `delay` ms, so it counts
 * once its ad's new creative has landed rather than before, then eases in
 * 300ms. Reduced motion: the new value at once.
 */
function Settle({ value, format, delay = 0 }: { value: number; format: (n: number) => string; delay?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    const still = reducedMotion();
    const ms = still ? 0 : 300;
    const t0 = performance.now() + (still ? 0 : delay);
    let raf = 0;
    const tick = (now: number) => {
      // Frames before t0 (the delay, or a first frame stamped before it) hold the start value; never run backwards.
      const p = ms === 0 ? 1 : Math.min(1, Math.max(0, (now - t0) / ms));
      const eased = 1 - Math.pow(1 - p, 3);
      const v = start + (value - start) * eased;
      from.current = v;
      setShown(p === 1 ? value : v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, delay]);
  return <>{format(shown)}</>;
}

function SearchAd({ winner }: { winner: boolean }) {
  return (
    <div className={s.search}>
      <div className={s.query}>
        <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" focusable="false">
          <circle cx="5.5" cy="5.5" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8.6 8.6 12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <span>sparkling water no sugar</span>
      </div>
      <p className={s.sponsored}>Sponsored</p>
      <div className={s.site}>
        <HesperDisc />
        <span>
          <b>Hesper</b>
          <i>hesper.example › citrus</i>
        </span>
      </div>
      <p className={s.headline}>
        <span data-on={winner ? undefined : ""}>Hesper Sparkling Citrus | No Sugar, Real Peel</span>
        <span data-on={winner ? "" : undefined} aria-hidden={winner ? undefined : true}>
          Golden Hour, Canned | Hesper Sparkling Citrus
        </span>
      </p>
      <p className={s.desc}>Yuzu, blood orange and pink grapefruit. No sugar, delivered by the case.</p>
      <p className={s.sitelinks}>
        <span>Mixed case of twelve</span>
        <span>Find a shop</span>
      </p>
    </div>
  );
}

/** The search ad at thumbnail size: a results card in miniature, not an icon. */
function SearchThumb() {
  return (
    <svg viewBox="0 0 48 60" className={s.art} focusable="false">
      <rect width="48" height="60" fill="#fff" />
      <rect x="5" y="6" width="38" height="7" rx="3.5" fill="none" stroke="rgb(27 23 20 / 0.18)" />
      <rect x="5" y="19" width="13" height="2.4" rx="1.2" fill="#1b1714" />
      <circle cx="7.5" cy="27" r="2.5" fill="#2c1730" />
      <rect x="12" y="25.8" width="16" height="2.4" rx="1.2" fill="rgb(27 23 20 / 0.45)" />
      <rect x="5" y="33" width="38" height="3" rx="1.5" fill="#1a3ea8" />
      <rect x="5" y="38.5" width="24" height="3" rx="1.5" fill="#1a3ea8" />
      <rect x="5" y="45" width="36" height="2" rx="1" fill="rgb(27 23 20 / 0.3)" />
      <rect x="5" y="49" width="28" height="2" rx="1" fill="rgb(27 23 20 / 0.3)" />
    </svg>
  );
}

export function CreativeBoard({ start = "launch" }: { start?: Stage }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [stage, setStage] = useState<Stage>(start);
  const [shown, setShown] = useState<Slot>("story");
  const touched = useRef(false);
  const root = useRef<HTMLElement>(null);

  // Seen for the first time: move once from week 1 to week 3. With reduced
  // motion there is no move to watch, so the board starts on the result.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reducedMotion()) {
      if (!touched.current) setStage("learn");
      return;
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) setStage("learn");
        }, 700);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const now = STAGES.find((x) => x.id === stage)!;
  const newCut = stage !== "launch";
  // Where each ad's share of the day's budget starts along the stacked bar.
  const shares = SLOTS.map((slot, i) => ({
    id: slot.id,
    x: SLOTS.slice(0, i).reduce((sum, prev) => sum + now.lines[prev.id].spend, 0) / now.budget,
    w: now.lines[slot.id].spend / now.budget,
  }));

  return (
    <section ref={root} className={s.board} aria-label="Creative review for Hesper" data-board="" data-stage={stage}>
      <p className={s.brand}>
        <span className={s.wordmark}>HESPER</span>
        <span className={s.campaign}>Summer launch</span>
      </p>

      <fieldset className={s.stages} onPointerDown={() => (touched.current = true)} onKeyDown={() => (touched.current = true)}>
        <legend className="sr-only">Campaign week</legend>
        {STAGES.map((x) => (
          <label key={x.id} className={s.stage}>
            <input
              type="radio"
              name={`${uid}-stage`}
              value={x.id}
              checked={stage === x.id}
              onChange={() => {
                touched.current = true;
                setStage(x.id);
              }}
            />
            <span>{x.label}</span>
          </label>
        ))}
        {/*
          The filled week: a dark copy of the control, clipped to one week and
          sliding to the next. Each label is drawn on both layers, so whatever
          part of a word the fill covers is light and the rest is dark, and no
          label is ever blank mid-move.
        */}
        <span className={s.glide} aria-hidden="true" style={{ ["--i" as string]: STAGES.findIndex((x) => x.id === stage) }}>
          {STAGES.map((x) => (
            <span key={x.id}>{x.label}</span>
          ))}
        </span>
      </fieldset>

      <div className={s.ads}>
        {SLOTS.map((slot, i) => {
          const line = now.lines[slot.id];
          // Each ad's figures count once its creative has landed, 40ms after the ad before it.
          const delay = 100 + i * 40;
          return (
            <div key={slot.id} className={s.ad} data-slot={slot.id} data-shown={shown === slot.id ? "" : undefined} role="group" aria-label={slot.name}>
              <div className={s.frame}>
                {slot.id === "story" && (
                  <div className={s.story}>
                    <div className={s.cut} data-on={newCut ? undefined : ""} aria-hidden={newCut ? true : undefined}>
                      <StoryStill uid={`${uid}a`} />
                    </div>
                    <div className={s.cut} data-on={newCut ? "" : undefined} aria-hidden={newCut ? undefined : true}>
                      <StoryGolden uid={`${uid}b`} />
                    </div>
                  </div>
                )}
                {slot.id === "feed" && (
                  <div className={s.feed}>
                    <FeedTrio uid={`${uid}c`} />
                  </div>
                )}
                {slot.id === "search" && <SearchAd winner={stage === "scale"} />}
              </div>
              <div className={s.perf}>
                <p className={s.perfTop}>
                  <span className={s.name}>
                    <span className={s.swatch} data-slot={slot.id} aria-hidden="true" />
                    {slot.name}
                  </span>
                  <span className={s.spend}>
                    <Settle value={line.spend} format={dollars} delay={delay} /> a day
                  </span>
                </p>
                <p className={s.cost}>
                  {line.cost === null ? (
                    <span>Still learning</span>
                  ) : (
                    <span>
                      <b>
                        <Settle value={line.cost} format={cents} delay={delay} />
                      </b>{" "}
                      per purchase
                    </span>
                  )}
                  {line.tag && <i>{line.tag}</i>}
                </p>
              </div>
            </div>
          );
        })}

        <fieldset className={s.rail}>
          <legend className="sr-only">Ad shown</legend>
          {SLOTS.map((slot) => (
            <label key={slot.id} className={s.thumb} data-slot={slot.id}>
              <input type="radio" name={`${uid}-shown`} value={slot.id} checked={shown === slot.id} onChange={() => setShown(slot.id)} aria-label={slot.name} />
              <span aria-hidden="true">
                {slot.id === "story" && (newCut ? <StoryGolden uid={`${uid}d`} quiet /> : <StoryStill uid={`${uid}e`} quiet />)}
                {slot.id === "feed" && <FeedTrio uid={`${uid}f`} quiet />}
                {slot.id === "search" && <SearchThumb />}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.budget}>
        <span className={s.budgetLabel}>Daily budget</span>
        <div className={s.stack} aria-hidden="true">
          {shares.map((x) => (
            <span key={x.id} data-slot={x.id} style={{ transform: `translateX(${(x.x * 100).toFixed(3)}%) scaleX(${x.w.toFixed(4)})` }} />
          ))}
          {shares.slice(1).map((x) => (
            <i key={x.id} style={{ transform: `translateX(${(x.x * 100).toFixed(3)}%)` }} />
          ))}
        </div>
        <span className={s.budgetSum}>
          <Settle value={now.budget} format={dollars} delay={60} /> a day
        </span>
      </div>

      <p className={s.note} aria-live="polite">
        {/* Keyed by week so the new sentence eases in with the rest of the change. */}
        <span key={stage}>{now.note}</span>
      </p>
      <p className={s.total}>
        <span className="sr-only">All three ads: </span>
        <Settle value={now.cost} format={cents} delay={180} /> per purchase
      </p>
    </section>
  );
}
