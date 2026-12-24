import type { Box } from "./lens";

/*
 * What a person leaves on the invoice, in ballpoint: the freight ringed,
 * then a tick, or a question mark for the vendor. Paper units. The page
 * draws it as strokes; the glass gets the same strokes as a picture.
 */

export type Answer = "yes" | "ask";
export const PEN_BOX: Box = [628, 546, 812, 632];

const RING = "M727 581C713 571 676 569 657 577C636 586 640 605 667 610C697 615 733 609 739 594C743 581 722 572 699 571";
export const PEN: Record<Answer, readonly string[]> = {
  yes: [RING, "M753 591C756 595 759 601 762 606C768 591 778 573 793 558"],
  ask: [RING, "M758 577C757 564 779 562 780 576C781 588 769 588 768 600", "M767.6 610.2L768 610.8"],
};

export const penPicture = (kind: Answer) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="736" height="344" viewBox="628 546 184 86" fill="none" stroke="#25338f" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${PEN[kind].map((d) => `<path d="${d}"/>`).join("")}</svg>`,
  )}`;
