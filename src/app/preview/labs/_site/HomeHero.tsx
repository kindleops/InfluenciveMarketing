"use client";

import Link from "next/link";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import s from "./home.module.css";

/* The Labs front door: the founder's line set with the Founding Collection's
   own width-axis headline (move the pointer across it), and the rooms of Labs
   with real counts from the catalogue. */

export function HomeHero({ counts }: { counts: { label: string; href: string; n: number; line: string }[] }) {
  const open = () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  return (
    <section className={s.hero} aria-labelledby="labs-title">
      <div className={s.heroField} aria-hidden="true" />
      <div className={s.heroInner}>
        <p className={s.heroKicker}>Ascervon Labs · free resources for people who build</p>
        <h1 id="labs-title" className={s.srOnly}>
          Ascervon Labs: create, explore, build
        </h1>
        <div className={s.heroLines} aria-hidden="true">
          <WidthAxisHeadline as="p" text="Create." trigger="pointer" to={{ width: 118, weight: 800 }} peakWidth={62} className={s.heroLine} />
          <WidthAxisHeadline as="p" text="Explore." trigger="pointer" to={{ width: 118, weight: 800 }} peakWidth={62} className={s.heroLine} />
          <WidthAxisHeadline as="p" text="Build." trigger="pointer" to={{ width: 118, weight: 800 }} peakWidth={62} className={s.heroLine} />
        </div>
        <div className={s.heroSide}>
          <p className={s.heroStatement}>
            Components, brand systems, tools and experiments, made to the standard Ascervon delivers to clients. Free to use, with the source.
          </p>
          <button type="button" className={s.heroSearch} onClick={open}>
            <span>Search Labs</span>
            <kbd>Ctrl K</kbd>
          </button>
          <ul className={s.rooms}>
            {counts.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className={s.room}>
                  <span className={s.roomN}>{c.n}</span>
                  <span className={s.roomLabel}>{c.label}</span>
                  <span className={s.roomLine}>{c.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
