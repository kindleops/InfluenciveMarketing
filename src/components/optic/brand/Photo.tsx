import type { Shot } from "./shots";

/*
 * One picture of a photograph, in the two shapes it was composed in: wide for
 * a screen on its side, tall for one held upright. The funnel has a camera for
 * each; the wall and the program are cut from the wide frame. A photograph is a dark base and one picture per light,
 * and each light adds to what is under it (brand.module.css, .light).
 */
export function Photo({ shot, light, alt = "", eager, className }: { shot: Shot; light?: string; alt?: string; eager?: boolean; className?: string }) {
  const at = (tall: boolean) => `/optic/branding/${shot.name}${tall ? "-tall" : ""}${light ? `-${light}` : ""}`;
  return (
    <picture>
      <source media={shot.tallWhen} type="image/avif" srcSet={`${at(true)}.avif`} width={shot.tall[0]} height={shot.tall[1]} />
      <source media={shot.tallWhen} type="image/webp" srcSet={`${at(true)}.webp`} width={shot.tall[0]} height={shot.tall[1]} />
      <source type="image/avif" srcSet={`${at(false)}.avif`} />
      {/* Several pictures laid over each other as one: the optimizer would size and time them separately. */}
      <img className={className} src={`${at(false)}.webp`} width={shot.wide[0]} height={shot.wide[1]} alt={alt} decoding="async" {...(eager ? { fetchPriority: light ? undefined : ("high" as const) } : { loading: "lazy" as const })} />
    </picture>
  );
}
