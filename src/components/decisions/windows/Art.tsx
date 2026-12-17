import { useId } from "react";

/*
 * Pictures for the demonstrations' ads, emails and pages, drawn in SVG: a
 * few studio still lifes (a product on a sweep with its contact shadow), a
 * house at dusk, an app on a phone and a product's own interface. They fill
 * their box (slice), so any frame can crop them.
 */

type Still = "bottle" | "bag" | "pan" | "shoe" | "jar";

export function StillLife({ kind, bg = "#e9e2d6", ink = "#2c2a27", accent = "#b8743f", label }: { kind: Still; bg?: string; ink?: string; accent?: string; label?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor={shade(bg, -0.1)} />
        </linearGradient>
        <radialGradient id={`${id}l`} cx="0.3" cy="0.15" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}c`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(accent, -0.18)} />
          <stop offset="0.45" stopColor={shade(accent, 0.12)} />
          <stop offset="1" stopColor={shade(accent, -0.28)} />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${id}s)`} />
      <rect width="320" height="200" fill={`url(#${id}l)`} />
      <ellipse cx="160" cy="172" rx={kind === "pan" ? 120 : 70} ry="10" fill={`url(#${id}c)`} />
      {kind === "bottle" && (
        <g>
          <rect x="138" y="64" width="44" height="108" rx="10" fill={`url(#${id}b)`} />
          <rect x="148" y="40" width="24" height="26" rx="3" fill={ink} />
          <rect x="146" y="98" width="28" height="40" rx="2" fill="#f6f1e8" opacity="0.92" />
          <rect x="150" y="106" width="20" height="2" fill={ink} opacity="0.6" />
          <rect x="152" y="112" width="16" height="1.5" fill={ink} opacity="0.35" />
          <rect x="142" y="68" width="5" height="96" rx="2.5" fill="#fff" opacity="0.22" />
          <rect x="196" y="118" width="38" height="54" rx="8" fill={shade(accent, 0.25)} />
          <rect x="198" y="110" width="34" height="10" rx="3" fill={ink} />
        </g>
      )}
      {kind === "jar" && (
        <g>
          <rect x="124" y="96" width="72" height="76" rx="12" fill={`url(#${id}b)`} />
          <rect x="120" y="82" width="80" height="18" rx="4" fill={ink} />
          <rect x="138" y="118" width="44" height="30" rx="2" fill="#f6f1e8" opacity="0.92" />
          <rect x="128" y="100" width="6" height="66" rx="3" fill="#fff" opacity="0.2" />
        </g>
      )}
      {kind === "bag" && (
        <g>
          <path d="M120 70 L200 70 L208 172 L112 172 Z" fill={`url(#${id}b)`} />
          <path d="M120 70 L200 70 L196 58 L124 58 Z" fill={shade(accent, -0.3)} />
          <rect x="132" y="104" width="56" height="40" rx="2" fill="#f6f1e8" opacity="0.94" />
          <rect x="140" y="112" width="40" height="3" fill={ink} opacity="0.7" />
          <rect x="144" y="120" width="32" height="2" fill={ink} opacity="0.4" />
          <circle cx="160" cy="133" r="5" fill={ink} opacity="0.6" />
          <circle cx="236" cy="166" r="5" fill="#5a3b22" />
          <circle cx="248" cy="168" r="4.5" fill="#4b301b" />
          <circle cx="226" cy="169" r="4" fill="#5a3b22" />
        </g>
      )}
      {kind === "pan" && (
        <g>
          <ellipse cx="146" cy="150" rx="78" ry="22" fill={shade(ink, 0.08)} />
          <ellipse cx="146" cy="146" rx="70" ry="17" fill={shade(ink, 0.22)} />
          <ellipse cx="146" cy="148" rx="60" ry="12" fill={shade(ink, 0.12)} />
          <rect x="220" y="140" width="80" height="9" rx="4.5" fill={ink} transform="rotate(-8 220 144)" />
          <ellipse cx="120" cy="142" rx="22" ry="3" fill="#fff" opacity="0.12" />
        </g>
      )}
      {kind === "shoe" && (
        <g>
          <path d="M84 152 C 86 120, 110 106, 140 104 C 160 103, 172 92, 182 84 C 196 92, 214 120, 250 132 C 266 137, 270 152, 262 160 L 92 162 C 86 162, 84 158, 84 152 Z" fill={`url(#${id}b)`} />
          <path d="M84 156 L262 156 L262 166 L88 166 Z" fill="#f3efe7" />
          <path d="M150 104 C 160 112, 170 118, 186 120" stroke="#f3efe7" strokeWidth="3" fill="none" opacity="0.8" />
          <path d="M160 96 L176 110 M168 92 L184 104" stroke="#f3efe7" strokeWidth="2" opacity="0.7" />
        </g>
      )}
      {label && (
        <text x="20" y="30" fontSize="13" fontFamily="var(--font-sans)" fontWeight="600" fill={ink}>
          {label}
        </text>
      )}
    </svg>
  );
}

