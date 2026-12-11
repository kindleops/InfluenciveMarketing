/**
 * What every route hero receives. Plain data (serializable), so a hero can be
 * a client component loaded in its own chunk. The hero owns its whole
 * composition: layout, type, light, motion. It must render, exactly once:
 *   - <HeroCrumbs crumbs={data.crumbs} /> (from @/components/landing/Landing)
 *   - an <h1 id="page-title"> carrying the page's title
 *   - the primary call to action (and the secondary, if given)
 * and its root must be <section aria-labelledby="page-title">.
 */
export type HeroLink = { label: string; href: string };
export type HeroData = {
  crumbs: { name: string; path: string }[];
  eyebrow: string;
  title: [string, string];
  lead: string;
  primary: HeroLink;
  secondary?: HeroLink;
  facts?: { label: string; value: string }[];
  tone: "blue" | "gold" | "violet" | "teal";
  /** Short service or industry name, for labels inside the scene. */
  name: string;
};
