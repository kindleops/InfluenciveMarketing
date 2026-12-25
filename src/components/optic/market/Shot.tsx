import type { CSSProperties } from "react";

export const DIR = "/optic/austin";
export const TALL = "(max-aspect-ratio: 1/1)";

/** One of the photographs, in the composition the screen takes; or a town's shade, which is cut to where its lights are. */
export function Shot({ name, dir = DIR, alt = "", shade, eager, lazy, className, style }: { name: string; dir?: string; alt?: string; shade?: boolean; eager?: boolean; lazy?: boolean; className?: string; style?: CSSProperties }) {
  const at = (kind: string, ext: string) => `${dir}/${shade ? `${kind}-${name}` : `${name}-${kind}`}.${ext}`;
  const [tall, wide] = shade ? [{}, {}] : [{ width: 1100, height: 1600 }, { width: 2400, height: 1350 }];
  return (
    <picture>
      <source media={TALL} type="image/avif" srcSet={at("tall", "avif")} {...tall} />
      <source media={TALL} type="image/webp" srcSet={at("tall", "webp")} {...tall} />
      <source type="image/avif" srcSet={at("wide", "avif")} />
      {/* A plain img: the shades lie on the picture point for point, and a resized one would not line up. */}
      <img
        src={at("wide", "webp")}
        alt={alt}
        className={className}
        style={style}
        decoding={eager ? "auto" : "async"}
        fetchPriority={eager ? "high" : "auto"}
        loading={lazy ? "lazy" : undefined}
        draggable={false}
        {...wide}
      />
    </picture>
  );
}
