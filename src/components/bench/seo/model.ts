/*
 * The search console on /services/seo: one business followed through three
 * acts. A crawl of its site map (problems found, then fixed), the results
 * page for the query it wants (from page two into the top three, then cited
 * in the AI Overview), and twelve months of a tracked keyword set, organic
 * visits and leads.
 *
 * It is a product demonstration. The business and every other site are
 * invented, on the reserved .example ending so none can resolve.
 */

export const SITE = { name: "Larkspur Roofing", host: "larkspurroofing.example", city: "Denver, CO", initial: "L" };
export const QUERY = "roof replacement cost denver";

/* ---- Act one: the crawl --------------------------------------------------- */

export type Severity = "High" | "Medium" | "Low";
export type Issue = { id: string; severity: Severity; title: string; fix: string; nodes: string[]; gain: number };
export type Node = {
  id: string;
  path: string;
  /** Position in the map, as a share of its width and height (0 to 100). */
  x: number;
  y: number;
  /** Parents it is linked from (none: found only in the sitemap). */
  from: string[];
  status: number;
  ms: number;
  /** A shorter path on a phone. */
  short?: string;
  /** On a phone, the map labels only these. */
  key?: boolean;
};

export const NODES: Node[] = [
  { id: "home", path: "/", x: 7, y: 47, from: [], status: 200, ms: 610, key: true },
  { id: "replace", path: "/roof-replacement", x: 30, y: 11, from: ["home"], status: 200, ms: 720, key: true },
  { id: "hail", path: "/hail-damage", x: 33, y: 29, from: ["home"], status: 301, ms: 1840, key: true },
  { id: "locations", path: "/locations", x: 28, y: 48, from: ["home"], status: 200, ms: 540 },
  { id: "financing", path: "/financing-options", x: 32, y: 66, from: ["home"], status: 404, ms: 210, key: true },
  { id: "blog", path: "/blog", x: 27, y: 84, from: ["home"], status: 200, ms: 650 },
  { id: "cost", path: "/roof-replacement/cost", short: "/cost", x: 58, y: 7, from: ["replace"], status: 200, ms: 810, key: true },
  { id: "metal", path: "/roof-replacement/metal", short: "/metal", x: 63, y: 20, from: ["replace"], status: 200, ms: 4800 },
  { id: "claims", path: "/hail-damage/insurance-claims", short: "/insurance-claims", x: 57, y: 32, from: ["hail"], status: 200, ms: 690 },
  { id: "aurora", path: "/locations/aurora", short: "/aurora", x: 63, y: 44, from: ["locations"], status: 200, ms: 580 },
  { id: "lakewood", path: "/locations/lakewood", short: "/lakewood", x: 57, y: 56, from: ["locations"], status: 200, ms: 560 },
  { id: "littleton", path: "/locations/littleton", short: "/littleton", x: 63, y: 67, from: ["locations"], status: 200, ms: 600 },
  { id: "checklist", path: "/blog/hail-season-checklist", short: "/hail-season-checklist", x: 56, y: 79, from: ["blog"], status: 200, ms: 700 },
  { id: "page2", path: "/blog?page=2", x: 62, y: 91, from: ["blog"], status: 200, ms: 640 },
  { id: "contact", path: "/contact", x: 86, y: 22, from: ["cost", "claims"], status: 200, ms: 480, key: true },
  { id: "specials", path: "/spring-specials-2023", short: "/spring-specials", x: 87, y: 72, from: [], status: 200, ms: 900, key: true },
];

/** Biggest problem first: the order the fixes ship in. */
export const ISSUES: Issue[] = [
  { id: "noindex", severity: "High", title: "Cost guide blocked from search", fix: "Removed a noindex tag left on from staging", nodes: ["cost"], gain: 9 },
  { id: "404", severity: "High", title: "Financing page returns 404", fix: "Page restored; 11 internal links updated", nodes: ["financing"], gain: 8 },
  { id: "chain", severity: "Medium", title: "Three redirects before hail damage loads", fix: "One permanent redirect to the final address", nodes: ["hail"], gain: 5 },
  { id: "titles", severity: "Medium", title: "Same title on three location pages", fix: "A title and local details for each city", nodes: ["aurora", "lakewood", "littleton"], gain: 6 },
  { id: "schema", severity: "Medium", title: "No LocalBusiness markup", fix: "LocalBusiness, service area and reviews marked up", nodes: ["home"], gain: 4 },
  { id: "slow", severity: "Medium", title: "Metal roofing takes 4.8 s on phones", fix: "Images resized; loads in 1.6 s", nodes: ["metal"], gain: 3 },
  { id: "dupe", severity: "Low", title: "Blog page 2 duplicates the blog", fix: "Canonical points to the series", nodes: ["page2"], gain: 2 },
  { id: "orphan", severity: "Low", title: "Old specials page linked from nowhere", fix: "Redirected to financing", nodes: ["specials"], gain: 1 },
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
  { id: "guide", site: "RoofCost Guide", host: "roofcostguide.example", crumbs: "colorado › denver", title: "Roof Replacement Cost in Denver, CO: 2026 Prices", snippet: "Compare what Denver homeowners pay to replace a roof, by material, roof size and pitch, with notes on permits.", mark: "R", tint: "#c2410c" },
  { id: "journal", site: "Front Range Home Journal", host: "frontrangehome.example", crumbs: "roofing", title: "How Much Does a New Roof Cost on the Front Range?", snippet: "Hail, altitude and snow load all change the price. What to ask for in a quote, and when to repair instead.", mark: "F", tint: "#1d4ed8" },
  { id: "summit", site: "Summit Peak Roofing", host: "summitpeakroofing.example", crumbs: "services", title: "Denver Roof Replacement | Summit Peak Roofing", snippet: "Family-owned roofing contractor serving the Denver metro area. Free inspections and financing available.", mark: "S", tint: "#0f766e" },
  { id: "milehigh", site: "Mile High Exteriors", host: "milehighexteriors.example", crumbs: "roofing", title: "Roof Replacement in Denver | Mile High Exteriors", snippet: "Shingle, metal and tile roofs installed across Denver, Aurora and Lakewood.", mark: "M", tint: "#7c3aed" },
];

