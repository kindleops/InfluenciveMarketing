/*
 * /services/local-seo: a Phoenix plumbing and air conditioning company's
 * local search, followed through its Business Profile (completed), a rank
 * grid across the East Valley (four snapshots through the year), and its
 * reviews and listings (answered, then made to agree).
 *
 * Every figure is a working figure inside the client's own tools (ranks,
 * review counts, listing fields), never a result claimed for the studio.
 * The business, its competitors and their domains are coined names on the
 * reserved .example ending; phone numbers are in the 555-01xx range set
 * aside for fiction.
 */

export const ACCOUNT = { name: "Tervale Plumbing & Air", host: "tervale.example", initial: "T", tint: "#9a4a2c" };
export const PHONE = "(602) 555-0148";
export const ADDRESS = "4120 N Quillmar Pkwy, Suite 120, Phoenix, AZ 85016";

/* ---- Business Profile ----------------------------------------------------- */

export const CATEGORIES = ["Water heater installation service", "Air conditioning repair service"];
export const AREAS = ["Tempe", "Mesa", "Scottsdale", "Chandler"];
export type Photo = "van" | "heater" | "ac" | "sink" | "crew";
export const PHOTOS_BEFORE: Photo[] = ["van", "sink"];
export const PHOTOS_ADDED: Photo[] = ["heater", "ac", "crew"];
export const POST = { title: "Water heaters replaced the same day", body: "Tank and tankless, across Phoenix and the East Valley. Call before noon." };

/** Profile strength: the fields a complete profile has, and which are done at each beat. */
export const CHECKS = [
  { label: "Name, phone and hours", from: 0 },
  { label: "Primary category", from: 0 },
  { label: "Additional categories", from: 1 },
  { label: "Service area", from: 2 },
  { label: "Photos from the last 30 days", from: 3 },
  { label: "An update in the last 7 days", from: 4 },
];

/* ---- Rank grid ------------------------------------------------------------ */

export const QUERY = "water heater repair";
export const SNAPSHOTS = ["January", "April", "July", "October"];
export const COLS = 7;
export const ROWS = 5;
/** Where the shop is, in grid cells. */
export const HOME = { c: 2, r: 2 };
/* A fixed scatter, so the grid is not a perfect cone: one street ranks better, one block worse. */
const NOISE = [0, 1, -1, 2, 0, -1, 1, 1, -1, 0, 0, 2, -1, 0, -1, 0, 1, 0, -1, 1, 2, 2, 0, -1, 1, 0, -2, 0, 1, -1, 0, 1, 2, -1, 0];
const SHAPE = [
  { base: 5, k: 4.6 },
  { base: 3, k: 3.4 },
  { base: 2, k: 2.4 },
  { base: 1, k: 1.7 },
];
/** The shop's rank at each grid point in each snapshot; 21 reads as "20+". */
export const GRID = SHAPE.map(({ base, k }) =>
  Array.from({ length: COLS * ROWS }, (_, i) => {
    const c = i % COLS;
    const r = Math.floor(i / COLS);
    const d = Math.hypot(c - HOME.c, (r - HOME.r) * 1.1);
    return Math.max(1, Math.min(21, Math.round(base + d * k + NOISE[i])));
  }),
);
export const top3 = (s: number) => GRID[s].filter((r) => r <= 3).length;
export const average = (s: number) => GRID[s].reduce((a, r) => a + r, 0) / GRID[s].length;

export type PackEntry = { name: string; rating: number; reviews: number; miles: number; ours?: boolean };
export const COMPETITORS: PackEntry[] = [
  { name: "Varnell Plumbing", rating: 4.6, reviews: 488, miles: 2.1 },
  { name: "Dunwick Plumbing & Drain", rating: 4.4, reviews: 921, miles: 3.4 },
  { name: "Ostwick Air & Plumbing", rating: 4.7, reviews: 156, miles: 1.2 },
];
/** The shop's position in the map's top three from the center of its area, by snapshot (null: below the three). */
export const OUR_PACK = [null, 3, 2, 1];
export const OUR_REVIEWS = [212, 241, 268, 297];

/* ---- Reviews and listings ------------------------------------------------- */

export const REVIEWS = [
  { name: "Marisol R.", stars: 5, when: "Just now", text: "Our water heater went out on a Sunday. They had a new one in by 2 pm and hauled the old tank away.", fresh: true },
  { name: "Greg A.", stars: 3, when: "2 days ago", text: "The technician was great, but it took three calls to get on the schedule.", reply: "Thanks, Greg. Three calls is too many. We have added a second dispatcher in the mornings so you reach a person the first time." },
  { name: "Priya S.", stars: 5, when: "1 week ago", text: "Quoted the AC repair before starting and stuck to it. Fast and tidy.", replied: true },
];

export type Listing = { site: string; mark: "google" | "apple" | "bing" | "yelp" | "facebook" | "house"; field?: string; was?: string; now?: string; fix?: 1 | 2 };
export const LISTINGS: Listing[] = [
  { site: "Google Business Profile", mark: "google" },
  { site: "Apple Business Connect", mark: "apple", field: "Phone", was: "(602) 555-0119", now: PHONE, fix: 1 },
  { site: "Bing Places", mark: "bing", field: "Name", was: "Tervale Plumbing", now: "Tervale Plumbing & Air", fix: 1 },
  { site: "Yelp", mark: "yelp", field: "Hours", was: "Not listed", now: "Open 24 hours", fix: 2 },
  { site: "Facebook", mark: "facebook" },
  { site: "Nextdoor", mark: "house", field: "Address", was: "Suite 104", now: "Suite 120", fix: 2 },
];
