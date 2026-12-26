import type { ReactNode } from "react";
import s from "./reading.module.css";

/*
 * Type details, applied where text is drawn. The content files, the metadata
 * and the structured data keep the characters they were written with.
 */

/** Typographer's quotes in running text: ' and " become ‘ ’ and “ ”. */
export const curly = (t: string) =>
  t
    .replace(/(^|[\s(\[—–-])"/g, "$1\u201c")
    .replace(/"/g, "\u201d")
    .replace(/(^|[\s(\[—–-])'/g, "$1\u2018")
    .replace(/'/g, "\u2019");

/** Questions and answers, set for the page. Their markup takes them as written. */
export const setFaqs = (faqs: { q: string; a: string }[]) => faqs.map((f) => ({ q: curly(f.q), a: curly(f.a) }));

/**
 * Anything set large enough to be looked at (a title, an answer, a pulled
 * sentence): the same quotes, and no line that breaks inside a hyphenated word
 * ("High-/Ticket"). The hyphen itself stays the face's own.
 */
export const heading = (t: string): ReactNode => {
  const parts = curly(t).split(/([^\s—–]*\w-\w[^\s—–]*)/);
  if (parts.length === 1) return parts[0];
  return parts.map((w, i) =>
    i % 2 ? (
      <span key={i} className={s.unbroken}>
        {w}
      </span>
    ) : (
      w
    ),
  );
};
