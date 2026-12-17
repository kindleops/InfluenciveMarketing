/*
 * Verdelle's photography: house plants in clay and stoneware pots against
 * painted walls, in low window light. Every shot is modelled and rendered
 * from code (scripts/render-verdelle.py); each is a square, and the social
 * product crops it to each platform's frame.
 */

export type PlantKind = "monstera" | "snake" | "pothos" | "fiddle" | "cactus" | "repot" | "pilea" | "fern" | "shelf";
export type Wall = "sage" | "blush" | "sand" | "mist" | "clay" | "ink";

/** How the photographer framed the shot. */
export type Crop = "wide" | "close" | "left" | "high";
const CROPS: Record<Crop, { transform?: string; transformOrigin?: string }> = {
  wide: {},
  close: { transform: "scale(1.45)", transformOrigin: "50% 34%" },
  left: { transform: "scale(1.18)", transformOrigin: "78% 40%" },
  high: { transform: "scale(1.16)", transformOrigin: "50% 0%" },
};

export function Plant({ kind, wall, crop = "wide" }: { kind: PlantKind; wall: Wall; crop?: Crop }) {
  return (
    <span aria-hidden="true" style={{ display: "block", width: "100%", height: "100%", overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized square renders, already WebP */}
      <img
        src={`/images/growth-b/verdelle/${kind}-${wall}.webp`}
        alt=""
        width={480}
        height={480}
        decoding="async"
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", ...CROPS[crop] }}
      />
    </span>
  );
}
