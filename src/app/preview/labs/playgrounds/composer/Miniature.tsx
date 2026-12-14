import type { ReactNode } from "react";
import { finalProps, groundOf, type Composition } from "@/labs/composer/schema";
import { deriveTokens } from "@/labs/composer/tokens";

/* A drawn miniature of a composition: ground, texture, navigation, headline
   and glass, placed by the layout. Drawn from the same derived tokens as the
   section, so a thumbnail never disagrees with the preview on colour. */

const W = 160;
const H = 100;

export function Miniature({ doc, className }: { doc: Composition; className?: string }) {
  const ground = groundOf(doc);
  const t = deriveTokens(doc.tokens.pair, doc.tokens.accent, doc.tokens.width, ground);
  const bg = doc.parts.background;
  const texture = bg.type === "caustic" ? "caustic" : String(bg.props.texture ?? "none");
  const layout = doc.parts.layout.type;
  const h = finalProps("headline", doc.parts.headline);
  const glass = doc.parts.glass.type === "optical" ? finalProps("glass", doc.parts.glass) : null;
  const nav = doc.parts.navigation.type === "mega-menu";
  const k = h.size === "xl" ? 1.25 : h.size === "m" ? 0.75 : 1;
  const bar = 7 * k;
  const condensed = Number(h.toWidth) < 90;
  const top = nav ? 16 : 6;

  // Headline bars and glass box per layout: [x, y, w] for bars, [x, y, w, h] for the glass.
  let bars: [number, number, number][] = [];
  let box: [number, number, number, number] | null = null;
  const lineW = (w: number) => w * (condensed ? 0.8 : 1);
  if (layout === "editorial") {
    bars = [
      [10, top + 8, lineW(140)],
      [10, top + 8 + bar + 3, lineW(110)],
    ];
    box = glass ? [92, 64, 58, 26] : null;
  } else if (layout === "overlap" || layout === "centre") {
    const y = layout === "overlap" ? 34 : 38;
    bars = [
      [W / 2 - lineW(90) / 2, y, lineW(90)],
      [W / 2 - lineW(64) / 2, y + bar + 3, lineW(64)],
    ];
    box = glass ? (layout === "overlap" ? [W / 2 - 36, y + bar + 6, 72, 26] : [W / 2 - 30, y + 2 * bar + 14, 60, 22]) : null;
  } else if (layout === "split") {
    bars = [
      [10, 62, lineW(76)],
      [10, 62 + bar + 3, lineW(58)],
    ];
    box = glass ? [104, 60, 46, 28] : null;
  } else {
    bars = [
      [10, 50, lineW(80)],
      [10, 50 + bar + 3, lineW(60)],
    ];
    box = glass ? [10, 50 + 2 * bar + 12, 56, 20] : null;
  }

  const lines: ReactNode[] = [];
  if (texture === "rules") for (let y = 4; y < H; y += 5) lines.push(<line key={`r${y}`} x1="0" x2={W} y1={y} y2={y} />);
  if (texture === "grid")
    for (let i = 0; i < 17; i++) lines.push(<line key={`g${i}`} x1={i * 10} x2={i * 10} y1="0" y2={H} />, <line key={`h${i}`} x1="0" x2={W} y1={i * 10} y2={i * 10} />);
  if (texture === "columns") for (let i = 0; i <= 12; i++) lines.push(<line key={`c${i}`} x1={8 + i * 12} x2={8 + i * 12} y1="0" y2={H} />);
  if (texture === "elevation") {
    lines.push(<line key="hz" x1="0" x2={W} y1="80" y2="80" strokeOpacity="0.7" />, <rect key="fa" x="86" y="26" width="64" height="54" fill="none" strokeOpacity="0.7" />);
    for (let i = 1; i < 8; i++) lines.push(<line key={`b${i}`} x1={86 + i * 8} x2={86 + i * 8} y1="26" y2="80" />);
    for (let i = 1; i < 4; i++) lines.push(<line key={`f${i}`} x1="86" x2="150" y1={26 + i * 13.5} y2={26 + i * 13.5} />);
  }

  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect width={W} height={H} fill={t.ground} />
      <g stroke={t.ink} strokeOpacity="0.22" strokeWidth="0.6">
        {lines}
      </g>
      {texture === "halo" ? <circle cx={W / 2} cy="46" r="34" fill="none" stroke={t.accent} strokeWidth="1.4" /> : null}
      {texture === "caustic" ? (
        <g fill="none" stroke={bg.props.light === "accent" ? t.accent : t.ink} strokeOpacity="0.55" strokeWidth="1.1">
          <path d="M0 30 C 20 18, 40 40, 60 26 S 100 12, 120 30 S 150 40, 160 28" />
          <path d="M0 52 C 24 44, 36 64, 70 50 S 110 40, 130 58 S 150 62, 160 54" />
          <ellipse cx="38" cy="22" rx="10" ry="6" />
          <ellipse cx="122" cy="46" rx="12" ry="7" />
        </g>
      ) : null}
      {nav ? (
        <g>
          <rect x="10" y="5" width="22" height="4" fill={t.ink} />
          <rect x="44" y="6" width="10" height="2" fill={t.ink2} />
          <rect x="58" y="6" width="10" height="2" fill={t.ink2} />
          <rect x="72" y="6" width="10" height="2" fill={t.ink2} />
          <line x1="0" x2={W} y1="13" y2="13" stroke={t.ink} strokeOpacity="0.25" strokeWidth="0.6" />
        </g>
      ) : null}
      {layout === "editorial" ? (
        <g stroke={t.ink} strokeWidth="0.8">
          <line x1="10" x2="150" y1={top + 4} y2={top + 4} />
          <line x1="10" x2="150" y1={top + 5.6} y2={top + 5.6} />
          <line x1="10" x2="150" y1={top + 8 + 2 * bar + 8} y2={top + 8 + 2 * bar + 8} />
        </g>
      ) : null}
      {bars.map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height={bar} fill={t.ink} />
      ))}
      {box ? (
        <g>
          <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={Math.min(6, Number(glass?.radius ?? 2) / 4)} fill={glass?.tone === "ink" ? t.ink : t.ground} fillOpacity="0.72" stroke={t.ink} strokeOpacity="0.35" strokeWidth="0.6" />
          <rect x={box[0] + 5} y={box[1] + 5} width={box[2] - 14} height="2" fill={glass?.tone === "ink" ? t.ground : t.ink2} />
          {glass?.button ? <rect x={box[0] + 5} y={box[1] + box[3] - 9} width="18" height="5" fill={t.accent} /> : null}
        </g>
      ) : null}
    </svg>
  );
}
