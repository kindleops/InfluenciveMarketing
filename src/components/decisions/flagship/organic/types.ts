/*
 * The content of the search engineering instrument, one entry per industry
 * (./sites.ts). Every site, page, query, figure and reviewer is an invented
 * example: domains end in .example, people are roles, counts are simulated.
 *
 * The site is the same shape in every industry (./model.ts): a home page,
 * three pillars with three pages each (the first commercial, the other two
 * questions), a bio, a cost page and a conversion page, a blog post, and six
 * URLs a crawl turns up that are not search targets (a parameter duplicate,
 * an old URL that redirects, a dead link's 404, a blocked internal search,
 * a valuable page nothing links to, and a thin tag page).
 */

export type Slot =
  | "home"
  | "p1"
  | "p2"
  | "p3"
  | "c11"
  | "c12"
  | "c13"
  | "c21"
  | "c22"
  | "c23"
  | "c31"
  | "c32"
  | "c33"
  | "bio"
  | "cost"
  | "book"
  | "blog"
  | "tag"
  | "dup"
  | "redirect"
  | "gone"
  | "blocked"
  | "orphan";

export type Intent = "Informational" | "Commercial" | "Transactional" | "Navigational";

/** Inline text in the revised document: plain, struck out, inserted or flagged for the reviewer. */
export type Run = string | { del: string; ins?: string } | { ins: string } | { flag: string };

export type Block = { kind: "h1" | "h2" | "p" | "li" | "meta"; runs: Run[] };

export type OrganicSite = {
  /** The site's host, on .example. */
  host: string;
  /** "a booked consult": what the attribution follows a search to. */
  outcome: string;
  /** The section's intro, one or two sentences in the site's voice. */
  intro: string;
  /**
   * Real third-party products the example names, if any ("QuickBooks and
   * NetSuite"). The example line then says they are named as examples only.
   */
  named?: string;
  /** Every URL on the example site: its path and its title tag. */
  pages: Record<Slot, { path: string; title: string }>;
  /** What the crawl says about each URL that is not a search target. */
  issues: Record<"dup" | "redirect" | "gone" | "blocked" | "orphan" | "tag", string>;
  /** Queries grouped by intent, in the model's fixed order: questions, comparing, ready to act, by name. */
  clusters: [Cluster, Cluster, Cluster, Cluster];
  /** Two pages answering the same question (cluster 0): before, they compete; after, one answers. */
  conflict: { query: string; fix: string };
  /** Structured data on one page, as a validator reads it. */
  schema: {
    page: Slot;
    types: string;
    lines: SchemaLine[];
    /** What the markup does and does not do, in plain words. */
    note: string;
  };
  /** Core Web Vitals for one template, at the 75th visit of a hundred (field data, simulated). */
  vitals: { template: string; lcp: [number, number]; inp: [number, number]; cls: [number, number]; fixes: [string, string, string] };
  /** Three searches (each a cluster's first query) and the result each would show. */
  serp: { cluster: number; page: Slot; title: string; snippet: string; extra?: string }[];
  /** The revised page, reviewed by the person whose expertise it states. */
  revision: {
    page: Slot;
    reviewer: string;
    doc: Block[];
    comments: { at: number; text: string }[];
    checks: { label: string; detail: string }[];
    /** The published page's review line. */
    signed: string;
  };
  attribution: {
    /** "Consult booked" */
    conversion: string;
    /** Through which page the conversion happens (normally "book"). */
    via: Slot;
    counted: string;
    kept: string;
    /** Paths from a cluster's first query through a landing page, with a simulated count. */
    paths: { cluster: number; landing: Slot; count: number }[];
  };
};

export type Cluster = {
  intent: Intent;
  /** A short name for what the searcher wants. */
  label: string;
  queries: [string, string, string];
};

export type SchemaLine = {
  /** Indent, in steps of two spaces. */
  d: number;
  code: string;
  /** Before the fix: what the validator flags. */
  bad?: { level: "error" | "warning"; note: string; fixed: string | null };
};
