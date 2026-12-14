/* Which living demos may move right now.
   Every demo registers its element. Only the MAX most visible demos run;
   everything offscreen, below the visibility floor or in a hidden tab is
   paused. This is how many animated sections share one page without all of
   them running at once (founder directive F-14D-HOME §13). */

type Entry = { el: Element; ratio: number; weight: number; set: (on: boolean) => void; on: boolean };

const MAX = 2;
const FLOOR = 0.2;
const entries = new Set<Entry>();
const byEl = new Map<Element, Entry>();
let io: IntersectionObserver | null = null;
let queued = false;

function decide() {
  queued = false;
  const hidden = typeof document !== "undefined" && document.hidden;
  const ranked = [...entries].filter((e) => e.ratio >= FLOOR).sort((a, b) => b.ratio * b.weight - a.ratio * a.weight);
  const allow = new Set(hidden ? [] : ranked.slice(0, MAX));
  for (const e of entries) {
    const on = allow.has(e);
    if (on !== e.on) {
      e.on = on;
      e.set(on);
    }
  }
}

function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(decide);
}

function observer() {
  if (io) return io;
  io = new IntersectionObserver(
    (list) => {
      const vh = window.innerHeight || 1;
      for (const r of list) {
        const e = byEl.get(r.target);
        if (!e) continue;
        // For elements taller than the viewport, measure against the viewport.
        const base = Math.min(r.boundingClientRect.height || 1, vh);
        e.ratio = r.isIntersecting ? Math.min(1, r.intersectionRect.height / base) : 0;
      }
      schedule();
    },
    { threshold: [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1] },
  );
  document.addEventListener("visibilitychange", schedule);
  return io;
}

export function register(el: Element, set: (on: boolean) => void, weight = 1) {
  const e: Entry = { el, ratio: 0, weight, set, on: false };
  entries.add(e);
  byEl.set(el, e);
  observer().observe(el);
  return () => {
    entries.delete(e);
    byEl.delete(el);
    io?.unobserve(el);
    schedule();
  };
}
