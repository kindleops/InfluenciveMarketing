import { useId, type ReactNode } from "react";

/*
 * Pictures for the demonstrations' ads, emails and pages, drawn in SVG: a
 * few studio still lifes (a product on a sweep with its contact shadow), a
 * house at dusk, an app on a phone, a pump on its base and a product's own
 * interface. They fill their box (slice), so any frame can crop them; the
 * ones shown in a wide strip keep their subject in the middle of the height.
 */

type Still = "bottle" | "bag" | "pan" | "shoe" | "shell" | "jar" | "glasses" | "frames" | "stoneware";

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
      {!["glasses", "frames", "stoneware"].includes(kind) && <ellipse cx="160" cy="172" rx={kind === "pan" ? 120 : 70} ry="10" fill={`url(#${id}c)`} />}
      {kind === "glasses" && (
        <g>
          <ellipse cx="160" cy="137" rx="96" ry="8" fill={`url(#${id}c)`} />
          <Specs x={160} y={100} k={1.2} color={accent} />
        </g>
      )}
      {kind === "frames" && <FiveFrames bg={bg} accent={accent} shadow={`url(#${id}c)`} />}
      {kind === "stoneware" && <Stoneware id={id} bg={bg} clay={accent} />}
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
      {kind === "shell" && (
        <g>
          {/* A rain shell on its back: sleeves, body, storm flap, zips at the pit and the pocket, hood. */}
          <path d="M126 66 C 112 72, 101 82, 96 98 L82 158 C 81 163, 84 166, 88 167 L103 170 L124 104 Z" fill={shade(accent, -0.2)} />
          <path d="M194 66 C 208 72, 219 82, 224 98 L238 158 C 239 163, 236 166, 232 167 L217 170 L196 104 Z" fill={shade(accent, -0.3)} />
          <path d="M126 65 C 138 59, 182 59, 194 65 C 202 72, 205 86, 205 102 L208 172 C 208 175, 206 176, 203 176 L117 176 C 114 176, 112 175, 112 172 L115 102 C 115 86, 118 72, 126 65 Z" fill={`url(#${id}b)`} />
          <path d="M134 66 C 130 44, 142 32, 160 32 C 178 32, 190 44, 186 66 C 176 76, 144 76, 134 66 Z" fill={shade(accent, -0.12)} />
          <path d="M142 64 C 140 50, 148 42, 160 42 C 172 42, 180 50, 178 64 C 170 70, 150 70, 142 64 Z" fill={shade(accent, -0.42)} />
          <path d="M160 71 V176" stroke={ink} strokeWidth="2.4" opacity="0.7" />
          <path d="M156 72 V176" stroke="#fff" strokeWidth="1" opacity="0.18" />
          <path d="M119 92 L130 118 M201 92 L190 118 M126 146 L140 134 M194 146 L180 134" stroke={ink} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          <rect x="176" y="96" width="13" height="4" rx="1.5" fill="#f3efe7" opacity="0.85" />
          <path d="M122 74 C 118 88, 118 120, 116 168" stroke="#fff" strokeWidth="2" opacity="0.2" fill="none" />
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

/** One lens, drawn around its own center: 62 wide. */
const LENS = {
  panto: "M-31 -19 C-29 -27 27 -28 31 -20 C35 -4 27 27 1 28 C-26 28 -35 -4 -31 -19Z",
  square: "M-31 -20 C-30 -24 -28 -25 -24 -25 L24 -25 C29 -25 32 -23 32 -18 L30 14 C29 21 25 24 18 24 L-17 24 C-25 24 -28 20 -29 13Z",
  round: "M0 -28 C16 -28 28 -16 28 0 C28 16 16 28 0 28 C-16 28 -28 16 -28 0 C-28 -16 -16 -28 0 -28Z",
};

/** A pair of glasses from the front, its arms folded behind the lenses. */
function Specs({ x, y, k, color, shape = "panto", w = 7 }: { x: number; y: number; k: number; color: string; shape?: keyof typeof LENS; w?: number }) {
  const id = useId().replace(/:/g, "");
  const g = shape === "round" ? 34 : 36;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.62" />
          <stop offset="0.55" stopColor="#dfe8f4" stopOpacity="0.34" />
          <stop offset="1" stopColor="#b9c8de" stopOpacity="0.42" />
        </linearGradient>
      </defs>
      <path d={`M${-g - 33} -14 C-40 0 30 6 ${g + 12} 16 C${g + 20} 19 ${g + 24} 24 ${g + 22} 30`} stroke={shade(color, -0.35)} strokeWidth={w * 0.72} />
      <path d={`M${g + 33} -14 C40 -2 -26 8 ${-g - 14} 20 C${-g - 22} 23 ${-g - 25} 27 ${-g - 23} 32`} stroke={shade(color, -0.2)} strokeWidth={w * 0.72} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * g} 0) scale(${side} 1)`}>
          <path d={LENS[shape]} fill={`url(#${id})`} stroke="none" />
          <path d="M-20 16 L4 -20 M-8 20 L12 -10" stroke="#fff" strokeWidth="3" opacity="0.28" />
          <path d={LENS[shape]} />
          <path d="M-27 -20 C-10 -25 12 -25 27 -20" stroke={shade(color, 0.42)} strokeWidth="1.6" opacity="0.75" />
        </g>
      ))}
      <path d={`M${30.5 - g} -9 C-4 -16 4 -16 ${g - 30.5} -9`} strokeWidth={w * 0.86} />
      <path d={`M${-g - 31} -17 L${-g - 37} -15 M${g + 31} -17 L${g + 37} -15`} />
      <circle cx={-g - 31} cy="-17" r="1.3" fill="#e8d9b0" stroke="none" />
      <circle cx={g + 31} cy="-17" r="1.3" fill="#e8d9b0" stroke="none" />
    </g>
  );
}

