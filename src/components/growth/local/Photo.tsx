import type { Photo as Kind } from "./model";

/*
 * The shop's photos, drawn in SVG as a field crew would shoot them on a
 * phone: the van at the curb, a new water heater in a garage, a condenser on
 * a roof, a kitchen sink, the crew by the van. Desert light: warm stucco,
 * pale sky, hard shadows.
 */
export function Photo({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {kind === "van" && (
        <>
          <rect width="120" height="90" fill="#cfe0ea" />
          <rect y="48" width="120" height="42" fill="#c9b9a1" />
          <rect x="0" y="22" width="44" height="30" fill="#e3c9a4" />
          <rect x="8" y="30" width="10" height="12" fill="#8c7a66" />
          <path d="M28 64V40a4 4 0 0 1 4-4h46l14 14h10a4 4 0 0 1 4 4v10z" fill="#f7f5f1" />
          <path d="M80 38l10 12H80z" fill="#9ab7c9" />
          <rect x="34" y="47" width="36" height="5" fill="#9a4a2c" />
          <circle cx="42" cy="66" r="7" fill="#2b2b2e" />
          <circle cx="92" cy="66" r="7" fill="#2b2b2e" />
          <circle cx="42" cy="66" r="3" fill="#9a9a9e" />
          <circle cx="92" cy="66" r="3" fill="#9a9a9e" />
          <ellipse cx="66" cy="73" rx="44" ry="3" fill="#000" opacity="0.15" />
        </>
      )}
      {kind === "heater" && (
        <>
          <rect width="120" height="90" fill="#d9d3c8" />
          <rect y="70" width="120" height="20" fill="#a99f91" />
          <path d="M30 0v70M90 0v70" stroke="#c8c1b4" strokeWidth="2" />
          <rect x="44" y="16" width="34" height="58" rx="6" fill="#eef0f1" />
          <rect x="44" y="16" width="34" height="9" rx="4" fill="#c9cdd1" />
          <rect x="54" y="48" width="14" height="9" rx="2" fill="#2f3a44" />
          <path d="M52 16V4M70 16V4" stroke="#b87333" strokeWidth="3" />
          <rect x="48" y="28" width="3" height="40" rx="1.5" fill="#fff" opacity="0.7" />
        </>
      )}
      {kind === "ac" && (
        <>
          <rect width="120" height="90" fill="#bcd7e8" />
          <path d="M0 58l120-14v46H0z" fill="#c6a98a" />
          <rect x="34" y="30" width="52" height="38" rx="3" fill="#dfe2e3" />
          <circle cx="60" cy="49" r="14" fill="#9aa1a6" />
          <circle cx="60" cy="49" r="11" fill="#7c848a" />
          <path d="M60 38v22M49 49h22M52 41l16 16M68 41L52 57" stroke="#a9b0b5" strokeWidth="1.4" />
          <ellipse cx="62" cy="70" rx="30" ry="3" fill="#000" opacity="0.16" />
        </>
      )}
      {kind === "sink" && (
        <>
          <rect width="120" height="90" fill="#efe8dc" />
          <rect y="50" width="120" height="40" fill="#5b6b73" />
          <rect y="46" width="120" height="6" fill="#dcd4c6" />
          <rect x="34" y="50" width="52" height="16" rx="3" fill="#c7cbce" />
          <path d="M60 46V24a8 8 0 0 1 8-8h4" fill="none" stroke="#9ea4a8" strokeWidth="4" strokeLinecap="round" />
          <rect x="10" y="10" width="20" height="26" fill="#d6cbb8" />
          <rect x="90" y="10" width="20" height="26" fill="#d6cbb8" />
        </>
      )}
      {kind === "crew" && (
        <>
          <rect width="120" height="90" fill="#d4e3ec" />
          <rect y="56" width="120" height="34" fill="#c7b79e" />
          <path d="M64 70V44a4 4 0 0 1 4-4h40l12 12v18z" fill="#f7f5f1" />
          <rect x="70" y="50" width="34" height="4" fill="#9a4a2c" />
          {[30, 46].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy="32" r="6" fill={i ? "#7a5238" : "#c79a74"} />
              <path d={`M${x - 9} 72v-22a9 9 0 0 1 18 0v22z`} fill="#9a4a2c" />
              <path d={`M${x - 6} 26a6 6 0 0 1 12 0z`} fill="#2f3a44" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
