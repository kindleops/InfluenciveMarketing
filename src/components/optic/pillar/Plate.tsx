import type { Plate } from "./plates";

/** One photograph, cropped by whoever hangs it. `tall`: the width below which its upright frame is used. */
export function Photograph({ plate, tall, className, alt = plate.alt }: { plate: Plate; tall?: string; className?: string; alt?: string }) {
  const [w, h] = plate.size;
  const upright = plate.base.replace(/-wide$/, "-tall");
  return (
    <picture className={className}>
      {tall && plate.tall && (
        <>
          <source media={tall} type="image/avif" srcSet={`${upright}.avif`} />
          <source media={tall} type="image/webp" srcSet={`${upright}.webp`} />
        </>
      )}
      <source type="image/avif" srcSet={`${plate.base}.avif`} />
      <img src={`${plate.base}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
    </picture>
  );
}
