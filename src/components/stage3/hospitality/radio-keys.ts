import type { KeyboardEvent } from "react";

/**
 * Keyboard handling for a custom `role="radiogroup"`: attach to the group's
 * onKeyDown. Arrow keys move to the next or previous radio and select it,
 * Home and End go to the first and last. Pair it with a roving tabindex
 * (only the checked radio has tabIndex 0).
 */
export function radioKeys(e: KeyboardEvent<HTMLElement>, select: (index: number) => void) {
  const radios = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'));
  const i = radios.indexOf(e.target as HTMLElement);
  if (i < 0) return;
  const last = radios.length - 1;
  let n = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") n = i === last ? 0 : i + 1;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = i === 0 ? last : i - 1;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = last;
  if (n < 0) return;
  e.preventDefault();
  select(n);
  radios[n].focus();
}
