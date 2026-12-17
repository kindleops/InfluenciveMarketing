"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import { Mark } from "./Quernwood";
import s from "./positioning.module.css";

/*
 * "Positioning before pixels." The mill's messaging framework as a page of
 * its living guidelines: one position, said to three audiences, each with
 * the proof behind it, the words to use and avoid, and the line as it
 * appears on the surface that audience meets. When the page first comes
 * into view the second audience is chosen by itself; then it is the
 * visitor's.
 */

type Key = "home" | "kitchens" | "grocers";
const AUDIENCES: {
  key: Key;
  name: string;
  who: string;
  position: string;
  proof: string[];
  say: string[];
  avoid: string[];
  surface: string;
  line: string;
}[] = [
  {
    key: "home",
    name: "Home bakers",
    who: "Bakes most weekends, buys flour by the bag, reads the label.",
    position: "Flour milled the week you bake with it, from grain grown a day's drive away.",
    proof: ["Milling date printed on every bag", "Three Minnesota farms, each named", "Every recipe tested in the mill's bakery"],
    say: ["fresh-milled", "the farm's name", "milled on"],
    avoid: ["artisanal", "premium", "healthy"],
    surface: "On the bag",
    line: "Milled on Tuesday. Bake with it by spring.",
  },
  {
    key: "kitchens",
    name: "Restaurants",
    who: "Head baker or chef, orders weekly, needs the dough to behave.",
    position: "A local flour that behaves the same every week, with the numbers on every delivery.",
    proof: ["Protein and falling number on each lot", "Weekly delivery across the Twin Cities", "Custom blends from 200 lb"],
    say: ["lot", "protein", "consistent"],
    avoid: ["rustic", "homey", "hand-crafted"],
    surface: "On the menu",
    line: "Our bread starts with Quernwood rye, milled this week.",
  },
  {
    key: "grocers",
    name: "Grocers",
    who: "Category buyer for a regional chain, thinks in facings and turns.",
    position: "A local flour shoppers can read at a glance, in three sizes on one facing.",
    proof: ["Milling date on the front panel", "2, 5 and 25 lb on one shelf strip", "Tastings in store at launch"],
    say: ["local", "Minnesota", "milled on"],
    avoid: ["farm-to-table", "small-batch", "best"],
    surface: "On the shelf",
    line: "Milled 40 miles from this store.",
  },
];

export function Positioning() {
  const [on, setOn] = useState<Key>("home");
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => !touched.current && setOn("kitchens"), 1400);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  const pick = (k: Key) => {
    touched.current = true;
    setOn(k);
  };
  const cur = AUDIENCES.find((a) => a.key === on)!;
  const idx = AUDIENCES.indexOf(cur);

  return (
    <div ref={root} className={s.page}>
      <div className={s.top}>
        <span className={s.mark} aria-hidden="true">
          <Mark size={22} color="#3b2a20" />
        </span>
        <span className={s.crumb}>
          Brand guidelines <span aria-hidden="true">/</span> <b>Messaging</b>
        </span>
      </div>

      <p className={s.kicker}>The position</p>
      <p className={s.core}>The flour you can trace to a farm and a milling date.</p>

      <div className={s.tabs} role="radiogroup" aria-label="Audience">
        {AUDIENCES.map((a, i) => (
          <button
            key={a.key}
            type="button"
            role="radio"
            aria-checked={on === a.key}
            tabIndex={on === a.key ? 0 : -1}
            className={s.tab}
            onClick={() => pick(a.key)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (i + d + AUDIENCES.length) % AUDIENCES.length;
              pick(AUDIENCES[n].key);
              (e.currentTarget.parentElement?.children[n] as HTMLButtonElement | undefined)?.focus();
            }}
          >
            {a.name}
          </button>
        ))}
        <span className={s.rule} style={{ "--n": idx } as React.CSSProperties} aria-hidden="true" />
      </div>

      <div className={s.body} key={on} aria-live="polite">
        <p className={s.who}>{cur.who}</p>
        <p className={s.position}>{cur.position}</p>
        <div className={s.cols}>
          <div>
            <p className={s.label}>Why they choose it</p>
            <ul className={s.proof}>
              {cur.proof.map((p, i) => (
                <li key={p} style={{ "--i": i } as React.CSSProperties}>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className={s.words}>
            <div>
              <p className={s.label}>Say</p>
              <ul className={s.say}>
                {cur.say.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className={s.label}>Avoid</p>
              <ul className={s.avoid}>
                {cur.avoid.map((w) => (
                  <li key={w}>
                    <s>{w}</s>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <figure className={s.surface}>
          <figcaption>{cur.surface}</figcaption>
          <blockquote>{cur.line}</blockquote>
        </figure>
      </div>
    </div>
  );
}
