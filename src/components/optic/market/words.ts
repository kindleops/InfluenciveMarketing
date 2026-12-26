/*
 * The market's copy, as it is set on this page. The words are the entry's;
 * only the punctuation is typeset: true quotes, a pair of dashes as
 * parentheses, a single one as a colon.
 */

/* The rule of the reading pages (components/reading/typeset.tsx), written out here so that their style sheets stay with them. */
const curly = (t: string) =>
  t
    .replace(/(^|[\s(\[—–-])"/g, "$1\u201c")
    .replace(/"/g, "\u201d")
    .replace(/(^|[\s(\[—–-])'/g, "$1\u2018")
    .replace(/'/g, "\u2019");

export const set = (t: string) =>
  curly(t)
    .replace(/ — ([^—]+?) — /g, " ($1) ")
    .replace(/ — /g, ": ");

/** A sentence standing as a heading carries no full stop. */
export const heading = (t: string) => set(t).replace(/\.$/, "");

/** A paragraph's sentences, whole. */
export const sentences = (t: string) => set(t).split(/(?<=[.?!])\s+(?=[A-Z“])/);

/** "Austin, Round Rock and Kyle" */
export const listed = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** The same, for a narrow column: a compound never breaks at its hyphen. */
export const whole = (t: string) => set(t).replace(/(\w)-(\w)/g, "$1\u2011$2");

/** "December 2026": the month a page was last read through. The exact day stays in dateTime. */
export const month = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