export const OURS: Result = {
  id: "ours",
  site: SITE.name,
  host: SITE.host,
  crumbs: "roof-replacement › cost",
  title: "Roof Replacement Cost in Denver: A Price Guide by Material",
  snippet: "What a new roof costs in Denver by material and roof size, what hail insurance usually covers, and how financing works.",
  mark: SITE.initial,
  tint: "#b45309",
};

/** Where the business ranks for the query before and after the work. */
export const RANK_BEFORE = 14;
export const RANK_AFTER = 3;

export const OVERVIEW = [
  "What it costs to replace a roof in Denver depends on the roof's size and pitch, the material and how many old layers have to come off.",
  "Asphalt shingles cost the least to install; metal and tile cost more but last longer, and hail-resistant shingles can lower insurance premiums.",
];
/** The sentence the answer adds once it cites the business. */
export const OVERVIEW_CITED = "A local price guide breaks the cost down by material and roof size, and explains what hail insurance usually covers.";

export const SOURCES = [
  { id: "guide", site: "RoofCost Guide", title: "Roof replacement cost in Denver", mark: "R", tint: "#c2410c" },
  { id: "journal", site: "Front Range Home Journal", title: "How much does a new roof cost?", mark: "F", tint: "#1d4ed8" },
  { id: "consumer", site: "Colorado Consumer Desk", title: "Hiring a roofer after a hailstorm", mark: "C", tint: "#475569" },
];
export const OUR_SOURCE = { id: "ours", site: SITE.name, title: "Roof replacement cost in Denver: a price guide", mark: SITE.initial, tint: "#b45309" };

/* ---- Act three: twelve months -------------------------------------------- */

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const TRACKED = 40;

export const VISITS = [1840, 1910, 2230, 2610, 3080, 3540, 3920, 4480, 4960, 5310, 5720, 6190];
export const LEADS = [21, 23, 28, 34, 41, 47, 52, 61, 66, 72, 78, 86];
/** Tracked queries whose AI answer cites the site. */
export const CITED = [0, 0, 1, 1, 3, 4, 6, 7, 9, 11, 12, 14];
/** Tracked keywords by position each month: top three, 4 to 10, 11 to 20, below 20. */
export const BUCKETS: [number, number, number, number][] = [
  [2, 5, 11, 22],
  [3, 6, 12, 19],
  [4, 8, 12, 16],
  [6, 9, 11, 14],
  [8, 10, 10, 12],
  [10, 11, 9, 10],
  [12, 12, 8, 8],
  [14, 12, 7, 7],
  [16, 12, 6, 6],
  [18, 12, 5, 5],
  [19, 13, 4, 4],
  [21, 12, 4, 3],
];
export const BUCKET_LABELS = ["Top 3", "4 to 10", "11 to 20", "Below 20"];

export const KEYWORDS: { q: string; ranks: number[] }[] = [
  { q: QUERY, ranks: [14, 13, 9, 7, 5, 4, 3, 3, 3, 3, 3, 3] },
  { q: "hail damage roof repair denver", ranks: [9, 8, 6, 5, 4, 3, 3, 2, 2, 2, 1, 1] },
  { q: "roof inspection aurora co", ranks: [12, 10, 8, 6, 4, 3, 3, 2, 2, 2, 2, 2] },
  { q: "denver roofing company", ranks: [23, 21, 18, 15, 12, 10, 9, 8, 7, 6, 6, 5] },
  { q: "metal roof cost colorado", ranks: [31, 28, 22, 17, 14, 11, 9, 8, 6, 5, 5, 4] },
];

/** What shipped, on the month it shipped. */
export const EVENTS: { month: number; label: string }[] = [
  { month: 1, label: "Crawl fixes live" },
  { month: 3, label: "Cost guide published" },
  { month: 6, label: "Cited in AI Overview" },
];

export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
