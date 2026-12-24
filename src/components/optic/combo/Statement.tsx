"use client";

import { useState } from "react";
import type { StatementWords } from "./Findings";
import { useArrive } from "./useArrive";
import s from "./statement.module.css";

/*
 * A page of the firm's site and its Spanish twin, in plain light. Whichever
 * page is turned to, the template writes the required line at its foot, in
 * both languages at once; the responsible attorney is added the same way.
 */

export type Leaf = { name: string; en: { title: string; lead: string }; es: { title: string; lead: string } };
type Props = { leaves: Leaf[]; words: StatementWords };

const TONGUE = { en: "English", es: "Español" };
const WHO = { en: "Responsible attorney: managing attorney.", es: "Abogada responsable: abogada principal." };
const PLACE = { en: "Ivelstone. Queens, New York.", es: "Ivelstone. Queens, Nueva York." };

export function Statement({ leaves, words }: Props) {
  const { ref, mark } = useArrive<HTMLDivElement>(0.6);
  // It opens on the page nobody has written yet: that one shows what inheriting means.
  const [at, setAt] = useState(leaves.length - 1);
  const [who, setWho] = useState(false);
  const [used, setUsed] = useState(false);
  const leaf = leaves[at];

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
            <div key={at} className={s.foot}>
              <p className={s.line}>
                <span>{words.line[l]}.</span>
              </p>
              <p className={s.place}>{PLACE[l]}</p>
              {who ? (
                <p className={s.who}>
                  <span>{WHO[l]}</span>
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <div className={s.desk}>
        <div role="group" aria-label="Page" className={s.leaves}>
          {leaves.map((x, i) => (
            <button
              key={x.name}
              type="button"
              aria-pressed={at === i}
              onClick={() => {
                setAt(i);
                setUsed(true);
              }}
            >
              {x.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={s.add}
          onClick={() => {
            setWho((v) => !v);
            setUsed(true);
          }}
        >
          {who ? "Take the responsible attorney off" : "Add the responsible attorney"}
        </button>
      </div>
    </div>
  );
}
