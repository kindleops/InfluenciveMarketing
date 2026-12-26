"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Still } from "../Opening";
import { byHand } from "../film";
import o from "../optic.module.css";
import g from "./gallery.module.css";

/*
 * The industries twice: as one run of names, and as a row of large prints
 * that runs off the edge, each with its name in the bare head of the
 * picture. Pointing at a name, or reaching it with Tab, brings its print to
 * the front; a mouse at rest while the page moves under it brings nothing.
 * The row scrolls by itself: a thumb, a trackpad, the arrow keys and Tab all
 * move it without script. The two buttons are for a mouse with one wheel.
 */
export type Print = { slug: string; name: string; still: string; light: "night" | "morning" };

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Gallery({ prints }: { prints: Print[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [end, setEnd] = useState<"start" | "end" | null>("start");
  /** The print whose name is pointed at. */
  const [held, setHeld] = useState<number | null>(null);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The name already on its way, so that a hand still moving over it does not start the wait again. */
  const aim = useRef<number | null>(null);
  useEffect(() => () => clearTimeout(wait.current), []);

  const read = useCallback(() => {
    const r = row.current!;
    setEnd(
      r.scrollLeft < 8
        ? "start"
        : r.scrollLeft > r.scrollWidth - r.clientWidth - 8
          ? "end"
          : null,
    );
  }, []);
  useEffect(() => {
    const r = row.current!;
    r.addEventListener("scroll", read, { passive: true });
    return () => r.removeEventListener("scroll", read);
  }, [read]);
  const go = (by: 1 | -1) => {
    const r = row.current!;
    const step =
      (r.children[1] as HTMLElement).offsetLeft -
      (r.children[0] as HTMLElement).offsetLeft;
    r.scrollBy({
      left: by * step * Math.max(1, Math.floor(r.clientWidth / step) - 1),
      behavior: calm() ? "auto" : "smooth",
    });
  };
  const bring = (i: number | null) => {
    if (aim.current === i) return;
    aim.current = i;
    clearTimeout(wait.current);
    // Crossing the names on the way to something else moves nothing.
    wait.current = setTimeout(() => {
      setHeld(i);
      const r = row.current!;
      if (i !== null) r.scrollTo({ left: (r.children[i] as HTMLElement).offsetLeft - parseFloat(getComputedStyle(r).paddingLeft), behavior: calm() ? "auto" : "smooth" });
    }, 140);
  };

  return (
    <div className={g.gallery}>
      <ul className={`${o.wrap} ${g.names}`} role="list" aria-label="Every industry" onPointerLeave={(e) => e.pointerType === "mouse" && bring(null)}>
        {prints.map((p, i) => (
          <li key={p.slug}>
            <Link href={`/industries/${p.slug}`} onPointerMove={(e) => byHand(e) && bring(i)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && bring(i)} onBlur={() => bring(null)}>
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
      <ul ref={row} className={g.row} role="list" aria-label="Every industry, in pictures" data-held={held !== null ? "" : undefined}>
        {prints.map((p, i) => (
          <li key={p.slug} data-light={p.light} data-on={held === i ? "" : undefined}>
            <Link href={`/industries/${p.slug}`}>
              <Still
                still={p.still}
                alt=""
                tall="all"
                first={i < 2}
                className={g.print}
              />
              <span className={g.name}>{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={`${o.wrap} ${g.keys}`}>
        {([-1, 1] as const).map((by) => (
          <button
            key={by}
            type="button"
            className={o.transport}
            aria-label={by < 0 ? "Earlier pictures" : "More pictures"}
            disabled={end === (by < 0 ? "start" : "end")}
            onClick={() => go(by)}
          >
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path
                d={by < 0 ? "M9 2.5 4.5 7 9 11.5" : "M5 2.5 9.5 7 5 11.5"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
