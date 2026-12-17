/*
 * A swim school's pool drawn in code: lanes seen from above, lane ropes,
 * the tiled edge and the light moving on the water. Each use sets the
 * water and how many lanes show. No photograph is used.
 */
export function Pool({ water = "#3c9fb3", lanes = 4, className, kid }: { water?: string; lanes?: number; className?: string; kid?: boolean }) {
  const w = 160;
  const lane = 100 / lanes;
  return (
    <svg className={className} viewBox={`0 0 ${w} 100`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={w} height="100" fill={water} />
      <path d="M0 18 Q20 12 40 18 T80 18 T120 18 T160 18 M0 52 Q22 46 44 52 T88 52 T132 52 T176 52 M0 84 Q18 78 36 84 T72 84 T108 84 T144 84 T180 84" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" />
      {Array.from({ length: lanes - 1 }, (_, i) => (
        <g key={i}>
          <line x1="0" x2={w} y1={(i + 1) * lane} y2={(i + 1) * lane} stroke="#f2f6f7" strokeWidth="1.6" strokeDasharray="3 3" />
          <line x1="0" x2={w} y1={(i + 1) * lane} y2={(i + 1) * lane} stroke="#d9534a" strokeWidth="1.6" strokeDasharray="3 9" />
        </g>
      ))}
      {Array.from({ length: lanes }, (_, i) => (
        <rect key={i} x="12" y={i * lane + lane / 2 - 1} width={w - 24} height="2" fill="#16495a" opacity="0.35" />
      ))}
      <rect width="6" height="100" fill="#eaf1f2" />
      <rect x={w - 6} width="6" height="100" fill="#eaf1f2" />
      {kid ? (
        <g>
          <ellipse cx="70" cy={lane / 2 + lane} rx="9" ry="4" fill="#f2a65a" />
          <circle cx="80" cy={lane / 2 + lane} r="3.4" fill="#7a4a2c" />
          <path d="M60 46 q-6 -3 -10 0" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.4" fill="none" />
        </g>
      ) : null}
    </svg>
  );
}
