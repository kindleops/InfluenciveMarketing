import { useId, type ReactNode } from "react";

/*
 * The places the demonstrations' pages, listings and emails are about, drawn
 * in SVG: each house is the kind its words name (a stucco house in the
 * desert, a split-level on its piers, a Craftsman bungalow, brick row
 * houses), beside a clinic's front and a courthouse. They share one light,
 * from the upper left, and keep their subject in the middle of the height:
 * a page's picture is a wide strip, and the frame crops the rest.
 */

function Frame({ defs, children }: { defs?: ReactNode; children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      {defs && <defs>{defs}</defs>}
      {children}
    </svg>
  );
}

/** A top-to-bottom gradient. */
function Fall({ id, stops }: { id: string; stops: [number, string][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
}

const useKey = () => useId().replace(/:/g, "");

/** Panes in a wall: the frame, the glass, and the light on it. */
function Window({ x, y, w, h, frame = "#f4efe6", glass = "#49606c", cross = true }: { x: number; y: number; w: number; h: number; frame?: string; glass?: string; cross?: boolean }) {
  return (
    <g>
      <rect x={x - 1.6} y={y - 1.6} width={w + 3.2} height={h + 3.2} fill={frame} />
      <rect x={x} y={y} width={w} height={h} fill={glass} />
      <path d={`M${x} ${y + h * 0.62} L${x + w * 0.62} ${y} H${x + w * 0.86} L${x} ${y + h * 0.9} Z`} fill="#fff" opacity="0.14" />
      {cross && <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={frame} strokeWidth="1.1" />}
    </g>
  );
}

/** A stucco house under a clay tile roof in the Arizona desert, mountains behind it. */
export function DesertHouse() {
  const id = useKey();
  const f = (k: string) => `url(#${id}${k})`;
  return (
    <Frame
      defs={
        <>
          <Fall id={`${id}s`} stops={[[0, "#8fb9d6"], [0.62, "#dfe5df"], [1, "#f1dcc0"]]} />
          <Fall id={`${id}w`} stops={[[0, "#ecd9bb"], [1, "#dcc29c"]]} />
          <Fall id={`${id}r`} stops={[[0, "#c8714b"], [1, "#a4532f"]]} />
          <clipPath id={`${id}t`}>
            <path d="M46 90 L76 62 H238 L270 90 Z" />
          </clipPath>
        </>
      }
    >
      <rect width="320" height="200" fill={f("s")} />
      <path d="M0 116 L34 96 L58 104 L92 82 L126 100 L150 92 L186 108 L222 88 L262 106 L292 94 L320 104 V150 H0 Z" fill="#a995a3" />
      <path d="M0 126 L46 112 L104 122 L168 110 L232 122 L286 112 L320 120 V150 H0 Z" fill="#8f7d86" opacity="0.7" />
      <rect y="136" width="320" height="64" fill="#d9bf98" />
      <path d="M62 142 H122 L104 200 H18 Z" fill="#c9c2b6" />
      <ellipse cx="164" cy="145" rx="118" ry="5" fill="#7a6248" opacity="0.28" />
      <rect x="56" y="88" width="204" height="56" fill={f("w")} />
      <path d="M46 90 L76 62 H238 L270 90 Z" fill={f("r")} />
      <g clipPath={f("t")} stroke="#8c4325" strokeWidth="1" fill="none" opacity="0.55">
        {[65, 71, 77, 83].map((y, r) => (
          <path key={y} d={`M${44 + (r % 2) * 4} ${y}${" q4 4.4 8 0".repeat(29)}`} />
        ))}
      </g>
      <path d="M46 90 H270 V95 H46 Z" fill="#7f3d22" />
      <path d="M56 95 H260 V101 H56 Z" fill="#6d543a" opacity="0.28" />
      <rect x="66" y="106" width="52" height="38" fill="#f0e6d3" />
      <path d="M66 113.6 H118 M66 121.2 H118 M66 128.8 H118 M66 136.4 H118" stroke="#cdb998" strokeWidth="1.1" />
      <path d="M134 144 V114 Q134 102 146 102 H152 Q164 102 164 114 V144 Z" fill="#b89a72" />
      <path d="M139 144 V116 Q139 107 149 107 Q159 107 159 116 V144 Z" fill="#6b4128" />
      <path d="M149 107 V144" stroke="#51301c" strokeWidth="1" />
      <circle cx="152.5" cy="127" r="1.3" fill="#e6c27a" />
      <Window x={184} y={107} w={22} h={22} frame="#f7efdf" glass="#4f6b78" />
      <Window x={222} y={107} w={22} h={22} frame="#f7efdf" glass="#4f6b78" />
      <path d="M181 131.5 H209 M219 131.5 H247" stroke="#c0a077" strokeWidth="2.4" />
      <g fill="#5f7f55">
        <path d="M284 146 V84 Q284 78 289.5 78 Q295 78 295 84 V146 Z" />
        <path d="M285 122 H277 Q271 122 271 115 V102 Q271 98 274.5 98 Q278 98 278 102 V113 Q278 115 280 115 H285 Z" />
        <path d="M294 112 H301 Q307 112 307 106 V95 Q307 91 303.5 91 Q300 91 300 95 V103 Q300 105 298 105 H294 Z" />
      </g>
      <path d="M287.5 82 V146 M291.5 82 V146" stroke="#48643f" strokeWidth="0.9" opacity="0.8" />
      <g stroke="#7f9a78" strokeWidth="3.4" strokeLinecap="round">
        <path d="M34 146 L24 128 M34 146 L30 123 M34 146 L38 123 M34 146 L45 128 M34 146 L18 136 M34 146 L50 137" />
      </g>
      <g fill="#b9a07a">
        <ellipse cx="214" cy="147" rx="9" ry="4" />
        <ellipse cx="226" cy="149" rx="6" ry="3" fill="#a78d68" />
        <ellipse cx="62" cy="149" rx="7" ry="3" fill="#a78d68" />
      </g>
      <path d="M190 146 q-5 -9 0 -14 q5 5 0 14 M198 146 q-4 -8 2 -13 q3 6 -2 13" fill="#7d9468" />
    </Frame>
  );
}

/** A 1970s split-level in section: its garage corner held by steel piers that reach the rock. */
export function SplitLevel() {
  const id = useKey();
  const f = (k: string) => `url(#${id}${k})`;
  const piers = [176, 196, 216, 236, 256];
  return (
    <Frame
      defs={
        <>
          <Fall id={`${id}s`} stops={[[0, "#a9c6d8"], [1, "#e9ece4"]]} />
          <Fall id={`${id}w`} stops={[[0, "#e3dccb"], [1, "#d2c8b2"]]} />
          <Fall id={`${id}e`} stops={[[0, "#a98459"], [1, "#8a6843"]]} />
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#66717c" />
            <stop offset="0.4" stopColor="#dfe5ea" />
            <stop offset="1" stopColor="#55606b" />
          </linearGradient>
        </>
      }
    >
      <rect width="320" height="200" fill={f("s")} />
      <g fill="#7f9a72">
        <circle cx="32" cy="82" r="24" />
        <circle cx="54" cy="92" r="17" fill="#6f8b63" />
        <circle cx="292" cy="86" r="21" />
        <circle cx="308" cy="94" r="16" fill="#6f8b63" />
      </g>
      <rect y="108" width="320" height="92" fill={f("e")} />
      <path d="M0 108 H320 V113 H0 Z" fill="#6f8f55" />
      <path d="M0 152 C44 146 92 156 140 150 C196 144 250 156 320 149 V200 H0 Z" fill="#6d7480" />
      <path d="M0 166 C60 160 120 170 190 163 C240 159 290 168 320 163" stroke="#59606b" strokeWidth="1.6" fill="none" />
      <g fill="#bb976b" opacity="0.75">
        <ellipse cx="40" cy="128" rx="6" ry="2.4" />
        <ellipse cx="92" cy="138" rx="5" ry="2" />
        <ellipse cx="128" cy="126" rx="7" ry="2.6" />
        <ellipse cx="288" cy="130" rx="6" ry="2.4" />
      </g>
      <rect x="62" y="56" width="96" height="52" fill={f("w")} />
      <path d="M62 66 H158 M62 74 H158 M62 82 H158" stroke="#bfb49b" strokeWidth="0.8" />
      <rect x="62" y="84" width="96" height="24" fill="#a4553d" />
      <path d="M62 90 H158 M62 96 H158 M62 102 H158 M74 84 V90 M98 84 V90 M122 84 V90 M146 84 V90 M86 90 V96 M110 90 V96 M134 90 V96 M74 96 V102 M98 96 V102 M122 96 V102 M146 96 V102" stroke="#87432f" strokeWidth="0.8" />
      <path d="M54 59 L74 44 H146 L166 59 V63 H54 Z" fill="#5a4a41" />
      <path d="M62 63 H158 V66 H62 Z" fill="#3b2f28" opacity="0.3" />
      <Window x={70} y={68} w={18} h={12} />
      <Window x={98} y={68} w={18} h={12} />
      <Window x={126} y={68} w={18} h={12} />
      <rect x="158" y="74" width="112" height="34" fill={f("w")} />
      <path d="M150 76 L166 58 H262 L280 76 V80 H150 Z" fill="#66554b" />
      <path d="M158 80 H270 V83 H158 Z" fill="#3b2f28" opacity="0.3" />
      <rect x="164" y="86" width="16" height="22" fill="#5b3424" />
      <circle cx="176.5" cy="98" r="1.1" fill="#e6c27a" />
      <rect x="194" y="86" width="64" height="22" fill="#f1ece0" />
      <path d="M194 91.5 H258 M194 97 H258 M194 102.5 H258 M210 86 V108 M226 86 V108 M242 86 V108" stroke="#cfc6b2" strokeWidth="1" />
      <rect x="158" y="108" width="114" height="8" fill="#b9b7b0" />
      <path d="M158 116 H272" stroke="#8f8d86" strokeWidth="1.2" />
      {piers.map((x) => (
        <g key={x}>
          <rect x={x} y="116" width="4.4" height="40" fill={f("p")} />
          <rect x={x - 3} y="114.5" width="10.4" height="4" rx="1" fill="#4a545e" />
          <path d={`M${x} 129 h4.4 M${x} 142 h4.4`} stroke="#4a545e" strokeWidth="1" />
          <path d={`M${x} 156 L${x + 2.2} 160 L${x + 4.4} 156 Z`} fill="#4a545e" />
        </g>
      ))}
    </Frame>
  );
}

/** A Craftsman bungalow: a low gable, a deep porch on tapered columns, a street tree. */
export function Bungalow({ siding = "#74877a", door = "#a2562f" }: { siding?: string; door?: string }) {
  const id = useKey();
  const f = (k: string) => `url(#${id}${k})`;
  const column = (x: number) => (
    <g key={x}>
      <path d={`M${x + 2.6} 102 h6.8 l1.8 20 h-10.4 Z`} fill="#f3ede0" />
      <rect x={x - 1} y="122" width="14" height="20" fill="#96533c" />
      <path d={`M${x - 1} 127 h14 M${x - 1} 132 h14 M${x - 1} 137 h14`} stroke="#7a402d" strokeWidth="0.8" />
      <rect x={x - 2.4} y="120" width="16.8" height="3" fill="#e4dccb" />
    </g>
  );
  return (
    <Frame
      defs={
        <>
          <Fall id={`${id}s`} stops={[[0, "#9fc0d8"], [0.7, "#f2e3cc"], [1, "#f3d3ae"]]} />
          <Fall id={`${id}g`} stops={[[0, "#8fa86b"], [1, "#6f8a52"]]} />
        </>
      }
    >
      <rect width="320" height="200" fill={f("s")} />
      <path d="M0 116 C40 100 82 106 122 98 C176 88 236 104 320 92 V150 H0 Z" fill="#a9ad8d" opacity="0.7" />
      <rect y="140" width="320" height="60" fill={f("g")} />
      <path d="M0 166 H320 V177 H0 Z" fill="#d8d3c7" />
      <path d="M142 142 H178 L190 166 H130 Z" fill="#cfc8ba" />
      <g transform="translate(9.6 13.3) scale(0.94)">
        <rect x="82" y="88" width="156" height="54" fill={siding} />
        <path d="M82 96 H238 M82 104 H238 M82 112 H238 M82 120 H238 M82 128 H238" stroke="#1d2a22" strokeWidth="0.8" opacity="0.16" />
        <path d="M160 44 L252 90 H68 Z" fill={siding} />
        <path d="M160 44 L252 90 H68 Z" fill="#fff" opacity="0.1" />
        <path d="M60 94 L160 42 L260 94" stroke="#4d4038" strokeWidth="7" fill="none" strokeLinejoin="miter" />
        <path d="M62 99 L160 48 L258 99" stroke="#efe7d6" strokeWidth="2.4" fill="none" />
        <path d="M92 90 l7 -8 M126 90 l0 -24 M194 90 l0 -24 M228 90 l-7 -8" stroke="#efe7d6" strokeWidth="2.6" />
        <Window x={140} y={66} w={12} h={16} />
        <Window x={156} y={66} w={12} h={16} />
        <Window x={172} y={66} w={8} h={16} cross={false} />
        <rect x="74" y="92" width="172" height="10" fill="#efe7d6" />
        <path d="M82 102 H238 V111 H82 Z" fill="#1d2a22" opacity="0.22" />
        <Window x={100} y={108} w={32} h={20} glass="#f0d59b" />
        <Window x={190} y={108} w={32} h={20} glass="#f0d59b" />
        <rect x="146" y="106" width="28" height="36" fill="#efe7d6" />
        <rect x="149" y="109" width="22" height="33" fill={door} />
        <path d="M152 112 h7 v9 h-7 Z M161 112 h7 v9 h-7 Z" fill="#f0d59b" />
        <circle cx="167.5" cy="128" r="1.3" fill="#f0d59b" />
        {[84, 224].map(column)}
        <path d="M96 131 H142 M178 131 H224" stroke="#efe7d6" strokeWidth="2.4" />
        <path d="M101 131 V142 M108 131 V142 M115 131 V142 M122 131 V142 M129 131 V142 M136 131 V142 M184 131 V142 M191 131 V142 M198 131 V142 M205 131 V142 M212 131 V142 M219 131 V142" stroke="#efe7d6" strokeWidth="1.3" />
        <path d="M76 142 H244 V146 H76 Z" fill="#c4bbab" />
        <path d="M144 146 H176 V150 H144 Z" fill="#b4ab9b" />
      </g>
      <g fill="#5f7d4d">
        <ellipse cx="70" cy="144" rx="14" ry="8" />
        <ellipse cx="254" cy="144" rx="15" ry="9" fill="#54713f" />
        <circle cx="30" cy="80" r="26" fill="#7d9a5c" />
        <circle cx="50" cy="92" r="17" fill="#6d8a4f" />
        <circle cx="12" cy="94" r="18" fill="#6d8a4f" />
      </g>
      <path d="M30 100 V150 M30 118 L42 102" stroke="#5a4632" strokeWidth="4.4" fill="none" />
      <g fill="#6d8a4f">
        <circle cx="304" cy="96" r="20" />
        <circle cx="288" cy="108" r="13" fill="#7d9a5c" />
      </g>
      <path d="M302 112 V148" stroke="#5a4632" strokeWidth="4" />
    </Frame>
  );
}

/** Brick row houses on a city street: three fronts under their own cornices, steps to each door. */
export function RowHouses() {
  const id = useKey();
  const fronts: { x: number; top: number; brick: string; trim: string; door: string }[] = [
    { x: 34, top: 57, brick: "#a4523c", trim: "#efe6d4", door: "#2f4a3f" },
    { x: 118, top: 53, brick: "#8a4334", trim: "#e7dcc6", door: "#7b2f2a" },
    { x: 202, top: 58, brick: "#b1674a", trim: "#f2e9d8", door: "#2d4560" },
  ];
  return (
    <Frame defs={<Fall id={`${id}s`} stops={[[0, "#a7c3d6"], [1, "#f0e4d0"]]} />}>
      <rect width="320" height="200" fill={`url(#${id}s)`} />
      <rect x="0" y="66" width="34" height="80" fill="#93604c" />
      <rect x="286" y="62" width="34" height="84" fill="#8b5240" />
      <Window x={8} y={78} w={12} h={18} />
      <Window x={8} y={112} w={12} h={20} />
      <Window x={300} y={76} w={12} h={18} />
      <Window x={300} y={110} w={12} h={20} />
      <rect y="146" width="320" height="54" fill="#8d8a86" />
      <path d="M0 146 H320 V158 H0 Z" fill="#cfc8bb" />
      {fronts.map((h) => (
        <g key={h.x}>
          <rect x={h.x} y={h.top} width="84" height={146 - h.top} fill={h.brick} />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${h.x} ${h.top + 10 + i * 8} h84`} stroke="#000" strokeWidth="0.7" opacity="0.12" />
          ))}
          <path d={`M${h.x - 2} ${h.top - 8} h88 v4 h-88 Z`} fill={h.trim} />
          <path d={`M${h.x} ${h.top - 4} h84 v7 h-84 Z`} fill={h.trim} opacity="0.86" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={h.x + 5 + i * 9} y={h.top - 3} width="3.4" height="6" fill="#8d7f69" opacity="0.7" />
          ))}
          <path d={`M${h.x} ${h.top + 3} h84 v4 h-84 Z`} fill="#000" opacity="0.18" />
          {[10, 36, 62].map((dx) => (
            <g key={dx}>
              <Window x={h.x + dx} y={h.top + 14} w={13} h={24} frame={h.trim} />
              <rect x={h.x + dx - 3} y={h.top + 9.5} width="19" height="3.4" fill={h.trim} />
            </g>
          ))}
          <Window x={h.x + 10} y={h.top + 52} w={13} h={24} frame={h.trim} glass="#ecd08f" />
          <Window x={h.x + 32} y={h.top + 52} w={13} h={24} frame={h.trim} glass="#ecd08f" />
          <rect x={h.x + 57} y={h.top + 48} width="22" height={138 - h.top - 48} fill={h.trim} />
          <rect x={h.x + 60} y={h.top + 56} width="16" height={138 - h.top - 56} fill={h.door} />
          <rect x={h.x + 60} y={h.top + 51} width="16" height="4" fill="#ecd08f" />
          <circle cx={h.x + 73} cy={h.top + 72} r="1.1" fill="#e6c27a" />
          <path d={`M${h.x + 54} 138 h28 v3 h-28 Z M${h.x + 51} 141 h34 v3 h-34 Z M${h.x + 48} 144 h40 v3 h-40 Z`} fill="#d9d2c4" />
          <path d={`M${h.x + 54} 126 V138 M${h.x + 81} 126 V138`} stroke="#22252a" strokeWidth="1.4" />
        </g>
      ))}
      <path d="M29 153 V98" stroke="#55432f" strokeWidth="3.6" />
      <g fill="#7d9a5c">
        <circle cx="29" cy="88" r="16" />
        <circle cx="18" cy="98" r="11" fill="#6d8a4f" />
        <circle cx="40" cy="97" r="10" fill="#8aa869" />
      </g>
    </Frame>
  );
}

/** A clinic's front at the end of the day, lit from inside: urgent care, or an animal hospital with its own sign. */
export function Clinic({ kind = "care", accent = "#1f6f8b" }: { kind?: "care" | "animals"; accent?: string }) {
  const id = useKey();
  const f = (k: string) => `url(#${id}${k})`;
  const vet = kind === "animals";
  return (
    <Frame
      defs={
        <>
          <Fall id={`${id}s`} stops={vet ? [[0, "#9dc0d3"], [1, "#eee7d8"]] : [[0, "#2f4464"], [0.7, "#8a86a0"], [1, "#e0a888"]]} />
          <Fall id={`${id}g`} stops={[[0, "#fdf1cf"], [1, "#f2d692"]]} />
          <Fall id={`${id}w`} stops={vet ? [[0, "#a65f47"], [1, "#8f4c38"]] : [[0, "#dfe3e2"], [1, "#c2c9c9"]]} />
        </>
      }
    >
      <rect width="320" height="200" fill={f("s")} />
      <path d="M0 112 H26 V98 H52 V112 H270 V94 H300 V108 H320 V146 H0 Z" fill={vet ? "#a9b5ad" : "#4c5672"} opacity="0.6" />
      <rect y="142" width="320" height="58" fill={vet ? "#b9b4aa" : "#474d58"} />
      <path d="M0 142 H320 V149 H0 Z" fill={vet ? "#d8d2c6" : "#747b86"} />
      <rect x="44" y="74" width="196" height="70" fill={f("w")} />
      {vet && Array.from({ length: 10 }, (_, i) => <path key={i} d={`M44 ${81 + i * 7} H240`} stroke="#000" strokeWidth="0.7" opacity="0.12" />)}
      <rect x="38" y="66" width="208" height="10" rx="1" fill={vet ? "#e9e1d1" : "#33495e"} />
      <rect x="56" y="98" width="112" height="46" fill={f("g")} />
      <path d="M56 98 H168 V144 H56 Z M84 98 V144 M112 98 V144 M140 98 V144" fill="none" stroke={vet ? "#f4efe4" : "#33495e"} strokeWidth="2.6" />
      <g fill="#8a6b3a" opacity="0.5">
        <rect x="62" y="126" width="18" height="12" rx="2" />
        <rect x="90" y="126" width="18" height="12" rx="2" />
        <circle cx="126" cy="116" r="4" />
        <path d="M119 144 V130 Q119 122 126 122 Q133 122 133 130 V144 Z" />
      </g>
      <rect x="178" y="92" width="44" height="52" fill={f("g")} />
      <path d="M178 92 H222 V144 H178 Z M200 92 V144" fill="none" stroke={vet ? "#f4efe4" : "#33495e"} strokeWidth="3" />
      <path d="M196 116 V126 M204 116 V126" stroke={vet ? "#6b5a45" : "#33495e"} strokeWidth="2" strokeLinecap="round" />
      <path d="M170 84 H232 L238 92 H164 Z" fill={accent} />
      <rect x="66" y="82" width="86" height="9" rx="2" fill={accent} />
      <rect x="72" y="85.2" width="52" height="2.8" rx="1.4" fill="#fff" />
      <rect x="128" y="85.2" width="18" height="2.8" rx="1.4" fill="#fff" opacity="0.7" />
      <rect x="272" y="84" width="4" height="60" fill={vet ? "#7a7468" : "#2a3242"} />
      <rect x="256" y="58" width="36" height="36" rx="6" fill={accent} />
      {vet ? (
        <g fill="#fff">
          <path d="M274 74 C280 74 284 80 283 84.5 C282 88.5 277.5 86.5 274 86.5 C270.5 86.5 266 88.5 265 84.5 C264 80 268 74 274 74 Z" />
          <ellipse cx="264.5" cy="74" rx="2.6" ry="3.5" transform="rotate(-24 264.5 74)" />
          <ellipse cx="270.5" cy="68.5" rx="2.6" ry="3.7" transform="rotate(-8 270.5 68.5)" />
          <ellipse cx="277.5" cy="68.5" rx="2.6" ry="3.7" transform="rotate(8 277.5 68.5)" />
          <ellipse cx="283.5" cy="74" rx="2.6" ry="3.5" transform="rotate(24 283.5 74)" />
        </g>
      ) : (
        <path d="M270 65 h8 v7 h7 v8 h-7 v7 h-8 v-7 h-7 v-8 h7 Z" fill="#fff" />
      )}
      {!vet && (
        <g>
          <path d="M56 149 H168 L186 170 H40 Z" fill="#f2d692" opacity="0.22" />
          <path d="M178 149 H222 L236 170 H168 Z" fill="#f2d692" opacity="0.28" />
        </g>
      )}
      <path d="M20 176 L36 152 M70 176 L82 152 M238 176 L230 152 M288 176 L276 152" stroke="#fff" strokeWidth="1.8" opacity="0.6" />
      <g fill={vet ? "#6d8a4f" : "#37505a"}>
        <ellipse cx="30" cy="140" rx="12" ry="9" />
        <ellipse cx="248" cy="141" rx="9" ry="6" />
      </g>
      <circle cx="28" cy="98" r="19" fill={vet ? "#7d9a5c" : "#2f4350"} />
      <path d="M28 108 V142" stroke={vet ? "#5a4632" : "#232c36"} strokeWidth="3.6" />
    </Frame>
  );
}

/** A county courthouse from the street: steps, columns, a pediment. */
export function Courthouse() {
  const id = useKey();
  const f = (k: string) => `url(#${id}${k})`;
  const columns = [92, 118, 144, 170, 196, 222];
  return (
    <Frame
      defs={
        <>
          <Fall id={`${id}s`} stops={[[0, "#8ea9bd"], [1, "#e6e2d6"]]} />
          <Fall id={`${id}l`} stops={[[0, "#e9e1d0"], [1, "#d3c8b2"]]} />
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f3ecdd" />
            <stop offset="0.55" stopColor="#ddd3be" />
            <stop offset="1" stopColor="#b3a78f" />
          </linearGradient>
        </>
      }
    >
      <rect width="320" height="200" fill={f("s")} />
      <path d="M0 104 H22 V88 H44 V104 H276 V84 H300 V100 H320 V150 H0 Z" fill="#a3aeb1" opacity="0.6" />
      <rect y="146" width="320" height="54" fill="#a9a498" />
      <g transform="translate(9.66 14.8) scale(0.94)">
        <rect x="40" y="80" width="240" height="66" fill="#cdc2ac" />
        <path d="M40 80 H280 V84 H40 Z" fill="#e9e1d0" />
        {[50, 66, 250, 266].map((x) => (
          <g key={x}>
            <path d={`M${x - 1.5} 124 V102 a5.5 5.5 0 0 1 11 0 V124 Z`} fill="#e9e1d0" />
            <path d={`M${x} 124 V102 a4 4 0 0 1 8 0 V124 Z`} fill="#4b5a66" />
          </g>
        ))}
        <rect x="84" y="78" width="154" height="60" fill="#8f8570" />
        <rect x="149" y="96" width="24" height="42" fill="#4a3326" />
        <path d="M161 96 V138" stroke="#2f2018" strokeWidth="1.2" />
        <path d="M145 92 H177 V96 H145 Z" fill="#d9cfba" />
        {[104, 130, 182, 208].map((x) => (
          <rect key={x} x={x} y="98" width="11" height="24" fill="#4b5a66" />
        ))}
        <path d="M84 78 H238 V86 H84 Z" fill="#5f5646" opacity="0.5" />
        {columns.map((x) => (
          <g key={x}>
            <rect x={x - 1} y="82" width="12" height="54" fill={f("c")} />
            <path d={`M${x + 2} 86 V132 M${x + 5} 86 V132 M${x + 8} 86 V132`} stroke="#a99d85" strokeWidth="0.7" opacity="0.7" />
            <rect x={x - 3} y="78" width="16" height="4.4" fill="#efe7d7" />
            <rect x={x - 3} y="134" width="16" height="4" fill="#e4dac6" />
          </g>
        ))}
        <rect x="80" y="66" width="162" height="12" fill={f("l")} />
        <path d="M80 72 H242" stroke="#b9ad95" strokeWidth="1" />
        <path d="M74 66 L161 36 L248 66 Z" fill="#efe7d7" />
        <path d="M92 62 L161 41 L230 62 Z" fill="#cfc4ad" />
        <circle cx="161" cy="54.5" r="4.6" fill="#efe7d7" stroke="#a99d85" strokeWidth="1.2" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={78 - i * 6} y={138 + i * 4} width={166 + i * 12} height="4" fill={i % 2 ? "#cfc4ad" : "#e6dcc8"} />
        ))}
      </g>
      <path d="M300 156 V104" stroke="#3f4852" strokeWidth="2.4" />
      <path d="M295 156 H305 M296.5 102 H303.5" stroke="#3f4852" strokeWidth="2" strokeLinecap="round" />
      <circle cx="300" cy="96" r="5.5" fill="#fbf3dd" />
      <g fill="#6d8a4f">
        <circle cx="20" cy="112" r="20" />
        <circle cx="38" cy="122" r="13" fill="#7d9a5c" />
      </g>
      <path d="M20 124 V150" stroke="#5a4632" strokeWidth="3.6" />
    </Frame>
  );
}
