/** What every family hero shares: the trail and the two calls to action. */
export type HeroLink = { label: string; href: string };
export type HeroLinks = {
  crumbs: { name: string; path: string }[];
  primary: HeroLink;
  secondary?: HeroLink;
};

/** The first sentence of a passage, for a one-line note. */
export const firstSentence = (t: string) => t.split(/(?<=[.!?])\s/)[0];
