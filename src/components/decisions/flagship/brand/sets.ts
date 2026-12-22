import { CARD, TAB } from "./common";
import { HARBECK } from "./harbeck";
import type { Identity } from "./identities";
import type { Thing } from "./parts";
import { SAGGAR } from "./saggar";
import { SORDINO } from "./sordino";

/** What each identity shows, and where. Every company gets its own list and its own page: none is another recoloured. */
type Set = {
  /** From an icon to a building, smallest first, with a word for the ruler. */
  sizes: { thing: Thing; word: string; /** the mark on screen, px on a wide window */ px: number }[];
  /** Beside the drawing: a cropped cut-out of one application. */
  beside: { thing: Thing; view: string };
  /** The presentation spread: a thing, and its place in the grid. */
  spread: { thing: Thing; at: "full" | "wide" | "third" }[];
};

export const SETS: Record<Identity["id"], Set> = {
  harbeck: {
    sizes: [
      { thing: TAB, word: "Icon", px: 150 },
      { thing: CARD, word: "Card", px: 86 },
      { thing: HARBECK.SIGN, word: "Sign", px: 104 },
      { thing: HARBECK.COAT, word: "Coat", px: 132 },
      { thing: HARBECK.TUG, word: "Tug", px: 82 },
      { thing: HARBECK.SHED, word: "Shed", px: 250 },
    ],
    beside: { thing: HARBECK.SIGN, view: "70 50 500 610" },
    spread: [
      { thing: HARBECK.SHED, at: "wide" },
      { thing: HARBECK.SIGN, at: "third" },
      { thing: HARBECK.COAT, at: "third" },
      { thing: HARBECK.DOCKET, at: "third" },
      { thing: HARBECK.APP, at: "third" },
      { thing: HARBECK.TUG, at: "full" },
    ],
  },
  saggar: {
    sizes: [
      { thing: TAB, word: "Icon", px: 150 },
      { thing: CARD, word: "Card", px: 86 },
      { thing: SAGGAR.CARTON, word: "Carton", px: 118 },
      { thing: SAGGAR.BLADE, word: "Sign", px: 226 },
      { thing: SAGGAR.VAN, word: "Van", px: 138 },
      { thing: SAGGAR.FRONT, word: "Wall", px: 170 },
    ],
    beside: { thing: SAGGAR.CARTON, view: "33 118 556 512" },
    spread: [
      { thing: SAGGAR.CARTON, at: "third" },
      { thing: SAGGAR.FRONT, at: "wide" },
      { thing: SAGGAR.VAN, at: "full" },
      { thing: SAGGAR.APRON, at: "third" },
      { thing: SAGGAR.PLANNER, at: "third" },
      { thing: SAGGAR.BLADE, at: "third" },
    ],
  },
  sordino: {
    sizes: [
      { thing: TAB, word: "Icon", px: 150 },
      { thing: CARD, word: "Card", px: 86 },
      { thing: SORDINO.DOOR, word: "Door", px: 132 },
      { thing: SORDINO.TOTE, word: "Bag", px: 250 },
      { thing: SORDINO.POSTERS, word: "Poster", px: 176 },
      { thing: SORDINO.HALL, word: "Hall", px: 420 },
    ],
    beside: { thing: SORDINO.PROGRAM, view: "50 30 700 660" },
    spread: [
      { thing: SORDINO.HALL, at: "full" },
      { thing: SORDINO.PROGRAM, at: "third" },
      { thing: SORDINO.DOOR, at: "third" },
      { thing: SORDINO.TOTE, at: "third" },
      { thing: SORDINO.TICKET, at: "third" },
      { thing: SORDINO.POSTERS, at: "wide" },
    ],
  },
};
