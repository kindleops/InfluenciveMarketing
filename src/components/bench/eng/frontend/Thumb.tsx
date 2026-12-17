import s from "./demo.module.css";

/* A cabin listing's photograph. Four cabins at dusk (a glass-gabled
   A-frame, a log cabin, a shed-roof cabin in snow, a board-and-batten
   cottage), rendered in Blender by scripts/render-cabins.py and committed
   as small webp files, one per listing, so the results grid never repeats
   a photo. Decorative: the listing's name is the card's text. */
export function Thumb({ variant = 0, lazy = false }: { variant?: number; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- pre-sized static render, already WebP and small
  return <img className={s.thumb} src={`/services/frontend/cabin-${(variant % 4) + 1}.webp`} alt="" width={720} height={405} loading={lazy ? "lazy" : "eager"} decoding="async" />;
}
