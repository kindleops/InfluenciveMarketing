"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { HeroData } from "../types";
import s from "./service-ai-automation.module.css";

/*
 * Five acts, one inbox. The same eight requests are sorted, split between a
 * rule and a model, acted on and closed. Cards move with transforms in
 * container units (desktop space 100 x 27, phone space 100 x 106), so the
 * story never shifts the layout around it.
 */

type Via = "rule" | "model";
const ITEMS: {
  from: string;
  subj: string;
  cat: string;
  via: Via;
  act: string;
}[] = [
  {
    from: "ap@vendor.example.com",
    subj: "Invoice #882 attached",
    cat: "Invoice",
    via: "rule",
    act: "Matched to PO 4471, posted to AP",
  },
  {
    from: "j.ito@example.com",
    subj: "Can’t log in again",
    cat: "Access",
    via: "rule",
    act: "Reset link sent",
  },
  {
    from: "m.reyes@example.com",
    subj: "Third late order this month. Really?",
    cat: "Complaint",
    via: "model",
    act: "Reply drafted, a person approves",
  },
  {
    from: "noreply@example.com",
    subj: "Out of office until Monday",
    cat: "Auto-reply",
    via: "rule",
    act: "Archived",
  },
  {
    from: "legal@client.example.com",
    subj: "Does clause 7 cover data you host?",
    cat: "Contract",
    via: "model",
    act: "Clause cited, sent to legal",
  },
  {
    from: "sam@example.com",
    subj: "Re: Re: order 1043",
    cat: "Duplicate",
    via: "rule",
    act: "Merged into #1043",
  },
  {
    from: "pat@example.com",
    subj: "Could delivery move to the week after?",
    cat: "Change",
    via: "model",
    act: "New date read, order updated",
  },
  {
    from: "billing@example.com",
    subj: "Receipt for subscription",
    cat: "Receipt",
    via: "rule",
    act: "Filed to finance",
  },
];
const ACTS = [
  {
    name: "Inbox",
    cap: "Eight requests land in one shared inbox. Nobody owns them yet.",
  },
  {
    name: "Classify",
    cap: "Each request gets a type: invoice, access, complaint, contract and the rest.",
  },
  {
    name: "Route",
    cap: "Five match a fixed pattern, so a rule takes them. Three need reading, so only those go to a model.",
  },
  {
    name: "Act",
    cap: "Rules act at once. The model reads and drafts; anything sent to a customer waits for a person.",
  },
  {
    name: "Close",
    cap: "All eight closed and logged. The model ran three times, not eight.",
  },
];
const LAST = ACTS.length - 1;

const PILE: [number, number, number][] = [
  [31, 4, -5],
  [38, 8, 4],
  [33, 12, -2],
  [45, 3, 6],
  [41, 13, -7],
  [48, 9, 3],
  [36, 17, 2],
  [47, 17, -4],
];
const PILE_M: [number, number, number][] = [
  [6, 12, -5],
  [42, 22, 4],
  [12, 36, -3],
  [46, 6, 6],
  [26, 52, -6],
  [50, 44, 3],
  [4, 70, 2],
  [40, 78, -4],
];
const lanePos = (n: number) => ITEMS.slice(0, n).filter((x) => x.via === ITEMS[n].via).length;

/** Where card n sits in act a: [x, y, rotate, scale] for desktop then phone. */
function at(n: number, a: number): { d: number[]; m: number[] } {
  const k = lanePos(n);
  const model = ITEMS[n].via === "model";
  if (a === 0) return { d: [...PILE[n], 1], m: [...PILE_M[n], 1] };
  if (a === 1)
    return {
      d: [13 + (n % 4) * 19, 4 + Math.floor(n / 4) * 8.5, 0, 1],
      m: [2 + (n % 2) * 50, 8 + Math.floor(n / 2) * 20, 0, 1],
    };
  if (a < 4)
    return {
      d: [19 + k * 16, model ? 14.5 : 4, 0, 1],
      m: [2 + (k % 2) * 50, (model ? 69 : 7) + Math.floor(k / 2) * 18, 0, 1],
    };
  return { d: [86, 20, 0, 0.3], m: [27, 80, 0, 0.3] };
}

