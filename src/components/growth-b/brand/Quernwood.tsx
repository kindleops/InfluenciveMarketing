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

/*
 * The millstone, drawn from three circles: the rim, the eye, and the circle
 * every master furrow is tangent to. Eight master furrows divide the stone
 * into eight harps; each harp holds furrows parallel to its master, cut off
 * where they meet the next master, so no furrow crosses another. At 24 px
 * and below the mark keeps only the rim, the eye and the masters, heavier.
 */
const RT = 15; // the circle the master furrows are tangent to
const EYE = 9;
const RIM = 46;
const HARPS = 8;

type Pt = [number, number];
const add = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];
const f = (n: number) => n.toFixed(2);

function geometry() {
  const masters: { p: Pt; d: Pt }[] = [];
  for (let i = 0; i < HARPS; i++) {
    const th = -Math.PI / 2 + (i * 2 * Math.PI) / HARPS;
    const p: Pt = [50 + RT * Math.cos(th), 50 + RT * Math.sin(th)];
    const d: Pt = [Math.cos(th + Math.PI / 2), Math.sin(th + Math.PI / 2)];
    masters.push({ p, d });
  }
  const harps = masters.map((m, i) => {
    const next = masters[(i + 1) % HARPS];
    // Masters i and i+1 meet at q, just outside the tangent circle; the harp is the 45-degree wedge from q.
    const half = Math.PI / HARPS;
    const th = -Math.PI / 2 + (i * 2 * Math.PI) / HARPS + half;
    const q: Pt = [50 + (RT / Math.cos(half)) * Math.cos(th), 50 + (RT / Math.cos(half)) * Math.sin(th)];
    const wedge = [q, add(q, m.d, 90), add(q, next.d, 90)];
    // Furrows parallel to the next master, stepped into the harp.
    const n: Pt = [next.d[1], -next.d[0]];
    const lines = (ks: number[]) => ks.map((k) => {
      const a = add(next.p, n, k);
      return `M${f(a[0] - next.d[0] * 60)} ${f(a[1] - next.d[1] * 60)}L${f(a[0] + next.d[0] * 90)} ${f(a[1] + next.d[1] * 90)}`;
    }).join("");
    return { wedge: wedge.map((v) => `${f(v[0])},${f(v[1])}`).join(" "), furrows: lines([6.5, 13, 19.5]), few: lines([9.5]) };
  });
  return { masters, harps };
}
const G = geometry();

/** The millstone mark. `stroke` scales the line weight for small placements. */
export function Mark({ size = 64, color = "currentColor", stroke = 2.2 }: { size?: number; color?: string; stroke?: number }) {
  const id = `qw${useId().replace(/:/g, "")}`;
  const small = size <= 24;
  const mid = !small && size <= 48;
  const w = small ? 8.5 : Math.max(3.2, stroke * 1.5);
  // Small sizes start each master clear of the eye, so the stone keeps a land around it and does not close into an aperture.
  const from = small ? Math.sqrt(24 * 24 - RT * RT) : 0;
  const masterPath = G.masters
    .map((m) => `M${f(m.p[0] + m.d[0] * from)} ${f(m.p[1] + m.d[1] * from)}L${f(m.p[0] + m.d[0] * 60)} ${f(m.p[1] + m.d[1] * 60)}`)
    .join("");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-in`}>
          <circle cx="50" cy="50" r={small ? 38 : 41} />
        </clipPath>
        {!small &&
          G.harps.map((h, i) => (
            <clipPath key={i} id={`${id}-h${i}`}>
              <polygon points={h.wedge} />
            </clipPath>
          ))}
      </defs>
      <circle cx="50" cy="50" r={small ? 45 : RIM} fill="none" stroke={color} strokeWidth={small ? 9 : w * 1.15} />
      <g clipPath={`url(#${id}-in)`} stroke={color} fill="none" strokeLinecap="butt">
        <path d={masterPath} strokeWidth={w} />
        {!small &&
          G.harps.map((h, i) => (
            <g key={i} clipPath={`url(#${id}-h${i})`}>
              <path d={mid ? h.few : h.furrows} strokeWidth={w * (mid ? 0.85 : 0.72)} />
            </g>
          ))}
      </g>
      <circle cx="50" cy="50" r={small ? 13 : EYE} fill={color} />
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
