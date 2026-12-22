/**
 * Brings an element's top to where a link to it would land, frame by frame.
 * A native smooth scroll can be dropped, or land beside its mark, when the
 * layout changes in the same moment, and both instruments change theirs. The
 * reader's own scrolling, touch or key ends it.
 */
export function glide(el: HTMLElement | null | undefined, ms = 460) {
  if (!el) return;
  const goal = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  const from = el.getBoundingClientRect().top - goal;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();
  const off = new AbortController();
  for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(e, () => off.abort(), { passive: true, signal: off.signal });
  const step = () => {
    if (off.signal.aborted || !el.isConnected) return;
    const t = still ? 1 : Math.min(1, (performance.now() - start) / ms);
    scrollBy({ top: el.getBoundingClientRect().top - goal - from * (1 - t) ** 3, behavior: "instant" });
    if (t < 1) requestAnimationFrame(step);
    else off.abort();
  };
  step();
}

let held = 0;
/**
 * Call before a change that adds or takes away lines: the browser's scroll
 * anchoring would move the page to follow whatever stands below them.
 */
export function steady(ms = 1400) {
  document.documentElement.style.overflowAnchor = "none";
  window.clearTimeout(held);
  held = window.setTimeout(() => document.documentElement.style.removeProperty("overflow-anchor"), ms);
}
