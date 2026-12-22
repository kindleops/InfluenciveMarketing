"use client";

import { useEffect, useRef, useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop, GlowFrame } from "@/components/premium/Premium";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { HeroData } from "../types";
import s from "./service-social-media.module.css";

/*
 * Social: a lit, warm studio set into the dark site. Three per-channel cuts of
 * one creative stand fanned at the centre, with the headline reading across
 * them; the brief they were cut from sits on the desk, and the week's
 * calendar below publishes nothing until someone approves it. Example data.
 */

type Slot = { day: string; cut: string; tone: "reel" | "feed" | "pro"; time: string; state: "approved" | "pending" | "changes"; note?: string };

const WEEK: Slot[] = [
  { day: "Mon", cut: "Feed 4:5", tone: "feed", time: "12:00", state: "approved" },
  { day: "Tue", cut: "Reel 9:16", tone: "reel", time: "18:00", state: "pending" },
  { day: "Thu", cut: "LinkedIn 1:1", tone: "pro", time: "08:30", state: "changes", note: "Proof line too small" },
  { day: "Fri", cut: "Reel, second cut", tone: "reel", time: "17:00", state: "pending" },
];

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

/** Split a line near its middle word boundary, so it can be set either side of the phones. */
function halves(line: string): [string, string] {
  const w = line.split(" ");
  if (w.length < 2) return [line, ""];
  let best = 1;
  let diff = Infinity;
  for (let i = 1; i < w.length; i++) {
    const d = Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length);
    if (d < diff) [best, diff] = [i, d];
  }
  return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
}

function Phones() {
  return (
    <div className={s.fan} role="img" aria-label="Three cuts of one creative: a vertical reel, a 4:5 feed post and a square LinkedIn post, all carrying the line “Packs into its own pocket.”">
      <div className={s.phone} data-p="reel">
        <div className={s.screen}>
          <div className={s.segs}>
            <i />
            <i />
            <i />
          </div>
          <div className={s.artReel}>
            <span className={s.sun} />
            <span className={s.hill} />
          </div>
          <p className={s.over}>Packs into its own pocket.</p>
          <span className={s.chip}>Reel · 0:15</span>
        </div>
      </div>
      <div className={s.phone} data-p="feed">
        <div className={s.screen}>
          <div className={s.acct}>
            <i />
            <span>example.studio</span>
          </div>
          <div className={s.artFeed}>
            <span className={s.sun} />
            <span className={s.hill} />
            <b>Packs into its own pocket.</b>
          </div>
          <div className={s.acts}>
            <i />
            <i />
            <i />
          </div>
          <span className={s.cap1} />
          <span className={s.cap2} />
          <span className={s.chip}>Feed · 4:5</span>
        </div>
      </div>
      <div className={s.phone} data-p="pro">
        <div className={s.screen}>
          <div className={s.acct}>
            <i />
            <span>Example Studio</span>
          </div>
          <span className={s.cap1} />
          <span className={s.cap2} />
          <div className={s.artPro}>
            <b>Weighs less than a water bottle.</b>
            <span>Packs into its own pocket.</span>
          </div>
          <span className={s.chip}>LinkedIn · 1:1</span>
        </div>
      </div>
    </div>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const reduced = useReducedMotion();
  const [approved, setApproved] = useState<Set<string>>(() => new Set(["Mon"]));
  const [a, b] = halves(data.title[0]);
  const count = WEEK.filter((w) => approved.has(w.day)).length;

  const flip = (day: string) =>
    setApproved((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero} style={HERO_SERIFS} data-live={inView && !reduced ? "" : undefined}>
      <Backdrop lightTop="46%" />
      <div className={s.wrap}>
        <HeroCrumbs crumbs={data.crumbs} />

        <GlowFrame className={s.glow}>
        <div className={s.studio}>
          <h1 id="page-title" className={s.title}>
            <span className={s.ta}>{a}</span> <span className={s.tb}>{b}</span> <span className={s.l2}>{data.title[1]}</span>
          </h1>

          <Phones />

          <aside className={s.brief} aria-label="The creative brief">
            <p className={s.briefHead}>
              <span>Brief 07</span>
              <span>Example</span>
            </p>
            <p className={s.briefTitle}>Trail shell, spring launch</p>
            <dl>
              <div>
                <dt>For</dt>
                <dd>Weekend hikers who pack light</dd>
              </div>
              <div>
                <dt>One line</dt>
                <dd>Packs into its own pocket.</dd>
              </div>
              <div>
                <dt>Proof</dt>
                <dd>Weighs less than a water bottle</dd>
              </div>
              <div>
                <dt>Cuts</dt>
                <dd>Reel 9:16 · Feed 4:5 · LinkedIn 1:1</dd>
              </div>
            </dl>
          </aside>

          <div className={s.copy}>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow className={s.inkBtn}>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary" className={s.lineBtn}>
                  {data.secondary.label}
                </Button>
              )}
            </div>
          </div>

          <div className={s.cal}>
            <p className={s.calHead}>
              <span>This week · publishing</span>
              <span aria-live="polite">
                {count} of {WEEK.length} approved · nothing publishes without approval
              </span>
            </p>
            <ol className={s.days}>
              {WEEK.map((w) => {
                const ok = approved.has(w.day);
                const state = w.state === "changes" ? "changes" : ok ? "approved" : "pending";
                return (
                  <li key={w.day} className={s.slot} data-tone={w.tone} data-state={state}>
                    <span className={s.day}>{w.day}</span>
                    <span className={s.cut}>
                      {w.cut}
                      <small>
                        {state === "approved" ? `Scheduled ${w.time}` : state === "changes" ? `Changes requested: ${w.note}` : `Held for approval · ${w.time}`}
                      </small>
                    </span>
                    {w.state === "pending" && (
                      <button type="button" className={s.approve} aria-pressed={ok} onClick={() => flip(w.day)} aria-label={`${ok ? "Withdraw approval for" : "Approve"} ${w.day} ${w.cut}`}>
                        {ok ? "Approved" : "Approve"}
                      </button>
                    )}
                    {w.state !== "pending" && <span className={s.lock} aria-hidden="true" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        </GlowFrame>
      </div>
    </section>
  );
}
