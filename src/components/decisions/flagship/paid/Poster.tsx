import { Art } from "./Art";
import type { LineResult } from "./model";
import type { Account, Line } from "./types";
import s from "./paid.module.css";

/** How many times the same person has seen a picture ad by now. */
export const seen = (age: number) => Math.round(2 + age * 1.4);

/** One ad, as big as its money. Set to fill whatever box the wall gives it. */
export function Poster({ a, l, r, i }: { a: Account; l: Line; r: Pick<LineResult, "art" | "struck">; i: number }) {
  if (l.kind === "search" && l.ad) {
    const q = l.terms?.find((t) => t.books)?.q ?? l.ad.head;
    return (
      <span className={s.ad} data-ad="search" data-tone={i % 2 ? "paper" : "deep"}>
        <span className={s.query}>
          {[q, ...(l.terms ?? []).map((t) => t.q).filter((x) => x !== q)].map((x) => (
            <span key={x} data-off={r.struck.includes(x) ? "" : undefined}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <i>{x}</i>
            </span>
          ))}
        </span>
        <span className={s.spine}>{q}</span>
        <span className={s.adWords}>
          <span className={s.sponsored}>
            Sponsored <i>{l.ad.url}</i>
          </span>
          <span className={s.adHead}>{l.ad.head}</span>
          <span className={s.adText}>{l.ad.text}</span>
        </span>
      </span>
    );
  }
  const c = l.creative![r.art % l.creative!.length];
  return (
    <span className={s.ad} data-ad={l.kind} data-tone={l.kind === "listing" ? "paper" : "deep"}>
      <span className={s.art} key={r.art}>
        <Art scene={c.art} alt={c.alt} />
      </span>
      <span className={s.adWords}>
        <span className={s.adHead}>{c.head}</span>
        {c.line ? <span className={s.adText}>{c.line}</span> : null}
        {l.kind === "social" ? (
          <span className={s.maker}>
            <i style={{ background: a.color }}>{a.mark}</i>
            {a.name}
          </span>
        ) : null}
      </span>
    </span>
  );
}
