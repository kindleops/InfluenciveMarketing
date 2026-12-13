import type { CitationSource } from "@/labs/ui/citation-answer/CitationAnswer";

/* Example data. Every publisher, title and passage below is fictional and
   written for this demo; none is quoted from a real publication. */

export const QUESTION = "How long can a sourdough starter go unfed in the fridge, and how do you bring it back?";

export const ANSWER = [
  "Fed just before it goes into the fridge, a starter will usually sit for one to two weeks without trouble [rye]. Past that, expect a grey liquid on top and a slower first rise, which is a sign of hunger rather than spoilage [handbook].",
  "To bring it back, pour off the liquid, discard most of the starter and feed it at room temperature, twice a day, until it doubles within about six hours of a feed [northfold] [handbook]. After a long gap this can take two or three days [rye].",
  "Throw it out if you see pink or orange streaks, or fuzzy mould on the surface: those are not part of normal fermentation [bulletin]. For a planned closure, a stiffer starter (less water than flour) slows fermentation and lasts longer [northfold] [guild].",
];

export const SOURCES: CitationSource[] = [
  {
    id: "rye",
    title: "Keeping a starter through a holiday closure",
    publisher: "The Rye Ledger (fictional journal)",
    date: "2025-11-02",
    passage: "A starter fed and chilled at once came back within a day after a fortnight. After a month it needed two or three days of regular feeds before it rose reliably.",
  },
  {
    id: "handbook",
    title: "Starter Care, third edition",
    publisher: "Halden Press (fictional publisher)",
    date: "2024-09-01",
    locator: "p. 41",
    passage: "The dark liquid that collects on a resting starter is alcohol from hungry yeast. Pour it off and feed; it is not a sign of spoilage.",
  },
  {
    id: "northfold",
    title: "Cold storage notes for bakery teams",
    publisher: "Northfold Baking School (fictional school)",
    date: "2026-03-14",
    locator: "section 2",
    passage: "Revive at room temperature with two feeds a day. The starter is ready when it doubles within six hours of a feed. A stiff starter keeps longer in the cold.",
  },
  {
    id: "bulletin",
    title: "Fermentation and spoilage: what to discard",
    publisher: "Coastal Kitchen Safety Collective (fictional)",
    date: "2025-06-30",
    passage: "Pink, orange or red streaks, and raised fuzzy growth, mean the culture should be thrown away rather than rescued.",
  },
  {
    id: "guild",
    title: "Members' letter, winter issue",
    publisher: "Millbrook Bakers' Guild (fictional)",
    date: "2026-01-20",
    passage: "Before the winter break, several members switch to a stiff starter at about half hydration and report fewer problems on return.",
  },
];
