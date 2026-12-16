"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FeedTrio, HesperDisc, StoryGolden, StoryStill } from "./artwork";
import s from "./board.module.css";

/*
 * The paid media page's demonstration: a creative review for a fictional
 * drinks brand. Three ads in their real formats, what each costs per
 * purchase, and where the daily budget sits. Three stages show the work:
 * launch on equal budgets, learn which ad earns its spend, scale the winner.
 *
 * The first frame (Launch) is complete in the server HTML. When the board is
 * first seen it moves once to Learn; after that the visitor is in control.
 * Reduced motion: nothing moves on its own and changes are immediate.
 */

type Stage = "launch" | "learn" | "scale";
type Slot = "story" | "feed" | "search";

type Line = { spend: number; cost: number | null; tag?: string };

const STAGES: { id: Stage; label: string; budget: number; cost: number; note: string; lines: Record<Slot, Line> }[] = [
  {
    id: "launch",
    label: "Launch",
    budget: 1200,
    cost: 31.25,
    note: "Week one. Three ads, the same budget behind each.",
    lines: { story: { spend: 400, cost: 46.9 }, feed: { spend: 400, cost: 24.6 }, search: { spend: 400, cost: 29.5 } },
  },
  {
    id: "learn",
    label: "Learn",
    budget: 1200,
    cost: 27.4,
    note: "Week three. The story cost nearly twice the feed post. Its budget moved, and a new cut went live.",
    lines: { story: { spend: 160, cost: null, tag: "New cut" }, feed: { spend: 640, cost: 25.1 }, search: { spend: 400, cost: 28.8 } },
  },
  {
    id: "scale",
    label: "Scale",
    budget: 1800,
    cost: 26.5,
    note: "Week six. The new story holds its cost, so the daily budget goes up by half.",
    lines: { story: { spend: 520, cost: 26.3 }, feed: { spend: 860, cost: 25.9 }, search: { spend: 420, cost: 28.1, tag: "New headline" } },
  },
];

const SLOTS: { id: Slot; name: string }[] = [
  { id: "story", name: "Story" },
  { id: "feed", name: "Feed post" },
  { id: "search", name: "Search ad" },
];

/** The widest bar: a little above the largest daily spend on the board. */
const BAR_MAX = 900;

const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const cents = (n: number) => `$${n.toFixed(2)}`;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A figure that settles on its new value in under half a second. */
function Settle({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    const ms = reducedMotion() ? 0 : 420;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = ms === 0 ? 1 : Math.min(1, (now - t0) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = start + (value - start) * eased;
      from.current = v;
      setShown(p === 1 ? value : v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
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
      <p className={s.desc}>Yuzu, blood orange and pink grapefruit, sparkling and unsweetened. Free delivery on a mixed case of twelve.</p>
      <p className={s.sitelinks}>
        <span>Mixed case</span>
        <span>Subscribe</span>
        <span>Find a shop</span>
      </p>
    </div>
  );
}

export function CreativeBoard() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [stage, setStage] = useState<Stage>("launch");
  const [shown, setShown] = useState<Slot>("story");
  const touched = useRef(false);
  const root = useRef<HTMLElement>(null);

  // Seen for the first time: move once from Launch to Learn.
  useEffect(() => {
    const el = root.current;
    if (!el || reducedMotion()) return;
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

  return (
    <section ref={root} className={s.board} aria-label="Creative review for Hesper" data-board="" data-stage={stage}>
      <header className={s.top}>
        <p className={s.brand}>
          <span className={s.wordmark}>HESPER</span>
          <span className={s.campaign}>Summer launch</span>
        </p>
        <p className={s.total}>
          <span className="sr-only">All three ads: </span>
          <span>
            <Settle value={now.budget} format={dollars} /> a day
          </span>
          <span>
            <Settle value={now.cost} format={cents} /> per purchase
          </span>
        </p>
      </header>

      <fieldset className={s.stages} onPointerDown={() => (touched.current = true)} onKeyDown={() => (touched.current = true)}>
        <legend className="sr-only">Campaign stage</legend>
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
      </fieldset>

      <div className={s.ads}>
        {SLOTS.map((slot) => {
          const line = now.lines[slot.id];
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
                  <span className={s.name}>{slot.name}</span>
                  <span className={s.spend}>
                    <Settle value={line.spend} format={dollars} /> a day
                  </span>
                </p>
                <div className={s.bar} aria-hidden="true">
                  <span style={{ transform: `scaleX(${line.spend / BAR_MAX})` }} />
                </div>
                <p className={s.cost}>
                  {line.cost === null ? (
                    <span>Still learning</span>
                  ) : (
                    <span>
                      <b>
                        <Settle value={line.cost} format={cents} />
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
                {slot.id === "story" && (newCut ? <StoryGolden uid={`${uid}d`} /> : <StoryStill uid={`${uid}e`} />)}
                {slot.id === "feed" && <FeedTrio uid={`${uid}f`} />}
                {slot.id === "search" && (
                  <svg viewBox="0 0 24 24" width="22" height="22" focusable="false">
                    <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <p className={s.note} aria-live="polite">
        {now.note}
      </p>
    </section>
  );
}
