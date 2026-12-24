/** One page in the search index. `w` holds other words for it: matched, never shown, phrases split by "|". */
export type Hit = { t: string; k: string; p: string; s: string; w?: string };

type Ready = { hit: Hit; title: string; phrases: string[]; t: string[]; w: string[]; k: string[]; s: string[] };

/** Words that carry no meaning in a search, and words that help when a page has them but are never missed. */
const SMALL = new Set("a an and are at by can do does for from how i in is it me my near of on or our the to we what who with you your".split(" "));
const LOOSE = new Set("best business cheap company fast get good help more need new small want".split(" "));

/** "Lawyers" and "lawyer", "agencies" and "agency" are one word. */
const single = (w: string) =>
  w.length > 4 && w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w;

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "");

/** Every word of a text; "front-end" is also read as "frontend". */
const words = (text: string) =>
  plain(text)
    .split(/[^a-z0-9-]+/)
    .flatMap((w) => (w.includes("-") ? [...w.split("-"), w.replaceAll("-", "")] : [w]))
    .filter(Boolean)
    .map(single);

const phrase = (text: string) => plain(text).replace(/[^a-z0-9]+/g, " ").trim();

export const prepare = (hits: Hit[]): Ready[] =>
  hits.map((hit) => ({
    hit,
    title: phrase(hit.t),
    phrases: (hit.w ?? "").split("|").map(phrase).filter(Boolean),
    t: words(hit.t),
    w: words(hit.w ?? ""),
    k: words(hit.k),
    s: words(hit.s),
  }));

/** 3 the same word, 2 the start of it, 1 the same root ("automating", "automation"), 0 no match. */
function likeness(q: string, list: string[]) {
  let best = 0;
  for (const x of list) {
    if (x === q) return 3;
    if (x.startsWith(q)) best = 2;
    else if (best < 1 && q.length > 4 && x.length > 4) {
      let n = 0;
      while (n < q.length && q[n] === x[n]) n++;
      if (n > 4 && n / Math.max(q.length, x.length) >= 0.66) best = 1;
    }
  }
  return best;
}

const WEIGHT = { t: [0, 3, 6, 8], w: [0, 2, 4, 5], k: [0, 0, 2, 3], s: [0, 1, 2, 2] } as const;

function score(page: Ready, asked: string[], whole: string) {
  let total = 0;
  let missed = 0;
  let inTitle = 0;
  for (const q of asked) {
    const title = likeness(q, page.t);
    const n = Math.max(WEIGHT.t[title], WEIGHT.w[likeness(q, page.w)], WEIGHT.k[likeness(q, page.k)], WEIGHT.s[likeness(q, page.s)]);
    if (n === 0 && !LOOSE.has(q)) missed++;
    if (title === 3) inTitle++;
    total += n;
  }
  // The whole phrase says more than its words, and a short title that is all match beats a long one.
  if (page.title === whole) total += 30;
  else if (page.phrases.includes(whole)) total += 20;
  else if (page.title.startsWith(`${whole} `)) total += 6;
  else if (` ${page.title} `.includes(` ${whole} `)) total += 3;
  return { total: total + (4 * inTitle) / Math.max(page.t.length, 1), missed };
}

/**
 * The pages that match every word, best first. When no page does, the ones
 * that miss a single word (two in a query of four or more), marked as close,
 * so "law firm website price" still lands somewhere useful.
 */
export function search(pages: Ready[], query: string, limit = 12): { hits: Hit[]; close: boolean } {
  // "e-commerce" is asked as one word first; if no page has it, as its parts.
  for (const text of [plain(query).replace(/(\w)-(?=\w)/g, "$1"), plain(query).replaceAll("-", " ")]) {
    const all = words(text);
    const asked = all.filter((w) => !SMALL.has(w));
    if (!asked.length) asked.push(...all);
    if (!asked.length) continue;
    const scored = pages.map((page) => ({ hit: page.hit, ...score(page, asked, phrase(query)) }));
    const forgiven = Math.min(2, asked.filter((w) => !LOOSE.has(w)).length >> 1);
    for (let missed = 0; missed <= forgiven; missed++) {
      const found = scored.filter((x) => x.missed === missed && x.total > 0).sort((a, b) => b.total - a.total);
      if (found.length) return { hits: found.slice(0, limit).map((x) => x.hit), close: missed > 0 };
    }
  }
  return { hits: [], close: false };
}
