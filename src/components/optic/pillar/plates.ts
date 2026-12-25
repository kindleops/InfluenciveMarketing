import { existsSync } from "node:fs";
import path from "node:path";
import { photograph } from "../stills";

/*
 * The photographs the pillar pages and the capabilities hang. Most belong to
 * the site's one series (public/optic/still); back-end engineering and AI
 * automation have pictures of their own pages, developed here with their
 * lights on (public/optic/pillar), and branding lends its funnel.
 */
export type Plate = {
  /** The file without its frame and type. */
  base: string;
  alt: string;
  light: "night" | "morning";
  /** Pixels of the wide file. */
  size: [number, number];
  /** There is a frame of its own for upright places. */
  tall: boolean;
};

type Entry = { alt: string; light?: "morning"; base?: string; size?: [number, number] };

const PLATES: Record<string, Entry> = {
  "web-app-dock": { alt: "A freight dock at dusk after rain: huge painted numerals, door 3 rolled up on warm light and stacked pallets, and the wall display that names the load." },
  "frontend-button": { light: "morning", alt: "A single glazed button as large as a table, “Check dates” inlaid in black, its long shadow in low morning sun." },
  "web-design-caret": { alt: "The words “Good tools, kept” pressed in black ink into heavy pale paper at night, lit only by a glowing peach text cursor that stands after the last letter." },
  backend: { base: "/optic/pillar/backend", size: [2000, 1250], alt: "Five sheets of glass, one above the other, with a thread of light running down through them: Edge, API, Queue, Workers, Database." },
  ai: { base: "/optic/pillar/ai", size: [1920, 875], alt: "A supplier’s invoice on a desk at night under a heavy glass lens; the freight charge is circled in ink and ticked." },
  "agent-badge": { alt: "A clear badge on a lanyard: Support agent, Quarrow Outfitters. Decides alone: refunds up to $150. On a peach strip, asks a person first: refunds over $150." },
  "workflow-tube": { light: "morning", alt: "A pneumatic mail tube in glass and brass; inside, a capsule with a supplier’s bill for $564, on its way to the station marked Accounting." },
  "custom-ai-binders": { alt: "A row of service manuals and handbooks on a dark shelf; from one of them a peach page marker stands up and reads p. 41." },
  "seo-drawer": { alt: "An open library card drawer in oak; among many plain cards one stands up, reading “roof inspection aurora co”, with a peach tab." },
  "paid-lightbox": { alt: "A lit poster box on a wet street at night: “The five quart stockpot”, $68, ships free." },
  "cro-crowd": { light: "morning", alt: "Hundreds of small wooden pegs stream toward a narrow gate and crowd before a low step; only a few stand beyond it." },
  "automation-pigeonholes": { light: "morning", alt: "A white sorting cabinet with brass name plates and a card in almost every pigeonhole; one card, in peach, stands out in front of a person’s name." },
  "analytics-prism": { alt: "A glass prism on black stone: a thin white beam enters it and leaves as five bands of light, each falling on one line of a printed ledger." },
  "local-town": { alt: "An architect’s model of a neighborhood at dusk; on one corner a single shop window is lit and its light falls on the street." },
  brand: { base: "/optic/branding/funnel", size: [2000, 1182], alt: "The yellow funnel of a ship at dusk, painted with the company’s blue mark, harbor lights far behind it." },
};

const there = (base: string, frame: string) => existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public", `${base}${frame}.avif`));

/** The picture, once it is taken. Read while the page is built. */
export function plate(id: string): Plate | undefined {
  const p = PLATES[id];
  if (!p) return undefined;
  const base = p.base ?? `/optic/still/${id}`;
  const own = id === "brand";
  if (!there(base, own ? "" : "-wide")) return undefined;
  return { base: own ? base : `${base}-wide`, alt: photograph(id)?.alt ?? p.alt, light: p.light ?? "night", size: p.size ?? [2000, 1200], tall: !own && there(base, "-tall") };
}

/** The object a page opens with, when both of its frames are there. */
export const object = (id: string, alt: string, light: "night" | "morning" = "night") => photograph(id) ?? (there(`/optic/still/${id}`, "-wide") && there(`/optic/still/${id}`, "-tall") ? { still: id, alt, light } : undefined);
