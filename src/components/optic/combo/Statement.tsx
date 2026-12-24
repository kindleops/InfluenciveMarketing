"use client";

import { useState } from "react";
import type { StatementWords } from "./Findings";
import { useArrive } from "./useArrive";
import s from "./statement.module.css";

/*
 * The foot of any page on the site, in both its languages, close enough to
 * read. The pages change; the line at the bottom belongs to the template and
 * does not. One switch adds the responsible attorney, on both pages at once.
 */

export type Leaf = { name: string; en: { title: string; lead: string }; es: { title: string; lead: string } };
type Props = { leaves: Leaf[]; words: StatementWords };

const WHO = { en: "Responsible attorney: managing attorney.", es: "Abogada responsable: abogada principal." };
const PLACE = { en: "Ivelstone. Queens, New York.", es: "Ivelstone. Queens, Nueva York." };

export function Statement({ leaves, words }: Props) {
  const { ref, mark } = useArrive<HTMLDivElement>(0.5);
  const [at, setAt] = useState(1);
  const [who, setWho] = useState(false);
  const leaf = leaves[at];

  return (
    <div ref={ref} {...mark} className={s.object}>
      <div className={s.pages}>
        {(["en", "es"] as const).map((l) => (
          <div key={l} lang={l} className={s.page}>
            <p className={s.title}>{leaf[l].title}</p>
            <p className={s.lead}>{leaf[l].lead}</p>
            <p className={s.line}>
              <span>{words.line[l]}</span>. {who ? <span className={s.who}>{WHO[l]} </span> : null}
              <span className={s.place}>{PLACE[l]}</span>
            </p>
          </div>
        ))}
        <picture className={s.band}>
          <source media="(max-width: 699px)" srcSet="/optic/law-firms/band-phone.avif" type="image/avif" />
          <source media="(max-width: 699px)" srcSet="/optic/law-firms/band-phone.webp" type="image/webp" />
          <source srcSet="/optic/law-firms/band.avif" type="image/avif" />
          <img src="/optic/law-firms/band.webp" alt="" width={1600} height={960} loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className={s.desk}>
        <div role="group" aria-label="Page" className={s.leaves}>
          {leaves.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <button type="button" className={s.add} onClick={() => setWho((v) => !v)}>
          {who ? "Take the responsible attorney off" : "Add the responsible attorney"}
        </button>
      </div>
    </div>
  );
}
