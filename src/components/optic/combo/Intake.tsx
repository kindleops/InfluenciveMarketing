"use client";

import { useState } from "react";
import o from "../optic.module.css";
import type { IntakeWords } from "./Findings";
import { lastFirst, type Inquiry } from "./inquiry";
import { useArrive } from "./useArrive";
import { whole } from "./whole";
import s from "./intake.module.css";

/*
 * The intake desk's record of the inquiry written on the form above. The
 * firm's index of clients and opposing parties is confidential, so it is
 * blacked out; the only names in it a visitor can read are the ones they
 * gave, filed where the alphabet puts them.
 */

/** Names in the index under each letter, as the length of the ink over them (percent of the column). */
const INDEX: Record<string, number[]> = {
  A: [62, 88, 47],
  B: [71, 54, 83, 66],
  C: [58, 92, 49, 76],
  D: [81, 52, 69],
  E: [64, 45],
  F: [73, 57, 86],
  G: [51, 79, 62, 90],
  H: [68, 84, 47],
  I: [55, 72],
  J: [89, 61, 50],
  K: [66, 78, 43],
  L: [82, 59, 70],
  M: [48, 91, 63, 75],
  N: [57, 85],
  O: [69, 46, 80],
  P: [74, 60, 88, 53],
  Q: [65],
  R: [87, 49, 71, 58],
  S: [62, 83, 54, 77, 45],
  T: [90, 67, 51],
  U: [59],
  V: [76, 48, 84],
  W: [63, 81, 55],
  X: [44],
  Y: [70, 58],
  Z: [66, 86, 52],
};
const COLUMNS = ["ABCDEFGH", "IJKLMNOPQ", "RSTUVWXYZ"];

/** A column lies open where the names are: from four letters above the last of them, or in two places if they are far apart. */
function openAt(letters: string, held: string[]) {
  const at = [...letters].flatMap((l, i) => (held.includes(l) ? [i] : []));
  if (!at.length) return [...letters.slice(0, 7)];
  const [first, last] = [at[0], at[at.length - 1]];
  if (last - first > 4) return [...letters.slice(first, first + 3), ...letters.slice(last - 1, last + 2)];
  const from = Math.max(0, last - 4);
  return [...letters.slice(from, from + 7)];
}

/** Letters that are not another one with an accent, and where a card index puts them. */
const FILED: Record<string, string> = { "Æ": "A", "Đ": "D", "Ð": "D", "Ł": "L", "Ø": "O", "Œ": "O", "Þ": "T" };
/** The first letter of a name, without its accent: Élan is filed under E. */
const letterOf = (text: string) => {
  for (const c of text.normalize("NFD").toUpperCase()) if (/[A-Z]/.test(c) || FILED[c]) return FILED[c] ?? c;
  return "A";
};

type Props = { inquiry: Inquiry; matters: { en: string[]; es: string[] }; words: IntakeWords };

export function Intake({ inquiry, matters, words }: Props) {
  const { ref, mark } = useArrive<HTMLDivElement>(0.45);
  const [door, setDoor] = useState(0);
  const [known, setKnown] = useState(false);
  const name = inquiry.name.trim();
  const other = inquiry.other.trim();
  const spanish = door === 1;
  const chat = door === 2;
  const hour = inquiry.when.toLowerCase();

  /* The party a visitor may suppose is a client: the other side, or the caller if they named nobody else. */
  const party = other || name;
  const filed = [
    { key: "name", text: lastFirst(name), hit: known && !other },
    { key: "other", text: other, hit: known },
  ].filter((x) => x.text);
  const held = filed.map((x) => letterOf(x.text));

  const verdict = !party
    ? ["No name to check yet", "The form asks for one before it can be sent."]
    : known
      ? other
        ? [`${other} is a client`, `That may be a conflict, so a lawyer looks at it before anyone calls back. Nobody here has read the story, because the ${chat ? "chat" : "form"} never asked for it.`]
        : [`${name} is already a client`, "The call goes to the attorney who has the file."]
      : [
          filed.length > 1 ? "No match on either name" : "No match on the name",
          chat
            ? `The chat took names and a number, and stopped there. What happened is asked on the call, in the ${hour}.`
            : `The call is made in the ${hour}${spanish ? ", in Spanish" : ""}, and that is when somebody asks what happened.`,
        ];

  return (
    <div ref={ref} {...mark} className={s.desk} data-known={known ? "" : undefined} role="group" aria-labelledby="intake-of">
      <div className={s.record}>
        <p id="intake-of" className="sr-only">
          {words.of}
        </p>
        <div className={s.doors}>
          <p id="intake-by" className={o.small}>
            {words.labels[0]}
          </p>
          <div role="group" aria-labelledby="intake-by">
            {words.doors.map((d, i) => (
              <button key={d} type="button" aria-pressed={door === i} onClick={() => setDoor(i)}>
                {d}
              </button>
            ))}
          </div>
          <p className={o.small}>
            <s>{words.mailbox.label}</s>, <span>{words.mailbox.line}</span>
          </p>
        </div>

        <p className={s.names}>
          <span>{name || "No name given"}</span>
          <span>{other || "No one else named"}</span>
        </p>

        <dl className={s.facts}>
          <div>
            <dt>Matter</dt>
            <dd lang={spanish ? "es" : undefined}>{(spanish ? matters.es : matters.en)[inquiry.matter]}</dd>
          </div>
          <div>
            <dt>Call back</dt>
            <dd>
              {inquiry.when}, {inquiry.phone.trim() || "no number given"}
              {spanish ? ", in Spanish" : ""}
            </dd>
          </div>
          <div>
            <dt>{words.labels[2]}</dt>
            <dd>
              <span>{words.queue.label}</span>. <span>{words.queue.line}</span>
            </dd>
          </div>
          <div>
            <dt>{words.details.label}</dt>
            <dd>{words.details.line}</dd>
          </div>
        </dl>

        <div className={s.verdict} role="status">
          <p className={o.title}>{verdict[0]}</p>
          <p className={o.body}>{whole(verdict[1])}</p>
        </div>
        {/* It says what it does next, both ways. */}
        <button type="button" className={s.suppose} disabled={!party} onClick={() => setKnown((k) => !k)}>
          {`Suppose ${party || "the other side"} is ${known ? "not " : ""}a client`}
        </button>
      </div>

      <div className={s.index}>
        <p className={o.small}>
          {words.labels[1]} <span>{words.against}</span>, <span>{words.before}</span>
        </p>
        <div className={s.columns}>
          {COLUMNS.map((letters) => (
            <ul key={letters} role="list">
              {openAt(letters, held).map((l) => {
                const here = filed.filter((x) => letterOf(x.text) === l);
                const bars = INDEX[l];
                const at = Math.min(bars.length, 1);
                return (
                  <li key={l}>
                    <b aria-hidden="true">{l}</b>
                    <div>
                      {bars.slice(0, at).map((w, i) => (
                        <i key={i} style={{ width: `${w}%` }} />
                      ))}
                      {here.map((x) => (
                        <p key={x.key} className={s.filed} data-hit={x.hit ? "" : undefined}>
                          <span>
                            {x.text} <em>{x.hit ? "client" : "no match"}</em>
                          </span>
                        </p>
                      ))}
                      {bars.slice(at).map((w, i) => (
                        <i key={i} style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
