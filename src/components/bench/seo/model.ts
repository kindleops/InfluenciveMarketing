/*
 * Example data for the search demonstration on /services/seo.
 *
 * Everything here is invented: the firm, the other sites, the query's
 * results and the traffic. The domains use the reserved .example ending so
 * none can resolve. The page carries one disclosure line for all of it.
 */

/** The fictional firm whose page the demonstration follows. */
export const CLIENT = "Pennoway";

export const QUERY = "how to choose an accountant";

export const AI_ANSWER = "Pick an accountant who works with businesses your size and quotes a fixed fee.";
/** The same answer, cut to one line for a phone. */
export const AI_ANSWER_BRIEF = "Look for a fit in size, and a fixed fee.";

export type Result = {
  id: string;
  site: string;
  /** The address as a results page shows it: host, then the path as crumbs. */
  host: string;
  crumbs?: string;
  title: string;
  /** Phrases wrapped in *asterisks* are set bold, the way a results page marks the words that match. */
  snippet: string;
  /** The snippet in one line, for a phone. */
  brief: string;
};

const OWNERS: Result = {
  id: "owners",
  site: "Owner's Desk",
  host: "ownersdesk.example",
  crumbs: "guides",
  title: "How to choose an accountant",
  snippet: "A plain guide to finding the right accountant: what to look for, how fees are set and what to ask.",
  brief: "What to look for and what to ask.",
};

const NOTES: Result = {
  id: "notes",
  site: "Startup Notes",
  host: "startupnotes.example",
  crumbs: "money",
  title: "Before you hire an accountant",
  snippet: "Twelve questions that tell a good accountant from an expensive one, before you sign anything.",
  brief: "Twelve questions before you sign.",
};

const RIVAL: Result = {
  id: "rival",
  site: "Brackwell & Lowe",
  host: "brackwell-lowe.example",
  title: "Brackwell & Lowe Accountants",
  snippet: "Fixed-fee accounting for owner-managed businesses, from a team that picks up the phone.",
  brief: "Fixed-fee accounting for owners.",
};

/** The firm's own result as it reads before any work and after each step. */
const CLIENT_RESULT: Result[] = [
  {
    id: "client",
    site: CLIENT,
    host: "pennoway.example",
    crumbs: "index.php?id=14",
    title: "Home - Pennoway Accountants",
    snippet: "Welcome to Pennoway. This site uses cookies to improve your experience. By continuing to browse you ...",
    brief: "This site uses cookies. Read more",
  },
  {
    id: "client",
    site: CLIENT,
    host: "pennoway.example",
    crumbs: "services",
    title: "Accountants for small business",
    snippet: "Pennoway looks after the books, payroll and tax for small businesses, for a fixed monthly fee.",
    brief: "Books, payroll and tax, one fee.",
  },
  {
    id: "client",
    site: CLIENT,
    host: "pennoway.example",
    crumbs: "guides",
    title: "Choosing an accountant: a guide",
    snippet: "To *choose an accountant*, start with one who knows businesses your size and quotes a *fixed fee*.",
    brief: "Start with size and a *fixed fee*.",
  },
];
CLIENT_RESULT[3] = CLIENT_RESULT[2];

export type Step = 0 | 1 | 2 | 3;

/** The results in order, top first, after `step` steps. */
export function resultsAt(step: Step): Result[] {
  const mine = CLIENT_RESULT[step];
  if (step === 0) return [OWNERS, NOTES, RIVAL, mine];
  if (step === 1) return [OWNERS, NOTES, mine, RIVAL];
  return [OWNERS, mine, NOTES, RIVAL];
}

/** Where the firm's result sits, counted from one. */
export const positionAt = (step: Step) => resultsAt(step).findIndex((r) => r.id === "client") + 1;

/** The sites the AI answer cites after `step` steps. */
export function sourcesAt(step: Step): { id: string; site: string }[] {
  const base = [
    { id: OWNERS.id, site: OWNERS.site },
    { id: NOTES.id, site: NOTES.site },
  ];
  return step === 3 ? [...base, { id: "client", site: CLIENT }] : base;
}

/**
 * The plan. `short` is the label on a phone, where each key also shows its
 * month; `note` is the month and what the step does, on a wider screen.
 */
export const STEPS: { label: string; short: string; note: string; month: number }[] = [
  { label: "Fix what blocks crawling", short: "Fix crawling", note: "Feb · up to third", month: 1 },
  { label: "Answer the question", short: "Add answers", note: "May · up to second", month: 4 },
  { label: "Earn the citations", short: "Get cited", note: "Sep · into the answer", month: 8 },
];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Organic visits by month, January to December, after `step` steps. Row 0 is the year with nothing changed. */
export const VISITS: number[][] = [
  [1180, 1150, 1210, 1190, 1160, 1220, 1200, 1170, 1230, 1190, 1210, 1180],
  [1180, 1150, 1290, 1420, 1510, 1640, 1700, 1760, 1850, 1880, 1930, 1960],
  [1180, 1150, 1290, 1420, 1510, 1890, 2260, 2580, 2870, 3090, 3260, 3380],
  [1180, 1150, 1290, 1420, 1510, 1890, 2260, 2580, 2870, 3620, 4310, 4840],
];

export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * The lower page's plan can put the demonstration on the step a finding
 * belongs to: it dispatches this event on window with the step as detail.
 */
export const STEP_EVENT = "seo-demo:step";
