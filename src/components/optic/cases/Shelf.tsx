import Link from "next/link";
import type { ReactNode } from "react";
import { getWork, workName } from "@/content/work";
import o from "../optic.module.css";
import c from "./concept.module.css";
import { CHANNELS, ORDERS } from "./orders";
import s from "./shelf.module.css";

/*
 * The four concepts as /work shows them: each by the piece its own page
 * works with, at a standstill. The whole of a piece is the link.
 */
const LINE = "Know what every contract commits you to";
const REQUESTS = [
  { says: "Where is my invoice for May?", owner: "Accounting" },
  { says: "We have a new office address", owner: "Client care" },
  { says: "The technician left a panel open", waits: true },
  { says: "We may not renew, can someone call?", waits: true },
  { says: "Is this covered, or do we pay?", waits: true },
];
const FOUND = ["Save", "Submit", "OK", "Apply changes", "Update", "Done", "Confirm", "Save & close", "Finish", "Go", "Keep", "Accept", "Save draft", "Store"];

const PIECES: { slug: string; line: string; piece: ReactNode }[] = [
  {
    slug: "the-relaunch",
    line: "For software companies whose product has outgrown its brand. One sentence, used on the website, in the sales deck and in the ad.",
    piece: (
      <div className={s.places}>
        <p>{LINE}</p>
        <p>{LINE}</p>
      </div>
    ),
  },
  {
    slug: "the-growth-engine",
    line: "For companies that spend more to grow less. The orders in orange were claimed by more than one channel.",
    piece: (
      <div className={s.tracks}>
        {CHANNELS.map((name, i) => (
          <svg key={name} viewBox="0 0 480 100" preserveAspectRatio="none">
            {ORDERS.slice(0, 48).map((v, k) => (
              <rect key={k} x={k * 10 + 2} width={6} height={100} data-on={v.includes(i) ? "" : undefined} data-twice={v.includes(i) && v.length > 1 ? "" : undefined} />
            ))}
          </svg>
        ))}
      </div>
    ),
  },
  {
    slug: "the-operating-layer",
    line: "For firms whose growth is held back by manual work. An agent passes on what it is sure of, and a person reads the rest.",
    piece: (
      <ul className={s.requests}>
        {REQUESTS.map((r) => (
          <li key={r.says} data-waits={r.waits ? "" : undefined}>
            {r.says}
            <span>{r.waits ? "A person reads it" : r.owner}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    slug: "the-product-surface",
    line: "For software that has grown feature by feature, until fourteen different buttons all mean save.",
    piece: (
      <div className={`${c.found} ${s.wall}`}>
        {FOUND.map((t, i) => (
          <span key={t} data-b={i + 1}>
            {t}
          </span>
        ))}
      </div>
    ),
  },
];

export function Shelf() {
  return (
    <ul className={s.shelf} role="list">
      {PIECES.map((p) => {
        const item = getWork(p.slug);
        return (
          item && (
            <li key={p.slug} data-piece={p.slug}>
              <div className={s.piece} aria-hidden="true">
                {p.piece}
              </div>
              <div className={s.words}>
                <h3 className={o.title}>
                  <Link href={`/work/${p.slug}`}>{workName(item)}</Link>
                </h3>
                <p className={o.body}>{p.line}</p>
              </div>
            </li>
          )
        );
      })}
    </ul>
  );
}
