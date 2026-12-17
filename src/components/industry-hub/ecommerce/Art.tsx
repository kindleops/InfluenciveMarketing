import type { CSSProperties } from "react";

/*
 * Hartwold's cookware, drawn: an enameled cast-iron Dutch oven (with its
 * brass knob and cream interior), a carbon-steel skillet and a braiser, each
 * lit from the upper left on a soft studio sweep with a contact shadow. One
 * drawing per product; the enamel color is a prop, so a colorway change is
 * one property. Gradient ids are passed in (`id`), unique per use on a page.
 * Hartwold is fictional.
 */

export const ENAMEL = {
  clay: { name: "Clay", base: "#a9543a", dark: "#6e3121", light: "#d3866a" },
  juniper: { name: "Juniper", base: "#3f5d4c", dark: "#22362b", light: "#7b9a86" },
  ink: { name: "Ink", base: "#2a3140", dark: "#141821", light: "#5f6a80" },
  oat: { name: "Oat", base: "#cfc2a8", dark: "#9c8e74", light: "#eee6d6" },
} as const;
export type Enamel = keyof typeof ENAMEL;

function Defs({ id, c }: { id: string; c: (typeof ENAMEL)[Enamel] }) {
  return (
    <defs>
      <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3efe8" />
        <stop offset="0.62" stopColor="#e9e3d9" />
        <stop offset="1" stopColor="#ddd5c8" />
      </linearGradient>
      <radialGradient id={`${id}h`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#3b2c1c" stopOpacity="0.38" />
        <stop offset="1" stopColor="#3b2c1c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}e`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={c.dark} />
        <stop offset="0.22" stopColor={c.base} />
        <stop offset="0.34" stopColor={c.light} />
        <stop offset="0.46" stopColor={c.base} />
        <stop offset="0.88" stopColor={c.dark} />
        <stop offset="1" stopColor={c.dark} />
      </linearGradient>
      <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c.light} />
        <stop offset="0.55" stopColor={c.base} />
        <stop offset="1" stopColor={c.dark} />
      </linearGradient>
      <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f1d9a0" />
        <stop offset="0.5" stopColor="#b98d45" />
        <stop offset="1" stopColor="#7c5a26" />
      </linearGradient>
      <linearGradient id={`${id}k`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#15171a" />
        <stop offset="0.3" stopColor="#3b4048" />
        <stop offset="0.42" stopColor="#5d636c" />
        <stop offset="0.6" stopColor="#2a2e34" />
        <stop offset="1" stopColor="#101214" />
      </linearGradient>
    </defs>
  );
}

/** The studio: a sweep that falls off toward the floor, and the shadow the piece sits in. */
function Studio({ id, sweep, shadow }: { id: string; sweep: boolean; shadow: [number, number, number] }) {
  return (
    <>
      {sweep && <rect width="200" height="140" fill={`url(#${id}s)`} />}
      <ellipse cx={shadow[0]} cy={shadow[1]} rx={shadow[2]} ry={shadow[2] * 0.12} fill={`url(#${id}h)`} />
    </>
  );
}

type ArtProps = { id: string; enamel?: Enamel; sweep?: boolean; className?: string; style?: CSSProperties; label?: string };

export function DutchOven({ id, enamel = "clay", sweep = true, className, style, label }: ArtProps) {
  const c = ENAMEL[enamel];
  return (
    <svg className={className} style={style} viewBox="0 0 200 140" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <Defs id={id} c={c} />
      <Studio id={id} sweep={sweep} shadow={[100, 118, 78]} />
      {/* Handles. */}
      <path d="M38 70c-9 0-14 4-14 9s5 8 14 8" fill="none" stroke={c.dark} strokeWidth="7" strokeLinecap="round" />
      <path d="M162 70c9 0 14 4 14 9s-5 8-14 8" fill="none" stroke={c.dark} strokeWidth="7" strokeLinecap="round" />
      {/* Body: straight walls that round into the base. */}
      <path d="M36 64h128v34c0 13-10 21-24 21H60c-14 0-24-8-24-21Z" fill={`url(#${id}e)`} />
      <path d="M36 64h128v3H36z" fill="#000" opacity="0.18" />
      {/* Lid: a low dome with a darker rim. */}
      <path d="M33 64c0-13 30-24 67-24s67 11 67 24c0 3-30 6-67 6s-67-3-67-6Z" fill={`url(#${id}l)`} />
      <path d="M33 64c0 3 30 6 67 6s67-3 67-6v3c0 3-30 6-67 6s-67-3-67-6Z" fill={c.dark} />
      <path d="M58 50c12-4 26-6 42-6" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
      {/* Brass knob. */}
      <path d="M92 38h16l-2 6H94Z" fill={`url(#${id}b)`} />
      <ellipse cx="100" cy="37" rx="11" ry="4" fill={`url(#${id}b)`} />
      <ellipse cx="97" cy="36" rx="4" ry="1.2" fill="#fff" opacity="0.55" />
    </svg>
  );
}

export function Skillet({ id, sweep = true, className, style, label }: ArtProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 200 140" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <Defs id={id} c={ENAMEL.ink} />
      <Studio id={id} sweep={sweep} shadow={[92, 106, 70]} />
      {/* The long handle, riveted. */}
      <path d="M142 80 194 60" stroke={`url(#${id}k)`} strokeWidth="9" strokeLinecap="round" />
      <circle cx="146" cy="78" r="1.6" fill="#9aa0a8" />
      {/* Pan: a shallow wall, then the cooking surface. */}
      <ellipse cx="92" cy="84" rx="66" ry="24" fill={`url(#${id}k)`} />
      <ellipse cx="92" cy="80" rx="62" ry="20" fill="#1b1e22" />
      <ellipse cx="90" cy="82" rx="50" ry="14" fill="#25292f" />
      <path d="M52 76c14-8 44-10 70-4" fill="none" stroke="#c8ccd2" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Braiser({ id, enamel = "oat", sweep = true, className, style, label }: ArtProps) {
  const c = ENAMEL[enamel];
  return (
    <svg className={className} style={style} viewBox="0 0 200 140" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <Defs id={id} c={c} />
      <Studio id={id} sweep={sweep} shadow={[100, 114, 84]} />
      <path d="M26 82c-8 0-12 3-12 7s4 6 12 6M174 82c8 0 12 3 12 7s-4 6-12 6" fill="none" stroke={c.dark} strokeWidth="6" strokeLinecap="round" />
      <path d="M24 80h152v18c0 10-9 16-22 16H46c-13 0-22-6-22-16Z" fill={`url(#${id}e)`} />
      <path d="M20 80c0-16 36-34 80-34s80 18 80 34c0 3-36 6-80 6s-80-3-80-6Z" fill={`url(#${id}l)`} />
      <path d="M20 80c0 3 36 6 80 6s80-3 80-6v3c0 3-36 6-80 6s-80-3-80-6Z" fill={c.dark} />
      <path d="M92 44h16l-2 5H94Z" fill={`url(#${id}b)`} />
      <ellipse cx="100" cy="43" rx="10" ry="3.6" fill={`url(#${id}b)`} />
      <path d="M50 64c14-6 32-9 50-9" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
