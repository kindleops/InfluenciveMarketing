/*
 * Listing photographs for the real-estate hub. Each is a Blender (Cycles)
 * render of a house modeled in code: Park Hill brick bungalows, a 1920s
 * Tudor and a modern infill, on a lawn under a physical sky at the stated
 * hour. The houses, like the brokerage, are fictional. The scene script
 * is scripts/render-houses.py.
 */

export type Shot = "bungalow" | "bungalow-late" | "painted" | "tudor" | "tudor-late" | "modern" | "modern-dusk";

const ALT: Record<Shot, string> = {
  bungalow: "A red-brick bungalow with a gabled front porch on brick piers, a dormer and a big shade tree.",
  "bungalow-late": "A red-brick bungalow in late-afternoon light, its porch facing a quiet street.",
  painted: "A bungalow in limewashed brick with a red front door and a deep front porch.",
  tudor: "A 1920s Tudor: a steep cream stucco gable with dark timbers over brick, and a tall chimney.",
  "tudor-late": "A 1920s brick Tudor in low evening sun, a tree beside the steep front gable.",
  modern: "A modern infill house: a white stucco ground floor, a cedar-clad upper floor and large black-framed windows.",
  "modern-dusk": "The modern infill house at dusk, its windows lit warm behind a slatted cedar fence.",
};

export function Photo({ shot, className, eager }: { shot: Shot; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a few fixed local renders, sized by the window that holds them
    <img className={className} src={`/industry-hub/real-estate/${shot}-800.webp`} alt={ALT[shot]} width={800} height={533} loading={eager ? "eager" : "lazy"} decoding="async" style={{ objectFit: "cover" }} />
  );
}
