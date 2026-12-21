import { ratio } from "./model";

/*
 * What the page says about the screen, read from the screen itself: its own
 * layout boxes and computed styles, after every change. Sizes are the
 * screen's own CSS pixels (offset sizes, which transforms do not change).
 */

export type Measured = {
  cols: number;
  card: number;
  side: boolean;
  menu: boolean;
  sideways: number;
  target: number;
  targetName: string;
  contrast: number;
  contrastName: string;
  cut: number;
  /** Every stop has a name to be announced by. */
  named: boolean;
  /** Where the number goes, and the name of a button that shows only a picture. */
  stops: { x: number; y: number; icon: string; at: "start" | "mid" | "end"; up: boolean }[];
  uses: { radius: number; space: number; accent: number };
};

const seen = (el: HTMLElement) => el.offsetWidth > 0 && el.offsetHeight > 0;
const rgbOf = (v: string): [number, number, number, number] => {
  const m = v.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
  return [m[0], m[1], m[2], m[3] ?? 1];
};
function ground(el: HTMLElement | null, stop: HTMLElement): [number, number, number] {
  for (let e = el; e; e = e.parentElement) {
    const c = rgbOf(getComputedStyle(e).backgroundColor);
    if (c[3] > 0.99) return [c[0], c[1], c[2]];
    if (e === stop) break;
  }
  return [255, 255, 255];
}
export function place(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== root; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y };
}
/** The name an element is announced by. */
export const nameOf = (el: HTMLElement) =>
  (el.getAttribute("aria-label") ?? (el instanceof HTMLInputElement ? el.closest("label")?.textContent : el.textContent) ?? "").replace(/\s+/g, " ").trim();
/** What a screen reader says at a stop: its name, its role and its state. */
export function spoken(el: HTMLElement) {
  const box = el instanceof HTMLInputElement;
  const role = box ? "checkbox" : el.tagName === "A" ? "link" : "button";
  const state = box ? (el.checked ? "checked" : "not checked") : el.hasAttribute("aria-pressed") ? (el.getAttribute("aria-pressed") === "true" ? "pressed" : "not pressed") : el.hasAttribute("aria-expanded") ? (el.getAttribute("aria-expanded") === "true" ? "expanded" : "collapsed") : "";
  return { name: nameOf(el), rest: [role, state].filter(Boolean).join(", ") };
}
export const stopsOf = (page: HTMLElement) => [...page.querySelectorAll<HTMLElement>("[data-f]")].filter(seen);

export function measure(page: HTMLElement): Measured {
  const grid = page.querySelector<HTMLElement>("[data-grid]");
  const card = page.querySelector<HTMLElement>("[data-card]");
  const cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length : 1;
  let target = Infinity;
  let targetName = "";
  const stops = stopsOf(page);
  for (const el of stops) {
    // A checkbox is as big as the label that carries it.
    const box = (el.closest("label") as HTMLElement | null) ?? el;
    const v = Math.min(box.offsetWidth, box.offsetHeight);
    if (v < target) {
      target = v;
      targetName = nameOf(el);
    }
  }
  let contrast = 21;
  let contrastName = "";
  let cut = 0;
  for (const el of page.querySelectorAll<HTMLElement>("[data-tx]")) {
    if (!seen(el)) continue;
    const c = rgbOf(getComputedStyle(el).color);
    const r = ratio([c[0], c[1], c[2]], ground(el, page));
    if (r < contrast) {
      contrast = r;
      contrastName = nameOf(el);
    }
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline") cut++;
  }
  const used = (t: string) => [...page.querySelectorAll<HTMLElement>(`[data-t~="${t}"]`)].filter(seen).length;
  const side = page.querySelector<HTMLElement>("[data-side]");
  const menu = page.querySelector<HTMLElement>("[data-menu]");
  return {
    cols,
    card: card ? card.offsetWidth : 0,
    side: !!side && seen(side) && side.offsetTop > 0 && !side.hasAttribute("data-over"),
    menu: !!menu && seen(menu),
    sideways: Math.max(0, page.scrollWidth - page.clientWidth),
    target: Math.round(target),
    targetName,
    contrast,
    contrastName,
    cut,
    named: stops.every((el) => nameOf(el) !== ""),
    stops: stops.map((el) => {
      const p = place(el, page);
      const icon = el.getAttribute("aria-label") ?? "";
      const row = el instanceof HTMLInputElement;
      const x = p.x + (icon ? el.offsetWidth / 2 : row ? 4 : 0);
      const up = page.clientWidth < 640 && !!el.closest('[data-c="GuestStepper"]');
      return { x, y: p.y + (icon || row ? el.offsetHeight / 2 : el.offsetHeight - 2), icon, at: x < 76 ? ("start" as const) : x > page.clientWidth - 76 ? ("end" as const) : ("mid" as const), up };
    }),
    uses: { radius: used("radius"), space: used("space"), accent: used("accent") },
  };
}