/** A house at dusk, its windows lit: home services' picture. */
export function HouseDusk({ glow = "#f2c46b" }: { glow?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <defs>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b3550" />
          <stop offset="0.6" stopColor="#6d6a82" />
          <stop offset="1" stopColor="#c99a78" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${id}k)`} />
      <rect y="160" width="320" height="40" fill="#2a2e26" />
      <path d="M70 160 V104 L150 56 L230 104 V160 Z" fill="#3b3a3f" />
      <path d="M60 108 L150 50 L240 108" stroke="#1e1d22" strokeWidth="8" fill="none" />
      <rect x="92" y="114" width="30" height="24" fill={glow} />
      <rect x="176" y="114" width="30" height="24" fill={glow} opacity="0.85" />
      <rect x="138" y="122" width="24" height="38" fill="#24232a" />
      <rect x="140" y="80" width="20" height="16" fill={glow} opacity="0.7" />
      <rect x="250" y="124" width="36" height="36" rx="2" fill="#4a4c50" />
      <path d="M256 132 h24 M256 138 h24 M256 144 h24 M256 150 h24" stroke="#5e6166" strokeWidth="2" />
      <circle cx="40" cy="150" r="22" fill="#232821" />
      <circle cx="290" cy="40" r="10" fill="#f6e8c8" opacity="0.8" />
    </svg>
  );
}

/** A phone showing an app's home screen in the product's color: a balance, a card, a few rows. */
export function PhoneApp({ color = "#1f4f46", rows = 3 }: { color?: string; rows?: number }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#e7ebe6" />
      <circle cx="250" cy="40" r="80" fill={color} opacity="0.12" />
      <rect x="112" y="18" width="96" height="190" rx="16" fill="#111" />
      <rect x="117" y="23" width="86" height="180" rx="12" fill="#fbfbf9" />
      <rect x="117" y="23" width="86" height="64" rx="12" fill={color} />
      <rect x="126" y="38" width="30" height="5" rx="2.5" fill="#fff" opacity="0.6" />
      <rect x="126" y="52" width="54" height="12" rx="4" fill="#fff" />
      <rect x="126" y="70" width="68" height="8" rx="4" fill="#fff" opacity="0.25" />
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <circle cx="131" cy={106 + i * 22} r="6" fill={color} opacity={0.25 + i * 0.15} />
          <rect x="142" y={102 + i * 22} width="34" height="5" rx="2.5" fill="#2a2c2f" opacity="0.7" />
          <rect x="182" y={102 + i * 22} width="14" height="5" rx="2.5" fill="#2a2c2f" opacity="0.4" />
        </g>
      ))}
    </svg>
  );
}

/** A software product's own interface, drawn small: a sidebar, a chart and rows. */
export function ProductUI({ color = "#3b5bdb", dark = false }: { color?: string; dark?: boolean }) {
  const bg = dark ? "#16181d" : "#fbfbfa";
  const line = dark ? "#2b2e35" : "#e8e8e4";
  const ink = dark ? "#e8e9ec" : "#2a2c31";
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={dark ? "#0f1013" : "#eef0f4"} />
      <rect x="18" y="16" width="300" height="200" rx="8" fill={bg} stroke={line} />
      <rect x="18" y="16" width="56" height="200" rx="8" fill={dark ? "#1c1f25" : "#f3f3f0"} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="28" y={34 + i * 16} width={i === 1 ? 36 : 28} height="6" rx="3" fill={i === 1 ? color : line} />
      ))}
      <rect x="88" y="30" width="80" height="8" rx="4" fill={ink} opacity="0.85" />
      <path d="M90 118 C 120 110, 140 96, 170 100 S 220 70, 250 74 S 290 54, 306 50" stroke={color} strokeWidth="2.5" fill="none" />
      <path d="M90 118 C 120 110, 140 96, 170 100 S 220 70, 250 74 S 290 54, 306 50 V128 H90 Z" fill={color} opacity="0.1" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="88" y={142 + i * 16} width="120" height="6" rx="3" fill={line} />
          <rect x="250" y={142 + i * 16} width="40" height="6" rx="3" fill={i === 0 ? color : line} />
        </g>
      ))}
    </svg>
  );
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.max(0, Math.min(255, amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Matched test regions as tiles: the treated ones filled, the held-out ones open. */
export function Regions({ on, color = "#2459d1" }: { on: boolean; color?: string }) {
  const cells = Array.from({ length: 24 }, (_, i) => i);
  const treated = (i: number) => (i * 7 + 3) % 24 < 12;
  return (
    <svg viewBox="0 0 120 84" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {cells.map((i) => {
        const x = 6 + (i % 6) * 18.5;
        const y = 6 + Math.floor(i / 6) * 18.5;
        const mine = treated(i);
        return <rect key={i} x={x} y={y} width="15" height="15" rx="3" fill={mine && on ? color : mine ? "#fff" : "#e7e6e1"} stroke={mine ? color : "#d6d5cf"} strokeWidth={mine && !on ? 1.4 : 0.8} strokeDasharray={mine && !on ? "3 2" : undefined} />;
      })}
    </svg>
  );
}

/** A furnished small living room, drawn flat: a window with daylight, a sofa, a rug, a floor lamp, a plant and shelves. */
export function Interior({ wall = "#e8dccb", sofa = "#5b4636", accent = "#b8743f" }: { wall?: string; sofa?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={wall} />
      <rect y="150" width="320" height="50" fill="#c9b08f" />
      <path d="M0 150 H320" stroke="#b79b78" strokeWidth="2" />
      <rect x="34" y="26" width="86" height="92" rx="2" fill="#f7f1e6" stroke="#cdbda5" strokeWidth="4" />
      <path d="M77 26 V118 M34 72 H120" stroke="#cdbda5" strokeWidth="3" />
      <rect x="40" y="32" width="30" height="34" fill="#dfe9ec" />
      <rect x="84" y="78" width="30" height="34" fill="#dfe9ec" />
      <rect x="196" y="40" width="90" height="6" rx="2" fill="#a88a66" />
      <rect x="196" y="72" width="90" height="6" rx="2" fill="#a88a66" />
      <rect x="204" y="22" width="10" height="18" fill={accent} />
      <rect x="218" y="26" width="8" height="14" fill="#6e7f6a" />
      <rect x="230" y="20" width="12" height="20" fill="#d9c7ad" />
      <circle cx="268" cy="62" r="9" fill="#7f9a72" />
      <rect x="262" y="62" width="12" height="10" fill="#c27c55" />
      <rect x="208" y="56" width="22" height="16" fill="#efe6d6" />
      <ellipse cx="170" cy="176" rx="118" ry="16" fill="#e7d6bd" />
      <rect x="96" y="112" width="148" height="40" rx="12" fill={sofa} />
      <rect x="88" y="104" width="164" height="22" rx="10" fill={sofa} opacity="0.92" />
      <rect x="104" y="96" width="58" height="26" rx="8" fill="#6e5643" />
      <rect x="168" y="96" width="58" height="26" rx="8" fill="#6e5643" />
      <rect x="112" y="100" width="20" height="16" rx="4" fill={accent} />
      <rect x="100" y="152" width="6" height="10" fill="#3e3026" />
      <rect x="234" y="152" width="6" height="10" fill="#3e3026" />
      <path d="M44 162 V84" stroke="#3e3a34" strokeWidth="3" />
      <path d="M30 84 H58 L52 66 H36 Z" fill="#f2dfb5" />
      <ellipse cx="44" cy="164" rx="12" ry="3" fill="#3e3a34" />
      <rect x="276" y="136" width="22" height="24" rx="3" fill="#c27c55" />
      <path d="M287 136 C276 118 268 112 266 100 M287 136 C290 116 298 108 304 98 M287 136 C284 120 288 110 286 96" stroke="#5f7d55" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
