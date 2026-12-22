import type { Kind, Shape } from "./marks";

/*
 * Three invented companies, each with a complete identity: a mark (./marks),
 * a palette with roles, a type world, and three positions it could take.
 * A position is a sentence and what the company gives up to say it; it sets
 * the mark's geometry, the type's cut and spacing, and the voice.
 *
 * Nothing here is a client, a real business or a real person.
 */

export type Swatch = { id: string; name: string; hex: string; role: string; share: number };

export type Type = {
  /** CSS for the voice: weight, width, tracking, leading, case, style. */
  weight: number;
  stretch?: number;
  track: number;
  lead: number;
  caps?: boolean;
  italic?: boolean;
  /** Size against the identity's own scale. */
  size: number;
  /** The cut in words, for the specimen's caption. */
  spec: string;
};

export type Position = {
  id: string;
  /** One word for the docket. */
  word: string;
  /** The sentence. */
  line: string;
  /** What it gives up. */
  gives: string;
  /** How the drawing answers it. */
  drawn: string;
  shape: Shape;
  type: Type;
  /** The same three moments, in this position's words. */
  says: { news: string; delay: string; door: string };
};

export type Fix = { title: string; text: string; /** where the loupe goes, on the 100-unit square */ at: [number, number] };

export type Identity = {
  id: "harbeck" | "saggar" | "sordino";
  kind: Kind;
  name: string;
  trade: string;
  what: string;
  idea: string;
  face: string;
  ink: string;
  ground: string;
  colors: Swatch[];
  positions: Position[];
  fixes: Fix[];
  motion: { title: string; text: string };
};

