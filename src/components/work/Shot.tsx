import type { CSSProperties } from "react";
import type { WorkShot } from "@/content/work";

/** Intrinsic sizes of the published captures (see src/content/work/products.ts). */
export const shotSize = (shot: WorkShot) => (shot.form === "mobile" ? { w: 1170, h: 1992, sm: 480 } : { w: 1600, h: 1000, sm: 800 });

/** A showcase shot by its file name, e.g. "signpro-home-desktop". */
export function shotNamed(shots: WorkShot[] | undefined, name: string | undefined): WorkShot | undefined {
  if (!shots || !name) return undefined;
  return shots.find((x) => x.src.endsWith(`/${name}.webp`));
}

/**
 * A published capture: WebP in two renditions, sized so the box is reserved
 * before it loads. Lazy unless `eager`.
 */
export function ShotImg({ shot, sizes, eager = false, className, style }: { shot: WorkShot; sizes: string; eager?: boolean; className?: string; style?: CSSProperties }) {
  const { w, h, sm } = shotSize(shot);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized static captures, already WebP in two renditions
    <img
      src={shot.srcSm ?? shot.src}
      srcSet={shot.srcSm ? `${shot.srcSm} ${sm}w, ${shot.src} ${w}w` : undefined}
      sizes={sizes}
      width={w}
      height={h}
      alt={shot.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
      style={style}
    />
  );
}
