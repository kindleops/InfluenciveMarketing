/*
 * The search workspace on /services/seo: one site followed through three
 * acts. A crawl of its site map (problems found, then fixed), the results
 * page for the query it wants (from page two into the top three, then cited
 * in an AI answer), and a year of positions across a tracked keyword set.
 *
 * It is a product demonstration of the workspace: crawl, fixes, rank
 * tracking and citation tracking. Every figure is a working figure the
 * workspace reads (pages, issues, positions, citations), never a business
 * outcome. The business and every other site are coined names on the
 * reserved .example ending, so none can resolve.
 */

export const SITE = { name: "Pellmora Roofing", host: "pellmoraroofing.example", city: "Denver, CO", initial: "P" };
export const QUERY = "roof replacement cost denver";

/* ---- Act one: the crawl --------------------------------------------------- */

export type Severity = "High" | "Medium" | "Low";
export type Issue = { id: string; severity: Severity; title: string; fix: string; nodes: string[]; gain: number };
export type Node = {
  id: string;
  path: string;
  /** The label in the map: the last part of the path under its parent. */
  label: string;
  /** Position in the map, as a share of its width and height (0 to 100). */
  x: number;
  y: number;
  /** Parents it is linked from (none: found only in the sitemap). */
  from: string[];
  status: number;
  ms: number;
  /** On a narrow screen, the map labels only these. */
  key?: boolean;
  /** On a phone, the label is centered over the dot, clear of the next column. */
  over?: boolean;
};

/*
 * Laid out by depth: the homepage, the pages it links to, the pages under
 * those, and /contact, reached from two of them. The page no link reaches
 * sits apart, in the map's "not linked" corner.
 */
export const NODES: Node[] = [
  { id: "home", path: "/", label: "/", x: 2, y: 50, from: [], status: 200, ms: 610, key: true },
  { id: "replace", path: "/roof-replacement", label: "/roof-replacement", x: 21, y: 12, from: ["home"], status: 200, ms: 720 },
  { id: "hail", path: "/hail-damage", label: "/hail-damage", x: 21, y: 33, from: ["home"], status: 301, ms: 1840, key: true, over: true },
  { id: "locations", path: "/locations", label: "/locations", x: 21, y: 54, from: ["home"], status: 200, ms: 540 },
  { id: "financing", path: "/financing-options", label: "/financing-options", x: 21, y: 74, from: ["home"], status: 404, ms: 210 },
  { id: "blog", path: "/blog", label: "/blog", x: 21, y: 94, from: ["home"], status: 200, ms: 650 },
  { id: "cost", path: "/roof-replacement/cost", label: "/cost", x: 50, y: 6, from: ["replace"], status: 200, ms: 810, key: true },
  { id: "metal", path: "/roof-replacement/metal", label: "/metal", x: 50, y: 18, from: ["replace"], status: 200, ms: 4800 },
  { id: "claims", path: "/hail-damage/insurance-claims", label: "/insurance-claims", x: 50, y: 33, from: ["hail"], status: 200, ms: 690 },
  { id: "aurora", path: "/locations/aurora", label: "/aurora", x: 50, y: 46, from: ["locations"], status: 200, ms: 580 },
  { id: "lakewood", path: "/locations/lakewood", label: "/lakewood", x: 50, y: 56, from: ["locations"], status: 200, ms: 560 },
  { id: "littleton", path: "/locations/littleton", label: "/littleton", x: 50, y: 66, from: ["locations"], status: 200, ms: 600 },
  { id: "checklist", path: "/blog/hail-season-checklist", label: "/hail-season-checklist", x: 50, y: 84, from: ["blog"], status: 200, ms: 700 },
  { id: "page2", path: "/blog?page=2", label: "?page=2", x: 50, y: 95, from: ["blog"], status: 200, ms: 640 },
  { id: "contact", path: "/contact", label: "/contact", x: 79, y: 20, from: ["cost", "claims"], status: 200, ms: 480, key: true },
  { id: "specials", path: "/spring-specials-2023", label: "/spring-specials-2023", x: 79, y: 74, from: [], status: 200, ms: 900 },
];

/** Biggest problem first: the order the fixes ship in. */
export const ISSUES: Issue[] = [
  { id: "noindex", severity: "High", title: "Cost guide blocked from search", fix: "Staging noindex tag removed", nodes: ["cost"], gain: 9 },
  { id: "404", severity: "High", title: "Financing page returns 404", fix: "Page restored; 11 links updated", nodes: ["financing"], gain: 8 },
  { id: "chain", severity: "Medium", title: "Three redirects to hail damage", fix: "One 301 to the final address", nodes: ["hail"], gain: 5 },
  { id: "titles", severity: "Medium", title: "One title on three city pages", fix: "Own title and details per city", nodes: ["aurora", "lakewood", "littleton"], gain: 6 },
  { id: "schema", severity: "Medium", title: "No LocalBusiness markup", fix: "Business and reviews marked up", nodes: ["home"], gain: 4 },
  { id: "slow", severity: "Medium", title: "Metal roofing: 4.8 s on phones", fix: "Images resized; loads in 1.6 s", nodes: ["metal"], gain: 3 },
  { id: "dupe", severity: "Low", title: "Blog page 2 duplicates the blog", fix: "Canonical points to the series", nodes: ["page2"], gain: 2 },
  { id: "orphan", severity: "Low", title: "Orphaned 2023 specials page", fix: "Redirected to financing", nodes: ["specials"], gain: 1 },
];

export const HEALTH_START = 58;
export const URLS_CRAWLED = 214;
/** The issue on a node, if it has one. */
export const issueOn = (node: string) => ISSUES.find((i) => i.nodes.includes(node));
/** The site health score once `fixed` issues have shipped. */
export const healthAt = (fixed: number) => HEALTH_START + ISSUES.slice(0, fixed).reduce((a, i) => a + i.gain, 0);

