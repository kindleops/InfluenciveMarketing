import type { ReactNode } from "react";
import s from "./page.module.css";

/** The line break ends a headline for the eye; the period is there for speech and for a copy of the text. */
export function sentence(t: string): ReactNode {
  const words = t.trim();
  if (!words.endsWith(".") || words.endsWith("..")) return keepWhole(t);
  return (
    <>
      {keepWhole(words.slice(0, -1))}
      <span className="sr-only">
        <span>.</span>
      </span>
    </>
  );
}

/**
 * A long first paragraph in two: what the opening says beside its picture
 * (whole sentences, fifty letters or more), and what is read with the film.
 */
export function inTwo(text: string, most = 200): { first: string; rest?: string } {
  const end = text.length > most ? text.slice(50).search(/(?<!\b(?:vs|U\.S|Dr|Mr|St|Co|Inc))[.?!] (?=[A-Z“])/) : -1;
  return end < 0 ? { first: text } : { first: text.slice(0, 51 + end), rest: text.slice(52 + end) };
}

/** Keeps hyphenated words (multi-location) from breaking at the hyphen; the text is unchanged. */
export function keepWhole(t: string): ReactNode {
  return t.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={s.whole}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** A phrase that stays on one line, in any heading. */
export function Whole({ children }: { children: ReactNode }) {
  return <span className={s.whole}>{children}</span>;
}