export const IDENTITIES: Identity[] = [
  {
    id: "harbeck",
    kind: "hawser",
    name: "Harbeck",
    trade: "Towage",
    what: "Harbor tugs, day and night",
    idea: "Two bollards and the line made fast between them.",
    face: "Archivo",
    ink: "hull",
    ground: "funnel",
    colors: [
      { id: "funnel", name: "Funnel yellow", hex: "#F7B90C", role: "Leads. Funnels, coats, the shed.", share: 46 },
      { id: "hull", name: "Hull black", hex: "#14181B", role: "The mark and all reading text.", share: 30 },
      { id: "house", name: "House white", hex: "#F3F2EC", role: "Paper, screens, deckhouses.", share: 17 },
      { id: "oxide", name: "Red oxide", hex: "#8E2F1F", role: "Below the waterline, and for warnings.", share: 7 },
    ],
    positions: [
      {
        id: "steady",
        word: "Steady",
        line: "The tow nobody talks about.",
        gives: "Speed as a selling point.",
        drawn: "A heavy line with slack in it. Slack absorbs the shock.",
        shape: { post: 25, round: 1, sag: 8.5, line: 16, lean: 0, gap: 2.6 },
        type: { weight: 780, stretch: 118, track: -0.022, lead: 0.98, size: 0.84, spec: "Archivo Expanded, 780" },
        says: {
          news: "Tug alongside at 04:10. We hold until your pilot is aboard.",
          delay: "Fog on the channel. We wait with you and leave when it lifts.",
          door: "Stand clear of the line.",
        },
      },
      {
        id: "first",
        word: "First",
        line: "First line on, any hour.",
        gives: "Work booked months ahead.",
        drawn: "The line pulls taut and the posts lean into it.",
        shape: { post: 23, round: 0.4, sag: 0, line: 12, lean: 11, gap: 2.4 },
        type: { weight: 800, stretch: 66, track: -0.006, lead: 0.88, caps: true, size: 1.16, spec: "Archivo Condensed, 800, capitals" },
        says: {
          news: "Called 03:52. Moving 03:58. With you 04:10.",
          delay: "Fog. Holding at buoy 6. Next word 04:30.",
          door: "Line live. Keep back.",
        },
      },
      {
        id: "local",
        word: "Local",
        line: "The harbor’s own tugs.",
        gives: "Work in any other port.",
        drawn: "Corners worn round, like bollards that have been used.",
        shape: { post: 24, round: 7.5, sag: 6, line: 17, lean: 0, gap: 2.8 },
        type: { weight: 600, stretch: 100, track: -0.03, lead: 1.02, size: 0.95, spec: "Archivo, 600" },
        says: {
          news: "Morning, captain. Same berth as last time, same crew.",
          delay: "It’s thick out there. Put the coffee on, we’ll come when it clears.",
          door: "Mind the line, please.",
        },
      },
    ],
    fixes: [
      { title: "The line sits above the middle", text: "Placed at the exact middle, it looks as if it is sinking.", at: [31, 40] },
      { title: "The line is thinner than the posts", text: "At equal weight, a horizontal stroke looks heavier than a vertical one.", at: [69, 51] },
      { title: "The slack gains weight at its foot", text: "Drawn at one height all the way, the curve looks thin where it turns.", at: [50, 62] },
    ],
    motion: { title: "Takes up the slack", text: "Everything settles once, like a line coming tight. Nothing bounces." },
  },
  {
    id: "saggar",
    kind: "tiles",
    name: "Saggar",
    trade: "Tile Works",
    what: "Glazed wall tile, made to order",
    idea: "An S from two tiles, each used twice.",
    face: "Besley",
    ink: "slip",
    ground: "bottle",
    colors: [
      { id: "bottle", name: "Bottle glaze", hex: "#0E4538", role: "Leads. Walls, vans, box lids.", share: 44 },
      { id: "slip", name: "Pink slip", hex: "#F3BBAE", role: "The mark on green, and every surprise.", share: 24 },
      { id: "tin", name: "Tin white", hex: "#F6F4EC", role: "Paper and unprinted tile.", share: 22 },
      { id: "plum", name: "Manganese", hex: "#3A2030", role: "Reading text. Never a background for green.", share: 10 },
    ],
    positions: [
      {
        id: "hand",
        word: "By hand",
        line: "No two tiles alike.",
        gives: "A perfect match between batches.",
        drawn: "Soft corners, wide joints, and nothing quite square.",
        shape: { joint: 4.4, curve: 0.62, bite: 0.62, soft: 3.4, loose: 1.6 },
        type: { weight: 500, track: -0.012, lead: 1.06, size: 0.98, spec: "Besley, 500" },
        says: {
          news: "Your tiles came out of the kiln today. The greens ran a little. We like them.",
          delay: "One load cracked in the kiln. We are pressing it again. Nine more days.",
          door: "Please touch.",
        },
      },
      {
        id: "exact",
        word: "Exact",
        line: "Flat, square, and the same every time.",
        gives: "One-off colors.",
        drawn: "True quarter circles and a joint as thin as a saw cut.",
        shape: { joint: 1.8, curve: 0.5523, bite: 0.67, soft: 0.1, loose: 0 },
        type: { weight: 400, track: -0.028, lead: 1.02, size: 0.9, spec: "Besley, 400, set tight" },
        says: {
          news: "Order 2186 is ready. 214 tiles, one shade, two spares.",
          delay: "The kiln is down until Thursday. New date: March 14.",
          door: "Showroom. 10 to 5.",
        },
      },
      {
        id: "everyday",
        word: "Everyday",
        line: "Good tile for ordinary kitchens.",
        gives: "The showroom in the design district.",
        drawn: "Fuller shapes and a smaller bite. It reads across a road.",
        shape: { joint: 3, curve: 0.5523, bite: 0.48, soft: 1.2, loose: 0 },
        type: { weight: 840, track: -0.03, lead: 1, size: 1, spec: "Besley, 840" },
        says: {
          news: "Your splashback is ready. Bring a friend, it is heavy.",
          delay: "We got this one wrong. New tiles Friday, no charge.",
          door: "Come in. Muddy boots are fine.",
        },
      },
    ],
    fixes: [
      { title: "The round tiles swell", text: "A quarter circle in the same square looks smaller than its neighbor, so its curve runs past the edge.", at: [18, 18] },
      { title: "The horns are blunted", text: "A sharp point breaks in the kiln and fills in on press. The tip is rounded off.", at: [92, 34] },
      { title: "One joint, four tiles", text: "The gap is the same everywhere. It is the fifth shape in the mark.", at: [50, 50] },
    ],
    motion: { title: "Turns a quarter", text: "Tiles only move the way a setter moves them: a quarter turn, then still." },
  },
  {
    id: "sordino",
    kind: "string",
    name: "Sordino",
    trade: "Hall",
    what: "Chamber music, 180 seats",
    idea: "One string, seen at several moments of one swing.",
    face: "Bodoni Moda",
    ink: "felt",
    ground: "ivory",
    colors: [
      { id: "ivory", name: "Key ivory", hex: "#F3EFE6", role: "Leads. Most of every page is empty.", share: 52 },
      { id: "felt", name: "Damper red", hex: "#BF1230", role: "The mark, the seats, the curtain.", share: 26 },
      { id: "ebony", name: "Ebony", hex: "#17110F", role: "Reading text and the hall at night.", share: 18 },
      { id: "rosin", name: "Rosin", hex: "#D8953F", role: "One small light, never text on ivory.", share: 4 },
    ],
    positions: [
      {
        id: "quiet",
        word: "Quiet",
        line: "The quietest room in the city.",
        gives: "Anything with an amplifier.",
        drawn: "Many fine lines, close together. You have to come near.",
        shape: { lines: 8, reach: 39, inner: 0.14, weight: 2 },
        type: { weight: 400, track: -0.018, lead: 1.04, size: 1, spec: "Bodoni Moda, 400" },
        says: {
          news: "Tonight the quartet plays without microphones. You will hear the bow.",
          delay: "The cellist’s train is late. We begin at a quarter past eight.",
          door: "Quiet. Music.",
        },
      },
      {
        id: "new",
        word: "New",
        line: "Music written this year.",
        gives: "The pieces everyone already knows.",
        drawn: "Four heavy strokes. The swing is fast and wide.",
        shape: { lines: 4, reach: 41, inner: 0.34, weight: 4.4 },
        type: { weight: 560, track: -0.035, lead: 0.96, italic: true, size: 1.06, spec: "Bodoni Moda Italic, 560" },
        says: {
          news: "Tonight: a quartet finished on Tuesday.",
          delay: "The ink is still wet. Doors at 8:15.",
          door: "Playing now. Enter at the pause.",
        },
      },
      {
        id: "open",
        word: "Open",
        line: "Your first concert is here.",
        gives: "The dress code.",
        drawn: "The string swings past center, and the shape opens.",
        shape: { lines: 6, reach: 38, inner: -0.26, weight: 3.1 },
        type: { weight: 700, track: -0.03, lead: 1, size: 0.96, spec: "Bodoni Moda, 700" },
        says: {
          news: "Never been? Sit anywhere. Clap when you like.",
          delay: "We start at 8:15. The bar is open, and so is the piano.",
          door: "Come in between pieces.",
        },
      },
    ],
    fixes: [
      { title: "Lines thin where they meet", text: "At one width they clot into a knot at the crossing.", at: [50, 50] },
      { title: "The outer line is heaviest", text: "Equal lines make a grey patch. A strong edge makes an S.", at: [15, 27] },
      { title: "The ends taper to a hair", text: "A blunt end reads as cut off. A string is held.", at: [52, 9] },
    ],
    motion: { title: "Rings, then rests", text: "One pluck, then a decay. The mark is only still when it has finished." },
  },
];

export const identityOf = (id: string) => IDENTITIES.find((x) => x.id === id) ?? IDENTITIES[0];
export const colorOf = (b: Identity, id: string) => b.colors.find((c) => c.id === id)!.hex;

/** WCAG contrast between two hex colours. */
export function ratio(a: string, b: string) {
  const lum = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