export default function Hero({ data }: { data: HeroData }) {
  // Reduced motion holds the last act and never autoplays.
  const reduced = useReducedMotion();
  const [picked, setA] = useState<number | null>(null);
  const [play, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const a = picked ?? (reduced ? LAST : 0);
  const playing = play && !reduced;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.2,
    });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const t = window.setTimeout(() => setA((a + 1) % ACTS.length), a === LAST ? 5200 : 3400);
    return () => window.clearTimeout(t);
  }, [a, playing, inView]);

  const go = (n: number) => {
    setPlaying(false);
    setA(n);
  };
  const [head, tail] = [data.title[0], data.title[1]];
  const byRule = ITEMS.filter((x) => x.via === "rule");
  const byModel = ITEMS.filter((x) => x.via === "model");

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero} data-act={a}>
      <div className={s.top}>
        <HeroCrumbs crumbs={data.crumbs} />
        <p className={s.sim}>Simulation · example inbox · eight fictional requests</p>
      </div>

      <div className={s.screen}>
        <div className={s.stage} role="img" aria-label={`Act ${a + 1} of 5, ${ACTS[a].name}: ${ACTS[a].cap}`}>
          <p className={s.inboxLabel} aria-hidden="true">
            Shared inbox · 8 unread
          </p>
          <p className={`${s.lane} ${s.laneRule}`} aria-hidden="true">
            <b>Rule</b> fixed pattern, no model · 5
          </p>
          <p className={`${s.lane} ${s.laneModel}`} aria-hidden="true">
            <b>Model</b> needs reading · 3
          </p>

          {ITEMS.map((it, n) => {
            const p = at(n, a);
            const style = {
              "--x": p.d[0],
              "--y": p.d[1],
              "--r": `${p.d[2]}deg`,
              "--s": p.d[3],
              "--mx": p.m[0],
              "--my": p.m[1],
              "--mr": `${p.m[2]}deg`,
              "--ms": p.m[3],
              "--i": n,
            } as CSSProperties;
            return (
              <div key={it.subj} className={s.card} style={style} data-via={it.via} aria-hidden="true">
                <p className={s.from}>{it.from}</p>
                <p className={s.subj}>{a >= 3 ? it.act : it.subj}</p>
                <p className={s.chips}>
                  <span className={s.cat}>{it.cat}</span>
                  <span className={s.via}>{it.via === "rule" ? "Rule" : "Model"}</span>
                </p>
              </div>
            );
          })}

          <div className={s.ledger} aria-hidden="true">
            <p className={s.sum}>
              <b>8</b> closed
              <span>
                5 by rule · 3 by model
                <br />3 model calls, not 8
              </span>
            </p>
            {[byRule, byModel].map((list, k) => (
              <ul key={k} className={s.col} data-via={k ? "model" : "rule"}>
                <li className={s.colHead}>{k ? "Closed by the model" : "Closed by a rule"}</li>
                {list.map((x) => (
                  <li key={x.cat}>
                    <span>✓ {x.cat}</span> {x.act}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <p className={s.caption} aria-live={playing ? "off" : "polite"}>
          <span>
            {String(a + 1).padStart(2, "0")} {ACTS[a].name}
          </span>
          {ACTS[a].cap}
        </p>
      </div>

      <div className={s.controls}>
        <ol className={s.acts}>
          {ACTS.map((x, n) => (
            <li key={x.name}>
              <button type="button" onClick={() => go(n)} aria-current={n === a ? "step" : undefined} aria-label={`Act ${n + 1}: ${x.name}`}>
                <span>{String(n + 1).padStart(2, "0")}</span>
                <em>{x.name}</em>
                <i
                  style={{
                    animationPlayState: playing && inView && n === a ? "running" : "paused",
                  }}
                />
              </button>
            </li>
          ))}
        </ol>
        <div className={s.transport}>
          {!reduced && (
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
              {playing ? "Pause" : "Play"}
            </button>
          )}
          <button type="button" onClick={() => go(Math.min(a + 1, LAST))} disabled={a === LAST}>
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setA(0);
              setPlaying(!reduced);
            }}
          >
            Replay
          </button>
        </div>
      </div>

      <div className={s.copy}>
        <h1 id="page-title" className={s.title}>
          <span className={s.l1}>{head}</span>{" "}
          <span className={s.l2}>
            {tail.split(/(model|rule)/).map((t, k) =>
              t === "model" || t === "rule" ? (
                <span key={k} className={s.mark} data-via={t}>
                  {t}
                </span>
              ) : (
                t
              ),
            )}
          </span>
        </h1>
        <div className={s.side}>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.cta}>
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
    </section>
  );
}
