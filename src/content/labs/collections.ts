/* Curated collections of Labs resources (F-14D-REFINE §02, discovery mode 3).
   Each collection is an editorial reading order through the catalogue, with a
   short note per item saying why it is there. Items are catalogue `href`s; the
   pages drop any href the catalogue no longer has, so a renamed resource can
   never produce a dead link. Notes describe only what each resource actually
   does today. Collections may share items. */

export type CollectionItem = {
  /** A catalogue href (src/content/labs/catalog.generated.json). */
  href: string;
  /** One or two sentences: why this item, in this place in the order. */
  note: string;
};

export type Collection = {
  slug: string;
  title: string;
  /** One line under the title in lists. */
  line: string;
  /** The editorial introduction, one short paragraph per entry. */
  intro: string[];
  items: CollectionItem[];
  /** The visual register of the collection's pages. */
  tone: "glass" | "agent" | "drawing" | "motion" | "product";
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "light-and-glass",
    title: "Light and glass",
    line: "The screen treated as a material: refraction, caustics and cold daylight.",
    tone: "glass",
    intro: [
      "Four pieces that model something real about light: a ray bending through the curved edge of a lens, the bright net a pool's surface throws on its floor, the flat northern daylight a brand is photographed in.",
      "Each one also has a still state, designed for visitors who ask for less motion, so the light holds instead of disappearing.",
    ],
    items: [
      {
        href: "/preview/labs/playgrounds/optical-glass",
        note: "Start here. Drag a lens over type and set real indices of refraction: water 1.333, crown glass 1.52, diamond 2.42. Export the image or the settings.",
      },
      {
        href: "/preview/labs/ui/optical-glass",
        note: "The same optics as a component for bars and panels. Its tint never falls below the opacity that keeps text readable over any backdrop.",
      },
      {
        href: "/preview/labs/ui/caustic-field",
        note: "Moving light as a background, drawn by a small WebGL shader written from first principles. It pauses off screen and holds one frame under reduced motion.",
      },
      {
        href: "/preview/labs/kits/halvarre",
        note: "An identity built around cold light: a frosted bottle, snow-white paper and light studies at three times of day, all generated from one palette.",
      },
    ],
  },
  {
    slug: "interfaces-for-ai-agents",
    title: "Interfaces for AI agents",
    line: "Show the work: what an agent did, what it is about to do, and where its claims come from.",
    tone: "agent",
    intro: [
      "When software acts on someone's behalf, the interface has three jobs: let people follow what it is doing, stop it before anything consequential, and show the source of every claim.",
      "These components do those jobs with example data. None of them is connected to a model; each one works with whatever your agent produces.",
    ],
    items: [
      {
        href: "/preview/labs/ui/agent-run-log",
        note: "Follow a run as it happens: the plan, each tool call with its arguments, redacted values and retries, in a log a screen reader can keep up with.",
      },
      {
        href: "/preview/labs/ui/approval-gate",
        note: "The moment before a consequential action. A person reads the stated consequence, confirms by press or hold, and keeps an undo window afterwards.",
      },
      {
        href: "/preview/labs/ui/citation-answer",
        note: "An answer whose claims point at passages, with publisher and date. Before script loads it is plain footnotes, so nothing depends on JavaScript to be checked.",
      },
      {
        href: "/preview/labs/ui/trace-waterfall",
        note: "Not agent-specific, and useful for that reason: the same tree grid reads any traced request, including an agent's chain of tool calls, by keyboard.",
      },
    ],
  },
  {
    slug: "brand-launch-fenwright",
    title: "Brand launch: Fenwright",
    line: "A fictional architecture practice, from drawing conventions to a working website.",
    tone: "drawing",
    intro: [
      "Fenwright is a fictional practice, made to show a complete launch. Its identity comes from the conventions of its own drawings: section lines, north points, and a red that marks new work.",
      "Read in this order to see one set of rules become a brand, then a website, then the pages people share. Every artefact carries its fictional label.",
    ],
    items: [
      {
        href: "/preview/labs/kits/fenwright",
        note: "The identity: the mark, a lettered wordmark on the width axis, palette and type. Customise it and download the editable kit.",
      },
      {
        href: "/preview/labs/sites/fenwright",
        note: "The practice website built from the kit's tokens: drawn plates, project schedules and an essay. Its source imports nothing from Labs, so it can be taken whole.",
      },
      {
        href: "/preview/labs/tools/oklch-palette",
        note: "Before changing the palette, check it: perceptual steps and a full contrast matrix, the same test the kit applies to survey red on paper.",
      },
      {
        href: "/preview/labs/tools/share-ready-head",
        note: "The last step of any launch: title, description, Open Graph and structured data, previewed as a search result and a link card.",
      },
    ],
  },
  {
    slug: "motion-with-purpose",
    title: "Motion with purpose",
    line: "Movement that explains something, with a designed still state for each piece.",
    tone: "motion",
    intro: [
      "Every movement here carries information: a headline resolving into its final setting, a divider gliding once to where you clicked, a fill that shows how long to keep holding.",
      "Reduced motion is treated as a design brief, not a switch. Each page shows its still state beside the moving one.",
    ],
    items: [
      {
        href: "/preview/labs/ui/width-axis-headline",
        note: "Animates the typeface's own width and weight, letter by letter, without moving the layout. Under reduced motion it is set, never hidden.",
      },
      {
        href: "/preview/labs/tools/easing-editor",
        note: "Shape cubic-bezier curves and springs on an interface preview, and write the reduced-motion alternative next to the curve.",
      },
      {
        href: "/preview/labs/ui/approval-gate",
        note: "A hold that fills, so the hand knows how long is left. Under reduced motion the fill becomes a countdown in whole steps.",
      },
      {
        href: "/preview/labs/ui/wipe-comparator",
        note: "The divider glides once to a click or a long key jump, then stops. Only your own drag moves it continuously.",
      },
    ],
  },
  {
    slug: "start-a-product",
    title: "Start a product",
    line: "Navigation, search, colour and share metadata for the first week of a product site.",
    tone: "product",
    intro: [
      "The unglamorous first week of a product site decides a lot: whether navigation scales past ten pages, whether search answers the keyboard, whether the palette passes contrast, whether links look right when shared.",
      "Two components to install and two tools to run, each usable on its own.",
    ],
    items: [
      {
        href: "/preview/labs/ui/mega-menu",
        note: "Section panels with a statement, typeset link columns and a preview of the focused link, becoming an accordion sheet on narrow screens.",
      },
      {
        href: "/preview/labs/ui/command-palette",
        note: "Search and run commands from the keyboard, built on the native dialog and the ARIA combobox pattern, ranked so word starts win.",
      },
      {
        href: "/preview/labs/tools/oklch-palette",
        note: "Perceptual scales from one or more seed colours, gamut-mapped, checked in a contrast matrix and exported as CSS, Tailwind or design tokens.",
      },
      {
        href: "/preview/labs/tools/share-ready-head",
        note: "Write the head once and see it as a search result, a link card and Next.js metadata, all in the browser.",
      },
    ],
  },
];

export function collectionBySlug(slug: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

/** The collections an item appears in, in list order. */
export function collectionsOf(href: string): Collection[] {
  return COLLECTIONS.filter((c) => c.items.some((i) => i.href === href));
}
