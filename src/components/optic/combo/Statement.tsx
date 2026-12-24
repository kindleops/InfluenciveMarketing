"use client";

import { useState } from "react";
import type { StatementWords } from "./Findings";
import { useArrive } from "./useArrive";
import s from "./statement.module.css";

/*
 * A page of the firm's site and its Spanish twin, in plain light. The
 * template writes the line New York requires at the foot of whichever page
 * is turned to, in both languages at once. The rule changed in June 2026, so
 * the visitor can put the old one back: one switch, every page.
 */

export type Leaf = { name: string; en: { title: string; lead: string }; es: { title: string; lead: string } };
type Props = { leaves: Leaf[]; words: StatementWords };

const TONGUE = { en: "English", es: "Español" };
const PLACE = { en: "Ivelstone. Queens, New York.", es: "Ivelstone. Queens, Nueva York." };
/** What New York asked for until the end of May 2026. */
const OLD = { en: "Attorney advertising.", es: "Publicidad de abogados." };

/** The line turns after its colon: what it says, then whom to call. */
const parts = (line: string) => line.split(/(?<=:) /);

export function Statement({ leaves, words }: Props) {
  const { ref, mark } = useArrive<HTMLDivElement>(0.6);
  // It opens on the page nobody has written yet: that one shows what inheriting means.
  const [at, setAt] = useState(leaves.length - 1);
  const [old, setOld] = useState(false);
  const [used, setUsed] = useState(false);
  const leaf = leaves[at];
  const press = (act: () => void) => () => {
    act();
    setUsed(true);
  };

  return (
    <div ref={ref} {...mark} data-used={used ? "" : undefined} className={s.object}>
      <div className={s.pages}>
        {(["en", "es"] as const).map((l) => (
          <div key={l} lang={l} className={s.page}>
            <p className={s.site} aria-hidden="true">
              <span>Ivelstone</span>
              <span>{TONGUE[l]}</span>
            </p>
            <p className={s.title}>{leaf[l].title}</p>
            <p className={s.lead}>{leaf[l].lead}</p>
            <div key={`${at}${old}`} className={s.foot}>
              <p className={s.place}>{PLACE[l]}</p>
              <p className={s.line}>
                {parts(old ? OLD[l] : words.line[l]).map((x, i) => (
                  <span key={x}>
                    {i ? " " : null}
                    {x}
                  </span>
                ))}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className={s.desk}>
        <div role="group" aria-label="Page" className={s.leaves}>
          {leaves.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={at === i} onClick={press(() => setAt(i))}>
              {x.name}
            </button>
          ))}
        </div>
        <div role="group" aria-label="New York’s rule" className={s.leaves}>
          <button type="button" aria-pressed={old} onClick={press(() => setOld(true))}>
            Until May 2026
          </button>
          <button type="button" aria-pressed={!old} onClick={press(() => setOld(false))}>
            Since June 2026
          </button>
        </div>
      </div>
    </div>
  );
}