/** A try-at-home tray: five pairs, each in its own place. */
function FiveFrames({ bg, accent, shadow }: { bg: string; accent: string; shadow: string }) {
  const places: { x: number; y: number; w: number; color: string; shape: keyof typeof LENS }[] = [
    { x: 32, y: 63, w: 81, color: accent, shape: "panto" },
    { x: 119.5, y: 63, w: 81, color: "#6b4326", shape: "square" },
    { x: 207, y: 63, w: 81, color: "#23262c", shape: "round" },
    { x: 32, y: 103, w: 124.5, color: "#5f7463", shape: "square" },
    { x: 163.5, y: 103, w: 124.5, color: "#8a94a6", shape: "panto" },
  ];
  return (
    <g>
      <ellipse cx="160" cy="146" rx="146" ry="9" fill={shadow} />
      <rect x="25" y="58" width="270" height="87" rx="9" fill={shade(bg, -0.2)} />
      <rect x="25" y="56" width="270" height="87" rx="9" fill="#fbfaf7" />
      {places.map((p) => (
        <g key={`${p.x} ${p.y}`}>
          <rect x={p.x} y={p.y} width={p.w} height="34" rx="5" fill={shade(bg, -0.05)} />
          <path d={`M${p.x + 5} ${p.y + 0.8} h${p.w - 10}`} stroke="#000" strokeOpacity="0.12" strokeWidth="1.6" />
          <Specs x={p.x + p.w / 2} y={p.y + 17} k={0.47} color={p.color} shape={p.shape} w={8} />
        </g>
      ))}
    </g>
  );
}

