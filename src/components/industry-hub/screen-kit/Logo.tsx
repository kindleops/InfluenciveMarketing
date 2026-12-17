import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS, type LogoSlug } from "@/content/logos";

/**
 * An integration's mark in its owner's color, the size of a line of
 * interface text. Marks belong to their owners and stand for integrations.
 */
export function Logo({ slug, size = 14, color }: { slug: LogoSlug; size?: number; color?: string }) {
  return (
    <span style={{ display: "inline-flex", flex: "none", color: color ?? `#${LOGOS[slug].hex}` }} aria-hidden="true">
      <BrandLogo slug={slug} size={size} />
    </span>
  );
}
