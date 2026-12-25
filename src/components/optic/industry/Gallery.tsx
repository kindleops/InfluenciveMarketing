"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Still } from "../Opening";
import o from "../optic.module.css";
import g from "./gallery.module.css";

/*
 * The industries as a row of large prints that runs off the edge. The row
 * scrolls by itself: a thumb, a trackpad, the arrow keys and Tab all move it
 * without script. The two buttons are for a mouse with one wheel.
 */
export type Print = { slug: string; name: string; still: string };

export function Gallery({ prints }: { prints: Print[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [end, setEnd] = useState<"start" | "end" | null>("start");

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
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <div className={g.gallery}>
      <ul ref={row} className={g.row} role="list" aria-label="Industries">
        {prints.map((p, i) => (
          <li key={p.slug}>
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