/** Thrown pieces on a shelf: plates, a mug, a bowl and a tall cup, each dipped in glaze over the bare clay. */
function Stoneware({ id, bg, clay }: { id: string; bg: string; clay: string }) {
  const cream = "#f1e8d8";
  const across = (key: string, a: string, b: string, c: string) => (
    <linearGradient id={`${id}${key}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={a} />
      <stop offset="0.4" stopColor={b} />
      <stop offset="1" stopColor={c} />
    </linearGradient>
  );
  const specks = [
    [110, 88], [116, 95], [121, 86], [127, 101], [133, 90], [138, 97], [130, 84], [113, 103], [276, 84], [281, 93], [288, 86], [293, 97], [278, 101], [290, 104], [285, 79],
  ];
  return (
    <g>
      <defs>
        {across("y", shade(clay, -0.22), shade(clay, 0.16), shade(clay, -0.34))}
        {across("z", shade(cream, -0.16), "#fbf6ec", shade(cream, -0.24))}
        {across("t", "#5d7a78", "#9db7b2", "#48615f")}
      </defs>
      <rect y="131" width="320" height="69" fill={shade(bg, -0.16)} />
      <path d="M0 131.5 H320" stroke={shade(bg, -0.26)} />
      {[[64, 44], [128, 34], [218, 52], [288, 26]].map(([cx, rx]) => (
        <ellipse key={cx} cx={cx} cy="132" rx={rx} ry="5" fill={`url(#${id}c)`} />
      ))}
      {[126, 120, 114].map((y, i) => (
        <path key={y} d={`M22 ${y - 3} C26 ${y + 4} 34 ${y + 5} 40 ${y + 5} H80 C86 ${y + 5} 94 ${y + 4} 98 ${y - 3}Z`} fill={`url(#${id}${i % 2 ? "t" : "z"})`} />
      ))}
      <ellipse cx="60" cy="111" rx="38" ry="4.2" fill="#fbf6ec" />
      <ellipse cx="60" cy="111.6" rx="27" ry="2.4" fill={shade(cream, -0.12)} />
      <path d="M142 92 C161 90 161 119 141 118" fill="none" stroke={shade(cream, -0.2)} strokeWidth="6.5" />
      <path d="M104 78 L106.5 125 C107 131 140 131 140.5 125 L143 78Z" fill={`url(#${id}y)`} />
      <path d="M104 78 L105.7 111 C112 116 117 108 124 112 C131 116 136 109 141.3 112 L143 78Z" fill={`url(#${id}z)`} />
      <ellipse cx="123.5" cy="78" rx="19.5" ry="4.2" fill="#f7f0e2" />
      <ellipse cx="123.5" cy="78.7" rx="16.5" ry="3" fill={shade(clay, -0.45)} />
      <path d="M168 96 C170 118 186 130 202 130 H230 C246 130 262 118 264 96Z" fill={`url(#${id}y)`} />
      <path d="M168 96 C169 106 173 113.5 178 119 C188 113 196 121 207 116 C218 111 226 120 236 116 C244 113 250 118 254.5 117 C260 111 263 104 264 96Z" fill={`url(#${id}t)`} />
      <ellipse cx="216" cy="96" rx="48" ry="6.5" fill="#aac2bd" />
      <ellipse cx="216" cy="97.2" rx="43" ry="4.7" fill="#516c69" />
      <path d="M180 99.5 C198 102.5 234 102.5 252 99.5" stroke="#c5d6d2" strokeWidth="1.2" fill="none" opacity="0.7" />
      <path d="M273 72 C271 92 272 112 275 125 C276 131 299 131 300 125 C303 112 304 92 302 72Z" fill={`url(#${id}z)`} />
      <path d="M272.8 110 C279 106 287 113 302.6 108 C302 115 301 120 300 125 C299 131 276 131 275 125 C274 120 273.3 115 272.8 110Z" fill={`url(#${id}y)`} />
      <ellipse cx="287.5" cy="72" rx="14.5" ry="3.2" fill="#f7f0e2" />
      <ellipse cx="287.5" cy="72.6" rx="12" ry="2.2" fill={shade(clay, -0.45)} />
      {specks.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={0.5 + ((x + y) % 3) * 0.18} fill={shade(clay, -0.3)} opacity="0.55" />
      ))}
    </g>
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

