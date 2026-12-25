import type { KeyboardEvent } from "react";

/*
 * A set of choices is one stop for the Tab key: the arrows, Home and End
 * move within it, and the choice follows the focus.
 */
export const arrows = (at: number, choose: (i: number) => void) => (e: KeyboardEvent<HTMLElement>) => {
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
  const last = all.length - 1;
  const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: last }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const i = to < 0 ? last : to > last ? 0 : to;
  choose(i);
  all[i].focus({ preventScroll: true });
};
