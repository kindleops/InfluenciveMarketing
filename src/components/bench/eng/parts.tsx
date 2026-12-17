import type { CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LOGOS, type LogoSlug } from "@/content/logos";

/* Small parts the AI and engineering demos share: a platform's mark in its
   owner's colour (marks belong to their owners and stand for integrations),
   and a stagger delay for rows that settle in. */

export function Logo({ slug, size = 16, color, className }: { slug: LogoSlug; size?: number; color?: string; className?: string }) {
  return (
    <span className={className} style={{ display: "inline-flex", flex: "none", color: color ?? `#${LOGOS[slug].hex}` }}>
      <BrandLogo slug={slug} size={size} />
    </span>
  );
}

export const delay = (i: number, step = 40) => ({ "--i": `${i * step}ms` }) as CSSProperties;

export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
