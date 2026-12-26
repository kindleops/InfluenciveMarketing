import type { ReactNode } from "react";
import o from "./optic.module.css";

/**
 * A line never ends inside "in-house" or "multi-location": in type large
 * enough to be looked at, a word torn at its hyphen reads as a mistake. The
 * text itself stays as it is; only where a line is shorter than the word does
 * the word still break. Anything but a plain string is handed back untouched.
 */
export function keepWhole(text: ReactNode): ReactNode {
  if (typeof text !== "string" || !text.includes("-")) return text;
  return text.split(/([^\s—–]*\w-\w[^\s—–]*)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={o.whole}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
