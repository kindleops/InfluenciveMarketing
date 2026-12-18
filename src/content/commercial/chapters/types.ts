/*
 * Chapters: the section under the hero on a service × industry page. Three
 * chapters, each a short case (kicker, heading, one or two paragraphs) beside
 * one visual. The visual types are drawn by src/components/decisions/chapters;
 * see README.md in this folder for which type suits what, and the rules.
 */

/** A chapter of a combo page's case. */
export interface Chapter {
  /** 1–3 words beside the chapter's number, e.g. "The long decision". */
  kicker: string;
  /** The h3: specific to the page, under 10 words, no closing period needed. */
  title: string;
  /** One or two short paragraphs, 40–90 words in all. */
  body: string[];
  visual: Visual;
}

/**
 * A run of inline text in a visual. Plain text, or a marked phrase:
 * `del` struck out, `ins` inserted, `hi` highlighted (with `n`, the margin
 * note it points to, in an `annotate` visual).
 */
export type Run = string | { del: string } | { ins: string } | { hi: string; n?: number };

/** A tone for tags and outcomes: good (passed, sent), hold (held, waiting), stop (refused, flagged), info (neutral). */
export type Tone = "good" | "hold" | "stop" | "info";

/** The steps a customer, patient, lead or payment takes, on a rail a light travels along. 3–6 steps. */
export interface JourneyVisual {
  type: "journey";
  /** Who or what is moving, as a role: "A patient weighing implants". */
  actor: string;
  /** Optional span the journey covers: "Over three to six weeks". */
  span?: string;
  steps: { label: string; line: string; tag?: string }[];
}

/** Before and after: two small panes of the actual artifact; a sweep reveals the after. */
export interface CompareVisual {
  type: "compare";
  /** The artifact, as its window would name it: "Implant page · first paragraph". */
  artifact: string;
  before: { label?: string; title?: string; runs: Run[] };
  after: { label?: string; title?: string; runs: Run[] };
  /** One line under the panes: who signed off, what changed. */
  note?: string;
}

/** The rules that apply here, each checked off with a stamp. 3–5 rules. */
export interface RulebookVisual {
  type: "rulebook";
  /** The review's name: "Advertising review · implant page". */
  title: string;
  /** Whose rules, in general terms: "State dental board, FTC Act, HIPAA". */
  source?: string;
  rules: {
    rule: string;
    detail?: string;
    stamp: "passes" | "fixed" | "held" | "not-allowed";
  }[];
}

/** An excerpt of a real kind of document, phrases highlighted, margin notes arriving. */
export interface AnnotateVisual {
  type: "annotate";
  /** The document's name: "Release note #412". */
  doc: string;
  meta?: string;
  /** Paragraphs or headings; mark phrases with { hi, n } where n names a note. */
  excerpt: { kind: "h" | "p"; runs: Run[] }[];
  /** 2–4 notes; `n` matches a highlight. `who` is a role, never a person's name. */
  notes: { n: number; who: string; text: string }[];
}

/** A small node graph: sources, one decision, destinations, with pulses along the edges. */
export interface RouteVisual {
  type: "route";
  /** Optional caption over the graph: "Booking page · what leaves it". */
  title?: string;
  /** The three columns' small headings; default ["From", "Through", "Result"]. */
  labels?: [string, string, string];
  /** 2–4 short labels. */
  sources: string[];
  decision: { label: string; line?: string };
  /** 2–3 outcomes. `tag` is the short word beside each (default from the tone: Clear, Held, Stopped, Note). */
  outcomes: { label: string; line?: string; tone?: Tone; tag?: string }[];
}

/** An abstract street grid: invented or generic places light up inside a service-area ring. */
export interface MapVisual {
  type: "map";
  /** The area, generically: "Within 20 minutes of the practice". */
  area: string;
  /** The centre (the business), in percent of the map's width and height. */
  center: { label: string; x: number; y: number };
  /** The ring's radius, in percent of the map's width. */
  radius: number;
  /** 3–6 places; x and y in percent. Invented or generic names only. */
  pins: { label: string; line?: string; x: number; y: number; outside?: boolean }[];
}

/** Messages, comments or notifications arriving as cards. 3–5 items. */
export interface ThreadVisual {
  type: "thread";
  /** Where they arrive: "Reviews inbox", "#payments-alerts". */
  channel: string;
  items: { from: string; text: string; tag?: string; tone?: Tone; when?: string }[];
}

/** A search or AI-answer box that types a query, then answer cards with source chips. */
export interface QueryVisual {
  type: "query";
  surface: "search" | "assistant";
  query: string;
  /** For an assistant: the answer's opening sentence. */
  answer?: string;
  /** 2–4 cards; `own` marks the page's (invented) business. */
  cards: { title: string; text: string; source: string; own?: boolean }[];
}

/** Two columns of line items that reconcile, with ticks and one flagged mismatch. The only numeric type. */
export interface LedgerVisual {
  type: "ledger";
  /** The account or run: "Daily reconciliation · Tue". */
  title: string;
  /** The two columns' names: ["Ledger", "Bank file"]. */
  columns: [string, string];
  /** 4–6 rows. Amounts as display strings. Exactly one row should be flagged. */
  rows: { item: string; left: string; right: string; flag?: string }[];
  /** The closing line: "5 matched · 1 held for review". */
  result: string;
}

/** A stack of system layers, each with one line, lighting in order. 3–6 layers. */
export interface LayersVisual {
  type: "layers";
  /** Optional caption: "Where each control lives". */
  title?: string;
  layers: { name: string; line: string; tag?: string }[];
}

export type Visual =
  | JourneyVisual
  | CompareVisual
  | RulebookVisual
  | AnnotateVisual
  | RouteVisual
  | MapVisual
  | ThreadVisual
  | QueryVisual
  | LedgerVisual
  | LayersVisual;

export type VisualType = Visual["type"];

/** A batch file's export: chapters by "service/industry". */
export type ChapterSet = Record<string, Chapter[]>;
