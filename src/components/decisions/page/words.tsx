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
