/*
 * An example site as its editor sees it: records (tokens), entries that a
 * template turns into pages, and five requests from the people who work
 * there. Text may hold {token}: every page that prints one shows the same
 * value, and changes with it. Every business here is invented.
 */

export type Row = [label: string, value: string];
export type Entry = {
  id: string;
  name: string;
  /** One line under the name, on cards and at the top of its page. */
  line: string;
  /** The figure or status a card ends on. */
  val: string;
  spec: Row[];
  body: string;
  /** The page's one action, when it is not the site's. */
  act?: string;
  img: ImgKey;
};
/** One for the home page, one for each entry, the photographer's tall one, and one each for the pages about people, visits and the season. */
export type ImgKey = "wide" | "near" | "one" | "two" | "three" | "four" | "tall" | "who" | "visit" | "season";

type Ask = {
  /** Who asks, by role, and when. */
  from: string;
  day: string;
  /** What they wrote. */
  note: string;
  /** Who signs it off. */
  by: string;
};

export type Site = {
  key: string;
  host: string;
  name: string;
  /** Where the business is, for the footer. */
  place: string;
  look: {
    /** The heading face. */
    face: "grotesk" | "serif" | "display" | "wide" | "round";
    ink: string;
    paper: string;
    /** A second ground, for bands and boxes. */
    tint: string;
    /** The brand's colour, and the ink that reads on it. */
    brand: string;
    on: string;
    radius: number;
    hero: "full" | "split" | "under";
    cards: "photo" | "list";
  };
  /** The photographs, by view: no two pages share one. */
  img: Record<ImgKey, string>;
  nav: [string, string, string];
  act: string;
  tokens: Record<string, string>;
  home: { title: string; lead: string; say: { title: string; text: string }; facts: Row[]; band: string };
  list: { name: string; path: string; title: string; lead: string; entries: [Entry, Entry, Entry, Entry, Entry] };
  who: { name: string; path: string; title: string; lead: string; rows: { name: string; line: string; val: string }[] };
  visit: { name: string; path: string; title: string; lead: string; rows: Row[]; fields: string[] };
  read: { path: string; title: string; by: string; paras: string[] };
  seo: { desc: string };
  jobs: {
    fact: Ask & {
      /** The record, as the editor finds it. */
      record: string;
      options: { label: string; set: Record<string, string> }[];
      /** What deserves saying once it is live. */
      then: string;
    };
    head: Ask & { long: string; risky: string; word: string; why: string; fix: string };
    photo: Ask & { what: string; alt: string; weight: string; credit: string; subject: [x0: number, y0: number, x1: number, y1: number] };
    page: Ask & { name: string; path: string; menu: string; title: string; lead: string; blocks: { name: string; text: string }[]; film: string; until: string[]; goes: string };
    back: Ask & { record: string; versions: { when: string; who: string; val: string; set: Record<string, string> }[]; then: string };
  };
};

export type JobKey = keyof Site["jobs"];