/** An end-suction centrifugal pump on its base: the motor, the guarded coupling, the volute, water in from the right and out at the top. */
export function Pump({ color = "#1e4f7a" }: { color?: string }) {
  const id = useId().replace(/:/g, "");
  const lit = shade(color, 0.34);
  const deep = shade(color, -0.38);
  const steel = "#8d97a3";
  const grad = (key: string, down: boolean, stops: [number, string][]): ReactNode => (
    <linearGradient id={`${id}${key}`} x1="0" y1="0" x2={down ? 0 : 1} y2={down ? 1 : 0}>
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
  const f = (key: string) => `url(#${id}${key})`;
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <defs>
        {grad("s", true, [[0, "#edf2f6"], [1, "#d5dee6"]])}
        {grad("m", true, [[0, shade(color, 0.05)], [0.28, lit], [1, deep]])}
        {grad("p", true, [[0, "#aeb7c1"], [0.3, "#e6eaee"], [1, "#76818d"]])}
        {grad("q", false, [[0, "#8f99a5"], [0.35, "#e6eaee"], [1, "#76818d"]])}
        <radialGradient id={`${id}v`} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor={shade(color, 0.42)} />
          <stop offset="0.55" stopColor={color} />
          <stop offset="1" stopColor={deep} />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill={f("s")} />
      <rect y="137" width="320" height="63" fill="#c3cdd6" />
      <rect x="262" y="96" width="58" height="18" fill={f("p")} />
      <rect x="211" y="0" width="17" height="62" fill={f("q")} />
      <rect x="286" y="91" width="5" height="28" rx="1.5" fill={steel} />
      <rect x="292" y="91" width="5" height="28" rx="1.5" fill="#a9b2bc" />
      <ellipse cx="160" cy="138" rx="128" ry="5" opacity="0.16" />
      <path d="M40 129 H262 L266 137 H36Z" fill="#39424d" />
      <path d="M40 129 H262" stroke="#69747f" strokeWidth="1.4" />
      <path d="M70 121 h14 v9 h-14Z M118 121 h14 v9 h-14Z" fill={deep} />
      <rect x="46" y="83" width="13" height="38" rx="5" fill={f("m")} />
      <path d="M50 90 V114 M54 87 V117" stroke={deep} strokeWidth="1.3" opacity="0.7" />
      <rect x="58" y="79" width="86" height="46" rx="4" fill={f("m")} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M62 ${(83.5 + i * 4.7).toFixed(1)} H140`} stroke={i ? deep : lit} strokeWidth="1.1" opacity="0.5" />
      ))}
      <rect x="58" y="79" width="5" height="46" rx="2" fill={shade(color, -0.18)} />
      <rect x="139" y="79" width="5" height="46" rx="2" fill={shade(color, -0.18)} />
      <rect x="88" y="69" width="28" height="12" rx="2" fill={shade(color, -0.12)} />
      <rect x="88" y="69" width="28" height="2.2" rx="1" fill={lit} />
      <rect x="78" y="93" width="30" height="15" rx="1.5" fill="#e6eaee" />
      <path d="M82 97.5 H102 M82 101 H98 M82 104.5 H100" stroke="#5a6570" />
      <rect x="144" y="98" width="38" height="8" fill={f("p")} />
      <rect x="149" y="90" width="24" height="24" rx="3" fill="#e2b23c" />
      <path d="M153 94 V110 M157 94 V110 M161 94 V110 M165 94 V110 M169 94 V110" stroke="#9c7414" strokeWidth="1.3" />
      <path d="M176 92 L190 84 V120 L176 112Z" fill={f("m")} />
      <path d="M180 114 L176 129 H194 V118Z" fill={deep} />
      <path d="M208 72 H231 V92 H206Z" fill={f("m")} />
      <rect x="203" y="66" width="33" height="6.5" rx="1.5" fill={shade(color, -0.1)} />
      <rect x="203" y="60" width="33" height="5.5" rx="1.5" fill={steel} />
      <path d="M200 121 L196 129 H238 L232 120Z" fill={deep} />
      <circle cx="215" cy="104" r="27" fill={f("v")} />
      <circle cx="215" cy="104" r="18.5" fill="none" stroke={deep} strokeWidth="1.4" opacity="0.7" />
      <circle cx="215" cy="104" r="11" fill={shade(color, -0.2)} />
      <circle cx="215" cy="104" r="6.5" fill={f("p")} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = ((22.5 + i * 45) * Math.PI) / 180;
        return <circle key={i} cx={(215 + 22.6 * Math.cos(a)).toFixed(1)} cy={(104 + 22.6 * Math.sin(a)).toFixed(1)} r="1.7" fill="#dfe5ea" stroke={deep} strokeWidth="0.5" />;
      })}
      <path d="M239 95 H252 V115 H239Z" fill={f("m")} />
      <rect x="251" y="88" width="5.5" height="34" rx="1.5" fill={shade(color, -0.1)} />
      <rect x="257.5" y="88" width="5" height="34" rx="1.5" fill={steel} />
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

/**
 * A test's matched places as tiles, split into two groups. Each map marks its
 * own half of the same places: filled where the channel stayed on, outlined
 * where it was switched off.
 */
export function Regions({ on, color = "#2459d1", count = 24 }: { on: boolean; color?: string; count?: 16 | 24 }) {
  const cols = count / 4;
  // A fixed shuffle: half the places in each group, spread over every row and column.
  const stayed = (i: number) => (i * (count === 24 ? 7 : 11) + 3) % count < count / 2;
  return (
    <svg viewBox={`0 0 ${cols * 18.5 + 9} 84`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-map="">
      {Array.from({ length: count }, (_, i) => {
        const mine = stayed(i) === on;
        return (
          <rect
            key={i}
            x={6 + (i % cols) * 18.5}
            y={6 + Math.floor(i / cols) * 18.5}
            width="15"
            height="15"
            rx="3"
            fill={!mine ? "#e7e6e1" : on ? color : "#fff"}
            stroke={mine ? color : "#d6d5cf"}
            strokeWidth={mine && !on ? 1.4 : 0.8}
            strokeDasharray={mine && !on ? "3 2" : undefined}
          />
        );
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
