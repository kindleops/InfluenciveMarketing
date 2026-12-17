/*
 * Photographs of a Halcyra teaching pool: a Blender (Cycles) render of an
 * indoor six-lane pool modeled in code, with lane ropes, starting blocks,
 * backstroke flags and a glazed wall onto the trees. The school is
 * fictional. The scene script is scripts/render-pool.py.
 */

export type Shot = "deck" | "side" | "lane";

const ALT: Record<Shot, string> = {
  deck: "An indoor teaching pool from the shallow end: six lanes, red, white and blue lane ropes and a wall of windows onto trees.",
  side: "The pool from the deck: lane ropes across clear water, backstroke flags and daylight from the tall windows.",
  lane: "Down one lane at water level, past the lane rope toward the far wall.",
};

export function Photo({ shot, className, eager }: { shot: Shot; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a few fixed local renders, sized by the window that holds them
    <img className={className} src={`/industry-hub/multi-location/pool-${shot}-800.webp`} alt={ALT[shot]} width={800} height={533} loading={eager ? "eager" : "lazy"} decoding="async" style={{ objectFit: "cover" }} />
  );
}