/* ---- Act two: the results page -------------------------------------------- */

export type Result = { id: string; site: string; host: string; crumbs: string; title: string; snippet: string; mark: string; tint: string };

export const RESULTS: Result[] = [
  { id: "guide", site: "Tessaly Roof Guide", host: "tessalyroofguide.example", crumbs: "colorado › denver", title: "Roof Replacement Cost in Denver, CO: 2026 Prices", snippet: "Compare what Denver homeowners pay to replace a roof, by material, roof size and pitch, with notes on permits.", mark: "T", tint: "#8a5a2b" },
  { id: "journal", site: "Halvern Home Journal", host: "halvernhome.example", crumbs: "roofing", title: "How Much Does a New Roof Cost on the Front Range?", snippet: "Hail, altitude and snow load all change the price. What to ask for in a quote, and when to repair instead.", mark: "H", tint: "#4b5a6e" },
  { id: "brenlow", site: "Brenlow Roofing", host: "brenlowroofing.example", crumbs: "services", title: "Denver Roof Replacement | Brenlow Roofing", snippet: "Family-owned roofing contractor serving the Denver metro area. Free inspections and financing available.", mark: "B", tint: "#3f6b5c" },
  { id: "ostrand", site: "Ostrand Exteriors", host: "ostrandexteriors.example", crumbs: "roofing", title: "Roof Replacement in Denver | Ostrand Exteriors", snippet: "Shingle, metal and tile roofs installed across Denver, Aurora and Lakewood.", mark: "O", tint: "#6a4f74" },
];

export const OURS: Result = {
  id: "ours",
  site: SITE.name,
  host: SITE.host,
  crumbs: "roof-replacement › cost",
  title: "Roof Replacement Cost in Denver: A Price Guide by Material",
  snippet: "What a new roof costs in Denver by material and roof size, what hail insurance usually covers, and how financing works.",
  mark: SITE.initial,
  tint: "#2f45c8",
};

/** Where the site ranks for the query before and after the work. */
export const RANK_BEFORE = 14;
export const RANK_AFTER = 3;
/** The query's position week by week: flat on page two, then the climb once the fixes and the guide are live. */
export const RANK_WEEKS = [14, 13, 9, 7, 5, 4, 3];

export const ANSWER = [
  "What it costs to replace a roof in Denver depends on the roof's size and pitch, the material and how many old layers have to come off.",
  "Asphalt shingles cost the least to install; metal and tile cost more but last longer, and hail-resistant shingles can lower insurance premiums.",
];
/** The sentence the answer adds once it cites the site. */
export const ANSWER_CITED = "A local price guide breaks the cost down by material and roof size, and explains what hail insurance usually covers.";

export const SOURCES = [
  { id: "guide", site: "Tessaly Roof Guide", title: "Roof replacement cost in Denver", mark: "T", tint: "#8a5a2b" },
  { id: "journal", site: "Halvern Home Journal", title: "How much does a new roof cost?", mark: "H", tint: "#4b5a6e" },
  { id: "consumer", site: "Corvane Consumer Notes", title: "Hiring a roofer after a hailstorm", mark: "C", tint: "#5c5f66" },
];
export const OUR_SOURCE = { id: "ours", site: SITE.name, title: "Roof replacement cost in Denver: a price guide", mark: SITE.initial, tint: "#2f45c8" };

/* ---- Act three: a year of rankings ---------------------------------------- */

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const TRACKED = 40;

/**
 * Tracked keywords by position each month: top three, 4 to 10, 11 to 20,
 * below 20. Not a straight line: the count climbs with the crawl fixes and
 * the cost guide, slips for two months after a template change drops the
 * location pages' internal links, and recovers once they are restored.
 */
export const BUCKETS: [number, number, number, number][] = [
  [2, 5, 11, 22],
  [3, 6, 12, 19],
  [3, 7, 13, 17],
  [5, 8, 12, 15],
  [6, 9, 12, 13],
  [8, 9, 11, 12],
  [7, 9, 12, 12],
  [6, 10, 12, 12],
  [8, 10, 11, 11],
  [10, 10, 10, 10],
  [11, 11, 9, 9],
  [12, 11, 9, 8],
];
export const top3 = (m: number) => BUCKETS[m][0];
export const top10 = (m: number) => BUCKETS[m][0] + BUCKETS[m][1];

/**
 * Each tracked query's position, and the month an AI answer for it first
 * cited the site (null: not yet). Some climb, one stalls on page two, one
 * slips back after the template change and stays there.
 */
export const KEYWORDS: { q: string; ranks: number[]; cited: number | null }[] = [
  { q: QUERY, ranks: [14, 14, 13, 9, 7, 5, 4, 3, 3, 4, 3, 3], cited: 6 },
  { q: "hail damage roof repair denver", ranks: [9, 8, 7, 6, 5, 5, 5, 6, 5, 4, 4, 4], cited: 9 },
  { q: "roof inspection aurora co", ranks: [12, 11, 10, 8, 7, 6, 9, 10, 7, 6, 6, 5], cited: null },
  { q: "denver roofing company", ranks: [23, 22, 22, 21, 19, 18, 18, 19, 18, 17, 17, 17], cited: null },
  { q: "metal roof cost colorado", ranks: [31, 26, 19, 14, 12, 11, 12, 16, 15, 14, 14, 14], cited: null },
];

/** What shipped, on the month it shipped. */
export const EVENTS: { month: number; label: string }[] = [
  { month: 1, label: "Crawl fixes shipped" },
  { month: 3, label: "Cost guide published" },
  { month: 6, label: "Site template changed" },
];
