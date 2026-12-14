/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Easing hand-off: a link that opens the width-axis headline with this
 * curve applied. The contract (docs/labs/REFINEMENT-LANES.md):
 *
 *   /preview/labs/ui/width-axis-headline?ease=<css easing>
 *
 * The receiving page validates and length-caps the value. Labs URL state
 * keeps at most 200 characters per value, so a longer linear() is handed
 * over as its closest cubic-bezier() instead, and the tool says so.
 */

export const EASE_TARGET = "/preview/labs/ui/width-axis-headline";
export const EASE_MAX = 200;

export type EaseLink = { href: string; sent: string; shortened: boolean };

export function easeLink(easing: string, fallback?: string): EaseLink {
  const fits = easing.length <= EASE_MAX;
  const sent = fits || !fallback ? easing.slice(0, EASE_MAX) : fallback;
  return { href: `${EASE_TARGET}?ease=${encodeURIComponent(sent)}`, sent, shortened: !fits };
}

/** Labs motion components whose CSS uses the Ascervon "Out" curve, cubic-bezier(0.16, 1, 0.3, 1). */
export const MOTION_COMPONENTS: { title: string; href: string; where: string }[] = [
  { title: "Width-axis headline", href: "/preview/labs/ui/width-axis-headline", where: "the width and weight transition" },
  { title: "Mega-menu", href: "/preview/labs/ui/mega-menu", where: "the panel drop, phone sheet and chevron" },
  { title: "Wipe comparator", href: "/preview/labs/ui/wipe-comparator", where: "the glide after a key press or click" },
  { title: "Command palette", href: "/preview/labs/ui/command-palette", where: "the dialog entry" },
  { title: "Citation answer", href: "/preview/labs/ui/citation-answer", where: "the preview card rise" },
  { title: "Trace waterfall", href: "/preview/labs/ui/trace-waterfall", where: "the bar draw-in on request" },
  { title: "Caustic field", href: "/preview/labs/ui/caustic-field", where: "the poster-to-live fade" },
];
