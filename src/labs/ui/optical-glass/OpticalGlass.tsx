"use client";

/*
 * Optical glass · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A glass surface for panels, bars and cards, with refraction modelled from
 * a bezel profile, a specular rim and edge dispersion, in honest tiers:
 *
 * - refract: an SVG filter applied with backdrop-filter. A displacement map
 *   is drawn at runtime from the bezel profile's surface normals (see
 *   ./glass-optics). Dispersion samples the backdrop at five wavelengths,
 *   each bent a little further than the last and weighted into red, green
 *   and blue, so the fringe is a continuous spectrum, not three hard copies;
 *   the curved edge alone is softened where those samples spread. Blink
 *   only: Gecko and WebKit parse the syntax but do not draw it.
 * - frost: backdrop-filter blur and saturation, with the bevel drawn in
 *   light and shade so the edge still reads as thick glass.
 * - solid: an opaque tint.
 * Forced colours, reduced transparency and a request for more contrast
 * always get solid.
 *
 * Contrast is enforced: the tint never drops below the opacity at which the
 * ink keeps the target ratio over a pure white or pure black backdrop, the
 * two extremes of anything that can be behind it. Content sits inside the
 * bezel (padding is at least the bezel), where the rim light cannot reach.
 * A glass with no text content gets no floor.
 *
 * The specular rim follows the pointer; reduced motion fixes it at
 * `lightAngle`. `sheen` lights the bevel itself: bright where it faces the
 * light, darker opposite, inside the bezel where no content sits.
 */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { displacementMap, glassSupport, parseHex, resolveSubstrate, resolveTier, type Profile, type Support, type Tier } from "./glass-optics";
import s from "./optical-glass.module.css";

/** Five wavelengths, red end to blue end: [extra bend, red, green, blue]. Each channel's weights sum to 1. */
const SPECTRUM: [number, number, number, number][] = [
  [-1, 0.36, 0.06, 0.03],
  [-0.5, 0.32, 0.22, 0.09],
  [0, 0.2, 0.44, 0.2],
  [0.5, 0.09, 0.22, 0.32],
  [1, 0.03, 0.06, 0.36],
];

export type GlassResolution = { tier: Tier; ink: string; tint: string; opacity: number; floor: number; target: number };

export type OpticalGlassProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  children?: ReactNode;
  /** Element to render. */
  as?: ElementType;
  /** "auto" picks the best tier this browser can draw. */
  tier?: "auto" | Tier;
  /** Width of the curved edge, px. */
  bezel?: number;
  /** Optical depth of the glass, px: a deeper bezel bends light further. */
  thickness?: number;
  /** Index of refraction (1 bends nothing; crown glass is about 1.52). */
  refraction?: number;
  /** Edge dispersion, 0 to 1: blue bends further than red. */
  dispersion?: number;
  /** Backdrop blur, px. */
  blur?: number;
  /** Backdrop saturation (1 = unchanged). */
  saturation?: number;
  /** Light and shade on the bevel, 0 to 1. The frost tier always draws at least 0.6, so its edge reads as glass. */
  sheen?: number;
  /** Shape of the bezel's cross-section. */
  profile?: Profile;
  /** Substrate colour (hex). */
  tint?: string;
  /** Text colour (hex). Replaced if it cannot reach the target contrast. */
  ink?: string;
  /** Requested tint opacity, 0 to 1. The contrast floor wins when higher. */
  opacity?: number;
  /** WCAG 2 target: AA is 4.5:1, AAA is 7:1. */
  contrast?: "AA" | "AAA";
  /** Corner radius, px. */
  radius?: number;
  /** Where the light comes from, degrees clockwise from the top. */
  lightAngle?: number;
  /** Let the rim light follow the pointer. */
  followPointer?: boolean;
  /** Render the reduced-motion state regardless of the visitor's setting. */
  forceReducedMotion?: boolean;
  /** Called with the tier and substrate actually used. */
  onResolve?: (r: GlassResolution) => void;
};

