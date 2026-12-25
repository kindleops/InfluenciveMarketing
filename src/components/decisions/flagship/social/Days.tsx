"use client";

import Link from "next/link";
import { useRef } from "react";
import o from "@/components/optic/optic.module.css";
import s from "./days.module.css";

type Day = { href: string; name: string; business: string; picture: string };

/** Six photographs in one row, two and a bit at a time. The row scrolls by hand, by keyboard and by the two buttons. */
export function Days({ title, lead, days }: { title: string; lead: string; days: Day[] }) {
  const row = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = row.current;
    const step = el?.children[1] ? (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft : 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: dir * step, behavior: still ? "instant" : "smooth" });
  };
  return (
    <>
      <div className={`${o.wrap} ${s.head}`}>
        <h2 id="days-title" className={o.headline}>
          {title}
        </h2>
        <p className={o.body}>{lead}</p>
        <div className={s.hands}>
          {([-1, 1] as const).map((dir) => (
            <button key={dir} type="button" className={o.transport} aria-label={dir < 0 ? "Earlier days" : "More days"} onClick={() => move(dir)}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={dir < 0 ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <ul ref={row} role="list" className={s.row}>
        {days.map((d) => (
          <li key={d.href}>
            <Link href={d.href}>
              <span className={s.frame}>
                <img src={d.picture} alt="" width={960} height={640} loading="lazy" decoding="async" />
              </span>
              <b className={o.title}>{d.name}</b>
              <span className={o.small}>{d.business}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
