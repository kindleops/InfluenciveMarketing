import type { CitationSource } from "@/labs/ui/citation-answer/CitationAnswer";

/* The citation answer's one story, shared by the Experience and the
   Developer demo. Example data: Fenwright is a fictional architecture
   practice and the Weighhouse one of its fictional, unbuilt projects. Every
   publisher, title, date and passage below is fictional and written for this
   demo; none is quoted from a real publication. */

export const QUESTION = "Can the Weighhouse’s solid brick walls take insulation on the inside without trapping moisture?";

export const ANSWER = [
  "Yes, with care. A solid brick wall stays sound because it dries in both directions; insulation on the inside slows the inward drying and leaves the brick colder and wetter in winter [bfq] [halden]. The risk is greatest where rain already reaches the wall, so the first question is how wet the Weighhouse walls are now [halden].",
  "They are wetter on the canal side. The condition survey found damp readings up to head height on the north wall, with cracked cement pointing and a blocked gutter outlet above it [survey]. Repointing in lime and mending the gutter come first, and the wall should stand through a winter before it is lined [halden] [journal].",
  "For the lining itself, the sources favour thin, vapour-open boards such as wood fibre over foil-faced foam [swrg] [bfq]. Monitored walls lined with open boards stayed close to their old moisture levels; walls lined with closed boards wetted up behind the board [swrg]. Timber joists that bear into the north wall should stay out of the insulated zone, or be inspected every year [halden].",
];

/** A short name for each paragraph, for the evidence table. */
export const PARAGRAPHS = ["Why the risk", "The wall as it is", "What to line it with"];

export const SOURCES: CitationSource[] = [
  {
    id: "bfq",
    title: "Moisture in solid brick walls after internal insulation",
    publisher: "Building Fabric Quarterly (fictional journal)",
    date: "2024-05-06",
    locator: "p. 18",
    passage: "Internal insulation lowers the winter temperature of the brick behind it, and with it the wall’s ability to dry inwards. Walls exposed to driving rain showed the largest change.",
  },
  {
    id: "halden",
    title: "Retrofit for Solid Walls, second edition",
    publisher: "Halden Press (fictional publisher)",
    date: "2025-02-10",
    locator: "section 6",
    passage: "Deal with the water first. Repoint, mend the gutters and let the wall dry before lining it, and keep joist ends out of the cold zone or inspect them.",
  },
  {
    id: "survey",
    title: "The Weighhouse, condition survey",
    publisher: "Fenwright site record (fictional practice)",
    date: "2025-09-18",
    locator: "sheet 4",
    passage: "North wall, canal side: damp readings to 1.8 m above floor level. Cement pointing cracked and eroded. Outlet of the east gutter blocked.",
  },
  {
    id: "journal",
    title: "Lime, brick and patience",
    publisher: "Fenwright Journal (fictional practice)",
    date: "2026-01-12",
    passage: "We let a repointed wall stand through one winter before lining it. In that time the wall tells you whether the repairs worked.",
  },
  {
    id: "swrg",
    title: "Vapour-open boards on brick: a monitored comparison",
    publisher: "Solid Wall Retrofit Group (fictional)",
    date: "2023-11-27",
    passage: "Walls lined with vapour-open wood fibre stayed close to their earlier moisture levels over three winters. Walls lined with foil-faced foam wetted up at the brick face.",
  },
];

/** What kind of evidence each source is, for the evidence panel. */
export const KINDS: Record<string, string> = {
  bfq: "Research paper",
  halden: "Guidance",
  survey: "Site record",
  journal: "Practice note",
  swrg: "Monitoring study",
};

/** What none of the sources covers. Written by the person who checked the answer. */
export const GAP = "None of the sources measured the Weighhouse walls through a winter. Sheet 4 records the readings of one day in September.";