export function OpticalGlass({
  children,
  as: Tag = "div",
  tier: requested = "auto",
  bezel = 16,
  thickness = 22,
  refraction = 1.5,
  dispersion = 0.3,
  blur = 2,
  saturation = 1.5,
  sheen = 0,
  profile = "convex",
  tint = "#101215",
  ink,
  opacity = 0.2,
  contrast = "AA",
  radius = 4,
  lightAngle = -45,
  followPointer = true,
  forceReducedMotion = false,
  onResolve,
  className,
  style,
  ...rest
}: OpticalGlassProps) {
  const ref = useRef<HTMLElement>(null);
  const id = `og${useId().replace(/[^\w-]/g, "")}`;
  const reduced = usePrefersReducedMotion() || forceReducedMotion;
  const [support, setSupport] = useState<Support | null>(null);
  const [hasText, setHasText] = useState(true);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const [map, setMap] = useState<{ href: string; scale: number; key: string } | null>(null);

  // Tier: re-check when the visitor changes a relevant setting.
  useEffect(() => {
    const qs = ["(forced-colors: active)", "(prefers-reduced-transparency: reduce)", "(prefers-contrast: more)"].map((q) => window.matchMedia(q));
    const check = () => setSupport(glassSupport());
    check();
    qs.forEach((q) => q.addEventListener("change", check));
    return () => qs.forEach((q) => q.removeEventListener("change", check));
  }, []);
  const tier: Tier = support ? resolveTier(requested, support) : requested === "solid" ? "solid" : "frost";

  // The floor applies whenever the surface holds text.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setHasText(Boolean(el.textContent?.trim()));
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);

  const target = contrast === "AAA" ? 7 : 4.5;
  const sub = useMemo(() => resolveSubstrate(tint, ink, target + 0.02, tier === "solid" ? 1 : opacity, hasText), [tint, ink, target, opacity, hasText, tier]);

  const report = useRef(onResolve);
  useEffect(() => {
    report.current = onResolve;
  });
  useEffect(() => {
    report.current?.({ tier, ink: sub.ink, tint: sub.tint, opacity: sub.opacity, floor: sub.floor, target });
  }, [tier, sub, target]);

  // Size, for the displacement map (refract tier only).
  useEffect(() => {
    const el = ref.current;
    if (!el || tier !== "refract") return;
    const ro = new ResizeObserver(() => setSize([Math.round(el.offsetWidth), Math.round(el.offsetHeight)]));
    ro.observe(el);
    return () => ro.disconnect();
  }, [tier]);

  const mapKey = [size[0], size[1], radius, bezel, thickness, refraction, profile].join(" ");
  useEffect(() => {
    if (tier !== "refract" || !size[0] || !size[1]) return;
    // Debounced: maps are redrawn once a resize or a slider settles.
    const t = window.setTimeout(() => {
      const m = displacementMap({ width: size[0], height: size[1], radius, bezel, thickness, refraction, profile });
      setMap(m ? { ...m, key: mapKey } : null);
    }, 90);
    return () => window.clearTimeout(t);
  }, [tier, mapKey, size, radius, bezel, thickness, refraction, profile]);

  // Rim light: eases towards the pointer. Writes a CSS variable, not React state.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--og-light", `${lightAngle}deg`);
    if (reduced || !followPointer) return;
    let raf = 0;
    let goal = lightAngle;
    let now = lightAngle;
    const step = () => {
      const d = goal - now - 360 * Math.round((goal - now) / 360);
      now += d * 0.16;
      el.style.setProperty("--og-light", `${now.toFixed(1)}deg`);
      raf = Math.abs(d) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      goal = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, [reduced, followPointer, lightAngle]);

  const rgb = (parseHex(sub.tint) ?? [0, 0, 0]).map((v) => Math.round(v * 255)).join(" ");
  const live = tier === "refract" && map && map.key === mapKey ? map : null;
  const shown: Tier = tier === "refract" && !live ? "frost" : tier;
  const vars = {
    "--og-radius": `${radius}px`,
    "--og-bezel": `${bezel}px`,
    "--og-ink": sub.ink,
    "--og-solid": sub.tint,
    "--og-substrate": `rgb(${rgb} / ${sub.opacity.toFixed(4)})`,
    "--og-blur": `${blur}px`,
    "--og-sat": saturation,
    "--og-disp": Math.min(1, Math.max(0, dispersion)),
    "--og-sheen": Math.min(1, Math.max(0, sheen)),
    "--og-filter": live ? `url(#${id})` : "none",
    ...style,
  } as CSSProperties;

  // Wavelengths from the red end to the blue end: how much further each bends, and its share of red, green and blue.
  const spread = Math.min(1, Math.max(0, dispersion)) * 0.3;
  const samples = spread > 0 ? SPECTRUM : [];
  const soft = live ? 0.4 + spread * live.scale * 0.18 : 0;
  return (
    <Tag ref={ref} {...rest} className={[s.root, className].filter(Boolean).join(" ")} data-tier={shown} style={vars}>
      {live ? (
        <svg className={s.defs} aria-hidden="true" focusable="false" width="0" height="0">
          <filter id={id} x="0" y="0" width={size[0]} height={size[1]} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={live.href} x="0" y="0" width={size[0]} height={size[1]} preserveAspectRatio="none" result="map" />
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
            {samples.length ? (
              <>
                {samples.map(([t], i) => (
                  <feDisplacementMap key={`d${i}`} in="soft" in2="map" scale={live.scale * (1 + t * spread)} xChannelSelector="R" yChannelSelector="G" result={`d${i}`} />
                ))}
                {samples.map(([, r, g, b], i) => (
                  <feColorMatrix key={`c${i}`} in={`d${i}`} type="matrix" values={`${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0`} result={`c${i}`} />
                ))}
                {samples.slice(1).map((_, i) => (
                  <feComposite key={`s${i}`} in={i ? `s${i - 1}` : "c0"} in2={`c${i + 1}`} operator="arithmetic" k2="1" k3="1" result={`s${i}`} />
                ))}
                <feColorMatrix in="map" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0" result="edge" />
                <feGaussianBlur in={`s${samples.length - 2}`} stdDeviation={soft} result="spread" />
                <feComposite in="spread" in2="edge" operator="in" result="rimPart" />
                <feComposite in={`s${samples.length - 2}`} in2="edge" operator="out" result="facePart" />
                <feComposite in="rimPart" in2="facePart" operator="arithmetic" k2="1" k3="1" result="lens" />
              </>
            ) : (
              <feDisplacementMap in="soft" in2="map" scale={live.scale} xChannelSelector="R" yChannelSelector="G" result="lens" />
            )}
            <feColorMatrix in="lens" type="saturate" values={String(saturation)} />
          </filter>
        </svg>
      ) : null}
      <span className={s.bevel} aria-hidden="true" />
      <span className={s.rim} aria-hidden="true" />
      {children}
    </Tag>
  );
}
