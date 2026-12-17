"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./interview.module.css";

/*
 * "One interview, many pieces." The recorded interview's transcript beside
 * the pieces made from it. Choosing a piece marks the lines it came from
 * and shows what was written; when the section first comes into view one
 * piece is chosen by itself, then it is the visitor's.
 */

const LINES = [
  { t: "03:12", who: "Owen", text: "Where do duplicate charges actually come from?" },
  { t: "03:20", who: "Ruth", text: "Almost never the same invoice twice. It's the same load billed under two reference numbers, weeks apart." },
  { t: "07:45", who: "Ruth", text: "Accessorials are the big one. Detention gets billed on the original, then again on the correction." },
  { t: "12:02", who: "Owen", text: "What would you tell an AP manager to change on Monday?" },
  { t: "12:10", who: "Ruth", text: "Match on shipment, not invoice number. That one change catches most of it." },
  { t: "18:30", who: "Ruth", text: "Nobody reads the rate confirmation after the load delivers. That's where the money is." },
];

type Key = "guide" | "linkedin" | "newsletter" | "sales";
const PIECES: { key: Key; name: string; where: string; lines: number[]; text: string }[] = [
  { key: "guide", name: "Guide section", where: "marrowline.example/guides", lines: [1, 4], text: "Match on shipment, not invoice number. Most duplicates are one load billed under two references, often weeks apart." },
  { key: "linkedin", name: "LinkedIn post", where: "Ruth A., her own account", lines: [5], text: "Nobody reads the rate confirmation after the load delivers. After years of audits, that is still where I find the money." },
  { key: "newsletter", name: "Newsletter lead", where: "December audit notes", lines: [2], text: "Detention billed twice: once on the original, again on the correction. Here is how to spot it." },
  { key: "sales", name: "Sales one-pager", where: "Open deals", lines: [2, 4, 5], text: "Three checks before you pay a freight invoice: shipment match, accessorials against the rate confirmation, corrections on hold." },
];

export function Interview() {
  const [on, setOn] = useState<Key>("guide");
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
        t = window.setTimeout(() => !touched.current && setOn("linkedin"), 1400);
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
  const cur = PIECES.find((p) => p.key === on)!;

  return (
    <div ref={root} className={s.set}>
      <div className={s.transcript}>
        <p className={s.head}>
          <b>Interview: Ruth A., Head of Audit</b>
          <span>Zoom recording · Nov 18 · 42 min</span>
        </p>
        <ol className={s.lines}>
          {LINES.map((l, i) => (
            <li key={l.t} data-on={cur.lines.includes(i) ? "" : undefined}>
              <span className={s.time}>{l.t}</span>
              <span className={s.who}>{l.who}</span>
              <span className={s.text}>{l.text}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.pieces}>
        <div className={s.list} role="radiogroup" aria-label="Pieces made from the interview">
          {PIECES.map((p, i) => (
            <button
              key={p.key}
              type="button"
              role="radio"
              aria-checked={on === p.key}
              tabIndex={on === p.key ? 0 : -1}
              className={s.piece}
              onClick={() => pick(p.key)}
              onKeyDown={(e) => {
                const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                const n = (i + d + PIECES.length) % PIECES.length;
                pick(PIECES[n].key);
                (e.currentTarget.parentElement?.children[n] as HTMLButtonElement | undefined)?.focus();
              }}
            >
              <b>{p.name}</b>
              <span>{p.where}</span>
            </button>
          ))}
        </div>
        <figure className={s.out} key={on} aria-live="polite">
          <figcaption>
            {cur.name} · from {cur.lines.length === 1 ? "one line" : `${cur.lines.length} lines`}
          </figcaption>
          <blockquote>{cur.text}</blockquote>
        </figure>
      </div>
    </div>
  );
}
