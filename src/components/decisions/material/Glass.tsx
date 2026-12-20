import type { ComponentProps, CSSProperties, ElementType, ReactNode } from "react";
import { LiquidGlass } from "../chapters/LiquidGlass";
import m from "./glass.module.css";

/*
 * The Ascervon material, as one component (styles: ./glass.module.css).
 *
 *   <Glass tier="lens">…</Glass>    clear glass that bends the field behind it
 *                                   at the rim (Chromium; frost elsewhere).
 *                                   Use over a moving field, for a caption
 *                                   or a control. Client-side (LiquidGlass).
 *   <Glass tier="frost">…</Glass>   a frosted pane, the backdrop blurred and
 *                                   kept in hue. Over a field or a photo.
 *   <Glass tier="slab">…</Glass>    a deep tinted slab: stands on plain
 *                                   ground or on a light field.
 *   <Glass tier="chip">…</Glass>    a hairline chip: labels and counters.
 *
 * Every tier reads its colour from the environment it sits in
 * (./environments.module.css): the rim is lit with --env-accent, the
 * shadows are tinted with --env-shade. `light` turns the light (the angle
 * the rim's brightest point faces; 180 is from above), `radius` sets the
 * corners. `tone="light"` is for a chip on a light ground.
 *
 * The pane on a gradient canvas (../gradient) is different: the canvas draws
 * its glass itself; mark it data-pane and use LiquidGlass with refraction
 * off, as the chapters' windows do.
 */

type Tier = "lens" | "frost" | "slab" | "chip";

type Props = {
  tier: Tier;
  as?: ElementType;
  className?: string;
  /** Classes for the content wrapper (lens only). */
  contentClassName?: string;
  /** The light's angle, degrees: where the rim is brightest. Default 180 (above). */
  light?: number;
  /** Corner radius, px. */
  radius?: number;
  /** "light" for a chip on a light ground. */
  tone?: "dark" | "light";
  style?: CSSProperties;
  children: ReactNode;
} & Omit<ComponentProps<"div">, "children" | "className" | "style">;

export function Glass({ tier, as: Tag = "div", className, contentClassName, light, radius, tone, style, children, ...rest }: Props) {
  const vars = {
    ...(light != null ? { "--m-light": `${light}deg` } : null),
    ...(radius != null ? { "--m-r": `${radius}px`, "--lg-r": `${radius}px` } : null),
    ...style,
  } as CSSProperties;
  if (tier === "lens") {
    return (
      <LiquidGlass className={`${m.lens} ${className ?? ""}`} contentClassName={contentClassName} style={vars} {...rest}>
        {children}
      </LiquidGlass>
    );
  }
  return (
    <Tag className={`${m[tier]} ${className ?? ""}`} data-tone={tone} style={vars} {...rest}>
      {children}
    </Tag>
  );
}

/** The motion and shadow tokens alone, for a section that composes its own surfaces. */
export const materialTokens = m.tokens;
