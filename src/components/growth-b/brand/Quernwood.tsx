import { useId } from "react";

/*
 * Quernwood Mill's identity, as the branding product presents it: the mark is
 * a millstone seen from above, its dress of furrows cut tangent to the eye;
 * the wordmark is set in Newsreader capitals, opened up. A fictional
 * Minneapolis mill and bakery; nothing here is the site's own identity.
 */

export const PALETTE = [
  { key: "rye", name: "Rye", hex: "#3b2a20", ink: "#f3ead9" },
  { key: "flour", name: "Flour", hex: "#f3ead9", ink: "#3b2a20" },
  { key: "kiln", name: "Kiln", hex: "#a84a24", ink: "#f3ead9" },
  { key: "lake", name: "Lake", hex: "#2c4a5e", ink: "#f3ead9" },
  { key: "oat", name: "Oat", hex: "#d8c49f", ink: "#3b2a20" },
] as const;

/** The millstone: eight lands, each with two furrows, cut tangent to the eye. */
export function Mark({ size = 64, color = "currentColor", stroke = 2.2 }: { size?: number; color?: string; stroke?: number }) {
  const clip = `hv${useId()}`;
  const lines: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (const [off, len] of [
      [0, 1],
      [5, 0.82],
      [10, 0.62],
    ]) {
      // A line tangent to a circle of radius 9 around the eye, offset along the land.
      const t = a + Math.PI / 2;
      const r = 9 + off * 0.9;
      const x0 = 50 + Math.cos(a) * r * 0.2 + Math.cos(t) * (9 + off);
      const y0 = 50 + Math.sin(a) * r * 0.2 + Math.sin(t) * (9 + off);
      const x1 = x0 + Math.cos(a) * 33 * len;
      const y1 = y0 + Math.sin(a) * 33 * len;
      lines.push(`M${x0.toFixed(2)} ${y0.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}`);
    }
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth={stroke * 1.4} />
      <g clipPath={`url(#${clip})`} stroke={color} strokeWidth={stroke} strokeLinecap="round">
        <path d={lines.join("")} />
      </g>
      <circle cx="50" cy="50" r="7" fill={color} />
    </svg>
  );
}

export function Wordmark({ size = 40, color = "currentColor", sub = true }: { size?: number; color?: string; sub?: boolean }) {
  return (
    <span style={{ display: "inline-grid", justifyItems: "center", color, fontFamily: "var(--font-text)", lineHeight: 1 }}>
      <span style={{ fontSize: size, fontWeight: 500, letterSpacing: "0.16em", marginRight: "-0.16em" }}>QUERNWOOD</span>
      {sub && <span style={{ marginTop: size * 0.28, fontFamily: "var(--font-sans)", fontSize: Math.max(12, size * 0.3), fontWeight: 560, letterSpacing: "0.32em", marginRight: "-0.32em" }}>MILL · MINNEAPOLIS</span>}
    </span>
  );
}
