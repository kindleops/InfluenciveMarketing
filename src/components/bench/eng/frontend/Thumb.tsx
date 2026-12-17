import s from "./demo.module.css";

/* A cabin listing's photograph. Four scenes (blue hour, a sunny morning,
   snow at dusk, an overcast afternoon), rendered in code by
   scripts/render-cabins.py and committed as small webp files, so a
   results grid doesn't repeat itself. Decorative: the listing's name is
   the card's text. */
export function Thumb({ variant = 0, lazy = false }: { variant?: number; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- pre-sized static render, already WebP and about 11 KB
  return <img className={s.thumb} src={`/services/frontend/cabin-${(variant % 4) + 1}.webp`} alt="" width={720} height={405} loading={lazy ? "lazy" : "eager"} decoding="async" />;
}
