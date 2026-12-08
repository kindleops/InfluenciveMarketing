import { useId, type CSSProperties } from "react";
import { BEAM, EXIT, H, RAYS, START, plane, px, py } from "./ascent-geometry";
import s from "./Ascent.module.css";

/**
 * The Ascent — the studio's visual motif.
 *
 * Three offset glass planes step upward on a diagonal: Build, Automate,
 * Grow. A single line of light enters at the foot, bends as it passes
 * through each plane (optical transformation), and leaves the top split
 * into spectrum (compounding). It reads without the wordmark: stepped
 * planes plus a refracted rising beam.
 *
 * It shares the apex mark's rising angle but does not replace the mark.
 *
 *   hero     large, the beam travels, planes breathe (static if reduced motion)
 *   pillar   one plane lit in its pillar's colour, the others recede
 *   mark     small and static, planes only
 *   divider  a wide, low strip for section transitions
 */

type Variant = "hero" | "pillar" | "mark" | "divider";

const NAMES = ["Build", "Automate", "Grow"];

export function Ascent({
  variant = "hero",
  active,
  labels = false,
  className,
  title,
}: {
  variant?: Variant;
  /** Which plane is lit (pillar variant), 0 = Build. */
  active?: 0 | 1 | 2;
  /** Print BUILD / AUTOMATE / GROW beside the planes. */
  labels?: boolean;
  className?: string;
  /** Accessible name; omit for decorative use. */
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
  const planes = [0, 1, 2].map(plane);
  const beam = variant !== "mark";

  if (variant === "divider") {
    return (
      <div className={`${s.divider} ${className ?? ""}`} aria-hidden="true">
        <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className={s.dividerLine}>
          <defs>
            <linearGradient id={`${id}d`} x1="0" x2="1">
              <stop offset="0" stopColor="#f4f5f7" stopOpacity="0" />
              <stop offset="0.35" stopColor="#c7cedb" stopOpacity="0.5" />
              <stop offset="0.6" stopColor="#5b7cff" />
              <stop offset="0.8" stopColor="#9b8cff" />
              <stop offset="1" stopColor="#7fe0ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 36 L1200 4" stroke={`url(#${id}d)`} strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
        </svg>
        <span className={s.steps}>
          <i />
          <i />
          <i />
        </span>
      </div>
    );
  }

  return (
    <svg
      viewBox={variant === "mark" ? "30 0 310 290" : "0 0 400 300"}
      className={`${s.ascent} ${className ?? ""}`}
      data-variant={variant}
      data-active={active}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      overflow="visible"
    >
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f5f7" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#c7cedb" stopOpacity="0.05" />
          <stop offset="1" stopColor="#f4f5f7" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id={`${id}e`} x1="0" x2="1">
          <stop offset="0" stopColor="#f4f5f7" stopOpacity="0.25" />
          <stop offset="0.5" stopColor="#f4f5f7" stopOpacity="0.9" />
          <stop offset="1" stopColor="#c7cedb" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1={START[0]} y1={START[1]} x2={EXIT[0]} y2={EXIT[1]}>
          <stop offset="0" stopColor="#f4f5f7" stopOpacity="0" />
          <stop offset="0.25" stopColor="#f4f5f7" stopOpacity="0.7" />
          <stop offset="0.55" stopColor="#5b7cff" />
          <stop offset="0.8" stopColor="#9b8cff" />
          <stop offset="1" stopColor="#7fe0ff" />
        </linearGradient>
        <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#9db0ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#9db0ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {variant === "hero" && <ellipse className={s.halo} cx="250" cy="90" rx="190" ry="120" fill={`url(#${id}g)`} />}

      {beam && (
        <g className={s.beam}>
          <path d={BEAM} className={s.beamBase} stroke={`url(#${id}b)`} />
          <path d={BEAM} className={s.beamRun} pathLength={100} />
          {RAYS.map((r) => (
            <path key={r.tone} d={r.d} className={s.ray} data-tone={r.tone} />
          ))}
        </g>
      )}

      {planes.map((p, i) => (
        <g
          key={i}
          className={s.plane}
          data-i={i}
          data-on={active === i || undefined}
          data-off={active !== undefined && active !== i ? "" : undefined}
          style={{ "--i": i } as CSSProperties}
        >
          <path d={p.slab} className={s.slab} />
          <path d={p.face} className={s.face} fill={`url(#${id}f)`} />
          <path d={p.face} className={s.tint} />
          <path d={p.side} className={s.side} />
          <path d={p.edge} className={s.edge} stroke={`url(#${id}e)`} />
          <path d={p.edge} className={s.glint} pathLength={100} />
          {labels && (
            <text x={px(i) + 12} y={py(i) + H - 12} className={s.label}>
              {NAMES[i].toUpperCase()}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
